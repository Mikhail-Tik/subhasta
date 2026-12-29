"""tools/austerlitz/emblem.py — the middle of the colour, the gilded head of its staff and its silver band, after Viskovatov (part 9, St Petersburg, 1900; public domain).
The eagle is painted anew over his drawing 1224, line for line where the print shows a line: every point below was read off that print, laid 1600 to the disc and its rim; the colours are
those his text names (p. 42): light orange disc, black two-headed eagle, green laurel tied with a light blue ribbon, red shield; its border, St Andrew's chain, crowns, sceptre and orb gold.
The print is 25 mm across, so the small things inside the wings and crowns are drawn as such things were, not copied. The head and the band are drawing 1225 itself.
python3 emblem.py <the scan of drawings 1224 and 1225> <eagle.webp> <leaf.webp> <band.webp>      (Pillow, numpy)"""
import math, random, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
K, N = 2, 1024          # two points of the work to one of the print's 1600; the picture that is kept
R = random.Random(1797)
im = Image.new('RGB', (1600 * K, 1600 * K), (222, 146, 70)); d = ImageDraw.Draw(im)
def bez(p, n=26):
    """a smooth line through the points (Catmull–Rom)"""
    if len(p) < 3: return [(p[0][0] + (p[-1][0] - p[0][0]) * i / n, p[0][1] + (p[-1][1] - p[0][1]) * i / n) for i in range(n + 1)]
    q = [(2 * p[0][0] - p[1][0], 2 * p[0][1] - p[1][1])] + list(p) + [(2 * p[-1][0] - p[-2][0], 2 * p[-1][1] - p[-2][1])]; o = []
    for a, b, c, e in zip(q, q[1:], q[2:], q[3:]):
        for i in range(n): t = i / n; o.append(tuple(.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3) for k in (0, 1)))
    return o + [tuple(p[-1])]
def poly(p, c): d.polygon([(x * K, y * K) for x, y in p], fill=c)
def shape(p, c): poly(bez(list(p) + [p[0]]), c)
def brush(p, w, c, thin=(.15, .1), steps=24):
    """one stroke: it swells and goes out; `thin` how narrow it begins and ends"""
    q = bez(p, steps); m = len(q)
    for i, (x, y) in enumerate(q):
        u = i / (m - 1); r = .5 * w * min(1, thin[0] + (1 - thin[0]) * min(1, u / .3), thin[1] + (1 - thin[1]) * min(1, (1 - u) / .35)); d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=c)
def dot(x, y, r, c): d.ellipse([(x - r) * K, (y - r) * K, (x + r) * K, (y + r) * K], fill=c)
def pearl(x, y, r, c=(224, 178, 84)): dot(x, y, r + 3, (96, 56, 16)); dot(x, y, r, c); dot(x - r * .3, y - r * .3, r * .38, (255, 238, 176))
flip = lambda p, m=804: [(2 * m - x, y) for x, y in p]
GOLD, DEEP, LIGHT = (212, 160, 62), (112, 66, 18), (252, 226, 146)
# --- laurel: two branches from the bow up to either side of the crown; leaves in threes, berries between
def branch(line, seed):
    r = random.Random(seed); q = bez(line, 60); n = len(q); brush(line, 13, (58, 62, 24), (.8, .4)); j = 0; leaves = []
    for k in range(27):
        u = .02 + .955 * (k / 26) ** .97; i = min(n - 2, int(u * (n - 1))); x, y = q[i]; a = math.atan2(q[i + 1][1] - y, q[i + 1][0] - x); size = (176 - 40 * u) * r.uniform(.88, 1.12)
        for side in ((-1, 1, 0) if k % 2 else (1, -1)): leaves.append((u + r.uniform(0, .02), x, y, a + side * r.uniform(.42, .72) + r.uniform(-.07, .07), size * (.92 if side else 1.05), side))
        if k % 4 == 1: s = r.choice((-1, 1)); b = a + s * 1.25; brush([(x, y), (x + 62 * math.cos(b), y + 62 * math.sin(b))], 5, (58, 62, 24), (.8, .8)); dot(x + 70 * math.cos(b), y + 70 * math.sin(b), 15, (44, 50, 20)); dot(x + 66 * math.cos(b), y + 65 * math.sin(b), 6, (150, 156, 84))
    for u, x, y, a, l, side in leaves:
        c, s = math.cos(a), math.sin(a); bow = side * -.10 * l; at = lambda t, w: (x + c * l * t - s * (w + bow * 4 * t * (1 - t)), y + s * l * t + c * (w + bow * 4 * t * (1 - t))); W = .155 * l
        prof = lambda t: W * (math.sin(math.pi * t ** .82) ** .9); up_ = [at(t / 14, prof(t / 14)) for t in range(15)]; lo = [at(t / 14, -prof(t / 14)) for t in range(15)]; g = r.uniform(.84, 1.14); sh = lambda c0: tuple(int(min(255, v * g)) for v in c0)
        rim = [at(t / 14, prof(t / 14) + 4) for t in range(15)] + [at(t / 14, -prof(t / 14) - 4) for t in range(14, -1, -1)]; poly(rim, (24, 34, 14)); lit, dim = ((92, 124, 50), (46, 74, 30)) if math.cos(a + 1.2) < .2 else ((46, 74, 30), (92, 124, 50))
        mid = [at(t / 14, 0) for t in range(15)]; poly(up_ + mid[::-1], sh(lit)); poly(lo + mid[::-1], sh(dim)); brush([at(.03, 0), at(.5, 0), at(.93, 0)], 4.5, (178, 190, 110), (.9, .2))
