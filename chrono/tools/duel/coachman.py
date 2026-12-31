"""The hired driver of the ride (duel/sleigh), as one who sits behind him sees him: a long blue caftan on sheepskin, tight above and wide
below, a sash, the wool of the collar standing up to a four-cornered velvet cap edged with fur, mittens.
What he wore: J. G. Kohl, Russia (London 1842; he was in Petersburg in 1837), p. 39 «a caftan»; p. of Riga «his long blue caftan, which is
tight at the top and falls in ample folds below»; the winter things, «a square cap in red velvet with a border of fur», «a blue kaftan lined
with sheepskin», «large mittens with only the thumbs separated»: Th. Gautier, Voyage en Russie (the winter of 1858/59), so for 1837 they are
a reconstruction. The cloth is let fall by Blender's own reckoning; nothing here is taken from anybody's model.
    /tmp/bl/bin/python coachman.py <work> top|skirt      his own axes: he looks to +y, z = 0 is the seat of the box"""
import math
import os
import sys
import bpy
import numpy as np
from mathutils import Vector

work, PART = sys.argv[1], sys.argv[2]                                                  # 'top' or 'skirt': each falls by itself
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene
C = bpy.context.collection


def obj(name, V, F):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in V], [], [tuple(f) for f in F])
    me.update()
    o = bpy.data.objects.new(name, me)
    C.objects.link(o)
    return o


def ball(at, r, n=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, location=at)
    o = bpy.context.object
    o.scale = r if hasattr(r, '__len__') else (r, r, r)
    return o


def limb(a, b, r, s=None):
    """a rounded bone from a to b"""
    a, b = np.array(a, float), np.array(b, float)
    return [ball(a + (b - a) * t, r + ((s or r) - r) * t, 20) for t in np.linspace(0, 1, max(2, int(np.linalg.norm(b - a) / (.35 * r)) + 1))]


def melt(parts, name, voxel, smooth=0):
    """many bodies made one skin"""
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


def arms(e):
    p = []
    for s, up, fore in ((-1, 0, .0), (1, .012, -.02)):                                # no man holds his two arms alike
        p += limb((s * .06, .005, .565), (s * .195, .02, .535 + up), .082 + e)
        p += limb((s * .215, .025, .525 + up), (s * .318, .085 + fore, .285 + up), .066 + e, .062 + e)
        p += limb((s * .318, .085 + fore, .285 + up), (s * .125, .375 + fore, .245 + up), .060 + e, .050 + e)
    return p


def trunk(e):
    return [ball((0, 0, .10), (.195 + e, .165 + e, .15 + e)), ball((0, -.012, .28), (.175 + e, .135 + e, .20 + e)), ball((0, .0, .44), (.200 + e, .142 + e, .165 + e)),
            *limb((-.09, -.045, .50), (.09, -.045, .50), .085 + e)]


def legs(e):
    p = []
    for s in (-1, 1):
        p += limb((s * .09, .0, .09), (s * .165, .42, .10), .088 + e, .075 + e) + limb((s * .165, .42, .10), (s * .17, .50, -.26), .068 + e, .06 + e)
    return p


# ---- what the cloth lies on: the man in his sheepskin, his box
under = melt([*trunk(.022), *arms(.012), *legs(.012), *limb((0, .02, .55), (0, .045, .68), .085)], 'under', .012, 3)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .02, -.022))
box = bpy.context.object
box.scale = (.62, .34, .04)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, .32, -.235))
floor = bpy.context.object
floor.scale = (.72, 1.5, .02)
for o, t in ((under, .006), (box, .006), (floor, .006)):
    bpy.context.view_layer.objects.active = o
    m = o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer, o.collision.thickness_inner, o.collision.cloth_friction, o.collision.damping = t, .02, 14, .6

WAIST = .165


def cut(o, keep):
    me = o.data
    V = np.empty(len(me.vertices) * 3)
    me.vertices.foreach_get('co', V)
    k = keep(V.reshape(-1, 3))
    import bmesh
    b = bmesh.new()
    b.from_mesh(me)
    b.verts.ensure_lookup_table()
    bmesh.ops.delete(b, geom=[v for v in b.verts if not k[v.index]], context='VERTS')
    lone = [v for v in b.verts if not v.link_faces]
    bmesh.ops.delete(b, geom=lone, context='VERTS')
    b.to_mesh(me)
    b.free()


def group(o, name, w):
    g = o.vertex_groups.new(name=name)
    for i, x in enumerate(w):
        if x > .001:
            g.add([i], float(min(1, x)), 'REPLACE')
    return g


def co(o):
    V = np.empty(len(o.data.vertices) * 3)
    o.data.vertices.foreach_get('co', V)
    return V.reshape(-1, 3)


