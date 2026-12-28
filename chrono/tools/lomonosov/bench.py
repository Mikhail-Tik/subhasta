"""The bench by the window, autumn 1756, from Lomonosov's own eyes. A model in metres: x to the viewer's right, y away, z up.

  python bench.py <work dir> look [width] [samples]   a Cycles picture of the frame, to judge shapes and light
  python bench.py <work dir> save                      bench.blend for bake.py

What the sources give and what is ours is told on the page itself (chrono/src/lomonosov/card.ts LINES)."""
import math
import os
import random
import sys
import bpy
from mathutils import Matrix, Quaternion, Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: F403
import kit

W = sys.argv[1]
R = kit.R
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
TOP = .76                                   # the table's top
image = lambda n: bpy.data.images.load(os.path.join(W, n))

# ———————————————————————————————————————————————— finishes
pine = wood('pine', 0x4a2d17, 0x7d522c, 0xa87a48, (1, .05, 1), 0x1c110a, .5, 1., .8)
oak = wood('oak', 0x4a2c16, 0x704523, 0x966439, (1, 1, .06), 0x26150b, .4)
oakX = wood('oakX', 0x4a2c16, 0x734725, 0x99673b, (.06, 1, 1), 0x26150b, .4)
walnut = wood('walnut', 0x23130a, 0x42261a, 0x5e3a24, (.07, 1, 1), 0x120905, .36, 1.4)
plank = wood('plank', 0x33251a, 0x584331, 0x7a624a, (1, .05, 1), 0x1b140e, .8, .8)
plankX = wood('plankX', 0x33251a, 0x584331, 0x7a624a, (.05, 1, 1), 0x1b140e, .8, .8)
plankZ = wood('plankZ', 0x33251a, 0x584331, 0x7a624a, (1, 1, .05), 0x1b140e, .8, .8)
pineZ = wood('pineZ', 0x4a2d17, 0x7d522c, 0xa87a48, (1, 1, .05), 0x1c110a, .5, 1., .8)
oakY = wood('oakY', 0x4a2c16, 0x704523, 0x966439, (1, .06, 1), 0x26150b, .4)
brass = metal('brass', 0xd9ab58, 0x9c7434, .22, 0x5b4a26)
gilt = metal('gilt', 0xe6be6a, 0xc79a4c, .16)
steel = metal('steel', 0xa8a7a2, 0x6f6c68, .3, 0x4a3527)
iron = metal('iron', 0x4d4945, 0x2c2826, .52, 0x5a3520, .0008)
lead = metal('lead', 0x8d9094, 0x5d6064, .5)
redcu = metal('redcu', 0xf0956c, 0xd0704a, .3, 0x8a4630)
clay = earthy('clay', 0x8f7a63, 0xb09a7e, 0xc8b496, 20, .9, .0009, 0x5a4636)
sooty = earthy('sooty', 0x221c18, 0x4f4137, 0x8a745f, 13, .93, .0014, 0x120e0c)
plaster = earthy('plaster', 0xa79a86, 0xbfb39e, 0xcfc5b2, 2.4, .95, .003, 0x8d7d68)
floor = earthy('floor', 0x2f2621, 0x4d4037, 0x685a4d, 5, .82, .003, 0x1f1916)
brick = earthy('brick', 0x4e2d21, 0x744634, 0x8c5f49, 7, .92, .003, 0x33201a)
char = earthy('char', 0x0b0a0a, 0x191716, 0x2f2b28, 40, .7, .002)
ash = earthy('ash', 0x6f6963, 0x96908a, 0xb5b0a8, 30, .98, .002)
oxide = earthy('oxide', 0x0c0a0b, 0x1a1617, 0x2c2627, 160, .82, .0012)
filings = metal('filings', 0xe88a5e, 0xb75e3c, .34, 0x6d3322, .002)
green = earthy('green', 0x1f4d3a, 0x32694f, 0x4d8567, 50, .96, .0012)
white = earthy('white', 0xc6c0b2, 0xdcd7ca, 0xe9e5db, 40, .97, .0012)
wax = earthy('wax', 0xb79f6c, 0xcab585, 0xdac99f, 16, .55, .0006)
linen = earthy('linen', 0xb5ab98, 0xcdc4b2, 0xdcd5c6, 60, .96, .0006)
stone = earthy('stone', 0x6c6964, 0x8a8780, 0xa09d95, 9, .8, .0012)
leather = earthy('leather', 0x2c170d, 0x4a2817, 0x633a22, 26, .55, .0009, 0x1b0e08)
ink = earthy('ink', 0x07070a, 0x0b0b10, 0x111118, 9, .12, 0)
cork = earthy('cork', 0x7a5432, 0x9c7046, 0xb98c5c, 70, .92, .001)
clear = glass('clear', 0xe9f1ea)
greenish = glass('greenish', 0xb9cdb0)
seaglass = glass('seaglass', 0x2fa6a8, gloss=.05)
beryl = glass('beryl', 0x67b991, gloss=.05)
ruby = glass('ruby', 0xb3122a, gloss=.05)
crystal = glass('crystal', 0xdfe9ea, gloss=.04)
vitriol = glass('vitriol', 0x1766c4, seeds=False)
liver = earthy('liver', 0x35100a, 0x561c10, 0x74291a, 24, .12, .0002)
enamel = earthy('enamel', 0xc4c7bd, 0xd9dbd2, 0xe6e7e0, 30, .16, .0002)
embers = glow('embers', 0xffc04a, 0xff7a10, 5, 34)
melt = glow('melt', 0xffc452, 0xff7d14, 5, 90)
leafL, leafR, noteP = (picture(n, image(n + '.png')) for n in ('leaf-l', 'leaf-r', 'note'))


