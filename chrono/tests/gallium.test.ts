import { describe, expect, it } from 'vitest';
import sheet from '../briefs/himiya-gallij/shag-1/list.json';
import { angle, apex, contrast, incidence, indexOfGlass, lines, melting, refract, violet, warmth, wavelength } from '../src/gallium/physics';

describe('SCI-4 · спектроскоп', () => {
  it('NIST Strong Lines, Air. Пересчёт из ангстремов без округления перед призмой', () => {
    const air = {
      gallium: [4172.042, 4032.984], zinc: [4680.1359, 4722.1569, 4810.5321, 6362.3458],
      copper: [5105.54, 5153.24, 5218.20, 5700.24, 5782.13], sodium: [5889.950, 5895.924],
    };
    for (const key of Object.keys(air) as (keyof typeof air)[]) {
      expect(lines[key]).toHaveLength(air[key].length);
      lines[key].forEach(([nm], i) => expect(nm * 10).toBeCloseTo(air[key][i]!, 6));
    }
  });
  it('два преломления, шкала нелинейна, поворот обратим', () => {
    expect(apex).toBeCloseTo(Math.PI / 3);
    expect(indexOfGlass(587.56)).toBeCloseTo(1.72828, 4);
    for (const nm of [390, 403, violet, 530, 635, 690]) {
      const { inside, exit } = refract(nm);
      expect(Math.sin(incidence) / Math.sin(inside)).toBeCloseTo(indexOfGlass(nm), 8);
      expect(Math.sin(exit) / Math.sin(apex - inside)).toBeCloseTo(indexOfGlass(nm), 8);
      expect(wavelength(angle(nm))).toBeCloseTo(nm, 3);
    }
    expect(refract(530).exit).toBeCloseTo(incidence, 8);
    expect(angle(430) - angle(420)).toBeGreaterThan(angle(630) - angle(620));
  });
  it('в рассеянном свете слабый след проявляется при наведении, узкой щели и адаптации', () => {
    expect(contrast(417, .12, 4)).toBeGreaterThan(.99);
    for (const x of [contrast(481, .12, 5), contrast(417, 1, 5), contrast(417, .1, 0)]) expect(x).toBe(0);
  });
});

describe('SCI-4 · ладонь', () => {
  it('сначала нагрев, затем фазовый переход, затем жидкий металл нагревается дальше', () => {
    expect(warmth(0)).toEqual({ degrees: 21, liquid: 0 });
    expect(warmth(1).degrees).toBeLessThan(melting);
    expect(warmth(5).degrees).toBeCloseTo(melting);
    expect(warmth(5).liquid).toBeGreaterThan(0);
    expect(warmth(5).liquid).toBeLessThan(1);
    expect(warmth(12).liquid).toBe(1);
    expect(warmth(12).degrees).toBeGreaterThan(melting);
    expect(warmth(12).degrees).toBeLessThan(33);
    expect(warmth(5, 35).liquid).toBeGreaterThan(warmth(5).liquid);
    expect(warmth(100, 29.7).liquid).toBe(0);
  });
});

describe('SCI-4 · лист для передачи в раздел «Химия»', () => {
  it('доля по формуле и школьным атомным массам, до десятых процента', () => {
    expect(sheet.formula).toBe('Ga2O3');
    expect(sheet.given).toEqual({ Ga: 70, O: 16 });
    const ga = 2 * sheet.given.Ga, total = ga + 3 * sheet.given.O;
    expect(sheet.answer).toBe(Math.round(1000 * ga / total) / 10);
    expect(sheet.unit).toBe('%');
  });
  it('для Ga, Z = 31, конфигурация [Ar] 3d¹⁰ 4s² 4p¹ (RSC, Fact box)', () => {
    const shells = [2, 8, 18, 3];
    expect(shells.reduce((a, b) => a + b)).toBe(31);
    const outer = shells[shells.length - 1]!;
    expect(sheet.table).toEqual({ period: shells.length, group: 10 + outer, outer });
  });
});

import { aperture, identify, position, shadeAt } from '../src/gallium/light';

describe('SCI-5 · одна и та же щель', () => {
  it('у всех изображений общая ширина, а деления проходят в порядке длин волн', () => {
    expect(aperture(.8)).toBeGreaterThan(aperture(.1));
    const all = Object.values(lines).flat().map(([nm]) => nm).sort((a,b) => a-b);
    for(let i=1;i<all.length;i++) expect(position(all[i])).toBeGreaterThan(position(all[i-1]));
    expect(identify('zinc','sodium')).toBe(false);
    expect(identify('zinc','zinc')).toBe(true);
    expect(identify('sodium','sodium')).toBe(true);
  });
  it('трафарет закрывает цинк, пропускает обе линии галлия при разных наводках', () => {
    for(const target of [480,417.2,404])for(const slit of [.1,.65,1]){
      const mask=(nm:number)=>shadeAt(nm,target,1280*.845/.142,aperture(slit)*2+13);
      for(const [nm] of lines.zinc)expect(mask(nm)).toBe(true);
      for(const [nm] of lines.gallium)expect(mask(nm)).toBe(false);
    }
  });
});

