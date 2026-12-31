"""Those who stand in for people until the living body comes: few of them, put on rough forms grown together. Not for the finished scene."""
import math
import numpy as np
import bpy
from web import Web, fbm, lin, rot, sm


def grown(parts, voxel=.014, smooth=6):
    """balls and rods melted into one skin"""
    w = Web('cloth')
    for p in parts:
        if len(p) == 2:
            w.ball(p[0], p[1], 16)
        else:
            a, b, r = np.array(p[0], float), np.array(p[1], float), p[2]
            r = (r, r) if np.isscalar(r) else r
            q = np.linspace(0, 1, 9)[:, None]
            w.tube(a + (b - a) * q, np.linspace(r[0], r[1], 9), 14)
            w.ball(a, r[0], 14), w.ball(b, r[1], 14)
    V, F, _ = w.data()
    me = bpy.data.meshes.new('g')
    me.from_pydata(V.tolist(), [], [[int(i) for i in dict.fromkeys(f)] for f in F])
    o = bpy.data.objects.new('g', me)
    bpy.context.scene.collection.objects.link(o)
    m = o.modifiers.new('r', 'REMESH')
    m.mode, m.voxel_size = 'VOXEL', voxel
    s = o.modifiers.new('s', 'SMOOTH')
    s.iterations = smooth
    bpy.context.view_layer.update()
    e = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    V = np.empty(len(e.vertices) * 3, 'f4')
    e.vertices.foreach_get('co', V)
    e.calc_loop_triangles()
    F = np.empty(len(e.loop_triangles) * 3, 'i4')
    e.loop_triangles.foreach_get('vertices', F)
    bpy.data.objects.remove(o)
    return V.reshape(-1, 3).astype(float), F.reshape(-1, 3)


def folds(V, amount, seed, k=9.):
    n = V - V.mean(0)
    n[:, 2] *= .2
    n /= np.linalg.norm(n, axis=1)[:, None] + 1e-6
    a = np.arctan2(n[:, 1], n[:, 0])
    return V + n * (amount * fbm(a * k / 3 + seed, V[:, 2] * 1.6, seed) * sm(1.5, .6, V[:, 2] - V[:, 2].min()))[:, None]


def driver(add, R, at):
    """on the perch, seen from behind: a blue kaftan belted red, the collar up, a low felt hat; he half turns to hear where to go"""
    z = .56
    V, F = grown([((0, .92, z + .10), (.20, .17, .13)), ((0, .92, z + .12), (.02, .90, z + .44), (.165, .175)), ((-.02, .90, z + .46), (.20, .13, .12)),
                  ((-.20, .90, z + .50), (-.27, 1.02, z + .24), (.075, .062)), ((-.27, 1.02, z + .24), (-.12, 1.26, z + .20), (.060, .050)),
                  ((.20, .90, z + .50), (.29, .99, z + .25), (.075, .062)), ((.29, .99, z + .25), (.12, 1.27, z + .22), (.060, .050)),
                  ((-.10, .96, z + .08), (-.17, 1.26, z + .06), (.10, .08)), ((.10, .96, z + .08), (.17, 1.27, z + .06), (.10, .08)),
                  ((-.17, 1.27, z + .04), (-.18, 1.22, z - .16), (.075, .07)), ((.17, 1.28, z + .04), (.19, 1.24, z - .16), (.075, .07))], .013)
    coat = Web('cloth', 0x27364d)
    V = folds(V, .022, 41, 14)
    belt = np.exp(-((V[:, 2] - z - .235) / .035) ** 2) * (np.hypot(V[:, 0], V[:, 1] - .92) < .24)
    c = lin(0x27364d) * (1 - belt[:, None]) + lin(0x7a2a22) * belt[:, None]
    coat.add(V, F, c)
    tilt = rot(-.45)                                                                # he turns his head to the right
    o = np.array([.01, .90, z + .66])
    V, F = grown([((0, 0, .06), (.078, .096, .11)), ((0, .02, -.02), (.05, .06, .05)), ((0, .09, .045), (.014, .02, .018)), ((0, .075, -.03), (.05, .05, .07)), ((-.08, 0, .05), (.012, .02, .03)), ((.08, 0, .05), (.012, .02, .03))], .006, 4)
    beard = sm(.03, .0, V[:, 2]) * sm(.0, .04, V[:, 1]) + sm(-.02, -.05, V[:, 1]) * sm(.14, .10, V[:, 2])
    coat2 = Web('cloth', 0xb98468)
    coat2.add(V @ tilt.T + o, F, lin(0xb47a5e) * (1 - np.clip(beard, 0, 1)[:, None]) + lin(0x4a3526) * np.clip(beard, 0, 1)[:, None])
    hat = Web('cloth', 0x2c2723)
    hat.lathe(o, [(.0, .125), (.10, .125), (.150, .118), (.152, .128), (.108, .137), (.100, .18), (.118, .245), (.110, .262), (0, .268)], 26, R=tilt @ rot(.06, 'y'))
    fur = Web('cloth', 0x6b5a48)
    q = np.arange(22) / 22 * math.tau
    fur.tube(np.stack([np.cos(q) * .118, .90 + np.sin(q) * .112, z + .555 + .035 * np.cos(q - 1.6)], 1), .042 + .006 * np.sin(q * 5), 10, True)
    hands = Web('leather', 0x5a4630)
    for s in (-1, 1):
        hands.ball((s * .11, 1.31, z + .20), (.045, .058, .05), 10)
    whip = Web('wood', 0x5a4028)
    whip.tube([(.13, 1.30, z + .20), (.30, 1.36, z + .62), (.42, 1.48, z + 1.05)], [.009, .007, .003], 6)
    for w in (coat, coat2, hat, fur, hands, whip):
        add(f'driver-{id(w) % 9999}', Web(w.mat).take(w, R, at))


