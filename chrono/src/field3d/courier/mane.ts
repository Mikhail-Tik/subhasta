import * as T from 'three';
import { along, reach, step } from '../shared/form';
import { BODY, CREST } from '../shared/horseform';
import { dice, type Air } from './air';
import { pocket } from './pocket';

// Four combs share one small atlas. Alpha is coverage; red stores the
// brightness along a fibre. Separate flyaways at the edge, not a solid fringe.
function combs(){
  if(typeof document==="undefined")return new T.Texture();
  const c=document.createElement('canvas'), rand=dice(787);
  c.width=1024;c.height=512;
  const ctx=c.getContext('2d')!;
  for(let slot=0;slot<4;slot++){
    ctx.save();ctx.translate(slot*256,0);
    for(let i=0;i<340;i++){
      const outer=i>=311, a=rand()*2-1, w=rand();
      const start=126+a*(outer?98:78), end=134+a*(outer?88:46)+27*(rand()-.5);
      const tip=504-71*Math.abs(a)**2-rand()*116, curl=rand()*24-12;
      ctx.strokeStyle='rgb('+Math.round(25+164*w*w+(outer?58:0))+',0,0)';
      ctx.lineWidth=(outer?.68:1.66)+.66*rand();
      ctx.beginPath();ctx.moveTo(start,-1);
      ctx.bezierCurveTo(start-19+6*slot,141,end+curl+23-7*slot,tip*.7,end,tip);ctx.stroke();
    }
    ctx.restore();
  }
  const tex=new T.CanvasTexture(c);
  tex.flipY=false;tex.anisotropy=2;
  return tex;
}

export function mane(u:Air, neck:T.Matrix4, stride:T.IUniform<T.Vector2>){
  const pos:number[]=[], normal:number[]=[], uv:number[]=[], detail:number[]=[], index:number[]=[];
  const rnd=dice(9757);
  // Follow the same cross sections as the poll and the withers. The underside
  // is buried in the coat. Draw the exposed layer last within the same call.
  for(let layer=0;layer<3;layer++){
    const count=[23,17,11][layer]-(pocket?4:0);
    for(let i=0;i<count;i++){
      const base=pos.length/3, root=.04+.956*(i+.3*rnd())/count;
      const side=(i+3*layer)%7===0?-1:1;
      const length=(.61+.68*rnd())*(side<0?.43:1), trail=.28+.31*rnd();
      const curl=.04+.08*rnd(), phase=rnd()*6, lift=.018+.021*rnd()+.012*layer;
      const width=(.076+.075*rnd())*(1-.16*layer), hue=.56+.59*rnd();
      const slot=Math.floor(rnd()*4);
      for(let j=0;j<=13;j++)for(let col=0;col<=3;col++){
        const h=j/13, across=col/3-.5, t=root+across*width-trail*h;
        const {p,y,z}=along(CREST,Math.max(.004,Math.min(1,t)));
        const a=side*(-.21+length*h+curl*Math.sin(7*h+phase)+.045*Math.sin(13*h+phase*2)-across*.28);
        const x=Math.sin(a),dy=-Math.cos(a)*z,dz=Math.cos(a)*y;
        const r=reach(BODY,p,x,dy,dz,.5)+.01+lift*(1-1.6*across**2)*Math.sin(h*3.14)
          -.024*(1-step(0,.16,h))+.045*h*h;
        pos.push(x*r*(1+.24*step(-.99,-.54,p[2])),
          p[1]+dy*r+.009-.035*h*h+.014*Math.sin(h*3.14)-.08*Math.max(0,-t),
          p[2]+dz*r+.012*h*Math.sin(h*6+phase)+.29*Math.max(0,-t));
        normal.push(x+across*.51,dy,dz);
        uv.push((slot+.01+.98*col/3)/4,h);
        detail.push(phase,hue,layer);
        const k=base+j*4+col;
        if(j&&col)index.push(k-5,k-4,k,k-5,k,k-1);
      }
    }
  }
  const g=new T.BufferGeometry();
  for(const [name,arr] of Object.entries({position:pos,normal,uv,detail}))
    g.setAttribute(name,new T.Float32BufferAttribute(arr,name==='uv'?2:3));
  g.setIndex(index);
  const m=new T.ShaderMaterial({
    uniforms:{...u,neck:{value:neck},stride,comb:{value:combs()}},
    side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
    vertexShader:`
    uniform mat4 neck;
    uniform vec2 stride;
    uniform float time;
    attribute vec3 detail;
    varying vec2 v;
    varying vec3 N,P;
    varying float shade;
    void main(){
      v=uv;
      float h=v.y, free=h*h*(.7+detail.z*.22);
      vec3 p=position;
      float w=(1.-smoothstep(-.91,-.49,p.z))*smoothstep(.99,1.21,p.y);
      float wave=stride.x-4.1*h+.45*sin(detail.x);
      p.x+=free*(.012*sin(time*3.5+detail.x)+.023*stride.y*sin(wave));
      p.y+=free*(.005*sin(time*3.+detail.x)+.042*stride.y*(.46+cos(wave)));
      p.z+=free*stride.y*(.028+.027*sin(wave));
      p=mix(p,(neck*vec4(p,1.)).xyz,w);
      P=(modelMatrix*vec4(p,1.)).xyz;
      N=mat3(modelMatrix)*mix(normal,mat3(neck)*normal,w);
      shade=detail.y*(.72+.29*detail.z);
      gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
    }`,
    fragmentShader:`
    uniform sampler2D comb;
    uniform vec3 sunlight;
    varying vec2 v;
    varying vec3 N,P;
    varying float shade;
    void main(){
      vec4 f=texture2D(comb,v);
      if(f.a<.04)discard;
      vec3 n=normalize(N),eye=normalize(cameraPosition-P);
      float grazing=pow(1.-abs(dot(n,eye)),3.);
      float sheen=pow(max(0.,dot(n,normalize(sunlight+eye))),16.);
      float light=smoothstep(-.5,.62,dot(n,sunlight));
      float root=smoothstep(.01,.24,v.y);
      vec3 base=vec3(.033,.014,.0049)*(.36+.64*light)*(.21+2.1*f.r)*shade;
      base+=vec3(.048,.026,.011)*sheen*(.18+1.54*f.r);
      base+=vec3(.21,.086,.021)*(.25+.75*light)*(.16+grazing+.79*(1.-f.a))*f.r*shade;
      gl_FragColor=vec4(base*(.48+.52*root),f.a*.96);
      #include <colorspace_fragment>
    }`
  });
  const mesh=new T.Mesh(g,m);
  mesh.frustumCulled=false;
  return mesh;
}
