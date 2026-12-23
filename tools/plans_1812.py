"""tools/plans_1812.py — what an 1812-era plan says about the ground, laid on the measured relief.

  python3 -I tools/plans_1812.py <scan> [--check]

<scan> is the plan's sheet (JPEG 2000 or PNG) whose address and SHA-256 are in data/research/v44/neelov_1839.json (the scan is
not kept in the repository). The research record holds the tie (a similarity: scale, turn, shift, found by matching the plan's
hilltops — the centres of its radial hachures — to the measured hilltops, with the plan's own scale bar and north), the roads
and villages read off the sheet in its pixels, and the parts of the sheet that are not map (cartouche, flap).

From the sheet itself this reads the woods: dense, curly ink (the crowns the engraver drew), not the parallel strokes of the
relief and not lines of text — kept only where the patch is blobby. Writes docs/img/relief/field/<battle>-plan1812.json:
  frame, holes  where the plan's map covers the ground (its frame, less the cartouche and the flap), in latitude and longitude
  wood     the points of the ground's grid the plan draws as wood: their indices (uint32) and shares of the cell (uint8)
  roads, villages — in latitude and longitude, through the tie
with the plan's record, the tie's error and the shares of wood on the covered land. Numpy and Pillow; deterministic.
--check re-finds the hilltops on the sheet and reports how many still fall within 130 m of a measured hilltop under the tie.
"""
import base64
import hashlib
import json
import math
import os
import sys
from collections import deque

import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REC = os.path.join(ROOT, 'data', 'research', 'v44', 'neelov_1839.json')
GROUNDS = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'grounds.generated.json')
BATTLE = 'borodino'
OUT = os.path.join(ROOT, 'docs', 'img', 'relief', 'field', '%s-plan1812.json' % BATTLE)
Image.MAX_IMAGE_PIXELS = None


def box(a, r):
    """the mean over a (2r+1)² square, by cumulative sums"""
    p = np.pad(a, r + 1, mode='edge')
    c = p.cumsum(0).cumsum(1)
    n = 2 * r + 1
    return (c[n:, n:] - c[:-n, n:] - c[n:, :-n] + c[:-n, :-n])[:a.shape[0], :a.shape[1]] / (n * n)


def ink_of(g):
    """ink: what is darker than the paper round it (the paper's tone varies over an old sheet)"""
    return np.clip((box(g, 40) - g) / 0.35, 0, 1)


def woods(g):
    ink = ink_of(g)
    r = 12
    d = box(ink, r)
    gy, gx = np.gradient(box(ink, 1))
    jxx, jyy, jxy = box(gx * gx, r), box(gy * gy, r), box(gx * gy, r)
    coh = np.sqrt((jxx - jyy) ** 2 + 4 * jxy ** 2) / (jxx + jyy + 1e-6)
    score = d * (1 - coh)                                          # dense and curly
    solid = box((box(ink, 3) > 0.8).astype(np.float32), 14) > 0     # troop bars and big letters, with a margin
    m = (score > 0.15) & ~solid
    m = box(m.astype(np.float32), 7) > 0.02                          # closing: the crowns of one wood join
    m = box(m.astype(np.float32), 7) > 0.98
    H, W = m.shape
    seen = np.zeros((H, W), bool)
    keep = np.zeros((H, W), bool)
    for y0, x0 in zip(*np.nonzero(m)):
        if seen[y0, x0]:
            continue
        q = deque([(y0, x0)])
        seen[y0, x0] = True
        pts = []
        while q:
            y, x = q.popleft()
            pts.append((y, x))
            for yy, xx in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= yy < H and 0 <= xx < W and m[yy, xx] and not seen[yy, xx]:
                    seen[yy, xx] = True
                    q.append((yy, xx))
        P = np.array(pts)
        if len(P) < 900:
            continue
        ev = np.linalg.eigvalsh(np.cov((P - P.mean(0)).T))
        elong = math.sqrt(ev[1] / max(ev[0], 1e-6))
        fill = len(P) / ((np.ptp(P[:, 0]) + 1) * (np.ptp(P[:, 1]) + 1))
        if elong > 3.2 or fill < 0.28:                               # a valley's edge or a line of text
            continue
        keep[P[:, 0], P[:, 1]] = True
    return keep