import { density, predictedReading, trials } from '../src/gallium/evidence';

describe('SCI-5 · гидростатические весы',()=>{
  it('проверка по вытесненному объёму, мг/мм³ и г/см³ дают одно число',()=>{
    for(const trial of trials){
      const rho=density(trial.air,trial.submerged);
      expect(rho).toBeCloseTo((trial.air/1000)/(trial.volume/1000),8);
      expect(predictedReading(trial.air,rho)).toBeCloseTo(trial.submerged,8);
      expect(trial.air).toBeGreaterThan(trial.submerged);
      expect(density(trial.air,trial.submerged-1)).toBeLessThan(rho);
    }
    expect(density(64,50.38)).toBeCloseTo(4.7,1);
    expect(density(580,482.27)).toBeCloseTo((5.90+5.97)/2,3);
    expect(()=>density(64,64)).toThrow();
  });
});

import { chemical, correct, exercises, questions } from '../src/gallium/questions';

describe('SCI-5 · контрольные вычисления на листе и во вкладке',()=>{
  it('соответствие листу, разность длин волн, баланс зарядов и единицы',()=>{
    const check:Record<string,number>={
      light:6e-7/4e-7,doublet:Math.round(5895.924-5889.95)/10,
      oxide:6/2,balance:Math.round(10*(.064/.01362))/10,hand:(330-Math.round(melting*10))/10,
      mass:Math.round((1-48/188)*1000)/10,period:sheet.table.period,group:sheet.table.group,outer:31-28
    };
    expect(Object.keys(questions).sort()).toEqual(Object.keys(check).sort());
    for(const [id,q] of Object.entries(questions)){
      expect(q.answer()).toBeCloseTo(check[id],8);
      expect(correct(q,String(check[id]).replace('.',','))).toBe(true);
      expect(correct(q,String(check[id]+1))).toBe(false);
      expect(correct(q,'')).toBe(false);
    }
    expect(exercises.map(k=>questions[k].answer())).toEqual([sheet.answer,4,13,3]);
    expect(correct(questions.mass,'74,5 %')).toBe(true);
    const exact=100*(1-3*15.999/(2*69.723+3*15.999));
    expect(exact.toFixed(1)).toBe('74.4');
    for(const value of ['74,4 %',exact.toFixed(1)])expect(correct(questions.mass,value)).toBe(true);
    for(const value of ['74,3','74,6','74,4abc'])expect(correct(questions.mass,value)).toBe(false);
    expect(chemical('Ga2O3')&&chemical('Ga₂O₃')).toBe(true);
    for(const wrong of ['Ga3O2','GA2O3','GaO','Га2О3'])expect(chemical(wrong)).toBe(false);
  });
});

import { explain, type Context } from '../src/gallium/explain';
import { opticalState } from '../src/gallium/light';

describe('SCI-5 · «Что я вижу»',()=>{
  const start:Context={view:'desk',optic:opticalState(),sample:'zinc',dark:false,found:false,second:false,stage:'pick',heat:0,skin:33};
  it('у каждого этапа своя короткая вкладка с двумя указателями и источником',()=>{
    const cases:Context[]=[start,{...start,dark:true},{...start,view:'article'},{...start,view:'palm'},{...start,view:'palm',heat:1}];
    for(const stage of ['pick','air','water','lens','join','cooled','secondAir','secondWater'])cases.push({...start,view:'balance',stage});
    for(const stage of ['write','quiz','done'])cases.push({...start,view:'pen',stage});
    for(const lesson of ['lamp','spark','salt','match','search'] as const)cases.push({...start,view:'eye',optic:{...start.optic,lesson}});
    for(const i of [0,1,2,3])cases.push({...start,view:'eye',sample:'ore',optic:{...start.optic,lesson:'search',stencil:Math.min(i,1)},found:i>1,second:i>2});
    for(const s of cases){
      const {lines,targets,ref,why,lesson}=explain(s);
      expect(lines.length).toBeGreaterThanOrEqual(3);
      expect(lines.length).toBeLessThanOrEqual(5);
      expect(targets).toHaveLength(2);
      for(const text of [ref,why,lesson])expect(text.length).toBeGreaterThan(30);
    }
    expect(new Set(cases.map(s=>explain(s).lines[0])).size).toBeGreaterThan(15);
  });
});

