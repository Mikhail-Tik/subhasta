"""Lomonosov's table, autumn of 1756: a brazier, a balance, a flask sealed in the fire (Blender as a Python module: pip install bpy).
Metres, z up, y away from the viewer. One eye for the whole scene: the gaze only turns, so every picture fits every other.
   python3 room.py still OUT.png [--at fire|hang] [--size 1440x810] [--spp 64] [--yaw 0 --pitch 0 --fov 38]
   python3 room.py plates OUT [--only a,b] [--scale 1] [--spp 96]
Needs /tmp/a/wood*.png (tools/alkali/wood.py) and /tmp/s/hand.blend (hand.py)."""
import json
import math
import os
import random
import sys
import bpy
import bmesh
from mathutils import Matrix, Quaternion, Vector, noise
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '../lomonosov'))
from kit import *  # noqa: F403
import kit
W = '/tmp/s'
opt = lambda k, d: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
bpy.ops.wm.read_factory_settings(use_empty=True)
C = bpy.context
R = random.Random(1756)

EYE = Vector((.01, -.52, .375))
COALS = Vector((-.215, .0, .088))           # the middle of the bed's top
PILLAR = Vector((.215, .125, 0)); BEAM, ARM = .352, .122
GLOBE = .0405; NECK = .066; TAIL = .024       # the flask: the globe's radius, its neck, the drawn tip
TIP = GLOBE + NECK + TAIL
HOOK = PILLAR + Vector((-ARM, 0, BEAM - .004))
HUNG = HOOK - Vector((0, 0, TIP + .026))     # the globe's middle when it hangs
HEATED = COALS + Vector((.006, -.012, GLOBE + .004))

STAND = Vector((.368, -.035, .0955))         # the globe's middle on its ring of straw; the tip is melted there
JET = STAND + Vector((.080, .0, TIP - .002)) # the flame of the low candle, blown sideways on to the tip

# ------------------------------------------------------------------ finishes
def wooden():
    k = Nodes('table', Roughness=.34); tc = k.n('TexCoord'); mp = k.n('Mapping', {'Vector': tc.outputs['Object'], 'Scale': (1 / .48, 1 / .24, 1), 'Location': (.5, .5, 0)}).outputs[0]
    t = k.n('TexImage', {'Vector': mp}); t.image = bpy.data.images.load('/tmp/a/wood.png'); h = k.n('TexImage', {'Vector': mp}); h.image = bpy.data.images.load('/tmp/a/wood-h.png'); h.image.colorspace_settings.name = 'Non-Color'
    blot = k.noise(k.pos(), 9, 8, .7, .5); c = k.mix(t.outputs[0], srgb(0x6b4a33), 1., 'MULTIPLY'); c = k.mix(c, srgb(0x0d0906), k.ramp(blot, (.54, 0.), (.72, .8)))
    k.colour(c); k.bump(h.outputs[0], .0006, .7); k.rough(k.ramp(blot, (.3, .46), (.7, .30))); k.b.inputs['Coat Weight'].default_value = .18; k.b.inputs['Coat Roughness'].default_value = .2
    return k.m


TABLE = wooden()
brass = metal('brass', 0xd6a04c, 0xbb863a, .20, 0x8a5f2a, .00006)
brassold = metal('brassold', 0x93662c, 0x6a4420, .36, 0x35220f)
steel = metal('steel', 0xb6b8bb, 0x8d8f92, .22, 0x4d4a47, .00006)
iron = metal('iron', 0x2c2827, 0x1b1817, .5, 0x3c2418, .0006)
clay = earthy('clay', 0x4a2a1c, 0x7a452c, 0x93593a, 18, .88, .0008, 0x150f0c)
char = earthy('char', 0x060505, 0x12100f, 0x262220, 60, .72, .0012)
ash = earthy('ash', 0x59534d, 0x8b847b, 0xaaa398, 40, .95, .0012)
wax = Nodes('wax', Roughness=.42); wax.colour(wax.ramp(wax.noise(wax.pos(), 30, 4), (.3, 0xcfae78), (.7, 0xe9d3a4))); wax.b.inputs['Subsurface Weight'].default_value = .8; wax.b.inputs['Subsurface Scale'].default_value = .012; wax.b.inputs['Subsurface Radius'].default_value = (1., .55, .25); wax = wax.m
ivory = Nodes('ivory', Roughness=.35); ivory.colour(ivory.ramp(ivory.noise(ivory.pos((1, 1, 6)), 30, 5), (.3, 0xc9b68c), (.7, 0xe6dabb))); ivory = ivory.m
clear = glass('clear', 0xf3fbf6, 0, .0); green = glass('green', 0x7fa884, 0, .01); amber = glass('amber', 0x7a3c12, 0, .02)
leatherA, leatherB = earthy('la', 0x24120b, 0x45261a, 0x5d3826, 60, .5, .0004), earthy('lb', 0x1b1d18, 0x2c3029, 0x414539, 60, .52, .0004)
darkwood = wood('darkwood', 0x150c07, 0x2a180e, 0x3b2415, (.06, 1, 1), gloss=.5)
paper = earthy('paper', 0xb5a07a, 0xd0bd96, 0xdccba7, 9, .88, .0002)
lead = Nodes('leadbar', Roughness=.6, Metallic=.6); lead.b.inputs['Base Color'].default_value = srgb(0x34363a); lead = lead.m


def shadowless(m, keep):
    """glass lets the fire through: clear for the rays that ask about shadow"""
    n, l = m.node_tree.nodes, m.node_tree.links; out = next(x for x in n if x.type == 'OUTPUT_MATERIAL'); p = n['Principled BSDF']
    mx = n.new('ShaderNodeMixShader'); t = n.new('ShaderNodeBsdfTransparent'); lp = n.new('ShaderNodeLightPath'); t.inputs[0].default_value = (keep,) * 3 + (1,)
    l.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); l.new(p.outputs[0], mx.inputs[1]); l.new(t.outputs[0], mx.inputs[2]); l.new(mx.outputs[0], out.inputs[0])


for g_, k_ in ((clear, .93), (green, .5), (amber, .3)): shadowless(g_, k_)


def live(power):
    """burning coal: the fire sits in the cracks between, the faces that the air reaches are grey with ash or still black"""
    k = Nodes('ember', Roughness=.95); a = k.noise(k.pos(), 60, 8, .68, .9); b_ = k.noise(k.pos(), 210, 5, .65); pl = k.noise(k.pos(space='Camera'), 9, 3, .5)
    ao = k.n('AmbientOcclusion', {'Distance': .020}, samples=6, only_local=False).outputs[1]
    f = k.n('Math', {0: a, 1: k.n('Math', {0: ao, 1: .52}, operation='MULTIPLY').outputs[0]}, operation='ADD').outputs[0]
    f = k.n('Math', {0: f, 1: k.n('Math', {0: b_, 1: .22}, operation='MULTIPLY').outputs[0]}, operation='ADD').outputs[0]
    k.colour(k.mix(srgb(0x080606), k.ramp(b_, (.3, 0x3a342f), (.7, 0x8c847b)), k.ramp(f, (.80, 0.), (1., .85))))
    e = k.n('ValToRGB', {'Fac': f}); el = e.color_ramp.elements; el[0].position = .48; el[0].color = (1., .40, .045, 1); el[1].position = .95; el[1].color = (0, 0, 0, 1)
    for p, c in ((.62, (.90, .18, .010, 1)), (.74, (.50, .055, .003, 1)), (.84, (.10, .006, .0005, 1))): q = el.new(p); q.color = c
    k.t.links.new(e.outputs[0], k.b.inputs['Emission Color']); k.b.inputs['Emission Strength'].default_value = power; k.bump(a, .0022, 1.); k.bump(b_, .0006, .8); return k.m


