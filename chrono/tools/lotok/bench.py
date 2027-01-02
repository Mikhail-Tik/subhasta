"""From chrono: python tools/alkali/wood.py /tmp/a
blender -b -t 4 -P tools/lotok/bench.py -- wide /tmp/wide.png 1920 32
Use 'tall' instead of 'wide' for the upright camera. Metres, z up.
"""
import bpy
import sys
from pathlib import Path
from math import sin,cos,pi
from mathutils import Vector

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'alkali'))
import room as r
way, out, width, count = sys.argv[sys.argv.index('--')+1:]
tall = way=='tall'
for obj in list(bpy.data.objects):
    bpy.data.objects.remove(obj,do_unlink=True)
r.table()
r.written = lambda *args: None  # the bottles are not chemistry exhibits
r.back()
r.light()
r.C.scene.world.node_tree.nodes['Background'].inputs[1].default_value=.16
r.FIRE=520.
r.lamp(Vector((.134,.257,0)))
r.C.scene.objects['candle'].data.energy=4.4
# The light coming through the lamp glass is soft and local.
def lamp(at):
    l=bpy.data.lights.new('glow','POINT')
    l.energy=0.88
    l.color=(1.,.578,.24)
    l.shadow_soft_size=.004
    o=bpy.data.objects.new('bounce',l)
    r.C.scene.collection.objects.link(o)
    o.location=at
lamp((.134,.257,.172))

# A narrow reflection of the window in the reservoir.
window=r.mat('window reflection',emit=0xc3d7ed,power=3.6)
for i in range(2):
    o=r.box('vertical',(.032,.012,.43),(-.69+.043*i,-.30,.235),window,-.58,0)
    o.visible_diffuse=False
    o.visible_camera=False
angle=-.365
C,S=cos(angle),sin(angle)
def pos(x,y,z=0):
    return Vector((C*x-S*y,S*x+C*y,z))
def lathe(label,p,x,y,m):
    return r.turned(label,p,m,pos(x,y),96,round_=1)

# Shadow of the tray. The tray itself, its jackscrew and its bed are live.
proxy=r.box('occluder',(.65,.26,.057),pos(0,0,.055),r.darkwood,angle)
proxy.visible_camera=False
for x,y in ((-.266,-.108),(.267,-.096),(.267,.096)):
    lathe('foot',[(0,0),(.034,0),(.035,.003),(.033,.006),(.027,.008),(.025,.012),(.02,.013),(.017,.016),(.014,.024),(.02,.027),(.02,.034),(0,.034)],x,y,r.oldbrass)
    lathe('turned bead',[(.014,.018),(.017,.019),(.017,.021),(.014,.022)],x,y,r.brass)
# A bench stand with a glass reservoir and a brass stopcock.
x,y=-.411,.007
lathe('socle',[(0,0),(.062,0),(.064,.004),(.061,.008),(.054,.011),(.053,.014),(.045,.017),(.025,.021),(.02,.027),(.017,.035),(.017,.079),(.03,.092),(.054,.096),(.062,.099),(.062,.106),(0,.106)],x,y,r.oldbrass)
for z,rad in ((.008,.06),(.028,.021),(.078,.021),(.098,.063),(.108,.059)):
    lathe('polished trim',[(rad-.01,z-.003),(rad,z-.002),(rad+.001,z),(rad,z+.003),(rad-.01,z+.003)],x,y,r.brass)
lathe('reservoir',[(0,.104),(.053,.104),(.057,.108),(.057,.215),(.056,.221),(.052,.228),(.031,.239),(.025,.246),(.025,.258),(.028,.26),(.028,.267),(.021,.267),(.021,.246),(.025,.239),(.048,.225),(.053,.218),(.053,.111),(0,.111)],x,y,r.glass)
liquid=r.mat('clear',0xe6f5fe,0.,trans=1,ior=1.333)
r.shadowless(liquid)
lathe('water',[(0,.112),(.0528,.112),(.0528,.201),(.052,.203),(.051,.201),(.047,.2),(0,.2)],x,y,liquid)
lathe('plug',[(0,.243),(.02,.243),(.022,.275),(0,.275)],x,y,r.cork)
for z in (.17,.21):
    lathe('ring',[(.056,z-.004),(.058,z-.004),(.058,z+.004),(.056,z+.004)],x,y,r.brass)
pipe=[pos(x+.045,y,.13),pos(-.324,y,.13),pos(-.301,y,.13)]
for j in range(1,12):
    a=pi*j/22
    pipe.append(pos(-.301+.012*sin(a),y,.118+.012*cos(a)))
pipe.append(pos(-.289,y,.114))
r.sweep('tap',[p+Vector((0,0,.04)) for p in pipe],r.brass,[.006]*len(pipe),[.006]*len(pipe),(-S,C,0),edge=1)
lathe('tip',[(.004,.114),(.008,.113),(.008,.118),(.004,.12)],-.289,y,r.brass).location.z+=.04
lathe('valve',[(0,.118),(.009,.118),(.011,.124),(.011,.14),(.006,.143),(.006,.158),(.009,.16),(.009,.163),(0,.163)],-.337,y,r.brass).location.z+=.04
r.box('key',(.041,.008,.008),pos(-.337,y,.202),r.brass,angle+.43,.003)

# The same vertical in both views. Lens lengths correspond to the JS camera.
size=(int(width),round(int(width)*(2.18 if tall else 9/16)))
try:
    r.engine(size,int(count))
except TypeError as e:
    if "OPENIMAGEDENOISE" not in str(e): raise
    r.C.scene.view_settings.view_transform="AgX"
    r.C.scene.view_settings.look="AgX - Medium High Contrast"
    r.C.scene.render.resolution_x,r.C.scene.render.resolution_y=size
    r.C.scene.render.resolution_percentage=100
    r.C.scene.cycles.sample_clamp_indirect=4
    r.C.scene.cycles.diffuse_bounces=2
scene=r.C.scene
scene.cycles.max_bounces=10
scene.cycles.adaptive_threshold=.057
scene.cycles.caustics_refractive=False
scene.cycles.use_denoising=False
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.view_settings.exposure=.64
if tall:
    eye,at,f=(.938,-.481,.803),(-.026,.052,.06),1.926
else:
    eye,at,f=(0,-.75,.66),(-.002,0,.084),.995
cam=r.camera(eye,at,45)
cam.data.sensor_fit='HORIZONTAL'
cam.data.sensor_width=36
cam.data.lens=36*f
scene.render.filepath=out
bpy.ops.render.render(write_still=True)
