import * as T from 'three';
import { Batch, paint, random } from './forms';
import type { Walk } from './walk';
import { grip } from './grip';
import { loosePaper } from './gathering';

export const labels=[
  '',
  'Приёмник · пересказ сводок ПОСТФАКТУМ за 3 и 4 октября',
  '«Московские новости» · 3 октября, А2 · цены в здании до штурма · новая вёрстка',
  'Вчерашняя листовка · «Трудовая Россия» · фрагмент',
  'В кармане · билет Банка России · условный рисунок',
];
function paper(which:number){
  return paint(1024,c=>{
    const money=which===4, leaflet=which===3,rand=random(7091);
    const ink=money?'#20576f':leaflet?'#21182b':'#2b2c27';
    c.fillStyle=money?'#e6eeec':leaflet?'#e8dec6':'#c9c4ae';c.fillRect(0,0,1024,1024);
    c.textAlign='center';c.fillStyle=ink;
    const rule=(y:number,w=3)=>c.fillRect(56,y,912,w);
    const print=(y:number,size:number,t:string,font='bold Georgia',x=512,width=909)=>{
      c.font=font.replace(' ',' '+size+'px ');c.fillText(t,x,y,width);
    };
    if(money){
      c.lineWidth=1.5;
      for(let i=0;i<190;i++){
        c.strokeStyle=i%3?'#548dab87':'#c1819688';
        c.beginPath();
        for(let j=0;j<258;j++)c.lineTo(35+j*3.66,91+i*4.4+Math.cos(i*.61+j*.18)*26+Math.cos(j*.073)*12);
        c.stroke();
      }
      c.strokeStyle='#417f93';c.lineWidth=14;c.strokeRect(44,68,936,878);
      c.fillStyle='#f2ebdc'; c.fillRect(103,239,386,536);
      c.fillStyle='#356d7c';print(202,82,'БИЛЕТ БАНКА РОССИИ');
      c.fillStyle='#b37886';print(575,292,'100','bold Georgia',293,359);
      c.fillStyle='#275267';print(718,92,'СТО РУБЛЕЙ','bold Georgia',294,375);
      print(880,74,'1993','bold Georgia',150);
      print(897,152,'100','bold Georgia',853);
      c.fillRect(531,587,349,106);
      c.beginPath();c.arc(709,520,86,Math.PI,2*Math.PI);c.fill(); c.fillRect(623,509,172,117);
      c.fillRect(704,319,7,177);c.fillRect(711,317,56,46);
      c.beginPath();c.moveTo(792,559);c.lineTo(838,222);c.lineTo(882,559);c.fill();
      for(let i=0;i<11;i++)c.fillRect(531+i*33,565,19,49);
      c.fillStyle='#dec5b6';
      for(let i=0;i<6;i++)c.fillRect(636+i*26,516,12,43);
    }else if(leaflet){
      rule(48,5);rule(954,6);
      print(161,76,'3 ОКТЯБРЯ','bold Arial');print(304,111,'МОСКОВСКОЕ','bold Arial');
      print(431,158,'ВЕЧЕ','bold Arial');rule(490,5);
      print(588,68,'ДА - СССР! НЕТ - ВОЙНЕ!','bold Arial');
      print(721,44,'Сбор участников Московского вече');print(778,45,'3 октября в 14.00 на Октябрьской площади');
      print(899,43,'«Трудовая Россия»','italic Georgia',676);
    }else{
      rule(39); print(141,100,'Московские','bold Georgia');print(256,144,'НОВОСТИ');rule(282,10);
      print(337,38,'№ 40 (686)               3 октября 1993 года               А2','bold Arial');rule(364);
      print(457,65,'Как «Московские новости»');print(539,66,'«Белый дом» защищали');
      print(607,41,'А. Колесников, Д. Пушкарь','italic Georgia');rule(650);
      const row=(y:number,a:string,b:string)=>{
        c.textAlign='left';print(y,42,a,'normal Georgia',148);
        c.textAlign='right';print(y,42,b,'normal Georgia',870);
      };
      row(740,'Лапша куриная','98 руб.');row(823,'Салат свекольный','84 руб.');row(906,'Котлета с гарниром','109 руб.');
      rule(963,6);
    }
    for(let i=0;i<14;i++){
      const a=rand()*1024,b=rand()*1024;
      c.fillStyle='#63413108';c.fillRect(a,b,42+rand()*140,rand()*35);
    }
    for(const x of [262,748]){
      const g=c.createLinearGradient(x-35,0,x+22,0);
      g.addColorStop(0,'#1c131100');g.addColorStop(.56,'#271c1533');g.addColorStop(.59,'#fff2dd54');g.addColorStop(1,'#fffcf200');
      c.fillStyle=g;c.fillRect(x-35,0,60,1024);
    }
    const data=c.getImageData(0,0,1024,1024);
    for(let i=0;i<data.data.length;i+=4){
      const f=(rand()-.54)*31;
      for(let j=0;j<3;j++)data.data[i+j]+=f;
    }
    c.putImageData(data,0,0);
  });
}
export const coat=0x483f3b, flesh=0xcf9371;
function item(i:number,renderer:T.WebGLRenderer,held=true){
  const root=new T.Group(),b=new Batch();
  const radio=i===1,money=i===4;
  const w=radio?.235:money?.228:.28, h=radio?.137:money?.112:.302;
  const rand=random(i*91);
  if(radio){
    b.box([0,0,0],[w,h,.048],0x3c3025);
    b.box([0,0,.024],[w-.012,h-.014,.006],0x2a2928);
    b.box([.055,.021,.03],[.107,.061,.009],0xbea479);
    b.box([.055,.02,.036],[.099,.051,.002],0x382e26);
    b.box([.062,.024,.038],[.0014,.046,.002],0xd4462a);
    for(let j=0;j<40;j++)b.box([.008+.00238*j,.039,.038],[.00074,j%5?.009:.016,.001],0xdec499);
    for(let j=0;j<20;j++)b.box([-.054,-.052+j*.00546,.031],[.098,.0026,.008],0x98907e);
    for(const x of [.028,.087]) {
      b.rod([x,-.032,.026],[x,-.032,.043],.018,0xceb077,.018,24);
      b.rod([x,-.032,.044],[x,-.032,.049],.015,0x352d28,.015,24);
      b.box([x-.004,-.024,.05],[.0012,.008,.001],0xede2ce,[0,0,.42]);
    }
    b.rod([-.093,.069,0],[-.136,.234,0],.0031,0xb4aca2,.0022);
    b.oval([-.136,.234,0],[.004,.006,.004],0xc4b8a6);
    for(const x of [.027,.045,.063,.081])b.box([x,.072,.004],[.016,.012,.027],0xe4d6b5);
  }else{
    const sheet=new T.PlaneGeometry(w,h,48,24),pos=sheet.attributes.position;
    for(let j=0;j<pos.count;j++){
      const x=pos.getX(j), y=pos.getY(j);
      pos.setZ(j,.0055*Math.sin(47*x+y*8)+.036*x*y+.00048*rand()+.012*(x/w)**2);
    }
    sheet.computeVertexNormals();
    const map=paper(i);map.anisotropy=4;
    renderer.initTexture(map);
    root.add(new T.Mesh(sheet,new T.MeshBasicMaterial({map,side:T.DoubleSide})));
    if(money){
      b.box([0,-.091,-.025],[.249,.109,.02],0x4d3020);
      b.box([0,-.078,.01],[.242,.067,.011],0x603d28);
      for(let k=0;k<36;k++)b.box([-.115+k*.00655,-.051,.016],[.0045,.00078,.001],0xc7a778);
      b.oval([.082,-.082,.016],[.008,.008,.003],0xb6945a);
    }
  }
  if(held)grip(b,i,w,h,coat);
  if(held||radio||money)b.mesh(root,true);
  return root;
}

