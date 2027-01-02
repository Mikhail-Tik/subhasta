import { describe, expect, it } from 'vitest';
import * as T from 'three';
import { barrel, duration, reportAt, shotAt, shotSound, strikeAt } from '../src/field3d/courier/flintMotion';
import { exhibition } from '../src/field3d/courier/flintScene';
import { SHAPES_FIELD1812 } from '../src/field3d/room/shapes/field1812';

describe('Гонец · ружьё в лагере', () => {
  it('замок срабатывает прежде вспышки у дула, отдача затухает, замок остаётся спущенным', () => {
    const start=shotAt(0), spark=shotAt(strikeAt), flash=shotAt(reportAt), kick=shotAt(reportAt+.09);
    expect(start.pan+start.blast+start.recoil).toBe(0);
    expect(spark.cock).toBeLessThan(start.cock);
    expect(spark.pan).toBeGreaterThan(spark.blast);
    expect(spark.blast).toBe(0);
    expect(flash.blast).toBeGreaterThan(flash.pan);
    expect(flash.steel).toBeLessThan(spark.steel);
    expect(kick.recoil).toBeGreaterThan(.8);
    expect(kick.raise).toBeGreaterThan(0);
    const end=shotAt(duration);
    expect(end.pan+end.blast+end.raise+end.recoil).toBe(0);
    expect(end.cock).toBe(flash.cock);
    expect(shotAt(0)).toEqual(start);
  });

  it('звук воспроизводим, тишина до удара и в конце, нет перегрузки', () => {
    const rate=44100, a=shotSound(rate), b=shotSound(rate);
    expect(a.every((v,i)=>v===b[i] && Number.isFinite(v) && Math.abs(v)<=.55)).toBe(true);
    expect(a.slice(0,Math.ceil(strikeAt*rate)).every(v=>v===0)).toBe(true);
    expect(a.slice(-64).every(v=>v===0)).toBe(true);
    expect(a.slice(reportAt*rate,(reportAt+.05)*rate).some(v=>Math.abs(v)>.46)).toBe(true);
  });

  it('габариты совпадают с ружьём у костра, возврат к моменту выстрела восстанавливает позу', () => {
    const gallery=exhibition();
    const ground=SHAPES_FIELD1812['field-musket'](0);
    ground.computeBoundingBox();
    const span=ground.boundingBox!.getSize(new T.Vector3()).x;
    const gpu = gallery.scene;
    const world = () => {
      gpu.updateMatrixWorld(true);
      return gpu.children[0].children[0].children[0];
    };
    const shape = world();
    expect(new T.Box3().setFromObject(shape).getSize(new T.Vector3()).x).toBeCloseTo(span,2);
    expect(barrel).toBeCloseTo(1.142,3);
    const at=(time:number)=>{
      gallery.pose(time,.4,.2,.3);
      const values=world().children.flatMap(o=>o.matrixWorld.toArray());
      expect(values.every(Number.isFinite)).toBe(true);
      return values;
    };
    const saved = at(reportAt+.03);
    expect(at(duration)).not.toEqual(saved);
    expect(at(reportAt+.03)).toEqual(saved);
    let triangles=0;
    gpu.traverse(o=>{
      if(!(o instanceof T.Mesh))return;
      const g=o.geometry;
      triangles+=(g.index?.count??g.attributes.position.count)/3*(g.instanceCount??1);
    });
    expect(triangles).toBeLessThan(700_000);
    gallery.dispose();
    ground.dispose();
  });
});
