"""Light and colour of the bench into maps, shapes into one file. After: python bench.py <work dir> save

  python bake.py <work dir> atlas           unwrap, group, write bench.bin / bench.json and atlas.blend
  python bake.py <work dir> map <name> [samples]   colour | rough | day | fire | probe

Every solid thing goes into one atlas, the nearer the eye the finer. `day` and `fire` are the light alone (no colour), so the page
can let the fire breathe apart from the window. Glass and coals carry no map: the page draws them."""
import json
import math
import os
import sys
import time
import bpy
import numpy as np
from mathutils import Vector

W, step = sys.argv[1], sys.argv[2]
SIZE = {'colour': 4096, 'rough': 2048, 'day': 2048, 'fire': 2048}


def triangles(o):
    return sum(len(p.vertices) - 2 for p in o.data.polygons)


def mid(o):
    return sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8


def grain_of(mat):
    """what the page draws finer than the map can hold (finish.ts): wood along x, y, z; cloth; stone and clay; paper"""
    return {'oakX': 1, 'walnut': 1, 'plankX': 1, 'pine': 2, 'plank': 2, 'oakY': 2, 'oak': 3, 'plankZ': 3, 'pineZ': 3, 'lawn': 4, 'linen': 4,
            'plaster': 5, 'clay': 5, 'sooty': 5, 'brick': 5, 'floor': 5, 'stone': 5, 'white': 6, 'leaf-l': 6, 'leaf-r': 6, 'note': 6, 'leather': 7, 'skin': 8}.get(mat, 0)


def group_of(o):
    n = o.name.split('.')[0]
    x = sum((o.matrix_world @ Vector(c)).x for c in o.bound_box) / 8
    z = max((o.matrix_world @ Vector(c)).z for c in o.bound_box)
    if n == 'weight' and o.get('held'):
        return 'left'
    if o.get('swing'):
        return 'beam'
    if n in ('pan', 'cord', 'ring', 'calx', 'calxgrain', 'dish', 'weight') and z > .84 and x < .2 and o.users_collection[0].name != 'live':
        c = [(o.matrix_world @ Vector(c)) for c in o.bound_box]
        if min(p.z for p in c) > .80 and abs(x + .06) > .08 and o.get('held') is None:
            return 'panL' if x < -.06 else 'panR'
    if n in ('handL', 'tweezers') or o.get('held') == 'L':
        return 'left'
    if n in ('handR', 'tongs') or o.get('held') == 'R' or n == 'hot':
        return 'right'
    if n in ('sleeve', 'band', 'stitch', 'button'):
        return 'left' if x < 0 else 'right'
    return 'still'


