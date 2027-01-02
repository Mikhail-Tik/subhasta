"""Faraday's induction experiment. Render a still using Blender 4.3 / bpy.
python -B room.py output.png [width] [samples]. World unit = 1 mm.
"""
import math
from math import sin, cos, pi, tau
from pathlib import Path
import random
import sys
import bpy
from mathutils import Vector, Matrix
sys.path.insert(0, str(Path(__file__).resolve().parent))
import grip

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = random.Random(1831)
V = Vector
inch = 25.4
# Diary I, 17 October 1831, §§ 56–57
L, R, bore = 6.5*inch, .75*inch, 13*inch/32
rod, length = .375*inch, 8.5*inch
height = 61
gap = 17


def col(v):
    def lin(x):
        s = x/255
        return ((s+.055)/1.055)**2.4 if s > .04045 else s/12.92
    return tuple(lin((v >> i) & 255) for i in (16, 8, 0)) + (1.,)


def material(name, color, rough=.42, metal=0., scale=1., low=None, bump=.0, stretch=(1, 1, 1)):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree = m.node_tree
    new, link = tree.nodes.new, tree.links.new
    p = tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = col(color)
    p.inputs['Roughness'].default_value = rough
    p.inputs['Metallic'].default_value = metal
    if low or bump:
        pos = new('ShaderNodeTexCoord')
        v = new('ShaderNodeVectorMath')
        v.operation = 'MULTIPLY'
        v.inputs[1].default_value = stretch
        link(pos.outputs['Object'], v.inputs[0])
        n = new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value = scale
        n.inputs['Detail'].default_value = 5
        n.inputs['Roughness'].default_value = .63
        link(v.outputs[0], n.inputs['Vector'])
        if low:
            ramp = new('ShaderNodeValToRGB')
            left, right = ramp.color_ramp.elements
            left.position, right.position = .29, .71
            left.color, right.color = col(low), col(color)
            link(n.outputs[0], ramp.inputs[0])
            link(ramp.outputs[0], p.inputs['Base Color'])
        if bump:
            b = new('ShaderNodeBump')
            b.inputs['Strength'].default_value = .48
            b.inputs['Distance'].default_value = bump
            link(n.outputs[0], b.inputs['Height'])
            link(b.outputs[0], p.inputs['Normal'])
    return m


def shader(mat):
    return mat.node_tree.nodes['Principled BSDF'].inputs


def mesh(name, points, faces, mat, smooth=True):
    data = bpy.data.meshes.new(name)
    data.from_pydata(points, [], faces)
    data.update()
    obj = bpy.data.objects.new(name, data)
    scene.collection.objects.link(obj)
    data.materials.append(mat)
    if smooth:
        data.polygons.foreach_set('use_smooth', [True]*len(faces))
    return obj


def bevel(obj, width):
    if width:
        edge = obj.modifiers.new('Rounded edges', 'BEVEL')
        edge.width, edge.segments = width, 3
        edge.harden_normals = True
        obj.modifiers.new('Normals', 'WEIGHTED_NORMAL')
    return obj


def box(name, at, size, mat, radius=.4, turn=0):
    x, y, z = [s/2 for s in size]
    p = [(a, b, c) for c in (-z, z) for a,b in ((-x,-y),(x,-y),(x,y),(-x,y))]
    f = [(0,3,2,1),(4,5,6,7)]+[(i, (i+1)%4, (i+1)%4+4, i+4) for i in range(4)]
    obj = mesh(name, p, f, mat, False)
    obj.location, obj.rotation_euler.z = at, turn
    return bevel(obj, radius)


def lathe(name, at, profile, mat, seg=96, horizontal=False, radius=0):
    p = [(r*cos(i*tau/seg), r*sin(i*tau/seg), z) for r,z in profile for i in range(seg)]
    f = [(j+i, j+(i+1)%seg, j+(i+1)%seg+seg, j+i+seg)
         for j in range(0,len(p)-seg,seg) for i in range(seg)]
    obj = mesh(name, p, f, mat)
    obj.location = at
    if horizontal:
        obj.rotation_euler.y = pi/2
    return bevel(obj, radius)


