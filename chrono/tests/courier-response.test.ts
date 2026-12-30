import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { modelBytes } from '../src/field3d/courier/cadence';

it('reads a model response once, with or without HTTP content decoding', async()=>{
  const glb=new Uint8Array([103,108,84,70,2,0,0,0]);
  expect(await modelBytes(glb.buffer)).toBe(glb.buffer);
  expect(new Uint8Array(await modelBytes(new Uint8Array(gzipSync(glb)).buffer))).toEqual(glb);
  await expect(modelBytes(new Uint8Array([83,66,72,50,1]).buffer)).rejects.toThrow();
  await expect(modelBytes(new Uint8Array(7).buffer)).rejects.toThrow();
});
