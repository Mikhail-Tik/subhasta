"""The supply column for one exposure. Right, forward, up, in metres.

The near cart follows courier/road.ts and baggage.ts. Each pair of wheels
rides in the same two ruts. The seated driver and foot soldiers are made for
this view. No replacement of the game's models, controls, or encounters.
"""
from functools import lru_cache
from math import sin, cos, exp, tau, pi
from pathlib import Path
from random import Random
import json
import struct

import bpy
import numpy as np
from mathutils import Euler, Vector

SOURCE = Path(__file__).resolve().parents[2] / 'src' / 'field3d' / 'courier'
SIGNS = (-1, 1)


def surfaces():
    # Albedos are linear. Dust, rough weave and the raised grain of wood
    # must keep their colour in indirect light as well as direct sunlight.
    def make(name, colour, rough=.74, metal=0., texture=None):
        mat = bpy.data.materials.new("March / " + name)
        mat.use_nodes = True
        nodes, link = mat.node_tree.nodes, mat.node_tree.links.new
        body = nodes.get("Principled BSDF")
        body.inputs['Base Color'].default_value = (*colour, 1.)
        body.inputs['Roughness'].default_value = rough
        body.inputs['Metallic'].default_value = metal
        if texture:
            coord = nodes.new("ShaderNodeTexCoord")
            axes = nodes.new('ShaderNodeVectorMath')
            axes.operation = 'MULTIPLY'
            axes.inputs[1].default_value = texture
            noise = nodes.new('ShaderNodeTexNoise')
            noise.inputs['Scale'].default_value = 1.
            noise.inputs['Detail'].default_value = 4.
            noise.inputs['Roughness'].default_value = .64
            link(coord.outputs['Object'], axes.inputs[0])
            link(axes.outputs[0], noise.inputs['Vector'])
            ramp = nodes.new('ShaderNodeValToRGB')
            for stop, position, value in zip(ramp.color_ramp.elements, (.28, .7), (.25, 1.6)):
                stop.position = position
                stop.color = (*(x * value for x in colour), 1.)
            link(noise.outputs['Fac'], ramp.inputs[0])
            link(ramp.outputs[0], body.inputs['Base Color'])
            bump = nodes.new('ShaderNodeBump')
            bump.inputs['Strength'].default_value = .36
            bump.inputs['Distance'].default_value = .007
            link(noise.outputs['Fac'], bump.inputs['Height'])
            link(bump.outputs[0], body.inputs['Normal'])
        return mat

    return {
        'plank': make('wheelwright', (.235, .113, .045), texture=(4, 5, 158)),
        'oak': make('oak', (.142, .076, .032), texture=(6, 4, 69)),
        'stock': make('gunstock', (.106, .044, .015), .57),
        'iron': make('forged iron', (.077, .059, .044), .47, .54),
        'steel': make('steel', (.305, .29, .261), .31, .84),
        'brass': make('brass', (.492, .276, .074), .43, .78),
        'cover': make('sacking', (.377, .265, .137), .86, texture=(42, 49, 75)),
        'sack': make('linen', (.31, .237, .148), .83, texture=(28, 34, 56)),
        'rope': make('hemp', (.362, .247, .111), .77),
        'rope2': make('tarred twine', (.134, .092, .045), .76),
        'hide': make('bay', (.171, .052, .018), .42),
        'hair': make('mane', (.027, .014, .008), .55),
        'leather': make('bridle', (.055, .022, .011), .53),
        'black': make('boot leather', (.023, .018, .014), .55),
        'coat': make('green wool', (.025, .065, .046), .81),
        'wool': make('greatcoat', (.147, .123, .096), .85),
        'seam': make('edge of wool', (.077, .059, .045), .83),
        'felt': make('shako', (.022, .021, .018), .83),
        'strap': make('buff leather', (.52, .431, .286), .71),
        'roll': make('rolled cloth', (.203, .17, .115), .89),
        'pants': make('trousers', (.396, .352, .269), .82),
        'skin': make('skin', (.351, .174, .09), .67),
        'pack': make('knapsack', (.095, .056, .029), .83),
        'red': make('collar', (.214, .024, .013), .87),
    }


@lru_cache(maxsize=None)
def circle(n):
    return [(cos(i*tau/n), sin(i*tau/n)) for i in range(n)]


