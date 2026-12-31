"""What is nearest to the eye in the sleigh (duel/sleigh/near.ts): the driver's winter clothes and Pushkin's own lap. The cloth has fallen
already (coachman.py, rug.py); here are the wool, the furs, the velvet, the sash, what each point sees of the sky; all of it goes into near.bin.
    /tmp/bl/bin/python wear.py <work> <out dir>"""
import json
import math
import sys
import gzip
import numpy as np
import bpy                                                                          # (mathutils comes with it)
from mathutils import Vector
from mathutils.bvhtree import BVHTree

work, out = sys.argv[1:3]
rng = np.random.default_rng(1837)
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
tau = 2 * math.pi


def wave(t, seed, n=6, low=1):
    """a closed wandering line: nothing on him is quite round"""
    r = np.random.default_rng(seed)
    return sum(r.normal() / (k ** .8) * np.sin(k * t + r.uniform(0, tau)) for k in range(low, low + n)) / 2


def quads(n, k, closed):
    i, j = np.meshgrid(np.arange(k - 1), np.arange(n if closed else n - 1), indexing='ij')
    a, b = i * n + j, i * n + (j + 1) % n
    return np.stack([a, b, b + n, a, b + n, a + n], -1).reshape(-1, 3)


def fallen(name, turns=8):
    z = np.load(f'{work}/{name}.npz', allow_pickle=True)
    V, F = z['v'].copy(), []
    for f in z['f']:
        F += [[f[0], f[i], f[i + 1]] for i in range(1, len(f) - 1)]
    F = np.array(F, int)
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])
    u, c = np.unique(np.sort(e, 1), axis=0, return_counts=True)
    edge = np.zeros(len(V), bool)
    edge[u[c == 1].ravel()] = True
    deg = np.bincount(u.ravel(), minlength=len(V))[:, None]
    for i in range(turns * 2):                                                       # what the reckoning left pitted is felted smooth, the folds stay
        A = np.zeros_like(V)
        np.add.at(A, u[:, 0], V[u[:, 1]]), np.add.at(A, u[:, 1], V[u[:, 0]])
        V = np.where(edge[:, None], V, V + (.55 if i % 2 == 0 else -.565) * (A / np.maximum(deg, 1) - V))
    return V, F


