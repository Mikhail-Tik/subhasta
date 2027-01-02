"""All that Danzas is made of, as he stands at the sleigh, in one file for duel/sleigh/danzas.ts: the head (head.py), the cap, the hair and the
moustache, the raised fur collar, the cloth (cloth.py), the kerchief, the gloves, the boots, the buttons; what each point hangs on; what it
sees of the sky.
    /tmp/bl/bin/python man.py <work> <out dir>        Y up, he looks to +z, the snow is at 0
The forage cap: dark green, the band black, red piping (the sappers' and pioneers' of 1811 and the engineers' of 1827, Viskovatov, parts 12 and 23),
no cockade, which came in 1844; low, as it was worn. The fur collar, the greatcoat's grey and the white kerchief are a reconstruction: what he had
on that day nobody wrote down; a light pleated band lies over his breast in the portrait of 1836."""
import gzip
import json
import math
import sys
import numpy as np
import bpy
import bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree

work, out = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
C = bpy.context.collection
pz = np.load(f'{work}/pose.npz')
W, X, M, J, rest, names = pz['W'], pz['X'], pz['M'], pz['J'], pz['rest'], [str(n) for n in pz['names']]
H = np.load(f'{work}/head.npz')
G = json.load(open(f'{work}/groups.json'))
vt = np.array(G['vt']).reshape(-1, 2)
ix = names.index
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
unit = lambda v: v / (np.linalg.norm(v, axis=-1, keepdims=True) + 1e-12)
of = lambda *n: W[:, [i for i, b in enumerate(names) if b.startswith(n)]].sum(1)
posed = lambda V, w: np.einsum('vb,bij,vj->vi', w, M, np.c_[V, np.ones(len(V))])[:, :3]
rng = np.random.default_rng(1837)
parts = []


def one(*bw):
    w = np.zeros(67)
    for b, k in bw:
        w[ix(b)] += k
    return w / w.sum()


def add(stuff, V, F, w, uv=None, fur=None, both=False):
    V, F = np.asarray(V, float), np.asarray(F, int)
    w = np.broadcast_to(w, (len(V), 67)) if np.ndim(w) == 1 else w
    parts.append(dict(stuff=stuff, V=V, F=F, w=np.array(w), uv=np.zeros((len(V), 2)) if uv is None else np.asarray(uv, float), fur=np.ones(len(V)) if fur is None else fur, both=both))
    return parts[-1]


def tris(Q):
    T = []
    for f in Q:
        T += [[f[0], f[i], f[i + 1]] for i in range(1, len(f) - 1)]
    return np.array(T, int)


def grid(n, k, closed=False):
    """k rows of n points"""
    i, j = np.meshgrid(np.arange(k - 1), np.arange(n if closed else n - 1), indexing='ij')
    a, b = i * n + j, i * n + (j + 1) % n
    return np.stack([a, b, b + n, a, b + n, a + n], -1).reshape(-1, 3)


def normals(V, F):
    N = np.zeros_like(V)
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    for k in range(3):
        np.add.at(N, F[:, k], n)
    return unit(N)


def mesh(V, F):
    me = bpy.data.meshes.new('m')
    me.from_pydata(np.asarray(V).tolist(), [], [list(map(int, f)) for f in F])
    me.update()
    o = bpy.data.objects.new('m', me)
    C.objects.link(o)
    return o


def done(o, *mods):
    for kind, how in mods:
        m = o.modifiers.new('m', kind)
        for k, v in how.items():
            setattr(m, k, v)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    me.calc_loop_triangles()
    V = np.array([v.co[:] for v in me.vertices])
    T = np.array([t.vertices[:] for t in me.loop_triangles])
    bpy.data.objects.remove(o)
    return V, T


def relax(V, F, turns, k=.5, shrinkless=True):
    e = np.unique(np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1), axis=0)
    deg = np.bincount(e.ravel(), minlength=len(V))[:, None]
    for i in range(turns * (2 if shrinkless else 1)):
        A = np.zeros_like(V)
        np.add.at(A, e[:, 0], V[e[:, 1]]), np.add.at(A, e[:, 1], V[e[:, 0]])
        V = V + (k if i % 2 == 0 or not shrinkless else -k * 1.03) * (A / np.maximum(deg, 1) - V)
    return V


def nearest(V, mask, n=6):
    """what the nearest points of his body hang on"""
    kd = KDTree(int(mask.sum()))
    for i in np.nonzero(mask)[0]:
        kd.insert(Vector(X[i]), int(i))
    kd.balance()
    R = np.zeros((len(V), 67))
    for v, p in enumerate(V):
        for _, i, d in kd.find_n(Vector(p), n):
            R[v] += W[i] / (d + .01)
    return R / R.sum(1, keepdims=True)


