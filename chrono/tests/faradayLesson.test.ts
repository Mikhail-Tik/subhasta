import { expect, test } from 'vitest';
import { Lesson } from '../src/faraday/lesson';

function settle(l:Lesson){
  for(let i=0;i<1200 && l.busy;i++) l.tick(1/60);
  expect(l.busy).toBe(false);
}
function slide(l:Lesson,to:number) {
  const dx=(to-l.stroke)/65;
  for(let i=0;i<65;i++){l.move(dx);l.tick(1/60);}
}
function turn() {
  const l=new Lesson();
  slide(l,120);
  expect(l.lab.needle.angle).toBeGreaterThan(.5);
  l.tick(.8);
  slide(l,0);
  expect(l.stage).toBe('mark');
  l.action();
  expect(l.busy).toBe(false);
  l.choose(1); l.action();
  for(let i=0;i<61;i++) l.tick(1/60);
  expect(l.roll).toBeGreaterThan(1);
  expect(l.stroke).toBeLessThan(0);
  settle(l);
  slide(l,120);
  expect(l.lab.needle.angle).toBeLessThan(-.5);
  expect(l.mark).toBe(1);
  slide(l,0);
  expect(l.stage).toBe('single');
  return l;
}
function pass(l:Lesson){
  l.action();
  let peak=0;
  for(let i=0;i<500 && l.busy;i++){
    l.tick(1/60);
    peak=Math.min(peak,l.lab.needle.angle);
  }
  return peak;
}
test('the glass preserves a wrong prediction and the measured first peak',()=>{
  const l=turn();
  const resistance=l.lab.coil.resistance;
  const a=pass(l);
  expect(a).toBeCloseTo(-.53,2);
  expect(l.reference).toBeCloseTo(a,6);
  l.action();
  expect(l.lab.coil.resistance).toBe(resistance);
  expect(pass(l)).toBeCloseTo(2*a,6);
  expect(l.reference).toBeCloseTo(a,6);
  expect(l.stage).toBe('hold');
});

function wheel(){
  const l=turn();
  pass(l); l.action(); pass(l);
  slide(l,121); slide(l,0);
  l.action(); settle(l);
  expect(l.cranking).toBe(true);
  const peaks=[0,0];
  for(let i=0;i<180;i++){
    l.spin(Math.PI/80); l.tick(1/60);
    peaks[0]=Math.min(peaks[0],l.lab.needle.angle);
    peaks[1]=Math.max(peaks[1],l.lab.needle.angle);
  }
  expect(l.spun).toBe(true);
  expect(peaks[0]).toBeLessThan(-.5);
  expect(peaks[1]).toBeGreaterThan(.5);
  return l;
}
test('hand power, both signs, no residual current when released',()=>{
  const l=wheel();
  l.tick(.75);
  expect(l.lab.needle.angle).toBe(0);
  expect(l.lab.current).toBe(0);
});

function predict(marks:(-1|0|1)[]) {
  const l=wheel();
  l.action(); settle(l);
  for(const [i,m] of marks.entries()){
    expect(l.stage).toBe('predict');
    expect(l.question).toBe(i);
    expect(l.stroke).toBe(108);
    l.action();
    expect(l.busy).toBe(false);
    l.choose(m); l.action();
    let moved=false;
    for(let j=0;j<480 && l.stage==='check';j++){
      l.tick(1/60);
      if(i===2){
        if(l.cart>30) moved=true;
        expect(l.lab.current).toBeCloseTo(0,8);
        expect(l.lab.needle.angle).toBeCloseTo(0,8);
      }
    }
    if(i===2) expect(moved).toBe(true);
    settle(l);
  }
  return l;
}
test('stop, withdrawal with south inside, rigid cart, actual scores',()=>{
  expect(predict([0,1,0]).hits).toBe(3);
  expect(predict([0,-1,0]).hits).toBe(2);
  expect(predict([1,0,-1]).hits).toBe(0);
});
test('one completion only, even after more free play',()=>{
  const l=predict([0,-1,0]);
  expect(l.completion(157.62)).toEqual({v:1,id:'strelka',done:true,sec:158,data:{prognoz:2,iz:3}});
  slide(l,0);
  expect(l.lab.needle.angle).toBeGreaterThan(.05);
  expect(l.completion(189)).toBeUndefined();
});

test('free exploration can resume at the crank and between predictions',()=>{
  const l=wheel();
  l.returnMagnet(); settle(l);
  expect(l.stage).toBe('hold');
  slide(l,140);
  expect(l.lab.needle.angle).toBeLessThan(-.5);
  l.action(); settle(l);
  expect(l.cranking).toBe(true);
  l.action(); settle(l);
  expect(l.stage).toBe('predict');
  slide(l,0); l.choose(0); settle(l);
  expect(l.mark).toBe(0);
  expect(l.stroke).toBe(108);
  l.action(); settle(l);
  expect(l.hits).toBe(1);
  expect(l.completion(200)).toBeUndefined();
});

test('dial sensitivity at the same spot, without changing the current law',()=>{
  function swing(speed:number){
    const l=new Lesson();
    for(let i=0;i<6000/speed;i++){l.move(speed/60);l.tick(1/60);}
    return l.lab.needle.angle;
  }
  expect(swing(55)).toBeCloseTo(.35,1);
  expect(swing(110)).toBeCloseTo(.69,2);
  expect(swing(220)).toBeCloseTo(1.32,2);
});

test('a smooth partial return counts from the real turning point',()=>{
  const l=turn();
  pass(l); l.action(); pass(l);
  slide(l,148); slide(l,110);
  l.action();
  expect(l.stage).toBe('hold');
  slide(l,75);
  l.action(); settle(l);
  expect(l.cranking).toBe(true);
});
