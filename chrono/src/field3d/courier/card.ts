// The same page numbers as the cartridge's mikhailovsky-danilevsky-1840-2
// and c10-bogdanovich-t2-1859-doc editions. No quotation or invented name.
const lines = [
  'Бородино  ·  27 августа (8 сентября) 1812 года',
  'E · сесть или спешиться     W / S · ход     A / D · поворот     Пробел · стой     V · вид',
  'Мышь · оглянуться     C · прямо     R · к началу     I · дальше',
  'На рассвете Кутузов продиктовал донесение государю. Пакет у вас.',
  'О победе в донесении нет ни слова. Армия отходит к Можайску.',
  'Имя гонца неизвестно. Молодой офицер, его одежда и конь — допущение.',
  'Место диктовки, расположение лагеря, дорога и погода — допущение.',
  'Люди у огня, брошенные вещи, маршрут колонны и повозки — допущение.',
  'Сломанные оси, деревья и следы боя на поле — допущение.',
  'Жесты, голоса, посадка и путь гонца — допущение.',
  'А. И. Михайловский-Данилевский. Описание Отечественной войны 1812 года. Ч. 2, 1840, с. 253.',
  'М. И. Богданович. История Отечественной войны 1812 года. Т. 2, 1859, с. 229–230.',
  'Пригорок, трубка у встречного, мост, вид домов и слова наблюдателя — реконструкция.',
  'Дороги сходились перед Можайском. А. П. Ермолов, Записки, с. 196–197.',
  'На передовой была зрительная трубка. Михайловский-Данилевский, ч. 2, с. 268.',
  'Гул людей · mamuts@gma... · radio aporee 22040_25598 · Лиссабон · фрагмент, CC BY 3.0',
  'А. В. Висковатов. Ч. 16, рис. 2190 — профиль офицера. Ч. 10, рис. 1308 — сума гренадера.',
];

export function card(host: HTMLElement, readSource: () => boolean) {
  document.title = 'Рассвет гонца · Бородино';
  const bar = document.createElement('div'), line = document.createElement('button');
  const back = document.createElement('button');
  const frame = window.frameElement;
  const home = frame?.getAttribute('data-home');
  bar.append(line);
  if (home) {
    back.textContent = 'Esc · ' + home;
    back.onclick = () => frame?.dispatchEvent(new Event('return'));
    bar.append(back);
  }
  line.type = 'button';
  line.setAttribute('aria-description', 'О донесении, источниках и допущениях. Нажмите для продолжения.');
  bar.style.cssText = `
    display:flex; align-items:baseline; gap:1.2em;
    position: absolute; bottom: 3.7vh; left: 50%; transform:translateX(-50%);
    color: #f6e9ce; font: 500 clamp(14px,1.2vw,30px) Georgia,serif;
    letter-spacing:.024em; text-shadow:0 1px 4px #0a0b12,0 2px 12px #020208;
    background:none; border:0; padding: .38em; white-space:nowrap; cursor:pointer;
  `;
  line.style.cssText = back.style.cssText = 'padding:0;color:inherit;background:none;border:0;font:inherit;letter-spacing:inherit;cursor:pointer;text-shadow:inherit';
  back.style.opacity = '.78';
  let index = 0, hint = '', fading = 0;
  function show(i: number) {
    index = i % lines.length;
    bar.style.opacity = index || hint ? '1' : String(1 - fading);
    line.textContent = index === 0 && hint ? hint : lines[index];
    bar.style.fontSize = 'clamp(15px,1.16vw,30px)';
    if (bar.offsetWidth > innerWidth * .94)
      bar.style.fontSize = (parseFloat(getComputedStyle(bar).fontSize) * innerWidth * .94 / bar.offsetWidth) + 'px';
  }
  const flip = () => show(readSource() ? 0 : index + 1);
  line.addEventListener('click', flip);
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
  let raised = false;
  return (inSaddle: boolean, blocked = false, standing = false, arrival = 0, detail = '') => {
    if (arrival !== fading) {
      fading = arrival;
      if (!index && !hint) bar.style.opacity = String(1 - fading);
    }
    const next = detail || (blocked ? 'Тесно. Для спуска нужно место сбоку.' : standing ? 'E · снова в седло' : inSaddle ? '' : 'Вы — гонец. Пакет для государя у вас.   E · в седло   I · о донесении');
    if (next !== hint) { hint = next; show(index) }
    if (raised === inSaddle) return;
    raised = inSaddle;
    bar.style.top = inSaddle ? '2.5vh' : '';
    bar.style.bottom = inSaddle ? '' : '3.7vh';
    bar.style.left = inSaddle ? '2.4vw' : '50%';
    bar.style.transform = inSaddle ? 'none' : 'translateX(-50%)';
  };
}
