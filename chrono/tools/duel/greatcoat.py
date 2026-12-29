"""python greatcoat.py <work dir> [seed]: Danzas's greatcoat, thrown down as the mark: falls on the lip of the trodden way and settles.
Heavy grey cloth, a cape to the elbows, a standing collar. -> greatcoat.npz in the scene's own metres"""
import math
import os
import sys
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cloth
import ground
from body import Man
from ground import sm

W = sys.argv[1]
seed = int(sys.argv[2]) if len(sys.argv) > 2 else 1
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
m = Man(age=36, weight=.15, muscle=.5, height=1.75)
V, F, I = cloth.cut(m, ease=.034, waist=.60, hem=.13, flare=.22, sleeve=1.1, skirt_step=.024)
V, F = cloth.subdivided(V, F, 1)
c = V[np.abs(V[:, 0]) < .1].mean(0)
F = [q for q in F if not (V[q, 1].mean() < c[1] - .02 and np.abs(V[q, 0]).min() < .0065)]        # the front stands open
used = sorted({k for q in F for k in q})
mp = {k: i for i, k in enumerate(used)}
V, F = V[used], [[mp[k] for k in q] for q in F]
# the neck's edge, from one front corner round the back to the other
top = I['neck'] - .05
e = {}
from collections import Counter
cnt = Counter(tuple(sorted((q[i], q[(i + 1) % len(q)]))) for q in F for i in range(len(q)))
for (a, b), k in cnt.items():
    if k == 1 and V[a, 2] > top and V[b, 2] > top and abs(V[a, 0]) < .12 and abs(V[b, 0]) < .12:
        e.setdefault(a, []).append(b)
        e.setdefault(b, []).append(a)
start = min((k for k in e), key=lambda k: V[k, 1] + (0 if V[k, 0] > 0 else 9))
chain, seen = [start], {start}
while True:
    n = [k for k in e[chain[-1]] if k not in seen]
    if not n:
        break
    chain.append(n[0])
    seen.add(n[0])
print('neck', len(chain))
V = list(V)
nc = np.mean([V[i] for i in chain], 0)
part = [0] * len(V)
for what, rows, fn in (('cape', 20, lambda t, d: (d[0] * (1 + .34 * t / max(.06, np.hypot(*d))), d[1] * (1 + .29 * t / max(.06, np.hypot(*d))) + .012, .012 - .24 * t ** 1.9)),
                       ('collar', 6, lambda t, d: (d[0] * (1 + .10 * t), d[1] * (1 + .12 * t), .092 * t))):
    prev = chain
    for j in range(1, rows + 1):
        now = []
        for i in chain:
            d = (V[i] - nc)[:2]
            dx, dy, dz = fn(j / rows, d)
            now.append(len(V))
            V.append(np.array([nc[0] + dx, nc[1] + dy, V[i][2] + dz + (.004 if what == 'cape' else 0)]))
            part.append(1 if what == 'cape' else 2)
        for a in range(len(chain) - 1):
            F.append([prev[a], prev[a + 1], now[a + 1], now[a]])
        prev = now
V, part = np.array(V), np.array(part)
rest = V.copy()
# Laid flat first, as a coat lies: every ring of it keeps its length, the front over the back, the sleeves flat, the cape half under and half over
H = I['height']
X = V - [0, c[1], 0]
zt, armpit = V[chain, 2].mean(), .745 * H
P = np.zeros_like(X)
body = part == 0
sleeve = body & (np.abs(X[:, 0]) > I['arm'] * 1.02)
trunk = body & ~sleeve
zs = np.linspace(X[trunk, 2].min(), X[trunk, 2].max(), 40)
def ring(q, k):
    for r in (.03, .05, .08, .13):
        m_ = trunk & (np.abs(X[:, 2] - q) < r)
        if m_.sum() > 20:
            return np.abs(X[m_, k]).max()
