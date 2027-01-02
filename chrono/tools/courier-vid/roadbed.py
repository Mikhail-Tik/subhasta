"""Smolensk road. Wheel centres 1.32 m apart, on the same axle as train1812.
A metre is a Blender unit. +Y goes away from the rider, +X to the right."""
import random
from math import cos, sin, pi, floor, exp, sqrt
from pathlib import Path
import numpy as np
import bpy
from mathutils import Vector

R=random.Random(1809)
C=bpy.context
MAPS={}
COLOUR=(0.19,0.103,0.05)
FURROWS=(-1.88,-.56,1.04,2.36)
POOLS=[(-.56,5.76,1.49),(-1.88,6.95,.69),(2.36,6.98,.97),(1.04,9.6,.81),
       (-.56,11.4,1.63),(-1.88,12.8,1.24),(2.36,17.7,2.75),(-.56,20.5,3.48),
       (-1.88,26,2.65),(1.04,23,3.1),(-.56,46,4)]
def calc_z(x,y):
    # Near the rider the initial crown is nearly level, dropping away after the puddles.
    off=np.maximum(0.,np.abs(x)-3.05)
    far=np.maximum(y-24.,0.)
    return (.018*np.sin(y*.37)+.009*np.cos(.82*y+.39*x)
            +.037*np.cos(x*2.11+.25*np.cos(.55*y))-.021*np.sin(y*.73+x*.93)
            +.12*(1.-np.exp(-off*1.7))+.24*(1-np.exp(-off*.49))*np.sin(.32*y+.7*x)
            +np.minimum(1.,off/20)**2*(2.4+1.89*np.cos((y+x)*.069)+.5*np.sin(y*.243+x*.13))
            +np.minimum(1.,far*.025)*(1.85*np.sin(y*.051-2.2)+.45*np.sin(.127*y+x*.077)))
def relief(x,y):
    # Faster scalar equivalent of calc_z for placing plants and distant objects.
    off=max(0.,abs(x)-3.05)
    return (.018*sin(y*.37)+.009*cos(.82*y+.39*x)+.037*cos(x*2.11+.25*cos(.55*y))
            -.021*sin(y*.73+x*.93)+.12*(1.-exp(-off*1.7))+.24*(1-exp(-off*.49))*sin(.32*y+.7*x)
            +min(1.,off/20)**2*(2.4+1.89*cos((y+x)*.069)+.5*sin(y*.243+x*.13))
            +min(1.,max(0.,y-24.)*.025)*(1.85*sin(y*.051-2.2)+.45*sin(.127*y+x*.077)))
def ground(x,y):
    if x<X[0] or y<Y[0] or x>X[-1] or y>Y[-1]:return relief(x,y)
    i=min(len(X)-2,max(0,int(X.searchsorted(x))-1))
    j=min(len(Y)-2,max(0,int(Y.searchsorted(y))-1))
    tx=(x-X[i])/(X[i+1]-X[i]);ty=(y-Y[j])/(Y[j+1]-Y[j])
    return float(((1-tx)*Z[j,i]+tx*Z[j,i+1])*(1-ty)+((1-tx)*Z[j+1,i]+tx*Z[j+1,i+1])*ty)
def newmesh(name,p,f,mats):
    m=bpy.data.meshes.new(name);m.from_pydata(p,[],f);m.update()
    ob=bpy.data.objects.new(name,m);C.collection.objects.link(ob)
    for mat in mats:m.materials.append(mat)
    return ob
def material(name,col,rough=.6):
    m=bpy.data.materials.new(name);m.use_nodes=True
    sh=m.node_tree.nodes['Principled BSDF']
    sh.inputs['Base Color'].default_value=(*col,1.)
    sh.inputs['Roughness'].default_value=rough
    return m,sh
def photo(key):
    if key not in MAPS:
        p=DIR/(key+'_2k.jpg')
        img=MAPS[key]=bpy.data.images.load(str(p))
        if '_diff' not in key:img.colorspace_settings.name='Non-Color'
    return MAPS[key]
