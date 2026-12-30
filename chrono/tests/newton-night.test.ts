import { describe, expect, it } from 'vitest';
import { EARTH_KM as R } from '../src/core/math';
import { TOP, GM } from '../src/newton/physics';
import { directions, entry, impulse, pullOut, rate, routes } from '../src/newton/cargo';
import { course, circularSpeed, escapeSpeed, grazingSpeed, speedFor } from '../src/newton/course';
import { initial, revisit, pushShip, seek, duration, hold, letGo, tick, wide, switchView } from '../src/newton/journey';
import { words, lesson } from '../src/newton/cues';

describe('Полёт с яблоком',()=>{
  it('не округляет силу до готовых скоростей, включая окрестность круга',()=>{
    expect(speedFor(0)).toBe(0);
    for(let i=1;i<=1550;i++){
      const d=speedFor(i/1000)-speedFor((i-1)/1000);
      if(!(d>0&&d<.055))throw Error(String(i));
    }
    expect(course(grazingSpeed-1e-6).result).toBe('land');
    expect(course(grazingSpeed+1e-6).result).toBe('orbit');
    expect(course(escapeSpeed-1e-6).result).toBe('orbit');
    expect(course(escapeSpeed+1e-6).result).toBe('escape');
  });
  it('решает и круг, и эллипс, и прямое падение',()=>{
    for(const v of [0,2,5,7.817,circularSpeed,7.88,9,10.99]){
      const f=course(v),end=f.at(1);
      expect(Math.hypot(end.x,end.y)).toBeCloseTo(f.result==='land'?R:TOP,5);
      if(f.result==='orbit'){
        expect(end.x).toBeCloseTo(TOP,5);
        const t=f.at(.5),a=(TOP-t.x)/2;
        expect(v*v).toBeCloseTo(GM*(2/TOP-1/a),7);
        expect(f.duration).toBeCloseTo(2*Math.PI*Math.sqrt(a**3/GM),6);
      }
    }
  });
  it('даёт вызвать дальний план на 5,5 секунд и прервать его',()=>{
    const u=initial();revisit(u,4);hold(u);u.power=1;letGo(u);
    seek(u,1);expect(wide(u)).toBe(0);
    switchView(u);seek(u,2);expect(wide(u)).toBeGreaterThan(.5);seek(u,2.86);expect(wide(u)).toBe(1);
    switchView(u);seek(u,4.72);expect(wide(u)).toBe(0);
    switchView(u);seek(u,10.23);expect(wide(u)).toBe(0);
    expect(u.auto).toBe(false);
  });
});
describe('Верни грузовик',()=>{
  it('импульс одинаков, начальный круг общий, время ускорено в 400 раз',()=>{
    for(const key of directions){
      const d=routes[key];
      expect(Math.hypot(d.radial,d.along-Math.sqrt(GM/(R+400)))).toBeCloseTo(impulse,11);
      expect(impulse).toBeCloseTo(.09906,9);
      expect(d.point(0).x).toBeCloseTo(6771,8);
      expect(d.length*400).toBeCloseTo(d.seconds,9);
    }
  });
  it('совпадает с независимым интегрированием декартовых ускорений, шаг 1 c',()=>{
    const {down,ahead,back}=routes;
    expect(down.height(1363.767922/rate)).toBeCloseTo(313.694709,5);
    expect(down.height(2727.535843/rate)).toBeCloseTo(400,5);
    expect(down.seconds).toBeCloseTo(4136.888843,5);
    expect(down.height(down.length)).toBeCloseTo(488.562995,5);
    expect(ahead.seconds).toBeCloseTo(2884.124802,5);
    expect(ahead.height(ahead.length)).toBeCloseTo(761.325903,5);
    expect(back.seconds).toBeCloseTo(1955.806047,5);
    expect(back.height(back.length)).toBeCloseTo(entry,5);
    expect(back.height(300)).toBeCloseTo(120,5);
    const p=back.point(back.length);
    expect(Math.atan2(p.y,p.x)*180/Math.PI).toBeCloseTo(129.663074,5);
  });
  it('без подсказки, разрешает новый толчок и перемотку на лету',()=>{
    const u=initial();revisit(u,8);expect(words(u)).toMatch(/Куда/);
    expect(JSON.stringify(lesson(u))).not.toMatch(/тормоз|назад|медленн/i);
    pushShip(u,'down');seek(u,4+pullOut);
    expect(words(u)).toContain('поднимается');
    seek(u,duration(u));tick(u,.016,()=>{});expect(u.stage).toBe('burn');
    pushShip(u,'ahead');expect(u.lastBurn).toBe('down');
    seek(u,.6);pushShip(u,'back');expect(u.age).toBe(0);
    expect(u.lastBurn).toBe('down');
    seek(u,1);expect(lesson(u).lines.join(' ')).toMatch(/последний завершённый/);
    seek(u,duration(u));tick(u,.016,()=>{});expect(u.stage).toBe('night');
  });
});

it('не просит уже выполненный бросок, хранит каждый замах и допускает новое решение',async()=>{
  const {replay}=await import('../src/newton/journey');
  const u=initial();hold(u);u.power=1;u.side=.3;letGo(u);
  seek(u,duration(u));tick(u,1/60,()=>{});
  expect(words(u)).toContain('За оградой!');
  revisit(u,3);hold(u);u.power=1.041;letGo(u);
  const velocity=u.speed;
  replay(u,0);expect(u.power).toBe(1);expect(u.side).toBe(.3);
  expect(u.turn).toBe(0);expect(u.stage).toBe('cast');
  replay(u,1);expect(u.speed).toBe(velocity);expect(u.turn).toBe(3);
  expect(u.age).toBe(0);expect(u.attempts).toHaveLength(2);
  expect(u.auto).toBe(false);
});

