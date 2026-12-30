import { describe, expect, it } from 'vitest';
import { saddleProof } from '../src/field3d/torzhok/review';
import { torzhok1812 } from '../src/data/eras/timemachine/torzhok-1812';

describe('G-3: сравнение у крыльца', () => {
  it('оставляет обычный вход, память гонца и другие места без изменений', () => {
    expect(saddleProof(torzhok1812.id, 'yard', '?courier=abc')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'yard', '?torzhok=town')).toBeNull();
    expect(saddleProof(torzhok1812.id, 'room', '?torzhok=saddle')).toBeNull();
    expect(saddleProof('fili-1812', 'yard', '?torzhok=saddle')).toBeNull();
  });
  it('пускает в оба кадра только из двора Торжка', () => {
    for (const view of ['before', 'saddle']) {
      expect(saddleProof(torzhok1812.id, torzhok1812.spaces[0].id, '?courier=abc&torzhok=' + view)).toBe(view);
    }
  });
});

import { entrance, mountedFigure, section, threshold } from '../src/field3d/torzhok/review';
import { duration, route, saddle, shoulder, sight, stop, track } from '../src/field3d/torzhok/route';

describe('G-3. Дорога, спешивание и стол в метрах F-45', () => {
  const hash='#ground-torzhok-1812';
  it('открывает путь вместе с памятью, оставляет доступ к исходной станции и сохранённой комнате', () => {
    expect(entrance(torzhok1812.id,'yard','?courier=abc',hash)).toBe('ride');
    expect(entrance(torzhok1812.id,'yard','?torzhok=station',hash)).toBeNull();
    expect(entrance(torzhok1812.id,'room','?torzhok=ride',hash)).toBeNull();
    expect(entrance(torzhok1812.id,'yard','',hash+'?hour=16')).toBeNull();
    expect(entrance('fili-1812','yard','?torzhok=ride',hash)).toBeNull();
  });
  it('не экстраполирует за последний ключ и не ползёт в паузе',()=>{
    const path=[[0,3],[8,-1],[20,-1],[21,4]] as const;
    expect([-1,0,8,11,16,20,21,64].map(t=>track(t,path))).toEqual([3,3,-1,-1,-1,-1,4,4]);
  });
  it('разделяет исходную постройку на оболочку, двор и комнату без пропусков и наложений',()=>{
    const parts=torzhok1812.fabric.parts;
    const sets=(['office','yard','shell'] as const).map(name=>parts.filter(p=>section(p)===name));
    expect(sets.every(group=>group.length>5)).toBe(true);
    expect(sets.flat()).toHaveLength(parts.length);
    expect(new Set(sets.flat())).toEqual(new Set(parts));
    expect(route(threshold).pz).toBeLessThan(-3.76);
    expect(route(threshold).pz).toBeGreaterThan(-5.5);
  });
  it('проходит ровно через седло, спешивается до передачи повода, посылает коня в сторону от входа',()=>{
    expect(route(saddle)).toMatchObject({x:-3.05,z:2.33,progress:1,pace:0});
    expect(sight(saddle)).toMatchObject({pitch:-.2,look:-.065,over:0});
    expect(route(stop)).toMatchObject({progress:0,pace:0});
    expect(route(43).x).toBeLessThan(-8);
    expect(route(duration).x).toBeLessThan(-10);
  });
  it('проходит мимо колоды журавля при спешивании и смене вида',()=>{
    let gap=Infinity;
    // Conservative box around the trough, stones and cordage. Check all
    // intermediate V views, including when the rider turns towards the bit.
    for(let i=20*60;i<=45*60;i++){
      const t=i/60, v=sight(t);
      for(let j=-1;j<=40;j++){
        const {x,y,z}=shoulder(t,v,j<0?v.over:j/40);
        const distance=Math.hypot(Math.max(0,x+5.49),Math.max(0,2.16-y),Math.max(0,Math.abs(z-3.5)-.44));
        gap=Math.min(gap,distance);
      }
    }
    expect(gap).toBeGreaterThan(.065);
  });
  it('не перескакивает через ступени, не задевает косяки и смотрит через книгу на смотрителя',()=>{
    let prev=sight(0), max=0, open=0;
    for(let i=1;i<=duration*60;i++) {
      const t=i/60,v=sight(t),s=route(t);
      max=Math.max(max,Math.hypot(v.cx-prev.cx,v.cy-prev.cy,v.cz-prev.cz));
      if(s.pz< -5.26&&s.pz> -5.97)open=Math.max(open,Math.abs(s.px-.10));
      prev=v;
    }
    expect(max).toBeLessThan(.05);
    expect(open).toBeLessThan(.13);
    expect(prev.look).toBeCloseTo(Math.PI/2,1);
    expect(prev.cx).toBeGreaterThan(-.54);
    expect(prev.cz).toBeCloseTo(-7.57);
  });
});

