#!/usr/bin/env python3
"""tools/blocks_moscow.py — the quarters (blocks) of the plan of Moscow of 1830 (Library of Congress, 2018759395), read off the scan.

    python3 -I tools/blocks_moscow.py <path to 0018.jp2> [--write]

On this plan a quarter is a white field closed by its outline (a thin line on the lit sides, a thick one on the shaded sides) and a
street is the white band between two quarters. The reading: the ink is what is darker than the sheet's own paper round it (a median
of 31 pixels) by more than 24 levels; a disc of 6 pixels (≈ 13 m) is rolled through the white — what it cannot pass is a street or a
lane narrower than ≈ 26 m on the ground, what it fills is a quarter (or a lot, where the plan draws a line across a quarter). A
quarter's outline is the edge of what the disc filled, smoothed and simplified to 2.5 pixels. An edge of the outline faces a street when the
paper 3–11 pixels beyond it belongs to no quarter: houses stand there (field3d/city.ts). Only V/S facts go on: the outline is the
plan's (documented, machine-read, checked by eye on the overlay the tool writes beside the register with --debug); what stands in a
quarter is reconstruction.

Writes data/research/v56/moscow_blocks.json (plan pixels; tools/plan_moscow.py lays them on the ground through the tie) and
moscow_blocks_streets.png beside it: the streets' paper, one bit a pixel of the scan's window (origin: anchor_px less reach_px).
"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v52', 'moscow_1812.json')
OUT = os.path.join(ROOT, 'data', 'research', 'v56', 'moscow_blocks.json')
REACH = 1050          # pixels of the scan round the tie's anchor (≈ 2.3 km): the town one walks in
DISC = 6              # the disc's radius, pixels
MIN_AREA = 260        # a quarter smaller than this (≈ 1 300 m²) is a symbol or a letter's bowl, not a quarter


def main() -> None:
    import cv2  # only this tool needs it
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: raise SystemExit(__doc__)
    reg = json.load(open(REG, encoding='utf-8'))
    plan = reg['plans']['psz-moscow-1830']
    raw = open(args[0], 'rb').read()
    if args[0].endswith('.jp2') and hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']:
        raise SystemExit('the scan is not the one the register names')
    Image.MAX_IMAGE_PIXELS = None
    im = np.asarray(Image.open(args[0]).convert('L'))
    if list(im.shape[::-1]) != plan['scan']['size']: raise SystemExit('the scan is not the size the register says')
    u0, v0 = reg['tie']['anchor_px']
    X0, Y0, X1, Y1 = u0 - REACH, v0 - REACH, u0 + REACH, v0 + REACH
    a = im[Y0:Y1, X0:X1]
    bg = cv2.medianBlur(a, 31).astype(np.int16)
    ink = ((bg - a.astype(np.int16)) > 24).astype(np.uint8)
    ink = cv2.dilate(ink, np.ones((2, 2), np.uint8))
    white = (1 - ink).astype(np.uint8)
    disc = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * DISC + 1, 2 * DISC + 1))
    core = cv2.erode(white, disc)
    n, lab, st, _ = cv2.connectedComponentsWithStats(core, connectivity=4)
    grown = cv2.dilate(lab.astype(np.float32), disc).astype(np.int32)
    grown[white == 0] = 0
    taken = grown > 0
    # the street: paper no quarter took. The ink between a quarter and the street (its outline, the plan's hatched houses on its
    # edge) goes to the nearest quarter within 16 pixels, so a quarter's edge is the plan's line, not the paper inside it
    street = (white > 0) & ~taken
    src = np.where(taken, 0, 255).astype(np.uint8)
    dist, near = cv2.distanceTransformWithLabels(src, cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
    ys, xs = np.nonzero(taken)
    idx_lab = np.zeros(int(near.max()) + 1, np.int32)
    idx_lab[near[ys, xs]] = grown[ys, xs]
    ext = idx_lab[near]
    ext[(dist > 16) | street] = 0
    ext[taken] = grown[taken]
    grown = ext
    # the trading rows of Kitay-gorod: the plan hatches them densely, so no paper is left to read as a quarter. Inside the wall of
    # Kitay-gorod (its trace in the register, less the Kremlin), ink as dense as hatching over a wide field is taken as rows
    F = {f['id']: f for f in reg['battle']['features']}
    kg = np.zeros_like(ink)
    cv2.fillPoly(kg, [np.array([[x - X0, y - Y0] for x, y in F['kitay-gorod']['line_px'] + F['kremlin']['line_px'][1:4]], np.int32)], 1)
    cv2.fillPoly(kg, [np.array([[x - X0, y - Y0] for x, y in F['kremlin']['line_px']], np.int32)], 0)
    den = cv2.blur(((bg - a.astype(np.int16)) > 24).astype(np.float32), (9, 9))
    hat = ((den > 0.2) & (den < 0.9) & (kg > 0) & (grown == 0)).astype(np.uint8)
    hat = cv2.morphologyEx(hat, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
    hat = cv2.morphologyEx(hat, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
    rows = []
    cs, _ = cv2.findContours(hat, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    for c in cs:
        if cv2.contourArea(c) < 1200: continue
        p = cv2.approxPolyDP(c, 2.0, True)[:, 0, :]
        rows.append({'px': [[int(x) + X0, int(y) + Y0] for x, y in p], 'area_px': int(cv2.contourArea(c))})
    taken = grown > 0
    blocks, kept_ids = [], []
    for i in range(1, n):
        if st[i, 4] < MIN_AREA * 0.3: continue
        m = (grown == i).astype(np.uint8)
        # the edge smoothed: the plan's line is straight, the ink of its hatching is not
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (11, 11)))
        m = cv2.morphologyEx(m, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7)))
        area = int(m.sum())
        if area < MIN_AREA: continue
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)
        p = cv2.approxPolyDP(c, 2.5, True)[:, 0, :]
        if len(p) < 3: continue
        hull = cv2.convexHull(c)
        solid = float(cv2.contourArea(c) / max(1.0, cv2.contourArea(hull)))
        (_, _), (rw, rh), _ = cv2.minAreaRect(c)
        long_, short = max(rw, rh), max(1.0, min(rw, rh))
        # an edge faces a street when the paper beyond it (9 px out, on its outer side) is in no quarter
        P = p.astype(float)
        sgn = 1.0 if cv2.contourArea(p.astype(np.float32), oriented=True) > 0 else -1.0
        front = []
        for k in range(len(P)):
            ax, ay = P[k]; bx, by = P[(k + 1) % len(P)]
            L = math.hypot(bx - ax, by - ay) or 1.0
            nx, ny = (by - ay) / L * sgn, -(bx - ax) / L * sgn
            hits = 0
            for t in (0.25, 0.5, 0.75):
                x, y = ax + (bx - ax) * t, ay + (by - ay) * t
                ix, iy = int(round(x - nx * 4)), int(round(y - ny * 4))
                # the outward side is the one not inside the quarter itself
                sx, sy = (-nx, -ny) if (0 <= iy < m.shape[0] and 0 <= ix < m.shape[1] and not m[iy, ix]) else (nx, ny)
                # a street within 3–11 pixels beyond the edge: the plan's paper there belongs to no quarter
                for d in (3, 5, 7, 9, 11):
                    ox, oy = int(round(x + sx * d)), int(round(y + sy * d))
                    if 0 <= oy < m.shape[0] and 0 <= ox < m.shape[1] and (street[oy, ox] or grown[oy, ox] == 0):
                        hits += 1
                        break
            front.append('1' if hits >= 2 else '0')
        kept_ids.append(i)
        blocks.append({'px': [[int(x) + X0, int(y) + Y0] for x, y in p], 'front': ''.join(front), 'area_px': area,
                       'solid': round(solid, 2), 'rect_px': [round(long_), round(short)]})
    print('quarters read: %d (components %d), hatched rows in Kitay-gorod %d; street-facing edges %d of %d' % (
        len(blocks), n - 1, len(rows), sum(b['front'].count('1') for b in blocks), sum(len(b['front']) for b in blocks)))
    if '--debug' in sys.argv:
        rng = np.random.default_rng(7)
        out = np.stack([a, a, a], -1).astype(np.float32) * 0.5 + 100
        for b in blocks:
            pts = np.array([[x - X0, y - Y0] for x, y in b['px']], np.int32)
            col = [int(v) for v in rng.integers(60, 230, 3)]
            cv2.fillPoly(out, [pts], col)
            for k in range(len(pts)):
                if b['front'][k] == '1': cv2.line(out, tuple(map(int, pts[k])), tuple(map(int, pts[(k + 1) % len(pts)])), (200, 20, 20), 2)
        for r_ in rows: cv2.fillPoly(out, [np.array([[x - X0, y - Y0] for x, y in r_['px']], np.int32)], (250, 200, 40))
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(os.path.join(os.path.dirname(OUT), 'moscow_blocks_debug.jpg'), quality=70)
    if '--write' not in sys.argv: return
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    # the street's paper itself (the plan's white that no quarter took), one bit a pixel of the scan, for the paving on the ground
    # (the paper of a wide crossing, which the disc filled but which is too small to be a quarter, is street too)
    Image.fromarray(((white > 0) & ~np.isin(grown, kept_ids)).astype(np.uint8) * 255).convert('1').save(OUT.replace('.json', '_streets.png'), optimize=True)
    doc = {
        'asof': '2026-12-08', 'plan': 'psz-moscow-1830', 'scan_sha256': plan['scan']['sha256'],
        'what': 'Кварталы плана Москвы 1830 г. (LOC 2018759395), прочитанные со скана машинно: контур квартала — край белого поля, закрытого линией плана; '
                'ребро контура «смотрит на улицу», когда бумага в 3–11 пикселях за ним не принадлежит ни одному кварталу.',
        'method': 'чернила — темнее бумаги вокруг (медиана 31 пикселя) больше чем на 24 уровня; диск радиусом %d пикселей (≈ 13 м) прокатан по белому: '
                  'где он не проходит — улица или переулок уже ≈ 26 м, где проходит — квартал или участок; край сглажен (замыкание 11 и размыкание 7 пикселей), контур упрощён до 2,5 пикселя; чернила линии квартала и заштрихованных домов на его краю (до 16 пикселей) отданы ближайшему кварталу; '
                  'квартал меньше %d пикселей (≈ 1 300 м²) не берётся. Охват — %d пикселей от точки привязки (≈ 2,3 км).' % (DISC, MIN_AREA, REACH),
        'evidence': 'documented', 'flag': 'S',
        'limits': 'План 1830 г. — город после пожара и восстановления; где кварталы 1812 г. были иными, план этого не говорит. Улицы уже ≈ 26 м '
                  'читаются, переулки уже ≈ 6 м могут слиться с кварталом; линия участка внутри квартала делит его на два. Вода, сады и площади '
                  'отсеиваются при укладке (tools/plan_moscow.py), не здесь.',
        'rows_what': 'Торговые ряды Китай-города: на плане густо заштрихованы, бумаги квартала в них не остаётся; внутри стены Китай-города (без Кремля) '
                     'штриховка плотностью 0,2–0,9 на поле шире ≈ 6 000 м² взята как ряды. Облик — реконструкция.',
        'reach_px': REACH, 'anchor_px': [u0, v0], 'rows': rows, 'blocks': blocks}
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('{\n' + ',\n'.join(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in doc.items() if k not in ('blocks', 'rows')))
        fh.write(',\n "rows": [\n' + ',\n'.join('  ' + json.dumps(r_, separators=(',', ':')) for r_ in rows) + '\n ]')
        fh.write(',\n "blocks": [\n' + ',\n'.join('  ' + json.dumps(b, separators=(',', ':')) for b in blocks) + '\n ]\n}\n')
    print('wrote', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
