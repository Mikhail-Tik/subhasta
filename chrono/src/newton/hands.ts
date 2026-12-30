import * as T from 'three';
import { clamp, lerp, smoothstep, smoother } from '../core/math';
import { picked, V, type Light } from './light';
import { pair, twoHeight, twoTime } from './motion';
import { palm } from './palm';

/** The point at y = 0 is the turf. A centre at 4 cm is first contact.
 * Both vertical coordinates, the sound and the stored fruit use that event. */
export function hands(root:HTMLElement,world:T.Group,light:Light,hit:()=>void,resume:()=>void){
  const dock=document.createElement('section');
  dock.className='phy-hands';dock.hidden=true;
  dock.innerHTML=`<p>Поставьте флажок, куда долетит правое яблоко</p>
  <div><label>Бросок <input type="range" min="1" max="8" value="5" step=".5" aria-label="Скорость броска"><output>5 м/с</output></label>
  <label>Флажок <input type="range" min=".1" max="5" value="2" step=".1" aria-label="Где упадёт второе яблоко"><output>2 м</output></label>
  <button class="phy-cta" data-id="both">Отпустить и бросить</button></div>`;
  root.append(dock);
  const [speed,mark]=Array.from(dock.querySelectorAll('input')),out=dock.querySelectorAll('output');
  const message=dock.querySelector('p')!,button=dock.querySelector('button')!;
  const group=new T.Group(),left=picked(light),right=picked(light);
  const a=palm(2.62),b=palm(2.62);
  const contact=new T.Group();
  for(let k=0;k<2;k++){
    const ring=new T.Mesh(new T.RingGeometry(.113,.128,48),new T.MeshBasicMaterial({color:0xffdc87,transparent:true,opacity:.98}));
    ring.rotation.x=-Math.PI/2;contact.add(ring);
  }
  const cord=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V()]),
    new T.LineBasicMaterial({color:0xffda8e,transparent:true,opacity:.86}));
  cord.frustumCulled=false;group.add(contact,cord);
  const flag=new T.Group(),pole=new T.Mesh(new T.CylinderGeometry(.006,.006,.47),new T.MeshBasicMaterial({color:0xfff7dd}));
  const fabric=new T.BufferGeometry();
  fabric.setAttribute('position',new T.Float32BufferAttribute([0,.47,0,.21,.397,.018,0,.34,0],3));
  const silk=new T.Mesh(fabric,new T.MeshBasicMaterial({color:0xa5edff,side:T.DoubleSide}));
  pole.position.y=.235;flag.add(pole,silk);
  const arc=new T.Line(new T.BufferGeometry(),new T.LineDashedMaterial({color:0xc6f6ff,dashSize:.062,gapSize:.06,transparent:true,opacity:.86}));
  const shade=new T.Group();
  for(const radius of [.06,.06]){
    const dot=new T.Mesh(new T.CircleGeometry(radius,18),new T.MeshBasicMaterial({color:0x311c10,transparent:true,opacity:.63}));
    dot.rotation.x=-Math.PI/2;shade.add(dot);
  }
  group.add(left,right,a.hand,b.hand,flag,arc,shade);world.add(group);group.visible=false;
  const mould=new T.SphereGeometry(.04,20,14);
  const material=new T.MeshStandardMaterial({color:0xd54815,roughness:.46});
  // Append pages rather than evicting the first pair. One draw per 128 throws.
  let basket=new T.InstancedMesh(mould,material,256);basket.count=0;world.add(basket);
  let pickup=1,active=false,time=-1,amount=0,attempts=0,flying=false,offset=0;
  const line=-3.43;
  const distance=()=>+mark.value;
  const format=(n:number)=>n.toLocaleString('ru-RU',{maximumFractionDigits:2});
  // The same preview is moved for every slider input. Keep both attributes
  // alive so the first release and repeated drags need no new GPU buffers.
  const samples=49;
  const path=new T.BufferAttribute(new Float32Array(samples*3),3).setUsage(T.DynamicDrawUsage);
  const distances=new T.BufferAttribute(new Float32Array(samples),1).setUsage(T.DynamicDrawUsage);
  arc.geometry.setAttribute('position',path).setAttribute('lineDistance',distances);
  function prediction(){
    const reach=distance();
    let length=0;
    for(let i=0;i<samples;i++){
      const u=i/(samples-1);
      path.setXYZ(i,.24+offset,.041+twoHeight*(1-u*u),line-reach*u);
      if(i)length+=Math.hypot(path.getY(i)-path.getY(i-1),path.getZ(i)-path.getZ(i-1));
      distances.setX(i,length);
    }
    path.needsUpdate=distances.needsUpdate=true;
    arc.geometry.computeBoundingSphere();
    flag.position.set(.24+offset+.082,0,line-distance());
    out[0].textContent=format(+speed.value)+' м/с';out[1].textContent=format(distance())+' м';
  }
  function ready(){
    pickup=time>=0?0:1;time=-1;flying=false;offset=((attempts*5)%7-3)*.027;
    button.textContent='Отпустить и бросить';
    message.textContent='Поставьте флажок, куда долетит правое яблоко';
    prediction();
  }
  prediction();
  speed.oninput=mark.oninput=()=>{if(!flying&&time>=0)ready();else prediction();};
  button.onclick=()=>{
    if(flying)return;
    if(time>=0){ready();resume();return;}
    pickup=1;time=0;flying=true;resume();
  };
  function store(p:T.Vector3){
    if(basket.count===256){
      basket=new T.InstancedMesh(mould,material,256);basket.count=0;world.add(basket);
    }
    basket.setMatrixAt(basket.count++,new T.Matrix4().makeScale(1,.975,1).setPosition(p));
    basket.instanceMatrix.needsUpdate=true;basket.boundingSphere=null;
  }
  function tick(dt:number){
    pickup=clamp(pickup+dt/.72);
    amount=clamp(amount+(active?1:-1)*dt/1.15);
    if(!active||time<0)return;
    const last=time;time+=dt;
    if(last<twoTime&&time>=twoTime){
      const landing=pair(twoTime,+speed.value);
      store(new V(-.24+offset,.04,line));store(new V(.24+offset,.04,line-landing.forward));
      hit();attempts++;flying=false;
      message.textContent='Один удар · '+format(twoTime)+' с · бросок на '+format(landing.forward)+' м';
      button.textContent='Ещё два яблока';
    }
  }
  const place=(cam:T.PerspectiveCamera,x:number,y:number)=>{
    if(!active||flying)return;
    const dir=new V(x,y,.3).unproject(cam).sub(cam.position).normalize();
    if(dir.y>=-.02)return;
    if(time>=0)ready();
    mark.value=String(clamp(line-cam.position.z+cam.position.y*dir.z/dir.y,.1,5));prediction();
  };
  function show(cam:T.PerspectiveCamera,t:number){
    group.visible=amount>0;dock.hidden=!active||amount<.98;
    if(amount===0)return;
    const entering=smoother(amount),drop=1-smoother(pickup)+smoothstep(0,twoTime,Math.max(time,0));
    cam.position.lerp(new V(.02,2.048+drop*.16,-2.48+drop*.66),entering);
    cam.rotation.x=lerp(cam.rotation.x,-.373-.327*drop,entering);
    cam.fov=lerp(cam.fov,Math.min(96,Math.max(56,52/cam.aspect)),entering);
    const show=time<twoTime,state=pair(Math.max(0,time),+speed.value);
    left.visible=right.visible=show;arc.visible=time>=0;flag.visible=true;
    contact.visible=time>=twoTime;cord.visible=time>=0&&show;
    const grow=smoothstep(0,.32,time-twoTime);
    contact.children.forEach((m,i)=>{
      m.position.set((i?.24:-.24)+offset,.014,line-(i?state.forward:0));
      m.scale.setScalar(.49+grow*.79);
    });

    const u=smoother(clamp((time+.027)/.445));
    const hide=Math.max(1-smoothstep(.51,1,entering),1-smoothstep(.24,1,pickup));
    const guide=cord.geometry.attributes.position;
    for(const [i,model] of [a,b].entries()){
      const apple=i===0?left:right,s=i?1:-1,x=s*.24+offset;
      apple.position.set(x,.04+state.down-hide*.83,line-(i?state.forward:0));
      guide.setXYZ(i,apple.position.x,apple.position.y,apple.position.z);
      apple.visible=show&&hide<1;apple.rotation.set(drop*(i?2.36:.39),s*.21,.18*s);
      const hand=model.hand;
      hand.visible=time<.46&&hide<1;
      model.pose(t,smoother(u));
      hand.scale.z=-s;
      hand.rotation.y=Math.PI/2+s*.19;
      hand.rotation.z+=i?.195*Math.sin(u*Math.PI):.073*u;
      hand.position.set(x+s*(.019+.49*u),twoHeight-.018-1.55*u*u-.83*hide,line+.042+.73*u*u-(i?.153:0)*Math.sin(u*Math.PI));
      const shadow=shade.children[i];shadow.visible=show;
      shadow.position.set(x-state.down*7.1,.008,apple.position.z+state.down*.46);
    }
    guide.needsUpdate=true;
    silk.rotation.y=.32*Math.sin(t*3);
    for(const input of [speed,mark])if(input.disabled!==flying)input.disabled=flying;
    if(button.hidden!==flying)button.hidden=flying;
    if(flying&&message.textContent)message.textContent='';
  }
  return {show,tick,place,left,right,flag,group,arc,
    get active(){return active;},get visible(){return amount>0;},get attempts(){return attempts;},
    get landed(){return time>=twoTime;},get flight(){return time;},
    enter(){active=true;ready();resume();},
    leave(){active=false;resume();}};
}