class Parts:
    """Connected profiles for cloth and castings, batched by role."""
    def __init__(self):
        self.points, self.faces, self.mats, self.shading = [], [], [], []

    def face(self, indices, dye, smooth=False):
        self.faces.append(indices)
        self.mats.append(dye)
        self.shading.append(smooth)

    def rows(self, rings, dye, smooth=True, cap=True):
        index = len(self.points)
        n = len(rings[0])
        for r, ring in enumerate(rings):
            self.points.extend(ring)
            if not r:
                continue
            for j in range(n):
                a, b = index + j, index + (j+1) % n
                self.face((a, b, b+n, a+n), dye, smooth)
            index += n
        if cap:
            start = index - (len(rings)-1)*n
            self.face(tuple(reversed(range(start, start+n))), dye)
            self.face(tuple(range(index, index+n)), dye)

    def profile(self, sections, dye, n=10, wrinkle=0.):
        # sections (x, y, z, radius x, radius y)
        self.rows([[(x+rx*a*(1+wrinkle*sin(21*a+6*z)),
                     y+ry*b*(1+wrinkle*cos(15*a-9*z)), z)
                    for a, b in circle(n)]
                   for x, y, z, rx, ry in sections], dye)

    def ball(self, p, r, dye, n=10):
        x, y, z = p
        w, d, h = r
        angle = [pi*(i/(n//2)-.5) for i in range(n//2+1)]
        self.profile([(x, y, z+h*sin(t), w*max(.016, cos(t)), d*max(.016, cos(t)))
                      for t in angle], dye, n)

    def board(self, p, size, dye, rotation=(0, 0, 0), bevel=.003):
        basis = Euler(rotation).to_matrix()
        a, b, c = [d/2 for d in size]
        r = min(a*.38, b*.38, c*.38, bevel)
        def row(z, d):
            w, h, j, k = a-d, b-d, a-r, b-r
            return [Vector(p)+basis@Vector((x,y,z)) for x,y in
                    ((w, k), (j, h), (-j,h), (-w,k), (-w,-k), (-j,-h), (j,-h), (w,-k))]
        self.rows([row(-c, .91*r), row(-c+r, 0), row(c-r, 0), row(c, .91*r)], dye, False)

    def tube(self, points, widths, dye, n=7):
        p = [Vector(v) for v in points]
        rings = []
        tangent = (p[1]-p[0]).normalized()
        axis = tangent.orthogonal().normalized()
        for i, pt in enumerate(p):
            t = (p[min(i+1, len(p)-1)]-p[max(i-1, 0)]).normalized()
            axis = (axis-t*axis.dot(t)).normalized()
            other = t.cross(axis)
            r = widths[i] if isinstance(widths, (tuple, list)) else widths
            rings.append([pt + (axis*a+other*b)*r for a,b in circle(n)])
        self.rows(rings, dye)

    def turn(self, start, shift, rotation=(0., 0., 0.), scale=1.):
        m = Euler(rotation).to_matrix()
        off = Vector(shift)
        for i in range(start, len(self.points)):
            self.points[i] = m @ (Vector(self.points[i])*scale) + off

    def object(self, name, materials, at):
        data = bpy.data.meshes.new(name)
        data.from_pydata(self.points, [], self.faces)
        ids = dict.fromkeys(self.mats)
        for i, key in enumerate(ids):
            data.materials.append(materials[key])
            ids[key] = i
        data.polygons.foreach_set('material_index', np.array([ids[m] for m in self.mats], np.int32))
        data.polygons.foreach_set('use_smooth', np.array(self.shading, bool))
        data.update()
        obj = bpy.data.objects.new(name, data)
        obj.location = at
        bpy.context.collection.objects.link(obj)
        return obj


def wheel(b, x, y, z, phase):
    s = 1 if x > 0 else -1
    def axle(u): return (x+u*s, y, z)
    def rim(u, r, t): return (x+u*s, y+r*cos(t), z+r*sin(t))

    # Flat tyre, scarfed wooden felloes and two iron collars per hub.
    for u, r, w, h, mat in ((0,.55,.077,.014,'iron'), (0,.508,.07,.071,'oak'),
                           (.10,.086,.031,.012,'iron'), (-.07,.087,.034,.012,'iron')):
        for sign in SIGNS:
            t = circle(72)
            radial = [r-h/2, r+h/2]
            delta = [-w/2, w/2]
            for side in (True, False):
                if side:
                    edge = [(u+sign*w/2,v) for v in radial]
                    outward = sign*s > 0
                else:
                    edge = [(u+q,r+sign*h/2) for q in delta]
                    outward = sign*s < 0
                if outward:
                    edge.reverse()
                b.rows([[(x+dx*s, y+radius*c, z+radius*d) for c,d in t]
                        for dx,radius in edge], mat, not side, False)
    for i in range(12):
        a = i*tau/12 + phase
        b.tube([rim(0,.058,a), rim(.002,.149,a), rim(.006,.5,a)], [.034,.023,.015],
               'plank' if i%2 else 'oak', 8)
    b.tube([axle(-.124), axle(-.03), axle(.126)], [.081,.095,.08], 'oak', 16)
    b.tube([axle(.123), axle(.153)], [.045,.037], 'iron', 12)
    b.tube([rim(.144,.061,phase), rim(.144,-.056,phase)], .009, 'steel')


def chassis(b, rng, heights):
    for j,y in enumerate((0., 1.36)):
        b.tube([(-.7, y, heights[j][0]), (.7, y, heights[j][1])], .065, 'oak', 10)
        for i,s in enumerate(SIGNS):
            wheel(b, s*.66, y, heights[j][i], rng.uniform(-1, 1))
            b.board((s*.34,y,.627), (.115,.28,.093), 'oak')
    for k in range(6):
        b.board((0,-.14+.327*k,.684), (.95,.32,.048), 'plank')
    for s in SIGNS:
        b.board((s*.477,.677,.653), (.08,2.07,.09), 'oak')
        for k in range(3):
            colour = 'plank' if k!=1 else 'oak'
            b.board((s*(.455+.038*k),.68,.748+.126*k), (.05,2.04,.115),
                    colour, (-.002,s*.276,0))
            b.board((0,.68+s*.994,.748+.126*k), (.89+.078*k,.053,.113), colour)
        for y in (-.195,.71,1.58):
            b.board((s*.542,y,.86), (.054,.064,.61), 'oak', (0,s*.284,0))
            for h in (.748,1.001):
                b.ball((s*(.572+(h-.86)*.28), y, h), (.015,.021,.019), 'iron', 8)
        for y in (-.344,1.704):
            b.board((s*.386,y,.872), (.064,.038,.415), 'oak')
            b.board((s*.386,y+.022*(1 if y>0 else -1),.774),
                    (.061,.006,.167), 'iron')
            for h in (.753,.87,1.003):
                b.ball((s*.386,y+.019*(1 if y>0 else -1),h), (.015,.015,.015), 'iron', 8)
        b.tube([(s*.344,.31,.624), (s*.365,2.11,.846),
                (s*.366,3.62,1.061), (s*.329,4.02,1.142)], [.042,.04,.031,.027], 'plank', 10)
        for y,z in ((2.21,.855),(3.14,.998),(3.74,1.09)):
            b.tube([(s*.365,y,z), (s*.362,y+.066,z+.008)], .04, 'iron')
            b.tube([(s*.365,y,z), (s*.255,y+.08,1.222)], .019, 'leather')


def load(b, variant):
    # The coarse sheet is pulled down over two soft bundles by a pair of
    # longitudinal straps. Make the wrinkles and their shadows in geometry.
    for s in SIGNS:
        for j in range(3):
            b.ball((s*.214,.04+.64*j,.94), (.241,.341,.227), 'sack', 14)

    def cover(u,v, lift=0.):
        a,beta = 1.53*u,1.55*v
        edge = u**4 + v**4 - (u*v)**4
        draw = exp(-((abs(u)-.375)*20)**2)
        fold = (sin(25*u+2.2*v+sin(9*v))+.54*cos(37*v-1.4*u)
                +.45*sin(57*u+sin(6*v)+variant)+.21*sin(57*v-4*u))
        x = sin(a)*(.494-.023*v*v+.008*fold+.007*v+lift)
        y = .683 + sin(beta)*(.949-.026*u*u+.009*fold+lift)
        h = (.633+.079*v-.042*u*v-.022*u-.049*exp(-(u*6)**2)
             -.078*exp(-((v+.28+.075*u)*6)**2)-.043*draw+.011*fold)
        gather = .043*draw*edge
        y += (.023*sin(u*17+.82*v)+gather) * max(0.,-v)**4
        return (x, y, .935+(1-edge)*h+.023*edge*fold+lift)

    cols, rows = 64, 90
    for j in range(rows+1):
        for i in range(cols+1):
            k = len(b.points)
            b.points.append(cover(2*i/cols-1,2*j/rows-1))
            if i and j:
                b.face((k-cols-2,k-cols-1,k,k-1), 'cover' if not variant else 'sack', True)
    for s in SIGNS:
        line = [cover(.375*s,j/48-1,.013) for j in range(97)]
        line = [(s*.26,-.369,.722), (s*.27,-.37,.949), (s*.27,-.343,1.094),
                *line[7:-7], (s*.27,1.7,1.096), (s*.27,1.738,.72)]
        b.tube(line,.017,'leather')
        b.tube([(x+.011*s,y,z+.007) for x,y,z in line],.005,'rope')
        b.tube([(x-.011*s,y,z+.007) for x,y,z in line],.004,'rope2')
        # Half-hitches around the rear board take the ends clear of the
        # wheel and interrupt the two straight seams facing the saddle.
        for k in range(3):
            turn = [(s*.27+.021*a,-.369+.019*d,.951+.019*k+.004*a)
                    for a,d in circle(11)]
            b.tube(turn+[turn[0]],.009,'rope',5)
        b.tube([(s*.262,-.38,.978),(s*.21,-.383,.951),(s*.179,-.379,.902),
                (s*.217,-.394,.907),(s*.256,-.392,.954),(s*.244,-.413,.867),
                (s*.211,-.406,.764),(s*.217,-.419,.728)],.007,'rope')
        cross = []
        for j in range(65):
            u = j/32-1
            x,y,z = cover(u,s*u*.432-.106,.014+.013*exp(-((abs(u)-.375)*18)**2))
            cross.append((x,y,max(z,1.047)))
        b.tube([(-.572,cross[0][1],.907), *cross, (.578,cross[-1][1],.903)], .012, 'rope2')
        b.tube([(x,y+.005*cos(j),z+.007*sin(j)) for j,(x,y,z) in enumerate(cross)],.007,'rope')
        b.tube([(s*.49,.11,1.02),(s*.575,.16,1.062),(s*.57,.195,1.03),
                (s*.542,.19,.99),(s*.572,.149,.937),(s*.58,.178,.843)], .011,'rope')


def head(b, at, yaw, pitch, shako):
    """Cap or shako with a projecting visor, a nape below the felt."""
    start = len(b.points)
    b.profile([(0, .029, .006,.047,.066), (0,.014,.057,.071,.083),
               (0,.01,.12,.076,.094), (0,.013,.191,.054,.063),
               (0,.014,.21,.032,.031)], 'skin')
    b.ball((0,-.026,.137),(.083,.084,.093),'hair')
    for s in SIGNS:
        b.ball((s*.073,.003,.084), (.012,.013,.023), 'skin', 6)
    b.ball((0,.095,.08),(.014,.021,.021),'skin',6)
    if shako:
        b.profile([(0,0,.127,.09,.109),(0,-.009,.182,.099,.115),
                   (0,-.011,.299,.119,.13),(0,-.011,.317,.114,.125)], 'felt', 12)
        for z,w,d in ((.129,.091,.112),(.29,.12,.131)):
            b.profile([(0,-.01,z,w,d), (0,-.01,z+.013,w+.002,d+.001)], 'black', 14)
        b.ball((0,.104,.116), (.097,.066,.016),'black')
        b.ball((0,.111,.222),(.031,.014,.043),'brass',8)
        b.tube([(0,.095,.291), (0,.101,.361)], .007, 'rope', 5)
        b.ball((0,.102,.358), (.022,.021,.027), 'wool',8)
        for s in SIGNS:
            b.tube([(s*.098,.019,.149),(s*.069,.058,.055),(s*.052,.067,.025),
                    (0,.073,.011)], .006, 'brass',5)
    elif shako is False:
        b.profile([(0,-.008,.118,.09,.107), (0,-.009,.162,.094,.116),
                   (-.008,-.023,.192,.114,.129), (-.011,-.023,.22,.097,.117)],
                  'coat',14,.029)
        b.profile([(0,-.008,.132,.091,.109), (0,-.009,.15,.097,.116)], 'red',14)
    b.turn(start,at,(-pitch,0,yaw))


@lru_cache(maxsize=1)
def bay():
    # Source mesh of the messenger's own bay. Army hands harness another
    # bay here. The GLB carries the neck and legs, head added separately.
    raw = (SOURCE / 'bay.glb').read_bytes()
    length, = struct.unpack_from('<I', raw, 12)
    root = json.loads(raw[20:20+length])
    def get(index, width):
        a = root['accessors'][index]
        view = root['bufferViews'][a['bufferView']]
        kind = {5123:'<u2', 5125:'<u4', 5126:'<f4'}[a['componentType']]
        return np.frombuffer(raw, kind, a['count']*width, 28+length+view.get('byteOffset',0)
                             +a.get('byteOffset',0))
    parts = []
    for m in root['meshes']:
        tri = m['primitives'][0]
        pos = get(tri['attributes']['POSITION'],3).reshape(-1,3)
        idx = get(tri['indices'],1).reshape(-1,3)
        parts.append((pos,idx,'black' if m['name']=='Feet' else 'hide'))
    return parts


def draught(b, y, variant):
    start = len(b.points)
    for coords, indices, colour in bay():
        pts = coords[:,[0,2,1]].copy()
        pts[:,1] *= -1
        # Offset diagonal feet in the unposed GLB to catch a walking stride.
        lean = np.maximum(0, (1-pts[:,2])**2)
        lean[pts[:,2]>1] = 0.
        lean *= np.sign(pts[:,0]*pts[:,1])*(1-2*variant)
        pts[:,1] += lean*.19
        pts[:,2] += np.maximum(0, -lean)*.056
        b.faces.extend((indices.astype(np.int32)+len(b.points)).tolist())
        b.mats.extend([colour]*len(indices))
        b.shading.extend([True]*len(indices))
        b.points.extend(pts.tolist())

    b.profile([(0,1.401,1.321,.055,.071),(0,1.363,1.397,.096,.139),
               (0,1.275,1.512,.08,.168),(0,1.127,1.621,.129,.205),
               (0,1.132,1.769,.123,.147),(0,1.065,1.859,.085,.113),
               (0,1.058,1.893,.04,.062)],'hide',16)
    for s in SIGNS:
        b.profile([(s*.058,1.037,1.831,.022,.027),(s*.073,1.054,1.918,.032,.03),
                   (s*.087,1.085,2.018,.002,.011)], 'hide',8)
        b.ball((s*.114,1.207,1.74),(.017,.028,.022),'black',8)
        b.tube([(s*.049,1.012,1.894),(s*.136,1.105,1.683),
                (s*.091,1.268,1.423)],.017,'leather')
        b.tube([(s*.092,1.267,1.447),(s*.182,.828,1.598),
                (s*.241,.353,1.731),(s*.131,.447,1.877)],.009,'leather')
        b.tube([(s*.072,.47,1.508),(s*.291,.527,1.242),
                (s*.295,.484,1.092),(s*.218, .49,.943)],.046,'leather')
        b.tube([(s*.081,.654,1.606),(s*.223,.71,1.386),
                (s*.293,.671,1.159),(s*.128,.631,.963)],.031,'oak')
        b.ball((s*.319,.55,1.198),(.048,.043,.05),'iron')
        b.tube([(s*.283,.547,1.14),(s*.295,-.39,1.122),(s*.27,-.68,1.179),
                (s*.173,-.832,1.195),(0,-.862,1.21)], .025,'leather')
    for i in range(14):
        q = i/13
        b.tube([(.024,q*.47+.46,1.49+.36*q),(.043,.42+q*.52,1.563+.351*q),
                (.102,.354+q*.485,1.49+.313*q),(.136,.289+q*.5,1.375+.338*q)],
               [.022,.032,.023,.003],'hair',5)
        b.tube([(.041*cos(i),-.687,1.384),(.057*cos(i),-.858,1.291),
                (-.029+.057*cos(i),-.941,.893),(-.141+.063*cos(i),-1.01,.614),
                (-.2+.111*cos(i),-1.09,.37+.211*q)], [.015,.029,.029,.023,.001], 'hair',6)
    b.ball((0,-.034,1.477),(.272,.383,.102),'leather')
    b.turn(start,(0,y,0))


def driver(b, y, variant):
    start = len(b.points)
    # Seat follows the slope of the rider's back and the rounded saddle.
    b.profile([(0,-.04,1.494,.202,.188),(.005,-.034,1.596,.201,.197),
               (.009,-.031,1.649,.186,.155),(.009,-.026,1.693,.177,.135),
               (.004,-.024,1.741,.17,.128),(.002,-.022,1.781,.17,.144),
               (-.002,-.015,1.813,.171,.136),(-.005,-.008,1.824,.171,.148),
               (-.017,-.008,1.877,.182,.147),(-.026,-.008,1.94,.196,.15),
               (-.026,.017,1.991,.204,.151),(-.027,.044,2.044,.215,.138),
               (-.023,.053,2.082,.18,.12),(-.017,.069,2.109,.11,.088),
               (-.014,.087,2.123,.091,.071)], 'wool', 28, .076)
    b.profile([(.003,-.023,1.724,.18,.142),(.006,-.023,1.764,.18,.138)],
              'leather',16)
    b.profile([(-.022,.062,2.071,.134,.125),(-.017,.087,2.141,.115,.1)], 'seam',18)
    b.tube([(0,-.239,1.541),(.01,-.172,1.687),(.001,-.167,1.789),
            (-.019,-.167,1.92),(-.026,-.137,1.989),(-.023,-.072,2.068)],.004,'seam',5)
    b.tube([(-.109,-.141,1.751),(.008,-.183,1.734),(.113,-.129,1.749)], .018,'seam',7)
    for s in SIGNS:
        b.tube([(s*.109,0,1.565),(s*.255,.069,1.495),(s*.314,.269,1.309),
                (s*.322,.346,1.244)], [.122,.149,.109,.091], 'wool',12)
        b.tube([(s*.303,.335,1.276),(s*.323,.271,1.129),(s*.343,.214,.915)],
               [.089,.079,.061], 'black',10)
        b.ball((s*.342,.25,.91),(.075,.124,.057),'black')
        b.tube([(s*.153-.023,.026,2.032),(s*.192-.023,.048,2.011),
                (s*.217-.028,.086,1.946),(s*.227-.022,.093,1.888),
                (s*.242-.019,.145,1.804+s*.024),(s*.19,.276,1.817+s*.021),
                (s*.133,.418,1.848+s*.013)], [.07,.091,.084,.077,.069,.065,.047], 'wool', 15)
        b.tube([(s*.094,-.129,1.813),(s*.106,-.158,1.746),(s*.125,-.18,1.616),
                (s*.179,-.18,1.561),(s*.206,-.134,1.521)], [.005,.01,.024,.036,.025],'wool')
        b.ball((s*.096,-.147,1.746),(.011,.009,.011),'brass',6)
        b.tube([(s*.126,.422,1.871),(s*.291,.361,1.709),(s*.369,.193,1.55),
                (s*.351,.245,1.493),(s*.284,.333,1.52),(s*.214,.393,1.636),
                (s*.126,.422,1.871)],.007,'leather',5)
        b.ball((s*.124,.436,1.865),(.053,.064,.049),'leather')
    head(b,(-.019,.136,2.105),.23-.38*variant,.218,False)
    # A seated man settles against one stirrup. Drift the rider from
    # the belt up, keeping the contact points of the boots unchanged.
    for k in range(start, len(b.points)):
        x,dy,z = b.points[k]
        w = max(0.,z-1.652)
        b.points[k] = x+.112*w*(1 if variant else -1),dy+.114*w,z+.051*x*w
    b.turn(start,(0,y,0))


def stature(n, seed):
    """Same calculation as shared/stature.ts, 3 ranks and 18 files.

    D. G. Tselorungo, Officers and Soldiers of the Russian Army, table
    49. Individual heights, clothing and formation are reconstructions.
    """
    def hash11(number):
        x = (number*.1031) % 1
        x *= x+33.33
        return (x*x*2) % 1
    p = hash11(seed*23.7)
    if hash11(seed*29.3) >= .3:
        p = ((2,0,1)[n%3]+((n//3+.5)/9)%1)/3 + (p-.5)*.16
    p = min(.992, max(.008,p))
    return (164.7+6.7*(p**.135-(1-p)**.135)/.1975)/167


@lru_cache(maxsize=1)
def recorded_steps():
    # The same measured sample as the live column, CMU 07_01.
    source = (SOURCE/'march.ts').read_text(encoding='utf8')
    return json.loads(source.split("const walk = ")[1].split(';')[0].replace(',\n]', '\n]'))


def footman(b, i, u, rnd):
    sample = recorded_steps()[(u*7+i*13)%26]
    rise = sample[9]*.00073
    incline = rnd.uniform(.011,.164)
    shoulder = rnd.uniform(.158,.196)
    side = -1 if i%5==2 else 1
    soldier = i%8
    outer = 'wool' if soldier in (3,6) else 'coat'
    free_wrist = sample[11]*.00068
    # Each boot starts at the recorded ankle. Preserve extension at the
    # toe on the ground and give the raised heel several folds.
    for s in SIGNS:
        a,h,k,pitch = sample[0:4] if s<0 else sample[4:8]
        step, knee = a*.00066,k*.00066
        lift = max(.0, h*.00073)
        pitch = pitch*.00075
        x = s*.09
        boot = len(b.points)
        b.ball((x,.056,-.049), (.054,.137,.056),'black',8)
        b.board((x,.047,-.088), (.103,.258,.021),'black',bevel=.007)
        b.board((x,-.032,-.096), (.098,.075,.024),'black')
        b.turn(boot, (0,step,.105+lift), (-pitch,0,-s*.095))
        b.profile([(x,step,.069+lift,.051,.065), (x,step,.121+lift,.044,.051),
                   (x,.89*step+.11*knee,.136+lift,.054,.061),
                   (x,.78*step+.22*knee,.161+lift,.048,.047),
                   (x,.61*step+.39*knee,.235+lift,.059,.055),
                   (x,.22*step+.78*knee,.354+rise,.064,.077),
                   (x,.17*step+.83*knee,.394+rise,.063,.074)],'black',8)
        b.profile([(x,.22*step+.78*knee,.355+rise,.065,.08),
                   (x,.14*step+.86*knee,.396+rise,.066,.079)], 'leather',8)
        b.profile([(x,.18*step+.82*knee,.386+rise,.061,.068),
                   (x,knee,.46+rise,.078,.073),(x,knee+.012,.511+rise,.069,.081),
                   (x,.71*knee,.642+rise,.077,.087),(.9*x,.36*knee,.752+rise,.093,.1),
                   (.82*x,.0,.846+rise,.099,.107),(.71*x,.0,.929+rise,.096,.105)],
                  'pants',8,.037)

    jacket = len(b.points)
    b.profile([(0,-.013,.77,.184,.122),(0,-.014,.848,.18,.119),
               (0,0,.979,.149,.114),(0,0,1.004,.139,.1),(0,0,1.061,.153,.106),
               (0,.004,1.183,.165,.131),(0,.009,1.319,shoulder,.131),
               (0,.014,1.374,shoulder+.006,.112),(0,.025,1.421,.119,.082),
               (0,.032,1.436,.067,.068)],outer,12,.034)
    if outer=='wool':
        b.profile([(0,-.02,.605,.249,.192),(0,.006,.797,.195,.152),
                   (0,-.01,.974,.163,.117)],outer,16,.124)
    b.profile([(0,0,.969,.156,.121), (0,0,1.021,.155,.117)],'strap',12)
    b.profile([(0,.021,1.388,.099,.097), (0,.025,1.473,.083,.084)],
              'red' if outer=='coat' else 'seam',10)
    b.board((-side*.151,.018,.911), (.1,.117,.146),'leather',(0,.033,.36*side))
    for s in SIGNS:
        b.tube([(s*.146,.022,1.371),(s*.132,.019,1.429),(s*.099,-.102,1.339),
                (s*.091,-.118,1.113),(s*.143,-.047,.989)],.021,'strap',6)
        b.board((s*.146,.012,1.401), (.097,.061,.022), 'red', (0,.21*s,0))
        carrying = s==side
        elbow = (s*(shoulder+.059),-.036 if carrying else free_wrist*.41,1.082)
        palm = ((s*.253,.173,.996) if carrying else
                (s*(shoulder+.062),free_wrist,.781+abs(free_wrist)*.33))
        if not carrying and soldier == 4:
            elbow = (s*.235,.11,1.067)
            palm = (s*.132,.158,1.319)
        wrist = Vector(elbow).lerp(Vector(palm),.84)
        b.tube([(s*(shoulder-.027),.003,1.348),(s*shoulder,.01,1.314),
                Vector(elbow).lerp(Vector((s*shoulder,0,1.318)),.22),elbow,
                Vector(elbow).lerp(wrist,.36), wrist],
               [.068,.077,.056,.059,.055,.043],outer,8)
        b.tube([Vector(elbow).lerp(wrist,.79),wrist], [.053,.051],
               'red' if outer=='coat' else 'wool',8)
        b.ball(palm,(.043,.049,.061),'skin',8)
    # Musket resting against a shoulder, bright socket bayonet.
    p0 = Vector((.249*side,.282,.715))
    p1 = Vector((.261*side+rnd.uniform(-.081,.037),rnd.uniform(-.281,-.098),2.061))
    # The wrist locks the stock onto its shoulder under differing loads.
    p1.y += .039*(soldier-3)
    shift = (p1-p0).normalized()
    point = lambda t: p0 + shift*t
    b.tube([p0,point(.207),point(.38),point(1.21)],[.05,.038,.027,.014], 'stock',7)
    b.tube([point(.24),point(1.401)],.013,'steel',7)
    b.tube([point(1.386),point(1.405)+Vector((.027,0,0)),point(1.756)+Vector((.027,0,0))],
           [.011,.012,.001],'steel',5)
    for t in (.453,.798,1.15):
        b.tube([point(t),point(t+.022)],.024,'iron',6)
    if soldier == 1:
        b.tube([point(.236),(.212*side,-.146,1.232),point(1.087)],.009,'strap',5)

    # A real gap under the lower edge of the knapsack. Two bands also
    # wrap the cloth roll. Not every man still has his shako on.
    bag = len(b.points)
    b.board((0,-.222,1.209),(.342,.176,.308),'pack',bevel=.024)
    b.board((0,-.302,1.271),(.348,.036,.172),'leather',bevel=.012)
    b.tube([(-.222,-.209,1.414),(-.13,-.211,1.414),(.124,-.212,1.414),(.217,-.208,1.414)],
           [.074,.067,.071,.078],'roll',10)
    for s in SIGNS:
        b.board((.116*s,-.318,1.212),(.023,.018,.305),'black')
        b.board((.116*s,-.335,1.162),(.029,.009,.016),'brass')
        b.tube([(.113*s,-.212,1.414),(.138*s,-.212,1.414)],.074,'black',10)
    b.turn(bag,(0,0,0), (0,rnd.uniform(-.058,.058),.029*side))
    yaw = rnd.uniform(-.331,.262) - (.97 if soldier == 6 else 0)
    head(b,(0,.049,1.471),yaw,rnd.uniform(-.02,.146),
         None if soldier==2 and i%3==2 else soldier!=4)
    b.turn(jacket,(sample[8]*.00066,-incline*.853,rise),
           (-incline,rnd.uniform(-.023,.023),sample[10]*.00071))


def build(ground):
    mats = surfaces()
    rng = Random(18120827)
    for i, y in enumerate((18.5,45.21)):
        x = -1.22
        # Measure wheel contact on both banks of the track.
        z = sum(ground(x+s*.66, y+f) for s in SIGNS for f in (0,1.36))/4
        heights = [[.555+ground(x+s*.66, y+f)-z for s in SIGNS] for f in (0,1.36)]
        cart = Parts()
        chassis(cart, rng, heights)
        load(cart, i)
        cart.object('Oboz / cart %d'%i,mats,(x,y,z))
        offset = 3.177
        team = Parts()
        draught(team,offset,i)
        driver(team,offset,i)
        team.object('Oboz / driver and bay %d'%i,mats,(x,y,ground(x,y+offset)))

    for lane in range(2):
        group = Parts()
        y = 9.35 + lane*1.83
        i = 0
        while y < 85:
            # Keep the open passage on the left of the supply train.
            x = -7.146 - lane*1.762 + .22*cos(.25*y+lane) + rng.uniform(-.23,.17)
            idx = i + lane*29
            scale = stature(idx, rng.random()*1747)
            orientation = rng.uniform(-.19,.137) - .055*sin(.25*y+lane)
            k = len(group.points)
            footman(group,idx,i+3*lane,rng)
            group.turn(k,(x,y,ground(x,y)),(0,0,orientation),scale)
            y += rng.uniform(1.53,3.19) + (1.822 if idx%6 == 4 else 0.)
            i += 1
        group.object('Oboz / foot column %d'%lane,mats,(0,0,0))
