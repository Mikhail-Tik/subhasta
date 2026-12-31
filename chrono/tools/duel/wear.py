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


def thin(V, F, keep):
    """the folds need their points, the plain cloth between them does not"""
    if keep >= 1:
        return V, F
    me = bpy.data.meshes.new('t')
    me.from_pydata(V.tolist(), [], F.tolist())
    o = bpy.data.objects.new('t', me)
    bpy.context.collection.objects.link(o)
    m = o.modifiers.new('d', 'DECIMATE')
    m.ratio = keep
    d = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    d.calc_loop_triangles()
    return np.array([v.co[:] for v in d.vertices]), np.array([t.vertices[:] for t in d.loop_triangles])


def fallen(name, turns=8, keep=1.):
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
    return thin(V, F, keep)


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
    if free is not None:                                                             # no hair, no skin to carry it
        F = F[np.asarray(free)[F].max(1) > .03]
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
th = np.arctan2(V[:, 0], V[:, 1])                                                    # where the sash draws it in, folds run up from it; they die on the shoulders
rad_ = np.stack([np.sin(th), np.cos(th), 0 * th], 1)
gath = .0105 * wave(th, 61, 22, 7) + .0045 * np.sin(th * 27 + 2 * np.sin(th * 3))
V = V + rad_ * (gath * np.exp(-np.maximum(V[:, 2] - .175, 0) / (.125 + .05 * np.sin(th * 5 + 1))) * sm(.150, .172, V[:, 2]) * (np.abs(V[:, 0]) < .235))[:, None]
for s_ in (-1, 1):                                                                   # and where the sleeve bends it folds across, more on the inner side; at the shoulder it drags to the arm
    e_ = np.array([s_ * .318, .085 + (0 if s_ < 0 else -.02), .285 + (0 if s_ < 0 else .012)])
    a_ = V - np.array([s_ * .215, .025, .525])
    ax = e_ - np.array([s_ * .215, .025, .525])
    ln = np.linalg.norm(ax)
    al = (a_ @ ax) / ln
    ro = a_ - al[:, None] * ax / ln
    rd = np.linalg.norm(ro, axis=1)
    on = sm(.155, .115, rd) * sm(-.02, .06, al) * sm(ln + .11, ln + .02, al) * (np.abs(V[:, 0]) > .19)
    ph_ = np.arctan2(ro[:, 1], ro[:, 0] * s_)
    V = V + (ro / np.maximum(rd, 1e-6)[:, None]) * (on * .0085 * np.sin(al * 78 + 1.6 * np.sin(ph_ + s_) + 1.1 * np.sin(al * 31 + s_)) * (.55 + .45 * np.sin(ph_ * 2 + s_ + al * 9)))[:, None]
V, F = thin(V, F, .75)
add('driver', 'broadcloth', V, F, out_=np.array([0, .02, .35]))
V, F = fallen('skirt', 3, .5)
e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]])                        # the hem: the reckoning left it in teeth, but a hem is sewn double and hangs in a long wave
u, c = np.unique(np.sort(e, 1), axis=0, return_counts=True)
rim = u[c == 1]
rim = rim[(V[rim, 2].max(1) < .10)]
hem = np.zeros(len(V), bool)
hem[rim.ravel()] = True
H = V.copy()
for _ in range(70):
    A, n_ = np.zeros_like(V), np.zeros(len(V))
    np.add.at(A, rim[:, 0], H[rim[:, 1]]), np.add.at(A, rim[:, 1], H[rim[:, 0]])
    np.add.at(n_, rim.ravel(), 1)
    H = np.where((n_ > 1)[:, None], H * .5 + .5 * A / np.maximum(n_, 1)[:, None], H)
D = H - V                                                                            # what the hem gives, the cloth above it gives too, less and less
deg = np.bincount(u.ravel(), minlength=len(V))[:, None]
for _ in range(60):
    A = np.zeros_like(V)
    np.add.at(A, u[:, 0], D[u[:, 1]]), np.add.at(A, u[:, 1], D[u[:, 0]])
    D = np.where(hem[:, None], D, .985 * A / np.maximum(deg, 1))
V = V + D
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
V, F = fallen('coat', 6, .6)
F = F[~((V[F][:, :, 1].mean(1) > -.24) & (V[F][:, :, 2].mean(1) < .84))]                         # under the sleigh's cloth nothing of it is seen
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
V, F = fallen('rug', 3)
n = 100
G = V.reshape(-1, n, 3)
add('lap', 'rug', *thin(V, F, .5), out_=np.array([X0, .0, .2]))
for e, seed in ((G[4:, 1], 41), (G[4:, -2], 43), (G[-2], 47)):
    e = e[::2] + [0, 0, .006]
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

# ---------------- the straps that lie on the horse ----------------
D = json.load(open(f'{out}/way.json'))
B = gzip.open(f'{out}/way.bin').read()
h = [x for x in D['parts'] if x['name'] == 'horse'][0]
q = np.frombuffer(B, 'u2', h['n'] * 4, h['position']).reshape(-1, 4)
HV = (q[:, :3] / 65535 * h['size'] + h['min'])[:, [0, 2, 1]] * [1, -1, 1]
HF = np.frombuffer(B, 'u4' if h['wide'] else 'u2', h['count'], h['index']).reshape(-1, 3)
HF = HF[(q[:, 3] == 7)[HF[:, 0]]]
hide = BVHTree.FromPolygons([Vector(x) for x in HV], [tuple(x) for x in HF.tolist()])
HX = 1.585                                                                          # his middle; -z of the page is +y here


