"""The existing bay, hands and bridle in one galloping posture. Metres, +Y forward."""
import json
import math
from math import cos, sin, pi, exp, sqrt
from pathlib import Path
from random import Random
import subprocess

import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree
import numpy as np

rng = Random(1029)
rand = rng.random
pick = rng.uniform
X = 1.70
Y = .47


def fade(a, b, x):
    t = min(1., max(0., (x-a)/(b-a)))
    return t*t*(3.-2.*t)


def place(x, f, h, coat=False):
    # Same widened paired neck muscles and pivot as courier/horse.ts.
    if coat:
        m = fade(1.025,.62,f)*fade(.31,.56,f)*fade(1.18,1.48,h)
        x *= 1+.36*m
        h += .028*m*exp(-100*x*x)
    w = fade(.49,.91,f)*fade(.99,1.21,h)
    return Vector((X+x-.025*(f-.58)*w, Y+f+w*.059*(h-1.36),
                   h+.042-.059*(f-.58)*w))


def material(name, rgb, rough=.59, metal=0., nap=0., bump=0., stretch=(1,1,1)):
    mat=bpy.data.materials.new('G14 '+name)
    mat.use_nodes=True
    nodes, link=mat.node_tree.nodes,mat.node_tree.links.new
    bs=nodes['Principled BSDF']
    bs.inputs['Base Color'].default_value=(*rgb,1)
    bs.inputs['Roughness'].default_value=rough
    bs.inputs['Metallic'].default_value=metal
    bs.inputs['Sheen Weight'].default_value=nap
    if bump:
        coord=nodes.new('ShaderNodeTexCoord')
        grain=nodes.new('ShaderNodeVectorMath')
        grain.operation='MULTIPLY'
        grain.inputs[1].default_value=stretch
        link(coord.outputs['Object'],grain.inputs[0])
        noise=nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=430
        noise.inputs['Detail'].default_value=2.3
        link(grain.outputs[0],noise.inputs['Vector'])
        height=nodes.new('ShaderNodeBump')
        height.inputs['Strength'].default_value=.46
        height.inputs['Distance'].default_value=bump
        link(noise.outputs['Fac'],height.inputs['Height'])
        link(height.outputs['Normal'],bs.inputs['Normal'])
        wear=nodes.new('ShaderNodeTexNoise')
        wear.inputs['Scale'].default_value=19
        wear.inputs['Detail'].default_value=5.
        link(coord.outputs['Object'],wear.inputs['Vector'])
        mix=nodes.new('ShaderNodeMixRGB')
        mix.inputs[1].default_value=(*(c*.27 for c in rgb),1.)
        mix.inputs[2].default_value=(*(c*1.8 for c in rgb),1.)
        link(wear.outputs['Fac'],mix.inputs[0])
        link(mix.outputs['Color'],bs.inputs['Base Color'])
    return mat


def add(name,data,mat):
    obj=bpy.data.objects.new('G14 '+name,data)
    bpy.context.collection.objects.link(obj)
    data.materials.append(mat)
    return obj


def surface(name,points,faces,mat):
    data=bpy.data.meshes.new(name)
    data.from_pydata(points,[],faces)
    data.polygons.foreach_set('use_smooth',np.ones(len(faces),dtype=bool))
    data.update()
    return add(name,data,mat)


def sweep(name,rows,mat):
    n=len(rows[0])
    faces=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j)
           for i in range(len(rows)-1) for j in range(n)]
    return surface(name,[p for row in rows for p in row],faces,mat)