branch([(742, 1330), (560, 1290), (330, 1130), (215, 900), (205, 640), (300, 390), (440, 268)], 5); branch([(862, 1330), (1050, 1290), (1270, 1130), (1385, 900), (1395, 640), (1300, 390), (1150, 268)], 8)
# --- the ribbon: a bow and four ends
BLUE, BD, BL = (112, 156, 188), (44, 78, 110), (196, 222, 236)
for p in ([(800, 1330), (740, 1390), (690, 1440), (590, 1468)], [(806, 1330), (870, 1390), (930, 1420), (1070, 1450)], [(796, 1330), (786, 1400), (762, 1440), (730, 1478)], [(812, 1330), (826, 1400), (852, 1440), (880, 1472)]): brush(p, 44, BD, (.5, .8)); brush(p, 35, BLUE, (.5, .8)); brush([(x - 6, y - 5) for x, y in p], 9, BL, (.4, .3))
for m in (lambda p: p, flip):
    loop = m([(800, 1322), (762, 1268), (716, 1262), (700, 1304), (738, 1336), (800, 1326)]); shape(loop, BD); shape([(804 + (x - 804) * .90 + (2 if x > 804 else -2), 1303 + (y - 1303) * .80) for x, y in loop], BLUE); shape([(752 if m([(0, 0)])[0][0] == 0 else 856, 1296), *[(x + (752 if m([(0, 0)])[0][0] == 0 else 856), y + 1296) for x, y in ((14, -10), (26, 6), (4, 14))]], BD); brush(m([(786, 1300), (752, 1276), (722, 1280)]), 8, BL)
