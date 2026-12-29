"""A hired sleigh of Petersburg: low, on two bent runners, a seat for two under a rug, the driver on a perch in front; one horse between the
shafts under a bow. Its own axes: the horse looks to +y, the middle of the passengers' seat is over (0, 0), z = 0 is the snow."""
import json
import math
import os
import numpy as np
from web import Web, cap, fbm, lin, rot, sm

WOOD, DARK, STEEL = 0x6a4c30, 0x20302c, 0x5d5a55


def bezier(p, n=24):
    p, t = np.array(p, float), np.linspace(0, 1, n)[:, None]
    while len(p) > 1 and p.ndim == 2:
        p = p[None]
    q = np.repeat(p, n, 0)
    while q.shape[1] > 1:
        q = q[:, :-1] * (1 - t[..., None]) + q[:, 1:] * t[..., None]
    return q[:, 0]


def sleigh(add, at, turn, f):
    R, at = rot(turn), np.array([*at, 0.], float)
    out = {}
    W = lambda mat, c, smooth=True: out.setdefault((mat, smooth), Web(mat, c, smooth))
    wood, steel, paint, cloth, straw, leather, snow = W('wood', WOOD), W('iron', STEEL), W('paint', DARK), W('cloth', 0x2b3350), W('straw', 0xa88a48), W('leather', 0x33241a), W('snow', 0xe9edf3)
    for s in (-1, 1):
        run = np.concatenate([[(s * .37, -.78, .035), (s * .37, -.4, .03)], bezier([(s * .37, .3, .03), (s * .37, 1.35, .02), (s * .36, 1.72, .16), (s * .34, 1.60, .52), (s * .33, 1.40, .56)], 18)])
        wood.tube(run, .026, 8, flat=1.35)
        steel.tube(run - [0, 0, .034], .012, 6, flat=.6)
        for y in (-.62, -.12, .42, .98):                                            # posts from runner to bed
            wood.tube([(s * .37, y, .04), (s * .365, y + .015, .17), (s * .33, y, .29)], [.022, .019, .022], 7)
        wood.tube([(s * .33, -.84, .30), (s * .33, 1.1, .30), (s * .325, 1.42, .55)], .022, 7)
    for y in (-.62, -.12, .42, .98, 1.40):
        wood.rod((-.36, y, .30 if y < 1.3 else .55), (.36, y, .30 if y < 1.3 else .55), .022, 7)
    paint.box((-.36, -.80, .31), (.36, 1.18, .345))
    # the body: one bent shell, high behind the backs, sinking along the arms to the perch
    u, v = np.meshgrid(np.linspace(-1, 1, 61), np.linspace(0, 1, 12))
    a = u * 2.35
    X = np.sign(a) * np.minimum(np.abs(np.sin(np.clip(a, -math.pi / 2, math.pi / 2))), 1) * .40
    Y = -.42 - .34 * np.cos(np.clip(a, -math.pi / 2, math.pi / 2)) + np.maximum(np.abs(a) - math.pi / 2, 0) * .95
    top = .93 - .36 * sm(.55, 1.55, np.abs(a)) - .16 * sm(1.6, 2.35, np.abs(a))
    for off, web, c in ((0, paint, 0x20302c), (-.028, cloth, 0x4d2a26)):
        lean = 1 + .13 * v + off * 2
        P = np.stack([X * lean, (Y + .42) * lean - .42 - .10 * v * np.cos(a / 2) ** 2, .33 + (top - .33) * v], -1)
        web.grid(P, c=c)
        if off == 0:
            wood.tube(P[-1], .017, 7, c=0x8a6a3c)
            for k in (4,):
                wood.tube(P[k] * [1.012, 1.005, 1], .008, 5, c=0x8f3b2a)            # a red line someone once drew for beauty
    cloth.box((-.36, -.62, .34), (.36, -.05, .50), 0x4d2a26, top=(.96, .96))
    rng = np.random.default_rng(5)
    for _ in range(420):                                                            # hay for the feet
        x, y, b, l = rng.uniform(-.33, .33), rng.uniform(-.1, .75), rng.uniform(0, math.pi), rng.uniform(.06, .2)
        z = .35 + rng.uniform(0, .07)
        straw.rod((x, y, z), (x + math.cos(b) * l * .5, y + math.sin(b) * l * .5, z + rng.uniform(-.01, .05)), .0022, 4, c=lin(0xa88a48) * rng.uniform(.55, 1.25))
    # the driver's perch and the board that keeps the hoofs' snow off
    paint.box((-.31, .80, .52), (.31, 1.10, .56)), paint.box((-.30, .84, .34), (-.26, 1.06, .52)), paint.box((.26, .84, .34), (.30, 1.06, .52))
    u, v = np.meshgrid(np.linspace(-1, 1, 13), np.linspace(0, 1, 9))
    paint.grid(np.stack([u * (.36 + .05 * v), 1.36 + .16 * v - .22 * v ** 2, .40 + .42 * v], -1)), wood.tube([(k * .41, 1.30, .825) for k in np.linspace(-1, 1, 9)], .014, 6)
    # the rug: a blue cloth lined with sheep, thrown back on the side of the one who is asked in (+x)
    u, v = np.meshgrid(np.linspace(0, 1, 60), np.linspace(0, 1, 46))
    x = -.44 + u * .70
    y = .02 + v * .80
    z = .60 - .10 * v + .05 * np.sin(u * 7 + v * 2) * v + .035 * fbm(u * 5, v * 6, 200)
    z = z - .34 * sm(-.30, -.44, x) - .10 * sm(.1, .26, x)
    z = np.where(x > .1, z + .07 * sm(.12, .22, x) - .02, z)
    cloth.grid(np.stack([x, y, z], -1), c=0x232c47), cloth.grid(np.stack([x, y, z - .018], -1), c=0xb7aa92)
    r = np.linspace(0, 1, 46)
    cloth.tube(np.stack([np.full(46, .27) + .02 * np.sin(r * 9), .02 + r * .80, .56 - .08 * r + .03 * np.sin(r * 11)], 1), .035 + .008 * np.sin(r * 23), 9, c=0xb7aa92)
    cap(snow, -.34, .34, 1.10, 1.32, .345, .06, seed=4, cell=.03)
    # shafts, bow, harness
    H = np.array([0, 3.05, 0])                                                      # where the horse stands (its own middle)
    for s in (-1, 1):
        wood.tube(bezier([(s * .37, .98, .30), (s * .50, 1.6, .42), (s * .46, 2.4, .78), (s * .42, 3.2, 1.02), (s * .37, 3.92, 1.10)], 20), np.linspace(.030, .024, 20), 8)
    t = np.linspace(0, math.pi, 40)
    bow = np.stack([-np.cos(t) * .37 * (1 + .10 * np.sin(t)), np.full(40, 3.80), 1.10 + np.sin(t) ** .8 * 1.02], 1)
    paint.tube(bow, .031, 8, c=0x7d2c22, flat=1.4)
    for k in range(3, 37, 3):
        paint.ball(bow[k] + [0, -.045, 0], (.020, .010, .020), 6, c=0xc9a24a)
    steel.lathe((0, 3.80, 1.93), [(.0, .09), (.02, .085), (.032, .05), (.055, .0), (.045, .0), (0, .03)], 12, c=0xa8803a)   # one bell
    steel.rod((0, 3.80, 2.10), (0, 3.80, 2.01), .006, 5)
    for (m, s), w in ((k, w) for k, w in out.items() if w.n):
        q = Web(m, 0xffffff, s).take(w, R, at)
        q.smooth = s
        add('sleigh-' + m + ('' if s else '-edge'), q)
    return R, at, H