def scatter(name, n, where, size, mat, kind='still', shape=4):
    """crumbs: `where()` gives x, y and the height they lie on"""
    v, f = [], []
    for _ in range(n):
        x, y, z = where()
        s = size * (.35 + 1.1 * R.random() ** 2)
        base = len(v)
        q = Quaternion((R.random() - .5, R.random() - .5, R.random() - .5, R.random() - .5)).normalized()
        for p in ((1, 0, 0), (-1, .2, 0), (0, 1, 0), (.1, -1, 0), (0, 0, .7), (0, .1, -.7)):
            d = q @ (Vector(p) * s * (.5 + R.random() * .7))
            v.append(Vector((x, y, z + s * .4)) + d)
        f += [(base + a, base + b, base + c) for a, b, c in ((0, 2, 4), (2, 1, 4), (1, 3, 4), (3, 0, 4), (2, 0, 5), (1, 2, 5), (3, 1, 5), (0, 3, 5))]
    return mesh(name, v, f, mat, kind, smooth=False)


def spill(cx, cy, sx, sy, z=TOP):
    return lambda: (cx + R.gauss(0, sx), cy + R.gauss(0, sy), z)


def heap(name, r, h, mat, loc, kind='still', seed=1., grain=.0016, n=46):
    """powder in a dish or on a paper"""
    v, f = [(0, 0, h)], []
    for j in range(1, 17):
        q = j / 16
        for i in range(n):
            a = math.tau * i / n
            rr = r * q * (1 + .12 * noise.noise(Vector((math.cos(a) * 1.3, math.sin(a) * 1.3, seed))))
            z = h * (1 - q ** 1.7) + grain * noise.noise(Vector((rr * math.cos(a), rr * math.sin(a), seed)) / (r * .16)) * (1 - q ** 5)
            v.append((rr * math.cos(a), rr * math.sin(a), z))
    for i in range(n):
        f.append((0, 1 + i, 1 + (i + 1) % n))
        for j in range(15):
            a, b = 1 + j * n + i, 1 + j * n + (i + 1) % n
            f.append((a, a + n, b + n, b))
    return place(mesh(name, v, f, mat, kind), loc)


# ———————————————————————————————————————————————— the room
XW, YB = -.64, 7.2                          # the window wall's face; the far wall
wins = [(.62, 1.72), (3.35, 4.45), (5.7, 6.8)]
Z0, Z1, H = 1.12, 2.92, 4.6
prev = -2.4
for i, (a, b) in enumerate(wins + [(YB + .2, YB + .2)]):
    box('wall', (.6, a - prev, H), (XW - .3, (a + prev) / 2, H / 2), plaster, bevel=.012, cuts=5, wear=.006)
    if a < YB:
        box('sill', (.6, b - a, Z0), (XW - .3, (a + b) / 2, Z0 / 2), plaster, bevel=.012, cuts=4, wear=.005)
        box('lintel', (.6, b - a, H - Z1), (XW - .3, (a + b) / 2, (H + Z1) / 2), plaster, bevel=.012, cuts=4, wear=.005)
        box('board', (.42, b - a - .01, .035), (XW - .19, (a + b) / 2, Z0 + .017), oakY, bevel=.006, wear=.002)
        # the sash: small panes, five high and three wide
        x, m = XW - .42, (a + b) / 2
        for y in [a + .03 + k * (b - a - .06) / 3 for k in range(4)]:
            box('bar', (.045, .055 if y in (a + .03, b - .03) else .026, Z1 - Z0), (x, y, (Z0 + Z1) / 2), plankZ, bevel=.005)
        for k in range(6):
            z = Z0 + .05 + k * (Z1 - Z0 - .1) / 5
            box('bar', (.045, b - a, .06 if k in (0, 5) else .026), (x, m, z), plank, bevel=.005)
        pane = mesh('pane', [(x, a, Z0), (x, b, Z0), (x, b, Z1), (x, a, Z1)], [(0, 1, 2, 3)], None, 'yard')
        y0 = mesh('yard', [(x - .9, m - 1.6, .2), (x - .9, m + 2.6, .2), (x - .9, m + 2.6, 3.6), (x - .9, m - 1.6, 3.6)], [(0, 1, 2, 3)], None, 'yard',
                  uv=lambda c, m=m: ((c.y - m + 1.6) / 4.2, (c.z - .2) / 3.4))
        bpy.data.objects.remove(pane)
        k = Nodes('yard')
        k.b.inputs['Base Color'].default_value = (0, 0, 0, 1)
        k.b.inputs['Roughness'].default_value = 1
        t = k.n('TexImage', {'Vector': k.n('UVMap', uv_map='art').outputs[0]})
        t.image = image('yard.png')
        k.t.links.new(t.outputs[0], k.b.inputs['Emission Color'])
        k.b.inputs['Emission Strength'].default_value = 1.5
        y0.data.materials.append(k.m)
        prev = b
box('floor', (9, 10, .1), (3.6, 2.4, -.05), floor, bevel=0, cuts=3)
box('ceiling', (9, 10, .1), (3.6, 2.4, H + .05), plaster, bevel=0, cuts=3)
box('far', (9, .4, H), (3.6, YB + .2, H / 2), plaster, bevel=0, cuts=8, wear=.012)
box('rear', (9, .2, H), (3.6, -2.4, H / 2), plaster, bevel=0)
box('side', (.2, 10, H), (8.1, 2.4, H / 2), plaster, bevel=0)
box('beam', (9, .26, .3), (3.6, 1.9, H - .15), oakX, bevel=.02, wear=.01, cuts=3)
box('beam', (9, .26, .3), (3.6, 4.9, H - .15), oakX, bevel=.02, wear=.01, cuts=3)
# the hearth in the middle of the hall: 2 by 1½ sazhens, waist high; the hood on four iron rods
hx, hy = 3.95, 3.5
for row in range(6):                        # courses of brick on the two faces that show
    z = .07 + row * .135
    for i in range(17):
        ox = hx - 1.6 + (.13 if row % 2 else 0) + i * .27
        if ox < hx + 1.55:
            box('b', (.255, .13, .12), (ox + .1, hy - 1.95 + R.gauss(0, .003), z), brick, (0, 0, R.gauss(0, .5)), .008, seg=1)
        oy = hy - 1.93 + (.13 if row % 2 else 0) + i * .27
        if oy < hy + 1.9:
            box('b', (.13, .255, .12), (hx - 1.62 + R.gauss(0, .003), oy + .1, z), brick, (0, 0, R.gauss(0, .5)), .008, seg=1)
