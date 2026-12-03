#!/usr/bin/env python3
"""Anatomical arm diagram for the Noor lesson screen (textbook cut-away style).

Front view: shoulder -> upper arm (biceps in front of the humerus) -> elbow
joint -> forearm (radius + ulna). Skin is a pale wash with a clear outline so
the bones and the muscle stay visible, the way a primary-school science figure
is drawn. Muscle: fusiform belly with a tendon at each end.
"""
import math
import numpy as np
from PIL import Image, ImageDraw, ImageFont

NAVY = (20, 38, 63)
MUTED = (107, 122, 140)
CORAL = (242, 106, 75)
BLUE = (23, 103, 158)

SKIN_IN = (253, 236, 222)
SKIN_OUT = (243, 216, 196)
SKIN_LINE = (150, 104, 78)

BONE_IN = (255, 253, 247)
BONE_OUT = (232, 220, 200)
BONE_LINE = (168, 150, 124)

MUSC_IN = (244, 130, 100)
MUSC_OUT = (172, 50, 32)
MUSC_LINE = (124, 34, 22)

TEND_IN = (255, 252, 245)
TEND_OUT = (238, 227, 210)
TEND_LINE = (182, 164, 142)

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


def resample(pts, n):
    seg = [math.dist(pts[i], pts[i + 1]) for i in range(len(pts) - 1)]
    total = sum(seg) or 1.0
    out = []
    for k in range(n):
        t = total * k / (n - 1)
        acc = 0.0
        for i, L in enumerate(seg):
            if acc + L >= t or i == len(seg) - 1:
                r = 0.0 if L == 0 else (t - acc) / L
                out.append((pts[i][0] + (pts[i + 1][0] - pts[i][0]) * r,
                            pts[i][1] + (pts[i + 1][1] - pts[i][1]) * r))
                break
            acc += L
    return out


def taper(pts, widths, n=110):
    c = resample(pts, n)
    w = []
    for k in range(n):
        t = k / (n - 1) * (len(widths) - 1)
        i = min(int(t), len(widths) - 2)
        r = t - i
        w.append(widths[i] * (1 - r) + widths[i + 1] * r)
    left, right = [], []
    for k in range(n):
        p, q, r0 = c[k], c[min(k + 1, n - 1)], c[max(k - 1, 0)]
        tx, ty = q[0] - r0[0], q[1] - r0[1]
        L = math.hypot(tx, ty) or 1.0
        nx, ny = -ty / L, tx / L
        left.append((p[0] + nx * w[k] / 2, p[1] + ny * w[k] / 2))
        right.append((p[0] - nx * w[k] / 2, p[1] - ny * w[k] / 2))
    return left + right[::-1], c, w


def spindle(cx, cy, length, halfw, n=54, bulge=0.86):
    l, r = [], []
    for k in range(n + 1):
        t = k / n
        y = cy - length / 2 + length * t
        s = math.sin(math.pi * (t ** bulge))
        w = halfw * (s ** 0.62)
        l.append((cx - w, y))
        r.append((cx + w, y))
    return l + r[::-1]


def offset(pts, c, dd):
    out = []
    for x, y in pts:
        vx, vy = x - c[0], y - c[1]
        L = math.hypot(vx, vy) or 1.0
        out.append((x + vx / L * dd, y + vy / L * dd))
    return out


def rot(p, o, deg):
    a = math.radians(deg)
    dx, dy = p[0] - o[0], p[1] - o[1]
    return (o[0] + dx * math.cos(a) - dy * math.sin(a),
            o[1] + dx * math.sin(a) + dy * math.cos(a))


def grad_fill(img, poly, center, radius, c_in, c_out, power=1.5):
    if len(poly) < 3:
        return img
    xs = [p[0] for p in poly]
    ys = [p[1] for p in poly]
    x0, y0 = int(max(0, min(xs) - 2)), int(max(0, min(ys) - 2))
    x1, y1 = int(min(img.width, max(xs) + 3)), int(min(img.height, max(ys) + 3))
    if x1 <= x0 or y1 <= y0:
        return img
    w, h = x1 - x0, y1 - y0
    m = Image.new("L", (w, h), 0)
    ImageDraw.Draw(m).polygon([(p[0] - x0, p[1] - y0) for p in poly], fill=255)
    yy, xx = np.mgrid[0:h, 0:w]
    dd = np.sqrt((xx + x0 - center[0]) ** 2 + (yy + y0 - center[1]) ** 2) / max(radius, 1)
    t = np.clip(dd, 0, 1) ** power
    arr = np.zeros((h, w, 3), dtype=np.uint8)
    for i in range(3):
        arr[..., i] = (c_in[i] * (1 - t) + c_out[i] * t).astype(np.uint8)
    img.paste(Image.fromarray(arr, "RGB"), (x0, y0), m)
    return img