used = np.zeros(len(X), bool)
used[np.unique([c[0] for f in G['faces']['body'] for c in f])] = True
# ------------------------------------------------ the head
hv = H['V']
hd = of('nk1', 'nk2', 'head', 'jaw', 'eye', 'lid', 'bag')
hf = [f for f in G['faces']['body'] if all(hd[c[0]] > .35 for c in f)]
U0, U1, V0, V1 = H['U']
eL, eR = H['eyeL'], H['eyeR']
cx, ey, ez = (eL[0] + eR[0]) / 2, (eL[1] + eR[1]) / 2, eL[2]
isl = [f for f in hf if all(U0 <= vt[c[1]][0] <= U1 and V0 <= vt[c[1]][1] <= V1 for c in f)]
isl += [f for f in hf if f not in isl and all(hv[c[0], 1] < ey - .070 and hv[c[0], 2] < ez - .012 and vt[c[1]][0] > .5 for c in f) and np.hypot(*(np.mean([hv[c[0]] for c in f], 0)[[0, 2]] - [cx, ez - .085])) > .040]      # the neck, as far as it is seen
keys = {}
VV, UV, Q = [], [], []
for f in isl:
    q = []
    for v, t in f:
        if (v, t) not in keys:
            keys[(v, t)] = len(VV)
            VV.append(v), UV.append([min(.985, max(.03, (vt[t][0] - U0) / (U1 - U0))), (vt[t][1] - V0) / (V1 - V0)])
        q.append(keys[(v, t)])
    Q.append(q)
VV = np.array(VV)
# the whole head's smooth skin gives the turns of light, the net stays light
allq = [[c[0] for c in f] for f in hf]
back = np.full(len(hv), -1)
ids = np.unique([v for f in allq for v in f])
back[ids] = np.arange(len(ids))
o = mesh(hv[ids], [[back[v] for v in f] for f in allq])
m = o.modifiers.new('s', 'SUBSURF')
m.levels = m.render_levels = 2
me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
lim = np.array([v.co[:] for v in me.vertices[:len(ids)]])
turn_ = np.array([v.normal[:] for v in me.vertices[:len(ids)]])
bpy.data.objects.remove(o)
print('limit moved, mm', 1e3 * np.abs(lim - hv[ids]).max())
top_hidden = lambda p: p[:, 1] > ey + .075
S1, N1 = hv.copy(), np.zeros_like(hv)
S1[ids], N1[ids] = lim, turn_
F = tris(Q)
keep = ~(top_hidden(S1[VV])[F].all(1))                                                     # what the cap covers is not drawn
p = add('skin', posed(S1[VV], W[VV]), F[keep], W[VV], UV)
p['N'] = unit(np.einsum('vb,bij,vj->vi', W[VV], M[:, :3, :3], N1[VV]))
# ------------------------------------------------ the eyes
for s, e in (('L', eL), ('R', eR)):
    f = G['faces'][f'helper-{s.lower()}-eye']
    v = np.unique([c[0] for g in f for c in g])
    r = np.linalg.norm(hv[v] - e, axis=1).max()
    n, k = 18, 9
    a, b = np.linspace(0, 2 * math.pi, n, endpoint=False), np.linspace(0, 1.25, k)
    P = np.concatenate([np.stack([np.cos(a) * math.sin(t), np.sin(a) * math.sin(t), np.full(n, math.cos(t))], 1) for t in b]) * r
    add('eye', posed(P + e, np.tile(one((f'eye{s}', 1)), (len(P), 1))), grid(n, k, True), one((f'eye{s}', 1)), P[:, :2] / .01)
    print('eye', s, e, 'r', r)
# ------------------------------------------------ his own measures at rest, for what is on the head
used_h = ids
hp = S1[ids]
HEADW = one(('head', 1))
on = lambda V: posed(np.asarray(V, float), np.tile(HEADW, (len(V), 1)))
back_, side_ = math.radians(-6.5), math.radians(-3.5)                                      # the cap lies lower behind, and a little over the right ear
n_ = unit(np.array([math.sin(side_), 1, math.tan(back_)]))
f_ = unit(np.array([0, 0, 1.]) - n_ * n_[2])
r_ = np.cross(n_, f_)
O = np.array([cx, ey + .0285, hp[:, 2].mean() - .002])
d = hp - O
h_, zf, xr = d @ n_, d @ f_, d @ r_
zc = (zf[np.abs(h_) < .02].max() + zf[np.abs(h_) < .02].min()) / 2
O = O + f_ * zc
zf = zf - zc
NB = 72
th = np.linspace(0, 2 * math.pi, NB, endpoint=False)


def outline(a, b):
    k = (h_ > a) & (h_ < b) & (np.abs(xr) < .1)
    ang, rad = np.arctan2(xr[k], zf[k]), np.hypot(xr[k], zf[k])
    r = np.array([max([q * math.cos(min(1.2, abs((g - t + math.pi) % (2 * math.pi) - math.pi))) for g, q in zip(ang, rad)]) for t in th])
    for _ in range(3):
        r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
    return r


