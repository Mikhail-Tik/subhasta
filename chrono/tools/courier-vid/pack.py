"""Pack a fixed view into separate light projections and metric surfaces.

python3 pack.py WORKDIR NAME ../../src/field3d/courier/exit
Uses Pillow, NumPy, scipy. The cutouts have a guard band along the silhouettes.
The bare road is a resampled height field from the set, independent of the lens.
"""
import sys
import json
import math
import gzip
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
from scipy.interpolate import RegularGridInterpolator

work, take, dst = Path(sys.argv[1]), sys.argv[2], Path(sys.argv[3])
src=work/take
dst.mkdir(parents=True, exist_ok=True)
eye=json.loads((src/'eye.json').read_text())
frame=np.asarray(Image.open(src/'print.png').convert('RGB'))
h,w=frame.shape[:2]
surface=np.load(src/'surface.npz')
z,group=surface['z'],surface['index']
grid=np.load(src/'ground.npz')
height=RegularGridInterpolator((grid['Y'],grid['X']),grid['Z'])
total=0

def geometry(key, data):
    global total
    payload=gzip.compress(data.tobytes(),compresslevel=8,mtime=0)
    (dst/(key+'.bin')).write_bytes(payload)
    total+=len(payload)

def pack(key, im, q):
    global total
    out=dst/(key+'.webp')
    if key in ('sky','birch'):
        im=im.resize(tuple(int(dim*.75) for dim in im.size),Image.Resampling.LANCZOS)
    im.save(out,quality=q,method=5,alpha_quality=100,exact=False)
    total+=out.stat().st_size
    print(key,im.size,out.stat().st_size,flush=True)

for key,q in [('verge',87),('verge-n',91),('birch',84)]:
    pack(key,Image.open(work/(key+'.png')),q)

for key in ['sky','road','wood','train','bay']:
    # Distant tree line and the far end of the road share a backdrop.
    masks={'road':(group==1)&(z<72), 'wood':(group==3)&(z<37), 'train':group==4, 'bay':group==5}
    mask=~np.logical_or.reduce(list(masks.values())) if key=='sky' else masks[key]
    support=nd.maximum_filter(mask, size=7)
    y,x=np.nonzero(support)
    x0,y0,x1,y1=max(0,x.min()-3),max(0,y.min()-3),min(w,x.max()+4),min(h,y.max()+4)
    if key=='sky':
        # Background includes the horizon. No hidden rider or road painted on it.
        x0,y0,x1,y1=0,0,w,h
        nearest=nd.distance_transform_edt(~support,return_distances=False,return_indices=True)
        im=Image.fromarray(frame[tuple(nearest)])
    else:
        box=np.s_[y0:y1,x0:x1]
        im=Image.fromarray(np.dstack([frame[box],support[box].astype('B')*255]))
    pack(key,im,{'road':95,'bay':96,'sky':89,'wood':92,'train':95}[key])
    rect=list(map(int,[x0,y0,x1,y1]))
    eye[key]={'rect':rect}
    if key in ('road','sky'): continue
    # Compact front surfaces from the Cycles eye-space Z pass. Sample only
    # the object in question, never the empty sky between a pair of reins.
    step={'wood':5,'train':3,'bay':3}[key]
    pad=2*step+2
    occupied=nd.maximum_filter(support,size=2*pad+1)
    depth=nd.minimum_filter(np.where(mask,z,1e10),size=2*pad+7)
    ys=np.minimum(y1-1,np.arange(y0,y1+step,step))
    xs=np.minimum(x1-1,np.arange(x0,x1+step,step))
    sub=np.ix_(ys,xs)
    valid=occupied[sub]
    local=np.where(mask,z,depth)[sub]
    units=8192 if key=='bay' else 512
    data=np.where(valid,np.clip(np.rint(local*units),1,65535),0).astype('<u2')
    eye[key].update({'nx':len(xs),'ny':len(ys),'step':step,'units':units})
    geometry(key,data)

def ranges(*intervals):
    return np.round(np.concatenate([np.arange(a,b,step) for a,b,step in intervals]),4)
xx=ranges((-80,-10,1.25),(-10,-3,.23),(-3,4.4,.048),(4.4,11,.21),(11,82,1.25))
yy=ranges((1.,15,.082),(15,29,.18),(29,74,.42),(74,94,1.))
ys,xs=np.meshgrid(yy,xx,indexing='ij')
heights=height((ys,xs))
data=np.rint(heights*2000).astype('<i2')
geometry('road',data)
eye['road'].update({'x':xx.tolist(),'y':yy.tolist()})

# Front fringe of live clumps. Space roots along the right verge at
# intervals in projected angle to limit fragment cost in the distance.
r=np.random.default_rng(122)
tufts=[]
for i,y in enumerate(np.geomspace(3.37,13.38,18)):
    x=3.56+.065*math.sin(1.51*y)+.082*math.cos(.43*y)+r.uniform(-.052,.052)
    y+=r.uniform(-.036,.036)
    tufts.append([x,y,height((y,x)).item()-.009,r.uniform(.51,.78),(i*5+3)%8])
trees=[]
for x,y,s,i in [(10.6,19.1,.56,0),(8.1,33.4,.67,5),(7.2,52.6,.87,2),(-17.6,42.8,.57,1),
                (-15.6,52.9,.59,3),(-22.2,42.9,.51,4)]:
    trees.append([x,y,height((y,x)).item()-.031,s,i])
for tag,rows in [('tufts',tufts),('birches',trees)]:
    eye[tag]=[[round(a,4),round(b,4),round(c,4),round(d,4),k] for a,b,c,d,k in rows]
book=dst/'exit.json'
book.write_text(json.dumps(eye,separators=(',',':'))+'\n')
total+=book.stat().st_size
print('web bytes, including grids',total)
assert total<6_000_000