def normals(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = np.zeros_like(V)
    for i in range(3):
        np.add.at(N, F[:, i], n)
    return N / np.maximum(np.linalg.norm(N, axis=1), 1e-12)[:, None]


parts = []


def add(who, stuff, V, F, uv=None, out_=None, free=None):
    """who: driver, head, lap; stuff: what near.ts makes of it; free: 0 where the hair is short, 1 where it is long"""
    V, F = np.asarray(V, float), np.asarray(F, int)
    N = normals(V, F)
    if out_ is not None and np.mean((N * (V - out_)).sum(1)) < 0:
        F, N = F[:, ::-1], -N
    parts.append(dict(who=who, stuff=stuff, V=V, F=F, N=N, uv=np.zeros((len(V), 2)) if uv is None else uv, free=np.ones(len(V)) if free is None else free))


def tube(who, stuff, P, r, n=18, closed=False, seed=0, flat=1., lump=.12, up=(0, 0, 1)):
    """a roll of something along a line; u goes along it in metres, v round it"""
    P = np.asarray(P, float)
    T = np.roll(P, -1, 0) - np.roll(P, 1, 0) if closed else np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    a = np.cross(T, up)
    a /= np.linalg.norm(a, axis=1)[:, None]
    b = np.cross(a, T)
    q = np.linspace(0, tau, n + 1)
    if closed:
        P, T, a, b = (np.concatenate([x, x[:1]]) for x in (P, T, a, b))
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    r = np.broadcast_to(np.asarray(r, float), (len(P),)) if np.ndim(r) == 0 or len(r) == len(P) else np.append(r, r[0])
    g = L[:, None] / L[-1] * tau
    R = r[:, None] * (1 + lump * (np.sin(g * round(L[-1] / .07) + 2 * np.sin(q + seed)) * .5 + .6 * np.sin(g * round(L[-1] / .13) + seed + q * 2)))
    V = P[:, None] + a[:, None] * (np.cos(q)[None, :, None] * R[..., None]) + b[:, None] * (np.sin(q)[None, :, None] * R[..., None] * flat)
    uv = np.stack([np.repeat(L[:, None], n + 1, 1), np.repeat((q * float(np.mean(r)))[None], len(P), 0)], -1)
    add(who, stuff, V.reshape(-1, 3), quads(n + 1, len(P), False), uv.reshape(-1, 2), np.repeat(P[:, None], n + 1, 1).reshape(-1, 3))


# ---------------- the driver ----------------
V, F = fallen('top', 4)
add('driver', 'broadcloth', V, F, out_=np.array([0, .02, .35]))
V, F = fallen('skirt', 3)
add('driver', 'broadcloth', V, F, out_=np.array([0, .0, -.5]))
# the sash: a long piece of wool wound four times, each turn a little across the last
t = np.linspace(0, tau * 4.15, 330)
turn = t / tau
lie = np.stack([np.sin(t) * (.218 + .0035 * turn), np.cos(t) * (.186 + .0035 * turn) - .004, .150 + .0105 * (turn - 2) + .007 * np.sin(t * 1.03 + 1) + .004 * np.sin(t * 2.3)], 1)
tube('driver', 'sash', lie, .0145 + .002 * np.sin(t * 2.7), 12, seed=3, flat=.95, lump=.07)
k = np.linspace(0, 1, 26)                                                            # its two ends hang at his left side
for d, l in ((0, .20), (.028, .155)):
    tube('driver', 'sash', np.stack([-.205 - .045 * k - d * .4, -.075 - .025 * np.sin(k * 3) - d, .150 - l * k + .01 * np.sin(k * 5)], 1), .017 + .010 * k, 12, seed=5 + d, flat=.35, lump=.05, up=(1, 0, 0))
# the wool of the sheepskin collar, turned up about his ears
n = 84
a = np.linspace(0, tau, n + 1)
front = (1 - np.cos(a)) / 2                                                          # 0 at the nape, 1 under the chin
prof = np.array([(.100, -.060), (.099, .0), (.100, .055), (.106, .100), (.122, .118), (.141, .108), (.153, .072), (.157, .022), (.160, -.028), (.158, -.070)])
s = np.linspace(0, 1, 20)
from scipy.interpolate import PchipInterpolator as Pc
rr, zz = Pc(np.linspace(0, 1, len(prof)), prof[:, 0])(s), Pc(np.linspace(0, 1, len(prof)), prof[:, 1])(s)
lum = 1 + .05 * wave(a, 11, 7, 2)
R = rr[:, None] * lum[None] + (.010 * wave(a, 12, 9, 3))[None] * sm(.3, .7, s)[:, None]
Z = .650 + zz[:, None] * (1 + .10 * wave(a, 13, 6, 2))[None] - .050 * front[None] ** 1.5
V = np.stack([np.sin(a)[None] * R * 1.02, -np.cos(a)[None] * R * 1.02 + .030 + .035 * front[None], Z + .008 * np.sin(a)[None]], -1)
L = np.concatenate([[0], np.cumsum(np.hypot(np.diff(rr), np.diff(zz)))])
add('driver', 'wool', V.reshape(-1, 3), quads(n + 1, len(s), False), np.stack([np.repeat((a * .135)[None], len(s), 0), np.repeat(L[:, None], n + 1, 1)], -1).reshape(-1, 2), np.repeat(np.stack([np.sin(a) * .125, -np.cos(a) * .125 + .045, np.full(n + 1, .64)], -1)[None], len(s), 0).reshape(-1, 3))
# the head: hair, a cheek, a beard white with frost; hardly any of it is seen
C = np.array([0, .058, .745])
u, v = np.meshgrid(np.linspace(0, tau, 49), np.linspace(.02, math.pi - .02, 33))
S = np.stack([np.sin(v) * np.sin(u), np.sin(v) * np.cos(u), np.cos(v)], -1)
nose = .030 * np.exp(-((u + math.pi) % tau - math.pi) ** 2 / .012 - (v - 1.72) ** 2 / .03)
H = C + S * [.080, .098, .118] + S * nose[..., None]
add('head', 'skin', H.reshape(-1, 3), quads(49, 33, False), out_=C)
f = np.abs((u + math.pi) % tau - math.pi)                                            # 0 at the nose, π at the nape
w = sm(1.62, 1.95, v + .28 * np.exp(-(f - 1.25) ** 2 / .05)) * sm(2.0, 1.5, f)
B = C + S * [.083, .102, .121] + S * (w * .012)[..., None]
add('head', 'beard', B.reshape(-1, 3), quads(49, 33, False), np.stack([u * .09, v * .11], -1).reshape(-1, 2), C, w.ravel())
w = sm(1.45, 1.85, f) * sm(1.05, 1.3, v) * sm(2.75, 2.3, v)
B = C + S * [.084, .101, .119]
add('head', 'hair', B.reshape(-1, 3), quads(49, 33, False), np.stack([u * .09, v * .11], -1).reshape(-1, 2), C, w.ravel())
# the cap: velvet over a square of wadding, a roll of fur below; it sits a little back and askew
tilt, ask = math.radians(-7), math.radians(9)
K = np.array([[math.cos(ask), -math.sin(ask), 0], [math.sin(ask), math.cos(ask), 0], [0, 0, 1]]) @ np.array([[1, 0, 0], [0, math.cos(tilt), -math.sin(tilt)], [0, math.sin(tilt), math.cos(tilt)]])
first = len(parts)
n, k = 129, 46
q, h = np.meshgrid(np.linspace(0, tau, n), np.linspace(0, 1, k))
side = np.clip(h / .56, 0, 1)
top = np.clip((h - .56) / .44, 0, 1)
sq = (np.abs(np.cos(q)) ** (2 + 2.6 * side) + np.abs(np.sin(q)) ** (2 + 2.6 * side)) ** (-1 / (2 + 2.6 * side))       # round below, four-cornered above
rad = (.104 + .021 * sm(0, 1, side)) * sq * np.where(h < .56, 1, np.cos(top * math.pi / 2) ** .82)
seam = np.exp(-((q + math.pi / 4) % (math.pi / 2) - 0) ** 2 / .004) + np.exp(-((q + math.pi / 4) % (math.pi / 2) - math.pi / 2) ** 2 / .004)
crease = .0050 * wave(q[0], 21, 9, 4)[None] * np.sin(side * math.pi) + .0035 * np.sin(q * 17 + 3 * np.sin(q * 2)) * np.exp(-((side - .08) / .16) ** 2) - .004 * seam * (h > .5)
rad = rad + crease
zc = .008 + .112 * side + .034 * np.sin(top * math.pi / 2) - .012 * np.exp(-(rad / .035) ** 2) * (h > .56) + .006 * np.sin(q - .8) * side
V = np.stack([np.cos(q + math.pi / 4) * rad, np.sin(q + math.pi / 4) * rad * 1.06, zc], -1)
add('head', 'velvet', V.reshape(-1, 3), quads(n, k, False), np.stack([q * .12, h * .2], -1).reshape(-1, 2), np.array([0, 0, .06]))
a = np.linspace(0, tau, 90)[:-1]
tube('head', 'fox', np.stack([np.sin(a) * .108, np.cos(a) * .121, .006 * wave(a, 31, 5, 1) + .002], 1), .0265 + .0025 * wave(a, 32, 6, 2), 20, True, seed=7, flat=1.18, lump=.09)
for p in parts[first:]:
    p['V'] = (p['V'] @ K.T) + C + [0, -.006, .052]
    p['N'] = p['N'] @ K.T
# mittens with the wool turned out at the wrist
for s_, y, z in ((-1, .375, .245), (1, .355, .257)):
    at = np.array([s_ * .125, y, z])
    d = np.array([-s_ * .42, .90, -.06])
    d /= np.linalg.norm(d)
    x = np.cross(d, [0, 0, 1.])
    x /= np.linalg.norm(x)
    up = np.cross(x, d)
    u, v = np.meshgrid(np.linspace(0, tau, 33), np.linspace(.02, math.pi - .02, 21))
    S = np.sin(v)[..., None] * (np.cos(u)[..., None] * x * .044 + np.sin(u)[..., None] * up * .050) + np.cos(v)[..., None] * d * .082
    add('driver', 'leather', (at + d * .075 + S).reshape(-1, 3), quads(33, 21, False), out_=at + d * .075)
    S = np.sin(v)[..., None] * (np.cos(u)[..., None] * x * .020 + np.sin(u)[..., None] * d * .045) + np.cos(v)[..., None] * up * .021
    add('driver', 'leather', (at + d * .070 + up * .046 + S).reshape(-1, 3), quads(33, 21, False), out_=at + d * .070 + up * .046)
    a = np.linspace(0, tau, 41)[:-1]
    tube('driver', 'wool', at + d * .004 + np.cos(a)[:, None] * x * .056 + np.sin(a)[:, None] * up * .060, .019, 12, True, seed=s_, lump=.1, up=d)

# ---------------- himself ----------------
X0 = .09
V, F = fallen('coat', 6)
add('lap', 'coat', V, F, out_=np.array([X0, -.35, .85]))
V, F = fallen('sleeve', 5)
half = len(V) // 2
for i in (0, 1):
    m = (F[:, 0] < half) == (i == 0)
    v = V[i * half:(i + 1) * half]
    add('lap', 'coat', v, F[m] - i * half, out_=np.repeat(v.reshape(-1, 44, 3).mean(1), 44, 0))
    ring = v.reshape(-1, 44, 3)[-3]
    c = ring.mean(0)
    tube('lap', 'bear', c + (ring - c) * 1.0, .026, 14, True, seed=i * 3 + 1, lump=.12, up=(v.reshape(-1, 44, 3)[-1].mean(0) - v.reshape(-1, 44, 3)[-6].mean(0)))
V, F = fallen('rug', 6)
n = 100
add('lap', 'rug', V, F, out_=np.array([X0, .0, .2]))
G = V.reshape(-1, n, 3)
for e, seed in ((G[4:, 1], 41), (G[4:, -2], 43), (G[-2], 47)):
    e = e + [0, 0, .006]
    for _ in range(4):
        e[1:-1] = (e[:-2] + e[2:] + 2 * e[1:-1]) / 4
    tube('lap', 'wolf', e, .024 + .004 * np.sin(np.linspace(0, 19, len(e))), 14, seed=seed, lump=.12)
breast = parts[[i for i, p in enumerate(parts) if p['stuff'] == 'coat'][0]]          # the fur along the edge of the coat, from the chin to the waist
q = np.linspace(1.20, .70, 40)
tr = BVHTree.FromPolygons([Vector(x) for x in breast['V']], [tuple(x) for x in breast['F'].tolist()])
line = []
for z in q:
    x = X0 + .035 + .05 * (1.2 - z) + .006 * math.sin(z * 30)
    hit = tr.ray_cast(Vector((x, .6, z)), Vector((0, -1, 0)))
    if hit[0] is not None:
        line.append(np.array(hit[0]) + [0, .006, 0])
line = np.array(line)
for _ in range(5):
    line[1:-1] = (line[:-2] + line[2:] + 2 * line[1:-1]) / 4
tube('lap', 'bear', line, .034, 14, seed=2, lump=.12, up=(0, 1, 0))

# ---- how much of the sky each point sees, among the others of its company
dirs = []
g = math.pi * (3 - math.sqrt(5))
for i in range(40):
    r_ = math.sqrt((i + .5) / 40)
    dirs.append((r_ * math.cos(i * g), r_ * math.sin(i * g), math.sqrt(1 - r_ * r_)))
for who in (('driver', 'head'), ('lap',)):
    P = [p for p in parts if p['who'] in who]
    Vs, Fs, b = [], [], 0
    for p in P:
        Vs.append(p['V']), Fs.append(p['F'] + b)
        b += len(p['V'])
    if who[0] == 'driver':
        Vs.append(np.array([(-.31, -.15, -.002), (.31, -.15, -.002), (.31, .19, -.002), (-.31, .19, -.002)])), Fs.append(np.array([(0, 1, 2), (0, 2, 3)]) + b)
    tr = BVHTree.FromPolygons([Vector(x) for x in np.concatenate(Vs)], [tuple(x) for x in np.concatenate(Fs).tolist()])
    for p in P:
        N, V = p['N'], p['V']
        A = np.where(np.abs(N[:, 2:3]) < .9, np.array([[0, 0, 1.]]), np.array([[1., 0, 0]]))
        T = np.cross(A, N)
        T /= np.linalg.norm(T, axis=1)[:, None]
        U = np.cross(N, T)
        o = np.zeros(len(V))
        for x, y, z in dirs:
            D = T * x + U * y + N * z
            O = V + N * .006 + D * .004
            for i in range(len(V)):
                if tr.ray_cast(Vector(O[i]), Vector(D[i]), .55)[0] is None:
                    o[i] += 1
        p['ao'] = o / len(dirs)
        print(p['who'], p['stuff'], len(V), len(p['F']), 'sky', p['ao'].mean().round(2), flush=True)

blob, table, at = [], [], 0


def put(a):
    global at
    b = a.tobytes()
    b += b'\0' * (-len(b) % 4)
    blob.append(b)
    at += len(b)
    return at - len(b)


for p in parts:                                                                     # the page has y up and looks to -z
    V, N = p['V'][:, [0, 2, 1]] * [1, 1, -1], p['N'][:, [0, 2, 1]] * [1, 1, -1]
    lo, size = V.min(0), np.maximum(np.ptp(V, axis=0), 1e-4)
    n = len(V)
    Q = np.zeros((n, 4), 'u2')
    Q[:, :3] = np.round((V - lo) / size * 65535)
    M = np.zeros((n, 4), 'i1')
    M[:, :3] = np.round(N * 127)
    W = np.zeros((n, 4), 'u1')
    W[:, 0], W[:, 1] = np.round(p['ao'] * 255), np.round(p['free'] * 255)
    uv = np.round(p['uv'] * 10000).astype('i2')                                      # tenths of a millimetre
    F = p['F'].astype('u2')
    table.append(dict(who=p['who'], stuff=p['stuff'], n=n, count=int(F.size), min=lo.round(5).tolist(), size=size.round(5).tolist(), position=put(Q), normal=put(M), sky=put(W), uv=put(uv), index=put(F.ravel())))
z = gzip.compress(b''.join(blob), 9, mtime=0)
open(f'{out}/near.bin', 'wb').write(z)
json.dump(table, open(f'{out}/near.json', 'w'))
print('triangles', sum(t['count'] for t in table) // 3, 'KB', len(z) // 1024)
