"""Roadside sprigs and silver birches, in metres. Blender 4.3.

build(height_at) plants the actual meshes. Atlas and test scenes live in
grove_atlas.py. They use the same meshes, not approximations or photographs.
"""
from math import sin, cos, sqrt, pi, tau
from random import Random

import bpy
from mathutils import Vector

UP = Vector((0, 0, 1))


def head(phi):
    return Vector((cos(phi), sin(phi), 0))


class Form:
    def __init__(self):
        self.v = []
        self.f = []
        self.paint = []

    def face(self, color, *corners):
        self.f.append(corners)
        self.paint.append(color)

    def stem(self, points, radii, color, n):
        # Transport a cross section, avoiding visible twists in thin twigs.
        normal = Vector((1, 0, 0))
        for i, (p, r) in enumerate(zip(points, radii)):
            direction = (points[min(i + 1, len(points) - 1)] - points[max(i - 1, 0)]).normalized()
            cross = direction.cross(normal).normalized()
            normal = cross.cross(direction).normalized()
            base = len(self.v)
            for j in range(n):
                theta = j * tau / n
                self.v.append(p + normal * (cos(theta) * r) + cross * (sin(theta) * r))
                if i:
                    a, b = base + j, base + (j + 1) % n
                    self.face(color, a - n, b - n, b, a)

    def blade(self, path, w, color, light=None):
        # A tapered ribbon, with a lighter tip where the grass is dry.
        k = len(self.v)
        for i, p in enumerate(path[:-1]):
            edge = w * (1 - i / len(path)) ** .8
            self.v.extend((p - edge, p + edge))
            if i:
                self.face(color, k - 2, k - 1, k + 1, k)
            k += 2
        self.v.append(path[-1])
        self.face(light if light is not None else color, k - 2, k - 1, k)

    def mesh(self, name, materials):
        m = bpy.data.meshes.new(name)
        m.from_pydata(self.v, [], self.f)
        for mat in materials:
            m.materials.append(mat)
        m.polygons.foreach_set('material_index', self.paint)
        m.polygons.foreach_set('use_smooth', [True] * len(self.paint))
        m.update()
        return m


def material(name, rgb, thin=.23):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, link = m.node_tree.nodes, m.node_tree.links.new
    p = nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value = (*rgb, 1)
    p.inputs['Roughness'].default_value = .77
    p.inputs['Specular IOR Level'].default_value = .22
    if thin:
        t = nodes.new('ShaderNodeBsdfTranslucent')
        t.inputs['Color'].default_value = (*(min(1., f * 1.65) for f in rgb), 1)
        blend = nodes.new('ShaderNodeMixShader')
        blend.inputs[0].default_value = thin
        link(p.outputs['BSDF'], blend.inputs[1])
        link(t.outputs[0], blend.inputs[2])
        link(blend.outputs[0], nodes.get('Material Output').inputs[0])
    return m


def bark():
    m = material('Birch · papery skin', (.6, .57, .49), 0)
    nodes, link = m.node_tree.nodes, m.node_tree.links.new
    p = nodes.get('Principled BSDF')
    coord = nodes.new('ShaderNodeTexCoord')
    scale = nodes.new('ShaderNodeVectorMath')
    scale.operation = 'MULTIPLY'
    scale.inputs[1].default_value = (7., 7., 60.)
    noise = nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 1.
    noise.inputs['Detail'].default_value = 3.
    noise.inputs['Roughness'].default_value = .67
    link(coord.outputs['Object'], scale.inputs[0])
    link(scale.outputs[0], noise.inputs['Vector'])
    ramp = nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = .31
    ramp.color_ramp.elements[0].color = (.026, .015, .01, 1)
    ramp.color_ramp.elements[1].position = .68
    ramp.color_ramp.elements[1].color = (.65, .62, .57, 1)
    ramp.color_ramp.elements.new(.384).color = (.422, .397, .34, 1)
    link(noise.outputs[0], ramp.inputs[0])
    # Rough dark bark and lichen at the butt, fading into pale paper.
    sep = nodes.new('ShaderNodeSeparateXYZ')
    link(coord.outputs['Generated'], sep.inputs[0])
    dirt = nodes.new('ShaderNodeTexNoise')
    dirt.inputs['Scale'].default_value = 4.75
    dirt.inputs['Detail'].default_value = 5.
    link(coord.outputs['Object'], dirt.inputs[0])
    grime = nodes.new('ShaderNodeMath')
    grime.operation = 'MULTIPLY_ADD'
    link(sep.outputs['Z'], grime.inputs[0])
    grime.inputs[1].default_value = 2.4
    link(dirt.outputs[0], grime.inputs[2])
    blend = nodes.new('ShaderNodeMapRange')
    blend.inputs['From Min'].default_value = .54
    blend.inputs['From Max'].default_value = .84
    link(grime.outputs[0], blend.inputs[0])
    mix = nodes.new('ShaderNodeMixRGB')
    mix.inputs[1].default_value = (.047, .036, .023, 1)
    link(blend.outputs[0], mix.inputs[0])
    link(ramp.outputs[0], mix.inputs[2])
    link(mix.outputs[0], p.inputs['Base Color'])
    bump = nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = .34
    bump.inputs['Distance'].default_value = .006
    link(noise.outputs[0], bump.inputs['Height'])
    link(bump.outputs[0], p.inputs['Normal'])
    return m