import { visibleMarks } from '../src/gallium/light';

it('SCI-5 · стрелки идут к видимым полоскам при неполном перекрытии и ко второй фиолетовой',()=>{
  for(const [w,h] of [[390,844],[1280,720],[1920,1080]]){
    const mode=opticalState();
    mode.stencil=.51;
    expect(visibleMarks(w,h,480,'ore',mode,false)[0]).toBeGreaterThan(.02*Math.min(w*.476,h*.88));
    mode.stencil=1;
    const [violet]=visibleMarks(w,h,480,'ore',mode,false);
    expect(violet/w).toBeCloseTo(-.28255,3);
    mode.stencil=0;
    const [first,second]=visibleMarks(w,h,417.2042,'ore',mode,true);
    expect(first).toBeCloseTo(0,5);
    expect(second).toBeLessThan(first);
  }
});

import { sight } from '../src/gallium/sight';
it('SCI-6 · напор во все стороны при каждом положении руки и объектива',()=>{
  // Only two movable cameras. The ocular and four paper/instrument
  // views do not move the viewer, even when turning the telescope.
  let clearance=Infinity;
  for(const palm of [false,true])for(const aspect of [.3,.462,1,16/9,3.9])
    for(const zoom of [0,.4,1,200])for(let i=0;i<120;i++)for(const speed of [.15,1,1000]){
      const angle=i*Math.PI/60;
      for(const t of [0,1.5,3,5,8.4,10,11.5,22]){
        const p=sight(palm,speed*Math.cos(angle),speed*Math.sin(angle),aspect,zoom,t);
        // Include the entire measured wobble/lift of the camera target.
        const x=(palm?.004:.055)+p.distance*Math.cos(p.elevation)*Math.abs(Math.sin(p.yaw));
        const y=(palm?.078:.087)+p.distance*Math.sin(p.elevation);
        const z=(palm?.317:.034)+p.distance*Math.cos(p.elevation)*Math.cos(p.yaw);
        // Room window x=-.93, wall x=1, back pane z=1.07. Desk z<=.52.
        // Above the raised hand and in front of the telescope and lamp.
        clearance=Math.min(clearance,.918-x,1.065-z-(palm?.026:0),y-(palm?.202:.265),z-(palm?.36:.7),1.34-y);
        if(!Number.isFinite(p.fov)||p.fov<=0||p.fov>=150)throw Error('lens');
      }
    }
  expect(clearance).toBeGreaterThan(.025);
});

import { Quaternion, Vector3 } from 'three';
import { between, blinks, presence, span, type Pose } from '../src/gallium/flight';

describe('Z-13 · взгляд ведёт из места в место', () => {
  const pose = (x: number, y: number, z: number, turn: number): Pose =>
    ({ at: new Vector3(x, y, z), turn: new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), turn), fov: 31 });
  const desk = pose(.055, .417, .902, 0), lens = pose(.18, .158, .29, .55), pivot = new Vector3(.16, .158, .25);
  it('путь начинается и кончается точно в своих местах', () => {
    for (const p of [undefined, pivot]) for (const [t, end] of [[0, desk], [1, lens]] as const) {
      const now = between(desk, lens, t, p);
      expect(now.at.distanceTo(end.at)).toBeLessThan(1e-9);
      expect(now.turn.angleTo(end.turn)).toBeLessThan(1e-6);
    }
  });
  it('к окуляру видимый размер растёт ровно, ни один кадр не прыгает', () => {
    const frames = Math.round(span('desk', 'eye') * 60);
    let most = 0, last = desk.at.distanceTo(pivot);
    for (let i = 1; i <= frames; i++) {
      const d = between(desk, lens, i / frames, pivot).at.distanceTo(pivot);
      most = Math.max(most, last / d); last = d;
    }
    expect(most).toBeLessThan(1.06);
  });
  it('уходящее уходит, приходящее приходит, посередине темноты нет ни на кадр', () => {
    expect([presence(1, 0, 0), presence(1, 0, 1), presence(0, 1, 0), presence(0, 1, 1)]).toEqual([1, 0, 0, 1]);
    for (const [a, b] of [['desk', 'eye'], ['eye', 'desk'], ['eye', 'article'], ['article', 'balance'], ['balance', 'palm'], ['palm', 'pen']] as const) {
      expect(blinks(a, b)).toBe(false);
      expect(span(a, b)).toBeGreaterThan(.9);
    }
    expect(blinks('desk', 'palm') && blinks('palm', 'palm')).toBe(true);
  });
});