def outline(d, poly, col, width=3):
    d.line(list(poly) + [poly[0]], fill=col, width=width, joint="curve")


def circle(cx, cy, r, n=40):
    return [(cx + r * math.cos(i * 2 * math.pi / n), cy + r * math.sin(i * 2 * math.pi / n))
            for i in range(n)]


def ellipse(cx, cy, rx, ry, n=48):
    return [(cx + rx * math.cos(i * 2 * math.pi / n), cy + ry * math.sin(i * 2 * math.pi / n))
            for i in range(n)]


SH = (470, 372)
EL = (470, 700)
FORE_LEN = 330
FORE_REL = -14.0
FORE_FLEX = -30.0


def render(img, muscle=0.0, glow=0.0):
    m = float(max(0.0, min(1.0, muscle)))
    d = ImageDraw.Draw(img)
    ang = FORE_REL + (FORE_FLEX - FORE_REL) * m
    wr = (EL[0] + FORE_LEN * math.cos(math.radians(ang)),
          EL[1] + FORE_LEN * math.sin(math.radians(ang)))
    fmid = ((EL[0] + wr[0]) / 2, (EL[1] + wr[1]) / 2)
    da = ang - FORE_REL

    # ---------------- skin: forearm then upper arm
    fa, _, _ = taper([EL, fmid, wr], [102, 92, 76, 62])
    img = grad_fill(img, fa, (EL[0] + 30, EL[1] - 40), 300, SKIN_IN, SKIN_OUT, 1.25)
    d = ImageDraw.Draw(img)
    outline(d, fa, SKIN_LINE, 3)
    d.ellipse([wr[0] - 32, wr[1] - 32, wr[0] + 32, wr[1] + 32], fill=SKIN_OUT)
    outline(d, circle(wr[0], wr[1], 32), SKIN_LINE, 3)

    ua, _, _ = taper([(470, 352), (470, 450), (470, 560), (470, 690)],
                     [128, 152, 132, 104])
    img = grad_fill(img, ua, (470 - 30, 440), 280, SKIN_IN, SKIN_OUT, 1.25)
    d = ImageDraw.Draw(img)
    outline(d, ua, SKIN_LINE, 3)
    cap = ellipse(470, 352, 64, 34)
    d.polygon(cap, fill=SKIN_OUT)
    img = grad_fill(img, cap, (470 - 12, 338), 70, SKIN_IN, SKIN_OUT, 1.3)
    d = ImageDraw.Draw(img)
    outline(d, cap, SKIN_LINE, 3)

    # ---------------- humerus
    hum = [(470 - 16, 404), (470 - 13, 540), (470 - 16, 646),
           (470 + 16, 646), (470 + 13, 540), (470 + 16, 404)]
    img = grad_fill(img, hum, (470 - 6, 520), 130, BONE_IN, BONE_OUT, 1.2)
    d = ImageDraw.Draw(img)
    outline(d, hum, BONE_LINE, 2)
    hh = circle(470, 398, 33)
    img = grad_fill(img, hh, (470 - 10, 388), 55, BONE_IN, BONE_OUT, 1.3)
    d = ImageDraw.Draw(img)
    outline(d, hh, BONE_LINE, 2)
    cd = ellipse(470, 660, 32, 24)
    img = grad_fill(img, cd, (470 - 10, 652), 50, BONE_IN, BONE_OUT, 1.3)
    d = ImageDraw.Draw(img)
    outline(d, cd, BONE_LINE, 2)

    # ---------------- forearm bones: radius + ulna
    for (ox, wdt) in ((-19, 19), (19, 17)):
        p0 = rot((EL[0] + ox * 0.4, EL[1] - 6), EL, da)
        p1 = rot((fmid[0] + ox, fmid[1]), EL, da)
        p2 = rot((wr[0] - 8, wr[1] + ox * 0.6), EL, da)
        b, _, _ = taper([p0, p1, p2], [wdt * 1.15, wdt * 0.92, wdt * 1.1])
        img = grad_fill(img, b, p1, 110, BONE_IN, BONE_OUT, 1.2)
        d = ImageDraw.Draw(img)
        outline(d, b, BONE_LINE, 2)
    rh = rot((EL[0] + 15, EL[1] - 2), EL, da)
    d.ellipse([rh[0] - 15, rh[1] - 15, rh[0] + 15, rh[1] + 15], fill=BONE_OUT,
              outline=BONE_LINE, width=2)

    # ---------------- elbow joint
    d.arc([EL[0] - 44, EL[1] - 44, EL[0] + 44, EL[1] + 44], 150, 390, fill=BLUE, width=6)

    # ---------------- biceps
    length = 170 - 34 * m
    halfw = 36 + 10 * m
    cy = 528 - 2 * m
    top = cy - length / 2
    bot = cy + length / 2
    dt_bot = EL[1] - 30
    for (ox, tx_, ty_) in ((-8, 452, 392), (8, 490, 396)):
        tb, _, _ = taper([(470 + ox, top + 14), ((470 + ox + tx_) / 2, 462), (tx_, ty_)],
                         [13, 10, 12])
        img = grad_fill(img, tb, (tx_, ty_), 90, TEND_IN, TEND_OUT, 1.1)
        d = ImageDraw.Draw(img)
        outline(d, tb, TEND_LINE, 2)
    dt = [(470 - 12, top + length * 0.48), (470 - 11, bot), (470 - 7, dt_bot),
          (470 + 7, dt_bot), (470 + 11, bot), (470 + 12, top + length * 0.48)]
    img = grad_fill(img, dt, (470 - 6, bot), 110, TEND_IN, TEND_OUT, 1.1)
    d = ImageDraw.Draw(img)
    outline(d, dt, TEND_LINE, 2)
    belly = spindle(470, cy, length, halfw)
    img = grad_fill(img, belly, (470 + halfw * 0.28, cy - length * 0.18),
                    halfw * 2.2, MUSC_IN, MUSC_OUT, 1.1)
    d = ImageDraw.Draw(img)
    outline(d, belly, MUSC_LINE, 3)
    stri = Image.new("RGBA", img.size, (0, 0, 0, 0))
    sd = ImageDraw.Draw(stri)
    for k in (-0.30, -0.02, 0.26):
        y = cy + length * k
        w = halfw * math.sin(math.pi * ((y - (cy - length / 2)) / length)) ** 0.62 * 0.9
        sd.arc([470 - w, y - w * 0.5, 470 + w, y + w * 0.5], 200, 340,
               fill=(120, 34, 22, 80), width=3)
    bm = Image.new("L", img.size, 0)
    ImageDraw.Draw(bm).polygon(belly, fill=255)
    img.paste(stri.convert("RGB"), (0, 0),
              Image.composite(stri.split()[3], Image.new("L", img.size, 0), bm))
    d = ImageDraw.Draw(img)

    # ---------------- glow ring + arrow on the belly
    if glow > 0.01:
        ring = offset(belly, (470, cy), 9 + 10 * glow)
        d.line(ring + [ring[0]], fill=CORAL, width=7, joint="curve")
        ax, ay = 916, 330
        bx, by = 470 + halfw + 44, cy - length * 0.20
        d.line([(ax, ay), (ax - 96, ay + 66), (bx + 34, by - 22), (bx, by)],
               fill=CORAL, width=9, joint="curve")
        d.polygon([(bx + 8, by - 22), (bx - 18, by - 10), (bx - 2, by + 18)], fill=CORAL)

    # ---------------- labels
    fl = font(34)
    fs = font(28, "SemiBold")
    lx = 286
    ar(d, (lx, 424), "العضد", fl, NAVY)
    d.line([(lx + 12, 436), (410, 466)], fill=MUTED, width=3)
    d.ellipse([404, 460, 416, 472], fill=MUTED)

    ar(d, (lx, 536), "العضلة", fl, NAVY)
    d.line([(lx + 12, 548), (470 - halfw - 36, cy + 2), (470 - halfw - 8, cy + 2)],
           fill=MUTED, width=3, joint="curve")
    d.ellipse([470 - halfw - 14, cy - 4, 470 - halfw - 2, cy + 8], fill=MUTED)

    ar(d, (lx, 664), "الوتر", fl, NAVY)
    d.line([(lx + 12, 676), (456, dt_bot - 26)], fill=MUTED, width=3)
    d.ellipse([450, dt_bot - 32, 462, dt_bot - 20], fill=MUTED)

    ar(d, (312, 828), "المفصل", fl, NAVY)
    d.line([(322, 816), (438, 744)], fill=MUTED, width=3)
    d.ellipse([432, 738, 444, 750], fill=MUTED)

    px, py = fmid
    nx, ny = math.cos(math.radians(ang + 90)), math.sin(math.radians(ang + 90))
    tx, ty = px + nx * 70, py + ny * 70
    ar(d, (880, ty - 24), "الساعد", fl, NAVY, anchor="la")
    d.line([(874, ty - 12), (tx + 10, ty + 2)], fill=MUTED, width=3)
    d.ellipse([tx + 4, ty - 4, tx + 16, ty + 8], fill=MUTED)

    # ---------------- state chip
    st = "العضلة مشدودة" if m > 0.5 else "العضلة مرتاحة"
    col = CORAL if m > 0.5 else MUTED
    tw = d.textlength(st, font=fs, direction="rtl", language="ar")
    d.rounded_rectangle([130, 280, 130 + tw + 46, 340], radius=20, fill=(255, 255, 255))
    ar(d, (130 + tw + 24, 292), st, fs, col)
    return img
