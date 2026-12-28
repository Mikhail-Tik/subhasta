import * as T from 'three';
import { Batch } from './work';

// Тула, КБ 424. Коллекция М. Борщёва. Сохранившийся экземпляр
// без ножек. Геометрия в метрах. Чертёж и допущения в istochniki.md.
export function barrel(scene:T.Scene) {
  const item = scene.getObjectByName('samovar');
  if (!(item instanceof T.Mesh)) return;
  const b = new Batch(), brass=0xd2a55f, rim=0xffdb82, patina=0x7b633e, hollow=0x2f1d12;
  function lathe(profile:number[][], color:number, horizontal=false) {
    const surface=new T.LatheGeometry(profile.map(([r,h])=>new T.Vector2(r/1000,h/1000)),48);
    if(horizontal)surface.rotateZ(-Math.PI/2).translate(0,.232,0);
    b.add(surface,color);
  }
  b.box([0,.01,0],[.159,.02,.159],patina);
  b.box([0,.021,0],[.156,.005,.156],brass);
  lathe([[65,23],[66,26],[62,28],[62,51],[66,52],[66,56],[60,58],[38,59],[32,62],[26,73],[22,86],[22,95],[25,109],[31,119],[36,122],[36,126],[29,131],[27,153]],brass);
  for(let i=0;i<24;i++) {
    const a=i*Math.PI/12;
    b.oval([.0617*Math.sin(a),.04,.0617*Math.cos(a)],[.0048,.008,.0014],hollow,[0,a,0]);
    for(const k of [-1,1])
      b.box([.063*Math.sin(a+.13),.04,.063*Math.cos(a+.13)],[.002,.027,.002],rim,[0,a+.13,k*.49]);
  }
  // Рельеф парных обручей уменьшается к торцам бочонка.
  const half=[[85,0],[84,52],[84,55]];
  for(const [x,r] of [[57,84],[91,79],[123,72]]) {
    half.push([r+2,x],[r+3,x+2],[r+2,x+4],[r,x+5],[r-1,x+11],[r+1,x+12],[r+1,x+15],[r-2,x+16]);
  }
  half.push([68,148],[69,150],[68,153],[63,154],[60,151],[0,151]);
  lathe([...half.slice(1).reverse().map(([r,x])=>[r,-x]),...half],brass,true);
  for(const s of [-1,1]){
    b.oval([0,.255,s*.081],[.021,.041,.004],patina);
    b.oval([0,.255,s*.085],[.017,.035,.003],brass);
    for(const q of [-1,1]){
      b.line([[q*.008,.254,s*.086],[q*.012,.258,s*.104],[q*.016,.283,s*.111],[q*.025,.289,s*.111]],.0031,brass,9);
      b.oval([0,.255+q*.024,s*.089],[.002,.002,.002],rim);
    }
    b.oval([0,.289,s*.111],[.031,.004,.006],rim);
  }
  lathe([[51,300],[54,314],[54,317],[45,318],[36,323],[28,330],[24,344],[24,361],[29,362],[29,368],[27,369],[26,373],[32,375],[37,390],[45,396],[45,399],[40,400],[34,395],[28,390],[21,375],[21,365],[0,364]],brass);
  b.stick([0,.364,0],[0,.37,0],.022,hollow,.022,28);
  for(let i=0;i<18;i++){
    const a=i*Math.PI/9;
    b.oval([.035*Math.sin(a),.385,.035*Math.cos(a)],[.0028,.0028,.002],hollow,[-.38,a,0]);
  }
  // Гладкое стебло, крюк у носика, прорезная ромбовидная ветка.
  b.line([[.146,.181,0],[.176,.186,0],[.208,.189,0],[.225,.183,0],[.235,.17,0]],.008,brass);
  b.line([[.23,.178,0],[.242,.18,0],[.245,.186,0]],.002,rim,8);
  b.stick([.192,.164,0],[.192,.21,0],.006,brass,.009,16);
  for(const s of [-1,1]){
    b.line([[.192,.211,0],[.192+s*.009,.226,0],[.192+s*.019,.242,0],[.192+s*.008,.255,0],[.192,.268,0]],.0018,rim,14);
    b.line([[.192,.222,0],[.192,.239,0],[.192+s*.008,.244,0],[.192+s*.015,.24,0]],.0015,brass,9);
  }
  b.oval([.192,.267,0],[.004,.004,.004],rim);
  const g=b.geometry().rotateY(Math.PI-.34);
  g.setAttribute('glow',new T.BufferAttribute(new Float32Array(g.attributes.position.count),1));
  item.geometry.dispose();
  item.geometry=g;
  item.material.roughness=.37;
  item.material.metalness=.5;
}
