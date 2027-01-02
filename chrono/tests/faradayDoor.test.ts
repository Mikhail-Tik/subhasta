import { expect, test } from 'vitest';
import { doorFor } from '../src/setka/door';
import { node } from '../src/setka/net';
import { SCENES } from '../src/klass/scenes';

test('only the existing induction node can open the new scene ahead of the map update',()=>{
  const n=node('indukciya')!;
  expect(n.scene).toBe('strelka');
  expect(doorFor(n)?.go).toBe('К опыту');
  expect(SCENES[n.scene!]).toMatchObject({touch:true,hash:'strelka',all:true});
  expect(doorFor({...n,id:'other',budet:true})).toBeUndefined();
  expect(doorFor(undefined)).toBeUndefined();
});