def strap(way, wide, off=.006, thick=.005, step=.018):
    """a band laid along points near him and pressed to his coat"""
    P = Pc(np.arange(len(way)), np.array(way, float))(np.linspace(0, len(way) - 1, 200))
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    m = max(6, int(L[-1] / step))
    P = np.stack([np.interp(np.linspace(0, L[-1], m), L, P[:, i]) for i in range(3)], 1)
    on = [hide.find_nearest(Vector(p)) for p in P]
    N = np.array([o[1][:] for o in on])
    P2 = np.array([o[0][:] for o in on])
    N *= np.sign(((P - P2) * N).sum(1) + 1e-9)[:, None]
    for _ in range(6):
        P2[1:-1] = (P2[:-2] + P2[2:] + 2 * P2[1:-1]) / 4
        N[1:-1] = (N[:-2] + N[2:] + 2 * N[1:-1]) / 4
    N /= np.linalg.norm(N, axis=1)[:, None]
    P2 = P2 + N * off
    band(P2, N, wide, thick)
    return P2, N


def band(P, N, wide, thick, stuff='tack'):
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None]
    S_ = np.cross(T, N)
    S_ /= np.linalg.norm(S_, axis=1)[:, None]
    sec = [(-.5, 0), (-.46, .8), (-.36, 1), (0, 1.12), (.36, 1), (.46, .8), (.5, 0), (0, -.3)]
    ring = np.stack([P + S_ * (a * wide) + N * (b * thick) for a, b in sec + sec[:1]], 1)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    uv = np.stack([np.repeat(L[:, None], 9, 1), np.repeat((np.array([s[0] for s in sec + sec[:1]]) * wide)[None], len(P), 0)], -1)
    add('horse', stuff, ring.reshape(-1, 3), quads(9, len(P), False), uv.reshape(-1, 2), np.repeat(P[:, None], 9, 1).reshape(-1, 3))


def buckle(p, n, r_=.021):
    a = np.linspace(0, tau, 21)[:-1]
    x = np.cross(n, [0, 0, 1.])
    x /= np.linalg.norm(x)
    tube('horse', 'brass', p + n * .009 + np.cos(a)[:, None] * x * r_ + np.sin(a)[:, None] * np.cross(x, n) * r_, .0038, 7, True, lump=0, up=n)


w = np.radians(np.linspace(-118, 118, 9))                                            # the breeching: round his quarters, a hand under the tail
P, N = strap([(HX + .42 * math.sin(a), -5.72 - .60 * math.cos(a), 1.075 + .03 * math.cos(a)) for a in w], .046)
strap([(HX + .42 * math.sin(a), -5.72 - .60 * math.cos(a), 1.075 + .03 * math.cos(a)) for a in w[1:-1]], .024, .0125, .004)
strap([(HX, y, 1.75) for y in (-5.36, -5.6, -5.8, -6.0)], .030)
for e in (-1, 1):
    a, m = strap([(HX, -5.93, 1.75), (HX + e * .16, -5.95, 1.62), (HX + e * .34, -6.0, 1.35), (HX + e * .36, -6.02, 1.10)], .027, .009)
    buckle(a[-6], m[-6]), buckle(a[2], m[2], .016)
    a, m = strap([(HX, -5.62, 1.75), (HX + e * .18, -5.62, 1.6), (HX + e * .40, -5.62, 1.35), (HX + e * .42, -5.62, 1.09)], .024, .009)
    buckle(a[-4], m[-4])
    g_ = P[1] if e < 0 else P[-2]                                                   # from the breeching to the shaft
    tug = np.linspace(0, 1, 9)[:, None] * (np.array([HX + .012 + e * .325, -5.12, 1.095]) - g_) + g_
    band(tug, np.repeat(np.array([[e, 0, .2]]) / 1.02, 9, 0), .034, .006)
    # the reins: from the ring of the pad over his croup to the driver's hands
    a_, b_ = np.array([HX + .012 + e * .10, -5.28, 1.535]), np.array([1.652 + e * .105, -7.09, .800])
    k = np.linspace(0, 1, 40)[:, None]
    line = np.stack([Pc([0, .42, .56, 1], [a_[0], HX + .012 + e * .125, HX + .02 + e * .13, b_[0]])(k[:, 0]), a_[1] + (b_[1] - a_[1]) * k[:, 0], Pc([0, .2, .42, .56, .8, 1], [a_[2], 1.555, 1.50, 1.40, 1.04, b_[2]])(k[:, 0])], 1)
    for i in range(len(line)):                                                      # it lies on his croup and does not go through it
        down = hide.ray_cast(Vector((line[i, 0], line[i, 1], 2.2)), Vector((0, 0, -1)))[0]
        if down is not None and down.z > 1.15:
            line[i, 2] = max(line[i, 2], down.z + .012)
    for _ in range(3):
        line[1:-1] = (line[:-2] + line[2:] + 2 * line[1:-1]) / 4
    band(line, np.repeat(np.array([[.15 * e, 0, 1.]]), 40, 0), .021, .0035)

# ---- how much of the sky each point sees, among the others of its company
dirs = []
g = math.pi * (3 - math.sqrt(5))
for i in range(40):
    r_ = math.sqrt((i + .5) / 40)
    dirs.append((r_ * math.cos(i * g), r_ * math.sin(i * g), math.sqrt(1 - r_ * r_)))
for who in (('driver', 'head'), ('lap',), ('horse',)):
    P = [p for p in parts if p['who'] in who]
    Vs, Fs, b = [], [], 0
    for p in P:
        Vs.append(p['V']), Fs.append(p['F'] + b)
        b += len(p['V'])
    if who[0] == 'driver':
        Vs.append(np.array([(-.31, -.15, -.002), (.31, -.15, -.002), (.31, .19, -.002), (-.31, .19, -.002)])), Fs.append(np.array([(0, 1, 2), (0, 2, 3)]) + b)
    if who[0] == 'horse':
        Vs.append(HV), Fs.append(HF + b)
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
