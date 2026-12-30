"""The bench by the window, autumn 1756, from Lomonosov's own eyes. A model in metres: x to the viewer's right, y away, z up.

  python bench.py <work dir> look [width] [samples]   a Cycles picture of the frame, to judge shapes and light
  python bench.py <work dir> save                      bench.blend for bake.py

What the sources give and what is ours is told on the page itself (chrono/src/lomonosov/card.ts LINES)."""
import json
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
calf = earthy('calf', 0x2e1a10, 0x4d2f1c, 0x6d4628, 34, .5, .0005, 0x160c07)
calf2 = earthy('calf2', 0x1d1513, 0x33231c, 0x4a342a, 30, .5, .0005, 0x0d0908)
vellum = earthy('vellum', 0xa89468, 0xc4b185, 0xd6c79d, 20, .6, .0005, 0x7d6840)
leafedge = earthy('leafedge', 0x9c8a66, 0xc0ae88, 0xd6c8a5, 90, .95, .0004, 0x6f5d3c)
cloth_b = earthy('cloth_b', 0x24262c, 0x343841, 0x454a55, 120, .97, .0004, 0x1a1a1e)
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


ITEMS = {}


def item(name, origin, *objs, **more):
    """a thing the viewer moves: baked and lit apart from the room, told from `origin`"""
    ITEMS[name] = {'origin': [round(c, 5) for c in origin], **more}
    for o in objs:
        o['item'] = name
    return objs[0] if objs else None


def cr0(s):
    return rounded([(0, 0), (s * .52, 0), (s * .62, s * .5), (s * .92, s * 1.7), (s * .97, s * 1.74), (s * .84, s * 1.72), (s * .5, s * .3), (0, s * .2)], 3)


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
# The hall of the building as dug up in 1988, 14.04 by 10.8 m, and as drawn in 1748: the same room in 1752 and in 1756, so the page has
# one of it (chrono/src/data/eras/timemachine/lomonosov-1752.ts holds the shell; its x is this y - 5.29, its z this x - 4.16)
XW, YB = -.64, 7.995                        # the window wall's face; the wall of the two small rooms
XE, YR = 8.96, -1.13                        # the wall with the door to the yard; the wall behind the table
wins = [(.62, 1.72), (3.35, 4.45), (5.7, 6.8)]
Z0, Z1, H, SPRING, CROWN = 1.12, 2.92, 3.7, 3.45, 5.05
prev = YR - .6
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
MX, MY, LX, LY = (XW + XE) / 2, (YR + YB) / 2, XE - XW, YB - YR
box('floor', (LX + .1, LY + .1, .1), (MX, MY, -.05), floor, bevel=0, cuts=3)


def pierced(name, face, along, holes, ends):
    """a wall with windows: `face` the plane it stands in, `along` 0 for x, 1 for y; the light of day behind the panes"""
    lo, hi = ends
    out = -1 if face < 2 else 1
    where = lambda t, d, z: ((t, face + out * d, z) if along == 0 else (face + out * d, t, z))
    size = lambda t, d, z: ((t, d, z) if along == 0 else (d, t, z))
    at = lo
    for a, b in holes + [(hi, hi)]:
        if a - at > .01:
            box(name, size(a - at, .6, H), where((a + at) / 2, .3, H / 2), plaster, bevel=0, cuts=5, wear=.006)
        if b > a:
            m = (a + b) / 2
            box(name, size(b - a, .6, Z0), where(m, .3, Z0 / 2), plaster, bevel=0, cuts=4, wear=.005)
            box(name, size(b - a, .6, H - Z1), where(m, .3, (H + Z1) / 2), plaster, bevel=0, cuts=4, wear=.005)
            box('board', size(b - a - .01, .42, .035), where(m, .19, Z0 + .017), oakY, bevel=.006, wear=.002)
            for k in range(4):
                box('bar', size(.055 if k in (0, 3) else .026, .045, Z1 - Z0), where(a + .03 + k * (b - a - .06) / 3, .42, (Z0 + Z1) / 2), plankZ, bevel=.005)
            for k in range(6):
                box('bar', size(b - a, .045, .06 if k in (0, 5) else .026), where(m, .42, Z0 + .05 + k * (Z1 - Z0 - .1) / 5), plank, bevel=.005)
            c, w = where(m, 1.32, 0), (1 if along == 0 else 0, 1 if along == 1 else 0)
            e = -1 if (along == 0) == (out > 0) else 1            # the picture is read from inside: its left is the viewer's left
            v = mesh('yard', [(c[0] + w[0] * t, c[1] + w[1] * t, z) for t, z in ((-2.1, .2), (2.1, .2), (2.1, 3.6), (-2.1, 3.6))], [(0, 1, 2, 3)], bpy.data.materials['yard'], 'yard',
                     uv=lambda q, c=c, w=w, e=e: (.5 + e * ((q.x - c[0]) * w[0] + (q.y - c[1]) * w[1]) / 4.2, (q.z - .2) / 3.4))
            DAYS.append((where(m, .55, (Z0 + Z1) / 2 + .1), (78 * -out, 0, 0) if along == 0 else (0, 78 * out, 0), along))
        at = b


DAYS = []
pierced('rear', YR, 0, [(1.21, 2.31), (6.01, 7.11)], (XW - .1, XE + .1))
pierced('side', XE, 1, [(-.46, .64), (6.04, 7.14)], (YR - .1, YB + .1))
def book(w, d, h, loc, turn, m, bands=4, name='book', up=False):
    """boards a little proud of the leaves, a rounded back with raised cords, a trimmed block between"""
    T = Matrix.Translation(loc) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    if up:                                   # it stands on its foot, its back towards -x before the turn
        T = T @ Matrix.Rotation(math.radians(90), 4, 'X') @ Matrix.Translation((0, 0, -h / 2))
    out = []
    for z in (.0012, h - .0012):
        out.append(box(name, (w, d, .0026), (0, 0, z), m, bevel=.0008, wear=.0005, cuts=3))
    n = 14
    v, f = [], []
    for j in range(25):                      # the back, over the cords
        y = (j / 24 - .5) * (d - .001)
        k = max(math.exp(-((y - (b + 1) / (bands + 1) * d + d / 2) / .0032) ** 2) for b in range(bands))
        for i in range(n + 1):
            a = math.pi * (i / n - .5)
            v.append((-w / 2 + .003 - math.cos(a) * (.0065 + .0016 * k), y, h / 2 + math.sin(a) * (h / 2 + .0006 * k)))
    for j in range(24):
        for i in range(n):
            q = j * (n + 1) + i
            f.append((q, q + n + 1, q + n + 2, q + 1))
    out.append(mesh(name, v, f, m))
    v, f = [], []
    leaves = 60                              # the edges of the leaves: many thin steps
    for j in range(leaves + 1):
        z = .0025 + (h - .005) * j / leaves
        e = .0035 + .0007 * R.random()
        v += [(-w / 2 + .003, -d / 2 + e, z), (w / 2 - e, -d / 2 + e, z), (w / 2 - e, d / 2 - e, z), (-w / 2 + .003, d / 2 - e, z)]
        if j:
            b = 4 * j
            f += [(b - 4, b - 3, b + 1, b), (b - 3, b - 2, b + 2, b + 1), (b - 2, b - 1, b + 3, b + 2)]
    out.append(mesh(name, v, f, leafedge, smooth=False))
    for o in out:
        o.data.transform(T @ o.matrix_world)
        o.matrix_world = Matrix()