class Hair:
    """Actual Cycles curves with a tapered tip, rather than alpha planes."""
    def __init__(self,name,col,rough):
        self.name=name
        self.paths=[]
        self.radii=[]
        self.mat=bpy.data.materials.new(name)
        self.mat.use_nodes=True
        tree=self.mat.node_tree
        # A broad cuticle highlight and a separately coloured light
        # transmission lobe keep backlit fibres readable in a wide shot.
        h=tree.nodes['Principled BSDF']
        h.inputs['Base Color'].default_value=(*col,1.)
        h.inputs['Roughness'].default_value=rough+.16
        h.inputs['Specular IOR Level'].default_value=.26
        tx=tree.nodes.new('ShaderNodeBsdfTranslucent')
        tx.inputs[0].default_value=(*(min(.8,c*2.6) for c in col),1.)
        mix=tree.nodes.new('ShaderNodeMixShader')
        mix.inputs[0].default_value=.32
        tree.links.new(h.outputs[0],mix.inputs[1])
        tree.links.new(tx.outputs[0],mix.inputs[2])
        direct=tree.nodes.new('ShaderNodeBsdfHairPrincipled')
        direct.parametrization='COLOR'
        direct.inputs['Color'].default_value=(*col,1.)
        direct.inputs['Roughness'].default_value=rough+.06
        final=tree.nodes.new('ShaderNodeMixShader')
        final.inputs[0].default_value=.24 if rough>.42 else .17
        tree.links.new(mix.outputs[0],final.inputs[1])
        tree.links.new(direct.outputs[0],final.inputs[2])
        tree.links.new(final.outputs[0],tree.nodes['Material Output'].inputs[0])

    def grow(self,path,radius):
        self.paths.append(path)
        self.radii.extend(radius*(1.-.96*(i/(len(path)-1))**2) for i in range(len(path)))

    def bake(self):
        data=bpy.data.hair_curves.new(self.name)
        data.add_curves([len(p) for p in self.paths])
        co=np.array([p for row in self.paths for p in row],dtype='f').ravel()
        data.position_data.foreach_set('vector',co)
        r=data.attributes.new('radius','FLOAT','POINT')
        r.data.foreach_set('value',np.asarray(self.radii,dtype='f'))
        add(self.name,data,self.mat)


def head_and_neck(form,coat):
    points=[place(x,-z,y,True) for x,y,z in form['body']['points']]
    f=form['body']['faces']
    faces=list(zip(f[::3],f[1::3],f[2::3]))
    surface('Barrel',points,faces,coat)
    rows=[[place(x,-z,y,True) for x,y,z in ring] for ring in form['head']]
    head=sweep('Skull',rows,coat)
    off=len(points)
    points.extend([p for row in rows for p in row])
    faces.extend([tuple(off+i for i in poly.vertices) for poly in head.data.polygons])
    tree=BVHTree.FromPolygons(points,faces)
    return tree


def pelage(tree):
    # Comb the short irregular coat backwards over the curvature of the
    # neck. Its silhouette is broken by fine hairs under grazing light.
    hair=Hair('Bay short coat',(.192,.061,.029),.52)
    for _ in range(21800):
        y=pick(Y+.54,Y+1.12)
        a=pick(-1.78,1.78)
        base=Vector((X,y,1.365+.92*(y-Y-.57)))
        ray=Vector((sin(a),0.,cos(a)))
        p,n,_,_=tree.ray_cast(base+.57*ray,-ray,.6)
        if p is None or p.z<1.42: continue
        if n.dot(ray)<0:n=-n
        v=Vector((.23*sin(16*y)+pick(-.22,.22),-1.,-.81+pick(-.33,.31)))
        v=(v-n*v.dot(n)).normalized()*pick(.004,.012)
        lift=pick(.0005,.002)
        hair.grow([p-.0003*n,p+.43*v+.0007*n,p+v+lift*n],pick(.00007,.00018))
    hair.bake()


