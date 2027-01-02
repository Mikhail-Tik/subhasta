"""The chemist's table at night, 1869: the set of the alkali metals' scene (Blender as a Python module: pip install bpy).
Metres, z up, y away from the viewer, the dish at the origin. The page raises the same set in three.js: x, z, -y.
   python3 room.py still OUT.png [--p] [--spp 96] [--size 1440x810]     the whole picture, for the eye
   python3 room.py plates OUT                                          what the page takes: see plates()"""
import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Matrix, Vector, noise

TMP = '/tmp/a'
R = random.Random(1869)
PI = math.pi
C = bpy.context
DISH = dict(r=.095, wall=.0036, floor=.0052, h=.060, water=.0385, bend=.012)
LAMP = Vector((.138, .245, 0))
FLAME = Vector((.138, .245, .166))
EYE, AT = (-.012, -.212, .130), (.026, .0, .0885)
EYE_P, AT_P = (-.078, -.262, .146), (.010, -.020, .100)
# the seat over the tile, where the piece is cut; the way from it to the dish is one step forward
CUT, CUT_AT = (-.016, -.272, .092), (-.010, -.160, .0165)
CUT_P, CUT_AT_P = (-.040, -.300, .112), (-.010, -.160, .0220)
VIEWS = dict(l=dict(dish=(EYE, AT, 34 * 1.12, 2.08, 1240), cut=(CUT, (-.007, -.100, .0265), 50, 1.36, 2100)),
             p=dict(dish=(EYE_P, AT_P, 46 * 1.08, .78, 1540), cut=(CUT_P, (-.010, -.120, .0400), 58, .80, 1900)))
SODIUM = Vector((-.004, -.030, .083))


def lin(h):
    return tuple((x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4) for x in (((h >> s) & 255) / 255 for s in (16, 8, 0))) + (1.,)


def mat(name, color=0x808080, rough=.5, metal=0., spec=.5, coat=0., bump=0., bumpsize=200., trans=0., ior=1.5, emit=None, power=0., mottled=0., cr=.05):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    p = n['Principled BSDF']
    p.inputs['Base Color'].default_value = lin(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    p.inputs['Specular IOR Level'].default_value = spec
    p.inputs['IOR'].default_value = ior
    p.inputs['Transmission Weight'].default_value = trans
    p.inputs['Coat Weight'].default_value = coat
    p.inputs['Coat Roughness'].default_value = cr
    if emit:
        p.inputs['Emission Color'].default_value = lin(emit)
        p.inputs['Emission Strength'].default_value = power
    if bump or mottled:
        tc = n.new('ShaderNodeTexCoord'); t = n.new('ShaderNodeTexNoise')
        t.inputs['Scale'].default_value = bumpsize; t.inputs['Detail'].default_value = 6
        l.new(tc.outputs['Object'], t.inputs['Vector'])
        if bump:
            b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = bump; b.inputs['Distance'].default_value = .001
            l.new(t.outputs['Fac'], b.inputs['Height']); l.new(b.outputs['Normal'], p.inputs['Normal'])
        if mottled:
            r = n.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = .3; r.inputs['From Max'].default_value = .7
            r.inputs['To Min'].default_value = max(0, rough - mottled); r.inputs['To Max'].default_value = min(1, rough + mottled)
            l.new(t.outputs['Fac'], r.inputs['Value']); l.new(r.outputs['Result'], p.inputs['Roughness'])
    return m


def picture(name, file, rough, size, coat=0., height=None, turn=0.):
    """a flat thing with a picture: laid by the object's own x, y"""
    m = mat(name, rough=rough, coat=coat, cr=.12)
    n, l = m.node_tree.nodes, m.node_tree.links
    p = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (1 / size[0], 1 / size[1], 1); mp.inputs['Location'].default_value = (.5, .5, 0)
    l.new(tc.outputs['Object'], mp.inputs['Vector'])
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(file)
    l.new(mp.outputs['Vector'], im.inputs['Vector']); l.new(im.outputs['Color'], p.inputs['Base Color'])
    if height:
        ih = n.new('ShaderNodeTexImage'); ih.image = bpy.data.images.load(height); ih.image.colorspace_settings.name = 'Non-Color'
        l.new(mp.outputs['Vector'], ih.inputs['Vector'])
        b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .5; b.inputs['Distance'].default_value = .0004
        l.new(ih.outputs['Color'], b.inputs['Height']); l.new(b.outputs['Normal'], p.inputs['Normal'])
        # pores drink the oil: they do not shine
        mr = n.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = .1; mr.inputs['From Max'].default_value = .5
        mr.inputs['To Min'].default_value = .75; mr.inputs['To Max'].default_value = rough
        l.new(ih.outputs['Color'], mr.inputs['Value']); l.new(mr.outputs['Result'], p.inputs['Roughness'])
    return m


def obj(name, me, m, group='set', smooth=True):
    if smooth:
        me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    if m:
        me.materials.append(m)
    c = bpy.data.collections.get(group) or bpy.data.collections.new(group)
    if c.name not in C.scene.collection.children:
        C.scene.collection.children.link(c)
    c.objects.link(o)
    return o


def raw(name, v, f, m, group='set', smooth=True):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], f); me.validate()
    return obj(name, me, m, group, smooth)