was_ = R.getstate()
# the wall of the two small rooms: the study by the window wall stands open, the store is shut
SX, SW, SH = 3.4, .92, 2.06                  # the study's doorway: its middle, how wide, how high
box('far', (SX - SW / 2 - (XW - .1), .4, H), ((SX - SW / 2 + XW - .1) / 2, YB + .2, H / 2), plaster, bevel=0, cuts=7, wear=.010)
box('far', (XE + .1 - SX - SW / 2, .4, H), ((XE + .1 + SX + SW / 2) / 2, YB + .2, H / 2), plaster, bevel=0, cuts=7, wear=.010)
box('far', (SW, .4, H - SH), (SX, YB + .2, (H + SH) / 2), plaster, bevel=0, cuts=3, wear=.004)
R.setstate(was_); R.random()                 # what is new does not reshuffle the rest of the room
# the vault: the building had vaults until 1811 (Lomonosov, a short encyclopaedic dictionary, 1999, p. 216); their shape is ours: four
# sides that rise from the walls and meet over the hood
v, f, n = [], [], 40
for j in range(n + 1):
    for i in range(n + 1):
        g = lambda t: math.sqrt(max(0, 1 - abs(t) ** 2.6))
        q = lambda t: math.copysign(1 - (1 - abs(t)) ** 1.5, t)          # closer steps towards the walls, where it bends most
        u, w = q(i / n * 2 - 1), q(j / n * 2 - 1)
        v.append((MX + u * (LX / 2 + .01), MY + w * (LY / 2 + .01), SPRING + (CROWN - SPRING) * min(g(u), g(w))))
for j in range(n):
    for i in range(n):
        q = j * (n + 1) + i
        f.append((q, q + n + 1, q + n + 2, q + 1))
rough(mesh('vault', v, f, plaster), .010, .8)
# the hearth in the middle of the hall: 2 by 1½ sazhens, waist high; the hood on four iron rods
hx, hy, HX, HY = 4.16, 3.39, 3.2, 4.27
for row in range(6):                        # courses of brick on all four sides
    z = .07 + row * .135
    for i in range(17):
        ox = hx - HX / 2 - .03 + (.13 if row % 2 else 0) + i * .27
        if ox < hx + HX / 2 - .05:
            for e in (-1, 1):
                box('b', (.255, .13, .12), (ox + .1, hy + e * (HY / 2 - .045) + R.gauss(0, .003), z), brick, (0, 0, R.gauss(0, .5)), .008, seg=1)
        oy = hy - HY / 2 - .03 + (.13 if row % 2 else 0) + i * .27
        if oy < hy + HY / 2 - .05:
            for e in (-1, 1):
                box('b', (.13, .255, .12), (hx + e * (HX / 2 - .045) + R.gauss(0, .003), oy + .1, z), brick, (0, 0, R.gauss(0, .5)), .008, seg=1)
box('hearth', (HX, HY, .8), (hx, hy, .4), brick, bevel=.012, cuts=8, wear=.004)
box('slab', (HX + .03, HY + .07, .06), (hx, hy, .85), sooty, bevel=.02, cuts=4, wear=.008)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('rod', (.06, .06, 1.6), (hx + sx * (HX / 2 - .08), hy + sy * (HY / 2 - .1), 1.66), iron, bevel=.012)
v = []
for z, a, b in ((2.42, HX / 2 + .13, HY / 2 + .13), (2.7, HX / 2 + .09, HY / 2 + .09), (CROWN + .1, .7, .75)):
    v += [(hx - a, hy - b, z), (hx + a, hy - b, z), (hx + a, hy + b, z), (hx - a, hy + b, z)]
rough(solid((lambda o: (modifier(o, 'SUBSURF', subdivision_type='SIMPLE', levels=5, render_levels=5), o)[1])(
    mesh('hood', v, [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 9, 8), (5, 6, 10, 9), (6, 7, 11, 10), (7, 4, 8, 11)], sooty, smooth=False))), .01, .4)
for e in (-1, 1):
    box('hoodrim', (HX + .28, .1, .12), (hx, hy + e * (HY / 2 + .13), 2.44), oakX, bevel=.012, wear=.004, cuts=3)
    box('hoodrim', (.1, HY + .3, .12), (hx + e * (HX / 2 + .14), hy, 2.44), oak, bevel=.012, wear=.004, cuts=3)
FIRST = set(bpy.data.objects)
# furnaces standing on it: a brick wind furnace with its fire, an iron-bound athanor, a sand bath
box('furnace', (.74, .72, .74), (2.95, 4.45, 1.25), brick, bevel=.03, cuts=5, wear=.012)
box('mouth', (.34, .05, .26), (2.95, 4.085, 1.12), embers, bevel=.02, cuts=6, wear=.03, kind='fire')
box('arch', (.5, .06, .07), (2.95, 4.08, 1.30), sooty, bevel=.02)
lathe('athanor', [(.27, 0), (.28, .5), (.24, .95), (.16, 1.12), (.13, 1.3), (.0, 1.32)], sooty, (3.6, 3.2, .88), wear=.02)
for z in (1.1, 1.55):
    lathe('hoop', [(.283, 0), (.296, 0), (.296, .04), (.283, .04), (.283, 0)], iron, (3.6, 3.2, z))