ember = live(4.2)


# ------------------------------------------------------------------ the still room
def table():
    box('table', (1.9, 1.3, .045), (0, .12, -.0225), TABLE, bevel=.004)
    R2 = random.Random(5)
    for i in range(120):          # cinders and ash round the brazier
        a = R2.uniform(0, math.tau); q = .125 + abs(R2.gauss(0, .05)); s = R2.uniform(.0006, .0022)
        box('crumb', (s * 1.4, s, s * .8), (COALS.x + q * math.cos(a), COALS.y + q * math.sin(a), s * .4), char if R2.random() < .7 else ash, (0, 0, R2.uniform(0, 180)), 0, kind='still')


def brazier():
    """a low clay fire pot in an iron hoop on three feet"""
    at = (COALS.x, COALS.y, 0)
    lathe('pot', rounded([(0, .030), (.060, .030), (.086, .042), (.101, .066), (.108, .092), (.1115, .098), (.1085, .102), (.1000, .100), (.095, .090), (.088, .070), (.06, .058), (0, .056)]), clay, at, seg=160, wear=.0016)
    lathe('hoop', rounded([(.1065, .080), (.1100, .080), (.1112, .084), (.1112, .092), (.1108, .0945), (.108, .0945)]), iron, at, seg=160, wear=.0008)
    for i in range(3):
        a = math.radians(-95 + 120 * i); d = Vector((math.cos(a), math.sin(a), 0)); tube('foot', [Vector(at) + d * .104 + Vector((0, 0, .086)), Vector(at) + d * .114 + Vector((0, 0, .06)), Vector(at) + d * .108 + Vector((0, 0, .025)), Vector(at) + d * .128 + Vector((0, 0, .004))], .0048, iron, flat=.6)
    lathe('ashbed', [(0, .066), (.06, .068), (.095, .074)], ash, at, seg=60, wear=.004)
    R3 = random.Random(8); spots = []
    for ring, n, z in ((.0, 1, .072), (.032, 6, .072), (.064, 11, .073), (.079, 13, .081), (.016, 3, .086), (.046, 8, .087), (.074, 9, .089)):
        for i in range(n):
            a = math.tau * (i + R3.uniform(-.25, .25)) / n + ring * 40; q = ring + R3.uniform(-.006, .006); s = R3.uniform(.0115, .0185)
            p = Vector((at[0] + q * math.cos(a), at[1] + q * math.sin(a), max(z + R3.uniform(-.003, .003), .067 + s * .55)))
            if (p - HEATED).length < GLOBE + .010: p.z -= .012
            hot = R3.random() < (.92 if ring < .07 else .45)
            o = box('coal', (s * R3.uniform(1.2, 1.9), s, s * R3.uniform(.8, 1.1)), p, ember if hot else char, [R3.uniform(-25, 25), R3.uniform(-25, 25), R3.uniform(0, 180)], s * .14, s * .20, 4, 'fire' if hot else 'still', 2)
            rough(o, s * .05, s * .35, R3.random() * 30)


def candle(at, h, kind='still', flame=True):
    lathe('stick', rounded([(0, 0), (.046, 0), (.049, .003), (.047, .008), (.036, .012), (.014, .017), (.010, .024), (.016, .032), (.016, .037), (.009, .044), (.008, .070), (.013, .078), (.013, .083), (.0105, .088), (.0135, .096), (.0135, .104), (.0118, .105), (.0115, .098)]), brassold, at, seg=96)
    c = lathe('candle', rounded([(0, .098), (.0108, .098), (.0108, .104 + h * .5), (.0104, .100 + h), (.0094, .103 + h), (.0070, .1005 + h), (.004, .0995 + h), (0, .0995 + h)]), wax, at, seg=96, wear=.0005)
    for a, l in ():
        p = [Vector(at) + Vector((.0106 * math.cos(a + .05 * i), .0106 * math.sin(a + .05 * i), .1015 + h - l * i / 4)) for i in range(5)]; tube('drip', p, .0021, wax, taper=lambda t: .7 + .5 * t ** 2)
    f0 = Vector(at) + Vector((0, 0, .100 + h)); tube('wick', [f0, f0 + Vector((.0006, 0, .006)), f0 + Vector((.0022, 0, .010))], .0008, char, res=6)
    if not flame: return f0
    k = Nodes('flame'); tc = k.n('TexCoord'); z = k.n('SeparateXYZ', {0: tc.outputs['Generated']}).outputs[2]
    e = k.ramp(z, (0., 0x1a2348), (.12, 0xb35a18), (.3, 0xffb45c), (.7, 0xffa848), (1., 0xff6a10)); k.t.links.new(e, k.b.inputs['Emission Color'])
    lp = k.n('LightPath'); s = k.n('MapRange', {'Value': k.n('Math', {0: lp.outputs['Is Camera Ray'], 1: lp.outputs['Is Transmission Ray']}, operation='MAXIMUM').outputs[0], 'To Min': 2400., 'To Max': 10.}); k.t.links.new(s.outputs[0], k.b.inputs['Emission Strength'])
    N, M, v, ff = 40, 44, [], []
    for jj in range(M + 1):
        t = jj / M; r = .0062 * (t * 3.4) ** .6 * max(0, 1 - t) ** .78 * 1.25 + 1e-5
        for i in range(N): a = math.tau * i / N; v.append((r * math.cos(a) + .0016 * t * t, r * math.sin(a), .037 * t))
    for jj in range(M):
        for i in range(N): q = (i + 1) % N; ff.append((jj * N + i, jj * N + q, (jj + 1) * N + q, (jj + 1) * N + i))
    o = mesh('flame', v, ff, k.m, 'candlelight'); o.location = f0 + Vector((.0008, 0, .003)); o.visible_shadow = False
    return o.location


def seal_corner():
    """where the tip is closed: a low candle, a brass blowpipe to drive its flame, a straw ring under the globe"""
    at = Vector((JET.x, JET.y, 0)); h = JET.z - .100 - .012; candle(at, h, flame=False)
    straw = earthy('straw', 0x5a4220, 0x94713a, 0xc09a58, 60, .8, .0012)
    for i in range(4): tube('ring', [(STAND.x + (.026 + .0008 * math.sin(5 * a + i)) * math.cos(a), STAND.y + (.026 + .0008 * math.cos(4 * a)) * math.sin(a), .006 + .0125 * i + .001 * math.sin(3 * a)) for a in [math.tau * k / 24 for k in range(25)]], .0078, straw, steps=3, res=14)
    tube('pipe', [JET + Vector((.0125, 0, -.0005)), JET + Vector((.030, -.001, 0)), JET + Vector((.046, -.006, .001)), JET + Vector((.054, -.022, .004)), JET + Vector((.040, -.075, .016)), JET + Vector((.0, -.190, .046)), JET + Vector((-.10, -.36, .09))], .0026, brass, taper=lambda t: .36 + .64 * min(1, t * 7))
    k = Nodes('jetlight'); k.b.inputs['Emission Color'].default_value = (1., .52, .20, 1); k.b.inputs['Emission Strength'].default_value = 900.; o = lathe('jetbody', [(.0024 * math.sin(a), -.0024 * math.cos(a)) for a in [math.pi * i / 10 for i in range(11)]], k.m, JET + Vector((-.006, 0, .004)), seg=16, kind='candlelight'); o.visible_camera = o.visible_shadow = o.visible_glossy = o.visible_transmission = False