def walker(add, at, turn, coat, hat='top', step=.32, h=1., seed=0, skirt=False, load=None):
    s = Web('cloth', coat)
    legs = [((-.09, .02, .85), (-.10, step * .55, .45), (.085, .06)), ((-.10, step * .55, .45), (-.10, step * .75, .06), (.055, .045)), ((.09, 0, .85), (.10, -step * .2, .46), (.085, .06)), ((.10, -step * .2, .46), (.10, -step * .95, .12), (.055, .045))]
    body = [((0, 0, .86), (0, .015, 1.32), (.17, .175)), ((0, 0, .95), (0, -.02, .42), (.175, .25 if skirt else .20)), ((0, .015, 1.38), (.20, .11, .09)),
            ((-.20, 0, 1.38), (-.25, -.10, 1.10), (.065, .052)), ((-.25, -.10, 1.10), (-.22, .02, .86), (.050, .042)), ((.20, 0, 1.38), (.25, .10, 1.10), (.065, .052)), ((.25, .10, 1.10), (.20, .26, .95), (.050, .042))]
    V, F = grown((body if skirt else body + legs), .030)
    s.add(folds(V, .03, seed, 12), F)
    skin = Web('cloth', 0xb98468)
    skin.ball((0, .02, 1.60), (.075, .092, .115), 14), skin.rod((0, 0, 1.44), (0, .01, 1.54), .052, 10)
    top = Web('cloth', 0x1a1819)
    if hat == 'top':
        top.lathe((0, .01, 1.66), [(0, 0), (.13, 0), (.132, .012), (.088, .02), (.084, .16), (.094, .19), (0, .195)], 20)
    elif hat == 'cap':
        top.lathe((0, .01, 1.65), [(.086, 0), (.09, .05), (.125, .09), (.12, .11), (0, .12)], 18, c=0x31402f)
    else:                                                                           # a shawl
        top.ball((0, -.005, 1.61), (.098, .108, .135), 16, c=0x7b3b34), top.ball((0, -.03, 1.44), (.19, .15, .10), 14, c=0x7b3b34)
    boots = Web('leather', 0x1b1613)
    for x, y, z in ((-.10, step * .75 + .05, .045), (.10, -step * .95 + .03, .09)):
        boots.ball((x, y, z), (.045, .13, .045), 10)
    for w in (s, skin, top, boots) + ((load,) if load else ()):
        add(f'walker{seed}-{w.mat}-{id(w) % 9999}', Web(w.mat).take(w, rot(turn), at, h))
