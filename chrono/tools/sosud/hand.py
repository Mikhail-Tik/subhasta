"""His right hand in a linen sleeve, standing still in the few holds the sealed vessel asks for. python3 hand.py <camp.glb> <work dir>
Writes hand.blend (one joined, posed pair hand-NAME, sleeve-NAME for every hold, told from the wrist) and hand.json: where the held thing stands.
Hand: MakeHuman HM08 with a MakeHuman Skins 02 skin (CC0), the courier's own. Sleeve and band: the laboratory's (tools/lomonosov/shirt.py, arms.py)."""
import io
import json
import math
import os
import struct
import sys
import bpy
import bmesh
import numpy as np
from PIL import Image
from mathutils import Matrix, Quaternion, Vector, noise
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '../lomonosov'))
from kit import *  # noqa: F403
GLB, W = sys.argv[1:3]
bpy.ops.wm.read_factory_settings(use_empty=True)
b = open(GLB, 'rb').read(); jn = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jn]); base = 20 + jn + 8
for name in ('light', 'skinN'):
    bv = j['bufferViews'][next(i for i in j['images'] if i['name'] == name)['bufferView']]; o = base + bv.get('byteOffset', 0)
    Image.open(io.BytesIO(b[o:o + bv['byteLength']])).convert('RGB').save(f'{W}/{name}.png')
bpy.ops.import_scene.gltf(filepath=GLB)
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); hand = next(o for o in bpy.data.objects if o.type == 'MESH' and o.name.startswith('Hands'))
for o in list(bpy.data.objects):
    if o not in (rig, hand): bpy.data.objects.remove(o)
rig.animation_data_clear()
for pb in rig.pose.bones: pb.matrix_basis.identity()
bpy.context.view_layer.update()
WR = Vector((-.233, -.012, .81)); FING = ['d%d%dR' % (i, k) for i in range(1, 6) for k in range(1, 4)]


def turn(name, rx, ry=0., rz=0.):
    pb = rig.pose.bones[name]; ax = lambda v: Vector((v[0], -v[2], v[1]))
    q = Quaternion(ax((0, 1, 0)), ry) @ Quaternion(ax((1, 0, 0)), rx) @ Quaternion(ax((0, 0, 1)), rz); r = pb.bone.matrix_local.to_quaternion()
    pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = r.inverted() @ q @ r


def put(q):
    """q: thumb 9, forefinger 3, middle 3, ring 3, little 3, spread 4; told for the left hand, mirrored here"""
    for i in range(3): x, y, z = q[3 * i:3 * i + 3]; turn(f'd1{i + 1}R', x, -y, z)
    for f in range(4):
        for k in range(3): turn(f'd{f + 2}{k + 1}R', 0 if k else q[21 + f], 0, q[9 + 3 * f + k])
    bpy.context.view_layer.update()


bone = lambda n, e='tail': rig.matrix_world @ getattr(rig.pose.bones[n], e)
def pad(f):
    """the soft side of the last joint: off the bone by half a finger, towards the palm"""
    a, c = bone(f, 'head'), bone(f); return a.lerp(c, .55)


def grip(r, easy, free, far=.0075):
    """a round stem of radius r between the thumb and the first two fingers; `free`: which numbers may move"""
    def miss(q):
        put(q); t, i, m = pad('d13R'), pad('d23R'), pad('d33R'); mid = (i + m) / 2; u = mid - t; want = 2 * (r + far)
        fingers = (bone('d23R') - bone('d23R', 'head')).normalized(); stem = (i - m).normalized()
        return abs(u.length - want) * 120 + abs(u.normalized().dot(stem)) * 1.2 + abs(fingers.dot(stem)) * .6 + abs((i - m).length - .0185) * 40 + sum((a - c) ** 2 for a, c in zip(q, easy)) * .10
    q = list(easy); best, step = miss(q), .2
    while step > .008:
        moved = False
        for i in free:
            for s in (step, -step):
                t = q[:i] + [q[i] + s] + q[i + 1:]; m = miss(t)
                if m < best - 1e-5: q, best, moved = t, m, True; break
        if not moved: step *= .55
    put(q); print('grip', r, 'miss', round(best, 3), 'gap', round(((pad('d23R') + pad('d33R')) / 2 - pad('d13R')).length * 1000, 1)); return q


