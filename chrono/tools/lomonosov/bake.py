"""Light and colour of the laboratory into maps, shapes into files. After bench.py save and arms.py:

  python bake.py <work dir> atlas                    the room that stands still: unwrap, group, bench.bin / bench.json, atlas.blend
  python bake.py <work dir> live                     what the hand moves, and the hands: live.bin / live.json, live.blend
  python bake.py <work dir> map <name> [samples]     colour | rough | day | fire, each with -a (the table), -b (the hall) or -c (the study, and what of wood stands in the hall)
  python bake.py <work dir> own <name>               colour | rough | ao | normal of the movable things
  python bake.py <work dir> probe | volume [samples] what metal and glass mirror; the light in the air, for what moves

`day` and `fire` are the light alone (no colour), so the page can let the fire breathe apart from the window. Glass and coals carry
no map: the page draws them."""
import json
import math
import sys
import time
import bpy
import bmesh
import numpy as np
from mathutils import Matrix, Vector

W, step = sys.argv[1], sys.argv[2]
SIZE = {'colour': 4096, 'rough': 2048, 'day': 2048, 'fire': 2048, 'ao': 2048, 'normal': 2048}
stem = lambda o: o.name.split('.')[0]


def grain_of(mat):
    """what the page draws finer than the map can hold (finish.ts): wood along x, y, z; cloth; stone and clay; paper"""
    return {'oakX': 1, 'walnut': 1, 'plankX': 1, 'pine': 2, 'plank': 2, 'oakY': 2, 'oak': 3, 'plankZ': 3, 'pineZ': 3, 'lawn': 4, 'linen': 4, 'cloth_b': 4,
            'plaster': 5, 'clay': 5, 'sooty': 5, 'brick': 5, 'floor': 5, 'stone': 5, 'white': 6, 'leaf-l': 6, 'leaf-r': 6, 'note': 6, 'leather': 7, 'calf': 7, 'calf2': 7, 'vellum': 6, 'skin': 8, 'paper2': 6, 'label': 6, 'scale': 6, 'enamel2': 6, 'spine': 7}.get(mat, 0)


class Blob:
    def __init__(self):
        self.b, self.parts = bytearray(), []

    def put(self, a):
        while len(self.b) % 4:
            self.b.append(0)
        at = len(self.b)
        self.b.extend(a.tobytes())
        return at


def arrays(o, origin=None, weights=None):
    """corners made one where place, normal and map agree; the page's axes: y up, -z ahead"""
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
    if origin is not None:
        p = p - np.array(origin)
    nn = no @ np.linalg.inv(mw[:3, :3]); nn /= np.maximum(np.linalg.norm(nn, axis=1, keepdims=True), 1e-9)
    key = np.concatenate([np.round(p * 5e4), np.round(nn * 40), np.round(uv * 16384)], 1).astype('i4')
    _, first, inv = np.unique(key, axis=0, return_index=True, return_inverse=True)
    out = [p[first][:, [0, 2, 1]] * (1, 1, -1), nn[first][:, [0, 2, 1]] * (1, 1, -1), uv[first], inv.reshape(-1)[tri],
           np.full(len(first), grain_of(m.materials[0].name if m.materials else ''))]
    return out + ([weights[0][vi[first]], weights[1][vi[first]]] if weights else [])


def write(blob, info, chunks, skin=False):
    base, I = 0, []
    for c in chunks:
        I.append(c[3] + base); base += len(c[0])
    p, n, u, g = (np.concatenate([c[k] for c in chunks]) for k in (0, 1, 2, 4))
    i = np.concatenate(I)
    lo, hi = p.min(0), p.max(0)
    q = np.round((p - lo) / np.maximum(hi - lo, 1e-6) * 65535).astype('u2')
    q = np.concatenate([q, np.zeros((len(q), 1), 'u2')], 1)
    n8 = np.concatenate([np.round(n * 127), g[:, None]], 1).astype('i1')
    e = {**info, 'min': lo.round(5).tolist(), 'size': (hi - lo).round(5).tolist(), 'vertices': len(p), 'indices': len(i),
         'position': blob.put(q), 'normal': blob.put(n8), 'uv': blob.put(np.round(np.clip(u, 0, 1) * 65535).astype('u2')), 'index': blob.put(i.astype('u4'))}
    if skin:
        e['joints'] = blob.put(np.concatenate([c[5] for c in chunks]).astype('u1'))
        e['weights'] = blob.put(np.round(np.concatenate([c[6] for c in chunks]) * 255).astype('u1'))
    blob.parts.append(e)


