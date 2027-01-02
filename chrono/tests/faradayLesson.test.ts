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
