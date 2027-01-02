import { get,sheet } from '../ui';
import { workshop } from './shop';
import { voyage } from './voyage';
import { engine } from './engine';
import { yard } from './yard';
import './style.css';

const rooms={
  yards:{name:'Верфь на реке',lesson:yard,steps:4,pages:'24, 116',note:'Парусник на стапеле — собирательная модель. Этапы сборки укрупнены. Паруса показаны на собранной модели, порядок спуска на воду и состав флотилии не воспроизводятся.',detail:'Портал «История России». <a href="https://histrf.ru/read/articles/azovskiie-pokhody-event" rel="noopener" target="_blank">Азовские походы</a>. В первом походе крепость получала помощь с моря. Ко второму в Воронеже строили флот.'},
  coast:{name:'Две морские карты',lesson:voyage,steps:4,pages:'23–24, 27, 126',note:'Два маршрута придуманы для сравнения направлений внешней политики. Поворот стрелки измеряется на плоскости рисунка. Для настоящей навигации карта непригодна.',detail:'Разделы о Северной войне и внешней политике Екатерины II. Петербург был основан во время Северной войны. Херсон и Севастополь появились во второй половине XVIII века.'},
  engine:{name:'Фабричный привод',lesson:engine,steps:3,pages:'22, 110',note:'Учебная кинематическая модель. Котёл и распределение пара не показаны. Число станков и скорость выбраны для наглядности. На фабриках применялись также водяные двигатели.',detail:'OpenStax. World History, Volume 2. С. 236–238. Промышленный переворот в Британии и изменения фабричного труда.'}
};
const geography='<p>Подложка по современной физической карте Natural Earth, общественное достояние. Берега 1 ∶ 50 млн, реки и озёра 1 ∶ 10 млн. Русла, очертания берега и положение портов обобщены. Государственные границы не показаны. Курс условный.</p>';

export function bench(host:HTMLElement,key:string,actions:{back:()=>void;finish:()=>void}):()=>void{
  const room=rooms[key as keyof typeof rooms]??rooms.yards;
  const w=workshop(host,room.name,room.steps);
  let closed=false,info:HTMLDialogElement|undefined;
  const finish=()=>{if(!closed){closed=true;actions.finish()}};
  const begin=()=>room.lesson(w,finish);
  get(w.root,'[data-back]').onclick=actions.back;
  get(w.root,'[data-reset]').onclick=begin;
  get(w.root,'[data-info]').onclick=()=>{
    info=sheet('Об этой мастерской',`<h3>Реконструкция</h3><p>${room.note}</p>${key==='engine'?'':geography}
      <h3>Источники</h3><p>Федеральная рабочая программа «История. 5–9 классы». Минпросвещения России, 2025. С. ${room.pages}.</p>
      <p>${room.detail}</p><h3>Как управлять</h3><p>Используй мышь или сенсорный экран. Клавиша Tab переводит фокус на ползунки и кнопки. Стрелки меняют значение ползунка, Enter нажимает кнопку.</p>`);
  };
  begin();
  return ()=>{closed=true;info?.close();w.dispose()};
}
