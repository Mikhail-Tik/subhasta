"""python greatcoat.py <work dir>: Danzas's greatcoat, thrown down as the mark. Cut from flat pieces, as a tailor lays them, and dropped one on
another in the order they lie: the back with its skirts, the sleeves, the right front, the left front flung open, the cape, the collar. Each is
heavy cloth crowded by a tenth, so that it breaks into folds of its own; the skirts hang over the lip of the trodden way. -> greatcoat.npz, scene metres
(what an officer of engineers wore: grey cloth, a cape to the elbow, a black collar with red piping, white buttons. The cut is a reconstruction)"""
import math
import os
import sys
import numpy as np
import bpy
from mathutils.kdtree import KDTree
from scipy.ndimage import map_coordinates
from scipy.spatial import cKDTree
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cloth
import ground
from ground import sm, noise
from people import grid

W = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
TURN = math.radians(-104)                                     # the collar to the right, on the whole snow; the hem over the lip
R = np.array([[math.cos(TURN), -math.sin(TURN)], [math.sin(TURN), math.cos(TURN)]])
half = lambda v: np.interp(v, [-.74, -.45, -.10, .12, .34, .46, .56, .62], [.52, .43, .305, .255, .275, .262, .235, .20])
STEP = .0135


def sheet(x0, x1, v0, v1):
    """rows from the top (v0(x)) to the bottom (v1), columns from the edge x0(v) to x1(v)"""
    n = int(max(abs(v0(0.5) - v1), .1) / STEP) + 1
    m = int(np.max([abs(x1(v) - x0(v)) for v in np.linspace(v1, v0(.5), 9)]) / STEP) + 1
    s, t = np.linspace(0, 1, m), np.linspace(0, 1, n)
    P = np.zeros((n, m, 2))
    for j in range(m):
        top = v0(s[j])
        v = top + (v1 - top) * t
        P[:, j, 1] = v
        P[:, j, 0] = x0(v) + (x1(v) - x0(v)) * s[j]
    return P


def waves(x, y, w, seed=0.):
    """slow folds that spring from the waist and open towards the hem, and lazy dents across the breast"""
    u = x / w
    skirt = sm(.22, -.25, y)
    f = np.abs(np.sin(u * 7.3 + .55 * np.sin(y * 4.2 + seed) + .8 * np.sin(u * 2.1 + seed) + seed * 1.7)) ** 1.5
    f2 = np.sin(u * 17 + 1.2 * np.sin(y * 5 + seed)) * .5 + .5
    dents = np.sin(x * 11 + y * 7 + 2 * np.sin(y * 6 + seed) + seed) * .5 + .5
    return (.066 * f + .014 * f2) * skirt + .026 * dents * (1 - skirt)


def crowd(P, z, kx=.80, ky=.985, seed=0.):
    """the cloth comes down crowded: closer than it is long"""
    x, y = P[..., 0], P[..., 1]
    q = np.stack([x * (kx + (1 - kx) * .6 * sm(-.1, .35, y)) + .022 * np.sin(y * 5.3 + 1.1), y * ky + .018 * np.sin(x * 6.2 + .4)], -1)
    return np.concatenate([q, (z + waves(x, y, half(y), seed))[..., None]], -1)


def world(Q, base):
    p = Q.reshape(-1, 3).copy()
    p[:, 1] += .02
    p[:, :2] = p[:, :2] @ R.T + ground.COAT
    p[:, 2] += base
    return p


ax = np.linspace(-1.2, 1.2, 216)
gx, gy = np.meshgrid(ground.COAT[0] + ax, ground.COAT[1] + ax)
g = ground.height(gx, gy)
inner = lambda P: P.reshape(-1, 2)


def collider(V, F, thick, friction=40):
    for o in list(bpy.data.objects):
        if o.name.startswith('under'):
            bpy.data.objects.remove(o)
    o = cloth.new('under', V, F)
    o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer = thick
    o.collision.cloth_friction = friction
    o.collision.damping_factor = .7
    return o