def ears():
    outside=material('Seal brown ear',(.082,.033,.016),.59,nap=.09,bump=.0006,stretch=(1,1,.23))
    inside=material('Inner ear',(.056,.016,.012),.72,nap=.08)
    lip=material('Ear rim',(.17,.061,.025),.59,nap=.09)
    guard=Hair('Rim hairs',(.18,.081,.036),.43)
    velvet=Hair('Inner ear down',(.048,.017,.007),.49)
    for s in (-1.,1.):
        def pinna(t,a):
            x,z=sin(a),cos(a)
            rim=sin(pi*t)
            w=.00035+sqrt(1-t)*(.018+.021*t+.011*rim)
            dx=.049+.037*t+.012*rim-.014*t**5+x*w
            h=1.846+.143*t+.005*rim*x-.008*t**7
            f=1.018+.039*t-.008*rim-w*(z*.71-.32*x)-.034*rim*max(0,-z)**2+.009*rim*x**4
            yaw=(.60 if s<0 else 1.17)*fade(1.846,1.882,h)
            u,v=dx-.051,f-1.017
            dx=.051+cos(yaw)*u+sin(yaw)*v
            f=1.017-sin(yaw)*u+cos(yaw)*v
            if s<0:
                h-=.016*t
                dx+=.024*t
            return place(s*dx,f,h)
        count=60
        rows=[[pinna(j/44,2*pi*i/count*s) for i in range(count)] for j in range(45)]
        ear=sweep('Pinna',rows,outside)
        ear.data.materials.append(inside)
        ear.data.materials.append(lip)
        for face in ear.data.polygons:
            a=(face.index%count+.5)*2*pi/count
            if cos(a)<0:face.material_index=1 if abs(sin(a))<.855 else 2
        for i in range(3200):
            t=pick(.075,.995)
            a=pick(-pi,pi)
            p=pinna(t,a)
            u=(pinna(t+.003,a)-p).normalized()
            d=(pinna(t,a+.007)-p).normalized().cross(u)*s
            length=pick(.004,.011)
            if cos(a)<0:
                d=(d*.5+Vector((-s*sin(a),0.,0.)))
                length*=1.47
            hair=guard if abs(sin(a))>.9 or i%5==0 else velvet
            hair.grow([p-.00022*d,p+length*(.38*u+.1*d),p+length*(.98*u+.32*d)],pick(.00011,.00027))
    guard.bake()
    velvet.bake()


def mane(tree):
    locks=Hair('Dark mane',(.053,.018,.007),.365)
    amber=Hair('Sun bleached strands',(.148,.062,.019),.42)
    # Clumps follow separate arcs away from the crest. Each fibre spreads
    # slightly and varies in length. A small number rise against the light.
    for j in range(63):
        y=Y+.59+.505*(j+rand())/63
        side=1 if j%7 else -1
        lift=pick(.023,.072)
        spread=pick(.046,.174)*side
        curl=pick(-.024,.024)
        length=pick(.165,.39)*(.79 if side<0 else 1)
        phase=pick(0,2*pi)
        for i in range(91):
            fly=i<5
            xx=X+pick(-.023,.019)-.009
            yy=y+pick(-.018,.018)
            p=tree.ray_cast(Vector((xx,yy,2.3)),Vector((0,0,-1)),1.)[0]
            if p is None:continue
            h=lift*(1+pick(-.26,.28))+pick(.013,.035)*fly
            w=spread*pick(.72,1.15)
            end=length*pick(.75,1.19)
            angle=phase+pick(-.49,.49)
            ripple=pick(.003,.012)
            curve=[]
            for k in range(14):
                t=k/13
                x=xx+w*t**1.15+curl*sin(5*t)*t+ripple*sin(10*t+angle)*t
                z=p.z-.007+h*sin(t*3.29)
                z+=.008*sin(10*t+angle)*t-(.84*end+.54*abs(w))*t**1.48
                curve.append((x,yy-end*t**1.18,z))
            (amber if i%9==0 or j%17==0 else locks).grow(curve,pick(.00015,.00033))
    # Contrast survives the wide shot in groups of a few dozen guard hairs.
    # Combs bend towards one side under the rider, like the game geometry.
    tips=Hair('Warm guard hairs',(.202,.073,.026),.46)
    ink=Hair('Dark guard hairs',(.018,.006,.003),.46)
    for j in range(17):
        y=Y+.697+.369*(j+rand())/17
        centre=X+pick(-.021,.007)
        side=-1 if j in (1,7,11) else 1
        arc=pick(.041,.086)
        fall=pick(.24,.38)
        over=pick(.094,.171)
        bias=pick(-.022,.026)
        for i in range(37):
            x=centre+pick(-.006,.006)
            yy=y+pick(-.01,.01)
            p=tree.ray_cast(Vector((x,yy,2.3)),Vector((0,0,-1)),1.)[0]
            if p is None:continue
            h=arc+pick(-.007,.007)
            w=over+pick(-.014,.014)
            curl=bias+pick(-.008,.008)
            length=fall*pick(.88,1.12)
            line=[]
            for k in range(17):
                t=k/16
                offset=side*w*t**1.32+curl*sin(t*6.8)
                z=p.z-.008+h*sin(t*3.2)-(length+.039)*t**1.49
                line.append((x+offset,yy-length*t**1.2,z))
            fibre=ink if j%3==0 else tips if j%3==1 else amber
            (locks if i%4==0 else fibre).grow(line,pick(.00024,.00051))
    tips.bake()
    ink.bake()
    locks.bake()
    amber.bake()