import { Stroll, yardLimit } from '../src/field3d/torzhok/walk';
import { headGeometry, roles } from '../src/field3d/torzhok/portraits';
import { barrel } from '../src/field3d/torzhok/brass';
import { Scene, Mesh, MeshStandardMaterial, Vector3 } from 'three';

describe('G-3 · остановка во дворе',()=>{
  it('сохраняет проход от гнедого к колодцу, не ведёт сквозь телегу или лошадь',()=>{
    const can=yardLimit(stop), at=sight(stop);
    expect(can(at.cx,at.cz)).toBe(true);
    for(const [x,z] of [[-3.05,2.33],[-9,3.5],[-7,-2],[5,3],[4,6],[.2,-4]])expect(can(x,z)).toBe(false);
    const walk=new Stroll();
    walk.start(stop);
    walk.keys.add('back');walk.go(1.5,0);walk.keys.clear();
    walk.keys.add('right');walk.go(3,0);
    expect(walk.x).toBeGreaterThan(0);
    expect(walk.z).toBeGreaterThan(3);
    walk.resume();
    for(let i=0;i<700&&walk.active;i++){
      const {x,z}=walk;
      walk.go(1/60,0);
      expect(can(walk.x,walk.z)).toBe(true);
      expect(Math.hypot(walk.x-x,walk.z-z)).toBeLessThan(.032);
    }
    expect(walk.active).toBe(false);
    expect(walk.x).toBeCloseTo(at.cx,5);
    expect(walk.z).toBeCloseTo(at.cz,5);
  });
  it('даёт самому дойти до крыльца и подхватывает тот же взгляд до ступеней',()=>{
    const walk=new Stroll();
    walk.start(40);
    walk.keys.add('right');// Pass on the keeper's right. At 40 s he is coming up the middle.
    walk.go(3.14,0);walk.keys.clear();
    walk.keys.add('forward');walk.go(4.2,0);
    expect(walk.porch).toBe(true);
    expect(walk.place(47.49)?.z).toBeCloseTo(0,3);
    expect(walk.place(47.5)).toBeUndefined();
  });
  it('для каждого из пяти жителей берёт детальную голову с картой кожи P-17',()=>{
    const yard=roles.slice(0,5);
    expect(new Set(yard.map(r=>r.years)).size).toBe(5);
    expect(new Set(yard.map(r=>r.width)).size).toBe(5);
    yard.forEach((role,i)=>{
      const {g,fig}=headGeometry(role,i);
      expect(fig.id).toBe(role.id);
      expect(g.index!.count).toBeGreaterThan(3000);
      expect(g.attributes.skinUv.count).toBe(g.attributes.position.count);
      expect(g.attributes.skinW.array.some(x=>x>0)).toBe(true);
      g.dispose();
    });
  });
  it('узнаёт предмет F-45 и сохраняет музейный габарит бочонка',()=>{
    const scene=new Scene(),item=new Mesh(undefined,new MeshStandardMaterial());
    item.name='samovar';scene.add(item);barrel(scene);
    const g=item.geometry.clone().rotateY(.34-Math.PI);
    g.computeBoundingBox();
    const size=g.boundingBox!.getSize(new Vector3());
    expect(size.x).toBeCloseTo(.4,2);
    expect(size.y).toBeCloseTo(.4,2);
    expect(size.z).toBeCloseTo(.23,2);
    expect(scene.getObjectByName('samovar')).toBe(item);
  });
});

import { end, sectionTime, openingOnExit } from '../src/field3d/torzhok/route';
import { News, choices } from '../src/field3d/torzhok/news';
import { asking, forget } from '../src/story/courier/station';
import { decode } from '../src/story/courier/memory';

