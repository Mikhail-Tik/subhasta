"""The viewer's two arms, told from the wrist, and the ways the fingers close on things. python arms.py <work dir>
Writes arms.blend (bake.py live takes the meshes) and poses.json.

Hands: MakeHuman HM08 with a MakeHuman Skins 02 skin (CC0), the very hands of the courier (codex/astra-g1, courier/camp.glb).
Sleeves: shirt.py. The band is half an inch and closes with linked sleeve buttons through a worked hole at each end, as on the
linen shirt of 1740-1780 in the V&A (O13939); the seam is white on white, by hand: no line of stitches is seen from the eye."""
import json
import math
import os
import sys
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Quaternion, Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: F403

W = sys.argv[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(W, 'camp.glb'))
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
hand0 = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Hands'))
for o in list(bpy.data.objects):
    if o not in (rig, hand0):
        bpy.data.objects.remove(o)
imgs = {n: bpy.data.images.load(os.path.join(W, n + '.png')) for n in ('light', 'skinN')}
WR = {'L': Vector((.233, -.012, .81)), 'R': Vector((-.233, -.012, .81))}     # the wrists of the standing body
FING = ['d%d%d' % (i, j) for i in range(1, 6) for j in range(1, 4)]


def skin_finish():
    k = Nodes('skin', Roughness=.46)
    uv = k.n('UVMap', uv_map=hand0.data.uv_layers[0].name).outputs[0]
    t = k.n('TexImage', {'Vector': uv})
    t.image = imgs['light']
    pale = k.n('HueSaturation', {'Hue': .508, 'Saturation': .74, 'Value': .96, 'Color': t.outputs[0]}).outputs[0]
    c = k.mix(pale, srgb(0xfff0e6), 1., 'MULTIPLY')
    red = k.noise(k.pos(), 34, 4, .5)
    c = k.mix(c, srgb(0xe9a48e), k.ramp(red, (.46, 0.), (.72, .22)), 'MULTIPLY')
    soot = k.noise(k.pos(), 46, 9, .72, .6)     # a day by the coals
    c = k.mix(c, srgb(0x54392c), k.ramp(soot, (.56, 0.), (.74, .42)), 'MULTIPLY')
    k.colour(c)
    nm = k.n('TexImage', {'Vector': uv})
    nm.image = imgs['skinN']
    nm.image.colorspace_settings.name = 'Non-Color'
    nn = k.n('NormalMap', {'Color': nm.outputs[0], 'Strength': 1.1, })
    nn.uv_map = hand0.data.uv_layers[0].name
    k.t.links.new(nn.outputs[0], k.b.inputs['Normal'])
    return k.m


skin = skin_finish()


# ———————————————————————————————————————————————— poses: fifteen joints, radians about the standing body's axes (y up), order YXZ
def turn(name, rx, ry=0., rz=0.):
    pb = rig.pose.bones[name]
    ax = lambda v: Vector((v[0], -v[2], v[1]))
    q = Quaternion(ax((0, 1, 0)), ry) @ Quaternion(ax((1, 0, 0)), rx) @ Quaternion(ax((0, 0, 1)), rz)
    rest = pb.bone.matrix_local.to_quaternion()
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = rest.inverted() @ q @ rest


def table(side, curl, thumb, spread=(0, 0, 0, 0)):
    """the same closing for either hand"""
    s = -1 if side == 'R' else 1
    t = {}
    for j, (x, y, z) in enumerate(thumb):
        t['d1%d' % (j + 1)] = (x, s * y, -s * z)
    for i in range(2, 6):
        a, b, c = curl[i - 2]
        t['d%d1' % i], t['d%d2' % i], t['d%d3' % i] = (spread[i - 2], 0, -s * a), (0, 0, -s * b), (0, 0, -s * c)
    return t


def put(side, t):
    for k, v in t.items():
        turn(k + side, *v)
    bpy.context.view_layer.update()


def bone(name, end='tail'):
    return rig.matrix_world @ getattr(rig.pose.bones[name], end)


def pad(finger):
    """the middle of the last joint's soft side: where it touches what it holds"""
    return bone(finger, 'head').lerp(bone(finger), .62)


EASY = [.62, .80, .30, .46, -.06, .46, .20, .06, .20, .34, .0, .1, .02]     # forefinger 3, thumb 9, spread
OTHERS = {'pen': ((.74, .98, .42), (.80, 1.20, .62), (.80, 1.25, .7)), 'open': ((.55, .62, .30), (.62, .72, .36), (.66, .74, .40))}


