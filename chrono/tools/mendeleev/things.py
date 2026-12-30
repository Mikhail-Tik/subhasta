"""The portions of the dream: all of one size, twelve cubic centimetres, with
colour, roughness, metal and hollows kept at its corners. python things.py <work dir>
Writes things.bin, things.json. Metres ×10 (the dreamer is a tenth of himself), y up."""
import json
import math
import os
import random
import sys
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Quaternion, Vector, noise

W = sys.argv[1]
R = random.Random(1869)
bpy.ops.wm.read_factory_settings(use_empty=True)
VOLUME = {k: 12.0 for k in ('Li', 'Be', 'B', 'C', 'F', 'Na', 'Mg', 'Al', 'Si', 'P', 'S')}      # one and the same for all: then the blow tells how dense it is
srgb = lambda h: [(((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)]
N = noise.noise


def fbm(p, o=5, k=.5):
    a, s = 0, 1.
    for _ in range(o):
        a += s * N(p); p = p * 2.03 + Vector((3.1, 1.7, 9.2)); s *= k
    return a


def body(bm):
    m = bpy.data.meshes.new('m'); bm.to_mesh(m); bm.free()
    o = bpy.data.objects.new('m', m); bpy.context.scene.collection.objects.link(o)
    return o


def apply(o, kind, **kw):
    m = o.modifiers.new('x', kind)
    for k, v in kw.items(): setattr(m, k, v)
    d = bpy.context.evaluated_depsgraph_get(); d.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear(); o.data = me
    return o


def cube(size, cuts=0):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if cuts: bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=cuts, use_grid_fill=True)
    return bm


def slice_(bm, co, no):
    """a knife: what is beyond goes, the cut is a flat face"""
    g = bm.verts[:] + bm.edges[:] + bm.faces[:]
    r = bmesh.ops.bisect_plane(bm, geom=g, plane_co=co, plane_no=no, clear_outer=True)
    e = [x for x in r['geom_cut'] if isinstance(x, bmesh.types.BMEdge)]
    if e: bmesh.ops.contextual_create(bm, geom=e)
    bmesh.ops.triangulate(bm, faces=bm.faces)


def dense(o, voxel):
    return apply(o, 'REMESH', mode='VOXEL', voxel_size=voxel)


def volume(o):
    bm = bmesh.new(); bm.from_mesh(o.data); v = abs(bm.calc_volume()); bm.free(); return v


PARTS = []


def keep(item, o, paint, kind='solid', smooth=True, lift=True):
    """paint(point, normal) -> (hex or rgb, rough, metal)"""
    o.data.transform(o.matrix_world); o.matrix_world = Matrix()
    (o.data.shade_smooth if smooth else o.data.shade_flat)()
    PARTS.append([item, o, paint, kind])
    return o


def place(o, loc=(0, 0, 0), rot=(0, 0, 0)):
    o.data.transform(Matrix.Translation(loc) @ Matrix.Rotation(math.radians(rot[2]), 4, 'Z') @ Matrix.Rotation(math.radians(rot[1]), 4, 'Y') @ Matrix.Rotation(math.radians(rot[0]), 4, 'X'))
    return o


mixc = lambda a, b, t: [x + (y - x) * max(0, min(1, t)) for x, y in zip(a, b)]


# ———————————————————————————————— soft metals: a lump the knife went through. The cut shines like a mirror; the page lets the air dull it
FEW = {}                                     # how many corners are enough


def soft(item, size, crust, crust2, fresh, seed):
    o = dense(body(cube(size, 1)), min(size) / 30)
    apply(o, 'SMOOTH', factor=.6, iterations=9)
    for v in o.data.vertices:
        p = v.co * 9 / max(size) + Vector((seed,) * 3)
        v.co += v.co.normalized() * fbm(p * .5, 2) * .020 * max(size)
    X, Y, Z = size
    front, side = (Vector((0, -Y * .27, 0)), Vector((.10, -1, .34)).normalized()), (Vector((X * .36, 0, 0)), Vector((1, -.22, .22)).normalized())
    c, c2, f = srgb(crust), srgb(crust2), srgb(fresh)

    def paint(planes):
        def g(p, n):
            for co, no in planes:
                if abs((p - co).dot(no)) < .0015 and n.dot(no) > .97: return f, .10, 1., 1.
            t = .5 + .20 * fbm(p * 11 / max(size), 5)
            return mixc(c, c2, t), .80 - .1 * t, 0.
        return g
    for kind in ('solid', 'slab'):
        bm = bmesh.new(); bm.from_mesh(o.data); k = 1 if kind == 'solid' else -1
        slice_(bm, *side); slice_(bm, front[0], front[1] * k)
        q = body(bm); keep(item, q, paint([side, (front[0], front[1] * k)]), kind); q.data.set_sharp_from_angle(angle=math.radians(48))
    bpy.data.objects.remove(o)


soft('Li', (.33, .25, .20), 0x4a4744, 0x68635e, 0xdedbd3, 3)
soft('Na', (.35, .30, .27), 0xb7b1a5, 0xddd8cb, 0xece6dc, 11)

# ———————————————————————————————— beryllium: beads and thin plates of white metal (Debray)
wh, gr = srgb(0xdcdcd8), srgb(0xa9abaa)
def berpaint(p, n):
    t = .5 + .9 * fbm(p * 60, 4)
    return mixc(gr, wh, t), .30 + .25 * (1 - t), 1.
for i in range(17):
    bm = bmesh.new(); plate = i in (5, 9, 14); r = .030 + .022 * R.random() ** 2
    if plate:
        bmesh.ops.create_cone(bm, segments=7, radius1=.058, radius2=.055, depth=.010, cap_ends=True); bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=4, use_grid_fill=True)
        bmesh.ops.triangulate(bm, faces=bm.faces)
    else: bmesh.ops.create_icosphere(bm, subdivisions=4, radius=r)
    o = body(bm)
    for v in o.data.vertices: v.co = v.co * (1 + .22 * fbm(v.co * 24 + Vector((i * 3.3, 0, 1)), 4)) + (Vector((0, 0, .5 * v.co.x ** 2 / .058)) if plate else Vector())
    a = i * 2.39996; q = .030 * math.sqrt(i + .3) * (1.25 if i > 11 else 1)
    place(o, (q * math.cos(a) * 1.25, q * math.sin(a), .034 + (.045 if i < 4 else 0)), (R.gauss(0, 14), R.gauss(0, 14), R.random() * 360))
    keep('Be', o, berpaint)

