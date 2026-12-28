# The two hands at work (run by bench.py in its own namespace).
# Hands: MakeHuman HM08 with a MakeHuman Skins 02 skin (CC0), the very hands of the courier (codex/astra-g1, courier/camp.glb).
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
    c = k.mix(t.outputs[0], srgb(0xffd9c4), 1., 'MULTIPLY')
    red = k.noise(k.pos(), 34, 4, .5)
    c = k.mix(c, srgb(0xe58a70), k.ramp(red, (.46, 0.), (.72, .30)), 'MULTIPLY')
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
    k.b.inputs['Subsurface Radius'].default_value = (.008, .003, .0015)
    k.b.inputs['Subsurface Scale'].default_value = 1.
    return k.m


skin = skin_finish()
nail = earthy('nail', 0xb98a78, 0xcaa08e, 0xd8b6a4, 60, .3, .0002)
wool = Nodes('wool', Roughness=.93)
wv = wool.noise(wool.pos(), 700, 3, .7)
wool.colour(wool.mix(srgb(0x3a2a22), srgb(0x5c4537), wool.ramp(wool.noise(wool.pos(), 26, 6, .6), (.32, 0.), (.7, 1.))))
wool.bump(wv, .0006, 1.)
wool.b.inputs['Sheen Weight'].default_value = .5
wool.b.inputs['Sheen Roughness'].default_value = .5
wool = wool.m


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


def set_hand(side, at, F, B, name):
    """cut one hand out of the pair, posed, and lay it so that the metacarpals look along F, the back of the hand along B"""
    bpy.context.view_layer.update()
    s = -1 if side == 'R' else 1
    o = hand0.copy()
    o.data = hand0.data.copy()
    link(o, 'live')
    solid(o)
    o.parent = None
    bm = bmesh.new()
    bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.x * s < 0], context='VERTS')
    bm.to_mesh(o.data)
    bm.free()
    F = Vector(F).normalized()
    B = Vector(B)
    B = (B - F * B.dot(F)).normalized()
    to = Matrix((B, F, B.cross(F))).transposed()
    b0, f0 = Vector((s, 0, 0)), Vector((0, 0, -1))
    fr = Matrix((b0, f0, b0.cross(f0))).transposed()
    rot = to @ fr.inverted()
    wrist = Vector((s * .233, -.012, .81))
    m = Matrix.Translation(Vector(at)) @ rot.to_4x4() @ Matrix.Translation(-wrist)
    o.data.transform(m)
    o.matrix_world = Matrix()
    o.name = name
    o.data.materials.clear()
    o.data.materials.append(skin)
    o.data.shade_smooth()
    return o, m


import bmesh
fingers('R', ((.62, 1.05, .55), (.78, 1.2, .6), (.88, 1.25, .62), (.98, 1.2, .6)),
        ((.30, .05, .30), (.30, .10, .22), (.42, -.10, .1)), (-.06, 0, .05, .1))
RW = Vector((.375, .165, .925))
rightH, mr = set_hand('R', RW, (-.16, .97, -.04), (.40, .10, .9), 'handR')
fingers('L', ((.70, .72, .30), (.78, .86, .40), (.66, 1.05, .6), (.62, 1.1, .7)),
        ((.52, -.10, .52), (.10, .10, .16), (.12, .05, .1)), (.03, 0, -.05, -.12))
LW = Vector((-.315, .405, 1.035))
leftH, ml = set_hand('L', LW, (.30, .93, -.16), (-.42, .12, .9), 'handL')
probe = lambda side, m, name: m @ (rig.matrix_world @ rig.pose.bones[name].tail)
hand0.hide_render = True
bpy.data.objects.remove(hand0)