def cover(V, reach=.0125):
    """the top of what lies there now, with the new piece on it"""
    global lying
    t = cKDTree(V[:, :2])
    q = np.stack([gx.ravel(), gy.ravel()], 1)
    d, i = t.query(q, k=9, distance_upper_bound=reach)
    z = np.where(np.isfinite(d), np.append(V[:, 2], -9)[i], -9).max(1).reshape(gx.shape)
    lying = np.maximum(lying, z + .003)
    collider(*grid(np.stack([gx, gy, lying], -1)), .007, 55)


def top(p):
    """height of the present top under places p (n, 2)"""
    k = 1 / (ax[1] - ax[0])
    return map_coordinates(lying, [(p[:, 1] - gy[0, 0]) * k, (p[:, 0] - gx[0, 0]) * k], order=1, mode='nearest')


back = sheet(lambda v: -half(v), lambda v: half(v), lambda s: .60 + .05 * math.sin(math.pi * s), -.74)
base = float(np.quantile(g[(gx > ground.COAT[0] - .3) & (gx < ground.COAT[0] + .6) & (np.abs(gy - ground.COAT[1]) < .4)], .7))
foot = world(np.concatenate([back * [.93, .94], np.zeros(back.shape[:2] + (1,))], -1), 0)
kd = KDTree(len(foot))
for i, p in enumerate(foot):
    kd.insert((p[0], p[1], 0), i)
kd.balance()
d = np.array([kd.find((x, y, 0))[2] for x, y in zip(gx.ravel(), gy.ravel())]).reshape(g.shape)
s, l = ground.along(gx, gy)
bed = sm(.09, -.02, d) * sm(.28, .47, np.abs(l))
lying = g - .062 * bed * (1 + .35 * noise(gx * 5, gy * 5, 3))
collider(*grid(np.stack([gx, gy, lying], -1)), .008, 60)
bare = lying.copy()

pieces = []


def drop(name, flat, start, mat, *, up='outer', frames=26, stiff=24, bend=6.5, mass=1.4, hold=None, seam=None):
    """flat: the piece as cut (its own lengths); start: where it is let go"""
    V, F = grid(np.concatenate([flat, np.zeros(flat.shape[:2] + (1,))], -1))
    S = world(start, 0) if seam is None else start.reshape(-1, 3).copy()
    S[:, 2] += top(S[:, :2]) + .012                                 # let go just above what lies there
    if hold is not None:
        S[hold.ravel(), 2] -= .008
    o = cloth.new(name, S, F)
    o.shape_key_add(name='Basis')
    k = o.shape_key_add(name='cut')
    k.value = 0
    k.data.foreach_set('co', V.astype('f4').ravel())
    m = o.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.rest_shape_key = k
    s.quality, s.mass, s.air_damping = 8, mass, 1.2
    s.tension_stiffness, s.compression_stiffness = stiff, 5.
    s.shear_stiffness, s.bending_stiffness = 9, bend
    s.tension_damping = s.compression_damping = s.shear_damping = 14
    s.bending_damping = 2
    if hold is not None:
        q = o.vertex_groups.new(name='pin')
        for i in np.where(hold.ravel())[0]:
            q.add([int(i)], 1., 'REPLACE')
        s.vertex_group_mass = 'pin'
    c = m.collision_settings
    c.collision_quality, c.distance_min, c.use_self_collision = 4, .005, False
    m.point_cache.frame_end = frames
    for fr in range(1, frames + 1):
        sc.frame_set(fr)
    X = cloth.coords(o, True)
    bpy.data.objects.remove(o)
    # the last corners hang on one thread: draw them in; round what the web left sharp
    q = X.reshape(*flat.shape[:2], 3)
    for _ in range(3):
        for e in (q[0], q[-1], q[:, 0], q[:, -1]):
            e[1:-1] = (e[:-2] + 2 * e[1:-1] + e[2:]) / 4
    if name.startswith('front'):                                     # wadded cloth over the breast does not ruffle
        for _ in range(60):
            m_ = q.copy()
            m_[2:-2] = (q[:-4] + q[1:-3] + q[2:-2] + q[3:-1] + q[4:]) / 5
            k_ = sm(-.16, .06, flat[..., 1])[..., None] * .8
            q[:] = q * (1 - k_) + m_ * k_
    for i, j, a_, b_ in ((0, 0, 1, 1), (0, -1, 1, -2), (-1, 0, -2, 1), (-1, -1, -2, -2)):
        q[i, j] = (q[a_, j] + q[i, b_]) / 2
    X = q.reshape(-1, 3)
    X[:, 2] = np.maximum(X[:, 2], top(X[:, :2]) + .004)
    cover(X)
    sc.frame_set(1)
    pieces.append(dict(name=name, V=X, F=np.array(F), mat=mat, up=up, shape=flat.shape[:2], flat=flat))
    print(name, len(X), 'z', X[:, 2].min().round(3), X[:, 2].max().round(3), flush=True)
    return X