def trees():
    mats = [bark(), material('Birch · fork', (.13, .084, .044), 0),
            material('Birch · shoot', (.053, .036, .017), 0)]
    for i, leaf in enumerate(((.066, .104, .019), (.105, .141, .027), (.173, .185, .033),
                              (.214, .19, .038), (.135, .165, .028), (.258, .184, .025))):
        mats.append(material('Birch · leaf ' + str(i), leaf, .42))
    return [birch(i, mats) for i in range(3)]


def birch(variant, mats):
    rand = Random(234 + variant * 321)
    u = rand.uniform
    fine = variant < 2
    g = Form()
    height = (10.8, 9.7, 9.6)[variant]
    slant = head(u(0, tau)) * u(.4, .94)
    def trunk(k):
        return slant * k + Vector((.124 * sin(8 * k), .155 * sin(6 * k), height * k))
    def radius(k):
        return .141 * (1 - k) ** .77 + .007 + (.07 * (1 - k * 15) ** 2 if k < 1 / 15 else 0.)
    levels = [-.035] + [i/36 for i in range(37)]
    g.stem([trunk(k) for k in levels], [radius(k) for k in levels], 0, 14)
    for i in range(8):
        phi = u(0, tau)
        g.stem([trunk(.103), head(phi) * .153 + UP * .14, head(phi) * .41 - UP * .087],
               [.025, .083, .037], 0, 7)
    # Each drooping shoot carries alternating leaves attached at their stems.
    def spray(origin, along, end, tint):
        arc = UP * u(.045, .15)
        def stem(k):
            return origin + end * k + arc * sin(k * pi)
        g.stem([origin, stem(.54), stem(1)], [.0048, .0029, .0009], 2, 3)
        rotation = u(0, tau)
        n = rand.randint(10, 15) if fine else rand.randint(6, 10)
        for h in range(n):
            k = (h + rand.random()) / n
            p = stem(k)
            a = rotation + h * 2.62
            growth = (head(a) + UP * u(-1.1, .71) + along * .25).normalized()
            d = u(.051, .111) * (1. if fine else 1.65)
            w = growth.cross(head(a + u(-.65, .65)) * .69 + UP * u(-1., 1.)).normalized() * (.37 * d)
            mid = p + growth * (.38 * d)
            j = len(g.v)
            g.v.extend((p, mid - w, p + growth * d - UP * (.19 * d), mid + w))
            shade = tint if rand.random() < .6 else rand.randint(3, 7)
            g.face(shade, j, j + 1, j + 2, j + 3)

    count = (31, 27, 21)[variant]
    for i in range(count):
        k = .252 + .736 * (i + rand.random()) / count
        phase = i * 2.399 + u(-.31, .31)
        out, left = head(phase), head(phase + .5 * pi)
        span = (2.98 - 1.6 * k) * u(.87, 1.25) * min(1., (1 - k) * 8 + .3)
        start = trunk(k)
        rise = UP * u(.54, 1.7)
        curve = left * u(-.62, .62)
        def bough(t):
            return start + out * (span * t) + (curve + UP * .47) * sin(t * pi) + rise * t
        r = radius(k) * .33
        b = [bough(j / 8) for j in range(9)]
        g.stem(b, [r * (1 - .11 * j) for j in range(9)], 0 if k < .66 else 1, 7)
        # Broken lower branches and scars around the crotches.
        if k < .68:
            spot = start + out * (radius(k) * .94)
            g.stem([spot - UP * .038, spot + UP * .045, spot + UP * .092],
                   [r * .58, r * 1.73, r * .14], 2, 7)
        for j in range(10 if fine else 7):
            f = .21 + .77 * (j + rand.random()) / (10 if fine else 7)
            d = out * u(.34, .77) + left * ((-1) ** j * u(.35, .92)) + UP * u(-.28, .52)
            p = bough(f)
            def twig(t):
                return p + d * t + UP * (.21 * sin(t * pi))
            g.stem([twig(t) for t in (0, .36, .69, 1)], [.014, .011, .006, .003], 2, 4)
            tint = rand.choice((3, 4, 4, 5, 6, 7, 7, 7, 3, 4, 8))
            gravity = u(.48, .95)
            for q in range(5 if fine else 4):
                t = u(.34, .63) if q < 2 else u(.72, 1)
                tail = (head(phase + u(-1.59, 1.59)) * u(.16, .56)
                        - UP * u(.18, gravity) + left * u(-.22, .22))
                spray(twig(t), out, tail, tint)
    # Jagged lenticels interrupt the silver skin, with denser dark knots
    # beneath old forks. They grow around the surface, not on decal cards.
    for i in range(95 if fine else 30):
        k = u(.033, .79)
        phi = u(0, tau)
        size = u(.09, .4) if i % 7 else u(.38, .77)
        half = u(.004, .023) if i % 7 else u(.015, .047)
        j = len(g.v)
        for q in range(7):
            t = q / 6
            extent = half * sin(.007 + t * 3.126) ** .55
            v = head(phi + (2 * t - 1) * size)
            for sign in (-1, 1):
                k1 = k + (u(-.003, .003) + sign * extent * u(.62, 1.3)) / height
                g.v.append(trunk(k1) + v * (radius(k1) + .0018))
            if q:
                g.face(2, j - 2, j, j + 1, j - 1)
            j += 2
    for i in range(3 + variant):
        a = i * 2.399 + variant * 2
        p = trunk(.154 + .024 * i + u(-.012, .012))
        direction = head(a)
        span = u(.17, .48)
        tip = p + direction * span + UP * .193
        g.stem([p, p + direction * .164 + UP * .09, tip],
               [.031, .024, .015], 2, 5)
        if i == 0:
            knee = tip + direction * .283 - UP * .072
            g.stem([tip, knee, knee + direction * .26 + UP * .075],
                   [.011, .008, .002], 2, 4)
            g.stem([knee, knee + head(a + .97) * .265 + UP * .143], [.006, .002], 2, 3)
    return g.mesh('Birch crown and trunk ' + str(variant), mats)


