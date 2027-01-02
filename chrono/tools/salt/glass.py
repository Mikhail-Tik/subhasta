"""blender -b -t 4 -P tools/salt/glass.py -- /tmp/a 2400 48
Run alkali/wood.py /tmp/a first. All distances in metres, z up as in alkali."""
import os
import sys
import bpy
from mathutils import Vector
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '../alkali'))
import room as r

dest, width, samples = sys.argv[sys.argv.index('--')+1:]
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj)
r.table()
r.back()
r.lamp(r.LAMP)
r.light()
r.jar(Vector((-.145, .143, 0)), .034, .113, 'NATRIUM', 'sub oleo', turn=.25)

# Both faces of blown glass. Rounded lip, thick base, short cylindrical neck.
profile = [(0,2),(32,2),(42,0),(48,0),(53,2),(61,11),(69,26),(73,41),
           (73,55),(70,69),(64,83),(55,96),(40,108),(34,115),(33,124),
           (33,148),(34,151),(37,152),(38,155),(37,158),(35,159),
           (31,159),(29,157),(29,124),(30,114),(36,106),(51,94),(60,82),
           (66,68),(69,54),(69,41),(65,27),(58,15),(51,9),(45,8),(0,8)]
r.turned('flask', [(x*.001,z*.001) for x,z in profile], r.glass, steps=224, round_=2)
# The screen slides in brass guides.
for sign in (-1,1):
    x, y = .138*sign, -.106
    r.turned('stand', [(0,0),(.022,0),(.022,.003),(.019,.005),(.018,.009),
                       (.011,.011),(.009,.017),(.009,.021),(.007,.024),
                       (.005,.026),(.005,.34)], r.brass, (x,y,0),round_=2)
    for z in (.032,.168):
        r.turned('band',[(.005,0),(.008,0),(.008,.002),(.007,.003),(.007,.011),
                         (.008,.012),(.008,.014),(.005,.014)], r.oldbrass,(x,y,z),round_=1)
        r.box('clip',(.011,.009,.009),(x-sign*.007,y,z+.007),r.brass)
s = bpy.context.scene
r.camera((0,-.48,.205),(0,0,.106),36.5)
s.render.engine = "CYCLES"
s.cycles.samples = int(samples)
s.cycles.max_bounces = 14
s.cycles.transmission_bounces = 12
s.cycles.glossy_bounces = 5
s.cycles.diffuse_bounces = 3
s.cycles.sample_clamp_indirect = 4
s.cycles.caustics_reflective = False
s.cycles.blur_glossy = .3
s.render.resolution_x = int(width)
s.render.resolution_y = int(width)*2//3
s.render.resolution_percentage = 100
s.cycles.use_denoising = False  # separate OIDN pass on builds without the library
s.render.image_settings.file_format = 'OPEN_EXR'
s.render.image_settings.color_depth = '16'
s.render.image_settings.color_mode = 'RGB'
s.render.filepath = os.path.join(dest,'room.exr')
bpy.ops.render.render(write_still=True)
light = bpy.data.lights.new('sodium', 'POINT')
light.energy = 3.1
light.shadow_soft_size = .011
light.color = (1.,.51,.035)
point = bpy.data.objects.new('sodium', light)
s.collection.objects.link(point)
point.location = (0,0,.075)
s.render.filepath = os.path.join(dest,'flash.exr')
bpy.ops.render.render(write_still=True)
