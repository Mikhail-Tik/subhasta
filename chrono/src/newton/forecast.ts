import * as T from 'three';
import { clamp } from '../core/math';
import { fall, g } from './physics';
import { fruit, V } from './light';

// An optional gesture on the apple predicts a tangent at release.
// The blue trial keeps that impulse, the real fruit starts at rest.
export function forecast(scene:T.Scene){
  const model=new T.Group();
  const body=new T.Mesh(new T.SphereGeometry(.04,24,14),new T.MeshBasicMaterial({
    color:0x8de1ff,transparent:true,opacity:.43,depthWrite:false
  }));
  const path=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({
    color:0xb0ecff,dashSize:.023,gapSize:.013,transparent:true,opacity:.88
  }));
  model.add(body,path);model.visible=false;scene.add(model);
  const velocity=new V();
  let flight=0,gesture=false;
  function predict(x:number,y:number){
    velocity.set(clamp(x,-1,1)*2.1,clamp(y,-1,1)*1.55,0);
    flight=(velocity.y+Math.sqrt(velocity.y**2+2*g*(fruit.y-.04)))/g;
    path.geometry.dispose();
    path.geometry=new T.BufferGeometry().setFromPoints(Array.from({length:73},(_,i)=>position(i*flight/72)));
    path.computeLineDistances();gesture=true;
  }
  function position(t:number){
    const p=fruit.clone().addScaledVector(velocity,t);
    p.y-=fall(t);return p;
  }
  return {
    predict,clear:()=>{gesture=model.visible=false;},
    draw:(t:number,focus:boolean)=>{
      model.visible=gesture&&focus;
      if(!model.visible)return;
      body.visible=t>=0;
      body.position.copy(position(clamp(t,0,flight)));
    },
    get set(){return gesture;},
  };
}