def shader():
    m,bs=material('Clay, two trackways and dry verge',COLOUR)
    tree=m.node_tree; new=tree.nodes.new
    def bind(socket,val):
        if isinstance(val,(int,float,tuple)):socket.default_value=val
        else:tree.links.new(val,socket)
    def mix(a,b,t,op='MIX'):
        s=new('ShaderNodeMixRGB');s.blend_type=op
        bind(s.inputs[0],t);bind(s.inputs[1],a);bind(s.inputs[2],b)
        return s.outputs[0]
    def layer(name):
        n=new('ShaderNodeAttribute');n.attribute_name=name;return n.outputs['Fac']
    def vec(t,f):
        n=new('ShaderNodeVectorMath');n.operation='SCALE';bind(n.inputs[0],t);bind(n.inputs['Scale'],f);return n.outputs[0]
    def tex(name,uv):
        n=new('ShaderNodeTexImage');n.image=photo(name);bind(n.inputs[0],uv);return n.outputs[0]
    p=new('ShaderNodeNewGeometry').outputs['Position']
    # Vary the orientation of the different patches so no two tracks share a repeat.
    rot=new('ShaderNodeVectorRotate');rot.rotation_type='Z_AXIS';bind(rot.inputs['Vector'],p);rot.inputs['Angle'].default_value=.68
    ra=vec(p,.608);rb=vec(rot.outputs[0],.463);rc=vec(p,.524)
    mud=layer('moisture');grain=layer('earthBlend');grass=layer('stubble')
    def strata(channel):
        soil=mix(tex('brown_mud_02_'+channel,ra),tex('dirt_'+channel,rb),grain)
        turf=mix(tex('sparse_grass_'+channel,rc),tex('withered_grass_'+channel,rb),.37)
        if channel=='diff':
            turf=mix(turf,(.72,.88,.39,1.),1.,'MULTIPLY')
            soil=mix(soil,(.37,.40,.45,1.),mud,'MULTIPLY')
        return mix(soil,turf,grass)
    albedo=strata('diff')
    bind(bs.inputs['Base Color'],albedo)
    bind(bs.inputs['Roughness'],mix((.86,.86,.86,1.),(.373,.373,.373,1.),mud))
    bump=new('ShaderNodeBump');bump.inputs['Strength'].default_value=.65;bump.inputs['Distance'].default_value=.086
    bind(bump.inputs['Height'],strata('disp'));bind(bs.inputs['Normal'],bump.outputs[0])
    return m
def noise(x,y,seed):
    rng=np.random.default_rng(seed);r=rng.uniform(-1.,1.,(256,256)).astype('f')
    i=np.floor(x).astype('i'); j=np.floor(y).astype('i')
    a=x-i;b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b)
    return ((1.-a)*r[j%256,i%256]+a*r[j%256,(i+1)%256])*(1.-b)+((1.-a)*r[(j+1)%256,i%256]+a*r[(j+1)%256,(i+1)%256])*b
def wetbeds():
    # The buried perimeter of each water patch is above the water table.
    m,sh=material('Standing water in clay',(.029,.018,.01),.052)
    sh.inputs['IOR'].default_value=1.333
    sh.inputs['Transmission Weight'].default_value=.32
    n=m.node_tree.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=37
    n.inputs['Detail'].default_value=2
    b=m.node_tree.nodes.new('ShaderNodeBump');b.inputs['Strength'].default_value=.12;b.inputs['Distance'].default_value=.003
    m.node_tree.links.new(n.outputs['Fac'],b.inputs['Height']);m.node_tree.links.new(b.outputs['Normal'],sh.inputs['Normal'])
    for a,cy,l in POOLS:
        sel=(abs(Y-cy)<l*1.25);side=(abs(X-a)<.56);sub=np.ix_(sel,side)
        xx,yy=np.meshgrid(X[side],Y[sel])
        xx-=a;yy-=cy
        w=.236+.044*sin(cy*3)
        q=((xx-.054*np.sin(yy*1.87)-.022*np.sin(yy*3.5))/w)**2+(yy/l)**2
        Z[sub]-=(.071+.017*sin(cy))*np.exp(-q*1.25)
        level=float(np.percentile(Z[sub][q<.56],39))
        # Clip to the basin where the water meets the sloping banks.
        p=[];f=[];nr=72
        for k in range(nr+1):
            d=2*l*(k/nr-.5)
            for sign in [-1,1]:
                u=.054*sin(d*1.87)+.022*sin(d*3.5)+sign*w*1.11*sqrt(max(.0001,1-(d/l)**2))
                p.append((a+u,cy+d,level))
            if k:f.append((2*k-2,2*k-1,2*k+1,2*k))
        newmesh('Pool',p,f,[m])
