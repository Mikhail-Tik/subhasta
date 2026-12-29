"""The one who sleeps, seen by the one he dreams he is: a picture with clear air round it. Bowed head on folded arms, no face to be seen.
python sleeper.py <work dir> [width] [samples] -> sleeper.png. Metres, z up; the dreamer stands at the origin and looks along +y."""
import math
import random
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise
W, WIDE, SPP = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 1400, int(sys.argv[3]) if len(sys.argv) > 3 else 96
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
srgb = lambda h: tuple((((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)) + (1,)
D = .86                                       # how far his arms lie from the dreamer


def balls(name, chain, res=.010):
    """a body out of soft balls along lines: (a, b, r at a, r at b)"""
    mb = bpy.data.metaballs.new(name); mb.resolution = res; mb.threshold = .32
    for a, b, ra, rb in chain:
        a, b = Vector(a), Vector(b); n = max(2, int((b - a).length / .018))
        for i in range(n + 1):
            t = i / n; e = mb.elements.new(); e.co = a.lerp(b, t); e.radius = (ra + (rb - ra) * t) * 1.38
    o = bpy.data.objects.new(name, mb); sc.collection.objects.link(o)
    d = bpy.context.evaluated_depsgraph_get(); d.update()
    m = bpy.data.meshes.new_from_object(o.evaluated_get(d)); bpy.data.objects.remove(o)
    o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); m.shade_smooth(); return o


def mat(name, colour, rough, sheen=0., sss=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour); b.inputs['Roughness'].default_value = rough
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Tint'].default_value = srgb(0xffd9a8)
    if sss: b.inputs['Subsurface Weight'].default_value = sss
    return m


# arms folded on the desk, elbows out, the coat's back rising behind them
arms = balls('arms', [((-.30, D + .16, .055), (.20, D + .02, .046), .062, .050), ((.31, D + .14, .056), (-.03, D + .055, .062), .064, .046),
                      ((-.30, D + .16, .058), (-.21, D + .36, .20), .066, .085), ((.31, D + .14, .058), (.215, D + .36, .20), .068, .087)])
back = balls('back', [((-.17, D + .38, .23), (.17, D + .38, .23), .105, .105), ((-.13, D + .52, .20), (.13, D + .52, .20), .16, .16), ((-.10, D + .66, .10), (.10, D + .66, .10), .18, .18), ((0, D + .28, .17), (0, D + .40, .23), .070, .10)], .014)
coat = mat('coat', 0x2b2320, .92, .55)
for o in (arms, back):                         # cloth: long folds that run across where an arm bends, small ones between
    m = o.modifiers.new('s', 'SUBSURF'); m.levels = m.render_levels = 1
    d = bpy.context.evaluated_depsgraph_get(); d.update(); o.data = bpy.data.meshes.new_from_object(o.evaluated_get(d)); o.modifiers.clear()
    no = [v.normal.copy() for v in o.data.vertices]
    for v, n in zip(o.data.vertices, no):
        p = v.co; w = 1 - abs(noise.noise(Vector((p.x * 9 + p.y * 7, p.y * 15 - p.x * 5, p.z * 11))) * 2)
        q = 1 - abs(noise.noise(Vector((p.x * 24, p.y * 24, p.z * 24 + 5))) * 2)
        v.co += n * (.0085 * (w ** 2 - .4) + .0016 * (q ** 2 - .4))
    o.data.materials.append(coat); o.data.shade_smooth()
# the head lies on its side of the arms, the crown towards the dreamer
HEAD = Matrix.Translation((-.035, D + .145, .165)) @ Matrix.Rotation(math.radians(-12), 4, 'Y') @ Matrix.Rotation(math.radians(62), 4, 'X')
bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=40); head = bpy.context.object
head.data.transform(HEAD @ Matrix.Diagonal((.074, .096, .108, 1))); head.data.shade_smooth(); head.data.materials.append(mat('scalp', 0x3b2a20, .8))
# long hair: locks that grow from the crown, fall to the sides and lie on the sleeves
hm = bpy.data.materials.new('hair'); hm.use_nodes = True; t = hm.node_tree; h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
h.inputs['Color'].default_value = srgb(0x6b4a30); h.inputs['Roughness'].default_value = .34; h.inputs['Radial Roughness'].default_value = .5; [setattr(x, 'default_value', .22) for x in h.inputs if x.name == 'Random Color']
t.links.new(h.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
from mathutils.bvhtree import BVHTree
d = bpy.context.evaluated_depsgraph_get()
trees = [BVHTree.FromObject(o, d) for o in (arms, back)]
C = HEAD @ Vector((0, 0, 0)); inv = HEAD.inverted()


def out_of(p, gap):
    """never into the skull, the sleeves or the desk"""
    q = inv @ p; k = Vector((q.x / .074, q.y / .096, q.z / .108)).length
    if k < 1 + gap * 9: p = HEAD @ (q * ((1 + gap * 9) / max(k, 1e-4)))
    for tr in trees:
        co, n, _, dist = tr.find_nearest(p)
        if co is not None and (p - co).dot(n) < gap: p = co + n * gap
    p.z = max(p.z, .003 + gap); return p


locks, strands = [], []
for i in range(620):
    a, z = R.random() * math.tau, 1 - R.random() ** .8 * 1.25
    if z < -.35: continue
    s = math.sqrt(max(0, 1 - z * z)); v = Vector((s * math.cos(a) * .074, s * math.sin(a) * .096, z * .108))
    if v.y < -.062 and v.z < .02: continue                 # the forehead, turned down
    root = HEAD @ v; n = (HEAD.to_3x3() @ Vector((v.x / .074 ** 2, v.y / .096 ** 2, v.z / .108 ** 2))).normalized()
    side = max(-1, min(1, (v.x - .018 + R.gauss(0, .014)) / .030)); part = HEAD.to_3x3() @ Vector((side, .35, .25))
    way = (n * .5 + part * .75 + Vector((0, -.15, 0)) + Vector((R.gauss(0, .16), R.gauss(0, .16), R.gauss(0, .10)))).normalized()
    p, pts = root.copy(), [root.copy()]; L = .105 + .06 * R.random(); gap = .002 + .020 * R.random(); ph = R.random() * 6
    for k in range(18):
        way = (way + Vector((0, 0, -.30)) + .10 * Vector((math.sin(k * .7 + ph), math.cos(k * .6 + ph), 0))).normalized()
        q = out_of(p + way * L / 18, gap * min(1, k / 4)); way = (q - p).normalized() if (q - p).length > 1e-5 else way; p = q; pts.append(p.copy())
    locks.append((pts, R.random()))
for pts, tone in locks:
    wide = .0055 + .004 * R.random()
    for j in range(46):
        o1, o2 = R.gauss(0, 1), R.gauss(0, 1); f = R.random() * 6; cut = 18 - int(R.random() ** 2 * 6); fly = (R.random() < .07) * .010; out = []
        for k, p in enumerate(pts[:cut + 1]):
            u = k / 18; dirn = (pts[min(k + 1, 18)] - pts[max(k - 1, 0)]).normalized(); s1 = dirn.orthogonal().normalized(); s2 = dirn.cross(s1)
            w = wide * (.75 + .5 * math.sin(math.pi * min(1, u * 1.1))) * (1 - .55 * u) + fly * u
            out.append(p + s1 * (o1 * w + .0012 * math.sin(u * 9 + f)) + s2 * (o2 * w + .0012 * math.cos(u * 8 + f)))
        strands.append(out)
cu = bpy.data.curves.new('hair', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .000055; cu.bevel_resolution = 0
for s in strands:
    sp = cu.splines.new('POLY'); sp.points.add(len(s) - 1)
    sp.points.foreach_set('co', [c for p in s for c in (p.x, p.y, p.z, 1)]); sp.points.foreach_set('radius', [1.1 - .7 * i / len(s) for i in range(len(s))])
ho = bpy.data.objects.new('hair', cu); sc.collection.objects.link(ho); cu.materials.append(hm)
print('locks', len(locks), 'strands', len(strands))

# the desk only takes shade and gives a little green back
bpy.ops.mesh.primitive_plane_add(size=6); pl = bpy.context.object; pl.data.materials.append(mat('cloth', 0x1d3a28, .95)); pl.is_shadow_catcher = True


def light(kind, at, power, colour, size=.1, aim=(0, D + .15, .1)):
    l = bpy.data.lights.new(kind, kind); l.energy, l.color = power, colour
    if kind == 'AREA': l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new(kind, l); o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
light('POINT', (.40, .72, .33), 9.0, (1., .56, .24), .035)                    # the lamp of the page, at the same place
light('AREA', (-.2, -1.0, 1.1), 5.0, (.36, .52, 1.), 1.2)                     # the window behind the dreamer
light('AREA', (.3, 1.9, .9), 5.0, (1., .60, .32), .8)                        # the wall gives the lamp back
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .010, .012, 1)
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, 0, .10); cam.rotation_euler = (Vector((0, D + .2, .175)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(52)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = WIDE, WIDE // 2; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{W}/sleeper.png'
bpy.ops.render.render(write_still=True)