def grass():
    colors = ((.112, .127, .031), (.17, .194, .055), (.19, .14, .043), (.24, .213, .068),
              (.088, .122, .024), (.39, .306, .129), (.478, .39, .179), (.45, .257, .034),
              (.542, .503, .356), (.074, .081, .018), (.153, .159, .049))
    mats = [material('Verge · grass ' + str(i), c, .35) for i, c in enumerate(colors)]
    return [tuft(i, mats) for i in range(11)]


def tuft(i, mats):
    rand = Random(337 + i * 461)
    u = rand.uniform
    g = Form()
    dry = i in (0, 3, 6, 9)
    high = (.16, .26, .21, .37, .33, .26, .31, .22, .21, .27, .16)[i]
    lean = head(rand.random() * tau) * (.108 if i in (0, 2, 5, 10) else .05)
    for j in range(rand.randint(44, 68) if i < 8 else 17):
        a = rand.random() * tau
        axis = head(a)
        p = head(rand.random() * tau) * u(.005, .129) - UP * .011
        h = u(.27, 1.) * high
        w = head(a + pi * .5 + u(-1., 1.)) * u(.0019, .0051)
        drift = axis * u(.014, .148) + lean
        bow = h * u(.045, .56)
        ochre = rand.random() < (.63 if dry else .21)
        col = rand.choice((2, 3, 5)) if ochre else rand.choice((0, 1, 4, 9, 10))
        def blade(t):
            return p + UP * ((h + bow) * t - bow * t * t * 1.7) + drift * (t * t)
        stages = [0, .3, .57, .81, 1] if i < 8 else [0, .57, 1]
        g.blade([blade(t) for t in stages], w, col, 5 if ochre else 3)
    if i in (1, 3, 4, 5, 6, 7):
        for j in range(3 if i in (1, 5) else 6):
            p = head(u(0, tau)) * u(.01, .109) - UP * .012
            axis = head(u(0, tau))
            h = min(.445, high * u(1.02, 1.48))
            drift = axis * u(.026, .1) + lean * .65
            def stalk(t):
                return p + UP * (h * t) + drift * (t * t)
            g.stem([stalk(k/4) for k in range(5)], [.0019, .0017, .0015, .0012, .0008], 2 if dry else 0, 3)
            if i in (1, 5):
                for whorl in range(5):
                    d = head(whorl * 2.4)
                    base = stalk(u(.21, .88))
                    g.blade([base, base + d * .032 + UP * .025, base + d * .05 + UP * .051],
                            UP.cross(d) * .0087, 4)
                for k in range(7):
                    d = head(k * tau/7)
                    g.blade([stalk(1.), stalk(1.) + d * .009,
                             stalk(1.) + d * .016 + UP * u(.001, .007)], UP.cross(d) * .006, 8 if i == 1 else 7)
            else:
                for k in range(13):
                    t = .847 + k * .0118
                    d = head(k * 2.4)
                    pos = stalk(t)
                    end = pos + d * u(.003, .015) + UP * u(.012, .043) + drift * .093
                    g.blade([pos, end.lerp(pos, .51), end], UP.cross(d) * u(.0028, .0046), 6)
    return g.mesh('Roadside · tuft ' + str(i), mats)


