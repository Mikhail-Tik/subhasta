"""The light of the dusk laid into the things, by Cycles.
  python bake.py <work> sets                       join, unwrap, <work>/bake.blend, <work>/geo-<set>.npz
  python bake.py <work> light <set> [spp]          the set's colour and light together: <work>/light-<set>.npy (linear, row 0 at v = 0)
  python bake.py <work> points <first|…> [spp]     hair, fur, trees, the far road: light at every point: <work>/points-<group>.npz
  python bake.py <work> far                        pictures of trees for the wood on the skyline: <work>/far.npy"""
import math
import os
import sys
import time
import numpy as np
import bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cloth
import scene
import sky
import stuff
import wood
from ground import sm

W, what = sys.argv[1:3]
SIZE = {'pushkin': 3072, 'greatcoat': 3072, 'dantes': 3072, 'darchiac': 3072, 'second': 512, 'ground': 2048, 'way': 3072, 'bare': 2048}
Q = float(os.environ.get('Q', 1))                              # a quick look: Q=.5
SIZE = {k: int(v * Q) for k, v in SIZE.items()}
T0 = time.time()
say = lambda *a: print(*a, round(time.time() - T0, 1), flush=True)


def cycles(spp):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.samples, sc.cycles.use_adaptive_sampling = spp, False
    sc.cycles.max_bounces, sc.cycles.diffuse_bounces = 5, 4
    return sc


def only(o):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o


from rig import PARTS
PIECES = ['back', 'sleeve-l', 'sleeve-r', 'front-r', 'front-l', 'cape-r', 'cape-l', 'collar']                            # of the greatcoat, as greatcoat.py cuts them
HEAD = ('hat', 'ribbon', 'band', 'cap', 'peak', 'brows', 'lashes', 'curls', 'whiskers', 'hair', 'eye')


def motion(name, V, d, who):
    """+ goes with the head, - flutters with the skirts of the coat; -1…1"""
    if who not in d['neck']:
        return np.zeros(len(V))
    n = d['neck'][who]
    part = name.split('-')[1]
    if part in HEAD:
        return np.ones(len(V))
    if part == 'face':
        return sm(n['at'][2] - .035, n['at'][2] + .055, V[:, 2])
    if part in ('coat', 'edge', 'cape', 'hem', 'fur', 'bear') and who != 'pushkin':
        top = n['at'][2] - (.62 if part != 'cape' else .10)
        return -sm(top, top - (.62 if part != 'cape' else .34), V[:, 2])
    return np.zeros(len(V))


