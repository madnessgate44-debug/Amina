#!/usr/bin/env python3
"""Closed-eye layer for Noor, built from her own art.

Two parts, both taken from the same character:
  * lid: a skin fill that inpaints the eye opening (weighted blur, so it
    follows the face's own shading and leaves no visible patch edge)
  * lash: the closed eye drawn in the wink pose (encouraging.png), pasted
    over the lid so the lash line is real brushwork, not a drawn rectangle
"""
import numpy as np
from PIL import Image, ImageFilter

ART = "/downloads/noor-art"

# eye openings on normal.png: (x0, y0, x1, y1, lash_y)
EYES = {
    "l": (101, 209, 162, 252, 234.0),
    "r": (207, 190, 273, 234, 215.5),
}
GROW = {"l": (15, 3, 8, 7), "r": (5, 3, 15, 7)}

# the closed eye in encouraging.png
WINK_BOX = (190, 216, 256, 244)
WINK_LASH_Y = 229


def box_blur(a, r, passes=3):
    a = a.astype(np.float32)
    for _ in range(passes):
        for axis in (0, 1):
            pad = [(0, 0), (0, 0)]
            pad[axis] = (r, r)
            ap = np.pad(a, pad, mode="edge")
            cs = np.cumsum(ap, axis=axis)
            z = list(cs.shape)
            z[axis] = 1
            cs = np.concatenate([np.zeros(z, np.float32), cs], axis=axis)
            n = a.shape[axis]
            hi = np.take(cs, np.arange(2 * r + 1, 2 * r + 1 + n), axis=axis)
            lo = np.take(cs, np.arange(0, n), axis=axis)
            a = (hi - lo) / (2 * r + 1)
    return a


def shape_mask(w, h, n=2.3, feather=3.0):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx, cy = (w - 1) / 2.0, (h - 1) / 2.0
    rx, ry = w / 2.0, h / 2.0
    d = (np.abs((xx - cx) / rx) ** n + np.abs((yy - cy) / ry) ** n) ** (1.0 / n)
    return np.clip((1.0 - d) * (min(rx, ry) / feather), 0, 1)


def fit_skin(face, box, grow=(6, 2, 6, 6)):
    """Fit a smooth skin surface to the skin around an eye. Returns (coef, size)."""
    x0, y0, x1, y1 = box[:4]
    x0, y0 = x0 - grow[0], y0 - grow[1]
    x1, y1 = x1 + grow[2], y1 + grow[3]
    w, h = x1 - x0, y1 - y0
    arr = np.asarray(face).astype(np.float32)
    m = shape_mask(w, h)

    M = 22
    pad = arr[y0 - M:y1 + M, x0 - M:x1 + M]
    ph, pw = pad.shape[:2]
    pm = np.zeros((ph, pw), np.float32)
    pm[M:M + h, M:M + w] = m

    yy, xx = np.mgrid[0:ph, 0:pw].astype(np.float32)
    lum = pad.mean(axis=-1)
    mi = Image.fromarray((pm * 255).astype(np.uint8), "L")
    d9 = np.asarray(mi.filter(ImageFilter.MaxFilter(9))).astype(np.float32) > 0
    d25 = np.asarray(mi.filter(ImageFilter.MaxFilter(25))).astype(np.float32) > 0
    ring = d9 & d25 & (yy > 1) & (yy < ph - 2) & (xx > 1) & (xx < pw - 2)

    cheek = lum[int(ph * 0.82):, :]
    med = float(np.median(cheek))
    ring = ring & (np.abs(lum - med) < 26)
    if ring.sum() < 80:
        ring = (pm < 0.02) & (np.abs(lum - med) < 45)

    X = (xx - pw / 2.0) / pw
    Y = (yy - ph / 2.0) / ph
    A = np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y], axis=-1)
    Afit = A[ring]
    coef = np.empty((6, 3), np.float32)
    for c in range(3):
        coef[:, c], *_ = np.linalg.lstsq(Afit, pad[..., c][ring], rcond=None)
    return coef, (w, h)


def eval_skin(coef, w, h, mirror=False):
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    ph, pw = h + 44, w + 44
    X = (xx + 22 - pw / 2.0) / pw
    Y = (yy + 22 - ph / 2.0) / ph
    if mirror:
        X = -X
    A = np.stack([np.ones_like(X), X, Y, X * X, Y * Y, X * Y], axis=-1)
    rgb = np.stack([A @ coef[:, c] for c in range(3)], axis=-1)
    return np.clip(rgb, 0, 255)