box('hearth', (3.2, 3.9, .8), (hx, hy, .4), sooty, bevel=.02)
box('slab', (3.36, 4.06, .06), (hx, hy, .85), sooty, bevel=.02, cuts=4, wear=.008)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('rod', (.06, .06, 1.6), (hx + sx * 1.55, hy + sy * 1.9, 1.66), iron, bevel=.012)
v = []
for z, a, b in ((2.42, 1.78, 2.13), (2.7, 1.74, 2.09), (H + .05, .7, .75)):
    v += [(hx - a, hy - b, z), (hx + a, hy - b, z), (hx + a, hy + b, z), (hx - a, hy + b, z)]
rough(solid((lambda o: (modifier(o, 'SUBSURF', subdivision_type='SIMPLE', levels=5, render_levels=5), o)[1])(
    mesh('hood', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11)], sooty, smooth=False))), .01, .4)
box('hoodrim', (3.6, .1, .12), (hx, hy - 2.14, 2.44), oakX, bevel=.012, wear=.004, cuts=3)
box('hoodrim', (.1, 4.3, .12), (hx - 1.79, hy, 2.44), oak, bevel=.012, wear=.004, cuts=3)
# furnaces standing on it: a brick wind furnace with its fire, an iron-bound athanor, a sand bath
box('furnace', (.74, .72, .74), (2.95, 4.45, 1.25), brick, bevel=.03, cuts=5, wear=.012)
box('mouth', (.34, .05, .26), (2.95, 4.085, 1.12), embers, bevel=.02, cuts=6, wear=.03, kind='fire')
box('arch', (.5, .06, .07), (2.95, 4.08, 1.30), sooty, bevel=.02)
lathe('athanor', [(.27, 0), (.28, .5), (.24, .95), (.16, 1.12), (.13, 1.3), (.0, 1.32)], sooty, (3.6, 3.2, .88), wear=.02)
for z in (1.1, 1.55):
    lathe('hoop', [(.283, 0), (.296, 0), (.296, .04), (.283, .04), (.283, 0)], iron, (3.6, 3.2, z))
lathe('bath', [(.0, 0), (.24, 0), (.27, .2), (.25, .2), (.22, .16), (0, .17)], iron, (2.75, 3.25, .88))
place(heap('fire', .3, .1, embers, (0, 0, 0), 'fire', 5, .05), (2.72, 1.95, .885))
# shelves of glass along the far wall, a door
for z in (1.25, 1.75, 2.25):
    box('shelf', (2.7, .3, .035), (.95, YB - .16, z), plankX, bevel=.006, cuts=4, wear=.006)
for x in (-.35, .95, 2.25):
    box('post', (.05, .3, 1.7), (x, YB - .16, 1.7), plankZ, bevel=.006)
box('doorframe', (1.15, .12, 2.2), (3.4, YB - .02, 1.1), oak, bevel=.02)
box('door', (.95, .1, 2.05), (3.4, YB - .07, 1.03), plankZ, bevel=.01, cuts=4, wear=.004)


def retort(loc, turn, r, kind='glass', m=greenish, tilt=0):
    prof = [(0, -r)] + [(r * math.sin(a), -r * math.cos(a)) for a in [k * math.pi / 22 for k in range(1, 19)]]
    body = lathe('retort', [(p, z * 1.04) for p, z in prof] + [(r * .42, r * .98), (r * .36, r * 1.12)], m, loc, (0, 0, turn), 40, .004 * r, kind)
    c = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    L = Vector(loc)
    f = lambda a, b: L + Vector((c[0] * a * r, c[1] * a * r, b * r))
    tube('neck', [f(0, 1.05), f(.35, 1.55), f(1.0, 1.62), f(1.9, 1.05 + tilt), f(3.2, .1 + tilt)], r * .37, m, kind, 24, taper=lambda t: 1 - .62 * t)


for i in range(30):
    x, z = -.2 + R.random() * 2.35, R.choice((1.27, 1.77, 2.27))
    k = R.random()
    s = .06 + R.random() * .06
    if k < .3:
        lathe('jar', rounded([(0, 0), (s, 0), (s * 1.06, s * 1.3), (s * .6, s * 1.9), (s * .66, s * 2.1), (0, s * 2.1)]), R.choice((clay, enamel, sooty)), (x, YB - .15 + R.gauss(0, .03), z), seg=28)
    elif k < .75:
        lathe('phial', rounded([(0, 0), (s, 0), (s, s * .9), (s * .3, s * 1.7), (s * .28, s * 2.6), (s * .36, s * 2.7)]), R.choice((greenish, clear, vitriol, beryl)), (x, YB - .15 + R.gauss(0, .03), z), seg=18, kind='glass')
    else:
        lathe('cruc', [(0, 0), (s * .5, 0), (s * .8, s * 1.4), (s * .7, s * 1.4), (s * .4, .02), (0, .02)], clay, (x, YB - .15, z), seg=20)
box('stool', (.36, .36, .04), (1.55, 3.1, .5), plank, (0, 0, 24), .01, .003, 3)
for a in range(4):
    q = math.radians(24 + 45 + 90 * a)
    box('leg', (.04, .04, .5), (1.55 + math.cos(q) * .19, 3.1 + math.sin(q) * .19, .25), plankZ)
place(tube('rope', [(1.4, 5.2, 0), (1.5, 5.3, .02), (1.65, 5.15, 0), (1.5, 5.05, .02)], .02, cork), (0, 0, .02))
box('coalbox', (.7, 1.3, .55), (.25, 4.9, .28), plank, (0, 0, 6), .01, .006, 4)
place(heap('coal', .42, .22, char, (0, 0, 0), 'still', 8, .09), (.25, 4.9, .5), scale=(.7, 1.35, 1))

