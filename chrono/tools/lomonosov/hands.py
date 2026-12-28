# The two hands at work (run by bench.py in its own namespace).
# Hands: MakeHuman HM08 with a MakeHuman Skins 02 skin (CC0), the very hands of the courier (codex/astra-g1, courier/camp.glb).
import numpy as np
before = set(bpy.data.objects)
bpy.ops.import_scene.gltf(filepath=os.path.join(W, 'camp.glb'))
new = [o for o in bpy.data.objects if o not in before]
rig = next(o for o in new if o.type == 'ARMATURE')
hand0 = next(o for o in new if o.type == 'MESH' and o.name.startswith('Hands'))
for o in new:
    if o not in (rig, hand0):
        bpy.data.objects.remove(o)
imgs = {n: image(n + '.png') for n in ('light', 'skinN')}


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
    nn = k.n('NormalMap', {'Color': nm.outputs[0], 'Strength': 1.1})
    k.t.links.new(nn.outputs[0], k.b.inputs['Normal'])
    k.bump(k.noise(k.pos(), 900, 3, .6), .00035, .5)
    k.b.inputs['Subsurface Weight'].default_value = .18
    k.b.inputs['Subsurface Radius'].default_value = (.006, .002, .001)
    k.b.inputs['Subsurface Scale'].default_value = 1.
    return k.m


skin = skin_finish()
nail = earthy('nail', 0xb98a78, 0xcaa08e, 0xd8b6a4, 60, .3, .0002)


def turn(name, rx, ry=0., rz=0.):
    """the courier's convention: radians about the standing body's axes (three.js: y up), order YXZ"""
    pb = rig.pose.bones[name]
    ax = lambda v: Vector((v[0], -v[2], v[1]))
    q = Quaternion(ax((0, 1, 0)), ry) @ Quaternion(ax((1, 0, 0)), rx) @ Quaternion(ax((0, 0, 1)), rz)
    rest = pb.bone.matrix_local.to_quaternion()
    pb.rotation_mode = 'QUATERNION'
    pb.rotation_quaternion = rest.inverted() @ q @ rest


def fingers(side, curl, thumb, spread=(0, 0, 0, 0)):
    s = -1 if side == 'R' else 1
    for i in range(2, 6):
        a, b, c = curl[i - 2]
        turn('d%d1%s' % (i, side), spread[i - 2], 0, -s * a)
        turn('d%d2%s' % (i, side), 0, 0, -s * b)
        turn('d%d3%s' % (i, side), 0, 0, -s * c)
    for j, (x, y, z) in enumerate(thumb):
        turn('d1%d%s' % (j + 1, side), x, s * y, -s * z)


def grid_uv(o, n, rows):
    """a tube laid open along one seam"""
    l = o.data.uv_layers.new(name='own').data
    for p in o.data.polygons:
        i, j = p.index % n, p.index // n
        for li, (a, b) in zip(p.loop_indices, ((0, 0), (1, 0), (1, 1), (0, 1))):
            l[li].uv = ((i + a) / n, (j + b) / rows)


def cut_hand(side, m, name):
    """one hand out of the pair, posed, moved by m"""
    s = -1 if side == 'R' else 1
    bpy.context.view_layer.update()
    o = hand0.copy()
    o.data = hand0.data.copy()
    link(o, 'live')
    solid(o)
    o.parent = None
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x * s < 0 or v.co.z > .835], context='VERTS')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=2e-5)      # the file splits the skin along its map's seams
    bm.to_mesh(o.data)
    bm.free()
    o.data.transform(m)
    o.matrix_world = Matrix()
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(skin)
    o.data.uv_layers.new(name='own')
    a = np.empty(len(o.data.loops) * 2, 'f4')
    o.data.uv_layers[0].data.foreach_get('uv', a)
    o.data.uv_layers['own'].data.foreach_set('uv', a)
    if 'custom_normal' in o.data.attributes:
        o.data.attributes.remove(o.data.attributes['custom_normal'])
    o.data.shade_smooth()
    return o


def frame(a, b):
    """axes: along a, then b made square to it"""
    a = Vector(a).normalized()
    b = Vector(b)
    b = (b - a * b.dot(a)).normalized()
    return Matrix((a, b, a.cross(b))).transposed()


def bone(name, end='tail'):
    return rig.matrix_world @ getattr(rig.pose.bones[name], end)


