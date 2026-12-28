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
  'Образцы формы в проекте — А. В. Висковатов, ч. 16, рис. 2190 и ч. 10, рис. 1314.',
];

export function card(host: HTMLElement) {
  document.title = 'Рассвет гонца · Бородино';
  const line = document.createElement('button');
  line.type = 'button';
  line.setAttribute('aria-description', 'О донесении, источниках и допущениях. Нажмите для продолжения.');
  line.style.cssText = `
    position: absolute; bottom: 3.7vh; left: 50%; transform:translateX(-50%);
    color: #f6e9ce; font: 500 clamp(14px,1.2vw,30px) Georgia,serif;
    letter-spacing:.024em; text-shadow:0 1px 4px #0a0b12,0 2px 12px #020208;
    background:none; border:0; padding: .38em; white-space:nowrap; cursor:pointer;
  `;
  let index = 0, hint = '', fading = 0;
  function show(i: number) {
    index = i % lines.length;
    line.style.opacity = index || hint ? '1' : String(1 - fading);
    line.textContent = index === 0 && hint ? hint : lines[index];
    line.style.fontSize = 'clamp(15px,1.16vw,30px)';
    if (line.offsetWidth > innerWidth * .94)
      line.style.fontSize = (parseFloat(getComputedStyle(line).fontSize) * innerWidth * .94 / line.offsetWidth) + 'px';
  }
  line.addEventListener('click', () => show(index + 1));
  addEventListener('keydown', e => {
    if (e.key === 'Escape') show(0);
    if (e.code === 'KeyI') show(index + 1);
  });
  addEventListener('resize', () => show(index));
  host.appendChild(line);
  show(0);
  let raised = false;
  return (inSaddle: boolean, blocked = false, standing = false, arrival = 0) => {
    if (arrival !== fading) {
      fading = arrival;
      if (!index && !hint) line.style.opacity = String(1 - fading);
    }
    const next = blocked ? 'Тесно. Для спуска нужно место сбоку.' : standing ? 'E · снова в седло' : '';
    if (next !== hint) { hint = next; show(index) }
    if (raised === inSaddle) return;
    raised = inSaddle;
    line.style.top = inSaddle ? '2.5vh' : '';
    line.style.bottom = inSaddle ? '' : '3.7vh';
    line.style.left = inSaddle ? '2.4vw' : '50%';
    line.style.transform = inSaddle ? 'none' : 'translateX(-50%)';
  };
}
