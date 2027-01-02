"""Danzas's greatcoat, his cape and the kerchief his arm lies in, let fall by Blender's own reckoning on the man as he stands at the sleigh
(the body: MakeHuman's, CC0; the stance: pose.npz, out of duel/sleigh/people.ts by stance.mjs). Cut wide, as such coats were, so that what is too
much for him goes into folds: from the shoulder, from the half-belt behind, from the arm in the sling.
    /tmp/bl/bin/python cloth.py <work> coat|cape|sling        Y up, he looks to +z, his left hand at +x; the snow is at 0"""
import math
import sys
import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.kdtree import KDTree

work, PART = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
S, C = bpy.context.scene, bpy.context.collection
pz = np.load(f'{work}/pose.npz')
X, W, J, names = pz['X'], pz['W'], pz['J'], [str(n) for n in pz['names']]
ix = names.index
import json
G = json.load(open(f'{work}/groups.json'))
BODY = [[c[0] for c in f] for f in G['faces']['body']]
to = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1)
back = lambda V: np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)
sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
part = lambda *n: W[:, [i for i, b in enumerate(names) if any(b.startswith(k) for k in n)]].sum(1)


def obj(name, V, F):
    me = bpy.data.meshes.new(name)
    me.from_pydata(to(np.asarray(V, float)).tolist(), [], [list(map(int, f)) for f in F])
    me.update()
    o = bpy.data.objects.new(name, me)
    C.objects.link(o)
    return o


def co(o):
    V = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', V)
    return back(V.reshape(-1, 3))


def ball(at, r, n=20):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, location=(at[0], -at[2], at[1]))
    o = bpy.context.object
    r = r if hasattr(r, '__len__') else (r, r, r)
    o.scale = (r[0], r[2], r[1])
    return o


def limb(a, b, r, s=None):
    a, b = np.array(a, float), np.array(b, float)
    return [ball(a + (b - a) * t, r + ((s or r) - r) * t) for t in np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / (.35 * r)) + 1))]


def melt(parts, name, voxel, smooth=0):
    bpy.ops.object.select_all(action='DESELECT')
    for o in parts:
        o.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    bpy.ops.object.join()
    o = bpy.context.object
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.name = name
    m = o.modifiers.new('r', 'REMESH')
    m.mode, m.voxel_size = 'VOXEL', voxel
    if smooth:
        m = o.modifiers.new('s', 'SMOOTH')
        m.iterations, m.factor = smooth, .5
    for m in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=m.name)
    return o


def normals(V, F):
    N = np.zeros_like(V)
    for f in F:
        n = np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])
        N[f] += n
    return N / (np.linalg.norm(N, axis=1, keepdims=True) + 1e-12)


NB = normals(X, BODY)
trunk, arms, legs, hands, head = part('sp', 'clav', 'shou', 'nk1'), part('arm', 'fore'), part('thigh', 'shin'), part('hand', 'f1', 'f2', 'f3', 'f4', 'f5'), part('nk2', 'head', 'jaw', 'eye', 'lid', 'bag')
arm = {s: J[ix('arm' + s)] for s in 'LR'}
neck = J[ix('nk1')]


def man(t, a, l, h=.004):
    """the body grown by what he has on under it: trunk, arms, legs"""
    return obj('m', X + NB * (trunk * t + W[:, ix('hips')] * t + arms * a + legs * l + hands * h)[:, None], BODY)


def squared(e):
    """his uniform is padded and stands off at the shoulder; the breast is quilted"""
    p = []
    for s in 'LR':
        a = arm[s]
        p += limb(neck + [a[0] * .25, -.015, 0], a + [0, .040, 0], .052 + e, .058 + e)
    ch = J[ix('sp4')]
    return p + [ball(ch + [0, -.03, .055], (.150 + e, .150 + e, .105 + e)), ball(J[ix('sp2')] + [0, 0, .035], (.155 + e, .16 + e, .11 + e))]


def near(o):
    kd = KDTree(len(X))
    used = sorted({v for f in BODY for v in f})
    for i in used:
        kd.insert(Vector(X[i]), i)
    kd.balance()
    return np.array([W[[i for _, i, _ in kd.find_n(Vector(v), 4)]].mean(0) for v in co(o)])


