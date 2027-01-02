import { atoms } from '../znat/alkali';
import { family } from './stage';

const svg=(d:string)=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${d}"/></svg>`;
const audio = svg('M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14').replace('</svg>', '<path class="tr-mute" d="M3 2l18 20"/></svg>');
export const pauseIcon = svg('M9 6v12M15 6v12');
export const playIcon = svg('M7 5l12 7-12 7z');
const redo = svg('M4 11a8.4 8.4 0 1 1 2.3 7M4 4v7h7');
const about = svg('M22 12a10 10 0 1 1-20 0a10 10 0 1 1 20 0M12 11v6M12 7v.5');
const down = svg('M12 2v15m-6-6 6 6 6-6M4 21h16');
const up = svg('M5 15l7-7 7 7');
const flame = `<svg class="tr-flame" viewBox="0 0 46 66" aria-hidden="true">
 <defs><linearGradient id="tr-lilac" x2="0" y2="1"><stop stop-color="#dcc6ff"/><stop offset=".55" stop-color="#c189ff"/><stop offset="1" stop-color="#fff6e4"/></linearGradient></defs>
 <path fill="url(#tr-lilac)" d="M23 64C4 62 1 46 8 31Q10 40 14 41C10 24 29 18 23 1C40 16 30 29 35 36Q39 32 39 25C52 49 39 64 23 64Z"/>
 <path fill="#fff2e6" d="M22 62C11 60 12 48 19 43Q18 50 22 50Q27 45 26 33C40 49 33 62 22 62Z"/></svg>`;
const names = [...family.map(m=>m.name),'Рубидий','Цезий'];
const numbers = [...family.map(m=>m.thing.cell!.number),37,55];

function model(a:typeof atoms[number]){
  // Radii are all from the same RSC series. Interior shells are schematic.
  const width=106*a.radiusPm/303;
  const dot = (r:number,t:number,hot:boolean) => `<circle cx="${(r*Math.cos(t)).toFixed(2)}" cy="${(r*Math.sin(t)).toFixed(2)}" r="${hot?5.2:1.65}" class="${hot?'outer':'inner'}"/>`;
  const orbits=a.shells.map((n,j)=>{
    const last=j===a.shells.length-1, r=width*(j+1)/a.shells.length;
    return `<circle class="orbit" r="${r}"/><g class="${last?'valence':''}">${Array.from({length:n},(_,i)=>dot(r,Math.PI*2*i/n+j*.91*(last?0:1),last)).join('')}</g>`;
  });
  return `<div class="tr-row"><b>${a.sign}</b><svg viewBox="-120 -120 240 240" aria-hidden="true"><circle r="9" class="nucleus"/>${orbits.join('')}</svg><span>${a.radiusPm}</span><span>${String(a.ionisation).replace('.',',')}</span></div>`;
}

export const layout=`<div class="tr-pane"></div>
  <header class="tr-top"><div><button class="tr-pause" aria-label="Пауза">${pauseIcon}</button><button class="tr-reset" aria-label="Начать заново" title="Начать заново">${redo}</button><span>Реконструкция опыта</span></div>
  <div><button class="tr-sound" aria-label="Звук" aria-pressed="false">${audio}<span>Звук</span></button>
  <button class="tr-about" aria-label="Щелочные металлы">${about}<span>Щелочные металлы</span></button></div></header>
  <h1 class="tr-ask" aria-live="polite">Какой самый бурный?</h1>
  <div class="tr-hint">Опусти ломтик <span>↓</span></div>
  <div class="tr-swipe">‹ &nbsp; Листай стол &nbsp; ›</div>
  <button class="tr-all">${down}<span>Все сразу</span></button>
  <aside class="tr-col" aria-label="Первая группа">${['Li','Na','K','Rb','Cs'].map((s,i)=>`<button class="tr-cell ${i>2?'tr-dim':''}" aria-label="${names[i]}" data-sign="${s}"><i>${numbers[i]}</i><b>${s}</b></button>`).join('')}</aside>
  <section class="tr-guess" hidden>
    <p class="tr-instruction" aria-live="polite"></p>
    <div class="tr-scale">
      <i class="tr-mark"></i>
      <button class="tr-higher" aria-label="Бурнее калия">${up}<span>Бурнее</span></button>
      <button class="tr-thumb" aria-label="Потяни огонёк вверх или вниз" role="slider" aria-orientation="vertical" aria-valuemin="-1" aria-valuemax="1" aria-valuenow="0">${flame}</button>
      <button class="tr-lower" aria-label="Спокойнее калия"><span>Спокойнее</span>${up}</button>
    </div>
    <p class="tr-school">Только прогноз. В школе этого опыта не делают.</p>
  </section>
  <section class="tr-answer" hidden>
    <h2>Чем ниже, тем легче отдать электрон</h2>
    <p>У каждого атома один внешний электрон. С каждым новым слоем он дальше от ядра.</p>
    <div class="tr-titles"><span>Группа 1</span><span>Модель<br>атома</span><span>Радиус,<br>пм</span><span>Первая энергия<br>ионизации, кДж/моль</span></div>
    ${atoms.map(model).join('')}
    <footer><button class="tr-again">${redo} Ещё раз</button><button class="tr-details">Данные RSC · Узнать больше ›</button></footer>
  </section>
  <div class="tr-note">Дома не повторяй: этот опыт делает учитель за защитным экраном.</div>`;
