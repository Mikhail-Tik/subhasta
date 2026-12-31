import { FIRST } from './elements';
import type { Beat } from './playScore';

export const bench=(i:number):[number,number]=>i===11?[4.07,-9.15]:[2.45,-4.86];
export const testing=(s:Beat)=>s.index>7&&['come','try','show'].includes(s.phase);

/** Indices identify samples. Only the itinerary changes, never their chemistry. */
export const openingOrder:readonly number[]=[0,1,2,3,4,5,6,7,13,8,11,10,12,9];

export function reshuffle(previous:readonly number[],rng=Math.random):readonly number[]{
  const order=[...previous];
  for(let i=13;i>8;i--){
    const j=8+Math.floor(rng()*(i-7));
    [order[i],order[j]]=[order[j],order[i]];
  }
  // Every round opens a real gap. A repeat also starts differently.
  if(order[8]===8||order[8]===previous[8]){
    const j=order.findIndex((v,i)=>i>8&&v!==8&&v!==previous[8]);
    [order[8],order[j]]=[order[j],order[8]];
  }
  return order;
}

export function occupied(order:readonly number[],current:number){
  return order.slice(7,order.indexOf(current)).map(i=>i-7);
}
/** The same information as the marks on the cloth. Neither modern atomic
 * numbers, nor the identity or mass of any future specimen is consulted. */
export function testPlace(order:readonly number[],i:number,row:number){
  const e=FIRST[i],peer=FIRST[row];
  const filled=occupied(order,i);
  if(filled.includes(row))return 'filled';
  if(filled.some(k=>(k-row)*(FIRST[k+7].weight-e.weight)<0))return 'mass';
  if(peer.hydride!==e.hydride)return 'partner';
  if(peer.atomicity!==e.atomicity)return 'count';
  return 'match';
}