# ———————————————————————————————— boron: a heap of brown powder; small crystals that sparkle in it
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=130, y_segments=130, size=.21)
o = body(bm)
for v in o.data.vertices:
    r = v.co.xy.length / (.185 * (1 + .14 * N(Vector((v.co.x * 8, v.co.y * 8, 4)))))
    h = max(0, 1 - r) ** .82 * .125
    v.co.z = h + (.007 * fbm(v.co * 34, 5) + .004 * N(v.co * 160)) * min(1, h * 40) - .004
bm = bmesh.new(); bm.from_mesh(o.data)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.001], context='VERTS'); bm.to_mesh(o.data); bm.free()
b1, b2 = srgb(0x23150e), srgb(0x4d3020)
keep('B', o, lambda p, n: (mixc(b1, b2, .5 + fbm(p * 45, 5)), .97, 0.))
for i in range(26):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=8, radius1=.012, radius2=.012, depth=.007, cap_ends=True)
    bmesh.ops.bevel(bm, geom=bm.edges[:], offset=.003, segments=1, affect='EDGES')
    o = body(bm); s = .7 + 1.1 * R.random()
    o.data.transform(Matrix.Scale(s, 4))
    a, r = R.random() * math.tau, .06 + .15 * R.random()
    place(o, (r * math.cos(a), r * math.sin(a), max(.004, (1 - r / .185) * .115 + .004)), (R.random() * 180, R.random() * 180, 0))
    c = srgb(R.choice((0x5a3018, 0x7a5424, 0x4a2a18)))
    keep('B', o, lambda p, n, c=c: (c, .08, .25), smooth=False)