lathe('bath', [(.0, 0), (.24, 0), (.27, .2), (.25, .2), (.22, .16), (0, .17)], iron, (2.75, 3.25, .88))
SHIFT = Vector((.26, -.20, 0))
# the forge fire: a bed of ash, dark dead coals heaped in the middle, live ones round them, ash and cinders at the rim
CX, CY, CZ = 2.72, 1.95, .885
lots = R.getstate()                         # what is added later does not reshuffle the rest of the room
place(heap('forgeash', .33, .045, ash, (0, 0, 0), 'still', 5, .03), (CX, CY, CZ - .004))
for i in range(210):
    a, q = R.random() * math.tau, R.random() ** .62 * .30
    s = .020 + R.random() ** 2 * .034
    live = (.055 < q < .185 and R.random() < .74) or (q < .055 and R.random() < .16)
    high = .078 * max(0, 1 - (q / .27) ** 1.6)
    o = box('lump', (s * (1.2 + R.random() * .7), s, s * (.7 + R.random() * .4)), (0, 0, 0), embers if live else (ash if q > .22 and R.random() < .35 else char), bevel=s * .15, wear=s * .26, cuts=1, kind='fire' if live else 'still', seg=1)
    place(o, (CX + math.cos(a) * q, CY + math.sin(a) * q, CZ + high + R.random() * .016), (R.random() * 180, R.gauss(0, 25), R.random() * 180))