# ———————————————————————————————————————————————— the table: ten chetverts by five, boards not quite flush
x = -.56
for i, w in enumerate((.17, .205, .16, .19, .165)):
    box('board', (w - .003, 1.86, .042), (x + w / 2, .93 + R.gauss(0, .004), TOP - .021 + (.0008, -.0006, .0004, -.001, .0005)[i]), pine, (R.gauss(0, .05), 0, 0), .0035, .0012, 7, seg=3)
    x += w
for sx, sy in ((-.5, .1), (.27, .1), (-.5, 1.76), (.27, 1.76)):
    box('leg', (.075, .075, .72), (sx, sy, .36), pineZ)
box('apron', (.8, .03, .12), (-.11, .07, .66), pine)

# the assay balance «behind glass»: an oak lantern, its front sash slid up
BX, BY, BW, BD, BH = -.060, .72, .545, .25, .5
B0 = TOP + .001
bt = lambda *p: (BX + p[0], BY + p[1], B0 + p[2])
box('case', (BW + .05, BD + .05, .05), bt(0, 0, .03), oakX, bevel=.007, wear=.0006, cuts=3, seg=3)
box('drawer', (.34, .008, .028), bt(0, -BD / 2 - .026, .03), walnut, bevel=.003)
lathe('knob', rounded([(0, 0), (.004, 0), (.003, .006), (.007, .011), (.005, .016), (0, .017)]), brass, bt(0, -BD / 2 - .03, .03), (90, 0, 0), 20, kind='metal')
for sx in (-1, 1):
    for sy in (-1, 1):
        lathe('foot', rounded([(0, 0), (.014, 0), (.018, .006), (.010, .014), (0, .014)]), brass, bt(sx * .22, sy * .1, -.006), seg=20, kind='metal')
        box('stile', (.016, .016, BH - .05), bt(sx * (BW / 2), sy * (BD / 2), .055 + (BH - .05) / 2), oak, bevel=.0025)
    for z in (.06, BH + .004):
        box('rail', (.015, BD, .016), bt(sx * BW / 2, 0, z), oak, bevel=.0025)
for sy in (-1, 1):
    for z in (.06, BH + .004):
        box('rail', (BW, .015, .016), bt(0, sy * BD / 2, z), oakX, bevel=.0025)
box('lid', (BW + .034, BD + .034, .012), bt(0, 0, BH + .02), oakX, bevel=.004, wear=.0005, cuts=2)
# the front pane is taken out for the work and leans on the window wall
box('sash', (.012, BW - .04, .30), (-.575, 1.30, TOP + .15), walnut, (0, -9, 0), .002)
for nm, a, b, y in (('back', BW, BH - .06, BD / 2),):
    place(mesh('lights-' + nm, [(-a / 2, 0, 0), (a / 2, 0, 0), (a / 2, 0, b), (-a / 2, 0, b)], [(0, 1, 2, 3)], clear, 'sheet'), bt(0, y, .066))
for sx in (-1, 1):
    place(mesh('lights-side', [(0, -BD / 2, 0), (0, BD / 2, 0), (0, BD / 2, BH - .06), (0, -BD / 2, BH - .06)], [(0, 1, 2, 3)], clear, 'sheet'), bt(sx * BW / 2, 0, .066))
lathe('pillar', rounded([(0, 0), (.034, 0), (.034, .006), (.024, .012), (.012, .018), (.0085, .03), (.0075, .06), (.011, .066), (.011, .074), (.0065, .08),
                         (.0055, .2), (.009, .206), (.009, .214), (.006, .22), (.0045, .345), (.008, .352), (.008, .362), (0, .364)]), brass, bt(0, 0, .055), seg=48, kind='metal')
PIV = Vector(bt(0, 0, .055 + .35))          # the knife edge
TILT = 5.2                                  # degrees: the right-hand pan, the calx, is the heavier
ARM = .178


def beam_part(o):
    o['swing'] = 1
    return o


hang = lambda s: PIV + Matrix.Rotation(math.radians(TILT), 3, 'Y') @ Vector((s * ARM, 0, 0))
beam_part(tube('beam', [tuple(PIV + Matrix.Rotation(math.radians(TILT), 3, 'Y') @ Vector(p)) for p in
                        ((-ARM, 0, .000), (-.12, 0, .006), (-.05, 0, .0115), (0, 0, .013), (.05, 0, .0115), (.12, 0, .006), (ARM, 0, 0))],
               .0052, gilt, 'metal', 12, taper=lambda t: .42 + 1.1 * (1 - abs(2 * t - 1)) ** .8, flat=.55))
for s in (-1, 1):
    h = hang(s)
    beam_part(tube('swan', [h + Vector((-s * .006, 0, -.002)), h + Vector((s * .004, 0, .008)), h + Vector((s * .010, 0, .002)), h + Vector((s * .003, 0, -.006))], .0013, steel, 'metal', 8))
q = Matrix.Rotation(math.radians(TILT), 3, 'Y')
beam_part(tube('pointer', [PIV + q @ Vector((0, 0, .012)), PIV + q @ Vector((0, 0, .04)), PIV + q @ Vector((0, 0, .074))], .0016, steel, 'metal', 8, taper=lambda t: 1.3 - t))
for s in (-1, 1):                           # the shears that hold the knife
    tube('shear', [PIV + Vector((s * .011, 0, -.004)), PIV + Vector((s * .012, 0, .03)), PIV + Vector((s * .010, 0, .062)), PIV + Vector((0, 0, .078))], .0017, brass, 'metal', 8)
