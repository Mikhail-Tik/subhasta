"""georef_1812.py — tie an 1812-era plan to the ground: fit a transform from plan pixels to local metres
(x east, z south, about the battle's origin) through control points, report residuals and leave-one-out errors.

Usage:  python3 -I tools/georef_1812.py data/research/v43/georef_<plan>.json [--model similarity|affine|poly2]

The control-point file lists, for each point: the plan pixel [px, py], and either the target [lat, lng] or a
named target from the relief (computed elsewhere), with a note of what the point is and how sure we are.
Deterministic: plain least squares (numpy), no randomness.
"""
import json, math, sys
import numpy as np

ORIGIN = (55.508, 35.808)                      # the ground's origin (grounds.generated.json)
R_EARTH = 6371008.8
KZ = math.pi / 180 * R_EARTH
KX = KZ * math.cos(math.radians(ORIGIN[0]))


def local(lat, lng):
    return (lng - ORIGIN[1]) * KX, (ORIGIN[0] - lat) * KZ


def design(p, model):
    x, y = p[:, 0], p[:, 1]
    one = np.ones_like(x)
    if model == 'affine':
        return np.stack([one, x, y], 1)
    if model == 'poly2':
        return np.stack([one, x, y, x * x, x * y, y * y], 1)
    raise ValueError(model)


def fit(src, dst, model):
    """src plan pixels (n,2) -> dst metres (n,2). Similarity is solved in closed form (Umeyama)."""
    if model == 'similarity':
        ms, md = src.mean(0), dst.mean(0)
        a, b = src - ms, dst - md
        u, s, vt = np.linalg.svd(b.T @ a)
        d = np.sign(np.linalg.det(u @ vt))      # a plan may be mirrored only if the points say so; we keep it proper
        D = np.diag([1, d])
        rot = u @ D @ vt
        scale = (s * np.diag(D)).sum() / (a * a).sum()
        t = md - scale * rot @ ms
        return ('similarity', scale, rot, t)
    A = design(src, model)
    cx, *_ = np.linalg.lstsq(A, dst[:, 0], rcond=None)
    cz, *_ = np.linalg.lstsq(A, dst[:, 1], rcond=None)
    return (model, cx, cz)


def apply(T, p):
    p = np.atleast_2d(p).astype(float)
    if T[0] == 'similarity':
        _, scale, rot, t = T
        return (scale * (rot @ p.T)).T + t
    A = design(p, T[0])
    return np.stack([A @ T[1], A @ T[2]], 1)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    path = sys.argv[1]
    model = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else 'similarity'
    doc = json.load(open(path, encoding='utf-8'))
    pts = [p for p in doc['points'] if p.get('use', True)]
    src = np.array([p['px'] for p in pts], float)
    dst = np.array([local(*p['latlng']) for p in pts], float)
    need = {'similarity': 2, 'affine': 3, 'poly2': 6}[model]
    if len(pts) < need + 1:
        sys.exit(f'{model}: needs at least {need + 1} points, have {len(pts)}')
    T = fit(src, dst, model)
    res = np.hypot(*(apply(T, src) - dst).T)
    loo = []
    for i in range(len(pts)):
        keep = [j for j in range(len(pts)) if j != i]
        Ti = fit(src[keep], dst[keep], model)
        loo.append(float(np.hypot(*(apply(Ti, src[i:i + 1])[0] - dst[i]))))
    print(f'{doc["plan"]} — {model}, {len(pts)} points')
    if T[0] == 'similarity':
        _, scale, rot, _ = T
        print(f'  scale {scale:.3f} m per pixel; north of the plan turned {math.degrees(math.atan2(rot[1, 0], rot[0, 0])):.1f}°')
    for p, r, l in zip(pts, res, loo):
        print(f'  {p["id"]:<26} fit {r:6.0f} m   left out {l:6.0f} m   {p["what"][:60]}')
    print(f'  RMS {math.sqrt((res ** 2).mean()):.0f} m; left-out RMS {math.sqrt((np.array(loo) ** 2).mean()):.0f} m')
    return T


if __name__ == '__main__':
    main()
