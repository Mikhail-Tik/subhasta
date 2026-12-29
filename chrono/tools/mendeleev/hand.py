"""His right hand in a coat sleeve, told from the wrist, and four ways its fingers stand. python -I hand.py <camp.glb> <work dir>
Writes hand.bin, hand.json (page's axes: y up the arm, metres), hand-skin.webp, hand-normal.webp. The left one is its mirror.
Hand: MakeHuman HM08 with a MakeHuman Skins 02 skin (CC0), the courier's own (field3d/courier/camp.glb). The way a pose is told and the search for
a pinch are the laboratory's (tools/lomonosov/arms.py). Sleeve: cloth let fall on the arm (Blender's cloth); cuff: a lathe."""
import io
import json
import math
import struct
import sys
import bpy
import bmesh
import numpy as np
from PIL import Image
from mathutils import Quaternion, Vector, noise
GLB, W = sys.argv[1], sys.argv[2]
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

import os
# ———————————————————————— the sleeve: a tube of coat cloth on a level arm, top at +y, the hem open at the wrist
sc.gravity = (0, -9.8, 0)


def add(name, v, f):
    m = bpy.data.meshes.new(name); m.from_pydata(v, [], f); o = bpy.data.objects.new(name, m); sc.collection.objects.link(o); return o


def tube(rows, n): return [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(rows) for i in range(n)]


prof = [(-.03, .001), (-.02, .031), (.02, .036), (.06, .037), (.14, .045), (.24, .052), (.40, .054), (.62, .056)]
limb = add('limb', [(r * math.cos(math.tau * i / 40), r * math.sin(math.tau * i / 40), z) for z, r in prof for i in range(40)], tube(len(prof) - 1, 40))
limb.modifiers.new('c', 'COLLISION'); limb.collision.thickness_outer = .002; limb.collision.cloth_friction = 14
n, rows, z0, z1 = 112, 96, .014, .50
v = []
for j in range(rows + 1):
    t = j / rows
    for i in range(n):
        a = math.tau * i / n; r = .0525 + .017 * t ** .7 + .0035 * noise.noise(Vector((math.cos(a) * 1.5, math.sin(a) * 1.5, t * 6 + 2)))
        v.append((r * math.cos(a), r * math.sin(a) - .010, z0 + (z1 - z0) * t))
sl = add('sleeve', v, tube(rows, n))
g = sl.vertex_groups.new(name='pin'); g.add(list(range(rows * n, rows * n + n)), 1., 'REPLACE')
sl.shape_key_add(name='Basis'); k = sl.shape_key_add(name='push')            # the arm is bent: the cloth is pushed down it and folds
for i in range(rows * n, rows * n + n): k.data[i].co = Vector(v[i]) + Vector((0, 0, -.060))
k.value = 0; k.keyframe_insert('value', frame=1); k.value = 1; k.keyframe_insert('value', frame=22)
m = sl.modifiers.new('cloth', 'CLOTH'); s = m.settings
s.quality, s.mass, s.air_damping = 8, .42, 2.
s.tension_stiffness, s.compression_stiffness, s.shear_stiffness, s.bending_stiffness = 26, 18, 9, 1.1
s.tension_damping = s.compression_damping = s.shear_damping = 12; s.vertex_group_mass = 'pin'
c = m.collision_settings; c.collision_quality, c.distance_min, c.use_self_collision, c.self_distance_min = 3, .0022, True, .002
m.point_cache.frame_end = 44
KEPT = f'{W}/sleeve.npy'                       # the fall of the cloth takes a minute: kept between runs of one desk
if not os.path.exists(KEPT):
    for fr in range(1, 45): sc.frame_set(fr)
    d = bpy.context.evaluated_depsgraph_get(); np.save(KEPT, np.array([p.co[:] for p in bpy.data.meshes.new_from_object(sl.evaluated_get(d)).vertices]))
