import {describe,it,expect} from 'vitest';
import {Color,Vector3} from 'three';
import {hairLine} from '../src/field3d/room/figure';
import {Batch} from '../src/field3d/room/confluence/batch';
import {wetLocks} from '../src/field3d/room/confluence/parting';

describe('Крещение Руси · встреча на берегу',()=>{
  it.each([1,2,3] as const)('пробор %i, один сустав на прядях и на коже',cut=>{
    const b=new Batch();
    b.neck=new Vector3(8.61,.37,5.45);
    b.sway=[1,1,.67];
    b.fabric=1;
    wetLocks(b,{jaw:.81,nose:.66,brow:1,long:1},hairLine('short',7,{fringe:.84}),
      new Color(0x966340),new Color(0xe5b591),cut);
    const g=b.geometry();
    const {joint,atlas,rest,position}=g.attributes;
    expect(g.index!.count/3).toBeLessThan(10500);
    expect(position!.count).toBeGreaterThan(1000);
    let distance=0;
    for(let i=0;i<position!.count;i++){
      const e=new Vector3().fromBufferAttribute(joint!,i).distanceTo(b.neck);
      distance=Math.max(e,distance,Math.abs(atlas!.getZ(i)+11),
        Math.abs(rest!.getY(i)-position!.getY(i)-1.585));
    }
    expect(distance).toBeLessThan(1e-6);
    g.dispose();
  });
});