PANZ = .215
pans = {}
for s in (-1, 1):
    h = hang(s) + Vector((s * .003, 0, -.006))
    c = h + Vector((0, 0, -PANZ))
    pans[s] = c
    lathe('pan', [(0, 0), (.02, .0002), (.036, .0022), (.043, .0068), (.0445, .0088), (.0438, .0092), (.0424, .0074), (.0352, .0032), (.02, .0012), (0, .001)], brass, c, (R.gauss(0, 1), R.gauss(0, 1), 0), 64, kind='metal', scale=1.2)
    ring = h + Vector((0, 0, -.018))
    tube('ring', [h, h + Vector((0, 0, -.018))], .0006, brass, 'metal', 6)
    for a in (20, 140, 260):
        a = math.radians(a + 7 * s)
        p = c + Vector((math.cos(a) * .0523, math.sin(a) * .0523, .0108))
        tube('cord', [ring, ring.lerp(p, .5) + Vector((0, 0, -.0006)), p], .00062, linen, 'still', 6)
# in the right-hand pan: the burnt copper in its dish. In the left: an equal empty dish and the weights that held it before the fire


def dish(loc, m=clay, kind='still', s=1., rot=(0, 0, 0)):
    return lathe('dish', rounded([(0, 0), (.017, 0), (.026, .0055), (.0305, .0105), (.0315, .012), (.0300, .0125), (.0275, .0105), (.02, .0055), (.012, .004), (0, .0038)], 3), m, loc, rot, 48, .0007, kind, s)


UP = Vector((0, 0, .0016))
dish(pans[1] + UP, s=1.2)
heap('calx', .0262, .0125, oxide, pans[1] + UP + Vector((0, 0, .0045)), seed=3, grain=.0028)
scatter('calxgrain', 160, lambda: tuple(pans[1] + UP + Vector((R.gauss(0, .010), R.gauss(0, .010), .0120))), .0008, oxide)
dish(pans[-1] + UP + Vector((.010, .012, 0)), s=1.02)


def weight(loc, r, m=brass, lean=0):
    return lathe('weight', rounded([(0, 0), (r, 0), (r * 1.02, r * .1), (r, r * 1.25), (r * .82, r * 1.36), (r * .3, r * 1.42), (r * .24, r * 1.66), (r * .42, r * 1.86), (r * .4, r * 2.06), (r * .16, r * 2.18), (0, r * 2.2)]),
          m, loc, (lean, 0, R.random() * 90), 36, kind='metal')


Pn = pans[-1] + UP
weight(Pn + Vector((-.027, -.008, 0)), .0098)
weight(Pn + Vector((-.010, -.030, 0)), .0076)
weight(Pn + Vector((.010, -.033, 0)), .0058)

# the box of weights, open at the left hand, one bed empty
bx, by, bz = -.075, .475, TOP + .001
ang = 5
M = Matrix.Translation((bx, by, bz)) @ Matrix.Rotation(math.radians(ang), 4, 'Z')
P = lambda *p: tuple(M @ Vector(p))
box('wbox', (.17, .085, .026), P(0, 0, .013), walnut, (0, 0, ang), .003)
box('wbed', (.156, .071, .004), P(0, 0, .0255), leather, (0, 0, ang), .001)
box('wlid', (.17, .085, .010), P(0, .083, .034), walnut, (68, 0, ang), .003)
for i, r in enumerate((.0135, .0115, .0098, .0082, .0067)):
    if i in (1, 3):
        lathe('bed', [(0, 0), (r * 1.1, 0), (r * 1.1, .0006), (0, .0006)], ink, P(-.06 + i * .03, .008, .0268), seg=24)
    else:
        weight(P(-.06 + i * .03, .008, .0275), r)
for i in range(6):                          # the small ones are leaves of brass with a corner turned up
    a = .0052 - i * .0005
    o = place(mesh('leafw', [(-a, -a, 0), (a, -a, 0), (a, a, 0), (-a, a, .004)], [(0, 1, 2, 3)], brass, 'metal', False), P(-.052 + i * .02, -.022, .0282), (0, 0, R.random() * 60))
    modifier(o, 'SOLIDIFY', thickness=.0005)
    solid(o)

# the journal, open, held flat by a lump of glass; a quill across it


def leafy(side, m, lift, seed):
    n, w, h = 26, .185, .262
    v, f = [], []
    for j in range(n + 1):
        for i in range(n + 1):
            u, t = i / n, j / n
            z = lift * math.sin(math.pi * min(1, u * 1.25)) ** .8 * (1 - u * .55) + .0015
            z += .0022 * noise.noise(Vector((u * 3 + seed, t * 2.4, 0))) + .010 * max(0, u - .82) * max(0, t - .72) * 60 * (.0016 if seed < 2 else .003) * 40
            v.append((side * u * w, (t - .5) * h, z))
    for j in range(n):
        for i in range(n):
            a = j * (n + 1) + i
            q = (a, a + 1, a + n + 2, a + n + 1)
            f.append(q if side > 0 else q[::-1])
    return mesh('leaf', v, f, m, uv=lambda c: ((c.x / w if side > 0 else 1 + c.x / w), c.y / h + .5))


JX, JY, JA = -.245, .235, 13
for side, m, z in ((-1, leafL, .017), (1, leafR, .013)):
    for k in range(5):
        o = leafy(side, m if k == 4 else white, z * (k + 1) / 5 + .002, k)
        place(o, (JX, JY, TOP + .005 + k * .0016), (0, 0, JA + (k - 4) * .35))
    c = Matrix.Rotation(math.radians(JA), 3, 'Z') @ Vector((side * .096, 0, 0))
    box('cover', (.192, .272, .003), (JX + c.x, JY + c.y, TOP + .003), leather, (0, 0, JA), .001)