import bmesh
# ——— the right hand lies along the tongs, the forefinger and the thumb out along the bars
jaw = DISH + Vector((-.012, -.034, .012))
bow = Vector((.350, .175, .925))
d = (jaw - bow).normalized()
fingers('R', ((.55, .62, .30), (.92, 1.18, .62), (1.02, 1.28, .66), (1.10, 1.25, .62)),
        ((.18, .02, .26), (.22, .06, .10), (.30, -.05, .05)), (-.05, 0, .04, .08))
bpy.context.view_layer.update()
SL = math.radians(27)                       # the bar crosses the palm on the slant
loc_d = Vector((0, -math.sin(SL), -math.cos(SL)))      # rest: fingers −z, thumb −y, the back of the right hand −x
rot = frame(d, (.90, -.30, .32)) @ frame(loc_d, (-1, 0, 0)).inverted()
grip = Vector((-.233 + .024, -.012, .81 - .083))
mr = Matrix.Translation(bow + d * .062) @ rot.to_4x4() @ Matrix.Translation(-grip)
rightH = cut_hand('R', mr, 'handR')
RW = mr @ Vector((-.233, -.012, .81))
# ——— the left holds the tweezers as one holds a pen
POSE = [.62, .80, .30, .46, -.06, .46, .20, .06, .20, .34, .0, .1, .02]     # forefinger 3, thumb 9, spread


def close(q):
    fingers('L', (q[:3], (.74, .98, .42), (.80, 1.20, .62), (.80, 1.25, .7)), (q[3:6], q[6:9], q[9:12]), (q[12], 0, -.04, -.10))
    bpy.context.view_layer.update()


def pad(finger):
    """the middle of the last joint's soft side: where it touches what it holds"""
    return bone(finger, 'head').lerp(bone(finger), .62)


def miss(q):
    close(q)
    a, b = pad('d13L'), pad('d23L')
    da, db = (bone(f) - bone(f, 'head') for f in ('d13L', 'd23L'))
    # the two pads a finger's thickness apart, the tips level, nothing bent much from the easy hand
    return abs((a - b).length - .0185) * 90 + max(0, da.normalized().dot(db.normalized()) * -1 + .1) * .8 + sum((x - y) ** 2 for x, y in zip(q, POSE)) * .16


q = list(POSE)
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
close(q)
print('pinch', round((pad('d13L') - pad('d23L')).length, 4), [round(x, 2) for x in q])
pinch = pad('d13L').lerp(pad('d23L'), .5)
web = bone('d11L').lerp(bone('d21L', 'head'), .55)
tip = pans[-1] + Vector((.008, -.010, .044))
u = Vector((.20, .80, -.48)).normalized()
rot = frame(u, (.80, -.45, .25)) @ frame(pinch - web, (0, -1, 0)).inverted()
ml = Matrix.Translation(tip - u * .092) @ rot.to_4x4() @ Matrix.Translation(-pinch)
leftH = cut_hand('L', ml, 'handL')
LW = ml @ Vector((.233, -.012, .81))
WEB = ml @ web
PIN = ml @ pinch
hand_axis = lambda m, s: (m.to_3x3() @ Vector((0, 0, 1))).normalized()      # from the wrist up the arm
AR, AL = hand_axis(mr, -1), hand_axis(ml, 1)
bpy.data.objects.remove(hand0)

# ——— the tongs: two long iron arms from a sprung bow, bent jaws that hold the dish by its rim
sd = d.cross(Vector((0, 0, 1))).normalized()
L_ = (jaw - bow).length
arm = lambda s: [bow + d * -.012, bow + d * .01 + sd * s * .008, bow + d * .10 + sd * s * .013, bow + d * (L_ * .6) + sd * s * .015, bow + d * (L_ * .92) + sd * s * .014,
                 DISH + Vector((0, 0, .006)) - d * .033 + sd * s * .016, DISH + Vector((0, 0, .008)) - d * .004 + sd * s * .0345]
for s in (-1, 1):
    tube('tongs', arm(s), .0036, iron, 'metal', 10, taper=lambda t: 1.15 - .35 * t, flat=.75)

# ——— the tweezers and the little weight they let down into the pan
back = PIN - u * .058
sd = u.cross(Vector((0, 0, 1))).normalized()
for s in (-1, 1):
    tube('tweezers', [back, back.lerp(tip, .25) + sd * s * .0042, back.lerp(tip, .55) + sd * s * .0052, back.lerp(tip, .85) + sd * s * .0030, tip + sd * s * .0019], .0017, steel, 'metal', 8, taper=lambda t: 1.35 - .8 * t, flat=.55)