q = np.load(KEPT).reshape(rows + 1, n, 3)
hem = q[0].copy(); mid = hem.mean(0); inner = [mid + (hem - mid) * a + np.array((0, 0, b)) for a, b in ((.985, -.0012), (.955, -.0006), (.945, .004), (.94, .03))]      # the cloth is thick, it turns in at the hem
sleeve = np.concatenate([np.array(inner[::-1]), q]); nrow = len(sleeve)
print('sleeve hem', mid.round(4), 'z', q[:, :, 2].min().round(4))

# ———————————————————————— the hand
sc.frame_set(1); sc.gravity = (0, 0, -9.8)
bpy.ops.import_scene.gltf(filepath=GLB)
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE'); hand = bpy.data.objects['Hands']
rig.animation_data_clear()
for b in rig.pose.bones: b.matrix_basis.identity()
bpy.context.view_layer.update()
WR = Vector((-.233, -.012, .81)); FING = ['d%d%dR' % (i, j) for i in range(1, 6) for j in range(1, 4)]
bm = bmesh.new(); bm.from_mesh(hand.data); bm.transform(hand.matrix_world)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x > 0 or v.co.z > .872], context='VERTS')
lay, uv = bm.verts.layers.deform.active, bm.loops.layers.uv.active
names = [g.name for g in hand.vertex_groups]; slot = {n: i for i, n in enumerate(FING)}
bmesh.ops.triangulate(bm, faces=bm.faces)
P, Nn, U, J, Wt, I, seen = [], [], [], [], [], [], {}
page = lambda p: (p.x, p.z, -p.y)
joined = {}                                                # the seams of the picture must not show in the light
for v in bm.verts: joined.setdefault(tuple(round(c, 5) for c in v.co), Vector()).__iadd__(sum((f.normal * f.calc_area() for f in v.link_faces), Vector()))
for f in bm.faces:
    for l in f.loops:
        key = (l.vert.index, round(l[uv].uv.x, 5), round(l[uv].uv.y, 5))
        if key not in seen:
            seen[key] = len(P); v = l.vert; P.append(page(v.co - WR)); Nn.append(page(joined[tuple(round(c, 5) for c in v.co)].normalized())); U.append(l[uv].uv[:])
            w = {}
            for gi, x in v[lay].items(): w[slot.get(names[gi], 15)] = w.get(slot.get(names[gi], 15), 0) + x
            up = max(0, min(1, (v.co.z - WR.z + .014) / .036)); up = up * up * (3 - 2 * up); w = {a: x * (1 - up) for a, x in w.items()}; w[16] = up * (sum(w.values()) / max(1e-6, 1 - up) if up < 1 else 1)      # past the wrist it goes with the forearm
            w = sorted(w.items(), key=lambda e: -e[1])[:4]; t = sum(x for _, x in w) or 1; w += [(15, 0)] * (4 - len(w)); J.append([a for a, _ in w]); Wt.append([x / t for _, x in w])
        I.append(seen[key])
print('hand', len(P), 'corners', 'of itself')
U = np.array(U); lo, hi = U.min(0), U.max(0); print('uv', lo, hi)

# its skin, cut out of the body's picture
b = open(GLB, 'rb').read(); jn = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + jn]); base = 20 + jn + 8
for name, out in (('light', 'hand-skin'), ('skinN', 'hand-normal')):
    bv = j['bufferViews'][next(i for i in j['images'] if i['name'] == name)['bufferView']]; im = Image.open(io.BytesIO(b[base + bv.get('byteOffset', 0):base + bv.get('byteOffset', 0) + bv['byteLength']])).convert('RGB')
    w, h = im.size; box = (int(lo[0] * w), int((1 - hi[1]) * h), math.ceil(hi[0] * w), math.ceil((1 - lo[1]) * h)); im = im.crop(box); print(name, (w, h), box)
    if name == 'light': real = np.array([box[0] / w, 1 - box[3] / h]), np.array([box[2] / w, 1 - box[1] / h])
    k = min(1, 768 / max(im.size)); im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS).save(f'{W}/{out}.webp', quality=88 if name == 'light' else 90, method=6)