def instance(mesh, name, pos, angle=0., scale=None, collection=None):
    o = bpy.data.objects.new(name, mesh)
    o.location = pos
    o.rotation_euler.z = angle
    if scale:
        o.scale = scale
    (collection or bpy.context.scene.collection).objects.link(o)
    return o


def build(ground):
    foliage = bpy.data.collections.new('Grove · 3D')
    bpy.context.scene.collection.children.link(foliage)
    clumps, birches = grass(), trees()
    rng = Random(6622)
    u = rng.uniform
    for i, (x, y, k, s) in enumerate((
            (6.11, 10.26, 0, 1.09), (7.12, 14.41, 2, .61), (11.62, 16.94, 1, .87),
            (6.34, 22.45, 1, .86), (9.15, 23.97, 2, 1.19), (5.84, 29.12, 2, .65),
            (11.86, 36.58, 2, 1.33), (6.79, 47.89, 2, 1.22), (6.1, 51.8, 2, .73),
            (10.46, 60.99, 2, 1.08), (8.37, 81.25, 2, 1.22),
            (-16.93, 20.89, 2, .92), (-16.78, 24., 2, 1.07), (-20.9, 26.52, 2, 1.21),
            (-20.3, 31.7, 2, .7), (-37.1, 60.1, 2, .9), (-40.2, 60.99, 2, 1.35),
            (-41.4, 69.1, 2, 1.34), (-55.46, 93.1, 2, .98))):
        instance(birches[k], 'Birch %02d' % i, (x, y, ground(x, y) - .004),
                 u(0, tau), (s, s, s * u(.91, 1.09)), foliage)

    def sow(x, y, k, size):
        h = size * u(.74, 1.06) * (.93 + .24 * sin(.53 * y + 1.73 * x))
        w = size * u(.91, 1.41)
        instance(clumps[k], 'Grass', (x, y, ground(x, y) - .01), u(0, tau), (w, w * u(.75, 1.24), h), foliage)

    def margin(y):
        return 3.52 + .078 * sin(1.51 * y) + .12 * cos(.43 * y)
    for _ in range(945):
        y = u(1.84, 17.)
        dx = u(0, 3.61)
        x = margin(y) + dx
        seed = rng.random()
        k = rng.choice((3, 4, 6)) if seed < .23 else rng.choice((1, 5)) if seed < .27 else rng.choice((0, 2, 2, 7))
        if dx < .27:
            k = rng.choice((0, 2, 9))
        sow(x, y, k, u(.64, 1.2) * min(1., .42 + 1.24 * dx))
    for _ in range(250):
        y = u(2., 23.)
        sow(margin(y) - u(.02, .22), y, rng.choice((9, 10)), u(.24, .56))
    # Narrow tongues of longer grass survive between the worn margins.
    for _ in range(325):
        y = u(2.58, 10.63)
        dx = u(.075, 2.08)
        x = margin(y) + dx
        s = .85 + .22 * sin(6.23 * y + .89 * x)
        k = rng.choice((1, 2, 3, 4, 5, 6, 7))
        sow(x, y, k, s * u(.87, 1.44) * min(1., .52 + 1.14 * dx))
    for _ in range(1660):
        x, y = u(3.5, 11.9), u(3.7, 45.)
        if x < 7.1 and y < 17.:
            continue
        d = max(.28, min(1., x - 3.11))
        sow(x, y, rng.choice((8, 9, 10, 10)), u(1.11, 1.79) * d)
    for _ in range(250):
        y = u(45., 62.)
        sow(u(3.89, 7.), y, rng.choice((8, 9, 10)), u(.85, 1.32))
    print('Birches and grass', len(foliage.objects), 'instances,',
          sum(sum(len(f.vertices) - 2 for f in m.polygons) for m in clumps + birches), 'unique triangles')