dot(804, 1326, 24, BD); dot(804, 1326, 18, BLUE); dot(798, 1320, 6, BL)
# --- sceptre and orb behind the claws
brush([(432, 760), (522, 1022)], 32, DEEP, (.9, .9)); brush([(434, 764), (521, 1018)], 21, GOLD, (.9, .9)); brush([(430, 768), (514, 1010)], 6, LIGHT, (.6, .6))
for x, y in ((452, 818), (476, 890), (500, 962)): brush([(x - 20, y + 7), (x + 20, y - 7)], 12, DEEP, (.9, .9)); brush([(x - 17, y + 5), (x + 17, y - 6)], 6, LIGHT, (.9, .9))
shape([(430, 768), (404, 742), (396, 706), (420, 722), (426, 690), (442, 718), (462, 698), (456, 736), (440, 766)], DEEP); shape([(430, 760), (411, 740), (407, 722), (423, 734), (429, 708), (440, 730), (453, 716), (449, 738)], GOLD)
dot(1092, 974, 82, DEEP); dot(1092, 974, 75, GOLD); dot(1070, 948, 33, (236, 194, 100)); dot(1062, 938, 13, LIGHT); brush([(1018, 966), (1092, 986), (1166, 962)], 19, DEEP, (.9, .9)); brush([(1020, 965), (1092, 984), (1164, 961)], 10, LIGHT, (.9, .9)); brush([(1094, 892), (1100, 930), (1096, 980)], 17, DEEP, (.9, .9)); brush([(1094, 894), (1099, 930), (1096, 976)], 9, LIGHT, (.9, .9))
for w, c in ((19, DEEP), (10, GOLD)): brush([(1092, 896), (1092, 818)], w, c, (.9, .9)); brush([(1064, 850), (1120, 850)], w, c, (.9, .9))
# --- the eagle: tail, legs, wings, body, necks, heads
BLACK, COAL, GREY, EDGE = (17, 16, 19), (40, 38, 43), (92, 86, 88), (142, 118, 84)
def feather(p, w, vane=EDGE): brush(p, w + 7, (6, 6, 8), (.7, .25)); brush(p, w, COAL, (.7, .2)); brush([(x + w * .20, y + w * .16) for x, y in p], w * .42, BLACK, (.5, .1)); brush([(x - w * .16, y - w * .20) for x, y in p], max(2.5, w * .13), vane, (.3, .1))
for a, l in ((-.42, 168), (.42, 168), (-.22, 196), (.22, 196), (0, 212)): feather([(804, 1000), (804 + .55 * l * math.sin(a), 1000 + .55 * l * math.cos(a)), (804 + l * math.sin(a * 1.1), 1000 + l * math.cos(a * 1.1))], 46)
for m in (lambda p: p, flip):
    # the leg goes out level to the thing it holds
    feather(m([(742, 930), (700, 1000), (712, 1066)]), 74); brush(m([(716, 1048), (640, 1066), (560, 1056)]), 34, DEEP, (.8, .7)); brush(m([(716, 1044), (640, 1062), (562, 1052)]), 22, GOLD, (.8, .7))
    for x in (690, 660, 630, 600): brush(m([(x, 1050), (x - 6, 1072)]), 4, DEEP, (.9, .9))
    for t in ([(572, 1054), (530, 1040), (500, 1016), (492, 996)], [(572, 1058), (528, 1062), (498, 1078)], [(576, 1062), (556, 1092), (566, 1116)], [(566, 1050), (548, 1020), (556, 1000)]): brush(m(t), 19, DEEP, (.9, .25)); brush(m(t), 11, GOLD, (.9, .2))
    # the wing: ten long feathers from the shoulder, hanging outward one under another, then two rows of coverts, then the bow of the wing
    n = 10
    for i in range(n - 1, -1, -1):
        u = i / (n - 1); tip = (338 + 300 * u ** 1.05, 612 + 330 * u ** .92); root = (690 + 16 * u, 640 + 190 * u); b = (.5 * (tip[0] + root[0]) + 8, .5 * (tip[1] + root[1]) + 24 - 8 * u); feather(m([root, b, tip]), 40 - 5 * u)
        if m([(0, 0)])[0][0] == 0 or True: brush(m([root, b, (tip[0] + 26, tip[1] - 2)]), 2.6, GREY, (.8, .3))
    for row_, (x0, s, w) in enumerate(((560, 1.0, 34), (626, .92, 30))):
        for i in range(7, -1, -1): u = i / 7; y = 628 + 205 * u * s; feather(m([(x0 + 92, y - 8), (x0 + 44 + 22 * u, y + 6), (x0 + 6 + 40 * u, y + 20)]), w, (120, 104, 82))
    brush(m([(352, 606), (470, 612), (590, 606), (676, 642), (716, 712), (724, 800)]), 34, (6, 6, 8), (.12, .5)); brush(m([(372, 606), (470, 610), (590, 604), (672, 640), (710, 712), (718, 790)]), 22, COAL, (.12, .5)); brush(m([(400, 602), (480, 604), (590, 596), (668, 632), (704, 702)]), 5, (176, 146, 98), (.2, .2))
