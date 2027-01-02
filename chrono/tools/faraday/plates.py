"""Render desk and hand in the same two unrolled cameras as src/faraday/camera.ts.
Use Python 3.11 with bpy 4.3.0. See the delivery README for the commands.
"""
import sys
from pathlib import Path
import numpy as np
import bpy
from mathutils import Vector as V
from math import pi, sin, cos
import room as R
import grip


def skin(points):
    mat = R.material('Skin', 0xc18464, .51)
    p = R.shader(mat)
    p['Subsurface Weight'].default_value = .34
    p['Subsurface Scale'].default_value = 2.8
    p['Subsurface Radius'].default_value = (1., .45, .24)
    p['Specular IOR Level'].default_value = .33
    tree = mat.node_tree
    new, link = tree.nodes.new, tree.links.new
    images = []
    for suffix in ('colour', 'normal'):
        img = new('ShaderNodeTexImage')
        path = grip.SRC/'lomonosov'/('lab-'+suffix+'-own.webp')
        img.image = bpy.data.images.load(str(path))
        images.append(img)
    images[1].image.colorspace_settings.name = 'Non-Color'
    blush = new('ShaderNodeVertexColor')
    blush.layer_name = 'Warmth'
    multiply = new('ShaderNodeMixRGB')
    multiply.blend_type = 'MULTIPLY'
    multiply.inputs[0].default_value = 1
    link(images[0].outputs[0], multiply.inputs[1])
    link(blush.outputs[0], multiply.inputs[2])
    link(multiply.outputs[0], p['Base Color'])
    nm = new('ShaderNodeNormalMap')
    nm.inputs['Strength'].default_value = 1.14
    link(images[1].outputs[0], nm.inputs['Color'])
    noise = new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 3.5
    noise.inputs['Detail'].default_value = 2.8
    noise.inputs['Roughness'].default_value = .65
    pos = new('ShaderNodeTexCoord')
    link(pos.outputs['Object'], noise.inputs['Vector'])
    bump = new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .61
    bump.inputs['Distance'].default_value = .17
    link(noise.outputs[0], bump.inputs['Height'])
    link(nm.outputs[0], bump.inputs['Normal'])
    link(bump.outputs[0], p['Normal'])
    oil = new('ShaderNodeTexNoise')
    oil.inputs['Scale'].default_value = .27
    link(pos.outputs['Object'], oil.inputs['Vector'])
    ramp = new('ShaderNodeValToRGB')
    for e, x, v in zip(ramp.color_ramp.elements, (.27, .73), (.32, .60)):
        e.position, e.color = x, (v, v, v, 1.)
    link(oil.outputs[0], ramp.inputs[0])
    link(ramp.outputs[0], p['Roughness'])
    # Local height fields in millimetres. Suppress the grooves away from the joints.
    def value(op, *args):
        node = new('ShaderNodeMath')
        node.operation = op
        for i, x in enumerate(args):
            if isinstance(x, (int,float)):
                node.inputs[i].default_value = x
            else:
                link(x, node.inputs[i])
        return node.outputs[0]
    def dot(direction):
        d = new('ShaderNodeVectorMath')
        d.operation = 'DOT_PRODUCT'
        link(pos.outputs['Object'], d.inputs[0])
        d.inputs[1].default_value = direction
        return d.outputs[1]
    add = lambda x,y: value('ADD',x,y)
    mul = lambda x,y: value('MULTIPLY',x,y)
    sq = lambda x: mul(x,x)
    crease = 0.
    for center, tilt, slant, size in [
            ((17.,-20.,8.),-.19,.26,10.), ((40.,-34.,15.),-.33,.09,11.),
            ((6.,5.,27.),.35,.39,9.), ((25.,10.,39.),.12,.09,10.)]:
        direction = V((1, tilt, slant)).normalized()
        u = add(dot(direction), -direction.dot(V(center)))
        v = add(dot((0., .51, .86)), -.51*center[1]-.86*center[2])
        ripple = mul(add(oil.outputs[0],-.5),1.6)
        curve = add(add(u,mul(.015,sq(v))),ripple)
        envelope = new('ShaderNodeVectorMath')
        envelope.operation = 'DISTANCE'
        link(pos.outputs['Object'],envelope.inputs[0])
        envelope.inputs[1].default_value = center
        mask = value('MAXIMUM',0.,add(1.,mul(-1./size**2,sq(envelope.outputs[1]))))
        for offset, amp, width in [(-1.,.86,.32),(.96,.68,.28),(2.7,.28,.21)]:
            line = add(curve, add(offset,mul(.04*offset, v)))
            groove = value('POWER', 2.71828, mul(-1./(width*width),sq(line)))
            crease = add(crease,mul(mask,mul(amp,groove)))
    relief = new('ShaderNodeBump')
    relief.inputs['Strength'].default_value = .69
    relief.inputs['Distance'].default_value = .39
    # Low, tapering veins across the back of the hand, in object space.
    x,y,z = dot((1.,0.,0.)),dot((0.,1.,0.)),dot((0.,0.,1.))
    veins = 0.
    for x0,y0,z0,dx,dy,dz in [(77,-27,28,.79,-.61,-.27),(87,-12,17,.61,-.79,-.38),
                              (62,-44,25,.56,-.83,-.12)]:
        u=add(x,-x0)
        line=add(add(y,-y0),mul(-dy/dx,u))
        line=add(line,mul(1.6,value('SINE',mul(.22,u))))
        depth=add(add(z,-z0),mul(-dz/dx,u))
        fall=add(mul(.28,sq(line)),add(mul(.006,sq(depth)),mul(.002,sq(u))))
        veins=add(veins,value('POWER',2.71828,mul(-1.,fall)))
    link(add(mul(-1.,crease),mul(1.9,veins)),relief.inputs['Height'])
    link(bump.outputs[0],relief.inputs['Normal'])
    link(relief.outputs[0],p['Normal'])
    shade = new('ShaderNodeMixRGB')
    shade.blend_type = 'MULTIPLY'
    link(add(mul(.54,crease),mul(.27,noise.outputs[0])),shade.inputs[0])
    link(multiply.outputs[0],shade.inputs[1])
    shade.inputs[2].default_value = (.59,.31,.25,1.)
    vein = new('ShaderNodeMixRGB')
    vein.blend_type='MULTIPLY'
    link(mul(.33,veins),vein.inputs[0])
    link(shade.outputs[0],vein.inputs[1])
    vein.inputs[2].default_value=(.50,.84,.96,1.)
    link(vein.outputs[0],p['Base Color'])
    obj = R.mesh('Tripod', points.tolist(), grip.faces[:, ::-1].tolist(), mat)
    layer = obj.data.uv_layers.new()
    tint = obj.data.color_attributes.new(name='Warmth', type='FLOAT_COLOR', domain='CORNER')
    layer = obj.data.uv_layers[0]
    tint = obj.data.color_attributes['Warmth']
    joint = np.min(np.linalg.norm(grip.rest[:,None,:]-grip.joint[None,:,:],axis=2),axis=1)
    ends = np.sum(grip.weights*(grip.links % 3 == 0)*(grip.links > 0),axis=1)
    warm = np.clip(np.exp(-(joint/13.)**2)+ends, 0, 1)
    for loop in obj.data.loops:
        i = loop.vertex_index
        layer.data[loop.index].uv = grip.uv[i]
        tint.data[loop.index].color = (1.04, .99-.19*warm[i], .96-.13*warm[i], 1.)
    sub = obj.modifiers.new('Pads', 'SUBSURF')
    sub.levels = sub.render_levels = 1
    return obj