def cord(name,points,radius,mat):
    d=bpy.data.curves.new(name,'CURVE')
    d.dimensions='3D'
    d.resolution_u=5
    d.bevel_depth=radius
    d.bevel_resolution=2
    spline=d.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for bp,p in zip(spline.bezier_points,points):
        bp.co=p
        bp.handle_left_type=bp.handle_right_type='AUTO'
    add(name,d,mat)


def strap(name,start,end,sag,twist,leather,edge):
    # A flat oval profile twists from the bottom of the fist to the bit.
    rows=[]
    for k in range(49):
        t=k/48
        p=start.lerp(end,t)
        p.z-=sag*(4*t*(1-t))
        p.x+=math.copysign(.029*sin(pi*t),p.x-X)
        path=(end-start)+Vector((0.,0.,-sag*(4-8*t)))
        v=Vector((cos(twist*t),0.,sin(twist*t)))
        n=path.cross(v).normalized()
        v=n.cross(path).normalized()
        rows.append([p+.009*cos(pi*i/6)*v+.0023*sin(pi*i/6)*n for i in range(12)])
    sweep(name,rows,leather)
    for i in (0,6):cord('Cut edge',[r[i] for r in rows[::4]],.00067,edge)


def position_of_hand(s):
    # Left hand shortens its rein and the wrist rolls a little inwards.
    turn=Euler((.156,.844,-.341) if s<0 else (.008,-1.07,.265)).to_matrix()
    grip=Vector((X-.168,.914,1.902) if s<0 else (X+.179,.919,1.854))
    return turn,grip


def cuff(s,turn,grip,tan,welt,brass,cloth,thread):
    # The turned gauntlet continues over the wrist, with an inset edge.
    def rim(t,a,lift=0.):
        r=.038+.022*t+.0022*cos(a*3+t*4)+.0012*sin(17*t+2*a)+lift
        return grip+turn@Vector((s*(.031+.018*t)+r*cos(a),-.086-.215*t+.003*cos(a),1.24*r*sin(a)))
    rows=[[rim(t,a*pi/24,d) for a in range(48)]
          for t,d in ((0,-.013),(-.006,-.004),(.003,.001),(.022,.001),(.04,0),(.07,0),
                      (.12,.001),(.17,.0015),(.226,.003),(.245,.004),(.248,-.002))]
    sweep('Turned gauntlet',rows,tan)
    rows=[[rim(t,a*pi/24,d+.0017*sin(12*a*pi/24+19*t)) for a in range(48)]
          for t,d in ((.175,-.003),(.22,.0003),(.25,.0025),(.27,.006),(.31,.0055),(.34,.003),
                      (.38,.002),(.41,.005),(.54,.006),(.64,.003),(.73,.007),(.82,.006),(1,.008),(1.24,.008),(1.53,.01))]
    sweep('Wool sleeve',rows,cloth)
    for a in range(45):
        cord('Cuff stitch',[rim(.102,(a+f)*2*pi/45,.00142) for f in (.0,.65)],.00052,thread)
    cord('Rolled edge',[rim(.233,a*pi/24,.0035) for a in range(49)],.00128,welt)
    for t in (.013,.072):
        cord('Cuff binding',[rim(t,a*pi/24,.001) for a in range(49)],.00135,welt)
    for t in (.16,):
        org=rim(t,.12 if s>0 else pi-.12,.0015)
        dome=[]
        for i in range(11):
            d=i*pi/10
            dome.append([org+turn@Vector((s*.003*cos(d),.006*sin(d)*sin(a*pi/10),.006*sin(d)*cos(a*pi/10))) for a in range(20)])
        sweep('Gauntlet stud',dome,brass)


