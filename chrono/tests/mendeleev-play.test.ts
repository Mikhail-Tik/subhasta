import { expect, it } from 'vitest';
import { FIRST } from '../src/mendeleev/elements';
import { GRAMS } from '../src/mendeleev/hours';
import { placeOf } from '../src/mendeleev/dream';
import { playView } from '../src/mendeleev/playView';
import { first, sequence, waiting } from '../src/mendeleev/playScore';
import { initial, place, arsenic, empty } from '../src/mendeleev/placement';
import { join } from '../src/mendeleev/guide';

it('a deliberate, long wait at a gesture cannot be confused with a correct answer',()=>{
  const route=sequence();
  let count=0;
  while(route.s.phase!=='desk'){
    if(waiting(route.s.phase)){
      const key=route.s.sign+route.s.phase;
      route.tick(21.99);
      expect(route.s.sign+route.s.phase).toEqual(key);
      route.automate();
      route.tick(.06);
      route.s.auto=false;
      route.tick(7);
      expect(route.s.sign+route.s.phase).toEqual(key);
    }
    route.advance(true);
    expect(++count).toBeLessThan(100);
  }
});

it('pushing in eight directions at every stop cannot take the eye through the desk or objects',()=>{
  const route=sequence();
  const obstacles=FIRST.map(e=>placeOf(e.sign));
  let checks=0;
  // Enclose each specimen, including the shoulders of the three bottles.
  // The addressed movement is the same bounded motion as the pointer or keys.
  const stops=FIRST.map((_,i)=>[i,first(i)] as const);
  for(const [i,start] of [[0,'prelude'] as const,...stops,[13,'desk'] as const]){
    route.back(i,start);
    do{
      const phase=route.s.phase;
      const limit=Number.isFinite(route.duration())?route.duration():.1;
      for(let age=0;age<limit;age+=.08){
        route.seek(i,phase,age);route.s.clock=age;
        for(const aspect of [16/9,4/3,390/844]){
          const base=playView(route.s,aspect,-.018);
          for(let j=0;j<8;j++){
            const v=playView(route.s,aspect,-.018,30*Math.cos(j*Math.PI/4),30*Math.sin(j*Math.PI/4));
            const {x,y,z}=v;
            if(!Number.isFinite(x+y+z+v.yaw+v.pitch+v.fov)||v.fov>=170||v.fov<=1||
              x!==base.x||y!==base.y||z!==base.z||Math.abs(v.yaw-base.yaw)>.0321||Math.abs(v.pitch-base.pitch)>.0203)
              throw Error('off path at '+phase+' '+i);
            if(y<.11||z< -11.7||x< -5.7||Math.hypot(x-4.95,z+9.85)<.95||
              (y<.91&&Math.hypot(x+2.75,z+3.4)<.62)||
              (y<.58&&obstacles.some(b=>Math.hypot(x-b.x,z-b.z)<.42)))
              throw Error('inside the cloth, sleeper, lamp, ink or sample '+JSON.stringify({phase,i,age,x,y,z}));
            checks++;
          }
        }
      }
      if(phase==='prelude'||phase==='desk')break;
      route.advance();
    }while(route.s.index===i&&route.s.phase!=='desk');
  }
  expect(checks).toBeGreaterThan(60000);
});
it('a fresh trial can be reversed without carrying another reaction or line into it',()=>{
  const route=sequence();
  for(let i=0;i<14;i++){
    route.seek(i,'show',1.2);const before={...route.s};
    route.seek(i,'show',4.5);route.seek(i,'show',1.2);
    expect(route.s).toEqual(before);
    if(i===7||i===0)expect(route.s.sample).toBeCloseTo(2.11);
    expect(join(i)).toEqual(['LiCl','BeCl₂','BCl₃','CH₄','NH₃','H₂O','HF','NaCl','MgCl₂','AlCl₃','SiH₄','PH₃','H₂S','HCl'][i]);
  }
  expect(GRAMS.Al).toBeGreaterThan(GRAMS.S);
  expect(FIRST[9].weight).toBeLessThan(FIRST[12].weight);
  expect([GRAMS.N,GRAMS.O,GRAMS.Cl]).toEqual([undefined,undefined,undefined]);
});
it('two holes appear only on the evidence of AsH₃, either can be filled or emptied first',()=>{
  const a=initial();
  expect(a.as).toBe(2);
  for(const row of [1,2,3]){
    const retry=place(a,row);
    expect(retry.phase).toBe('move');
    expect(retry.note.length).toBeGreaterThan(10);
    const b=place(retry,arsenic);
    expect(b.phase).toBe('blank');expect(b.as).toBe(4);
    for(const [first,last] of [empty,empty.slice().reverse()]){
      const one=place(b,first);
      expect(place(one,first).blanks).toEqual([]);
      expect(place(one,2,true).phase).toBe('move');
      expect(place(one,last).phase).toBe('quiet');
      expect(b.blanks).toEqual([]);
    }
  }
});

it('the hand can be ready before the later meshes arrive, and truncation fails explicitly',async()=>{
  const {opening,firstBytes}=await import('../src/mendeleev/load');
  const {readFileSync}=await import('node:fs');
  const bytes=readFileSync('src/mendeleev/things.bin');
  let deliver!:()=>void;
  const stream=new ReadableStream<Uint8Array>({
    start(c){c.enqueue(bytes.subarray(0,firstBytes));deliver=()=>{c.enqueue(bytes.subarray(firstBytes));c.close()}}
  });
  const openingBatch=await opening(undefined,async()=>new Response(stream));
  expect(openingBatch.first.map(p=>p.item)).toEqual(['Li','Li','Na','Na']);
  expect(firstBytes).toBeLessThan(bytes.length/5);
  deliver();
  const after=await openingBatch.later();
  expect(after.map(v=>v.item)).toEqual(['Be','B','C','ember','F','Mg','Al','Si','P','S']);
  expect(after.every(p=>p.geometry.index!.count>0)).toBe(true);
  const broken=await opening(undefined,async()=>new Response(Uint8Array.from(bytes.subarray(0,firstBytes+10)).buffer));
  await expect(broken.later()).rejects.toThrow('Повреждён');
});
