"""The things of the glass experiment of 1752, moved by the viewer: a crucible, a glass, two bottles, a bowl, a slab, the bellows, the
mosaic. Each is modelled about its own middle, apart from the others; the page sets them on the hearth (chrono/src/lomonosov/forge.ts).

  python forge.py <work dir>      forge.blend for `bake.py <work dir> live forge`

Their shapes are ours: the order of 1748 names crucibles, retorts, bottles and three bellows (Works, vol. 9, p. 34–38), not their look."""
import json
import math
import os
import sys
import bpy
from mathutils import Matrix, Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *  # noqa: F403
import kit

W = sys.argv[1]
R = kit.R
R.seed(1752)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
ITEMS = {}
clay = earthy('clay', 0x8f7a63, 0xb09a7e, 0xc8b496, 20, .9, .0009, 0x5a4636)
sooty = earthy('sooty', 0x221c18, 0x4f4137, 0x8a745f, 13, .93, .0014, 0x120e0c)
stoneware = earthy('stoneware', 0x5b5348, 0x857a69, 0xa39783, 16, .38, .0006, 0x3f362b)
brownware = earthy('brownware', 0x2a1810, 0x4c2d1c, 0x6a432a, 14, .30, .0006, 0x170d08)
marble = earthy('marble', 0xb9b7b0, 0xd2d0c9, 0xdedcd6, 5, .42, .0003, 0x9f9c95)
iron = metal('iron', 0x4d4945, 0x2c2826, .52, 0x5a3520, .0008)
oak = wood('oak', 0x4a2c16, 0x704523, 0x966439, (1, 1, .06), 0x26150b, .4)
elm = wood('elm', 0x3d2716, 0x64432a, 0x87603d, (1, .05, 1), 0x1f130a, .6)
leather = earthy('leather', 0x2c170d, 0x4a2817, 0x633a22, 26, .55, .0009, 0x1b0e08)
cork = earthy('cork', 0x7a5432, 0x9c7046, 0xb98c5c, 70, .92, .001)
lime = earthy('lime', 0x9c9484, 0xb5ad9b, 0xc7bfad, 50, .97, .0012)
clear = glass('clear', 0xe9f1ea)
SMALT = {k: earthy('smalt_' + k, *c, 90, .16, .0002) for k, c in {
    'white': (0xbcb9ab, 0xd3d0c2, 0xe2dfd2), 'sky': (0x4f7f94, 0x6d9cae, 0x8bb5c3), 'deep': (0x17384f, 0x23506b, 0x326884), 'gold': (0x9a6f1f, 0xbc8c2c, 0xd3a742),
    'earth': (0x4a2415, 0x67341f, 0x81462c), 'leaf': (0x2c5633, 0x3f7044, 0x568a58), 'grey': (0x6b6a66, 0x85837e, 0x9c9a94)}.items()}


def item(name, origin, *objs, **more):
    ITEMS[name] = {'origin': [round(c, 5) for c in origin], **more}
    for o in objs:
        o['item'] = name


AT = [Vector((i * 1.5, 0, 0)) for i in range(20)]
# a crucible of the Hessian kind: three-cornered at the lip, so that it pours; smoked
P = AT[0]
pot = lathe('pot', rounded([(0, 0), (.0185, 0), (.0205, .004), (.0300, .068), (.0322, .0840), (.0312, .0855), (.0290, .0835), (.0262, .066), (.0165, .0105), (0, .0085)], 3), sooty, seg=72, wear=.0006)
for v in pot.data.vertices:
    a, up = math.atan2(v.co.y, v.co.x), max(0, v.co.z - .030) / .055
    k = 1 + .115 * up * up * math.cos(3 * a)
    v.co.x *= k
    v.co.y *= k
item('pot', P, place(pot, P))
# a tall glass, thick in the foot
P = AT[1]
item('tumbler', P, lathe('tumbler', rounded([(0, 0), (.0290, 0), (.0302, .0025), (.0318, .060), (.0345, .1080), (.0350, .1095), (.0336, .1090), (.0302, .060), (.0282, .0085), (0, .0062)], 3), clear, P, (0, 0, 0), 72, .0004, 'glass'))
# the fixed alkali in a grey bottle, the volatile one in a brown bottle; their corks lie by
for i, (n, m, prof) in enumerate((('lye', stoneware, [(0, 0), (.036, 0), (.039, .004), (.0395, .088), (.034, .108), (.0150, .124), (.0118, .150), (.0150, .1545), (.0150, .1595), (.0092, .1590), (.0088, .126), (0, .120)]),
                                  ('spirit', brownware, [(0, 0), (.028, 0), (.0305, .004), (.0340, .050), (.0290, .084), (.0125, .100), (.0098, .128), (.0128, .1325), (.0128, .1370), (.0078, .1365), (.0074, .102), (0, .096)]))):
    P = AT[2 + i]
    item(n, P, lathe(n, rounded(prof, 3), m, P, (0, 0, 0), 72, .0006))
