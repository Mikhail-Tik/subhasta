import { choices, urgent } from './crossings';
// The same page numbers as the cartridge's mikhailovsky-danilevsky-1840-2
// and c10-bogdanovich-t2-1859-doc editions.
// Only the free ride mixes in control hints and a present-tense opening.
// A source can also be read after the courier has let go of the packet.
export const dawn='На рассвете Кутузов продиктовал донесение государю.';
const fieldNotes=[
  'О победе в донесении нет ни слова, отмечает Михайловский-Данилевский (ч. 2, с. 253–254). Ермолов счёл рапорт победным (Записки, с. 197). Армия отходит к Можайску.',
  'В приведённых описаниях не назван гонец, которого ты играешь. Молодой офицер, его одежда и конь — допущение.',
  'В рапорте указана позиция при Бородине. Ночью штаб был в Татаринове. Михайловский-Данилевский, ч. 2, с. 252–253. Богданович, т. 2, с. 230.',
  'Утро на поле описано как сумрачное. Направление лучей и просветы в облаках — реконструкция. Михайловский-Данилевский, ч. 2, с. 267.',
  'Место диктовки, расположение лагеря, дорога и погода — допущение.',
  'Люди у огня, брошенные вещи, маршрут колонны и повозки — допущение.',
  'Сломанные оси, деревья и следы боя на поле — допущение.',
  'Жесты, голоса, посадка и путь гонца — допущение.',
  'А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 253.',
  'М. И. Богданович. История Отечественной войны 1812 года. Т. 2, 1859, с. 229–230.',
  'Пригорок, трубка у встречного, мост, вид домов и слова наблюдателя — реконструкция.',
  'Дороги сходились перед Можайском. А. П. Ермолов, Записки, с. 196–197.',
  'Распахнутые ворота ведут во двор у спуска. Ворота, этот двор и стоящие рядом подводы — реконструкция.',
  'На передовой была зрительная трубка. Михайловский-Данилевский, ч. 2, с. 268.',
];
const wellNote='Колодец, крестьянка, голоса и восемь дорожных встреч — реконструкция. Разговоры придуманы по описаниям отступления.';
const credits=[
  'Гул людей · mamuts@gma... · radio aporee 22040_25598 · Лиссабон · фрагмент, CC BY 3.0',
  'А. В. Висковатов. Ч. 16, рис. 2190 — профиль офицера. Ч. 10, рис. 1308 — сума гренадера.',
];
export const retreat='«Русские войска всё утро отходили назад». Михайловский-Данилевский, ч. 2, 1840, с. 269.';
export const reception='30 августа (11 сентября) 1812 года донесение получили в Петербурге и прочли в Невском монастыре. Между датами рапорта и чтения три дня. Время в пути до минуты неизвестно. М. И. Богданович, т. 2, 1859, с. 231.';
export const newspaper='По Богдановичу, «Северная почта» от 31 августа (12 сентября) напечатала рапорт без строк об отступлении за Можайск. М. И. Богданович, т. 2, 1859, с. 229–230, примечание о № 70.';
export const sources=[
  retreat,dawn,...fieldNotes,wellNote,...credits,
];

export const lines = [
  'Под Бородином  ·  27 августа (8 сентября) 1812 года',
  'E · сесть или спешиться     W / S · ход     A / D · поворот     Пробел · стой     V · вид',
  'Мышь · оглянуться     C · прямо     Shift · вглядеться     R · к началу     I · дальше',
  dawn+' Пакет у тебя.',
  ...fieldNotes,
  wellNote+' У предмета X · взять, I · источник.',
  'У трубы пробел · смотреть, колесо · навести резкость, Shift и колесо · приблизить, X · вернуть.',
  ...credits,
];

