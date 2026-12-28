import * as THREE from 'three';
import {rng} from '../wind';
import {surface} from '../figure';
import {Batch,colour,solid,type Point} from './batch';
import {loam} from './soils';

const {sin,cos}=Math;

/** Reconstruction. On the same set of rafters, a thick thatch, split boards
 * dressed with an axe, or sod retained by a log along the eaves. The grain
 * is laid in roof coordinates, even on a house at an angle to the road. */
export function roofs(){
  const cover=new Batch(), grain:number[]=[];
  function roof(frame:Batch,i:number,half:number,d:number,h:number,r:()=>number,wood:THREE.Color,slat:number,fence:(side:number)=>void){
    const f=rng(i*571+713);
    const type=[1,0,2,1,0,2,0,1,0,1,2,0,1][i]!;
    const run=d+.451+.11*f(), rise=1.21+.43*f(), width=half+.441;
    const slope=Math.atan2(rise,run), len=Math.hypot(run,rise);
    const thick=type===1?.075:type===0?.212:.181;
    cover.frame.copy(frame.frame);
    const hue=colour(type===0?0xc19758:type===1?0x86634a:0x7c8042,.76+.39*f());
    for(const k of [-1,1]){
      const pt=(x:number,v:number,y=0):Point=>[x,h+rise*(1-v)+y,k*run*v];
      frame.box(0,h+rise*.5-.091,k*run*.5,2*width-.083,.148,len-.09,0x503223,k*slope);
      // Keep the original 26 rafters below the covering.
      for(let j=0;j<26;j++){
        const x=(j/25-.5)*(2*half+.68);
        frame.rod(pt(x,0,-.089),pt(x+.04*r(),.935+.055*r(),-.114),.035,.042,colour(slat,.61+.44*r()),4);
      }
      frame.add(surface(1,1,(u,v)=>[k*half,h+v*(rise-.079),(2*u-1)*(1-v)*run],undefined,{open:true}),wood);
      for(let j=0;j<6;j++){
        const v=(j+.65)/6,z=d*(1-v);
        frame.rod([half*k,h-.04+rise*v,-z],[half*k,h-.04+rise*v,z],rise*.083,rise*.084,wood,5);
      }
      // Eaves and bargeboards, not an open gap below a floating surface.
      frame.rod(pt(-width,1,-.057),pt(width,1,-.059),.101,.097,0x513623,6);
      if(type===2)frame.rod(pt(-width,1.02,.049),pt(width,1.02,.069),.085,.096,0x62432c,7);
      for(const edge of [-width,width])frame.rod(pt(edge,0,0),pt(edge,1.01,-.018),.086,.074,0x6d4e35,5);
      const add=(g:THREE.BufferGeometry,shade:THREE.Color)=>{
        const p=g.getAttribute('position');
        for(let n=0;n<p.count;n++)grain.push(p.getX(n)+14*i,p.getZ(n)*k,type);
        cover.add(g,shade);
      };
      const levels=type===0?4:1;
      for(let level=levels-1;level>=0;level--){
        const end=(level+1)/levels, lift=thick+.016*(levels-1-level);
        if(type===1){
          // Different widths, bevelled joints and uneven plank ends.
          let left=-width;
          while(left<width-.001){
            const w=Math.min(width-left,.168+.19*f());
            const high=lift+.009*f(), over=1+.039*f();
            const tint=hue.clone().multiplyScalar(.71+.54*f());
            const drift=(f()-.5)*.032, tilt=(f()-.5)*.023;
            add(surface(5,3,(u,v)=>{
              const x=left+w*u+drift*v;
              return pt(x,v*over,high+tilt*u+.009*sin(3.14*u)-.019*(2*u-1)**8+.004*cos(7*v+x));
            },(u)=>.99-.37*(2*u-1)**8,{open:true}),tint);
            frame.box(left+w/2+drift,h+high-.057-rise*(over-1),k*run*over,w,.111,.034,tint.clone().multiplyScalar(.77));
            left+=w;
          }
        }else{
          const t0=level/levels-.017;
          const height=(x:number,v:number)=>lift+.019*sin(5*x+v*2)+.013*cos(13*x+v)+.008*sin(37*x-v*5)+(type===2?.051*sin(8*x+sin(8*v))*cos(15*v+x):0);
          const limit=(x:number)=>end+.021+.008*sin(8*x+level)+.006*sin(23*x+1);
          const point=(x:number,v:number)=>pt(x,v,height(x,v));
          const n=type===0?59:34;
          add(surface(n,type===0?2:7,(u,v)=>{
            const x=(2*u-1)*width;
            return point(x,t0+(limit(x)-t0)*v);
          },(_,v)=>.82+.19*v+.14*f(),{open:true}),hue);
          add(surface(n,1,(u,v)=>{
            const x=(2*u-1)*width;
            return pt(x,limit(x)-.017*(1-v),height(x,limit(x))-(1-v)*(end===1?thick+.105:.061));
          },(_,v)=>.47+.41*v,{open:true}),type===0?hue:colour(0x674126));
          // A ragged fringe on the lighter side of the bundles. Blades have
          // their own tips beyond the silhouette, including on the turf.
          const count=type===0?103:372;
          for(let j=0;j<count;j++){
            const x=(f()*2-1)*width,t=type===0?limit(x):f(),z=height(x,t);
            const a=f()-.5,w=.006+.025*f(),length=.079+.184*f();
            add(surface(1,1,(u,v)=>{
              if(type===2)return pt(x+(u-.5)*w*(1-v)+.13*a*v,t+.023*v,z-.021+length*v);
              return pt(x+w*(u-.5)*(1-.72*v)+a*.042*v,t-.094+v*(.101+.022*f()),z+.019-.035*v**3);
            },(_,v)=>.67+.46*v,{open:true}),hue.clone().multiplyScalar(.51+.91*f()));
          }
          for(const x of [-width,width]){
            frame.add(surface(1,3,(u,v)=>pt(x,t0+v*(end-t0),-.036+u*(lift+.047)),undefined,{open:true}),
              type===2?0x613e29:hue.clone().multiplyScalar(.68));
          }
        }
      }
      fence(k);
      // A cleft ridge pole and paired retaining spars.
      if(k===1)frame.rod([-width-.13,h+rise+thick+.03,0],[width+.13,h+rise+thick+.056,0],.121,.103,0x604025,8);
      if(type===0)for(const x of [-width+.31,width-.29])frame.rod(pt(x,-.112,thick+.104),pt(x+.037,.621,thick+.056),.041,.032,0x634630,5);
    }
  }
  function finish(group:THREE.Group){
    const g=cover.geometry();
    g.setAttribute('grain',new THREE.Float32BufferAttribute(grain,3));
    const mesh=solid(group,g,'Солома, тёс и дёрн под коньком');
    mesh.material.onBeforeCompile=s=>{
      s.vertexShader='attribute vec3 grain;varying vec3 roof;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        roof=grain;
      `);
      s.fragmentShader=loam+'varying vec3 roof;\n'+s.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec2 q=roof.xy;
        float age=earthNoise(q*3.);
        float scale=1.-smoothstep(12.,50.,length(vViewPosition));
        float finer=flake(floor(q*137.));
        if(roof.z<.5){
          float x=q.x+.021*earthNoise(q*2.8)+.01*sin(q.y*2.7+q.x*12.);
          float straw=earthNoise(vec2(x*198.,q.y*4.));
          float bundle=earthNoise(vec2(x*19.,q.y*1.8));
          diffuseColor.rgb*=.48+.46*bundle+.41*age+scale*(.77*straw+.31*finer-.56);
        }else if(roof.z<1.5){
          float x=q.x+.022*earthNoise(q*1.4);
          float growth=earthNoise(vec2(x*116.,q.y*2.74));
          float split=earthNoise(vec2(x*67.,q.y*1.1));
          diffuseColor.rgb*=.82+.29*age+scale*(.61*growth+.22*finer-.44-.7*smoothstep(.72,.93,split));
        }else{
          float field=earthNoise(9.*q+.93*age);
          diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.109,.065,.031),smoothstep(.63,1.17,age+.22*field)*.67);
          float moss=earthNoise(q*32.);
          diffuseColor.rgb*=.43+.33*age+.53*field+scale*(.49*moss+.59*finer-.51);
        }
      `);
    };
  }
  return {roof,finish};
}
