import * as T from 'three';
import { EARTH_KM, lerp, smoothstep } from '../core/math';
import { V, random } from './light';

/* The fields and the little settlement are a reconstruction. In particular,
 * the bends are not a survey of the Witham. All lengths here are metres. */
const { sin, cos, hypot, abs } = Math;
function bend(r:number){
  const more=smoothstep(850,4500,r),far=smoothstep(3900,17000,r);
  const near=-329+378*smoothstep(210,525,r)+79*sin(.0121*r)+17*sin(.027*r);
  const course=246*sin(r*.0047+.6*sin(r*.011)) + 128*cos(r*.0021);
  return lerp(lerp(near,course,smoothstep(465,1190,r)),614*sin(r*.00224)+272*sin(r*.0011),more)
    +1580*far*sin(.00091*r);
}
function level(x:number,z:number) {
  const d=hypot(x,z);
  const orchard=Math.min(1,Math.max(0,d-29)/110)*(5*sin(.024*x-.013*z)+3*cos(z*.047)+d*.055)-.38;
  const ridge=9*cos(.008*x+.009*z)+13*sin(.006*x-.002*z)+26*sin(.0015*x+.0028*z)+49*cos(x*.00053+z*.00017);
  const valley=smoothstep(73+d*.08,522+d*.31,abs(x-bend(-z)));
  const downs=3+(87+ridge)*valley*smoothstep(0,1240,d);
  return lerp(orchard,downs,smoothstep(248,477,d))-d*d/(2000*EARTH_KM);
}

