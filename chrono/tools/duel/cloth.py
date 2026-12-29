"""Coats cut on the standing man and let hang on him while he takes his pose (Blender's cloth). In the man's own frame."""
import math
import numpy as np
import bpy
from collections import Counter
from body import faces


def new(name, V, F, coll=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(map(float, v)) for v in V], [], [tuple(int(i) for i in f) for f in F])
    me.validate()
    me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    (coll or bpy.context.scene.collection).objects.link(o)
    return o


def coords(o, evaluated=False):
    if evaluated:
        d = bpy.context.evaluated_depsgraph_get()
        o = o.evaluated_get(d)
    me = o.data
    a = np.empty(len(me.vertices) * 3, 'f4')
    me.vertices.foreach_get('co', a)
    return a.reshape(-1, 3).astype(float)


def polys(o):
    return [list(p.vertices) for p in o.data.polygons]


def loops_of(F):
    e = Counter(tuple(sorted((q[i], q[(i + 1) % len(q)]))) for q in F for i in range(len(q)))
    adj = {}
    for (a, b), c in e.items():
        if c == 1:
            adj.setdefault(a, []).append(b)
            adj.setdefault(b, []).append(a)
    out, seen = [], set()
    for s in adj:
        if s in seen:
            continue
        ring, at = [s], s
        seen.add(s)
        while True:
            n = [k for k in adj[at] if k not in seen]
            if not n:
                break
            at = n[0]
            seen.add(at)
            ring.append(at)
        out.append(ring)
    return out


def cut(man, ease=.022, waist=.60, hem=.16, flare=.13, sleeve=1., neck=None, open_front=0., belly=.0, skirt_step=.026):
    """a coat: the suit of the base mesh above the waist (a share of the height), let out by `ease`, and skirts from there to `hem`"""
    X = man.P
    H = X[man.body, 2].max()
    f, _ = faces(man, ['helper-tights'])
    zw = waist * H
    arm = .145 * H                                  # beyond this from the middle it is a sleeve
    keep = []
    top = (man.head('neck01')[2] + .012) if neck is None else neck
    for q in f:
        p = X[q]
        if (p[:, 2] > zw).all() and (p[:, 2] < top).all() or (np.abs(p[:, 0]) > arm).all() and (p[:, 2] > zw * .8).all():
            keep.append(q)
    used = sorted({k for q in keep for k in q})
    mp = {k: i for i, k in enumerate(used)}
    F = [[mp[k] for k in q] for q in keep]
    V = X[used].copy()
    # outward
    N = np.zeros_like(V)
    for q in F:
        n = np.cross(V[q[1]] - V[q[0]], V[q[2]] - V[q[0]])
        for k in q:
            N[k] += n
    N /= np.linalg.norm(N, axis=1)[:, None] + 1e-12
    arms = np.abs(V[:, 0]) > arm
    # the cloth bridges what the suit follows: the hollow under the chest, the small of the back
    nb = [set() for _ in V]
    for q in F:
        for i in range(len(q)):
            nb[q[i]].update((q[i - 1], q[(i + 1) % len(q)]))
    for _ in range(14):
        V = np.where((np.abs(V[:, 0]) < arm * 1.05)[:, None] & (np.array([len(x) for x in nb]) > 3)[:, None], .5 * V + .5 * np.array([V[list(x)].mean(0) for x in nb]), V)
    k = np.full(len(V), ease)
    k[arms] = ease * sleeve
    V = V + N * k[:, None]
    ring = max((r for r in loops_of(F) if abs(V[r, 0].mean()) < .05 and V[r, 2].mean() < zw + .15), key=len)
    c = V[ring].mean(0)
    a = np.arctan2(V[ring, 1] - c[1], V[ring, 0] - c[0])
    if np.sum(np.diff(np.unwrap(a))) < 0:
        ring = ring[::-1]
        a = a[::-1]
    a = np.unwrap(a)
    n = len(ring)
    z0, z1 = V[ring, 2], hem * H if hem < 1 else hem
    rows = int((zw - z1) / skirt_step)
    prev, V = ring, list(V)
    base = np.array([V[i] for i in ring])
    hip = .088 * H
    waistloop = list(ring)
    for j in range(1, rows + 1):
        t = j / rows
        s = min(1, j / 9)
        s = s * s * (3 - 2 * s)
        rx, ry = hip * 1.42 + ease + flare * t, hip * 1.02 + ease + flare * .92 * t
        e = np.stack([c[0] + rx * np.cos(a), c[1] - .005 + ry * np.sin(a) - belly * (1 - t), np.full(n, 0.)], 1)
        e[:, 2] = 0
        b = base * (1 - s) + e * s
        b[:, 2] = z0 * (1 - t) + z1 * t
        now = []
        for p in b:
            now.append(len(V))
            V.append(p)
        for i in range(n):
            q = (i + 1) % n
            F.append([prev[i], now[i], now[q], prev[q]])
        prev = now
    V = np.array(V)
    if open_front:
        # the skirts stand open in front, wider towards the hem
        z = V[:, 2]
        t = np.clip((zw - z) / (zw - z1), 0, 1)
        F = [q for q in F if not (V[q, 1].mean() < c[1] and abs(V[q, 0].mean()) < open_front * (t[q].mean() > .02) * (.25 + t[q].mean()))]
    return V, F, dict(waist=zw, neck=top, arm=arm, ring=waistloop, height=H)