scatter('cinder', 420, lambda: (CX + R.gauss(0, .21), CY + R.gauss(0, .21), CZ + .003), .010, ash)
scatter('soot', 200, lambda: (CX + R.gauss(0, .24), CY + R.gauss(0, .24), CZ + .003), .007, char)
# Klementyev's place at the hearth, autumn 1756: he looks for a green fire for the fireworks (Lomonosov's own report, vol. 10, p. 393).
# What lay before him is ours: copper salt ground on a tile, rolled stars drying on a paper, a long iron spoon, a mortar
KLEM = Vector((1.93, 2.62, 0))
MINE = set(bpy.data.objects)
box('tile', (.24, .24, .02), (2.40, 2.66, .892), stone, (0, 0, 8), .003, .001, 4)
place(heap('verdi', .062, .024, green, (0, 0, 0), 'still', 11, .008), (2.41, 2.67, .902))
scatter('verdis', 90, lambda: (2.40 + R.gauss(0, .05), 2.66 + R.gauss(0, .05), .902), .0016, green)
sheet_ = mesh('starpaper', [((i / 12 - .5) * .30, (j / 12 - .5) * .21, .003 + .004 * noise.noise(Vector((i * .4, j * .4, 2))) + .012 * abs(i / 6 - 1) ** 5) for j in range(13) for i in range(13)], [(j * 13 + i, j * 13 + i + 1, j * 13 + i + 14, j * 13 + i + 13) for j in range(12) for i in range(12)], vellum)
place(sheet_, (2.37, 2.36, .882), (0, 0, 96))
for i in range(11):
    lathe('star', rounded([(0, 0), (.009, .001), (.0125, .009), (.009, .017), (0, .0185)]), R.choice((green, green, char)), (2.37 + ((i % 3) - 1) * .045 + R.gauss(0, .006), 2.29 + (i // 3) * .042 + R.gauss(0, .006), .885), (R.gauss(0, 12), R.gauss(0, 12), 0), 22, .0012)
tube('firespoon', [(2.27, 2.52, .895), (2.44, 2.50, .892), (2.62, 2.47, .897)], .005, iron, 'metal', 8)
lathe('firespoon', rounded([(0, 0), (.02, .002), (.028, .012), (.026, .013), (.018, .005), (0, .003)]), iron, (2.645, 2.465, .884), kind='metal', seg=28)
lathe('mortar2', rounded([(0, 0), (.045, 0), (.047, .01), (.036, .02), (.058, .085), (.053, .088), (.036, .035), (0, .028)]), iron, (2.44, 2.93, .882), seg=40, wear=.0012, kind='metal')
for o in set(bpy.data.objects) - MINE:           # not there yet in 1752
    o['year'] = 1756
R.setstate(lots)
for o in set(bpy.data.objects) - FIRST:
    o.location = o.location + SHIFT
KLEM = KLEM + SHIFT
# shelves of glass along the far wall, the doors of the study and of the store
for z in (1.25, 1.75, 2.25):
    box('shelf', (2.7, .3, .035), (.95, YB - .16, z), plankX, bevel=.006, cuts=4, wear=.006)
for x in (-.35, .95, 2.25):
    box('post', (.05, .3, 1.7), (x, YB - .16, 1.7), plankZ, bevel=.006)
x = 6.6
box('doorframe', (1.15, .12, 2.2), (x, YB - .02, 1.1), oak, bevel=.02)
box('door', (.95, .1, 2.05), (x, YB - .07, 1.03), plankZ, bevel=.01, cuts=4, wear=.004)
R.random()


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
for sy in (-1, 1):
    box('coalbox', (2.13, .035, .86), (2.56, YR + .47 + sy * .42, .45), plankX, bevel=.006, wear=.004, cuts=4)
for sx in (-1, 1):
    box('coalbox', (.035, .84, .86), (2.56 + sx * 1.045, YR + .47, .45), plank, bevel=.006, wear=.004, cuts=4)
box('coalbed', (2.02, .80, .04), (2.56, YR + .47, .55), char)
place(heap('coal', .42, .17, char, (0, 0, 0), 'still', 8, .09), (2.56, YR + .47, .56), scale=(2.3, .92, 1))
# the second pine table and the bench of three arshins ordered with it (15 October 1748)
for i, w in enumerate((.17, .19, .16, .20, .17)):
    box('board2', (w - .003, 1.78, .045), (8.11 - .445 + sum((.17, .19, .16, .20, .17)[:i]) + w / 2, 6.19 + R.gauss(0, .004), .7375 + R.gauss(0, .0006)), pine, (R.gauss(0, .05), 0, 0), .0035, .0012, 7, seg=3)
for sx in (-1, 1):
    for sy in (-1, 1):
        box('leg', (.07, .07, .715), (8.11 + sx * .38, 6.19 + sy * .8, .3575), pineZ)
box('longbench', (.40, 2.13, .06), (8.41, -.01, .45), pine, bevel=.01, wear=.003, cuts=6)
for y in (-.91, .89):
    box('leg', (.36, .08, .42), (8.41, y, .21), pineZ, bevel=.006)

# the door to the yard, in the wall across the hall; behind the viewer wood for the furnaces, a big mortar, the coat he came in
FIRST = set(bpy.data.objects)
box('doorframe', (1.2, .12, 2.25), (1.2, -2.30, 1.12), oak, bevel=.02)
for i in range(4):
    box('door', (.233, .06, 2.06), (.85 + i * .235, -2.235 + R.gauss(0, .002), 1.04), plankZ, bevel=.006, cuts=3, wear=.003)
for z in (.42, 1.62):
    box('strap', (.86, .012, .055), (1.18, -2.198, z), iron, bevel=.004)
    for i in range(5):
        lathe('nail', rounded([(0, 0), (.011, 0), (.008, .006), (0, .008)]), iron, (.85 + i * .165, -2.193, z), (-90, 0, 0), 14)
tube('latch', [(1.58, -2.19, 1.06), (1.58, -2.15, 1.07), (1.58, -2.15, 1.15), (1.58, -2.19, 1.16)], .008, iron)
DOOR = Matrix.Translation((XE - .02, 1.89, 0)) @ Matrix.Rotation(math.radians(90), 4, 'Z') @ Matrix.Translation((-1.2, 2.30, 0))
for o in set(bpy.data.objects) - FIRST:
    bpy.context.view_layer.update()
    o.data.transform(DOOR @ o.matrix_world)
    o.matrix_world = Matrix()
BXR = Vector((8.52, 3.05, 0))
staves = 18
for i in range(staves):
    a = math.tau * i / staves
    v = []
    for z, rr in ((0, .235), (.2, .275), (.4, .288), (.6, .278), (.78, .245)):
        for k, d in ((-.49, 0), (.49, 0), (.49, -.022), (-.49, -.022)):
            q = a + k * math.tau / staves
            v.append((math.cos(q) * (rr + d), math.sin(q) * (rr + d), z))
    f = [(j * 4 + k, j * 4 + (k + 1) % 4, j * 4 + 4 + (k + 1) % 4, j * 4 + 4 + k) for j in range(4) for k in range(4)] + [(3, 2, 1, 0), (16, 17, 18, 19)]
    place(mesh('stave', v, f, plankZ), BXR)
for z, rr in ((.10, .259), (.24, .284), (.56, .287), (.70, .265)):
    lathe('hoop', [(rr, -.018), (rr + .004, -.018), (rr + .004, .018), (rr, .018), (rr, -.018)], iron, BXR + Vector((0, 0, z)), seg=48)
lathe('waterface', [(0, 0), (.236, 0)], ink, BXR + Vector((0, 0, .66)), seg=40)
for row in range(6):                         # split birch against the wall
    for i in range(11 - row):
        rr = .045 + R.random() * .022
        half = R.random() < .55
        n = 9
        pts = [(math.cos(k / (n - 1) * (math.pi if half else math.tau)) * rr, math.sin(k / (n - 1) * (math.pi if half else math.tau)) * rr) for k in range(n if half else n - 1)]
        m, L = len(pts), .46 + R.random() * .06
        v = [(x, -L / 2, z) for x, z in pts] + [(x, L / 2, z) for x, z in pts]
        f = [(k, (k + 1) % m, m + (k + 1) % m, m + k) for k in range(m)] + [tuple(range(m))[::-1], tuple(range(m, 2 * m))]
        o = mesh('log', v, f, plank, smooth=False)
        rough(o, .006, .1, R.random() * 30)
        place(o, (4.10 + i * .118 + row * .055 + R.gauss(0, .006), YR + .30 + R.gauss(0, .02), .055 + row * .083), (0, R.random() * 360, R.gauss(0, 2)))
box('stump', (.42, .42, .5), (.98, YR + .36, .25), oak, (0, 0, 12), .05, .012, 5)
lathe('bigmortar', rounded([(0, 0), (.10, 0), (.105, .02), (.085, .05), (.10, .09), (.135, .25), (.15, .27), (.142, .28), (.12, .25), (.085, .10), (0, .08)]), iron, (.98, YR + .36, .5), seg=56, wear=.001, kind='metal')
tube('bigpestle', [(.97, YR + .36, .60), (.92, YR + .31, .82), (.85, YR + .24, 1.10)], .024, iron, 'metal', 18, taper=lambda t: 1.5 - 1.6 * t if t < .3 else 1. + .25 * (t > .92))
tube('broom', [(-.52, YR + .31, .30), (-.55, YR + .23, .9), (-.575, YR + .17, 1.52)], .013, plankZ, steps=6)
for i in range(130):
    a, q = R.random() * math.tau, R.random() ** .5
    top = Vector((-.52 + math.cos(a) * .018 * q, YR + .31 + math.sin(a) * .018 * q, .36))
    tube('twig', [top, top + Vector((math.cos(a) * .05 * q, math.sin(a) * .04 * q, -.17)), top + Vector((math.cos(a) * .10 * q + R.gauss(0, .01), math.sin(a) * .07 * q, -.345))], .0016, cork, 'still', 3, 2)
box('pegboard', (.9, .025, .09), (-.10, YR + .013, 1.74), oakX, bevel=.006)
for x in (-.42, -.1, .22):
    tube('peg', [(x, YR + .02, 1.74), (x, YR + .08, 1.75), (x, YR + .115, 1.785)], .010, oak)


def hung(x, y, z, w, h, m, seed, deep=.07):
    """a heavy coat by its loop: folds that gather at the peg and open downwards"""
    n, k = 90, 60
    v, f = [], []
    for j in range(k + 1):
        t = j / k
        for i in range(n + 1):
            u = i / n * 2 - 1
            half = w * (.10 + .90 * min(1, t * 2.6) ** .55) * (.86 + .14 * t)
            fold = math.sin(u * 13 + seed + 1.3 * math.sin(t * 2 + seed)) * .5 + math.sin(u * 27 + seed * 2) * .22
            v.append((x + u * half * .5, y + .012 + deep * (1 - u * u) * (.35 + .65 * min(1, t * 3)) + .030 * fold * min(1, t * 2.2 + .1),
                      z - t * h - .10 * w * abs(u) ** 1.6 * (1 - t) - .012 * math.sin(u * 9 + seed)))
    for j in range(k):
        for i in range(n):
            a = j * (n + 1) + i
            f.append((a, a + n + 1, a + n + 2, a + 1))
    o = mesh('coat', v, f, m)
    modifier(o, 'SOLIDIFY', thickness=.004)
    return solid(o)


hung(-.42, YR + .03, 1.80, .52, 1.12, cloth_b, 1.)
hung(.22, YR + .03, 1.80, .34, .72, linen, 4., .04)
# a bench with crucibles under the far windows; the aisle by the hearth is left clear for walking
box('longbench', (.44, 1.5, .05), (-.36, 3.05, .74), plank, bevel=.01, wear=.003, cuts=6)
for y in (2.4, 3.7):
    for x in (-.52, -.2):
        box('leg', (.06, .06, .72), (x, y, .36), plankZ, bevel=.006)
for i in range(11):
    k = .035 + R.random() * .03
    lathe('crucible', cr0(k), R.choice((clay, sooty, sooty)), (-.36 + R.gauss(0, .09), 2.42 + i * .125 + R.gauss(0, .01), .765), (0, 0, R.random() * 90), 26, .0012)
for i, (tx, ty, tr) in enumerate(((-.30, 2.95, .07), (-.43, 3.62, .09))):
    lathe('jug', rounded([(0, 0), (tr * .7, 0), (tr, tr * .8), (tr * .95, tr * 1.6), (tr * .5, tr * 2.2), (tr * .62, tr * 2.6), (tr * .55, tr * 2.6), (0, tr * 2.2)]), clay, (tx, ty, .765), seg=40, wear=.002)
# the bellows by the furnace, its nose to the fire
for s in (-1, 1):
    v = [(math.sin(t / 12 * math.pi) ** .7 * .15 * k, -.28 + t / 12 * .56, s * .055 * (1 - t / 12 * .75)) for t in range(13) for k in (-1, 1)]
    o = mesh('bellow', v, [(2 * t, 2 * t + 1, 2 * t + 3, 2 * t + 2) for t in range(12)], oak)
    modifier(o, 'SOLIDIFY', thickness=.016)
    place(solid(o), Vector((2.52, 3.55, .98)) + SHIFT, (0, 8, 20))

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
for nm, a, b, y in (('back', BW, BH - .06, BD / 2),):
    place(mesh('lights-' + nm, [(-a / 2, 0, 0), (a / 2, 0, 0), (a / 2, 0, b), (-a / 2, 0, b)], [(0, 1, 2, 3)], clear, 'sheet'), bt(0, y, .066))
for sx in (-1, 1):
    place(mesh('lights-side', [(0, -BD / 2, 0), (0, BD / 2, 0), (0, BD / 2, BH - .06), (0, -BD / 2, BH - .06)], [(0, 1, 2, 3)], clear, 'sheet'), bt(sx * BW / 2, 0, .066))
lathe('pillar', rounded([(0, 0), (.034, 0), (.034, .006), (.024, .012), (.012, .018), (.0085, .03), (.0075, .06), (.011, .066), (.011, .074), (.0065, .08),
                         (.0055, .2), (.009, .206), (.009, .214), (.006, .22), (.0045, .345), (.008, .352), (.008, .362), (0, .364)]), brass, bt(0, 0, .055), seg=48, kind='metal')
PIV = Vector(bt(0, 0, .055 + .35))          # the knife edge
TILT = 5.2                                  # degrees: the right-hand pan, the calx, is the heavier
ARM = .178


def bar(name, sect, mat):
    """a stiff bar along x: at each place (x, half height, half depth), its knife edges in one line"""
    v, f = [], []
    for x, h, d in sect:
        v += [(x, -d, -h * .55), (x, d, -h * .55), (x, d * .72, h), (x, -d * .72, h)]
    for k in range(len(sect) - 1):
        a = k * 4
        for i in range(4):
            f.append((a + i, a + (i + 1) % 4, a + 4 + (i + 1) % 4, a + 4 + i))
    f += [(3, 2, 1, 0), tuple(len(v) - 4 + i for i in range(4))]
    o = mesh(name, v, f, mat, 'metal', smooth=False)
    modifier(o, 'BEVEL', width=.0006, segments=2, limit_method='ANGLE', angle_limit=.6)
    solid(o)
    o.data.shade_smooth()
    modifier(o, 'WEIGHTED_NORMAL', keep_sharp=False)
    return solid(o)


xs = [i / 24 * 2 - 1 for i in range(25)]
parts = [bar('beam', [(x * ARM, .0030 + .0062 * (1 - abs(x)) ** 1.1, .0014 + .0012 * (1 - abs(x))) for x in xs], steel)]
for s in (-1, 1):                            # the eyes at the ends
    parts.append(lathe('beam', [(.0026 + .0011 * math.cos(a), .0011 * math.sin(a)) for a in [i * math.tau / 10 for i in range(11)]], steel, (s * (ARM + .0022), 0, 0), (90, 0, 0), 24, kind='metal'))
parts.append(lathe('beam', rounded([(0, -.0042), (.0062, -.0042), (.0066, -.003), (.0066, .003), (.0062, .0042), (0, .0042)]), brass, (0, 0, .0012), (90, 0, 0), 28, kind='metal'))
parts.append(tube('beam', [(0, 0, .009), (0, 0, .040), (0, 0, .074)], .0013, steel, 'metal', 8, taper=lambda t: 1.35 - t))
item('beam', PIV, *parts)
for o in parts:
    o.data.transform(o.matrix_world)
    o.matrix_world = Matrix.Translation(PIV)
for s in (-1, 1):                           # the shears that hold the knife
    tube('shear', [PIV + Vector((s * .011, 0, -.004)), PIV + Vector((s * .012, 0, .03)), PIV + Vector((s * .010, 0, .062)), PIV + Vector((0, 0, .078))], .0017, brass, 'metal', 8)
lathe('forkring', [(.0115 + .0016 * math.cos(a), .0016 * math.sin(a)) for a in [i * math.tau / 10 for i in range(11)]], brass, PIV + Vector((0, 0, -.004)), (0, 0, 0), 28, kind='metal')
# one pan with its hook and three cords, told from the hook: it hangs plumb wherever the beam's end goes
PANZ = .250
H0 = PIV + Vector((-ARM, 0, 0))
c = H0 + Vector((0, 0, -PANZ))
pan = [tube('swan', [H0 + Vector((.0006, 0, .0022)), H0 + Vector((-.0042, 0, .0012)), H0 + Vector((-.0036, 0, -.0066)), H0 + Vector((.0004, 0, -.0100)), H0 + Vector((0, 0, -.0150))], .0010, steel, 'metal', 8),
       lathe('pan', [(0, 0), (.02, .0002), (.036, .0022), (.043, .0068), (.0445, .0088), (.0438, .0092), (.0424, .0074), (.0352, .0032), (.02, .0012), (0, .001)], brass, c, (0, 0, 0), 64, kind='metal', scale=1.483),
       lathe('ring', [(.0024 + .0006 * math.cos(a), .0006 * math.sin(a)) for a in [i * math.tau / 8 for i in range(9)]], brass, H0 + Vector((0, 0, -.0172)), (90, 0, 0), 18, kind='metal')]
for a in (20, 140, 260):
    a = math.radians(a)
    p = c + Vector((math.cos(a) * .0646, math.sin(a) * .0646, .0133))
    pan.append(tube('cord', [H0 + Vector((0, 0, -.0195)), (H0 + Vector((0, 0, -.0195))).lerp(p, .5) + Vector((0, 0, -.0006)), p], .00055, linen, 'still', 6))
item('pan', H0, *pan)
# the front light runs up in its grooves; a cord over two pulleys and a lead hold it there
S0 = BH - .025                               # how high its lower rail stands above the case's floor now
for sx in (-1, 1):
    box('stile', (.013, .010, .43), bt(sx * (BW / 2 - .016), -BD / 2 - .012, S0 + .215), oak, bevel=.002)
    box('groove', (.010, .008, BH + .40), bt(sx * (BW / 2 + .004), -BD / 2 - .012, .055 + (BH + .40) / 2), oak, bevel=.0015)
    x, y, z = bt(sx * (BW / 2 + .004), -BD / 2 - .012, BH + .455)
    lathe('pulley', rounded([(0, -.004), (.010, -.004), (.0075, 0), (.010, .004), (0, .004)]), brass, (x, y, z), (0, 90, 0), 28, kind='metal')
    tube('line', [(x - sx * .012, y - .010, z - .028), (x - sx * .002, y - .010, z - .004), (x, y, z + .011), (x, y + .010, z), (x, y + .012, z - .20)], .0010, linen, 'still', 6)
    lathe('lead', rounded([(0, 0), (.0085, 0), (.0085, .046), (.003, .054), (0, .055)]), lead, (x, y + .012, z - .255), seg=24, kind='metal')
for z in (S0 + .006, S0 + .424):
    box('rail', (BW - .032, .010, .013), bt(0, -BD / 2 - .012, z), oakX, bevel=.002)
place(mesh('lights-front', [(-BW / 2 + .02, 0, 0), (BW / 2 - .02, 0, 0), (BW / 2 - .02, 0, .41), (-BW / 2 + .02, 0, .41)], [(0, 1, 2, 3)], clear, 'sheet'), bt(0, -BD / 2 - .012, S0 + .01))
lathe('knob', rounded([(0, 0), (.004, 0), (.003, .006), (.007, .011), (.005, .016), (0, .017)]), brass, bt(0, -BD / 2 - .017, S0 + .006), (90, 0, 0), 20, kind='metal')
# in the right-hand pan: the burnt copper in its dish. In the left: an equal empty dish and the weights that held it before the fire


def dish(loc, m=clay, kind='still', s=1., rot=(0, 0, 0)):
    return lathe('dish', rounded([(0, 0), (.017, 0), (.026, .0055), (.0305, .0105), (.0315, .012), (.0300, .0125), (.0275, .0105), (.02, .0055), (.012, .004), (0, .0038)], 3), m, loc, rot, 48, .0007, kind, s)


def weight(loc, r, m=brass, lean=0):
    return lathe('weight', rounded([(0, 0), (r, 0), (r * 1.02, r * .1), (r, r * 1.25), (r * .82, r * 1.36), (r * .3, r * 1.42), (r * .24, r * 1.66), (r * .42, r * 1.86), (r * .4, r * 2.06), (r * .16, r * 2.18), (0, r * 2.2)]),
          m, loc, (lean, 0, R.random() * 90), 36, kind='metal')


FAR = Vector((0, 0, 9))                      # movable things are modelled out of the way of the light
item('dish', FAR, dish(FAR, clay, 'still', 1.2))
item('tare', FAR + Vector((1, 0, 0)), dish(FAR + Vector((1, 0, 0)), clay, 'still', 1.18))
# apothecary's weights, true to size in brass (8.4 g in a cubic centimetre, 62.2 mg to the grain): drachms, scruples, grains
GRAN = {}
for i, g in enumerate((120, 60, 40, 30, 20, 10)):
    p = FAR + Vector((2 + i * .5, 0, 0))
    k = (g * .0622 / 8.4 / 4.75) ** (1 / 3) / 100     # a body r wide and 1.36 r high, with its knob about 4.75 r³
    GRAN[g] = k
    item('g%d' % g, p, weight(p, k), gran=g, r=round(k, 5))
for i, g in enumerate((5, 4, 3, 2, 1)):      # the grains are leaves of brass, one corner turned up for the tweezers
    p = FAR + Vector((6 + i * .5, 0, 0))
    a = math.sqrt(g * .0622 / 8.4 / .045) / 200
    o = place(mesh('leafw', [(-a, -a, 0), (a, -a, 0), (a, a * .3, 0), (a * .3, a, 0), (-a, a, 0), (a, a, a * .7)], [(0, 1, 2, 3, 4), (2, 5, 3)], brass, 'metal', False), p)
    modifier(o, 'SOLIDIFY', thickness=.00045)
    solid(o)
    item('g%d' % g, p, o, gran=g, r=round(a, 5))
    GRAN[g] = a

# the box of weights, open at the left hand, one bed empty
bx, by, bz = -.075, .475, TOP + .001
ang = 5
M = Matrix.Translation((bx, by, bz)) @ Matrix.Rotation(math.radians(ang), 4, 'Z')
P = lambda *p: tuple(M @ Vector(p))
box('wbox', (.17, .085, .026), P(0, 0, .013), walnut, (0, 0, ang), .003)
box('wbed', (.156, .071, .004), P(0, 0, .0255), leather, (0, 0, ang), .001)
box('wlid', (.17, .085, .010), P(0, .083, .034), walnut, (68, 0, ang), .003)
BEDS = {}
for i, g in enumerate((120, 60, 40, 30, 20, 10)):
    q = P(-.062 + i * .0245, .010, .0275)
    BEDS['g%d' % g] = q
    lathe('bed', [(0, 0), (GRAN[g] * 1.18, 0), (GRAN[g] * 1.18, .0004), (0, .0004)], ink, q, seg=24)
for i, g in enumerate((5, 4, 3, 2, 1)):
    q = P(-.060 + i * .024, -.020, .0275)
    BEDS['g%d' % g] = q
    box('bed', (GRAN[g] * 2.5, GRAN[g] * 2.5, .0004), q, ink, (0, 0, ang), 0)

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


# where the page writes what the viewer weighs: the right-hand leaf once more, a hair above it
o = leafy(1, white, .013 + .002, 4)
place(o, (JX, JY, TOP + .005 + 4 * .0016 + .0005), (0, 0, JA))
o.name = 'write'
link(o, 'write')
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

# the sealed vessel: its neck drawn out in the flame and closed. It stands on a ring of plaited straw; the viewer takes it, so it is
# told from the middle of its round body. Its tip is a piece of its own: it can be broken off
FLASK = Vector((.290, .700, TOP + .0675))
FR = .050
lots = R.getstate()
P1 = FAR + Vector((9, 0, 0))
neck = [(.0142, FR * 1.02), (.0112, FR * 1.22), (.0088, FR * 1.50), (.0062, FR * 1.74), (.0044, FR * 1.86)]
prof = [(0, -FR)] + [(FR * math.sin(k * math.pi / 26), -FR * math.cos(k * math.pi / 26)) for k in range(1, 23)] + neck
item('flask', P1, lathe('flask', prof, clear, P1, (0, 0, 0), 64, .0006, 'glass'), n=FR)
P1 = FAR + Vector((9.5, 0, 0))
item('tip', P1, lathe('tip', [(.0044, FR * 1.86), (.0032, FR * 1.98), (.0024, FR * 2.12), (.0031, FR * 2.17), (.0026, FR * 2.21), (0, FR * 2.225)], clear, P1, (0, 0, 0), 32, 0, 'glass'))
# lead cast to the weight of the sealed vessel, with a knob to take it by: 80 g of it
P1 = FAR + Vector((10, 0, 0))
item('lead', P1, lathe('lead', rounded([(0, 0), (.0150, 0), (.0156, .0012), (.0152, .0088), (.0140, .0102), (.0040, .0108), (.0026, .0128), (.0044, .0160), (.0040, .0182), (.0014, .0192), (0, .0194)]), lead, P1, (0, 0, 0), 44, .0005, 'metal'), r=.0085)
LEAD = Vector((.118, .485, TOP))
# what is left of it when the fire bursts it: curved bits on the coals' edge, on the table and on the floor
P1 = FAR + Vector((11, 0, 0))
bits = []
for i in range(17):
    a0, h0, wd, hg = R.random() * 6, R.random() * 1.2 + .5, .25 + R.random() * .5, .2 + R.random() * .4
    v = [(FR * math.sin(h) * math.cos(a), FR * math.sin(h) * math.sin(a), FR * math.cos(h)) for h, a in ((h0, a0), (h0 + hg * .3, a0 + wd), (h0 + hg, a0 + wd * (.4 + R.random() * .5)), (h0 + hg * .7, a0 - wd * .2), (h0 + hg * .4, a0 + wd * .4))]
    m0 = sum((Vector(q) for q in v), Vector()) / 5
    o = mesh('shards', [Vector(q) - m0 for q in v], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], clear, 'glass', False)
    x, y = R.gauss(0, .13), R.gauss(0, .12)
    on = Vector((.485 + x, .735 + y, 0))
    z = TOP + .004 if on.x < .27 else .80 + .012 if math.hypot(x, y) < .11 else .004
    place(o, P1 + Vector((x, y, z - .80)), (R.gauss(180, 14), R.gauss(0, 14), R.random() * 360))
    bits.append(o)
item('shards', P1, *bits)
R.setstate(lots)
R.random()
FX, FY = FLASK.x, FLASK.y
MINE = set(bpy.data.objects)
for k in range(3):
    lathe('straw', [(.034 + .006 * math.cos(a), .006 * math.sin(a)) for a in [i * math.tau / 10 for i in range(11)]], cork, (FX, FY, TOP + .006 + .0085 * k), (0, 0, k * 30), 40, .0016)
for o in set(bpy.data.objects) - MINE:
    o['year'] = 1756

# blue vitriol in a stoppered phial, a tall glass with the green settling in it
lathe('phial', rounded([(0, .0), (.032, 0), (.0335, .006), (.0335, .066), (.022, .083), (.0115, .092), (.0112, .108), (.0165, .111), (.0165, .114)], 3), clear, (.25, 1.02, TOP), seg=56, kind='glass', wear=.0007)
lathe('blue', [(0, .003), (.0305, .003), (.0315, .008), (.0315, .055), (0, .0552)], vitriol, (.25, 1.02, TOP), seg=48, kind='glass')
lathe('stopper', [(0, .1), (.0105, .1), (.0125, .121), (0, .122)], cork, (.25, 1.02, TOP), seg=24, wear=.0008)
lathe('beaker', rounded([(0, .0), (.034, 0), (.0345, .0025), (.020, .006), (.0085, .012), (.0070, .026), (.0088, .034), (.0115, .040), (.030, .150), (.0318, .160), (.0326, .160), (.0308, .1495)], 3), greenish, (.00, 1.13, TOP), seg=56, kind='glass', wear=.0008)
lathe('settle', [(0, .042), (.0105, .042), (.0155, .063), (.012, .0655), (0, .0665)], green, (.00, 1.13, TOP), seg=40, wear=.0012)
lathe('water', [(0, .0665), (.0162, .0665), (.0262, .124), (0, .1242)], glass('pale', 0x9fc6d6, seeds=False), (.00, 1.13, TOP), seg=48, kind='glass')
tube('stir', [(-.004, 1.126, TOP + .052), (.030, 1.147, TOP + .215)], .0024, clear, 'glass', 10)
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
SILLZ = Z0 + .035
book(.17, .235, .040, (-.86, 1.36, SILLZ), 98, calf, 5)
book(.155, .215, .030, (-.852, 1.365, SILLZ + .040), 86, vellum, 4)
book(.110, .175, .022, (-.845, 1.37, SILLZ + .070), 111, calf2, 4)
box('note', (.155, .205, .0006), (.095, .185, TOP + .0012), white, (0, 0, -21), 0)
nt = place(mesh('noteface', [((i / 12 - .5) * .155, (j / 12 - .5) * .205, .0014 + .009 * max(0, i / 12 - .7) * max(0, .4 - j / 12) * 9 + .0006 * math.sin(i)) for j in range(13) for i in range(13)],
                [(j * 13 + i, j * 13 + i + 1, j * 13 + i + 14, j * 13 + i + 13) for j in range(12) for i in range(12)], noteP, uv=lambda c: (c.x / .155 + .5, c.y / .205 + .5)), (.095, .185, TOP + .001), (0, 0, -21))
# copper filings as they come off the file, in a turned bowl, and those that missed it
CUP = Vector((.215, .235, TOP))
lathe('cup', rounded([(0, 0), (.022, 0), (.024, .004), (.031, .013), (.0365, .026), (.0372, .0285), (.0352, .0282), (.0290, .016), (.018, .0075), (0, .006)]), plank, CUP, seg=56, wear=.0006)
scatter('loose', 420, spill(.215, .250, .036, .030, TOP + .0006), .00075, filings, 'metal')
scatter('loose', 130, spill(.21, .30, .05, .05), .0006, filings, 'metal')
scatter('spilt', 90, spill(.262, .52, .03, .03, TOP + .0145), .0006, oxide)
scatter('dust', 240, spill(-.05, 1.05, .08, .06), .0009, green)
scatter('coal', 46, spill(.30, .72, .03, .07), .0032, char)
scatter('crumb', 300, spill(-.1, .5, .28, .3), .0007, ash)
feather('brush', (.302, .080, TOP + .004), (.290, .330, TOP + .012), (.02, 0, .008), ash, .017)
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
# two bars across the coals to stand a dish on
for s in (-1, 1):
    tube('grate', [(GX - .150, GY + s * .021, GZ + .034), (GX - .07, GY + s * .020, GZ + .036), (GX + .07, GY + s * .020, GZ + .036), (GX + .150, GY + s * .021, GZ + .034)], .0032, iron, 'metal', 8)
# a slab of stone to set down what is hot
SLAB = Vector((.262, .535, TOP))
box('coolstone', (.13, .13, .014), SLAB + Vector((0, 0, .007)), stone, (0, 0, 7), .003, .0008, 4)

# ———————————————————————————————————————————————— the tools, each along +y from what it touches with
P0 = FAR + Vector((0, 1, 0))
ax = lambda x, y, z=0.: P0 + Vector((x, y, z))
v, f = [], []
for j in range(9):                           # the spoon's bowl: a shallow oval, beaten thin
    q = j / 8
    for i in range(28):
        a = math.tau * i / 28
        v.append(ax(math.cos(a) * .0092 * q, math.sin(a) * .0135 * q, .0052 * q * q - .0052))
for j in range(8):
    for i in range(28):
        a, b = j * 28 + i, j * 28 + (i + 1) % 28
        f.append((a, b, b + 28, a + 28))
bowl = mesh('spoon', v, f, iron, 'metal')
modifier(bowl, 'SOLIDIFY', thickness=.0009, offset=-1)
solid(bowl)
item('spoon', P0, bowl, tube('spoon', [ax(0, .0125, -.0006), ax(0, .030, .004), ax(0, .085, .0085), ax(0, .165, .0095)], .0021, iron, 'metal', 10, taper=lambda t: 1.15 - .25 * t + (.55 if t > .93 else 0)))
P0 = FAR + Vector((0, 2, 0))
arm = lambda s: [ax(0, .352), ax(s * .008, .335), ax(s * .013, .25), ax(s * .015, .14), ax(s * .019, .058, .002), ax(s * .040, .026, .004), ax(s * .0415, -.004, .002)]
for s, n in ((-1, 'tongsA'), (1, 'tongsB')):
    item(n, P0 + Vector((0, .352, 0)), tube('tongs', arm(s), .0036, iron, 'metal', 10, taper=lambda t: 1.15 - .35 * t, flat=.75))
P0 = FAR + Vector((0, 4, 0))
have = set(bpy.data.objects)
feather('pen', ax(0, 0), ax(0, .235, .006), (0, 0, .010), white)
item('pen', P0, *[o for o in bpy.data.objects if o not in have])
P0 = FAR + Vector((0, 3, 0))
item('tweezers', P0, *[tube('tweezers', [ax(0, .150), ax(s * .0042, .112), ax(s * .0052, .066), ax(s * .0030, .022), ax(s * .0019, 0)], .0017, steel, 'metal', 8, taper=lambda t: 1.35 - .8 * t, flat=.55) for s in (-1, 1)])

exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'study.py')).read())      # the study, and what of wood stands in the hall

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
    area('day%d' % i, (XW - .55, (a + b) / 2, (Z0 + Z1) / 2 + .1), (0, -78, 0), (1.9, 1.2), (230, 170, 170)[i], (.80, .90, 1.))


