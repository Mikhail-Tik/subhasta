"""What the targets cannot give: the years on a face. The head is divided finer and drawn in with creases, hollows and pads,
each a place on the standing head measured from the middle between the eyes (metres, z up, x his left, -y ahead)."""
import math
import numpy as np
import bpy

sm = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))


def finer(V, F, UV=None, levels=2):
    """Catmull-Clark by Blender; UV per corner goes with it"""
    me = bpy.data.meshes.new('f')
    me.from_pydata([tuple(p) for p in V], [], [list(map(int, q)) for q in F])
    if UV is not None:
        u = me.uv_layers.new(name='u')
        u.data.foreach_set('uv', np.asarray(UV, 'f4').ravel())
    o = bpy.data.objects.new('f', me)
    bpy.context.scene.collection.objects.link(o)
    s = o.modifiers.new('s', 'SUBSURF')
    s.levels = s.render_levels = levels
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    P = np.empty(len(e.vertices) * 3, 'f4')
    e.vertices.foreach_get('co', P)
    n = np.empty(len(e.loops), 'i4')
    e.loops.foreach_get('vertex_index', n)
    Q = n.reshape(-1, 4)
    T = None
    if UV is not None:
        T = np.empty(len(e.loops) * 2, 'f4')
        e.uv_layers['u'].data.foreach_get('uv', T)
        T = T.reshape(-1, 2).astype(float)
    bpy.data.objects.remove(o)
    return P.reshape(-1, 3).astype(float), Q.copy(), T


def normals(V, F):
    n = np.cross(V[F[:, 2]] - V[F[:, 0]], V[F[:, 3]] - V[F[:, 1]])
    N = np.zeros_like(V)
    for j in range(4):
        np.add.at(N, F[:, j], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)


