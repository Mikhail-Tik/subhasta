"""A linen shirt sleeve: a wide tube gathered into a wristband and let fall on the arm (Blender's cloth). Stands along +z from the
wrist (z = 0) to past the elbow, the top of the arm at +y. python shirt.py <work dir> writes sleeve-<seed>.json for hands.py."""
import json
import math
import os
import sys
import bpy
from mathutils import Vector, noise
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import lathe, mesh, solid

W, seed = sys.argv[1], float(sys.argv[2])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.gravity = (0, -9.8, 0)                    # the arm is held level: down is −y here
limb = lathe('limb', [(0, -.02), (.030, -.01), (.033, .05), (.043, .14), (.050, .24), (.052, .66), (0, .67)], None, seg=40)
limb.modifiers.new('c', 'COLLISION')
limb.collision.thickness_outer = .002
limb.collision.cloth_friction = 12
n, rows, z0, z1 = 120, 110, .035, .56
v, f = [], []
for j in range(rows + 1):
    t = j / rows
    for i in range(n):
        a = math.tau * i / n
        r = .076 + .010 * t + .004 * noise.noise(Vector((math.cos(a) * 1.7, math.sin(a) * 1.7, t * 7 + seed)))
        v.append((r * math.cos(a), r * math.sin(a) - .008, z0 + (z1 - z0) * t))
for j in range(rows):
    for i in range(n):
        p, q = j * n + i, j * n + (i + 1) % n
        f.append((p, q, q + n, p + n))
o = mesh('sleeve', v, f, None)
g = o.vertex_groups.new(name='pin')
ends = list(range(n)) + list(range(rows * n, rows * n + n))
g.add(ends, 1., 'REPLACE')
o.shape_key_add(name='Basis')
k = o.shape_key_add(name='gather')
for i in range(n):
    a = math.tau * i / n
    w = .0385 + .0022 * math.sin(a * 31 + 3 * math.sin(a * 4 + seed)) + .0012 * math.sin(a * 17 + seed)
    k.data[i].co = (w * math.cos(a), w * math.sin(a) - .001, z0 - .002)
    j = rows * n + i
    c = Vector(v[j])
    k.data[j].co = (c.x * .92, c.y * .92, c.z - .115)
k.value = 0
k.keyframe_insert('value', frame=1)
k.value = 1
k.keyframe_insert('value', frame=22)
m = o.modifiers.new('cloth', 'CLOTH')
s = m.settings
s.quality, s.mass, s.air_damping = 9, .16, 1.6
s.tension_stiffness, s.compression_stiffness, s.shear_stiffness, s.bending_stiffness = 15, 9, 4, .12
s.tension_damping = s.compression_damping = s.shear_damping = 9
s.vertex_group_mass = 'pin'
c = m.collision_settings
c.collision_quality, c.distance_min, c.use_self_collision, c.self_distance_min = 3, .0022, True, .0018
m.point_cache.frame_end = 46
for fr in range(1, 47):
    sc.frame_set(fr)
solid(o)
json.dump({'n': n, 'rows': rows, 'v': [[round(x, 5) for x in p.co] for p in o.data.vertices]}, open(f'{W}/sleeve-{int(seed)}.json', 'w'))