def build_lid(face, box, grow=(6, 2, 6, 6), coef=None):
    """Skin surface for the lid (optionally borrowed from the other eye), plus its mask."""
    x0, y0, x1, y1 = box[:4]
    x0, y0 = x0 - grow[0], y0 - grow[1]
    x1, y1 = x1 + grow[2], y1 + grow[3]
    w, h = x1 - x0, y1 - y0
    if coef is None:
        coef, _ = fit_skin(face, box, grow)
    rgb = eval_skin(coef, w, h, mirror=False)
    return rgb, shape_mask(w, h)


def build_lash(mirror=False):
    """Only the lash brushwork from the wink pose: dark strokes, no skin."""
    enc = Image.open(f"{ART}/encouraging.png").convert("RGB")
    p = enc.crop(WINK_BOX)
    if mirror:
        p = p.transpose(Image.FLIP_LEFT_RIGHT)
    arr = np.asarray(p).astype(np.float32)
    lum = arr.mean(axis=-1)
    skin = float(np.percentile(lum, 88))
    a = np.clip((skin - lum) / 78.0, 0, 1)
    a = np.asarray(Image.fromarray((a * 255).astype(np.uint8), "L")
                   .filter(ImageFilter.GaussianBlur(0.9))).astype(np.float32) / 255.0
    return arr, a


def lash_offset():
    return WINK_LASH_Y - WINK_BOX[1]


def poisson_blend(base, src, mask, bc=None, iters=420):
    """Make the fill meet the surrounding skin exactly, keeping its own gradient."""
    hard = mask > 0.55
    lap = np.zeros_like(src)
    lap[1:-1, 1:-1] = ((src[:-2, 1:-1] + src[2:, 1:-1] +
                        src[1:-1, :-2] + src[1:-1, 2:]) / 4.0 - src[1:-1, 1:-1])
    if bc is None:
        bc = base
    f = src.copy()
    for _ in range(iters):
        avg = np.zeros_like(f)
        avg[1:-1, 1:-1] = (f[:-2, 1:-1] + f[2:, 1:-1] +
                           f[1:-1, :-2] + f[1:-1, 2:]) / 4.0
        f = np.where(hard[..., None], avg + lap, bc)
    return bc * (1 - mask[..., None]) + f * mask[..., None]


def paint_closed(face, key):
    x0, y0, x1, y1, lash_y = EYES[key]
    g = GROW[key]
    bx0, by0, bx1, by1 = x0 - g[0], y0 - g[1], x1 + g[2], y1 + g[3]
    w, h = bx1 - bx0, by1 - by0

    coef, _ = fit_skin(face, (x0, y0, x1, y1), g)
    rgb = eval_skin(coef, w, h)
    m = shape_mask(w, h)

    arr = np.asarray(face).astype(np.float32)
    base = arr[by0:by1, bx0:bx1]
    lum_base = base.mean(axis=-1)
    med = float(np.percentile(lum_base, 75))
    near = np.asarray(Image.fromarray((m * 255).astype(np.uint8), "L")
                      .filter(ImageFilter.MaxFilter(21))).astype(np.float32) > 0
    dark = (lum_base < med - 32) & near
    bc = np.where(dark[..., None], rgb, base)
    blended = poisson_blend(base, rgb, m, bc=bc)
    out = Image.fromarray(np.clip(blended, 0, 255).astype(np.uint8), "RGB")
    face2 = face.copy()
    face2.paste(out, (bx0, by0))

    parr, a = build_lash(mirror=(key == "l"))
    ph, pw = a.shape
    px = int(round((x0 + x1) / 2.0 - pw / 2.0))
    py = int(round(lash_y - lash_offset()))
    arr2 = np.asarray(face2).astype(np.float32)
    reg = arr2[py:py + ph, px:px + pw]
    sh = np.asarray(Image.fromarray((a * 255).astype(np.uint8), "L")
                    .filter(ImageFilter.GaussianBlur(3.2))).astype(np.float32) / 255.0
    sh = np.roll(sh, 4, axis=0) * 0.20
    reg = reg * (1.0 - sh[..., None])
    reg = reg * (1.0 - a[..., None]) + parr * a[..., None]
    arr2[py:py + ph, px:px + pw] = reg
    return Image.fromarray(np.clip(arr2, 0, 255).astype(np.uint8), "RGB")


def main():
    face = Image.open(f"{ART}/normal.png").convert("RGB")
    out = face
    for k in EYES:
        out = paint_closed(out, k)
    out.save("/downloads/closed_test.png")
    out.crop((95, 185, 285, 265)).resize((190 * 3, 80 * 3), Image.LANCZOS).save("/downloads/closed_test_3x.png")
    out.crop((60, 120, 320, 300)).resize((260 * 2, 180 * 2), Image.LANCZOS).save("/downloads/closed_face_2x.png")
    print("wrote closed_test.png")


if __name__ == "__main__":
    main()