export function card(host: HTMLElement, readSource: () => boolean, act: () => void, pass: () => void) {
  document.title = 'Рассвет гонца · Бородино';
  const bar = document.createElement('div'), line = document.createElement('button');
  const back = document.createElement('button');
  const frame = window.frameElement;
  const home = frame?.getAttribute('data-home');
  const other=document.createElement('button');
  other.type='button';
  other.textContent='Z  '+urgent;
  other.onclick=()=>{pass();other.blur()};
  bar.append(line,other);
  if (home) {
    back.textContent = 'Esc · ' + home;
    back.onclick = () => frame?.dispatchEvent(new Event('return'));
    bar.append(back);
  }
  line.type = 'button';
  line.setAttribute('aria-description', 'О донесении, источниках и допущениях. Нажми для продолжения.');
  bar.style.cssText = `
    display:flex; align-items:baseline; gap:1.2em;
    position: absolute; bottom: 3.7vh; left: 50%; transform:translateX(-50%);
    color: #f6e9ce; font: 500 clamp(14px,1.2vw,30px) Georgia,serif;
    letter-spacing:.024em; text-shadow:0 1px 4px #0a0b12,0 2px 12px #020208;
    background:none; border:0; padding: .38em; white-space:nowrap; cursor:pointer;
  `;
  other.style.cssText = line.style.cssText = back.style.cssText = 'padding:0;color:inherit;background:none;border:0;font:inherit;letter-spacing:inherit;cursor:pointer;text-shadow:inherit';
  back.style.opacity = '.78';
  const actions = new Set(['Смотреть','Напоить','Вода','Вернуть','Зачерпнуть','Придержать','Спешиться','Взять','В седло']);
  let active=false;
  let index = 0, hint = '', fading = 0;
  function show(i: number) {
    index = i % lines.length;
    bar.style.opacity = index || hint ? '1' : String(1 - fading);
    line.textContent = index === 0 && hint ? hint : lines[index];
    const answering=!index&&hint===choices;
    const speech=!index&&hint.startsWith('«')&&hint.endsWith('»');
    other.style.display=answering?'':'none';
    active=!index && (actions.has(hint) || answering);
    line.style.background=other.style.background=answering?'linear-gradient(transparent,rgba(20,15,10,.74) 26% 77%,transparent)':'none';
    line.style.padding=other.style.padding=answering?'.53em .55em':'0';
    line.style.fontStyle=speech?'italic':'normal';
    bar.style.fontSize = answering||speech?'clamp(25px,2.34vw,51px)':active ? 'clamp(23px,1.96vw,46px)' : 'clamp(17px,1.38vw,34px)';
    line.title=active ? (hint==='Смотреть'?'Пробел':hint==='Придержать'?'Пробел':'X')+' · '+hint+'    I · источник' : 'I · о донесении и источниках';
    back.style.display=active?'none':'';
    bar.style.pointerEvents=bar.style.opacity==='0'?'none':'auto';
    if (bar.offsetWidth > innerWidth * .94)
      bar.style.fontSize = (parseFloat(getComputedStyle(bar).fontSize) * innerWidth * .94 / bar.offsetWidth) + 'px';
  }
  const flip = () => show(readSource() ? 0 : index + 1);
  line.addEventListener('click', () => {if(active && !index)act();else flip();line.blur()});
  line.addEventListener('contextmenu',e=>{e.preventDefault();flip()});
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      e.preventDefault();
      if (index || !home) show(0);
      else back.click();
    }
    if (e.code === 'KeyI' && !e.repeat) flip();
  });
  addEventListener('resize', () => show(index));
  host.appendChild(bar);
  show(0);

  return (inSaddle: boolean, blocked = false, standing = false, arrival = 0, detail = '', x=50, y=81, quiet=false) => {
    if (arrival !== fading) {
      fading = arrival;
      if (!index && !hint) {
        bar.style.opacity = String(1 - fading);
        bar.style.pointerEvents=fading===1?'none':'auto';
      }
    }
    const next = detail || (quiet?'': (blocked ? 'Тесно. Для спуска нужно место сбоку.' : standing ? 'В седло' : inSaddle ? '' : 'Ты гонец. У тебя пакет для государя.   E · в седло   I · о донесении'));
    if (next !== hint) { hint = next; show(index) }
    const nearby=active && hint!==choices;
    bar.style.top = nearby ? y+'%' : '';
    bar.style.bottom = nearby ? '' : '5.3vh';
    bar.style.left = (nearby ? x : 50)+'%';
    bar.style.transform = nearby ? 'translate(-50%,-50%)' : 'translateX(-50%)';
  };
}
