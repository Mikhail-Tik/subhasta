"""Shared shapes and finishes for the Lomonosov bench (Blender 5.3 as a Python module: pip install bpy).
Metres, z up, y away from the viewer. Everything is seeded: the same script gives the same bench."""
import math
import random
import bpy
import bmesh
from mathutils import Matrix, Quaternion, Vector, noise

R = random.Random(1756)


def srgb(h):
    c = [((h >> s) & 255) / 255 for s in (16, 8, 0)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1.,)


def link(o, kind):
    c = bpy.data.collections.get(kind)
    if not c:
        c = bpy.data.collections.new(kind)
        bpy.context.scene.collection.children.link(c)
    for old in list(o.users_collection):
        old.objects.unlink(o)
    c.objects.link(o)
    return o


def mesh(name, verts, faces, mat, kind='still', smooth=True, uv=None):
    m = bpy.data.meshes.new(name)
    m.from_pydata([tuple(v) for v in verts], [], faces)
    m.validate()
    if smooth:
        m.shade_smooth()
    o = bpy.data.objects.new(name, m)
    if mat:
        m.materials.append(mat)
    if uv:
        layer = m.uv_layers.new(name='art')
        for p in m.polygons:
            for li in p.loop_indices:
                layer.data[li].uv = uv(m.vertices[m.loops[li].vertex_index].co)
    return link(o, kind)


def place(o, loc=(0, 0, 0), rot=(0, 0, 0), scale=1):
    o.location = loc
    o.rotation_euler = [math.radians(a) for a in rot]
    o.scale = (scale,) * 3 if isinstance(scale, (int, float)) else scale
    return o


def rough(o, amp, size, seed=0.):
    """hand work: nothing is quite true"""
    for v in o.data.vertices:
        p = v.co / size + Vector((seed, seed * 1.7, -seed))
        v.co += Vector((noise.noise(p), noise.noise(p + Vector((9, 0, 0))), noise.noise(p + Vector((0, 9, 0))))) * amp
    return o


def modifier(o, kind, **kw):
    m = o.modifiers.new(kind, kind)
    for k, v in kw.items():
        setattr(m, k, v)
    return m


def solid(o):
    """bake the modifiers into the mesh"""
    deps = bpy.context.evaluated_depsgraph_get()
    deps.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
    old = o.data
    o.modifiers.clear()
    o.data = me
    if old.users == 0:
        bpy.data.meshes.remove(old)
    return o


def box(name, size, loc, mat, rot=(0, 0, 0), bevel=.004, wear=0., cuts=0, kind='still', seg=2):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if cuts:
        bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=cuts, use_grid_fill=True)
    m = bpy.data.meshes.new(name)
    bm.to_mesh(m)
    bm.free()
    o = bpy.data.objects.new(name, m)
    m.materials.append(mat)
    link(o, kind)
    if bevel:
        modifier(o, 'BEVEL', width=bevel, segments=seg, limit_method='ANGLE', angle_limit=.7)
        solid(o)
    if wear:
        rough(o, wear, max(size) * .22, R.random() * 40)
    o.data.shade_smooth()
    modifier(o, 'WEIGHTED_NORMAL', keep_sharp=False)
    solid(o)
    return place(o, loc, rot)


def lathe(name, profile, mat, loc=(0, 0, 0), rot=(0, 0, 0), seg=64, wear=0., kind='still', scale=1, sub=0):
    v, f = [], []
    for r, z in profile:
        for i in range(seg):
            a = math.tau * i / seg
            v.append((max(r, 1e-5) * math.cos(a), max(r, 1e-5) * math.sin(a), z))
    for j in range(len(profile) - 1):
        for i in range(seg):
            a, b = j * seg + i, j * seg + (i + 1) % seg
            f.append((a, b, b + seg, a + seg))
    o = mesh(name, v, f, mat, kind)
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data)
    bm.free()
    if sub:
        modifier(o, 'SUBSURF', levels=sub, render_levels=sub)
        solid(o)
    if wear:
        rough(o, wear, max(p[0] for p in profile) * .9, R.random() * 30)
    o.data.shade_smooth()
    return place(o, loc, rot, scale)


