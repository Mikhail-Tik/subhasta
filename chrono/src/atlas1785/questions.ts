import { clamp, H, W, volga, unit, type Point } from './route';

// Longitudes east, in an unwrapped interval. These round coordinates are
// classroom anchors, not a position inferred from an eighteenth-century coast.
export const A: Point=[59.9,30.3], B: Point=[66,190], radius=6371;
export const DEG=Math.PI/180;
export function xyz([lat,lon]:Point): [number,number,number] {
  const c=Math.cos(lat*DEG);
  return [c*Math.cos(lon*DEG),Math.sin(lat*DEG),-c*Math.sin(lon*DEG)];
}
export function coordinates([x,y,z]:number[]):Point {
  const lon=Math.atan2(-z,x)/DEG;
  return [Math.atan2(y,Math.hypot(x,z))/DEG,lon< -70?lon+360:lon];
}
export function arc(a:Point,b:Point){
  const p=xyz(a),q=xyz(b);
  return Math.acos(clamp(p.reduce((s,x,i)=>s+x*q[i],0),-1,1));
}
export const km=(a:Point,b:Point)=>radius*arc(a,b);
export function along(a:Point,b:Point,t:number):Point{
  const p=xyz(a),q=xyz(b), d=arc(a,b);
  if(d<1e-7)return a;
  return coordinates(p.map((v,i)=>v*Math.sin((1-t)*d)+q[i]*Math.sin(t*d)));
}
export const routeLength=(knot:Point)=>km(A,knot)+km(knot,B);
export const half=along(A,B,.5);
export const paperPoint=(u:number,v:number):Point=>[(u-W/2)*unit,(H/2-v)*unit];
export const petersburg=paperPoint(3686,1924), nose=paperPoint(14355,2195);
export const scale=7_250_000, frameWidth=16380, cm=141;
export const paperKm=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])/(frameWidth*unit)*cm*scale/100000;
export const stepFor=(distance:number)=>distance/scale*100000*unit*frameWidth/cm;
export const span=paperKm(petersburg,nose);
export const mapKm=(lengthCm:number,denominator:number)=>lengthCm*denominator/100000;
export const degrees=(hours:number)=>hours*360/24;
export const noonLatitude=(altitude:number,declination:number)=>90-altitude+declination; // sun due south
export const dropCM=(a:number,b:number)=>(a-b)*100;

