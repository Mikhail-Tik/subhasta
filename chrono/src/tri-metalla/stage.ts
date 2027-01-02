import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm';
import { film } from '../alkali/film';
import { flameEffects } from '../alkali/flame';
import { fizz } from '../alkali/fizz';
import { hero } from '../alkali/hero';
import type { Stage } from '../alkali/stage';
import { DISH, unfold } from '../alkali/plates';
import { place } from '../alkali/pose';
import { Trial } from './trial';
import type { Metal } from '../alkali/metal';
import { litiy } from '../alkali/litiy';
import { natriy } from '../alkali/natriy';
import { kalij } from '../alkali/kalij';
import airUrl from '../alkali/plates/air-dish.webp';
import tableUrl from './table.webp';
import { spacing, tableLight, tilt } from './water';

const zoom=2.07;
export const family = [litiy, natriy, kalij];

function dish(metal:Metal, air:T.Texture, camera:T.PerspectiveCamera) {
  const scene = new T.Scene();
  const effects = metal.temper.fire ? flameEffects(document.createElement('div'),metal) : undefined;
  const shared: Record<string,T.IUniform> = {
    time:{value:0}, forward:{value:1}, flick:{value:1}, airCut:{value:air}, airDish:{value:air},
    disc:{value:new T.Vector4()}, discFlat:{value:new T.Vector4()},
    rodA:{value:Array.from({length:4},()=>new T.Vector4())}, rodB:{value:Array.from({length:4},()=>new T.Vector4())},
  };
  if(effects){
    const {source,pulse,finale,mesh}=effects.light;
    Object.assign(shared,{source:{value:source},pulse:{value:pulse},finale:{value:finale}});
    scene.add(mesh);
  }
  const bubbles = {...shared};
  delete bubbles.pulse; // no formula overlay in this view
  const foam = fizz(bubbles), tools = hero(shared,metal.look,effects?.light.spill);
  scene.add(foam.group,tools.own);
  foam.group.traverse(o=>o.layers.set(1));
  const trial = new Trial(metal,foam.feed);
  // The original effect asks only for the projection and hands its drawing
  // back to its owner. All dishes here have to wait for the same light pass.
  const projection: Pick<Stage,'camera'|'draw'> = {camera,draw:()=>{}};
  return {trial,metal,foam,light:effects?.light,scene,
    prepare(flick:number,height:number){
      const score=trial.score, m=score.m;
      effects?.show(projection as Stage,score,flick);
      shared.time!.value=m.time; shared.flick!.value=flick;
      // The common pose normally comes from a cutting tile in front of
      // the camera. The parked tweezers in this view start over the dish.
      const above=!m.afloat && (trial.ready || score.phase==='fall');
      place(tools,'l',above ? {...m,carry:2} : m,shared);
      if (above) {
        const lift = 2-m.carry;
        for (const hand of [tools.piece,tools.jaws,tools.bead]) {
          hand.position.z += .019*lift;
          hand.position.x -= .005*lift;
        }
      }
      tools.jaws.position.z+=m.away*.11;
      tools.jaws.position.x-=m.away*.08;
      tools.rod.visible=false;
      foam.face(camera,height*2.6);
    },
    dispose(){
      scene.traverse((o)=>{if(o instanceof T.Mesh || o instanceof T.Points){ o.geometry.dispose(); o.material.dispose(); }});
      tools.materials.forEach(m=>m.dispose());
    },
  };
}

