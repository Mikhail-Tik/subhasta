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
    link(calc('MULTIPLY',fresnel.outputs[0],.76),mix.inputs[0])
    link(transparent.outputs[0],mix.inputs[1])
    link(refract.outputs[0],mix.inputs[2])
    surface = mix.outputs[0]
    # Long reflected strips on the curved wall. Their strength depends on
    # the surface normal, so the streaks narrow at the shoulder.
    geometry = node('ShaderNodeNewGeometry')
    for angle, color, spread, brightness in [
        (-2.26,0xffc777,1400,.48),(-2.39,0xffc789,6000,.85),
        (-.21,0xbedfff,1100,.54),(-.068,0xf5f9ff,4400,.86)]:
        dot = node('ShaderNodeVectorMath')
        dot.operation = 'DOT_PRODUCT'
        link(geometry.outputs['Normal'],dot.inputs[0])
        angle += 1.0 if x < 0 else 0.
        dot.inputs[1].default_value = (cos(angle),sin(angle),0)
        strip = calc('POWER',calc('MAXIMUM',dot.outputs[1],0.),spread)
        emit = node('ShaderNodeEmission')
        emit.inputs[0].default_value = R.col(color)
        link(calc('MULTIPLY',strip,brightness),emit.inputs[1])
        together = node('ShaderNodeAddShader')
        link(surface,together.inputs[0])
        link(emit.outputs[0],together.inputs[1])
        surface = together.outputs[0]
    # One reflective interface per wall. Treat the exit ray as straight:
    # at this incidence the second Fresnel node otherwise gives total
    # internal reflection to a ray which did not refract on the way in.
    outer = node('ShaderNodeMixShader')
    link(geometry.outputs['Backfacing'],outer.inputs[0])
    link(surface,outer.inputs[1])
    link(transparent.outputs[0],outer.inputs[2])
    link(outer.outputs[0],tree.nodes['Material Output'].inputs[0])
    cover = R.lathe('Glass cover',(x,y,0),profile,mat,128)
    cover.visible_shadow = False
    R.lathe('Brass channel',(x,y,0),[(52,36),(58.5,36),(58.5,40),(57.2,40),
        (57.2,37),(54.9,37),(54.9,41),(52,41),(52,36)],R.brass,112,radius=.24)
    R.ring('Top of channel',(x,y,40),57.85,.65,R.gold)
    R.ring('Inner dial',(x,y,43),54,.84,R.brass)
    R.cylinder('Suspension',(x,y,82),6.4,3,R.brass,.5,40)
    R.cylinder('Knob',(x,y,84),3.8,6,R.gold,1,40)


def candle_top(x, y):
    wax = R.material('Translucent beeswax',0xffd092,.48)
    p = R.shader(wax)
    p['Subsurface Weight'].default_value = .68
    p['Subsurface Scale'].default_value = 4.1
    p['Subsurface Radius'].default_value = (1.,.62,.31)
    p['Emission Color'].default_value = R.col(0xff993c)
    p['Emission Strength'].default_value = .18
    R.lathe('Candle',(x,y,67),[(.01,0),(8,0),(8.8,1),(8.8,21.5),(8.7,23.5),
            (8,24.5),(7.2,24.6),(6,23.7),(4,23),(.01,22.8)], wax)
    R.wire('Charred wick',[(x,y,89.7),(x,y,94),(x-.68,y,96)],.54,R.ink,True)
    fire = R.material('Flame',0xffa444)
    tr = fire.node_tree
    node, link = tr.nodes.new, tr.links.new
    coords = node('ShaderNodeTexCoord')
    parts = node('ShaderNodeSeparateXYZ')
    link(coords.outputs['Generated'],parts.inputs[0])
    def ramp(stops, color=False):
        palette = node('ShaderNodeValToRGB')
        elements = palette.color_ramp.elements
        elements.remove(elements[1])
        for i, (z,c) in enumerate(stops):
            element = elements.new(z) if i else elements[0]
            element.position = z
            element.color = R.col(c) if color else (c,c,c,1)
        link(parts.outputs['Z'],palette.inputs[0])
        return palette.outputs[0]
    tint = ramp([(0,0x1d3887),(.1,0x5476d2),(.19,0x47232b),(.28,0xff8522),
                 (.48,0xffcf74),(.78,0xffa630),(1,0xf45008)],True)
    glow = node('ShaderNodeEmission')
    link(tint,glow.inputs[0])
    glow.inputs[1].default_value = 6.
    alpha = ramp([(0,.06),(.09,.47),(.2,.18),(.38,.91),(.78,.78),(1,.04)])
    edge = node('ShaderNodeLayerWeight')
    opacity = node('ShaderNodeMath')
    opacity.operation = 'MULTIPLY'
    link(edge.outputs['Facing'],opacity.inputs[0])
    link(alpha,opacity.inputs[1])
    mix = node('ShaderNodeMixShader')
    link(opacity.outputs[0],mix.inputs[0])
    link(node('ShaderNodeBsdfTransparent').outputs[0],mix.inputs[1])
    link(glow.outputs[0],mix.inputs[2])
    link(mix.outputs[0],tr.nodes['Material Output'].inputs[0])
    obj = R.lathe('Flame',(x,y,91),[(.1,0),(2.7,1.6),(3.5,4.5),(3.71,7),
        (3.3,10),(1.4,15),(.45,21),(.01,23)],fire,40)
    obj.modifiers.new('Soft edge','SUBSURF').render_levels = 2
    obj.rotation_euler.y = -.10
    obj.visible_shadow = False
    R.light('Glow',(x+2,y-3,100),(x,y,9),14,14,8700,(1,.39,.11))
