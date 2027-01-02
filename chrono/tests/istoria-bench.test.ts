import { describe,expect,it } from 'vitest';
import { chart,charts,type Chart } from '../src/istoria/bench/chart';
import { bearing,crank,delta,norm,river } from '../src/istoria/bench/geometry';
import { ease } from '../src/istoria/art/tools';

describe('Мастерская · привод',()=>{
  it('вручную задаёт угол маховика с равномерным ходом',()=>{
    for(let i=0;i<=360;i++){
      const pose=crank(i/360);
      expect(pose).toBeGreaterThanOrEqual(2);
      expect(pose).toBeLessThanOrEqual(3);
      expect(360*ease(2,3,pose)).toBeCloseTo(i,2);
    }
    expect(crank(-.05)).toBe(2);
    expect(crank(1.2)).toBe(3);
  });
  it('разворот пальца через верх не теряет почти полный оборот',()=>{
    expect(delta(350,8)).toBe(18);
    expect(delta(8,350)).toBe(-18);
    expect(norm(1080)).toBe(0);
    expect(norm(-1)).toBe(359);
  });
});

describe('Мастерская · речной путь',()=>{
  const points=charts.don.track,don=river(points);
  it('направление течения и конечные точки привязаны к Воронежу и Азову',()=>{
    const xy=(lon:number,lat:number)=>[370+(lon-40.6)*82*Math.cos(49.35*Math.PI/180),290-(lat-49.35)*82].map(Math.round);
    expect(don.at(0)).toEqual(xy(39.22,51.66));
    expect(don.at(1)).toEqual(xy(39.37794,47.110785));
    expect(don.at(.5)[0]).toBeGreaterThan(442);
    expect(points.length).toBeGreaterThan(250);
  });
  it('точка на каждом участке маршрута доступна касанием',()=>{
    for(let i=0;i<=100;i++){
      const probe=don.at(i/100);
      const {gap,t}=don.nearest(probe);
      expect(gap).toBeCloseTo(0,5);
      expect(t).toBeCloseTo(i/100,4);
    }
  });
  it('корректно проецирует за пределами линии и при совпадении точек',()=>{
    const path=river([[0,0],[0,0],[0,8],[6,8]]);
    expect(path.nearest([0,-2])).toEqual({gap:2,t:0});
    expect(path.nearest([2,5])).toEqual({gap:2,t:5/14});
    expect(path.nearest([9,12])).toEqual({gap:5,t:1});
    expect(path.at(2)).toEqual([6,8]);
    expect(path.at(-1)).toEqual([0,0]);
  });
});

describe('Мастерская · морские карты',()=>{
  it('угол стрелки отсчитывается по часовой стрелке от севера экрана',()=>{
    const origin=[370,290];
    expect([[370,280],[390,290],[370,300],[300,290]].map(p=>bearing(origin,p))).toEqual([0,90,180,270]);
    for(const sea of [charts.baltic,charts.black]){
      for(const i of [0,1]){
        const angle=bearing(sea.track[i],sea.track[i+1]);
        expect(Math.abs(delta(angle,Math.round(angle)))).toBeLessThanOrEqual(.5);
      }
    }
  });
  it('оба морских курса идут по воде, в том числе у выхода из Невы',()=>{
    for(const sea of [charts.baltic,charts.black]){
      // Even-odd fill of the projected chart, including island cut-outs.
      const rings=sea.wet.split('M').slice(1).map(group=>group.slice(0,-1).split(' ').map(p=>p.split(',').map(Number)));
      function wet([x,y]:readonly number[]){
        let inside=false;
        for(const ring of rings){
          for(let i=0;i<ring.length;i++){
            const [a,b]=ring[i],[c,d]=ring[(i+1)%ring.length];
            if((b>y)!==(d>y)&&x<a+(c-a)*(y-b)/(d-b))inside=!inside;
          }
        }
        return inside;
      }
      const course=river(sea.track);
      for(let i=0;i<100;i++)expect(wet(course.at(i/100))).toBe(true);
    }
  });
  it('все фишки целиком помещаются на листе, SVG не загружает внешние изображения',()=>{
    for(const [name,data] of Object.entries(charts)){
      const output=chart(name as Chart);
      expect(output).toContain('role="img"');
      expect(output).not.toContain('href=');
      expect(output).not.toContain('NaN');
      for(const [x,y] of data.track){
        expect(x).toBeGreaterThan(32);expect(x).toBeLessThan(708);
        expect(y).toBeGreaterThan(32);expect(y).toBeLessThan(548);
      }
    }
  });
});