R = outline(-.006, .03) + .0055
ring = lambda r, h: O + np.outer(r * np.sin(th), r_) + np.outer(r * np.cos(th), f_) + np.outer(np.broadcast_to(h, NB), n_)
w1 = lambda s, k: sum(np.sin(j * th + np.random.default_rng(s + j).uniform(0, 6.3)) / j for j in range(1, k)) / 2
BAND, TOP = .037, .066
rows = [(0., -.0010), (.004, .0006), (.022, .0012), (.033, .0008), (BAND, .0)]
add('band', on(np.concatenate([ring(R + e, h) for h, e in rows])), grid(NB, len(rows), True), HEADW, np.concatenate([np.stack([th * .09, np.full(NB, h)], 1) for h, _ in rows]))
rows = [(BAND - .002, -.0015), (BAND + .003, .0015), (.045, .0060 + .0010 * w1(1, 5)), (.054, .0105 + .0016 * w1(2, 5)), (.062, .0135 + .0018 * w1(3, 5)), (TOP, .0125 + .0016 * w1(4, 5))]
crown = [ring(R + e, h + (.0025 * w1(7, 4) if h > .05 else 0)) for h, e in rows]
for k, h in ((.93, .0695), (.80, .0700), (.60, .0670), (.38, .0640), (.14, .0625)):         # the top is soft and sinks a little
    crown.append(ring((R + .012) * k, h + .0025 * w1(7, 4) * k + .0022 * w1(11, 6) * (1 - abs(k - .6))))
add('crown', on(np.concatenate(crown)), grid(NB, len(crown), True), HEADW)


def tube(line, r, closed=True, n=6):
    L = np.asarray(line)
    g = unit(np.roll(L, -1, 0) - np.roll(L, 1, 0))
    a = unit(np.cross(g, n_))
    b = np.cross(a, g)
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    P = np.stack([L + r * (math.cos(q) * a + math.sin(q) * b) for q in t], 1).reshape(-1, 3)
    i, j = np.meshgrid(np.arange(len(L) if closed else len(L) - 1), np.arange(n), indexing='ij')
    A, B_, Cc, D = i * n + j, ((i + 1) % len(L)) * n + j, ((i + 1) % len(L)) * n + (j + 1) % n, i * n + (j + 1) % n
    return P, np.stack([A, Cc, B_, A, D, Cc], -1).reshape(-1, 3)


for r, h in ((R + .0014, .0012), (R + .0014, BAND + .0005), (R + .0142, .0645 + .0025 * w1(7, 4))):
    P, F = tube(ring(r, h), .00135)
    add('piping', on(P), F, HEADW)
# the peak: black leather, short, drawn down over the eyes
t = np.linspace(-1.12, 1.12, 29)
rt = np.interp(t % (2 * math.pi), np.r_[th, 2 * math.pi], np.r_[R, R[0]])
P = []
for side in (0, 1):
    for u in np.linspace(0, 1, 6):
        wide = .047 * np.cos(t / 1.12 * math.pi / 2) ** .62 * u
        rr = rt - .001 + wide * .86
        dy = -.0005 - wide * .60 - .10 * wide * np.abs(np.sin(t)) + .30 * (rr * np.sin(t)) ** 2 * u - side * .0026 * (1 - .6 * (u == 1))
        P.append(O + np.outer(rr * np.sin(t), r_) + np.outer(rr * np.cos(t), f_) + np.outer(dy, n_))