# what is folded inside gives the coat its body
def bulk(P, r, z):
    P = np.array(P, float)
    n = 12
    t = np.arange(n) * math.tau / n
    d = np.gradient(P, axis=0)
    d /= np.linalg.norm(d, axis=1)[:, None]
    q = np.stack([-d[:, 1], d[:, 0]], 1)
    r = np.broadcast_to(r, len(P))
    ring = [np.concatenate([P[i] + np.cos(t)[:, None] * q[i] * r[i], (z + np.sin(t) * r[i] * .30)[:, None]], 1) for i in range(len(P))]
    V, F = grid(np.array(ring), True)
    p = world(V, 0)
    p[:, 2] += np.interp(0, [0], [0])
    p[:, 2] += top(p[:, :2])
    fine = np.concatenate([p[[i for f in F for i in f]].reshape(-1, 4, 3) @ np.eye(3)])
    w = np.array([[a_ * b_, (1 - a_) * b_, (1 - a_) * (1 - b_), a_ * (1 - b_)] for a_ in (.1, .37, .63, .9) for b_ in (.1, .37, .63, .9)])
    cover(np.einsum('kj,fjc->fkc', w, fine).reshape(-1, 3))


B = drop('back', back, crowd(back, .0), 'greatcoat', up='lining').reshape(*back.shape[:2], 3)
UP = np.array([math.cos(TURN), math.sin(TURN)])               # the cut's x and y on the snow
AL = np.array([-math.sin(TURN), math.cos(TURN)])


def sewn(flat, side, kx, seed):
    """a front sewn to the back's edge: it starts from where that edge has come to lie"""
    e, v = B[:, -1 if side > 0 else 0], back[:, -1 if side > 0 else 0, 1]
    y = flat[..., 1]
    P = np.stack([np.interp(-y, -v, e[:, k]) for k in range(2)], -1)
    away = np.maximum(0, half(y) - side * flat[..., 0])
    k = kx + (1 - kx) * .6 * sm(-.1, .35, y)
    P = P - side * UP * (away * k)[..., None]
    return P, away * k, waves(flat[..., 0], y, half(y), seed)

# the sleeves: the left thrown out towards the one who took it off, the right doubled back on itself above the shoulder
for name, axis, wide in (('sleeve-l', [(.215, .455), (.33, .41), (.45, .33), (.55, .22), (.64, .13)], (.115, .098, .092, .086, .080)),
                         ('sleeve-r', [(-.215, .455), (-.33, .45), (-.45, .42), (-.55, .36), (-.60, .25)], (.115, .098, .092, .086, .080))):
    A = np.array(axis)
    t = np.linspace(0, 1, 46)
    k = np.linspace(0, 1, 5)
    P = np.stack([np.interp(t, k, A[:, 0]), np.interp(t, k, A[:, 1])], 1)
    for _ in range(30):
        P[1:-1] = (P[:-2] + P[1:-1] * 2 + P[2:]) / 4
    wd = np.interp(t, k, wide)
    bulk(P[2:-2] * .97, wd[2:-2] * .62, .035)
    d_ = np.gradient(P, axis=0)
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))])
    d_ /= np.linalg.norm(d_, axis=1)[:, None]
    q = np.stack([-d_[:, 1], d_[:, 0]], 1)
    u = np.linspace(-1, 1, 21)
    flat = np.stack([np.broadcast_to(L[:, None] * 1.10, (46, 21)), u[None] * wd[:, None] * 1.32], -1)
    S = np.concatenate([P[:, None] + q[:, None] * (u[None, :, None] * wd[:, None, None] * 1.02), (.010 + .020 * np.abs(np.sin(L[:, None] * 26 + u[None] * 2)) + 0 * wd[:, None])[..., None]], -1)
    drop(name, flat, S, 'greatcoat', bend=3., frames=24)