def unwrap(objs, scale, margin):
    """each by itself, laid by how near the eye comes; hands and sleeves keep their own unwrapping: few seams"""
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.data.uv_layers.active = o.data.uv_layers.new(name='atlas')
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0, area_weight=.4, correct_aspect=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        own = o.data.uv_layers.get('own')
        if own:
            a = np.empty(len(own.data) * 2, 'f4')
            own.data.foreach_get('uv', a)
            o.data.uv_layers['atlas'].data.foreach_set('uv', a)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in objs:
        uv = o.data.uv_layers['atlas'].data
        a = np.empty(len(uv) * 2, 'f4')
        uv.foreach_get('uv', a)
        a *= scale(o)
        uv.foreach_set('uv', a)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=margin, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')


def fuse(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    o['solid'] = name
    o.name = 'solid-' + name


if step == 'atlas':
    bpy.ops.wm.open_mainfile(filepath=f'{W}/bench.blend')
    sc = bpy.context.scene
    # where the eye may come: over the table, down the aisle by the hearth, along the far shelves, at the door
    EYES = [Vector(p) for p in [(.02, -.15, 1.4), (-.25, .10, 1.4), (.25, .05, 1.35), (.02, .14, 1.17), (-.3, .3, 1.5), (.35, .3, 1.5), (.0, -.6, 1.55), (-.35, -1.2, 1.6)] +
            [(x, y, z) for x in (.95, 2.1) for y in (-.4, .8, 2., 3.2, 4.4, 5.6, 6.8) for z in (1.6, 1.1)] +
            # all round the hearth: in 1752 one comes in from the yard and may look down from under the vault
            [(x, y, 1.6) for x in (6.6, 8.2) for y in (-.5, 1.2, 3., 4.8, 7.2)] + [(x, y, 1.6) for x in (.2, 3., 4.6) for y in (6.3, 7.3)] + [(4.6, -.4, 1.6), (.3, 2.4, 1.6), (0., 4.0, 1.6)] +
            [(x, y, 3.) for x in (.6, 8.) for y in (-.2, 3.4, 7.)]]
    # in the study: at its door, before the books, at the desk; the hall's own things keep the eyes they had, and with them their maps
    INNER = EYES + [Vector(p) for p in [(3.4, 8.2, 1.6), (3.5, 9.6, 1.6), (4.3, 9.0, 1.5), (2.2, 9.3, 1.6), (1.2, 9.4, 1.6), (0., 9.2, 1.5), (3.62, 10.05, 1.45), (1.4, 10.0, 1.3)]]
    sets, out = {'a': [], 'b': [], 'c': []}, []
    near = {}
    for o in list(bpy.data.objects):
        if o.type != 'MESH' or not o.data.polygons:
            continue
        if o.get('item'):
            bpy.data.objects.remove(o)
            continue
        col = o.users_collection[0].name
        mat = o.data.materials[0].name if o.data.materials else ''
        kind = {'metal': 'metal', 'glass': 'glass', 'sheet': 'sheet', 'fire': 'fire', 'yard': 'yard', 'write': 'write'}.get(col, 'solid')
        if kind not in ('solid', 'metal'):
            out.append((o, kind, mat))
            continue
        m, mw = o.data, o.matrix_world
        bm = bmesh.new()
        bm.from_mesh(m)
        bm.transform(mw)
        bm.normal_update()
        n, eyes = stem(o), INNER if o.get('bag') == 'c' else EYES
        dead = [] if n in ('leaf', 'noteface', 'quill', 'quill2', 'brush', 'rag', 'coat') else [
            f for f in bm.faces if all((e - f.calc_center_median()).dot(f.normal) < -.01 * (e - f.calc_center_median()).length for e in eyes)]
        bmesh.ops.delete(bm, geom=dead, context='FACES')
        if n in ('quill2', 'brush', 'leaf', 'noteface'):
            bmesh.ops.reverse_faces(bm, faces=[f for f in bm.faces if f.normal.z < 0])
        bmesh.ops.triangulate(bm, faces=bm.faces)
        x = bpy.data.meshes.new(m.name)
        for q in m.materials:
            x.materials.append(q)
        bm.to_mesh(x)
        bm.free()
        o.data = x
        o.parent = None
        o.matrix_world = Matrix()
        if not x.polygons:
            bpy.data.objects.remove(o)
            continue
        if n not in ('loose', 'crumb', 'spilt', 'dust', 'coal', 'log'):
            x.shade_smooth()
        c = np.empty(len(x.vertices) * 3, 'f4'); x.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
        d = min(np.linalg.norm(c - np.array(e), axis=1).min() for e in eyes)
        close = min(np.linalg.norm(c - np.array(e), axis=1).min() for e in EYES[:4])
        o['near'] = float(max(d, .42))
        sets['c' if o.get('bag') == 'c' else 'a' if close < 1.75 and c[:, 1].max() > -.45 and n not in ('floor', 'wall', 'far', 'rear', 'side', 'vault', 'coalbox', 'coalbed', 'coal', 'hearth', 'slab', 'b', 'lintel', 'stool') else 'b'].append(o)
        o['kind'] = kind
        o['mat'] = mat
        o['when'] = o.get('year', 0)
    K = {'case': 1.25, 'cover': .4, 'apron': .3, 'cup': 1.5, 'coolstone': 1.2, 'sill': .5, 'leg': .5, 'floor': .8, 'wall': .7, 'far': .55, 'vault': .35, 'rear': .5, 'side': .45, 'coalbox': .6, 'board2': .8, 'lintel': .3, 'beam': .35,
         'hood': .35, 'front2': .40, 'side2': .28, 'ceil': .2, 'floor2': .3, 'wall2': .28, 'back2': .28, 'spine': 5., 'tome': 2.2, 'slip': 1.5, 'label': 3.4, 'scale': 3.2, 'jar2': 2.2, 'tied': 2.2, 'bookshelf': 1.6, 'chest': 2.2, 'micro': 1.6, 'papers': 1.5, 'cover2': 1.2, 'leafboard': .9, 'steps': .7, 'stave': .7, 'easel': .6, 'door2': .7, 'hearth': .25, 'coal': .5, 'crumb': .5, 'dust': .5, 'twig': .3, 'bar': .7}
    blob = Blob()
    for name, objs in sets.items():
        print(name, len(objs), sum(len(o.data.polygons) for o in objs))
        unwrap(objs, lambda o: K.get(stem(o), 1) / o['near'], .0016 if name == 'c' else .0009)
        for kind, year in (('metal', 0), ('solid', 0), ('metal', 1756), ('solid', 1756)):
            some = [arrays(o) for o in objs if o['kind'] == kind and o['when'] == year]
            if some:
                write(blob, {'kind': kind, 'set': name, 'mat': '', **({'year': year} if year else {})}, some)
    lots = {}
    for o, kind, mat in out:
        if o.get('hid'):                     # it lights the baking and is not of the page
            continue
        lots.setdefault((kind, mat), []).append(o)
        o['kind'] = kind
    for (kind, mat), objs in sorted(lots.items()):
        info = {'kind': kind, 'set': '', 'mat': mat}
        if kind in ('glass', 'sheet'):
            info['tint'] = '%06x' % int(bpy.data.materials[mat]['tint'])
        write(blob, info, [arrays(o) for o in objs])
    json.dump({'parts': blob.parts, 'places': json.loads(sc['items'])}, open(f'{W}/bench.json', 'w'))
    open(f'{W}/bench.bin', 'wb').write(blob.b)
    print(len(blob.parts), 'parts', len(blob.b) // 1024, 'KB', sum(p['indices'] for p in blob.parts) // 3, 'triangles')
    for name, objs in sets.items():          # one body for the baking: Cycles goes over the whole map once for every object
        fuse(objs, name)
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/atlas.blend', compress=True)
    sys.exit()

if step == 'live':
    # `live`: the hands and what lies on the table; `live forge`: the things of the glass experiment, a set of their own
    bag = sys.argv[3] if len(sys.argv) > 3 else 'live'
    if bag == 'live':
        bpy.ops.wm.open_mainfile(filepath=f'{W}/arms.blend')
    else:
        bpy.ops.wm.read_factory_settings(use_empty=True)
    with bpy.data.libraries.load(f'{W}/{ {"live": "bench"}.get(bag, bag) }.blend') as (src, dst):
        dst.objects = src.objects
        dst.scenes = src.scenes
    info = json.loads(next(s for s in dst.scenes if s and s.get('items'))['items'])
    rigged = json.load(open(f'{W}/poses.json')) if bag == 'live' else None
    for o in dst.objects:
        if o and o.type == 'MESH' and o.get('item'):
            bpy.context.scene.collection.objects.link(o)
    for s in dst.scenes:
        bpy.data.scenes.remove(s)
    objs = [o for o in bpy.context.scene.objects if o.type == 'MESH']
    bpy.context.view_layer.update()
    for o in objs:                           # each in the world, triangles
        bm = bmesh.new()
        bm.from_mesh(o.data)
        bm.transform(o.matrix_world)
        if o['item'].startswith('sleeve') and len(bm.faces) > 500:
            bm.normal_update()
            c = [f.normal.dot(Vector((f.calc_center_median().x, f.calc_center_median().y, 0))) for f in bm.faces]
            if sum(c) < 0:
                bmesh.ops.reverse_faces(bm, faces=bm.faces)
        bmesh.ops.triangulate(bm, faces=bm.faces)
        if o.data.users > 1:
            o.data = o.data.copy()
        bm.to_mesh(o.data)
        bm.free()
        o.parent = None
        o.matrix_world = Matrix()
    clears = [o for o in objs if o.data.materials[0].name == 'clear']      # glass carries no map
    objs = [o for o in objs if o not in clears]
    K = {'handL': 1.5, 'handR': 1.5, 'sleeveL': .55, 'sleeveR': .55, 'dish': 1.6, 'tare': 1.2, 'mosaic': 1.3, 'slab': .9, 'hide': 1., 'low': .9, 'top': .9, 'bowl': 1.1, 'pan': 1.2, 'spoon': 1.6, 'beam': 1.3, 'tongsA': .8, 'tongsB': .8, 'lead': 1.4}
    unwrap(objs, lambda o: K.get(o['item'], 1.8) * (1.6 if o['item'].startswith('sleeve') and len(o.data.polygons) < 9000 else 1), .0012)
    blob = Blob()
    names = sorted({o['item'] for o in objs})
    for n in names:
        mine = [o for o in objs if o['item'] == n]
        origin = info['items'].get(n, {}).get('origin')
        w = None
        if n.startswith('hand'):             # the wrist, then the fifteen joints
            o, side = mine[0], n[-1]
            bones = {k + side: i + 1 for i, k in enumerate(rigged['fingers'])}
            groups = {g.index: (0 if g.name.startswith(('hand', 'arm', 'upper')) else bones.get(g.name, 0), g.name.startswith(('arm', 'upper'))) for g in o.vertex_groups}
            J, F = np.zeros((len(o.data.vertices), 4), 'u1'), np.zeros((len(o.data.vertices), 4), 'f4')
            for v in o.data.vertices:
                t = {}
                for g in v.groups:
                    b, arm = groups[g.group]
                    b = 16 if arm else b
                    t[b] = t.get(b, 0) + g.weight
                t = sorted(t.items(), key=lambda a: -a[1])[:4]
                k = sum(a[1] for a in t) or 1
                for i, (b, x) in enumerate(t):
                    J[v.index, i], F[v.index, i] = b, x / k
            w = (J, F)
        for kind in ('metal', 'solid'):
            some = [o for o in mine if (o.data.materials[0]['metal'] > .5) == (kind == 'metal')]
            if some:
                write(blob, {'item': n, 'kind': kind}, [arrays(o, origin, w) for o in some], w is not None)
    for n in sorted({o['item'] for o in clears}):
        write(blob, {'item': n, 'kind': 'glass', 'mat': 'clear', 'tint': '%06x' % int(bpy.data.materials['clear']['tint'])}, [arrays(o, info['items'][n]['origin']) for o in clears if o['item'] == n])
    for o in clears:
        bpy.data.objects.remove(o)
    json.dump({'parts': blob.parts, 'items': info['items'], **({'rig': rigged} if rigged else {})}, open(f'{W}/{bag}.json', 'w'))
    open(f'{W}/{bag}.bin', 'wb').write(blob.b)
    print(len(blob.parts), 'parts', len(blob.b) // 1024, 'KB', sum(p['indices'] for p in blob.parts) // 3, 'triangles', names)
    for i, n in enumerate(names):            # apart from one another, so that none shades its neighbour
        for o in objs:
            if o['item'] == n:
                o.data.transform(Matrix.Translation((i * (3. if bag == "live" else 20.), 0, 0)))
    fuse(objs, 'own' if bag == 'live' else bag)
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/{bag if bag == "live" else bag + "-live"}.blend', compress=True)
    sys.exit()

# ———————————————————————————————————————————————— maps
if step == 'own':
    name, which = (sys.argv[3].split('-') + ['own'])[:2]        # `own colour`, or `own colour-forge`
elif step == 'map':
    name, which = sys.argv[3].split('-')
else:
    name = which = step
arg = 5 if step in ('own',) else 4 if step == 'map' else 3
samples = lambda d: int(sys.argv[arg]) if len(sys.argv) > arg else d
bpy.ops.wm.open_mainfile(filepath=f'{W}/{ {"probe": "bench", "own": "live" if which == "own" else which + "-live"}.get(step, "atlas") }.blend')
sc = bpy.context.scene
sc.render.engine = 'CYCLES'
cy = sc.cycles
cy.device = 'CPU'
if step == 'probe':
    # what stands round the scales, for metal and glass to mirror: 1024 × 512, linear light
    for o in bpy.data.objects:
        if stem(o) in ('case', 'stile', 'rail', 'lid', 'shear', 'pillar', 'lights-back', 'lights-side', 'lights-front', 'groove', 'line', 'lead', 'pulley', 'knob', 'forkring') or o.get('item'):
            o.hide_render = True
    c = sc.camera.data
    c.type = 'PANO'
    c.panorama_type = 'EQUIRECTANGULAR'
    sc.camera.location = (-.02, .52, 1.06)
    sc.camera.rotation_euler = (math.radians(90), 0, 0)
    sc.render.resolution_x, sc.render.resolution_y = 1024, 512
    cy.samples = samples(48)
    cy.use_denoising = True
    sc.render.image_settings.file_format = 'OPEN_EXR'
    sc.render.filepath = f'{W}/probe.exr'
    bpy.ops.render.render(write_still=True)
    im = bpy.data.images.load(f'{W}/probe.exr')
    a = np.empty(1024 * 512 * 4, 'f4')
    im.pixels.foreach_get(a)
    np.save(f'{W}/probe.npy', a.reshape(512, 1024, 4)[::-1, :, :3].astype('f2'))
    sys.exit()
solids = [o for o in bpy.data.objects if o.get('solid')]


def only(kind):
    """the window's light alone, or the fires' """
    for o in bpy.data.objects:
        if o.type == 'LIGHT':
            o.hide_render = o.name.startswith('day') != (kind == 'day')
        if o.get('kind') in ('glass', 'sheet'):
            o.visible_shadow = False
            o.visible_diffuse = False
        o.hide_render = o.hide_render if o.type == 'LIGHT' else o.get('kind') == 'write' or kind == 'day' and o.get('kind') == 'fire' or kind == 'fire' and o.get('kind') == 'yard'


def matte():
    for m in bpy.data.materials:
        b = m.node_tree and next((x for x in m.node_tree.nodes if x.type == 'BSDF_PRINCIPLED'), None)
        if b:
            for l in list(b.inputs['Metallic'].links):
                m.node_tree.links.remove(l)
            b.inputs['Metallic'].default_value = 0


if step == 'volume':
    # the light as it comes from six sides to points of the air: a fine lattice over the table, a coarse one through the hall
    GRIDS = [((-.60, -.45, .775), .115, (16, 21, 9)), ((-.55, -1.05, .10), .5, (20, 19, 6))]
    DIRS = [Vector(d) for d in ((1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, 0, -1), (0, -1, 0), (0, 1, 0))]     # the page's +x −x +y −y +z −z
    pts = [Vector((o[0] + i * s, o[1] + j * s, o[2] + k * s)) for o, s, n in GRIDS for k in range(n[2]) for j in range(n[1]) for i in range(n[0])]
    w, count = 256, len(pts) * 6
    h = math.ceil(count / w)
    v, f, uv = [], [], []
    for i, p in enumerate(pts):
        for j, d in enumerate(DIRS):
            t = i * 6 + j
            a = Vector((0, 0, 1)) if abs(d.z) < .5 else Vector((1, 0, 0))
            b = d.cross(a)
            a = b.cross(d)
            q = p + d * .001
            v += [q - a * .001 - b * .001, q + a * .001 - b * .001, q + a * .001 + b * .001, q - a * .001 + b * .001]
            if (v[-3] - v[-4]).cross(v[-1] - v[-4]).dot(d) < 0:
                v[-4:] = v[-4:][::-1]
            f.append((t * 4, t * 4 + 1, t * 4 + 2, t * 4 + 3))
            x, y = t % w, t // w
            uv += [(x / w, y / h), ((x + 1) / w, y / h), ((x + 1) / w, (y + 1) / h), (x / w, (y + 1) / h)]
    me = bpy.data.meshes.new('air')
    me.from_pydata([tuple(q) for q in v], [], f)
    me.uv_layers.new(name='atlas').data.foreach_set('uv', [c for q in uv for c in q])
    m = bpy.data.materials.new('air')
    m.use_nodes = True
    me.materials.append(m)
    o = bpy.data.objects.new('air', me)
    sc.collection.objects.link(o)
    o.visible_diffuse = o.visible_glossy = o.visible_shadow = o.visible_transmission = False
    solids, which = [o], 'volume'
    matte()
    res = []
    for kind in ('day', 'fire'):
        only(kind)
        im = bpy.data.images.new(kind, w, h, float_buffer=True, is_data=True)
        n = m.node_tree.nodes.new('ShaderNodeTexImage')
        n.image = im
        m.node_tree.nodes.active = n
        bpy.ops.object.select_all(action='DESELECT')
        o.select_set(True)
        bpy.context.view_layer.objects.active = o
        cy.samples, cy.use_adaptive_sampling, cy.diffuse_bounces = samples(192), False, 3
        sc.render.bake.margin = 0
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
        a = np.empty(w * h * 4, 'f4')
        im.pixels.foreach_get(a)
        res.append(a.reshape(-1, 4)[:count, :3])
    day, fire = res
    print('air', len(pts), day.mean(0), fire.mean(0))
    out, at = [], 0
    for o_, s, n in GRIDS:
        c = n[0] * n[1] * n[2] * 6
        a = np.concatenate([day[at:at + c], fire[at:at + c].mean(1, keepdims=True)], 1).reshape(n[2], n[1], n[0], 6, 4)
        at += c
        bad = a[..., :3].sum((3, 4)) < .012      # inside a wall or a board: take the neighbours' light
        for _ in range(6):
            if not bad.any():
                break
            s0, w0 = np.zeros_like(a), np.zeros(bad.shape)
            for ax_ in range(3):
                for d in (1, -1):
                    g = np.roll(a * ~bad[..., None, None], d, ax_)
                    s0 += g; w0 += np.roll(~bad, d, ax_)
            fix = bad & (w0 > 0)
            a[fix] = s0[fix] / w0[fix][:, None, None]
            bad &= ~fix
        out.append({'lo': [o_[0], o_[2], -(o_[1] + (n[1] - 1) * s)], 'step': s, 'n': [n[0], n[2], n[1]]})
        # the page's order: x, then y up, then z towards the viewer; the six sides one after another
        b = a[:, ::-1].transpose(3, 1, 0, 2, 4)      # side, z, y, x
        np.save(f'{W}/air{len(out) - 1}.npy', b.astype('f2'))
    json.dump(out, open(f'{W}/air.json', 'w'))
    sys.exit()

size = 3072 if (name, which) == ('colour', 'c') else SIZE[name] // (2 if which == 'c' and name != 'day' else 1)      # titles are read on the backs of the books
solids = [o for o in solids if o['solid'] == which]
im = bpy.data.images.new(name, size, size, float_buffer=name in ('day', 'fire', 'ao', 'normal'), is_data=name != 'colour')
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
if name in ('day', 'fire'):
    matte()
    only(name)
for o in bpy.data.objects:
    if o.type == 'MESH' and 'atlas' in o.data.uv_layers:
        o.data.uv_layers.active = o.data.uv_layers['atlas']
bpy.ops.object.select_all(action='DESELECT')
for o in solids:
    o.select_set(True)
bpy.context.view_layer.objects.active = solids[0]
cy.samples = samples(16 if name == 'ao' else 4 if name in ('day', 'fire') else 1)
cy.use_adaptive_sampling = False
cy.diffuse_bounces = 3
sc.render.bake.margin = 6
t = time.time()
if name in ('day', 'fire'):
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'})
elif name == 'ao':
    if not sc.world:
        sc.world = bpy.data.worlds.new('w')
    sc.world.light_settings.distance = .06
    bpy.ops.object.bake(type='AO')
else:
    bpy.ops.object.bake(type={'colour': 'EMIT', 'rough': 'ROUGHNESS', 'normal': 'NORMAL'}[name])
a = np.empty(size * size * 4, 'f4')
im.pixels.foreach_get(a)
np.save(f'{W}/{name}-{which}.npy', a.reshape(size, size, 4)[::-1, :, :3].astype('f2'))
print(name, which, size, round(time.time() - t), 's')
