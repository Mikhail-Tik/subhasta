import { expect, it, vi } from 'vitest';
import { sequence, showing, waiting } from '../src/mendeleev/playScore';
import { playInput } from '../src/mendeleev/playInput';
import { touch } from '../src/mendeleev/playTouch';
import type { Point } from '../src/mendeleev/playHint';
import { testPlace } from '../src/mendeleev/puzzle';

function withTable(test:(t:ReturnType<typeof table>)=>void){
  const abort=new AbortController();
  try{test(table(abort.signal))}finally{abort.abort();vi.unstubAllGlobals()}
}
function table(signal:AbortSignal){
  const area=Object.assign(new EventTarget(),{clientWidth:1000,clientHeight:500,hasPointerCapture:()=>false});
  const keyboard=new EventTarget();
  vi.stubGlobal('addEventListener',keyboard.addEventListener.bind(keyboard));
  const score=sequence(),{s}=score,t=touch();
  let paused=false;
  const origin:Point=[500,390];
  const slots:Point[]=Array.from({length:7},(_,i)=>[125+125*i,170]);
  const settings={
    signal,targets:()=>s.phase==='try'?[[420,200],[590,290]] as Point[]:[origin,...slots],columns:()=>slots,
    frozen:()=>paused,access:()=>{s.auto=false},
    commit:()=>score.advance(true),replay:score.back,duration:score.duration,
  };
  const control=playInput(area as unknown as HTMLCanvasElement,s,t,settings);
  const pointer=(name:string,[clientX,clientY]:Point)=>area.dispatchEvent(Object.assign(new Event('pointer'+name),{button:0,isPrimary:true,clientX,clientY}));
  const click=(at:Point)=>{pointer('down',at);pointer('up',at)};
  const press=(code:string)=>keyboard.dispatchEvent(Object.assign(new Event('keydown'),{code}));
  return {score,s,t,control,slots,origin,pointer,click,press,pause(v:boolean){paused=v}};
}

it('a miss keeps the same trial, a partial motion and a correction need no restart',()=>{
  withTable(({score,s,t,pointer,click,press,pause,control})=>{
    score.seek(13,'try',1);
    click([40,40]);
    expect([s.phase,s.error]).toEqual(['try',-2]);
    pointer('down',[420,200]);
    pointer('move',[505,245]);
    expect(t.reach).toBeCloseTo(.5);
    expect(control.started()).toBe(true);
    pointer('move',[420,200]);
    expect(t.reach).toBeCloseTo(0);
    pointer('up',[420,200]);
    expect(s.phase).toBe('try');
    pause(true);
    press('Space');click([590,290]);
    expect(s.phase).toBe('try');
    pause(false);
    press('Space');
    expect(s.phase).toBe('show');
    score.tick(showing[13]+.2);
    expect(s.phase).toBe('predict');
    expect(s.auto).toBe(false);
  });
});

it('the live pointer rejects a left-to-right guess and a phosphorus/boron mixup',()=>{
  withTable(({score,s,t,slots,origin,pointer,click})=>{
    score.seek(13,'predict',.5);
    click(slots[1]);
    expect([s.phase,s.error]).toEqual(['predict',1]);
    click(slots[6]);
    expect(s.phase).toBe('pair');
    score.seek(11,'predict',.5);
    pointer('down',origin);
    pointer('move',slots[2]);
    expect(t.row).toBeCloseTo(2);
    pointer('up',slots[2]);
    expect([s.phase,s.error]).toEqual(['predict',2]);
    pointer('down',origin);
    pointer('move',slots[4]);
    expect([t.row,s.hover,t.reach]).toEqual([4,4,1]);
    pointer('up',slots[4]);
    expect(s.phase).toBe('pair');
    expect(s.acted).toBe(true);
  });
});

it('the entire second round accepts keyboard input and waits for both decisions',()=>{
  withTable(({score,s,t,press,control})=>{
    score.back(13);
    const done:string[]=[];
    while(s.phase!=='desk'){
      if(!waiting(s.phase)){
        score.advance();control.reset();continue;
      }
      const before=s.phase;
      score.tick(90);
      expect(s.phase).toBe(before);
      if(s.phase==='predict'){
        const row=Array.from({length:7},(_,i)=>i).find(i=>testPlace(s.order,s.index,i)==='match')!;
        for(let n=0;n<Math.abs(row-3);n++)press(row>3?'ArrowRight':'ArrowLeft');
        expect(t.row).toBe(row);
        done.push(s.sign);
      }
      press('Enter');
      expect(s.phase).not.toBe(before);
      control.reset();
    }
    expect(done).toEqual(['Cl','Mg','P','Si','S','Al']);
  });
});

it('a hand already aligned in the first quarter second catches the metal',()=>{
  withTable(({s,pointer})=>{
    pointer('move',[445,245]);
    expect(s.phase).toBe('land');
  });
});
