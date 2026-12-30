import { expect, it } from 'vitest';
import { FIRST } from '../src/mendeleev/elements';
import { occupied, openingOrder, reshuffle, testPlace } from '../src/mendeleev/puzzle';
import { sequence } from '../src/mendeleev/playScore';
import { speech } from '../src/mendeleev/playWords';

function* permutations(remaining:readonly number[]):Generator<number[]>{
  if(!remaining.length)yield [];
  for(const i of remaining){
    for(const tail of permutations(remaining.filter(other=>other!==i)))yield [i,...tail];
  }
}

it('all 720 orders can be solved from the first seven and each observation alone',()=>{
  let orders=0,guesses=0,possible=0;
  for(const wave of permutations([8,9,10,11,12,13])){
    const order=[...openingOrder.slice(0,8),...wave];
    const line=sequence(order);
    line.back(wave[0]);
    const placed=new Map<number,number>([[0,23]]);
    let blind=true;
    for(const i of wave){
      if(line.s.index!==i||line.s.phase!=='come')throw Error('Wrong specimen at '+wave);
      line.advance();
      expect(line.s.phase).toBe('try');
      line.advance(true);
      expect(line.s.phase).toBe('show');
      line.advance();
      expect(line.s.phase).toBe('predict');
      const known=FIRST[i];
      const candidates:number[]=[],accepted:number[]=[];
      for(let k=0;k<7;k++){
        // Independently reconstruct a learner's answer, no rowOf or numeric ID.
        const landmark=FIRST[k];
        if(known.hydride===landmark.hydride&&known.atomicity===landmark.atomicity&&
           !placed.has(k)&&[...placed].every(([j,w])=>j<k?w<known.weight:w>known.weight)){
          candidates.push(k);
        }
        if(testPlace(order,i,k)==='match')accepted.push(k);
      }
      expect(candidates).toHaveLength(1);
      expect(accepted).toEqual(candidates);
      expect(occupied(order,i)).toEqual([...placed.keys()]);
      blind=blind&&candidates[0]===placed.size;
      placed.set(candidates[0],known.weight);
      guesses++;
      line.advance(true);line.advance();line.advance();
    }
    expect(line.s.phase).toBe('desk');
    if(wave[0]!==8){
      if(blind)possible++;
    }else if(blind){
      // This is the sole trivial order. It cannot be dealt in the scene.
      expect(wave).toEqual([8,9,10,11,12,13]);
    }
    orders++;
  }
  expect([orders,guesses,possible]).toEqual([720,4320,0]);
});

it('every possible shuffle opens a gap and defeats picking the first empty position',()=>{
  expect(openingOrder.slice(8).map(i=>FIRST[i].sign)).toEqual(['Cl','Mg','P','Si','S','Al']);
  let deals=0;
  // Exhaust the six, five, four, three and two possible Fisher–Yates choices.
  function deal(coins:number[]){
    const n=6-coins.length;
    if(n>1){
      for(let k=0;k<n;k++)deal([...coins,(k+.5)/n]);
      return;
    }
    let pos=0;
    const order=reshuffle(openingOrder,()=>coins[pos++]);
    expect(new Set(order).size).toBe(14);
    expect(order.slice(0,8)).toEqual(openingOrder.slice(0,8));
    expect(order[8]).not.toBe(openingOrder[8]);
    expect(testPlace(order,order[8],1)).not.toBe('match');
    deals++;
  }
  expect(testPlace(openingOrder,openingOrder[8],1)).not.toBe('match');
  deal([]);
  expect(deals).toBe(720);
});

it('mistakes distinguish which partner, how many atoms and mass order',()=>{
  const route=sequence();
  route.seek(11,'predict',1);
  const {s}=route;
  s.error=2;s.sinceError=.06;
  expect(testPlace(s.order,11,s.error)).toBe('partner');
  expect(speech(s)).toContain('справа');
  expect(testPlace(s.order,11,5)).toBe('count');
  expect(testPlace(s.order,11,6)).toBe('filled');
  expect(testPlace(s.order,10,5)).toBe('mass');
  expect(testPlace(s.order,11,4)).toBe('match');
  route.reshuffle();
  const again=s.order;
  route.seek(11,'try',1);
  route.back(6);
  route.seek(11,'predict',1);
  expect(s.order).toEqual(again);
});
