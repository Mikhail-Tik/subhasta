import { expect, it } from 'vitest';
import { arsenic, dragMass, empty, initial, place, propose } from '../src/mendeleev/placement';
import { toLab } from '../src/mendeleev/estimate';

it('leaves the first card empty until a deliberate vertical stroke',()=>{
  expect(dragMass('',0,4)).toBe('');
  expect(dragMass('',-3.99,4)).toBe('');
  expect(dragMass('',4,4)).toBe('65,3');
  expect(dragMass('',-4,4)).toBe('65,1');
  expect(dragMass('68,4700',0,4)).toBe('68,4700');
  expect(dragMass('68.47',-8,4)).toBe('68,27');
  expect(dragMass('69,9',4,4)).toBe('70,0');
});

it('allows a wrong stroke, a correction and the same transfer as typed digits',()=>{
  for(const order of [empty,[...empty].reverse()]){
    let ready=place(initial(),arsenic);
    for(const row of order)ready=place(ready,row);
    expect(ready).toMatchObject({phase:'quiet',ink:'',tried:false});
    const wrong=propose(ready,dragMass('',208,4));
    expect(wrong).toMatchObject({phase:'quiet',ink:'70,4',tried:true});
    const corrected=propose(wrong,dragMass(wrong.ink,-76,4));
    expect(corrected).toEqual(propose(wrong,'68,5'));
    expect(corrected.phase).toBe('estimate');
    expect(toLab('file:///lesson.html',corrected.ink)).toContain('?prognoz=68.5#gallij');
  }
});
