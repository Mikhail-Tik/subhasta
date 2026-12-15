import test from 'node:test';
import assert from 'node:assert/strict';
import {paceAlongLane} from './life.mjs';

test('carriage and pedestrian ease to a stop before the viewer, in either direction',()=>{
  for(const coach of [false,true])for(const direction of [-1,1]){
    const heading=direction>0?0:Math.PI;
    const visitor={x:2,z:0};
    let z=-direction*6,previous=1;
    for(let tick=0;tick<200;tick++){
      const speed=paceAlongLane(2,z,heading,visitor,coach);
      assert.ok(speed>=0&&speed<=previous);
      previous=speed;
      z+=direction*speed*.125*(coach?1.48:1.235);
    }
    assert.ok(previous<.01);
    assert.ok(-z*direction>=(coach?1.38:.73));
    assert.equal(1,paceAlongLane(2,z,heading,{...visitor,x:4},coach));
  }
});
test('no stop for someone behind or in the opposite lane',()=>{
  assert.equal(1,paceAlongLane(1,8,0,{x:1,z:7}));
  assert.equal(1,paceAlongLane(2,8,Math.PI,{x:-2,z:7},true));
  assert.equal(1,paceAlongLane(2,8,Math.PI,null));
});