def build(directory,folder):
    global X,Y,Z,DIR
    DIR=Path(directory)
    def ticks(bands):
        return np.concatenate([np.arange(a,b,d) for a,b,d in bands]).astype('f')
    X=ticks([(-195,-15,.62),(-15,-3.6,.12),(-3.6,4.22,.019),(4.22,11,.083),(11,196,.59)])
    Y=ticks([(-28,-1,.57),(-1,14,.022),(14,28,.06),(28,68,.18),(68,245,.6)])
    x,y=np.meshgrid(X,Y)
    wash=noise(x*.72,y*.63,101);chips=noise(21*x,23*y,334)
    Z=calc_z(x,y)+.032*wash+.013*noise(4.72*x,3.63*y,19)+.008*chips
    imprint=np.zeros_like(Z)
    for i,t in enumerate(FURROWS):
        profile=x-t-.082*np.sin(y*.57+(i//2)*.62)-.08*wash-.022*np.sin(y*2.71+i*.4)-.028*chips
        r=np.abs(profile)/(.124+.022*np.cos(y*2.5+i)+.028*wash)
        deep=np.exp(-.93*r**2)*np.clip(.8+.53*noise(x*1.5,y*.51,123+i),.23,1.)
        bank=np.exp(-((r-1.49)/.52)**2)
        op=.69+.245*np.sin(y*.83+i)-.41*wash
        Z+=op*(-.048*deep+.019*bank)-.012*deep*chips
        imprint=np.maximum(imprint,deep*op)
    # Groups of overlapping horseshoe prints between the wheels.
    for lane in (-1.22,1.70):
        for k in range(49):
            a=lane+.127*(-1)**k+R.uniform(-.07,.07)+.083*sin(k*.45)
            b=.49*k+.14*R.random()
            sel=(abs(Y-b)<.17);side=(abs(X-a)<.16);sub=np.ix_(sel,side)
            dx,dy=np.meshgrid(X[side]-a,Y[sel]-b)
            r=np.hypot((dx+.17*dy)/.069,dy/.083);mask=(dy>-.041)
            Z[sub]+=R.uniform(.4,1)*mask*(.008*np.exp(-((r-1.32)*4.)**2)-.019*np.exp(-((r-.92)*4.)**2))
    wetbeds()
    mesh=bpy.data.meshes.new('Rutted surface')
    shape=x.shape
    v=np.stack((x,y,Z),axis=2).astype('f').ravel()
    mesh.vertices.add(x.size);mesh.vertices.foreach_set('co',v)
    a=np.arange(x.size,dtype='i').reshape(shape)[:-1,:-1]
    faces=np.stack((a,a+1,a+1+len(X),a+len(X)),axis=2).astype('i').ravel()
    mesh.loops.add(len(faces));mesh.loops.foreach_set('vertex_index',faces)
    mesh.polygons.add(a.size);mesh.polygons.foreach_set('loop_start',np.arange(0,len(faces),4,dtype='i'))
    mesh.polygons.foreach_set('use_smooth',np.ones(a.size,dtype='?'))
    mesh.update(calc_edges=True)
    edge=np.where(x<0,-x-2.93,x-3.24)+.38*wash+.094*chips
    for tag,values in [('moisture',.11+.74*imprint+.26*wash+.063*chips),('earthBlend',.485+.41*wash+.24*noise(x*2.61,2*y,67)-.32*imprint),
                       ('stubble',edge*1.35-.05)]:
        mesh.attributes.new(tag,'FLOAT','POINT').data.foreach_set('value',np.clip(values,0.,1.).astype('f').ravel())
    ob=bpy.data.objects.new('Road and meadows',mesh)
    C.collection.objects.link(ob);mesh.materials.append(shader())
    np.savez(Path(folder)/'ground.npz',X=X,Y=Y,Z=Z)
    scatter()
def scatter():
    stones=[material('Earth %d'%i,col)[0] for i,col in enumerate([(.075,.042,.023),(.12,.081,.052),(.18,.114,.067),(.25,.208,.159),(.31,.21,.107)])]
    p=[];f=[];mi=[]
    for _ in range(13600):
        b=R.uniform(2,23);a=R.uniform(-3.3,4.2)
        if R.random()<.51:a=R.choice(FURROWS)+R.choice([-1,1])*R.gauss(.178,.062)
        if abs(a-1.7)>b*.95:continue
        r=.005+R.random()**4*.037
        h=ground(a,b)-.14*r
        k=len(p)
        for i in range(6):
            d=(i+R.random()*.56)*pi/3
            p.append((a+r*cos(d),b+r*sin(d)*.78,h+r*R.uniform(-.25,.29)))
        p.append((a+.22*r,b-.17*r,h+r*R.uniform(.32,.97)))
        j=R.choices(range(5),[8,6,3,1,1])[0]
        for i in range(6):f.append((k+i,k+(i+1)%6,k+6));mi.append(j)
    mesh=newmesh('Loose gravel',p,f,stones).data
    mesh.polygons.foreach_set('material_index',np.array(mi,dtype='i'))
    # Windblown broken stems lie in the dry strip between wheel tracks.
    p=[];f=[]
    for _ in range(2900):
        y=R.uniform(2,22)
        x=R.choice([-2.4,-.05,3.36])+R.gauss(.0,.39)
        d=R.uniform(-pi,pi);dx=cos(d);dy=sin(d);r=.0015*R.uniform(.56,1.52)
        a=len(p);l=R.uniform(.033,.16)
        for j in range(3):
            u=x+dx*l*j*.5;v=y+dy*l*j*.5
            z=ground(u,v)+.002+.008*(j%2)
            p.extend([(u+r*dy,v-r*dx,z),(u-r*dy,v+r*dx,z+.001)])
            if j:f.append((a+2*j-2,a+2*j,a+2*j+1,a+2*j-1))
    newmesh('Cut straw',p,f,[stones[-1]])
