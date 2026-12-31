"""What he who sits in the sleigh sees of himself: the skirts of the big fur coat over his knees under the sleigh's own cloth, the breast of the
coat, two sleeves put into each other against the frost. The axes of the sleigh (tools/duel/street/sleigh.py): +y the horse, (0, 0) the seat.
The cloth falls by Blender's own reckoning, like the driver's (coachman.py).      /tmp/bl/bin/python rug.py <work> rug|sleeve|coat"""
import math
import os
import re
import sys
import numpy as np
work, PART = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'coachman.py')).read()
exec(src[src.index('import bpy'):src.index('def arms(e)')].replace('work, PART = sys.argv[1], sys.argv[2]', ''))      # its hands: ball, limb, melt, obj
exec(src[src.index('def cut(o, keep)'):src.index('# ---- the breast and sleeves')])
X0 = .09


def lap(e):
    p = [ball((X0, -.40, .64), (.20 + e, .19 + e, .15 + e)), ball((X0, -.41, .84), (.19 + e, .155 + e, .22 + e)), ball((X0, -.42, 1.06), (.20 + e, .145 + e, .20 + e)), *limb((X0 - .12, -.45, 1.16), (X0 + .12, -.45, 1.16), .08 + e)]
    for s, out, fwd in ((-1, .125, .10), (1, .150, .06)):
        p += limb((X0 + s * .09, -.34, .61), (X0 + s * out, fwd, .655), .100 + e, .078 + e) + limb((X0 + s * out, fwd, .655), (X0 + s * out, fwd + .17, .39), .076 + e, .060 + e)
    return p


SH = {s: np.array((X0 + s * .20, -.43, 1.13)) for s in (-1, 1)}
EL = {-1: np.array((X0 - .275, -.30, .885)), 1: np.array((X0 + .285, -.285, .87))}
HA = {-1: np.array((X0 + .035, -.105, .865)), 1: np.array((X0 - .015, -.115, .865))}


def sleeves(e):
    p = []
    for s in (-1, 1):
        p += limb(SH[s], EL[s], .072 + e, .064 + e) + limb(EL[s], HA[s], .062 + e, .050 + e)
    return p


bits = [melt([*lap(.012), *(sleeves(0) if PART == 'coat' else [])], 'under', .013, 3)]
for at, size in (((0, -.35, .46), (.74, .70, .08)), ((-.41, -.2, .55), (.03, 1.2, .42)), ((.415, -.2, .55), (.03, 1.2, .42)), ((0, .2, .325), (.80, 1.4, .02))):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at)
    bpy.context.object.scale = size
    bits.append(bpy.context.object)
for o in bits:
    bpy.context.view_layer.objects.active = o
    o.modifiers.new('c', 'COLLISION')
    o.collision.thickness_outer, o.collision.thickness_inner, o.collision.cloth_friction, o.collision.damping = .006, .02, 14, .6

if PART == 'rug':                                                                   # wider than he is: it is tucked in at his sides and hangs to his feet
    n, k = 100, 100
    u, v = np.meshgrid(np.linspace(0, 1, n), np.linspace(0, 1, k))
    x = X0 - .02 + (u - .5) * (.80 + .03 * v)
    y = -.24 + v * 1.0 + .025 * np.sin(u * 5 + 1)
    z = .90 - .10 * v + .012 * np.sin(u * 31 + 5 * v) * np.exp(-v * 5)
    P = np.stack([x, y, z], -1).reshape(-1, 3)
    F = [(j * n + i, j * n + i + 1, (j + 1) * n + i + 1, (j + 1) * n + i) for j in range(k - 1) for i in range(n - 1)]
    o = obj('rug', P, F)
    pin = np.zeros(len(P))
    o.shape_key_add(name='Basis'), o.shape_key_add(name='drawn')                    # its upper edge is drawn up to his waist and tucked under
    a = (u - .5) * 2
    G = np.stack([X0 + np.sin(a * 1.35) * .275, -.42 + np.cos(a * 1.35) * .25 + .0 * v, .775 - .10 * a ** 2 + .012 * np.sin(u * 40)], -1).reshape(-1, 3)
    row = (v < .004).ravel() & (np.abs(a.ravel()) < .86)
    P[row] = G[row]
    pin[row] = 1
    kb = o.data.shape_keys.key_blocks['drawn']
    kb.data.foreach_set('co', P.ravel())
    kb.value = 0
    kb.keyframe_insert('value', frame=1)
    kb.value = 1
    kb.keyframe_insert('value', frame=22)
    o = cloth(o, pin, .9, 9, 62)
