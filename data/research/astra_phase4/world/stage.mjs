import {blocks,surfaces} from './blocks.mjs';
import {buildCanal} from './canal.mjs';
import {buildLane} from './lane.mjs';
import {createLife} from './life.mjs';
import {createGarden} from './garden.mjs';
import {createSky} from './sky.mjs';
import {walkable} from './journey.mjs';

function pavement(b,spb){
  const kerb=0x9c948c, iron=0x253033;
  b.box(0,-.24,-30,7.1,.31,178,spb?0x918678:0xa29580,'cobble');
  if(spb)b.box(-35,-.13,-30,6,.26,178,0xaea79e,'stone');
  const obstacles=[];
  for(const s of [-1,1]){
    const edge=s===-1&&spb?6:8;
    b.box(s*(edge+3.55)/2,-.125,-30,edge-3.55,.25,178,spb?0xbeb6a7:0xb9a891,'stone');
    for(let z=-115;z<59;z+=1.48)b.box(s*3.615,-.055,z,.18,.126,1.47,kerb,'stone');
    for(let z=-85;z<45;z+=14.8){
      b.box(s*3.34,-.09,z,.33,.015,.58,iron,'metal');
      for(let i=-4;i<=4;i++) b.box(s*3.34,-.078,z+i*.06,.29,.015,.017,0x566267,'metal');
    }
    for(let z=-81+(s>0?8:0);z<44;z+=19){
      if(spb&&s<0&&z>=-28&&z<=-6)continue;
      const x=s*(spb&&s<0?5.12:5.98);
      obstacles.push({x,z,r:.21});
      b.local(x,0,z,0,()=>{
        const round=(y,r,base,h,col=iron,n=10,kind='metal')=>b.cyl(0,y,0,r,base,h,col,n,kind);
        round(.225,.12,.184,.45);
        round(1.86,.051,.09,2.88);
        for(const y of [.06,.41,.5,2.88,3.19])round(y,y<1?.153:.107,y<1?.16:.12,.06);
        round(3.33,.215,.07,.21);
        round(3.68,.32,.222,.52,0xffdb9c,6,'light');
        for(let i=0;i<6;i++){
          const a=i*Math.PI/3,X=Math.sin(a),Z=Math.cos(a);
          b.beam(X*.229,3.41,Z*.229,X*.324,3.96,Z*.324,.019,iron,'metal');
        }
        round(4.033,.073,.388,.2,iron,6);
        round(4.204,.009,.064,.16);
      });
    }
  }
  return obstacles;
}
export function createStage(T,canvas){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFShadowMap;
  // Backpressure for integrated GPUs. Poll a fence without waiting on
  // the CPU. A slow frame must not enqueue a whole queue of stale views.
  const gl=renderer.getContext();
  let fence=null;
  function ready(){
    if(gl.isContextLost()){fence=null;return false;}
    if(!fence)return true;
    const state=gl.clientWaitSync(fence,0,0);
    if(state===gl.TIMEOUT_EXPIRED)return false;
    gl.deleteSync(fence);fence=null;
    return true;
  }
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(61,1,.075,350);
  const sky=createSky(T,scene,camera,renderer),finishes=surfaces(T),cache=new Map();
  const small=canvas.clientWidth<680;
  if(small)sky.sun.shadow.mapSize.setScalar(1024);
  const glow=[-1,1].map(()=>new T.PointLight(0xffb04f,0,9,1.72));
  scene.add(...glow);
  let active,detail=1,width=0,height=0,frames=0,worst=0,score=0,steady=0;
  function visit(p){
    const year=Number(p.date.slice(0,4)),key=p.city+year;
    if(active?.key===key)return;
    if(active)scene.remove(active.group);
    if(!cache.has(key)){
      if(cache.size>=2){
        const [old,entry]=cache.entries().next().value;
        entry.dispose();cache.delete(old);
      }
      const group=new T.Group(),spb=p.city==='spb',b=blocks(T,finishes);
      const lamps=pavement(b,spb);
      (spb?buildCanal:buildLane)(b,year);
      const stat=new T.Group(),metrics=b.finish(stat);
      group.add(stat);
      const life=createLife(T,group,p.city,year),garden=createGarden(T,group,p.city,year);
      const solid=lamps.concat(garden.obstacles,life.obstacles);
      cache.set(key,{key,year,group,lamps,metrics,solid,life,garden,dispose(){
        life.dispose();garden.dispose();
        stat.children.forEach(m=>m.geometry.dispose());
        group.clear();
      }});
    }
    active=cache.get(key);
    cache.delete(key);cache.set(key,active);
    scene.add(active.group);
    score=steady=0;
  }
  function clear(p,x,z){
    if(!active||!walkable(p.city,x,z))return false;
    for(const o of active.solid){
      if((x-o.x)**2+(z-o.z)**2<(o.r+.23)**2&&
        (x-o.x)**2+(z-o.z)**2<(p.x-o.x)**2+(p.z-o.z)**2)return false;
    }
    return true;
  }
  function resize(w=canvas.clientWidth,h=canvas.clientHeight){
    width=Math.max(w,1);height=Math.max(h,1);
    const ratio=Math.min(devicePixelRatio,Math.sqrt(1800000/(width*height)),1.6)*detail;
    renderer.setSize(Math.round(width*ratio),Math.round(height*ratio),false);
    camera.aspect=width/height;
    camera.fov=width<height?76:61;camera.updateProjectionMatrix();
  }
  const point=new T.Vector3();
  function project(x,y,z){
    point.set(x,y,z).project(camera);
    if(Math.abs(point.z)>1||Math.abs(point.x)>.92||Math.abs(point.y)>.74)return null;
    return [(point.x+1)*width*.5,(1-point.y)*height*.5];
  }
  let lastDate,day;
  function draw(p,seconds,delta,bob){
    visit(p);
    if(lastDate!==p.date){
      day=1+(Date.parse(p.date+'T00:00:00Z')-Date.UTC(active.year,0,1))/86400000;
      lastDate=p.date;
    }
    const hour=p.minutes/60;
    const ground=-.085*T.MathUtils.smoothstep(3.67-Math.abs(p.x),0,.27);
    camera.position.set(p.x,ground+p.y+bob,p.z);
    camera.rotation.set(p.pitch,p.yaw,0,'YXZ');
    sky.update(seconds,hour,p.city,day,active.year);
    const dusk=1-T.MathUtils.smoothstep(sky.sun.position.y-sky.sun.target.position.y,6.5,21);
    finishes.night.value=dusk;
    for(let i=0;i<2;i++){
      const light=glow[i];
      let closest=Infinity;
      for(const l of active.lamps)if((l.x>0)===!!i&&Math.abs(l.z-p.z)<closest){
        light.position.set(l.x,3.59,l.z);closest=Math.abs(l.z-p.z);
      }
      // Fade out before changing the nearest lamp on either side.
      light.intensity=dusk*(1-T.MathUtils.smoothstep(closest,6,9.45))*27;
    }
    active.life.update(seconds,hour,p);
    active.garden.update(seconds,hour);
    renderer.render(scene,camera);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    frames++;worst=Math.max(worst,renderer.info.render.calls);
    // Hysteresis prevents resize churn. Never extrapolate a frame through
    // a background-tab sleep, loading pause or scene change.
    if(delta>0&&delta<5){
      score=delta>.043?score+1:0;
      steady=delta<.022?steady+1:0;
      if((score>=18&&detail>.62)||(steady>=160&&detail<1)){
        detail=Math.min(1,Math.max(.62,detail+(score>=18?-.13:.09)));
        resize(width,height);score=steady=0;
      }
    }
  }
  function stats(){
    const {calls,triangles}=renderer.info.render;
    return {frames,calls,triangles,worst,detail,cache:[...cache.keys()],
      geometryBytes:[...cache.values()].reduce((n,v)=>n+v.metrics.bytes,0),...renderer.info.memory};
  }
  function dispose(){
    if(fence)gl.deleteSync(fence);
    cache.forEach(e=>e.dispose());cache.clear();
    finishes.dispose();sky.dispose();scene.clear();
    renderer.dispose();renderer.forceContextLoss();
  }
  resize();
  return {ready,draw,clear,resize,project,stats,dispose};
}