def crease(q, line, deep, wide, lip=.5):
    """a fold along the points (x, z) on the front of the face: a narrow bed with a soft swelling above it. Fades at both ends"""
    L = np.array(line, float)
    d, at = np.full(len(q), 9.), np.zeros(len(q))
    seg = np.linalg.norm(np.diff(L, axis=0), axis=1)
    run = np.r_[0, np.cumsum(seg)] / seg.sum()
    side = np.zeros(len(q))
    for i in range(len(L) - 1):
        a, b = L[i], L[i + 1]
        t = np.clip(((q - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        v = q - a - t[:, None] * (b - a)
        r = np.linalg.norm(v, axis=1)
        k = r < d
        d[k], at[k] = r[k], (run[i] + t * (run[i + 1] - run[i]))[k]
        side[k] = ((b - a)[0] * v[:, 1] - (b - a)[1] * v[:, 0])[k] / seg[i]
    fade = sm(0, .22, at) * sm(1, .72, at)
    deep = deep * AGE
    return fade * (-deep * np.exp(-(d / wide) ** 2) + deep * lip * np.exp(-((side - wide * 2.2) / (wide * 1.7)) ** 2) * (d < wide * 7))


AGE = .5                                                                # thirty-seven, not sixty


def years(q, front, who):
    """how far each place of the face moves along its normal; q is measured from between the eyes"""
    x, y, z = q.T
    h = np.zeros(len(q))
    pad = lambda x0, z0, a, b, k, turn=0.: k * np.exp(-((((np.abs(x) - x0) * math.cos(turn) + (z - z0) * math.sin(turn)) / a) ** 2 + ((-(np.abs(x) - x0) * math.sin(turn) + (z - z0) * math.cos(turn)) / b) ** 2)) * front
    if who != 'pushkin':
        return younger(x, z, front, who, pad)
    for s, o in ((1, 1.), (-1, .86)):                                  # his left side is the deeper drawn
        p = np.stack([x * s, z], 1)
        on = front * (x * s > -.012)
        c = lambda *a, **k: crease(p, *a, **k) * on
        h += c([(.0195, -.030), (.0245, -.039), (.0295, -.050), (.0325, -.062), (.0325, -.071)][::-1], .0030 * o, .0024, lip=.75)      # from the nostril past the mouth
        h += c([(.0165, -.0155), (.0230, -.0205), (.0320, -.0225), (.0410, -.0195)], .0011 * o, .0013, lip=.55)                          # under the eye's pad
        h += c([(.0150, -.0185), (.0235, -.0285), (.0335, -.0335)], .0010 * o, .0020, lip=.3)                                            # the hollow of the tear
        for k, (dz, a) in enumerate(((.004, .0075), (-.001, .001), (-.006, -.006))):                                                     # crow's feet
            h += c([(.0490, -.001 + dz * .6), (.0555, dz * 1.1), (.0620, a + dz * .6)], .0007 * o, .0009, lip=.4)
        h += c([(.0052, .0205), (.0058, .0275), (.0072, .0345)], .0011 * o, .0013, lip=.5)                                               # between the brows
        h += c([(.0285, -.074), (.0305, -.081), (.0290, -.089)], .0008 * o, .0016, lip=.4)                                               # down from the mouth's corner
    for k, (z0, deep) in enumerate(((.0425, .0009), (.0515, .0011), (.0605, .0007))):                                                    # the forehead
        bend = z0 + .0022 * np.cos(np.linspace(-1.7, 1.9, 9) * 1.7 + k)
        h += crease(np.stack([x, z], 1), np.stack([np.linspace(-.037, .040, 9), bend], 1), deep, .0013, lip=.5) * front
    h += pad(.0290, -.0135, .0120, .0040, .0011)                                                                                         # the pads themselves
    h += pad(.0480, -.050, .013, .021, -.0034, .35)                                                                                      # sunken cheeks
    h += pad(.0470, -.0235, .014, .008, .0014, .2)                                                                                       # the bone above them
    h += pad(.0610, .022, .010, .016, -.0016)                                                                                            # temples
    return h


def younger(x, z, front, who, pad):
    """twenty-five and thirty: no furrows, but lids, lips and the first soft lines; the two halves differ"""
    h = np.zeros(len(x))
    lean = who == 'darchiac'
    for s, o in ((1, 1.), (-1, .78)) if lean else ((1, .84), (-1, 1.)):
        p = np.stack([x * s, z], 1)
        on = front * (x * s > -.012)
        c = lambda *a, **k: crease(p, *a, **k) * on
        h += c([(.0325, -.068), (.0318, -.059), (.0285, -.049), (.0240, -.039), (.0195, -.031)], (.0021 if lean else .0014) * o, .0026, lip=.8)
        h += c([(.0165, -.0150), (.0235, -.0196), (.0325, -.0212), (.0415, -.0180)], (.0010 if lean else .0008) * o, .0013, lip=.6)
        h += c([(.0150, -.0185), (.0230, -.0275), (.0320, -.0325)], (.0009 if lean else .0005) * o, .0021, lip=.3)
        h += c([(.0130, .0050), (.0210, .0102), (.0320, .0112), (.0420, .0060), (.0480, .0000)], .0011 * o, .0011, lip=.5)              # the fold of the upper lid
        h += c([(.0255, -.0705), (.0290, -.0725), (.0300, -.0770)], .0010 * o, .0015, lip=.5)                                         # the mouth's corner
        if lean:
            h += c([(.0050, .0215), (.0056, .0275), (.0068, .0330)], .0007 * o, .0013, lip=.5)
            for dz, a in ((.004, .0065), (-.003, -.003)):
                h += c([(.0500, dz * .6), (.0565, dz * 1.1), (.0615, a)], .0005 * o, .0009, lip=.4)
    h += pad(.0290, -.0135, .0120, .0040, .0008 if lean else .0006)
    h += pad(.0480, -.050, .013, .021, -.0010 if lean else -.0008, .35)
    h += pad(.0470, -.0235, .014, .008, .0016 if lean else .0007, .2)
    h += pad(.0610, .022, .010, .016, -.0014 if lean else -.0006)
    h += (np.exp(-((x / .0042) ** 2 + ((z + .0585) / .0075) ** 2)) * -.0010 + np.exp(-(((np.abs(x) - .0062) / .0026) ** 2 + ((z + .0590) / .0085) ** 2)) * .0005) * front     # the groove under the nose
    return h


def face(man, X, F, UV, who, levels=2):
    """R (standing), X (posed) and faces of the finer head, creases drawn; UV per corner"""
    u = sorted({int(k) for q in F for k in q})
    m = {k: i for i, k in enumerate(u)}
    Q = [[m[int(k)] for k in q] for q in F]
    R, Fq, T = finer(man.P[u], Q, UV, levels)
    P, _, _ = finer(X[u], Q, None, levels)
    e = [man.P[np.unique([c[0] for q in man.F[f'helper-{s}-eye'] for c in q])].mean(0) for s in 'lr']
    mid = (e[0] + e[1]) / 2
    nr, np_ = normals(R, Fq), normals(P, Fq)
    q = R - mid
    front = sm(.35, -.25, nr[:, 1]) * sm(.10, .04, q[:, 1])
    h = years(q, front, who)
    return R + nr * h[:, None], P + np_ * h[:, None], Fq, T
