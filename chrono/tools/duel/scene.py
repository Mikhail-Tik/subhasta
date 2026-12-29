"""python scene.py <work dir> <out.png> [w h spp] [cam …]: the whole place in Blender. build() is what bake.py takes; run alone it only takes a picture."""
import math
import os
import pickle
import sys
import time
import numpy as np
from scipy.ndimage import zoom
import bpy
from mathutils import Vector
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cloth
import ground as G
import people as folk
import place
import sky
import stuff
import wood


def greatcoat(W):
    """the coat as it fell, piece on piece, with its lining, collar, piping and buttons -> parts like a person's, already in the scene's metres"""
    d = np.load(f'{W}/greatcoat.npz')
    solid, everything = [], []
    def put(name, V, F, mat, smooth=1, scale=1.):
        solid.append(dict(name=f'greatcoat-{name}', V=np.asarray(V, float), F=[list(map(int, q)) for q in F], mat=mat, uv=None, smooth=smooth, scale=scale))
    P, N = {}, {}
    for i in range(int(d['n'])):
        name, V, F, mat, up, (r, c) = str(d[f'name{i}']), d[f'V{i}'].astype(float), d[f'F{i}'], str(d[f'mat{i}']), str(d[f'up{i}']), d[f'shape{i}']
        n = folk.normals(V, F)
        if n[:max(1, r // 4) * c, 2].mean() < 0:
            F, n = F[:, ::-1], -n
        everything.append(zoom(V.reshape(r, c, 3), (3, 3, 1), order=1).reshape(-1, 3))      # close enough together for the snow to feel the edge
        P[name], N[name] = V.reshape(r, c, 3), n.reshape(r, c, 3)
        outer, inner_ = (mat, 'lining' if mat == 'greatcoat' else mat) if up == 'outer' else ('lining', mat)
        put(name, V + n * .0022, F, outer, 1, 2.2)
        if name.startswith('front'):
            put(name + '-under', V - n * .0022, F[:, ::-1], inner_, 1, 1.4 if name.startswith('front') else .5)
        g = np.arange(r * c).reshape(r, c)
        edge = np.concatenate([g[0], g[1:, -1], g[-1, -2::-1], g[-2:0:-1, 0]])
        put(name + '-rim', *folk.grid(np.stack([V[edge] + n[edge] * .0026, V[edge] - n[edge] * .0026]), True), mat, 0, 1.)
        if name.startswith('sleeve'):
            k = P[name][-8:-1] + N[name][-8:-1] * .0062
            put(name + '-cuff', *folk.grid(k), 'greatcoat', 1, 1.6)
            put(name + '-piping', *place.tube(k[0], .0022, 6), 'piping', 1, 1.)
        if name == 'collar':
            put('piping', *place.tube(np.concatenate([P[name][1:, 0], P[name][-1], P[name][:0:-1, -1]]), .0026, 6), 'piping', 1, 1.)
    # six white buttons down the right front, the last under the open skirt; two on the cape's edge and collar are hooks and are not seen
    f, n = P['front-r'], N['front-r']
    rows = f.shape[0]
    for k in range(6):
        i = int(rows * (.055 + .092 * k))
        p, m = f[i, -4], n[i, -4]
        p = p + m * .003
        a = np.cross(m, [.3, .2, .9])
        a /= np.linalg.norm(a)
        b = np.cross(m, a)
        t = np.arange(18) * math.tau / 18
        ring = [p + m * zz + (np.cos(t)[:, None] * a + np.sin(t)[:, None] * b) * .0125 * kk for kk, zz in ((.7, -.002), (1., .001), (.96, .0045), (.6, .0068), (.05, .0075))]
        put(f'b{k}', *folk.grid(np.array(ring), True), 'silver', 1, 2.)
    return solid, np.concatenate(everything)


def second(solid, V):
    """d'Archiac's own overcoat at the far mark: another colour, another fold, thrown the other way"""
    a = math.radians(-62)
    at = G.WAY[0] + G.D * 10.2 + G.N * .78
    c, s = math.cos(a), math.sin(a)
    def f(P):
        q = (P[:, :2] - G.COAT) * [-1, 1]
        w = np.stack([q[:, 0] * c - q[:, 1] * s, q[:, 0] * s + q[:, 1] * c], 1) + at
        z = np.clip(P[:, 2] - G.height(P[:, 0], P[:, 1], False), .004, .15) + G.drifts(w[:, 0], w[:, 1]) - .035
        return np.concatenate([w, z[:, None]], 1)
    def calm(V, F, n=5):
        A = np.array([[a, b] for f in F for a, b in zip(f, f[1:] + f[:1])])
        A = np.concatenate([A, A[:, ::-1]])
        k = np.bincount(A[:, 0], minlength=len(V))[:, None]
        for _ in range(n):
            s = np.stack([np.bincount(A[:, 0], V[A[:, 1], j], len(V)) for j in range(3)], 1) / np.maximum(k, 1)
            V = np.where(k > 0, V * [.7, .7, .35] + s * [.3, .3, .65], V)
        return V
    out = []
    for q in solid:
        part = q['name'].split('-')[1]
        if (part[0] == 'b' and part != 'back') or 'piping' in q['name'] or q['name'].endswith(('-under', '-rim')) and not part == 'front':
            continue
        out.append(dict(q, name='second-' + q['name'], V=calm(f(q['V']), q['F']), F=[g[::-1] for g in q['F']], mat={'greatcoat': 'browncloth', 'velvet': 'velvet', 'lining': 'lining'}[q['mat']], scale=.35, smooth=0))
    return out, f(V)


def data(W, cache=True):
    fn = f'{W}/place.pkl'
    if cache and os.path.exists(fn):
        return pickle.load(open(fn, 'rb'))
    t = time.time()
    P = {}
    for who, make in folk.ALL.items():
        p = make(W)
        P[who] = p
    coat, CV = greatcoat(W)
    two, CV2 = second(coat, CV)
    snow = place.Snow(P, [CV, CV2])
    print('men and coats', round(time.time() - t, 1), flush=True)
    solid, ribbon = [], []
    for who, p in P.items():
        for s in p.solid:
            solid.append({**s, 'V': snow.world(who, s['V']), 'who': who})
        for s in p.ribbon:
            ribbon.append({**s, 'V': snow.world(who, s['V']), 'who': who})
    solid += [{**s, 'who': 'greatcoat'} for s in coat] + [{**s, 'who': 'second'} for s in two]
    X, Y, Z = place.grids(snow)                                       # with everything lying in it
    Zway = place.grids(place.Snow(P, [CV2]))[2]                       # trodden, before the viewer's coat
    Zbare = place.grids(place.Snow(P, [CV2], way=False))[2]           # as they found it
    print('snow', X.shape, round(time.time() - t, 1), flush=True)
    trees = []
    for k in wood.layout():
        g = wood.grow(k[0], k[1], k[4], k[5])
        r = np.random.default_rng(k[1])
        z = float(snow(np.array([[k[2]]]), np.array([[k[3]]]))[0, 0])
        g['V'] = g['V'] @ place.turn(r.uniform(0, 6.28)).T + [k[2], k[3], z]
        g['at'], g['kind'], g['seed'] = (k[2], k[3], z), k[0], k[1]
        g['N'] = folk.normals(g['V'], g['F'])
        trees.append(g)
    far = place.road(snow)
    neck = {who: dict(at=snow.world(who, p.m.O['neck02'][None])[0], eyes=snow.world(who, p.Hd(p.mid)[None])[0], a=snow.at[who][2], t=snow.at[who][0]) for who, p in P.items()}
    import rig
    walker = {w: rig.of(P[w], lambda V, w=w: snow.world(w, V)) for w in ('dantes', 'darchiac')}
    out = dict(rig=walker, solid=solid, ribbon=ribbon, ground=(X, Y, Z), way=Zway, bare=Zbare, trees=trees, far=far, neck=neck)
    pickle.dump(out, open(fn, 'wb'))
    print('all', round(time.time() - t, 1), flush=True)
    return out


def frond_material():
    m = bpy.data.materials.new('needles')
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']
    s = wood.needle_sheet()
    im = bpy.data.images.new('needles', s.shape[1], s.shape[0], alpha=True, float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(s.astype('f4').ravel())
    i = N.new('ShaderNodeTexImage')
    i.image = im
    a = N.new('ShaderNodeAttribute')
    a.attribute_name = 'tint'                                   # r: snow
    sep = N.new('ShaderNodeSeparateColor')
    L.new(i.outputs[0], sep.inputs[0])
    sp = N.new('ShaderNodeSeparateColor')
    L.new(a.outputs['Color'], sp.inputs[0])
    k = N.new('ShaderNodeMath')
    k.operation = 'MULTIPLY'
    L.new(sep.outputs[1], k.inputs[0])
    L.new(sp.outputs[0], k.inputs[1])
    r = N.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .16, .34
    L.new(k.outputs[0], r.inputs[0])
    x = N.new('ShaderNodeMix')
    x.data_type = 'RGBA'
    x.inputs['A'].default_value, x.inputs['B'].default_value = (.022, .040, .024, 1), (.80, .85, .92, 1)
    L.new(r.outputs[0], x.inputs['Factor'])
    L.new(x.outputs['Result'], b.inputs['Base Color'])
    b.inputs['Roughness'].default_value = .8
    L.new(i.outputs[1], b.inputs['Alpha'])
    return m


def mesh_np(name, V, F, mat):
    F = np.asarray(F, 'i4')
    me = bpy.data.meshes.new(name)
    me.vertices.add(len(V))
    me.vertices.foreach_set('co', np.asarray(V, 'f4').ravel())
    me.loops.add(F.size)
    me.loops.foreach_set('vertex_index', F.ravel())
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.arange(0, F.size, F.shape[1], dtype='i4'))
    me.update(calc_edges=True)
    me.shade_smooth()
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    if mat:
        me.materials.append(mat)
    return o


def build(W, trees=True, cache=True, far=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    stuff._made.clear()
    d = data(W, cache)
    X, Y, Z = d['ground']
    n, m = X.shape
    i = (np.arange(n - 1)[:, None] * m + np.arange(m - 1)).ravel()
    quads = np.stack([i, i + 1, i + m + 1, i + m], 1)
    ob = {**{k: mesh_np(k, np.stack([X, Y, d[k]], -1).reshape(-1, 3), quads, stuff.get('snow')) for k in ('way', 'bare')}, 'ground': mesh_np('ground', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + m + 1, i + m], 1), stuff.get('snow')), 'solid': [], 'ribbon': []}
    for s in d['solid']:
        o = cloth.new(s['name'], s['V'], s['F'])
        o.data.materials.append(stuff.get(s['mat']))
        if s['uv'] is not None:
            u = o.data.uv_layers.new(name='art')
            u.data.foreach_set('uv', np.array(s['uv'], 'f4').ravel())
            stuff.tint(o, s['tint'])
        if s['smooth']:
            q = o.modifiers.new('s', 'SUBSURF')
            q.levels = q.render_levels = s['smooth']
        o['who'], o['scale_'] = s['who'], s['scale']
        ob['solid'].append(o)
    for s in d['ribbon']:
        o = mesh_np(s['name'], s['V'], s['F'], stuff.get('shade'))
        stuff.tint(o, s['C'])
        ob['ribbon'].append(o)
    if trees:
        fm, sh = frond_material(), stuff.get('shade')
        for g in d['trees']:
            card = g['card'][g['F'][:, 0]] > .5
            for part, F, mat in (('f', g['F'][card], fm), ('b', g['F'][~card], sh)):
                if not len(F):
                    continue
                o = mesh_np(f"tree{g['seed']}{part}", g['V'], F, mat)
                if part == 'f':
                    u = o.data.uv_layers.new(name='art')
                    u.data.foreach_set('uv', g['UV'][F.ravel()].astype('f4').ravel())
                    stuff.tint(o, np.repeat(g['snow'][:, None], 3, 1))
                else:
                    stuff.tint(o, bark(g))
    if far:
        for k, (s, V, F) in enumerate(d['far']):
            o = cloth.new(f'far{k}', V, F)
            o.data.materials.append(stuff.get('shade'))
            stuff.tint(o, np.broadcast_to(place.SHADES[s], (len(V), 3)))
    sky.world()
    return d, ob


def bark(g):
    s = np.clip(g['snow'], 0, 1)[:, None]
    r = np.random.default_rng(g['seed'])
    if g['kind'] == 'birch':
        white = (g['core'] > 1.9)[:, None]
        v = g['V']
        dark = (G.noise(v[:, 2] * 13, np.arctan2(g['N'][:, 1], g['N'][:, 0]) * 1.1, 5) + .5 * G.noise(v[:, 2] * 4, v[:, 0] * 9, 6) > .48)[:, None]            # short lying strokes
        C = np.where(white, np.where(dark, .035, np.array([.50, .47, .44])), np.array([.050, .030, .026]))
    elif g['kind'] == 'bush':
        C = np.array([.060, .036, .028]) * r.uniform(.7, 1.2) * np.ones((len(s), 1))
    else:
        C = np.array([.060, .044, .036]) * np.ones((len(s), 1))
    return C * (1 - s) + np.array([.80, .85, .92]) * s


def camera(eye=place.EYE, az=0., pitch=-1.2, fov=54.):
    cam = bpy.data.cameras.new('c')
    o = bpy.data.objects.new('c', cam)
    bpy.context.scene.collection.objects.link(o)
    bpy.context.scene.camera = o
    o.location = eye
    o.rotation_euler = (math.radians(90 + pitch), 0, math.radians(-az))
    cam.sensor_fit, cam.angle, cam.clip_end = 'VERTICAL', math.radians(fov), 900
    return o


def shoot(out, w=1280, h=720, spp=24, exposure=-.4):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples, sc.cycles.use_denoising = spp, True
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform, sc.view_settings.exposure = 'Standard', exposure
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)


if __name__ == '__main__':
    W, out = sys.argv[1:3]
    w, h, spp = (int(x) for x in (sys.argv[3:6] or (1280, 720, 24)))
    build(W, cache='fresh' not in sys.argv)
    k = [float(x) for x in sys.argv[6:] if x.replace('.', '').replace('-', '').isdigit()]
    if len(k) >= 6:
        camera(k[:3], k[3], k[4], k[5])
    else:
        camera()
    shoot(out, w, h, spp)