def cut(o, keep):
    b = bmesh.new()
    b.from_mesh(o.data)
    b.verts.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[v for v in b.verts if not keep[v.index]], context='VERTS')
    bmesh.ops.delete(b, geom=[v for v in b.verts if not v.link_faces], context='VERTS')
    b.to_mesh(o.data)
    b.free()


def solid(o, t, thin=1.):
    bpy.context.view_layer.objects.active = o
    if thin < 1:
        m = o.modifiers.new('d', 'DECIMATE')
        m.ratio = thin
        bpy.ops.object.modifier_apply(modifier=m.name)
    o.modifiers.new('c', 'COLLISION')
    c = o.collision
    c.use_culling = False
    c.thickness_outer, c.thickness_inner, c.cloth_friction, c.damping = t, .02, 12, .6


def cloth(o, pin, mass, bend, frames, stiff=20, selfc=True, gap=.006):
    bpy.context.view_layer.objects.active = o
    g = o.vertex_groups.new(name='pin')
    for i, x in enumerate(pin):
        if x > .001:
            g.add([i], float(min(1, x)), 'REPLACE')
    m = o.modifiers.new('cloth', 'CLOTH')
    s, c = m.settings, m.collision_settings
    s.quality, s.mass, s.air_damping = 6, mass, 2
    s.tension_stiffness = s.compression_stiffness = stiff
    s.shear_stiffness, s.bending_stiffness, s.bending_damping = 8, bend, 1.5
    s.vertex_group_mass = 'pin'
    c.use_self_collision, c.self_distance_min, c.distance_min, c.collision_quality, c.self_friction = selfc, .005, gap, 2, 8
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    S.frame_start, S.frame_end = 1, frames
    for f in range(1, frames + 1):
        S.frame_set(f)
        if f % 10 == 0:
            print(o.name, f, flush=True)
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    o.modifiers.clear()
    o.data = me
    return o


def key(o, V, frame):
    if not o.data.shape_keys:
        o.shape_key_add(name='Basis')
    k = o.shape_key_add(name='to')
    k.data.foreach_set('co', to(V).ravel())
    k.value = 0
    k.keyframe_insert('value', frame=1)
    k.value = 1
    k.keyframe_insert('value', frame=frame)


WAIST, HEM = 1.055, .40
mid = np.array([J[ix('sp1')][0], 0, J[ix('sp1')][2]])
rng = np.random.default_rng(1837)


def gathers(n, k, seed=0):
    """k folds round n points, some broad and some narrow"""
    r = np.random.default_rng(1837 + seed).uniform(.55, 1.45, n)
    r = np.convolve(np.r_[r, r, r], np.ones(7) / 7, 'same')[n:2 * n]
    r = np.cumsum(r)
    return r / r[-1] * 2 * math.pi * k


def wheel(n, k, closed=True):
    return [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n if closed else n - 1)]


def skin(o):
    from mathutils.bvhtree import BVHTree
    return BVHTree.FromObject(o, bpy.context.evaluated_depsgraph_get())


def reach(tree, c, d, far=.6):
    """from a point within him outward: how far his clothes go that way"""
    f = lambda v: Vector((v[0], -v[2], v[1]))
    h = tree.ray_cast(f(c + d * far), f(-d), far)
    return far - h[3] if h[0] else 0


