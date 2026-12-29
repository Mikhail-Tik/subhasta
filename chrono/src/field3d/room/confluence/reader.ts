import * as THREE from 'three';
import { KIND } from '../skeleton';
import { STUFF } from '../cloth';
import { smooth } from '../wind';

// The common rig has six radial samples per finger. Keep its centres and
// attachment to each hand. Reshape the distal rings around the last joint.
// The two hands are offset slightly across each other in the clasp.
export function readerHands(g:THREE.BufferGeometry,reader:number){
  const p=g.getAttribute('position'),n=g.getAttribute('normal'),colour=g.getAttribute('color');
  const skin=g.getAttribute('aSkin'),fig=g.getAttribute('aFig');
  const v=new THREE.Vector3(),axis=new THREE.Vector3(),normal=new THREE.Vector3();
  for(let i=0;i<p.count;){
    const part=skin.getX(i)>>8;
    if(fig.getX(i)!==reader || (part!==KIND.finger && part!==KIND.thumb)){i++;continue;}
    let end=i+1;
    while(end<p.count && fig.getX(end)===reader && skin.getX(end)>>8===part)end++;
    const thumb=part===KIND.thumb;
    const count=thumb?1:4,rows=(end-i)/(6*count);
    if(rows!==7 && rows!==4){i=end;continue;}
    const start=i;
    for(let finger=0;finger<count;finger++){
      const root=start+finger*rows*6;
      const line=Array.from({length:rows},(_,j)=>{
        const c=new THREE.Vector3();
        for(let k=0;k<6;k++)c.add(v.fromBufferAttribute(p,root+j*6+k));
        return c.multiplyScalar(1/6);
      });
      const side=Math.sign(line[0]!.x),long=rows===7;
      for(let j=0;j<rows;j++){
        const a=root+j*6,sub=j/(rows-1);
        const t=long?[0,.21,.44,.64,.82,.936,1][j]!:sub;
        const centre=line[j]!,last=j===rows-1;
        axis.subVectors(line[Math.min(rows-1,j+1)]!,line[Math.max(0,j-1)]!).normalize();
        const u=t*(rows-1),base=Math.min(rows-2,Math.floor(u));
        const moved=line[base]!.clone().lerp(line[base+1]!,u-base);
        const pressure=thumb?.003:.0065+.0019*finger;
        moved.x-=side*pressure*t*t;
        moved.z+=side*(thumb?.002:.0048)*smooth(0,.37,t);
        moved.y+=t*t*(.002+.001*finger);
        const edge=last?1:long&&j===5?.47:long&&j===4?.14:0;
        const girth=last?0:long?[1.04,1.03,1.18,1.05,1.13,1.08,0][j]!:1.04;
        for(let k=0;k<6;k++){
          const ix=a+k;
          v.fromBufferAttribute(p,ix).sub(centre);
          const outer=v.x*side;
          const nail=outer>.0034 && long && (j===4||j===5);
          normal.copy(v).normalize().lerp(axis,edge).normalize();
          n.setXYZ(ix,normal.x,normal.y,normal.z);
          v.multiplyScalar(girth).add(moved);
          p.setXYZ(ix,v.x,v.y,v.z);
          const tint=nail?1.14:j===2?.79:.94;
          colour.setXYZ(ix,colour.getX(ix)*tint,colour.getY(ix)*tint*(nail?1.01:.85),
            colour.getZ(ix)*tint*(nail?1.1:.78));
        }
      }
    }
    i=end;
  }
}

// The P-17 portrait is built when the camera comes close. Shape its silver
// whiskers on arrival too. The root follows the jaw and the lip stays bare.
export function readerBeard(g:THREE.BufferGeometry,reader:number){
  const p=g.getAttribute('position'),stuff=g.getAttribute('aStuff'),fig=g.getAttribute('aFig');
  if(!stuff || !fig)return;
  for(let i=0;i<p.count;i++){
    if(fig.getX(i)!==reader || stuff.getX(i)!==STUFF.hair)continue;
    const size=stuff.getZ(i),x=p.getX(i)/size,y=p.getY(i)/size,z=p.getZ(i)/size;
    if(y>=1.556 || z>=0)continue;
    const jaw=smooth(1.53,1.49,y)*smooth(-.006,-.046,z);
    const whisker=Math.sin(382*x+18*y)+.41*Math.sin(146*x-17*y);
    stuff.setY(i,stuff.getY(i)*(.68+.15*whisker));
    p.setXYZ(i,x*size*(1-.037*jaw),size*(y+jaw*(.008+.0028*whisker)),
      size*(z+.003*jaw+.0012*whisker));
  }
}