held = weight(tip + Vector((0, 0, -.0095)), .0046)
held['held'] = 'L'


# ——— the shirt: sleeves from shirt.py, a buttoned wristband
def sleeve(wrist, elbow, seed):
    w, e = Vector(wrist), Vector(elbow)
    ax = (e - w).normalized()
    side = ax.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(ax).normalized()
    base = Matrix.Translation(w) @ Matrix((side, up, ax)).transposed().to_4x4()
    d = json.load(open(os.path.join(W, 'sleeve-%d.json' % seed)))
    n, r = d['n'], d['rows']
    q = np.array(d['v'])
    g = q.reshape(r + 1, n, 3)
    for k in range(3):                       # the crumple the cloth left at the gathers, eased; less and less up the arm
        m = (np.concatenate([g[:1], g[:-1]]) + np.concatenate([g[1:], g[-1:]])) / 2      # along the arm only: the pleats stay
        g += (m - g) * np.clip(.7 - np.arange(r + 1) / 45, .1, .6)[:, None, None]
    tuck = g[:, :, 2] < .0385                # and what is under the wristband stays under it
    far = np.maximum(np.hypot(g[:, :, 0], g[:, :, 1]), 1e-6)
    k = np.where(tuck, np.minimum(1, .0365 / far), 1)
    g[:, :, 0] *= k
    g[:, :, 1] *= k
    o = mesh('sleeve', [base @ Vector(p) for p in q], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(r) for i in range(n)], lawn, 'live')
    grid_uv(o, n, r)
    prof = [(.0335, .002), (.0355, -.0005), (.0375, .001), (.0385, .008), (.0390, .020), (.0392, .031), (.0402, .036), (.0385, .040)]
    n, v, f = 72, [], []
    for r, z in prof:
        for i in range(n):
            a = math.tau * i / n
            k = 1 + .03 * math.cos(2 * a) + .012 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, z * 60 + seed)))
            v.append(base @ Vector((r * k * math.cos(a), r * k * math.sin(a), z + .0014 * math.sin(3 * a + seed))))
    f = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(prof) - 1) for i in range(n)]
    c = mesh('band', v, f, lawn, 'live')
    grid_uv(c, n, len(prof) - 1)
    modifier(c, 'SUBSURF', levels=1, render_levels=1)
    solid(c)
    for z in (.006, .031):                   # the row of stitches along each edge
        for i in range(64):
            a = math.tau * i / 64
            k = .0396 * (1 + .03 * math.cos(2 * a))
            q = [base @ Vector((k * math.cos(a + t), k * math.sin(a + t), z)) for t in (0, .028, .056)]
            tube('stitch', q, .00028, wax, 'live', 3, 1)
    a = math.radians(62 if seed == 1 else 118)
    p = base @ Vector((.0402 * math.cos(a), .0402 * math.sin(a), .019))
    nrm = (p - base @ Vector((0, 0, .019))).normalized()
    b = lathe('button', rounded([(0, 0), (.0052, 0), (.0056, .001), (.0046, .0026), (.0018, .0032), (0, .0032)]), wax, seg=28, kind='live')
    b.matrix_world = Matrix.Translation(p) @ nrm.to_track_quat('Z', 'Y').to_matrix().to_4x4()


import json
lawn = Nodes('lawn', Roughness=.9)
lawn.colour(lawn.mix(srgb(0xcfc8b8), srgb(0xe9e4d8), lawn.ramp(lawn.noise(lawn.pos(), 40, 5, .6), (.35, 0.), (.6, 1.))))
lawn.b.inputs['Subsurface Weight'].default_value = .25
lawn.b.inputs['Subsurface Radius'].default_value = (.004, .004, .003)
lawn.bump(lawn.noise(lawn.pos(), 1200, 2, .5), .0002, .6)
lawn = lawn.m
lean = lambda a, to: (a * .55 + Vector(to).normalized() * .75).normalized() * .38
sleeve(RW, RW + lean(AR, (.35, -.90, -.25)), 1)
sleeve(LW, LW + lean(AL, (-.78, -.62, -.36)), 5)
print('arms', AR, AL, RW, LW)
bpy.data.objects.remove(rig)