describe('G-3 · ответ на станции и выезд',()=>{
  it('показывает все доступные ответы F-45, по два и молчание',()=>{
    forget(decode('01238'));
    const a=asking('torzhok-1812','torzhok-driver',()=>{})!;
    const all=[];
    for(let i=0;i<choices(a,0).pages;i++){
      const {shown}=choices(a,i);
      expect(shown.length).toBeLessThanOrEqual(3);
      expect(shown[shown.length-1].fact).toBe(null);
      all.push(...shown.slice(0,-1));
    }
    expect(all).toEqual(a.question!.options.slice(0,-1));
    forget();
  });
  it('останавливает молоток только после вести о ранении, продолжает с того же взмаха',()=>{
    const news=new News(),q={question:'bagration',to:'torzhok-driver'};
    news.hear({...q,fact:null},36,true);
    expect(news.pose(38).work).toBe(38);
    expect(news.pose(38).hush).toBe(2);
    news.hear({...q,fact:'left-wing'},40,true);
    expect(news.pose(41).work).toBeCloseTo(news.pose(43).work,6);
    let previous=39;
    for(let i=0;i<=420;i++){
      const w=news.pose(39+i/60).work;
      expect(w-previous).toBeGreaterThanOrEqual(-1e-10);
      expect(w-previous).toBeLessThanOrEqual(1/60+1e-10);
      previous=w;
    }
    expect(news.pose(47).work-previous).toBeCloseTo(1);
  });
  it('поворачивается к сеням до смены двора и остаётся в стороне от створки на всём её ходу',()=>{
    let minimum=Infinity;
    for(let tick=0;tick<=240;tick++){
      const t=65.8+tick/100;
      const {cx,cz,look}=sight(t);
      const angle=openingOnExit(t)*1.62;
      const x=.564-cx,z=-5.636-cz;
      const along=Math.max(0,Math.min(.9,x*Math.cos(angle)+z*Math.sin(angle)));
      minimum=Math.min(minimum,Math.hypot(x-along*Math.cos(angle),z-along*Math.sin(angle)));
      if(t<=66)expect(angle).toBe(0);
      if(Math.abs(t-66)<.04)expect(Math.abs(look-Math.PI)).toBeLessThan(.09);
    }
    expect(minimum).toBeGreaterThan(.28);
  });
  it('выходит в ту же дверь, садится в седло и проходит в створе ворот и моста',()=>{
    let last=sight(duration),max=0,turn=0;
    for(let i=duration*60+1;i<=end*60;i++){
      const t=i/60,v=sight(t);
      max=Math.max(max,Math.hypot(v.cx-last.cx,v.cy-last.cy,v.cz-last.cz));
      turn=Math.max(turn,Math.abs(v.look-last.look));
      if(v.cz> -5.97&&v.cz< -5.25)expect(Math.abs(v.cx-.10)).toBeLessThan(.14);
      if(v.cz> -5.23)expect(sectionTime(t)).toBeLessThan(48.5);
      if(v.cz>14&&v.cz<25.6)expect(Math.abs(v.cx)).toBeLessThan(1.22);
      last=v;
    }
    expect(last.cz).toBeGreaterThan(26);
    expect(route(end).progress).toEqual(1);
    expect(max).toBeLessThan(.05);
    expect(turn).toBeLessThan(.032);
  });
});

import { leafOfBook } from '../src/field3d/torzhok/register';

describe('G-3 · разворот книги',()=>{
  it('сохраняет весь лист в границах отрисовки, включая верхнюю точку над переплётом',()=>{
    const {page,flip}=leafOfBook(),g=page.geometry;
    const v=new Vector3();
    expect(page.visible).toBe(false);
    expect(flip(59)).toBe(false);
    let high=0, near=Infinity, far=-Infinity;
    const sphere=g.boundingSphere!;
    for(let f=0;f<=120;f++){
      if(!flip(61.4+f/60))continue;
      for(let i=0;i<g.attributes.position.count;i++){
        v.fromBufferAttribute(g.attributes.position,i);
        high=Math.max(high,v.y);
        near=Math.min(near,v.z);
        far=Math.max(far,v.z);
        if(!sphere.containsPoint(v))throw Error('Лист вышел за границу видимости');
      }
    }
    expect(high).toBeGreaterThan(1.3);
    expect(near).toBeLessThan(-7.70);
    expect(far).toBeGreaterThan(-7.30);
    expect(page.visible).toBe(false);
    g.dispose();page.material.dispose();
  });
});