def turned(name, profile, m, at=(0, 0, 0), steps=128, group='set', round_=0):
    """a turned thing: profile of (radius, height); round_ smooths the corners by cutting them n times"""
    pts = [Vector(p) for p in profile]
    for _ in range(round_):
        q = [pts[0]]
        for a, b in zip(pts, pts[1:]):
            q += [a.lerp(b, .25), a.lerp(b, .75)]
        pts = q + [pts[-1]]
    v, f = [], []
    for r, z in pts:
        v += [(r * math.cos(2 * PI * i / steps), r * math.sin(2 * PI * i / steps), z) for i in range(steps)]
    for j in range(len(pts) - 1):
        for i in range(steps):
            k = (i + 1) % steps
            f.append((j * steps + i, j * steps + k, (j + 1) * steps + k, (j + 1) * steps + i))
    o = raw(name, v, f, m, group)
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-6); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(o.data); bm.free()
    o.location = at
    return o


def box(name, size, at, m, turn=0., bevel=.0015, group='set', tilt=0.):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=size, verts=bm.verts)
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges, offset=bevel, segments=2, affect='EDGES', profile=.6)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = obj(name, me, m, group, False)
    o.location = at; o.rotation_euler = (tilt, 0, turn)
    return o


def sweep(name, pts, m, half, thick, side, group='set', edge=.35):
    """a strip along pts: half widths and thicknesses at each point, `side` the direction of its width"""
    v, f, n = [], [], 16
    side = Vector(side).normalized()
    for i, p in enumerate(pts):
        a = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        s = (side - a * side.dot(a)).normalized(); u = a.cross(s)
        for k in range(n):
            t = 2 * PI * k / n; c, q = math.cos(t), math.sin(t)
            c, q = math.copysign(abs(c) ** edge, c), math.copysign(abs(q) ** edge, q)
            v.append(p + s * c * half[i] + u * q * thick[i])
    for i in range(len(pts) - 1):
        for k in range(n):
            j = (k + 1) % n
            f.append((i * n + k, i * n + j, (i + 1) * n + j, (i + 1) * n + k))
    f += [tuple(range(n))[::-1], tuple(range((len(pts) - 1) * n, len(pts) * n))]
    return raw(name, v, f, m, group)


# ------------------------------------------------------------------ finishes
wood = picture('wood', TMP + '/wood.png', .34, (.48, .24), coat=.25, height=TMP + '/wood-h.png')
brass = mat('brass', 0xc08a3e, .27, 1., mottled=.13, bump=.08, bumpsize=240)
oldbrass = mat('oldbrass', 0x7a5227, .42, 1., mottled=.16, bump=.15, bumpsize=160)
steel = mat('steel', 0xb9bcc0, .20, 1., mottled=.05, bump=.02, bumpsize=900)
glass = mat('glass', 0xf4fbf8, 0., trans=1., ior=1.5)
amberglass = mat('amber', 0x6b2f0c, .02, trans=1., ior=1.5)
darkwood = mat('darkwood', 0x2b1710, .42, coat=.2, bump=.2, bumpsize=60)
cork = mat('cork', 0x9a7148, .85, bump=.8, bumpsize=420)
leather = mat('leather', 0x3b1f17, .5, bump=.5, bumpsize=500)
leather2 = mat('leather2', 0x22282a, .5, bump=.5, bumpsize=500)
paper = mat('paper', 0xd9c9a4, .85)
iron = mat('iron', 0x1f1c1c, .4, 1., mottled=.15, bump=.2, bumpsize=300)


def shadowless(m, keep=.9):
    """glass lets the lamp through: clear for the rays that ask about shadow"""
    n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); p = n['Principled BSDF']
    mx = n.new('ShaderNodeMixShader'); t = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath')
    t.inputs[0].default_value = (keep, keep, keep, 1)
    l.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); l.new(p.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])


for g in (glass, amberglass):
    shadowless(g, .9 if g is glass else .35)


# ------------------------------------------------------------------ the set
def table():
    o = box('table', (1.9, 1.24, .04), (0, .02, -.02), wood, bevel=.004)
    return o


