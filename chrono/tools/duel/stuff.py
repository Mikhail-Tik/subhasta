"""What things are made of, for Cycles. Pictures: TEX holds the CC0 maps taken out of courier/camp.glb (skin, wool, bark: chrono/LICENSES.md)."""
import os
import bpy
import numpy as np

TEX = os.environ.get('TEX', '/home/user/w')
lin = lambda h: tuple((c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4) for c in (((h >> s) & 255) / 255 for s in (16, 8, 0)))

#            colour      weave  bump  rough
SKIN_MEAN = (0.776, 0.423, 0.287)
CLOTH = {'greatcoat': (0x8d897f, 9, .30, .95), 'lining': (0x75675a, 14, .15, .9), 'greycoat': (0x77756e, 9, .22, .95), 'shuba': (0x4b453e, 9, .22, .95), 'blackcloth': (0x35333b, 12, .16, .9), 'browncloth': (0x54432f, 9, .2, .95), 'trousers': (0x3a3a40, 12, .16, .9),
         'redcloth': (0x7e2420, 12, .15, .9), 'whitecloth': (0xb9b4a8, 12, .15, .9), 'velvet': (0x141317, 0, 0, .8), 'silk': (0x15151a, 0, 0, .5), 'whitesilk': (0xb4b0a8, 0, 0, .6), 'felt': (0x1d1b1c, 22, .12, .7),
         'glove': (0x5d4a36, 0, .1, .6), 'boot': (0x1b1817, 0, .1, .45), 'patent': (0x121113, 0, 0, .25), 'undercoat': (0x1f1610, 20, .5, 1.), 'silver': (0xa8a69f, 0, 0, .35), 'button': (0x2a2523, 0, 0, .4), 'silkbutton': (0x17161a, 0, 0, .5),
         'piping': (0x8c2a22, 0, 0, .9), 'snow': (0xe6ebf2, 0, 0, .9)}
_made = {}


def image(name, data=False):
    im = bpy.data.images.get(name) or bpy.data.images.load(f'{TEX}/{name}')
    if data:
        im.colorspace_settings.name = 'Non-Color'
    return im


def get(name):
    if name in _made:
        try:
            _made[name].name
            return _made[name]
        except ReferenceError:
            _made.clear()
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    N, L = t.nodes, t.links
    b = N['Principled BSDF']
    b.inputs['Specular IOR Level'].default_value = .2
    if name == 'skin':
        i = N.new('ShaderNodeTexImage')
        i.image = image('tex-light.png')
        uv = N.new('ShaderNodeUVMap')
        uv.uv_map = 'art'
        L.new(uv.outputs[0], i.inputs[0])
        a = N.new('ShaderNodeAttribute')
        a.attribute_name = 'tint'
        k = N.new('ShaderNodeMix')
        k.data_type, k.blend_type = 'RGBA', 'MULTIPLY'
        k.inputs['Factor'].default_value = 1
        soft = N.new('ShaderNodeMix')                                 # the freckles of the model whose skin it was are his, not theirs
        soft.data_type = 'RGBA'
        soft.inputs['Factor'].default_value = .42
        soft.inputs['B'].default_value = (*SKIN_MEAN, 1)
        L.new(i.outputs[0], soft.inputs['A'])
        L.new(soft.outputs['Result'], k.inputs['A'])
        L.new(a.outputs['Color'], k.inputs['B'])
        L.new(k.outputs['Result'], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = .5
        b.inputs['Subsurface Weight'].default_value = .18
        b.inputs['Subsurface Radius'].default_value = (.9, .32, .18)
        b.inputs['Subsurface Scale'].default_value = .006
        h = N.new('ShaderNodeBump')
        h.inputs['Strength'].default_value, h.inputs['Distance'].default_value = .42, .001
        L.new(i.outputs[0], h.inputs['Height'])
        L.new(h.outputs[0], b.inputs['Normal'])
    elif name == 'shade':
        a = N.new('ShaderNodeAttribute')
        a.attribute_name = 'tint'
        L.new(a.outputs['Color'], b.inputs['Base Color'])
        b.inputs['Roughness'].default_value = .55
    else:
        c, weave, bump, rough = CLOTH[name]
        rgb = lin(c)
        b.inputs['Roughness'].default_value = rough
        co = N.new('ShaderNodeTexCoord')
        n = N.new('ShaderNodeTexNoise')
        n.inputs['Scale'].default_value, n.inputs['Detail'].default_value = 7, 6
        L.new(co.outputs['Object'], n.inputs['Vector'])
        r = N.new('ShaderNodeMapRange')
        r.inputs['To Min'].default_value, r.inputs['To Max'].default_value = .72, 1.25
        L.new(n.outputs[0], r.inputs[0])
        k = N.new('ShaderNodeMix')
        k.data_type, k.blend_type = 'RGBA', 'MULTIPLY'
        k.inputs['Factor'].default_value = 1
        k.inputs['A'].default_value = (*rgb, 1)
        L.new(r.outputs[0], k.inputs['B'])
        last = k.outputs['Result']
        if weave:
            i = N.new('ShaderNodeTexImage')
            i.image, i.projection, i.projection_blend = image('tex-wool-H.png', True), 'BOX', .3
            s = N.new('ShaderNodeMapping')
            s.inputs['Scale'].default_value = (weave,) * 3
            L.new(co.outputs['Object'], s.inputs[0])
            L.new(s.outputs[0], i.inputs[0])
            q = N.new('ShaderNodeMapRange')
            q.inputs['To Min'].default_value, q.inputs['To Max'].default_value = .55, 1.4
            L.new(i.outputs[0], q.inputs[0])
            k2 = N.new('ShaderNodeMix')
            k2.data_type, k2.blend_type = 'RGBA', 'MULTIPLY'
            k2.inputs['Factor'].default_value = 1
            L.new(last, k2.inputs['A'])
            L.new(q.outputs[0], k2.inputs['B'])
            last = k2.outputs['Result']
            h = N.new('ShaderNodeBump')
            h.inputs['Strength'].default_value, h.inputs['Distance'].default_value = bump, .004
            L.new(i.outputs[0], h.inputs['Height'])
            L.new(h.outputs[0], b.inputs['Normal'])
        L.new(last, b.inputs['Base Color'])
        if name == 'silver':
            b.inputs['Metallic'].default_value = .0
    _made[name] = m
    return m


def tint(o, C):
    a = o.data.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT')
    C = np.asarray(C, 'f4')
    a.data.foreach_set('color', np.concatenate([C, np.ones((len(C), 1), 'f4')], 1).ravel())