def detail(hand):
    """Conform the nail beds and the crease edges to the posed surface."""
    bpy.context.view_layer.update()
    hand = hand.evaluated_get(bpy.context.evaluated_depsgraph_get())
    nail = R.material('Nail bed', 0xf3bfa9, .34, 0, 1., 0xe6a48e, .025, (.16, 1, 1))
    R.shader(nail)['Coat Weight'].default_value = .19
    R.shader(nail)['Subsurface Weight'].default_value = .21
    rim = R.material('Free edge', 0xf4d7be, .41)
    def frame(center, normal, axis):
        n = V(normal).normalized()
        t = (V(axis)-n*n.dot(V(axis))).normalized()
        b = n.cross(t)
        def point(u,v,lift=0):
            base = V(center)+t*u+b*v
            hit, place, out, _ = hand.ray_cast(base+18*n, -n, distance=25)
            return place+out*lift if hit else base
        return point
    for center, normal, axis, w, h in [
        ((3.95,-16,5.8),(-.1,-.88,.46),(1,-.04,.17),5.5,5.65),
        ((-5,4,17),(-.45,.13,.88),(1,.19,.56),4.86,4.49)]:
        point = frame(center, normal, axis)
        v = []
        f = []
        for i in range(29):
            u = i/14 - 1
            for j in range(25):
                q = j/12 - 1
                v.append(point(h*u*(1-.26*q*q),w*q*(1-.22*u*u),.06+.42*(1-u*u)*(1-q*q)))
                if i*j:
                    k = len(v)-1
                    f.append((k-26,k-1,k,k-25))
        obj = R.mesh('Nail',v,f,nail)
        obj.data.materials.append(rim)
        for face in obj.data.polygons[:24]:
            face.material_index = 1


