import * as T from 'three';
import { dice } from './air';

// A square of flattened stems and broken husks. Drawing across the seams
// avoids a regular bare strip between repeats. Coverage survives minification.
export function litter(){
  if(typeof document==="undefined")return new T.Texture();
  const canvas=document.createElement('canvas'), r=dice(191);
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d')!;
  ctx.fillStyle='#675745';ctx.fillRect(0,0,512,512);
  for(let i=0;i<7600;i++){
    const x=r()*512,y=r()*512;
    const theta=r()*4+Math.sin(x*.023)*.6, size=4+r()**2*41;
    const u=Math.cos(theta)*size, v=Math.sin(theta)*size;
    const tint=r(), straw=i%3===0;
    ctx.strokeStyle='rgb('+[64+104*tint,64+72*tint,36+43*tint].map(Math.round).join(',')+')';
    ctx.lineWidth=straw?.6+.92*r():1.1+r()*2.3;
    for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
      const X=x+512*a, Y=y+512*b;
      if(X< -48||Y< -48||X>560||Y>560)continue;
      ctx.beginPath();ctx.moveTo(X,Y);ctx.quadraticCurveTo(X+.5*u-.09*v,Y+.5*v+.09*u,X+u,Y+v);ctx.stroke();
    }
  }
  const tex=new T.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=2;
  return tex;
}

// Near tufts. One cutout draw with grounded, crossing fans, never facing
// the viewer. The height and direction of each stem vary inside the atlas.
export function vergeTufts(ground:(x:number,z:number)=>number) {
  const c=document.createElement('canvas'), r=dice(402);
  c.width=512;c.height=256;
  const ctx=c.getContext('2d')!;
  for(let i=0;i<2;i++){
    ctx.save();ctx.translate(256*i,254);
    for(let j=0;j<74;j++){
      const root=128+(r()-.5)*112, lean=(r()-.5)*133;
      const tip=T.MathUtils.clamp(root+lean,2,254), h=(.21+.76*r())*(250-.64*Math.abs(lean));
      const w=1+r()*3.3;
      const tint=.22+.78*r();
      ctx.fillStyle='rgb('+[63+174*tint,52+163*tint,28+76*tint].map(Math.round).join(',')+')';
      ctx.beginPath();ctx.moveTo(root,2);
      ctx.quadraticCurveTo(root+lean*.12,-h*.78,tip,-h);
      ctx.quadraticCurveTo(root+lean*.12+w*.96,-h*.7,root+w,2);
      ctx.fill();
    }
    ctx.restore();
  }
  const cut=new T.CanvasTexture(c);cut.anisotropy=2;
  const p:number[]=[],uv:number[]=[],tone:number[]=[],tri:number[]=[];
  for(let i=0;i<1940;i++){
    const x=6+68*r(), t=r()**1.57;
    const d=3.04+.13*Math.sin(x*2)+.16*Math.sin(.76*x)+t*3.95;
    const z=-16.28-.19*x+d, y=ground(x,z)-.035;
    const h=(.074+.39*r())*(.26+.74*T.MathUtils.smoothstep(t,0,.37))*(.94+.25*Math.sin(z*4+x*3));
    const w=.093+.12*r(), a=r()*3.14, hue=.71+r()*.61;
    for(let j=0;j<2;j++){
      const b=p.length/3, dx=w*Math.cos(a+1.57*j),dz=w*Math.sin(a+1.57*j);
      const lean=.085*(1.-t)+.07*(r()-.5);
      p.push(x-dx,y,z-dz,x+dx,y,z+dz,x-dx+lean,y+h,z-dz+.06,x+dx+lean,y+h,z+dz+.06);
      uv.push(j*.5,0,j*.5+.5,0,j*.5,1,j*.5+.5,1);
      tone.push(hue,hue,hue,hue);tri.push(b,b+1,b+2,b+2,b+1,b+3);
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setAttribute('tone',new T.Float32BufferAttribute(tone,1));g.setIndex(tri);
  return new T.Mesh(g,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{sprout:{value:cut}},
    vertexShader:`
      varying vec2 v;
      varying float light;
      attribute float tone;
      void main(){
        v=uv;
        vec3 p=position;
        float d=distance(p,cameraPosition);
        p.y-=uv.y*.72*smoothstep(7.,13.,d);
        light=tone*(.59+.91*uv.y);
        gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 v;
      varying float light;
      uniform sampler2D sprout;
      void main(){
        vec4 stem=texture2D(sprout,v);
        if(stem.a<.41)discard;
        vec3 colour=stem.rgb*vec3(.32,.326,.225)*light;
        gl_FragColor=vec4(pow(colour,vec3(2.2)),1.);
        #include <colorspace_fragment>
      }`
  }));
}
