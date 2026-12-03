#!/usr/bin/env python3
"""Lesson-screen scene for Noor: app chrome + lesson content + animated tutor."""
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ART = "/downloads/noor-art"
W, H = 1080, 1920

CREAM = (255, 247, 235)
BODY = (247, 244, 234)
NAVY = (20, 38, 63)
MUTED = (107, 122, 140)
CORAL = (242, 106, 75)
BLUE = (23, 103, 158)
MINT = (236, 241, 240)
GREEN = (127, 192, 140)
YELLOW = (245, 194, 75)
SKIN = (232, 180, 143)
SKIN_D = (205, 148, 112)

F_CAIRO = "/home/sandbox/.fonts/Cairo[slnt,wght].ttf"
F_NUNITO = "/home/sandbox/.fonts/Nunito[wght].ttf"


def font(path, size, weight=None):
    f = ImageFont.truetype(path, size)
    if weight:
        try:
            f.set_variation_by_name(weight)
        except Exception:
            pass
    return f


def pose(name):
    return Image.open(f"{ART}/{name}.png").convert("RGBA")


def anchor(im):
    a = np.asarray(im)[..., 3]
    rows = np.where((a > 128).any(axis=1))[0]
    top = int(rows[0])
    band = a[top:top + 130]
    ys, xs = np.nonzero(band > 128)
    cx = float(xs.mean()) if len(xs) else im.width / 2.0
    return top, cx


def place(canvas, im, target_top, target_cx, scale=1.0, dx=0.0, dy=0.0):
    top, cx = anchor(im)
    im2 = im.resize((int(im.width * scale), int(im.height * scale)), Image.LANCZOS)
    x = int(round(target_cx - cx * scale + dx))
    y = int(round(target_top - top * scale + dy))
    canvas.alpha_composite(im2, (x, y))
    return im2, (x, y)


def rounded(draw, box, r, fill=None, outline=None, width=1):
    draw.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)


def build_background(muscle=0.0, glow=0.0, chip="الذراع"):
    """The lesson screen behind Noor. muscle: 0 relaxed .. 1 contracted."""
    im = Image.new("RGB", (W, H), BODY)
    d = ImageDraw.Draw(im)

    # ---- header
    d.rectangle([0, 0, W, 190], fill=CREAM)
    ft = font(F_CAIRO, 52, "Bold")
    fs = font(F_CAIRO, 30, "SemiBold")
    d.text((1020, 30), "علوم · الجسم", font=ft, fill=NAVY, anchor="ra",
           direction="rtl", language="ar")
    d.text((1020, 96), "اللقظة ١ من ٦ · الذراع", font=fs, fill=MUTED, anchor="ra",
           direction="rtl", language="ar")
    d.line([(86, 68), (54, 100), (86, 132)], fill=NAVY, width=9, joint="curve")
    rounded(d, [90, 156, 990, 172], 8, fill=(227, 230, 234))
    rounded(d, [90, 156, 90 + int(900 * 0.18), 172], 8, fill=CORAL)

    # ---- lesson card
    rounded(d, [56, 218, 1024, 1000], 44, fill=(255, 255, 255))
    rounded(d, [92, 254, 988, 880], 34, fill=MINT)

    fc = font(F_CAIRO, 30, "Bold")
    tw = d.textlength(chip, font=fc, direction="rtl", language="ar")
    rounded(d, [958 - tw - 34, 282, 958, 344], 20, fill=CREAM)
    d.text((958 - 17, 292), chip, font=fc, fill=NAVY, anchor="ra",
           direction="rtl", language="ar")

    # ---- flat arm diagram
    cx, cy = 520, 606
    sh = (cx - 130, cy - 210)
    el = (cx - 130, cy + 150)
    wr = (cx + 170, cy + 40)
    d.line([sh, el], fill=SKIN, width=112, joint="curve")
    d.line([el, wr], fill=SKIN, width=94, joint="curve")
    d.ellipse([sh[0] - 62, sh[1] - 58, sh[0] + 62, sh[1] + 58], fill=SKIN)
    d.ellipse([wr[0] - 6, wr[1] - 46, wr[0] + 86, wr[1] + 46], fill=SKIN)
    # bone inside the limb
    d.line([sh, el], fill=(255, 255, 255), width=13, joint="curve")
    d.line([el, wr], fill=(255, 255, 255), width=13, joint="curve")
    # biceps: a capsule that thickens when contracted
    th = 40 + 44 * muscle
    ln = 200
    mid = ((sh[0] + el[0]) / 2 + 34, (sh[1] + el[1]) / 2)
    d.rounded_rectangle([mid[0] - th, mid[1] - ln / 2, mid[0] + th, mid[1] + ln / 2],
                        radius=th, fill=CORAL)
    d.ellipse([el[0] - 26, el[1] - 26, el[0] + 26, el[1] + 26], fill=BLUE)

    fl = font(F_CAIRO, 32, "Bold")
    d.text((mid[0] - th - 150, mid[1] - 24), "العضلة", font=fl, fill=NAVY, anchor="ra",
           direction="rtl", language="ar")
    d.line([(mid[0] - th - 136, mid[1] + 6), (mid[0] - th - 20, mid[1] + 6)], fill=NAVY, width=4)
    d.text((el[0] + 40, el[1] + 34), "المفصل", font=fl, fill=MUTED, anchor="ra",
           direction="rtl", language="ar")

    if glow > 0.01:
        ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        od = ImageDraw.Draw(ov)
        r = 170 + 60 * glow
        od.ellipse([mid[0] - r / 2, mid[1] - r / 2, mid[0] + r / 2, mid[1] + r / 2],
                   outline=(242, 106, 75, int(160 * glow)), width=7)
        ax, ay = 880, 470
        od.line([(ax + 90, ay - 30), (ax, ay)], fill=(242, 106, 75, int(230 * glow)), width=8)
        od.polygon([(ax - 4, ay - 26), (ax - 4, ay + 26), (ax - 44, ay)],
                   fill=(242, 106, 75, int(230 * glow)))
        im = Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB")

    fst = font(F_CAIRO, 28, "Bold")
    st = "العضلة مشدودة" if muscle > 0.5 else "العضلة مرتاحة"
    col = CORAL if muscle > 0.5 else MUTED
    tw2 = d.textlength(st, font=fst, direction="rtl", language="ar")
    rounded(d, [130, 276, 130 + tw2 + 44, 334], 20, fill=(255, 255, 255))
    d.text((130 + tw2 + 22, 286), st, font=fst, fill=col, anchor="ra",
           direction="rtl", language="ar")
    return im


