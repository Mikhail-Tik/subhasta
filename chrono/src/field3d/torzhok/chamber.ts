import { register } from './register';
import type { Reaction } from './news';
import type { Walker } from './people';
import * as T from 'three';
import type { Wardrobe } from '../courier/skins';
import { person } from '../courier/portrait';
import { dice, type Air } from '../courier/air';
import { lamplight } from './cloth';
import { follow } from './meet';
import { steam } from './steam';
import { Batch } from './work';
import { ease, openingOnExit } from './route';

// The leaf on the wall is a prop. Only the heading is set in type. The
// broken rows of ink are not a facsimile or an invented quotation.
function notice(parent:T.Group) {
  const canvas=document.createElement('canvas');
  canvas.width=384;canvas.height=528;
  const g=canvas.getContext('2d')!, rand=dice(515);
  g.fillStyle='#e6d7aa';g.fillRect(0,0,384,528);
  g.strokeStyle=g.fillStyle='#5b412b';
  g.strokeRect(14,14,356,500);g.strokeRect(18,18,348,492);
  g.font='28px Georgia,serif';g.textAlign='center';
  g.fillText('ПРАВИЛА',192,68);
  g.font='18px Georgia,serif';g.fillText('почтовой гоньбы',192,94);
  for(let i=0;i<26;i++){
    let x=42+(i%5===0?27:0);
    const limit=i%5===4?206+rand()*110:342;
    while(x<limit){
      const w=2+rand()*20;
      g.fillRect(x,123+i*14,Math.min(w,limit-x),2+3*rand());x+=w+3;
    }
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sheet=new T.Mesh(new T.PlaneGeometry(.419,.586),new T.MeshStandardMaterial({map,roughness:.98}));
  sheet.rotation.set(.021,Math.PI/2,-.036,'YXZ');
  sheet.position.set(-3.513,1.847,-6.521);
  parent.add(sheet);
}

function clock(parent:T.Group) {
  const b=new Batch(), black=0x2a1b14, oak=0x6a4027, gold=0xb08442;
  const group=new T.Group();parent.add(group);
  group.position.set(-3.49,2.157,-8.731);group.rotation.y=Math.PI/2;
  b.box([0,-.319,0],[.432,1.109,.147],black);
  b.box([0,-.359,.083],[.341,.872,.023],0x271f17);
  for(const side of [-1,1]) b.stick([.19*side,-.83,.09],[.19*side,.161,.09],.026,oak);
  for(const y of [.223,.191,-.841,-.866,-.27]) b.box([0,y,.026],[.506,.021,.216],oak);
  b.add(new T.CylinderGeometry(.181,.181,.03,42),0xd2bb8b,[0,0,.119],[Math.PI/2,0,0]);
  b.add(new T.TorusGeometry(.186,.012,8,52),gold,[0,0,.141]);
  for(let i=0;i<60;i++){
    const a=i*Math.PI/30;
    b.box([.145*Math.sin(a),.145*Math.cos(a),.144],[i%5?.002:.009,i%5?.009:.033,.007],black,[0,0,-a]);
  }
  b.stick([0,0,.151],[-.071,-.059,.151],.009,black,.005);
  b.stick([0,0,.158],[.116,.055,.158],.005,black,.002);
  b.oval([0,0,.163],[.017,.017,.007],gold);
  b.finish(group,undefined,false);
  const pendulum=new Batch();
  pendulum.stick([0,0,0],[0,-.416,0],.006,gold);
  pendulum.oval([0,-.422,0],[.066,.066,.016],gold);
  const tick=pendulum.finish(group,undefined,false);
  tick.position.set(0,-.221,.12);
  return tick;
}

export function chamber(root:T.Group,assets:Wardrobe,air:Air,scene:T.Scene,master:Walker) {
  const room=new T.Group(), hall=new T.Group(), rnd=dice(97);
  room.name='Torzhok • контора';
  root.add(room,hall);
  const wood=new Batch(true), oak=0x805039, black=0x39231b;
  const detail=new Batch(), gold=new Batch(), entry=new Batch(true);
  const timber=new T.MeshStandardMaterial({vertexColors:true,map:assets.maps.bark,normalMap:assets.maps['bark-NR'],normalScale:new T.Vector2(.29,.29),roughness:.87,color:new T.Color(1.5,1.54,1.63)});
  // The porch and vestibule are a narrow shared shell at the transition.
  // The visitor can see the same flame in the open doorway from both sides.
  for(let i=0;i<10;i++){
    const z=-5.24-i*.163;
    entry.box([.09,.322,z],[1.021,.044,.159],i%3?0x836450:0x70503e);
    if(i>3) entry.box([.662,1.456,z],[.033,2.221,.155],i%2?oak:0x664433);
  }
  for(const x of [-.364,.565]){
    entry.box([x,1.316,-5.751],[.063,2.058,.609],oak);
    entry.stick([x,.33,-5.94],[x,2.44,-5.94],.061,black);
  }
  entry.box([.1,2.242,-5.687],[.954,.167,.61],0x624229);
  for(const h of [.57,2.09])entry.box([.53,h,-6.234],[.049,.077,.822],black);
  for(let i=0;i<6;i++)entry.box([.04,2.314+i*.034,-6.244],[1.14,.052,.153],oak);
  entry.add(new T.TorusGeometry(.074,.012,7,20),0xad8146,[.5,1.161,-6.472],[0,Math.PI/2,0]);
  entry.finish(hall,timber,false);
  const oakDoor=new Batch(true);
  for(let i=0;i<7;i++)oakDoor.box([-.066-i*.128,1.301,0],[.126,1.98,.073],i%3?0x754431:0x674032);
  for(const y of [.578,2.042])oakDoor.box([-.456,y,-.047],[.867,.086,.031],black);
  oakDoor.add(new T.TorusGeometry(.056,.008,7,20),0x915a2a,[-.784,1.203,-.069]);
  const door=oakDoor.finish(hall,timber,false);
  door.position.set(.564,0,-5.636);
  // Wall crowns on the inside and the unfinished ends at the door.
  for(let i=0;i<13;i++){
    const y=.414+i*.196;
    const c=[0x6b4027,0x684730,0x714932,0x76513b][i%4];
    wood.stick([-3.702,y,-11.36],[-3.702,y,-5.806],.12,c,.119,14);
    for(const [x1,x2] of [[-3.7,-2.64],[-1.74,-.45],[.65,1.64],[2.57,3.64]])
      wood.stick([x1,y,-5.714],[x2,y,-5.714],.112,c,.12,14);
    wood.stick([-3.62,y-.083,-11.36],[-3.62,y-.088,-5.806],.024,0x302117);
  }
  // Keep the grain and index order of the continuous inner wall on
  // both sides of the transition. Only these crowns extend into the hall.
  const crowns=wood.indexCount;
  for(const z of [-6.07,-7.95,-9.75,-10.9]){
    wood.box([0,2.649,z],[7.26,.224,.178],0x553525);
    wood.stick([-3.592,2.02,z],[-3.013,2.68,z],.064,oak);
  }
  // Window jambs, sill, narrow homespun curtains and the red blossoms.
  for(const x of [-2.2,2.1]){
    for(const s of [-1,1]){
      wood.box([x+s*.449,1.665,-5.83],[.105,1.24,.127],0xad8857);
      for(let j=0;j<11;j++){
        const u=x+s*(.349+.017*j);
        detail.line([[u,2.256,-5.948],[u+s*.019,1.863,-5.948+.015*Math.cos(j)],[u+s*.093,1.547,-5.983],[u,1.245,-5.966]],.015,j%3?0xb4916d:0x816343,8);
      }
    }
    wood.box([x,1.198,-5.911],[1.213,.081,.327],0xa8815c);
    wood.box([x,2.214,-5.876],[1.102,.066,.183],0x755034);
    for(let i=0;i<28;i++){
      const a=x-.24+.487*rnd(),h=1.477+.31*rnd();
      detail.stick([x,1.308,-5.966],[a,h,-5.961],.0025,0x434725);
      detail.oval([a,h,-5.993],[.035,.014,.022],i%5?0x435629:0xab3828,[0,0,1.4*rnd()-.7]);
    }
  }
  // Extend the desk with two leaves, preserving the book, candlesticks,
  // packet and travel warrant exactly at their F-45 picking coordinates.
  for(const s of [-1,1]){
    const z=-7.5+s*.527;
    wood.box([-1.3,1.044,z],[1.565,.067,.261],oak);
    for(const h of [1.048,1.015]) wood.box([-1.319,h,z+s*.143],[1.577,.019,.019],0x8d5d37);
    wood.box([-1.3,.954,z],[1.445,.142,.034],0x4d3120);
    for(const x of [-1.913,-.687]) {
      wood.stick([x,.32,z],[x,1.009,z],.049,0x4a2e22,.054,14);
      for(const y of [.372,.789,.862])wood.oval([x,y,z],[.064,.045,.064],0x624223);
    }
  }
  // Inkwell, sand shaker, quill, sealing wax and a spare folded blotter.
  for(const [x,z] of [[-1.704,-7.921],[-1.865,-7.943]]){
    detail.stick([x,1.082,z],[x,1.153,z],.045,0x222924,.05,10);
    gold.stick([x,1.15,z],[x,1.172,z],.041,0xad884a,.032,14);
    detail.stick([x,1.171,z],[x,1.175,z],.024,0x190f0b);
  }
  const quill=new Batch();
  quill.stick([-1.704,1.166,-7.921],[-1.659,1.434,-8.084],.0035,0xbb905d,.0017);
  for(let i=0;i<32;i++) {
    const t=i/32,x=-1.69+.032*t,y=1.257+.169*t,z=-7.975-.107*t;
    for(const s of [-1,1])quill.stick([x,y,z],[x+.008,y+.021,z+s*.024*Math.sin(Math.PI*t)],.0031,0xd8c097,.0011,4);
  }
  const write=register(room,scene,master,quill.finish(room,undefined,false));
  detail.stick([-1.821,1.089,-7.24],[-1.713,1.089,-7.176],.008,0x973726);
  for(let i=0;i<5;i++) detail.box([-1.575,1.083+i*.0019,-7.082],[.308,.0018,.202],i%2?0xdbb77e:0xe1c99f,[0,i*.024-.155,0]);
  for(let i=0;i<9;i++) detail.box([-1.477-.024*i,1.092,-7.067],[.001,.001,.07+.056*rnd()],0x78543e,[0,-.05,0]);
  // Corner stove door, banked coals, firewood and tiled belt.
  for(const z of [-10.766,-10.094]) detail.box([-1.79,1.086,z],[.065,.557,.047],0x3a251c);
  for(const y of [.826,1.342]) detail.box([-1.79,y,-10.43],[.069,.054,.731],0x33271f);
  for(let j=0;j<13;j++){
    const y=.397+Math.floor(j/5)*.133,z=-10.87+(j%5)*.184;
    wood.stick([-1.866,y,z],[-1.344-.16*rnd(),y+.01,z],.078,oak,.071);
  }
  for(let i=0;i<11;i++) {
    const x=-3.523+.152*i;
    detail.box([x,1.879,-9.435],[.144,.14,.023],0xcebf95);
    detail.box([x,1.88,-9.42],[.074,.074,.012],i%2?0x556e6f:0x626f58,[0,0,.785]);
  }
  const ember=new Batch();
  for(let j=0;j<19;j++) ember.oval([-1.787,.886+.04*rnd(),-10.13-.596*rnd()],[.018,.013+.043*rnd(),.039],j%2?0xa8310d:0xfa7126);
  ember.finish(room,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(4.2,2.4,1.2)}),false);
  // Deeper frames and a carved border round the four existing prints.
  for(let i=0;i<4;i++){
    const z=-7.5+(i-1.5)*.42;
    for(const sign of [-1,1]){
      wood.box([-3.554,1.733+sign*.15,z],[.048,.021,.37],black);
      wood.box([-3.554,1.733,z+.171*sign],[.048,.305,.023],black);
      gold.box([-3.531,1.733+.135*sign,z],[.008,.004,.337],0xb8873d);
    }
    for(let j=0;j<9;j++){
      const a=z-.133+.032*j;
      detail.stick([-3.551,1.711,a],[-3.551,1.755+.097*rnd(),a],.0031,0x856644,.0016,3);
    }
  }
  // Light falling across the traveller and the ring on the wall.
  const visitor=person(assets,5,'cap',0x5b4330,0x3e3431);
  lamplight(visitor);
  visitor.man.name='torzhok-traveller';
  visitor.man.position.set(2.14,.35,-7.385);
  visitor.man.rotation.y=-1.98;
  room.add(visitor.man);
  notice(room);
  engravings(room);
  const tick=clock(room);
  const lining=wood.finish(hall,timber,false);
  detail.finish(room,undefined,false);
  gold.finish(room,new T.MeshStandardMaterial({vertexColors:true,metalness:.56,roughness:.46}),false);
  const vapour=steam(room,air,false);
  vapour.position.set(-1.05,1.438,-10.95);
  const point=new T.Vector3(),emberColor=new T.Color(0xff7126);
  return (t:number,c:number,eye:T.Vector3,lamps:T.PointLight[],out:number,reaction:Reaction)=>{
    write(out,reaction);
    const k=ease(48.67,54.81,t);
    room.visible=t>=48.5;
    hall.visible=t>=9;
    lining.visible=room.visible||out>64&&out<68;
    lining.geometry.setDrawRange(0,room.visible?Infinity:crowns);
    // The latch releases after the first yard frame. Finish the inward
    // swing before the approaching eye reaches the arc of the handle.
    door.rotation.y=-1.62*(out>64?openingOnExit(out):1-ease(53.11,55.07,t));
    tick.rotation.z=.185*Math.sin(c*Math.PI);
    follow(visitor,eye,.09,.31,c);
    visitor.turn('spine',.09+.017*Math.sin(c*1.69),.107);
    visitor.turn('upperR',-.62,0,-.41);
    visitor.turn('armR',-1.053,.83);
    visitor.turn('upperL',-.23,0,.32);
    visitor.turn('armL',-1.61,-.6);
    const candle=lamps[2], honey=1+.048*Math.sin(9*c)+.026*Math.sin(16*c+.45);
    // A constant light list. At the door the same two sources that lit the
    // windows outside are progressively screened by the porch and shutters.
    lamps[0].intensity=8*(1-.96*k);
    lamps[1].intensity=5.2-4.32*k-3.86*(1-k)*ease(64,65,out)*(1-ease(68,71,out));
    lamps[1].distance=6.7;
    candle.position.set(.08-1.15*ease(27,42,t),1.76,-6.5).lerp(point.set(-1.357,1.496,-7.77),k);
    candle.position.x-=.121*(ease(56.65,57.66,out)-ease(58.986,59.53,out));
    candle.intensity=(12-8.63*ease(26,43,t)-2.04*k)*honey;
    lamps[3].position.set(-4.86,2.93,1.65).lerp(point.set(-.76,1.49,-10.55),k);
    lamps[3].intensity=3.08-1.70*k;
    lamps[3].color.set(0xb2c7e5).lerp(emberColor,k);
    const draught=ease(65.53,66.97,out)-ease(68.44,70.13,out);
    lamps[3].position.lerp(point.set(.06,1.978,-5.418),draught);
    lamps[3].intensity+=draught*1.71;
    lamps[4].position.set(-.51,1.86,-2.33).lerp(point.set(-2.61,2.023,-6.06),k);
    lamps[4].intensity=3.75-1.88*k;
  };
}