bulk([(-.02, .42), (-.03, .2), (.0, .0), (.01, -.2)], (.14, .15, .14, .10), .028)
neck = lambda x: .565 - .085 * np.exp(-(x / .075) ** 2)
right = sheet(lambda v: -half(v) * .99, lambda v: .050 + 0 * np.asarray(v), lambda s: float(neck(-.235 + .28 * s)), -.735)
P, aw, h = sewn(right, -1, .84, 1.3)
hold = np.zeros(right.shape[:2], bool)
hold[:, 0] = True
drop('front-r', right, np.concatenate([P, (h * sm(0, .06, aw))[..., None]], -1), 'greatcoat', hold=hold, seam=1)
left = sheet(lambda v: half(v) * .99, lambda v: -.02 + 0 * np.asarray(v), lambda s: float(neck(.235 - .25 * s)), -.735)[:, ::-1]
P, aw, h = sewn(left, 1, .84, 2.6)
fi = np.radians(172) * sm(.26, -.06, left[..., 1] + .30 * aw)     # flung open from the waist down; the fold runs slantwise to the breast
P = P + UP * (aw * (1 - np.cos(fi)))[..., None]
hold = np.zeros(left.shape[:2], bool)
hold[:, -1] = True
drop('front-l', left, np.concatenate([P, (h * sm(0, .06, aw) + aw * np.sin(fi) * .8)[..., None]], -1), 'greatcoat', frames=36, hold=hold, seam=1)
# the cape: a half round each side of the breast, over the shoulders and the tops of the sleeves
for name, sd in (('cape-r', -1), ('cape-l', 1)):
    a = np.radians(np.linspace(-97, 78, 62))                   # from the front edge down the breast round to the shoulder and behind
    r = np.linspace(.0, .37, 26)
    A, Rr = np.meshgrid(a, r)
    Rr = Rr * (1 - .52 * sm(.05, 1.36, A)) * (1 - .10 * sm(-1.50, -1.69, A))
    cx, cy = .072, .545
    flat = np.stack([(cx + np.cos(A) * Rr) + 0 * A + .028 * np.cos(A), cy + np.sin(A) * (Rr + .028) - .035 * (np.sin(A) < 0) * np.abs(np.sin(A))], -1)
    if sd < 0:
        flat = flat[:, ::-1] * [-1, 1]
    wave = .020 * np.sin(A * 9 + (0 if sd > 0 else 1.9)) * Rr / .37
    if sd < 0:
        wave = wave[:, ::-1]
    S = crowd(flat, .0, .90, .92, 4.)
    S[..., 2] = S[..., 2] * .8 + np.abs(wave) * 2.6
    cutp = np.stack([np.cos(A) * (Rr + .03) * 1.08, np.sin(A) * (Rr + .03) * 1.08], -1)
    if sd < 0:
        cutp = cutp[:, ::-1] * [-1, 1]
    if sd > 0:
        # a gust got under the corner before it fell
        k = np.exp(-((A + 1.55) / .5) ** 2) * sm(.10, .37, Rr)
        S[..., 2] += .13 * k
        S[..., 0] += .10 * k
    drop(name, cutp if sd > 0 else cutp, S, 'greatcoat', bend=3.0)
# the collar lies open: its two corners on the breast, its back on the snow behind
a = np.radians(np.linspace(236, -56, 64))
r = np.linspace(0, .092, 9)
A, Rr = np.meshgrid(a, r)
flat = np.stack([np.cos(A) * (.080 + Rr), .545 + np.sin(A) * (.050 + Rr)], -1)
S = crowd(flat, .0, .99, .99)
S[..., 2] *= .25
S[..., 2] += .035 * (Rr / .092) * np.sin(A * 2 + .5)
drop('collar', np.stack([(a[None] * -1) * .118 + 0 * Rr, Rr], -1), S, 'velvet', stiff=30, bend=14)
np.savez_compressed(f'{W}/greatcoat.npz', n=len(pieces), **{f'{k}{i}': np.array(p[k]) for i, p in enumerate(pieces) for k in ('name', 'V', 'F', 'mat', 'up', 'shape', 'flat')})
print('greatcoat', sum(len(p['V']) for p in pieces))