# ———————————————————————————————— graphite: a slippery lump split along its leaves, and flakes come off it; a crumb of charcoal beside it (it glows in the page)
def leafy(size, seed, cuts):
    r = random.Random(seed); o = dense(body(cube(size, 1)), min(size) / 26); apply(o, 'SMOOTH', factor=.6, iterations=6)
    for v in o.data.vertices: v.co += v.co.normalized() * .030 * fbm(v.co * 9 + Vector((seed, 0, 0)), 3)
    bm = bmesh.new(); bm.from_mesh(o.data)
    for k in range(cuts):                                              # most breaks run with the leaves, a few across
        n = Vector((r.gauss(0, .16), r.gauss(0, .16), 1 if k % 2 else -1)) if k < cuts * .5 else Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, .35)))
        n.normalize(); slice_(bm, Vector([a * b * .5 for a, b in zip(n, size)]) * (.66 + .24 * r.random()), n)
    q = body(bm); bpy.data.objects.remove(o); dense(q, min(size) / 40); apply(q, 'SMOOTH', factor=.3, iterations=1)
    for v in q.data.vertices:                                          # broad waves of the leaf, and its edges
        p = v.co; v.co += Vector((0, 0, .0045 * fbm(Vector((p.x * 16, p.y * 16, 3 + seed)), 3))) + Vector((p.x, p.y, 0)) * (.060 * N(Vector((p.x * 5, p.y * 5, p.z * 62))) + .035 * N(Vector((p.x * 14, p.y * 14, p.z * 130))))
    return q
g1, g2 = srgb(0x585f6a), srgb(0xaab2be)
graph = lambda p, n: (mixc(g1, g2, .30 + .45 * fbm(Vector((p.x * 16, p.y * 16, p.z * 90)), 4) + .40 * abs(n.z) ** 3), .40 + .20 * abs(N(Vector((p.x * 24, p.y * 24, p.z * 120)))), .55)
keep('C', leafy((.30, .23, .17), 4, 9), graph)
for i, (at, rot, sz) in enumerate((((-.17, -.10, -.066), (4, 0, 30), (.12, .09, .016)), ((.10, -.16, -.068), (-3, 5, 80), (.09, .07, .012)), ((.18, -.05, -.070), (0, 3, 10), (.06, .05, .010)))):
    keep('C', place(leafy(sz, 20 + i, 3), at, rot), graph)
def lump(r, seed, scale=(1, 1, 1), amp=.35, sub=5):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=sub, radius=r); bmesh.ops.scale(bm, vec=scale, verts=bm.verts)
    o = body(bm)
    for v in o.data.vertices: v.co *= 1 + amp * fbm(v.co / r * .9 + Vector((seed, 0, 0)), 4)
    return o
k1, k2 = srgb(0x0c0b0b), srgb(0x2a2624)
keep('ember', lump(.055, 5, (1.4, .9, .8)), lambda p, n: (mixc(k1, k2, .5 + fbm(p * 70, 4)), .85, 0.))

# ———————————————————————————————— fluor-spar: cubes grown through one another (the element itself no one has seen)
GROWN = [(.17, (0, 0, .085), (0, 0, 18), 0x4b2f96), (.12, (.105, .035, .055), (8, 14, 40), 0x5c3fae), (.10, (-.095, .055, .048), (-10, 6, -12), 0x2f7f78), (.075, (.03, -.115, .036), (4, -9, 62), 0x6a4ab8), (.055, (-.06, -.09, .027), (0, 0, 30), 0x4a8f88)]
for k in range(16):                                    # and the small ones that sit on the large
    a, q = k * 2.4 + .4, .06 + .10 * R.random(); GROWN.append((.022 + .030 * R.random(), (q * math.cos(a), q * math.sin(a), .012 + (.13 * R.random() if q < .10 else .02)), (R.gauss(0, 16), R.gauss(0, 16), R.random() * 90), R.choice((0x4b2f96, 0x5c3fae, 0x35807a, 0x7a62ad))))
