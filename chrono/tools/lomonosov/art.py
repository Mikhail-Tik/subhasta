"""Flat things of the bench drawn by hand: the journal's leaves (a scribble that spells nothing: no invented quotation), the
yard behind the panes, a loose note. Usage: python art.py <out dir>"""
import math
import random
import sys
from PIL import Image, ImageDraw, ImageFilter, ImageChops

out = sys.argv[1]
R = random.Random(1756)
S = 2


def paper(w, h, tone=(214, 200, 168)):
    im = Image.new('RGB', (w, h), tone)
    n = Image.effect_noise((w // 6, h // 6), 34).resize((w, h), Image.BICUBIC)
    f = Image.effect_noise((w, h), 14)
    n = ImageChops.add(n, f, 2, 0)
    im = Image.composite(im, Image.new('RGB', (w, h), tuple(int(c * .8) for c in tone)), n.point(lambda v: min(255, int(v * 1.55))))
    d = ImageDraw.Draw(im, 'RGBA')
    for y in range(0, h, 9):   # laid lines
        d.line([(0, y), (w, y)], fill=(120, 100, 66, 13))
    for x in range(40, w, 118):
        d.line([(x, 0), (x, h)], fill=(120, 100, 66, 18), width=2)
    for _ in range(26):   # foxing
        x, y, r = R.random() * w, R.random() * h, R.random() ** 3 * 22 + 2
        d.ellipse([x - r, y - r, x + r, y + r], fill=(134, 92, 44, 20))
    edge = Image.new('L', (w, h), 0)
    e = ImageDraw.Draw(edge)
    e.rectangle([0, 0, w, h], outline=150, width=26)
    edge = edge.filter(ImageFilter.GaussianBlur(30))
    return Image.composite(Image.new('RGB', (w, h), (130, 98, 56)), im, edge.point(lambda v: int(v * .7)))


def word(d, x, y, n, size, ink):
    """a run of pen loops slanted to the right: hairline up, pressed down"""
    pts = []
    for i in range(n * 9):
        t = i / 9
        k = int(t)
        random.seed(k * 7 + int(x * 3 + y))
        tall = random.choice([1, 1, 1, 1.1, 2.1, .9, 1, -1.6])
        a = math.tau * (t - k)
        up = -math.sin(a) * size * (.5 if tall > 0 else .3) * abs(tall) - (size * .1 if tall > 0 else -size * .45)
        px = x + t * size * .62 + math.cos(a) * size * .2 - up * .42
        pts.append((px, y + up + math.sin(t * .8 + x) * size * .06))
    for a, b in zip(pts, pts[1:]):
        w = 1.1 + 2.1 * max(0, (b[1] - a[1]) / size * 3)
        d.line([a, b], fill=ink + (R.randint(170, 235),), width=max(1, round(w * size / 17)))
    return pts[-1][0]


def leaf(w, h, table, seed):
    global R
    R = random.Random(seed)
    im = paper(w, h)
    d = ImageDraw.Draw(im, 'RGBA')
    ink = (52, 32, 18)
    x0, x1, y = w * .1, w * .92, h * .075
    word(d, x0 + w * .2, y, 14, 30 * S // 2, ink)
    y += h * .045
    if table:
        cols = [x0, x0 + w * .07, x0 + w * .3, x0 + w * .53, x1]
        for c in cols[1:-1]:
            d.line([(c - 10, y - 26), (c - 7 + R.random() * 4, h * .43)], fill=ink + (120,), width=2)
        d.line([(x0, y + 6), (x1, y + 9)], fill=ink + (150,), width=2)
        for c in cols[:-1]:
            word(d, c, y, 2 if c == x0 else 7, 19, ink)
        y += h * .036
        while y < h * .40:                   # the rest is left for what the viewer weighs (card.ts)
            word(d, cols[0], y, 1, 19, ink)
            for c, e in zip(cols[1:-1], cols[2:]):
                x = c
                while x < e - w * .075:
                    x = word(d, x, y + R.random() * 3, R.randint(2, 6), 18, ink) + 13
                if R.random() < .4 and c == cols[-2]:
                    word(d, c, y + 22, R.randint(4, 9), 17, ink)
            y += h * R.choice([.028, .034, .05])
            if R.random() < .16:
                d.line([(x0, y - 18), (x1, y - 16)], fill=ink + (90,), width=2)
        # touches of the colours tried, in the margin
        for c, yy in ((0x2e8f94, .27), (0x57a77a, .38), (0x5b1d12, .20), (0x7fb7c4, .13)):
            for _ in range(8):
                x, yq, r = w * .955 + R.gauss(0, 7), h * yy + R.gauss(0, 6), R.random() * 13 + 5
                d.ellipse([x - r, yq - r, x + r, yq + r], fill=((c >> 16), (c >> 8) & 255, c & 255, 90))
    else:
        while y < h * .9:
            if h * .33 < y < h * .62:
                y = h * .64
            x = x0 + (40 if R.random() < .2 else 0)
            while x < x1 - 70:
                x = word(d, x, y + R.random() * 4, R.randint(2, 8), 20, ink) + 15
                if R.random() < .05:
                    break
            y += h * .031
        # the sealed vessel as he would have sketched it: pear, drawn neck, coals
        cx, cy = w * .4, h * .51
        body = [(cx + math.cos(a / 30 * math.tau) * 74, cy + math.sin(a / 30 * math.tau) * 68) for a in range(31)]
        d.line(body, fill=ink + (220,), width=4)
        d.line([(cx + 50, cy - 48), (cx + 150, cy - 128), (cx + 176, cy - 140)], fill=ink + (220,), width=4)
        d.line([(cx + 66, cy - 30), (cx + 158, cy - 116), (cx + 176, cy - 140)], fill=ink + (220,), width=4)
        for i in range(20):
            a = R.random() * math.pi
            d.line([(cx + math.cos(a) * 60, cy + 30 + 30 * R.random()), (cx + math.cos(a) * 46, cy + 42)], fill=ink + (170,), width=3)
        for i in range(15):
            x = cx - 120 + i * 17
            d.arc([x, cy + 76 + R.random() * 10, x + 26, cy + 102], 0, 330, fill=ink + (200,), width=3)
        word(d, cx + 190, cy - 60, 9, 18, ink)
        word(d, cx + 180, cy - 22, 7, 18, ink)
        word(d, cx + 120, cy + 40, 9, 18, ink)
    for _ in range(3):
        x, y, r = R.random() * w, R.random() * h, 3 + R.random() ** 2 * 16
        d.ellipse([x - r, y - r, x + r, y + r * .9], fill=ink + (225,))
        for _ in range(5):
            a = R.random() * 6.3
            q = r * (1.2 + R.random())
            d.ellipse([x + math.cos(a) * q - 2, y + math.sin(a) * q - 2, x + math.cos(a) * q + 2, y + math.sin(a) * q + 2], fill=ink + (220,))
    return im


leaf(1024, 1440, False, 4).save(out + '/leaf-l.png')
leaf(1024, 1440, True, 9).save(out + '/leaf-r.png')
leaf(700, 900, False, 21).save(out + '/note.png')

# the yard in October: a low white sky, wet bare trees, a plank fence, the wooden house over the way
w, h = 1024, 1024
im = Image.new('RGB', (w, h))
d = ImageDraw.Draw(im)
for y in range(h):
    t = y / h
    d.line([(0, y), (w, y)], fill=(int(214 - 24 * t), int(224 - 22 * t), int(233 - 26 * t)))
R = random.Random(3)
cloud = Image.effect_noise((40, 24), 90).resize((w, h), Image.BICUBIC).filter(ImageFilter.GaussianBlur(24))
im = Image.composite(im, Image.new('RGB', (w, h), (178, 190, 203)), cloud.point(lambda v: min(255, int(v * 1.4))))
d = ImageDraw.Draw(im, 'RGBA')
d.polygon([(0, 700), (0, 610), (250, 520), (470, 612), (470, 760)], fill=(112, 108, 106, 255))
d.rectangle([30, 640, 450, 800], fill=(98, 84, 74, 255))
for i in range(9):
    d.line([(30, 655 + i * 17), (450, 655 + i * 17)], fill=(70, 58, 50, 255), width=3)
for x in (90, 210, 330):
    d.rectangle([x, 680, x + 46, 745], fill=(58, 60, 66, 255), outline=(150, 142, 130, 255), width=5)


def branch(x, y, a, l, wd):
    if l < 9:
        return
    x2, y2 = x + math.cos(a) * l, y - math.sin(a) * l
    d.line([(x, y), (x2, y2)], fill=(66, 60, 58, 255), width=max(1, int(wd)))
    for _ in range(2 if l > 40 else 3):
        branch(x2, y2, a + R.gauss(0, .42), l * R.uniform(.62, .84), wd * .66)
    if l < 34 and R.random() < .3:
        d.ellipse([x2 - 3, y2 - 3, x2 + 4, y2 + 3], fill=(170, 120, 52, 220))


for x, l, wd in ((620, 118, 17), (820, 150, 22), (980, 100, 13), (520, 84, 10)):
    branch(x, 850, math.pi / 2 + R.gauss(0, .06), l, wd)
d.rectangle([0, 850, w, h], fill=(108, 98, 76, 255))
for x in range(-5, w, 21):
    t = R.randint(-7, 8)
    d.rectangle([x, 800 + t, x + 18, 940], fill=(104 + t * 2, 92 + t, 82 + t, 255), outline=(66, 58, 52, 255))
im.filter(ImageFilter.GaussianBlur(2.4)).save(out + '/yard.png')