rx, ry = np.array([ring(q, 0) for q in zs]), np.array([ring(q, 1) for q in zs])
per = math.pi * (3 * (rx + ry) - np.sqrt((3 * rx + ry) * (rx + 3 * ry)))
rx, ry, per = (np.convolve(np.pad(q, 3, 'edge'), np.ones(7) / 7, 'valid') for q in (rx, ry, per))
z = X[:, 2]
RX, RY, W4 = (np.interp(z, zs, q) for q in (rx, ry, per / 4 * .98))
ang = np.arctan2(X[:, 1] / RY, X[:, 0] / RX)
flat = W4 * (1 - 2 * np.abs(ang) / math.pi)
k = sm(armpit + .02, armpit - .16, z)
P[trunk, 0] = (X[:, 0] * (1 - k) + flat * k)[trunk]
P[trunk, 2] = (-np.sign(X[:, 1]) * .024 * np.abs(np.sin(ang)) ** .5)[trunk]
P[trunk, 1] = z[trunk]
for sd in (-1, 1):
    q = sleeve & (np.sign(X[:, 0]) == sd)
    p0, p1 = np.array([sd * I['arm'], X[q & (np.abs(X[:, 0]) < I['arm'] * 1.15), 2].mean()]), X[q & (np.abs(X[:, 0]) > np.abs(X[q, 0]).max() - .03)][:, [0, 2]].mean(0)
    L = np.linalg.norm(p1 - p0)
    d = (p1 - p0) / L
    n = np.array([-d[1], d[0]])
    r = X[q][:, [0, 2]] - p0
    u, v = r @ d, r @ n
    # the sleeve's own axis bends a little forward: take its depth from the middle of the ring there
    us = np.linspace(u.min(), u.max(), 16)
    def slab(k_):
        for r_ in (.03, .05, .09):
            m_ = np.abs(u - k_) < r_
            if m_.sum() > 8:
                break
        return m_
    my = np.interp(u, us, [np.median(X[q, 1][slab(k_)]) for k_ in us])
    vv = np.interp(u, us, [(v[slab(k_)].max() + v[slab(k_)].min()) / 2 for k_ in us])
    w = np.interp(u, us, [np.ptp(v[slab(k_)]) / 2 for k_ in us])
    a = np.arctan2(-(X[q, 1] - my), v - vv)
    k = sm(.0, .10, u)
    v2 = v * (1 - k) + (vv + w * 1.5 * (1 - 2 * np.abs(a) / math.pi)) * k
    dep = .018 * np.sign(a) * np.abs(np.sin(a)) ** .5
    bend = math.radians(-14 if sd > 0 else 58) * sd                                 # one arm lies out, the other doubles over the chest
    t = bend * sm(.24, .40, u)
    e = .31
    du, dv = np.minimum(u, e) + np.maximum(u - e, 0) * np.cos(t) - v2 * np.sin(t) * (u > .24), v2 * np.where(u > .24, np.cos(t), 1) + np.maximum(u - e, 0) * np.sin(t)
    sw = math.radians(27 if sd > 0 else 4) * sd
    du, dv = du * math.cos(sw * 1) - dv * math.sin(sw) * k, dv * (1 - k + k * math.cos(sw)) + du * math.sin(sw)
    P[q, 0], P[q, 1], P[q, 2] = p0[0] + d[0] * du + n[0] * dv, p0[1] + d[1] * du + n[1] * dv, dep + (0 if sd > 0 else .11 * sm(.26, .42, u))
n = len(chain)
for what, rows, off in (('cape', 20, 0), ('collar', 6, 0)):
    i0 = int(body.sum()) + (0 if what == 'cape' else 20 * n)
    nck = np.array([X[i] for i in chain])
    th = np.arctan2(nck[:, 0], -nck[:, 1])                                       # 0 in front
    for j in range(1, rows + 1):
        q = slice(i0 + (j - 1) * n, i0 + j * n)
        t = j / rows
        if what == 'cape':
            s_ = .40 * t
            front = np.cos(th)
            P[q, 0] = P[chain, 0] + s_ * np.sin(th) * 1.02
            P[q, 1] = nck[:, 2] - s_ * np.abs(front) * 1.0 - .10 * t * np.abs(np.sin(th))
            P[q, 2] = np.sign(front) * np.minimum(1, t * 4) * (.052 * np.abs(front) ** .35 + (.085 * (P[q, 0] < -.02) * sm(.2, .6, t) * (front > 0)))
        else:
            P[q, 0] = P[chain, 0] * (1 + .12 * t)
            P[q, 1] = nck[:, 2] + .092 * t
            P[q, 2] = P[chain, 2] * (1 + .6 * t) + .004 * np.cos(th)
