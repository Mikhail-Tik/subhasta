"""The backs of the books of the study's shelf, a picture for the script beside it: raised cords, gold lines, titles on a red label or by hand on vellum.
The titles are those of the real books, shortened as binders did; the bindings themselves are ours."""
import random
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
import numpy as np
SAYS = {'boerhaave': ('BOERHAAVE', 'ELEMENTA', 'CHEMIÆ', 'T. I'), 'stahl': ('Stahlii', 'fundam.', 'Chymiæ', '1723'), 'teichmeyer': ('TEICH=', 'MEYERI', 'INSTIT.', 'CHEM.'), 'stabel': ('STABEL', 'CHYMIA', 'DOGMAT.', ''), 'wolff': ('Wolfii', 'Experim.', 'Physica', 'P. I'),
        'henckel': ('HENCKEL', 'PYRITO=', 'LOGIA', '1725'), 'kunckel': ('KUNCKEL', 'COLLEG.', 'PHYSICO=', 'CHYM.'), 'boyle': ('Boyle', 'de pond.', 'ignis', ''), 'hoffmann': ('HOFFMANNI', 'OBSERVAT.', 'PHYS. CHYM.', ''), 'commentarii': ('NOVI', 'COMMENT.', 'ACAD.', 'PETROP. I')}
SKIN = {'calf': (104, 66, 38), 'calf2': (70, 47, 36), 'vellum': (206, 187, 146)}
SERIF = '/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf'
HAND = '/usr/share/fonts/truetype/liberation/LiberationSerif-Italic.ttf'
TALL, WIDE = 1536, 320


def back(tall, thick, skin, cords, name, r):
    n = np.random.default_rng(sum(map(ord, name)))
    base = np.array(SKIN[skin], 'f4')
    def cloud(s):
        a = Image.fromarray((n.random((TALL // s + 2, WIDE // s + 2)) * 255).astype('u1')).resize((WIDE, TALL), Image.BICUBIC)
        return np.asarray(a, 'f4') / 255 - .5
    v = 1 + cloud(90) * .34 + cloud(24) * .22 + cloud(5) * .16
    y = np.linspace(0, 1, TALL)[:, None]
    x = np.abs(np.linspace(-1, 1, WIDE))[None, :]
    v = v * (1 - .22 * x ** 4) * (1 - .30 * np.exp(-((y - .5) ** 2 - .25) ** 2 / .0006))
    a = base[None, None] * v[:, :, None]
    light = skin == 'vellum'
    im = Image.fromarray(np.clip(a, 0, 255).astype('u1'))
    d = ImageDraw.Draw(im)
    gold = (92, 62, 30) if light else (206, 160, 74)
    pos = [(b + 1) / (cords + 1) * TALL for b in range(cords)]
    if not light:
        for p in pos + [24, TALL - 24]:
            for e in (-26, 26):
                d.line([(6, p + e), (WIDE - 6, p + e)], fill=gold, width=5)
        gaps = [0] + pos + [TALL]
        for k in range(len(gaps) - 1):                      # a small flower in each field but the title's
            if k == 1: continue
            c = (gaps[k] + gaps[k + 1]) / 2
            for q in range(4):
                dx, dy = ((0, -1), (1, 0), (0, 1), (-1, 0))[q]
                d.ellipse([WIDE / 2 + dx * 24 - 11, c + dy * 24 - 11, WIDE / 2 + dx * 24 + 11, c + dy * 24 + 11], fill=gold)
            d.ellipse([WIDE / 2 - 6, c - 6, WIDE / 2 + 6, c + 6], fill=gold)
    top, end = pos[0] + 34, pos[1] - 34
    if light: top, end = pos[0] - 190, pos[0] + 230
    elif True:
        d.rectangle([4, top, WIDE - 4, end], fill=(98, 26, 20) if skin == 'calf' else (38, 24, 18)); d.rectangle([12, top + 8, WIDE - 12, end - 8], outline=gold, width=3)
    words = [w for w in SAYS[name] if w]
    step = (end - top - 24) / len(words)
    squeeze = tall / TALL / (1.5708 * thick / WIDE)          # what is drawn stands upright on the page: the picture is wider or narrower than the back
    for i, w in enumerate(words):
        f = ImageFont.truetype(HAND if light else SERIF, 150)
        b = f.getbbox(w)
        t = Image.new('L', (b[2] - b[0] + 8, b[3] - b[1] + 8)); ImageDraw.Draw(t).text((4 - b[0], 4 - b[1]), w, font=f, fill=255, stroke_width=3 if light else 0, stroke_fill=255)
        k = step * .74 / t.size[1]
        wide = min(WIDE * (.72 if light else .74), t.size[0] * k * squeeze)
        t = t.resize((max(1, int(wide)), max(1, int(min(step * .74, t.size[1] * k)))), Image.LANCZOS)
        if light: t = t.rotate(r.gauss(0, 1.2), expand=True, resample=Image.BICUBIC)
        im.paste((34, 20, 12) if light else (222, 178, 92), (int((WIDE - t.size[0]) / 2), int(top + 12 + step * i + (step - t.size[1]) / 2)), t)
    # years of hands: the gold rubbed, the head and the joints worn to the bare skin
    a = np.asarray(im, 'f4'); rub = np.clip(cloud(9) * 2.2 + cloud(3) * 1.1 - .42, 0, 1)[:, :, None]
    bare = base * (1.05 if light else 1.35)
    a = a * (1 - rub * .8) + bare * rub * .8
    head = (np.exp(-(y / .016) ** 2) + np.exp(-((1 - y) / .02) ** 2))[:, :, None] * (.5 + cloud(14)[:, :, None])
    a = a * (1 - np.clip(head, 0, 1) * .5) + bare * 1.15 * np.clip(head, 0, 1) * .5
    return Image.fromarray(np.clip(a, 0, 255).astype('u1')).filter(ImageFilter.GaussianBlur(.6))


def spines(out, books):
    r = random.Random(7)
    im = Image.new('RGB', (WIDE * len(books), TALL))
    for i, (tall, thick, skin, cords, name) in enumerate(books):
        im.paste(ImageOps.mirror(back(tall, thick, skin, cords, name, r)), (WIDE * i, 0))      # study.py unrolls a back from its right joint
    im.save(out)
    p = Image.new('RGB', (256, 128), (214, 202, 172)); d = ImageDraw.Draw(p)      # a jar's slip: a hand's strokes, no words claimed
    d.rectangle([8, 8, 248, 120], outline=(90, 66, 44), width=2)
    for y, a, b in ((44, 34, 210), (84, 60, 180)):
        q = [(x, y + 9 * np.sin(x * .33) * (.4 + .6 * abs(np.sin(x * .07))) + r.gauss(0, 1.5)) for x in range(a, b, 3)]
        d.line(q, fill=(52, 36, 26), width=4)
    p.save(out.replace('spines', 'label'))
    p = Image.new('RGB', (128, 1024), (222, 212, 184)); d = ImageDraw.Draw(p)
    for i in range(61):
        y = 20 + i * 16.3; w = 34 if i % 10 == 0 else 24 if i % 5 == 0 else 15
        for x0, s in ((52, -1), (76, 1)): d.line([(x0, y), (x0 + s * w * .8, y)], fill=(46, 34, 26), width=3 if i % 10 == 0 else 2)
    p.save(out.replace('spines', 'scale'))