def skin():
    k = Nodes('skin', Roughness=.44); uv = k.n('UVMap', uv_map=hand.data.uv_layers[0].name).outputs[0]
    t = k.n('TexImage', {'Vector': uv}); t.image = bpy.data.images.load(f'{W}/light.png')
    pale = k.n('HueSaturation', {'Hue': .506, 'Saturation': .80, 'Value': .92, 'Color': t.outputs[0]}).outputs[0]
    c = k.mix(pale, srgb(0xe9a48e), k.ramp(k.noise(k.pos(), 34, 4, .5), (.46, 0.), (.72, .25)), 'MULTIPLY')
    c = k.mix(c, srgb(0x5d4030), k.ramp(k.noise(k.pos(), 46, 9, .72, .6), (.58, 0.), (.76, .35)), 'MULTIPLY'); k.colour(c)      # a day by the coals
    nm = k.n('TexImage', {'Vector': uv}); nm.image = bpy.data.images.load(f'{W}/skinN.png'); nm.image.colorspace_settings.name = 'Non-Color'
    nn = k.n('NormalMap', {'Color': nm.outputs[0], 'Strength': 1.2}); nn.uv_map = hand.data.uv_layers[0].name; k.t.links.new(nn.outputs[0], k.b.inputs['Normal'])
    k.bump(k.noise(k.pos(), 1500, 3, .6), .00006, .5)
    k.b.inputs['Subsurface Weight'].default_value = .22; k.b.inputs['Subsurface Radius'].default_value = (1., .36, .18); k.b.inputs['Subsurface Scale'].default_value = .006
    return k.m


SKIN = skin()
lawn = Nodes('lawn', Roughness=.9)
lawn.colour(lawn.mix(srgb(0xb9b09c), srgb(0xded7c6), lawn.ramp(lawn.noise(lawn.pos(), 40, 5, .6), (.35, 0.), (.6, 1.))))
w1 = lawn.n('TexWave', {'Vector': lawn.pos(), 'Scale': 900, 'Distortion': 2.}, bands_direction='Z'); lawn.bump(w1.outputs[1], .00008, .5); lawn.bump(lawn.noise(lawn.pos(), 900, 2, .5), .0002, .6)
lawn.b.inputs['Subsurface Weight'].default_value = .12; lawn.b.inputs['Subsurface Scale'].default_value = .004; lawn = lawn.m
silver = metal('silver', 0xc9c4b8, 0x8f8a7d, .3, 0x5b564b)
BAND = (.0225, .0355)
OUT = {}