def balance():
    g = PILLAR
    box('base', (.215, .105, .020), (g.x, g.y, .010), darkwood, bevel=.004, wear=.0004, cuts=3)
    box('drawer', (.075, .003, .011), (g.x, g.y - .0535, .010), darkwood, bevel=.0012); lathe('knob', rounded([(0, 0), (.0016, 0), (.0016, .003), (.0034, .005), (.0030, .008), (0, .0088)]), brass, (g.x, g.y - .055, .010), (90, 0, 0), 32)
    lathe('pillar', rounded([(0, .020), (.026, .020), (.027, .024), (.022, .028), (.012, .033), (.0085, .042), (.0125, .050), (.0125, .054), (.0078, .060), (.0064, .10), (.0060, .20), (.0062, .29), (.0092, .297), (.0092, .302), (.0060, .307), (.0052, .330), (0, .331)]), brass, g, seg=96)
    for s in (-1, 1): box('cheek', (.0045, .016, .034), (g.x + s * .0058, g.y, BEAM - .006), brass, bevel=.001)
    # the ivory arc, a span below the beam, for the long tongue
    n, r0, r1, v, f = 48, .196, .2215, [], []
    for i in range(n + 1):
        a = math.radians(-13.5 + 27 * i / n)
        for r in (r0, r1):
            for y in (0, -.0022): v.append((g.x + r * math.sin(a), g.y - .0125 + y, BEAM - r * math.cos(a)))
    for i in range(n):
        q = 4 * i; f += [(q + 1, q + 3, q + 7, q + 5), (q, q + 4, q + 6, q + 2), (q, q + 1, q + 5, q + 4), (q + 2, q + 6, q + 7, q + 3)]
    f += [(0, 2, 3, 1), (4 * n, 4 * n + 1, 4 * n + 3, 4 * n + 2)]; mesh('arc', v, f, ivory, smooth=False)
    ink = Nodes('ink', Roughness=.5); ink.b.inputs['Base Color'].default_value = srgb(0x1b110b)
    for i in range(-10, 11):
        a = math.radians(1.2 * i); l = .0125 if i == 0 else .0095 if i % 5 == 0 else .0058; r = r0 + .0012 + l / 2
        box('tick', (.0008 if i % 5 else .0011, .0004, l), (g.x + r * math.sin(a), g.y - .0148, BEAM - r * math.cos(a)), ink.m, (0, -math.degrees(a), 0), 0)
    box('arcstay', (.010, .010, .014), (g.x, g.y - .007, BEAM - .2085), brass, bevel=.001)
    box('front', (.018, .012, .003), (g.x, g.y - .058, .0215), brass, bevel=.001)


def beam():
    g = PILLAR; z = BEAM
    for s in (-1, 1):                      # an arm of the beam: deep at the middle, waisted, a swan's neck at the end
        n, v, f = 40, [], []
        for i in range(n + 1):
            t = i / n; x = s * (t * ARM); hh = .0086 * (1 - t) ** 1.2 + .0021 + .0012 * math.exp(-((t - .5) / .06) ** 2); d = .0019 + .0010 * (1 - t); c = .0030 * math.sin(math.pi * t) * (1 - t)
            for a in [math.tau * q / 12 for q in range(12)]:
                v.append((x, d * math.copysign(abs(math.cos(a)) ** .5, math.cos(a)), c + hh * math.copysign(abs(math.sin(a)) ** .7, math.sin(a))))
        for i in range(n):
            for q in range(12): p = (q + 1) % 12; f.append((i * 12 + q, i * 12 + p, (i + 1) * 12 + p, (i + 1) * 12 + q)[::s])
        o = mesh('arm', v, f, brass, 'beam'); o.location = (g.x, g.y, z); modifier(o, 'SUBSURF', levels=1, render_levels=2)
        tube('swan', [(g.x + s * (ARM - .004), g.y, z + .001), (g.x + s * (ARM + .003), g.y, z + .004), (g.x + s * (ARM + .004), g.y, z + .0085), (g.x + s * ARM, g.y, z + .0105), (g.x + s * (ARM - .0025), g.y, z + .0065)], .0011, brass, 'beam', taper=lambda t: 1.3 - .6 * t)
    lathe('boss', rounded([(0, 0), (.0100, 0), (.0104, .0010), (.0092, .0034), (.0055, .0042), (.0050, .0066), (.0030, .0074), (0, .0076)]), brass, (g.x, g.y - .0035, z), (90, 0, 0), 64, kind='beam')
    lathe('finial', rounded([(.0030, 0), (.0030, .006), (.0060, .011), (.0048, .016), (.0014, .0195), (0, .020)]), brass, (g.x, g.y, z + .008), seg=48, kind='beam')
    v = []; n = 30
    for i in range(n + 1): t = i / n; w = .0030 * (1 - t) ** 1.4 + .0006; v += [(-w, -.0006, -t * .2085), (w, -.0006, -t * .2085), (w, .0006, -t * .2085), (-w, .0006, -t * .2085)]
    o = mesh('tongue', v, [(4 * i + a, 4 * i + (a + 1) % 4, 4 * i + 4 + (a + 1) % 4, 4 * i + 4 + a) for i in range(n) for a in range(4)], steel, 'beam', False); o.location = (g.x, g.y - .0175, z)


def counter():
    """the other side: a brass pan with the weights that already make it even"""
    at = PILLAR + Vector((ARM, 0, 0)); top = BEAM - .004; z = .150; r = .037
    tube('hookR', [at + Vector((0, 0, top + .007)), at + Vector((.0035, 0, top + .002)), at + Vector((0, 0, top - .003)), at + Vector((0, 0, top - .012))], .0009, brass, 'pan')
    lathe('pan', rounded([(0, 0), (.022, .0008), (.033, .004), (r, .0085), (r + .0016, .0092), (r + .0014, .0102), (r - .0004, .0096), (.032, .0054), (.021, .0022), (0, .0014)]), brass, at + Vector((0, 0, z)), seg=128, kind='pan')
    cord = Nodes('cord', Roughness=.9); cord.b.inputs['Base Color'].default_value = srgb(0x3d5a4a)
    for i in range(3):
        a = math.radians(90 + 120 * i); p = at + Vector((r * math.cos(a), r * math.sin(a), z + .0095)); tube('cord', [p, p.lerp(at + Vector((0, 0, top - .012)), .5), at + Vector((0, 0, top - .012))], .00065, cord.m, 'pan', 6)
    for x, y, s in ((-.008, -.004, 1.), (.014, .004, .74), (.002, .018, .52), (.006, -.021, .40)):
        lathe('weight', rounded([(0, 0), (.0102, 0), (.0108, .0012), (.0104, .0150), (.0092, .0170), (.0040, .0180), (.0034, .0205), (.0058, .0235), (.0048, .0265), (0, .0275)]), brassold, at + Vector((x, y, z + .0022)), seg=64, kind='pan', scale=s)


