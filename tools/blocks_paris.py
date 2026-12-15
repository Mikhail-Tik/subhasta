#!/usr/bin/env python3
"""tools/blocks_paris.py — the quarters (blocks) of de Fer's plan of Paris of 1705 (LOC 2001620493), read off the scan.

    python3 -I tools/blocks_paris.py <ct000646.jp2> [--write] [--debug]

The plan is an engraving without colour. A quarter is stippled (dots) or hatched (houses, gardens, fields) inside its outline; a street
is the sheet's clean paper between quarters, its name engraved in it. The reading: ink is a pixel darker than the paper round it (a
median of 25 pixels) by more than 22 grey levels; the street names (ink marks of 19–380 pixels, none longer than 48) are lifted off;
paper is where fewer than 4 % of the pixels within 2 pixels are ink, its specks (under 3 pixels) dropped. A run of paper is street when
it is long and narrow (longer than 60 pixels and three times longer than wide), or large (over 4 000 pixels); of these, only the
connected net of the town's streets (pieces over 15 000 pixels) is kept — a garden's alleys apart from it are not streets. What is not
street is quarter, less today's water (the ground's marks, laid on the sheet through the tie of tools/tie_paris.py), the Bastille's
moat and bastion with 30 pixels round them (the plan of 1789 laid on this sheet as tools/plan_paris.py lays it) and three open grounds the sheet draws as
gardens and a court (OPEN). The quarters are opened by a disc of 3 pixels (their ragged edge and thin bridges go), then a disc of 3
pixels is rolled through them — where it does not pass, they are parted; each quarter is its outer outline (the courts and gardens
inside it are its own), a polygon within 4 pixels of it. A quarter a box of the sheet cuts (its title, its tables) is not read
(the town ends on its own outlines there). A quarter under 900 pixels is not read, nor one under 20 000 less solid than
0.6 (its area over its hull's: a field's scrap). A quarter is built close when more than 2 % of it is the plan's stipple (dots of 2–18
pixels); else it is a quarter of gardens with houses on its streets, and under 3 000 pixels it is not read. An edge of the outline faces a
street when the street's paper (or the water) lies 3–13 pixels beyond it.

1 pixel of the scan ≈ 1 m (tools/tie_paris.py). Writes data/research/v63/paris_blocks.json (full-scan pixels; tools/plan_paris.py lays
them on the ground through the tie) and paris_blocks_streets.png beside it — the streets' paper, one bit a pixel of the window.
"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v63', 'paris_1789.json')
OUT = os.path.join(ROOT, 'data', 'research', 'v63', 'paris_blocks.json')
WINDOW = (1350, 450, 6700, 4950)           # full-scan px: the town, less the sheet's margins
# the sheet's own boxes, not the town: the title, the «Renvois», the «Description», the alphabetical table
BOXES = [(0, 0, 1335, 1160), (0, 3870, 1440, 5633), (4860, 3930, 6946, 5633), (2040, 4890, 4380, 5633)]
# open ground the plan draws as gardens and courts, read here as no quarter (full-scan px, by eye off the sheet): the Tuileries' garden
# west of the palace, the Louvre's square court with its wings, the Luxembourg's garden
OPEN = {'jardin-des-tuileries': [(1520, 2730), (2275, 2730), (2275, 3040), (1520, 3040)],
        'cour-du-louvre': [(2785, 2698), (2973, 2698), (2973, 2902), (2785, 2902)],
        'jardin-du-luxembourg': [(3000, 4400), (3092, 4242), (3433, 4200), (3567, 4283), (3500, 4467), (3100, 4667), (2983, 4650)]}
INK, LIFT_AREA, LIFT_EXT, PAPER = 22, 380, 48, 0.04
NET_PIECE = 15000
DISC = 3
SMOOTH = 3                                  # the quarters' outline smoothed (opened) by a disc of 3 pixels
EPS = 4.0                                   # px: the outline's polygon keeps within 4 pixels of it
MIN_AREA = 900                              # px (≈ 900 m²)
SOLID = 0.6                                 # a quarter under 20 000 px less solid than this (its area over its hull's) is a field's scrap
DOTS = 0.02                                 # a quarter stippled more than this (its share of dot pixels) is built close
GARDEN_MIN = 3000                           # px: a quarter of gardens smaller than this (a field's scrap) is not read


def keepout(shape, reg, cv2):
    """today's water (the ground's marks, bit 4) and the Bastille's moat and bastion (the plan of 1789 laid on this sheet, as
    tools/plan_paris.py lays it), on the window: no quarter is read on them"""
    sys.path.insert(0, os.path.join(ROOT, 'tools'))
    import gridfile
    man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'paris')
    _, layers = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))
    marks, gr = layers['marks'], man['grid']
    T = reg['tie']; R = 6371008.8 * math.pi / 180
    lat0, lng0 = T['anchor_ll']; ax, ay = T['anchor_px']; s = T['scale_m_per_px']; th = math.radians(T['turn_deg'])
    X0, Y0, X1, Y1 = WINDOW
    us, vs = np.meshgrid(np.arange(X0, X1, 4) + 2.0, np.arange(Y0, Y1, 4) + 2.0)
    dx, dy = (us - ax) * s, (vs - ay) * s
    e, nn = dx * math.cos(th) + dy * math.sin(th), dx * math.sin(th) - dy * math.cos(th)
    lat, lng = lat0 + nn / R, lng0 + e / (R * math.cos(math.radians(lat0)))
    i = np.round((lng - gr['west']) / gr['stepLng']).astype(int); j = np.round((gr['north'] - lat) / gr['stepLat']).astype(int)
    ok = (i >= 0) & (j >= 0) & (i < gr['cols']) & (j < gr['rows'])
    w4 = np.zeros(us.shape, np.uint8); w4[ok] = (marks[j[ok], i[ok]] & 4) > 0
    water = cv2.resize(w4, (shape[1], shape[0]), interpolation=cv2.INTER_NEAREST)[:shape[0], :shape[1]].astype(bool)
    C = reg['castle']; m_px = C['foot_m'] / C['px_per_foot'] / s          # a pixel of the castle's sheet in pixels of this one
    W, E = np.array(C['placed_on_defer']['west_face_mid_px'], float), np.array(C['placed_on_defer']['east_px'], float)
    ex = (E - W) / np.linalg.norm(E - W); sx = np.array([-ex[1], ex[0]])
    x0p, y0p = C['west_face_mid_px']
    def cpt(p): return W + sx * (p[0] - x0p) * m_px + ex * (y0p - p[1]) * m_px
    castle = np.zeros(shape, np.uint8)
    for poly in (C['moat_outer_px'], C['bastion_px']):
        cv2.fillPoly(castle, [np.array([cpt(p) - [X0, Y0] for p in poly]).round().astype(np.int32)], 1)
    # and its forecourts: 30 pixels (≈ 30 m) round the moat and the bastion (tools/plan_paris.py paves 40 m round them)
    castle = cv2.dilate(castle, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (61, 61))).astype(bool)
    return water, castle


def read(a, cv2, water=None, castle=None):
    """the window's grey scan → (street mask, quarters): see the module's lines"""
    X0, Y0, X1, Y1 = WINDOW
    inbox = np.zeros(a.shape, bool)
    for bx0, by0, bx1, by1 in BOXES:
        inbox[max(0, by0 - Y0):max(0, by1 - Y0), max(0, bx0 - X0):max(0, bx1 - X0)] = True
    wet = water if water is not None else np.zeros(a.shape, bool)
    opened = np.zeros(a.shape, np.uint8)
    for poly in OPEN.values(): cv2.fillPoly(opened, [np.array([(x - X0, y - Y0) for x, y in poly], np.int32)], 1)
    off = inbox | wet | opened.astype(bool) | (castle if castle is not None else False)
    bg = cv2.medianBlur(a, 25).astype(np.int16)
    ink = ((bg - a.astype(np.int16)) > INK).astype(np.uint8)
    n, lab, st, _ = cv2.connectedComponentsWithStats(ink, connectivity=8)
    area, ext = st[:, 4], np.maximum(st[:, 2], st[:, 3])
    letter = (area > 18) & (area <= LIFT_AREA) & (ext <= LIFT_EXT); letter[0] = False
    dot = (area >= 2) & (area <= 18) & (ext <= 7); dot[0] = False
    dots = dot[lab]
    inkc = ink.copy(); inkc[letter[lab]] = 0
    del lab
    paper = (cv2.blur(inkc.astype(np.float32), (5, 5)) < PAPER).astype(np.uint8)
    paper = cv2.morphologyEx(paper, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (3, 3)))
    paper[inbox] = 0
    n1, lab1, st1, _ = cv2.connectedComponentsWithStats(paper, connectivity=4)
    keep = st1[:, 4] > 4000; keep[0] = False
    for i in np.nonzero((st1[:, 4] >= 60) & (st1[:, 4] <= 4000))[0]:
        m = (lab1[st1[i, 1]:st1[i, 1] + st1[i, 3], st1[i, 0]:st1[i, 0] + st1[i, 2]] == i).astype(np.uint8)
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        (_, _), (rw, rh), _ = cv2.minAreaRect(max(cs, key=cv2.contourArea))
        lo, sh = max(rw, rh), max(1.0, min(rw, rh))
        keep[i] = (lo > 60 and lo / sh > 3.0) or (lo > 120 and st1[i, 4] / max(1.0, rw * rh) < 0.45)
    net = keep[lab1].astype(np.uint8)
    del lab1
    net = cv2.morphologyEx(net, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    nn, labn, stn, _ = cv2.connectedComponentsWithStats(net, connectivity=4)
    big = stn[:, 4] >= NET_PIECE; big[0] = False
    street = big[labn]
    del labn
    q = (~street & ~off).astype(np.uint8)
    sm = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * SMOOTH + 1, 2 * SMOOTH + 1))
    q = cv2.morphologyEx(q, cv2.MORPH_OPEN, sm)
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * DISC + 1, 2 * DISC + 1))
    core = cv2.erode(q, disc)
    n2, lab2, st2, _ = cv2.connectedComponentsWithStats(core, connectivity=4)
    grown = cv2.dilate(lab2.astype(np.float32), disc).astype(np.int32)
    grown[q == 0] = 0
    blocks, dropped = [], {'small': 0, 'ragged': 0, 'garden': 0, 'cut': 0}
    # the sheet's boxes (its title, its tables) cut a quarter straight: such a quarter is not read (the town ends on its own outlines)
    edge = cv2.dilate(inbox.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)
    for i in range(1, n2):
        if st2[i, 4] < MIN_AREA * 0.3: continue
        x, y, w, h = st2[i, 0], st2[i, 1], st2[i, 2], st2[i, 3]
        x0_, y0_ = max(0, x - DISC - 2), max(0, y - DISC - 2)
        x1_, y1_ = min(a.shape[1], x + w + DISC + 2), min(a.shape[0], y + h + DISC + 2)
        m = (grown[y0_:y1_, x0_:x1_] == i).astype(np.uint8)
        ar = int(m.sum())
        if ar < MIN_AREA: dropped['small'] += 1; continue
        if (m.astype(bool) & edge[y0_:y1_, x0_:x1_]).any(): dropped['cut'] += 1; continue
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)
        solid = cv2.contourArea(c) / max(1.0, cv2.contourArea(cv2.convexHull(c)))
        if solid < SOLID and ar < 20000: dropped['ragged'] += 1; continue
        p = cv2.approxPolyDP(c, EPS, True)[:, 0, :]
        if len(p) < 3: continue
        (_, _), (rw, rh), _ = cv2.minAreaRect(c)
        filled = np.zeros_like(m); cv2.fillPoly(filled, [c], 1)
        ys, xs = np.nonzero(filled)
        dotf = float(dots[ys + y0_, xs + x0_].mean())
        if dotf < DOTS and ar < GARDEN_MIN: dropped['garden'] += 1; continue
        P = p.astype(float) + [x0_, y0_]
        front = []
        for k in range(len(P)):
            ax, ay = P[k]; bx, by = P[(k + 1) % len(P)]
            L = math.hypot(bx - ax, by - ay) or 1.0
            nx, ny = (by - ay) / L, -(bx - ax) / L
            hits = 0
            for t in (0.25, 0.5, 0.75):
                px, py = ax + (bx - ax) * t, ay + (by - ay) * t
                ix, iy = int(round(px + nx * 3)), int(round(py + ny * 3))
                inside = 0 <= iy < a.shape[0] and 0 <= ix < a.shape[1] and grown[iy, ix] == i
                sx, sy = (-nx, -ny) if inside else (nx, ny)
                for d in (3, 5, 7, 9, 11, 13):
                    ox, oy = int(round(px + sx * d)), int(round(py + sy * d))
                    if 0 <= oy < a.shape[0] and 0 <= ox < a.shape[1] and (street[oy, ox] or wet[oy, ox]):
                        hits += 1
                        break
            front.append('1' if hits >= 2 else '0')
        blocks.append({'px': [[int(round(u + X0)), int(round(v + Y0))] for u, v in P], 'front': ''.join(front), 'area_px': ar,
                       'stone': dotf >= DOTS, 'dots': round(dotf, 3), 'solid': round(solid, 2), 'rect_px': [round(max(rw, rh)), round(min(rw, rh))]})
    return street, blocks, dropped


def main() -> None:
    import cv2
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: raise SystemExit(__doc__)
    reg = json.load(open(REG, encoding='utf-8'))
    plan = reg['plans']['defer-1705']
    raw = open(args[0], 'rb').read()
    if hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']: raise SystemExit('the scan is not the one the register names')
    Image.MAX_IMAGE_PIXELS = None
    im = np.asarray(Image.open(args[0]).convert('L'))
    X0, Y0, X1, Y1 = WINDOW
    a = np.ascontiguousarray(im[Y0:Y1, X0:X1])
    water, castle = keepout(a.shape, reg, cv2)
    street, blocks, dropped = read(a, cv2, water, castle)
    print('quarters read: %d (built close %d, with gardens %d); dropped %s; street-facing edges %d of %d; streets %.0f%% of the window'
          % (len(blocks), sum(b['stone'] for b in blocks), sum(not b['stone'] for b in blocks), dropped,
             sum(b['front'].count('1') for b in blocks), sum(len(b['front']) for b in blocks), 100 * street.mean()))
    print('dots share, percentiles 10/30/50/70/90:', np.percentile([b['dots'] for b in blocks], [10, 30, 50, 70, 90]).round(3))
    if '--debug' in sys.argv:
        rng = np.random.default_rng(7)
        out = cv2.cvtColor(a, cv2.COLOR_GRAY2BGR).astype(np.float32) * 0.55 + 100
        out[street] = out[street] * 0.5 + np.array([70, 200, 70]) * 0.5
        ov = out.copy()
        for b in blocks:
            cv2.fillPoly(ov, [np.array([[x - X0, y - Y0] for x, y in b['px']], np.int32)], (90, 90, 230) if b['stone'] else (60, 210, 230))
        out = out * 0.6 + ov * 0.4
        for b in blocks:
            pts = np.array([[x - X0, y - Y0] for x, y in b['px']], np.int32)
            for k in range(len(pts)):
                cv2.line(out, tuple(map(int, pts[k])), tuple(map(int, pts[(k + 1) % len(pts)])), (200, 30, 30) if b['front'][k] == '1' else (40, 40, 40), 2)
        cv2.imwrite(os.path.join(os.path.dirname(OUT), 'paris_blocks_debug.jpg'), cv2.resize(out.clip(0, 255).astype(np.uint8), None, fx=0.25, fy=0.25), [cv2.IMWRITE_JPEG_QUALITY, 70])
        cv2.imwrite(os.path.join(os.path.dirname(OUT), 'paris_blocks_debug_bastille.jpg'), out[1500:2700, 3300:5200].clip(0, 255).astype(np.uint8)[::2, ::2], [cv2.IMWRITE_JPEG_QUALITY, 72])
    if '--write' not in sys.argv: return
    Image.fromarray(street.astype(np.uint8) * 255).convert('1').save(OUT.replace('.json', '_streets.png'), optimize=True)
    doc = {
        'asof': '2026-12-09', 'plan': 'defer-1705', 'scan_sha256': plan['scan']['sha256'],
        'what': 'Кварталы плана Парижа 1705 г. (Н. де Фер; LOC 2001620493), прочитанные со скана машинно: квартал — поле точек или штриховки в его обводе, '
                'улица — чистая бумага листа между кварталами; ребро контура «смотрит на улицу», когда бумага улицы или вода в 3–13 пикселях за ним.',
        'method': ('краска — пиксель темнее бумаги вокруг (медиана 25 пикселей) больше чем на %d уровней серого; надписи улиц (пятна краски 19–%d пикселей, не длиннее %d) '
                   'сняты; бумага — где краски в окне 5×5 меньше %d %%; улица — длинный узкий кусок бумаги (длиннее 60 пикселей и втрое длиннее ширины) или большой '
                   '(больше 4 000), и только связная сеть улиц города (куски больше %d пикселей). Остальное — кварталы, кроме сегодняшней воды (метки рельефа, положенные на лист '
                   'через привязку), рва и бастиона Бастилии с 30 пикселями вокруг (план 1789 г., положенный на лист) и трёх открытых мест, которые лист рисует садами и двором (сад Тюильри, '
                   'Квадратный двор Лувра, Люксембургский сад). Кварталы открыты диском радиусом %d пикселя (рваный край и тонкие перемычки уходят), по ним прокатан диск '
                   'радиусом %d пикселя; квартал — его внешний контур (дворы и сады внутри — его), многоугольник в пределах %d пикселей от контура. Не берутся кварталы, '
                   'срезанные рамками заглавия и таблиц листа (там город кончается своими контурами), кварталы '
                   'меньше %d пикселей (≈ 900 м²) и меньше 20 000, если их площадь меньше %.1f площади выпуклой оболочки (обрывки полей). Квартал застроен плотно, когда '
                   'точек пунктира плана в нём больше %d %%; иначе это квартал садов с домами по улицам, и меньше %d пикселей он не берётся. 1 пиксель ≈ 1 м.')
                  % (INK, LIFT_AREA, LIFT_EXT, int(PAPER * 100), NET_PIECE, SMOOTH, DISC, int(EPS), MIN_AREA, SOLID, int(DOTS * 100), GARDEN_MIN),
        'open_px': OPEN,
        'evidence': 'documented', 'flag': 'S',
        'limits': 'План 1705 г. — город за 84 года до 1789 г. и за 109 лет до 1814 г.: что застроено и перестроено после 1705 г., план не показывает. '
                  'Улица, узкая и вся занятая надписью, может слиться с кварталом; сады, соединённые с улицей, могут прочитаться улицей. Дома на улицах — реконструкция.',
        'window_px': list(WINDOW), 'boxes_px': BOXES, 'streets_png': {'scale': 1, 'origin_px': [X0, Y0]}, 'blocks': blocks}
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('{\n' + ',\n'.join(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in doc.items() if k != 'blocks'))
        fh.write(',\n "blocks": [\n' + ',\n'.join('  ' + json.dumps(b, separators=(',', ':')) for b in blocks) + '\n ]\n}\n')
    print('wrote', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