if PART == 'coat':                                                                     # his breast, his back and the skirts in one piece; the sleeves fall by themselves
    gone = {k: (W[:, [i for i, b in enumerate(names) if b.startswith(('arm', 'fore', 'hand', 'f1', 'f2', 'f3', 'f4', 'f5')) and b.endswith(k)]].sum(1)) for k in 'LR'}
    Xb = X + NB * ((trunk + W[:, ix('hips')]) * .024 + legs * .014)[:, None]
    for k in 'LR':
        Xb = np.where((gone[k] > .5)[:, None], arm[k] + (X - arm[k]) * .02, Xb)                       # (without his arms)
    up = part('nk2', 'head', 'jaw', 'eye', 'lid', 'bag') > .5
    under = melt([obj('m', Xb, BODY), *squared(0)], 'under', .012, 2)
    tree = skin(under)
    n, top, low = 210, 22, 74
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    ph, ph2 = gathers(n, 15), gathers(n, 6, 5)
    c0 = np.array([J[ix('sp4')][0], 1.335, J[ix('sp4')][2] + .02])
    P = []
    for e in np.linspace(math.radians(66), 0, top, endpoint=False):
        r = np.array([reach(tree, c0, np.array([math.sin(a) * math.cos(e), math.sin(e), math.cos(a) * math.cos(e)])) for a in t])
        r = np.convolve(np.r_[r[-4:], r, r[:4]], np.ones(5) / 5, 'same')[4:-4] + .016 + .010 * math.cos(e)
        r = np.minimum(r, (neck[1] - .012 - c0[1]) / math.sin(e)) if e > .05 else r
        P.append(c0 + np.stack([np.sin(t) * math.cos(e) * r, np.full(n, math.sin(e)) * r, np.cos(t) * math.cos(e) * r], 1))
    ys = 1.335 - np.linspace(0, 1, low) * (1.335 - HEM + .05)
    for y in ys:
        c = np.array([mid[0] + (c0[0] - mid[0]) * sm(WAIST, 1.3, y), y, mid[2] - .045 + (c0[2] - mid[2] + .045) * sm(WAIST, 1.3, y)])
        r = np.array([reach(tree, c, np.array([math.sin(a), 0, math.cos(a)])) for a in t]) if y > .80 else r1
        r = np.maximum(r, np.convolve(np.r_[r[-9:], r, r[:9]], np.ones(13) / 13, 'same')[9:-9]) + .022
        if y > WAIST - .06:
            r1 = r - .022
        u = max(0, (WAIST + .02 - y) / (WAIST - HEM))
        r = r + .030 * (.5 + .5 * np.cos(t)) * sm(1.30, 1.10, y) * (1 - u)                                # (before it is not drawn in)
        bell = .225 * u * (.92 + .25 * np.cos(t + math.pi) + .12 * np.sin(t))                        # more of it behind, and on the side of the step
        r = r + bell + .017 * (1 - math.exp(-u * 9)) * np.sin(ph) + .006 * sm(1.34, 1.15, y) * (1 - sm(0, .3, u)) * np.sin(ph2)
        P.append(np.stack([c[0] + r * np.sin(t), np.full(n, y + .05 * u), c[2] + r * np.cos(t)], 1))
    V = np.concatenate(P)
    solid(under, .006)
    slit = lambda f: f[0] % n == n - 1 and V[f[0]][1] < .74                                        # open before, from the knee-high button down
    c = obj('coat', V, [f for f in wheel(n, top + low) if not slit(f)])
    a = np.tile(t, top + low)
    a = np.where(a > math.pi, a - 2 * math.pi, a)
    row = np.repeat(np.arange(top + low), n)
    y = V[:, 1]
    belt = (1 - sm(.006, .022, np.abs(y - WAIST))) * (row > top) * sm(1.0, 1.9, np.abs(a))           # the half-belt buttoned behind
    tr = np.array([reach(tree, np.array([mid[0], WAIST, mid[2] - .045]), np.array([math.sin(x), 0, math.cos(x)])) for x in t])
    tr = np.tile(np.convolve(np.r_[tr[-9:], tr, tr[:9]], np.ones(13) / 13, 'same')[9:-9], top + low) + .012
    k = (belt > 0)[:, None] * 1.
    H = V * (1 - k) + np.stack([mid[0] + tr * np.sin(a), y, mid[2] - .045 + tr * np.cos(a)], 1) * k
    key(c, H, 24)
    o = cloth(c, np.maximum(belt * .98, row < 2), 1.1, 13, 62, 30)
