"""What was scattered on the hearth lies on it: every loose crumb, chip and cinder of bench.bin that hung over the stone or the ash is let
down until it touches what is under it, and lies flat. Run once after pack.py, in chrono/:  python3 tools/lomonosov/settle.py"""
import collections
import json
import numpy as np

HERE = 'src/lomonosov/'
d = json.load(open(HERE + 'bench.json'))
B = bytearray(open(HERE + 'bench.bin', 'rb').read())
moved = 0
P = next(p for p in d['parts'] if p['kind'] == 'solid' and p.get('set') == 'b' and not p.get('year'))
v, size, lo = P['vertices'], np.array(P['size']), np.array(P['min'])
q = np.frombuffer(B, np.uint16, v * 4, P['position']).reshape(-1, 4).copy()
X = q[:, :3] / 65535 * size + lo
I = np.frombuffer(B, np.uint32, P['indices'], P['index']).reshape(-1, 3)
_, w = np.unique(q[:, :3], axis=0, return_inverse=True)
w = w.reshape(-1)
par = np.arange(w.max() + 1)


def root(a):
    while par[a] != a:
        par[a] = par[par[a]]
        a = par[a]
    return a


for t in w[I]:
    a, b, c = map(root, t)
    par[b] = a
    par[root(c)] = a
r = np.array([root(i) for i in range(len(par))])[w]
near = (X[:, 0] > 2.5) & (X[:, 0] < 5.8) & (X[:, 2] > -5.6) & (X[:, 2] < -1.2) & (X[:, 1] > .86) & (X[:, 1] < 1.0)
parts = collections.defaultdict(list)
for i in np.nonzero(near)[0]:
    parts[r[i]].append(i)
loose = {k: np.array(l) for k, l in parts.items() if len(l) <= 40 and np.ptp(X[l], axis=0).max() < .03 and (r == k).sum() == len(l)}
under = near & ~np.isin(r, list(loose))
# the stone and the ash as they are drawn: their triangles, looked at from above
T = I[under[I].all(axis=1)]
A, Bb, C = X[T[:, 0]], X[T[:, 1]], X[T[:, 2]]
for l in loose.values():
    c = X[l].mean(0)
    foot = X[l][:, 1].min()
    # the height of the stone or the ash straight below its middle
    e1, e2, p = Bb[:, [0, 2]] - A[:, [0, 2]], C[:, [0, 2]] - A[:, [0, 2]], c[[0, 2]] - A[:, [0, 2]]
    det = e1[:, 0] * e2[:, 1] - e1[:, 1] * e2[:, 0]
    with np.errstate(all='ignore'):
        s = (p[:, 0] * e2[:, 1] - p[:, 1] * e2[:, 0]) / det
        t = (e1[:, 0] * p[:, 1] - e1[:, 1] * p[:, 0]) / det
        hit = (s >= 0) & (t >= 0) & (s + t <= 1)
        y = A[:, 1] + s * (Bb[:, 1] - A[:, 1]) + t * (C[:, 1] - A[:, 1])
    y = y[hit & (y < c[1] + .001)]
    ground = max(.88, y.max()) if len(y) else .88
    # and it lies on its flat side: a chip of ash does not stand on its point
    y = ground - .0006 + (X[l][:, 1] - foot) * (.42 if len(l) <= 24 else 1.)
    q[l, 1] = np.clip(np.round((y - lo[1]) / size[1] * 65535), 0, 65535).astype(np.uint16)
    moved += 1
B[P['position']:P['position'] + v * 8] = q.tobytes()
open(HERE + 'bench.bin', 'wb').write(B)
print('loose', len(loose), 'let down', moved)
