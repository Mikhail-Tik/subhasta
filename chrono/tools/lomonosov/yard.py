"""What is seen through the panes: a picture all round the laboratory, 1.6 m up, two rows of half a circle each.  python yard.py <out.png> [width] [samples]

Known (briefs/lomonosov-komnata-istochniki.md of the project): the laboratory stood in a plot cut from the Botanical garden, in the yard of the
Bon house, some thirty metres from Lomonosov's own door; the house was being rebuilt until August 1752, so in the winter before it the yard
was a building site. How the yard looked no source tells: trees, fence, stacks and scaffolds are a reconstruction.
Axes as in bench.py: the study's window looks along +y, to the south; the door to the yard is in the wall towards +x."""
import math
import os
import random
import sys
import bpy
import numpy as np
from mathutils import Matrix, Vector, noise
OUT, WIDE, SPP = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 4096, int(sys.argv[3]) if len(sys.argv) > 3 else 48
LOW, HIGH = -30, 40                          # degrees of height kept
EYE = Vector((4.1, 4.2, 1.6))
R = random.Random(1752)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene


def mat(name, a, b, scale, rough=.9, stretch=(1, 1, 1), bump=.0, c=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    p = t.nodes['Principled BSDF']
    p.inputs['Roughness'].default_value = rough
    g, mp, n, r = (t.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'Mapping', 'TexNoise', 'ValToRGB'))
    mp.inputs['Scale'].default_value = stretch
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = scale, 7
    t.links.new(g.outputs['Object'], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], p.inputs['Base Color'])
    lin = lambda h: tuple((((h >> s) & 255) / 255) ** 2.2 for s in (16, 8, 0)) + (1,)
    e = r.color_ramp.elements
    e[0].position, e[0].color, e[1].position, e[1].color = .34, lin(a), .66, lin(b)
    if bump:
        x = t.nodes.new('ShaderNodeBump')
        x.inputs['Distance'].default_value = bump
        t.links.new(n.outputs[0], x.inputs['Height']); t.links.new(x.outputs[0], p.inputs['Normal'])
    return m


snow = mat('snow', 0xdfe5ec, 0xf4f6f8, .8, .8, bump=.03)
trod = mat('trod', 0x9b9184, 0xcfcbc4, 3.5, .8, bump=.05)
bark = mat('bark', 0x2a231f, 0x4c423a, 6, .95, (1, 1, .3), .01)
birch = mat('birch', 0x4c4844, 0xcfcac2, 3, .8, (1, 1, 5))
old = mat('old', 0x4a443d, 0x7c7368, 5, .95, (3, 3, .4), .004)
raw = mat('raw', 0x8a6a42, 0xb99762, 4, .9, (1, 1, 1), .004)
brick = mat('brick', 0x7a4633, 0xa1664b, 9, .95, (1, 1, 6))
lime = mat('lime', 0xb9a47c, 0xd2c19c, 1.3, .95)
roof = mat('roof', 0x4b3a31, 0x6d5648, 4, .9, (1, 1, 8))
dark = mat('dark', 0x14161a, 0x262a30, 3, .15)
trim = mat('trim', 0xc9c3b4, 0xddd8cb, 2, .9)
grove = mat('grove', 0x6d6a68, 0x85827f, 3)      # far off, in the frosty air


def add(v, f, m, name='x', smooth=False):
    d = bpy.data.meshes.new(name)
    d.from_pydata([tuple(q) for q in v], [], f)
    d.materials.append(m)
    if smooth:
        d.shade_smooth()
    o = bpy.data.objects.new(name, d)
    sc.collection.objects.link(o)
    return o


CUBE = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]


class Lot:
    """many boards as one body"""
    def __init__(self, m): self.v, self.f, self.m = [], [], m

    def box(self, size, at, turn=0., tilt=0., roll=0.):
        T = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Z') @ Matrix.Rotation(tilt, 4, 'X') @ Matrix.Rotation(roll, 4, 'Y')
        k = len(self.v)
        self.v += [T @ Vector((x * size[0] / 2, y * size[1] / 2, z * size[2] / 2)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)]
        self.f += [tuple(k + i for i in q) for q in CUBE]

    def pole(self, a, b, r, n=7):
        a, b = Vector(a), Vector(b)
        d = (b - a).normalized()
        s = d.cross(Vector((0, 0, 1)) if abs(d.z) < .9 else Vector((1, 0, 0))).normalized()
        u, k = s.cross(d), len(self.v)
        for p, w in ((a, r), (b, r * .8)):
            self.v += [p + (s * math.cos(math.tau * i / n) + u * math.sin(math.tau * i / n)) * w for i in range(n)]
        self.f += [(k + i, k + (i + 1) % n, k + n + (i + 1) % n, k + n + i) for i in range(n)] + [tuple(range(k, k + n))[::-1], tuple(range(k + n, k + 2 * n))]

    def done(self): return add(self.v, self.f, self.m)