def lamp(at):
    g = 'lamp'
    turned('foot', [(0, 0), (.058, 0), (.060, .003), (.058, .008), (.050, .011), (.047, .017), (.034, .022), (.019, .030), (.013, .041), (.015, .047), (.012, .052), (.012, .056)], brass, at, group=g, round_=2)
    turned('font', [(.010, .055), (.022, .057), (.040, .066), (.048, .079), (.048, .092), (.040, .104), (.026, .111), (.021, .113)], oldbrass, at, group=g, round_=2)
    turned('band', [(.0485, .083), (.0500, .084), (.0500, .088), (.0485, .089)], brass, at, group=g, round_=1)
    turned('collar', [(.020, .112), (.0225, .113), (.0225, .121), (.018, .122), (.018, .126), (.030, .130), (.031, .133), (.029, .135), (.0145, .137), (.011, .144), (.0095, .146), (.004, .1465)], brass, at, group=g, round_=1)
    for i in range(28):      # the pierced gallery that feeds the flame
        a = 2 * PI * i / 28
        box('tooth%d' % i, (.0011, .0032, .010), at + Vector((.0297 * math.cos(a), .0297 * math.sin(a), .1395)), brass, a, .0004, g)
    sweep('spindle', [at + Vector((0, -.018, .118)), at + Vector((0, -.040, .118))], brass, [.0014] * 2, [.0014] * 2, (1, 0, 0), g, 1)
    w = turned('wheel', [(0, -.002), (.0085, -.002), (.0092, -.0012), (.0092, .0012), (.0085, .002), (0, .002)], brass, at + Vector((0, -.041, .118)), group=g)
    w.rotation_euler = (PI / 2, 0, 0)
    c = [(.0262, .137), (.0268, .150), (.0282, .160), (.0286, .170), (.0270, .184), (.0225, .200), (.0190, .218), (.0180, .240), (.0176, .300), (.0176, .372)]
    inner = [(r - .0011, z) for r, z in c]
    ch = turned('chimney', c + [(.0170, .3735)] + inner[::-1] + [c[0]], glass, at, group=g, round_=2)
    f = mat('flame', emit=0xffb45a, power=1.)
    n, l = f.node_tree.nodes, f.node_tree.links
    # blue foot, white heart, orange lip
    tc = n.new('ShaderNodeTexCoord'); sx = n.new('ShaderNodeSeparateXYZ'); rm = n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], sx.inputs[0]); l.new(sx.outputs['Z'], rm.inputs[0]); l.new(rm.outputs[0], n['Principled BSDF'].inputs['Emission Color'])
    e = rm.color_ramp.elements
    e[0].color = (.10, .12, .3, 1); e[1].position = 1.; e[1].color = (1., .32, .05, 1)
    for p, col in ((.12, (.7, .3, .1, 1)), (.3, (1., .60, .23, 1)), (.7, (1., .56, .20, 1))):
        q = e.new(p); q.color = col
    # the eye sees a flame, the room gets a lamp's worth of light
    lp = n.new('ShaderNodeLightPath'); mr = n.new('ShaderNodeMapRange'); mr.inputs['To Min'].default_value = FIRE; mr.inputs['To Max'].default_value = 9.
    mx = n.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(lp.outputs['Is Transmission Ray'], mx.inputs[1])
    l.new(mx.outputs[0], mr.inputs['Value']); l.new(mr.outputs['Result'], n['Principled BSDF'].inputs['Emission Strength'])
    v, ff, N, M = [], [], 40, 48
    for j in range(M + 1):
        t = j / M; r = .0085 * (t * 3.2) ** .55 * max(0, 1 - t) ** .72 * 1.12 + 1e-5
        for i in range(N):
            a = 2 * PI * i / N
            v.append((r * math.cos(a), .42 * r * math.sin(a), .1455 + .036 * t))
    for j in range(M):
        for i in range(N):
            k = (i + 1) % N
            ff.append((j * N + i, j * N + k, (j + 1) * N + k, (j + 1) * N + i))
    o = raw('flamebody', v, ff, f, g); o.location = at
    o.visible_shadow = False
    return o


FIRE = 420.


def label(text, sub, file, size=(520, 300), one=False):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', size, (214, 198, 158)); d = ImageDraw.Draw(im)
    rr = random.Random(text)
    for _ in range(5000):
        a, b = rr.randrange(size[0]), rr.randrange(size[1]); k = rr.randrange(-14, 10)
        d.point((a, b), tuple(max(0, min(255, c + k)) for c in (214, 198, 158)))
    for o, w in ((10, 5), (22, 2)):
        d.rectangle((o, o, size[0] - o, size[1] - o), outline=(70, 45, 30), width=w)
    F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../node_modules/@fontsource/cormorant-garamond/files/')
    import io
    from fontTools.ttLib import TTFont
    def font(px, it=False):
        t = TTFont(F + 'cormorant-garamond-latin-600-%s.woff2' % ('italic' if it else 'normal')); t.flavor = None
        b = io.BytesIO(); t.save(b); b.seek(0); return ImageFont.truetype(b, px)
    if one:
        d.text((size[0] / 2, size[1] * .5), text, font=font(int(size[1] * .42), True), fill=(52, 32, 22), anchor='mm')
        im = im.point(lambda c: int(c * .80)); im.save(file); return file
    d.text((size[0] / 2, size[1] * .42), text, font=font(int(size[1] * .40)), fill=(45, 28, 20), anchor='mm')
    d.text((size[0] / 2, size[1] * .74), sub, font=font(int(size[1] * .19), True), fill=(80, 54, 38), anchor='mm')
    im.save(file); return file


