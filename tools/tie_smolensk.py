#!/usr/bin/env python3
"""tools/tie_smolensk.py — Voronovsky's plans of Smolensk (1912) tied to the measured relief.

    python3 -I tools/tie_smolensk.py <plan.jp2|png> [--write] [--debug DIR]

<plan> is the plan of 5 August (Voronovsky 1912, p. 125; the archive.org leaf named in data/research/v52/smolensk_1812.json, whose
sha256 it must match). The plan is not kept in the repository.

The tie is by the Dnieper. The plan draws the river as a band of thin parallel lines: it is followed across the sheet from a seed,
column by column (the window with the most line crossings, kept near the last one), which gives the plan's river as ~300 points.
The measured river is the lowest way through the relief (tools/terrain_smolensk.py, `river` in the streams file). A similarity —
scale, turn, shift — is fitted by iterated closest points (the river's bends hold the shift along it), starting from the provisional
tie. The error is measured, not assumed: the distance of every point of the plan's river from the measured one after the fit.
A second, independent check uses the plan's hachures: their ink density is compared with the slope of the measured ground under
shifts of the fitted tie, and the shift of best agreement is reported (it should be near zero).
--write puts the tie into the register (`tie`, kind «relief») in place of the provisional one; run tools/gen_depth_1812.py after it.
Numpy and Pillow; deterministic.
"""
import base64, hashlib, json, math, os, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REG = os.path.join(ROOT, 'data', 'research', 'v52', 'smolensk_1812.json')
MAN = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json')
Image.MAX_IMAGE_PIXELS = None
R = 6371008.8 * math.pi / 180


def box(a, r):
    p = np.pad(a, r + 1, mode='edge')
    c = p.cumsum(0).cumsum(1)
    n = 2 * r + 1
    return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n])[:a.shape[0], :a.shape[1]] / (n * n)


def bilinear(a, y, x):
    H, W = a.shape
    y = np.clip(y, 0, H - 1.001); x = np.clip(x, 0, W - 1.001)
    y0, x0 = np.floor(y).astype(int), np.floor(x).astype(int)
    fy, fx = y - y0, x - x0
    return a[y0, x0] * (1 - fy) * (1 - fx) + a[y0, x0 + 1] * (1 - fy) * fx + a[y0 + 1, x0] * fy * (1 - fx) + a[y0 + 1, x0 + 1] * fy * fx


def track_river(gray, frame, seed=(700, 1792)):
    """the plan's river: from the seed both ways, every 6 px the 16-px window with the most line crossings, near the last one"""
    dark = (gray < 120 / 255).astype(np.float32)
    trans = np.vstack([np.abs(np.diff(dark, axis=0)), np.zeros((1, gray.shape[1]), np.float32)])
    def score(x, yc):
        return trans[int(yc) - 8:int(yc) + 8, max(0, x - 3):x + 4].mean(1).sum()
    def run(step, end, slope):
        x, y, sl, pts = seed[0], float(seed[1]), slope, []
        while (step > 0 and x + step <= end) or (step < 0 and x + step >= end):
            x += step
            pred = y + sl * step
            k = max(range(-6, 7), key=lambda q: score(x, pred + q) - 0.15 * abs(q))
            ny = pred + k
            sl = 0.7 * sl + 0.3 * (ny - y) / step
            y = ny
            pts.append((float(x), round(y, 1)))
        return pts
    return run(-6, frame[0] + 6, -0.3)[::-1] + [(float(seed[0]), float(seed[1]))] + run(6, frame[2] - 6, 0.35)