def feather(name, root, tip, bend, mat, w=.013, kind='still'):
    a, b = Vector(root), Vector(tip)
    mid = (a + b) / 2 + Vector(bend)
    pt = lambda t: a * (1 - t) ** 2 + mid * 2 * t * (1 - t) + b * t * t
    tube(name + 'shaft', [pt(k / 6) for k in range(7)], .0019, wax, kind, 10, taper=lambda t: 1.05 - .82 * t)
    v, f = [], []
    d = (b - a).normalized()
    side = d.cross(Vector((0, 0, 1))).normalized()
    n = 150                                  # the vane whole, its barbs a ripple, split here and there
    for s, ww in ((-1, w), (1, w * .55)):
        first, gap = len(v), 1.
        for k in range(n + 1):
            t = .30 + .70 * k / n
            p = pt(t)
            gap = .55 if R.random() < .035 else min(1, gap + .16)
            l = ww * min(1, (t - .28) * 9) * min(1, (1.03 - t) * 5) * (1 + .16 * noise.noise(Vector((t * 22, s * 5, 0))))
            for u in (0, .5, 1):
                h = .0022 * math.sin(t * 9 + s) * u + .0005 + (.00013 if k % 2 else -.00013) * u
                q = p + (d * .75 + side * s) * (l * u * (gap if u == 1 else 1)) + Vector((0, 0, h))
                v.append(q)
        for k in range(n):
            for u in (0, 1):
                i = first + k * 3 + u
                f.append((i, i + 3, i + 4, i + 1))
    mesh(name, v, f, mat, kind, False)


feather('quill', (-.335, .150, TOP + .023), (-.16, .335, TOP + .050), (.012, -.006, .006), white)
# the inkwell and the sand
lathe('inkwell', rounded([(0, 0), (.027, 0), (.029, .006), (.026, .03), (.014, .037), (.013, .046), (.017, .049), (.0135, .05), (.0105, .045), (.0105, .034), (0, .03)]), lead, (-.455, .315, TOP), seg=48, kind='metal')
lathe('inkin', [(0, 0), (.0105, 0)], ink, (-.455, .315, TOP + .041), seg=24)
feather('quill2', (-.452, .318, TOP + .02), (-.535, .47, TOP + .105), (-.012, .0, .012), white, .012)

# drops of glass from the furnace on a sooty tile, against the light
tile = box('tile', (.15, .105, .012), (.155, .375, TOP + .006), sooty, (0, 0, -16), .003, .0007, 5)


def drop(loc, r, m, kind='glass', seed=0.):
    v = lathe('drop', rounded([(0, 0), (r * .8, 0), (r, r * .16), (r * .93, r * .36), (r * .6, r * .52), (0, r * .58)], 3), m, loc, (0, 0, seed * 50), 40, r * .13, kind)
    return v


drop((.105, .392, TOP + .0122), .0165, seaglass, seed=1)
drop((.143, .357, TOP + .0122), .0140, liver, 'still', 2)
drop((.171, .395, TOP + .0122), .0125, beryl, seed=3)
drop((.206, .352, TOP + .0122), .0118, ruby, seed=4)
drop((.212, .388, TOP + .0122), .0090, crystal, seed=5)
drop((.03, .345, TOP), .0085, seaglass, seed=6)

# the sealed vessel: copper inside, its neck drawn out in the flame and closed, on a ring of plaited straw
FX, FY, FZ = .285, .585, TOP + .068
r = .056
prof = [(0, -r)] + [(r * math.sin(k * math.pi / 26), -r * math.cos(k * math.pi / 26)) for k in range(1, 23)]
body = prof + [(.0155, r * 1.02), (.0125, r * 1.25), (.0098, r * 1.6), (.006, r * 1.95), (.0032, r * 2.15), (.0036, r * 2.2), (0, r * 2.25)]
lathe('sealed', body, clear, (FX, FY, FZ), (7, 9, 0), 64, .0008, 'glass')
heap('inflask', .031, .008, filings, (FX + .004, FY - .003, FZ - r * .91), 'metal', 7, .003)
for k in range(3):
    lathe('straw', [(.034 + .006 * math.cos(a), .006 * math.sin(a)) for a in [i * math.tau / 10 for i in range(11)]], cork, (FX, FY, TOP + .006 + .0085 * k), (0, 0, k * 30), 40, .0016)

# blue vitriol in a stoppered phial, a tall glass with the green settling in it
lathe('phial', rounded([(0, .0), (.032, 0), (.0335, .006), (.0335, .066), (.022, .083), (.0115, .092), (.0112, .108), (.0165, .111), (.0165, .114)], 3), clear, (.25, 1.02, TOP), seg=56, kind='glass', wear=.0007)
lathe('blue', [(0, .003), (.0305, .003), (.0315, .008), (.0315, .055), (0, .0552)], vitriol, (.25, 1.02, TOP), seg=48, kind='glass')
lathe('stopper', [(0, .1), (.0105, .1), (.0125, .121), (0, .122)], cork, (.25, 1.02, TOP), seg=24, wear=.0008)
lathe('beaker', rounded([(0, .0), (.030, 0), (.028, .004), (.027, .008), (.038, .118), (.0385, .121)], 3), clear, (.00, 1.13, TOP), seg=56, kind='glass', wear=.0006)
lathe('settle', [(0, .006), (.026, .006), (.0285, .03), (0, .034)], green, (.00, 1.13, TOP), seg=40, wear=.0012)
lathe('water', [(0, .034), (.0288, .034), (.0345, .092), (0, .0922)], glass('pale', 0x9fc6d6, seeds=False), (.00, 1.13, TOP), seg=48, kind='glass')
tube('stir', [(-.012, 1.118, TOP + .012), (.030, 1.147, TOP + .175)], .0024, clear, 'glass', 10)
# mortar and pestle, a nest of crucibles with one fallen, a retort on its ring, a candle end, books, packets
lathe('mortar', rounded([(0, 0), (.036, 0), (.038, .008), (.027, .018), (.030, .03), (.045, .078), (.050, .083), (.047, .086), (.041, .08), (.028, .034), (0, .026)]), brass, (-.13, 1.02, TOP), (0, 0, 0), 56, .0008, 'metal')
tube('pestle', [(-.125, 1.015, TOP + .035), (-.155, 1.0, TOP + .09), (-.185, .985, TOP + .145)], .0085, brass, 'metal', 20, taper=lambda t: 1.5 - 1.5 * t if t < .34 else .95 + .35 * (t > .9))
cr = lambda s: rounded([(0, 0), (s * .52, 0), (s * .62, s * .5), (s * .92, s * 1.7), (s * .97, s * 1.74), (s * .84, s * 1.72), (s * .5, s * .3), (0, s * .2)], 3)
for i, (x, y, s, rot, m) in enumerate(((.13, 1.10, .036, (0, 0, 0), sooty), (.132, 1.102, .033, (3, 0, 20), clay), (-.30, 1.18, .030, (0, 0, 0), clay), (.16, 1.0, .026, (0, 97, 32), sooty), (-.03, 1.70, .046, (0, 0, 0), clay))):
    lathe('crucible', cr(s), m, (x, y, TOP + (.022 if i == 1 else s * .9 if i == 3 else 0)), rot, 30, .0012)