shape([(804, 640), (730, 690), (706, 790), (716, 900), (752, 1000), (804, 1050), (856, 1000), (892, 900), (902, 790), (878, 690)], BLACK)
for m in (lambda p: p, flip):
    # the neck bends outward, the head looks away; small feathers down it
    neck = [(786, 800), (786, 700), (748, 624), (690, 570), (656, 556)]; brush(m(neck), 96, (6, 6, 8), (1, .62), 40); brush(m(neck), 84, COAL, (1, .60), 40)
    q = bez(neck, 9)
    for i in range(4, len(q) - 3, 2):
        (x, y), (x2, y2) = q[i], q[i + 1]; a = math.atan2(y2 - y, x2 - x)
        for k in (-1, 0, 1): cx, cy = x - math.sin(a) * 26 * k, y + math.cos(a) * 26 * k; brush(m([(cx - 9 * math.sin(a) + 5 * math.cos(a), cy + 9 * math.cos(a) + 5 * math.sin(a)), (cx - 12 * math.cos(a), cy - 12 * math.sin(a)), (cx + 9 * math.sin(a) + 5 * math.cos(a), cy - 9 * math.cos(a) + 5 * math.sin(a))]), 4.4, (112, 100, 88), (.5, .5))
    shape(m([(716, 540), (676, 512), (628, 516), (598, 544), (604, 578), (650, 596), (706, 590)]), BLACK); brush(m([(700, 530), (664, 520), (630, 526)]), 6, GREY)
    shape(m([(614, 536), (580, 536), (554, 556), (552, 592), (566, 578), (586, 574), (612, 578)]), DEEP); shape(m([(612, 541), (582, 542), (561, 559), (557, 577), (584, 566), (610, 566)]), GOLD); brush(m([(608, 547), (584, 548), (568, 558)]), 5, LIGHT); brush(m([(596, 580), (572, 590), (560, 606)]), 8, (168, 34, 26), (.8, .2))
    dot(*m([(634, 540)])[0], 11, GOLD); dot(*m([(633, 540)])[0], 6, (10, 8, 8))
def crown(x, y, s, big):
    at = lambda p: [(x + u * s, y + v * s) for u, v in p]
    shape(at([(-86, 38), (-98, -10), (-74, -58), (-34, -74), (0, -52), (34, -74), (74, -58), (98, -10), (86, 38)]), DEEP)
    for m in (1, -1):
        shape(at([(m * u, v) for u, v in ((-74, 26), (-86, -12), (-66, -50), (-36, -62), (-14, -40), (-12, 0), (-24, 28))]), GOLD); brush(at([(m * u, v) for u, v in ((-70, 6), (-66, -34), (-40, -52))]), 9 * s, LIGHT)
        if big:
            for i in range(6): t = i / 5; pearl(x + m * s * (-90 + 58 * t ** 1.4), y + s * (18 - 84 * t ** .7), 6.4 * s)
            for u, v in ((-58, 6), (-46, -22), (-32, 6)): pearl(x + m * u * s, y + v * s, 4.6 * s, (196, 60, 44))
    brush(at([(0, 34), (0, -20), (0, -56)]), 21 * s, DEEP, (.9, .9)); brush(at([(0, 32), (0, -20), (0, -54)]), 12 * s, LIGHT, (.9, .9))
    brush(at([(-84, 48), (0, 62), (84, 48)]), 34 * s, DEEP, (.95, .95)); brush(at([(-80, 47), (0, 61), (80, 47)]), 23 * s, GOLD, (.95, .95))
    for i in range(9 if big else 5): u = -1 + 2 * i / (8 if big else 4); pearl(x + 74 * u * s, y + (61 - 13 * u * u) * s, (6.2 if big else 8) * s, ((230, 188, 98), (176, 44, 34), (74, 110, 150))[i % 3])
    pearl(x, y - 70 * s, 11 * s); brush(at([(0, -84), (0, -122)]), 14 * s, DEEP, (.9, .9)); brush(at([(-17, -104), (17, -104)]), 14 * s, DEEP, (.9, .9)); brush(at([(0, -82), (0, -120)]), 7 * s, LIGHT, (.9, .9)); brush(at([(-15, -104), (15, -104)]), 7 * s, LIGHT, (.9, .9))