F = np.concatenate([grid(29, 6), grid(29, 6)[:, ::-1] + 29 * 6, np.array([[5 * 29 + i, 5 * 29 + i + 1, 11 * 29 + i + 1] for i in range(28)] + [[5 * 29 + i, 11 * 29 + i + 1, 11 * 29 + i] for i in range(28)])])
add('peak', on(np.concatenate(P)), F, HEADW, both=True)
# ------------------------------------------------ the hair at the temples, over the ears, behind; the moustache
XX, YY, ZZ = S1[:, 0] - cx, S1[:, 1] - ey, S1[:, 2]
earz = (H['earL'][2] + H['earR'][2]) / 2
e_ = np.minimum(np.linalg.norm(S1 - H['earL'], axis=1), np.linalg.norm(S1 - H['earR'], axis=1))
onear = (e_ < .040) & (np.abs(XX) > .0705)
where = (YY < .062) & (ZZ < ez - .030 - .25 * np.maximum(0, -YY)) & ~onear & ((YY > .018) | (ZZ < earz - .012) & (YY > -.088) | (ZZ > earz + .010) & (YY > -.040))
fq = [f for f in allq if all(where[v] for v in f)]
iv = np.unique([v for f in fq for v in f])
bk = np.full(len(hv), -1)
bk[iv] = np.arange(len(iv))
thick = .0035 + .0055 * sm(-.05, .03, YY[iv]) + .0045 * sm(earz + .01, earz - .05, ZZ[iv])
P = S1[iv] + N1[iv] * thick[:, None]
edge = np.minimum(sm(ez - .030, ez - .046, ZZ[iv]), sm(-.090, -.070, YY[iv]))
F = tris([[bk[v] for v in f] for f in fq])
add('hair', posed(P, W[iv]), F, W[iv], np.stack([ZZ[iv] * 1. + XX[iv] * .5, YY[iv]], 1), np.clip(.35 + .65 * edge, 0, 1))
face = BVHTree.FromPolygons([Vector(v) for v in S1[ids]], [[back[v] for v in f] for f in allq])
prof = [(y, face.ray_cast(Vector((cx, y, 1)), Vector((0, 0, -1)))[0].z) for y in np.linspace(ey - .055, ey - .105, 60)]
pz_ = np.array([q[1] for q in prof])
py = np.array([q[0] for q in prof])
base = int(np.argmin(pz_[:24]))                                                          # under the nose the lip begins
jw = W[:, ix('jaw')]
lip = [v for v in ids if abs(XX[v]) < .006 and ZZ[v] > ez - .005 and -.10 < YY[v] < -.06]
mouth = np.mean([S1[v, 1] for v in lip if .2 < jw[v] < .8]) if any(.2 < jw[v] < .8 for v in lip) else ey - .078
mouth += .0095
print('nose base', py[base] - ey, 'mouth', mouth - ey)
for s in (1, -1):
    n, k = 15, 8
    P, L, Uv = [], [], []
    for j in range(k):
        v = j / (k - 1) * 2 - 1
        for i in range(n):
            u = i / (n - 1)
            x = s * (.0012 + .0375 * u)
            yc = mouth + .0105 - .0025 * u - .0115 * u ** 2.2 + (.0008 if s > 0 else 0)
            hh = .0092 * (1 - .58 * u ** 1.7)
            y = yc + hh * v
            hit = face.ray_cast(Vector((cx + x, y, 1)), Vector((0, 0, -1)))[0]
            belly = .0066 * (1 - v * v) ** .5 * (1 - .55 * u) * (.55 + .45 * sm(0, .16, u))
            P.append([cx + x + s * .15 * belly, y, hit.z - .0006 + belly])
            L.append((1 - .45 * u) * (.55 + .45 * (1 - abs(v))))
            Uv.append([x * 1.2, y * .5])
    P = np.array(P)
    F = grid(n, k)
    if s < 0:
        F = F[:, ::-1]
    w = np.tile(one(('head', .85), ('jaw', .15)), (len(P), 1))
    add('moustache', posed(P, w), F, w, Uv, np.array(L))
# ------------------------------------------------ the stock round the neck
neckq = [f for f in G['faces']['body'] if all(of('nk1', 'nk2', 'sp4', 'clav')[c[0]] > .3 and 1.478 < hv[c[0], 1] < 1.565 for c in f)] if 0 else None
nk = (J[ix('nk1')] + J[ix('nk2')]) / 2
ax = unit(J[ix('head')] - J[ix('nk1')])
t = np.linspace(0, 2 * math.pi, 40, endpoint=False)
skinb = BVHTree.FromPolygons([Vector(v) for v in X], [[c[0] for c in f] for f in G['faces']['body']])
P = []
for u in np.linspace(0, 1, 7):
    c = J[ix('nk1')] + [0, -.028, 0] + ax * .058 * u + [0, 0, .012]
    r = []
    for a in t:
        dv = np.array([math.sin(a), 0, math.cos(a)])
        q = skinb.ray_cast(Vector(c + dv * .2), Vector(-dv), .2)
        r.append((.2 - q[3]) if q[0] else .06)
    r = np.array(r)
    for _ in range(2):
        r = (np.roll(r, 1) + 2 * r + np.roll(r, -1)) / 4
    r = np.minimum(r, .078) + .006 - .004 * (u == 1)
    P.append(c + np.stack([np.sin(t) * r, np.zeros(40) + .008 * np.cos(t) * (u - .5) * -1, np.cos(t) * r], 1))
add('stock', np.concatenate(P), grid(40, 7, True), np.repeat(np.linspace(0, 1, 7), 40)[:, None] * one(('nk2', 1)) + (1 - np.repeat(np.linspace(0, 1, 7), 40)[:, None]) * one(('sp4', .5), ('nk1', .5)))
if 'head' in sys.argv:
    np.savez(f'{work}/look.npz', parts=np.array(parts, dtype=object))
    sys.exit()
# ------------------------------------------------ the cloth
cloths = {}
for name, keepk in (('coat', .55), ('sleeves', .55), ('cape', .62)):
    q = np.load(f'{work}/{name}.npz', allow_pickle=True)
    V, F = q['v'].copy(), tris(q['f'])
    V = relax(V, F, {'coat': 2, 'sleeves': 2, 'cape': 2}[name])
    cloths[name] = (V, F)
coatV, coatF = cloths['coat']
NC = 210
seam = coatV.reshape(-1, NC, 3)
tree = BVHTree.FromPolygons([Vector(v) for v in coatV], coatF.tolist())
legL, legR = J[ix('thighL')], J[ix('thighR')]


def thin(V, F, keepk, *more):
    """fewer points where the cloth is plain; what each point carries goes with it"""
    V2, F2 = done(mesh(V, F), ('DECIMATE', dict(ratio=keepk)))
    kd = KDTree(len(V))
    for i, v in enumerate(V):
        kd.insert(Vector(v), i)
    kd.balance()
    at = np.array([kd.find(Vector(v))[1] for v in V2])
    return V2, F2, [m[at] for m in more]


