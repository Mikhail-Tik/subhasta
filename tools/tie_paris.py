#!/usr/bin/env python3
"""tools/tie_paris.py — the plan of Paris of 1705 (Nicolas de Fer; LOC 2001620493) tied to the measured relief by the Seine.

    python3 -I tools/tie_paris.py <ct000646.jp2> [--write]

The plan's Seine is hatched in the same grey as its quarters, so it is not read by colour: the river's middle is read off the sheet
by eye at 22 points (AXIS, full-scan pixels, ±15 px), and three points where the plan and the relief both draw an island's tip (GCP:
the west tip of the Cité by the Pont Neuf, its east tip behind Notre-Dame, the east tip of the Île Saint-Louis). The relief's water is
today's (marks bit 4, tools/terrain_paris.py). The fit is a similarity: for each scale from 0.95 to 1.03 m a pixel (step 0.005) the
turn and the shift are sought that bring the island tips together and keep the river's middle in the measured water; the best
scale wins. The plan's own bar («Echelles de quatre cent pas géométriques», 400 pas = 833 px, 1 pas = 5 pieds) gives 0.78 m a
pixel and does not fit the drawing: the river's length between the islands' tips is 27 % longer than the bar allows. The error is
measured: the island tips' residuals and the river's middle off the measured water. The banks moved since 1705 (stone quays, the
Île Louviers joined to the bank in the 19th century): the error holds along the river; away from it the plan is not checked.
Writes the tie into data/research/v63/paris_1789.json and paris_1814.json (`tie`).
"""
import hashlib, json, math, os, sys
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REGS = [os.path.join(ROOT, 'data', 'research', 'v63', n) for n in ('paris_1789.json', 'paris_1814.json')]
GCP = {'cite-w': ((3175, 3070), (410.5, 170.5)), 'cite-e': ((4304, 3196), (459, 191)), 'stlouis-e': ((4986, 3136), (487, 199))}
AXIS = [(1600, 3150), (1800, 3155), (2000, 3160), (2300, 3147), (2500, 3130), (2700, 3106), (3000, 3066), (3500, 2921), (3800, 2905), (4100, 2900),
        (3500, 3235), (3900, 3290), (4200, 3300), (4500, 3240), (4800, 3225), (5300, 3355), (5500, 3405), (5700, 3458), (5900, 3500), (6100, 3545),
        (6300, 3590), (6500, 3636)]
BAR = {'pas': 400, 'px': 833.0, 'm_per_pas': 5 * 0.3248}


