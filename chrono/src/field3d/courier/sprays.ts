import * as T from 'three';
import { dice } from './air';

// One tile for the roadside and the wood at the camp. Stamp pairs of
// leaves on a wandering shoot, wrapping the whole shoot round the seam.
// RG hold the folded blade's normal, B its tint (zero on wood), A coverage.
// Store premultiplied values so mipmaps at a gap keep the blade's normal.
let map: T.DataTexture | undefined;
export function sprays() {
  if (map) return map;
  const side = 256, data = new Uint8Array(side * side * 4), rnd = dice(313);
  function stamp(x:number,y:number,a:number,length:number,width:number,tint:number){
    const s=Math.sin(a), c=Math.cos(a);
    const dx=c*length, dy=s*length;
    const right=x+Math.max(dx,0)+width, top=y+Math.max(dy,0)+width;
    const start=Math.floor(x+Math.min(dx,0)-width);
    const turn=(rnd()-.5)*.96, roll=(rnd()-.5)*.88;
    for(let j=Math.floor(y+Math.min(dy,0)-width);j<=top;j++){
      for(let i=start;i<=right;i++){
        const u=((i-x)*c+(j-y)*s)/length;
        if(u<0||u>1)continue;
        const v=((j-y)*c-(i-x)*s)/width;
        // The broad shoulder tapers into a pointed, slightly toothed tip.
        const edge=tint ? Math.min(4.5*u+.05,1.18-.61*u,1.46*(1-u)) : 1;
        if(Math.abs(v)>edge)continue;
        const n=4*((i&(side-1))+side*(j&(side-1)));
        const fold=turn+v*.24+(v<0?-.155:.155), dip=roll+.33*(u-.42);
        data[n]=128+116*(dip*c-fold*s);
        data[n+1]=128+116*(dip*s+fold*c);
        data[n+2]=tint*(Math.abs(v)<.082?1.14:1);
        data[n+3]=255;
      }
    }
  }
  for(let branch=0;branch<26;branch++){
    let x=rnd()*side, y=rnd()*side, a=rnd()*Math.PI*2;
    for(let j=0;j<5;j++){
      a+=.43*(rnd()-.5);
      const span=13+13*rnd();
      stamp(x,y,a,span+1,1.43-.21*j,0);
      x+=span*Math.cos(a); y+=span*Math.sin(a);
      let tx=x,ty=y,b=a+(j%2?1:-1)*(.62+.62*rnd());
      const count=4+Math.floor(rnd()*5);
      for(let k=0;k<count;k++){
        b-=.22*Math.cos(b)+.24*(rnd()-.5);
        const step=5+5*rnd();
        stamp(tx,ty,b,step+.5,.71-.053*k,0);
        tx+=step*Math.cos(b); ty+=step*Math.sin(b);
        const size=8+7.2*rnd();
        stamp(tx,ty,b+(k%2?1:-1)*(.52+.87*rnd()),size,size*(.22+.22*rnd()),82+136*rnd());
      }
    }
  }
  map=new T.DataTexture(data,side,side);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.generateMipmaps=true;
  map.minFilter=T.LinearMipMapLinearFilter;
  map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

// At dawn the light in the valley is brighter than the cloud deck on the
// opposite slope. Use the latter for the upper silhouettes away from the sun.
export const forestAir = /* glsl */ `
  vec3 throughWood(vec3 c){
    vec3 d=pos-cameraPosition;
    float r=length(d);
    float side=smoothstep(36.,106.,r)*(1.-smoothstep(.075,.63,dawn(normalize(d))));
    side*=(1.-smoothstep(.12,.64,day))*(1.-glass);
    vec3 veil=vec3(.213,.246,.285)+.084*smoothstep(103.,192.,r);
    return mix(air(c,pos),mix(c,veil,smoothstep(22.,142.,r)),.83*side);
  }
`;

export const foliage = /* glsl */ `
  uniform sampler2D shoot;
  vec2 chart(vec3 p,vec3 face){
    return face.y>max(face.x,face.z)?p.xz:face.x>face.z?p.zy:p.xy;
  }
  vec3 spray(vec3 base,vec3 outward,vec3 local,float seed,float rim,float cluster){
    // Project on the dominant plane of the face. Coordinates stay with
    // the branch as it bends and never rotate towards the viewer.
    vec3 dx=dFdx(local), dy=dFdy(local);
    float range=distance(pos,cameraPosition);
    float nearLeaf=1.-smoothstep(12.,35.,range);
    float density=(cluster-.5)*.68;
    if(nearLeaf<=0.){
      if(density<.12*rim)discard;
      return base;
    }
    vec3 face=abs(cross(dx,dy));
    vec2 uv=chart(local,face)*.95+vec2(seed*.73,seed*.419);
    vec4 sampleLeaf=textureGrad(shoot,uv,chart(dx,face)*.95,chart(dy,face)*.95);
    float cover=sampleLeaf.a;
    // The alpha test approaches the coarse mass before the leaf goes
    // subpixel. The depth buffer keeps sunlight visible between twigs.
    float mask=mix(density-.12*rim,.64*(cover-.43)+.57*density-.175*rim,nearLeaf);
    if(mask<0.)discard;
    vec3 atlas=sampleLeaf.rgb/max(cover,.001);
    float blade=smoothstep(.04,.24,atlas.b);
    vec2 tilt=(atlas.xy-.5)*1.94;
    vec3 normal=normalize(outward+vec3(tilt.x,tilt.y,-.38*tilt.x));
    float light=max(0.,dot(normal,sun()));
    float through=max(0.,dot(sun(),normalize(pos-cameraPosition)));
    vec3 leaf=mix(vec3(.036,.048,.026),vec3(.146,.187,.092),atlas.b);
    leaf*=.58+.62*cluster+.26*normal.y;
    leaf+=vec3(.245,.147,.042)*(.14+.86*atlas.b)*light;
    leaf+=vec3(.143,.084,.016)*pow(through,5.)*atlas.b;
    vec3 twig=vec3(.058,.043,.032)+vec3(.12,.075,.031)*light;
    return mix(base,mix(twig,leaf,blade),nearLeaf*.94);
  }
`;
