import { expect, it, vi } from 'vitest';
import * as T from 'three';
import { FIRST } from '../src/mendeleev/elements';
import { placeOf } from '../src/mendeleev/dream';
import { longer } from '../src/mendeleev/hand';
import { playInput } from '../src/mendeleev/playInput';
import { sequence } from '../src/mendeleev/playScore';
import { touch } from '../src/mendeleev/playTouch';
import { playView, upright } from '../src/mendeleev/playView';
import type { Point } from '../src/mendeleev/playHint';

const PHONES=[390/664,390/844,360/640,412/915];

it('on an upright phone all seven families stand inside the frame',()=>{
  const {s,seek}=sequence();
  for(const aspect of PHONES){
    expect(upright(aspect)).toBe(1);
    for(const [n,phase] of [[7,'place'],[13,'predict'],[9,'predict']] as const){
      seek(n,phase,1);
      const look=playView(s,aspect,0);
      const camera=new T.PerspectiveCamera(look.fov,aspect,.06,60);
      camera.position.set(look.x,look.y,look.z);camera.rotation.set(look.pitch,look.yaw,look.roll,'YXZ');camera.updateMatrixWorld();
      for(const e of FIRST){
        const p=placeOf(e.sign).project(camera);
        expect(Math.abs(p.x),`${e.sign} ${aspect}`).toBeLessThan(.93);
        expect(Math.abs(p.y)).toBeLessThan(.8);
      }
    }
  }
  expect(upright(16/9)).toBe(0);
});

it('the open end of the sleeve goes on far beyond the arm, with no gap',()=>{
  const tube=longer(new T.CylinderGeometry(.06,.06,.44,24,3,true).translate(0,.22,0));
  tube.computeBoundingBox();
  expect(tube.boundingBox!.max.y).toBeGreaterThan(1.4);
  const index=Array.from(tube.index!.array),edges=new Map<string,number>();
  for(let i=0;i<index.length;i+=3)for(let j=0;j<3;j++){
    const at=[index[i+j]!,index[i+(j+1)%3]!].map(v=>[0,1,2].map(k=>Math.round(1e4*tube.attributes.position!.array[v*3+k]!)+0).join()).sort().join('|');
    edges.set(at,(edges.get(at)??0)+1);
  }
  const open=[...edges].filter(([,n])=>n===1).map(([k])=>Number(k.split(',')[1]));
  expect(open.every(y=>y<100||y>14000)).toBe(true);
});

it('whatever a child does first with a finger, the metal is caught',()=>{
  const w=390,h=664,abort=new AbortController();
  vi.stubGlobal('addEventListener',()=>{});
  const first:Point[][]=[[[165,275]],[[260,365]],[[60,500]],[[273,500],[210,500],[150,500]],[[165,275],[175,320]],[[240,400],[190,330],[150,290]]];
  for(const path of first){
    const area=Object.assign(new EventTarget(),{clientWidth:w,clientHeight:h,hasPointerCapture:()=>true});
    const score=sequence(),{s}=score;
    playInput(area as unknown as HTMLCanvasElement,s,touch(),{signal:abort.signal,targets:()=>[[165,275],[260,370]] as Point[],columns:()=>[],
      frozen:()=>false,access:()=>{},commit:()=>score.advance(true),replay:score.back,duration:score.duration});
    const send=(name:string,[clientX,clientY]:Point)=>area.dispatchEvent(Object.assign(new Event('pointer'+name),{button:0,isPrimary:true,clientX,clientY}));
    send('down',path[0]!);for(const at of path.slice(1))send('move',at);send('up',path.at(-1)!);
    expect(s.phase,JSON.stringify(path)).toBe('land');
  }
  abort.abort();vi.unstubAllGlobals();
});