import { mountPose } from '../src/field3d/torzhok/mounting';
import { mountedReply } from '../src/field3d/torzhok/news';

describe('G-3 · смена на крыльце',()=>{
  it('бережёт другие реплики и допускает обновление слов F-45',()=>{
    const s='Ну, не моего ума дело. Тройка готова.';
    expect(mountedReply('Ямщик',s)).toMatch(/свежего/);
    expect(mountedReply('Смотритель',s)).toBe(s);
    expect(mountedReply('Ямщик','Пора, сударь.')).toBe('Пора, сударь.');
  });
  it('согласует источник с конным путём и сохраняет ссылку и исходную карточку',()=>{
    const driver=torzhok1812.people!.find(w=>w.id==='torzhok-driver')!;
    const before=structuredClone(driver);
    const card=mountedFigure(driver);
    expect(card.note.text).toContain('свежего коня');
    expect(card.note.evidence).toBe('reconstruction');
    expect(card.note.basis).toContain('другой станции');
    expect(card.note.provenance).toEqual(before.note.provenance);
    expect(driver).toEqual(before);
    expect(mountedFigure(card)).toBe(card);
  });
  it('приседает перед толчком и переносит правый сапог над скаткой',()=>{
    expect(mountPose(75.77).y).toBeLessThan(mountPose(75.11).y);
    let over=0,prev=mountPose(75.4);
    for(let i=1;i<=264;i++){
      const next=mountPose(75.4+i/60);
      if(Math.abs(next.swing)<.32){
        expect(next.heel).toBeGreaterThan(1.69);
        expect(next.back).toBeGreaterThan(.5);
        over++;
      }
      expect(Math.abs(next.y-prev.y)).toBeLessThan(.036);
      expect(Math.abs(next.swing-prev.swing)).toBeLessThan(.03);
      prev=next;
    }
    expect(over).toBeGreaterThan(20);
    expect(prev.y).toBeCloseTo(.668);
  });
});

import { choiceOf, finish, fork, progressOf, roadHeight, roadTime } from '../src/field3d/torzhok/postroad';
import { yardReply } from '../src/field3d/torzhok/news';

describe('G-3 · два выезда со станции',()=>{
  it('выбирает по месту и не обещает тройку до подхода к экипажу',()=>{
    expect(choiceOf(.1,-4.03)).toBeNull();
    expect(choiceOf(-1.22,-1.3)).toBe('horse');
    expect(choiceOf(1,-1.34)).toBe('post');
    expect(yardReply('Ямщик','Ну, не моего ума дело. Тройка готова.')).toContain('лошадей');
    expect(yardReply('Ямщик','Доброго пути!')).toBe('Доброго пути!');
  });
  it('даёт задержаться у косяка, держит обе оси в проёме и 20–30 секунд едет за воротами',()=>{
    expect(roadTime(64)).toBe(64);
    expect(roadTime(fork)).toBe(70);
    expect(roadTime(68)).toBeLessThan(66);
    let gate=0,prev=progressOf(64),last=64;
    for(let frame=64*60+1;frame<=finish*60;frame++){
      const t=roadTime(frame/60),p=progressOf(t);
      expect(t-last).toBeGreaterThan(0);
      expect(t-last).toBeLessThan(.021);
      expect(p.d).toBeGreaterThanOrEqual(prev.d);
      expect(p.d-prev.d).toBeLessThan(.047);
      if(!gate&&p.z>14.75)gate=frame/60;
      for(const [x,d] of [[-.94,-.82],[.94,.84],[1.49,4.29],[-.49,4.36]]){
        const side=p.x+x*Math.cos(p.yaw)+Math.sin(p.yaw)*d;
        const z=p.z+d*Math.cos(p.yaw)-Math.sin(p.yaw)*x;
        if(Math.abs(z-14.75)<.45)expect(Math.abs(side)).toBeLessThan(2.24);
        if(roadHeight(z)>.02)expect(Math.abs(side-.94)).toBeLessThan(2.49);
      }
      prev=p;last=t;
    }
    expect(finish-gate).toBeGreaterThanOrEqual(20);
    expect(finish-gate).toBeLessThanOrEqual(30);
    expect(prev.z).toBeGreaterThan(65);
  });
});

import { PerspectiveCamera, Group } from 'three';
import { projectNotes } from '../src/field3d/torzhok/look';
import { stationNotes } from '../src/field3d/torzhok/guide';

