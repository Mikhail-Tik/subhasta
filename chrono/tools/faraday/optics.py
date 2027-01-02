"""Glass and candle for the fixed-camera light bake, in millimetres."""
from math import cos, sin, pi
import room as R


def bell(x, y):
    # A 2.1 mm wall, turned down inside the lip. No upper metal ring.
    profile = [(56.9,36.7), (57.1,37.5), (57.1,42), (56.65,73)]
    for i in range(13):
        a = pi*i/24
        profile.append((49.65+7*cos(a),75+7*sin(a)))
    profile.extend([(48,82),(.01,82),(.01,80),(48,80)])
    for i in reversed(range(13)):
        a = pi*i/24
        profile.append((49.65+4.9*cos(a),75+5*sin(a)))
    profile.extend([(54.55,73),(55,42),(55,36.7),profile[0]])
    mat = R.material('Clear crown glass',0xf4fdff,.047)
    tree = mat.node_tree
    node, link = tree.nodes.new, tree.links.new
    def calc(op,a,b):
        n = node('ShaderNodeMath')
        n.operation = op
        link(a,n.inputs[0])
        n.inputs[1].default_value = b
        return n.outputs[0]
    # Preserve transmission through the two walls. In the middle of the
    # dial use a straight-through ray to avoid displacing the live needle.
    fresnel = node('ShaderNodeFresnel')
    fresnel.inputs['IOR'].default_value = 1.49
    transparent = node('ShaderNodeBsdfTransparent')
    transparent.inputs[0].default_value = (.974,.995,1.,1.)
    refract = node('ShaderNodeBsdfGlass')
    refract.inputs['Roughness'].default_value = .035
    refract.inputs['IOR'].default_value = 1.47
    mix = node('ShaderNodeMixShader')
    link(calc('MULTIPLY',fresnel.outputs[0],1.48),mix.inputs[0])
    link(transparent.outputs[0],mix.inputs[1])
    link(refract.outputs[0],mix.inputs[2])
    surface = mix.outputs[0]
    # Long reflected strips on the curved wall. Their strength depends on
    # the surface normal, so the streaks narrow at the shoulder.
    geometry = node('ShaderNodeNewGeometry')
    for angle, color, spread, brightness in [
        (-2.26,0xffc777,700,1.65),(-2.39,0xffc789,5800,1.4),
        (-.21,0xbedfff,470,1.18),(-.068,0xf5f9ff,3600,1.65)]:
        dot = node('ShaderNodeVectorMath')
        dot.operation = 'DOT_PRODUCT'
        link(geometry.outputs['Normal'],dot.inputs[0])
        dot.inputs[1].default_value = (cos(angle),sin(angle),0)
        strip = calc('POWER',calc('MAXIMUM',dot.outputs[1],0.),spread)
        emit = node('ShaderNodeEmission')
        emit.inputs[0].default_value = R.col(color)
        link(calc('MULTIPLY',strip,brightness),emit.inputs[1])
        together = node('ShaderNodeAddShader')
        link(surface,together.inputs[0])
        link(emit.outputs[0],together.inputs[1])
        surface = together.outputs[0]
    link(surface,tree.nodes['Material Output'].inputs[0])
    cover = R.lathe('Glass cover',(x,y,0),profile,mat,128)
    cover.visible_shadow = False
    R.lathe('Brass channel',(x,y,0),[(52,36),(58.5,36),(58.5,40),(57.2,40),
        (57.2,37),(54.9,37),(54.9,41),(52,41),(52,36)],R.brass,112,radius=.24)
    R.ring('Top of channel',(x,y,40),57.85,.65,R.gold)
    R.ring('Inner dial',(x,y,43),54,.84,R.brass)
    R.cylinder('Suspension',(x,y,82),6.4,3,R.brass,.5,40)
    R.cylinder('Knob',(x,y,84),3.8,6,R.gold,1,40)