def pinch(gap, rest='pen', easy=EASY):
    f = lambda q: table('L', (q[:3],) + OTHERS[rest], (q[3:6], q[6:9], q[9:12]), (q[12], 0, -.04, -.10))

    def miss(q):
        put('L', f(q))
        a, b = pad('d13L'), pad('d23L')
        da, db = (bone(f) - bone(f, 'head') for f in ('d13L', 'd23L'))
        return abs((a - b).length - gap) * 90 + max(0, .1 - da.normalized().dot(db.normalized())) * .8 + sum((x - y) ** 2 for x, y in zip(q, easy)) * .16
    q = list(easy)
    best, step = miss(q), .22
    while step > .012:
        moved = False
        for i in range(len(q)):
            for s in (step, -step):
                t = q[:i] + [q[i] + s] + q[i + 1:]
                m = miss(t)
                if m < best - 1e-5:
                    q, best, moved = t, m, True
                    break
        if not moved:
            step *= .55
    print('pinch', gap, round((pad('d13L') - pad('d23L')).length, 4))
    return f(q)


page = lambda p, side: [round(c, 5) for c in ((p - WR[side]).x, (p - WR[side]).z, -(p - WR[side]).y)]
way = lambda d: Vector((d.x, d.z, -d.y))
POSES = {'L': {}, 'R': {}}


def keep(name, t, frame=None):
    """t: the left hand's table. frame(side) gives origin and the thing's own x and y, in the body's axes"""
    for side in 'LR':
        m = t if side == 'L' else {k: (v[0], -v[1], -v[2]) for k, v in t.items()}
        put(side, m)
        e = {'turns': [[round(x, 4) for x in m[k]] for k in FING]}
        if frame:
            o, x, y = frame(side)
            y = way(y).normalized()
            x = way(x)
            x = (x - y * x.dot(y)).normalized()
            z = x.cross(y)
            q = Matrix((x, y, z)).transposed().to_quaternion()
            e['at'] = page(o, side)
            e['turn'] = [round(c, 5) for c in (q.x, q.y, q.z, q.w)]
        POSES[side][name] = e


def held(side):
    """what is pinched: its far end rests on the web of the thumb, its sides under the two pads"""
    a, b = pad('d13' + side), pad('d23' + side)
    web = bone('d11' + side).lerp(bone('d21' + side, 'head'), .55)
    s = 1 if side == 'L' else -1
    return a.lerp(b, .5), (b - a) * s, web - a.lerp(b, .5)


keep('pinch', pinch(.0185), held)            # tweezers, the spoon's handle
keep('weight', pinch(.0265), held)           # a brass weight
keep('rim', pinch(.0170, 'open'), held)      # the rim of a dish
keep('rest', table('L', ((.24, .34, .16), (.30, .42, .20), (.36, .48, .24), (.42, .50, .26)), ((.16, 0, .10), (.12, .04, .12), (.16, 0, .06)), (.02, 0, -.03, -.07)))
keep('reach', table('L', ((.16, .24, .10), (.22, .34, .16), (.30, .42, .22), (.38, .50, .26)), ((.30, 0, .30), (.12, .04, .12), (.10, 0, .04)), (.03, 0, -.04, -.10)))
keep('round', table('L', ((.50, .58, .34), (.54, .62, .36), (.58, .66, .38), (.62, .66, .40)), ((.46, 0, .40), (.16, .04, .16), (.20, 0, .10)), (.10, .02, -.08, -.18)),
     lambda side: (WR[side] + Vector(((-1 if side == 'L' else 1) * .062, -.006, -.088)), Vector((0, 1, 0)), Vector(((1 if side == 'L' else -1), 0, .15))))
SL = math.radians(27)                        # the tongs' bars cross the palm on the slant
keep('tongs', table('L', ((.55, .62, .30), (.92, 1.18, .62), (1.02, 1.28, .66), (1.10, 1.25, .62)), ((.18, -.02, .26), (.22, -.06, .10), (.30, .05, .05)), (-.05, 0, .04, .08)),
     lambda side: (WR[side] + Vector(((-1 if side == 'L' else 1) * .024, 0, -.083)), Vector((-1, 0, 0)), Vector((0, math.sin(SL), math.cos(SL)))))
JOINTS = {side: [page(rig.matrix_world @ rig.data.bones[k + side].head_local, side) for k in FING] for side in 'LR'}
json.dump({'fingers': FING, 'joints': JOINTS, 'poses': POSES}, open(f'{W}/poses.json', 'w'))
for pb in rig.pose.bones:
    pb.rotation_quaternion = (1, 0, 0, 0)
bpy.context.view_layer.update()

# ———————————————————————————————————————————————— meshes, about the wrist, z still up the arm
for side in 'LR':
    s = 1 if side == 'L' else -1
    o = hand0.copy()
    o.data = hand0.data.copy()
    o.modifiers.clear()
    o.parent = None
    link(o, 'live')
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x * s < 0 or v.co.z > .848], context='VERTS')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)
    bm.to_mesh(o.data)
    bm.free()
    if 'custom_normal' in o.data.attributes:
        o.data.attributes.remove(o.data.attributes['custom_normal'])
    o.data.transform(Matrix.Translation(-WR[side]) @ o.matrix_world)
    o.matrix_world = Matrix()
    a = np.empty(len(o.data.loops) * 2, 'f4')
    o.data.uv_layers[0].data.foreach_get('uv', a)
    o.data.uv_layers.new(name='own').data.foreach_set('uv', a)
    o.data.materials.clear()
    o.data.materials.append(skin)
    o.data.shade_smooth()
    o.name = 'hand' + side
    o['item'] = 'hand' + side