# his left skirt flung open: turned over the side seam like a page
w = np.interp(P[:, 1], zs, per / 4 * .98)
q = trunk & (X[:, 1] < 0) & (P[:, 0] > 0) & (P[:, 1] < .62 * H)
fi = math.radians(172) * sm(.62 * H, .42 * H, P[:, 1])
r_ = np.maximum(0, w - P[:, 0])
P[q, 0], P[q, 2] = (w - r_ * np.cos(fi))[q], (P[:, 2] * np.cos(fi) + r_ * np.sin(fi) * 1.)[q]
P[:, 1] -= .53 * H
# it was dropped, not spread: the cloth comes down crowded, in waves
r = np.random.default_rng(seed)
x, y = P[:, 0].copy(), P[:, 1].copy()
P[:, 0] = x * .93 + .035 * np.sin(y * 5.2 + 1.)
P[:, 1] = y * .90 + .03 * np.sin(x * 6 + .4)
P[:, 2] += .045 * np.sin(y * 13 + 2.2 * np.sin(x * 4 + seed)) + .040 * np.sin(x * 12 + 2 * y + seed * 2) + .10 * sm(.0, -.6, y) * np.sin(y * 7 + x * 5)
turn = math.radians(-101)                                    # the collar to the right on the whole snow, the hem over the lip of the way
R = np.array([[math.cos(turn), -math.sin(turn)], [math.sin(turn), math.cos(turn)]])
P[:, :2] = P[:, :2] @ R.T
P[:, :2] += ground.COAT
ax = np.linspace(-1.35, 1.35, 136)
gx, gy = np.meshgrid(ground.COAT[0] + ax, ground.COAT[1] + ax)
g = ground.height(gx, gy)
P[:, 2] += .20 + np.quantile(g, .8)
# what a coat of four kilograms does to soft snow: a shallow bed with soft sides
foot = np.zeros_like(g)
from mathutils.kdtree import KDTree
kd = KDTree(len(P))
for i, p in enumerate(P):
    kd.insert((p[0], p[1], 0), i)
kd.balance()
dist = np.array([kd.find((x, y, 0))[2] for x, y in zip(gx.ravel(), gy.ravel())]).reshape(g.shape)
s, l = ground.along(gx, gy)
bed = sm(.10, -.01, dist) * sm(.30, .46, np.abs(l))
g2 = g - .055 * bed * (1 + .3 * ground.noise(gx * 5, gy * 5, 3))
i = (np.arange(135)[:, None] * 136 + np.arange(135)).ravel()
col = cloth.new('snow', np.stack([gx, gy, g2], -1).reshape(-1, 3), np.stack([i, i + 1, i + 137, i + 136], 1))
col.modifiers.new('c', 'COLLISION')
col.collision.thickness_outer = .010
col.collision.cloth_friction = 45
col.collision.damping_factor = .8
o = cloth.new('greatcoat', P, F)
np.savez_compressed(f'{W}/greatcoat-flat.npz', V=P, F=np.array(F), part=part, rest=rest)
if 'flat' in sys.argv:
    sys.exit()
mod = o.modifiers.new('cloth', 'CLOTH')
q = mod.settings
q.quality, q.mass, q.air_damping = 7, 1.6, 1.
q.tension_stiffness = q.compression_stiffness = 26
q.shear_stiffness, q.bending_stiffness = 9, 5.5
q.tension_damping = q.compression_damping = q.shear_damping = 14
q.bending_damping = 2
k = mod.collision_settings
k.collision_quality, k.distance_min, k.use_self_collision, k.self_distance_min, k.self_friction = 3, .009, True, .0075, 12
END = 52
mod.point_cache.frame_end = END
for fr in range(1, END + 1):
    sc.frame_set(fr)
    if fr in (12, 24, 40):
        print(fr, cloth.coords(o, True)[:, 2].mean().round(3), flush=True)
np.savez_compressed(f'{W}/greatcoat.npz', V=cloth.coords(o, True), F=np.array(F), part=part, rest=rest)
print('greatcoat', len(P))
