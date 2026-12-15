#!/usr/bin/env python3
"""tools/blocks_petersburg.py — the quarters (blocks) of the plan of St Petersburg of 1776 (Roth; LOC 77695833), read off the scan.

    python3 -I tools/blocks_petersburg.py <ct001468.jp2> [--write] [--debug]

On this plan a quarter is washed in colour and a street is the sheet's paper between quarters. The plan's explication says what the
colours mean («Les maisons de pierre sont marquées par la couleur rouge. Le rouge foible marque les emplacemens où l'on bâtira dans
la suite des maisons de pierre … La couleur jaune marque les maisons de bois»): red — stone houses, pale red — lots where stone
houses are to be built, yellow — wooden houses. The reading, on the scan at half size (1 pixel ≈ 3.7 m): red and pale red (hue under
10 or over 165, saturation over 60) and yellow (hue 15–32, saturation over 55, value over 170) are a quarter's colour, the paper
(saturation under 50, value over 190) is street; a disc of 3 pixels (≈ 11 m) is rolled through the colour — what it cannot pass is a
street, what it fills is a quarter, grown back to the colour round it. A quarter is stone when most of it is red or pale red, wooden
when most of it is yellow. An edge of its outline faces a street when the paper 2–6 pixels beyond it is street. Water (the Neva's
wash) and the green of gardens and meadows are not quarters. Quarters within REACH of the Admiralty are kept (the town one walks in).

Writes data/research/v57/petersburg_blocks.json (full-scan pixels; tools/plan_petersburg.py lays them on the ground through the
tie) and petersburg_blocks_streets.png beside it: the streets' paper, one bit a pixel of the half-size scan's window.
"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v57', 'petersburg_1812.json')
OUT = os.path.join(ROOT, 'data', 'research', 'v57', 'petersburg_blocks.json')
ADMIRALTY = (4165, 3190)   # full-scan px: the middle of the Admiralty (no. 4 of the plan's list)
REACH = 1350               # full-scan px round it (≈ 2.5 km)
Q = 1                      # the full scan (narrow streets are 2–3 pixels of a half-size one)
DISC = 5
MIN_AREA = 480             # px (≈ 1 650 m²)


def main() -> None:
    import cv2
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: raise SystemExit(__doc__)
    reg = json.load(open(REG, encoding='utf-8'))
    plan = reg['plans']['roth-1776']
    raw = open(args[0], 'rb').read()
    if hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']: raise SystemExit('the scan is not the one the register names')
    Image.MAX_IMAGE_PIXELS = None
    im = cv2.cvtColor(np.asarray(Image.open(args[0]).convert('RGB')), cv2.COLOR_RGB2BGR)
    half = im if Q == 1 else cv2.resize(im, (im.shape[1] // Q, im.shape[0] // Q), interpolation=cv2.INTER_AREA)
    X0, Y0 = (ADMIRALTY[0] - REACH) // Q, (ADMIRALTY[1] - REACH) // Q
    X1, Y1 = (ADMIRALTY[0] + REACH) // Q, (ADMIRALTY[1] + REACH) // Q
    a = half[Y0:Y1, X0:X1]
    hsv = cv2.cvtColor(cv2.GaussianBlur(a, (3, 3), 0), cv2.COLOR_BGR2HSV)
    H, S, V = hsv[..., 0].astype(int), hsv[..., 1].astype(int), hsv[..., 2].astype(int)
    yellow = (H >= 16) & (H <= 34) & (S >= 80) & (V >= 190)
    red = ((H <= 8) | (H >= 165)) & (S >= 40)
    paper = (H >= 9) & (H <= 30) & (S < 78) & (V >= 205)
    # the water's wash is pale too: the Neva and its arms filled from the sheet's water (as tools/tie_petersburg.py), so it is not street
    blur = cv2.medianBlur(a, 13)
    fill = np.zeros((a.shape[0] + 2, a.shape[1] + 2), np.uint8)
    for x, y in [(4700, 2650), (5200, 2480), (3440, 3360), (3200, 2400), (4100, 2350)]:
        u, v = x // Q - X0, y // Q - Y0
        if 0 <= u < a.shape[1] and 0 <= v < a.shape[0]:
            c = blur[v, u].astype(int)
            if 165 <= c[0] <= 205 and 200 <= c[1] <= 230 and 205 <= c[2] <= 235:
                cv2.floodFill(blur, fill, (u, v), (0, 0, 0), (20, 20, 20), (20, 20, 20), 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    water = cv2.morphologyEx((fill[1:-1, 1:-1] > 0).astype(np.uint8), cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (31, 31))) > 0
    colour = ((red | yellow) & ~water).astype(np.uint8)
    colour = cv2.morphologyEx(colour, cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))      # numbers and letters inside a quarter
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * DISC + 1, 2 * DISC + 1))
    core = cv2.erode(colour, disc)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core, connectivity=4)
    grown = cv2.dilate(lab.astype(np.float32), disc).astype(np.int32)
    grown[colour == 0] = 0
    street = paper & ~water & (grown == 0)
    blocks, kept = [], []
    r2 = (REACH / Q) ** 2
    for i in range(1, n):
        if st[i, 4] < MIN_AREA * 0.3: continue
        m = (grown == i).astype(np.uint8)
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
        area = int(m.sum())
        if area < MIN_AREA: continue
        ys, xs = np.nonzero(m)
        if ((xs.mean() - REACH / Q) ** 2 + (ys.mean() - REACH / Q) ** 2) > r2: continue
        stone = float(red[ys, xs].mean()); wood = float(yellow[ys, xs].mean())
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)
        p = cv2.approxPolyDP(c, 2.5, True)[:, 0, :]
        if len(p) < 3: continue
        (_, _), (rw, rh), _ = cv2.minAreaRect(c)
        P = p.astype(float)
        front = []
        for k in range(len(P)):
            ax, ay = P[k]; bx, by = P[(k + 1) % len(P)]
            L = math.hypot(bx - ax, by - ay) or 1.0
            nx, ny = (by - ay) / L, -(bx - ax) / L
            hits = 0
            for t in (0.25, 0.5, 0.75):
                x, y = ax + (bx - ax) * t, ay + (by - ay) * t
                ix, iy = int(round(x + nx * 3)), int(round(y + ny * 3))
                sx, sy = (nx, ny) if (0 <= iy < m.shape[0] and 0 <= ix < m.shape[1] and not m[iy, ix]) else (-nx, -ny)
                for d in (3, 5, 7, 9, 11):
                    ox, oy = int(round(x + sx * d)), int(round(y + sy * d))
                    if 0 <= oy < m.shape[0] and 0 <= ox < m.shape[1] and street[oy, ox]:
                        hits += 1
                        break
            front.append('1' if hits >= 2 else '0')
        kept.append(i)
        blocks.append({'px': [[int((x + X0) * Q + Q // 2), int((y + Y0) * Q + Q // 2)] for x, y in p], 'front': ''.join(front), 'area_px': area * Q * Q,
                       'stone': stone >= wood, 'red': round(stone, 2), 'yellow': round(wood, 2), 'rect_px': [round(max(rw, rh) * Q), round(min(rw, rh) * Q)]})
    print('quarters read: %d (stone %d, wooden %d); street-facing edges %d of %d' % (len(blocks), sum(b['stone'] for b in blocks), sum(not b['stone'] for b in blocks),
          sum(b['front'].count('1') for b in blocks), sum(len(b['front']) for b in blocks)))
    if '--debug' in sys.argv:
        rng = np.random.default_rng(7)
        out = a.astype(np.float32) * 0.45 + 110
        for b in blocks:
            pts = np.array([[x // Q - X0, y // Q - Y0] for x, y in b['px']], np.int32)
            cv2.fillPoly(out, [pts], (90, 90, 230) if b['stone'] else (60, 210, 230))
            cv2.polylines(out, [pts], True, [int(v) for v in rng.integers(20, 120, 3)], 1)
            for k in range(len(pts)):
                if b['front'][k] == '1': cv2.line(out, tuple(map(int, pts[k])), tuple(map(int, pts[(k + 1) % len(pts)])), (200, 30, 30), 1)
        cv2.imwrite(os.path.join(os.path.dirname(OUT), 'petersburg_blocks_debug.jpg'), out.clip(0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 70])
    if '--write' not in sys.argv: return
    Image.fromarray(street.astype(np.uint8) * 255).convert('1').save(OUT.replace('.json', '_streets.png'), optimize=True)
    doc = {
        'asof': '2026-12-08', 'plan': 'roth-1776', 'scan_sha256': plan['scan']['sha256'],
        'what': 'Кварталы плана Петербурга 1776 г. (LOC 77695833), прочитанные со скана машинно: квартал — поле цвета (красный и бледно-красный — каменные дома и места под них, '
                'жёлтый — деревянные, по «Изъяснению» плана), улица — бумага листа между кварталами; ребро контура «смотрит на улицу», когда бумага в 2–6 пикселях (половинного скана) за ним — улица.',
        'method': 'скан уменьшен вдвое (1 пиксель ≈ 3,7 м); красный и бледно-красный: тон до 10 или от 165, насыщенность от 60; жёлтый: тон 15–32, насыщенность от 55, яркость от 170; '
                  'бумага: насыщенность до 50, яркость от 190; вода (серая заливка Невы) залита от точек на воде и улицей не считается. Диск радиусом %d пикселя (≈ 11 м) прокатан по цвету: '
                  'где не проходит — улица, где проходит — квартал; квартал меньше %d пикселей (≈ 1 650 м²) не берётся. Квартал каменный, когда красного в нём больше, чем жёлтого. '
                  'Охват — %d пикселей скана (≈ 2,5 км) от Адмиралтейства.' % (DISC, MIN_AREA, REACH),
        'evidence': 'documented', 'flag': 'S',
        'legend': {'text': "Les maisons de pierre sont marquées par la couleur rouge. Le rouge foible marque les emplacemens où l'on bâtira dans la suite des maisons de pierre. "
                           "… La couleur jaune marque les maisons de bois.", 'where': '«Explication» в правом нижнем углу листа', 'translation': 'Каменные дома отмечены красным цветом. Бледно-красный отмечает места, где впредь будут строиться каменные дома. … Жёлтый цвет отмечает деревянные дома.', 'translator': 'перевод редакции'},
        'limits': 'План 1776 г. — город за 36 лет до 1812 г.: что построено и перестроено между ними, план не говорит; бледно-красные места под каменные дома к 1812 г. могли быть ещё не застроены. '
                  'Улицы уже ≈ 11 м могут слиться с кварталом. Сады, луга и плацы (зелёные) кварталами не считаются.',
        'reach_px': REACH, 'anchor_px': list(ADMIRALTY), 'streets_png': {'scale': Q, 'origin_px': [X0 * Q, Y0 * Q]}, 'blocks': blocks}
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('{\n' + ',\n'.join(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in doc.items() if k != 'blocks'))
        fh.write(',\n "blocks": [\n' + ',\n'.join('  ' + json.dumps(b, separators=(',', ':')) for b in blocks) + '\n ]\n}\n')
    print('wrote', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