def tack(form):
    leather=material('Waxed bridle',(.058,.023,.010),.4,bump=.00039)
    edge=material('Worn bridle edges',(.118,.053,.021),.52,nap=.03)
    brass=material('Old brass',(.38,.224,.093),.34,.83)
    tan=material('Gauntlets',(.204,.093,.037),.60,nap=.024,bump=.00145,stretch=(.68,.54,.64))
    thread=material('Saddle stitching',(.526,.338,.181),.6)
    cloth=material('Dark broadcloth',(.008,.019,.014),.89,nap=.032,bump=.00089)
    crease=material('Bound glove seams',(.094,.043,.019),.58)
    steel=material('Bit',(.294,.265,.22),.31,.82)
    mesh=form['hands']
    glove_points=[None]*len(mesh['points'])
    for s,hand in ((-1.,form['left']),(1.,form['right'])):
        # HM08 grip, already closed against the rein in glove.ts.
        turn,grip=position_of_hand(s)
        def point(x,y,z):
            f=exp(-((y-.778)/.024)**2)
            fold=.00188*sin(365*y+1.08*sin(106*z)+32*z)*f
            fold+=.00109*cos(535*y+2.1*sin(117*z))*exp(-((y-.716)/.014)**2)
            fold+=.0034*exp(-((y-.717)/.013)**2)*cos(269*(z-.22*y))
            fold*=fade(.212,.244,abs(x))
            return grip+turn@Vector((1.14*(-x-s*.206+s*fold),.718-y,z-.012))*1.10
        def node(key):
            v=hand[key]
            return point(v['x'],v['y'],v['z'])
        rein=node('exit')
        bit=place(s*.088,1.315,1.45)
        strap('Rein',rein,bit,.052+.014*s,s*1.26,leather,edge)
        tail=node('top')
        strap('Rein return',tail,tail+Vector((-.059*s,-.275,-.205)),.003,-s*1.13,leather,edge)
        # Cheekpieces and throat latch curve in behind the ears. The crown
        # drops into the hair instead of forming a bright arch above it.
        cheek=[place(s*x,y,z) for x,y,z in ((.076,1.032,1.866),(.096,1.077,1.811),(.109,1.124,1.718),(.104,1.184,1.632),(.081,1.267,1.533),(.088,1.315,1.473))]
        cord('Cheekpiece',cheek,.009,leather)
        cord('Cheekpiece welt',[v+Vector((s*.007,-.003,.002)) for v in cheek],.001,edge)
        cord('Throat latch',[place(s*x,y,z) for x,y,z in ((.061,1.046,1.845),(.112,1.032,1.765),(.121,1.054,1.648),(.081,1.095,1.548),(0,1.105,1.524))],.006,leather)
        ring=[bit+Vector((0,.028*sin(i*pi/8),.028*cos(i*pi/8))) for i in range(17)]
        cord('Bit ring',ring,.0035,steel)
        for where in (cheek[1],cheek[2],cheek[4]):
            buckle=[where+Vector((s*.006,a*.011,b*.009-a*.008)) for a,b in ((1,1),(1,-1),(-1,-1),(-1,1),(1,1))]
            cord('Cheek buckle',buckle,.0018,brass)
        cuff(s,turn,grip,tan,crease,brass,cloth,thread)
        for i,p in enumerate(mesh['points']):
            if p[0]*s<0:glove_points[i]=point(*p)
    f=mesh['faces']
    faces=list(zip(f[::3],f[1::3],f[2::3]))
    surface('HM08 gloves',glove_points,faces,tan)
    # Trace each seam on the surface, including raised and pinched folds.
    back=BVHTree.FromPolygons(glove_points,faces,all_triangles=True)
    for s in (-1.,1.):
        turn,grip=position_of_hand(s)
        out=turn@Vector((s,0,0))
        for e in (-1,0,1):
            seam=[]
            for j in range(38):
                t=j/37
                y=.801-.077*t
                z=.007+e*(.015+.005*t)+.006*t
                ray=grip+turn@Vector((s*.114,(.718-y)*1.10,(z-.012)*1.10))
                loc=back.ray_cast(ray,-out,.107)[0]
                if loc is not None:
                    seam.append(loc+.00033*out)
            if len(seam)>2:
                cord('Gusset',seam,.00088,crease)
                offset=turn@Vector((s*.0005,0.,.00062))
                cord('Raised join',[v+offset for v in seam],.00061,thread)


def build():
    rng.seed(1029)
    form=json.loads(subprocess.check_output(['node',str(Path(__file__).with_suffix('.mjs'))]))
    coat=material('Hearth bay',(.164,.051,.022),.49,nap=.062,bump=.00055,stretch=(1,.32,.21))
    tree=head_and_neck(form,coat)
    ears()
    mane(tree)
    pelage(tree)
    tack(form)