def written(text, size, at, group):
    f = label(text, '', TMP + '/tag-%s.png' % text.replace(' ', ''), (400, 230), one=True)
    m = picture('tag', f, .85, size); m.node_tree.nodes['Mapping'].inputs['Rotation'].default_value = (0, 0, 0)
    w, h = size[0] / 2, size[1] / 2
    o = raw('tag', [(-w, -h, 0), (w, -h, 0), (w, h, 0), (-w, h, 0)], [(0, 1, 2, 3)], m, group, False)
    o.location = at; o.rotation_euler = (PI / 2, 0, 0)


# what stands in the jar: a metal is a word on the label, the colour of its old skin and whether it sinks in its oil
METALS = {
    'natriy': dict(word='NATRIUM', sub='sub oleo', skin=0x9c9a94, rough=.55, metal=.5, floats=False),
    'litiy': dict(word='LITHIUM', sub='sub oleo', skin=0x565a63, rough=.45, metal=.60, floats=True),
    'kalij': dict(word='KALIUM', sub='sub oleo', skin=0x777d88, rough=.39, metal=.63, floats=False),
}
METAL = METALS['natriy']


def jar(at, r, h, name, sub, contents=True, group='jar', turn=0.):
    p = [(0, 0), (r * .97, 0), (r, .003), (r, h * .74), (r * .93, h * .84), (r * .64, h * .92), (r * .62, h * .97), (r * .74, h * .985), (r * .74, h), (r * .52, h)]
    q = [(r * .50, h * .93), (r * .80, h * .83), (r * .90, h * .73), (r * .90, .008), (r * .82, .005), (0, .005)]
    turned('jarglass', p + q, glass, at, 96, group, 1)
    turned('stopper', [(0, h * .94), (r * .485, h * .94), (r * .50, h * 1.0), (r * .50, h * 1.015), (r * .8, h * 1.03), (r * .82, h * 1.07), (r * .78, h * 1.10), (0, h * 1.11)], glass, at, 64, group, 1)
    if contents:
        oil = mat('oil', 0xf0c878, 0., trans=1., ior=1.44); shadowless(oil, .8)
        turned('oilbody', [(0, .0053), (r * .815, .0053), (r * .895, .0082), (r * .895, h * .60), (0, h * .60)], oil, at, 96, group)
        dull = mat('dull', METAL['skin'], METAL['rough'], METAL['metal'], bump=.7, bumpsize=300, mottled=.2)
        for i in range(7):
            o = lump('piece%d' % i, Vector((.017, .013, .012)) * R.uniform(.8, 1.1), dull, 40 + i, group, sub=4)
            a = 2.4 * i; k = r * (.42 if i % 3 else .1)
            o.location = Vector(at) + Vector((k * math.cos(a), k * math.sin(a), .015 + .0125 * (i // 3) + R.uniform(0, .002)))
            if METAL['floats']:
                # lighter than the oil: they crowd under its skin and stand a little out of it
                o.location.z = at[2] + h * .60 - .0015 - .0115 * (i // 3) + R.uniform(0, .002)
            o.rotation_euler = [R.uniform(-3, 3) for _ in range(3)]
    f = label(name, sub, TMP + '/label-%s.png' % name)
    m = mat('label' + name, rough=.8); n, l = m.node_tree.nodes, m.node_tree.links
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(f); uv = n.new('ShaderNodeUVMap')
    l.new(uv.outputs[0], im.inputs[0]); l.new(im.outputs[0], n['Principled BSDF'].inputs['Base Color'])
    N, w, lo, hi = 24, 1.28, h * .24, h * .60
    v, ff, uvs = [], [], []
    for i in range(N + 1):
        a = -PI / 2 + turn + w * (i / N - .5) * 1.25
        for z, t in ((lo, 0), (hi, 1)):
            v.append(((r + .0003) * math.cos(a), (r + .0003) * math.sin(a), z)); uvs.append((i / N, t))
    for i in range(N):
        ff.append((2 * i, 2 * i + 2, 2 * i + 3, 2 * i + 1))
    o = raw('label', v, ff, m, group); lay = o.data.uv_layers.new(name='UVMap')
    for lp in o.data.loops:
        lay.data[lp.index].uv = uvs[lp.vertex_index]
    o.location = at


def lump(name, size, m, seed, group='sodium', sub=6, cuts=()):
    """a piece of soft metal: once cut from a stick, pressed, dented, crusted"""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=2.)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges, cuts=2 ** sub - 1, use_grid_fill=True)
    off = Vector((seed * 3.1, -seed * 1.7, seed * .9))
    for v in bm.verts:
        p = v.co.copy()
        # a cube with worn edges
        q = p.normalized() * 1.28
        k = max(abs(p.x), abs(p.y), abs(p.z)); e = sorted(abs(c) for c in p)[1]
        p = p.lerp(q, .16 + .34 * max(0, e - .72) / .28)
        n1 = noise.noise(p * .9 + off); n2 = noise.noise(p * 2.3 + off); n3 = noise.noise(p * 6. + off); n4 = noise.noise(p * 17. + off)
        d = p.normalized()
        p += d * (.16 * n1 + .075 * n2 + .022 * n3 + .007 * n4)
        v.co = Vector((p.x * size.x, p.y * size.y, p.z * size.z)) * .5
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    return obj(name, me, m, group)


def dish():
    d = DISH; r, w, h, b = d['r'], d['wall'], d['h'], d['bend']
    out = [(0, 0), (r - b, 0)] + [(r - b + b * math.sin(a), b - b * math.cos(a)) for a in [PI / 2 * i / 10 for i in range(1, 11)]]
    out += [(r, h * .80), (r + .0004, h * .92)]
    rim = [(r + .0012 - .0031 + .0031 * math.cos(a), h + .0031 * math.sin(a)) for a in [-PI * .3 + PI * 1.35 * i / 14 for i in range(15)]]
    ir, ib, fz = r - w, b - w * .6, d['floor']
    inn = [(ir, h * .90)] + [(ir - ib + ib * math.cos(a), fz + ib - ib * math.sin(a)) for a in [PI / 2 * i / 10 for i in range(11)]] + [(0, fz)]
    g = mat('dishglass', 0xeef8f3, 0., trans=1., ior=1.51); shadowless(g, .88)
    turned('dish', out + rim + inn, g, steps=256, group='dish')
    water = mat('water', 0xf6fbfb, 0., trans=1., ior=1.333); shadowless(water, .93)
    # the water overlaps the glass by a hair: no film of air between them
    e = .0002; ir2 = ir + e
    prof = [(0, fz - e)] + [(ir2 - ib + ib * math.cos(a), fz - e + ib - ib * math.sin(a)) for a in [PI / 2 * i / 10 for i in range(10, -1, -1)]]
    z = d['water']; prof += [(ir2, z + .0022), (ir2 - .0008, z + .0011), (ir2 - .002, z + .0004), (ir2 - .0045, z)]
    prof += [(ir2 * k, z) for k in (.9, .75, .6, .45, .3, .15, .0001)]
    turned('water', prof, water, steps=256, group='dish')


def tweezers(tip, back, group='tweezers', gap=.0065):
    """steel, sprung at the far end; the tips bite the piece from two sides"""
    ax = (back - tip).normalized(); side = ax.cross(Vector((0, 0, 1))).normalized(); up = side.cross(ax)
    L = .125; N = 40
    for s in (-1, 1):
        pts, half, th = [], [], []
        for i in range(N + 1):
            t = i / N
            bow = gap + .0052 * math.sin(PI * min(1, t * 1.02)) ** .8 * (1 if t < .5 else 1)
            bow = bow * (1 - max(0, (t - .62) / .38) ** 1.6) + .0006
            pts.append(tip + ax * (L * t - .004) + side * s * bow)
            half.append(.0012 + .0036 * min(1, t / .38) ** 1.25); th.append(.00042 + .00035 * min(1, t / .1))
        sweep('arm%d' % s, pts, steel, half, th, up, group, .5)
        for k in range(7):       # the ribs of the bite
            p = tip + ax * (-.003 + .00105 * k) + side * s * (gap - .00055)
            sweep('rib%d%d' % (s, k), [p - up * .0011, p + up * .0011], steel, [.00022] * 2, [.0002] * 2, ax, group, 1)


def back():
    """the bookcase behind, and what the lamp finds there"""
    g = 'back'
    box('wall', (3, .04, 2), (0, .86, .7), darkwood, group=g)
    for z in (.02, .30, .56, .83):
        box('shelf%.2f' % z, (2.4, .26, .022), (0, .72, z), darkwood, group=g)
    for x in (-.86, -.30, .26, .82):
        box('post%.2f' % x, (.026, .27, 1.2), (x, .72, .5), darkwood, group=g)
    rr = random.Random(12); k_ = 0
    for z in (.031, .311, .571):
        x = -.84
        while x < .82:
            if min(abs(x - q) for q in (-.86, -.30, .26, .82)) < .035:
                x += .035; continue
            if rr.random() < .55:
                w, h, d = rr.uniform(.018, .042), rr.uniform(.16, .225), rr.uniform(.12, .16)
                b = box('book', (w, d, h), (x, .66 + rr.uniform(0, .012) + d / 2 - .06, z + h / 2), rr.choice((leather, leather2, leather)), group=g, bevel=.003)
                for k in (.16, .30, .72, .86):
                    box('gilt', (w * 1.01, .003, .0022), (x, b.location.y - d / 2 - .0002, z + h * k), brass, bevel=0, group=g)
                x += w + .002
            else:
                r, h = rr.uniform(.021, .031), rr.uniform(.09, .14)
                pr = [(0, 0), (r, 0), (r, h * .66), (r * .5, h * .80), (r * .42, h * .82), (r * .42, h * .93), (r * .55, h * .94), (r * .55, h * .97), (r * .38, h * .97)]
                m = rr.choice((amberglass, amberglass, glass, iron))
                turned('bottle', pr, m, (x + r, .655, z), 48, g, 1)
                turned('cork', [(0, h * .9), (r * .37, h * .9), (r * .4, h * 1.04), (0, h * 1.05)], cork, (x + r, .655, z), 24, g)
                written(('Kalium', 'Lithium', 'Calcaria', 'Aqua', 'Alumen', 'Sal com.', 'Magnes.', 'Barium')[k_ % 8], (r * 1.25, h * .24), (x + r, .655 - r - .0005, z + h * .36), g); k_ += 1
                x += 2 * r + .012


def tile():
    white = mat('porcelain', 0xd9d8d0, .16, coat=.8, cr=.03)
    n, l = white.node_tree.nodes, white.node_tree.links; p = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); wob = n.new('ShaderNodeTexNoise'); wob.inputs['Scale'].default_value = 60
    add = n.new('ShaderNodeVectorMath'); add.operation = 'MULTIPLY_ADD'; add.inputs[1].default_value = (.012, .012, .012)
    vo = n.new('ShaderNodeTexVoronoi'); vo.feature = 'DISTANCE_TO_EDGE'; vo.inputs['Scale'].default_value = 210
    l.new(tc.outputs['Object'], wob.inputs['Vector']); l.new(wob.outputs['Color'], add.inputs[0]); l.new(tc.outputs['Object'], add.inputs[2]); l.new(add.outputs[0], vo.inputs['Vector'])
    line = n.new('ShaderNodeMapRange'); line.inputs['From Max'].default_value = .016; line.inputs['To Min'].default_value = .55; l.new(vo.outputs['Distance'], line.inputs['Value'])
    st = n.new('ShaderNodeTexNoise'); st.inputs['Scale'].default_value = 26; st.inputs['Detail'].default_value = 8; l.new(tc.outputs['Object'], st.inputs['Vector'])
    ramp = n.new('ShaderNodeValToRGB'); ramp.color_ramp.elements[0].position = .42; ramp.color_ramp.elements[0].color = lin(0xb9ab8e); ramp.color_ramp.elements[1].position = .62; ramp.color_ramp.elements[1].color = lin(0xd9d8d0)
    l.new(st.outputs['Fac'], ramp.inputs[0]); mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.inputs['A'].default_value = lin(0x9c8c70)
    l.new(line.outputs[0], mx.inputs['Factor']); l.new(ramp.outputs[0], mx.inputs['B']); l.new(mx.outputs['Result'], p.inputs['Base Color'])
    o = box('tile', (.118, .074, .006), (-.012, -.165, .0031), white, -.05, .0018, 'tile')
    return o


def light():
    w = C.scene.world or bpy.data.worlds.new('w'); C.scene.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.030, .040, .062, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .10
    # two tall windows behind the left shoulder: a blue northern evening in the mirror of the cut
    sky = mat('sky', emit=0xa4c0e8, power=6.5)
    for k, (cx, cy) in enumerate(((-1.18, -1.34), (-1.62, -.52))):
        d = Vector((-cx, -cy, 0)).normalized(); s = Vector((-d.y, d.x, 0)); a = math.atan2(d.y, d.x)
        for i in range(2):
            for j in range(4):
                p = Vector((cx, cy, .22 + .27 * j)) + s * (.29 * (i - .5))
                box('pane', (.005, .26, .24), p, sky, a, bevel=0, group='window')
    # a candle at the right shoulder keeps the near side out of the dark
    c = bpy.data.lights.new('candle', 'AREA'); c.energy = 4.6; c.size = .22; c.color = (1., .62, .30)
    o = bpy.data.objects.new('candle', c); C.scene.collection.objects.link(o); o.location = (.52, -.55, .52)
    o.rotation_euler = (Vector((0, 0, .06)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    room = mat('room', 0x4a3a31, .9)
    plaster = mat('plaster', 0xcfc2ac, .9, emit=0xd8c4a6, power=.16)
    box('ceiling', (4, 4, .02), (0, -.4, 1.7), plaster, bevel=0, group='window'); box('behind', (4, .02, 3), (0, -2.3, .6), room, bevel=0, group='window')
    box('right', (.02, 4, 3), (1.7, -.4, .6), room, bevel=0, group='window'); box('left', (.02, 4, 3), (-2.1, -.4, .6), room, bevel=0, group='window')


def sodium():
    crust = mat('sodium', 0xb9b6b0, .38, .85, bump=.55, bumpsize=420, mottled=.2, coat=1., cr=.03)
    fresh = mat('fresh', 0xe9e6e2, .09, 1.)
    n, l = fresh.node_tree.nodes, fresh.node_tree.links
    # the knife's own strokes
    tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (900, 900, 26); t = n.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 3
    b = n.new('ShaderNodeBump'); b.inputs['Strength'].default_value = .10; b.inputs['Distance'].default_value = .0004
    l.new(tc.outputs['Object'], mp.inputs[0]); l.new(mp.outputs[0], t.inputs['Vector']); l.new(t.outputs['Fac'], b.inputs['Height']); l.new(b.outputs[0], n['Principled BSDF'].inputs['Normal'])
    o = lump('sodium', Vector((.021, .0165, .0155)), crust, 3)
    o.data.materials.append(fresh)
    bm = bmesh.new(); bm.from_mesh(o.data)
    no = Vector((-.33, -.90, .27)).normalized()
    g = bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=no * .0046, plane_no=no, clear_outer=True)
    cut = [e for e in g['geom_cut'] if isinstance(e, bmesh.types.BMEdge)]
    f = bmesh.ops.contextual_create(bm, geom=cut)['faces']
    for q in f:
        q.material_index = 1; q.smooth = False
    bm.to_mesh(o.data); bm.free()
    o.location = SODIUM; o.rotation_euler = (.0, -.12, .10)
    oil = mat('drop', 0xfbe7b4, 0., trans=1., ior=1.45); shadowless(oil, .9)
    return o


def build(hero=True):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    table(); back(); lamp(LAMP); light(); tile()
    jar(Vector((-.125, .185, 0)), .031, .098, METAL['word'], METAL['sub'], turn=.16)
    dish()
    if hero:
        sodium()
        tweezers(SODIUM + Vector((-.007, .004, .0045)), SODIUM + Vector((-.060, .028, .075)))


def upper():
    """the ring of glass over the water, for the mirror's own picture"""
    d = DISH; r, w, h, z = d['r'], d['wall'], d['h'], d['water']
    rim = [(r + .0012 - .0031 + .0031 * math.cos(a), h + .0031 * math.sin(a)) for a in [-PI * .3 + PI * 1.35 * i / 14 for i in range(15)]]
    turned('ring', [(r - w, z), (r, z), (r, h * .8), (r + .0004, h * .92)] + rim + [(r - w, h * .9), (r - w, z)], bpy.data.materials['dishglass'], steps=256, group='ring')


def still_water():
    """for the page: the surface seen by the eye only bends the light, its mirror comes separately and moves"""
    m = bpy.data.materials['water']; n, l = m.node_tree.nodes, m.node_tree.links
    out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); was = out.inputs[0].links[0].from_socket
    r = n.new('ShaderNodeBsdfRefraction'); r.inputs['IOR'].default_value = 1.333; r.inputs['Roughness'].default_value = 0; r.inputs['Color'].default_value = (.93, .97, .97, 1)
    mx = n.new('ShaderNodeMixShader'); lp = n.new('ShaderNodeLightPath')
    l.new(lp.outputs['Is Camera Ray'], mx.inputs[0]); l.new(was, mx.inputs[1]); l.new(r.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])