if PART == 'sleeve':                                                                # two tubes longer than the arms in them
    V, F, pins, drawn, base = [], [], [], [], 0
    n, k = 44, 66
    for s in (-1, 1):
        A = np.concatenate([SH[s] + (EL[s] - SH[s]) * np.linspace(0, 1, 40)[:, None], (EL[s] + (HA[s] - EL[s]) * np.linspace(0, 1, 40)[:, None])[1:]])
        for _ in range(14):
            A[1:-1] = (A[:-2] + A[2:] + 2 * A[1:-1]) / 4
        L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))])
        t = np.linspace(0, 1, k)
        M = np.stack([np.interp(t * L[-1], L, A[:, i]) for i in range(3)], 1)
        T = np.gradient(M, axis=0)
        T /= np.linalg.norm(T, axis=1)[:, None]
        up = np.cross(T, [0, 0, 1.])
        up /= np.linalg.norm(up, axis=1)[:, None]
        w = np.cross(up, T)
        q = np.linspace(0, 2 * math.pi, n, endpoint=False)
        r = (.100 - .022 * t)[:, None] * (1 + .05 * np.sin(q * 3 + t[:, None] * 9 + s))
        ring = up[:, None] * np.cos(q)[None, :, None] + w[:, None] * np.sin(q)[None, :, None]
        tight = M[:, None] + ring * r[..., None]
        long = (M + T * 0)[:, None] + ring * r[..., None] + (T * ((t - .5) * .22)[:, None])[:, None]      # as cut: 22 cm longer
        V.append(long.reshape(-1, 3)), drawn.append(tight.reshape(-1, 3)), pins.append(np.repeat(((t < .015) | (t > .985)).astype(float), n))
        F += [(base + i * n + j, base + i * n + (j + 1) % n, base + (i + 1) * n + (j + 1) % n, base + (i + 1) * n + j) for i in range(k - 1) for j in range(n)]
        base += n * k
    under = melt(sleeves(-.004), 'arms', .012, 2)
    bpy.context.view_layer.objects.active = under
    under.modifiers.new('c', 'COLLISION')
    under.collision.thickness_outer, under.collision.cloth_friction = .006, 14
    V, drawn, pins = np.concatenate(V), np.concatenate(drawn), np.concatenate(pins)
    o = obj('sleeve', V, F)
    o.shape_key_add(name='Basis'), o.shape_key_add(name='drawn')
    kb = o.data.shape_keys.key_blocks['drawn']
    kb.data.foreach_set('co', drawn.ravel())
    kb.value = 0
    kb.keyframe_insert('value', frame=1)
    kb.value = 1
    kb.keyframe_insert('value', frame=26)
    o = cloth(o, pins, .8, 16, 50)
if PART == 'coat':                                                                  # the breast, seen when he looks down
    o = melt(lap(.040), 'coat', .0125, 8)
    cut(o, lambda V: (V[:, 2] > .60) & (V[:, 2] < 1.21) & (V[:, 1] > -.52))
    V = co(o)
    G = V.copy()
    G[:, 2] = .60 + (V[:, 2] - .60) * 1.13
    H = V.copy()
    e = (V[:, 2] < .616) | (V[:, 2] > 1.196)
    H = np.where(e[:, None], V, G)
    o.data.vertices.foreach_set('co', G.ravel())
    o.shape_key_add(name='Basis'), o.shape_key_add(name='drawn')
    kb = o.data.shape_keys.key_blocks['drawn']
    kb.data.foreach_set('co', V.ravel())
    kb.value = 0
    kb.keyframe_insert('value', frame=1)
    kb.value = 1
    kb.keyframe_insert('value', frame=24)
    o = cloth(o, e.astype(float), .9, 30, 60)
np.savez(f'{work}/{PART}.npz', v=co(o), f=np.array([list(p.vertices) for p in o.data.polygons], dtype=object), allow_pickle=True)
print(PART, len(o.data.vertices), co(o).min(0).round(3), co(o).max(0).round(3), flush=True)
o.name = PART
bpy.ops.wm.save_as_mainfile(filepath=f'{work}/{PART}.blend')
