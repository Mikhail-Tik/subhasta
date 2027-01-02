"""The table of the elements as a thing: a walnut case of dark tiles with brass signs, at the lamp of src/alkali (the same room, tools/alkali/room.py).
   python3 ../alkali/wood.py /tmp/a                          the wood, once
   python3 case.py OUT.png [--p] [--lit] [--scale .35] [--spp 48]   a look (png) or, with OUT.exr, the plate
   python3 case.py OUT.png --blank | --tray                  one tile, the drawer pulled out: what the page draws on
   python3 case.py --map OUT.json                            where each tile stands in both pictures
Short form of the table (ten columns, eleven rows), as in the school exam's leaflet; the same order is in src/setka/table.ts."""
import io
import json
import math
import os
import sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE + '/../alkali')
import bpy
from mathutils import Matrix, Vector
import room as K

ROWS = ['H . . . . . . He . .', 'Li Be B C N O F Ne . .', 'Na Mg Al Si P S Cl Ar . .',
        'K Ca Sc Ti V Cr Mn Fe Co Ni', 'Cu Zn Ga Ge As Se Br Kr . .', 'Rb Sr Y Zr Nb Mo Tc Ru Rh Pd', 'Ag Cd In Sn Sb Te I Xe . .',
        'Cs Ba La Hf Ta W Re Os Ir Pt', 'Au Hg Tl Pb Bi Po At Rn . .', 'Fr Ra Ac Rf Db Sg Bh Hs Mt Ds', 'Rg Cn Nh Fl Mc Lv Ts Og . .']
ORDER = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split()
NUMBER = {s: i + 1 for i, s in enumerate(ORDER)}
LIVE = ('Li', 'Na', 'Ga')                                      # a scene stands behind them
P, T = .024, .0222                                         # pitch and side of a tile
W, H, RIM, HEAD = 10 * P, 11 * P, .011, .013               # the field, the frame, the strip with the groups' numerals
LOW = .019                                                 # the drawer under the field: lanthanides and actinides
LEAN = math.radians(11)
MID = Vector((0, .05, .1415 + .0185))                              # the middle of the field
M = Matrix.Translation(MID) @ Matrix.Rotation(math.radians(90) - LEAN, 4, 'X')    # x right, y up the case, z to the viewer
FAR = 1.15
# span: metres of the case's plane from the lower to the upper edge of the picture; up: how far over the field's middle it looks
SEAT = dict(l=dict(aspect=16 / 9, span=.392, up=.006, px=1440), p=dict(aspect=.57, span=.612, up=.062, px=2500))


def font(name, weight=None):
    from fontTools.ttLib import TTFont
    f = '/tmp/s/%s%s.ttf' % (os.path.basename(name), weight or '')
    if not os.path.exists(f):
        t = TTFont(HERE + '/../../node_modules/' + name + '.woff2'); t.flavor = None
        if weight:
            from fontTools.varLib.instancer import instantiateVariableFont
            t = instantiateVariableFont(t, {'wght': weight})
        t.save(f)
    return bpy.data.fonts.load(f)


def put(o):
    o.matrix_world = M @ o.matrix_basis
    return o


def text(s, f, size, at, m, group, align='CENTER', thick=.00022):
    c = bpy.data.curves.new('t', 'FONT'); c.body = s; c.font = f; c.size = size; c.align_x = align; c.align_y = 'BOTTOM_BASELINE'
    c.extrude = thick; c.bevel_depth = .00007; c.bevel_resolution = 1; c.resolution_u = 6
    o = K.obj('t', c, None, group, False); c.materials.append(m); o.location = at
    return put(o)


def frame(x, y, z, side, w, m, group):
    a = side / 2
    for dx, dy, sx, sy in ((0, a, side, w), (0, -a, side, w), (a, 0, w, side), (-a, 0, w, side)):
        put(K.box('line', (sx + (w if sx > sy else 0), sy, .0005), (x + dx, y + dy, z), m, bevel=.00012, group=group))


def place(s):
    for r, row in enumerate(ROWS):
        q = row.split()
        if s in q:
            return (q.index(s) - 4.5) * P, (5 - r) * P, r, q.index(s)


