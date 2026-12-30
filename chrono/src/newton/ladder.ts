import * as T from 'three';
import { clamp, EARTH_KM as R, lerp, smoothstep, smoother } from '../core/math';
import { picked, V, type Light, type quarter } from './light';
import { circle, day, geo, height, lunarDays, lunarRadius, sag, trial } from './motion';
import { cabin, relay, station } from './station';
import type { planet } from './orbit';

type Globe=Awaited<ReturnType<typeof planet>>;
type Moon=Awaited<ReturnType<typeof quarter>>;
const TAU=Math.PI*2,Y=new V(0,1,0),X=new V(1,0,0);
const num=(x:number,d=0)=>x.toLocaleString('ru-RU',{maximumFractionDigits:d});
const text=(el:HTMLElement,t:string)=>{if(el.textContent!==t)el.textContent=t;};
export function ladder(root:HTMLElement,light:Light,globe:Globe,luna:Moon,resume:()=>void){
  const dock=document.createElement('section');
  dock.className='phy-ladder';dock.hidden=true;
  dock.innerHTML=`
    <div class="phy-read"><b></b><span></span></div>
    <div class="phy-control">
      <p></p>
      <label class="phy-guess">Тяжесть на МКС <input type="range" min="0" max="100" value="0" aria-label="Предположите тяжесть в процентах от земной"><output>0 %</output></label>
      <button class="phy-cta" data-id="port">Внутрь МКС</button>
      <button class="phy-cta" data-id="release">Отпустить</button>
      <button data-id="outside">Снаружи</button>
      <button data-id="retry">Другая догадка</button>
      <button data-id="tangent">Без притяжения</button>
      <button data-id="wide">Весь круг</button>
      <button data-id="backmoon">Вернуться в сад</button>
    </div>
    <div class="phy-rungs">
      <input aria-label="Высота круговой орбиты" type="range" min="0" max="300" step="1" value="0">
      <div><button>100 км</button><button>400 км · МКС</button><button>35 793 км</button><button>Луна</button></div>
    </div>`;
  root.append(dock);
  const $=<E extends HTMLElement>(s:string)=>dock.querySelector<E>(s)!;
  const button=(s:string)=>$<HTMLButtonElement>('[data-id="'+s+'"]');
  const dial=$<HTMLInputElement>('.phy-rungs input'),guess=$<HTMLInputElement>('.phy-guess input');
  const stations=Array.from(dock.querySelectorAll<HTMLButtonElement>('.phy-rungs button'));
  const {camera,scene,air,earth,weather}=globe;
  const objects=new T.Group(),iss=station(),sat=relay(),symbol=picked(light),moon=luna.moon.clone();
  moon.material=luna.moon.material.clone();moon.material.uniforms.daylight.value=0;
  const lookout=new T.PerspectiveCamera(),overlay=new T.Scene(),port=cabin(),fruit=picked(light);
  overlay.add(port.room,fruit);
  const sun=new T.DirectionalLight(0xffe4bf,3.5);sun.position.set(4,3,4);
  const skyFill=new T.HemisphereLight(0xfffbfa,0x7693c7,1.54);
  overlay.add(sun,skyFill);const key=sun.clone();objects.add(key,new T.HemisphereLight(0xf3f6ff,0x9bb9f0,2.16));
  const ring=new T.LineLoop(new T.BufferGeometry().setFromPoints(Array.from({length:720},(_,i)=>
    new V(Math.cos(i*TAU/720),Math.sin(i*TAU/720),0))),new T.LineBasicMaterial({color:0xfbd890,transparent:true,opacity:.81}));
  const reference=new T.Mesh(new T.SphereGeometry(.027,20,12),new T.MeshBasicMaterial({color:0xffcb6e}));
  function segment(c:number){
    const line=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),new T.LineBasicMaterial({color:c,transparent:true,opacity:.87}));
    line.frustumCulled=false;objects.add(line);
    return (a:T.Vector3,b:T.Vector3,visible:boolean)=>{
      line.visible=visible;if(!visible)return;
      const p=line.geometry.attributes.position;p.setXYZ(0,a.x,a.y,a.z);p.setXYZ(1,b.x,b.y,b.z);p.needsUpdate=true;
    };
  }
  const thread=segment(0xffcb75),tether=segment(0xfff1ca),tangent=segment(0xaeeaff),gap=segment(0xd0eaff);
  const ghost=new T.Mesh(new T.SphereGeometry(1,22,16),new T.MeshBasicMaterial({color:0x8fe7ff,transparent:true,opacity:.86,wireframe:true}));
  objects.add(iss,sat,symbol,moon,ring,reference,ghost);scene.add(objects);objects.visible=false;
  let active=false,step=0,destination=0,mix=0,phase=0,spin=0,inside=false,section=0,release=-1;
  let near=0,wide=false,proof=-1,wasInside=false,look=0,tilt=0,distanceScale=1;
  let h=100,rate=1,guessPercent=0,moonArc=0;
  const atStation=()=>step===1,atMoon=()=>step===3;
  const setStep=(v:number)=>{
    if(destination!==v)moonArc=0;
    destination=v;dial.value=String(v*100);
    inside=wide=false;release=proof=-1;look=tilt=0;distanceScale=1;
    stations.forEach((b,i)=>b.setAttribute('aria-pressed',String(v===i)));
    resume();
  };
  dial.oninput=()=>setStep(+dial.value/100);
  stations.forEach((b,i)=>b.onclick=()=>setStep(i));
  guess.oninput=()=>text($('output'),guess.value+' %');
  button('port').onclick=()=>{inside=true;wide=false;release=proof=-1;resume();};
  button('release').onclick=()=>{release=0;guessPercent=+guess.value;wasInside=true;resume();};
  button('outside').onclick=()=>{inside=false;release=-1;resume();};
  button('wide').onclick=()=>{wide=!wide;proof=release=-1;resume();};
  button('retry').onclick=()=>{
    wasInside=wide=false;proof=release=-1;resume();
  };
  button('tangent').onclick=()=>{
    if(proof>3&&release<0){proof=-1;}
    else {proof=0;release=-1;wide=false;guessPercent=0;}
    resume();
  };

  function enter(){
    active=true;wasInside=false;
    setStep(0);phase=-2.78;spin=0;step=0;guess.value='0';text($('output'),'0 %');
  }
  function leave(){active=false;inside=false;wide=false;proof=release=-1;resume();}
  function tick(dt:number){
    mix=clamp(mix+dt*(active?1:-1)/1.7);
    if(mix===0){near=section=0;return;}
    const d=destination-step;
    step=Math.abs(d)<.002?destination:step+Math.sign(d)*Math.min(Math.abs(d),dt*Math.min(1.35,.24+Math.abs(d)*4));
    h=height(step);
    const orbit=circle(h);
    if(release>=0){
      release+=dt;
      if(release>=2.76)inside=false;
      if(release>=4.28&&proof<0){proof=0;}
      if(release>=8.63){wide=true;proof=release=-1;}
    }
    if(proof>=0)proof+=dt;
    section=clamp(section+dt*(inside?1:-1)/1.33);
    const target=wide?0:smoothstep(.38,1,step)*(1-smoothstep(1,1.57,step));
    near+=clamp(target-near,-dt*.53,dt*.53);
    // The visible time scale follows the altitude. Near the window, run slowly.
    rate=lerp(600,orbit.period/14,smoothstep(1.15,2,step));
    rate=lerp(rate,35,smoother(near));rate=lerp(rate,1,smoother(section));
    if(proof>=0)rate=clamp((3+dt-proof)/dt)*80;
    const delta=dt*rate*TAU;
    if(atMoon())moonArc+=delta*(1/(lunarDays*86400)-1/orbit.period);
    phase+=delta/orbit.period;spin+=delta/day;
    // Never accumulate camera turns while viewing a whole orbit.
    if(near===0)phase=Math.atan2(Math.sin(phase),Math.cos(phase));
  }

  function draw(glass:T.PerspectiveCamera,t:number){
    objects.visible=mix>0;
    if(!mix){earth.mesh.rotation.y=weather.sky.rotation.y=0;return;}
    const u=smoother(mix),z=smoother(near),cut=smoother(section);
    const isMoon=atMoon(),isGeo=step===2,r=1+h/R;
    const inclination=51.6*Math.PI/180*(1-smoothstep(1,2,step));
    const normal=new V(0,Math.cos(inclination),Math.sin(inclination));
    const east=new V(0,Math.sin(inclination),-Math.cos(inclination));
    const radial=X.clone().multiplyScalar(Math.cos(phase)).addScaledVector(east,Math.sin(phase));
    const velocity=normal.clone().cross(radial);
    // Inertial y is north. Longitude increases eastward around +y.
    const at=radial.clone().multiplyScalar(r);
    const target=new V().lerp(at,smoother(clamp(z*1.83)));
    target.addScaledVector(velocity,-.011*z*(1-cut)).addScaledVector(radial,-.009*z);
    const observer=normal.clone().multiplyScalar(-1).applyAxisAngle(radial,look);
    observer.addScaledVector(radial,tilt).normalize();
    const fov=lerp(38,46,z),aspect=camera.aspect;
    const reach=r*4.38/Math.min(1,aspect);
    const far=observer.clone().multiplyScalar(reach).addScaledVector(radial,.073*r);
    const close=observer.clone().multiplyScalar(.13).addScaledVector(radial,.066).addScaledVector(velocity,.029);
    const dist=Math.exp(lerp(Math.log(far.length()),Math.log(close.length()/Math.min(1,aspect/1.22)),z));
    const goal=far.normalize().lerp(close.normalize(),z).normalize().multiplyScalar(dist*distanceScale);
    const view=target.clone().add(goal);
    if(view.length()<1.053)view.setLength(1.053);
    const aim=lookout;
    aim.position.copy(view);aim.up.copy(X).applyAxisAngle(normal,(phase+.204)*z);
    aim.lookAt(target);
    const origin=camera.position.clone();
    const radius=lerp(origin.length(),view.length(),u);
    const rotation=new T.Quaternion().setFromUnitVectors(origin.normalize(),view.clone().normalize());
    camera.position.copy(origin).applyQuaternion(new T.Quaternion().slerp(rotation,u)).multiplyScalar(radius);
    camera.quaternion.slerp(aim.quaternion,u);
    if(u>0&&u<1){
      const centre=new V().lerp(target,u);
      const pan=camera.clone();pan.up.copy(aim.up);pan.lookAt(centre);
      camera.quaternion.slerp(pan.quaternion,Math.sin(Math.PI*u)**2);
    }
    camera.fov=lerp(camera.fov,fov,u);camera.far=Math.max(110,view.length()+r*4);
    camera.near=Math.min(.01,dist*.003);camera.updateProjectionMatrix();camera.updateMatrixWorld();
    const shift=spin*u;
    earth.mesh.rotation.y=weather.sky.rotation.y=shift;
    earth.uniforms.camP.value.copy(camera.position).applyAxisAngle(Y,-shift);
    const lightDirection=new V(.81,-.37,-.63).normalize();
    air.uniforms.camP.value.copy(camera.position);
    air.uniforms.sun.value.lerp(lightDirection,u).normalize();
    earth.uniforms.sun.value.copy(air.uniforms.sun.value).applyAxisAngle(Y,-shift);
    weather.sky.material.uniforms.sun.value=air.uniforms.sun.value;
    weather.visibility.value=1;air.group.visible=true;
    earth.uniforms.exposure.value=1.32;
    globe.peak.visible=false;
    key.position.copy(radial).addScaledVector(velocity,.53).addScaledVector(normal,-1);
    ring.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(X,east,normal));
    ring.scale.setScalar(r);ring.material.opacity=u*(.84-.46*z)*(1-cut);
    const facing=new T.Matrix4().makeBasis(velocity,radial,normal.clone().negate());
    iss.quaternion.setFromRotationMatrix(facing);iss.rotateZ(-.077);iss.rotateY(-.42);
    iss.position.copy(at);iss.scale.setScalar((.000649*z+.00129*(1-z))*(1-cut));
    iss.visible=atStation() && cut<1;
    sat.visible=reference.visible=isGeo;sat.position.copy(at);sat.scale.setScalar(.032);sat.quaternion.setFromRotationMatrix(facing);
    reference.position.copy(radial);
    thread(at,reference.position,isGeo);
    symbol.visible=section===0;
    const stationOffset=atStation()?.093:0;
    const off=isGeo?.164:isMoon?.186:.043;
    const appleAnchor=at.clone().applyAxisAngle(normal,-lerp(isGeo||isMoon?off:stationOffset/r,.067/r,z));
    symbol.position.copy(appleAnchor);
    symbol.quaternion.copy(camera.quaternion);symbol.rotateY(.27*Math.sin(t*.8));symbol.rotateZ(.16);
    symbol.traverse(ob=>{if(ob instanceof T.Mesh&&ob.material.uniforms?.sun)ob.material.uniforms.sun.value.copy(key.position).normalize();});
    symbol.scale.setScalar(lerp(1.08*r,.213,z)*u);
    tether(at,appleAnchor,atStation()&&z>.09&&cut<.9);
    moon.visible=isMoon;moon.position.copy(at).applyAxisAngle(normal,moonArc);moon.quaternion.copy(camera.quaternion);
    moon.scale.setScalar(r*.213);
    // A blue copy is let go along the tangent at the start of the experiment.
    // The blue body feels the selected field for 240 s while the ISS keeps turning.
    ghost.visible=proof>=0;
    const seconds=clamp(proof/3)*240,angle=seconds*TAU/circle(h).period;
    const from=at.clone().applyAxisAngle(normal,-angle);
    const along=velocity.clone().applyAxisAngle(normal,-angle);
    const projected=trial(guessPercent,seconds);
    ghost.position.copy(from).setLength(projected.x/R).addScaledVector(along,projected.y/R);
    ghost.scale.setScalar(.0034);
    tangent(from,ghost.position,ghost.visible&&guessPercent===0);gap(at,ghost.position,ghost.visible);
    const relaxed=release<0?0:smoother(clamp(release/1.05));
    port.pose(t,relaxed);
    port.room.position.z=.93*(1-cut);
    port.slide(1-cut);
    port.room.scale.setScalar(1);
    glass.rotation.set(0,0,0);
    glass.fov=46;glass.updateProjectionMatrix();
    const screen=appleAnchor.clone().project(camera);
    const width=.51*Math.tan(23*Math.PI/180);
    fruit.position.set(screen.x*width*aspect,screen.y*width,-.51).lerp(new V(-.016,-.001,-.51),cut);
    fruit.rotation.set(.11*cut,.27*Math.sin(t*.8),.16);
    fruit.scale.setScalar(lerp(symbol.scale.x*.51/camera.position.distanceTo(appleAnchor),1,cut));
  }
  function after(renderer:T.WebGLRenderer,glass:T.PerspectiveCamera){
    if(!section){glass.fov=38;glass.updateProjectionMatrix();return;}
    renderer.clearDepth();renderer.render(overlay,glass);
    glass.fov=38;glass.updateProjectionMatrix();
  }
  function labels(){
    dock.hidden=!active || mix<.95;if(dock.hidden)return;
    const station=atStation(),port=inside||section>.06,moon=atMoon(),sync=step===2;
    const {speed,period,gravity,percent}=circle(h);
    const caption=moon?'Луна · '+num(lunarRadius)+' км от центра':
      sync?'Над экватором · '+num(geo)+' км':num(h)+' км над Землёй';
    text($('.phy-read b'),caption);
    const duration=period<7200?num(period/60,1)+' мин':sync?'звёздные сутки':period<86400?num(period/3600,1)+' ч':num(period/86400,2)+' сут';
    text($('.phy-read span'),(moon?'Яблоко · ':'')+num(speed,station||!step?3:2)+' км/с  ·  '+duration);
    text($('p'),moon?'Луна обходит Землю за '+num(lunarDays,1)+' суток. Она тоже падает?':
      sync?'Под спутником всё время одна точка.':
      !station?'Выше орбита. Как изменится скорость?':
      proof>=0?guessPercent?'Голубой след при '+guessPercent+' % · в действительности '+num(percent)+' %':
      'Без тяжести путь прямой · за '+num(clamp(proof/3)*240)+' с изгиб орбиты '+num(sag(h,clamp(proof/3)*240),1)+' км':
      release>=0||wasInside?(port?'Рука ушла. Яблоко осталось рядом.':'Вместе падают вокруг Земли')+' · '+num(gravity,1)+' м/с² · '+num(percent)+' %':
      port?'Куда полетит яблоко?':'Почему внутри всё плавает? Там нет тяжести?');
    $('.phy-guess').hidden=!station||wasInside||proof>=0||port;
    button('port').hidden=!station||port;
    button('release').hidden=!inside||release>=0;
    button('outside').hidden=!inside;
    button('wide').hidden=!station||port;
    text(button('wide'),wide?'К станции':'Весь круг');
    button('tangent').hidden=!station||port||!wasInside;
    button('retry').hidden=!station||port||!wasInside||release>=0;
    text(button('tangent'),proof>3&&release<0?'Продолжить':'Без притяжения');
    button('backmoon').hidden=!moon;
    $('.phy-rungs').hidden=port;
    if(station&&wasInside&&proof<0&&!port){
      const guessG=+guess.value,shown=guessG===0?'Без тяжести путь был бы прямым.':'Ваша отметка '+guessG+' %.';
      button('tangent').title=shown;
    }
  }
  return {enter,leave,draw,after,tick,labels,button,overlay,objects,iss,symbol,moon,fruit,ghost,sat,reference,
    get active(){return active;},get visible(){return mix>0;},get cabin(){return inside||section>.05;},
    get step(){return step;},get released(){return wasInside;},get free(){return release>=0;},get rate(){return rate;},get proof(){return proof>=0;},
    drag:(dx:number,dy:number)=>{look-=dx*.005;tilt=clamp(tilt+dy*.004,-.36,1.18);},
    zoom:(delta:number)=>{distanceScale=clamp(distanceScale*Math.exp(.001*delta),.71,1.75);},
    reset:()=>{look=tilt=0;distanceScale=1;}};
}