export function downs() {
  const geo=new T.BufferGeometry(), points:number[]=[], light:number[]=[], indices:number[]=[];
  const xSteps=95, zSteps=100, width=2*xSteps+1;
  // Near the roofs two vertices are 3 m apart. The same net extends beyond
  // the horizon, where the planet below it comes up through the last mist.
  const at=(i:number)=>Math.sign(i)*29*Math.expm1(abs(i)*.101);
  for(let j=-zSteps;j<=25;j++)for(let i=-xSteps;i<=xSteps;i++){
    const x=at(i),z=at(j), y=level(x,z),e=4+.028*hypot(x,z);
    points.push(x,y,z);
    light.push(Math.max(.57,Math.min(1.37,1+.96*(level(x-e,z)-level(x+e,z))/e)));
    if(i>-xSteps&&j>-zSteps){
      const k=light.length-1;
      indices.push(k-1-width,k-1,k,k-1-width,k,k-width);
    }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('tint',new T.Float32BufferAttribute(light,1));
  geo.setIndex(indices);
  return geo;
}

/** Open strips, grass, dark woodland and hedges. The whole plan has mipmaps
 * so that furrows go together into single patches on the way up. */
export function farmMap(){
  const rand=random(4217),map=document.createElement('canvas');
  const n=1536;
  map.width=map.height=n;
  const c=map.getContext('2d')!;
  c.lineJoin=c.lineCap='round';
  const hues=['#71803e','#787433','#946834','#996536','#ab8546','#b78f4d','#c0a153','#737539','#606431','#777735','#51522b','#59662d','#98923e'];
  c.fillStyle='#686b31';c.fillRect(0,0,n,n);
  type XY=[number,number];
  const k=8;
  const rows=Array.from({length:k+1},(_,j)=>Array.from({length:k+1},(_,i):XY=>[
    i*n/k+(i&&i<k?(rand()-.5)*126:0),j*n/k+(j&&j<k?(rand()-.5)*109:0)]));
  const between=(a:XY,b:XY,f:number):XY=>[lerp(a[0],b[0],f),lerp(a[1],b[1],f)];
  function hedge(a:XY,b:XY,lane:boolean){
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle='#403c21';c.lineWidth=lane?8:4;c.stroke();
    if(lane){c.strokeStyle='#bf9f68';c.lineWidth=3;c.stroke();}
    const count=12+rand()*15;
    for(let j=0;j<count;j++){
      const [x,y]=between(a,b,rand()),r=1.5+rand()**2*6;
      c.beginPath();c.ellipse(x-2.2*r,y,2.8*r,.93*r,0,0,Math.PI*2);c.fillStyle='#2e271c68';c.fill();
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle='#35381b';c.fill();
      c.beginPath();c.arc(x+r*.38,y-r*.16,r*.76,0,Math.PI*2);c.fillStyle=rand()>.6?'#69662a':'#535524';c.fill();
    }
  }
  for(let j=0;j<k;j++)for(let i=0;i<k;i++){
    const corners=[rows[j][i],rows[j][i+1],rows[j+1][i+1],rows[j+1][i]];
    if(rand()>.5)corners.push(corners.shift()!);
    const [a,b,d,e]=corners;
    const pieces=1+Math.floor(rand()*4);
    for(let m=0;m<pieces;m++){
      const A=between(a,e,m/pieces),B=between(b,d,m/pieces),C=between(b,d,(m+1)/pieces),D=between(a,e,(m+1)/pieces);
      c.beginPath();c.moveTo(...A);c.lineTo(...B);c.lineTo(...C);c.lineTo(...D);c.closePath();
      c.fillStyle=hues[Math.floor(rand()*hues.length)];c.fill();
      c.lineWidth=1.2;c.strokeStyle='#2e321d';c.stroke();
      const fields=6+Math.floor(rand()*12);
      for(let q=1;q<fields;q++){
        c.strokeStyle=rand()>.5?'#ffe7a51e':'#34211c24';c.lineWidth=.75+rand()*1.6;
        c.beginPath();c.moveTo(...between(A,D,q/fields));c.lineTo(...between(B,C,q/fields));c.stroke();
      }
    }
  }
  for(let j=0;j<k;j++)for(let i=0;i<k;i++){
    hedge(rows[j][i],rows[j][i+1],j%3===0);
    hedge(rows[j][i],rows[j+1][i],i%4===0);
  }
  const tex=new T.CanvasTexture(map);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.flipY=false;
  return tex;
}

/** The manor already stands in grove. Give neighbouring roof ridges depth,
 * including the back of each gable as the eye clears the eaves. */
export function cottages(orchard?:T.Group){
  // One drawing stores farmyards, lanes and cast shadows. Green relative
  // to red gives the road; blue relative to red the grass round each house.
  const mask=document.createElement('canvas');
  const size=1536;mask.width=mask.height=size;
  const pen=mask.getContext('2d')!;
  pen.fillStyle='white';pen.fillRect(0,0,size,size);
  pen.scale(size/2130,size/2130);pen.translate(1065,2020);
  pen.lineCap='round';pen.lineJoin='round';
  const shade=(x:number,z:number,w:number,d:number,angle:number,alpha:number)=>{
    pen.beginPath();pen.ellipse(x,z,w,d,angle,0,Math.PI*2);
    pen.fillStyle='rgba(30,30,30,'+alpha+')';pen.fill();
  };
  const shadows:(()=>void)[]=[];
  // Read the orchard's tree crowns, not a second set of random positions.
  const trees=orchard?.children.find((m):m is T.Mesh<T.BufferGeometry,T.ShaderMaterial>=>
    m instanceof T.Mesh&&!!m.material.uniforms?.canopy?.value);
  const canopy=trees?.geometry.attributes.position;
  if(canopy)shadows.push(()=>{
    for(let i=0;i<canopy.count;i+=12){
      const x=canopy.getX(i),z=canopy.getZ(i);
      if(z>45||abs(x)>290)continue;
      const h=Math.max(1,canopy.getY(i)-level(x,z));
      shade(x-h*1.48,z,.9+h*1.14,.93+h*.39,.05,.19);
    }
  });
  function lane(cells:number[][],width:number) {
    pen.beginPath();for(const [x,z] of cells)pen.lineTo(x,z);
    pen.lineWidth=width*2.9;pen.strokeStyle='#ffff10';pen.stroke();
    pen.lineWidth=width;pen.strokeStyle='#ff3001';pen.stroke();
  }
  lane(Array.from({length:65},(_,i)=>[i*5-143,-57+11*sin(.02*(i*5-143))]),4.3);
  lane([[-6,-22],[-3,-29],[2,-35],[6,-47],[8,-55]],3.7);

  const rand=random(4801),geo=new T.BufferGeometry(),p:number[]=[],col:number[]=[];
  function tri(a:T.Vector3,b:T.Vector3,c:T.Vector3,hex:number,f=1){
    for(const v of [a,b,c]){
      p.push(v.x,v.y,v.z);col.push(f*(hex>>16)/255,f*((hex>>8)&255)/255,f*(hex&255)/255);
    }
  }
  function face(a:T.Vector3,b:T.Vector3,c:T.Vector3,d:T.Vector3,hex:number,f=1){
    tri(a,b,c,hex,f);tri(a,c,d,hex,f);
  }
  // A few small trees close ranks along the rills in the middle distance.
  const foliage:number[]=[],foliageUV:number[]=[],tints:number[]=[];
  const growth=random(1234),scatter=random(9483);
  function leaves(x:number,y:number,z:number,r:number,theta:number) {
    const ax=r*cos(theta),az=r*sin(theta),lx=(scatter()-.5)*r,lz=(scatter()-.5)*r;
    const light=.49+scatter()*.32;
    // Slanted cards, on the same canopy atlas already in the orchard.
    const v=(u:number,q:number)=>{
      foliage.push(x+u*ax+q*lx,y+q*r*.89,z+u*az+q*lz);
      foliageUV.push(.5+u*.5,.5+q*.5);
      tints.push(light*(.47+.16*u+.14*q),light*(.49+.09*u+.18*q),light*(.186+.062*q));
    };
    v(-1,-1);v(1,-1);v(1,1);v(-1,-1);v(1,1);v(-1,1);
  }
  function pollard(x:number,z:number,size:number) {
    const y=level(x,z);
    const top=new V(x,y+size*1.42,z),root=new V(x,y-size*.83,z);
    const colour=growth()<.7?0x4a4e20:0x656123;
    if(trees){
      const close=hypot(x,z)<120;
      if(close)face(new V(x-.081,root.y,z),new V(x+.081,root.y,z),new V(x+.06,top.y,z),new V(x-.06,top.y,z),0x4e381e);
      for(let k=0;k<(close?23:4);k++){
        const theta=k*2.41,rad=size*(close?.57:.29)*scatter();
        leaves(x+rad*cos(theta),y+size*(.67+scatter()*.82),z+rad*sin(theta),size*((close?.48:.95)+.32*scatter()),theta);
      }
    }else{
      const ring=Array.from({length:5},(_,i)=>{
        const a=i*Math.PI*.4;
        return new V(x+size*cos(a),y+size*(.71+scatter()*.42),z+size*sin(a));
      });
      ring.forEach((q,i)=>{
        const e=ring[(i+1)%5];
        tri(q,e,top,colour,.6+.69*Math.max(0,cos(.4*Math.PI*i))+.16*scatter());
        tri(q,e,root,colour,.55);
      });
    }
    shadows.push(()=>shade(x-2.8*size,z+.27*size,3.51*size,1.27*size,-.08,.46));
  }
  function house(x:number,z:number,theta:number,w:number,d:number){
    const h=2.7+rand()*1.22,ridge=h+1.4+rand()*.8;
    const y=level(x,z)+.07,close=hypot(x,z)<112;
    pen.fillStyle='#ffff3b';pen.beginPath();pen.ellipse(x,z,w+4,d+6,theta,0,Math.PI*2);pen.fill();
    const plaster=rand()>.5?0xcda076:0xdabb88;
    shadows.push(()=>{
      shade(x-.51,z,w*1.28,d+1.9,theta,.67);
      pen.save();pen.translate(x,z);pen.rotate(theta);
      pen.fillStyle='rgba(21,16,12,.62)';pen.fillRect(-w-1,-d-.76,2*w+1.96,2*d+1.52);pen.restore();
      shade(x-8.2,z+.59,w+10,1.5*d,-.068,.53);
    });
    if(!close)pollard(x+w+1.7,z-d*1.6,2.3+growth()*3.1);
    const roof=rand()>.58?0x965031:rand()>.5?0xb0764b:0x685343;
    const offset=(u:number,v:number,l:number)=>new V(x+cos(theta)*u-sin(theta)*l,y+v,z+sin(theta)*u+cos(theta)*l);
    for(const s of [-1,1]){
      const side=s*d;
      const light=s>0?.73:1.05;
      face(offset(-w,-3,side),offset(w,-3,side),offset(w,h,side),offset(-w,h,side),plaster,light);
      face(offset(s*w,-3,-d),offset(s*w,-3,d),offset(s*w,h,d),offset(s*w,h,-d),0xc59970,s>0?1:.49);
      tri(offset(s*w,h,-d),offset(s*w,h,d),offset(s*w,ridge,0),0xd5a979,s>0?1:.56);
      face(offset(-w-.3,h-.1,side*1.15),offset(w+.3,h-.1,side*1.15),offset(w+.3,ridge+.2,0),offset(-w-.3,ridge+.2,0),roof,s>0?.61:1.33);
      if(close){
        const gable=s*(w+.031);
        face(offset(gable,.84,-.41),offset(gable,.84,.41),offset(gable,1.94,.41),offset(gable,1.94,-.41),0x40352b,light);
        face(offset(gable+s*.017,1.94,-.51),offset(gable+s*.017,1.94,.51),offset(gable+s*.017,2.11,.51),offset(gable+s*.017,2.11,-.51),0xe5c894,light);
        // Rows of pantiles weather to different tones toward the gutter.
        for(let row=1;row<13;row++){
          const tile=(u:number,f:number)=>offset(u,lerp(h-.08,ridge+.22,f),side*1.15*(1-f));
          face(tile(-w-.3,row/13),tile(w+.3,row/13),tile(w+.3,row/13+.016),tile(-w-.3,row/13+.016),roof,s>0?.43:.98);
        }
        // Eaves, the ridge, a door at ground level and a lintel.
        face(offset(-w-.16,.16,side*1.025),offset(w+.16,.16,side*1.025),offset(w+.16,-.88,side*1.025),offset(-w-.16,-.88,side*1.025),0x83684b,light);
        face(offset(-w-.16,h-.32,side*1.025),offset(w+.16,h-.32,side*1.025),offset(w+.16,h-.07,side*1.025),offset(-w-.16,h-.07,side*1.025),0x4a3121);
        face(offset(-w-.3,ridge+.24,s*.144),offset(w+.3,ridge+.24,s*.144),offset(w+.3,ridge+.29,0),offset(-w-.3,ridge+.29,0),0xb28561);
      }
      const n=3;
      for(let j=0;j<n;j++){
        const a=(2*(j+.5)/n-1)*w;
        const b=j===1?-.78:.97,u=j===1?.73:.49;
        face(offset(a-u,b,side*1.01),offset(a+u,b,side*1.01),offset(a+u,2.18,side*1.01),offset(a-u,2.18,side*1.01),j===1?0x402917:0x2a2723);
        if(close){
          face(offset(a-u-.11,2.18,side*1.018),offset(a+u+.11,2.18,side*1.018),offset(a+u+.11,2.4,side*1.018),offset(a-u-.11,2.4,side*1.018),0xd4b08a,light);
          if(j!==1)face(offset(a-.045,b,side*1.013),offset(a+.045,b,side*1.013),offset(a+.045,2.18,side*1.013),offset(a-.045,2.18,side*1.013),0xae9277);
        }
      }
    }
    const x0=w*.56;
    for(const s of [-1,1]){
      face(offset(x0-.37,h,s*.27),offset(x0+.37,h,s*.27),offset(x0+.37,ridge+1.1,s*.27),offset(x0-.37,ridge+1.1,s*.27),0xa27656);
      face(offset(x0+s*.37,h,-.27),offset(x0+s*.37,h,.27),offset(x0+s*.37,ridge+1.1,.27),offset(x0+s*.37,ridge+1.1,-.27),0x7d4d3b);
    }
    face(offset(x0-.37,ridge+1.1,-.27),offset(x0+.37,ridge+1.1,-.27),offset(x0+.37,ridge+1.1,.27),offset(x0-.37,ridge+1.1,.27),0x603d32);
  }
  for(const [x,z,a,w,d] of [[-34,-54,.14,5,3],[-16,-51,.16,6.7,3.14],[-8,-43,1.74,5.7,2.95],[17,-43,.16,5.4,3.2],[32,-38,1.58,7.2,3.5],[46,-37,.075,5.1,3.5]]){
    house(x,z,a,w,d);
  }
  // Rails and uprights beside the short lane, interrupted at the gate.
  for(const [a,b] of [[-26,-7],[-4,-1],[10,22],[29,48]]){
    const edge=(x:number,y:number)=>new V(x,level(x,-34)+y,-34+sin(.13*x));
    for(let x=a;x<b;x+=2){
      face(edge(x,-.48),edge(x+.12,-.48),edge(x+.12,1.12),edge(x,1.12),0x55321c);
      for(const y of [.41,.89])face(edge(x,y),edge(x+2,y),edge(x+2,y+.091),edge(x,y+.091),0x69452c);
    }
  }
  for(let j=0;j<24;j++){
    const x=-34+growth()*84,z=-36+growth()*6;
    if(abs(x-2)>6&&abs(x+14)>9)pollard(x,z,1.23+growth()*2.4);
  }
  if(trees){
    for(let i=0;i<730;i++){
      const x=scatter()*58-30,z=-17-scatter()*34;
      const garden=abs(x+14)<9&&z>-32;
      if(garden||abs(x-3)<3.6||abs(x-18)<6&&z<-38)continue;
      const h=.26+scatter()*.24;
      leaves(x,level(x,z)+h*.41,z,h,scatter()*Math.PI);
    }
    for(const [x,z] of [[-5,-34],[11,-36],[26,-41],[-3,-48],[10,-50],[-23,-39]]){
      for(let i=0;i<62;i++){
        const u=x+3.45*(scatter()-.5),v=z+2.32*(scatter()-.5);
        leaves(u,level(u,v)+.39+.37*scatter(),v,.66+.41*scatter(),scatter()*Math.PI);
      }
    }
  }
  for(const [x,z,n] of [[-409,-182,10],[205,-341,12],[-364,-504,17],[485,-731,18],[-103,-1275,21],[832,-1870,20]]){
    const route=[];
    for(let i=0;i<n;i++){
      const a=x+(i-n*.5)*16,b=z+29*sin(i*.29),side=i%2?1:-1;
      if(abs(a-bend(-b))<62)continue;
      route.push([a,b]);
      if(rand()<.19)continue;
      house(a,b+side*(9+rand()*6),.5*cos(i*.29)+rand()*.36-.18,5+rand()*3,3+rand()*1.4);
      if(rand()>.65)house(a+rand()*8,b-side*13,rand()-.32,4+rand()*3,3);
    }
    lane(route,5.7);
  }
  for(let j=0;j<810;j++){
    const r=325+growth()*1680,sign=j%2?1:-1;
    const x=bend(r)+(16+growth()**2*33)*sign;
    pollard(x,-r,1.3+growth()*4.15);
  }
  for(const draw of shadows)draw();
  const marks=new T.CanvasTexture(mask);marks.flipY=false;
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(col,3));
  const copses=new T.BufferGeometry();
  copses.setAttribute('position',new T.Float32BufferAttribute(foliage,3));
  copses.setAttribute('uv',new T.Float32BufferAttribute(foliageUV,2));
  copses.setAttribute('color',new T.Float32BufferAttribute(tints,3));
  return {geo,marks,copses,canopy:trees?.material.uniforms.canopy};
}