if PART == 'sleeves':
    z = np.load(f'{work}/coat.npz', allow_pickle=True)
    co1 = obj('coat', z['v'], [f[::-1] for f in z['f']])
    under = melt([man(-.02, .018, .0, -.004), *squared(-.01)], 'under', .010, 1)
    solid(under, .005), solid(co1, .006, .3)
    V, F, pin, H = [], [], [], []
    for s, seed in (('L', 1), ('R', 2)):
        a, e, h = J[ix('arm' + s)] + [0, .01, 0], J[ix('fore' + s)], J[ix('hand' + s)]
        way = [a + (e - a) * x for x in np.linspace(-.05, .92, 34)] + [e + (h - e) * x for x in np.linspace(.08, 1.02, 30)]
        for _ in range(5):
            way = [way[0]] + [(way[i - 1] + 2 * way[i] + way[i + 1]) / 4 for i in range(1, len(way) - 1)] + [way[-1]]
        way = np.array(way)
        n, m = 56, len(way)
        g = np.gradient(way, axis=0)
        g /= np.linalg.norm(g, axis=1, keepdims=True)
        bend = np.cross(a - e, h - e)
        bend /= np.linalg.norm(bend)
        t = np.linspace(0, 2 * math.pi, n, endpoint=False)
        d = np.linspace(0, 1, m)
        R = .083 - .020 * d + .004 * np.sin(d * 9)
        o0 = len(V) * 0 + sum(len(v) for v in V)
        pts = np.array([way[i] + R[i] * (1 + .05 * np.sin(5 * t + i * .5))[:, None] * (np.outer(np.cos(t), np.cross(g[i], bend)) + np.outer(np.sin(t), bend)) for i in range(m)])
        # cut a hand longer than the arm: pushed up by the cuff it goes into rings at the elbow and the wrist
        V.append(pts.reshape(-1, 3))
        slack = np.array([way[i] - g[i] * (.055 * sm(.15, 1, d[i])) for i in range(m)])
        H.append((pts + (slack - way)[:, None]).reshape(-1, 3))
        F += [tuple(o0 + q for q in f) for f in wheel(n, m)]
        pin.append(np.repeat(np.where(d < .05, 1., np.where(d > .965, 1., 0)), n))
    V, H, pin = np.concatenate(V), np.concatenate(H), np.concatenate(pin)
    c = obj('sleeves', V, F)
    key(c, np.where((pin > 0)[:, None], H, V), 24)
    o = cloth(c, pin, .9, 7, 55, 18, gap=.005)
if PART == 'cape':
    z = np.load(f'{work}/coat.npz', allow_pickle=True)
    co1 = obj('coat', z['v'], [f[::-1] for f in z['f']])
    under = melt([man(.030, .020, .0), *squared(.002)], 'under', .012, 1)
    solid(under, .005, .5), solid(co1, .007, .22)
    z = np.load(f'{work}/sleeves.npz', allow_pickle=True)
    solid(obj('sl', z['v'], [f[::-1] for f in z['f']]), .007, .35)
    n, k = 190, 46
    A0, A1 = math.radians(-21), math.radians(-360 + 50)                                 # from just right of the clasp round the back to the left breast: that edge is thrown back off the sling
    t = np.linspace(A0, A1, n)
    rng = np.random.default_rng(1836)
    ph = np.cumsum(rng.uniform(.5, 1.5, n))
    ph = ph / ph[-1] * 2 * math.pi * 10
    P = []
    L = .60
    for i, u in enumerate(np.linspace(0, 1, k)):
        rr = .100 + L * u * .93
        fold = .018 * sm(.22, .75, u) * np.sin(ph)
        yy = neck[1] + .020 - .020 * (np.cos(t) * .5 + .5) * (1 - u) - .035 * u - .05 * u * u + fold + .03 * np.abs(np.sin(t)) * sm(.1, .5, u)
        P.append(np.stack([neck[0] + rr * np.sin(t), yy + .012, neck[2] + .015 + rr * np.cos(t) * .96], 1))
    P = np.concatenate(P)
    F = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(k - 1) for j in range(n - 1)]
    cp = obj('cape', P, F)
    u = np.repeat(np.linspace(0, 1, k), n)
    o = cloth(cp, 1 - sm(.0, .035, u), 1.0, 9, 75, 20, gap=.007)
o.data.calc_loop_triangles()
np.savez(f'{work}/{PART}.npz', v=co(o), f=np.array([list(p.vertices) for p in o.data.polygons], dtype=object))
print(PART, len(o.data.vertices), co(o).min(0).round(3), co(o).max(0).round(3), flush=True)
bpy.ops.wm.save_as_mainfile(filepath=f'{work}/{PART}.blend')