// Beham, 1969.278.1–4, Cleveland Museum of Art, CC0. Keep the little
// silhouettes for offline use if the four local plates cannot be decoded.
let plates: HTMLImageElement[]=[];
export async function loadPrints() {
  const urls=import.meta.glob<string>('./beham*.jpg',{query:'?url&no-inline',import:'default',eager:true});
  const images=await Promise.all(Object.keys(urls).sort().map(async id=>{
    const img=new Image();
    img.src=urls[id];
    try {await img.decode();return img;} catch {return null;}
  }));
  if(images.length===4&&images.every(img=>img!==null))plates=images;
}
function engravings(parent:T.Group){
  const sheet=document.createElement('canvas');
  sheet.width=2048;sheet.height=404;
  const g=sheet.getContext('2d')!,rand=dice(334);
  g.scale(2,2);
  for(let j=0;j<4;j++) {
    g.save();g.translate(j*256,0);
    g.fillStyle='#c0a169';g.fillRect(0,0,256,202);
    g.fillStyle='#e1c892';g.fillRect(9,9,238,184);
    g.strokeStyle='#724a2c';g.strokeRect(14,14,228,174);
    if(plates[j]){
      const plate=plates[j], h=204*plate.naturalHeight/plate.naturalWidth;
      // Keep the four museum impressions in sequence. Compress their tonal
      // range into brown ink and paper, with a second family of fine cuts
      // only where the original has heavy shadow.
      g.fillStyle='#edd39b';g.fillRect(12,11,232,180);
      const top=Math.round(90-h/2);
      g.drawImage(plate,26,top,204,h);
      const pixels=g.getImageData(j*512+52,top*2,408,Math.round(2*h));
      const image=pixels.data;
      for(let k=0;k<image.length;k+=4){
        const x=(k/4)%408,y=Math.floor(k/1632);
        const tone=(image[k]+2*image[k+1]+image[k+2])/1020;
        const hatch=.105*Math.sin(.73*x+1.149*y)+.072*Math.sin(.884*x-.873*y);
        const ink=T.MathUtils.clamp((.779-tone+hatch)*2.36,.006,1);
        image[k]=239-169*ink;image[k+1]=214-168*ink;image[k+2]=162-133*ink;
      }
      g.putImageData(pixels,j*512+52,top*2);
      g.strokeStyle='#9c7645';g.lineWidth=.8;g.strokeRect(24,top-2,208,h+4);
      g.strokeStyle='#684129';g.strokeRect(17,16,222,169);
      g.font='italic 12px Georgia,serif';g.textAlign='center';g.fillStyle='#60341e';
      g.fillText(['I.','II.','III.','IV.'][j],128,177);
      for(let i=0;i<166;i++){
        g.fillStyle='rgba(118,75,29,.09)';g.beginPath();
        g.arc(10+237*rand(),10+181*rand(),rand()**3*1.93,0,2*Math.PI);g.fill();
      }
      g.restore();
      continue;
    }
    g.beginPath();g.rect(20,23,216,125);g.clip();
    g.lineWidth=.72;
    g.fillStyle='#957249';
    g.fillRect(20,133,214,16);
    for(let i=0;i<140;i++){
      const x=18+rand()*218,y=23+rand()*128;
      g.beginPath();g.moveTo(x,y);g.lineTo(x+rand()*23,y-3);g.stroke();
    }
    g.fillStyle='#795134';
    const x=j%2===0?64:197;
    g.fillRect(x-3,35,6,98);
    for(let i=0;i<43;i++) {
      const tx=x+rand()*98-49, ty=rand()*51+24;
      g.beginPath();g.moveTo(x,112);g.lineTo(tx,ty);g.stroke();
      g.beginPath();g.ellipse(tx,ty,rand()*13+4,rand()*9+4,.19,0,Math.PI*2);g.stroke();
    }
    const figures=[[125,172,209],[73,121,152],[134],[89,137,168,212]][j];
    for(let i=0;i<figures.length;i++){
      const x=figures[i], kneel=(j===3&&i===0)||j===2;
      const y=kneel?89:52+i*5;
      g.fillStyle=i%2?'#704729':'#523522';
      g.beginPath();g.arc(x,y,7,0,Math.PI*2);g.fill();
      g.beginPath();g.moveTo(x-8,y+7);g.lineTo(x+9,y+7);
      g.lineTo(x+18,123);g.lineTo(x-19,122);g.fill();
      g.fillRect(x-7,115,6,22);g.fillRect(x+4,115,6,22);
      g.lineWidth=4;
      g.beginPath();g.moveTo(x-22,y+12);g.lineTo(x,y+17);g.lineTo(x+23,y+(kneel?-17:37));g.stroke();
    }
    g.restore();
    g.fillStyle='#67432b';
    for(const y of [161,170])for(let k=0;k<25;k++)g.fillRect(j*256+43+k*7,y,3+rand()*3,1+rand()*3);
  }
  const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
  const mat=new T.MeshStandardMaterial({map:tex,roughness:.92,emissiveMap:tex,emissive:new T.Color(.213,.161,.099)});
  for(let i=0;i<4;i++){
    const g=new T.PlaneGeometry(.292,.223);
    const u=g.attributes.uv;
    for(let k=0;k<u.count;k++)u.setX(k,(i+u.getX(k))*.25);
    const o=new T.Mesh(g,mat);
    o.position.set(-3.535,1.733,-7.5-(i-1.5)*.42);
    o.rotation.y=Math.PI/2;
    parent.add(o);
  }
}