def stained(name, k, rough):
    """small blocks of one dark board: each has its own piece of the grain"""
    m = K.mat(name, rough=rough, coat=.3, cr=.2); n, l = m.node_tree.nodes, m.node_tree.links; p = n['Principled BSDF']
    tc = n.new('ShaderNodeTexCoord'); oi = n.new('ShaderNodeObjectInfo'); ad = n.new('ShaderNodeVectorMath'); ad.operation = 'MULTIPLY_ADD'
    ad.inputs[1].default_value = (6.5, 13, 1); sc = n.new('ShaderNodeVectorMath'); sc.operation = 'SCALE'; sc.inputs['Scale'].default_value = 7.3; sc.inputs[0].default_value = (1, .71, 0)
    l.new(oi.outputs['Random'], sc.inputs['Scale']); sc.inputs[0].default_value = (7.3, 5.1, 0)
    l.new(tc.outputs['Object'], ad.inputs[0]); l.new(sc.outputs[0], ad.inputs[2])
    im = n.new('ShaderNodeTexImage'); im.image = bpy.data.images.load(K.TMP + '/wood.png'); l.new(ad.outputs[0], im.inputs['Vector'])
    hs = n.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value = k; hs.inputs['Saturation'].default_value = .95
    l.new(im.outputs[0], hs.inputs['Color']); l.new(hs.outputs[0], p.inputs['Base Color'])
    return m


def drawer(wood, brass, f, g):
    """the lower tier: a shallow drawer under the case, its front a little back from the frame, a brass knob on each side of the words"""
    low = -H / 2 - RIM - .001
    put(K.box('carcass', (W + 2 * RIM + .002, LOW, .020), (0, low - LOW / 2, -.006), wood, bevel=.0018, group=g))
    put(K.box('gap', (W + .0052, LOW - .0026, .0012), (0, low - LOW / 2, .0041), K.mat('gap', 0x0a0503, .9), bevel=0, group=g))
    put(K.box('front', (W + .004, LOW - .0042, .004), (0, low - LOW / 2, .0036), wood, bevel=.0009, group=g))
    for x in (-W / 2 + .016, W / 2 - .016):
        for r, z, h in ((.0036, .0060, .0012), (.0017, .0080, .0040), (.0031, .0106, .0034)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=r, depth=h); o = bpy.context.object; o.name = 'knob'
            b = o.modifiers.new('b', 'BEVEL'); b.width = min(r, h) * .38; b.segments = 4
            for q in o.data.polygons: q.use_smooth = True
            o.data.materials.append(brass)
            for c in list(o.users_collection): c.objects.unlink(o)
            bpy.data.collections[g].objects.link(o); o.matrix_world = M @ Matrix.Translation((x, low - LOW / 2, z))
    put(K.box('plaque', (.122, .0126, .0012), (0, low - LOW / 2, .0060), stained('plaque', .17, .42), bevel=.0004, group=g))
    text('Лантаноиды и актиноиды', f, .0106, (0, low - LOW / 2 - .0030, .0068), K.mat('goldp', 0xf0b75c, .36, 1., mottled=.06), g)


