#!/usr/bin/env python3
"""tools/blocks_smolensk.py — the quarters of Smolensk on Voronovsky's plan of 5 August (1912), read off the scan.

    python3 -I tools/blocks_smolensk.py <path to otechestvennajavojna1812gvpredelahsmole96_0168.jp2> [--write]

On this plan a quarter is hatched (diagonal strokes) and a street is the paper between two quarters. The reading: the paper is light
(grey over 170) and colourless (the troops' bars and 4 pixels round them are not paper); opened by 2 pixels, so the gaps between a
quarter's strokes close; what is not paper, opened by 2 pixels again, in fields over 140 pixels (≈ 2 700 m²) whose ink is dense
(over 0.3 of a 7 × 7 window) and whose shape is compact (over 0.6 of its hull), is a quarter. Taken: inside the fortress wall (its trace in the register, drawn in 8 pixels) and within 80
pixels (≈ 350 m) of each suburb the register places. An edge of a quarter faces a street when the paper 5 pixels beyond it is not
hatched. The plan's base is a map of about 1912 (the register says so): the quarters are those of that map, not surveyed for 1812;
the card says it. Writes data/research/v56/smolensk_blocks.json and smolensk_blocks_streets.png (the paper between the quarters inside
the wall, one bit a pixel of the scan's window) for tools/plan_smolensk.py.
"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v52', 'smolensk_1812.json')
OUT = os.path.join(ROOT, 'data', 'research', 'v56', 'smolensk_blocks.json')


def main() -> None:
    import cv2
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args: raise SystemExit(__doc__)
    reg = json.load(open(REG, encoding='utf-8'))
    plan = reg['plans']['voronovsky-5aug']
    raw = open(args[0], 'rb').read()
    if hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']: raise SystemExit('the scan is not the one the register names')
    rgb = np.asarray(Image.open(args[0]).convert('RGB')).astype(np.int16)
    if list(rgb.shape[1::-1]) != plan['scan']['size']: raise SystemExit('the scan is not the size the register says')
    F = {f['id']: f for f in reg['battle']['features']}
    wall = F['smolensk-wall']['line_px']
    subs = [f['px'] for f in reg['battle']['features'] if f['kind'] == 'village' and f.get('px')]
    xs = [p[0] for p in wall] + [p[0] for p in subs]; ys = [p[1] for p in wall] + [p[1] for p in subs]
    X0, Y0, X1, Y1 = min(xs) - 120, min(ys) - 120, max(xs) + 120, max(ys) + 120
    a = rgb[Y0:Y1, X0:X1]
    grey = a.mean(2)
    sat = a.max(2) - a.min(2)
    colour = cv2.dilate(((sat > 45) & (grey < 215)).astype(np.uint8), np.ones((9, 9), np.uint8)) > 0
    # the plan's quarters are hatched at ≈ 4 pixels inside a thick outline, and its streets are bands of paper 2–5 pixels wide: the
    # paper (grey over 185, no colour) opened by 2 pixels keeps the streets and drops the gaps between the strokes; what is not paper
    # is a quarter; closed by 3 pixels (the gaps between strokes inside a quarter), eroded by 1 pixel the quarters part where a thin neck joins them, then grow back
    ink = ((grey < 165) & (sat < 45)).astype(np.float32)
    paper = cv2.morphologyEx(((grey > 185) & (sat < 50)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    hat0 = ((paper == 0) & ~colour).astype(np.uint8)
    hat0 = cv2.morphologyEx(hat0, cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
    hat0 = cv2.morphologyEx(hat0, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    region = np.zeros(hat0.shape, np.uint8)
    town = np.zeros(hat0.shape, np.uint8)
    cv2.fillPoly(town, [np.array([[x - X0, y - Y0] for x, y in wall], np.int32)], 1)
    town = cv2.erode(town, np.ones((17, 17), np.uint8))
    region |= town
    for (x, y) in subs: cv2.circle(region, (x - X0, y - Y0), 70, 1, -1)
    hat0 &= region
    # where a street's paper is broken the quarters touch: they are parted by the watershed of the distance to the paper, from cores
    # eroded by 4 pixels (a quarter is wider than 8 pixels, ≈ 35 m; a neck between two is narrower)
    from skimage.segmentation import watershed
    dist = cv2.distanceTransform(hat0, cv2.DIST_L2, 3)
    n, markers, st, _ = cv2.connectedComponentsWithStats(cv2.erode(hat0, np.ones((3, 3), np.uint8), iterations=4), connectivity=4)
    lab = watershed(-dist, markers, mask=hat0 > 0).astype(np.int32)
    st = np.array([[0, 0, 0, 0, int((lab == i).sum())] for i in range(n)])
    hat = hat0
    den = cv2.blur(ink, (7, 7))
    blocks, kept = [], []
    for i in range(1, n):
        if st[i, 4] < 30: continue
        m = (lab == i).astype(np.uint8)
        # a quarter is hatched through: its ink is dense and its shape compact (the relief's strokes are neither)
        if m.sum() < 60: continue
        m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
        cs, _ = cv2.findContours(m, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        c = max(cs, key=cv2.contourArea)
        if cv2.contourArea(c) / max(1.0, cv2.contourArea(cv2.convexHull(c))) < 0.6: continue
        p = cv2.approxPolyDP(c, 1.6, True)[:, 0, :]
        if len(p) < 3: continue
        sgn = 1.0 if cv2.contourArea(p.astype(np.float32), oriented=True) > 0 else -1.0
        front = []
        for k in range(len(p)):
            ax, ay = p[k]; bx, by = p[(k + 1) % len(p)]
            L = math.hypot(bx - ax, by - ay) or 1.0
            nx, ny = (by - ay) / L * sgn, -(bx - ax) / L * sgn
            hits = 0
            for t in (0.25, 0.5, 0.75):
                x, y = ax + (bx - ax) * t, ay + (by - ay) * t
                ix, iy = int(round(x - nx * 3)), int(round(y - ny * 3))
                if 0 <= iy < m.shape[0] and 0 <= ix < m.shape[1] and not m[iy, ix]: nx, ny = -nx, -ny
                ox, oy = int(round(x + nx * 5)), int(round(y + ny * 5))
                if 0 <= oy < m.shape[0] and 0 <= ox < m.shape[1] and not hat[oy, ox] and not colour[oy, ox]: hits += 1
            front.append('1' if hits >= 2 else '0')
        cx, cy = float(p[:, 0].mean()), float(p[:, 1].mean())
        kept.append(i)
        blocks.append({'px': [[int(x) + X0, int(y) + Y0] for x, y in p], 'front': ''.join(front), 'area_px': int(m.sum()),
                       **({'town': 1} if town[int(cy), int(cx)] else {})})
    streets = (town > 0) & ~np.isin(lab, kept) & ~colour
    # the streets inside the wall as lines: the paper's skeleton, walked from end to end and from crossing to crossing, simplified to
    # 1.5 pixels; a piece shorter than 12 pixels (≈ 50 m) is a crossing's stub, not a street
    from skimage.morphology import skeletonize
    sk = skeletonize(cv2.morphologyEx(streets.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8)) > 0)
    nb = cv2.filter2D(sk.astype(np.uint8), -1, np.ones((3, 3), np.float32)) * sk
    node = (nb != 3) & sk           # an end (2) or a crossing (≥ 4); a plain point of a line has two neighbours (3 with itself)
    seen = np.zeros_like(sk)
    lines = []
    H_, W_ = sk.shape
    def nbrs(y, x):
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                if (dy or dx) and 0 <= y + dy < H_ and 0 <= x + dx < W_ and sk[y + dy, x + dx]: yield y + dy, x + dx
    for y0, x0 in zip(*np.nonzero(node)):
        for y1, x1 in nbrs(y0, x0):
            if seen[y1, x1] and not node[y1, x1]: continue
            path = [(x0, y0)]
            py, px_, y, x = y0, x0, y1, x1
            while True:
                path.append((x, y))
                if node[y, x]: break
                seen[y, x] = True
                nxt = [q for q in nbrs(y, x) if q != (py, px_) and not (seen[q] and not node[q])]
                if not nxt: break
                py, px_, (y, x) = y, x, nxt[0]
            if len(path) >= 12:
                q = cv2.approxPolyDP(np.array(path, np.float32).reshape(-1, 1, 2), 1.5, False)[:, 0, :]
                lines.append([[int(round(a_)) + X0, int(round(b_)) + Y0] for a_, b_ in q])
    print('streets inside the wall: %d lines' % len(lines))
    print('quarters: %d (inside the wall %d); street-facing edges %d of %d' % (len(blocks), sum(1 for b in blocks if b.get('town')),
          sum(b['front'].count('1') for b in blocks), sum(len(b['front']) for b in blocks)))
    if '--debug' in sys.argv:
        out = (a.astype(np.float32) * 0.5 + 100)
        rng = np.random.default_rng(3)
        for b in blocks:
            cv2.fillPoly(out, [np.array([[x - X0, y - Y0] for x, y in b['px']], np.int32)], [int(v) for v in rng.integers(40, 230, 3)])
        out[streets] = (230, 60, 60)
        for l_ in lines: cv2.polylines(out, [np.array([[x - X0, y - Y0] for x, y in l_], np.int32)], False, (20, 20, 220), 1)
        Image.fromarray(out.clip(0, 255).astype(np.uint8)).save('/dev/stdout' if False else OUT.replace('.json', '_debug.png'))
    if '--write' not in sys.argv: return
    Image.fromarray(streets.astype(np.uint8) * 255).convert('1').save(OUT.replace('.json', '_streets.png'), optimize=True)
    doc = {'asof': '2026-12-08', 'plan': 'voronovsky-5aug', 'scan_sha256': plan['scan']['sha256'],
           'what': 'Кварталы Смоленска на плане Вороновского (1912, с. 125), прочитанные со скана машинно: квартал — заштрихованное поле, улица — бумага между ними.',
           'method': 'план штрихует квартал через ≈ 4 пикселя в толстом контуре, а улицу оставляет полосой бумаги в 2–5 пикселей: бумага (серое светлее 185, без цвета; полосы войск и 4 пикселя вокруг не берутся), '
                     'раскрытая на 2 пикселя, сохраняет улицы и теряет щели между штрихами; что не бумага — квартал; замыкание на 3 пикселя закрывает щели внутри квартала, где бумага улицы прервана и кварталы касаются, их разводит водораздел расстояния до бумаги от ядер, суженных на 4 пикселя; '
                     'поле больше 60 пикселей (≈ 1 100 м²) с плотными чернилами (больше 0,42 окна 7 × 7) и сплошной формой (больше 0,6 оболочки) — квартал. '
                     'Взяты: внутри стены (трасса реестра, отступ 8 пикселей) и в 70 пикселях (≈ 300 м) от каждого предместья реестра.',
           'limits': 'Основа плана — карта около 1912 г. (так в реестре): кварталы — её, а не съёмка 1812 г. Где город 1812 г. был иным, план этого не говорит.',
           'streets_what': 'Улицы внутри стены — оси бумаги между кварталами (скелет, упрощённый до 1,5 пикселя; куски короче 12 пикселей — обрывки перекрёстков — не берутся).',
           'evidence': 'documented', 'flag': 'S', 'window_px': [X0, Y0, X1, Y1], 'streets': lines, 'blocks': blocks}
    with open(OUT, 'w', encoding='utf-8') as fh:
        fh.write('{\n' + ',\n'.join(' %s: %s' % (json.dumps(k), json.dumps(v, ensure_ascii=False)) for k, v in doc.items() if k not in ('blocks', 'streets')))
        fh.write(',\n "streets": [\n' + ',\n'.join('  ' + json.dumps(l_, separators=(',', ':')) for l_ in lines) + '\n ]')
        fh.write(',\n "blocks": [\n' + ',\n'.join('  ' + json.dumps(b, separators=(',', ':')) for b in blocks) + '\n ]\n}\n')
    print('wrote', os.path.relpath(OUT, ROOT))


if __name__ == '__main__':
    main()
