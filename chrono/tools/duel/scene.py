"""python scene.py <work dir> <out.png> [w h spp] [cam …]: the whole place in Blender. build() is what bake.py takes; run alone it only takes a picture."""
import math
import os
import pickle
import sys
import time
import numpy as np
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
    """the coat as it fell, with its lining, collar, piping and buttons -> parts like a person's, already in the scene's metres"""
    d = np.load(f'{W}/greatcoat.npz')
    V, F, part, rest = d['V'].astype(float), d['F'].tolist(), d['part'], d['rest'].astype(float)
    c = rest[part == 0]
    mid = c[np.abs(c[:, 0]) < .1].mean(0)
    out = []
    for f in range(len(F)):                                     # every face outward on the standing coat
        q = F[f]
        n = np.cross(rest[q[2]] - rest[q[0]], rest[q[3 % len(q)]] - rest[q[1]])
        p = rest[q].mean(0)
        if part[q].max() == 1 and n[2] * 1. + n[0] * (p[0] - mid[0]) * 3 + n[1] * (p[1] - mid[1]) * 3 < 0:
            F[f] = q[::-1]
        if part[q].max() == 2 and n[0] * (p[0] - mid[0]) + n[1] * (p[1] - mid[1]) < 0:
            F[f] = q[::-1]
    solid = []
    def put(name, V, F, mat, smooth=1, scale=1., parts=None):
        solid.append(dict(name=f'greatcoat-{name}', V=V, F=F, mat=mat, uv=None, smooth=smooth, scale=scale))
    N = folk.normals(V, F)
    for name, k, mat in (('cloth', (0, 1), 'greatcoat'), ('collar', (2,), 'velvet')):
        f = [q for q in F if part[q].max() in k]
        v, g, u = folk.tidy(V, f)
        n = folk.normals(v, g)
        put(name, v + n * .0022, g, mat, 1, 2.2)
        put(name + '-lining', v - n * .0022, [q[::-1] for q in g], 'lining' if name == 'cloth' else mat, 1, 1.5)
        rim = cloth.loops_of(g)
        for i, r in enumerate(rim):
            if len(r) < 8:
                continue
            e = [r[j] for j in range(len(r))]
            ring = np.stack([v[e] + n[e] * .0026, v[e] - n[e] * .0026], 0)
            closed = r[0] in {b for q in g if r[-1] in q for b in q}
            put(f'{name}-rim{i}', *folk.grid(ring, closed), mat, 0, 1.4)
    # piping along the collar's upper edge
    col = [q for q in F if part[q].max() == 2]
    v, g, u = folk.tidy(V, col)
    r = max(cloth.loops_of(g), key=len)
    zz = rest[u][r][:, 2]
    top = [k for k, z in zip(r, zz) if z > np.quantile(zz, .52)]
    P = v[top]
    seg = np.where(np.linalg.norm(np.diff(P, axis=0), axis=1) > .05)[0]
    P = max(np.split(P, seg + 1), key=len)
    put('piping', *place.tube(P, .0026, 6), 'piping', 1, 1.)
    # buttons down his right… the left front, as it is worn; and the two that hold the half-belt
    carry = folk.Carry(rest[part == 0] if False else rest, V, F)
    front = rest[(part == 0)]
    zt = front[:, 2].max()
    for k in range(6):
        z = zt - .09 - .118 * k
        s = front[(np.abs(front[:, 2] - z) < .03) & (front[:, 1] < mid[1]) & (front[:, 0] > 0)]
        q = s[np.argmin(s[:, 0])] + [.022, 0, 0]
        i = np.argmin(np.linalg.norm(rest - q, axis=1) + 9 * (part != 0))
        p, n = V[i] + N[i] * .003, N[i]
        a = np.cross(n, [.3, .2, .9])
        a /= np.linalg.norm(a)
        b = np.cross(n, a)
        t = np.arange(18) * math.tau / 18
        rows = [p + n * zz + (np.cos(t)[:, None] * a + np.sin(t)[:, None] * b) * .0125 * kk for kk, zz in ((.7, -.002), (1., .001), (.96, .0045), (.6, .0068), (.05, .0075))]
        put(f'b{k}', *folk.grid(np.array(rows), True), 'silver', 1, 2.)
    return solid, V


def second(solid, V):
    """d'Archiac's own overcoat at the far mark: another colour, another fold, thrown the other way"""
    a = math.radians(-62)
    at = G.WAY[0] + G.D * 10.2 + G.N * .78
    c, s = math.cos(a), math.sin(a)
    def f(P):
        q = (P[:, :2] - G.COAT) * [-1, 1]
        w = np.stack([q[:, 0] * c - q[:, 1] * s, q[:, 0] * s + q[:, 1] * c], 1) + at
        z = P[:, 2] - G.height(P[:, 0], P[:, 1], False) + np.maximum(G.height(w[:, 0], w[:, 1], False), 0 * w[:, 0] - .25)
        return np.concatenate([w, z[:, None]], 1)
    out = []
    for q in solid:
        if 'button' in q['name'] or q['name'].split('-')[1][0] == 'b' or 'piping' in q['name']:
            continue
        out.append(dict(q, name='second-' + q['name'], V=f(q['V']), F=[g[::-1] for g in q['F']], mat={'greatcoat': 'browncloth', 'velvet': 'velvet', 'lining': 'lining'}[q['mat']], scale=.35, smooth=0))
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
    X, Y, Z = place.grids(snow)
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
    out = dict(solid=solid, ribbon=ribbon, ground=(X, Y, Z), trees=trees, far=far, neck=neck)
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
    ob = {'ground': mesh_np('ground', np.stack([X, Y, Z], -1).reshape(-1, 3), np.stack([i, i + 1, i + m + 1, i + m], 1), stuff.get('snow')), 'solid': [], 'ribbon': []}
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
        dark = (G.noise(v[:, 2] * 5.5 + v[:, 0] * 9, v[:, 1] * 9 + 3, 5) + .45 * G.noise(v[:, 2] * 21, v[:, 0] * 17, 6) > .42)[:, None]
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