if step == 'atlas':
    bpy.ops.wm.open_mainfile(filepath=f'{W}/bench.blend')
    sc = bpy.context.scene
    eye = sc.camera.location.copy()
    close = Vector((.02, .14, 1.17))       # the step to the scales (index.ts LOOKS.scales)
    sets, out = {}, []
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or not o.data.polygons:
            continue
        kind = o.users_collection[0].name
        mat = o.data.materials[0].name if o.data.materials else ''
        kind = {'metal': 'metal', 'glass': 'glass', 'sheet': 'sheet', 'fire': 'fire', 'yard': 'yard'}.get(kind, 'solid')
        c = sum((o.matrix_world @ Vector(c) for c in o.bound_box), Vector()) / 8
        g = group_of(o)
        # what the eye can never see from the chair goes
        if kind in ('solid', 'metal'):
            m, mw = o.data, o.matrix_world
            import bmesh
            bm = bmesh.new()
            bm.from_mesh(m)
            bm.transform(mw)
            bm.normal_update()
            box = [eye + Vector(d) for d in ((0, 0, 0), (-.35, 0, 0), (.35, 0, 0), (0, .5, 0), (0, 0, .25), (0, 0, -.3), (-.3, .45, .2), (.3, .45, .2))] + [close + Vector(d) for d in ((0, 0, 0), (-.05, 0, .03), (.05, 0, -.03))]
            big = o.name.split('.')[0] in ('sleeve', 'handL', 'handR', 'band', 'rag', 'leaf', 'noteface', 'quill', 'quill2', 'brush')
            dead = [] if big else [f for f in bm.faces if all((e - f.calc_center_median()).dot(f.normal) < -.02 * (e - f.calc_center_median()).length for e in box)]
            bmesh.ops.delete(bm, geom=dead, context='FACES')
            # an open sheet is lit on the side that shows
            nm = o.name.split('.')[0]
            if nm in ('sleeve', 'band'):
                bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
                if sum((f.calc_center_median() - mid(o)).dot(f.normal) for f in bm.faces) < 0:
                    bmesh.ops.reverse_faces(bm, faces=bm.faces)
            elif nm in ('quill', 'quill2', 'brush', 'leaf', 'noteface'):
                bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if (eye - f.calc_center_median()).dot(f.normal) < 0])
            bmesh.ops.triangulate(bm, faces=bm.faces)
            n = bpy.data.meshes.new(m.name)
            for x in m.materials:
                n.materials.append(x)
            bm.to_mesh(n)
            bm.free()
            o.data = n
            o.parent = None
            o.matrix_world.identity()
            if not n.polygons:
                bpy.data.objects.remove(o)
                continue
            n.shade_smooth() if o.name.split('.')[0] not in ('loose', 'crumb', 'spilt', 'dust', 'coal', 'calxgrain') else None
            near = min(min((v.co - eye).length, (v.co - close).length * 1.15) for v in n.vertices)
            sets.setdefault('atlas', []).append((o, max(near, .42), kind, g, mat))
        else:
            out.append((o, kind, g, mat))
    solids = sets['atlas']
    print('solid', len(solids), sum(triangles(s[0]) for s in solids))
    # unwrap each by itself, then lay the islands by how near they are
    bpy.ops.object.select_all(action='DESELECT')
    for o, near, *_ in solids:
        m = o.data
        for l in [l for l in m.uv_layers]:
            pass
        lay = m.uv_layers.new(name='atlas')
        m.uv_layers.active = lay
        o.select_set(True)
    bpy.context.view_layer.objects.active = solids[0][0]
    t = time.time()
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=.4, correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o, *_ in solids:                    # hands and sleeves keep their own unwrapping: few seams
        own = o.data.uv_layers.get('own')
        if own:
            a = np.empty(len(own.data) * 2, 'f4')
            own.data.foreach_get('uv', a)
            o.data.uv_layers['atlas'].data.foreach_set('uv', a)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    print('unwrapped', round(time.time() - t))
    for o, near, *_ in solids:
        uv = o.data.uv_layers['atlas'].data
        a = np.empty(len(uv) * 2, 'f4')
        uv.foreach_get('uv', a)
        k = 1 / near
        k *= {'floor': .16, 'wall': .24, 'sill': .4, 'lintel': .2, 'far': .4, 'case': 1.25, 'calx': 2.4, 'calxgrain': 1.5, 'dish': 1.7, 'pan': 1.5, 'weight': 1.5, 'handL': 1.5, 'handR': 1.5, 'cover': .4, 'apron': .2, 'ceiling': .1, 'rear': .1, 'side': .1, 'hood': .5, 'slab': .5, 'hearth': .3,
              'door': .5, 'beam': .5 if near > 2 else 1}.get(o.name.split('.')[0], 1)
        a *= k
        uv.foreach_set('uv', a)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=.0009, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    print('packed', round(time.time() - t))
    area = 0
    # one file: for every group and finish, positions, normals, uv, indices
    parts, blob = [], bytearray()

    def put(a):
        while len(blob) % 4:
            blob.append(0)
        at = len(blob)
        blob.extend(a.tobytes())
        return at

    lots = {}
    for o, near, kind, g, mat in solids:
        lots.setdefault((kind, g, '' if kind == 'solid' else ''), []).append(o)
    for o, kind, g, mat in out:
        lots.setdefault((kind, g, mat), []).append(o)
    for (kind, g, mat), objs in sorted(lots.items()):
        P, N, U, I, G, base = [], [], [], [], [], 0
        for o in objs:
            m = o.data
            m.calc_loop_triangles()
            nl = len(m.loops)
            co = np.empty(len(m.vertices) * 3, 'f4'); m.vertices.foreach_get('co', co); co = co.reshape(-1, 3)
            vi = np.empty(nl, 'i4'); m.loops.foreach_get('vertex_index', vi)
            no = np.empty(nl * 3, 'f4'); m.corner_normals.foreach_get('vector', no); no = no.reshape(-1, 3)
            uv = np.zeros((nl, 2), 'f4')
            lay = m.uv_layers.get('atlas') or m.uv_layers.get('art')
            if lay:
                a = np.empty(nl * 2, 'f4'); lay.data.foreach_get('uv', a); uv = a.reshape(-1, 2)
            tri = np.empty(len(m.loop_triangles) * 3, 'i4'); m.loop_triangles.foreach_get('loops', tri)
            mw = np.array(o.matrix_world)
            p = (co @ mw[:3, :3].T + mw[:3, 3])[vi]
            nn = no @ np.linalg.inv(mw[:3, :3]); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
            key = np.concatenate([np.round(p * 2e4), np.round(nn * 40), np.round(uv * 16384)], 1).astype('i4')
            _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
            P.append(p[first]); N.append(nn[first]); U.append(uv[first]); I.append(inv.reshape(-1)[tri] + base); base += len(first)
            G.append(np.full(len(first), grain_of(m.materials[0].name if m.materials else '')))
        p, n, u, i = np.concatenate(P), np.concatenate(N), np.concatenate(U), np.concatenate(I)
        # to the page's axes: y up, −z ahead
        p = p[:, [0, 2, 1]] * (1, 1, -1); n = n[:, [0, 2, 1]] * (1, 1, -1)
        lo, hi = p.min(0), p.max(0)
        q = np.round((p - lo) / np.maximum(hi - lo, 1e-6) * 65535).astype('u2')
        q = np.concatenate([q, np.zeros((len(q), 1), 'u2')], 1)
        n8 = np.concatenate([np.round(n * 127), np.concatenate(G)[:, None]], 1).astype('i1')
        parts.append({'kind': kind, 'group': g, 'mat': mat, 'min': lo.round(5).tolist(), 'size': (hi - lo).round(5).tolist(), 'vertices': len(p), 'indices': len(i),
                      'position': put(q), 'normal': put(n8), 'uv': put(np.round(np.clip(u, 0, 1) * 65535).astype('u2')), 'index': put(i.astype('u4'))})
        if kind in ('glass', 'sheet'):
            parts[-1]['tint'] = '%06x' % int(bpy.data.materials[mat]['tint'])
    json.dump({'parts': parts}, open(f'{W}/bench.json', 'w'))
    open(f'{W}/bench.bin', 'wb').write(blob)
    print(len(parts), 'parts', len(blob) // 1024, 'KB', sum(p['indices'] for p in parts) // 3, 'triangles')
    # one body for the baking: Cycles goes over the whole map once for every object
    bpy.ops.object.select_all(action='DESELECT')
    for o, *_ in solids:
        o.select_set(True)
    bpy.context.view_layer.objects.active = solids[0][0]
    for o, kind, g, mat in out:
        o['kind'] = kind
    bpy.ops.object.join()
    bpy.context.view_layer.objects.active['solid'] = 1
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/atlas.blend', compress=True)
    sys.exit()

# ———————————————————————————————————————————————— maps
name = sys.argv[3]
bpy.ops.wm.open_mainfile(filepath=f'{W}/{"bench" if name == "probe" else "atlas"}.blend')
sc = bpy.context.scene
solids = [o for o in bpy.data.objects if o.get('solid')]
cy = sc.cycles
if name == 'probe':
    # what stands round the scales, for metal and glass to mirror: 1024 × 512, linear light
    for o in bpy.data.objects:
        n = o.name.split('.')[0]
        if n in ('case', 'stile', 'rail', 'lid', 'beam', 'swan', 'pointer', 'shear', 'pan', 'cord', 'pillar', 'lights-back', 'lights-side', 'ring', 'dish', 'calx', 'calxgrain'):
            o.hide_render = True
    c = sc.camera.data
    c.type = 'PANO'
    c.panorama_type = 'EQUIRECTANGULAR'
    sc.camera.location = (-.02, .52, 1.06)
    sc.camera.rotation_euler = (math.radians(90), 0, 0)
    sc.render.resolution_x, sc.render.resolution_y = 1024, 512
    cy.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 48
    cy.use_denoising = True
    sc.render.image_settings.file_format = 'OPEN_EXR'
    sc.render.filepath = f'{W}/probe.exr'
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f'{W}/probe.exr')
    a = np.empty(1024 * 512 * 4, 'f4')
    im.pixels.foreach_get(a)
    np.save(f'{W}/probe.npy', a.reshape(512, 1024, 4)[::-1, :, :3].astype('f2'))
    sys.exit()