crown(800, 338, 1.62, True); crown(652, 484, .60, False); crown(956, 484, .60, False)
# --- the chain of St Andrew round the shield, the shield, the rider
chain = bez([(712, 770), (690, 860), (706, 960), (752, 1040), (804, 1078), (856, 1040), (902, 960), (918, 860), (896, 770)], 8)
for i in range(0, len(chain), 4): (pearl if i % 8 else (lambda x, y, r: (pearl(x, y, r + 4, (196, 60, 44)))))(*chain[i], 11)
shield = [(804, 722), (846, 762), (902, 790), (898, 880), (866, 956), (804, 1020), (742, 956), (710, 880), (706, 790), (762, 762)]
g = lambda k: [(804 + (x - 804) * k, 868 + (y - 868) * k) for x, y in shield]
poly(g(1.05), DEEP); poly(g(1.0), GOLD); poly(g(.93), LIGHT); poly(g(.86), DEEP); poly(g(.83), (158, 26, 24))
W, WD = (232, 222, 204), (120, 92, 84)
# St George rides to the right-hand side of the shield, the serpent under the hoofs
brush([(756, 946), (790, 958), (826, 944), (850, 952)], 13, (52, 92, 46), (.3, .3)); shape([(752, 884), (776, 864), (820, 866), (842, 846), (858, 830), (870, 846), (852, 868), (846, 896), (820, 906), (782, 904), (764, 912)], W)
for p in ([(766, 900), (752, 928), (760, 944)], [(784, 902), (780, 926), (790, 940)], [(830, 900), (846, 916), (840, 934)], [(842, 890), (864, 900), (870, 918)]): brush(p, 9, W, (.9, .5))
brush([(754, 884), (738, 898), (742, 922)], 9, W, (.6, .1)); shape([(796, 870), (792, 832), (806, 818), (820, 832), (818, 872)], (70, 96, 138)); dot(806, 810, 10, (226, 178, 142)); brush([(796, 806), (806, 796), (816, 806)], 8, LIGHT); shape([(794, 830), (764, 842), (744, 866), (774, 862), (796, 852)], (196, 156, 70)); brush([(836, 800), (822, 860), (806, 950)], 4.5, LIGHT, (.9, .9)); brush([(786, 890), (816, 892)], 3, WD)
a_ = np.asarray(im.filter(ImageFilter.GaussianBlur(1.2)).resize((1600, 1600), Image.LANCZOS), 'f4') / 255
# laid on by hand: the paint is not even, a brush has gone over it, and it has cracked where the silk was folded
r = np.random.default_rng(1797); fine = lambda n: np.asarray(Image.fromarray(r.random((n, n)).astype('f4')).resize((1600, 1600), Image.BICUBIC))
strokes = np.asarray(Image.fromarray(r.random((400, 90)).astype('f4')).resize((1600, 1600), Image.BICUBIC)); a_ *= (1 + .16 * (strokes - .5) + .14 * (fine(40) - .5))[..., None]
Y, X = np.mgrid[0:1600, 0:1600]; far = np.hypot(X - 800, Y - 800) / 790; sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1)); a_ *= (1 - .55 * np.exp(-((far - .968) / .009) ** 2))[..., None]
out = np.dstack([np.clip(a_, 0, 1), 1 - sm(.990, 1., far)]); Image.fromarray((out * 255 + .5).astype('u1'), 'RGBA').resize((N, N), Image.LANCZOS).save(sys.argv[2], quality=90, method=6, exact=True)

scan = Image.open(sys.argv[1]).convert('L')
crop = scan.crop((262, 104, 574, 636)); leaf, relief = (np.asarray(crop.filter(ImageFilter.GaussianBlur(b)).resize((256, 436), Image.LANCZOS), 'f4') / 255 for b in (1., 2.4))
Image.fromarray((np.dstack([np.clip((relief - .25) / .5, 0, 1)] * 3 + [1 - sm(.74, .84, leaf)]) * 255 + .5).astype('u1'), 'RGBA').save(sys.argv[3], quality=88, method=6, exact=True)
# the band with its tassel (the same drawing), hanging straight: silver by the text
band = scan.crop((836, 128, 1108, 1060)); b0 = np.asarray(band.filter(ImageFilter.GaussianBlur(1.)).resize((112, 384), Image.LANCZOS), 'f4') / 255; body = np.zeros_like(b0)
for k, row in enumerate(b0 < .82):
    on = np.flatnonzero(np.convolve(row, np.ones(5) / 5, 'same') > .5)
    if len(on): body[k, on[0]:on[-1] + 1] = 1
body = np.asarray(Image.fromarray((body * 255).astype('u1')).filter(ImageFilter.GaussianBlur(.8)), 'f4') / 255
Image.fromarray((np.dstack([np.clip((b0 - .2) / .65, 0, 1)] * 3 + [body]) * 255 + .5).astype('u1'), 'RGBA').save(sys.argv[4], quality=88, method=6, exact=True)