P = AT[4]
item('cork', P, lathe('cork', [(0, 0), (.0078, 0), (.0094, .019), (0, .0195)], cork, P, (0, 0, 0), 24, .0006))
# the bowl of frit
P = AT[5]
item('bowl', P, lathe('bowl', rounded([(0, 0), (.040, 0), (.043, .004), (.062, .030), (.0705, .046), (.0690, .0480), (.0655, .0465), (.055, .028), (.034, .0095), (0, .0075)], 3), clay, P, (0, 0, 0), 80, .0009))
# a slab of marble to pour on, one corner gone, burnt by other drops
P = AT[6]
slab = box('slab', (.200, .130, .016), P + Vector((0, 0, .008)), marble, (0, 0, 0), .0022, .0008, 6)
item('slab', P, slab)
# the bellows: a lower board with the pipe, an upper board with its handle, the leather between. All three turn about the pipe's root (y = 0)
P = AT[7]


def leaf(t, w=.118):                      # half the board's width at t along it, from the pipe to the handle
    return .020 + (w - .020) * math.sin(min(1., t * 1.18) * math.pi / 2) ** 1.1 * (1 - .42 * max(0., t - .72) / .28)


L = .40
def board(name, z, m):
    n = 26
    v, f = [], []
    for k in (0, 1):
        for i in range(n + 1):
            t = i / n
            for s in (-1, 1):
                v.append((s * leaf(t), t * L, z + (k - .5) * .015))
    for i in range(n):
        a, b = 2 * i, 2 * (n + 1) + 2 * i
        f += [(a, a + 2, a + 3, a + 1), (b, b + 1, b + 3, b + 2), (a, b, b + 2, a + 2), (a + 1, a + 3, b + 3, b + 1)]
    f += [(0, 1, 2 * (n + 1) + 1, 2 * (n + 1)), (2 * n, 4 * n + 2, 4 * n + 3, 2 * n + 1)]
    o = mesh(name, v, f, m, smooth=False)
    modifier(o, 'BEVEL', width=.003, segments=2, limit_method='ANGLE', angle_limit=.7)
    return rough(solid(o), .0012, .09, z * 90)


low = place(board('low', 0, elm), P)
pipe = tube('pipe', [P + Vector((0, .03, 0)), P + Vector((0, -.05, 0)), P + Vector((0, -.23, -.006))], .0135, iron, 'metal', 20, taper=lambda t: 1.25 - .62 * t)
feet = [box('foot', (.03, .026, .05), P + Vector((s * .06, y, -.032)), elm, (0, 0, 0), .004, .001, 2) for s in (-1, 1) for y in (.10, .32)]
item('low', P, low, pipe, *feet)
P = AT[8]
top = place(board('top', 0, elm), P)
grip = tube('grip', [P + Vector((0, L - .05, .008)), P + Vector((0, L + .03, .014)), P + Vector((0, L + .13, .018))], .0145, elm, 'still', 18, taper=lambda t: .9 + .22 * t)
flap = place(mesh('flap', [(math.cos(a) * .03, .22 + math.sin(a) * .03, .0082) for a in [i * math.tau / 20 for i in range(20)]] + [(0, .22, .0092)], [(i, (i + 1) % 20, 20) for i in range(20)], leather), P)
nails = [lathe('nail', rounded([(0, 0), (.0042, 0), (.0034, .0018), (0, .0026)]), iron, P + Vector((s * (leaf(t) - .008), t * L, .0074)), (0, 0, 0), 10, kind='metal') for t in [.1 + .1 * i for i in range(10)] for s in (-1, 1)]
item('top', P, top, grip, flap, *nails)
# the leather, modelled with the boards an arm's opening apart: 1 up at the far end; the page presses it as the boards close
P = AT[9]
v, f, n, m = [], [], 40, 13
OPEN = .30                                # radians between the boards as modelled
for i in range(n + 1):
    t = i / n
    for s in (-1, 1):
        for j in range(m + 1):
            u = j / m
            fold = .5 - .5 * math.cos(u * math.tau * 3)
            w = leaf(t) - .004 - .020 * (1 - fold) * min(1, t * 2.2)
            y = t * L
            v.append((s * w, y * math.cos(OPEN * u), y * math.sin(OPEN * u) + .0015))