def flask_profile(tip='shut'):
    """outside from the bottom up, then inside down: blown thin, thicker at the bottom; the tip drawn out in the fire and closed"""
    Rg = GLOBE; out = [(Rg * math.sin(a), -Rg * math.cos(a)) for a in [math.pi * .80 * i / 40 for i in range(41)]]
    r0, z0 = out[-1]; n0 = GLOBE + .010
    for i in range(1, 11): t = i / 10; out.append((r0 + (.0068 - r0) * (1 - (1 - t) ** 2.2), z0 + (n0 - z0) * t ** 1.15))
    for i in range(1, 9): out.append((.0068 - .0006 * i / 8, n0 + (GLOBE + NECK - n0) * i / 8))
    w = .0011; inn = [(max(0, r - w * (1.15 if z > 0 else 1.)), z + (w * 1.6 * max(0, -z / Rg) if z < 0 else 0)) for r, z in out]
    L = TAIL if tip == 'shut' else .030
    tail = [(.0062 - .0050 * (1 - (1 - i / 12) ** 2.4), GLOBE + NECK + L * .72 * i / 12) for i in range(1, 13)]
    out += tail; z = tail[-1][1]
    if tip == 'shut':
        out += [(.0017, z + .0016), (.0021, z + .0036), (.0017, z + .0054), (.0007, z + .0064), (0, z + .0067)]; inn += [(max(.0003, r - w * .8), q) for r, q in tail[:-2]]; inn[-1] = (0, inn[-1][1] + .001)
        return out + inn[::-1] if False else (out, inn[::-1])
    out += [(.0012, z + .004)]; inn += [(max(.0006, r - w * .7), q) for r, q in tail] + [(.0007, z + .004)]
    return out + inn[::-1], None


def copper(burnt):
    k = Nodes('copper-' + ('black' if burnt else 'bright'), Metallic=0. if burnt else .82, Roughness=.55 if burnt else .34)
    if burnt: a = k.noise(k.pos(), 260, 6, .6); k.colour(k.ramp(a, (.35, 0x2b292c), (.6, 0x4a474b), (.75, 0x6a5f5e))); k.bump(a, .0002, .6)
    else: a = k.noise(k.pos(), 120, 4, .6); k.colour(k.ramp(a, (.3, 0xf08a55), (.7, 0xffb58a))); k.bump(k.noise(k.pos((1, 1, 8)), 500, 2, .5), .00004, .4)
    return k.m


def flask(at, burnt=False, tip='shut', kind='flask', folded=False, drawn=None):
    out, inn = drawn or flask_profile(tip); parts = [lathe('glass', out, clear, seg=160, kind=kind)]
    if inn: parts.append(lathe('glassin', inn, clear, seg=160, kind=kind)); parts[-1].data.flip_normals()
    for o in parts: rough(o, .0006, .05, 3.)
    # the metal: one long shaving from the lathe, coiled at the bottom
    m = copper(burnt); n, v, f = 300, [], []
    for i in range(n + 1):
        t = i / n; a = t * 4.2 * math.tau; rr = .0135 + .0014 * math.sin(t * 9) + .002 * (1 - t); x = -.021 + .044 * t
        c = Vector((x, rr * math.cos(a), rr * math.sin(a))); c.z += .0040 * math.cos((x + .001) / .021 * 1.4); d = Vector((.0019, .0004 * math.sin(a * 2), .0002)); r_ = Vector((0, math.cos(a), math.sin(a))) * .00005
        c.rotate(Quaternion((0, 0, 1), -.55)); d.rotate(Quaternion((0, 0, 1), -.55)); r_.rotate(Quaternion((0, 0, 1), -.55)); v += [c - d - r_, c + d - r_, c + d + r_, c - d + r_]
    for i in range(n): f += [(4 * i + q, 4 * i + (q + 1) % 4, 4 * i + 4 + (q + 1) % 4, 4 * i + 4 + q) for q in range(4)]
    f += [(0, 1, 2, 3), (4 * n + 3, 4 * n + 2, 4 * n + 1, 4 * n)]
    lo = min(p.z for p in v); o = mesh('copper', [p + Vector((.001, .002, -GLOBE + .0052 - lo)) for p in v], f, m, kind); modifier(o, 'EDGE_SPLIT'); parts.append(o)
    # a loop of brass wire round the neck, over the tip, to hang it by
    zc = GLOBE + NECK * .80; zt = TIP + .020
    ring = [Vector((.0072 * math.cos(a), .0072 * math.sin(a), zc + .0006 * a / 6)) for a in [math.tau * i / 16 for i in range(33)]]; parts.append(tube('wire', ring, .00062, brass, kind, 6, 3))
    fold = (lambda q: Vector((q.x, -(q.z - zc) * .94 - .001, zc - (q.z - zc) * .30))) if folded else (lambda q: q)
    for s in (-1, 1): parts.append(tube('bail', [fold(q) for q in (Vector((s * .0072, 0, zc)), Vector((s * .0092, 0, zc + .012)), Vector((s * .0085, 0, zc + .030)), Vector((s * .0042, 0, zt - .009)), Vector((0, 0, zt - .004)))], .00062, brass, kind, 6, 8))
    parts.append(tube('ring', [fold(Vector((.0036 * math.sin(a), 0, zt - .0005 - .0036 * math.cos(a)))) for a in [math.tau * i / 12 for i in range(13)]], .00062, brass, kind, 6, 4))
    M = Matrix.Translation(at)
    for o in parts: o.matrix_world = M @ o.matrix_world
    return parts


def hook():
    a = HOOK; tube('hookL', [a + Vector((0, 0, .007)), a + Vector((.0035, 0, .002)), a + Vector((0, 0, -.003)), a + Vector((.0, 0, -.008)), a + Vector((.0028, 0, -.0125)), a + Vector((0, 0, -.0155)), a + Vector((-.0028, 0, -.0125))], .0009, brass, 'hook')


HAND = None


def hand(name, at, axis, towards, kind='hand'):
    """the hand closed on a bar at `at`; `axis`: along the bar to the elbow; `towards`: where the palm looks"""
    global HAND
    info = json.load(open(W + '/hand.json')); g = info[name]; names = [p + name for p in ('hand-', 'sleeve-')]
    with bpy.data.libraries.load(W + '/hand.blend') as (src, dst): dst.objects = [n for n in src.objects if n in names]
    st = Vector(g['stem']).normalized(); ac = Vector(g['across']); ac = (ac - st * ac.dot(st)).normalized(); A = Matrix((st, ac, st.cross(ac))).transposed()
    s2 = Vector(axis).normalized(); a2 = Vector(towards); a2 = (a2 - s2 * a2.dot(s2)).normalized(); B = Matrix((s2, a2, s2.cross(a2))).transposed()
    M = Matrix.Translation(at) @ (B @ A.transposed()).to_4x4() @ Matrix.Translation(-Vector(g['at']))
    for o in dst.objects: link(o, kind); o.matrix_world = M
    return M


def window():
    """a dark pane behind the table: the evening keeps the room in it"""
    y = .74; night = Nodes('night', Roughness=.02); night.b.inputs['Base Color'].default_value = srgb(0x05070b); night.b.inputs['Specular IOR Level'].default_value = .9; night.b.inputs['Emission Color'].default_value = srgb(0x1c2c4a); night.b.inputs['Emission Strength'].default_value = .10
    night.bump(night.noise(night.pos(), 7, 2, .5, .3), .004, .18)
    frame = wood('frame', 0x1c130c, 0x33241a, 0x4a3628, (1, 1, .08), gloss=.5); x0, w, h, z0 = .03, .215, .235, .10
    for i in range(3):
        for k in range(3): mesh('pane', [(x0 + w * (i - 1.5) + .006, y, z0 + h * k + .006), (x0 + w * (i - .5) - .006, y, z0 + h * k + .006), (x0 + w * (i - .5) - .006, y, z0 + h * (k + 1) - .006), (x0 + w * (i - 1.5) + .006, y, z0 + h * (k + 1) - .006)], [(0, 1, 2, 3)], night.m, smooth=False).location = (0, R.uniform(-.001, .001), 0)
    for i in range(4): box('mullion', (.017, .030, h * 3 + .02), (x0 + w * (i - 1.5), y - .006, z0 + h * 1.5), frame, bevel=.004, wear=.0006, cuts=4)
    for k in range(4): box('bar', (w * 3 + .02, .028, .016), (x0, y - .005, z0 + h * k), frame, bevel=.004, wear=.0006, cuts=4)
    box('sill', (.86, .15, .030), (x0, y - .055, .080), frame, bevel=.006, wear=.001, cuts=6)
    wall = earthy('wall', 0x4a4038, 0x655749, 0x7b6a58, 5, .95, .004, 0x2a211b)
    box('wallL', (1.2, .12, 2.2), (x0 - .335 - .6, y + .02, .8), wall, bevel=.01, wear=.004, cuts=8); box('wallR', (1.2, .12, 2.2), (x0 + .335 + .6, y + .02, .8), wall, bevel=.01, wear=.004, cuts=8); box('wallD', (2.4, .12, .9), (x0, y + .06, -.38), wall, bevel=.01)
    return frame