for i, (s, at, rot, c) in enumerate(GROWN):
    o = body(cube((s, s, s), 0)); apply(o, 'BEVEL', width=s * .014, segments=1); apply(o, 'SUBSURF', subdivision_type='SIMPLE', levels=3, render_levels=3)
    for v in o.data.vertices:
        q = v.co / s                                                    # steps of growth on the faces
        d = max(range(3), key=lambda k: abs(q[k])); t = max(abs(q[k]) for k in range(3) if k != d)
        v.co[d] *= 1 - .012 * (1 if N(Vector((q.x * 4, q.y * 4, q.z * 4 + i))) > .1 else 0)
    place(o, at, rot); col = srgb(c)
    keep('F', o, lambda p, n, c=col: ([x * (.62 + .9 * abs(math.sin(p.z * 95 + p.x * 40 + 2 * N(p * 14)))) for x in c], .09, 0.), 'crystal')

# ———————————————————————————————— magnesium: a short bar and a curl of ribbon
o = body(cube((.42, .105, .105), 0)); apply(o, 'BEVEL', width=.014, segments=3); dense(o, .005)
for v in o.data.vertices: v.co += v.co.normalized() * (.004 * fbm(v.co * 22, 4))
m1, m2 = srgb(0xb9bbbd), srgb(0x7f8386)
mgp = lambda p, n: (mixc(m1, m2, .5 + fbm(p * 26, 5)), .38 + .2 * abs(N(p * 40)), 1.)
keep('Mg', place(o, (-.02, .05, .054), (0, 0, 12)), mgp)
v, f, L = [], [], 260
for i in range(L):
    t = i / (L - 1); a = t * math.tau * 3.1; r = .055 + .075 * t
    x, y = .07 + r * math.cos(a) + .16 * max(0, t - .85) / .15, -.13 + r * math.sin(a); tilt = .25 * math.sin(a * .5)
    for z in (0, .034): v.append((x + tilt * (z - .017), y, z + .006 + .05 * t * abs(math.sin(a * .5))))
    if i: f.append((2 * i - 2, 2 * i, 2 * i + 1, 2 * i - 1))
m = bpy.data.meshes.new('r'); m.from_pydata(v, [], f); o = bpy.data.objects.new('r', m); bpy.context.scene.collection.objects.link(o)
apply(o, 'SOLIDIFY', thickness=.0022); keep('Mg', o, mgp)

# ———————————————————————————————— aluminium: a small cast ingot
bm = cube((.34, .20, .15), 0)
for q in bm.verts:
    if q.co.z > 0: q.co.x *= .84; q.co.y *= .72
o = body(bm); apply(o, 'BEVEL', width=.018, segments=4); dense(o, .0046)
for q in o.data.vertices:
    if q.co.z > .05: q.co.z += .006 * fbm(q.co * 12, 3) - .006 * math.exp(-(q.co.y / .035) ** 2)       # it sank as it cooled
    q.co += q.co.normalized() * .0022 * fbm(q.co * 60, 4)
a1, a2 = srgb(0xe2e4e6), srgb(0xb4b8bc)
keep('Al', place(o, (0, 0, .075), (0, 0, -14)), lambda p, n: (mixc(a1, a2, .4 + .9 * fbm(p * 20, 5)), .30 + .18 * abs(N(p * 34)), 1.))

# ———————————————————————————————— silicon: a grown cluster, flat bright faces, blue-grey
def crystal(size, seed, faces=16):
    r = random.Random(seed); bm = cube(size, 0)
    for _ in range(faces):
        n = Vector((r.gauss(0, 1), r.gauss(0, 1), r.gauss(0, 1))).normalized()
        slice_(bm, Vector([a * b * .5 for a, b in zip(n, size)]) * (.72 + .22 * r.random()), n)
    return body(bm)