for a in range(3):
    q = math.radians(90 + a * 120)
    tube('tripod', [(-.47 + math.cos(q) * .085, 1.52 + math.sin(q) * .085, TOP), (-.47 + math.cos(q) * .066, 1.52 + math.sin(q) * .066, TOP + .12)], .004, iron, 'metal', 8)
lathe('ring', [(.066 + .0045 * math.cos(i * .9), .0045 * math.sin(i * .9)) for i in range(8)], iron, (-.47, 1.52, TOP + .12), seg=48, kind='metal')
retort((-.47, 1.52, TOP + .165), 12, .078)
lathe('candlestick', rounded([(0, 0), (.052, 0), (.054, .006), (.046, .012), (.013, .02), (.010, .05), (.014, .056), (.0125, .09), (.019, .096), (.019, .1), (.011, .1)]), brass, (-.5, 1.26, TOP), seg=48, kind='metal')
lathe('candle', [(0, .16), (.004, .163), (.0098, .157), (.0105, .13), (.0112, .095), (0, .095)], wax, (-.5, 1.26, TOP), seg=28, wear=.0011)
tube('drip', [(-.489, 1.258, TOP + .155), (-.487, 1.257, TOP + .12), (-.4865, 1.256, TOP + .101)], .0026, wax, 'still', 8, taper=lambda t: .7 + .6 * t)
tube('wick', [(-.5, 1.26, TOP + .16), (-.499, 1.261, TOP + .167), (-.496, 1.262, TOP + .171)], .0009, char)
for i, (w, d, h, a) in enumerate(((.17, .235, .036, 8), (.155, .215, .028, -5), (.125, .185, .022, 16))):
    z, SILLZ = sum((.036, .028, .022)[:i]), Z0 + .035
    box('book', (w, d, h - .001), (-.86 + i * .008, 1.36, z + h / 2 + SILLZ), leather, (0, 0, a), .004, .0008, 3)
    e = Matrix.Rotation(math.radians(a), 3, 'Z') @ Vector((.001, -.001, 0))
    box('block', (w - .012, d - .010, h - .009), (-.86 + i * .008 + e.x, 1.36 + e.y, z + h / 2 + SILLZ), white, (0, 0, a), .001)
box('note', (.155, .205, .0006), (.095, .185, TOP + .0012), white, (0, 0, -21), 0)
nt = place(mesh('noteface', [((i / 12 - .5) * .155, (j / 12 - .5) * .205, .0014 + .009 * max(0, i / 12 - .7) * max(0, .4 - j / 12) * 9 + .0006 * math.sin(i)) for j in range(13) for i in range(13)],
                [(j * 13 + i, j * 13 + i + 1, j * 13 + i + 14, j * 13 + i + 13) for j in range(12) for i in range(12)], noteP, uv=lambda c: (c.x / .155 + .5, c.y / .205 + .5)), (.095, .185, TOP + .001), (0, 0, -21))
# copper filings as they come off the file, on a turned-up paper, and those that missed it
heap('filings', .024, .010, filings, (.098, .232, TOP + .003), 'metal', 2, .003)
scatter('loose', 420, spill(.10, .228, .026, .022, TOP + .002), .00075, filings, 'metal')
scatter('loose', 130, spill(.155, .30, .05, .05), .0006, filings, 'metal')
scatter('spilt', 260, spill(.17, .66, .035, .05), .0007, oxide)
scatter('dust', 240, spill(-.05, 1.05, .08, .06), .0009, green)
scatter('coal', 46, spill(.30, .72, .03, .07), .0032, char)
scatter('crumb', 300, spill(-.1, .5, .28, .3), .0007, ash)
feather('brush', (.245, .215, TOP + .004), (.268, .475, TOP + .012), (.02, 0, .008), ash, .017)
rag = mesh('rag', [((i / 40 - .5) * .22, (j / 40 - .5) * .17, 0) for j in range(41) for i in range(41)], [(j * 41 + i, j * 41 + i + 1, j * 41 + i + 42, j * 41 + i + 41) for j in range(40) for i in range(40)], linen)
for v in rag.data.vertices:
    p = v.co.copy()
    f = noise.noise(p * 13 + Vector((3, 1, 0))) * .5 + .5
    v.co = Vector((p.x * (.55 + .12 * f), p.y * (.62 + .2 * noise.noise(p * 7)), .004 + .036 * f ** 1.6 + .006 * noise.noise(p * 44)))
place(rag, (.21, 1.50, TOP), (0, 0, 38))
modifier(rag, 'SOLIDIFY', thickness=.001)
solid(rag)

# ———————————————————————————————————————————————— the brazier at the right hand, on iron legs
GX, GY, GZ = .485, .735, .80
lathe('brazier', rounded([(0, -.10), (.07, -.095), (.125, -.045), (.148, .02), (.155, .028), (.150, .034), (.138, .022), (.112, -.036), (.06, -.075), (0, -.078)]), iron, (GX, GY, GZ), seg=64, wear=.002, kind='metal')
for a in range(3):
    q = math.radians(30 + a * 120)
    tube('bleg', [(GX + math.cos(q) * .10, GY + math.sin(q) * .10, GZ - .07), (GX + math.cos(q) * .16, GY + math.sin(q) * .16, .3), (GX + math.cos(q) * .22, GY + math.sin(q) * .22, 0)], .011, iron, 'metal', 10)
