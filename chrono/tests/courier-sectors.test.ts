import * as T from 'three';
import { describe, expect, it } from 'vitest';
import { sectors } from '../src/field3d/courier/sectors';
import { land } from '../src/field3d/courier/land';
import { morning } from '../src/field3d/courier/air';

describe('G-13 · road edges', () => {
  it('uses the full extent of a triangle and restores the original view on rewind', () => {
    const cam=new T.OrthographicCamera(-1,1,1,-1,.01,100), pyramid=new T.Frustum();
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([
      .9,0,-2, 4,1,-2, 4,-1,-2,
      -4,0,-2, -3,0,-2, -4,.2,-2,
    ],3));
    const show=sectors(g,1);
    function sample(x:number){
      cam.position.x=x;
      cam.updateMatrixWorld();
      pyramid.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
      return show(pyramid)?Array.from(g.index!.array.slice(0,g.drawRange.count)):[];
    }
    expect(sample(0)).toEqual([0,1,2]);
    expect(sample(12)).toEqual([]);
    expect(sample(-3.1)).toEqual([3,4,5]);
    expect(sample(0)).toEqual([0,1,2]);
  });
  it('pairs every interior edge where the lane meets the coarse hillside', () => {
    const field=land(morning({value:0}),{});
    const strip=field.children[1] as T.Mesh;
    for(const tier of ['near','far']){
      const indices=strip.userData[tier].array as Uint16Array;
      const edges=new Set<number>();
      for(let i=0;i<indices.length;i++){
        const a=indices[i], b=indices[i%3===2?i-2:i+1];
        if(!edges.delete(b*65536+a))edges.add(a*65536+b);
      }
      const n=strip.geometry.attributes.position.count;
      for(const k of edges){
        const a=Math.floor(k/65536), b=k%65536;
        expect(a<81&&b<81 || a>=n-81&&b>=n-81
          || a%81===0&&b%81===0 || a%81===80&&b%81===80).toBe(true);
      }
    }
  });
});