# ———————— the ground: snow, and what feet and sledges made of it between the door and the house
HOUSE = Vector((36, 2, 0))
def way(p):
    """how far from the trodden way: door, house, stacks"""
    best = 9
    for a, b in ((Vector((9.4, 1.9, 0)), Vector((30, 3, 0))), (Vector((14, 2.1, 0)), Vector((20, 14, 0))), (Vector((20, 2.6, 0)), Vector((26, -16, 0)))):
        t = max(0, min(1, (p - a).dot(b - a) / (b - a).length_squared))
        best = min(best, (p - a - (b - a) * t).length)
    return best


N, SPAN = 420, 170
v = []
for j in range(N + 1):
    for i in range(N + 1):
        q = [(k / N * 2 - 1) for k in (i, j)]
        x, y = (EYE.x + math.copysign(abs(q[0]) ** 2.2, q[0]) * SPAN, EYE.y + math.copysign(abs(q[1]) ** 2.2, q[1]) * SPAN)
        p = Vector((x, y, 0))
        w = max(0, 1 - way(p) / 1.5) ** .6
        z = (noise.noise(p * .09) * .28 + noise.noise(p * .5) * .09) * (1 - .7 * w) - .14 * w + w * (noise.noise(p * 3.1) * .05 + noise.noise(p * 7) * .03)
        v.append((x, y, z + .02))
TREAD = [max(0., min(1., (1.25 - way(Vector((q[0], q[1], 0))) + .55 * noise.noise(Vector((q[0], q[1], 0)) * 1.3) + .3 * noise.noise(Vector((q[0], q[1], 0)) * 4)) / .7)) for q in v]
STEPS = [(Vector((-1.5 - i * .31, 9.0 + i * .36 + .5 * math.sin(i * .25), 0)) + Vector((.10, .09, 0)) * (1 if i % 2 else -1)) for i in range(34)]      # someone went into the garden and back
for i, q in enumerate(v):
    if -14 < q[0] < 0 and 8 < q[1] < 24:
        d = min((Vector((q[0], q[1], 0)) - k).length for k in STEPS)
        if d < .22: v[i] = (q[0], q[1], q[2] - .10 * (1 - d / .22)); TREAD[i] = max(TREAD[i], .35 * (1 - d / .22))
g = add(v, [(j * (N + 1) + i, j * (N + 1) + i + 1, (j + 1) * (N + 1) + i + 1, (j + 1) * (N + 1) + i) for j in range(N) for i in range(N)], snow, 'ground', True)
g.data.attributes.new('tread', 'FLOAT', 'POINT').data.foreach_set('value', TREAD)
t = snow.node_tree
w, m, d = t.nodes.new('ShaderNodeAttribute'), t.nodes.new('ShaderNodeMix'), trod.node_tree
w.attribute_name, m.data_type = 'tread', 'RGBA'
b = t.nodes['Principled BSDF']
t.links.new(w.outputs['Fac'], m.inputs[0]); t.links.new(b.inputs['Base Color'].links[0].from_socket, m.inputs[6]); t.links.new(m.outputs[2], b.inputs['Base Color'])
m.inputs[7].default_value = (.36, .32, .27, 1)