U = (U - real[0]) / (real[1] - real[0])


# ———————————————————————— poses: fifteen turns about the page's axes, order YXZ (the laboratory's way, for the left hand; mirrored)
def turn(name, rx, ry=0., rz=0.):
    pb = rig.pose.bones[name]; ax = lambda v: Vector((v[0], -v[2], v[1]))
    q = Quaternion(ax((0, 1, 0)), ry) @ Quaternion(ax((1, 0, 0)), rx) @ Quaternion(ax((0, 0, 1)), rz); r = pb.bone.matrix_local.to_quaternion()
    pb.rotation_mode = 'QUATERNION'; pb.rotation_quaternion = r.inverted() @ q @ r


def table(curl, thumb, spread=(0, 0, 0, 0)):
    t = {f'd1{i + 1}R': v for i, v in enumerate(thumb)}
    for i in range(4):
        for k in range(3): t[f'd{i + 2}{k + 1}R'] = (0 if k else spread[i], 0, -curl[i][k])
    return t


def put(t):
    """t is told for the left hand"""
    for k, (x, y, z) in t.items(): turn(k, x, -y, -z)
    bpy.context.view_layer.update()


bone = lambda n, e='tail': rig.matrix_world @ getattr(rig.pose.bones[n], e)
pad = lambda f: bone(f, 'head').lerp(bone(f), .62)
LIES = ((.32, .22, .08), (.35, .25, .10), (.48, .38, .18), (.62, .52, .24))   # the fingers over the card, side by side
THUMB = [.62, .0, .10, .20, .06, .30, .24, .0, .22]


def flat():
    """the card under the forefinger's pad: the finger comes down on it, so that the back of the hand stays over the table"""
    d = (bone('d23R') - bone('d23R', 'head')).normalized(); n = d.cross(Vector((0, -1, 0))).normalized(); n = n if n.x > 0 else -n; a = .86; return pad('d23R').lerp(pad('d33R'), .4), d * math.cos(a) - n * math.sin(a), n * math.cos(a) + d * math.sin(a)


def pinch(gap):
    """a card taken by its edge, palm down: only the thumb seeks its place, under it"""
    f = lambda q: table(LIES, (q[:3], q[3:6], q[6:9]), (.02, .0, -.02, -.05)); put(f(THUMB)); on, d, n = flat(); goal = on + n * gap - d * .004

    def miss(q):
        put(f(q)); return (pad('d13R') - goal).length * 60 + sum((x - y) ** 2 for x, y in zip(q, THUMB)) * .12
    q = list(THUMB); best, step = miss(q), .22
    while step > .006:
        moved = False
        for i in range(len(q)):
            for s in (step, -step):
                t = q[:i] + [q[i] + s] + q[i + 1:]; m = miss(t)
                if m < best - 1e-5: q, best, moved = t, m, True; break
        if not moved: step *= .55
    t = f(q); put(t); print('pinch: the thumb misses by', round((pad('d13R') - goal).length, 4), [round(x, 2) for x in q]); return t


POSES = {}


def keep(name, t, frame=None):
    put(t); e = {'turns': [[round(c, 4) for c in (t[k][0], -t[k][1], -t[k][2])] for k in FING]}
    if frame:
        o, x, y = frame(); w = lambda d: Vector(page(d)); y = w(y).normalized(); x = w(x); x = (x - y * x.dot(y)).normalized(); z = x.cross(y)
        e['at'] = [round(c, 5) for c in page(o - WR)]; e['x'], e['y'], e['z'] = ([round(c, 5) for c in a] for a in (x, y, z))
    POSES[name] = e