def subdivided(V, F, levels=1):
    o = new('s', V, F)
    m = o.modifiers.new('s', 'SUBSURF')
    m.levels = m.render_levels = levels
    d = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(d))
    a = np.empty(len(me.vertices) * 3, 'f4')
    me.vertices.foreach_get('co', a)
    G = [list(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o)
    return a.reshape(-1, 3).astype(float), G


def drape(man, V, F, pose, pins, frames=34, settle=36, mass=.55, bend=2.5, stiff=18, extra=(), gap=.006, wind=0, shrink=0., selfc=True, gather=None, only=None):
    """V,F the coat on the standing man; pose(t) -> the body's points (all) at t; pins: weight per point (1 held to the body's own motion)"""
    sc = bpy.context.scene
    bf, _ = faces(man, ['body'])
    used = sorted({k for q in bf for k in q})
    mp = {k: i for i, k in enumerate(used)}
    bf = [[mp[k] for k in q] for q in bf]
    steps = 9
    B = [pose(k / (steps - 1))[used] for k in range(steps)]
    b = new('collider', B[0], bf)
    b.shape_key_add(name='Basis')
    # the pinned points follow the nearest bit of the body
    from mathutils.kdtree import KDTree
    kd = KDTree(len(used))
    for i, p in enumerate(B[0]):
        kd.insert(p, i)
    kd.balance()
    hold = np.where(pins > 0)[0]
    near = [[q[1] for q in kd.find_n(V[i], 6)] for i in hold]
    c = new('coat', V, F)
    c.shape_key_add(name='Basis')
    for k in range(1, steps):
        for o, P in ((b, B[k]), (c, None)):
            sk = o.shape_key_add(name=f'k{k}')
            if P is None:
                P = V.copy()
                for i, nn in zip(hold, near):
                    # rigid carry by the patch of six
                    A, Q = B[0][nn], B[k][nn]
                    ca, cq = A.mean(0), Q.mean(0)
                    U, _, Vt = np.linalg.svd((A - ca).T @ (Q - cq))
                    D = np.diag([1, 1, np.sign(np.linalg.det(Vt.T @ U.T))])
                    P[i] = cq + (Vt.T @ D @ U.T) @ (V[i] - ca)
                if gather is not None:
                    P = gather(P, k / (steps - 1))
            sk.data.foreach_set('co', P.astype('f4').ravel())
            for q in range(steps):
                sk.value = 1. if q == k else 0.
                sk.keyframe_insert('value', frame=1 + q * frames / (steps - 1))
    for o in (b, c):
        for fc in curves(o.data.shape_keys):
            for kp in fc.keyframe_points:
                kp.interpolation = 'LINEAR'
    b.modifiers.new('c', 'COLLISION')
    b.collision.thickness_outer = gap
    b.collision.cloth_friction = 14
    for o in extra:
        o.modifiers.new('c', 'COLLISION')
        o.collision.thickness_outer = gap
        o.collision.cloth_friction = 30
    g = c.vertex_groups.new(name='pin')
    for i in hold:
        g.add([int(i)], float(pins[i]), 'REPLACE')
    m = c.modifiers.new('cloth', 'CLOTH')
    s = m.settings
    s.quality, s.mass, s.air_damping = 7, mass, 2.
    s.tension_stiffness = s.compression_stiffness = stiff
    s.shear_stiffness, s.bending_stiffness = stiff * .4, bend
    s.tension_damping = s.compression_damping = s.shear_damping = 12
    s.bending_damping = 1.
    s.shrink_min = shrink
    s.vertex_group_mass = 'pin'
    k = m.collision_settings
    k.collision_quality, k.distance_min, k.use_self_collision, k.self_distance_min = 3, gap, selfc, .005
    m.point_cache.frame_end = frames + settle
    if wind:
        bpy.ops.object.effector_add(type='WIND', location=(0, 0, 0), rotation=wind[1])
        w = bpy.context.object
        w.field.strength, w.field.noise, w.field.seed = wind[0], 2.5, 5
    for fr in range(1, frames + settle + 1):
        sc.frame_set(fr)
    X = coords(c, True)
    body = B[-1]
    for o in (b, c):
        bpy.data.objects.remove(o)
    return X, body, bf


def curves(key):
    a = key.animation_data.action
    try:
        return list(a.fcurves)
    except AttributeError:
        return [f for l in a.layers for st in l.strips for bag in st.channelbags for f in bag.fcurves]


def solidify(V, F, thick, inward=True):
    """give the cloth its thickness: a second skin and the edge between"""
    o = new('t', V, F)
    m = o.modifiers.new('t', 'SOLIDIFY')
    m.thickness, m.offset, m.use_even_offset = thick, -1 if inward else 1, False
    d = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(d))
    a = np.empty(len(me.vertices) * 3, 'f4')
    me.vertices.foreach_get('co', a)
    G = [list(p.vertices) for p in me.polygons]
    bpy.data.objects.remove(o)
    return a.reshape(-1, 3).astype(float), G