# ———————— bare trees
def tree(at, high, m, seed, spread=1.):
    r = random.Random(seed)
    v, f = [], []
    def limb(p, d, long, thick, deep):
        n = 6 if thick > .03 else 4 if thick > .008 else 3
        steps = 5 if deep < 3 else 3
        ring = None
        for k in range(steps + 1):
            w = thick * (1 - .45 * k / steps)
            s = d.cross(Vector((.3, .1, 1))).normalized()
            u = s.cross(d)
            b = len(v)
            v.extend(p + (s * math.cos(math.tau * i / n) + u * math.sin(math.tau * i / n)) * w for i in range(n))
            if ring is not None:
                f.extend((ring + i, ring + (i + 1) % n, b + (i + 1) % n, b + i) for i in range(n))
            ring = b
            if k < steps:
                p = p + d * long / steps
                d = (d + Vector((r.gauss(0, .10), r.gauss(0, .10), r.gauss(.03, .07))) * (1 + deep * .35)).normalized()
                if deep < 6 and k > (1 if deep == 0 else 0):
                    for _ in range(1 if deep < 2 else 2 if r.random() < .75 else 1):
                        a = r.random() * math.tau
                        side = (d.cross(Vector((math.cos(a), math.sin(a), .2))).normalized() * r.uniform(.55, 1.05) * spread + d * .85 + Vector((0, 0, .12))).normalized()
                        limb(p, side, long * r.uniform(.42, .66), w * r.uniform(.42, .6), deep + 1)
        if deep < 6:
            limb(p, (d + Vector((r.gauss(0, .2), r.gauss(0, .2), .1))).normalized(), long * .62, thick * .55, deep + 1)
    limb(Vector((0, 0, -.1)), Vector((r.gauss(0, .05), r.gauss(0, .05), 1)).normalized(), high * .42, high * .019, 0)
    o = add([Vector(at) + q for q in v], f, m, 'tree', True)
    return o


SPOTS = [(-13, -3.5, 9, bark), (-19, 5, 12, bark), (-16, 11.5, 8, birch), (-28, -2, 13, bark), (-31, 9, 11, birch), (-26, 19, 12, bark), (-40, 3, 13, bark), (-42, 15, 12, bark), (-9, 21, 8, bark), (-3, 27, 11, bark), (6.5, 24, 10, birch),
         (9, 33, 12, bark), (-8, 36, 13, bark), (2, 41, 12, bark), (17, 31, 9, bark), (-3, -19, 9, bark), (10, -24, 11, bark), (-12, -26, 12, birch), (22, -31, 11, bark), (-22, 30, 13, bark), (-48, -10, 13, bark), (3, -36, 12, bark)]
WOOD = [tree((x, y, 0), h * R.uniform(.9, 1.1), m, 100 + i) for i, (x, y, h, m) in enumerate(SPOTS)]
def again(o, at, k, m=None):
    d = o.data
    if m:
        d = GREY.setdefault(o.name, o.data.copy()); d.materials[0] = m
    x = bpy.data.objects.new('tree', d); x.location = at; x.scale = (k, k, k * R.uniform(.9, 1.1)); x.rotation_euler = (0, 0, R.random() * 6.28); sc.collection.objects.link(x)
GREY = {}
for i in range(15):                             # more of the garden, thicker towards its far end
    again(R.choice(WOOD), (R.uniform(-22, 24), R.uniform(27, 45), -.3), R.uniform(.6, .95))
for i in range(12): again(R.choice(WOOD), (R.uniform(-60, -26), R.uniform(-30, 40), -.3), R.uniform(.7, 1.1))
for i in range(16):                             # low shrubs by the fence
    o = R.choice(WOOD); again(o, (R.uniform(-22.5, -20), R.uniform(-26, 44), -.5), R.uniform(.16, .26))
for i in range(150):
    a = R.random() * math.tau
    if abs(a) > .5 and a < 5.8:
        d = R.uniform(90, 150); again(R.choice(WOOD[:6]), (EYE.x + math.cos(a) * d, EYE.y + math.sin(a) * d, -.5), R.uniform(.7, 1.15), grove)