s1, s2 = srgb(0x8d959f), srgb(0xd2d8de)
for i, (s, at, rot) in enumerate([((.20, .17, .22), (0, 0, .10), (12, 0, 20)), ((.15, .13, .17), (.11, .05, .07), (0, 30, 80)), ((.13, .15, .13), (-.10, .04, .06), (40, 0, 10)), ((.10, .10, .12), (.02, -.12, .045), (0, 50, 30)), ((.08, .07, .08), (.13, -.08, .035), (0, 0, 0))]):
    o = crystal(s, 40 + i)
    t0 = [R.random() for _ in range(64)]
    keep('Si', place(o, at, rot), lambda p, n, t=t0: (mixc(s1, s2, t[int((n.x * 3 + n.y * 5 + n.z * 7 + 20) * 2) % 64] * .9 + .2 * N(p * 50)), .12 + .16 * t[int((n.x * 5 + n.y * 3 + n.z * 11 + 20) * 2) % 64], .30), smooth=False)

# ———————————————————————————————— phosphorus: waxy sticks (they lie in a jar of water the page draws)
w1, w2 = srgb(0xe6dcae), srgb(0xc9b878)
for i, (x, lean) in enumerate(((-.056, 5), (.056, -6), (.0, 3))):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=40, radius1=.052, radius2=.050, depth=.235 - .02 * i, cap_ends=True)
    o = body(bm); apply(o, 'BEVEL', width=.006, segments=2); dense(o, .0042)
    for v in o.data.vertices: v.co += Vector((v.co.x, v.co.y, 0)) * .10 * fbm(v.co * 11 + Vector((i, 0, 0)), 4)
    keep('P', place(o, (x, .062 if i == 2 else -.034, .13 - .01 * i), (3 * i, lean, i * 50)), lambda p, n: (mixc(w1, w2, .4 + fbm(p * 13, 4)), .34, 0.), 'wax')