for i in range(n):
    for k in (0, 1):
        for j in range(m):
            a = i * 2 * (m + 1) + k * (m + 1) + j
            b = a + 2 * (m + 1)
            f.append((a, b, b + 1, a + 1) if k else (a, a + 1, b + 1, b))
for j in range(m):                        # the end by the handle
    a, b = n * 2 * (m + 1) + j, n * 2 * (m + 1) + (m + 1) + j
    f.append((a, b, b + 1, a + 1))
item('hide', P, place(rough(mesh('hide', v, f, leather), .0016, .035, 3), P), open=OPEN)
# the mosaic: a rose on the lime of its bed, three of its petals still wanting
P = AT[10]
S = .098
frame = [box('rim', (2 * S + .036, .018, .024), P + Vector((0, s * (S + .009), .012)), oak, (0, 0, 0), .0022, .0005, 3) for s in (-1, 1)]
frame += [box('rim', (.018, 2 * S, .024), P + Vector((s * (S + .009), 0, .012)), oak, (0, 0, 0), .0022, .0005, 3) for s in (-1, 1)]
bed = box('bed', (2 * S, 2 * S, .010), P + Vector((0, 0, .008)), lime, (0, 0, 0), 0, .0007, 14)
WANT, bits = [], []


def tessera(c, a, w, h, m, lift=0.):
    k = [Vector((sx * w / 2 * (1 + R.gauss(0, .09)), sy * h / 2 * (1 + R.gauss(0, .09)), 0)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]
    z = .0168 + lift + R.gauss(0, .0004)
    M = Matrix.Rotation(a, 3, 'Z')
    tilt = Vector((R.gauss(0, .05), R.gauss(0, .05), 0))
    ring = [M @ (q * q0) + Vector((c[0], c[1], zz + q.dot(tilt) * (zz > .015))) for q0, zz in ((1., .0115), (1., z - .0008), (.90, z)) for q in k]
    fs = [(8, 9, 10, 11)] + [(a0 * 4 + i, a0 * 4 + (i + 1) % 4, a0 * 4 + 4 + (i + 1) % 4, a0 * 4 + 4 + i) for a0 in (0, 1) for i in range(4)]
    bits.append(place(mesh('bit', ring, fs, m, smooth=False), P))


taken = []
for i in range(8):                        # petals: two rows of small pieces round one great one
    a = i * math.tau / 8 + .2
    c = Vector((math.cos(a), math.sin(a))) * .048
    taken.append((c, a))
    if i in (1, 4, 6):
        WANT.append([round(c.x, 5), round(c.y, 5), round(a, 4)])
    else:
        tessera(c, a, .024, .0165, SMALT['deep' if i % 2 else 'earth'], .0004)
for i in range(6):
    a = i * math.tau / 6
    tessera((math.cos(a) * .016, math.sin(a) * .016), a, .0125, .0125, SMALT['gold'], .0002)
tessera((0, 0), .4, .012, .012, SMALT['gold'], .0006)
for ring, k, w, mats in ((.0755, 34, .0112, ('leaf', 'leaf', 'sky')), (.0885, 42, .0108, ('gold',))):
    for i in range(k):
        a = i * math.tau / k + R.gauss(0, .012)
        tessera((math.cos(a) * ring, math.sin(a) * ring), a, .0100, w, SMALT[R.choice(mats)])
for x in [(-S + .006) + .0118 * i for i in range(17)]:
    for y in [(-S + .006) + .0118 * i for i in range(17)]:
        p = Vector((x + R.gauss(0, .0008), y + R.gauss(0, .0008)))
        if p.length > .0965 or .0275 < p.length < .0670 and all(abs((p - c).dot(Vector((math.cos(a), math.sin(a))))) > .0190 or abs((p - c).dot(Vector((-math.sin(a), math.cos(a))))) > .0145 for c, a in taken):
            tessera(p, R.gauss(0, .09), .0102, .0102, SMALT[R.choice(('white', 'white', 'sky', 'grey') if p.length < .09 else ('deep', 'deep', 'sky'))])
item('mosaic', P, *frame, bed, *bits, want=WANT)
scene['items'] = json.dumps({'items': ITEMS})
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(W, 'forge.blend'), compress=True)
print('objects', len(bpy.data.objects), {k: sum(len(o.data.polygons) for o in bpy.data.objects if o.get('item') == k) for k in ITEMS})
