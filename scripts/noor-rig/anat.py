#!/usr/bin/env python3
"""Anatomical arm figure for the Noor lesson card.

Built from a real biceps brachii reference render (Wikimedia Commons,
Biceps_brachii_muscle01.png), reduced to a flat textbook-illustration palette:
bone in cream, muscle in coral, background keyed out. The muscle silhouette is
kept exactly as the reference so it reads as a muscle, and its contour is reused
for the highlight ring.
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REF = "/downloads/noor-art/ref_biceps.png"
CACHE = "/downloads/noor-art/anat_base.png"

BONE_HI = (255, 252, 244)
BONE_MID = (232, 222, 205)
BONE_LO = (196, 183, 163)
SKIN = (250, 224, 202)
SKIN_LINE = (150, 104, 78)
MUSC_HI = (248, 150, 120)
MUSC_MID = (226, 96, 66)
MUSC_LO = (168, 46, 28)
LINE = (150, 132, 110)

NAVY = (20, 38, 63)
MUTED = (107, 122, 140)
CORAL = (242, 106, 75)
F_CAIRO = "/home/sandbox/.fonts/Cairo[slnt,wght].ttf"


def font(size, weight="Bold"):
    f = ImageFont.truetype(F_CAIRO, size)
    try:
        f.set_variation_by_name(weight)
    except Exception:
        pass
    return f


def ar(d, xy, text, f, fill, anchor="ra"):
    d.text(xy, text, font=f, fill=fill, anchor=anchor, direction="rtl", language="ar")


def build_base():
    """Key out the background, flatten to a bone/coral illustration, crop to the arm."""
    im = Image.open(REF).convert("RGB")
    a = np.asarray(im).astype(np.int16)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    red = (r > 90) & (r - g > 55) & (r - b > 55)
    ys, xs = np.nonzero(red)
    left = xs < im.width / 2
    x0, x1 = xs[left].min(), xs[left].max()
    y0, y1 = ys[left].min(), ys[left].max()

    mw0 = x1 - x0
    mh0 = y1 - y0
    cx0 = max(0, int(x0 - 0.16 * mw0))
    cx1 = min(im.width, int(x1 + 0.02 * mw0))
    cy0 = max(0, int(y0 - 0.10 * mh0))
    cy1 = min(im.height, int(y1 + 0.50 * mh0))
    crop = a[cy0:cy1, cx0:cx1]

    # ---- background: flat grey ~230 connected to the border
    r, g, b = crop[..., 0], crop[..., 1], crop[..., 2]
    mx = np.maximum(np.maximum(r, g), b)
    mn = np.minimum(np.minimum(r, g), b)
    flat_bg = ((mx - mn) < 10) & (np.abs(mx - 230) < 14)
    q = 4
    fbs = Image.fromarray((flat_bg * 255).astype(np.uint8), "L")
    sm = fbs.resize((max(1, fbs.width // q), max(1, fbs.height // q)), Image.BILINEAR)
    sa = np.asarray(sm) > 128
    seeds = np.zeros_like(sa)
    seeds[0, :] = sa[0, :]
    seeds[-1, :] = sa[-1, :]
    seeds[:, 0] = sa[:, 0]
    seeds[:, -1] = sa[:, -1]
    seeds &= sa
    for _ in range(600):
        nxt = np.asarray(Image.fromarray((seeds * 255).astype(np.uint8), "L")
                         .filter(ImageFilter.MaxFilter(3))) > 128
        nxt &= sa
        if nxt.sum() == seeds.sum():
            break
        seeds = nxt
    bg_small = Image.fromarray((seeds * 255).astype(np.uint8), "L").resize(fbs.size, Image.BILINEAR)
    bgmask = np.asarray(bg_small) > 100
    alpha = np.where(bgmask, 0, 255).astype(np.uint8)
    # keep only the component that holds the muscle (drops stray fragments)
    q2 = 4
    am = Image.fromarray(alpha, "L").resize((alpha.shape[1] // q2, alpha.shape[0] // q2), Image.BILINEAR)
    aa = np.asarray(am) > 128
    sy, sx = int(ys[left].mean() - cy0) // q2, int(xs[left].mean() - cx0) // q2
    sy = min(max(sy, 0), aa.shape[0] - 1)
    sx = min(max(sx, 0), aa.shape[1] - 1)
    keep = np.zeros_like(aa)
    keep[sy, sx] = True
    keep &= aa
    for _ in range(800):
        nxt = np.asarray(Image.fromarray((keep * 255).astype(np.uint8), "L")
                         .filter(ImageFilter.MaxFilter(3))) > 128
        nxt &= aa
        if nxt.sum() == keep.sum():
            break
        keep = nxt
    km = Image.fromarray((keep * 255).astype(np.uint8), "L").resize((alpha.shape[1], alpha.shape[0]), Image.BILINEAR)
    alpha = np.where(np.asarray(km) > 90, alpha, 0).astype(np.uint8)

    # ---- flatten: luminance -> palette ramp, red pixels -> coral ramp
    L = (0.299 * r + 0.587 * g + 0.114 * b) / 255.0
    sat = (mx - mn) / np.maximum(mx, 1)
    is_muscle = (sat > 0.30) & (r - g > 45)
    # quantise to 4 bands for a printed look
    q = np.clip((L * 3.4).astype(np.int16), 0, 3) / 3.0

    out = np.zeros(crop.shape, dtype=np.float32)
    ramp_b = np.array([BONE_LO, BONE_MID, BONE_MID, BONE_HI], dtype=np.float32)
    ramp_m = np.array([MUSC_LO, MUSC_MID, MUSC_HI, MUSC_HI], dtype=np.float32)
    idx = (q * 3).astype(np.int16).clip(0, 3)
    for ch in range(3):
        out[..., ch] = np.where(is_muscle, ramp_m[idx, ch], ramp_b[idx, ch])
    rgb = Image.fromarray(out.astype(np.uint8), "RGB")
    rgba = rgb.convert("RGBA")
    rgba.putalpha(Image.fromarray(alpha, "L"))

    # ---- trim to content
    bb = rgba.split()[3].getbbox()
    rgba = rgba.crop(bb)

    # ---- skin silhouette behind the bones + line outlines
    al = rgba.split()[3]
    pad = 34
    big = Image.new("L", (rgba.width + 2 * pad, rgba.height + 2 * pad), 0)
    big.paste(al, (pad, pad))
    q = 4
    small = big.resize((max(1, big.width // q), max(1, big.height // q)), Image.BILINEAR)
    small = small.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.MinFilter(13))
    halo = small.resize(big.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(4))
    skin_l = Image.new("RGBA", big.size, SKIN + (255,))
    skin_l.putalpha(halo)
    edge = np.asarray(halo).astype(np.int16) - np.asarray(halo.filter(ImageFilter.MinFilter(11))).astype(np.int16)
    line_l = Image.new("RGBA", big.size, SKIN_LINE + (255,))
    line_l.putalpha(Image.fromarray(np.clip(edge * 8, 0, 255).astype(np.uint8), "L"))
    fedge = np.asarray(big).astype(np.int16) - np.asarray(big.filter(ImageFilter.MinFilter(5))).astype(np.int16)
    fline = Image.new("RGBA", big.size, LINE + (255,))
    fline.putalpha(Image.fromarray(np.clip(fedge * 4, 0, 170).astype(np.uint8), "L"))
    composed = Image.new("RGBA", big.size, (0, 0, 0, 0))
    composed.alpha_composite(skin_l)
    composed.alpha_composite(line_l)
    composed.alpha_composite(rgba, (pad, pad))
    composed.alpha_composite(fline)
    rgba = composed.crop(composed.split()[3].getbbox())
    # soften the cut ends so the figure does not stop on a hard line
    fa = np.asarray(rgba.split()[3]).astype(np.float32)
    hgt = fa.shape[0]
    fade = np.ones(hgt, dtype=np.float32)
    n = 26
    fade[:n] = np.linspace(0.25, 1.0, n)
    fade[-n:] = np.linspace(1.0, 0.25, n)
    fa = fa * fade[:, None]
    rgba.putalpha(Image.fromarray(fa.astype(np.uint8), "L"))

    # ---- muscle contour (normalised, for the glow ring)
    mA = np.asarray(rgba.split()[3])
    mR = np.asarray(rgba)[..., 0].astype(np.int16)
    mG = np.asarray(rgba)[..., 1].astype(np.int16)
    mB = np.asarray(rgba)[..., 2].astype(np.int16)
    mus = (mR - mG > 70) & (mR > 170) & (mB < 140) & (mA > 40)
    ys2, xs2 = np.nonzero(mus)
    cyc, cxc = ys2.mean(), xs2.mean()
    ang = np.arctan2(ys2 - cyc, xs2 - cxc)
    order = np.argsort(ang)
    pts = []
    for k in range(72):
        lo = int(k * len(order) / 72)
        hi = int((k + 1) * len(order) / 72)
        seg = order[lo:hi]
        if len(seg) == 0:
            continue
        rr = np.sqrt((xs2[seg] - cxc) ** 2 + (ys2[seg] - cyc) ** 2)
        i = seg[np.argmax(rr)]
        pts.append((xs2[i] / rgba.width, ys2[i] / rgba.height))
    # ---- humerus: behind the biceps, visible above and below the belly
    mh = int(ys2.max() - ys2.min())
    band = (ys2 >= ys2.min() + 0.42 * mh) & (ys2 <= ys2.min() + 0.58 * mh)
    mcx = int(np.median(xs2[band]))
    belly_w = int(xs2[band].max() - xs2[band].min())
    hw = max(10, int(belly_w * 0.44))
    top = int(ys2.min()) - int(mh * 0.02)
    bot = int(ys2.max()) + int(mh * 0.26)
    lay = Image.new("RGBA", rgba.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(lay)
    ld.rounded_rectangle([mcx - hw // 2, top, mcx + hw // 2, bot], radius=hw // 2,
                         fill=BONE_MID, outline=LINE, width=8)
    hr = int(hw * 0.95)
    ld.ellipse([mcx - hr, top - hr + 6, mcx + hr, top + hr + 6], fill=BONE_HI,
               outline=LINE, width=8)
    ld.ellipse([mcx - int(hw * 1.05), bot - int(hw * 0.5), mcx + int(hw * 1.05),
                bot + int(hw * 0.5)], fill=BONE_MID, outline=LINE, width=8)
    lay.alpha_composite(rgba)
    rgba = lay
    rgba.save(CACHE)
    with open(CACHE.replace(".png", ".json"), "w") as fh:
        import json
        json.dump({"w": rgba.width, "h": rgba.height, "contour": pts}, fh)
    return rgba


def load():
    import json, os
    if not os.path.exists(CACHE):
        build_base()
    img = Image.open(CACHE).convert("RGBA")
    meta = json.load(open(CACHE.replace(".png", ".json")))
    return img, meta


def place(img, meta, x, y, h):
    sc = h / img.height
    w = int(round(img.width * sc))
    return img.resize((w, h), Image.LANCZOS), sc, (x, y, x + w, y + h)


def render(base_img, muscle=0.0, glow=0.0, box=(470, 276, 720, 832)):
    img, meta = load()
    x0, y0, x1, y1 = box
    strip, sc, (ax0, ay0, ax1, ay1) = place(img, meta, x0, y0, y1 - y0)
    out = base_img.convert("RGBA")
    # muscle pulse: brighten the muscle pixels
    if muscle > 0.02:
        a = np.asarray(strip).astype(np.int16)
        r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
        mus = (r - g > 70) & (r > 170) & (b < 140) & (al > 40)
        a[..., 0] = np.where(mus, np.clip(r + 26 * muscle, 0, 255), r)
        a[..., 1] = np.where(mus, np.clip(g + 14 * muscle, 0, 255), g)
        a[..., 2] = np.where(mus, np.clip(b + 8 * muscle, 0, 255), b)
        strip = Image.fromarray(a.astype(np.uint8), "RGBA")
    out.alpha_composite(strip, (ax0, ay0))

    d = ImageDraw.Draw(out)
    cw, ch = ax1 - ax0, ay1 - ay0
    cxs = [ax0 + px * cw for px, py in meta["contour"]]
    cys = [ay0 + py * ch for px, py in meta["contour"]]
    muscle_box = [min(cxs), min(cys), max(cxs), max(cys)]
    # ---- glow ring follows the muscle contour
    if glow > 0.01:
        cw, ch = ax1 - ax0, ay1 - ay0
        ring = [(ax0 + px * cw, ay0 + py * ch) for px, py in meta["contour"]]
        # offset outward from the muscle centre
        cxm = sum(p[0] for p in ring) / len(ring)
        cym = sum(p[1] for p in ring) / len(ring)
        off = 7 + 9 * glow
        ring2 = []
        for px, py in ring:
            vx, vy = px - cxm, py - cym
            L = math.hypot(vx, vy) or 1.0
            ring2.append((px + vx / L * off, py + vy / L * off))
        d.line(ring2 + [ring2[0]], fill=CORAL, width=6, joint="curve")
        # the old coral arrow that ran in from the top right is gone: at card
        # size it read as a stray stroke across the page, not as anatomy.
    return out, muscle_box


def labels(d, box=(470, 276, 720, 832)):
    """Arabic part labels with leaders into the figure."""
    x0, y0, x1, y1 = box
    h = y1 - y0
    fl = font(33)
    lx = 400
    items = [
        ("العضد", 0.14, x0 + (x1 - x0) * 0.52),
        ("العضلة", 0.40, x0 + (x1 - x0) * 0.26),
        ("الوتر", 0.66, x0 + (x1 - x0) * 0.46),
        ("المفصل", 0.75, x0 + (x1 - x0) * 0.40),
        ("الساعد", 0.89, x0 + (x1 - x0) * 0.46),
    ]
    geo = {"labels": [], "leaders": [], "parts": {}}
    fnt = fl
    for text, fy, tx in items:
        ty = y0 + h * fy
        ar(d, (lx, ty - 22), text, fnt, NAVY)
        tw = d.textlength(text, font=fnt, direction="rtl", language="ar")
        geo["labels"].append({"text": text, "box": [lx - tw - 4, ty - 26, lx + 4, ty + 16]})
        d.line([(lx + 12, ty - 8), (tx - 14, ty)], fill=MUTED, width=3)
        d.ellipse([tx - 20, ty - 6, tx - 8, ty + 6], fill=MUTED)
        geo["leaders"].append([lx + 12, ty - 8, tx - 14, ty])
        geo["parts"][text] = [tx - 34, ty - 40, tx + 34, ty + 40]
    return geo