# ———————————————————————————————— sulphur: blunt pyramids grown on one another
y1, y2 = srgb(0xe8c41c), srgb(0xc79a12)
for i, (s, at, rot) in enumerate([(.15, (0, 0, .12), (14, 8, 0)), (.115, (.11, .05, .085), (-22, 34, 50)), (.10, (-.11, .03, .075), (30, -28, 15)), (.085, (.02, -.12, .06), (-34, 10, 80)), (.07, (-.07, -.10, .045), (12, 40, 0)), (.06, (.13, -.07, .04), (0, 60, 20)), (.055, (-.02, .12, .05), (50, 0, 0))]):
    bm = bmesh.new()
    top, base = [Vector((0, 0, h * s * 1.25)) for h in (1, -1)], [Vector((x * s, y * s * .82, 0)) for x, y in ((1, 0), (0, 1), (-1, 0), (0, -1))]
    V = [bm.verts.new(p) for p in base + top]
    for k in range(4):
        bm.faces.new((V[k], V[(k + 1) % 4], V[4])); bm.faces.new((V[(k + 1) % 4], V[k], V[5]))
    for h in (1, -1): slice_(bm, Vector((0, 0, h * s * .86)), Vector((0, 0, h)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    o = body(bm); apply(o, 'BEVEL', width=s * .025, segments=2); apply(o, 'SUBSURF', subdivision_type='SIMPLE', levels=3, render_levels=3)
    for v in o.data.vertices: v.co += v.co.normalized() * .0016 * fbm(v.co * 80, 3)
    keep('S', place(o, at, rot), lambda p, n: (mixc(y1, y2, .4 + .8 * fbm(p * 24, 4)), .28, 0.), 'wax')

# ———————————————————————————————— to size: the whole of each item is its gram-atom, and it stands on the cloth
by = {}
for p in PARTS: by.setdefault(p[0], []).append(p)
report = {}
for item, ps in by.items():
    if item in VOLUME:
        v = sum(volume(p[1]) for p in ps)
        k = (VOLUME[item] / 1000 / v) ** (1 / 3)                       # 1 cm³ is .001 of a cube of the page's unit (10 cm)
        for p in ps: p[1].data.transform(Matrix.Scale(k, 4))
        report[item] = round(sum(volume(p[1]) for p in ps) * 1000, 2)
        for p in ps:                                                   # the paint was told in the old size
            p[2] = (lambda f, k: lambda q, n: f(q / k, n))(p[2], k)
    lo = min(v.co.z for p in ps for v in p[1].data.vertices)
    for p in ps:
        p[1].data.transform(Matrix.Translation((0, 0, -lo)))
        p[2] = (lambda f, d: lambda q, n: f(q + Vector((0, 0, d)), n))(p[2], lo)
print(report)
FEW = {'Be': 8000, 'B': 12000, 'C': 13000, 'ember': 1200, 'F': 9000, 'Mg': 6000, 'Al': 8000, 'P': 8000, 'S': 10000, 'Li': 9000, 'Na': 9500}
for item, ps in by.items():
    n = sum(len(p[1].data.vertices) for p in ps)
    if item in FEW and n > FEW[item]:
        for p in ps:
            sharp = p[3] in ('solid', 'slab') and item in ('Li', 'Na'); apply(p[1], 'DECIMATE', ratio=FEW[item] / n)
            if sharp: p[1].data.set_sharp_from_angle(angle=math.radians(48))

# ———————————————————————————————— hollows: rays from every corner, in its own company
from mathutils.bvhtree import BVHTree
RAYS = []
for i in range(40):
    z = (i + .5) / 40; a = i * 2.39996; RAYS.append(Vector((math.sqrt(1 - z * z) * math.cos(a), math.sqrt(1 - z * z) * math.sin(a), z)))
blob, out = bytearray(), []
for item, ps in by.items():
    for kind in ('solid', 'slab', 'crystal', 'wax'):
        vs, fs = [], []                                                # what is cut off lies apart: neither shades the other
        for p in [p for p in ps if (p[3] == 'slab') == (kind == 'slab')]:
            b = len(vs); vs += [v.co.copy() for v in p[1].data.vertices]; fs += [tuple(b + i for i in q.vertices) for q in p[1].data.polygons]
        if not vs: continue
        tree = BVHTree.FromPolygons(vs, fs)
        P, Nn, C, I = [], [], [], []
        for p in [p for p in ps if p[3] == kind]:
            m = p[1].data; m.calc_loop_triangles(); seen = {}
            for t in m.loop_triangles:
                for li in t.loops:
                    vi = m.loops[li].vertex_index; n = m.corner_normals[li].vector
                    key = (vi, round(n.x, 2), round(n.y, 2), round(n.z, 2))
                    if key not in seen:
                        co = m.vertices[vi].co; q = n.to_track_quat('Z', 'Y'); far = 0
                        for r in RAYS:
                            d = q @ r
                            if d.z < 0 and co.z / -d.z < .25 * 1.0: far += .8; continue      # the cloth below
                            if tree.ray_cast(co + n * .0012, d, .16)[0]: far += 1
                        ao = 1 - far / len(RAYS); c, ro, me, *cut = p[2](co, n)
                        seen[key] = len(P); P.append((co.x, co.z, -co.y)); Nn.append((n.x, n.z, -n.y))
                        C.append([max(0, min(1, x)) ** (1 / 2.2) * 255 for x in c] + [ao * 255, max(0, min(1, ro)) * 255, max(0, min(1, me)) * 255, 255 * (cut[0] if cut else 0)])
                    I.append(seen[key])
        if not P: continue
        P, Nn, C, I = np.array(P, 'f4'), np.array(Nn, 'f4'), np.array(C).round().clip(0, 255).astype('u1'), np.array(I, 'u2'); assert len(P) < 65536
        lo, size = P.min(0), P.max(0) - P.min(0)
        e = {'item': item, 'kind': kind, 'min': lo.round(5).tolist(), 'size': size.round(5).tolist(), 'vertices': len(P), 'indices': len(I)}
        for name, a in (('position', ((P - lo) / np.maximum(size, 1e-6) * 65535).round().astype('u2')),
                        ('normal', (Nn * 127).round().astype('i1')), ('paint', C), ('index', I)):
            while len(blob) % 4: blob.append(0)
            e[name] = len(blob); blob.extend(a.tobytes())
        out.append(e)
json.dump({'parts': out, 'volume': report}, open(f'{W}/things.json', 'w'))
open(f'{W}/things.bin', 'wb').write(blob)
print(len(out), 'parts', len(blob) // 1024, 'KB', {e['item'] + ':' + e['kind']: e['vertices'] for e in out})
