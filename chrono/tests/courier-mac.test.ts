import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { calmRatio } from '../src/field3d/shared/calm';
import { Cadence, maxPixels, openBytes } from '../src/field3d/courier/cadence';
import { alignVertices } from '../src/field3d/courier/safe';

describe('Courier on a dense or fast display', () => {
  it('caps even a 4K TV and a Retina panel', () => {
    for (const [w,h,d] of [[3840,2160,1],[1440,900,2],[2560,1440,2],[1366,768,1]]) {
      const q=calmRatio(w,h,d,maxPixels);
      expect(Math.floor(w*q)*Math.floor(h*q)).toBeLessThanOrEqual(2_500_000);
    }
  });
  it('limits callbacks before the GPU gate and never replays missed frames', () => {
    for (const hz of [30,50,60,75,90,120,144,240]) {
      const clock = new Cadence();
      let frames = 0;
      for (let i=0;i<hz*10;i++) if(clock.accepts(i*1000/hz)) frames++;
      expect(frames).toBe(10*Math.min(hz,60));
      expect(clock.accepts(1e6)).toBe(true);
      expect(clock.accepts(1e6+2)).toBe(false);
    }
  });
  it('refuses to decode a locked stream or an incomplete header', () => {
    expect(()=>openBytes(new Uint8Array([83,66,72,50,170,0]).buffer)).toThrow();
    expect(()=>openBytes(new ArrayBuffer(2))).toThrow();
    const a=new Uint8Array([31,139,8,0]).buffer;
    expect(openBytes(a)).toBe(a);
  });
  it('aligns shared bytes, preserves normalisation and instancing', () => {
    const root = new T.Group(), paint = new T.Uint8BufferAttribute([0,127,255],3,true);
    for(let i=0;i<2;i++){
      const g=new T.InstancedBufferGeometry();
      g.setAttribute('paint',paint);
      g.setAttribute('part',new T.InstancedBufferAttribute(new Uint8Array([3,1]),1,false,2));
      root.add(new T.Mesh(g));
    }
    alignVertices(root);
    const [a,b]=root.children.map(o=>(o as T.Mesh).geometry.attributes);
    expect(a.paint).toBe(b.paint);
    expect(a.paint.getY(0)).toBeCloseTo(127/255);
    expect(a.part).toMatchObject({meshPerAttribute:2});
    expect(a.part.getX(0)).toBe(3);
    expect(a.part.array.BYTES_PER_ELEMENT).toBe(4);
  });
});