# ——— the tongs: two long iron arms from a sprung bow, bent jaws that hold the dish by its rim
jaw = DISH + Vector((-.012, -.034, .012))
bow = Vector((.352, .135, .905))
d = (jaw - bow).normalized()
sd = d.cross(Vector((0, 0, 1))).normalized()
L_ = (jaw - bow).length
arm = lambda s: [bow + d * -.012, bow + d * .01 + sd * s * .008, bow + d * .10 + sd * s * .013, bow + d * (L_ * .6) + sd * s * .015, bow + d * (L_ * .92) + sd * s * .014,
                 DISH + Vector((0, 0, .006)) - d * .033 + sd * s * .016, DISH + Vector((0, 0, .008)) - d * .004 + sd * s * .0345]
for s in (-1, 1):
    tube('tongs', arm(s), .0036, iron, 'metal', 10, taper=lambda t: 1.15 - .35 * t, flat=.75)

# ——— the tweezers and the little weight they let down into the pan
tip = pans[-1] + Vector((-.004, -.004, .046))
pin = (probe('L', ml, 'd13L') + probe('L', ml, 'd23L')) / 2
u = (tip - pin).normalized()
back = pin - u * .055
sd = u.cross(Vector((0, 0, 1))).normalized()
for s in (-1, 1):
    tube('tweezers', [back, back.lerp(tip, .25) + sd * s * .0042, back.lerp(tip, .55) + sd * s * .0052, back.lerp(tip, .85) + sd * s * .0030, tip + sd * s * .0019], .0017, steel, 'metal', 8, taper=lambda t: 1.35 - .8 * t, flat=.55)
weight(tip + Vector((0, 0, -.0125)), .0050)