describe('G-7 · Что я вижу',()=>{
  const camera=new PerspectiveCamera(60,16/9,.02,180);
  it('не ставит стрелок к предметам за спиной и за краем картины',()=>{
    const notes=[[0,0,-3],[0,0,1],[-4,0,-1],[0,0,-480]].map(([x,y,z],i)=>({
      what:String(i),why:'',at:new Vector3(x,y,z)
    }));
    const view=projectNotes(notes,camera);
    expect(view.map(r=>r.point)).toEqual([{x:.5,y:.5},undefined,undefined]);
    expect(notes[0].at.toArray()).toEqual([0,0,-3]);
  });
  it('следит за листом в руке и не приписывает пару верховому',()=>{
    const scene=new Scene(),frame=new Group(),mount=new Group(),paper=new Group();
    scene.add(frame,mount);frame.add(paper);frame.position.set(2,1,3);paper.name='podorozhnaya';
    const find=(t:number,post:boolean,id:string)=>stationNotes(scene,frame,mount,t,post).notes.find(n=>n.what===id);
    paper.position.set(1,.5,0);
    expect(find(60,true,'Подорожная')?.at?.toArray()).toEqual([3,1.5,3]);
    paper.position.y=1;
    expect(find(60,true,'Подорожная')?.at?.y).toBe(2);
    expect(find(104,false,'Пара')).toBeUndefined();
    expect(find(104,true,'Пара')).toBeDefined();
    frame.visible=false;
    expect(find(104,true,'Пара')).toBeUndefined();
    for(let t=0;t<=114;t++){
      const view=projectNotes(stationNotes(scene,frame,mount,t,true).notes,camera);
      expect(view.length).toBeGreaterThanOrEqual(3);
      expect(view.length).toBeLessThanOrEqual(5);
    }
  });
});

import { Crossing } from '../src/field3d/torzhok/call';

describe('G-7 · За воротами',()=>{
  it('одна весть, ответ только у прохожего и новый выбор после возврата',()=>{
    const event=new Crossing();
    expect(event.choose('answer',101.6)).toBe(false);
    expect(event.update(102.44)).toBe(true);
    expect(event.choose('answer',105.2)).toBe(true);
    expect(event.choose('quiet',105.21)).toBe(false);
    expect(event.update(112)).toBe(false);
    expect(event.reply).toBe('answer');
    expect(event.when).toBe(105.2);
    event.update(70);
    expect(event.reply).toBeUndefined();
    expect(event.update(103.2)).toBe(true);
    expect(event.choose('quiet',103.23)).toBe(true);
    expect(event.reply).toBe('quiet');
  });
  it('молчание не даёт соседу ответа гонца',()=>{
    const event=new Crossing();
    expect(event.update(107.769)).toBe(true);
    expect(event.choose('answer',107.78)).toBe(false);
    expect(event.reply).toBe('quiet');
    expect(event.update(113)).toBe(false);
    expect(event.when).toBe(107.78);
  });
});

import { PlaneGeometry, HemisphereLight } from 'three';
import { warmActors } from '../src/field3d/torzhok/dusk';

it('G-7 · при ранней загрузке даже прерывание возвращает видимость и диапазоны моделей',()=>{
  const scene=new Scene(),group=new Group(),camera=new PerspectiveCamera();
  const g=new PlaneGeometry(1,1,43,32),actor=new Mesh(g),other=new Mesh(g);
  g.setDrawRange(3,5400);
  const light=new HemisphereLight();
  group.add(actor,other);scene.add(group,light);
  group.visible=false;actor.visible=false;
  const mask=camera.layers.mask;
  expect(()=>warmActors(group,camera,()=>{
    expect(group.visible&&actor.visible).toBe(true);
    expect(actor.frustumCulled).toBe(false);
    expect(g.drawRange).toEqual({start:3,count:3});
    expect(camera.layers.test(actor.layers)&&camera.layers.test(light.layers)).toBe(true);
    expect(camera.layers.test(other.layers)).toBe(false);
    throw Error('interrupted');
  })).toThrow('interrupted');
  expect(g.drawRange).toEqual({start:3,count:5400});
  expect(group.visible||actor.visible).toBe(false);
  expect(actor.frustumCulled).toBe(true);
  for(const o of [light,actor,camera,other])expect(o.layers.mask).toBe(mask);
  g.dispose();
});
