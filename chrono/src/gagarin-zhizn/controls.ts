import {seatRim} from './threshold';
import * as T from 'three';
import { room } from './cell';
import { padding, falling, type Drift } from './inside';
import { sunlight } from '../gagarin-1961/orbit';
import { llToVec } from '../core/math';
import { batch, box, disc, enamel, group, painted, ring, type Finishes } from '../gagarin-1961/workshop';
import { type ChairRig, type ChairState } from '../gagarin-1961/seat';
import { contact, ease, frame, wave, type Moment } from './route';
import { gaze } from './gaze';
import { source } from './indicators';
import { ms, release } from './flight';

const titles=[
  'Передача УКВ','Приём УКВ','Радиосигнал','Освещение шкал','Свет у планшета','Освещение кабины',
  'Обдув стекла','Вентиляция кабины','Вентиляция скафандра','Автоматическая ориентация','Ручная ориентация','Резерв',
  'Громкость','Корректор глобуса','Установка индекса','Передача на пульте','Передача на ручке',
  'Шторка справа','Шторка «Взора»','Светофильтр «Взора»','Запечатанный конверт','Ручка управления','Шторка за головой','Защёлка правого окна','Карандаш','Капля воды · опыт','Бортжурнал',
];
const responses=[
  'Цепь передачи','Приёмник','Канал сигнала','Подсветка шкал','Свет у планшета','Свет в кабине',
  'Поток у стекла','Вытяжка','Вентилятор','Автоматика защищена','Требуется код','Резерв заблокирован',
];
const reconstruction='Форма, расположение, усилие и звук механизма реконструированы.';
export function description(id:number){
  let detail='Гагарин проверил исходное положение тумблеров. Действие с этим конкретным переключателем не подтверждено. Изменения в учебном пульте не вмешиваются в автоматику.';
  let ref=source(113,440);
  if(id===2){detail='Быков напомнил об изменении положения при разделении. На старте выбраны телеграф и «Заря». Исполнение команды в эту секунду не установлено.';ref=source(113,441);}
  if(id===5){
    detail='Свет для телевидения мешал видеть звёзды. Гагарин сам выключил его в тени и упоминает рабочий свет. Положение тумблера, яркость и скорость привыкания глаз — реконструкция.';
    ref=source(113,452)+' · '+source(128,489)+' · '+source(127,'480–481');
  }
  if(id===12){detail='В 08:56 Каманин попросил дать полную громкость. Гагарин подтвердил изменение.';ref=source(113,445);}
  if(id===13||id===14)detail='Пилот сообщил исходные установки. Для осмотра можно повернуть головку. Шкала возвращается к программе. Самостоятельная перестановка в этот момент не установлена.';
  if(id===15||id===16){detail='В 07:50 Гагарин подтвердил проверку обеих кнопок. При подъёме нажатие передаёт ответ. Двигатели включает наземная команда. Какая кнопка была нажата при отрыве, неизвестно.';ref=source(113,'441, 446')+' · '+source(308,730);}
  if(id===17){detail='Правое окно находилось далеко от пилота. При отделении он наблюдал через него небо. Точное время открытия неизвестно.';ref=source(128,488)+' · '+source(127,478);}
  if(id===18||id===19){detail='Пилот наблюдал Землю и уходящую створку обтекателя. Шторка «Взора» была открыта, светофильтр закрыт. Кто именно их установил, не сказано.';ref=source(127,477);}
  if(id===20||id===21||id>=9&&id<=11){
    detail='Ручная ориентация заперта. Полёт автоматический. В 08:07 пилот подтвердил доступность пакета. Тождество этого пакета и конверта с кодом не установлено. Вскрытие в этом полёте не подтверждено.';
    ref=source(113,442)+' · <a target="_blank" rel="noopener" href="https://www.kosmonavtika.com/vaisseaux/vostok/missions/vostok1/chrono.html">Пилле, § 1</a>';
  }
  if(id===22){detail='Пилот пробовал дотянуться до верхнего окна на старте. Окно осталось закрыто. В модели рука тоже не достигает защёлки.';ref=source(128,487);}
  if(id===23){detail='Рукоятка на фланце иллюминатора возвращается в безопасное положение. Открывание самого окна в полёте не предусмотрено. Действие Гагарина с этой рукояткой не подтверждено.';ref=source(128,488);}
  if(id>=24){
    detail=[
      'Гагарин отпустил планшет вместе с карандашом. Шуруп ушка вывернулся, карандаш улетел. Поймать его здесь можете вы. У пилота это не получилось.',
      'Гагарин пил воду. В докладе нет отдельной свободной капли. Это учебный опыт. В свободном падении поверхностное натяжение собирает воду в шар. Нажатие возмущает поверхность.',
      'Гагарин отпустил планшет во время еды и питья. Когда взял его снова, карандаша уже не оказалось. Положение, траектория и время показаны условно.',
    ][id-24];
    ref=source(127,479);
  }
  return {title:titles[id],detail:detail+' '+reconstruction,ref};
}