def rounded(profile, n=5):
    """a turned profile with its corners eased (Chaikin)"""
    p = [Vector(q) for q in profile]
    for _ in range(n if n < 4 else 2):
        q = [p[0]]
        for a, b in zip(p, p[1:]):
            q += [a.lerp(b, .22), a.lerp(b, .78)]
        p = q + [p[-1]]
    return [tuple(q) for q in p]


def tube(name, pts, r, mat, kind='still', res=8, steps=10, taper=None, flat=1.):
    """a round (or flattened) bar along a smooth line"""
    P = [Vector(p) for p in pts]
    n = max(2, (len(P) - 1) * steps)
    line = []
    for k in range(n + 1):
        t = k / n * (len(P) - 1)
        i = min(int(t), len(P) - 2)
        u = t - i
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        line.append(.5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    v, f = [], []
    side = None
    for k, p in enumerate(line):
        d = (line[min(k + 1, n)] - line[max(k - 1, 0)]).normalized()
        if side is None:
            side = d.cross(Vector((0, 0, 1)))
            if side.length < .1:
                side = d.cross(Vector((0, 1, 0)))
        side = (side - d * side.dot(d)).normalized()
        up = side.cross(d)
        w = r * (taper(k / n) if taper else 1)
        for i in range(res):
            a = math.tau * i / res
            v.append(p + side * math.cos(a) * w + up * math.sin(a) * w * flat)
    for k in range(n):
        for i in range(res):
            a, b = k * res + i, k * res + (i + 1) % res
            f.append((a, b, b + res, a + res))
    f += [tuple(range(res))[::-1], tuple(range(n * res, n * res + res))]
    return mesh(name, v, f, mat, kind)


# ———————————————————————————————————————————————— finishes
class Nodes:
    def __init__(self, name, **bsdf):
        self.m = bpy.data.materials.new(name)
        self.m.use_nodes = True
        self.t = self.m.node_tree
        self.b = self.t.nodes['Principled BSDF']
        for k, v in bsdf.items():
            self.b.inputs[k.replace('_', ' ')].default_value = v
        self.m['rough'] = self.b.inputs['Roughness'].default_value
        self.m['metal'] = self.b.inputs['Metallic'].default_value

    def n(self, kind, inputs=None, **kw):
        x = self.t.nodes.new('ShaderNode' + kind)
        for k, v in kw.items():
            setattr(x, k, v)
        for k, v in (inputs or {}).items():
            s = x.inputs[k]
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, s)
            else:
                s.default_value = v
        return x

    def pos(self, scale=(1, 1, 1), rot=(0, 0, 0), space='Object'):
        c = self.n('TexCoord')
        lot = self.n('Attribute', attribute_name='lot')      # no two boards from one place in the tree
        far = self.n('VectorMath', {0: lot.outputs['Fac'], 1: (3.1, 7.7, 1.3)}, operation='MULTIPLY').outputs[0]
        far = self.n('VectorMath', {0: c.outputs[space], 1: far}, operation='ADD').outputs[0]
        return self.n('Mapping', {'Vector': far, 'Scale': scale, 'Rotation': rot}).outputs[0]

    def noise(self, vec, scale, detail=6, rough=.55, warp=0.):
        return self.n('TexNoise', {'Vector': vec, 'Scale': scale, 'Detail': detail, 'Roughness': rough, 'Distortion': warp}).outputs[0]

    def ramp(self, fac, *stops):
        r = self.n('ValToRGB', {'Fac': fac})
        e = r.color_ramp.elements
        while len(e) < len(stops):
            e.new(.5)
        for x, (p, c) in zip(e, stops):
            x.position = p
            x.color = srgb(c) if isinstance(c, int) else (c, c, c, 1)
        return r.outputs[0]

    def mix(self, a, b, fac, kind='MIX'):
        x = self.n('Mix', data_type='RGBA', blend_type=kind)
        for s, v in ((x.inputs[0], fac), (x.inputs[6], a), (x.inputs[7], b)):
            if isinstance(v, bpy.types.NodeSocket):
                self.t.links.new(v, s)
            else:
                s.default_value = v
        return x.outputs[2]

    def colour(self, c):
        self.t.links.new(c, self.b.inputs['Base Color'])

    def rough(self, r):
        self.t.links.new(r, self.b.inputs['Roughness'])

    def bump(self, h, dist=.001, strength=1.):
        old = self.b.inputs['Normal'].links
        x = self.n('Bump', {'Height': h, 'Distance': dist, 'Strength': strength})
        if old:
            self.t.links.new(old[0].from_socket, x.inputs['Normal'])
        self.t.links.new(x.outputs[0], self.b.inputs['Normal'])