def horse(work, add_object, R, at, H, colour=1.):
    """the courier's bay (field3d/courier): its barrel and legs from bay.glb, its head from horse.mjs; harnessed here"""
    import bpy
    import stuff2
    here = os.path.dirname(os.path.abspath(__file__))
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=os.path.join(here, '../../../src/field3d/courier/bay.glb'))
    new = [o for o in bpy.data.objects if o not in before]
    arm = next((o for o in new if o.type == 'ARMATURE'), None)
    if arm:                                                                         # it rests one hind leg and has put a forefoot forward: nobody stands like a table
        for n, a in (('upperHindB', -.16), ('lowerHindB', .34), ('pasternHindB', -.42), ('upperForeB', .10), ('upperForeA', -.05)):
            b = arm.pose.bones.get(n)
            if b:
                b.rotation_mode = 'XYZ'
                b.rotation_euler = (a, 0, 0)
    bpy.context.view_layer.update()
    deps = bpy.context.evaluated_depsgraph_get()
    web = Web('hide', 0x5a3423)
    for o in new:
        if o.type != 'MESH' or o.name not in ('Barrel', 'Feet'):
            continue
        me = bpy.data.meshes.new_from_object(o.evaluated_get(deps))
        V = np.empty(len(me.vertices) * 3, 'f4')
        me.vertices.foreach_get('co', V)
        V = V.reshape(-1, 3) @ np.array(o.matrix_world)[:3, :3].T + np.array(o.matrix_world)[:3, 3]
        me.calc_loop_triangles()
        F = np.empty(len(me.loop_triangles) * 3, 'i4')
        me.loop_triangles.foreach_get('vertices', F)
        dark = sm(.95, .45, V[:, 2])[:, None]                                       # black points: the legs of a bay
        shade = 1 + .16 * fbm(V[:, 1] * 3, V[:, 2] * 3, 300)[:, None]
        C = (lin(0x5a3423) * (1 - dark) + lin(0x17110f) * dark) * shade
        web.add(V, F.reshape(-1, 3), C)
        print('horse', o.name, len(V), V.min(0).round(2), V.max(0).round(2))
    for o in new:
        bpy.data.objects.remove(o)
    g = json.load(open(os.path.join(work, 'horse-head.json')))
    P = np.array(g['p'], float).reshape(-1, 3)
    P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1)
    c = np.array(g['c'], float).reshape(-1, g['cs'])[:, :3]
    c = c / (255 if c.max() > 1.01 else 1)
    k = np.round(np.array(g['kind'])).astype(int)
    F = np.array(g['f']).reshape(-1, 3)
    s = {}
    for kinds, mat in (((0, 5), 'hide'), ((1,), 'hair'), ((4, 7), 'pane'), ((2,), 'leather'), ((3,), 'iron'), ((6,), 'cloth')):
        m = np.isin(k[F[:, 0]], kinds)
        if m.any():
            w = s.setdefault(mat, Web(mat))
            used, inv = np.unique(F[m], return_inverse=True)
            col = c[used] * (.85 if mat == 'hide' else 1)
            w.add(P[used], inv.reshape(-1, 3), col)
    s['hide'].take(web)
    # harness: the collar with its wooden hames, the pad and girth, the breeching, a bridle and the reins
    L, W, I = s.setdefault('leather', Web('leather', 0x2b1d15)), s.setdefault('wood', Web('wood', 0x6b3a22)), s.setdefault('iron', Web('iron', 0x8a8378))
    L.c, W.c, I.c = lin(0x2b1d15), lin(0x7a4426), lin(0x8a8378)
    t = np.arange(40) / 40 * math.tau
    ring = lambda y0, zc, rx, rz, tilt, e=0.: np.stack([np.sin(t) * (rx + e) * (1 - .22 * np.cos(t)), y0 + (np.cos(t) * (rz + e)) * math.sin(tilt), zc + np.cos(t) * (rz + e) * math.cos(tilt)], 1)
    L.tube(ring(.64, 1.235, .205, .315, .42), .058, 10, True)
    W.tube(ring(.675, 1.245, .205, .315, .42, .055)[2:-2], .022, 8, c=0x7a4426)
    def belt(y, zc, rx, rz, w=.03, c=None, a0=0, a1=math.tau, sag=0.):
        q = np.linspace(a0, a1, 48)
        p = np.stack([np.sin(q) * rx, np.full(48, y) + sag * np.cos(q), zc + np.cos(q) * rz], 1)
        L.tube(p, w, 6, flat=.18, c=c, up=(np.array([0, 1, 0])))
    belt(.02, 1.13, .305, .345, .035), [L.ball((e * .085, .02, 1.485), (.075, .13, .045), 12, R=rot(e * .45, 'y')) for e in (-1, 1)]
    for s_ in (-1, 1):                                                              # breeching round the quarters and its hangers
        L.tube([(s_ * .31, .02, 1.12), (s_ * .315, -.35, 1.06), (s_ * .30, -.70, 1.02), (s_ * .20, -.94, 1.03), (0, -1.0, 1.04)], .019, 6, flat=.3)
        L.tube([(0, -.55, 1.50), (s_ * .20, -.58, 1.38), (s_ * .30, -.62, 1.03)], .013, 6, flat=.4)
        L.tube([(s_ * .30, .02, 1.2), (s_ * .36, .0, 1.08)], .02, 6)
        L.tube([(s_ * .26, .66, 1.05), (s_ * .37, .74, 1.12)], .022, 6)             # the loop from the hame to the shaft and the bow
        a, b = np.array([s_ * .062, 1.33, 1.47]), np.array([s_ * .10, -2.05, 1.12])  # reins: from the bit through a ring to the driver's hands
        m = np.array([s_ * .235, .60, 1.46])
        q = np.linspace(0, 1, 12)[:, None]
        L.tube(np.concatenate([a + (m - a) * q - [0, 0, .07] * np.sin(q * math.pi), (m + (b - m) * q - [0, 0, .12] * np.sin(q * math.pi))[1:]]), .0085, 5, flat=.4)
        L.tube([(s_ * .078, 1.03, 1.86), (s_ * .092, 1.13, 1.72), (s_ * .070, 1.31, 1.50)], .011, 5, flat=.5)
        I.ring((s_ * .066, 1.335, 1.465), .028, .005, 'x', 14, 5)
    L.tube([(-.078, 1.03, 1.86), (0, 1.02, 1.905), (.078, 1.03, 1.86)], .011, 5, flat=.5)
    L.tube([(-.088, 1.19, 1.66), (-.05, 1.29, 1.70), (0, 1.305, 1.71), (.05, 1.29, 1.70), (.088, 1.19, 1.66)], .010, 5, flat=.5)
    L.tube([(0, -.55, 1.50), (0, -.1, 1.50), (0, .3, 1.52)], .015, 6, flat=.35)
    for m, w in s.items():
        q = Web(m).take(w, R, at + R @ H)
        add_object('horse-' + m, q)
