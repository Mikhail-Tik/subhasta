"""python page.py <work> light [spp]     what the sky and the snow give to every point (the sun itself is the page's): <work>/street-light.npz
python page.py <work> pack <chrono/src/duel/street>     street.bin / street.json / sky.webp"""
import gzip
import json
import math
import os
import sys
import time
import numpy as np
import bpy
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
W, what = sys.argv[1:3]
T0 = time.time()
MATS = ['snow', 'iron', 'gilt', 'granite', 'wood', 'plaster', 'cloth', 'hide', 'hair', 'leather', 'paint', 'straw', 'pane', 'glass', 'ice', 'skin']


def points(o):
    me = o.data
    V = np.empty(len(me.vertices) * 3, 'f4')
    me.vertices.foreach_get('co', V)
    M = np.array(o.matrix_world)
    return V.reshape(-1, 3).astype(float) @ M[:3, :3].T + M[:3, 3]


def faces(o):
    me = o.data
    me.calc_loop_triangles()
    F = np.empty(len(me.loop_triangles) * 3, 'i4')
    me.loop_triangles.foreach_get('vertices', F)
    return F.reshape(-1, 3)


def normals(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
    N = np.zeros_like(V)
    for k in range(3):
        np.add.at(N, F[:, k], n)
    return N / (np.linalg.norm(N, axis=1)[:, None] + 1e-12)


bpy.ops.wm.open_mainfile(filepath=f'{W}/street.blend')
things = [o for o in bpy.data.objects if o.type == 'MESH']
def me_tint(o):
    c = np.empty(len(o.data.vertices) * 4, 'f4')
    o.data.color_attributes['tint'].data.foreach_get('color', c)
    return c.reshape(-1, 4)[:, :3].astype(float)


strand = lambda o: o.name.startswith('pushkin-') and 'eye' not in o.name

if what == 'light':
    spp = int(sys.argv[3]) if len(sys.argv) > 3 else 48
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.samples, sc.cycles.use_adaptive_sampling = 'CYCLES', spp, False
    sc.cycles.max_bounces, sc.cycles.diffuse_bounces = 4, 3
    sc.render.bake.target = 'VERTEX_COLORS'
    sun = bpy.data.objects['sun']
    out, todo, at = {}, [o for o in things if not strand(o) and 'glass' not in o.name and not o.name.startswith('trees')], 0
    Vs, Fs, Cs, rows = [], [], [], []
    for o in todo:                                                                  # one web of all: the tree of rays is then built once, not a hundred and fifty times
        V, F = points(o), faces(o)
        c = np.full((len(V), 4), .3, 'f4')
        if 'tint' in o.data.color_attributes:
            q = np.empty(len(V) * 4, 'f4')
            o.data.color_attributes['tint'].data.foreach_get('color', q)
            c = q.reshape(-1, 4)
        Vs.append(V), Fs.append(F + at), Cs.append(c), rows.append((o.name, at, at + len(V)))
        at += len(V)
    for o in todo:
        bpy.data.objects.remove(o)
    V, F, C = np.concatenate(Vs), np.concatenate(Fs), np.concatenate(Cs)
    me = bpy.data.meshes.new('all')
    me.vertices.add(len(V)), me.vertices.foreach_set('co', V.astype('f4').ravel())
    me.loops.add(F.size), me.loops.foreach_set('vertex_index', F.astype('i4').ravel())
    me.polygons.add(len(F)), me.polygons.foreach_set('loop_start', (np.arange(len(F)) * 3).astype('i4'))
    me.polygons.foreach_set('use_smooth', np.ones(len(F), bool))
    me.update(calc_edges=True)
    me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', C.ravel())
    me.color_attributes.active_color = me.color_attributes.new('lit', 'FLOAT_COLOR', 'POINT')
    m = bpy.data.materials.new('plain')
    m.use_nodes = True
    n = m.node_tree.nodes.new('ShaderNodeAttribute')
    n.attribute_name = 'tint'
    m.node_tree.links.new(n.outputs['Color'], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
    m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value = .8
    me.materials.append(m)
    o = bpy.data.objects.new('all', me)
    sc.collection.objects.link(o)
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    print('one web', len(V), round(time.time() - T0, 1), flush=True)
    total = 0
    for name, passes, dark in (('sky', {'DIRECT'}, True), ('back', {'INDIRECT'}, False)):
        sun.hide_render = dark
        bpy.ops.object.bake(type='DIFFUSE', pass_filter=passes)
        c = np.empty(len(V) * 4, 'f4')
        me.attributes['lit'].data.foreach_get('color', c)
        total = total + c.reshape(-1, 4)[:, :3]
        print(name, total.mean(0), round(time.time() - T0, 1), flush=True)
    out = {k: total[a:b] for k, a, b in rows}
    np.savez_compressed(f'{W}/street-light.npz', **{k: v.astype('f2') for k, v in out.items()})

elif what == 'pack':
    from PIL import Image
    import heaven
    from scipy.spatial import cKDTree
    import street_axes as ax
    OUT = sys.argv[3]
    os.makedirs(OUT, exist_ok=True)
    L = np.load(f'{W}/street-light.npz')
    group = lambda n: ('ground' if n.startswith('ground-near') else 'land' if n.startswith('ground') else 'bridge' if n.startswith('bridge') else 'quay' if n.startswith(('quay', 'lamp')) else 'town' if n.startswith(('house', 'church')) else
                       'sleigh' if n.startswith('sleigh') else 'horse' if n.startswith('horse') else 'driver' if n.startswith('driver') else 'pushkin' if n.startswith(('set-pushkin', 'pushkin')) else n.split('-')[0])
    sets = {}
    for o in sorted(things, key=strand):
        n = o.name
        V, F = points(o), faces(o)
        N = normals(V, F)
        me = o.data
        if n == 'set-pushkin':                                                      # its cloth has no colour of its own: from the materials
            sys.path.append(os.path.join(HERE, '..'))
            import stuff
            mats = [m.name.split('.')[0] for m in me.materials]
            of = np.zeros(len(V), int)
            mi = np.empty(len(me.polygons), 'i4')
            me.polygons.foreach_get('material_index', mi)
            for p in range(len(me.polygons)):
                for v in me.polygons[p].vertices:
                    of[v] = mi[p]
            tab = np.array([(.62, .36, .27) if m == 'skin' else stuff.lin(stuff.CLOTH[m][0]) if m in stuff.CLOTH else (.02, .02, .02) for m in mats])
            C = tab[of]
            K = np.array([MATS.index('skin' if m == 'skin' else 'leather' if m in ('glove', 'boot') else 'cloth') for m in mats])[of]
        else:
            c = np.empty(len(V) * 4, 'f4')
            me.color_attributes['tint'].data.foreach_get('color', c)
            C = c.reshape(-1, 4)[:, :3].astype(float)
            m = me.materials[0].name.replace('s-', '').split('.')[0]
            K = np.full(len(V), MATS.index(m if m in MATS else 'hair'))
        if n in L:
            Q = L[n].astype(float)
        else:
            Q = None
        if n.startswith(('house', 'church')) and Q is not None:                     # corners buried in the next wall saw no sky: each takes the middle of its neighbours that look the same way
            T0_ = np.maximum(C0 := np.asarray(me_tint(o)), .02)
            E = Q / T0_
            key = np.round(N * 2).astype(int) @ np.array([25, 5, 1])
            for k in np.unique(key):
                w = np.where(key == k)[0]
                kk = min(40, len(w))
                ix = cKDTree(V[w] * [1, 1, 1.6]).query(V[w] * [1, 1, 1.6], k=kk)[1].reshape(len(w), -1)
                E[w] = np.quantile(E[w][ix], .62, axis=1)
            Q = E * T0_
        if strand(o):                                                               # every third hair, a little wider: he sits still and is not for long
            from scipy.sparse import coo_matrix
            from scipy.sparse.csgraph import connected_components
            _, lab = connected_components(coo_matrix((np.ones(F.size), (np.repeat(F[:, 0], 3), F.ravel())), shape=(len(V), len(V))), directed=False)
            keep = lab % 3 == 0
            mid = np.zeros((lab.max() + 1, 3))
            np.add.at(mid, lab, V)
            F = F[keep[F[:, 0]]]
            re_ = np.cumsum(keep) - 1
            V, N, C, K, F = V[keep], N[keep], C[keep], K[keep], re_[F]
            a_ = V[0::2][:len(V) // 2]
            if len(V) % 2 == 0:                                                      # rungs lie in pairs
                m_ = (V[0::2] + V[1::2]) / 2
                V[0::2], V[1::2] = m_ + (V[0::2] - m_) * 1.7, m_ + (V[1::2] - m_) * 1.7
        g = 'glass' if 'glass' in n else group(n)
        s = sets.setdefault(g, dict(V=[], F=[], N=[], C=[], K=[], Q=[], n=0))
        if Q is None and '-far-' in n or n in ('ground-street', 'ground-square'):  # half a verst off: the light of the open sky by the way each side looks, not reckoned in rays
            Q = C * np.array([.21, .29, .45]) * (.62 + .42 * N[:, 2:])
        if Q is None:
            Q = np.concatenate(sets['pushkin']['Q'])[cKDTree(np.concatenate(sets['pushkin']['V'])).query(V)[1]] if g == 'pushkin' and sets['pushkin']['Q'] else np.array([.17, .23, .33]) * (.8 + .3 * N[:, 2:])
        for k, v in (('V', V), ('F', F + s['n']), ('N', N), ('C', C), ('K', K), ('Q', Q)):
            s[k].append(v)
        s['n'] += len(V)
    own = np.load(f'{W}/own.npz')                                                  # he himself, for his shadow on the snow: the greatcoat, the boots, and over them a head in a forage cap
    from web import Web
    m = Web('cloth', 0x8d897f)
    for i in range(int(own['n'])):
        if len(own[f'V{i}']) > 40:
            F = own[f'F{i}']
            m.add(own[f'V{i}'] - [own['eye'][0], own['eye'][1], float(own['sole'])], F if F.shape[1] in (3, 4) else F.reshape(-1, 3))
    top = float(own['eye'][2] - own['sole'])
    m.ball((0, .02, top + .01), (.080, .098, .125), 14), m.rod((0, 0, top - .22), (0, .01, top - .05), .06, 8)
    m.lathe((0, .01, top + .055), [(.09, 0), (.094, .045), (.128, .085), (.124, .105), (0, .11)], 16)
    V, F, C = m.data()
    F = np.concatenate([F[:, [0, 1, 2]], F[:, [0, 2, 3]][F[:, 2] != F[:, 3]]])
    if ax.OWN_BACK:
        V = V * [-1, -1, 1]
    sets['me'] = dict(V=[V], F=[F], N=[normals(V, F)], C=[C], K=[np.full(len(V), 6)], Q=[np.full((len(V), 3), .1)], n=len(V))
    import passers
    for name, webs in passers.all_of(W).items():
        d = [w.data() for w in webs]
        V, C = np.concatenate([q[0] for q in d]), np.concatenate([q[2] for q in d])
        K = np.concatenate([np.full(len(q[0]), MATS.index(w.mat)) for w, q in zip(webs, d)])
        F, m = [], 0
        for q in d:
            f_ = q[1]
            F.append(np.concatenate([f_[:, [0, 1, 2]], f_[:, [0, 2, 3]][f_[:, 2] != f_[:, 3]]]) + m)
            m += len(q[0])
        F = np.concatenate(F)
        N = normals(V, F)
        sets['go-' + name] = dict(V=[V], F=[F], N=[N], C=[C], K=[K], Q=[np.array([.17, .23, .33]) * (.8 + .3 * N[:, 2:])], n=len(V), w=passers.swings(name, V))
    buf, at, parts = [], 0, []
    def put(a):
        global at
        b = np.ascontiguousarray(a).tobytes()
        b += b'\0' * (-len(b) % 4)
        buf.append(b)
        at += len(b)
        return at - len(b)
    page = lambda V: np.stack([V[:, 0], V[:, 2], -V[:, 1]], 1)
    TOP = float(np.quantile(np.concatenate([np.concatenate(s['Q']).max(1) for s in sets.values()]), .9995))
    for g, s in sets.items():
        V, F, N, C, K, Q = (np.concatenate(s[k]) for k in ('V', 'F', 'N', 'C', 'K', 'Q'))
        P = page(V)
        lo, hi = P.min(0), P.max(0)
        q = np.zeros((len(P), 4), 'u2')
        q[:, :3] = np.round((P - lo) / np.maximum(hi - lo, 1e-9) * 65535)
        q[:, 3] = K
        n = np.zeros((len(P), 4), 'i1')
        n[:, :3] = np.round(page(N) * 127)
        n[:, 3] = np.round(np.clip(s.get('w', ax.moves(g, V, K)), -1, 1) * 127)
        c = np.zeros((len(P), 4), 'u1')
        c[:, :3] = np.round(np.clip(C, 0, 1) ** (1 / 2.4) * 255)
        l = np.zeros((len(P), 4), 'u1')
        l[:, :3] = np.round(np.clip(Q / TOP, 0, 1) ** (1 / 2.4) * 255)
        wide = len(P) > 65535
        parts.append(dict(name=g, n=len(P), min=lo.round(5).tolist(), size=(hi - lo).round(5).tolist(), position=put(q), normal=put(n), colour=put(c), light=put(l), index=put(F.astype('u4' if wide else 'u2')), wide=wide, count=int(F.size)))
        print(g, len(P), F.size // 3)
    p = heaven.panorama(W, ax.SUN)[512 - 24:]                                       # from a little under the skyline up
    r = float(np.quantile(p, .9999))
    Image.fromarray((np.clip(p / r, 0, 1) ** (1 / 2.4) * 255 + .5).astype('u1')[::-1]).save(f'{OUT}/sky.webp', quality=99, method=6)
    json.dump(dict(gamma=2.4, light=TOP, sky=dict(range=r, low=-24 / 1024), sun=page(ax.SUN[None])[0].round(5).tolist(), parts=parts, eye=page(np.array(ax.EYE)[None])[0].tolist()), open(f'{OUT}/street.json', 'w'), separators=(',', ':'))
    raw = b''.join(buf)
    open(f'{OUT}/street.bin', 'wb').write(gzip.compress(raw, 9, mtime=0))
    print('street.bin', os.path.getsize(f'{OUT}/street.bin') // 1024, 'KB', at // 1024, 'KB raw', sum(p['count'] for p in parts) // 3, 'triangles', round(time.time() - T0, 1))
