import * as T from 'three';
import { laboratory, V, wick } from './bench';
import { hand } from './hand';
import { galliumDrop } from './metal';
import { CALM_PIXELS_4X, Calm, calmRatio } from './calm';
import { sight } from './sight';
import type { XY } from './guide';
import { sketch } from './sketch';
import { ease, type Sample } from './physics';
import { between, type Place, type Pose } from './flight';

export async function stage(root:HTMLElement,signal:AbortSignal,redraw:()=>void) {
  const screen=document.createElement('div'),paper=document.createElement('canvas');
  screen.className='ga-stage';
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(31,16/9,.004,5);
  const bench=laboratory(scene);
  let renderer:T.WebGLRenderer|undefined,arm:Awaited<ReturnType<typeof hand>>|undefined;
  let drop:ReturnType<typeof galliumDrop>|undefined,calm:Calm|undefined;
  const contact=V(0,.1,.32);
  const marks:Record<string,T.Vector3>={metal:contact,axis:V(0,.158,0),tube:bench.eyepiece,wick,arc:bench.electrode};
  const point=(key:string):XY=>{
    const pt=marks[key].clone().project(camera);
    return [(pt.x+1)*root.clientWidth*.5,(1-pt.y)*root.clientHeight*.5];
  };
  // Where the gaze rests in each place. The look at the eyepiece ends exactly
  // where the drawn ring of the ocular begins, so one grows into the other.
  const RING=.0195,axis=V().copy(bench.eyepiece).setY(0).normalize();
  const field=()=>{
    const w=root.clientWidth,h=root.clientHeight;
    return {w,h,radius:Math.min(w*.476,h*.88),y:h*(w<h?.439:.505)};
  };
  const aimed=(at:T.Vector3,to:T.Vector3,fov:number):Pose=>
    ({at,turn:new T.Quaternion().setFromRotationMatrix(new T.Matrix4().lookAt(at,to,V(0,1))),fov});
  function rest(place:Place,time:number,heading:number,pitch:number,zoom:number):Pose{
    const palm=place==='palm';
    const pose=sight(palm,heading,pitch,camera.aspect,zoom,time);
    if(place==='desk'||palm){
      const to=palm?contact.clone().lerp(V(0,.1,.32),.28):V(.055,.09+.003*Math.sin(time*1.25),.034);
      return aimed(V().setFromSphericalCoords(pose.distance,Math.PI/2-pose.elevation,pose.yaw).add(to),to,pose.fov);
    }
    const lens=Math.tan(pose.fov*Math.PI/360);
    if(place==='eye'){
      const {h,radius,y}=field(),d=RING*h/(2*radius*lens);
      const to=bench.eyepiece.clone().setY(bench.eyepiece.y-(1-2*y/h)*d*lens);
      return aimed(to.clone().addScaledVector(axis,d),to,pose.fov);
    }
    return aimed(V(.255,.37,.47),V(.272,.02,.262),pose.fov);
  }
  let left:Pose|undefined,narrow=false;
  function resize(){
    const w=Math.max(1,root.clientWidth),h=Math.max(1,root.clientHeight);
    camera.aspect=w/h;
    const scale=calm?.ratio(w,h)??calmRatio(w,h,devicePixelRatio,CALM_PIXELS_4X);
    if(calm)renderer!.setDrawingBufferSize(w,h,scale);
    else{paper.width=Math.floor(w*scale);paper.height=Math.floor(h*scale);}
  }
  function fallback(){
    if(root.dataset.drawing==='paper')return;
    root.dataset.drawing='paper';
    calm?.dispose();calm=undefined;
    screen.replaceChildren(paper);resize();
  }
  function check(){
    const gl=renderer!.getContext();
    if(gl.isContextLost())throw Error('WebGL context lost');
    for(const result of renderer!.info.programs??[]){
      if(!gl.getProgramParameter(result.program as WebGLProgram,gl.LINK_STATUS))throw Error('WebGL program unavailable');
    }
  }
  try {
    renderer=new T.WebGLRenderer({antialias:true,alpha:false});
    const gl=renderer.getContext() as WebGL2RenderingContext;
    const gpu=renderer;
    gpu.info.autoReset=false;
    gpu.domElement.addEventListener('webglcontextlost',e=>{
      e.preventDefault();fallback();redraw();
    },{signal});
    gpu.debug.onShaderError=()=>fallback();
    calm=new Calm(gl,{resize,pixels:CALM_PIXELS_4X,signal});
    gpu.setSize(192,108,false);
    arm=await hand(scene,bench);
    drop=galliumDrop(scene,gpu,bench.noiseMap,wick);
    camera.position.set(.055,.417,.902);camera.lookAt(.055,.09,.034);
    bench.update(0,1,1,'zinc');arm.update(0,false,1,1,.011,true);
    await gpu.compileAsync(scene,camera);
    check();
    // The reflection uses a different output colour space. Prepare those
    // programs too. Each face gets a separate frame and a GPU fence.
    bench.update(0,1,0,'ore');arm.update(0,true,0,1,.0103);
    let complete=false,last=0;
    const frame=()=>new Promise<number>(ok=>requestAnimationFrame(ok));
    while(!complete&&calm){
      const now=await frame();
      if(now-last<16.5||calm.begin(now)===null)continue;
      last=now;gpu.info.reset();
      complete=drop(true,0,0,arm.contact,arm.wrist.quaternion);
      calm?.end();
    }
    check();
    if(calm){screen.append(gpu.domElement);root.dataset.drawing='gl';}
  } catch {
    fallback();
  }
  resize();
  return {screen,resize,point,
    begin:(now:number)=>!calm||calm.begin(now)!==null,
    rest:()=>calm?.rest(),wake:()=>calm?.wake(),
    /** Leave from wherever the gaze is now, also in the middle of another way. */
    leave(from:Place,time:number,heading:number,pitch:number,zoom:number,flying:boolean){
      const {at,turn,fov}=flying?{at:camera.position,turn:camera.quaternion,fov:camera.fov}:rest(from,time,heading,pitch,zoom);
      left={at:at.clone(),turn:turn.clone(),fov};narrow=from==='eye';
    },
    /** The ring of the eyepiece on the page: centre, size next to the drawn ring, how squarely we face it. */
    iris(){
      const [x,y]=point('tube'),f=field();
      const side=V(1).applyQuaternion(camera.quaternion).multiplyScalar(RING).add(bench.eyepiece).project(camera);
      const toward=camera.position.clone().sub(bench.eyepiece).normalize().dot(axis);
      // From afar the picture lies in the glass itself, up close it fills the cup.
      const full=Math.abs((side.x+1)*f.w*.5-x)/f.radius,size=full*(.62+.38*ease(full));
      return {x,y,size,facing:ease((toward-.72)/.2),radius:f.radius,cy:f.y};
    },
    draw(palm:boolean,time:number,since:number,lit:number,power:number,sample:Sample,tube:boolean,liquid:number,
      heading:number,pitch:number,zoom:number,place:Place=palm?'palm':'desk',way=1){
      if(arm&&calm){
        bench.update(time,lit,power,sample);
        arm.update(time,palm,since,lit,palm?.0103+.0013*liquid:.011,tube);
        if(palm)contact.copy(arm.contact);
        drop!(palm,time,liquid,arm.contact,arm.wrist.quaternion);
      }
      let pose=rest(place,time,heading,pitch,zoom);
      if(way>=1)left=undefined;
      if(left)pose=between(left,pose,way,narrow||place==='eye'?bench.eyepiece:undefined);
      camera.position.copy(pose.at);camera.quaternion.copy(pose.turn);
      camera.fov=pose.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();
      if(calm&&renderer){
        renderer.info.reset();
        try{renderer.render(scene,camera);calm?.end();}catch{fallback();}
      }
      if(!calm)sketch(paper,palm,point,lit,liquid);
    },
    dispose(){
      calm?.dispose();
      const textures=new Set<T.Texture>();
      scene.traverse(o=>{
        if(o instanceof T.Mesh||o instanceof T.Sprite||o instanceof T.Points||o instanceof T.Line){
          if(o.material instanceof T.ShaderMaterial){
            for(const {value} of Object.values(o.material.uniforms))if(value instanceof T.Texture)textures.add(value);
          } else if(o.material.map)textures.add(o.material.map);
          o.geometry.dispose();o.material.dispose();
        }
      });
      textures.forEach(t=>t.dispose());renderer?.dispose();
    }
  };
}