def wood(name, dark, mid, light, along=(1, 1, 1), stain=0x2a1a10, gloss=.52, scale=1., worn=.5):
    """`along`: the grain runs where this is small"""
    k = Nodes(name, Roughness=gloss)
    g = k.pos(tuple(a * 26 * scale for a in along))
    rings = k.noise(g, 1.1, 3, .5, 1.6)
    fibre = k.noise(k.pos(tuple(a * 190 * scale for a in along)), 1., 4, .6)
    c = k.ramp(rings, (.28, dark), (.48, mid), (.68, light))
    c = k.mix(c, k.ramp(fibre, (.3, .45), (.62, 1.)), .55, 'MULTIPLY')
    blot = k.noise(k.pos(), 7., 7, .66, .4)
    c = k.mix(c, srgb(stain), k.ramp(blot, (.53, 0.), (.72, worn)))
    k.colour(c)
    k.bump(fibre, .0006, .7)
    k.bump(rings, .0008, .5)
    k.rough(k.ramp(blot, (.3, gloss + .18), (.7, gloss - .1)))
    return k.m


def metal(name, base, dull, gloss=.28, patina=None, bump=.0002):
    k = Nodes(name, Metallic=1., Roughness=gloss)
    a = k.noise(k.pos(), 38, 8, .65, .3)
    b = k.noise(k.pos(), 9, 5, .6)
    c = k.mix(srgb(base), srgb(dull), k.ramp(b, (.38, 0.), (.66, .85)))
    if patina:
        c = k.mix(c, srgb(patina), k.ramp(a, (.56, 0.), (.74, .8)))
    k.colour(c)
    k.rough(k.ramp(a, (.32, gloss * .75), (.7, min(1., gloss * 1.7))))
    k.bump(a, bump, .5)
    return k.m


def earthy(name, a, b, c, scale=14, gloss=.86, bump=.0012, spots=None):
    k = Nodes(name, Roughness=gloss)
    n = k.noise(k.pos(), scale, 9, .68, .5)
    f = k.noise(k.pos(), scale * 9, 5, .7)
    col = k.ramp(n, (.3, a), (.5, b), (.72, c))
    col = k.mix(col, k.ramp(f, (.32, .55), (.6, 1.)), .5, 'MULTIPLY')
    if spots:
        col = k.mix(col, srgb(spots), k.ramp(k.noise(k.pos(), scale * .45, 6, .7, 1.), (.55, 0.), (.68, .85)))
    k.colour(col)
    k.bump(f, bump * .4, .8)
    k.bump(n, bump, .8)
    return k.m


def glass(name, tint, density=30., gloss=.02, seeds=True):
    k = Nodes(name, Roughness=gloss, IOR=1.5)
    k.b.inputs['Transmission Weight'].default_value = 1.
    k.b.inputs['Base Color'].default_value = srgb(tint)
    if seeds:
        k.bump(k.noise(k.pos(), 11, 2, .5, .4), .0012, .35)
    k.m['tint'] = tint
    return k.m


def picture(name, image, gloss=.9, thin=0.):
    k = Nodes(name, Roughness=gloss)
    t = k.n('TexImage', {'Vector': k.n('UVMap', uv_map='art').outputs[0]})
    t.image = image
    k.colour(t.outputs[0])
    k.bump(k.noise(k.pos(), 60, 6, .6), .0004, .5)
    return k.m


def glow(name, core, edge, strength, scale=60):
    k = Nodes(name, Roughness=.95)
    n = k.noise(k.pos(), scale, 7, .62, .8)
    k.colour(k.ramp(n, (.4, 0x17120f), (.6, 0x55493f)))
    c = k.ramp(n, (.30, core), (.46, edge), (.55, 0xb02a02), (.64, 0x240300), (.72, 0x000000))
    k.t.links.new(c, k.b.inputs['Emission Color'])
    k.b.inputs['Emission Strength'].default_value = strength
    k.bump(n, .002, 1.)
    return k.m