def held():
    on, d, n = flat(); return on + n * .0085, -n, -d + Vector((0, -1, 0)) * -.0      # up through the card; from the card to the hand


keep('hold', pinch(.0175), held)
keep('loose', table(((.44, .46, .18), (.46, .50, .20), (.66, .70, .32), (.80, .84, .40)), ((.42, 0, .02), (.12, .04, .06), (.10, 0, .04)), (.02, .0, -.05, -.12)))
keep('rest', table(((.24, .34, .16), (.30, .42, .20), (.36, .48, .24), (.42, .50, .26)), ((.16, 0, .10), (.12, .04, .12), (.16, 0, .06)), (.02, 0, -.03, -.07)))
tipp = lambda: (pad('d23R'), None, None)
keep('push', table(((.40, .30, .10), (.62, .72, .34), (.80, .92, .46), (.90, 1.0, .5)), ((.30, 0, .30), (.16, .04, .20), (.20, 0, .12)), (.0, 0, -.03, -.08)))
put(table(((.40, .30, .10), (.62, .72, .34), (.80, .92, .46), (.90, 1.0, .5)), ((.30, 0, .30), (.16, .04, .20), (.20, 0, .12)), (.0, 0, -.03, -.08))); POSES['push']['tip'] = [round(c, 5) for c in page(bone('d23R', 'head').lerp(bone('d23R'), .85) - WR)]
joints = [[round(c, 5) for c in page(rig.matrix_world @ rig.data.bones[k].head_local - WR)] for k in FING]

# ———————————————————————— the cuff: linen, a hand's breadth of it hidden
N, cp = 84, [(.0318, .002), (.0332, -.0052), (.0345, -.0056), (.0353, -.0040), (.0357, .010), (.0362, .034), (.0365, .07)]
cuff = np.array([(r * (1 + .025 * math.cos(2 * a) + .008 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * 50)))) * math.cos(a), r * (1 + .025 * math.cos(2 * a + 3.14)) * math.sin(a), z + .0008 * math.sin(3 * a)) for r, z in cp for a in (math.tau * i / N for i in range(N))])


def surface(v, rows, n):
    f = np.array(tube(rows - 1, n)); t = np.concatenate([f[:, [0, 1, 2]], f[:, [0, 2, 3]]]); nn = np.zeros_like(v); x = np.cross(v[t[:, 1]] - v[t[:, 0]], v[t[:, 2]] - v[t[:, 0]])
    for i in range(3): np.add.at(nn, t[:, i], x)
    return nn / np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-12), t


blob, info = bytearray(), {'poses': POSES, 'joints': joints, 'parts': {}}


def write(name, arrays):
    e = {}
    for k, a in arrays.items():
        while len(blob) % 4: blob.append(0)
        e[k] = [len(blob), int(a.size)]; blob.extend(a.tobytes())
    info['parts'][name] = e


P = np.array(P, 'f4'); write('hand', {'position': P, 'normal': np.array(Nn, 'f4'), 'uv': U.astype('f4'), 'joint': np.array(J, 'u1'), 'weight': np.round(np.array(Wt) * 255).astype('u1'), 'index': np.array(I, 'u2')})
for name, v, r, c in (('sleeve', sleeve.reshape(-1, 3), nrow, n), ('cuff', cuff, len(cp), N)):
    v = v.astype('f4'); nn, t = surface(v, r, c); v = v[:, [0, 2, 1]] * np.array((1, 1, -1), 'f4'); nn = nn[:, [0, 2, 1]] * np.array((1, 1, -1))      # up the arm is y; the arm's top looks along −z
    write(name, {'position': v, 'normal': nn.astype('f4'), 'index': t.astype('u2')})
open(f'{W}/hand.bin', 'wb').write(blob); json.dump(info, open(f'{W}/hand.json', 'w')); print('KB', len(blob) // 1024, {k: v['position'][1] // 3 for k, v in info['parts'].items()})