for i, (loc, rot, along) in enumerate(DAYS):
    area('day-%d' % i, loc, rot, (1.2, 1.9) if along == 0 else (1.9, 1.2), 620 if loc[1] > YB + 1 else 170, (.80, .90, 1.))      # the study looks south, over the snow of the garden


def lamp(name, loc, power, radius, colour=(1., .47, .16)):
    l = bpy.data.lights.new(name, 'POINT')
    l.energy, l.color, l.shadow_soft_size = power, colour, radius
    o = bpy.data.objects.new(name, l)
    o.location = loc
    o.visible_camera = False
    return link(o, 'light')


lamp('glow', (GX, GY, GZ + .03), 3.4, .07)
lamp('forge', Vector((2.95, 3.95, 1.16)) + SHIFT, 26, .14)
lamp('forge2', Vector((2.72, 1.95, 1.12)) + SHIFT, 22, .16)

cam = bpy.data.cameras.new('eye')
cam.lens_unit = 'FOV'
cam.sensor_fit = 'VERTICAL'
cam.angle_y = math.radians(56)
eye = bpy.data.objects.new('eye', cam)
scene.collection.objects.link(eye)
eye.location = (.02, -.15, 1.40)
eye.rotation_euler = (Vector((.06, .62, .955)) - eye.location).to_track_quat('-Z', 'Y').to_euler()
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

scene['items'] = json.dumps({'items': ITEMS, 'beds': {k: [round(c, 5) for c in q] for k, q in BEDS.items()}, 'cup': list(CUP), 'books': BOOKS, 'slab': list(SLAB), 'piv': list(PIV), 'arm': ARM, 'panz': PANZ, 'coals': [GX, GY, GZ], 'flask': list(FLASK), 'lead': list(LEAD), 'klementyev': list(KLEM), 'journal': [JX, JY, TOP, JA]})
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