if what == 'sets':
    d, ob = scene.build(W, cache='fresh' not in sys.argv)
    say('built')
    deps = bpy.context.evaluated_depsgraph_get()
    sets = {who: [o for o in ob['solid'] if o['who'] == who] for who in ('pushkin', 'greatcoat', 'dantes', 'darchiac', 'second')}
    ground = ob['ground'].name
    for who, members in sets.items():
        for o in members:
            if who == 'darchiac' and o.name.split('-')[1] in ('trousers', 'gloves', 'boots'):
                o.modifiers.clear()
            only(o)
            for m in list(o.modifiers):
                bpy.ops.object.modifier_apply(modifier=m.name)
            part = o.name.split('-')[1]
            keep = {'coat': .36, 'cape': .5, 'trousers': .3, 'boots': .5, 'fur': .5, 'hem': .5, 'face': 1 if who == 'pushkin' else .55}.get(part, 1) if who in d['neck'] else .42 if who == 'greatcoat' and len(o.data.polygons) > 3000 else 1
            if keep < 1:
                q = o.modifiers.new('fewer', 'DECIMATE')                # flat cloth needs few faces, folds keep theirs
                q.ratio = keep
                bpy.ops.object.modifier_apply(modifier=q.name)
            me = o.data
            V = cloth.coords(o)
            a = me.attributes.new('part', 'FLOAT', 'POINT')
            if who in d['neck']:
                name = 'b' if part[0] == 'b' and part[1:].isdigit() else part
                kind = PARTS.index(name) if who != 'pushkin' or name in PARTS else PARTS.index('coat')
            else:
                full = o.name.split('-', 1)[1].split('.')[0]
                kind = next((i for i, q in enumerate(PIECES) if full.startswith(q)), 7 if full == 'piping' else 3) if who == 'greatcoat' else 0
            a.data.foreach_set('value', np.full(len(V), float(kind), 'f4'))
            a = me.attributes.new('move', 'FLOAT', 'POINT')
            a.data.foreach_set('value', motion(o.name, V, d, who).astype('f4'))
            u = me.uv_layers.new(name='bake')
            me.uv_layers.active = u
            bpy.ops.object.mode_set(mode='EDIT')
            bpy.ops.mesh.select_all(action='SELECT')
            if o.name.endswith('-face'):
                pass
            else:
                bpy.ops.uv.smart_project(angle_limit=math.radians(70), island_margin=.0, scale_to_bounds=False, correct_aspect=False)
            bpy.ops.object.mode_set(mode='OBJECT')
            me = o.data
            u = me.uv_layers['bake']
            L = np.empty(len(me.loops) * 2, 'f4')
            (me.uv_layers['art'] if o.name.endswith('-face') else u).data.foreach_get('uv', L)
            L = L.reshape(-1, 2)
            # the same number of points of the picture to a metre everywhere, times what the thing deserves
            vi = np.empty(len(me.loops), 'i4')
            me.loops.foreach_get('vertex_index', vi)
            area = uvarea = 0.
            for p in me.polygons:
                q = L[p.loop_start:p.loop_start + p.loop_total]
                uvarea += abs(np.sum(q[:, 0] * np.roll(q[:, 1], -1) - np.roll(q[:, 0], -1) * q[:, 1])) / 2
                area += p.area
            L = L * math.sqrt(area / max(uvarea, 1e-12)) * o['scale_']
            u.data.foreach_set('uv', L.ravel())
            if 'art' not in me.uv_layers:
                me.uv_layers.new(name='art')
            if 'tint' not in me.color_attributes:
                stuff.tint(o, np.ones((len(V), 3)))
        bpy.ops.object.select_all(action='DESELECT')
        for o in members:
            o.select_set(True)
            o.data.uv_layers.active = o.data.uv_layers['bake']
        bpy.context.view_layer.objects.active = members[0]
        bpy.ops.object.join()
        o = bpy.context.object
        o.name = 'set-' + who
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.select_all(action='SELECT')
        bpy.ops.uv.select_all(action='SELECT')
        bpy.ops.uv.pack_islands(margin=2.5 / SIZE[who], margin_method='FRACTION', rotate=True, scale=True, shape_method='AABB')
        bpy.ops.object.mode_set(mode='OBJECT')
        me = o.data
        me.calc_loop_triangles()
        n = len(me.loops)
        vi, uv, no = np.empty(n, 'i4'), np.empty(n * 2, 'f4'), np.empty(n * 3, 'f4')
        me.loops.foreach_get('vertex_index', vi)
        me.uv_layers['bake'].data.foreach_get('uv', uv)
        me.corner_normals.foreach_get('vector', no)
        tri = np.empty(len(me.loop_triangles) * 3, 'i4')
        me.loop_triangles.foreach_get('loops', tri)
        mv = np.empty(len(me.vertices), 'f4')
        me.attributes['move'].data.foreach_get('value', mv)
        pt = np.empty(len(me.vertices), 'f4')
        me.attributes['part'].data.foreach_get('value', pt)
        V = cloth.coords(o)
        key = np.concatenate([vi[:, None], np.round(uv.reshape(-1, 2) * 65535).astype(int)], 1)
        _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
        inv = inv.ravel()
        no = no.reshape(-1, 3)
        N = np.zeros((len(first), 3))
        np.add.at(N, inv, no)
        N /= np.linalg.norm(N, axis=1)[:, None] + 1e-9
        np.savez_compressed(f'{W}/geo-{who}.npz', V=V[vi[first]], N=N, UV=uv.reshape(-1, 2)[first], F=inv[tri].reshape(-1, 3), M=mv[vi[first]], K=np.round(pt[vi[first]]).astype('u1'))
        say(who, len(first), 'points', len(tri) // 3, 'tris')
    X, Y, Z = d['ground']
    n, m = X.shape
    for g, name in [(bpy.data.objects[ground], 'set-ground'), (bpy.data.objects['way'], 'set-way'), (bpy.data.objects['bare'], 'set-bare')]:
        u = g.data.uv_layers.new(name='bake')
        vi = np.empty(len(g.data.loops), 'i4')
        g.data.loops.foreach_get('vertex_index', vi)
        u.data.foreach_set('uv', (np.stack([(vi % m + .5) / m, (vi // m + .5) / n], 1)).astype('f4').ravel())
        g.name = name
        g.hide_render = name != 'set-ground'
    np.savez_compressed(f'{W}/geo-ground.npz', X=X[0], Y=Y[:, 0], Z=Z.astype('f4'), way=d['way'].astype('f4'), bare=d['bare'].astype('f4'))
    for im in bpy.data.images:
        if im.name.split('.')[0] in ('sky', 'needles'):
            im.pack()                                                # pictures made here live only in memory
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/bake.blend')
    say('saved')

elif what == 'light':
    who, spp = sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 48
    bpy.ops.wm.open_mainfile(filepath=f'{W}/bake.blend')
    sc = cycles(spp)
    o = bpy.data.objects['set-' + who]
    if who in ('ground', 'way', 'bare'):                              # those who walk: their shade on the snow is the page's
        for q in bpy.data.objects:
            if q.name.startswith(('set-dantes', 'dantes-', 'set-darchiac', 'darchiac-')) or who != 'ground' and q.name.startswith('set-greatcoat'):
                q.hide_render = True
            if q.name in ('set-ground', 'set-way', 'set-bare'):
                q.hide_render = q.name != 'set-' + who
    s = SIZE[who]
    im = bpy.data.images.new('light', s, s, float_buffer=True, is_data=True)
    for sl in o.material_slots:
        t = sl.material.node_tree
        n = t.nodes.new('ShaderNodeTexImage')
        n.image = im
        t.nodes.active = n
    only(o)
    o.data.uv_layers.active = o.data.uv_layers['bake']
    sc.render.bake.margin, sc.render.bake.margin_type = 8, 'EXTEND'
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, uv_layer='bake')
    a = np.empty(s * s * 4, 'f4')
    im.pixels.foreach_get(a)
    a = a.reshape(s, s, 4)[:, :, :3]
    np.save(f'{W}/light-{who}.npy', a.astype('f2'))
    say(who, 'baked', a.mean((0, 1)))

elif what == 'points':
    group, spp = sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 24
    bpy.ops.wm.open_mainfile(filepath=f'{W}/bake.blend')
    sc = cycles(spp)
    # a needle card is half air: what it shows through is reckoned as half, and the light is taken without its colour
    m = bpy.data.materials['needles']
    b = m.node_tree.nodes['Principled BSDF']
    for l in list(b.inputs['Alpha'].links):
        m.node_tree.links.remove(l)
    b.inputs['Alpha'].default_value = .55
    pick = [o for o in bpy.data.objects if o.type == 'MESH' and (o.name.startswith(('tree', 'far')) if group == 'wood' else o.name.split('-')[0] == group and not o.name.startswith('set-'))]
    # everything of one kind is laid in one web first: the tree of rays is then built once, not two hundred times
    out = {}
    sc.render.bake.target = 'VERTEX_COLORS'
    kinds = {}
    for o in pick:
        kinds.setdefault(o.name.startswith('tree') and o.name.endswith('f'), []).append(o)
    for needles, some in kinds.items():
        V, F, C, n, names = [], [], [], 0, []
        for o in some:
            me = o.data
            v = cloth.coords(o)
            me.calc_loop_triangles()
            f = np.empty(len(me.loop_triangles) * 3, 'i4')
            me.loop_triangles.foreach_get('vertices', f)
            c = np.empty(len(v) * 4, 'f4')
            me.color_attributes['tint'].data.foreach_get('color', c)
            V.append(v), F.append(f.reshape(-1, 3) + n), C.append(c.reshape(-1, 4)[:, :3]), names.append((o.name, n, n + len(v)))
            n += len(v)
        mat = some[0].data.materials[0]
        for o in some:
            bpy.data.objects.remove(o)
        o = scene.mesh_np('all', np.concatenate(V), np.concatenate(F), mat)
        stuff.tint(o, np.concatenate(C))
        only(o)
        c = o.data.color_attributes.new('lit', 'FLOAT_COLOR', 'POINT')
        o.data.color_attributes.active_color = c
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'} if needles else {'DIRECT', 'INDIRECT', 'COLOR'})
        q = np.empty(n * 4, 'f4')
        c.data.foreach_get('color', q)
        q = q.reshape(-1, 4)[:, :3].astype('f2')
        for name, i, j in names:
            out[name] = q[i:j]
        say('needles' if needles else 'bare', n)
    np.savez_compressed(f'{W}/points-{group}.npz', **out)
    say(group, len(out), 'things', {k: v.mean().round(3) for k, v in list(out.items())[:6]})

elif what == 'far':
    bpy.ops.wm.read_factory_settings(use_empty=True)
    stuff._made.clear()
    fm, sh = scene.frond_material(), stuff.get('shade')
    kinds = [('spruce', 501, 9., .5), ('spruce', 502, 7.4, .5), ('pine', 503, 10.5, .5), ('spruce', 504, 6.0, .5), ('spruce', 505, 8.6, .5), ('birch', 506, 9.0, 0), ('pine', 507, 11.5, .5), ('bush', 508, 3.2, 0)]
    for i, (k, s, h, q) in enumerate(kinds):
        g = wood.grow(k, s, h, q)
        g['kind'], g['seed'] = k, s
        g['V'] = g['V'] + [i * 14, 0, 0]
        card = g['card'][g['F'][:, 0]] > .5
        for part, F, mat in (('f', g['F'][card], fm), ('b', g['F'][~card], sh)):
            if len(F):
                o = scene.mesh_np(f't{i}{part}', g['V'], F, mat)
                if part == 'f':
                    u = o.data.uv_layers.new(name='art')
                    u.data.foreach_set('uv', g['UV'][F.ravel()].astype('f4').ravel())
                    stuff.tint(o, np.repeat(g['snow'][:, None], 3, 1))
                else:
                    stuff.tint(o, scene.bark(g))
    sky.world()
    sc = cycles(24)
    sc.cycles.use_denoising = True
    sc.render.film_transparent = True
    sc.view_settings.view_transform = 'Raw'
    sc.render.image_settings.file_format = 'OPEN_EXR'
    sc.render.image_settings.color_mode = 'RGBA'
    cam = bpy.data.cameras.new('c')
    c = bpy.data.objects.new('c', cam)
    sc.collection.objects.link(c)
    sc.camera = c
    cam.type, cam.clip_end = 'ORTHO', 99
    c.rotation_euler = (math.radians(90), 0, 0)
    sc.render.resolution_x, sc.render.resolution_y = 256, 512
    out = []
    for i, (k, s, h, q) in enumerate(kinds):
        cam.ortho_scale = h * 1.04
        c.location = (i * 14, -30, h * .52 - .05)
        sc.render.filepath = f'{W}/far{i}.exr'
        bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(sc.render.filepath)
        a = np.empty(256 * 512 * 4, 'f4')
        im.pixels.foreach_get(a)
        out.append(a.reshape(512, 256, 4))
    np.save(f'{W}/far.npy', np.concatenate(out, 1).astype('f2'))
    say('far')
