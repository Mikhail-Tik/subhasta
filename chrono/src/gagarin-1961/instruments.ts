import * as T from 'three';
import { D2R } from '../core/math';
import { orbit } from './orbit';
import { box, disc, enamel, group, painted, part, randomSequence, ring, tau, type Finishes } from './workshop';

type Paint = CanvasRenderingContext2D;
function label(c:Paint,text:string,x:number,y:number,size:number,colour:string,weight=600) {
  c.fillStyle=colour;
  c.font=weight+' '+size+'px "DejaVu Sans",sans-serif';
  c.textAlign='center'; c.textBaseline='middle';
  c.fillText(text,x,y);
}
function circle(c:Paint,x:number,y:number,r:number,color:string) {
  c.fillStyle=color; c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
}
function wear(c:Paint,w:number,h:number) {
  const rng=randomSequence(53);
  for(let i=0;i<w*h*.36;i++){
    const x=rng()*w, y=rng()*h;
    c.fillStyle=rng()<.5?'#2d1f1330':'#ffeebb47';
    c.fillRect(x,y,.35+rng()*.48,.5);
    if(i%109===0) {
      c.strokeStyle='#48372e44'; c.lineWidth=.28;
      c.beginPath(); c.moveTo(x,y); c.lineTo(x+rng()*7-2,y+rng()*3); c.stroke();
    }
  }
}
function plate() {
  return painted(1504,1504,c=>{
    c.scale(4,4);
    const ink='#28251d';
    c.fillStyle='#cdc7b1'; c.fillRect(0,0,376,376);
    c.strokeStyle='#514e41'; c.lineWidth=1;
    c.beginPath();c.roundRect(21,15,223,207,23);c.stroke();
    label(c,'ВИТКИ',203,23,6,ink);
    label(c,'КОРРЕКЦИЯ',200,115,6,ink);
    label(c,'ГЛОБУС',94,70,6,ink);
    label(c,'МЕСТО',194,145,6,ink);
    label(c,'ПОСАДКИ',194,153,6,ink);
    label(c,'СПУСК',91,208,6,ink);
    label(c,'ТЕКУЩЕЕ',195,205,6,ink);
    for(let i=0;i<6;i++) {
      c.save(); c.translate(191,80); c.rotate((-50+i*31)*D2R);
      c.fillStyle=ink; c.fillRect(-.6,-25,1.2,6);
      if(i<5)label(c,String(i),0,-31,6,ink);
      c.restore();
    }
    for(const [x,y,name] of [[51,245,'ВРЕМЯ'],[146,245,'КАБИНА'],[238,245,'СОСТАВ'],[317,282,'ДАВЛЕНИЕ']] as const)
      label(c,name,x,y,6,ink);
    for(const [x,y,r] of [[94,139,60],[50,296,41],[146,296,41],[239,296,41],[317,327,41]]){
      const shade=c.createRadialGradient(x,y,r*.74,x-5,y+4,r*1.35);
      shade.addColorStop(0,'#241905ce');shade.addColorStop(1,'#24190500');
      c.fillStyle=shade;c.fillRect(x-66,y-66,132,132);
    }
    wear(c,376,376);
  });
}

