import { expect, it } from 'vitest';
import { CylinderGeometry, Mesh, PerspectiveCamera, SkinnedMesh, Vector3 as V } from 'three';
import { grip } from '../src/newton/grip';
import { duration, initial } from '../src/newton/journey';
import { lighting } from '../src/newton/light';
import { returnTime } from '../src/newton/path';

const arm=grip(lighting()),{pivot,fruit}=arm;
const hand=pivot.getObjectByProperty('type','SkinnedMesh') as SkinnedMesh;
const fingers=hand.skeleton.bones.filter((_,i)=>i%3===1);
const views=[390/844,4/3,16/9];
function frame(){
  pivot.updateMatrixWorld(true);fruit.updateMatrixWorld(true);
  return [fruit,...hand.skeleton.bones].flatMap(x=>x.matrixWorld.toArray());
}

it('ловля начинается у горизонта, поворот смещает яблоко ровно на заданную долю кадра',()=>{
  const u=initial();u.stage='catch';
  for(const aspect of views){
    const cam=new PerspectiveCamera(49,aspect,.01,6);
    arm.receive(u,aspect);
    const p=fruit.position.clone().project(cam);
    expect(.5+p.x/2).toBeCloseTo(.53);
    expect(.5-p.y/2).toBeCloseTo(.39);
    arm.receive(u,aspect,.21,-.13);
    const q=fruit.position.clone().project(cam);
    expect((q.x-p.x)/2).toBeCloseTo(.21);
    expect((q.y-p.y)/2).toBeCloseTo(-.13);
  }
});

it('на касании и на подлёте к станции яблоко и все суставы продолжают движение без скачка',()=>{
  const u=initial();u.t=96;
  for(const aspect of views){
    u.stage='catch';u.age=returnTime;u.armed=true;arm.receive(u,aspect);
    const impact=frame();
    u.stage='caught';u.age=0;u.armed=false;arm.receive(u,aspect);
    expect(frame()).toEqual(impact);
    u.age=duration(u);arm.receive(u,aspect);
    const rest=frame();
    u.stage='station';u.age=0;arm.atStation(u,aspect);
    frame().forEach((v,i)=>expect(v).toBeCloseTo(rest[i],10));
  }
});

it('пальцы смыкаются по очереди, перемотка возвращает тот же хват',()=>{
  const u=initial();u.stage='caught';
  function curl(age:number){
    u.age=age;u.t=107+age;arm.receive(u,16/9);
    return fingers.map(b=>b.rotation.y);
  }
  const open=curl(0),closed=curl(.75);
  expect(open).toHaveLength(5);
  const times=open.map((v,i)=>{
    for(let n=0;n<=75;n++)if((curl(n/100)[i]-v)/(closed[i]-v)>.5)return n;
    throw Error('Палец остался раскрытым');
  });
  expect(new Set(times).size).toBe(5);
  curl(.28);const hold=frame();
  u.stage='drift';u.age=3;arm.atStation(u,16/9);
  u.stage='caught';curl(.28);
  expect(frame()).toEqual(hold);
});

it('на станции пальцы раскрываются, затем меняют позу вокруг неподвижного яблока',()=>{
  const u=initial();u.stage='drift';u.drift=0;
  function release(age:number){
    u.age=age;u.t=144+age;arm.atStation(u,16/9);
    return fingers.map(b=>b.rotation.y);
  }
  const closed=release(0),point=fruit.position.clone();
  const open=release(.9),loose=release(3.7);
  expect(fruit.position.distanceTo(point)).toBeLessThan(1e-9);
  expect(pivot.position.distanceTo(point)).toBeGreaterThan(.1);
  open.forEach((y,i)=>{
    expect(Math.abs(y-closed[i])).toBeGreaterThan(.04);
    expect(Math.abs(y-loose[i])).toBeGreaterThan(.005);
  });
});

it('при промахе яблоко обходит раскрытую кисть, при хвате остаётся у пальцев',()=>{
  const u=initial(),p=new V();
  function distance(){
    pivot.updateMatrixWorld(true);hand.skeleton.update();
    let min=Infinity;
    for(let i=0;i<hand.geometry.attributes.position.count;i+=19){
      hand.getVertexPosition(i,p).applyMatrix4(hand.matrixWorld);
      min=Math.min(min,p.distanceToSquared(fruit.position));
    }
    return Math.sqrt(min);
  }
  for(const stage of ['catch','caught','drift'] as const)for(let i=0;i<=32;i++){
    u.stage=stage;u.age=(stage==='catch'?returnTime-.5:0)+i/30;u.t=76+u.age;
    if(stage==='drift'){u.drift=.76;arm.atStation(u,16/9);}
    else arm.receive(u,16/9);
    // The apple has a dimpled base and a radius close to 40 mm.
    const gap=distance();
    expect(gap).toBeGreaterThan(.035);
    if(stage==='caught')expect(gap).toBeLessThan(.042);
    if(stage==='catch'&&u.age>returnTime+.05)expect(gap).toBeGreaterThan(.042);
  }
  u.stage='lost';arm.receive(u,16/9);
  expect(fruit.visible||pivot.visible).toBe(false);
});

it('в течение всей ловли не виден срез рукава',()=>{
  const u=initial(),p=new V();
  const sleeve=hand.children.find(x=>x instanceof Mesh&&x.geometry instanceof CylinderGeometry) as Mesh;
  const vertices=sleeve.geometry.attributes.position,edge:V[]=[];
  for(let i=0;i<vertices.count;i++)if(vertices.getY(i)<-.269)edge.push(new V().fromBufferAttribute(vertices,i));
  expect(edge.length).toBeGreaterThan(30);
  for(const aspect of views){
    const cam=new PerspectiveCamera(49,aspect,.01,6);
    for(const stage of ['catch','caught'] as const){
      u.stage=stage;
      for(let i=0;i<=duration(u)*30;i++){
        u.age=i/30;u.t=108+u.age;arm.receive(u,aspect);pivot.updateMatrixWorld(true);
        for(const v of edge){
          p.copy(v).applyMatrix4(sleeve.matrixWorld);
          if(p.z>=-cam.near)continue;
          p.project(cam);
          if(Math.max(Math.abs(p.x),Math.abs(p.y))<1.01)throw Error('Рукав '+[aspect,stage,u.age,p.x,p.y]);
        }
      }
    }
  }
});