export type Response=(id:number,sound:number)=>void;
type Control={id:number,mesh:T.Object3D,size:number,initial:number,until:number,from:number,to:number,travel:number};
export function controls(legacy=false){
  let p=frame(0),hands:T.Group,filter:T.Mesh,glint:T.Mesh,mirror:T.Group;
  let last=-1,pressed=-10,now=0;
  const items:Control[]=[];
  function add(id:number,mesh:T.Object3D,size:number,initial=0){
    items[id]={id,mesh,size,initial,until:-10,from:initial,to:initial,travel:.093+id*.007};
    return mesh;
  }
  function value(id:number) {
    const key=items[id];
    if(key.until<0){
      if(id===12)return ease(p.s,111.3,112.2);
      if(id===15)return wave(p.s,57,57.4,58.8,59.1);
      if(id===16)return wave(p.s,59.5,60,61.8,62.1)+wave(p.s,contact-.01,contact+.1,contact+1,contact+1.2);
      return key.initial;
    }
    const u=(now-key.until)/key.travel;
    if(u<=0)return T.MathUtils.lerp(key.from,key.to,ease(u,-1,0));
    return spring(id)?key.to*(1-ease(u,.72,2)):key.to;
  }
  function spring(id:number){return id>=9&&id<12||id>=13&&id<=16||id>=21&&id<=23||id===25;}
  function hit(id:number,sound:Response){
    const key=items[id],v=value(id);
    key.travel=(.093+id*.007)*(1+.85*p.burden);
    key.until=now+key.travel;key.from=v;key.to=spring(id)?1:+(v<.5);
    pressed=now;last=id;
    sound(id,97+id*18+key.travel*220);
    if(!legacy&&id===5)return key.to?'Свет для телевидения':'Рабочий свет';
    if(id<=8)return responses[id]+(key.to?' · включено':' · выключено');
    if(id<=11)return responses[id];
    if(id===12)return key.to?'Полная громкость':'Тихий приём';
    if(id<=14)return 'Пружина возвращает головку';
    if(id<=16)return 'Передача · связь проверена';
    if(id<=18)return key.to?'Шторка открыта':'Шторка закрыта';
    if(id===19)return key.to?'Фильтр у стекла':'Фильтр отведён';
    if(id>=24)return [key.to?'Карандаш в руке':'Карандаш отпущен','Поверхностное натяжение',key.to?'Планшет удержан':'Планшет отпущен'][id-24];
    return ['Код под печатью','Ручное управление заперто','До защёлки не достать','Ход ограничен'][id-20];
  }
  function reset(){
    for(const key of items)key.until=-10;
    last=-1;pressed=-10;
  }
  const rods:T.InstancedMesh[]=[];
  const local=new T.Matrix4();
  const previousThrow=Array<number>(12).fill(NaN);
  const latch:ChairRig['latch']=(live,mount,lever)=>{
    const seat=group(live);
    seat.position.copy(mount.position);seat.quaternion.copy(mount.quaternion);seat.scale.copy(mount.scale);
    seat.add(lever);
    add(23,lever,38);
  };
  const panel:ChairRig['panel']=(live,bank,f)=>{
    const b=group(live);b.position.copy(bank.position);b.rotation.copy(bank.rotation);
    for(const [k,material] of [f.steel,f.ivory,f.red].entries()){
      const r=k?4.75:4;
      const shape=new T.CylinderGeometry(r,r,k?7:26,k?18:24).rotateX(Math.PI/2).translate(0,0,k?22:10);
      const row=new T.InstancedMesh(shape,material,[12,10,2][k]);
      // Enclose every throw, including both end positions, in bank coordinates.
      row.boundingSphere=new T.Sphere(new T.Vector3(-103,-59,19),174);
      b.add(row);rods.push(row);
    }
    for(let i=0;i<12;i++){
      const x=-42-61*(i%3), y=56-77*Math.floor(i/3);
      const pivot=group(b,x,y,19);
      add(i,pivot,23,+([0,1,3,5,7,8,9].includes(i)));
      pivot.name=titles[i];
    }
    for(const [id,parent,x,y,r] of [[12,b,-72,141,26],[13,live,3,108,15],[14,live,7,10,9]] as const){
      const pivot=group(parent,x,y,id===12?24:15);
      add(id,pivot,r+9);
      disc(pivot,f.rubber,0,0,0,r,r*1.21,32);
      box(pivot,f.ivory,0,r*.51,r*.61,2.3,r*.81,1.45);
      ring(pivot,f.steel,0,0,r*.39,r,.9);
    }
    disc(b,f.steel,-155,141,13,20,10);
    add(15,disc(b,f.red,-155,141,23,15,18),27);
  };
  const mount:ChairRig['mount']=(live,arms,right,vz,f)=>{
    hands=arms;
    const handle=group(live,73,-214,-528);handle.rotation.x=-.29;
    const grip=group(handle);
    add(21,grip,38);
    const fixedGrip=legacy?grip:new T.Group();
    disc(fixedGrip,f.black,0,14,0,26,127,36).rotation.x=Math.PI/2;
    disc(fixedGrip,f.blue,0,-160,0,15,253,20).rotation.x=Math.PI/2;
    for(const y of [22,11,0,-11,-22])disc(fixedGrip,f.rubber,0,y,0,27,5).rotation.x=Math.PI/2;
    for(const y of [-38,49,68])disc(fixedGrip,f.blue,0,y,0,29,10).rotation.x=Math.PI/2;
    if(!legacy){batch(fixedGrip);grip.add(fixedGrip);}
    add(16,disc(grip,f.red,0,65,23,13,21),25);
    const port=(o:T.Group)=>{
      const root=group(live);root.position.copy(o.position);root.quaternion.copy(o.quaternion);return root;
    };
    const window=port(right),scope=port(vz);
    for(const [id,parent,x,y] of [[17,window,0,-138],[18,scope,-114,-129],[19,scope,114,-129]] as const){
      const rod=group(parent,x,y,25);
      add(id,rod,38,1);
      box(rod,f.steel,0,0,0,22,24,15,4);
      box(rod,id===19?f.red:f.ivory,0,19,10,15,52,16,5);
    }
    filter=disc(scope,new T.MeshBasicMaterial({color:0x8b6029,transparent:true,opacity:.19,depthWrite:false}),0,0,3,150,1);
    const latch=disc(live,f.steel,-619,410,526,12,14);
    // Centre the hit target on the pane, never draw a peg in open space.
    if(!legacy)latch.visible=false;
    add(22,latch,120);
    const letter=group(live,349,-269,-591);letter.rotation.set(-.31,-.49,-.08);
    const paper=painted(384,250,c=>{
      c.fillStyle='#e7dbb9';c.fillRect(0,0,384,250);
      c.strokeStyle='#a3906a';c.lineWidth=3;c.beginPath();c.moveTo(0,0);c.lineTo(185,152);c.lineTo(384,0);c.stroke();
      c.fillStyle='#873420';c.beginPath();c.arc(185,143,30,0,Math.PI*2);c.fill();
      c.strokeStyle='#b36247';c.beginPath();c.arc(185,143,23,0,Math.PI*2);c.stroke();
    });
    box(letter,enamel(0xffffff,0,.86,paper),0,0,0,134,89,5,2);
    add(20,letter,80);
    // The wrist mount carries its own reflected view.
    mirror=group(live,-92,-154,-581);
    mirror.name='reflection-wrist';
    const silver=disc(mirror,f.steel,0,0,0,28,6,60);
    silver.scale.x=.81;
    ring(mirror,f.copper,0,0,2,27,2).scale.x=.81;
    glint=disc(mirror,mirrorGlass(f),0,0,3.3,25,1,60);
    glint.scale.x=.81;
    const visor=group(live);visor.name='reflection-visor';
  };
  const v=new T.Vector3();
  function centre(key:Control){
    key.mesh.getWorldPosition(v);
    return v;
  }
  const ray=new T.Raycaster(),pointer=new T.Vector2(),target=new T.Sphere(),point=new T.Vector3();
  let current:T.Camera;
  function pick(x:number,y:number){
    if(!current)return -1;
    ray.setFromCamera(pointer.set(2*x-1,1-2*y),current);
    let nearest=Infinity,id=-1;
    for(const key of items){
      if((!key.mesh.visible&&key.id!==22)||key.id===25&&key.mesh.scale.y<2)continue;
      target.center.copy(centre(key));target.radius=key.size;
      if(ray.ray.intersectSphere(target,point)&&point.distanceTo(current.position)<nearest){nearest=point.distanceTo(current.position);id=key.id;}
    }
    return id;
  }
  function screen(id:number){
    const c=centre(items[id]).project(current);
    return [(c.x+1)*.5,(1-c.y)*.5,c.z];
  }
  const pose:ChairRig['pose']=(camera,r)=>{
    current=camera;
    let red=0,white=0;
    let moved=false;
    for(const {id,mesh} of items){
      const d=value(id);
      if(id<12){
        const isRed=id===2||id===10,slot=isRed?red++:white++;
        if(previousThrow[id]===d)continue;
        previousThrow[id]=d;
        moved=true;
        mesh.rotation.x=.58-1.16*d;
        local.makeRotationX(mesh.rotation.x).setPosition(mesh.position);
        rods[0].setMatrixAt(id,local);
        rods[isRed?2:1].setMatrixAt(slot,local);
      }
      else if(id<=14)mesh.rotation.z=.91-(id===12?2.76:1.41)*d;
      else if(id<=16)mesh.position.z=23-11*d;
      else if(id<=19)mesh.rotation.z=-.76+1.52*d;
      else if(id===20){mesh.position.y=-269+87*d;mesh.rotation.z=-.08+.29*d;}
      else if(id===21)mesh.rotation.z=-.14*d;
      else if(id===23){
        mesh.rotation.z=.15+.29*d;
        mesh.position.x=285+47*(Math.sin(mesh.rotation.z)-Math.sin(.15));
        mesh.position.y=-47+47*(Math.cos(.15)-Math.cos(mesh.rotation.z));
      }
    }
    if(moved)for(const rod of rods)rod.instanceMatrix.needsUpdate=true;
    filter.visible=r.filter;
    const s=r.time;
    const check=wave(s,97.2,99.2,101,103.5);
    const scan=wave(s,32,33.8,36,37.8);
    const exert=1+r.load*.84;
    const recent=wave((now-pressed)/exert,0,.19,.45,.87);
    const recover=wave(s,145,149,152,154);
    const settle=wave(s,188,193,202,207);
    const relax=wave(s,215,222,249,254);
    const follow=wave(s,350,362,380,389);
    const reach=recent>0?last:s>110&&s<114?12:s<59.5?15:s>74&&s<83?20:16;
    const amount=recent||wave(s,56,57.4,58.5,59.5)+wave(s,59.5,60,61.8,63)+wave(s,76,78,79,81)+
      wave(s,110,111.4,112.8,114)+wave(s,134,136.8,139,142);
    for(const [i,hand] of hands.children.entries()){
      const side=i?-1:1;
      // Before the seals engage, lighter inner gloves are glimpsed only
      // during the microphone check. The pressure cuffs enter one by one.
      const worn=ease(s,96+i*.73,98.2+i*.73);
      const active=amount>0&&((i===1)===(reach===22||reach<16));
      hand.visible=worn>0||active||scan>0;
      hand.position.y-=(1-worn)*282*(1-scan);
      // As the apparent weight builds the left hand settles on the thigh,
      // the right falls onto the armrest. At release the suspension arrests
      // the torso first and the wrists keep travelling for a fraction longer.
      const release=ease(s,258.5,263.9);
      const drift=release*(1-.75*wave(s,268,280,346,353)-.83*ease(s,381,390));
      const lean=wave(s,137,141,173,175)+.63*wave(s,176,180,210,211);
      hand.position.y+=drift*(34+18*Math.sin(s*.81+side))-r.load*(i?90:63)
        +check*(i?102:39)+scan*22+recover*(i?54:-5)+settle*(i?-4:44)
        +r.recoil*(i?117:94)+r.flex*4-relax*(i?6:32)+follow*(i?-23:54);
      hand.position.z+=r.load*(i?61:50)-r.recoil*(i?91:79)-relax*37+r.chatter*4;
      hand.position.x+=side*(lean*(i?-45:14)+r.load*25+r.recoil*27+follow*46)
        -(i?0:44)*settle+17*relax+4*r.flex;
      hand.rotation.y=-side*.24+side*(.34*r.load-.48*relax+.23*drift)+r.flex*.019;
      hand.rotation.x+=-.39*r.load+.46*r.recoil-.12*lean+.45*settle+drift*.16;
      hand.rotation.z+=side*(.27*r.load-.67*relax+.42*settle-.33*lean)+r.chatter*.024;
      if(!i&&r.objects[0]>0)hand.position.lerp(v.set(167,-143,-433),r.objects[0]);
      if(s>=20&&s<29){
        hand.visible=true;
        const rim=centre(items[22]);
        hand.position.copy(rim).multiplyScalar(.62);
        hand.position.add(v.set(side*219,-137-458*ease(s,25,28.5+i*.4),side*231));
        hand.rotation.set(.36,2.42,side*.48);
      }
      hand.position.x+=side*(r.load*32+Math.sin(s*1.2)*r.free*7)-check*(i?24:153);
      hand.rotation.z+=side*(.18*r.free+.21*check);
      const grip=i===0&&!legacy?r.objects[2]:0;
      if(grip>0){
        hand.position.lerp(v.set(250,-169,-439),r.objects[2]);
        hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,-.046,r.objects[2]);
        hand.rotation.x=T.MathUtils.lerp(hand.rotation.x,-.36,r.objects[2]);
      }
      const apart=r.head[2]<0?ease(r.head[1]/r.head[2],.19,.41):0;
      hand.position.x+=side*apart*(i?344:126)*(1-grip);
      if(!legacy&&!active){
        const prepare=i?wave(s,54.8,55.72,55.8,56.8)+wave(s,109.1,109.73,110,110.57):
          wave(s,133.08,133.86,134,134.63)+wave(s,350,351.4,351.55,353);
        hand.position.y-=prepare*13;
        hand.rotation.z+=side*.14*prepare;
      }
      if(active&&s>=29&&(legacy||reach<24)){
        const goal=centre(items[reach]);
        if(reach===22)goal.multiplyScalar(.47);
        const aim=reach===16?new T.Vector3(83,-72,77):new T.Vector3(i?-18:40,-101,139);
        hand.position.lerp(goal.add(aim),amount);
        hand.rotation.z=T.MathUtils.lerp(hand.rotation.z,i?-.13:reach===16?.57:.19,amount);
        hand.rotation.x=T.MathUtils.lerp(hand.rotation.x,-.68,amount);
      }
    }
    const depart=rig.eye?.depart??0;
    if(depart)for(const [i,hand] of hands.children.entries()){
      // Rest the wrists out of view before changing from the first-person
      // arms to the restrained scale figure behind the departing eye.
      hand.position.y-=392*depart;
      hand.position.x+=(i?-51:73)*depart;
      hand.position.z+=91*depart;
    }
    const left=hands.children[1];
    mirror.visible=s>=98.7&&!rig.eye?.free;
    mirror.position.copy(left.position).add(v.set(3,-18,63).applyQuaternion(left.quaternion));
    mirror.rotation.set(-.31,.27+check*.38,-.44+Math.sin(s*.97)*.046);
    const rise=rig.eye?.mirror??0;
    if(rise>0){
      left.visible=true;mirror.visible=true;
      left.position.lerp(v.set(-60,-91,-404),rise);
      left.rotation.set(T.MathUtils.lerp(left.rotation.x,-.46,rise),T.MathUtils.lerp(left.rotation.y,-.11,rise),T.MathUtils.lerp(left.rotation.z,-1.09,rise));
      mirror.position.lerp(v.set(-74,-95,-320),rise);
      // Bisector of incident and reflected rays at the centre of the glass.
      const toEye=camera.position.clone().sub(mirror.position).normalize();
      const toHelmet=new T.Vector3(0,4,-49).sub(mirror.position).normalize();
      mirror.quaternion.slerp(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),toHelmet.add(toEye).normalize()),rise);
      mirror.scale.setScalar(1+.2*rise);
    }else mirror.scale.setScalar(1);
  };
  function read(next:Moment,sight:number,wall:number,calm=false):ChairState {
    p=next;now=wall;
    const seconds=p.t-ms(9,21),sun=sunlight(seconds),up=llToVec(p.lat,p.lng);
    const edge=Math.asin(up[0]*sun[0]+up[1]*sun[1]+up[2]*sun[2])+p.dip;
    const dark=(1-ease(edge,-.063,.089))*ease(p.s,302,318);
    const scale=calm?.21:1;
    const roll=T.MathUtils.lerp(86-.155*p.t,0,ease(p.s,266,279));
    const extra=wave(p.s,299,320,335,367)*.35+wave(p.s,371,408,418,437)*.53;
    return {dim:legacy?0:(1-value(5))*(.28+.72*dark),natural:!legacy,time:p.s,seconds,calm,objects:[value(24),value(25),value(26)],dark,
      chatter:p.chatter*scale,flex:p.flex*scale,recoil:p.recoil*scale,pass:p.pass,beam:p.beam*(calm?.48:1),lat:p.lat,lng:p.lng,temp:p.temp,km:p.h,dip:p.dip,shake:p.shock,
      load:p.burden,light:p.cover,free:ease(p.s,259,264),gap:p.gap,released:p.t>=release,right:value(17),scope:value(18),
      filter:value(19)>.5,roll:roll*Math.PI/180+(.06*Math.sin(p.s*.56)+.16*p.free)*(1-ease(p.s,268,284))+extra,head:gaze(p.s,sight)};
  }
  function objects({pen,board,water}:Drift){
    add(24,pen,25);
    add(25,water,22);
    add(26,board,81);
  }
  const rig:ChairRig={panel,mount,pose,latch,objects,padding,loose:falling,state:{} as ChairState};
  if(!legacy)rig.rooms=(live,renderer)=>{
    const cabin=room(),original=glint.material;
    const entry=seatRim();
    batch(entry);
    entry.scale.setScalar(1000);
    entry.position.set(-246,127,-290);
    live.add(entry);
    live.add(cabin.root);
    cabin.root.visible=false;
    const light=new T.PointLight(0xfbe4bf,0,1500,2);live.add(light);
    return camera=>{
      entry.position.x=-246+242*ease(rig.state.time,23.12,24.86);
      entry.visible=rig.state.time>=22&&rig.state.time<24.9&&!rig.eye;
      light.position.copy(camera.position);light.intensity=rig.eye?113000*(1-.92*(rig.state.dim??0)):0;
      if(!rig.eye?.mirror)glint.material=original;
      cabin.draw(renderer,camera,rig.eye,glint,rig.state.time);
    };
  };
  const wrist=()=>mirror;
  return {rig,pick,screen,hit,reset,read,value,wrist,get busy(){return now-pressed<1.8;}};
}
function mirrorGlass(f:Finishes){
  const metal=f.steel.clone();
  metal.metalness=.72;metal.roughness=.12;
  metal.map=painted(256,256,c=>{
    const g=c.createLinearGradient(40,0,220,240);
    ['#e8fdff','#9eafb8','#374d5a','#18212a','#b2afb1'].forEach((v,i)=>g.addColorStop(i/4,v));
    c.fillStyle=g;c.fillRect(0,0,256,256);
    c.strokeStyle='#e0f2ff96';c.lineWidth=7;c.beginPath();c.arc(130,142,103,3.72,5.23);c.stroke();
  });
  metal.emissiveMap=metal.map;metal.emissive.setHex(0x646464);
  return metal;
}