def main():
    args = sys.argv[1:]
    if not args:
        raise SystemExit(__doc__)
    reg = json.load(open(REG, encoding='utf-8'))
    T = reg['tie'].get('previous_full') or reg['tie']
    if reg['tie'].get('kind') == 'relief':
        T = reg['tie']['provisional']
    plan = reg['plans'][T['plan']]
    raw = open(args[0], 'rb').read()
    if args[0].endswith('.jp2') and hashlib.sha256(raw).hexdigest() != plan['scan']['sha256']:
        raise SystemExit('the scan is not the one the register names')
    rgb = np.asarray(Image.open(args[0]).convert('RGB')).astype(np.float32) / 255
    if list(rgb.shape[1::-1]) != plan['scan']['size']:
        raise SystemExit('the scan is not the size the register says')
    gray = rgb.mean(2)
    f = plan['frame_px']
    man = next(g for g in json.load(open(MAN, encoding='utf-8'))['grounds'] if g['battleId'] == 'smolensk')
    gr, o = man['grid'], man['origin']
    H, W = gr['rows'], gr['cols']
    kx, kz = R * math.cos(math.radians(o['lat'])), R
    x0, z0 = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
    dx, dz = gr['stepLng'] * kx, gr['stepLat'] * kz
    sj = json.load(open(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['streams']), encoding='utf-8'))
    wp = np.array(sj['river']['p'], float).reshape(-1, 2)
    way = np.stack([x0 + wp[:, 0] * dx, z0 + wp[:, 1] * dz], 1)
    dense = np.array([a + (b - a) * t for a, b in zip(way[:-1], way[1:]) for t in np.linspace(0, 1, 8, endpoint=False)] + [way[-1]])
    river = np.array(track_river(gray, f))
    u0, v0 = T['anchor_px']
    P = river - np.array([u0, v0], float)
    t0 = np.array([(T['anchor_ll'][1] - o['lng']) * kx, (o['lat'] - T['anchor_ll'][0]) * kz])
    def apply(s, th, t, A=None):
        A = P if A is None else A
        c, sn = math.cos(th), math.sin(th)
        return np.stack([s * (c * A[:, 0] - sn * A[:, 1]) + t[0], s * (sn * A[:, 0] + c * A[:, 1]) + t[1]], 1)
    inside = lambda Q: (Q[:, 0] > x0 + 200) & (Q[:, 0] < x0 + (W - 1) * dx - 200) & (Q[:, 1] > z0) & (Q[:, 1] < z0 + (H - 1) * dz)
    near = lambda Q: np.sqrt(((Q[:, None, :] - dense[None, :, :]) ** 2).sum(2).min(1))
    s, th, t = T['scale_m_per_px'], 0.0, t0.copy()
    for _ in range(80):
        Q = apply(s, th, t)
        ok = inside(Q)
        M = dense[((Q[ok, None, :] - dense[None, :, :]) ** 2).sum(2).argmin(1)]
        A = P[ok]
        ma, mm = A.mean(0), M.mean(0)
        a, m = A - ma, M - mm
        U, Sv, Vt = np.linalg.svd(m.T @ a)
        Dm = np.diag([1, np.sign(np.linalg.det(U @ Vt))])
        Rm = U @ Dm @ Vt
        s = float((Sv * np.diag(Dm)).sum() / (a * a).sum())
        th = math.atan2(Rm[1, 0], Rm[0, 0])
        t = mm - s * (Rm @ ma)
    Q = apply(s, th, t)
    ok = inside(Q)
    dist = near(Q[ok])
    Q0 = apply(T['scale_m_per_px'], 0.0, t0)
    dist0 = near(Q0[inside(Q0)])
    rms, rms0 = float(math.sqrt((dist ** 2).mean())), float(math.sqrt((dist0 ** 2).mean()))
    print('river: %d points of the plan; scale %.3f m/px (the plan\'s bar %.3f), turn %.2f°, anchor moved %.0f m' % (int(ok.sum()), s, plan['scale_m_per_px'], math.degrees(th), float(np.hypot(*(t - t0)))))
    print('plan\'s Dnieper against the measured river: RMS %.0f m, median %.0f m, 90 %% within %.0f m, max %.0f m (provisional tie: RMS %.0f m)'
          % (rms, float(np.median(dist)), float(np.percentile(dist, 90)), float(dist.max()), rms0))
    # the second check: hachures against slope, under shifts of the fitted tie
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    import gridfile                                              # the ground is a grid file (PNG), not JSON
    hts = gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', man['files']['ground']))[1]['heights'].astype(np.float64).reshape(H, W) * man['heights']['unit'] + man['heights']['base']
    gy, gx = np.gradient(hts, dz, dx)
    slope = box(np.clip(np.hypot(gx, gy), 0, 0.5), 1)
    r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    colour = box((((r_ > 0.6) & (g_ < 0.45) & (b_ < 0.45)) | ((b_ > r_ + 0.1) & (r_ < 0.35))).astype(np.float32), 6) > 0
    ink = np.clip((box(gray, 25) - gray) / 0.3, 0, 1)
    ink[colour] = 0
    dens = box(ink, 5)
    J, I = np.mgrid[0:H, 0:W]
    X, Z = x0 + I * dx, z0 + J * dz
    c, sn = math.cos(th), math.sin(th)
    def agree(sx, sz):
        ex, ez = X - t[0] - sx, Z - t[1] - sz
        u = u0 + (c * ex + sn * ez) / s
        v = v0 + (-sn * ex + c * ez) / s
        okk = (u > f[0] + 12) & (u < f[2] - 12) & (v > f[1] + 12) & (v < f[3] - 12)
        d = bilinear(dens, v, u)[okk]
        q = slope[okk]
        return float(((d - d.mean()) * (q - q.mean())).mean() / (d.std() * q.std() + 1e-12))
    grid = [(sx, sz, agree(sx, sz)) for sx in range(-600, 601, 50) for sz in range(-600, 601, 50)]
    bx, bz, bs = max(grid, key=lambda g: g[2])
    at0 = agree(0, 0)
    print('hachures against slope: agreement %.3f at the fitted tie; best %.3f at a shift of %d m east, %d m south (searched ±600 m by 50 m)' % (at0, bs, bx, bz))
    lat_a, lng_a = o['lat'] - t[1] / kz, o['lng'] + t[0] / kx
    err = int(round(float(np.percentile(dist, 90))))
    tie = {'plan': T['plan'], 'kind': 'relief', 'anchor_px': [u0, v0], 'anchor_ll': [round(lat_a, 6), round(lng_a, 6)],
           'scale_m_per_px': round(s, 4), 'turn_deg': round(-math.degrees(th), 3), 'error_m': err,
           'river_fit': {'points': int(ok.sum()), 'rms_m': round(rms, 1), 'median_m': round(float(np.median(dist)), 1), 'p90_m': round(float(np.percentile(dist, 90)), 1),
                         'max_m': round(float(dist.max()), 1), 'provisional_rms_m': round(rms0)},
           'hachure_check': {'agreement_at_tie': round(at0, 3), 'best': round(bs, 3), 'best_shift_m': [bx, bz], 'searched_m': 600, 'step_m': 50},
           'scale_bar_m_per_px': plan['scale_m_per_px'],
           'how': ('план привязан к рельефу Copernicus по Днепру: русло плана (%d точек) наложено на измеренное русло подобием — масштаб %s м/пиксель '
                   '(по линейке плана %s), поворот %s°; расхождение русел: СКО %d м, 90 %% точек ближе %d м (при прежней привязке — %d м)'
                   % (int(ok.sum()), ('%.3f' % s).replace('.', ','), ('%.3f' % plan['scale_m_per_px']).replace('.', ','), ('%.1f' % math.degrees(th)).replace('.', ',').replace('-', '−'), round(rms), err, round(rms0))),
           'placed': 'по плану Вороновского 1912 г., привязанному к рельефу Copernicus по руслу Днепра: ±%d м' % err,
           'provisional': {k: T[k] for k in ('plan', 'anchor_px', 'anchor_ll', 'scale_m_per_px', 'turn_deg', 'how') if k in T}}
    if '--debug' in args:
        out = args[args.index('--debug') + 1]
        os.makedirs(out, exist_ok=True)
        hs = np.clip(0.5 + (gx - gy) * 2.5, 0, 1)
        img = (np.dstack([hs, hs, hs]) * 255).astype(np.uint8)
        im = Image.fromarray(img).resize((W * 2, H * 2))
        from PIL import ImageDraw
        d = ImageDraw.Draw(im)
        px = lambda q: ((q[0] - x0) / dx * 2, (q[1] - z0) / dz * 2)
        d.line([px(q) for q in dense], fill=(40, 90, 230), width=2)
        d.line([px(q) for q in Q], fill=(230, 40, 200), width=2)
        for ft in reg['battle']['features']:
            if ft.get('line_px') and ft['kind'] in ('town', 'redoubt'):
                L = apply(s, th, t, np.array(ft['line_px'], float) - np.array([u0, v0], float))
                d.line([px(q) for q in L], fill=(230, 60, 30), width=2)
        im.save(os.path.join(out, 'tie.png'))
    print(json.dumps({k: tie[k] for k in ('anchor_ll', 'scale_m_per_px', 'turn_deg', 'error_m')}, ensure_ascii=False))
    if '--write' in args:
        reg['tie'] = tie
        json.dump(reg, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('written to', os.path.relpath(REG, ROOT))


if __name__ == '__main__':
    main()