# ———————— the fence of the garden, old planks no two alike, snow along its rail
planks, caps = Lot(old), Lot(snow)
def fence(a, b, high=1.9):
    a, b = Vector(a), Vector(b)
    d = (b - a).normalized()
    turn, long, t = math.atan2(d.y, d.x), (b - a).length, 0
    while t < long:
        w = R.uniform(.14, .23)
        if R.random() > .02:
            h = high + R.gauss(0, .05)
            planks.box((w - R.uniform(.008, .02), .03, h), a + d * (t + w / 2) + Vector((0, 0, h / 2)), turn, R.gauss(0, .012), R.gauss(0, .012))
            caps.box((w * .8, .05, R.uniform(.02, .05)), a + d * (t + w / 2) + Vector((0, 0, h + .015)), turn)
        t += w
    for k in range(int(long // 2.6) + 1):
        planks.box((.13, .13, high + .12), a + d * min(long, k * 2.6) + Vector((-d.y * .08, d.x * .08, high / 2 + .06)), turn)
fence((-23, -30, 0), (-23.6, 46, 0)); fence((-23.6, 46, 0), (30, 47, 0)); fence((-23, -30, 0), (30, -29, 0), 2.1)
# beds of the garden under the snow, their boards
for y in (15, 18.5, 22):
    planks.box((11, .05, .32), (-13, y, .10)); planks.box((11, .05, .32), (-13, y + 1.4, .10)); caps.box((10.9, 1.3, .22), (-13, y + .7, .14))
planks.done(); caps.done()

# ———————— the Bon house in its scaffolds: half of its front new-plastered, half bare brick
HX, L2 = 34, 17                                # its front stands across the way from the door, along y
base = Lot(lime); bare = Lot(brick); glassy = Lot(dark); frame = Lot(trim); tiles = Lot(roof); white = Lot(snow)
base.box((11, L2 * 1.15, 7.6), (HX + 5.5, 2 - L2 * .425, 3.8)); bare.box((11, L2 * .85, 7.6), (HX + 5.5, 2 + L2 * .575, 3.8))
for z in (.35, 3.9, 7.5):
    frame.box((.24, L2 * 2 + .3, .22), (HX - .06, 2, z))
for i in range(11):
    y = 2 - L2 + 1.7 + i * (L2 * 2 - 3.4) / 10
    for z, h in ((2.1, 1.75), (5.65, 1.9)):
        hollow = i > 7 and z > 4                 # no sashes there yet
        glassy.box((.08, 1.1, h), (HX - .012, y, z))
        if not hollow:
            for e in (-.62, .62): frame.box((.16, .16, h + .3), (HX - .06, y + e, z))
            for e in (-h / 2 - .1, h / 2 + .1): frame.box((.18, 1.4, .16), (HX - .07, y, z + e))
            for e in (-.19, .19): frame.box((.05, .035, h), (HX - .06, y + e, z))
            for e in (-.6, -.2, .2, .6): frame.box((.05, 1.1, .035), (HX - .06, y, z + e * h / 1.75))
        white.box((.2, 1.3, .06), (HX - .12, y, z - h / 2 + .02))
v = [(HX - .5, 2 - L2 - .5, 7.6), (HX + 11.5, 2 - L2 - .5, 7.6), (HX + 11.5, 2 + L2 + .5, 7.6), (HX - .5, 2 + L2 + .5, 7.6), (HX + 5.5, 2 - L2 + 5, 11), (HX + 5.5, 2 + L2 - 5, 11)]
add(v, [(0, 1, 4), (1, 2, 5, 4), (2, 3, 5)], roof)
add([Vector(q) + Vector((0, 0, .07)) for q in v], [(3, 0, 4, 5)], snow)
for i in range(16):                             # rafters bare where the roof is not laid
    y = 2 + 3 + i * .72
    if y < 2 + L2 - 5: pass
    tiles.pole((HX - .6, y, 7.7), (HX + 5.4, y, 11.05), .07, 5)
for y in (-9, 1, 10): bare.box((1.1, .8, 2.4), (HX + 5.5, y, 11.6)); white.box((1.15, .85, .12), (HX + 5.5, y, 12.85))
poles, decks = Lot(raw), Lot(raw)
for i in range(9):
    y = 2 - 2.4 + i * 2.35
    for x in (HX - .5, HX - 1.9): poles.pole((x + R.gauss(0, .05), y + R.gauss(0, .06), 0), (x + R.gauss(0, .08), y + R.gauss(0, .08), 8.6 + R.random()), .075)
    for z in (2.0, 4.1, 6.3): poles.pole((HX - .1, y, z), (HX - 2.2, y, z + .02), .05)
    if i % 3 == 1: poles.pole((HX - 1.95, y, .1), (HX - 1.95, y + 2.35, 4.1), .05)
for z in (2.0, 4.1, 6.3):
    poles.pole((HX - 1.95, -.8, z - .06), (HX - 1.95, 18.8, z), .055)
    for k in range(4):
        for j in range(5):
            if R.random() < .88:
                decks.box((.27, 3.8, .04), (HX - .62 - k * .30, 1.2 + j * 3.75 + R.gauss(0, .15), z + .09 + R.random() * .02), R.gauss(0, .012)); white.box((.24, 3.5, .05), (HX - .62 - k * .30, 1.2 + j * 3.75, z + .135))
decks.box((.7, 6.6, .06), (HX - 2.6, 13, 1.0), 0, .31)
# stacks of the works: timber, brick, boards, all with snow on
for x, y, n, long, t in ((19, 9.5, 7, 6.5, .5), (24, -6, 6, 7, -.2), (15, -8, 5, 5, .15)):
    for r in range(n - 2):
        for i in range(n - r):
            o = Vector(((i - (n - r) / 2) * .30, 0, .16 + r * .25)); d = Vector((0, long / 2 + R.gauss(0, .12), 0)); Q = Matrix.Rotation(t, 3, 'Z')
            poles.pole(Vector((x, y, 0)) + Q @ (o - d), Vector((x, y, 0)) + Q @ (o + d), .135, 9)
    for i in range(n):
        white.box((.26, long * .97, .09), Vector((x, y, 0)) + Matrix.Rotation(t, 3, 'Z') @ Vector(((i - n / 2 + .5) * .28, 0, .34 + .25 * min(n - 3, min(i, n - 1 - i) * 2))), t)
for x, y, t in ((21, -1.8, .1), (23.5, 6, .3), (26, 9, -.1)):
    for r in range(9):
        bare.box((1.5, .9, .115), (x + R.gauss(0, .015), y + R.gauss(0, .015), .06 + r * .125), t + R.gauss(0, .01))
    white.box((1.5, .92, .14), (x, y, 1.2), t)
for q in (base, bare, glassy, frame, tiles, white, poles, decks): q.done()

# the island beyond the fence is flat: low wooden houses with snow on steep roofs, their chimneys smoking; past them the haze over the Neva
far, hats, panes, pots = Lot(old), Lot(snow), Lot(dark), Lot(brick)
SMOKE = []
a = .60
while a < 5.70:
    d, w, h = R.uniform(58, 118), R.uniform(6.5, 10.5), R.uniform(2.7, 3.9)
    turn = a + R.choice((0, 0, math.pi / 2)) + R.gauss(0, .12)
    p = EYE + Vector((math.cos(a) * d, math.sin(a) * d, 0)); p.z = 0
    T = Matrix.Translation(p) @ Matrix.Rotation(turn, 4, 'Z')
    long, deep, up = w, R.uniform(5.2, 6.6), R.uniform(2.3, 3.2)
    far.box((deep, long, h), (p.x, p.y, h / 2), turn)
    k = len(far.v); far.v += [T @ Vector(q) for q in ((-deep / 2, -long / 2, h), (deep / 2, -long / 2, h), (0, -long / 2, h + up), (-deep / 2, long / 2, h), (deep / 2, long / 2, h), (0, long / 2, h + up))]
    far.f += [(k, k + 1, k + 2), (k + 3, k + 5, k + 4)]
    k = len(hats.v); e = .35
    hats.v += [T @ Vector(q) for q in ((-deep / 2 - e, -long / 2 - e, h - .25), (0, -long / 2 - e, h + up + .12), (deep / 2 + e, -long / 2 - e, h - .25), (-deep / 2 - e, long / 2 + e, h - .25), (0, long / 2 + e, h + up + .12), (deep / 2 + e, long / 2 + e, h - .25))]
    hats.f += [(k, k + 1, k + 4, k + 3), (k + 1, k + 2, k + 5, k + 4)]
    for t in range(3):
        for side in (-1, 1):
            q = T @ Vector((side * (deep / 2 + .02), (t - 1) * long * .29, h * .52)); panes.box((.06, .62, .85), q, turn)
            q = T @ Vector(((t - 1) * deep * .27, side * (long / 2 + .02), h * .52)); panes.box((.55, .06, .80), q, turn)
    q = T @ Vector((.5, R.uniform(-.25, .25) * long, h + up + .2)); pots.box((.6, .6, 1.5), q, turn); hats.box((.62, .62, .12), q + Vector((0, 0, .8)), turn)
    if R.random() < .62: SMOKE.append((q + Vector((0, 0, .8)), R.uniform(.7, 1.3)))
    a += R.choice((.055, .075, .10, .17)) + w / d
for q in (far, hats, panes, pots): q.done()
for y in (-9, 10): SMOKE.append((Vector((HX + 5.5, y, 12.9)), 1.2))

# ———————— a late winter morning: low sun from the south and a little east, thin cloud
w = bpy.data.worlds.new('w'); sc.world = w; w.use_nodes = True
t = w.node_tree
bg = t.nodes['Background']
sky = t.nodes.new('ShaderNodeTexSky')
SUN = math.radians(17), math.radians(205)      # height; the way it stands, from +y
sky.sun_disc = False
sky.sun_elevation, sky.sun_rotation = SUN[0], math.radians(-25)
g, mp, n, r, mx = (t.nodes.new('ShaderNode' + k) for k in ('TexCoord', 'Mapping', 'TexNoise', 'ValToRGB', 'Mix'))
mp.inputs['Scale'].default_value = (1, 1, 4.2)
n.inputs['Scale'].default_value, n.inputs['Detail'].default_value, n.inputs['Roughness'].default_value, n.inputs['Distortion'].default_value = 1.7, 9, .58, .5
r.color_ramp.elements[0].position, r.color_ramp.elements[1].position = .24, .56
mx.data_type = 'RGBA'
sc.view_settings.view_transform = 'Standard'
t.links.new(g.outputs['Generated'], mp.inputs[0]); t.links.new(mp.outputs[0], n.inputs['Vector']); t.links.new(n.outputs[0], r.inputs[0]); t.links.new(r.outputs[0], mx.inputs[0])
gain = t.nodes.new('ShaderNodeVectorMath'); gain.operation = 'SCALE'; gain.inputs['Scale'].default_value = .10
t.links.new(sky.outputs[0], gain.inputs[0]); t.links.new(gain.outputs[0], mx.inputs[6]); mx.inputs[7].default_value = (.78, .80, .83, 1)
hue = t.nodes.new('ShaderNodeHueSaturation'); hue.inputs['Saturation'].default_value = .62; t.links.new(mx.outputs[2], hue.inputs['Color'])
t.links.new(hue.outputs[0], bg.inputs[0])
s = bpy.data.lights.new('sun', 'SUN'); s.energy, s.color, s.angle = 2.6, (1., .84, .66), .03
so = bpy.data.objects.new('sun', s); sc.collection.objects.link(so)
a = math.radians(25)
so.rotation_euler = Vector((math.sin(a) * math.cos(SUN[0]), -math.cos(a) * math.cos(SUN[0]), -math.sin(SUN[0]))).to_track_quat('-Z', 'Y').to_euler()

cam = bpy.data.cameras.new('c'); cam.type = 'PANO'
eq = cam if hasattr(cam, 'panorama_type') else cam.cycles
eq.panorama_type = 'EQUIRECTANGULAR'
for k, x in (('latitude_min', LOW), ('latitude_max', HIGH), ('longitude_min', -90), ('longitude_max', 90)): setattr(eq, k, math.radians(x))
cam.clip_end = 900
co = bpy.data.objects.new('c', cam); co.location = EYE; sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.samples, cy.use_denoising, cy.max_bounces, cy.use_adaptive_sampling = SPP, True, 4, True
sc.render.resolution_x, sc.render.resolution_y = WIDE, round(WIDE * (HIGH - LOW) / 180)
sc.render.image_settings.file_format = 'OPEN_EXR'
for i, turn in enumerate((180, 0)):            # the upper row looks along -x, the lower along +x; the left of each is +y turned by the left hand
    co.rotation_euler = (math.radians(90), 0, math.radians(turn - 90))
    sc.render.filepath = f'{OUT}.{i}.exr'
    if not os.environ.get('KEEP'): bpy.ops.render.render(write_still=True)
# how far everything stands, for the haze and the smoke
ruler = bpy.data.materials.new('ruler'); ruler.use_nodes = True
t = ruler.node_tree; t.nodes.clear()
c, m, e, o = (t.nodes.new('ShaderNode' + k) for k in ('CameraData', 'Math', 'Emission', 'OutputMaterial'))
m.operation = 'MULTIPLY'; m.inputs[1].default_value = .001
t.links.new(c.outputs['View Distance'], m.inputs[0]); t.links.new(m.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], o.inputs[0])
sc.view_layers[0].material_override = ruler
for l in list(bg.inputs[0].links): sc.world.node_tree.links.remove(l)
bg.inputs[0].default_value = (1, 1, 1, 1)
so.hide_render = True
cy.samples, cy.use_denoising, cy.max_bounces = 4, False, 0
for i, turn in enumerate((180, 0)):
    co.rotation_euler = (math.radians(90), 0, math.radians(turn - 90))
    sc.render.filepath = f'{OUT}.far{i}.exr'
    bpy.ops.render.render(write_still=True)
def read(name):
    im = bpy.data.images.load(name); im.colorspace_settings.name = 'Non-Color'
    a = np.empty(im.size[0] * im.size[1] * 4, 'f4'); im.pixels.foreach_get(a)
    return a.reshape(im.size[1], im.size[0], 4)[::-1, :, :3]
def clouds(h, w, sizes, seed):
    r, out = np.random.default_rng(seed), 0
    for k, (sy, sx, a) in enumerate(sizes):
        g = Image.fromarray((r.random((h // sy + 3, w // sx + 3)) * 255).astype('u1')).resize((w, h), Image.BICUBIC)
        out = out + (np.asarray(g, 'f4') / 255 - .5) * a
    return out
from PIL import Image
rows = []
HAZE = np.array((.735, .765, .80), 'f4')
for i in range(2):
    a, deep = read(f'{OUT}.{i}.exr').copy(), read(f'{OUT}.far{i}.exr')[:, :, 0] * 1000
    H, Wd = deep.shape
    el = (HIGH - (np.arange(H) + .5) / H * (HIGH - LOW))[:, None]
    lo = ((np.arange(Wd) + .5) / Wd * 180 - 90)[None, :]
    soft = clouds(H, Wd, ((40, 260, 1.), (18, 90, .6)), 5 + i)
    air = np.clip((deep - 170) / 830, 0, 1)                 # how much of the point is sky: a twig fills a part of it
    near = np.where(air > 0, 45, deep)
    fog = np.clip((1 - np.exp(-np.clip(near - 26, 0, 900) / 150)) * (1 + .35 * soft), 0, .9) * (1 - air) + np.exp(-np.clip(el - 1.0 + 1.6 * soft, 0, 40) / 4.2) * .92 * air
    a = a * (1 - fog[:, :, None]) + HAZE * fog[:, :, None]
    ppd = Wd / 180
    for k, (q, big) in enumerate(SMOKE):                    # smoke goes up in the frost, leans with a light air and is lost
        d = q - EYE; r = math.hypot(d.x, d.y); az = math.degrees(math.atan2(d.y, -d.x) if i == 0 else math.atan2(-d.y, d.x))
        if abs(az) > 88: continue
        e0, scale = math.degrees(math.atan2(d.z, r)), math.degrees(1 / r)
        t = (el - e0) / scale                              # metres over the pot
        up = np.clip(t / (15 * big), 0, 1)
        bend = 5.5 * big * up ** 1.6 + .5 * np.sin(t * .55 + k) * np.clip(t / 5, 0, 1)
        wide = .35 + 2.6 * big * up ** .8
        x = (lo - az) / scale - bend
        n = clouds(H, Wd, ((int(.9 * scale * ppd) + 3, int(1.1 * scale * ppd) + 3, 1.3), (int(.4 * scale * ppd) + 2, int(.4 * scale * ppd) + 2, .7)), 90 + k)
        al = np.exp(-(x / wide) ** 2 * (1 + .9 * n)) * (t > 0) * (1 - up) ** 1.1 * np.clip(.62 + .5 * n, 0, 1) * np.clip(t / .3, 0, 1) * .75
        al = (al * np.where(deep > 170, air, deep > r - 1))[:, :, None]
        a = a * (1 - al) + np.array((.565, .58, .615), 'f4') * al
    rows.append(a)
a = np.concatenate(rows, 0)
np.save(f'{OUT}.npy', a.astype('f2'))
Image.fromarray((np.clip(a / 1.6, 0, 1) ** (1 / 2.2) * 255 + .5).astype('u1')).save(OUT)
print('yard', a.shape, float(a.mean()), float(np.percentile(a, 99)))