def shelf(frame):
    """on the sill and the table's far edge: what stands in such a room (green and white glass is named in the papers)"""
    def phial(x, y, z, r, h, m, full=0):
        lathe('phial', rounded([(0, .004), (r * .7, 0), (r * .96, .002), (r, .010), (r, h * .58), (r * .86, h * .70), (r * .36, h * .80), (r * .32, h * .95), (r * .48, h * .98), (r * .46, h), (r * .26, h * .99), (r * .24, h * .80), (r * .76, h * .68), (r * .90, h * .56), (r * .90, .012), (r * .6, .008), (0, .010)]), m, (x, y, z), seg=72)
        lathe('cork', rounded([(0, h * .92), (r * .24, h * .92), (r * .30, h * 1.05), (0, h * 1.06)]), earthy('cork', 0x6b4a2e, 0x8f6a45, 0xa98258, 90, .9, .001), (x, y, z), seg=32)
    for x, r, h, m in ((-.27, .030, .125, green), (-.205, .023, .09, clear), (-.15, .019, .135, amber), (.30, .026, .11, green), (.355, .020, .085, amber)): phial(x, .655, .095, r, h, m)
    B = random.Random(3); x = -.60
    for i in range(7):
        w = B.uniform(.020, .038); h = B.uniform(.17, .23); d = .15; m = B.choice((leatherA, leatherB, leatherA)); o = box('book', (w, d, h), (x + w / 2, .50, h / 2), m, bevel=.005, wear=.0006, cuts=3)
        for q in (.14, .32, .5, .68, .86): box('band', (w * 1.03, .006, .0045), (x + w / 2, .50 - d / 2 - .0005, h * q), m, bevel=.0018)
        x += w + .002
    phial(.50, .36, 0, .036, .15, green); phial(.57, .42, 0, .028, .115, clear); phial(-.02, .44, 0, .027, .105, clear); phial(.035, .47, 0, .032, .145, green)


def journal():
    """the open laboratory book, his name on it"""
    from PIL import Image, ImageDraw, ImageFont
    import io
    from fontTools.ttLib import TTFont
    F = os.path.join(HERE, '../../node_modules/@fontsource/cormorant-garamond/files/cormorant-garamond-cyrillic-600-italic.woff2'); L = F.replace('cyrillic', 'latin')
    def font(p, px): t = TTFont(p); t.flavor = None; b = io.BytesIO(); t.save(b); b.seek(0); return ImageFont.truetype(b, px)
    im = Image.new('RGB', (1500, 1060), (206, 188, 150)); d = ImageDraw.Draw(im); rr = random.Random(1)
    lines = ['Октября 1756 года.', 'Опытъ въ запаянномъ стеклѣ:', 'прибываетъ ли вѣсъ металловъ', 'отъ чистаго жару.', '', 'Мѣдь, стружка', 'Вѣсъ до огня', 'Вѣсъ послѣ огня', '', '              М. Ломоносовъ']
    cy, la = font(F, 62), font(L, 62); y = 90
    for t in lines:
        x = 840 + rr.uniform(-6, 6)
        for ch in t:
            f = la if ord(ch) < 1024 else cy; d.text((x, y + rr.uniform(-2, 2) + (x - 840) * -.012), ch, font=f, fill=tuple(int(c * rr.uniform(.8, 1.3)) for c in (52, 32, 20))); x += f.getlength(ch) * .97
        y += 88
    im.save(W + '/journal.png'); m = Nodes('journal', Roughness=.85); uv = m.n('UVMap', uv_map='art').outputs[0]; t = m.n('TexImage', {'Vector': uv}); t.image = bpy.data.images.load(W + '/journal.png')
    m.colour(m.mix(t.outputs[0], srgb(0x8d744c), m.ramp(m.noise(m.pos(), 14, 7, .7), (.5, 0.), (.75, .5)), 'MULTIPLY')); m.bump(m.noise(m.pos(), 50, 5), .0005, .5)
    w, h, n, k, v, f = .30, .212, 60, 12, [], []
    for i in range(n + 1):
        s = i / n * 2 - 1; z = .012 + .010 * (1 - abs(s)) ** .5 * min(1, abs(s) * 9) + .004 * math.sin(abs(s) * 2.6)
        for q in range(k + 1): v.append((s * w / 2, (q / k - .5) * h, z + .0008 * noise.noise(Vector((s * 3, q / 4, 1)))))
    for i in range(n):
        for q in range(k): a = i * (k + 1) + q; f.append((a, a + k + 1, a + k + 2, a + 1))
    o = mesh('book-open', v, f, m.m, uv=lambda c: (c.x / w + .5, c.y / h + .5)); base_ = box('boards', (w + .012, h + .01, .010), (0, 0, .005), leatherA, bevel=.002)
    for q in (o, base_): q.location = Vector((.030, -.155, q.location.z)); q.rotation_euler = (0, 0, math.radians(7))