def cloth(o, pin, mass, bend, frames):
    bpy.context.view_layer.objects.active = o
    group(o, 'pin', pin)
    m = o.modifiers.new('cloth', 'CLOTH')
    s, c = m.settings, m.collision_settings
    s.quality, s.mass, s.air_damping = 6, mass, 2
    s.tension_stiffness = s.compression_stiffness = 22
    s.shear_stiffness, s.bending_stiffness, s.bending_damping = 9, bend, 1.5
    s.vertex_group_mass = 'pin'
    c.use_self_collision, c.self_distance_min, c.distance_min, c.collision_quality, c.self_friction = True, .005, .006, 2, 8
    m.point_cache.frame_start, m.point_cache.frame_end = 1, frames
    S.frame_start, S.frame_end = 1, frames
    for f in range(1, frames + 1):
        S.frame_set(f)
        if f % 10 == 0:
            print(o.name, f, flush=True)
    d = o.evaluated_get(bpy.context.evaluated_depsgraph_get())
    me = bpy.data.meshes.new_from_object(d)
    o.modifiers.clear()
    o.data = me
    return o


sm = lambda a, b, x: np.clip((x - a) / (b - a), 0, 1) ** 2 * (3 - 2 * np.clip((x - a) / (b - a), 0, 1))
# ---- the breast and sleeves of the caftan
if PART == 'top':
    LOOSE, TALL = .040, 1.24                                                          # cut wide and long: what is too much for him falls into folds
    top = melt([*trunk(LOOSE), *arms(.034)], 'top', .0112, 6)
    hand = {s: np.array((s * .125, .375 + (0 if s < 0 else -.02), .245 + (0 if s < 0 else .012))) for s in (-1, 1)}
    el = {s: np.array((s * .318, .085 + (0 if s < 0 else -.02), .285 + (0 if s < 0 else .012))) for s in (-1, 1)}


    def cuffs(V):
        k = np.ones(len(V), bool)
        for s in (-1, 1):
            a = hand[s] - el[s]
            L = np.linalg.norm(a)
            t = (V - el[s]) @ (a / L)
            k &= ~((t > L * .93) & (np.linalg.norm(V - hand[s], axis=1) < .16))
        return k


    cut(top, lambda V: (V[:, 2] > WAIST - .012) & ~((np.hypot(V[:, 0] / 1., V[:, 1] - .025) < .088) & (V[:, 2] > .5)) & cuffs(V))
    V = co(top)
    z = V[:, 2]
    r = np.hypot(V[:, 0], V[:, 1] - .025)
    trunkish = np.abs(V[:, 0]) < .21
    ring = np.where(trunkish, 1 - sm(WAIST - .004, WAIST + .012, z), 0)
    neck = (1 - sm(.092, .112, r)) * (z > .5)
    G = V.copy()
    G[:, 2] = WAIST + (z - WAIST) * (1 + (TALL - 1) * sm(0, .06, z - WAIST))
    a = np.arctan2(V[:, 0], V[:, 1])
    H = np.where((ring > 0)[:, None], np.stack([np.sin(a) * .203, np.cos(a) * .170 - .004, z], 1), V)     # the sash is drawn, the collar sits
    top.data.vertices.foreach_set('co', G.ravel())
    top.shape_key_add(name='Basis'), top.shape_key_add(name='drawn')
    top.data.shape_keys.key_blocks['drawn'].data.foreach_set('co', H.ravel())
    k = top.data.shape_keys.key_blocks['drawn']
    k.value = 0
    k.keyframe_insert('value', frame=1)
    k.value = 1
    k.keyframe_insert('value', frame=24)
    o = cloth(top, np.maximum(ring, neck), .9, 60, 75)
# ---- the skirts: a great wheel of cloth gathered into the sash
if PART == 'skirt':
    n, k = 300, 52
    t = np.linspace(0, 2 * math.pi, n, endpoint=False)
    rows = np.linspace(0, 1, k)
    rng = np.random.default_rng(1837)
    ph = np.cumsum(rng.uniform(.6, 1.4, n))
    ph = ph / ph[-1] * 2 * math.pi * 23                                                   # some gathers broad and some narrow
    P = []
    for u in rows:
        a = .213 + .030 * min(1, u * 9) + .50 * u
        b = .176 + .030 * min(1, u * 9) + .50 * u
        fold = .022 * (1 - math.exp(-u * 16)) * np.sin(ph) + .012 * u * np.sin(3 * t + 1)
        P.append(np.stack([(a + fold) * np.sin(t), (b + fold) * np.cos(t) - .004, np.full(n, WAIST + .012 - .10 * u + .03 * u * u)], 1))
    P = np.concatenate(P)
    F = [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
    skirt = obj('skirt', P, F)
    u = np.repeat(rows, n)
    o = cloth(skirt, 1 - sm(.0, .03, u), .7, 2.2, 60)
o.data.calc_loop_triangles()
np.savez(f'{work}/{PART}.npz', v=co(o), f=np.array([list(p.vertices) for p in o.data.polygons], dtype=object), allow_pickle=True)
print(PART, len(o.data.vertices), co(o).min(0).round(3), co(o).max(0).round(3), flush=True)
bpy.ops.wm.save_as_mainfile(filepath=f'{work}/{PART}.blend')