def case(lit):
    ebony, ebony2 = stained('ebony', .30 if not lit else .36, .34), stained('ebony2', .17 if not lit else .32, .42)
    gold = K.mat('gold', 0xf0b75c, .34, 1., mottled=.06)
    dim = K.mat('dimgold', 0xb08a58, .42, 1., mottled=.10) if not lit else gold
    dim2 = K.mat('dimgold2', 0x85705a, .48, 1., mottled=.10) if not lit else gold
    gold2 = K.mat('gold2', 0xc99a55, .40, 1., mottled=.08)
    bed = stained('bed', .12 if not lit else .2, .6)
    walnut = K.picture('walnut', K.TMP + '/wood.png', .36, (.60, .30), coat=.3, height=K.TMP + '/wood-h.png')
    cg, cy, mr = font('@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal'), font('@fontsource/cormorant-garamond/files/cormorant-garamond-cyrillic-600-normal'), font('@fontsource-variable/manrope/files/manrope-latin-wght-normal', 650)
    g = 'case'
    put(K.box('bed', (W + .004, H + HEAD + .004, .004), (0, HEAD / 2, -.0105), bed, group=g, bevel=0))
    top = H / 2 + HEAD
    for n, size, at in (('l', (RIM, H + HEAD + 2 * RIM, .024), (-W / 2 - RIM / 2 - .001, HEAD / 2, -.003)), ('r', (RIM, H + HEAD + 2 * RIM, .024), (W / 2 + RIM / 2 + .001, HEAD / 2, -.003)),
                        ('t', (W + .002, RIM, .024), (0, top + RIM / 2, -.003)), ('b', (W + .002, RIM, .024), (0, -H / 2 - RIM / 2 - .001, -.003))):
        put(K.box('rim-' + n, size, at, walnut, bevel=.0022, group=g))
    drawer(walnut, gold2, cy, g)
    for i, s in enumerate('I II III IV V VI VII VIII'.split()):
        x = (i - 4.5) * P + (P if i == 7 else 0)
        text(s, cg, .0092, (x, H / 2 + .0032, -.0082), gold2, g)
    # the title lies where the first period leaves six places empty
    put(K.box('title', (6 * P - .0018, T, .007), (-1 * P, 5 * P, -.0045), ebony2, bevel=.0007, group=g))
    text('Периодическая', cy, .0098, (-1 * P, 5 * P + .0016, -.0010), gold2, g)
    text('система элементов', cy, .0098, (-1 * P, 5 * P - .0078, -.0010), gold2, g)
    for s in ORDER:
        at = place(s)
        if not at:
            continue
        x, y, r, c = at; live = s in LIVE
        main = (r in (0, 1, 2)) or (c < 2 and r % 2 == 1) or (c >= 2 and r % 2 == 0 and c < 8 and r > 2)
        ink = gold if live else dim if main else dim2
        z = .0026 if live else 0.
        put(K.box('tile', (T, T, .008), (x, y, z - .005), ebony if main else ebony2, bevel=.0008, group=g))
        z -= .0010 - .00018
        if live or main:
            frame(x, y, z, T - .0036, .00052 if live else .00030, ink, g)
        text(s, cg, .0152, (x + (.0008 if len(s) < 2 else .0003), y - .0062, z), ink, g)
        text(str(NUMBER[s]), mr, .0050, (x - T / 2 + .0030, y + T / 2 - .0070, z), ink, g, 'LEFT', .00014)


def seat(way):
    v = SEAT[way]
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); K.C.scene.collection.objects.link(o); K.C.scene.camera = o
    c.sensor_fit = 'VERTICAL'; c.angle = 2 * math.atan(v['span'] / 2 / FAR); c.clip_start = .01
    o.matrix_world = M @ Matrix.Translation((0, v['up'], FAR))
    c.dof.use_dof = True; c.dof.focus_distance = FAR; c.dof.aperture_fstop = 2.4; c.lens_unit = 'FOV'
    return v


def warm(at, to, energy, size, color=(1., .60, .28)):
    c = bpy.data.lights.new('warm', 'AREA'); c.energy = energy; c.size = size; c.color = color
    o = bpy.data.objects.new('warm', c); K.C.scene.collection.objects.link(o); o.location = at
    o.rotation_euler = (Vector(to) - Vector(at)).to_track_quat('-Z', 'Y').to_euler()


def blank(out, px=640, spp=64):
    """one lit tile without its brass, for the page to draw on when a tile comes close"""
    build('l', True)
    for o in bpy.data.collections['case'].objects:
        o.hide_render = True
    put(K.box('one', (T, T, .008), (0, 0, -.005), stained('near', .24, .34), bevel=.0008, group='near'))
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); K.C.scene.collection.objects.link(o); K.C.scene.camera = o
    c.sensor_fit = 'VERTICAL'; c.angle = 2 * math.atan(T / 2 / (FAR + .001)); c.clip_start = .01; o.matrix_world = M @ Matrix.Translation((0, 0, FAR))
    K.engine((px, px), spp); s = K.C.scene; s.render.image_settings.file_format = 'PNG'; s.render.filepath = out; bpy.ops.render.render(write_still=True)