def himself():
    """who sits here: seen by nobody but the dark pane. The head is the courier's (MakeHuman, CC0) made fuller, in a wig; not a portrait, a likeness of build"""
    before = set(bpy.data.objects); bpy.ops.import_scene.gltf(filepath=os.path.join(HERE, '../../src/field3d/courier/camp.glb')); new = [o for o in bpy.data.objects if o not in before]
    me = {o.name.split('.')[0]: o for o in new if o.type == 'MESH'}; eye = Vector((0, -.12, 1.625))
    waist, linen = earthy('waistcoat', 0x1d3a33, 0x27483f, 0x31554a, 60, .6, .0002), earthy('shirt', 0xb9b09c, 0xcfc7b4, 0xded7c6, 30, .9, .0006)
    k = Nodes('dressed', Roughness=.8); x = k.n('SeparateXYZ', {0: k.pos()}); ax = k.n('Math', {0: x.outputs[0]}, operation='ABSOLUTE').outputs[0]; c_ = k.mix(srgb(0x27483f), srgb(0xd6cebb), k.ramp(ax, (.150, 0.), (.165, 1.))); k.colour(k.mix(c_, srgb(0xd6cebb), k.ramp(k.n('Math', {0: x.outputs[2], 1: -1.}, operation='ADD').outputs[0], (.335, 0.), (.345, 1.))))
    face = Nodes('face', Roughness=.5); im = None
    b = open(os.path.join(HERE, '../../src/field3d/courier/camp.glb'), 'rb').read()
    face.b.inputs['Subsurface Weight'].default_value = .2; face.b.inputs['Subsurface Scale'].default_value = .01
    fo = me['Face']; t = face.n('TexImage', {'Vector': face.n('UVMap', uv_map=fo.data.uv_layers[0].name).outputs[0]}); t.image = bpy.data.images.load(W + '/light.png'); face.colour(t.outputs[0])
    keep_ = []
    for n, m in (('Face', face.m), ('Coat', k.m)):
        o = me[n]; d = bpy.data.meshes.new_from_object(o.evaluated_get(C.evaluated_depsgraph_get())); d.transform(o.matrix_world)
        if n == 'Face':
            for v in d.vertices:
                h = v.co.z - 1.60; low = max(0, min(1, (.06 - h) / .10)); v.co.x *= 1.06 + .19 * low                       # a broad, full face
                if h < -.02: v.co.y -= .010 * min(1, (-.02 - h) / .05) * max(0, 1 - abs(v.co.x) / .07)
        d.materials.clear(); d.materials.append(m); q = bpy.data.objects.new('he-' + n, d); link(q, 'he'); keep_.append(q)
    for o in new: bpy.data.objects.remove(o)
    white, iris = Nodes('eyewhite', Roughness=.15), Nodes('iris', Roughness=.1); white.b.inputs['Base Color'].default_value = srgb(0xd8cfc4); iris.b.inputs['Base Color'].default_value = srgb(0x2a1a10); brow = earthy('brow', 0x3a2616, 0x4a3220, 0x5a3f2a, 90, .9, .001)
    for s in (-1, 1):
        for r, y, m in ((.0118, 0, white.m), (.0078, -.0058, iris.m)): q = lathe('he-eye', [(r * math.sin(a), -r * math.cos(a)) for a in [math.pi * i / 16 for i in range(17)]], m, (s * .0345, -.1235 + y, 1.6255), seg=32, kind='he'); keep_.append(q)
        q = tube('he-brow', [(s * .014, -.158, 1.6435), (s * .030, -.155, 1.6485), (s * .050, -.141, 1.6435)], .0032, brow, 'he', 8, 6, lambda t: 1.1 - .7 * t, .5); keep_.append(q)
    wig = Nodes('wig', Roughness=.75); wv = wig.n('TexWave', {'Vector': wig.pos(), 'Scale': 70, 'Distortion': 4., 'Detail': 3}, bands_direction='Z'); wig.colour(wig.ramp(wv.outputs[1], (.2, 0x9a958c), (.7, 0xe8e4da))); wig.bump(wv.outputs[1], .002, .8)
    # the head of hair: a shell round the skull, open at the face, combed back from the brow
    cap = lathe('he-wig', [(.0, .128), (.030, .126), (.060, .113), (.083, .088), (.096, .052), (.100, .015), (.099, -.03), (.094, -.075), (.080, -.105)], wig.m, kind='he', seg=72, sub=1)
    bm = bmesh.new(); bm.from_mesh(cap.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -.030 - 1.1 * max(0, v.co.z - .030) and v.co.z < .070 or v.co.z < -.035 and v.co.y < .045], context='VERTS'); bm.to_mesh(cap.data); bm.free(); rough(cap, .006, .03, 2.); modifier(cap, 'SOLIDIFY', thickness=.010, offset=1.); solid(cap); cap.data.transform(Matrix.Translation((0, -.030, 1.622)) @ Matrix.Diagonal((.93, 1.16, 1, 1))); keep_.append(cap)
    for s in (-1, 1):
        for i, z in enumerate((1.630, 1.600, 1.570)): r = lathe('he-curl', rounded([(0, -.042), (.018, -.042), (.021, -.03), (.021, .03), (.018, .042), (0, .042)]), wig.m, (s * (.116 + .003 * i), -.030 + .004 * i, z - .006 * i), (84, 0, s * 10), 32, wear=.002, kind='he'); keep_.append(r)
    st = mesh('he-stock', [(.066 * math.cos(a) * (1 + .1 * q), .062 * math.sin(a) * (1 + .1 * q) - .018, 1.470 + .016 * q) for q in range(4) for a in [math.tau * i / 40 for i in range(40)]], [(q * 40 + i, q * 40 + (i + 1) % 40, q * 40 + 40 + (i + 1) % 40, q * 40 + 40 + i) for q in range(3) for i in range(40)], linen, 'he'); keep_.append(st)
    C.view_layer.update()
    M = Matrix.Translation(EYE + Vector((0, -.02, 0))) @ Matrix.Rotation(math.pi, 4, 'Z') @ Matrix.Translation(-eye)
    for o in keep_: o.matrix_world = M @ o.matrix_world; o.visible_camera = False; o.visible_shadow = False; o.visible_diffuse = False; o.visible_transmission = False