def speech_bubble(canvas, text, box=(70, 1180, 520, 1400), tail="right"):
    d = ImageDraw.Draw(canvas)
    rounded(d, box, 36, fill=(255, 255, 255))
    if tail == "right":
        ty = box[3] - 90
        d.polygon([(box[2] - 10, ty), (box[2] + 46, ty + 34), (box[2] - 10, ty + 62)],
                  fill=(255, 255, 255))
    f = font(F_NUNITO, 34, "Bold")
    words = text.split()
    lines, cur = [], ""
    maxw = box[2] - box[0] - 56
    for w in words:
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    y = box[1] + 34
    for ln in lines[:3]:
        d.text(((box[0] + box[2]) / 2, y), ln, font=f, fill=NAVY, anchor="ma")
        y += 50


def bottom_bar(canvas, fr, ar):
    d = ImageDraw.Draw(canvas)
    rounded(d, [56, 1596, 1024, 1776], 40, fill=(255, 255, 255))
    fa = font(F_CAIRO, 30, "SemiBold")
    fn = font(F_NUNITO, 38, "Bold")
    d.text((960, 1626), ar, font=fa, fill=MUTED, anchor="ra",
           direction="rtl", language="ar")
    d.text((540, 1696), fr, font=fn, fill=NAVY, anchor="mm")
    d.ellipse([92, 1626, 172, 1706], fill=CORAL)
    d.polygon([(122, 1648), (122, 1684), (152, 1666)], fill=(255, 255, 255))


def build_lesson_bg(chip="الذراع"):
    """Lesson screen chrome only: header, progress, lesson card, state chip."""
    im = Image.new("RGB", (W, H), BODY)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, W, 190], fill=CREAM)
    ft = font(F_CAIRO, 52, "Bold")
    fs = font(F_CAIRO, 30, "SemiBold")
    d.text((1020, 30), "علوم · الجسم", font=ft, fill=NAVY, anchor="ra",
           direction="rtl", language="ar")
    d.text((1020, 96), "اللقظة ١ من ٦ · الذراع", font=fs, fill=MUTED, anchor="ra",
           direction="rtl", language="ar")
    d.line([(86, 68), (54, 100), (86, 132)], fill=NAVY, width=9, joint="curve")
    rounded(d, [90, 156, 990, 172], 8, fill=(227, 230, 234))
    rounded(d, [90, 156, 90 + int(900 * 0.18), 172], 8, fill=CORAL)
    rounded(d, [56, 218, 1024, 1000], 44, fill=(255, 255, 255))
    rounded(d, [92, 254, 988, 880], 34, fill=MINT)
    fc = font(F_CAIRO, 30, "Bold")
    tw = d.textlength(chip, font=fc, direction="rtl", language="ar")
    rounded(d, [958 - tw - 34, 282, 958, 344], 20, fill=CREAM)
    d.text((958 - 17, 292), chip, font=fc, fill=NAVY, anchor="ra",
           direction="rtl", language="ar")
    return im


def bubble_height(text, width=386):
    f = font(F_NUNITO, 34, "Bold")
    d = ImageDraw.Draw(Image.new("RGB", (10, 10)))
    maxw = width - 56
    lines, cur = [], ""
    for w in text.split():
        t = (cur + " " + w).strip()
        if d.textlength(t, font=f) > maxw and cur:
            lines.append(cur)
            cur = w
        else:
            cur = t
    if cur:
        lines.append(cur)
    return 34 * 2 + 50 * min(3, len(lines))