def tray(out, px=1260, spp=64):
    """the drawer pulled out, empty, from straight above: seven places by two; the page lays the tiles in it"""
    build('l', True)
    for o in bpy.data.collections['case'].objects:
        o.hide_render = True
    r, w, h, g = .006, 7 * P, 2 * P, 'tray'; wood = K.picture('walnut2', K.TMP + '/wood.png', .36, (.60, .30), coat=.3, height=K.TMP + '/wood-h.png')
    put(K.box('bed', (w + .004, h + .004, .004), (0, 0, -.0105), stained('bed2', .2, .6), group=g, bevel=0))
    for n, size, at in (('l', (r, h + 2 * r, .020), (-w / 2 - r / 2, 0, -.005)), ('r', (r, h + 2 * r, .020), (w / 2 + r / 2, 0, -.005)), ('t', (w, r, .020), (0, h / 2 + r / 2, -.005)), ('b', (w, r, .020), (0, -h / 2 - r / 2, -.005))):
        put(K.box('side-' + n, size, at, wood, bevel=.0014, group=g))
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); K.C.scene.collection.objects.link(o); K.C.scene.camera = o
    tall = h + 2 * r; c.sensor_fit = 'VERTICAL'; c.angle = 2 * math.atan(tall / 2 / (FAR - .005)); c.clip_start = .01; o.matrix_world = M @ Matrix.Translation((0, 0, FAR))
    K.engine((px, round(px * tall / (w + 2 * r) / 2) * 2), spp); s = K.C.scene; s.render.image_settings.file_format = 'PNG'; s.render.filepath = out; bpy.ops.render.render(write_still=True)


def build(way, lit):
    for o in list(bpy.data.objects):
        bpy.data.objects.remove(o)
    K.table(); K.back(); K.light(); case(lit)
    if way == 'l':
        K.lamp(Vector((-.232, -.035, 0)))
    else:
        for i, (w, h) in enumerate(((.20, .036), (.185, .030), (.19, .040), (.17, .066))):
            K.box('under', (w, .15, h), (.085 + .006 * (i % 2), .20, sum(x[1] for x in ((.20, .036), (.185, .030), (.19, .040), (.17, .066))[:i]) + h / 2), (K.leather, K.leather2)[i % 2], .05 * (i - 1.5), .004, 'back')
        K.lamp(Vector((.074, .195, .172)))
    # the lamp's own light cannot reach the face of the case evenly: a second flame stands by the viewer's left hand, out of the picture
    warm((-.36, -.26, .40), MID + Vector((-.04, 0, 0)), 3.2 if not lit else 5.2, .06)
    # what the brass looks at: a dim wall with the lamplight on it, behind the viewer
    warm((-.45, -1.5, .75), MID, 3.4 if not lit else 7.5, 1.0)


def crop(way):
    v = SEAT[way]; h = v['span']; w = h * v['aspect']; part = lambda x, y: (x / w + .5, .5 - (y - v['up']) / h)
    return part(-W / 2 - RIM, H / 2 + HEAD + RIM) + part(W / 2 + RIM, -H / 2 - RIM)


def low(way):
    """how far down the picture the drawer ends"""
    v = SEAT[way]; return .5 + (H / 2 + RIM + LOW + .001 + v['up']) / v['span']


if __name__ == '__main__':
    a = sys.argv; opt = lambda k, d: a[a.index(k) + 1] if k in a else d
    if a[1] == '--map':
        out = {}
        for way, v in SEAT.items():
            h = v['span']; w = h * v['aspect']
            # in parts of the picture, from its upper left corner
            part = lambda x, y, z=0.: ((x * FAR / (FAR - z)) / w + .5, .5 - ((y - v['up']) * FAR / (FAR - z)) / h)
            x0, y0 = part(-4.5 * P, 5 * P)
            out[way] = dict(aspect=round(v['aspect'], 5), x=round(x0, 5), y=round(y0, 5), dx=round(P / w, 5), dy=round(P / h, 5), side=round(T / P, 4),
                            case=[round(q, 5) for q in crop(way)], low=round(low(way), 5))
        json.dump(out, open(a[2], 'w'), indent=1); sys.exit()
    if '--tray' in a:
        tray(a[1]); sys.exit()
    if '--blank' in a:
        blank(a[1]); sys.exit()
    way, lit = 'p' if '--p' in a else 'l', '--lit' in a
    v = SEAT[way]; build(way, lit); seat(way)
    k = float(opt('--scale', 1)); size = (round(v['px'] * v['aspect'] * k / 2) * 2, round(v['px'] * k / 2) * 2)
    K.engine(size, int(opt('--spp', 48)))
    s = K.C.scene; s.render.image_settings.file_format = 'PNG'; s.render.filepath = a[1]
    if '--crop' in a:        # the case alone: the page lays it over the dark picture
        x0, y0, x1, y1 = crop(way); s.render.use_border = s.render.use_crop_to_border = True
        s.render.border_min_x, s.render.border_max_x, s.render.border_min_y, s.render.border_max_y = x0, x1, 1 - y1, 1 - y0
    import time; t = time.time(); bpy.ops.render.render(write_still=True); print('took', round(time.time() - t), 's', size)