# ——— sleeves: cloth let fall on the arm and pushed up towards the elbow, so the folds are its own
def sleeve(name, wrist, elbow, seed):
    w, e = Vector(wrist), Vector(elbow)
    ax = (e - w).normalized()
    side = ax.cross(Vector((0, 0, 1))).normalized()
    up = side.cross(ax).normalized()
    ln = (e - w).length
    limb = lathe('limb', [(0, -.02), (.031, -.01), (.036, .06), (.046, .16), (.052, .28), (.054, ln + .2), (0, ln + .21)], None, seg=32)
    basis = Matrix((side, up, ax)).transposed().to_4x4()
    limb.matrix_world = Matrix.Translation(w) @ basis
    bpy.context.view_layer.update()
    limb.modifiers.new('c', 'COLLISION')
    limb.collision.thickness_outer = .003
    n, rows, v, f = 84, 104, [], []
    a0, a1 = .115, ln + .16
    for j in range(rows + 1):
        t = j / rows
        for i in range(n):
            a = math.tau * i / n
            r = .070 + .018 * t + .002 * noise.noise(Vector((math.cos(a) * 2, math.sin(a) * 2, t * 9 + seed)))
            z = a0 + (a1 - a0) * t
            v.append(w + ax * z + side * math.cos(a) * r + up * (math.sin(a) * r - .010))
    for j in range(rows):
        for i in range(n):
            p, q = j * n + i, j * n + (i + 1) % n
            f.append((p, q, q + n, p + n))
    o = mesh(name, v, f, wool, 'live')
    g = o.vertex_groups.new(name='pin')
    g.add(list(range(n * 2)) + list(range(rows * n - n, rows * n + n)), 1., 'REPLACE')
    key = o.shape_key_add(name='Basis')
    k2 = o.shape_key_add(name='push')
    for i in list(range(rows * n - n, rows * n + n)):
        k2.data[i].co = Vector(v[i]) - ax * .085
    for i in range(n * 2):
        k2.data[i].co = Vector(v[i]) + ax * .012
    k2.value = 0
    k2.keyframe_insert('value', frame=1)
    k2.value = 1
    k2.keyframe_insert('value', frame=26)
    m = o.modifiers.new('cloth', 'CLOTH')
    st = m.settings
    st.quality, st.mass, st.tension_stiffness, st.compression_stiffness, st.shear_stiffness, st.bending_stiffness = 6, .32, 26, 22, 9, .9
    st.vertex_group_mass = 'pin'
    m.collision_settings.collision_quality = 3
    m.collision_settings.distance_min = .003
    m.collision_settings.use_self_collision = True
    m.collision_settings.self_distance_min = .0025
    m.point_cache.frame_end = 40
    for fr in range(1, 41):
        scene.frame_set(fr)
    solid(o)
    o.data.shade_smooth()
    s = modifier(o, 'SUBSURF', levels=1, render_levels=1)
    solid(o)
    bpy.data.objects.remove(limb)
    scene.frame_set(1)
    # the turned-back cuff, broad as the fashion was, three buttons, the shirt's linen gathered below it
    base = Matrix.Translation(w) @ basis
    loc = lambda r, a, z, dz=-.006: base @ Vector((math.cos(a) * r, math.sin(a) * r + dz, z))
    v, f, n = [], [], 96
    ring = [(.057, .050), (.064, .046), (.0715, .047), (.0755, .052), (.0800, .100), (.0845, .150), (.0855, .156), (.0835, .160), (.079, .157), (.073, .12)]
    for r, z in ring:
        for i in range(n):
            a = math.tau * i / n
            k = 1 + .028 * math.sin(2 * a + seed) + .016 * noise.noise(Vector((math.cos(a) * 2.2, math.sin(a) * 2.2, z * 16 + seed)))
            v.append(loc(r * k, a, z + .004 * noise.noise(Vector((math.cos(a), math.sin(a), seed + 4)))))
    for j in range(len(ring) - 1):
        for i in range(n):
            p, q = j * n + i, j * n + (i + 1) % n
            f.append((p, q, q + n, p + n))
    c = mesh(name + 'cuff', v, f, wool, 'live')
    modifier(c, 'SUBSURF', levels=1, render_levels=1)
    solid(c)
    for i in range(3):
        a = math.radians(104 + (i - 1) * 27)
        p = loc(.0815, a, .104)
        nrm = (p - loc(0, 0, .104)).normalized()
        b = lathe('button', rounded([(0, 0), (.0085, 0), (.0092, .0015), (.007, .004), (.003, .0052), (0, .0054)]), brass, seg=28, kind='metal')
        b.matrix_world = Matrix.Translation(p) @ nrm.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        tube('hole', [loc(.0822, a + .02, .118), loc(.0835, a + .02, .134), loc(.0845, a + .02, .148)], .0011, leather, 'live', 6)
    v, f, n, m_ = [], [], 260, 16
    for j in range(m_ + 1):
        t = j / m_
        for i in range(n):
            a = math.tau * i / n
            wave = math.sin(a * 17 + 1.6 * math.sin(a * 5 + seed)) * .6 + math.sin(a * 29 + seed + 2 * math.sin(3 * a)) * .4
            r = .041 + .017 * t ** 1.1 + wave * (.0012 + .0075 * t ** 1.3)
            z = .066 - .062 * t + .003 * math.cos(a * 11) * t
            q = loc(r, a, z)
            q.z -= .006 * t * t
            v.append(q)
    for j in range(m_):
        for i in range(n):
            p, q = j * n + i, j * n + (i + 1) % n
            f.append((p, q, q + n, p + n))
    ru = mesh(name + 'ruffle', v, f, lawn, 'live')
    modifier(ru, 'SOLIDIFY', thickness=.0006)
    solid(ru)
    return o


lawn = Nodes('lawn', Roughness=.9)
lawn.colour(lawn.mix(srgb(0xcfc8b8), srgb(0xe9e4d8), lawn.ramp(lawn.noise(lawn.pos(), 40, 5, .6), (.35, 0.), (.6, 1.))))
lawn.b.inputs['Subsurface Weight'].default_value = .25
lawn.b.inputs['Subsurface Radius'].default_value = (.004, .004, .003)
lawn.bump(lawn.noise(lawn.pos(), 1200, 2, .5), .0002, .6)
lawn = lawn.m
if not os.environ.get('NOSLEEVE'):
    sleeve('sleeveR', RW, RW + Vector((.075, -.36, -.03)), 1.)
    sleeve('sleeveL', LW, LW + Vector((-.13, -.34, -.03)), 5.)
bpy.data.objects.remove(rig)
