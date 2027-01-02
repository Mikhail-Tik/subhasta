"""blender -b -t 4 -P take.py -- WORKDIR NAME WIDTH SAMPLES [--passes]"""
import bpy, sys, os, math, time, random
from pathlib import Path
from mathutils import Vector
from math import sin,cos,pi
sys.path.insert(0,os.path.dirname(__file__))
import roadbed as bed, grove, train1812, steed

argv=sys.argv[sys.argv.index('--')+1:]
work=Path(argv[0]).resolve();name=argv[1];width,spp=map(int,argv[2:4])
out=work/name;out.mkdir(exist_ok=True)
C=bpy.context
bpy.ops.wm.read_factory_settings(use_empty=True)
s=C.scene
s.render.engine='CYCLES'
s.render.resolution_x=width;s.render.resolution_y=width*9//16;s.render.resolution_percentage=100
s.cycles.samples=spp;s.cycles.use_denoising=False;s.cycles.use_adaptive_sampling=False
s.cycles.max_bounces=4;s.cycles.diffuse_bounces=2;s.cycles.transmission_bounces=3
s.cycles.glossy_bounces=2;s.cycles.volume_bounces=1
s.cycles.sample_clamp_indirect=4
s.cycles.blur_glossy=.65
s.render.use_persistent_data=False
s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
s.view_settings.exposure=.18
eye=(1.70,0,2.36)
axis=Vector((-.060,1.,-.158))
sun=Vector((-.316,1,.157)).normalized()
cam=bpy.data.cameras.new('From the saddle')
view=bpy.data.objects.new(cam.name,cam);s.collection.objects.link(view)
view.location=eye;view.rotation_euler=axis.to_track_quat('-Z','Y').to_euler()
cam.angle=math.radians(73.);cam.clip_start=.025;cam.clip_end=560
# Same lens, gate and exposure. Keep extra sky above the 16:9 gate so
# a portrait cut retains the sun, the wagon and the rein on either side.
if '--gate' in argv:
    extra=width*17//64
    s.render.resolution_y+=extra
    cam.shift_y=.5*extra/width
s.camera=view
def light():
    w=s.world=bpy.data.worlds.new('Morning')
    w.use_nodes=True
    T=w.node_tree;n=T.nodes.new;links=T.links
    vector=n('ShaderNodeTexCoord').outputs['Generated']
    rot=n('ShaderNodeVectorRotate');rot.rotation_type='Z_AXIS'
    links.new(vector,rot.inputs[0])
    rot.inputs['Angle'].default_value=-math.atan2(sun.y,sun.x)-.612
    env=n('ShaderNodeTexEnvironment')
    env.image=bpy.data.images.load(str(work/'materials/qwantani_dawn_puresky_2k.hdr'))
    links.new(rot.outputs[0],env.inputs['Vector'])
    d=n('ShaderNodeVectorMath');d.operation='DISTANCE';d.inputs[1].default_value=sun
    links.new(vector,d.inputs[0])
    disc=n('ShaderNodeMapRange');disc.interpolation_type='SMOOTHERSTEP'
    for k,v in enumerate([.0043,.007,190.,0.]):disc.inputs[k+1].default_value=v
    links.new(d.outputs[1],disc.inputs[0])
    add=n('ShaderNodeMixRGB');add.blend_type='ADD';add.inputs[0].default_value=1
    tint=n('ShaderNodeMixRGB');tint.blend_type='MULTIPLY';tint.inputs[0].default_value=1.
    tint.inputs[2].default_value=(.66,.84,1.25,1)
    links.new(env.outputs[0],tint.inputs[1])
    # The sky panorama provides actual cloud luminance, including the blue skylight.
    high=n('ShaderNodeSeparateXYZ')
    links.new(vector,high.inputs[0])
    upper=n('ShaderNodeMapRange');upper.interpolation_type='SMOOTHERSTEP'
    for k,v in enumerate([.03,.40,1.,.28]):upper.inputs[k+1].default_value=v
    links.new(high.outputs['Z'],upper.inputs[0])
    fade=n('ShaderNodeVectorMath');fade.operation='SCALE'
    links.new(upper.outputs[0],fade.inputs['Scale']);links.new(tint.outputs[0],fade.inputs[0])
    links.new(fade.outputs[0],add.inputs[1])
    scale=n('ShaderNodeVectorMath');scale.operation='SCALE'
    scale.inputs[0].default_value=(1.,.382,.104)
    halo=n('ShaderNodeMath');halo.operation='POWER'
    links.new(d.outputs[1],halo.inputs[0]);halo.inputs[1].default_value=-1.44
    glow=n('ShaderNodeMath');glow.operation='MULTIPLY_ADD'
    links.new(halo.outputs[0],glow.inputs[0]);glow.inputs[1].default_value=.103
    links.new(disc.outputs[0],glow.inputs[2])
    links.new(glow.outputs[0],scale.inputs['Scale']);links.new(scale.outputs[0],add.inputs[2])
    sky=T.nodes['Background'];links.new(add.outputs[0],sky.inputs['Color'])
    sky.inputs[1].default_value=.41
    bpy.ops.object.light_add(type='SUN',location=(-12,20,18))
    l=C.object;l.rotation_euler=(-sun).to_track_quat('-Z','Y').to_euler()
    l.data.energy=8.1;l.data.color=(1.,.52,.218);l.data.angle=.028
    # Low suspended moisture picks up light between real, shadowing trunks.
    bpy.ops.mesh.primitive_cube_add(size=2,location=(0,110,7))
    fog=C.object;fog.name='Morning veil'
    fog.scale=(185,99,13)
    m=bpy.data.materials.new('Haze');m.use_nodes=True
    tree=m.node_tree;t=tree.nodes.new('ShaderNodeVolumeScatter')
    t.inputs['Density'].default_value=.0060;t.inputs['Anisotropy'].default_value=.41
    t.inputs[0].default_value=(.947,.898,.843,1.)
    terminal=tree.nodes.get('Material Output')
    tree.links.remove(terminal.inputs[0].links[0]);tree.links.new(t.outputs[0],terminal.inputs[1])
    fog.data.materials.append(m)
