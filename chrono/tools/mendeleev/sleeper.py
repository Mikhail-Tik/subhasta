"""The one who sleeps, seen by the one he dreams he is: a man bent over his desk, his head on his bent arm, turned away; the other hand lies open
under the lamp. A picture with clear air round it. python sleeper.py <camp.glb> <work dir> [width] [samples] -> sleeper.png
Metres, z up; the dreamer stands at the origin and looks along +y, the desk is z = 0. Body, hands and head: MakeHuman (CC0), the courier's own
(chrono/src/field3d/courier/camp.glb). No portrait: the face is hidden. Hair to the collar, a full beard, combed back: ours, after his general look in the 1860s."""
import math
import random
import sys
import bpy
import numpy as np
from mathutils import Matrix, Quaternion, Vector, noise
from mathutils.bvhtree import BVHTree
if '--' in sys.argv:
    sys.argv = ['sleeper'] + sys.argv[sys.argv.index('--')+1:]
# Optional pose along the return to the desk. The original still stays intact.
pose = int(sys.argv[5]) if len(sys.argv)>5 else -1
def stage(a,b):
    f=max(0.,min(1.,(pose-a)/(b-a)))
    return f*f*(3-2*f)
blink, lift, shoulder, elbow, wrist = [stage(a,b) for a,b in [(0,13),(1,22),(8,27),(12,29),(16,30)]]
GLB, W, WIDE, SPP = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 900, int(sys.argv[4]) if len(sys.argv) > 4 else 32
R = random.Random(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
srgb = lambda h: tuple((((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)) + (1,)
D = .80
bpy.ops.import_scene.gltf(filepath=GLB)
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
parts = {n: bpy.data.objects[n] for n in ('Coat', 'Face', 'Hands')}
for o in list(bpy.data.objects):
    if o is not rig and o not in parts.values(): bpy.data.objects.remove(o)
rig.animation_data_clear()
P = rig.pose.bones
upd = bpy.context.view_layer.update
at = lambda n: rig.matrix_world @ P[n].head


def turn(name, q):
    """a turn of the world's, about the joint; what hangs on it goes with it"""
    upd(); m = rig.matrix_world.inverted() @ (Matrix.Translation(at(name)) @ q.to_matrix().to_4x4() @ Matrix.Translation(-at(name))) @ rig.matrix_world
    P[name].matrix = m @ P[name].matrix; upd()


def aim(name, child, goal):
    turn(name, (at(child) - at(name)).rotation_difference(Vector(goal) - at(name)))


axis = lambda v, a: Quaternion(Vector(v), math.radians(a))
upd()
rig.location = (.015, D + .69, -1.03); upd()                # he sits, leaning on the edge
turn('pelvis', axis((1, 0, 0), 20)); turn('spine', axis((1, 0, 0), 26)); turn('chest', axis((1, 0, 0), 26)); turn('chest', axis((0, 1, 0), 5))
if pose>=0:
    turn('chest',axis((1,0,0),-16*shoulder))
    turn('spine',axis((1,0,0),-8*shoulder))
print('shoulders', [tuple(round(c, 3) for c in at('upper' + s)) for s in 'LR'], 'neck', tuple(round(c, 3) for c in at('neck')))


def arm(s, wrist, out, fingers, palm=(0, 0, -1), roll=0):
    S, wr = at('upper' + s), Vector(wrist); a, b = (at('arm' + s) - S).length, (at('hand' + s) - at('arm' + s)).length
    d = wr - S; L = min(d.length, a + b - .004); d.normalize(); x = (a * a - b * b + L * L) / (2 * L); h = math.sqrt(max(1e-6, a * a - x * x)); o = Vector(out); o = (o - d * o.dot(d)).normalized()
    # the elbow rests on the desk: of all the ways to bend, the one that touches it, on the side asked for
    o = min((Quaternion(d, t * math.pi / 90) @ o for t in range(-60, 61)), key=lambda q: abs((S + d * x + q * h).z - .055) * 20 - q.dot(o))
    aim('upper' + s, 'arm' + s, S + d * x + o * h); aim('arm' + s, 'hand' + s, wr)
    aim('hand' + s, 'd31' + s, at('hand' + s) + Vector(fingers))
    f = (at('d31' + s) - at('hand' + s)).normalized(); n = f.cross(at('d51' + s) - at('d21' + s)) * (-1 if s == 'L' else 1); n = (n - f * n.dot(f)).normalized(); p = Vector(palm); p = (p - f * p.dot(f)).normalized()
    turn('hand' + s, Quaternion(f, math.atan2(f.dot(n.cross(p)), n.dot(p)) + roll))
    print(s, 'elbow', tuple(round(c, 3) for c in at('arm' + s)), 'wrist', tuple(round(c, 3) for c in at('hand' + s)))


# his right arm (the dreamer's left) is bent under the head; his left lies forward, open, under the lamp
arm('R', (.13, D + .10+.054*elbow, .040+.015*wrist), (-1, -.2, 0), (1, -.30, -.10))
arm('L', (.285-.045*wrist, D - .045+.050*elbow, .044+.009*wrist), (1, .1, 0), (-.86, -.55, -.13), (.12, 0, -1))
for s, k in (('R', .5), ('L', .62)):                              # fingers at ease: more bent the farther from the thumb
    for i in range(1, 6):
        for j in range(1, 4):
            n = f'd{i}{j}{s}'; f = (at('d31' + s) - at('hand' + s)).normalized(); across = f.cross(Vector((0, 0, -1))).normalized()
            a = (6, 10, 8)[j - 1] if i == 1 else (4 + i * 3.2, 13 + i * 2, 9 + i)[j - 1]
            turn(n, Quaternion(across, math.radians(a * k * (1+.32*stage(21,30)))))
# the head: forward and down on the forearm, laid on its cheek, the face to the dark side
aim('neck', 'skull', at('neck') + Vector((-.04, -.97+.42*lift, -.24+.58*lift)))
upd(); now = (rig.matrix_world @ P['skull'].matrix @ rig.data.bones['skull'].matrix_local.inverted()).to_3x3().normalized()
up = Vector((-.10, -.95+.30*lift-.028*stage(25,30), -.10+.91*lift)).normalized(); fa = Vector((-1+.61*blink+.14*stage(20,29), .10-1.13*blink, -.42-.24*blink)); fa = (fa - up * fa.dot(up)).normalized(); si = (-fa).cross(up)      # crown to the dreamer, face to the dark, a little into the sleeve
turn('skull', (Matrix((si, -fa, up)).transposed() @ now.inverted()).to_quaternion())
H = at('skull')
def lowest():
    d = bpy.context.evaluated_depsgraph_get(); d.update(); o = parts['Face'].evaluated_get(d); m = o.to_mesh(); z = min((o.matrix_world @ v.co).z for v in m.vertices if v.co.z > -9); o.to_mesh_clear(); return z
print('head low', round(lowest(), 3))
print('head', tuple(round(c, 3) for c in H))
for o in parts.values():
    d = bpy.context.evaluated_depsgraph_get(); d.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(d)); m.transform(o.matrix_world); n = bpy.data.objects.new(o.name + '.', m); sc.collection.objects.link(n); parts[o.name] = n
rest = {o.name: o for o in bpy.data.objects}
skull = rig.matrix_world @ P['skull'].matrix @ rig.data.bones['skull'].matrix_local.inverted()     # of the standing body → where it lies
stand = rig.matrix_world.copy(); stand.translation = (0, 0, 0)
low = min(v.co.z for v in parts['Face'].data.vertices); print('lowest of the head', round(low, 3), 'hands', [round(min(v.co.z for v in parts['Hands'].data.vertices), 3)])


def mat(name, colour, rough, sheen=0., sss=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = srgb(colour); b.inputs['Roughness'].default_value = rough
    b.inputs['Sheen Weight'].default_value = sheen; b.inputs['Sheen Tint'].default_value = srgb(0xffd9a8)
    if sss: b.inputs['Subsurface Weight'].default_value = sss; b.inputs['Subsurface Radius'].default_value = (.012, .004, .002)
    return m


for n, m in (('Face', mat('skin', 0xb98a6e, .5, 0, .12)), ('Hands', mat('skin2', 0xc79a7e, .5, 0, .15)), ('Coat', mat('coat', 0x2c2521, .92, .6))):
    parts[n].data.materials.clear(); parts[n].data.materials.append(m); parts[n].data.shade_smooth()
# cloth is thicker than the skin it was cut to, and it folds where the arm bends and across the back
co = parts['Coat']; mo = co.modifiers.new('s', 'SUBSURF'); mo.levels = mo.render_levels = 1
d = bpy.context.evaluated_depsgraph_get(); d.update(); co.data = bpy.data.meshes.new_from_object(co.evaluated_get(d)); co.modifiers.clear()
no = [v.normal.copy() for v in co.data.vertices]
for v, n in zip(co.data.vertices, no):
    p = v.co; w = 1 - abs(noise.noise(Vector((p.x * 7 + p.y * 9, p.y * 13 - p.x * 6, p.z * 10))) * 2); q = 1 - abs(noise.noise(Vector((p.x * 21 + p.z * 8, p.y * 21, p.z * 18 + 5))) * 2)
    v.co += n * (.010 + .010 * (w ** 2 - .4) + .0032 * (q ** 2 - .4)); v.co.z = max(v.co.z, .003)
co.data.shade_smooth()
for v in parts['Hands'].data.vertices: v.co.z = max(v.co.z, .002)
# the shirt's cuffs
linen = mat('linen', 0xd6cfc0, .9)
for s in 'LR':
    a, b = at('hand' + s), at('arm' + s); ax = (b - a).normalized(); u = ax.orthogonal().normalized(); w = ax.cross(u); V, F = [], []; N = 64
    for r, k in ((.0335, -.010), (.0355, -.011), (.0365, .004), (.0372, .05)):
        for i in range(N):
            t = math.tau * i / N; rr = r * (1 + .03 * math.sin(3 * t + 1)); q = a + ax * k + (u * math.cos(t) + w * math.sin(t)) * rr; q.z = max(q.z, .003); V.append(q)
    F = [(j * N + i, j * N + (i + 1) % N, (j + 1) * N + (i + 1) % N, (j + 1) * N + i) for j in range(3) for i in range(N)]
    m = bpy.data.meshes.new('cuff'); m.from_pydata(V, [], F); m.materials.append(linen); m.shade_smooth(); sc.collection.objects.link(bpy.data.objects.new('cuff', m))

# hair: it grows where hair grows on this very head, is combed back and falls with the weight of the way he lies
hm = bpy.data.materials.new('hair'); hm.use_nodes = True; t = hm.node_tree; h = t.nodes.new('ShaderNodeBsdfHairPrincipled'); h.parametrization = 'COLOR'
h.inputs['Color'].default_value = tuple(x + (y - x) * lift for x, y in zip(srgb(0x2b2420), srgb(0x43352a))); h.inputs['Roughness'].default_value = .32; h.inputs['Radial Roughness'].default_value = .5
[setattr(x, 'default_value', .20) for x in h.inputs if x.name == 'Random Color']
t.links.new(h.outputs[0], next(n for n in t.nodes if n.type == 'OUTPUT_MATERIAL').inputs[0])
d = bpy.context.evaluated_depsgraph_get(); d.update()
trees = [BVHTree.FromObject(parts[n], d) for n in ('Face', 'Coat')]
upright = np.array([v.co[:] for v in bpy.data.objects['Face'].data.vertices]) if 'Face' in bpy.data.objects else None
src = bpy.data.objects['Face'].data; mw0 = Matrix.Translation(Vector()) ; face = parts['Face'].data
gl = lambda v: Vector((v.x, v.y, v.z))
turnH = skull.to_3x3().normalized()


def out_of(p, gap):
    for tr in trees:
        q, n, _, _ = tr.find_nearest(p)
        if q is not None and (p - q).dot(n) < gap: p = q + n * gap
    p.z = max(p.z, .004); return p


def lock(root, n, comb, L, wide, count, stiff=.30, lift=.012):
    way = (n * .30 + comb * .95 + Vector((R.gauss(0, .10), R.gauss(0, .10), R.gauss(0, .08)))).normalized(); p, pts = root.copy(), [root.copy()]; ph = R.random() * 6; gap = .002 + lift * R.random()
    for k in range(14):
        way = (way + comb * .10 + Vector((0, 0, -stiff)) + .11 * Vector((math.sin(k * .8 + ph), math.cos(k * .7 + ph), 0))).normalized(); q = out_of(p + way * L / 14, gap * min(1, k / 3)); way = (q - p).normalized() if (q - p).length > 1e-5 else way; p = q; pts.append(p.copy())
    for _ in range(count):
        o1, o2, f, cut, fly = R.gauss(0, 1), R.gauss(0, 1), R.random() * 6, 14 - int(R.random() ** 2 * 5), (R.random() < .06) * .008; s = []
        for k, p in enumerate(pts[:cut + 1]):
            u = k / 14; dn = (pts[min(k + 1, 14)] - pts[max(k - 1, 0)]).normalized(); s1 = dn.orthogonal().normalized(); s2 = dn.cross(s1); w = wide * (.7 + .5 * math.sin(math.pi * min(1, u * 1.1))) * (1 - .6 * u) + fly * u
            s.append(p + s1 * (o1 * w + .001 * math.sin(u * 9 + f)) + s2 * (o2 * w + .001 * math.cos(u * 8 + f)))
        strands.append(s)


strands, made, seen, dark = [], 0, [], []
verts = [(src.vertices[i].co, face.vertices[i].co, face.vertices[i].normal) for i in range(len(face.vertices))]
R.shuffle(verts)
for up, lie, n in verts:
    x, y, z = up.x, up.y, up.z                         # the standing head: the face looks along −y, 1.409 the neck, 1.744 the crown
    hair = z > 1.665 + .030 * max(0, -y / .10) or (y > -.045 and z > 1.560 and (z > 1.60 + .5 * max(0, -y)))
    beard = y < -.052 and 1.475 < z < 1.565 and not (z > 1.542 and abs(x) < .012)
    # the face is seen once he lifts it: a moustache, brows and a fuller beard then, in soft shadow. No portrait is followed
    lip = pose >= 0 and y < -.07 and 1.553 < z < 1.574 and abs(x) < .034
    brow = pose >= 0 and y < -.05 and .012 < abs(x) < .046 and abs(z - (1.6435 - .12 * max(0, abs(x) - .03))) < .0045
    if brow or lip:
        if any((lie - q).length < .003 for q in seen): continue
        seen.append(lie.copy()); side = 1 if x > 0 else -1
        way = turnH @ (Vector((side, .25, .10)) if brow else Vector((side * (.4 + abs(x) * 25), -.25, -.9)))
        lock(lie, n, way.normalized(), .013 if brow else .026, .0016 if brow else .0024, 12 if brow else 20, 0 if brow else .1, .001)
        continue
    if not (hair or beard) or any((lie - q).length < ((.0066 if hair else .008) if pose < 0 or hair else .0055) for q in seen): continue
    seen.append(lie.copy()); made += 1; dark.append(lie.copy())
    back = turnH @ Vector((.25 * (1 if x > .01 else -1), .85, -.35)) if hair else turnH @ Vector((x * 3, -.35, -1))
    lock(lie, n, back.normalized(), (.062 + .045 * R.random() + .03 * (y < -.03)) if hair else ((.05 + .045 * R.random()) if pose < 0 else .06 + .05 * R.random()), .0044, (46 if hair else 30) if pose<0 else (26 if hair else 24), .20, .013 if hair else .008)
ca = face.color_attributes.new('scalp', 'FLOAT_COLOR', 'POINT')          # under the hair the skin is in its shade
hair_roots=np.array([q[:] for q in dark])
for v in face.vertices:
    k = (min((v.co - q).length for q in dark) if pose<0 else math.sqrt(np.min(np.sum((hair_roots-v.co[:])**2,axis=1)))); a = max(0, min(1, (k - .008) / .012)); ca.data[v.index].color = tuple(x * y for x, y in zip(srgb(0x231a15), (1 - a,) * 4)) if a <= 0 else tuple(x * (1 - a) + y * a for x, y in zip(srgb(0x231a15), srgb(0xb98a6e)))
t = face.materials[0].node_tree; g = t.nodes.new('ShaderNodeVertexColor'); g.layer_name = 'scalp'; t.links.new(g.outputs[0], t.nodes['Principled BSDF'].inputs['Base Color'])
cu = bpy.data.curves.new('hair', 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = .00006 if pose<0 else .00011; cu.bevel_resolution = 0
for s in strands:
    sp = cu.splines.new('POLY'); sp.points.add(len(s) - 1); sp.points.foreach_set('co', [c for p in s for c in (p.x, p.y, p.z, 1)]); sp.points.foreach_set('radius', [1.1 - .7 * i / len(s) for i in range(len(s))])
ho = bpy.data.objects.new('hair', cu); sc.collection.objects.link(ho); cu.materials.append(hm); print('locks', made, 'strands', len(strands))
for n in ('Coat', 'Face', 'Hands'): bpy.data.objects[n].hide_render = True

bpy.ops.mesh.primitive_plane_add(size=6); pl = bpy.context.object; pl.data.materials.append(mat('cloth', 0x1d3a28, .95)); pl.is_shadow_catcher = True


def light(kind, at_, power, colour, size=.1, aim_=(0, D + .15, .1)):
    l = bpy.data.lights.new(kind, kind); l.energy, l.color = power, colour
    if kind == 'AREA': l.size = size
    else: l.shadow_soft_size = size
    o = bpy.data.objects.new(kind, l); o.location = at_; o.rotation_euler = (Vector(aim_) - Vector(at_)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(o)
light('POINT', (.50, .70, .27+.22*lift), 9.0-2.2*lift, (1., .62, .34), .035)
light('AREA', (-.2, -1.0, 1.1), 7.0, (.36, .52, 1.), 1.2)
if pose >= 0:
    # as he lifts his head, the lamp reaches his face by way of the papers before him: soft, warm, from below and from its own side
    light('AREA', (.36, .16, .16), 3.6 * lift, (1., .66, .40), .34, tuple(H + Vector((0, -.04, .06))))
    light('POINT', (.42, .42, .42), 2.2 * lift, (1., .62, .34), .05)
light('AREA', (.3, 1.9, .9), 6.0, (1., .60, .32), .8)
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .010, .012, 1)
c = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', c); sc.collection.objects.link(cam); sc.camera = cam
cam.location = (0, -.20*lift, .15+.04*shoulder); cam.rotation_euler = (Vector((0, D + .2, .165+.098*lift+.016*shoulder)) - cam.location).to_track_quat('-Z', 'Y').to_euler(); c.angle = math.radians(56)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.render.film_transparent = True
sc.render.resolution_x, sc.render.resolution_y = WIDE, WIDE // 2; sc.view_settings.view_transform = 'Standard'
sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'; sc.render.filepath = f'{W}/sleeper.png' if pose<0 else f'{W}/rise{pose:02}.png'
bpy.ops.render.render(write_still=True)