heap('ashbed', .125, .012, ash, (GX, GY, GZ - .028), seed=9, grain=.008)
for i in range(74):
    a, q = R.random() * math.tau, R.random() ** .6 * .112
    s = .013 + R.random() * .016
    hot = q < .085 and R.random() < .86
    o = box('c', (s * 1.5, s, s * .9), (GX + math.cos(a) * q, GY + math.sin(a) * q, GZ - .012 + R.random() * .026 * (1 - q * 6)), embers if hot else char, (R.random() * 180, R.random() * 180, R.random() * 180), .003, s * .22, 3, 'fire' if hot else 'still')
scatter('hotash', 200, lambda: (GX + R.gauss(0, .05), GY + R.gauss(0, .05), GZ + .002), .0022, embers, 'fire')
# the dish of copper held over the coals
DISH = Vector((GX - .018, GY - .022, GZ + .062))
dish(DISH, sooty, 'live', 1.16, (3, -4, 0))
place(heap('hot', .0265, .0085, melt, (0, 0, 0), 'fire', 11, .004), DISH + Vector((0, 0, .0052)))

if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hands.py')):
    exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'hands.py')).read())

# ———————————————————————————————————————————————— light
def area(name, loc, rot, size, power, colour):
    l = bpy.data.lights.new(name, 'AREA')
    l.shape = 'RECTANGLE'
    l.size, l.size_y = size
    l.energy = power
    l.color = colour
    o = bpy.data.objects.new(name, l)
    o.visible_camera = False
    link(o, 'light')
    return place(o, loc, rot)


for i, (a, b) in enumerate(wins):
    area('day%d' % i, (XW - .55, (a + b) / 2, (Z0 + Z1) / 2 + .1), (0, -78, 0), (1.9, 1.2), (230, 90, 60)[i], (.80, .90, 1.))


def lamp(name, loc, power, radius, colour=(1., .47, .16)):
    l = bpy.data.lights.new(name, 'POINT')
    l.energy, l.color, l.shadow_soft_size = power, colour, radius
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.visible_camera = False
    return link(o, 'light')


lamp('glow', (GX, GY, GZ + .03), 3.4, .07)
lamp('forge', (2.95, 3.95, 1.16), 26, .14)
lamp('forge2', (2.72, 1.95, 1.12), 22, .16)

cam = bpy.data.cameras.new('eye')
cam.lens_unit = 'FOV'
cam.sensor_fit = 'VERTICAL'
cam.angle_y = math.radians(41)
eye = bpy.data.objects.new('eye', cam)
scene.collection.objects.link(eye)
eye.location = (.02, -.44, 1.33)
eye.rotation_euler = (Vector((.03, .70, .985)) - eye.location).to_track_quat('-Z', 'Y').to_euler()
scene.camera = eye
scene.world = bpy.data.worlds.new('w')
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0, 0, 0, 1)
scene.render.engine = 'CYCLES'
c = scene.cycles
c.device = 'CPU'
c.max_bounces, c.diffuse_bounces, c.glossy_bounces, c.transmission_bounces, c.transparent_max_bounces = 10, 4, 4, 8, 8
c.sample_clamp_indirect = 4
c.caustics_reflective = c.caustics_refractive = False
c.use_adaptive_sampling = True
c.adaptive_threshold = .03
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.view_settings.exposure = float(os.environ.get('EXP', .3))

for i, o in enumerate(bpy.data.objects):
    if o.type == 'MESH':
        a = o.data.attributes.new('lot', 'FLOAT', 'POINT')
        a.data.foreach_set('value', [(i * .618) % 1] * len(o.data.vertices))

if os.environ.get('FAST'):                  # only the hands and what they hold
    for o in list(bpy.data.objects):
        if o.type == 'MESH' and not (o.name.split('.')[0] in ('dish', 'hot', 'tweezers', 'tongs', 'weight', 'pan', 'pillar', 'beam', 'handL', 'handR', 'sleeve', 'band', 'button', 'brazier', 'stile', 'case')):
            bpy.data.objects.remove(o)
    scene.world.node_tree.nodes['Background'].inputs[0].default_value = (.35, .35, .35, 1)

if sys.argv[2] == 'look':
    w = int(sys.argv[3]) if len(sys.argv) > 3 else 960
    scene.render.resolution_x, scene.render.resolution_y = w, w * 9 // 16
    c.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 40
    c.use_denoising = True
    if os.environ.get('NEAR'):
        x, y, z, a, b, d, f = map(float, os.environ['NEAR'].split(','))
        eye.location = (x, y, z)
        eye.rotation_euler = (Vector((a, b, d)) - eye.location).to_track_quat('-Z', 'Y').to_euler()
        cam.angle_y = math.radians(f)
    scene.render.filepath = os.path.join(W, os.environ.get('OUT', 'look') + '.png')
    if os.environ.get('BORDER'):
        rd = scene.render
        rd.use_border = rd.use_crop_to_border = True
        rd.border_min_x, rd.border_max_x, rd.border_min_y, rd.border_max_y = map(float, os.environ['BORDER'].split(','))
    bpy.ops.render.render(write_still=True)
else:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(W, 'bench.blend'), compress=True)
print('objects', len(bpy.data.objects), 'triangles', sum(len(m.loop_triangles) or len(m.polygons) for m in bpy.data.meshes))
if os.environ.get('COUNT'):
    n = {}
    for o in bpy.data.objects:
        if o.type == 'MESH':
            k = o.name.split('.')[0]
            n[k] = n.get(k, 0) + sum(len(p.vertices) - 2 for p in o.data.polygons)
    print(sorted(n.items(), key=lambda a: -a[1])[:40], sum(n.values()))