def seen(names):
    """only these groups before the eye; the rest go on throwing shadows and reflections"""
    for c in bpy.data.collections:
        for o in c.objects:
            o.visible_camera = c.name in names
    for o in bpy.data.collections['ring'].objects:
        o.hide_render = 'ring' not in names
    bpy.data.objects['flamebody'].visible_shadow = False


def shoot(file, size, spp, alpha=False, border=None):
    s = C.scene; engine(size, spp)
    s.render.film_transparent = alpha; s.cycles.film_transparent_glass = False
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'
    s.render.use_border = bool(border); s.render.use_crop_to_border = bool(border)
    if border:
        s.render.border_min_x, s.render.border_min_y, s.render.border_max_x, s.render.border_max_y = border
    s.render.filepath = file
    bpy.ops.render.render(write_still=True)


def bounds(group, cam, aspect):
    """the group's box in the picture, 0..1 from the lower left, with a little air"""
    from bpy_extras.object_utils import world_to_camera_view
    C.view_layer.update(); xs, ys = [], []
    for o in bpy.data.collections[group].objects:
        for c in o.bound_box:
            p = world_to_camera_view(C.scene, cam, o.matrix_world @ Vector(c)); xs.append(p.x); ys.append(p.y)
    cl = lambda v: max(0., min(1., v))
    return (cl(min(xs) - .006), cl(min(ys) - .006), cl(max(xs) + .006), cl(max(ys) + .006))