def stars(g, R=45):
    """hilltops on the plan: where the hachure strokes run radially from a centre"""
    I = box(1.0 - g, 1)
    gy, gx = np.gradient(I)
    jxx, jyy, jxy = box(gx * gx, 5), box(gy * gy, 5), box(gx * gy, 5)
    tr = jxx + jyy + 1e-6
    c2, s2 = -(jxx - jyy) / tr, -(2 * jxy) / tr
    w_ink = np.clip(box(I, 8) * 6, 0, 1)
    c2, s2 = c2 * w_ink, s2 * w_ink
    y, x = np.mgrid[-R:R + 1, -R:R + 1].astype(np.float32)
    r = np.hypot(x, y)
    w = ((r > R * 0.25) & (r <= R)).astype(np.float32)
    phi = np.arctan2(y, x)
    H, W = I.shape
    fh, fw = H + 2 * R + 1, W + 2 * R + 1

    def conv(a, k):
        return np.fft.irfft2(np.fft.rfft2(a, (fh, fw)) * np.fft.rfft2(k, (fh, fw)), (fh, fw))[R:R + H, R:R + W]
    sc = (conv(c2, w * np.cos(2 * phi)) + conv(s2, w * np.sin(2 * phi))) / w.sum()
    thr = float(np.percentile(sc, 99.5))
    taken = np.zeros_like(sc, bool)
    out = []
    for idx in np.argsort(sc.ravel())[::-1][:200000]:
        if sc.flat[idx] < thr:
            break
        yy, xx = divmod(int(idx), W)
        if taken[yy, xx]:
            continue
        d = int(R * 1.2)
        taken[max(0, yy - d):yy + d + 1, max(0, xx - d):xx + d + 1] = True
        out.append((xx, yy))
    return out


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        raise SystemExit(1)
    scan = sys.argv[1]
    rec = json.load(open(REC, encoding='utf-8'))
    sha = hashlib.sha256(open(scan, 'rb').read()).hexdigest()
    if sha != rec['scan']['sha256'] and not scan.endswith('.png'):
        raise SystemExit('the scan differs from the one the record was made with: %s' % sha)
    g = np.asarray(Image.open(scan).convert('L'), np.float32) / 255.0
    if list(g.shape[::-1]) != rec['scan']['size']:
        raise SystemExit('the scan is not the size the record says')
    man = json.load(open(GROUNDS, encoding='utf-8'))['grounds'][0]
    gr, o = man['grid'], man['origin']
    D = math.pi / 180
    kz = D * 6371008.8
    kx = kz * math.cos(o['lat'] * D)
    x0, z0 = (gr['west'] - o['lng']) * kx, (o['lat'] - gr['north']) * kz
    dx, dz = gr['stepLng'] * kx, gr['stepLat'] * kz
    T = rec['tie']
    s, th, t = T['scale_m_per_px'], math.radians(T['turn_deg']), np.array(T['t'])
    c, sn = math.cos(th), math.sin(th)

    def to_local(u, v):
        return np.array([s * (c * u - sn * v) + t[0], s * (sn * u + c * v) + t[1]])

    def to_ll(u, v):
        x, z = to_local(u, v)
        return [round(o['lat'] - z / kz, 6), round(o['lng'] + x / kx, 6)]

    def to_px(x, z):
        a, b = x - t[0], z - t[1]
        return (c * a + sn * b) / s, (-sn * a + c * b) / s

    if '--check' in sys.argv:
        sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
        import gridfile                                          # the ground is a grid file (PNG), not JSON
        Hg = (gridfile.read(os.path.join(ROOT, 'docs', 'img', 'relief', 'field', '%s-ground.png' % BATTLE))[1]['heights'].astype(np.float32) * man['heights']['unit'] + man['heights']['base']).reshape(gr['rows'], gr['cols'])
        yy, xx = np.mgrid[-14:15, -14:15]
        ring = (np.hypot(xx * dx, yy * dz) > 250) & (np.hypot(xx * dx, yy * dz) < 350)
        tops = []
        for j in range(14, gr['rows'] - 14):
            for i in range(14, gr['cols'] - 14):
                if Hg[j, i] >= Hg[j - 6:j + 7, i - 6:i + 7].max() and Hg[j, i] - np.median(Hg[j - 14:j + 15, i - 14:i + 15][ring]) >= 2.5:
                    tops.append((x0 + i * dx, z0 + j * dz))
        tops = np.array(tops)
        found = [to_local(u, v) for u, v in stars(g)]
        near = sum(1 for p in found if np.hypot(*(tops - p).T).min() < 130)
        print('check: %d of %d hilltops of the plan fall within 130 m of a measured hilltop (the record pairs %d)' % (near, len(found), len(T['pairs'])))
    wood = woods(g)
    # a hilltop's hachures meet from every side: dense ink without a grain, which the wood test takes for crowns. The
    # works stood on those tops (the Kurgan battery's outline is drawn there), so no wood is read within 40 px (≈ 160 m) of one.
    H_, W_ = wood.shape
    yy, xx = np.mgrid[0:H_, 0:W_]
    tops = stars(g)
    for u, v in tops:
        y0, y1, x0_, x1_ = max(0, v - 41), min(H_, v + 42), max(0, u - 41), min(W_, u + 42)
        wood[y0:y1, x0_:x1_] &= np.hypot(yy[y0:y1, x0_:x1_] - v, xx[y0:y1, x0_:x1_] - u) > 40
    wood = wood.astype(np.float32)
    soft = box(wood, 4)                                               # the share of a grid cell's footprint (≈ 30 m)
    cols, rows = gr['cols'], gr['rows']
    W8 = np.zeros((rows, cols), np.uint8)
    C8 = np.zeros((rows, cols), np.uint8)
    f0, f1 = rec['cover']['map_frame_px'][:2], rec['cover']['map_frame_px'][2:]
    holes = rec['cover']['not_map_px']
    H, Wd = g.shape
    for j in range(rows):
        for i in range(cols):
            u, v = to_px(x0 + i * dx, z0 + j * dz)
            if not (f0[0] <= u < f1[0] and f0[1] <= v < f1[1]):
                continue
            if any(h[0] <= u < h[2] and h[1] <= v < h[3] for h in holes):
                continue
            ui, vi = int(u), int(v)
            if 0 <= ui < Wd - 1 and 0 <= vi < H - 1:
                C8[j, i] = 255
                W8[j, i] = int(round(float(soft[vi, ui]) * 255))
    covered = C8 > 0
    share = float((W8[covered] > 127).mean()) if covered.any() else 0.0
    ref = to_local(1272, 968)
    bor = np.array([(35.819654 - o['lng']) * kx, (o['lat'] - 55.526264) * kz])
    out = {
        'format': 'chronoglobe plan of the time on the ground grid, v1',
        'battle': BATTLE, 'plan': rec['plan'],
        'title': 'План Бородинскаго сраженія', 'author': 'Н. Д. Неелов', 'year': 1839,
        'in': 'Н. Д. Неелов. Опыт описания Бородинского сражения. М.: тип. Н. Степанова, 1839; вклейка',
        'scan': rec['scan'],
        'tie': {'method': T['method'], 'scaleMetresPerPx': s, 'turnDeg': T['turn_deg'], 'pairs': len(T['pairs']), 'rmsMetres': T['rms_m'],
                'check': T['check'], 'checkMetres': round(float(np.hypot(*(ref - bor))), 1)},
        'grid': {'cols': cols, 'rows': rows},
        'woodShare': round(share, 4), 'coveredShare': round(float(covered.mean()), 4),
        'frame': [to_ll(f0[0], f0[1]), to_ll(f1[0], f0[1]), to_ll(f1[0], f1[1]), to_ll(f0[0], f1[1])],
        'holes': [[to_ll(h[0], h[1]), to_ll(h[2], h[1]), to_ll(h[2], h[3]), to_ll(h[0], h[3])] for h in holes],
        'woodIndex': base64.b64encode(np.flatnonzero(W8).astype('<u4').tobytes()).decode(),
        'woodShareOfCell': base64.b64encode(W8.ravel()[np.flatnonzero(W8)].astype(np.uint8).tobytes()).decode(),
        'roads': [{'id': r['id'], 'name': r['name'], 'line': [to_ll(*p) for p in r['px']]} for r in rec['roads']],
        'villages': [{'id': v['id'], 'name': v['name'], 'at': to_ll(*v['px']), 'church': v['church']} for v in rec['villages']],
        'evidence': rec['evidence'], 'certainty': rec['flag'],
    }
    if os.path.exists(OUT):                     # the French survey's woods (tools/survey_1812.py) live in the same file
        old = json.load(open(OUT, encoding='utf-8'))
        if 'survey' in old: out['survey'] = old['survey']
    json.dump(out, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print('wrote %s: covered %.1f %% of the ground, wood %.1f %% of the covered land; Borodino check %.0f m'
          % (os.path.relpath(OUT, ROOT), covered.mean() * 100, share * 100, out['tie']['checkMetres']))


if __name__ == '__main__':
    main()