def cylinder(name, at, r, h, mat, radius=.35, seg=80, horizontal=False):
    return lathe(name, at, [(.001,0),(r,0),(r,h),(.001,h)], mat, seg, horizontal, radius)


def ring(name, at, r, t, material, horizontal=False, seg=96):
    return lathe(name, at, [(r+t*cos(i*tau/10),t*sin(i*tau/10)) for i in range(11)],
                 material, seg, horizontal)


def wire(name, path, thick, mat, bezier=False, resolution=2):
    curve = bpy.data.curves.new(name, 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth, curve.bevel_resolution = thick, resolution
    line = curve.splines.new('BEZIER' if bezier else 'POLY')
    if bezier:
        line.bezier_points.add(len(path)-1)
        for pt, co in zip(line.bezier_points, path):
            pt.co = co
            pt.handle_left_type = pt.handle_right_type = 'AUTO'
    else:
        line.points.add(len(path)-1)
        for pt, co in zip(line.points, path):
            pt.co = (*co, 1)
    obj = bpy.data.objects.new(name, curve)
    scene.collection.objects.link(obj)
    curve.materials.append(mat)
    return obj


brass = material('Turned brass',0xffce77,.245,.94,.23,0x9f652d,.04)
gold = material('Polished rim',0xffcf79,.18,.94)
copper = material('Copper',0xffa06a,.21,.94,.33,0xaf431b,.033)
brown = material('Tarnish',0x61361c,.36,.85)
paper = material('Paper tube',0xac7545,.68,0,1.3,0x664028,.18)
cotton = material('Calico',0xf7e5bd,.82,0,2.7,0x9c7954,.24,(2,1,1))
thread = material('Twine',0xf2d9a4,.8,0,2.,0x937656,.18)
iron = material('Forged steel',0xabb5c3,.265,.86,.68,0x596374,.042,(.8,.8,.12))
ebony = material('Ebonised wood',0x301d16,.27,0,.45,0x10090a,.06,(.06,1,1))
walnut = material('Walnut',0x9a5530,.36,0,.22,0x3a170c,.16,(.045,1,1.5))
desk = material('Old table',0x743c20,.49,0,.42,0x281513,.21,(.075,.81,1.3))
for m in [ebony,walnut,desk]:
    shader(m)['Coat Weight'].default_value=.22
    shader(m)['Coat Roughness'].default_value=.28
ink = material('Ink',0x1e1210)
ivory = material('Dial',0xffeaca,.56,0,.5,0xf1d9ad,.044)
blue = material('Blued needle',0x152444,.3,.49)
red = material('Lacquer',0xc01f0f,.28,.12)
glass = material('Glass',0xf4faff,.045)
shader(glass)['Transmission Weight'].default_value=1
shader(glass)['IOR'].default_value=1.465


def table():
    for i in range(-3,6):
        box('Board',(0,i*137+22,-17),(1900,136.86,34),desk,.42)
    box('Back',(0,500,125),(1700,36,430),ebony)
    for _ in range(135):
        x,y=rng.uniform(-290,280),rng.uniform(-150,225)
        box('Patina',(x,y,.002),(rng.uniform(2,43),rng.uniform(.027,.105),.013),
            rng.choice([ebony,walnut]),0,rng.uniform(-.28,.28))


def post(x,y,z):
    at=(x,y,z)
    lathe('Binding post',at,[(.01,0),(6.4,0),(6.4,2),(4,3),(4,10),(5.8,10.6),
                             (5.8,14.2),(4.9,15),(2.4,15),(2.4,16),(.01,16)],brass,48,radius=.26)
    for i in range(28):
        a=i*tau/28
        cylinder('Knurl',(x+5.7*cos(a),y+5.7*sin(a),z+10.8),.24,3.2,brass,0,6)
    box('Slot',(x,y,z+16.01),(4.4,.75,.065),brown,0,rng.random()*pi)


def coil(live=False):
    at=(-L/2,0,0)
    for i,(w,h,z,m) in enumerate([(205,6,3,ebony),(207,1.1,6.5,brass),
                                  (205,6,10,walnut),(195,7,16,walnut),(191,1,19.7,ebony)]):
        box('Plinth',(-L/2,0,z),(w,w-112,h),m,min(h*.4,2.7))
    for x in (-L+19,-19):
        box('Foot',(x,0,24),(21,60,8),ebony,1.5)
        box('Saddle',(x,0,36),(16,45,19),walnut,2)
        box('Lip',(x,0,29),(17,49,2),brass,.6)
        for y in (-21,21):
            box('Cheek',(x,y,45),(13,6,20),walnut,1.8)
        for y in (-31,31):
            cylinder('Screw',(x,y,20.25),3,1.2,brass,.32,36)
            box('Slot',(x,y,21.5),(4,.63,.05),brown,0,.61)
    at=(0,0,height)
    lathe('Paper former',at,[(bore,-L-4),(11.3,-L-4),(11.3,4),(bore,4),(bore,-L-4)],
          paper,96,True,.23)
    lathe('Cotton between layers',at,[(11.3,-L),(R-.98,-L),(R-.98,0),(11.3,0),(11.3,-L)],cotton,96,True,.37)
    for edge,sign in [(0,1),(-L,-1)]:
        for i in range(8):
            ring('End of winding',(edge-sign*.32,0,height),11.79+i*.965,.424,copper,True,80)
        for i in range(3):
            ring('Paper edge',(edge+sign*(3.65+i*.15),0,height),bore+.11+i*.32,.12,thread,True)
    # The visible layer is reconstructed. A continuous helix and a separate cotton spacer.
    turns=87
    for shift,t,mat,r in [(0,.62,copper,R-.62),(.89,.358,thread,R-.82)]:
        path=[]
        for i in range(turns*72+1):
            u=i/(turns*72)
            a=tau*turns*u
            x=-L+.55+shift+u*(L-2.2)+.12*sin(4*a/turns)+.06*cos(a*1.021)
            path.append((x,r*sin(a),height+r*cos(a)))
        wire('Winding',path,t,mat,resolution=1)
    for x in (-L+8,-9):
        for j in range(9):
            ring('Lashing',(x+j-4,0,height),R+.32+.23*sin(j),.59,thread,True,72)
        # A double diagonal tying down each end, and the two tails of the knot.
        for d in [-1,1]:
            wire('Crossing',[(x+d*4.6*cos(a),-20.07*sin(a),height+20.07*cos(a))
                 for a in [j*tau/112 for j in range(113)]],.58,thread)
        wire('Knot',[(x-4,-16,height+11),(x-1,-18,height+10),
            (x+2,-18.4,height+11),(x+1,-17,height+13),(x-1,-18,height+11),
            (x+3,-19.6,height+7),(x+8,-20.2,height+5)],.75,thread,True)
        for j in range(14):
            a=1.32+rng.random()
            r=19.9
            start=V((x+rng.uniform(-4.2,4.2),-r*sin(a),height+r*cos(a)))
            wire('Fibre',[start,start+V((.2,-.3,.15)),start+V((rng.uniform(-.9,.9),-.56,.81))],.055,thread,True,0)
    if live:
        from leads import CABLES, RADIUS, samples
        lead = material("Drawn copper",0xffac68,.31,.67,.38,0xd4753f,.016)
        for name, spline in zip(['Connection A', 'Connection B'], CABLES):
            wire(name, samples(spline), RADIUS, lead, resolution=2)
    else:
        for x,y in [(-L+30,34),(-30,34)]:
            post(x,y,20)
            wire('Lead',[(x,0,height+18),(x+3,16,73),(x-4,26,52),(x,y,28)],1.1,copper,True)
        wire('Connection A',[(-L+30,34,28),(-161,61,19),(-155,103,2),(-93,121,1),(-51,113,4),(-24,111,20)],1.08,copper,True)
        wire('Connection B',[(-30,34,28),(-43,73,3),(-28,90,1),(10,72,4),(47,98,20)],1.08,copper,True)
    if __name__ == "__main__":
        magnet()


def magnet():
    cylinder('Magnet',(gap,0,height),rod,length,iron,.63,96,True)
    for d in [5,7]:
        ring('Scribed pole',(gap+d,0,height),rod-.04,.145,ebony,True)


def instrument(live=False, center=(18,149), zero=.5):
    from leads import POSTS
    x,y=center
    lathe('Foot',(x,y,0),[(.01,0),(62,0),(66,2),(66,6),(62,9),(60,13),(60,16),(.01,16)],ebony,radius=.9)
    for z,r in [(7,64),(14,60),(16,58)]:
        ring('Brass band',(x,y,z),r,1.1,brass)
    for px,py in (POSTS if live else [(-24,111),(47,98)]):
        post(px,py,15)
    cylinder('Instrument',(x,y,16),57,21,brass,1)
    for z,r in [(18,57),(21,57),(33,57),(36,57)]:
        ring('Moulding',(x,y,z),r,1.1,gold)
    cylinder('Scale',(x,y,40),54,2.7,ivory,.25)
    for i in range(-16,17):
        a=i*.0875+zero
        l=12 if i%4==0 else 6 if i%2 else 7.5
        r=50-l/2
        box('Index',(x+r*sin(a),y+r*cos(a),42.8),
            (2.5 if i==0 else 1.55 if i%4==0 else .78,l,.13),
            red if i==0 else ink,0,-a)
    for r in [39,51]:
        ring('Rule',(x,y,42.8),r,.23,brown)
    # An open zero at the centre of the arc.
    ring('Zero mark',(x+29*sin(zero),y+29*cos(zero),42.86),5.2,1.12,ink,seg=48)
    for i in range(16):
        box('Multiplier',(x,y,34+i*.33),(9,53,.42),brown,.25,-.39)
    for z in ([36.8] if live else [36.8,49.5]):
        for side,m in [(1,red),(-1,blue)]:
            a=.50+(pi if side==-1 else 0)
            p=[(-2.4,-2,0),(2.4,-2,0),(2.05,31,0),(0,48,0),(-2.05,31,0),(0,4,1)]
            obj=mesh('Needle',p,[(0,1,5),(1,2,5),(2,3,5),(3,4,5),(4,0,5),(4,3,2,1,0)],m,False)
            obj.rotation_euler.z=-a
            obj.location=(x,y,z)
    cylinder('Stem',(x,y,40),1.6,10,brass,.42,36)
    cylinder('Cap',(x,y,50),3.8,2.4,gold,.9,36)
    cylinder('Silk',(x,y,52),.13,31,cotton,0,8)
    if live:
        from optics import bell
        bell(x,y)
        return
    shade=lathe('Bell jar',(x,y,37),[(57,0),(56.5,35),(56,39),(54,42),(51,44),(47,45),(44,45),(.01,45),
               (.01,44.8),(44,43.8),(51,42.8),(53,41),(54.8,39),(55.3,35),(55.8,0),(57,0)],glass,128)
    shade.visible_shadow=False
    # Retain the reflection of thin parallel walls without turning the dial into a lens.
    tr=glass.node_tree
    fresnel=tr.nodes.new('ShaderNodeFresnel')
    fresnel.inputs['IOR'].default_value=1.32
    mix=tr.nodes.new('ShaderNodeMixShader')
    clear=tr.nodes.new('ShaderNodeBsdfTransparent')
    glint=tr.nodes.new('ShaderNodeBsdfGlossy')
    glint.inputs['Roughness'].default_value=.072
    # Only the outside face of each thin pane catches light.
    amount=tr.nodes.new('ShaderNodeMath')
    amount.operation='MULTIPLY'
    amount.inputs[1].default_value=.46
    tr.links.new(fresnel.outputs[0],amount.inputs[0])
    tr.links.new(amount.outputs[0],mix.inputs[0])
    tr.links.new(clear.outputs[0],mix.inputs[1])
    tr.links.new(glint.outputs[0],mix.inputs[2])
    outer=tr.nodes.new('ShaderNodeMixShader')
    geometry=tr.nodes.new('ShaderNodeNewGeometry')
    tr.links.new(geometry.outputs['Backfacing'],outer.inputs[0])
    tr.links.new(mix.outputs[0],outer.inputs[1])
    tr.links.new(clear.outputs[0],outer.inputs[2])
    tr.links.new(outer.outputs[0],tr.nodes['Material Output'].inputs[0])
    ring('Edge of glass',(x,y,80),52,.72,glass)
    ring('Guard',(x,y,78.5),54.5,.82,gold)
    ring('Inner dial',(x,y,43),54,.84,brass)
    ring('Base of glass',(x,y,38),56,1.1,gold)
    cylinder('Suspension',(x,y,83),6.4,3,brass,.5,40)
    cylinder('Knob',(x,y,85),3.8,6,gold,1,40)


def hand():
    skin=material('Skin',0xd08c67,.5)
    m=skin.node_tree
    p=shader(skin)
    p['Subsurface Weight'].default_value=.16
    p['Subsurface Scale'].default_value=2
    for suffix in ['colour','normal']:
        img=m.nodes.new('ShaderNodeTexImage')
        img.image=bpy.data.images.load(str(grip.SRC/'lomonosov'/('lab-'+suffix+'-own.webp')))
        if suffix=='normal':
            img.image.colorspace_settings.name='Non-Color'
            nm=m.nodes.new('ShaderNodeNormalMap')
            nm.inputs['Strength'].default_value=.65
            m.links.new(img.outputs[0],nm.inputs['Color'])
            m.links.new(nm.outputs[0],p['Normal'])
        else:
            m.links.new(img.outputs[0],p['Base Color'])
    points,wrist,basis=grip.grasp()
    # Mirror the left-hand bind pose. Keep the soft pads outside the shaft.
    import numpy as np
    r=np.linalg.norm(points[:,1:],axis=1)
    points[:,1:]*=np.maximum(1,(rod+.14)/r)[:,None]
    obj=mesh('Right hand',points.tolist(),grip.faces[:,::-1].tolist(),skin)
    layer=obj.data.uv_layers.new()
    for loop in obj.data.loops:
        u,v=grip.uv[loop.vertex_index]
        layer.data[loop.index].uv=(u,v)
    obj.modifiers.new('Skin','SUBSURF').render_levels=1
    obj.location=(gap+131,0,height)
    # Cuff follows the forearm, with rolled hems and a button.
    start=V(wrist)+obj.location
    axis=V((.87,-.58,-.27)).normalized()
    drape=material('Wool',0x2d2b2d,.93,0,2,0x0d0c12,.36)
    for z,h,r,mat in [(-3,38,31,cotton),(-1.6,1.3,31.4,cotton),(23,260,42,drape),(26,2,42.3,drape)]:
        cuff=cylinder('Cuff',start+axis*z,r,h,mat,1)
        cuff.rotation_euler=axis.to_track_quat('Z','Y').to_euler()
        cuff.scale.x=1.21
    cylinder('Button',start+axis*10+V((0,0,30)),5.2,3,brass,1)


def light(name, pos, target, w, h, power, tint):
    lamp=bpy.data.lights.new(name,'AREA')
    lamp.energy=power
    lamp.shape='RECTANGLE'
    lamp.color=tint
    lamp.size, lamp.size_y=w,h
    obj=bpy.data.objects.new(name,lamp)
    scene.collection.objects.link(obj)
    obj.location=pos
    obj.rotation_euler=(V(target)-V(pos)).to_track_quat('-Z','Y').to_euler()


def candle(live=False, center=(-157,63)):
    x,y=center
    lathe('Candlestick',(x,y,0),[(.01,.2),(36,.2),(36,3),(33,6),(30,7),(27,9),(21,10),(15,14),(9,20),
          (7,24),(7,34),(10,37),(12,40),(11,42),(5.6,46),(6,53),(16,56),(19,59),(19,62),
          (16,59.5),(11,59.2),(11,67),(12,70),(9,71),(.01,71)],brass,radius=.6)
    for z,r in [(4,35),(7,30),(21,8),(32,8),(44,9),(60,19),(67,11)]:
        ring('Moulding',(x,y,z),r,.84,gold)
    if live:
        from optics import candle_top
        candle_top(x,y)
        return
    wax=material('Beeswax',0xffe8b2,.68)
    cylinder('Candle',(x,y,67),8.8,24,wax,1.4)
    wire('Wick',[(x,y,91),(x,y,96),(x-1,y,99)],.65,ink,True)
    flame=material('Flame',0xffac32)
    shader(flame)['Emission Color'].default_value=col(0xffab4c)
    shader(flame)['Emission Strength'].default_value=12
    body=lathe('Flame',(x,y,93),[(.01,0),(2,1),(3.8,5),(3.4,9),(1.8,15),(.01,24)],flame,32)
    body.modifiers.new('Soft edge','SUBSURF').render_levels=2
    body.rotation_euler.y=-.105
    light('Glow',(x+7,y-9,104),(x,y,8),13,14,30900,(1,.44,.14))


def shoot(file, width, samples, plate=None):
    scene.world=bpy.data.worlds.new('Study')
    scene.world.color=(.07,.069,.08)
    light('Lamp',(-105,-10,214),(0,0,0),96,64,383000,(1.,.66,.37))
    light('Bounce',(85,207,148),(-15,0,70),167,40,98000,(1.,.67,.43))
    light('Reflection',(56,-280,137),(0,0,54),254,107,218000,(.59,.76,1.))
    cam=bpy.data.cameras.new('Lens')
    eye=bpy.data.objects.new('Camera',cam)
    scene.collection.objects.link(eye)
    eye.location=(234,-416,434)
    eye.rotation_euler=(V((20,21,66))-eye.location).to_track_quat('-Z','Y').to_euler()
    cam.lens=51
    cam.clip_end=4000
    cam.dof.use_dof=True
    cam.dof.focus_distance=(eye.location-V((-3,0,65))).length
    cam.dof.aperture_fstop=.015
    scene.camera=eye
    scene.render.engine='CYCLES'
    scene.cycles.samples=samples
    scene.cycles.use_denoising=True
    scene.cycles.max_bounces=7
    scene.cycles.transmission_bounces=6
    scene.cycles.sample_clamp_indirect=6
    scene.view_settings.view_transform='AgX'
    scene.view_settings.look='AgX - Medium High Contrast'
    scene.render.resolution_x=width
    scene.render.resolution_y=round(width*9/16)
    scene.render.resolution_percentage=100
    scene.render.filepath=str(Path(file).resolve())
    scene.render.image_settings.file_format='PNG'
    if plate:
        cam.dof.use_dof = False
    if plate == "hand":
        # Extra sleeve beyond the crop, same view. The shaft and hand project
        # continuously, so there is only one hand image for the whole stroke.
        cam.sensor_fit = 'HORIZONTAL'
        cam.lens = 51 / 1.12
        cam.shift_x, cam.shift_y = .48/1.12, -.40/1.12
        scene.render.resolution_y = width
    if plate in ('portrait','palm'):
        # Camera is level across the bench. Gravity has no lateral component.
        eye.location=(658,-89,656)
        eye.rotation_euler=(V((38,43,63))-eye.location).to_track_quat('-Z','Y').to_euler()
        cam.sensor_fit='HORIZONTAL'
        cam.lens=36*3.22
        scene.render.resolution_y=round(width*2.2)
        if plate == 'palm':
            cam.shift_x,cam.shift_y=-.24/1.38,-.91/1.38
            cam.lens/=1.38
            scene.render.resolution_y=round(width*1.6)
    bpy.context.view_layer.update()
    dg=bpy.context.evaluated_depsgraph_get()
    triangles = 0
    for obj in dg.objects:
        if obj.type in {'MESH','CURVE'}:
            triangles += len(obj.to_mesh().loop_triangles)
            obj.to_mesh_clear()
    print('triangles',triangles,flush=True)
    bpy.ops.render.render(write_still=True)


if __name__=='__main__':
    table()
    coil()
    instrument()
    candle()
    hand()
    shoot(sys.argv[1],int(sys.argv[2]) if len(sys.argv)>2 else 1280,
          int(sys.argv[3]) if len(sys.argv)>3 else 32)