def sleeve(name):
    d = json.load(open(f'{W}/sleeve-3.json')); n, r = d['n'], d['rows']; g = np.array(d['v']).reshape(r + 1, n, 3)
    for k in range(3):
        m = (np.concatenate([g[:1], g[:-1]]) + np.concatenate([g[1:], g[-1:]])) / 2; g += (m - g) * np.clip(.7 - np.arange(r + 1) / 45, .1, .6)[:, None, None]
    tuck = g[:, :, 2] < BAND[1] - .0005; far = np.maximum(np.hypot(g[:, :, 0], g[:, :, 1]), 1e-6); k = np.where(tuck, np.minimum(1, .0338 / far), 1); g[:, :, 0] *= k; g[:, :, 1] *= k
    slim = 1 - .36 * np.clip((g[:, :, 2] - .045) / .09, 0, 1); g[:, :, 0] *= slim; g[:, :, 1] = (g[:, :, 1] + .006) * slim - .006
    a = [mesh('s', [Vector(p) for p in g.reshape(-1, 3)], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(r) for i in range(n)], lawn, 'out')]
    modifier(a[0], 'SUBSURF', levels=1, render_levels=1); solid(a[0]); a[0].data.shade_smooth()
    prof = [(.0318, BAND[0] + .004), (.0332, BAND[0] + .0002), (.0344, BAND[0]), (.0352, BAND[0] + .0012), (.0356, .029), (.0353, BAND[1] - .001), (.0342, BAND[1]), (.0330, BAND[1] - .0008)]; N, v = 96, []
    for rr, z in prof:
        for i in range(N):
            t = math.tau * i / N; q = 1 + .022 * math.cos(2 * t) + .006 * noise.noise(Vector((math.cos(t) * 2, math.sin(t) * 2, z * 60 + 1))); v.append((rr * q * math.cos(t), rr * q * math.sin(t), z + .0006 * math.sin(3 * t + 1)))
    a.append(mesh('s', v, [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(len(prof) - 1) for i in range(N)], lawn, 'out'))
    a0 = math.radians(-35)
    for da in (-.10, .10):
        t = a0 + da; p = Vector((.0362 * math.cos(t), .0362 * math.sin(t), .029)); q = lathe('s', rounded([(0, 0), (.0042, 0), (.0048, .0006), (.0040, .0016), (.0015, .0021), (0, .0022)]), silver, seg=24, kind='out')
        q.data.transform(Matrix.Translation(p) @ Vector((math.cos(t), math.sin(t), 0)).to_track_quat('Z', 'Y').to_matrix().to_4x4()); a.append(q)
    with bpy.context.temp_override(active_object=a[0], selected_editable_objects=a): bpy.ops.object.join()
    a[0].name = a[0].data.name = 'sleeve-' + name; return a[0]


def keep(name, q):
    put(q); deps = bpy.context.evaluated_depsgraph_get(); me = bpy.data.meshes.new_from_object(hand.evaluated_get(deps)); me.transform(hand.matrix_world)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0 or v.co.z > .848], context='VERTS'); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5); bm.to_mesh(me); bm.free()
    if 'custom_normal' in me.attributes: me.attributes.remove(me.attributes['custom_normal'])
    me.transform(Matrix.Translation(-WR)); me.materials.clear(); me.materials.append(SKIN); me.shade_smooth()
    o = bpy.data.objects.new('hand-' + name, me); link(o, 'out'); modifier(o, 'SUBSURF', levels=1, render_levels=2)
    t, i, m = pad('d13R'), pad('d23R'), pad('d33R'); mid = (i + m) / 2; u = (mid - t).normalized(); stem = (i - m); stem = (stem - u * stem.dot(u)).normalized()
    OUT[name] = dict(at=list(t.lerp(mid, .5) - WR), across=list(u), stem=list(stem), q=[round(x, 3) for x in q]); sleeve(name)


# the handle crosses the palm on the slant, its end under the heel of the hand: the laboratory's hold of the tongs, closed a little more
ROD = [.18, -.02, .26, .22, -.06, .10, .30, .05, .05,  .62, .72, .36, .92, 1.18, .62, 1.02, 1.28, .66, 1.10, 1.25, .62,  -.05, .0, .04, .08]
SL = math.radians(27)
keep('rod', ROD); OUT['rod'].update(at=[.024, 0, -.083], stem=[0, math.sin(SL), math.cos(SL)], across=[1, 0, 0])
for o in (rig, hand): bpy.data.objects.remove(o)
for i, o in enumerate(o for o in bpy.data.objects if o.type == 'MESH'):
    a = o.data.attributes.new('lot', 'FLOAT', 'POINT'); a.data.foreach_set('value', [(i * .618) % 1] * len(o.data.vertices))
json.dump(OUT, open(f'{W}/hand.json', 'w'), indent=1); bpy.ops.wm.save_as_mainfile(filepath=f'{W}/hand.blend'); print(OUT)
