import { describe,it,expect } from 'vitest';
import * as T from 'three';
import { position,roadPlace,route } from '../src/field3d/courier/waybill';
import { Guide } from '../src/field3d/courier/guide';
import { Journey } from '../src/field3d/courier/journey';
import { course } from '../src/field3d/courier/course';
import { needsTrunk,woodland } from '../src/field3d/courier/land';
import { centre,spur } from '../src/field3d/courier/way';
import { model } from '../src/field3d/courier/pouchModel';

describe('Сумка и дорога',()=>{
  it('узнаёт место и меняет поручение только после вручения',()=>{
    const g=new Guide(new Journey(course()));
    expect(position(g).next).toContain('правее');
    expect(roadPlace(g)).toBe('Под Бородином');
    const stops=new Set<number>();
    for(let i=0;i<3300&&!g.ended;i++){
      g.advance(.1);
      const {near,next}=position(g);
      expect(route[near].source).toContain('с. ');
      stops.add(near);
      if(near===1&&!g.ahead)expect(roadPlace(g)).not.toBe('Пригорок');
      if(g.offering)expect(next).not.toContain('Пакет передан');
    }
    expect(g.ended).toBe(true);
    expect([...stops]).toEqual([0,1,2,3,4]);
    expect(position(g).next).toContain('Пакет передан');
  });
  it('показывает один и тот же пакет при извлечении и возврате',()=>{
    const m=model({hide:new T.Texture(),'hide-NR':new T.Texture()});
    const at=(t:number)=>{
      m.pose(t,.21,-.23);m.root.updateMatrixWorld();
      return m.fold.matrixWorld.toArray();
    };
    const inside=at(1),shown=at(2);
    expect(m.root.children[0].visible).toBe(false);
    expect(inside).not.toEqual(shown);
    expect(at(1)).toEqual(inside);
    expect(m.root.children[0].visible).toBe(true);
    let count=0;
    m.root.traverse(o=>{
      if(o instanceof T.Mesh) {
        count+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;
        o.geometry.computeBoundingSphere();
        expect(o.geometry.boundingSphere.radius).toBeGreaterThan(0);
      }
    });
    expect(count).toBeLessThan(85000);
  });
  it('у всех ближних крон на обеих дорогах есть объёмный ствол, в том числе вдали от лагеря',()=>{
    let added=0;
    for(const {x,z} of woodland){
      if(x<0||x>290)continue;
      // Include the interval in which the flat trunk has already faded.
      const d=z-centre(x);
      if(Math.abs(d-2)>38&&(x>202||Math.abs(d-spur(x))>38))continue;
      expect(needsTrunk(x,z)).toBe(true);
      if(Math.hypot(x-9,z+11)>=62)added++;
    }
    expect(added).toBeGreaterThan(0);
  });
});