function dial(index:number) {
  return painted(384,384,c=>{
    c.scale(2,2); c.translate(96,96);
    const light='#eee2be',blue='#8cd9e9',orange='#f2ad65';
    circle(c,0,0,96,'#10151b');
    const ticks=(x:number,y:number,r:number,n:number,major:number,start:number,arc:number,labels:string[],color:string)=>{
      for(let i=0;i<=n;i++){
        const a=start+arc*i/n;
        c.save(); c.translate(x,y);c.rotate(a);
        c.fillStyle=color; c.fillRect(-.9,-r,i%major===0?2.3:1,i%major===0?8:4);
        if(i%major===0){
          c.translate(0,16-r);c.rotate(-a);
          label(c,labels[i/major]??'',0,0,r>55?12:9,color);
        }
        c.restore();
      }
    };
    if(!index){
      ticks(0,0,88,60,5,0,tau,['12','1','2','3','4','5','6','7','8','9','10','11'],light);
      ticks(0,32,24,30,5,0,tau,['60','','20','','40'],light);
      ticks(0,-32,24,30,5,0,tau,['60','','20','','40'],light);
    } else {
      const top=[[''],['0','10','20','30','40'],['0','10','20','30','40'],['0','100','200','300','400']][index];
      ticks(0,-5,81,40,10,-1.22,2.44,top,light);
      label(c,['','°C','O₂  %','ТДУ'][index],0,-40,11,light);
      const tank=['0','','150','','300'], two=['0','','1','','2'];
      ticks(-36,29,36,20,5,-2.2,4.4,index===3?tank:index===2?two:['0','','50','','100'],orange);
      ticks(36,29,36,20,5,-2.2,4.4,index===3?tank:two,blue);
      label(c,['','%','CO₂ %','I'][index],-36,43,10,orange);
      label(c,['','атм','ОТС.','II'][index],36,43,9,blue);
    }
    c.strokeStyle='#746e5d'; c.lineWidth=1;
    c.beginPath();c.arc(0,0,92,0,tau);c.stroke();
    c.translate(-96,-96); wear(c,192,192);
  });
}
function annunciator(words:string[][],on:boolean) {
  return painted(384,words.length*70,c=>{
    c.fillStyle='#101616';c.fillRect(0,0,c.canvas.width,c.canvas.height);
    words.forEach((row,j)=>{
      for(let k=0;k<row.length;k++){
        const w=384/row.length;
        const colour=on?(k?'#cd480c':'#fb9f3a'):'#30241e';
        c.fillStyle=colour; c.fillRect(k*w+5,j*70+4,w-10,62);
        label(c,row[k],(k+.5)*w,j*70+37,row[k].length>7?20:25,on?'#371806':'#ac5339');
      }
    });
    wear(c,c.canvas.width,c.canvas.height);
  });
}

// Coloured land and seas from the same baked globe. The graticule belongs to
// the rotating ball; the sight cross on the cover stays fixed.
function navigator(baked:T.Texture) {
  return new T.ShaderMaterial({
    uniforms:{ atlas:{value:baked} },
    vertexShader: /* glsl */ `
      varying vec2 ll;
      varying vec3 n;
      void main(){
        ll=uv;
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 ll;
      varying vec3 n;
      uniform sampler2D atlas;
      void main(){
        vec4 t=texture2D(atlas,ll);
        vec2 f=ll*vec2(36.,18.);
        vec2 d=abs(fract(f+.5)-.5)/max(fwidth(f),vec2(.0001));
        float line=1.-smoothstep(.16,.92,min(d.x,d.y));
        vec3 globe=mix(vec3(.41,.21,.057)+t.rgb*.76,vec3(.18,.39,.40),t.a);
        globe*=1.-line*.69;
        vec3 N=normalize(n);
        globe*=.22+max(dot(N,normalize(vec3(.4,.53,1.))),0.);
        globe+=vec3(.31,.41,.49)*pow(max(0.,dot(N,normalize(vec3(.33,.45,1.)))),42.);
        gl_FragColor=vec4(globe,1.);
        #include <colorspace_fragment>
      }`,
  });
}

// Ball centre is at z=7 mm. In its frame the sub-satellite point faces +Z.
// Put the reticle directly over that pole, just clear of the 51 mm sphere.
export function alignGlobe(rotation:T.Euler, seconds:number) {
  const p=orbit(seconds);
  rotation.set(p.lat*D2R,-Math.PI/2-p.lng*D2R,0,'XYZ');
}

