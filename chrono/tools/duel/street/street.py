"""The street by the chain bridge, 27 January 1837, a little after one: the first place of the duel.
  node horse.mjs <work>                                             once: the horse's head
  python street.py <work> build                                     everything into <work>/street.blend
  python street.py <work> shot <out.png> [w h spp] [x y z az pitch fov]   a Cycles picture out of it"""
import math
import os
import sys
import time
import numpy as np
import bpy
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE]
import stuff2
from web import Web, rot

W, what = sys.argv[1:3]
T0 = time.time()
# the sun: 59.94 N, declination -15.0, an hour after the true noon: 14 degrees up, azimuth 196; the bridge looks to azimuth 98
SUN_UP, SUN_AZ, AXIS = math.radians(14.), math.radians(196.), math.radians(98.)
SUN = np.array([math.sin(SUN_AZ - AXIS) * math.cos(SUN_UP), math.cos(SUN_AZ - AXIS) * math.cos(SUN_UP), math.sin(SUN_UP)])
SLEIGH, SLEIGH_TURN = (1.75, -8.4), .06
EYE = (4.55, -11.6, 1.60)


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
    w = bpy.data.worlds.new('noon')
    bpy.context.scene.world = w
    w.use_nodes = True
    N, L = w.node_tree.nodes, w.node_tree.links
    p = heaven.panorama(W, SUN)
    im = bpy.data.images.new('sky', p.shape[1], p.shape[0], float_buffer=True)
    im.colorspace_settings.name = 'Non-Color'
    im.pixels.foreach_set(np.concatenate([p, np.ones(p.shape[:2] + (1,))], -1).astype('f4').ravel())
    im.pack()
    e = N.new('ShaderNodeTexEnvironment')
    e.image = im
    L.new(e.outputs[0], N['Background'].inputs[0])
    N['Background'].inputs[1].default_value = 1.
    l = bpy.data.lights.new('sun', 'SUN')
    l.energy, l.angle, l.color = 4.6, math.radians(.55), (1., .80, .58)
    o = bpy.data.objects.new('sun', l)
    from mathutils import Vector
    o.rotation_euler = Vector(-SUN).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)


def pushkin(R, at):
    """he sits as he will sit on the drift: the figure of DP-1, set on the seat and turned to the one he calls; until the living body"""
    f = os.path.join(W, 'bake.blend')
    with bpy.data.libraries.load(f) as (src, dst):
        dst.objects = [n for n in src.objects if n == 'set-pushkin' or n.startswith('pushkin-')]
    from mathutils import Matrix
    seat = np.array([2.66, 5.32, .20])                                              # where his seat was there, and the way he looked
    turn = rot(TURN)
    P = np.eye(4)
    P[:3, :3] = R @ turn
    P[:3, 3] = at + R @ np.array(SEAT) - R @ turn @ seat
    n = np.array([2.655, 5.33, 1.02])                                               # his neck: the head turns further than the shoulders
    for o in dst.objects:
        bpy.context.scene.collection.objects.link(o)
        me = o.data
        V, k = np.empty(len(me.vertices) * 3, 'f4'), np.zeros(len(me.vertices), 'f4')
        me.vertices.foreach_get('co', V)
        if 'move' in me.attributes:
            me.attributes['move'].data.foreach_get('value', k)
        elif o.name.split('.')[0] != 'pushkin-bear':
            k[:] = 1
        V = V.reshape(-1, 3) - n
        a = np.clip(k, 0, 1) * HEAD
        V = np.stack([V[:, 0] * np.cos(a) - V[:, 1] * np.sin(a), V[:, 0] * np.sin(a) + V[:, 1] * np.cos(a), V[:, 2]], 1) + n
        me.vertices.foreach_set('co', V.astype('f4').ravel())
        me.update()
        o.matrix_world = Matrix(P.tolist())
        o.hide_render = False


TURN, HEAD, SEAT = -3.12, -1.12, (-.10, -.36, .47)

if what == 'build':
    import bridge, town, sleigh, figures
    bpy.ops.wm.read_factory_settings(use_empty=True)
    world()
    bridge.build(add)
    f = town.build(add)
    print('place', round(time.time() - T0, 1), flush=True)
    z = f(*SLEIGH)
    R, at, H = sleigh.sleigh(add, SLEIGH, SLEIGH_TURN, f)
    sleigh.horse(W, add, R, at, H)
    figures.driver(add, R, at)
    pushkin(R, at)
    figures.walker(add, (-4.65, 14, float(bridge.deck(14))), math.pi - .1, 0x4d4438, 'shawl', seed=1, skirt=True, h=.95)
    figures.walker(add, (4.7, 27, float(bridge.deck(27))), .05, 0x2b2c30, 'top', seed=2, h=1.02)
    figures.walker(add, (-10.5, SPAN_ := bridge.SPAN + 6, .05), 1.4, 0x6e6a5a, 'cap', seed=3)
    bpy.ops.wm.save_as_mainfile(filepath=f'{W}/street.blend')
    v = sum(len(o.data.vertices) for o in bpy.data.objects if o.type == 'MESH')
    print('saved', len(bpy.data.objects), 'things', v, 'points', round(time.time() - T0, 1))

elif what == 'shot':
    out = sys.argv[3]
    w, h, spp = [int(v) for v in sys.argv[4:7]] if len(sys.argv) > 6 else (960, 540, 24)
    x, y, z, az, pitch, fov = [float(v) for v in sys.argv[7:13]] if len(sys.argv) > 12 else (*EYE, -19, 1.5, 52)
    bpy.ops.wm.open_mainfile(filepath=f'{W}/street.blend')
    sc = bpy.context.scene
    sc.render.engine, sc.cycles.samples = 'CYCLES', spp
    sc.cycles.use_denoising, sc.cycles.max_bounces, sc.cycles.diffuse_bounces = True, 6, 3
    c = bpy.data.objects.new('c', bpy.data.cameras.new('c'))
    c.data.sensor_fit, c.data.angle, c.data.clip_start, c.data.clip_end = 'VERTICAL', math.radians(fov), .05, 900
    c.location = (x, y, z)
    c.rotation_euler = (math.radians(90 + pitch), 0, math.radians(-az))
    sc.collection.objects.link(c)
    sc.camera = c
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.view_settings.view_transform, sc.view_settings.exposure = 'AgX', float(os.environ.get('EXP', 0))
    sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.filepath = out
    bpy.ops.render.render(write_still=True)
    print('shot', round(time.time() - T0, 1))