bpy.data.objects.remove(hand0)

lawn = Nodes('lawn', Roughness=.9)
lawn.colour(lawn.mix(srgb(0xc2baa8), srgb(0xe4dece), lawn.ramp(lawn.noise(lawn.pos(), 40, 5, .6), (.35, 0.), (.6, 1.))))
lawn.bump(lawn.noise(lawn.pos(), 1200, 2, .5), .0002, .6)
lawn = lawn.m
silver = metal('silver', 0xc9c4b8, 0x8f8a7d, .3, 0x5b564b)


def grid_uv(o, n, rows):
    l = o.data.uv_layers.new(name='own').data
    for p in o.data.polygons:
        i, j = p.index % n, p.index // n
        for li, (a, b) in zip(p.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l[li].uv = ((i + a) / n, (j + b) / rows)


BAND = (.0225, .0355)                        # half an inch
for side, seed in (('R', 1), ('L', 5)):
    d = json.load(open(os.path.join(W, 'sleeve-%d.json' % seed)))
    n, r = d['n'], d['rows']
    q = np.array(d['v'])
    g = q.reshape(r + 1, n, 3)
    for k in range(3):
        m = (np.concatenate([g[:1], g[:-1]]) + np.concatenate([g[1:], g[-1:]])) / 2      # along the arm only: the pleats stay
        g += (m - g) * np.clip(.7 - np.arange(r + 1) / 45, .1, .6)[:, None, None]
    tuck = g[:, :, 2] < BAND[1] - .0005
    far = np.maximum(np.hypot(g[:, :, 0], g[:, :, 1]), 1e-6)
    k = np.where(tuck, np.minimum(1, .0338 / far), 1)
    g[:, :, 0] *= k
    g[:, :, 1] *= k
    # shirt.py lays the arm level, its top at +y; here the arm stands along z and the page rolls the sleeve so that +y is up
    o = mesh('sleeve' + side, [Vector(p) for p in q], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(r) for i in range(n)], lawn, 'live')
    grid_uv(o, n, r)
    o['item'] = 'sleeve' + side
    prof = [(.0318, BAND[0] + .004), (.0332, BAND[0] + .0002), (.0344, BAND[0]), (.0352, BAND[0] + .0012), (.0356, .029), (.0353, BAND[1] - .001), (.0342, BAND[1]), (.0330, BAND[1] - .0008)]
    N, v = 96, []
    for rr, z in prof:
        for i in range(N):
            a = math.tau * i / N
            k = 1 + .022 * math.cos(2 * a) + .006 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * 60 + seed)))
            v.append((rr * k * math.cos(a), rr * k * math.sin(a), z + .0006 * math.sin(3 * a + seed)))
    c = mesh('sleeve' + side, v, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(len(prof) - 1) for i in range(N)], lawn, 'live')
    grid_uv(c, N, len(prof) - 1)
    c['item'] = 'sleeve' + side
    # the two ends of the band meet edge to edge at the little finger's side, held by a pair of small buttons on one link
    a0 = math.radians(-35 if side == 'R' else 215)
    for da in (-.10, .10):
        a = a0 + da
        p = Vector((.0362 * math.cos(a), .0362 * math.sin(a), .029))
        b = lathe('sleeve' + side, rounded([(0, 0), (.0042, 0), (.0048, .0006), (.0040, .0016), (.0015, .0021), (0, .0022)]), silver, seg=24, kind='live')
        b.matrix_world = Matrix.Translation(p) @ Vector((math.cos(a), math.sin(a), 0)).to_track_quat('Z', 'Y').to_matrix().to_4x4()
        b['item'] = 'sleeve' + side
    slit = [Vector((.0357 * math.cos(a0), .0357 * math.sin(a0), z)) for z in (BAND[0] + .0004, .029, BAND[1] - .0004)]
    x = tube('sleeve' + side, slit, .00035, silver, 'live', 4, 2)
    x['item'] = 'sleeve' + side
for i, o in enumerate(o for o in bpy.data.objects if o.type == 'MESH'):
    a = o.data.attributes.new('lot', 'FLOAT', 'POINT')
    a.data.foreach_set('value', [(i * .618) % 1] * len(o.data.vertices))
bpy.data.objects.remove(rig)
bpy.ops.wm.save_as_mainfile(filepath=f'{W}/arms.blend', compress=True)
print('arms', [o.name for o in bpy.data.objects])
