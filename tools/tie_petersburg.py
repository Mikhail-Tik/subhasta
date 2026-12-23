#!/usr/bin/env python3
"""tools/tie_petersburg.py — the plan of St Petersburg of 1776 (Roth; LOC 77695833) tied to the measured relief by its water.

    python3 -I tools/tie_petersburg.py <ct001468.jp2> [--write]

The plan's water. The Neva, its arms, the Nevkas and the gulf are washed on the sheet in one pale grey (about 218, 213, 186 of
255); it is filled from ten seeds in the open water (SEEDS, full-scan pixels) on the half-size scan, smoothed by a median of 7
pixels so that the hatching of the banks and the letters on the water do not stop it, within ±20 of the seed's colour; streets
reached through a bank are cut off by an opening of 23 pixels (46 of the full scan, ≈ 85 m), so only water wider than that
is kept, as on the relief.
The relief's water is today's (marks bit 4, tools/terrain_petersburg.py), opened by one cell (≈ 25 m) the same way.
The fit. A first similarity from five points read by eye on both (GCP); then scale, turn and shift are sought so that the two
waters overlap the most (intersection over union, east of the relief's column 110: the western shore of Vasilievsky island and
the gulf were made up in the 20th century and are left out), from coarse to fine. The plan's own scale bar
(«Sagenes ou toises Russes chacune de 7 pieds d'angleterre», 0–700 sazhens = 829 pixels of the scan, 1 sazhen = 2.1336 m) gives
1.80 m a pixel; the fit's scale is printed beside it.
The error is measured, not assumed: from every point of the plan's water edge to the relief's water edge after the fit (median
and nine in ten), in the same window. The banks moved between 1776 and today (granite embankments, the Strelka filled out in
1805–1810, the made-up western shore): this error holds the city's centre, not every bank.
Writes the tie into data/research/v57/petersburg_1812.json (`tie`).
"""
import base64, hashlib, json, math, os, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v57', 'petersburg_1812.json')
GCP = {'fortress': ((4489, 2478), (243, 161)), 'strelka': ((4178, 2889), (220, 172)), 'nevka-fork': ((5178, 2333), (291, 148)),
       'fontanka-head': ((5078, 2644), (292, 170)), 'smolny-bend': ((6625, 2225), (420, 133))}
SEEDS = [(4700, 2650), (5733, 2517), (7133, 2633), (6900, 3800), (3440, 3360), (3200, 2400), (5100, 1840), (1600, 3920), (4100, 2350), (2600, 3900)]
BAR = {'sazhens': 700, 'px': 829.3, 'm_per_sazhen': 2.1336}
WEST_COL = 110