def main() -> None:
    import importlib.util
    from scipy import ndimage
    spec = importlib.util.spec_from_file_location('gridfile', os.path.join(ROOT, 'tools', 'gridfile.py'))
    GF = importlib.util.module_from_spec(spec); spec.loader.exec_module(GF)
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    regs = [json.load(open(p, encoding='utf-8')) for p in REGS]
    plan = regs[0]['plans']['defer-1705']
    if args and hashlib.sha256(open(args[0], 'rb').read()).hexdigest() != plan['scan']['sha256']: raise SystemExit('the scan is not the one the register names')
    man = next(g for g in json.load(open(os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), encoding='utf-8'))['grounds'] if g['battleId'] == 'paris')
    gr, o = man['grid'], man['origin']
    _, layers = GF.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))
    dw = (layers['marks'] & 4) > 0
    R = 6371008.8 * math.pi / 180; kx, kz = R * math.cos(math.radians(o['lat'])), R
    loc = lambda i, j: np.stack([(gr['west'] + np.asarray(i, float) * gr['stepLng'] - o['lng']) * kx, (o['lat'] - (gr['north'] - np.asarray(j, float) * gr['stepLat'])) * kz], -1)
    D = ndimage.distance_transform_edt(~dw, sampling=(gr['stepLat'] * kz, gr['stepLng'] * kx))
    x0, z0 = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz; dx, dz = gr['stepLng'] * kx, gr['stepLat'] * kz
    def off_water(P):
        i = np.clip(np.round((P[:, 0] - x0) / dx).astype(int), 0, gr['cols'] - 1); j = np.clip(np.round((P[:, 1] - z0) / dz).astype(int), 0, gr['rows'] - 1)
        return D[j, i]
    P = np.array([v[0] for v in GCP.values()], float); Q = loc([v[1][0] for v in GCP.values()], [v[1][1] for v in GCP.values()])
    AX = np.array(AXIS, float)
    def fwd(p, s, th, t):
        c, sn = math.cos(th), math.sin(th); p = np.asarray(p, float)
        return np.stack([s * (c * p[:, 0] - sn * p[:, 1]) + t[0], s * (sn * p[:, 0] + c * p[:, 1]) + t[1]], -1)
    def cost(s, th, t):
        g = np.linalg.norm(fwd(P, s, th, t) - Q, axis=1); a = off_water(fwd(AX, s, th, t))
        return float(np.sqrt(np.mean(g ** 2)) + np.mean(a)), g, a
    pm, qm = P.mean(0), Q.mean(0); A_, B_ = P - pm, Q - qm
    U, _, Vt = np.linalg.svd(A_.T @ B_); Rm = (U @ Vt).T
    th0 = math.atan2(Rm[1, 0], Rm[0, 0])
    best = None
    for s in np.arange(0.95, 1.0301, 0.005):
        t0 = qm - s * Rm @ pm
        cur = (cost(s, th0, t0)[0], th0, t0)
        for step_a, step_t, n in ((1.0, 60, 6), (0.3, 20, 6), (0.1, 6, 6), (0.03, 2, 6)):
            _, thc, tc = cur
            for da in np.arange(-n, n + 1) * step_a:
                for ddx in np.arange(-n, n + 1) * step_t:
                    for ddz in np.arange(-n, n + 1) * step_t:
                        th, t = thc + math.radians(da), tc + np.array([ddx, ddz]); c = cost(s, th, t)[0]
                        if c < cur[0]: cur = (c, th, t)
        if best is None or cur[0] < best[0]: best = (cur[0], float(s), cur[1], cur[2])
    _, s, th, t = best
    _, g, a = cost(s, th, t)
    bar = BAR['pas'] * BAR['m_per_pas'] / BAR['px']
    rms = float(np.sqrt(np.mean(g ** 2)))
    print('scale %.3f m/px (the plan\'s bar %.3f), turn %.2f°; island tips off by %s m (RMS %.0f); the river\'s middle off the water at %d of %d points (max %.0f m)'
          % (s, bar, math.degrees(th), ', '.join('%.0f' % v for v in g), rms, int((a > 0).sum()), len(a), float(a.max())))
    if '--write' not in sys.argv: return
    apx = pm.tolist(); al = fwd(np.array([pm]), s, th, t)[0]
    lat_a, lng_a = o['lat'] - al[1] / kz, o['lng'] + al[0] / kx
    err = int(math.ceil(max(float(g.max()), float(a.max())) / 10) * 10)
    tie = {'plan': 'defer-1705', 'kind': 'relief', 'anchor_px': [round(apx[0], 1), round(apx[1], 1)], 'anchor_ll': [round(lat_a, 6), round(lng_a, 6)],
           'scale_m_per_px': round(s, 4), 'turn_deg': round(-math.degrees(th), 3), 'error_m': err,
           'river_fit': {'gcp': {k: [list(v[0]), list(v[1])] for k, v in GCP.items()}, 'gcp_residuals_m': [round(float(v)) for v in g], 'axis_points': len(AXIS),
                         'axis_off_water_m': [round(float(v)) for v in a], 'scale_bar_m_per_px': round(bar, 4)},
           'how': 'план 1705 г. привязан к рельефу Copernicus по Сене: середина реки на листе (22 точки) уложена в измеренную воду, оконечности островов Сите и Сен-Луи сведены с измеренными '
                  '(расхождение %s м); масштаб %.3f м/пиксель найден по реке — линейка плана (%.2f) с его рисунком не сходится; поворот %.1f°' % (', '.join('%.0f' % v for v in g), s, bar, -math.degrees(th)),
           'placed': 'по плану Парижа 1705 г. (де Фер), привязанному к рельефу Copernicus по Сене: ±%d м у реки; вдали от реки план не проверен' % err}
    for p, r in zip(REGS, regs):
        r['tie'] = tie
        json.dump(r, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('tie written: ±%d m' % err)


if __name__ == '__main__':
    main()