export function pockets(camera:T.PerspectiveCamera,renderer:T.WebGLRenderer,scene:T.Scene) {
  const receiver=item(1,renderer,false),print=item(2,renderer,false),leaf=item(3,renderer,false);
  const hand=scene.getObjectByName('radio-hand')!;
  const reader=scene.getObjectByName('radio-owner')!;
  hand.add(receiver);receiver.scale.setScalar(.79);
  receiver.position.set(.011,-.373,-.041);
  const pocket=scene.getObjectByName('paper-pocket')!;
  pocket.add(print);print.position.set(-.104,.001,-.154);
  print.scale.set(.394,.61,1);print.rotation.set(-.28,Math.PI+.27,.112);
  const page=print.children[0] as T.Mesh<T.PlaneGeometry>;
  const pos=page.geometry.attributes.position;
  for(let j=0;j<pos.count;j++){
    // Fold the lower half into the pocket, with only the masthead visible.
    const y=pos.getY(j);
    if(y<.023)pos.setY(j,.023);
  }
  scene.add(leaf);
  leaf.position.set(loosePaper.x,.014,loosePaper.z);
  leaf.rotation.set(-Math.PI/2,0,-.42);
  const worldQ=new T.Quaternion(),relative=new T.Quaternion();
  const facing=new T.Quaternion().setFromEuler(new T.Euler(-.19,-1.07,-.057));
  const hands=[1,2,3,4].map(i=>item(i,renderer));
  camera.add(...hands);
  return (w?:Walk)=>{
    receiver.visible=w?.item!==1;
    print.visible=w?.item!==2;
    leaf.visible=w?.item!==3;
    if(receiver.visible){
      // Keep it upright in the palm, even while the forearm turns.
      hand.getWorldQuaternion(worldQ);
      receiver.quaternion.copy(worldQ.invert()).multiply(reader.getWorldQuaternion(relative)).multiply(facing);
    }
    for(const [i,g] of hands.entries()){
      g.visible=w?.item===i+1;
      if(!w||!g.visible)continue;
      const t=w.time;
      g.position.set(.003*Math.cos(t*1.6),-.023+.003*Math.sin(t*2.64),-(i===1||i===2?.715:i===0?.574:.534)/w.zoom);
      g.rotation.set(-.13+w.tilt,.044+w.twist,.031+.012*Math.sin(t*1.7));
    }
  };
}