def lights():
    w = bpy.data.worlds.new('w'); C.scene.world = w; w.use_nodes = True; bg = w.node_tree.nodes['Background']; bg.inputs[0].default_value = (.030, .040, .062, 1); bg.inputs[1].default_value = .06
    a = bpy.data.lights.new('sidelight', 'AREA'); a.energy = 8.; a.size = .5; a.color = (.52, .66, 1.); o = bpy.data.objects.new('sidelight', a); link(o, 'candlelight'); o.location = (-1.0, -.35, .95); o.rotation_euler = (Vector((0, 0, .15)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    b_ = bpy.data.lights.new('second', 'AREA'); b_.energy = 16.; b_.size = .16; b_.color = (1., .60, .28); o = bpy.data.objects.new('second', b_); link(o, 'candlelight'); o.location = (.74, -.52, .62); o.rotation_euler = (Vector((.0, 0, .12)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    L = bpy.data.lights.new('onhim', 'AREA'); L.energy = 20.; L.size = .25; L.color = (1., .66, .36); o = bpy.data.objects.new('onhim', L); link(o, 'candlelight'); o.location = (.50, .12, .42); o.rotation_euler = (EYE - o.location).to_track_quat('-Z', 'Y').to_euler()
    hc = bpy.data.collections.get('he') or bpy.data.collections.new('he'); hc.name in C.scene.collection.children or C.scene.collection.children.link(hc); o.light_linking.receiver_collection = hc; o.visible_camera = o.visible_glossy = o.visible_transmission = False
    f = bpy.data.lights.new('bed', 'AREA'); f.energy = .8; f.shape = 'DISK'; f.size = .15; f.color = (1., .40, .10); o = bpy.data.objects.new('bed', f); link(o, 'fire'); o.location = COALS + Vector((0, 0, .004)); o.rotation_euler = (math.pi, 0, 0); o.visible_camera = False; o.visible_glossy = False; o.visible_transmission = False


def room():
    table(); brazier(); candle((.415, .235, 0), .105); balance(); seal_corner(); frame = window(); shelf(frame); journal(); lights(); himself()


def engine(size, spp):
    s = C.scene; s.render.engine = 'CYCLES'; s.cycles.device = 'CPU'; s.cycles.samples = spp; s.cycles.use_adaptive_sampling = True; s.cycles.adaptive_threshold = .025
    s.cycles.use_denoising = True; s.cycles.denoiser = 'OPENIMAGEDENOISE'; s.cycles.max_bounces = 12; s.cycles.transmission_bounces = 10; s.cycles.glossy_bounces = 4; s.cycles.diffuse_bounces = 3
    s.cycles.sample_clamp_indirect = 4; s.cycles.caustics_reflective = False; s.cycles.caustics_refractive = False; s.cycles.blur_glossy = .3
    s.render.resolution_x, s.render.resolution_y = size; s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'; s.render.threads_mode = 'AUTO'


def camera(at, vfov):
    c = bpy.data.cameras.new('c'); o = bpy.data.objects.new('c', c); C.scene.collection.objects.link(o); C.scene.camera = o; c.sensor_fit = 'VERTICAL'; c.angle = math.radians(vfov); c.clip_start = .01
    o.location = EYE; o.rotation_euler = (Vector(at) - EYE).to_track_quat('-Z', 'Y').to_euler(); return o


RING = TIP + .020                            # from the globe's middle to the loop it hangs by
ROD = Vector((.196, -.128, .004)); THUMB = [float(x) for x in opt('--thumb', '.4,.6,.6').split(',')]


def rod(ring, kind='rod'):
    """an iron hook on a wooden handle: nobody takes hot glass by hand. `ring`: where the flask's loop hangs"""
    u = ROD.normalized(); top = Vector(ring) + Vector((0, 0, .0036)); q = lambda a, z: top + u * a + Vector((0, 0, z))
    tube('hookrod', [q(-.0050, .0062), q(-.0056, .0010), q(-.0020, -.0022), q(.0024, -.0006), q(.0060, .0060), q(.016, .0092), q(.05, .0092), q(.110, .0092), q(.16, .0092)], .0017, iron, kind, 10, 10)
    h = lathe('handle', rounded([(0, 0), (.0040, 0), (.0052, .003), (.0044, .008), (.0060, .020), (.0074, .050), (.0070, .085), (.0078, .102), (.0060, .110), (0, .112)]), wood('handlewood', 0x2b170c, 0x54301a, 0x774826, (1, 1, .08), gloss=.4), kind=kind, seg=64)
    h.matrix_world = Matrix.Translation(q(.140, .0092)) @ u.to_track_quat('Z', 'Y').to_matrix().to_4x4(); return q(.188, .0092), u


def carried(at, burnt, name='rod'):
    flask(at, burnt); p, u = rod(at + Vector((0, 0, RING))); return hand(name, p, u, THUMB)


def drawn(p):
    """the tail of the neck in the fire, p from an open straw to a closed bead; above the break the stub goes up with the tweezers"""
    (out, inn) = flask_profile('shut'); base = [q for q in out if q[1] <= GLOBE + NECK + .0001]; n0 = GLOBE + NECK; zm = TIP - .002; w = .0011; n = 60; lift = .020 * max(0, p - .18) ** 1.3 * 1.4
    pinch = min(1, max(0, (p - .12) / .58)) ** .8; r0 = lambda z: .0062 - .0036 * (1 - (1 - min(1, (z - n0) / .018)) ** 2.2)
    def rad(z): q = (z - zm) / (.0048 + .006 * p); return r0(z) * (1 - .97 * pinch * math.exp(-q * q)) * (1 - .35 * p * max(0, min(1, (z - n0) / .02)))
    if p < .72:
        zs = [n0 + (zm + .018 - n0) * i / n for i in range(n + 1)]; st = lambda z: z + lift * max(0, min(1, (z - zm + .004) / .010)) ** 1.5
        o = base + [(rad(z), st(z)) for z in zs[1:]]; i_ = [(max(.00015, rad(z) * (.80 - .55 * pinch * math.exp(-((z - zm) / .006) ** 2))), st(z)) for z in zs[1:]]; ins = [q for q in inn if q[1] <= n0 and q[0] > 0]
        return ((o + i_[::-1] + [q for q in ins if q[1] < n0 - .0005]), None), None
    t = (p - .72) / .28; stub = [(.0003, zm + .008 + lift * .6), (.0010, zm + .0105 + lift * .8)] + [(r0(z) * .66, z + lift) for z in [zm + .008 + .010 * i / 8 for i in range(1, 9)]]
    return (out, inn), stub


def hot(p):
    """glass that gives light where the flame holds it"""
    m = clear.copy(); m.name = 'hotglass'; k = m.node_tree.nodes; l = m.node_tree.links; b = k['Principled BSDF']; tc = k.new('ShaderNodeTexCoord'); z = k.new('ShaderNodeSeparateXYZ'); l.new(tc.outputs['Object'], z.inputs[0])
    r = k.new('ShaderNodeMapRange'); r.inputs['From Min'].default_value = 0; r.inputs['From Max'].default_value = .011; r.inputs['To Min'].default_value = 1; r.inputs['To Max'].default_value = 0; a = k.new('ShaderNodeMath'); a.operation = 'SUBTRACT'; a.inputs[1].default_value = TIP - .002 + .004 * p; l.new(z.outputs[2], a.inputs[0]); q = k.new('ShaderNodeMath'); q.operation = 'ABSOLUTE'; l.new(a.outputs[0], q.inputs[0]); l.new(q.outputs[0], r.inputs['Value'])
    c = k.new('ShaderNodeValToRGB'); e = c.color_ramp.elements; e[0].color = (0, 0, 0, 1); e[1].color = (1., .34, .035, 1); x = e.new(.45); x.color = (.22, .018, .001, 1); l.new(r.outputs[0], c.inputs[0]); l.new(c.outputs[0], b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value = 4.5 * min(1, p / .15) * (1 - .55 * max(0, p - .75) / .25); return m


def tweezers(tip, up=Vector((.62, -.30, .72)), kind='tweezers', gap=.0019):
    ax = up.normalized(); side = ax.cross(Vector((0, 1, 0))).normalized()
    for s in (-1, 1):
        pts = [tip + ax * (.118 * t - .004) + side * s * ((gap + .0068 * math.sin(math.pi * min(1, t * 1.05)) ** .8) * (1 - max(0, (t - .62) / .38) ** 1.6) + .0005) for t in [i / 14 for i in range(15)]]
        tube('arm', pts, .0036, steel, kind, 14, 4, lambda t: .42 + .58 * min(1, t / .4), .22)


PATHS = {}


def spline(pts, t):
    n = len(pts) - 1; x = t * n; i = min(int(x), n - 1); u = x - i; P = [Vector(p) for p in pts]; a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, n)]
    return .5 * ((2 * b) + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3)


# the globe's middle along the two ways: from the straw ring to the balance, from the balance into the coals
WAY_A = [STAND, STAND + Vector((-.03, .03, .075)), HUNG + Vector((.055, -.035, .050)), HUNG + Vector((.006, -.004, .018)), HUNG]
WAY_B = [HUNG, HUNG + Vector((-.012, -.012, .020)), Vector((-.085, .035, HUNG.z + .012)), HEATED + Vector((.022, .012, .062)), HEATED]
PLATE = dict(at=EYE + Vector((math.sin(math.radians(1.)) * math.cos(math.radians(-15)), math.cos(math.radians(1.)) * math.cos(math.radians(-15)), math.sin(math.radians(-15)))), half=.590, aspect=1.60, px=2540)


def seen(names):
    for c in bpy.data.collections:
        for o in c.objects:
            if c.name != 'he' and o.name.split('.')[0] not in ('sidelight', 'second', 'onhim', 'bed', 'jetbody'): o.visible_camera = c.name in names


def only_light(which):
    for m in bpy.data.materials:
        if m.name.startswith('ember'): m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 4.2 if which != 'candle' else 0
    for o in bpy.data.objects:
        n = o.name.split('.')[0]
        if n == 'bed': o.hide_render = which == 'candle'
        if n in ('sidelight', 'second', 'onhim', 'jetbody', 'flame'): o.hide_render = which == 'fire'
    C.scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0 if which == 'fire' else .06


def bounds(group, cam):
    from bpy_extras.object_utils import world_to_camera_view
    C.view_layer.update(); xs, ys = [], []
    for o in bpy.data.collections[group].objects:
        vs = o.data.vertices; step = max(1, len(vs) // 400)
        for i in range(0, len(vs), step):
            p = world_to_camera_view(C.scene, cam, o.matrix_world @ vs[i].co)
            if p.z > .05: xs.append(p.x); ys.append(p.y)
    f = lambda v: max(0., min(1., v)); return [f(min(xs) - .004), f(min(ys) - .004), f(max(xs) + .004), f(max(ys) + .004)]


BOOK = {}


def shoot(out, key, cam, spp, k=1., rect=None, alpha=False, **more):
    s = C.scene; px = PLATE['px'] * k; size = (int(px * PLATE['aspect']) // 2 * 2, int(px) // 2 * 2); engine(size, spp); s.render.film_transparent = alpha; s.cycles.film_transparent_glass = alpha; s.cycles.film_transparent_roughness = .1
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_mode = 'RGBA'; s.render.image_settings.color_depth = '16'; s.render.use_border = s.render.use_crop_to_border = bool(rect)
    if rect: s.render.border_min_x, s.render.border_min_y, s.render.border_max_x, s.render.border_max_y = rect
    BOOK[key] = dict(rect=rect or [0, 0, 1, 1], **more); s.render.filepath = '%s/%s.exr' % (out, key); bpy.ops.render.render(write_still=True); json.dump(BOOK[key], open('%s/%s.json' % (out, key), 'w')); print('shot', key, flush=True)


def clear_out(*names):
    for n in names:
        c = bpy.data.collections.get(n)
        for o in list(c.objects) if c else []: bpy.data.objects.remove(o)


def plates(out, jobs, scale, spp):
    os.makedirs(out, exist_ok=True); room(); cam = camera(PLATE['at'], math.degrees(2 * math.atan(PLATE['half']))); cam.data.clip_start = .05; engine((1600, 1000), spp)      # bounds() asks the picture's shape
    json.dump(dict(eye=list(EYE), at=list(PLATE['at']), half=PLATE['half'], aspect=PLATE['aspect'], stand=list(STAND), hung=list(HUNG), heated=list(HEATED), ring=RING, tip=TIP, globe=GLOBE, pillar=list(PILLAR), beam=BEAM, arm=ARM, hook=list(HOOK), jet=list(JET), coals=list(COALS), wayA=[list(p) for p in WAY_A], wayB=[list(p) for p in WAY_B]), open(out + '/_world.json', 'w'))
    still = ('still', 'candlelight', 'fire')
    for job in jobs:
        clear_out('flask', 'hand', 'rod', 'beam', 'pan', 'hook', 'tweezers'); only_light(None)
        if job == 'back': only_light('candle'); seen(still); shoot(out, 'back', cam, spp, scale)
        if job == 'fire': only_light('fire'); seen(still); shoot(out, 'fire', cam, spp, scale * .7, [0, 0, .66, .80])
        if job == 'corner': only_light(None); seen(still); flask(STAND, folded=True); seen(still); shoot(out, 'corner', cam, spp, scale * 2.2, [.755, .325, .99, .585])
        if job == 'beam': beam(); counter(); hook(); flask(HUNG); seen(('beam',)); shoot(out, 'beam', cam, spp, scale * 1.2, bounds('beam', cam), True); seen(('pan',)); shoot(out, 'pan', cam, spp, scale * 1.2, bounds('pan', cam), True); seen(('hook',)); shoot(out, 'hook', cam, spp, scale * 1.2, bounds('hook', cam), True)
        if job == 'flask':
            for where, at, kinds in (('hang', HUNG, (0, 1)), ('coal', HEATED, (0, 1)), ('stand', STAND, (0,))):
                for burnt in kinds:
                    clear_out('flask'); flask(at, bool(burnt)); seen(('flask',)); shoot(out, 'flask-%s-%d' % (where, burnt), cam, spp, scale * 1.35, bounds('flask', cam), True, at=list(at))
        if job.startswith('seal'):
            only = [int(x) for x in job[4:].split('+')] if len(job) > 4 else range(15)
            for i in only:
                p = i / 14; clear_out('flask', 'tweezers', 'stub'); d, stub = drawn(p); parts = flask(STAND, folded=True, drawn=d); m = hot(p)
                for o in parts:
                    if o.name.startswith('glass'): o.data.materials.clear(); o.data.materials.append(m)
                if stub: q = lathe('stub', stub, m, STAND, seg=48, kind='flask')
                seen(('flask',)); shoot(out, 'seal-%02d' % i, cam, spp, scale * 2.6, [.838, .42, .886, .56], True, p=p)
                if i == 0: shoot(out, 'sealbody', cam, spp, scale * 1.5, [.795, .215, .90, .42], True)
        if job == 'tweezers':
            for n, at in (('seal', STAND + Vector((0, 0, TIP + .0125))), ('crack', HUNG + Vector((0, 0, TIP - .003)))):
                clear_out('tweezers', 'flask'); flask(at - Vector((0, 0, TIP)), folded=n == 'seal'); tweezers(at); seen(('tweezers',)); shoot(out, 'tweezers-' + n, cam, spp, scale * (2.2 if n == 'seal' else 1.5), bounds('tweezers', cam), True, at=list(at))
        if job[:3] in ('wA-', 'wB-'):
            n = dict(A=6, B=9)[job[1]]; only = [int(x) for x in job[3:].split('+')] if len(job) > 3 else range(n)
            for i in only:
                t = i / (n - 1); g = spline(WAY_A if job[1] == 'A' else WAY_B, t); clear_out('hand', 'rod', 'flask'); only_light(None); carried(g, False)
                for c in ('rod',):
                    for o in list(bpy.data.collections[c].objects): link(o, 'hand')
                seen(('hand',)); key = 'hand-%s%d' % (job[1], i); shoot(out, key, cam, int(spp * .6), scale * .66, bounds('hand', cam), True, at=list(g), t=t)
                # what the arm takes from the table's light, small and soft
                seen(still); shoot(out, 'dark-%s%d' % (job[1], i), cam, 24, .11, None, at=list(g), t=t)
        if job == 'window':                   # the same pane, without the painter's lamps in it
            only_light('candle'); seen(still)
            for n in ('sidelight', 'second'): bpy.data.objects[n].visible_glossy = False
            shoot(out, 'window', cam, spp, scale, [.36, .60, .625, .96])
        if job == 'plain': seen(still); shoot(out, 'dark-none', cam, 24, .11)


if __name__ == '__main__':
    what = sys.argv[1]
    if what == 'plates': plates(sys.argv[2], opt('--only', 'back').split(','), float(opt('--scale', 1)), int(opt('--spp', 64)))
    if what == 'still':
        room(); beam(); counter(); hook(); where = opt('--at', 'fire')
        if where in ('fire', 'self'): carried(HEATED + Vector((0, 0, float(opt('--lift', .012)))), False)
        elif where == 'seal': d, st = drawn(float(opt('--p', .4))); pp = flask(STAND, folded=True, drawn=d); mm = hot(float(opt('--p', .4))); [(o.data.materials.clear(), o.data.materials.append(mm)) for o in pp if o.name.startswith('glass')]; tweezers(STAND + Vector((0, 0, TIP + .0125)))
        else: flask(HUNG, True)
        size = tuple(int(x) for x in opt('--size', '1440x810').split('x')); engine(size, int(opt('--spp', 48)))
        look = dict(seal=STAND + Vector((.022, 0, TIP - .022)), self=Vector((.01, .74, .375)), fire=Vector((-.10, .0, .165)), hang=Vector((.17, .10, .205)))[where]
        if '--he' in sys.argv:
            for o in bpy.data.collections['he'].objects: o.visible_camera = o.visible_diffuse = o.visible_shadow = True
            EYE = Vector((.25, .35, .42)); look = Vector((.01, -.52, .36))
        camera(look + Vector((float(opt('--dx', 0)), 0, float(opt('--dz', 0)))), float(opt('--fov', 36))); C.scene.render.filepath = sys.argv[2]; bpy.ops.render.render(write_still=True)
