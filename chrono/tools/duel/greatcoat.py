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
for what, rows, fn in (('cape', 20, lambda t, d: (d[0] * (1 + .43 * t / max(.06, np.hypot(*d))), d[1] * (1 + .36 * t / max(.06, np.hypot(*d))) + .012, .012 - .30 * t ** 1.9)),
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
# thrown on its back: the chest up, the depth let out, one skirt flung open, one sleeve bent over
X = V - [0, c[1], .93]
r = np.random.default_rng(seed)
front, z = X[:, 1] < 0, X[:, 2]
X[:, 1] *= .42
low = sm(.30, -.55, z)
k = front & (X[:, 0] > 0) & (np.abs(X[:, 0]) < .5) & (part == 0) & (z < .32)
side = .17 + .10 * low[k]
a = np.radians(158) * low[k] ** .8
dx, dy = X[k, 0] - side, X[k, 1] - 0.
X[k, 0], X[k, 1] = side + dx * np.cos(a) - dy * np.sin(a) * -1, dx * np.sin(a) * 1. + dy * np.cos(a)      # lifted like a page (front is -y: up after the turn)
X[k, 1] = -np.abs(X[k, 1])
arm = X[:, 0] < -.30                                        # his right sleeve doubles across the chest a little
P = np.stack([X[:, 0], X[:, 2], -X[:, 1]], 1)               # lying: x across, y to the collar, z up
piv = np.array([-.36, .33])
d = P[arm, :2] - piv
t = np.radians(62) * sm(.02, .16, -d[:, 0])
P[arm, 0], P[arm, 1] = piv[0] + d[:, 0] * np.cos(t) - d[:, 1] * np.sin(t), piv[1] + d[:, 0] * np.sin(t) + d[:, 1] * np.cos(t)
P[arm, 2] += .10 * sm(.02, .16, -d[:, 0])
P[:, 2] += .05 * np.sin(P[:, 1] * 5 + 1) * (np.abs(P[:, 0]) < .4) + .06 * P[:, 0] + .03 * np.sin(P[:, 0] * 11 + P[:, 1] * 3)
turn = math.radians(-104)                                    # the collar to the right on the whole snow, the hem over the lip of the way
R = np.array([[math.cos(turn), -math.sin(turn)], [math.sin(turn), math.cos(turn)]])
P[:, :2] = P[:, :2] @ R.T
P[:, :2] += ground.COAT
ax = np.linspace(-1.35, 1.35, 136)
gx, gy = np.meshgrid(ground.COAT[0] + ax, ground.COAT[1] + ax)
g = ground.height(gx, gy)
P[:, 2] += .16 + np.quantile(g, .9)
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