def main() -> None:
    import cv2
    from PIL import Image
    from scipy import ndimage
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    reg = json.load(open(REG, encoding='utf-8'))
    plan = reg['plans']['roth-1776']
    raw = open(args[0], 'rb').read()
    if hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']: raise SystemExit('the scan is not the one the register names')
    Image.MAX_IMAGE_PIXELS = None
    im = cv2.cvtColor(np.asarray(Image.open(args[0]).convert('RGB')), cv2.COLOR_RGB2BGR)
    q = 2
    half = cv2.resize(im, (im.shape[1] // q, im.shape[0] // q), interpolation=cv2.INTER_AREA)
    blur = cv2.medianBlur(half, 7)
    fill = np.zeros((blur.shape[0] + 2, blur.shape[1] + 2), np.uint8)
    for x, y in SEEDS:
        c = blur[y // q, x // q].astype(int)          # B, G, R
        if not (165 <= c[0] <= 205 and 200 <= c[1] <= 230 and 205 <= c[2] <= 235): continue   # a seed not on the water's wash
        cv2.floodFill(blur, fill, (x // q, y // q), (0, 0, 0), (20, 20, 20), (20, 20, 20), 4 | cv2.FLOODFILL_FIXED_RANGE | cv2.FLOODFILL_MASK_ONLY | (255 << 8))
    pw = (fill[1:-1, 1:-1] > 0).astype(np.uint8)
    pw = cv2.morphologyEx(pw, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
    pw = cv2.morphologyEx(pw, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (23, 23)))
    n, lab, st, _ = cv2.connectedComponentsWithStats(pw)
    pw = np.isin(lab, [i for i in range(1, n) if st[i, 4] > 20000]).astype(np.uint8)
    fx0, fy0, fx1, fy1 = plan['frame_px']
    pw[:fy0 // q] = 0; pw[fy1 // q:] = 0; pw[:, :fx0 // q] = 0; pw[:, fx1 // q:] = 0

    man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'petersburg')
    gr, o = man['grid'], man['origin']
    R = 6371008.8 * math.pi / 180; kx, kz = R * math.cos(math.radians(o['lat'])), R
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import gridfile                                              # the ground is a grid file (PNG), not JSON
    mk = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))[1]['marks'].reshape(gr['rows'], gr['cols'])
    dw = cv2.morphologyEx(((mk & 4) > 0).astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    loc = lambda i, j: np.stack([(gr['west'] + np.asarray(i) * gr['stepLng'] - o['lng']) * kx, (o['lat'] - (gr['north'] - np.asarray(j) * gr['stepLat'])) * kz], -1)
    cell = lambda x: (((x[:, 0] - (gr['west'] - o['lng']) * kx) / (gr['stepLng'] * kx)).round().astype(int), ((x[:, 1] - (o['lat'] - gr['north']) * kz) / (gr['stepLat'] * kz)).round().astype(int))

    def fwd(p, sc, th, t):           # plan px → local m (x east, z south)
        c, s = math.cos(th), math.sin(th)
        return np.stack([sc * (c * p[:, 0] - s * p[:, 1]) + t[0], sc * (s * p[:, 0] + c * p[:, 1]) + t[1]], -1)

    def inv(x, sc, th, t):           # local m → plan px
        c, s = math.cos(th), math.sin(th); d = x - t
        return np.stack([(c * d[:, 0] + s * d[:, 1]) / sc, (-s * d[:, 0] + c * d[:, 1]) / sc], -1)

    # the first similarity from the five points
    P = np.array([v[0] for v in GCP.values()], float); Q = loc([v[1][0] for v in GCP.values()], [v[1][1] for v in GCP.values()])
    pm, qm = P.mean(0), Q.mean(0); A, B = P - pm, Q - qm
    U, S_, Vt = np.linalg.svd(A.T @ B); Rm = (U @ Vt).T
    sc0 = S_.sum() / (A ** 2).sum(); th0 = math.atan2(Rm[1, 0], Rm[0, 0]); t0 = qm - sc0 * Rm @ pm
    # the relief's cells east of WEST_COL, a fixed sample
    jj, ii = np.nonzero(np.ones_like(dw)); keep = ii >= WEST_COL; jj, ii = jj[keep], ii[keep]
    rng = np.random.default_rng(1); sel = rng.choice(len(ii), min(30000, len(ii)), replace=False)
    Ps, Ws = loc(ii[sel], jj[sel]), dw[jj[sel], ii[sel]] > 0

    def score(sc, th, t):
        a = inv(Ps, sc, th, t) / q; ia, ja = a[:, 0].astype(int), a[:, 1].astype(int)
        ok = (ia >= fx0 // q) & (ja >= fy0 // q) & (ia < fx1 // q) & (ja < fy1 // q)
        pa = np.zeros(len(a), bool); pa[ok] = pw[ja[ok], ia[ok]] > 0
        return ((pa & Ws) & ok).sum() / max(((pa | Ws) & ok).sum(), 1)

    best = (score(sc0, th0, t0), sc0, th0, t0)
    for step_s, step_a, step_t, n in ((0.02, 1.0, 90.0, 3), (0.008, 0.4, 30.0, 3), (0.003, 0.15, 10.0, 3), (0.001, 0.05, 4.0, 2)):
        for _ in range(2):
            _, scc, thc, tc = best
            for ds in np.arange(-n, n + 1) * step_s:
                for da in np.arange(-n, n + 1) * step_a:
                    for dx in np.arange(-n, n + 1) * step_t:
                        for dy in np.arange(-n, n + 1) * step_t:
                            sc, th, t = scc * (1 + ds), thc + math.radians(da), tc + np.array([dx, dy])
                            v = score(sc, th, t)
                            if v > best[0]: best = (v, sc, th, t)
    iou, sc, th, t = best
    # the error: from the plan's water edge to the relief's water edge, east of WEST_COL
    e = pw ^ cv2.erode(pw, np.ones((3, 3), np.uint8)); ey, ex = np.nonzero(e)
    E = fwd(np.stack([ex * q + q / 2, ey * q + q / 2], -1).astype(float), sc, th, t)
    edge = dw ^ ndimage.binary_erosion(dw).astype(np.uint8)
    D = ndimage.distance_transform_edt(edge == 0, sampling=(gr['stepLat'] * kz, gr['stepLng'] * kx))
    ie, je = cell(E); ok = (ie >= WEST_COL) & (je >= 0) & (ie < gr['cols']) & (je < gr['rows'])
    d = D[je[ok], ie[ok]]
    med, p90 = float(np.median(d)), float(np.percentile(d, 90))
    bar = BAR['sazhens'] * BAR['m_per_sazhen'] / BAR['px']
    print('first fit from 5 points: %.3f m/px, turn %.2f°; sought: %.3f m/px (the plan\'s bar: %.3f), turn %.2f°; waters overlap %.0f %% (of their union); '
          'water edges apart: median %.0f m, nine in ten within %.0f m (%d edge points)' % (sc0, math.degrees(th0), sc, bar, math.degrees(th), iou * 100, med, p90, ok.sum()))
    if '--write' not in sys.argv: return
    apx = pm.tolist(); al = fwd(np.array([pm]), sc, th, t)[0]
    lat_a, lng_a = o['lat'] - al[1] / kz, o['lng'] + al[0] / kx
    err = int(math.ceil(p90 / 10) * 10)
    reg['tie'] = {'plan': 'roth-1776', 'kind': 'relief', 'anchor_px': [round(apx[0], 1), round(apx[1], 1)], 'anchor_ll': [round(lat_a, 6), round(lng_a, 6)],
                  'scale_m_per_px': round(sc, 4), 'turn_deg': round(-math.degrees(th), 3), 'error_m': err,
                  'water_fit': {'overlap_iou': round(iou, 3), 'edge_median_m': round(med), 'edge_p90_m': round(p90), 'edge_points': int(ok.sum()),
                                'scale_bar_m_per_px': round(bar, 4), 'seeds_px': SEEDS, 'west_col_left_out': WEST_COL},
                  'how': 'план 1776 г. привязан к рельефу Copernicus по воде: Нева, её рукава и Невки, залитые на листе одним серым тоном, наложены на измеренную воду подобием — '
                         'масштаб %.3f м/пиксель (по линейке плана %.3f), поворот %.1f°; кромки воды расходятся: медиана %d м, девять из десяти ближе %d м; '
                         'западный берег Васильевского острова и залив (намыв XX в.) в счёт не входят' % (sc, bar, -math.degrees(th), round(med), round(p90)),
                  'placed': 'по плану Петербурга 1776 г., привязанному к рельефу Copernicus по воде Невы и её рукавов: ±%d м (девять точек кромки воды из десяти; медиана %d м)' % (err, round(med))}
    json.dump(reg, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('tie written: ±%d m' % err)


if __name__ == '__main__':
    main()
