"""What the street is made of, for Cycles. Every thing carries its colour point by point (`tint`); the material adds the grain."""
import bpy

#        rough, spec, grain scale, grain depth (colour), bump, bump scale
KIND = {'iron': (.48, .35, 14, .28, .15, 60), 'gilt': (.34, .7, 9, .30, .12, 40), 'granite': (.75, .25, 38, .42, .25, 30), 'snow': (.62, .22, 26, .05, .35, 46),
        'wood': (.7, .2, 7, .38, .3, 18), 'plaster': (.92, .1, .55, .16, .10, 9), 'ice': (.28, .4, 3, .3, .1, 5), 'cloth': (.95, .05, 60, .25, .35, 260),
        'hide': (.42, .3, 40, .22, .12, 220), 'hair': (.55, .25, 30, .2, 0, 1), 'leather': (.45, .35, 22, .3, .2, 60), 'paint': (.32, .45, 6, .16, .05, 20), 'straw': (.85, .1, 20, .3, 0, 1), 'pane': (.08, .6, 2, .3, 0, 1),
        'floor': (.36, .4, 9, .30, .05, 60), 'mahogany': (.24, .5, 5, .34, .02, 40), 'paper': (.9, .1, 40, .04, .04, 90), 'ink': (.6, .2, 8, .1, 0, 1), 'wax': (.35, .4, 8, .08, 0, 1), 'porcelain': (.14, .5, 3, .04, 0, 1),
        'feather': (.7, .2, 60, .12, 0, 1), 'patent': (.16, .5, 8, .1, 0, 1), 'mirror': (.03, .5, 1, 0, 0, 1), 'muslin': (.95, .05, 90, .08, .1, 300)}
_made = {}


def get(name):
    if name in _made:
        return _made[name]
    m = bpy.data.materials.new('s-' + name)
    m.use_nodes = True
    N, L = m.node_tree.nodes, m.node_tree.links
    b = N['Principled BSDF']
    a = N.new('ShaderNodeAttribute')
    a.attribute_name = 'tint'
    if name == 'glass':
        b.inputs['Roughness'].default_value, b.inputs['Alpha'].default_value = .05, .26
        L.new(a.outputs['Color'], b.inputs['Base Color'])
        _made[name] = m
        return m
    rough, spec, sc, deep, bump, bs = KIND[name]
    b.inputs['Roughness'].default_value, b.inputs['Specular IOR Level'].default_value = rough, spec
    if name == 'mirror':
        b.inputs['Metallic'].default_value, b.inputs['Roughness'].default_value = 1, .03
    if name == 'muslin':
        b.inputs['Alpha'].default_value = .5
    if name == 'gilt':
        b.inputs['Metallic'].default_value = .85
    co = N.new('ShaderNodeTexCoord')
    n = N.new('ShaderNodeTexNoise')
    n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = sc, 7
    L.new(co.outputs['Object'], n.inputs['Vector'])
    r = N.new('ShaderNodeMapRange')
    r.inputs['From Min'].default_value, r.inputs['From Max'].default_value = .3, .7
    r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = 1 - deep, 1 + deep
    L.new(n.outputs[0], r.inputs[0])
    k = N.new('ShaderNodeMix')
    k.data_type, k.blend_type = 'RGBA', 'MULTIPLY'
    k.inputs['Factor'].default_value = 1
    L.new(a.outputs['Color'], k.inputs['A'])
    L.new(r.outputs[0], k.inputs['B'])
    L.new(k.outputs['Result'], b.inputs['Base Color'])
    if bump:
        n2 = N.new('ShaderNodeTexNoise')
        n2.inputs['Scale'].default_value, n2.inputs['Detail'].default_value = bs, 5
        L.new(co.outputs['Object'], n2.inputs['Vector'])
        h = N.new('ShaderNodeBump')
        h.inputs['Strength'].default_value, h.inputs['Distance'].default_value = bump, .01 if name != 'plaster' else .03
        L.new(n2.outputs[0], h.inputs['Height'])
        L.new(h.outputs[0], b.inputs['Normal'])
    if name == 'snow':
        b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Scale'].default_value = .0, .02
    _made[name] = m
    return m
