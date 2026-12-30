import { below } from './revolution';
import { B, brake, clock, core, cutoff, fairing, ms, release, type Sample } from './flight';

const references:Record<number,number>={108:438,109:439,113:443,114:444,172:578,127:457,128:458,163:493,227:589,308:608};
export function source(n:number,p:string|number) {
  return `<a target="_blank" rel="noopener" href="https://docs.historyrussia.org/ru/nodes/481${references[n]}">№ ${n}, с. ${p}</a>`;
}
export const technique='<a target="_blank" rel="noopener" href="https://astronautix.com/v/vostok8k72k.html">М. Уэйд · 8К72К, ступени 0–2</a>';
const launch='<a target="_blank" rel="noopener" href="https://www.kosmonavtika.com/vaisseaux/vostok/missions/vostok1/chrono.html">Н. Пилле, § 1</a>';
const detail = [
  ['Откуда идёт отсчёт','За ноль взят отрыв в 09:06:59,7 по Москве. В предварительном отчёте время дано до целых секунд, 09:06:59. Метки переговоров обычно даны до минуты. Между событиями часы идут по монтажной шкале.', launch,source(308,728)],
  ['Что считать высотой','Расстояние от центра Земли минус 6 371 км. Вход в орбиту при перигее принят для расчёта. КВЦ получил 181 ± 1 и 327 ± 2 км, период 89,34 мин. В предварительном отчёте указаны 181 и 372 км, период 89,44 мин.',source(163,110),source(308,728)],
  ['Относительно Земли','Скорость складывается из вертикальной и горизонтальной составляющих. Учитываем вращение Земли вдоль трассы. При отделении получаем около 7,64 км/с относительно Земли и 7,84 км/с относительно её центра в инерциальной системе. Уставка прибора третьей ступени 2 283,52 м/с относится к приращению кажущейся скорости.',source(108,429),source(163,110)],
  ['Что чувствует тело','Пока есть опора, она давит на тело. n ≈ Fэфф / (m · g₀). Пилот оценил первую ступень примерно в 5 g, после ухода блоков около 1 g, третью в 0,3–0,4 g. В модели на третьей выходит 0,44–0,90 g. Справка даёт верхнюю оценку 2 g к концу выведения.',source(127,477),source(128,488),source(227,582)],
  ['Наклон к горизонту','В задании названа программа № 20. Её угловой таблицы у нас нет. Угол направления тяги найден подбором траектории к высоте и скорости перигея. К концу II ступени пилот видел горизонт и даже небольшой просвет. После отсечки направление тяги не определено.',source(108,429),source(127,478)],
  ['Сначала работают пять блоков','Четыре боковых блока уходят по программе на 119,45 с. Обтекатель по докладу ушёл на 150-й секунде, переговоры о нём помечены 09:10. Команды для III и II ступеней идут с перекрытием в секунду. Пилот вспоминал паузу 10–15 с. В модели принято время команд.',source(109,431),source(127,'477–478'),source(113,447)],
  ['Тяга двигателей','Сумма номинальных тяг работающих блоков с поправкой на давление воздуха. Значения в вакууме взяты из справочника. До отрыва показываем опору, точная кривая выхода на режим неизвестна. После отсечки тяга равна нулю.',technique,source(108,430),source(109,432)],
  ['Воздух в кабине','В 07:29 сообщены 19 °C, в 09:21, 09:48, 10:04 и 10:23 — 20 °C. Между докладами проведена прямая.',source(113,440),source(113,449),source(113,453)],
  ['Точка под кораблём','Маршрут отсчитан от Тюра-Тама по азимуту из задания. В начале на глобусе было выставлено место будущего разделения 63° с. ш., 97° в. д. Оно отличается от расчётной точки. На учебной доске глобус следует за расчётом. Координаты обозначают точку под кораблём. В окне виден участок впереди или сбоку. При подходе к Африке под кораблём ещё океан. В 09:57 пилот передал, что над Америкой, по расчёту ещё Тихий океан.',source(108,429),source(113,440),source(113,449)],
  ['Какая секунда верна','Время установки глобуса 09:18:07. В программе отделение на 684,68 с, в справке невесомость через 687,1 с, в отчёте отделение в 09:18:28. Для толчка отделения берём отчёт. Выход из тени по записи в 10:09:15. В модели у края Земли остаётся расхождение около 1,7°. Наддув ТДУ в 10:25:04,2.',source(113,440),source(109,431),source(227,582),source(113,453),source(308,728)],
];
export type Explain = (title:string,body:string,links:string)=>void;
export const decimal=(n:number,precision=1)=>n.toFixed(precision).replace('.',',');
export const locationLabel=below;
const coordinate=(x:number,plus:string,minus:string)=>decimal(Math.abs(x))+'° '+(x<0?minus:plus);
export function indicators(node:HTMLElement,explain:Explain){
  node.innerHTML='<header>Приборы <span>12 IV 1961</span></header>';
  const fields=['Москва','Высота','Скорость','Перегрузка','Наклон','Ступень','Тяга','Кабина','Под кораблём','Отделение'];
  const slots=fields.map((label,i)=>{
    const row=document.createElement('button');
    row.innerHTML=`<span>${label}</span><b></b><i></i>`;
    row.onclick=()=>{const [title,text,...links]=detail[i];explain(title,text,links.join(' · '));};
    node.append(row);
    return [row.querySelector('b')!,row.querySelector('i')!];
  });
  node.insertAdjacentHTML('beforeend','<footer>Нажмите на строку для сверки с источником</footer>');
  const next=node.querySelector('button:last-of-type span')!;
  return (p:Sample)=>{
    if(node.hidden)return;
    const {t}=p;
    const orbit=t>release;
    const e=orbit?'Впереди':'Отделение';
    if(next.textContent!==e)next.textContent=e;
    const values=[
      [clock(t),t===0?'Пилле § 1':t===release?'№ 308 · 728':t===ms(10,9,15)?'№ 113 · 453':'расчёт'],
      [decimal(p.h)+' км',t===release?'модель · 181 / 327 ↔ 372':'расчёт'],
      [decimal(p.speed,2)+' км/с','к Земле · расчёт'],
      [decimal(p.g,2)+' g',t>=core&&t<cutoff?'пилот 0,3–0,4':'расчёт'],
      [p.pitch===null?'—':decimal(p.pitch,0)+'°',p.pitch===null?'нет тяги':'модель'],
      [p.stage,t<0?'№ 113':t<release?'программа · № 109':'№ 308'],
      [t<0?'—':decimal(p.force,p.force<100?1:0)+' кН',t<0?'нет кривой':'расчёт'],
      [p.temp===null?'—':decimal(p.temp)+' °C',p.temp===null?'нет замера':[ms(7,29),ms(9,21),ms(9,48),ms(10,4),ms(10,23)].includes(t)?'№ 113':'расчёт'],
      [coordinate(p.lat,'С','Ю')+' '+coordinate(p.lng,'В','З'),locationLabel(p)+' · расчёт'],
      orbit?[t<ms(10,9,15)?'Свет · 10:09:15':'ТДУ · '+clock(brake),t<ms(10,9,15)?'№ 113 · 453':'№ 308 · 728']:[t<B?'Блоки · 119,45 с':t<fairing?'Конус · 150 с':t<core?'Центр · 312,74 с':t<cutoff?'Отсечка · 674,68 с':'09:18:28',t>=B&&t<fairing?'доклад · 477':t>=cutoff?'отчёт · 728':'план · 431'],
    ];
    slots.forEach((pair,i)=>pair.forEach((el,k)=>{if(el.textContent!==values[i][k])el.textContent=values[i][k];}));
  };
}