// From the lower reach *against* the current to Tver, then to the summit.
// Locations are pixels read from the engraved sheet. No modern banks added.
export const upstream:Point[]=[
  ...volga.slice(15,36).reverse().map(([x,z]):Point=>[x,-z]),
  ...[[3623,2727],[3625,2709],[3621,2701],[3619,2685],[3606,2676],[3601,2669],
    [3588,2663],[3586,2644],[3582,2639],[3589,2628],[3592,2620],[3606,2617],
    [3611,2612],[3628,2605],[3640,2597],[3650,2596],[3664,2585],[3670,2575]].map(([x,y])=>paperPoint(x,y)),
];
export const tver=upstream[20], summit=upstream[upstream.length-1];
export const gate=(turn:number)=>({
  intake:clamp(1-turn/.18),
  level:clamp((turn-.18)/.44),
  outlet:clamp((turn-.62)/.16),
  boat:clamp((turn-.78)/.22),
});
export type Drain='Тверца'|'Цна'|'гребень';
export function catchment(x:number,crest:number):Drain{
  return Math.abs(x-crest)<.00001?'гребень':x<crest?'Тверца':'Цна';
}
export const relief=(x:number,crest:number)=>1-Math.pow(Math.abs(x-crest)/(x<crest?1+crest:1-crest),1.3);
export const printed=(x:number,digits=0)=>x.toFixed(digits).replace('.',',');
export const found=(n:number)=>printed(n);
type Question={
  topic:string; question:string; error:string; answer:()=>string; why:string;
  lesson:string; exam:string; grade:number; source:string;
};
export const questions:Question[]=[
 {topic:'Масштаб',question:'Лупа отдалила Тверь от Петербурга?',error:'Умножить путь на увеличение линзы.',
  answer:()=>printed(mapKm(2,scale))+' км',why:'Под стеклом выросли и отрезок, и деления линейки. Отношение осталось прежним.',
  lesson:'Расстояние в километрах = длина в сантиметрах × знаменатель масштаба / 100 000. Берите сантиметры оригинала.',
  exam:'На оригинале 2 см. Сколько километров при 1 : 7 250 000?',grade:6,source:'Библиотека Конгресса, 12732616, Scale. ОГЭ, тип 9.'},
 {topic:'Циркуль',question:'Хватит одного мерила на весь лист?',error:'Считать масштаб везде точным.',
  answer:()=>printed(mapKm(4,2500000))+' км',why:'Плоский лист растягивает одни места сильнее других. Линейка даёт оценку. Сверьте её с ниткой на шаре.',
  lesson:'Путь по ломаной равен сумме отрезков. На старом листе добавляется погрешность самой съёмки.',
  exam:'Четыре шага по 1 см в масштабе 1 : 2 500 000. Сколько это километров?',grade:6,source:'Snyder, 1987, § 3 и § 4. ОГЭ, тип 9.'},
 {topic:'Нитка',question:'Куда ляжет натянутая нить?',error:'На всех плоских картах провести прямую.',
  answer:()=>printed(km(A,B))+' км',why:'На шаре натянутая нить идёт по меньшей дуге большого круга. На развёрнутой сетке её середина окажется далеко к северу.',
  lesson:'Длина = радиус × центральный угол в радианах. Радиус модели 6 371 км. Долгота 170° з. д. здесь записана как 190° в. д.',
  exam:'Сравните путь через свою точку с кратчайшим между 59,9° с. ш., 30,3° в. д. и 66° с. ш., 170° з. д. Какова длина кратчайшего?',grade:10,source:'Snyder, 1987, с. 30, (5-3). Учебная задача по координатам.'},
 {topic:'Водораздел',question:'Уйдут ли соседние капли в одну реку?',error:'Следить только за расстоянием до реки.',
  answer:()=>catchment(.15,.25),why:'Направление стока задаёт уклон. Передвиньте гребень мимо капли, и тот же дождь попадёт в другой бассейн.',
  lesson:'Слева от гребня склон ведёт к Тверце, справа к Цне. Это развёрнутый профиль, стороны света здесь не заданы.',
  exam:'Если гребень перенести правее обеих капель, к какой реке они уйдут?',grade:6,source:'Science World, Watersheds and Water Flow. Кокс, II, с. 269. ОГЭ, тип 11.'},
 {topic:'Запас воды',question:'Что заставит барку подняться?',error:'Открыть выход, пока вода уходит в Тверцу.',
  answer:()=>printed(dropCM(3.5,2))+' см',why:'Сначала перекрывают сток к Тверце. Вода из запаса поднимает уровень вместе с баркой. Затем открывают выход к Цне.',
  lesson:'Изменение уровня = конечная высота минус начальная над тем же нулём. Пример условный.',
  exam:'Уровень вырос с 2 до 3,5 м. На сколько сантиметров поднялась плавающая барка?',grade:6,source:'Кокс, II, с. 269–271. Задача на разность высот.'},
 {topic:'Долгота',question:'Чьи солнечные часы идут впереди?',error:'Спутать восток с западом.',
  answer:()=>printed(degrees(3))+'° к востоку',why:'Земля вращается с запада на восток. Восточнее полдень наступает раньше.',
  lesson:'360° / 24 ч = 15° за час. Сравниваем местное среднее солнечное время в один миг. Поясное время сюда не входит.',
  exam:'Местные часы на 3 часа впереди. Куда и на сколько градусов вы сместились при разнице долгот меньше 180°?',grade:8,source:'Royal Museums Greenwich, What is longitude? Задача на местное время.'},
 {topic:'Октант',question:'Как найти широту по полуденной тени?',error:'Принять высоту Солнца за широту.',
  answer:()=>printed(noonLatitude(30,0))+'° с. ш.',why:'В равноденствие на севере высота полуденного Солнца дополняет широту до прямого угла.',
  lesson:'При верхней кульминации к югу широта = 90° − высота + склонение. Поправки у горизонта здесь не учитываем.',
  exam:'Солнце к югу. Высота 30°, склонение 0°. Найдите широту.',grade:10,source:'Учебная модель небесной сферы. Расчёт в таблице шага.'},
];
