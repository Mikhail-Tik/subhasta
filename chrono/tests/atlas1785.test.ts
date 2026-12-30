import { readFileSync } from 'node:fs';
import { sleeve } from '../src/atlas1785/hands';
import { elbowFold } from '../src/atlas1785/gesture';
import { Mesh,PerspectiveCamera,Scene,Vector3 } from 'three';
import { describe,expect,it } from 'vitest';
import { bend, desk, eastMinutes, ease, eye, flight, framing, H, homeView, onSheet, read, ridge, riverDistance, selo, source, unit, volga, W, water } from '../src/atlas1785/route';

describe('GEO-1 · лист',()=>{
  it('сохраняет пропорции скана с полями и знак у Сарского села',()=>{
    expect(onSheet(W/2,H/2)).toEqual([0,0]);
    expect(selo[0]/unit+W/2).toBeCloseTo(3797);
    expect(selo[1]/unit+H/2).toBeCloseTo(2036);
    expect(onSheet(W,0)[0]).toBeCloseTo(.73);
  });
  it.each([16/9,4/3,390/844])('на экране с отношением %f видны четыре угла листа',aspect=>{
    const v=homeView(aspect), e=eye(v,framing(v,aspect).fit);
    const camera=new PerspectiveCamera(34,aspect,.001,12);
    camera.position.fromArray(e);
    camera.lookAt(v.x,0,v.z);camera.updateMatrixWorld();
    for(const x of [0,W])for(const z of [0,H]){
      const [u,w]=onSheet(x,z), q=new Vector3(u,0,w).project(camera);
      expect(Math.max(Math.abs(q.x),Math.abs(q.y),Math.abs(q.z))).toBeLessThan(1);
    }
  });
  it('на полном обороте взгляд остаётся перед окном даже с края стола',()=>{
    for(const aspect of [16/9,390/844]) for(let i=0;i<120;i++) {
      const v={...desk, yaw:i*Math.PI/60, pitch:.42, distance:2.25,x:.73,z:-.355};
      const [x,h,z]=eye(v,framing(v,aspect).fit);
      expect(z).toBeGreaterThan(-.53);
      expect(Math.abs(x)).toBeLessThan(2.105);
      expect(h).toBeGreaterThan(0);
    }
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

import { A, B, DEG, along, catchment, degrees, frameWidth, gate, half, km, nose, paperKm, petersburg, printed, questions, relief, routeLength, span, stepFor, summit, tver, upstream, xyz } from '../src/atlas1785/questions';

describe('GEO-2 · мерило, нить и две стороны гребня',()=>{
  it('калибрует мерило по оригиналу, независимо от ширины экрана',()=>{
    expect(paperKm([0,0],[frameWidth*unit,0])).toBeCloseTo(141*72.5);
    expect(span).toBeCloseTo(Math.hypot(14355-3686,2195-1924)*141*72.5/16380);
    expect(stepFor(span)).toBeCloseTo(Math.hypot(nose[0]-petersburg[0],nose[1]-petersburg[1]));
  });
  it('сверяет длину дуги гаверсинусом и проверяет обе половины',()=>{
    const h=Math.sin((B[0]-A[0])*DEG/2)**2+Math.cos(A[0]*DEG)*Math.cos(B[0]*DEG)*Math.sin((B[1]-A[1])*DEG/2)**2;
    const independently=12742*Math.atan2(Math.sqrt(h),Math.sqrt(1-h));
    expect(km(A,B)).toBeCloseTo(independently,8);
    expect(km(A,half)).toBeCloseTo(km(half,B),7);
    expect(routeLength(half)).toBeCloseTo(independently,7);
    expect(half[0]).toBeGreaterThan(83);
    for(let i=0;i<=20;i++){
      const p=along(A,B,i/20);
      expect(Math.hypot(...xyz(p))).toBeCloseTo(1);
      expect(km(A,p)).toBeCloseTo(i/20*independently,2);
      expect(routeLength([55+i,60+i])).toBeGreaterThan(independently);
    }
    expect(questions[2].answer()).toBe(printed(independently)+' км');
  });
  it('вода уходит вниз по обе стороны, вершина не назначена ни одной реке',()=>{
    for(const ridge of [-.55,-.2,0,.2,.55]){
      expect(catchment(ridge,ridge)).toEqual('гребень');
      for(const direction of [-1,1]) {
        for(let i=0;i<10;i++) {
          const x=ridge+(direction-ridge)*i/10;
          expect(relief(x,ridge)).toBeGreaterThan(relief(x+(direction-ridge)/10,ridge));
        }
      }
    }
    expect(catchment(.15,0)).toBe('Цна');
    expect(catchment(.15,.35)).toBe('Тверца');
  });
  it('Тверца ведёт от Твери мимо Торжка, к разным стокам',()=>{
    expect(upstream[0]).toEqual([bend[0],-bend[1]]);
    expect(tver[0]/unit+W/2).toBeCloseTo(3625);
    expect(summit[0]/unit+W/2).toBeCloseTo(3670);
    for(let i=1;i<upstream.length;i++)expect(Math.hypot(upstream[i][0]-upstream[i-1][0],upstream[i][1]-upstream[i-1][1])).toBeLessThan(.005);
  });
  it('сначала закрытие, потом подъём, потом выпуск. За преждевременным поворотом барка не уходит',()=>{
    for(let i=0;i<=100;i++){
      const v=gate(i/100);
      if(v.level>0)expect(v.intake).toBe(0);
      if(v.outlet>0)expect(v.level).toBeCloseTo(1);
      if(v.boat>0)expect(v.outlet).toBeCloseTo(1);
    }
    expect(gate(1).boat).toBeCloseTo(1);
  });
  it('проверяет расчётные ответы семи опытов другим способом',()=>{
    expect(questions.length).toBeGreaterThanOrEqual(6);
    expect(questions[0].answer()).toBe(2*72.5+' км');
    expect(questions[1].answer()).toBe(4*25+' км');
    expect(questions[3].answer()).toBe(catchment(-.15,.25));
    expect(questions[4].answer()).toBe((350-200)+' см');
    expect(degrees(3)*4).toBe(180);
    expect(questions[5].answer()).toBe(3*60/4+'° к востоку');
    expect(questions[6].answer()).toBe(printed(Math.acos(.5)/DEG)+'° с. ш.');
  });
});

it('складка рукава сохраняет форму и освещение при движении руки',()=>{
  const cloth=sleeve(new Scene(),0x1f464a);
  const actual=(cloth.children[2] as Mesh).geometry;
  const reference=actual.clone(), pos=reference.getAttribute('position');
  const original=pos.array.slice(), update=elbowFold(actual);
  for(const phase of [0,.76,-.53,1.82,0]){
    update(phase);
    for(let i=0;i<pos.count;i++){
      const u=original[3*i],v=original[3*i+1],w=original[3*i+2];
      const bend=ease((v-.204)/.255);
      const k=1+.17*Math.cos(v*172+Math.atan2(u,w)*1.6+phase)*Math.exp(-((v-.3)**2)/.006);
      pos.setXYZ(i,u*k-.029*bend,v,w*k+.03*bend);
    }
    reference.computeVertexNormals();
    for(const key of ['position','normal']){
      const a=actual.getAttribute(key).array,b=reference.getAttribute(key).array;
      let error=0;
      for(let i=0;i<a.length;i++)error=Math.max(error,Math.abs(a[i]-b[i]));
      expect(error).toBeLessThan(1e-6);
    }
  }
});
