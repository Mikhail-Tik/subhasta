import * as T from 'three';
import { facing, holds } from './hand';
import { ease, smooth } from './hours';
import { across, linking, showing, span, taking, writing, type Beat } from './playScore';
import type { Stage } from './playStage';
import { upright } from './playView';

/** Poses are solved from the actual tool on every frame, including a scrub
 * backwards. The positions are in the cloth frame. Only IK uses arm units. */
export function nightHands({world,camera}:Stage) {
  const room=world.raw;
  if(!room)return ()=>false;
  const {cloth,scene,desk,things}=room;
  const {right,left}=desk.hand;
  let arm=right;
  const shadow = (on:boolean)=>{
    // The small hand is the shadow caster. Its sleeve has over 22,000
    // triangles and projects away from the trial itself, mostly offscreen.
    right.sleeveShadow(on);
    left.sleeveShadow(on);
  };
  const q=new T.Quaternion(), palm=new T.Vector3(.259,-.79,-.03);
  const aim=new T.Vector3(), wrist=new T.Vector3(), shoulder=new T.Vector3(), elbow=new T.Vector3();
  const base=new T.Vector3(), up=new T.Vector3(), back=new T.Vector3(), axis=new T.Vector3();
  const chalk=new T.Mesh(new T.CylinderGeometry(.019,.014,.164,11).translate(0,.082,0),
    new T.MeshStandardMaterial({color:0xf5efda,roughness:1}));
  chalk.visible=false;
  scene.add(chalk);
  const vertical=new T.Vector3(0,1,0);

  // An upright frame reaches further down the cloth. The hand still has to
  // leave by its edge and never vanish in the open.
  const beyond=()=>3.3*upright(camera.aspect);

  // The elbow comes from the near-right edge. At the wide view, the
  // camera is looking down the columns, from the +X side of the cloth.
  function finish(scale:number,over:number,t:number,close:number,spread?:number) {
    arm.whole.visible=true;
    arm.whole.position.setScalar(0);
    arm.whole.scale.set(arm===left?-scale:scale,scale,scale);
    if(chalk.visible&&over<.5) {
      shoulder.set(2.73,.18,4.59).add(wrist);
      elbow.set(.84,-.19,-.51);
    } else {
      shoulder.set(3.84+1.11*over,1.77,.66+1.7*(1-over)-1.15*over*upright(camera.aspect)).add(wrist);
      elbow.set(.86,.08,-.36-over);
    }
    arm.set(wrist,q,'rest','loose',close,shoulder,elbow,t,spread);
  }
  function pinch(s:Beat,scale:number,aperture:number,over=0) {
    aim.copy(base).multiplyScalar(1/scale);
    if(arm===left)aim.x=-aim.x;
    holds(aim,up,back,wrist,q,true);
    finish(scale,over,s.clock,1,aperture);
  }
  function support(s:Beat,scale:number,over:number,pressure:number) {
    up.set(-.09,.98,.17);
    back.set(-.9,-.14+.22*over,-.48+.71*over);
    facing(up,back,q);
    wrist.copy(base).multiplyScalar(1/scale).sub(aim.copy(palm).applyQuaternion(q));
    arm.contact(base);
    finish(scale,over,s.clock,pressure);
  }

  function lettering(s:Beat) {
    const i=s.index, pair=s.phase==='pair', n=pair?14+i-7:i;
    if(!pair&&i>7)return false;
    const start=pair?linking(i):writing(i);
    const elapsed=s.age-start;
    const duration=pair?span(i):.93;
    if(elapsed<-.36 || elapsed>duration+.42) return false;
    const progress=pair?s.line:s.ink;
    if(!cloth.chalkTip(n,progress,base))return false;
    const over=across(s);
    const away=1-ease(-.36,0,elapsed)+ease(duration-.06,duration+.42,elapsed);
    base.x+=away*(1.58+over*(1.45+beyond()));
    base.z+=away*(1.23-1.44*over);
    base.y+=.50*away;
    const scale=.214+over*(.336+.12*upright(camera.aspect));
    axis.set(.39+.06*Math.sin(progress*8.3),1,.64-1.09*over).normalize();
    chalk.position.copy(base);
    chalk.quaternion.setFromUnitVectors(vertical,axis);
    chalk.material.color.setHex(n<14?0xfff2dc:n<17?0xffbb62:0x77dff8);
    chalk.scale.setScalar(scale/.35);
    chalk.visible=true;
    base.addScaledVector(axis,(.52-.10*over)*scale);
    up.set(.62-1.14*over,.53+.05*over,-1);
    back.set(.83+.17*over,.65+.59*over,1.08-2.06*over);
    pinch(s,scale,.009,over);
    return true;
  }

  return (s:Beat,progress:number,grip?:T.Vector3,active=false) => {
    chalk.visible=false;
    const {phase:p,sign:g,clock:t,age:a}=s;
    arm=right;
    left.whole.scale.set(-1,1,1);
    shadow(s.index<7||p==='prelude'||p==='desk');
    if(p==='prelude'||p==='catch'||p==='land'||p==='desk')return false;
    if(!active||!grip)return (p==='show'||p==='pair') && lettering(s);
    base.copy(grip);
    if(p==='predict'||p==='place'||p==='pair'||taking(s)) {
      base.copy(things[g].body.position);
      if(g==='P')base.y-=.021;
      if(g==='Mg'){base.x-=.056;base.z+=.026;base.y-=.027}
      const over=across(s);
      // As the sample comes to rest, the fingers relax and slip clear of it.
      const alreadyHeld=g==='Al'||g==='Si';
      const leave=p==='pair'?(g==='Na'?ease(.95,1.24,a):ease(.355,.78,a)):
        !alreadyHeld&&taking(s)?1-ease(-.41,0,a-(showing[s.index]-.96)):0;
      if(alreadyHeld)base.y+=(g==='Al'?.03:.052)*(1-over);
      base.x+=(1.72+(1.46+beyond())*over)*leave;
      base.y+=.28*leave;
      base.z+=.33*leave;
      const tilt=Math.sin(2.9*t);
      const sodium=s.index===7;
      const ribbon=g==='Mg';
      support(s,(sodium?.61:ribbon?.71:.54)*(1+.38*over*upright(camera.aspect)),over,(sodium?.63+.12*tilt:ribbon?.13:.77+.08*tilt)*(1-leave));
      return true;
    }
    if(p!=='try'&&p!=='show')return false;
    const show=p==='show', u=show?1:smooth(0,1,progress);
    if(g==='Li'||g==='Na') {
      const open=show?ease(.245,.53,a):0;
      // Lift the chip off the felt as the pads meet. Once the fingers open
      // it retains the trajectory to the water and lands on the same frame.
      const liftOff=show?1-smooth(.25,.51,a):Math.max(ease(.18,.36,a),smooth(0,.15,progress));
      const rise=.102*liftOff;
      base.y+=rise;
      room.chip.position.y+=rise;
      // On the far bank the little finger passes in front of the fallen sliver.
      if(g==='Na') {
        const toward=.108*liftOff*(1-smooth(0,1,progress));
        base.z+=toward;
        room.chip.position.z+=toward;
      }
      const pick=show?1:Math.max(smooth(0,.16,progress),ease(0,.40,a));
      const lift=1-pick;
      base.x+=1.54*lift+1.15*open*open;
      base.y+=.35*lift+.21*open;
      base.z+=.17*lift;
      up.set(-.06,.69,-1);
      back.set(.89,1.59-.15*u,.39);
      pinch(s,.38,.063+.21*Math.max(lift,open));
    } else if(g==='Al'||g==='Si') {
      base.y+=g==='Si'?.052:.03;
      support(s,.51,0,.44+.43*u);
    } else {
      const vertical=g==='N'||g==='O'||g==='Cl';
      const knob=g==='P', pane=g==='F';
      if(g==='Mg'||g==='S')arm=left;
      const release=show?(g==='Cl'?ease(.50,.99,a):pane?ease(1.54,2.03,a):knob?ease(.51,1.02,a):0):0;
      base.x+=1.42*release;
      base.y+=.65*release;
      if(knob)base.z+=.55*smooth(0,.30,release);
      up.set(vertical?.28:.18,vertical?.48:.84,-1);
      back.set(1,vertical?.62:pane||knob?1.24:.91,.47+.05*Math.sin(.98*t)+.14*u);
      if(g==='N'||g==='O'){
        up.set(.48,.09,-1);
        back.set(1,.78,.38);
      }
      if(pane){
        const rim=things.F.with!.children[0].quaternion;
        up.set(0,1,0).applyQuaternion(rim);
        back.set(.94,0,-.33).applyQuaternion(rim);
      }
      pinch(s,vertical?.40:.39,(knob?.049:pane?-.034:vertical?-.055:-.043)+.18*release);
    }
    return true;
  };
}