it('держит конец недолёта на схеме, не объявляет касание раньше времени',()=>{
  for(const power of [0,.37,.91,.953]){
    const u=initial();revisit(u,4);hold(u);u.power=power;letGo(u);
    const end=duration(u)-1.6;
    seek(u,end-.02);expect(words(u)).not.toContain('Коснулось');
    seek(u,end+.01);expect(words(u)).toContain('Коснулось');
    expect(wide(u)).toBe(1);
  }
});

it('высокий эллипс оставляет Землю в кадре, после закрытия карты камера остаётся снаружи',async()=>{
  const [{courses},{Scene,Sprite,PerspectiveCamera,Vector3}]=await Promise.all([
    import('../src/newton/follow'),import('three')]);
  const track=courses(new Scene(),new Sprite());
  const camera=new PerspectiveCamera(53,16/9),origin=new Vector3(0,-R,0);
  for(const pull of [0,.83,.956,1.02,1.28546,1.33,1.365,1.55]){
    const u=initial();revisit(u,4);hold(u);u.power=pull;letGo(u);
    const path=course(u.speed);
    for(let n=0;n<=360;n++){
      seek(u,.39+n*path.length/360);
      track.follow(camera,u);
      const towards=origin.clone().sub(camera.position);
      const angle=camera.getWorldDirection(new Vector3()).angleTo(towards);
      const limb=Math.asin(R/towards.length());
      if(towards.length()<=R||!Number.isFinite(angle+limb)||angle-limb>=camera.fov*Math.PI/360){
        throw Error('Горизонт '+[pull,n,towards.length(),angle,limb]);
      }
    }
    if(u.velocity===5)continue;
    seek(u,1);switchView(u);seek(u,2);switchView(u);
    let last=new Vector3();
    for(let n=0;n<=96;n++){
      seek(u,.39+path.length+n/60);track.follow(camera,u);
      if(n&&last.distanceTo(camera.position)>R*.08)throw Error('Скачок камеры '+[pull,n]);
      if(camera.position.distanceTo(origin)<R)throw Error('Камера под землёй');
      last=camera.position.clone();
    }
  }
});

it('можно самому задержать вид на дуге, пока держишь клавишу',async()=>{
  const {releaseView}=await import('../src/newton/journey');
  const u=initial();revisit(u,4);hold(u);u.power=1;letGo(u);
  seek(u,1);switchView(u,true);
  for(let i=0;i<540;i++)tick(u,1/60,()=>{});
  expect(wide(u)).toBe(1);
  releaseView(u);expect(wide(u)).toBe(1);
  for(let i=0;i<112;i++)tick(u,1/60,()=>{});
  expect(wide(u)).toBe(0);
});

it('справка следует за перемоткой от станции к окну, за ошибкой и новой попыткой',()=>{
  const u=initial();
  revisit(u,6);seek(u,3);
  expect(lesson(u).lines.join(' ')).toContain('батареи');
  seek(u,duration(u)-.35);
  expect(lesson(u).lines.join(' ')).toContain('внутри станции');
  seek(u,5);
  expect(lesson(u).lines.join(' ')).toContain('батареи');
  revisit(u,7);hold(u);u.power=.4;letGo(u);seek(u,1.7);
  expect(lesson(u).lines.join(' ')).toContain('уходит');
  seek(u,3.2);
  expect(lesson(u).lines.join(' ')).toContain('ловит');
  hold(u);letGo(u);seek(u,3.2);
  expect(lesson(u).lines.join(' ')).toContain('остаётся');
});

it('сохраняет горизонт между подъёмом, полётом и рукой для всех трёх исходов',async()=>{
  const [{courses},{Scene,Sprite,PerspectiveCamera}]=await Promise.all([
    import('../src/newton/follow'),import('three')]);
  const track=courses(new Scene(),new Sprite());
  const camera=new PerspectiveCamera(53,16/9);
  const home=camera.clone();home.position.set(0,100,0);home.rotation.set(-.25,0,0);
  for(const pull of [.877,1.032,1.388]){
    const u=initial();revisit(u,4);hold(u);u.power=pull;letGo(u);
    for(const at of [.39,duration(u)]){
      seek(u,at);
      track.follow(camera,u);
      expect(camera.position.distanceTo(home.position)).toBeLessThan(.001);
      expect(camera.quaternion.angleTo(home.quaternion)).toBeLessThan(.00001);
      expect(camera.fov).toBe(53);
    }
  }
});

it('показывает все три дуги до расчётного конца и возвращается к окну',async()=>{
  const {arcTime,speedup,holdResult}=await import('../src/newton/cargo');
  const {shipTime,chartView}=await import('../src/newton/journey');
  for(const d of directions){
    const u=initial();revisit(u,8);pushShip(u,d);
    expect(chartView(u)).toBe(0);
    seek(u,pullOut);
    expect(chartView(u)).toBe(1);
    expect(arcTime(d)).toBeGreaterThan(4.8);
    expect(arcTime(d)).toBeLessThan(5.2);
    expect(arcTime(d)*speedup[d]).toBeCloseTo(routes[d].seconds,9);
    seek(u,duration(u)-holdResult);
    expect(shipTime(u)).toBeCloseTo(routes[d].length,9);
    expect(chartView(u)).toBe(1);
    seek(u,duration(u));
    expect(chartView(u)).toBe(0);
    expect(lesson(u).lines.join(' ')).toContain(d==='back'?'входа':'Корабль');
  }
});