def plates(out, only, scale, spp):
    import json
    import os
    build(False); upper(); still_water()
    os.makedirs(out, exist_ok=True)
    book = {}
    for way, v in VIEWS.items():
        for name in ('dish', 'cut'):
            eye, at, fov, aspect, px = v[name]
            half = math.tan(math.radians(fov / 2))
            size = (int(px * aspect * scale) // 2 * 2, int(px * scale) // 2 * 2)
            cam = camera(eye, at, math.degrees(2 * math.atan(half)))
            C.scene.render.resolution_x, C.scene.render.resolution_y = size
            jobs = [('back', ('set', 'back', 'tile'), None), ('lamp', ('lamp',), 'lamp'), ('jar', ('jar',), 'jar'), ('dish', ('dish',), 'dish')]
            for job, groups, crop in jobs:
                key = '%s-%s-%s' % (way, name, job)
                border = bounds(crop, cam, aspect) if crop else None
                book[key] = dict(eye=eye, at=at, half=half, aspect=aspect, rect=border or (0, 0, 1, 1))
                if (only and key not in only) or (border and (border[2] - border[0] < .02 or border[3] - border[1] < .02)):
                    continue
                seen(groups); shoot('%s/%s.exr' % (out, key), size, spp if job != 'back' else int(spp * .75), bool(crop), border)
            if name == 'dish':
                key = '%s-mirror' % way; m = 2 * DISH['water']
                low = camera((eye[0], eye[1], m - eye[2]), (at[0], at[1], m - at[2]), math.degrees(2 * math.atan(half)))
                book[key] = dict(eye=tuple(low.location), at=(at[0], at[1], m - at[2]), half=half, aspect=aspect, rect=(0, 0, 1, 1))
                if not only or key in only:
                    seen(('back', 'lamp', 'jar', 'ring')); shoot('%s/%s.exr' % (out, key), size, spp)
    for name, at in (('dish', SODIUM), ('cut', Vector((-.012, -.165, .024)))):
        key = 'air-' + name; book[key] = dict(eye=tuple(at))
        if only and key not in only:
            continue
        c = camera(at, at + Vector((0, 1, 0)), 50); c.data.type = 'PANO'; c.data.panorama_type = 'EQUIRECTANGULAR'
        seen([g.name for g in bpy.data.collections if g.name != 'ring'])
        shoot('%s/%s.exr' % (out, key), (1024, 512), spp)
    json.dump(book, open(out + '/plates.json', 'w'), indent=1)


def engine(size, spp):
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'
    s.cycles.samples = spp; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .02
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'
    s.cycles.max_bounces = 14; s.cycles.transmission_bounces = 12; s.cycles.glossy_bounces = 5; s.cycles.diffuse_bounces = 3
    s.cycles.sample_clamp_indirect = 4; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = True; s.cycles.blur_glossy = .3
    s.render.resolution_x, s.render.resolution_y = size; s.render.resolution_percentage = 100
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.view_settings.exposure = 0


def camera(eye, at, vfov):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); C.scene.collection.objects.link(o); C.scene.camera = o
    c.sensor_fit = 'VERTICAL'; c.angle = math.radians(vfov); c.clip_start = .005
    o.location = eye; o.rotation_euler = (Vector(at) - Vector(eye)).to_track_quat('-Z', 'Y').to_euler()
    return o


if __name__ == '__main__':
    a = sys.argv; opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    METAL = METALS[opt('--metal', 'natriy')]
    if a[1] == 'plates':
        plates(a[2], [k for k in opt('--only', '').split(',') if k], float(opt('--scale', 1)), int(opt('--spp', 160)))
    if a[1] == 'still':
        build()
        p = '--p' in a
        size = tuple(int(x) for x in opt('--size', '390x844' if p else '1440x810').split('x'))
        engine(size, int(opt('--spp', 96)))
        if '--cut' in a:
            camera(*VIEWS['p' if p else 'l']['cut'][:3])
        elif p:
            camera(EYE_P, AT_P, 46)
        else:
            camera(EYE, AT, 34)
        C.scene.render.filepath = a[2]
        bpy.ops.render.render(write_still=True)