# the coat: above the belt it goes with the breast, below it the legs push it
t = np.tile(np.linspace(0, 2 * math.pi, NC, endpoint=False), len(coatV) // NC)
t = np.where(t > math.pi, t - 2 * math.pi, t)
noarm = used & (of('arm', 'fore', 'hand', 'f1', 'f2', 'f3', 'f4', 'f5') < .25) & (of('thigh', 'shin', 'foot', 'toe') < .5) & (of('nk2', 'head', 'jaw', 'eye', 'lid', 'bag') < .3)
w = nearest(coatV, noarm)
y = coatV[:, 1]
u = sm(1.00, .62, y)
left = sm(-.10, .10, coatV[:, 0] - (legL[0] + legR[0]) / 2)
low = .42 * sm(.60, .34, y)
legw = left[:, None] * ((1 - low)[:, None] * one(('thighL', 1)) + low[:, None] * one(('shinL', 1))) + (1 - left)[:, None] * ((1 - low)[:, None] * one(('thighR', 1)) + low[:, None] * one(('shinR', 1)))
k = (.68 * u)[:, None]
base = np.where((y < .99)[:, None], one(('hips', 1)), w)
mixb = sm(1.10, .96, y)[:, None]
w = (1 - mixb) * w + mixb * one(('hips', 1))
w = (1 - k) * w + k * legw
uv = np.stack([t * .24, y], 1)
V, F, (w, uv) = thin(coatV, coatF, .36, w, uv)
add('coat', V, F, w, uv, both=True)
# the sleeves
V, F = cloths['sleeves']
half = len(V) // 2
for s, sl in (('L', slice(0, half)), ('R', slice(half, None))):
    v = V[sl]
    f = F[(F[:, 0] < half) if s == 'L' else (F[:, 0] >= half)] - (0 if s == 'L' else half)
    mine = used & (W[:, [i for i, b in enumerate(names) if b.startswith(('arm', 'fore', 'shou', 'hand')) and b.endswith(s)]].sum(1) > .6)
    w = nearest(v, mine)
    v, f, (w,) = thin(v, f, .34, w)
    add('coat', v, f, w, np.stack([np.full(len(v), 9.), v[:, 1]], 1), both=True)
# the cape
V, F = cloths['cape']
arm = {s: sm(.09, .24, np.abs(V[:, 0] - J[ix('sp4')][0])) * ((V[:, 0] - J[ix('sp4')][0] > 0) == (s == 'L')) * sm(1.50, 1.36, V[:, 1]) * .62 for s in 'LR'}
w = (1 - arm['L'] - arm['R'])[:, None] * one(('sp4', .9), ('sp3', .1)) + arm['L'][:, None] * one(('armL', 1)) + arm['R'][:, None] * one(('armR', 1))
n = 190
rowu = np.repeat(np.linspace(0, 1, len(V) // n), n)
colu = np.tile(np.arange(n) / (n - 1), len(V) // n)
V, F, (w, uv) = thin(V, F, .40, w, np.stack([20 + rowu, np.minimum(colu, 1 - colu)], 1))
add('cape', V, F, w, uv, both=True)
capeT = BVHTree.FromPolygons([Vector(v) for v in cloths['cape'][0]], cloths['cape'][1].tolist())
# ------------------------------------------------ the raised collar: fur on both sides, open before, one end a little lower
n, k = 56, 18
open_ = math.radians(40)
t = np.linspace(open_, 2 * math.pi - open_ * .9, n)
c = J[ix('nk1')] + [0, -.012, .008]
P, fur, Uv = [], [], []
for j in range(k):
    g = j / k * 2 * math.pi
    for i, a in enumerate(t):
        b = math.cos(a) * .5 + .5                                                          # 1 before, 0 behind
        edge = min(1, min(i, n - 1 - i) / 5)
        high = (.118 - .034 * b + .010 * math.sin(3 * a + 1)) * (.72 + .28 * edge) * (1. if a < math.pi else .95)
        thickk = (.017 + .004 * math.sin(5 * a)) * (.45 + .55 * edge)
        up = .5 - .5 * math.cos(g)
        o_ = math.sin(g) * thickk * (1 - .25 * up)
        r = .096 + .020 * up + .020 * up * up * (1 - b) + o_ + .012 * b
        P.append(c + np.array([math.sin(a) * r, -.012 + high * up + .010 * b * (1 - up) - .018 * b, math.cos(a) * r * 1.02]))
        fur.append(.55 + .45 * min(1, up * 3))
        Uv.append([a * .11, g * .045])
P = np.array(P)
idx = np.arange(n * k).reshape(k, n)
F = []
for j in range(k):
    for i in range(n - 1):
        a, b_, c_, d_ = idx[j, i], idx[j, i + 1], idx[(j + 1) % k, i + 1], idx[(j + 1) % k, i]
        F += [[a, c_, b_], [a, d_, c_]]
for i, flip in ((0, False), (n - 1, True)):
    for j in range(1, k - 1):
        f = [idx[0, i], idx[j, i], idx[j + 1, i]]
        F.append(f if flip else f[::-1])
add('beaver', P, F, one(('sp4', .55), ('nk1', .45)), Uv, np.array(fur))
# ------------------------------------------------ the kerchief: the forearm lies in it, its ends go up under the collar
el, ha = J[ix('foreL')], J[ix('handL')]
ax = unit(el - ha)
long = np.linalg.norm(el - ha)
fwd = np.array([0, 0, 1.])
o_ = unit(fwd - ax * (fwd @ ax))
up = np.cross(ax, o_)
up = up if up[1] > 0 else -up
n, k = 30, 22
P = np.zeros((k, n, 3))
for j in range(k):
    v = j / (k - 1)
    a = -1.15 + v * 3.75                                                                    # from over the front edge under the arm and up behind
    for i in range(n):
        q = i / (n - 1)
        r = .066 + .026 * q + .0030 * math.sin(q * 16 + 5 * v) + .0035 * math.sin(v * 21 + 4 * q)
        sag = max(0, math.sin(a)) * (.010 + .040 * q)
        P[j, i] = ha + ax * long * (-.10 + 1.16 * q + .03 * math.sin(a * 1.3)) + o_ * (math.cos(a) * r) - up * (math.sin(a) * r + sag)
bands = []
for (q0, q1), to, wid in (((.02, .30), np.array([-.062, .012, .088]), .020), ((.62, .98), np.array([.078, .008, .070]), .024)):
    nb, kb = 13, 30
    i0 = np.linspace(q0, q1, nb)
    start = np.array([[np.interp(q, np.linspace(0, 1, n), P[0, :, c]) for c in range(3)] for q in i0])
    end = J[ix('nk1')] + to
    e_ = unit(end - start.mean(0))
    side = unit(np.cross(e_, fwd))
    if side @ (start[-1] - start[0]) < 0:
        side = -side
    S = np.zeros((kb, nb, 3))
    for a in range(kb):
        u = a / (kb - 1)
        for b in range(nb):
            v = b / (nb - 1) * 2 - 1
            goal = end + side * wid * v
            pnt = start[b] * (1 - u) + goal * u
            pleat = .0050 * math.cos(v * 5.5 + 1.5 * u) * sm(0, .25, u)
            hit = tree.ray_cast(Vector((pnt[0], pnt[1], .8)), Vector((0, 0, -1)), 1.2)[0]
            lie = (hit.z + .011 + pleat) if hit else pnt[2]
            pnt[2] = max(pnt[2] * (1 - sm(.15, .6, u)) + lie * sm(.15, .6, u), lie) + .003
            S[a, b] = pnt
    S[1:-1, :, 2] = (S[:-2, :, 2] + 2 * S[1:-1, :, 2] + S[2:, :, 2]) / 4
    bands.append(S)
armw = nearest(P.reshape(-1, 3), used & (W[:, [ix('foreL'), ix('foreTL'), ix('handL')]].sum(1) > .7))
add('linen', P.reshape(-1, 3), grid(n, k), armw, np.stack([np.tile(np.linspace(0, 1, n), k), np.repeat(np.linspace(0, 1, k), n)], 1), both=True)
for S in bands:
    kb, nb = S.shape[:2]
    u = np.repeat(np.linspace(0, 1, kb), nb)[:, None]
    w0 = nearest(S.reshape(-1, 3), used & (W[:, [ix('foreL'), ix('foreTL'), ix('handL')]].sum(1) > .7))
    add('linen', S.reshape(-1, 3), grid(nb, kb), w0 * (1 - sm(0, .8, u)) + one(('sp4', 1)) * sm(0, .8, u), np.stack([np.tile(np.linspace(0, 1, nb), kb), u[:, 0]], 1), both=True)
# ------------------------------------------------ the gloves
NX = normals(X, tris([[c[0] for c in f] for f in G['faces']['body']]))
fore = J[ix('foreL')], J[ix('foreR')]
for s in 'LR':
    hw = W[:, [i for i, b in enumerate(names) if b.endswith(s) and b.startswith(('hand', 'f1', 'f2', 'f3', 'f4', 'f5'))]].sum(1)
    ax = unit(J[ix('hand' + s)] - J[ix('fore' + s)])
    near = (hw > .0) & ((X - J[ix('hand' + s)]) @ ax > -.065)
    fq = [[c[0] for c in f] for f in G['faces']['body'] if all(near[c[0]] or hw[c[0]] > .5 for c in f)]
    iv = np.unique([v for f in fq for v in f])
    bk = np.full(len(X), -1)
    bk[iv] = np.arange(len(iv))
    V = X[iv] + NX[iv] * .0032
    V = relax(V, tris([[bk[v] for v in f] for f in fq]), 1)
    V, F, _ = thin(V, tris([[bk[v] for v in f] for f in fq]), .38)
    add('glove', V, F, one((f'hand{s}', 1)))
# ------------------------------------------------ the boots: blacked calf to under the knee, wide in the sole
for s in 'LR':
    lw = W[:, [ix(b + s) for b in ('shin', 'foot', 'toe')]].sum(1)
    keepv = (lw > .55) & (X[:, 1] < .47) & (X[:, 1] > .062)                      # (the foot itself is the last: nobody's toes show through a boot)
    fq = [[c[0] for c in f] for f in G['faces']['body'] if all(keepv[c[0]] for c in f)]
    iv = np.unique([v for f in fq for v in f])
    bk = np.full(len(X), -1)
    bk[iv] = np.arange(len(iv))
    an, to = J[ix('foot' + s)], J[ix('toe' + s)]
    go = to - an
    go[1] = 0
    L = np.linalg.norm(go)
    go /= L
    sd = np.array([go[2], 0, -go[0]])
    V = X[iv] + NX[iv] * (.010 + .012 * sm(.16, .34, X[iv, 1]))[:, None]
    lowk = sm(.16, .07, V[:, 1])[:, None]
    q = V - an
    V = V + lowk * (np.outer(q @ sd, sd) * .16 + np.outer(np.maximum(0, q @ go), go) * .10)
    V[:, 1] = np.maximum(V[:, 1], .004)
    parts_ = [mesh(V, [[bk[v] for v in f] for f in fq])]
    add_ = []
    for a, r, hgt in ((-.046, .035, .036), (-.030, .037, .046), (-.010, .037, .058), (.010, .038, .064), (.030, .040, .060), (.050, .043, .052), (.070, .046, .045), (.090, .048, .040), (.108, .048, .036), (.124, .046, .033), (.138, .041, .029)):
        bm = bmesh.new()
        bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1)
        me = bpy.data.meshes.new('b')
        bm.to_mesh(me)
        ob = bpy.data.objects.new('b', me)
        C.objects.link(ob)
        v0 = np.array([v.co[:] for v in me.vertices]) * [r, hgt, r]
        c0 = np.array([an[0], hgt * .92, an[2]]) + go * a 
        for v, pnt in zip(me.vertices, v0 + c0):
            v.co = pnt
        parts_.append(ob)
    bpy.ops.object.select_all(action='DESELECT')
    for ob in parts_:
        ob.select_set(True)
    bpy.context.view_layer.objects.active = parts_[0]
    # (the shaft is open above: closed for the melting, cut open after)
    bm = bmesh.new()
    bm.from_mesh(parts_[0].data)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])
    bm.to_mesh(parts_[0].data)
    bm.free()
    bpy.ops.object.join()
    V, F = done(bpy.context.object, ('REMESH', dict(mode='VOXEL', voxel_size=.0065)), ('SMOOTH', dict(iterations=9, factor=.5)))
    V[:, 1] = np.maximum(V[:, 1], .003)
    a = np.arctan2((V - an) @ sd, (V - an) @ go)
    crease = np.exp(-((V[:, 1] - .125) / .035) ** 2)
    V = V + unit(np.stack([V[:, 0] - an[0], 0 * V[:, 0], V[:, 2] - an[2]], 1)) * ((.0050 * np.sin(V[:, 1] * 210 + 1.4 * np.sin(a * 2)) * crease + .0018 * np.sin(V[:, 1] * 60 + 3 * a))[:, None] * sm(.05, .09, V[:, 1])[:, None])
    keepf = (V[F][:, :, 1] < .455).all(1)
    F = F[keepf]
    iv = np.unique(F)
    bk = np.full(len(V), -1)
    bk[iv] = np.arange(len(iv))
    V, F, _ = thin(V[iv], bk[F], .15)
    add('boot', V, F, nearest(V, used & (lw > .55)), np.stack([V[:, 0], V[:, 1]], 1), both=True)
lw = of('thigh', 'shin')
lq = [[c[0] for c in f] for f in G['faces']['body'] if all(lw[c[0]] > .6 and .39 < X[c[0], 1] < .84 for c in f)]
iv = np.unique([v for f in lq for v in f])
bk = np.full(len(X), -1)
bk[iv] = np.arange(len(iv))
V = X[iv] + NX[iv] * (.010 + .010 * sm(.44, .60, X[iv, 1]) + .004 * np.sin(X[iv, 1] * 70 + 9 * X[iv, 0]))[:, None]
V, F, (w,) = thin(V, tris([[bk[v] for v in f] for f in lq]), .5, W[iv])
add('trousers', V, F, w)
# ------------------------------------------------ the buttons down the edge, and the edge itself is drawn by the cloth's own shader
for yb in (1.335, 1.215, 1.095, .975, .855, .76):
    r = int(np.argmin(np.abs(seam[:, 0, 1] - yb) + 9 * (np.arange(len(seam)) < 22)))
    c, out_ = seam[r, 4], None
    nn = unit(np.cross(seam[r, 8] - seam[r, 0], seam[min(r + 2, len(seam) - 1), 4] - seam[r - 2, 4]))
    nn = nn if nn[2] > 0 else -nn
    a1 = unit(np.cross(nn, [0, 1, 0]))
    a2 = np.cross(nn, a1)
    t = np.linspace(0, 2 * math.pi, 14, endpoint=False)
    P = np.concatenate([c + nn * (.002 + .0055 * math.cos(q)) + .0115 * math.sin(q) * (np.outer(np.cos(t), a1) + np.outer(np.sin(t), a2)) for q in (1.5708, 1.1, .6, .05)])
    add('button', P, grid(14, 4, True), one(('sp2', 1)) if yb > 1.1 else one(('hips', 1)), both=True)

# ------------------------------------------------ what each sees of the sky
dirs, g = [], math.pi * (3 - math.sqrt(5))
for i in range(48):
    r = math.sqrt((i + .5) / 48)
    dirs.append((r * math.cos(i * g), r * math.sin(i * g), math.sqrt(1 - r * r)))
solid = [p for p in parts if p['stuff'] not in ('hair', 'moustache')]
AV, AF, o = [], [], 0
for p in solid:
    AV.append(p['V']), AF.append(p['F'] + o)
    o += len(p['V'])
tr = BVHTree.FromPolygons([Vector(v) for v in np.concatenate(AV)], np.concatenate(AF).tolist())
order = {}
for p in parts:
    N = p.get('N', None)
    if N is None:
        N = normals(p['V'], p['F'])
    p['N'] = N
    see = np.zeros(len(N))
    if p['stuff'] in ('coat', 'cape', 'beaver', 'linen', 'boot', 'eye', 'button'):                            # a sheet must look outward
        mid = p['V'].mean(0) if p['stuff'] != 'cape' else np.array([0, 1.3, 0])
        off = (p['V'] - mid) * [1, 0, 1]
        if p['stuff'] == 'eye' or p['stuff'] == 'button' or p['stuff'] == 'linen' and len(p['V']) < 500:
            off = np.array([[0, 0, 1.]])
        if (N * off).sum(1).mean() < 0:
            N, p['N'], p['F'] = -N, -N, p['F'][:, ::-1]
    T = unit(np.cross(N, np.where(np.abs(N[:, :1]) < .9, [[1., 0, 0]], [[0, 1., 0]])))
    U = np.cross(N, T)
    for a, b, c in dirs:
        D = T * a + U * b + N * c
        Oo = p['V'] + N * .005 + D * .004
        for i in range(len(N)):
            if tr.ray_cast(Vector(Oo[i]), Vector(D[i]), .7)[0] is None:
                see[i] += 1
    p['see'] = see / len(dirs)
    print(p['stuff'], len(p['V']), len(p['F']), 'sky', p['see'].mean().round(2), flush=True)
np.savez(f'{work}/parts.npz', parts=np.array(parts, dtype=object))

# ------------------------------------------------ one file: parts of one stuff together
bones = [b for b in names if not (b[0] == 'f' and b[1].isdigit())]
bi = [ix(b) for b in bones]
blob, table, at = [], [], 0


def put(a):
    global at
    b = a.tobytes()
    b += b'\0' * (-len(b) % 4)
    blob.append(b)
    at += len(b)
    return at - len(b)


for stuff in dict.fromkeys(p['stuff'] for p in parts):
    ps = [p for p in parts if p['stuff'] == stuff]
    V, N, w, uv, see, fur = (np.concatenate([p[k] for p in ps]) for k in ('V', 'N', 'w', 'uv', 'see', 'fur'))
    o, F = 0, []
    for p in ps:
        F.append(p['F'] + o)
        o += len(p['V'])
    F = np.concatenate(F)
    w = w[:, bi]
    si = np.argsort(-w, 1)[:, :4]
    sw = np.take_along_axis(w, si, 1)
    sw = sw / sw.sum(1, keepdims=True)
    q = np.round(sw * 255).astype(int)
    q[:, 0] += 255 - q.sum(1)
    lo, size = V.min(0), np.maximum(V.max(0) - V.min(0), 1e-6)
    pos = np.c_[np.round((V - lo) / size * 65535), np.zeros(len(V))].astype('u2')
    table.append(dict(stuff=stuff, n=len(V), count=int(F.size), min=lo.round(5).tolist(), size=size.round(5).tolist(), position=put(pos), normal=put(np.c_[np.round(N * 127), np.zeros(len(N))].astype('i1')),
                      sky=put(np.c_[np.round(see * 255), np.round(np.clip(fur, 0, 1) * 255), np.zeros((len(V), 2))].astype('u1')), uv=put(np.round(np.clip(uv, -3.2, 3.2) * 10000).astype('i2') if stuff not in ('coat', 'cape') else np.round(np.clip(uv, -32, 32) * 1000).astype('i2')),
                      bone=put(si.astype('u1')), weight=put(q.astype('u1')), index=put(F.astype('u2'))))
Mi = np.linalg.inv(M)
json.dump(dict(bones=bones, stance=[Mi[i][:3].round(6).ravel().tolist() for i in bi], parts=table), open(f'{out}/danzas.json', 'w'), separators=(',', ':'))
open(f'{out}/danzas.bin', 'wb').write(gzip.compress(b''.join(blob), 9))
print('triangles', sum(t['count'] for t in table) // 3, 'bytes', len(gzip.compress(b''.join(blob), 9)))