export type PanelHook=(live:T.Group,bank:T.Group,f:Finishes)=>void;
export function instruments(root:T.Group,scene:T.Scene,f:Finishes,baked:T.Texture,hook?:PanelHook,shared=false) {
  const {ivory,black,blue,steel,copper,red,rubber,screw}=f;
  const fixed=group(root,-250,-24,-874);
  fixed.rotation.set(-.08,.41,-.065);
  const live=group(scene);
  live.position.copy(fixed.position); live.rotation.copy(fixed.rotation);
  box(fixed,blue,0,0,-57,389,386,87,19);
  box(fixed,black,0,0,-27,387,383,32,13);
  box(fixed,ivory,0,0,-11,382,383,21,10);
  box(fixed,enamel(0xffffff,.22,.56,plate()),0,0,-4,376,376,9,4);
  for(const [x,y] of [[-173,173],[61,173],[171,173],[-175,-171],[169,-169],[74,-170],[-126,-164],[57,-34],[-170,-35]]){
    screw(fixed,x,y,1,5,x);
  }

  const x=-94, y=49;
  disc(fixed,black,x,y,3,62,6);
  ring(fixed,blue,x,y,8,55,6);
  ring(fixed,copper,x,y,9,51,1.4);
  const ball=part(live,navigator(baked),new T.SphereGeometry(51,96,64),x,y,7);
  for(let i=0;i<4;i++){
    const a=i*tau/4;
    box(fixed,black,x+Math.cos(a)*9,y+Math.sin(a)*9,58.5,i%2?.65:10,i%2?10:.65,.5);
  }
  for(const u of [-1,1]) {
    disc(fixed,black,x+u*57,y-52,5,9,10);
    disc(fixed,steel,x+u*57,y-52,11,7,8);
    screw(fixed,x+u*57,y-52,16,5,u);
  }
  // ПКРС: the lit windows and the moving descent programme index.
  const onLamps:T.MeshStandardMaterial[]=[];
  function lights(px:number,py:number,w:number,h:number,rows:string[][],on=false){
    box(fixed,black,px,py,4,w+9,h+10,10,4);
    const mat=enamel(0xffffff,.05,.39,annunciator(rows,on));
    mat.emissiveMap=mat.map;mat.emissive.setRGB(1,.8,.58);mat.emissiveIntensity=on?.88:.075;
    if(on)onLamps.push(mat);
    box(on?live:fixed,mat,px,py,9,w,h,3,1);
    for(const dx of [-1,1])screw(fixed,px+dx*(w/2+2),py,10,1.7,dx);
  }
  lights(-94,144,113,35,[['I','II','III'],['10','20','30','40','50','60']],true);
  const pointer=box(live,red,-145,132,13,2.5,16,3);
  // Д 481. Re-light command windows one at a time after the engine cuts out.
  // The order is reported. The individual delays and engraving are staged.
  const blinds=[-131.67,-94,-56.33].map(x=>box(live,rubber,x,152.5,11.5,36,15.4,.6));
  const ready=box(live,new T.MeshBasicMaterial({map:painted(512,152,c=>{
    c.fillStyle='#ffad4c';c.fillRect(0,0,512,152);
    label(c,'ПРИГОТОВИТЬСЯ',256,43,42,'#3d1907');
    label(c,'К КАТАПУЛЬТИРОВАНИЮ',256,104,36,'#3d1907');
    wear(c,512,152);
  })}),125,-80,13,83,23,1.2);

  lights(14,148,43,15,[['0','0','1']]);
  lights(125,118,83,103,[['АВТ','РУЧ'],['СПУСК 2'],['ТДУ'],['КОНТРОЛЬ'],['РЕЗЕРВ']]);
  lights(125,44,83,21,[['СПУСК 1']],true);
  lights(125,-19,83,86,[['ОРИЕНТ.'],['ДВИГАТЕЛЬ'],['РАЗДЕЛ.'],['ПЕРЕГРУЗКА']]);
  lights(125,-80,83,20,[['ПОСАДКА']]);
  for(const [px,py,r] of [[3,108,15],[7,10,9]]){
    disc(fixed,steel,px,py,3,r+4,6);
    if(hook)continue;
    disc(fixed,black,px,py,15,r,22,18);
    ring(fixed,blue,px,py,24,r-1,1.3);
    for(let i=0;i<16;i++){
      const a=tau*i/16;
      disc(fixed,blue,px+r*Math.cos(a),py+r*Math.sin(a),18,1.3,14,8);
    }
    box(fixed,ivory,px-3,py+4,26,2,r*.8,1).rotation.z=.63;
  }
  const glass=painted(256,256,c=>{
    const g=c.createLinearGradient(60,4,163,224);
    g.addColorStop(0,'#91c7ef98');g.addColorStop(.31,'#6b9cc432');g.addColorStop(.319,'#78afca00');g.addColorStop(1,'#eb9c6431');
    c.fillStyle=g; c.fillRect(0,0,256,256);
    c.beginPath();c.strokeStyle='#ecf9ff99';c.lineWidth=2;c.arc(128,128,122,3.85,5.58);c.stroke();
  });
  const reflection=new T.MeshBasicMaterial({map:glass,transparent:true,depthWrite:false});
  const hands:T.Group[]=[];
  // Four batches on the long route. The same pivot angles, hub sizes,
  // local depths and bump maps are used for the individually drawn dials.
  const bars=new Map<T.Material,T.InstancedMesh>();
  const pivots:{bar:T.InstancedMesh,slot:number,blade:T.Matrix4,pin:T.Matrix4}[]=[];
  const hubs=shared?new T.InstancedMesh(new T.CylinderGeometry(1,1,1,16).rotateX(Math.PI/2),copper,13):null;
  const transform=new T.Matrix4();
  if(hubs)live.add(hubs);
  const bounds=new T.Sphere(new T.Vector3(-4,-123,15),186);
  for(const [j,[u,v]] of [[-137,-108],[-42,-108],[51,-108],[129,-139]].entries()){
    disc(fixed,black,u,v,5,42,10,72);
    ring(fixed,blue,u,v,12,38,4);
    ring(fixed,steel,u,v,14,35,1.4);
    part(fixed,new T.MeshBasicMaterial({map:dial(j)}),new T.CircleGeometry(35,80),u,v,11);
    part(fixed,reflection,new T.CircleGeometry(35,80),u,v,18);
    const hand=(dx:number,dy:number,h:number,a:number,colour:T.Material,width:number,depth:number)=>{
      const pivot=group(live,u+dx,v+dy,depth);
      if(hubs){
        let bar=bars.get(colour);
        if(!bar){
          bar=new T.InstancedMesh(new T.BoxGeometry(),colour,13);
          bar.boundingSphere=bounds;
          bar.count=0;bars.set(colour,bar);live.add(bar);
        }
        const r=width*1.34;
        pivots.push({bar,slot:bar.count++,blade:new T.Matrix4().makeScale(width,h*1.26,.65).setPosition(0,h*.36,0),
          pin:new T.Matrix4().makeScale(r,r,.7).setPosition(0,0,.6)});
        pivot.matrixAutoUpdate=false;
      }else{
        box(pivot,colour,0,h*.36,0,width,h*1.26,.65);
        disc(pivot,copper,0,0,.6,width*1.34,.7,16);
      }
      pivot.rotation.z=-a;
      hands.push(pivot);pivot.userData.rest=-a;
    };
    if(!j){
      hand(0,0,18,0,ivory,2.2,15);hand(0,0,26,0,ivory,1.6,16);
      hand(0,-12,9,0,red,1,13);hand(0,12,9,0,ivory,1,13);
    } else {
      // Air at 20 °C, 65%, 1 atm. TDU 320 atm, both automatic systems
      // 155 atm (П 449). O₂ and CO₂ are illustrative, within В § 1.
      const angle=(value:number,max:number,arc=4.4)=>(value/max-.5)*arc;
      const automatic=angle(155,300);
      hand(0,2,26,[0,angle(20,40,2.44),angle(21.5,40,2.44),angle(320,400,2.44)][j],ivory,1.4,13);
      hand(-13,-11,12,[0,angle(65,100),angle(.4,2),automatic][j],copper,1,14);
      hand(13,-11,12,[0,angle(1,2),angle(1,2),automatic][j],ivory,1,14);
    }
  }
  if(hubs){
    hubs.count=pivots.length;hubs.boundingSphere=bounds;
    for(const mesh of [hubs,...bars.values()])mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  }
  // Narrow hinged switch bank at the left of the instrument panel.
  const bank=group(fixed,-193,0,-8);bank.rotation.y=.47;
  box(bank,black,-102,5,-18,204,410,50,13);
  const panel=painted(640,1224,c=>{
    c.scale(3,3);
    c.fillStyle='#20231f'; c.fillRect(0,0,214,408);
    for(let i=0;i<4;i++){
      c.fillStyle='#a9a88d';c.fillRect(8,98+i*79,196,1);
      label(c,['СВЯЗЬ','ОСВЕЩЕНИЕ','ВЕНТИЛЯЦИЯ','ОРИЕНТАЦИЯ'][i],112,112+i*79,8,'#eee4cc');
      for(let j=0;j<3;j++) label(c,'ВКЛ',40+64*j,128+i*79,6,'#eee4cc');
    }
    label(c,'ГРОМКОСТЬ',137,29,9,'#f6eacf'); wear(c,214,408);
  });
  box(bank,enamel(0xffffff,0,.58,panel),-103,5,7,205,400,4,2);
  for(let j=0;j<4;j++) for(let k=0;k<3;k++){
    const u=-42-61*k,v=56-j*77;
    disc(bank,blue,u,v,13,12,9,6); disc(bank,copper,u,v,18,8,4);
    if(!hook)disc(bank,steel,u,v+(k===1?-7:6),26,4,26).rotation.x=k===1?.55:-.53;
  }
  if(hook)hook(live,bank,f);
  else {
    disc(bank,rubber,-72,141,22,26,31,24);
    box(bank,ivory,-67,152,38,3,18,1).rotation.z=-.35;
  }
  for(const v of [-153,124])disc(fixed,steel,-193,v,1,7,52).rotation.x=Math.PI/2;
  return (seconds:number,t=126,shake=0,reading?:{lat:number,lng:number,temp:number|null,chatter:number,flex:number})=>{
    alignGlobe(ball.rotation,Math.max(-152,Math.min(3888,seconds)));
    if(reading)ball.rotation.set(reading.lat*D2R,-Math.PI/2-reading.lng*D2R,0,'XYZ');
    for(const [i,mat] of onLamps.entries()) {
      const bright=t>=117&&t<194 && (i===1||t<184||t>=185);
      mat.emissiveIntensity=bright?.88:0;
      mat.color.setScalar(bright?1:.023);
    }
    ready.visible=t>=194&&t<206;
    blinds.forEach((blind,i)=>{blind.visible=t>=185&&t<187-i;});
    hands.forEach((a,j)=>{
      if(j>=4)a.rotation.z=a.userData.rest+(reading?.chatter!==undefined?.079*(j%2?reading.chatter:reading.flex):shake*.046*Math.sin(t*89+j))+
        (j===10?2.44*.8*T.MathUtils.smoothstep(t,180,184):j===11?4.4*155/300*T.MathUtils.smoothstep(t,183.8,184):0);
    });
    if(reading?.temp!=null)hands[4].rotation.z+=(20-reading.temp)/40*2.44;
    const time=(9*60+21)*60+seconds;
    hands[0].rotation.z=-tau*time/43200;
    hands[1].rotation.z=-tau*time/3600;
    hands[2].rotation.z=-tau*Math.floor(seconds*5)/300;
    hands[3].rotation.z=-tau*Math.max(0,14*60+.3+seconds)/3600; // flight minutes from 09:06:59.7
    if(reading)for(let j=0;j<4;j++)hands[j].rotation.z+=.024*reading.chatter;
    if(hubs){
      for(let j=0;j<pivots.length;j++){
        const pivot=hands[j],{bar,slot,blade,pin}=pivots[j];
        pivot.updateMatrix();
        bar.setMatrixAt(slot,transform.multiplyMatrices(pivot.matrix,blade));
        hubs.setMatrixAt(j,transform.multiplyMatrices(pivot.matrix,pin));
      }
      for(const bar of bars.values())bar.instanceMatrix.needsUpdate=true;
      hubs.instanceMatrix.needsUpdate=true;
    }
    pointer.position.x=-148+(t>=184?0:Math.max(0,152+seconds)%3600*108/3600);
  };
}