def treeline():
    # A ragged fringe of spruce and broadleaf coppices at the foot of the far hills.
    r=random.Random(274)
    branches=bpy.data.objects['Birch 01'].data
    for k in range(34):
        cx=r.uniform(-112,114);cy=r.uniform(59,170)
        if abs(cx)<28:cy+=43
        base=r.uniform(.42,1.62)
        for n in range(r.randint(5,18)):
            x=cx+r.uniform(-16,16);y=cy+r.uniform(-10,10)
            h=r.uniform(.47,1.12)*base;w=h*r.uniform(.85,1.67)
            grove.instance(branches,'Woodland', (x,y,bed.ground(x,y)-.06),r.uniform(0,2*pi),(w,w,h))
    # Scrub along field margins, not one repeated silhouette at the skyline.
    for k in range(59):
        x=r.uniform(-26,-13) if k%2 else r.uniform(7,23)
        y=r.uniform(17,80);h=r.uniform(.15,.59)
        grove.instance(branches,'Woodland',(x,y,bed.ground(x,y)-.018),r.uniform(0,2*pi),(1.64*h,1.64*h,h))
    # The file on foot follows a separate broad strip of trampled turf.
    for _ in range(3800):
        x=r.uniform(-12.4,-2.76);y=r.uniform(6.,47.);h=r.uniform(.33,1.42)*(.52 if -11.6<x<-6.4 else 1.)
        grove.instance(bpy.data.objects['Grass.%03d'%r.randint(100,999)].data,'Grass far',(x,y,bed.ground(x,y)-.008),r.uniform(0,2*pi),(1.26,1.26,h))
    for i in range(540):
        x=r.uniform(-.11,.61);y=r.uniform(3.4,32.);h=r.uniform(.14,.61)*(.68+.31*sin(y*1.41))
        grove.instance(bpy.data.objects['Grass.%03d'%r.randint(1,990)].data,'Stubble', (x,y,bed.ground(x,y)-.004),r.uniform(0,2*pi),(h,h,h))
    grove.instance(branches,'Birch left' ,(-10.1,25.2,bed.ground(-10.1,25.2)),2.52,(1.1,1.1,1.33))

light()
bed.build(work/'materials',out)
grove.build(bed.ground)
treeline()
train1812.build(bed.ground)
steed.build()
print('SET in %.2f s'%time.process_time(),flush=True)
s.render.filepath=str(out/'scene')
s.render.image_settings.color_mode='RGBA'
if '--passes' in argv:
    # Save the exact camera transform for the renderer, including the portrait gate.
    import json
    C.view_layer.update()
    camera={'position':list(view.location), 'direction':list(axis),'sun':list(sun),'angle':cam.angle,
            'shift':cam.shift_y,'size':[width,s.render.resolution_y]}
    (out/'eye.json').write_text(json.dumps(camera,indent=2)+'\n')

    s.render.image_settings.file_format='OPEN_EXR_MULTILAYER'
    s.render.image_settings.color_depth='32'
    s.render.image_settings.exr_codec='ZIP'
    layer=s.view_layers[0]
    layer.use_pass_z=True;layer.use_pass_object_index=True
    layer.use_pass_normal=True;layer.use_pass_diffuse_color=True
    for ob in s.objects:
        if ob.name.startswith('G14 '):ob.pass_index=5
        elif ob.name.startswith('Oboz'):ob.pass_index=4
        elif ob.name.startswith(('Road and','Pool','Loose','Cut straw')):ob.pass_index=1
        elif ob.name.startswith('Woodland'):ob.pass_index=2
        else:ob.pass_index=3
else:
    s.render.image_settings.file_format='PNG'
bpy.ops.render.render(write_still=True)