export async function stage(root:HTMLElement, signal:AbortSignal, fixed=false) {
  const renderer = new T.WebGLRenderer({antialias:false,alpha:false,powerPreference:'high-performance'});
  renderer.autoClear=false; renderer.info.autoReset=false;
  renderer.outputColorSpace=T.LinearSRGBColorSpace;
  const camera = new T.PerspectiveCamera(20,1,.02,5);
  camera.up.set(0,0,1);
  const load=async(src:string)=>{
    const bitmap=await createImageBitmap(await (await fetch(src,{signal})).blob(),{imageOrientation:'flipY',colorSpaceConversion:'none',premultiplyAlpha:'none'});
    const tex = new T.Texture(bitmap);
    tex.flipY=false; tex.needsUpdate=true;
    tex.addEventListener('dispose',()=>bitmap.close());
    return tex;
  };
  const [photo,air] = await Promise.all([load(tableUrl),load(airUrl)]);
  const room=unfold(renderer,air); air.dispose();
  const dishes=family.map(m=>dish(m,room.texture,camera));
  const light=dishes[2].light!;
  const paper=tableLight(photo,light.source,light.finale);
  const look=await film(renderer,signal,light.drops);
  const canvas=renderer.domElement;
  root.prepend(canvas);
  let calm:Calm|undefined, width=0,height=0;
  const portrait=()=>root.clientWidth<root.clientHeight;
  const resize=()=>{
    const w=root.clientWidth, h=root.clientHeight;
    renderer.setDrawingBufferSize(w,h,calm?.ratio(w,h)??1);
    width=canvas.width;height=canvas.height;
    look.size(width,height);
    const span=portrait() ? .285 : Math.max(.704,.286*w/h);
    const high=span*h/w;
    paper.frame.set(span,high,portrait()?0:.029,Math.min(.054,high*.13));
  };
  if(!fixed) calm = new Calm(renderer.getContext() as WebGL2RenderingContext,{pixels:CALM_PIXELS_4X,resize,signal});
  addEventListener('resize',resize,{signal}); resize();
  // Keep every object in its original local coordinate system. The same
  // magnification about its contact point makes all three slices legible.
  function aim(i:number,x:number,y:number,scale=zoom) {
    const f=paper.frame, dist=1.6;
    const px=((i-1)*spacing+x-f.z)/f.x, py=(y*tilt-f.w)/f.y;
    camera.position.set(x,y-dist*Math.sqrt(1-tilt*tilt),DISH.water+tilt*dist);
    camera.lookAt(x,y,DISH.water);
    camera.fov=T.MathUtils.radToDeg(2*Math.atan(f.y/(2*dist*scale)));
    camera.setViewOffset(width,height,-width*px,height*py,width,height);
    camera.updateMatrixWorld();
  }
  function draw(time:number, pan=0){
    const f=paper.frame;
    if(portrait()) f.z=pan*spacing;
    const flick=paper.flick.value=1+.029*Math.sin(time*7.3)*Math.sin(time*13.4);
    const anchors=dishes.map((o,i)=>{
      const m=o.trial.score.m, b=m.ball;
      const x=b?.x??(m.afloat?m.float[0]:-.012+m.aim), y=b?.y??(m.afloat?m.float[1]:-.018);
      const visible=b||m.afloat&&m.left>0&&o.trial.score.phase!=='calm';
      const size=(b?.r??.0045*m.left)*zoom;
      paper.spot[i].set(x,y,size,visible?1:0);
      const distance=Math.abs((i-1)*spacing-f.z);
      const full=T.MathUtils.smoothstep(f.x/2-distance,-.1,.045);
      paper.detail[i]=Math.min(1,o.metal.temper.push[0]*3.5)*(.25+.75*full);

      aim(i,x,y);
      o.prepare(flick,height);
      if(full>0) paper.upload(i,o.trial.world.pool);
      return {x,y};
    });
    renderer.info.reset();renderer.setRenderTarget(look.main);renderer.clear(true,true,true);
    paper.draw(renderer);
    dishes.forEach((o,i)=>{
      if(Math.abs((i-1)*spacing-f.z)>f.x*.5+.10)return;
      const {x,y}=anchors[i];
      // The points in the wake already use dish coordinates.
      aim(i,0,0,1);camera.layers.set(1);
      renderer.render(o.scene,camera);
      aim(i,x,y);camera.layers.set(0);
      renderer.render(o.scene,camera);
    });
    look.develop(time*60%97,calm?.spare??0);
  }
  return {dishes,draw,calm,canvas,renderer,portrait,frame:paper.frame,
    dispose(){
      for(const d of dishes)d.dispose();
      calm?.dispose();paper.dispose();room.dispose();look.dispose();renderer.dispose();canvas.remove();
    },
  };
}
export type Table = Awaited<ReturnType<typeof stage>>;
