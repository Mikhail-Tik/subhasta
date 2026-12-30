import { readFileSync } from 'node:fs';
import { describe,expect,it } from 'vitest';
import { bend, desk, eastMinutes, eye, flight, H, onSheet, read, ridge, riverDistance, selo, source, unit, volga, W, water } from '../src/atlas1785/route';

describe('GEO-1 · лист',()=>{
  it('сохраняет пропорции скана с полями и знак у Сарского села',()=>{
    expect(onSheet(W/2,H/2)).toEqual([0,0]);
    expect(selo[0]/unit+W/2).toBeCloseTo(3797);
    expect(selo[1]/unit+H/2).toBeCloseTo(2036);
    expect(onSheet(W,0)[0]).toBeCloseTo(.73);
  });
  it.each([0,1,2])('полоса %i цела, шесть оттисков с припуском под фильтрацию',row=>{
    const buf=readFileSync('src/atlas1785/plate-'+row+'.bin');
    const data=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);let pos=0;
    for(let j=0;j<6;j++){
      const bytes=data.getUint32(pos,true);pos+=4;
      expect(new TextDecoder().decode(buf.subarray(pos+8,pos+12))).toBe('WEBP');
      expect(data.getUint32(pos+4,true)+8).toBe(bytes);
      pos+=bytes;
    }
    expect(pos).toBe(buf.length);
  });
  it('попадает в середины всех отрезков верхней Волги, в стороне промахивается',()=>{
    for(let i=1;i<volga.length;i++){
      const [x,z]=volga[i], [a,b]=volga[i-1];
      expect(riverDistance((x+a)/2,(z+b)/2)).toBeLessThan(1e-8);
      expect(Math.hypot(x-a,z-b)).toBeLessThan(.005);
    }
    expect(riverDistance(...selo)).toBeGreaterThan(.03);
    expect(riverDistance(...bend)).toBe(0);
  });
  it('восточный ход через 180° для местного среднего солнечного времени',()=>{
    expect(eastMinutes(0,15)).toBe(60);
    expect(eastMinutes(30.4,-169.65)).toBeCloseTo(639.8);
    expect(eastMinutes(170,-170)).toBe(80);
    expect(eastMinutes(180,-180)).toBe(0);
  });
  it.each([desk,read,source,ridge])('одна кривая от $distance м в долину и назад, даже после разворота',view=>{
    const home=eye(view,1.13);
    expect(flight(view,1.13,0,1).position).toEqual(home);
    let last=home;
    for(let n=1;n<=500;n++){
      const f=flight(view,1.13,n/500,.2);
      expect(f.position[1]).toBeGreaterThan(water);
      expect(Math.hypot(...f.position.map((x,i)=>x-last[i]))).toBeLessThan(.026);
      expect(f.position).toEqual(flight(view,1.13,n/500,-.35).position);
      last=f.position;
    }
    expect(last).toEqual([bend[0],water+.00037,bend[1]]);
    expect(flight(view,1.13,0,1).glance).toBe(0);
  });
});
