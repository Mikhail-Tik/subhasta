"""The study in the embassy, twenty-five past two: python embassy.py <work> build | shot <out.png> [w h spp] [x y z az pitch fov]"""
import math
import os
import sys
import time
import numpy as np
import bpy
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, '..', 'street')]
import stuff2
from web import Web
from axes import EYE, SUN

W, what = sys.argv[1:3]
T0 = time.time()


def add(name, w):
    V, F, C = w.data()
    me = bpy.data.meshes.new(name)
    tri = F[:, 2] == F[:, 3]
    quads, tris = F[~tri], F[tri][:, :3]
    n, loops = len(quads) * 4 + len(tris) * 3, np.concatenate([quads.ravel(), tris.ravel()])
    me.vertices.add(len(V)), me.vertices.foreach_set('co', V.astype('f4').ravel())
    me.loops.add(n), me.loops.foreach_set('vertex_index', loops.astype('i4'))
    me.polygons.add(len(F))
    me.polygons.foreach_set('loop_start', np.concatenate([np.arange(len(quads)) * 4, len(quads) * 4 + np.arange(len(tris)) * 3]).astype('i4'))
    me.polygons.foreach_set('use_smooth', np.full(len(F), bool(w.smooth)))
    me.update(calc_edges=True)
    a = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT')
    a.data.foreach_set('color', np.concatenate([np.clip(C, 0, 1), np.ones((len(C), 1))], 1).astype('f4').ravel())
    me.validate()
    me.materials.append(stuff2.get(w.mat))
    o = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(o)
    return o


def world():
    import heaven
    os.makedirs(f'{W}/emb', exist_ok=True)
    w = bpy.data.worlds.new('afternoon')
    bpy.context.scene.world = w
    w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    p = heaven.panorama(f'{W}/emb', SUN)
    im = bpy.data.images.new('sky', p.shape[1], p.shape[0], float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([p, np.ones(p.shape[:2] + (1,))], -1).astype('f4').ravel())
    im.pack()
    e = N.new('ShaderNodeTexEnvironment')
    e.image = im
    L.new(e.outputs[0], N['Background'].inputs[0])
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.angle, l.color = 4.2, math.radians(.55), (1., .74, .48)
    o = bpy.data.objects.new('sun', l)
    from mathutils import Vector
    o.rotation_euler = Vector(-SUN).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)


if what == 'build':
    import room
    bpy.ops.wm.read_factory_settings(use_empty=True)
    world()
    room.build(add)
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/embassy.blend')
    r = sorted(((len(o.data.vertices), o.name) for o in bpy.data.objects if o.type == 'MESH'), reverse=True)
    print('saved', len(r), 'things', sum(a for a, _ in r), 'points', round(time.time() - T0, 1), r[:8])

elif what == 'shot':
    out = sys.argv[3]
    w, h, spp = [int(v) for v in sys.argv[4:7]] if len(sys.argv) > 6 else (960, 540, 48)
    x, y, z, az, pitch, fov = [float(v) for v in sys.argv[7:13]] if len(sys.argv) > 12 else (*EYE, 14, -13, 56)
    bpy.ops.wm.open_mainfile(filepath=f'{W}/embassy.blend')
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.samples = 'CYCLES', spp
    sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.diffuse_bounces, sc.cycles.transparent_max_bounces = True, 7, 5, 16
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    c.data.sensor_fit, c.data.angle, c.data.clip_start, c.data.clip_end = 'VERTICAL', math.radians(fov), .05, 500
    c.location = (x, y, z)
    c.rotation_euler = (math.radians(90 + pitch), 0, math.radians(-az))
    sc.collection.objects.link(c)
    sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform, sc.view_settings.exposure = 'AgX', float(os.environ.get('EXP', 1.6))
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('shot', round(time.time() - T0, 1))