size = SIZE[name]
im = bpy.data.images.new(name, size, size, float_buffer=name in ('day', 'fire'), is_data=name != 'colour')
for m in {m for o in solids for m in o.data.materials if m}:
    t = m.node_tree
    n = t.nodes.new('ShaderNodeTexImage')
    n.image = im
    t.nodes.active = n
    b = next(x for x in t.nodes if x.type == 'BSDF_PRINCIPLED')
    if name == 'colour':
        e = t.nodes.new('ShaderNodeEmission')
        s = b.inputs['Base Color']
        if s.links:
            t.links.new(s.links[0].from_socket, e.inputs[0])
        else:
            e.inputs[0].default_value = s.default_value
        t.links.new(e.outputs[0], next(x for x in t.nodes if x.type == 'OUTPUT_MATERIAL').inputs[0])
    elif name in ('day', 'fire'):
        for l in list(b.inputs['Metallic'].links):
            t.links.remove(l)
        b.inputs['Metallic'].default_value = 0
for o in bpy.data.objects:
    if o.type == 'LIGHT':
        o.hide_render = o.name.startswith('day') != (name == 'day')
    if o.get('kind') in ('glass', 'sheet'):
        o.visible_shadow = False
        o.visible_diffuse = False
    if name == 'day' and o.get('kind') == 'fire' or name == 'fire' and o.get('kind') == 'yard':
        o.hide_render = True
for o in solids:
    o.data.uv_layers.active = o.data.uv_layers['atlas']
bpy.ops.object.select_all(action='DESELECT')
for o in solids:
    o.select_set(True)
bpy.context.view_layer.objects.active = solids[0]
cy.samples = int(sys.argv[4]) if len(sys.argv) > 4 else 4
cy.use_adaptive_sampling = False
cy.diffuse_bounces = 3
sc.render.bake.margin = 6
t = time.time()
if name == 'colour':
    bpy.ops.object.bake(type='EMIT')
elif name == 'rough':
    bpy.ops.object.bake(type='ROUGHNESS')
else:
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
a = np.empty(size * size * 4, 'f4')
im.pixels.foreach_get(a)
np.save(f'{W}/{name}.npy', a.reshape(size, size, 4)[::-1, :, :3].astype('f2'))
print(name, size, round(time.time() - t), 's')