def hand():
    points, wrist, axis = grip.tripod()
    obj = skin(points)
    detail(obj)
    start = V(wrist)
    axis = V(axis).normalized()
    drape = R.material('Wool',0x2d2b2d,.93,0,2,0x0d0c12,.36)
    for z,h,r,mat in [(-13,43,35,R.cotton),(-12,1.3,35.55,R.cotton),
                      (16,310,43,drape),(19,2,43.4,drape)]:
        cuff = R.cylinder('Cuff',start+axis*z,r,h,mat,1)
        cuff.rotation_euler = axis.to_track_quat('Z','Y').to_euler()
        cuff.scale.x = 1.19
    R.cylinder('Button',start+axis*1+V((0,0,34)),5.2,3,R.brass,1)
    for item in R.scene.objects:
        item.matrix_world = R.Matrix.Rotation(-.215, 4, 'X') @ item.matrix_basis
        item.location += V((R.gap+151,0,R.height))
    R.magnet()
    for o in R.scene.objects:
        if o.name.startswith(('Magnet','Scribed pole')):
            o.visible_camera = False
    R.light('Table return',(116,-95,118),(185,0,60),108,62,37000,(1.,.72,.52))


def plate(which, file, width, samples):
    if which in ('hand','palm'):
        hand()
        R.table()
        for o in R.scene.objects:
            if o.name.startswith(('Board','Patina','Back')):
                o.visible_camera = False
        R.scene.render.film_transparent = True
    else:
        import leads
        from math import atan2
        tall = which == 'portrait'
        dial = (-80,128) if tall else (23,184)
        eye = (658,-89) if tall else (234,-416)
        zero = atan2(dial[0]-eye[0],dial[1]-eye[1])
        if tall:
            leads.POSTS[:] = [(-136,96),(-42,76)]
            z=leads.RADIUS
            leads.CABLES[:] = [
                [(-141,-6,79), (-138,17,85), (-147,34,66), (-150,52,34),
                 (-152,62,18),(-157,70,z),(-151,78,z),
                 (-146,85,z),(-149,92,24),(-136,96,24)],
                [(-18,-5,79), (-8,11,86),(-4,36,62), (-6,52,29),
                 (-8,68,0.8*29), (4,89,z),(-16,89,z),
                 (-30,89,z),(-30,70,24),(-42,76,24)]]
        else:
            for i,c in enumerate(leads.CABLES):
                for j in range(4,len(c)):
                    x,y,z=c[j]
                    t=min(1,(j-3)/5)
                    c[j]=(x+5*t,y+35*t,z)
                leads.POSTS[i]=c[-1][:2]
        R.table()
        R.coil(live=True)
        R.instrument(live=True,center=dial,zero=zero)
        R.candle(live=True,center=(-248,103) if tall else (-157,63))
    R.shoot(file, width, samples, which)


if __name__ == '__main__':
    plate(sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]))
