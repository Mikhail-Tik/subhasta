import { COPPER, grams, massOf, oxygenFor } from './chemistry';

/* One line at the foot of the picture; a press turns it. First what is seen, then the answer, then what is known and what is ours. */
export const LINES = [
  'Была медь, стал чёрный порошок. И он тяжелее. Откуда лишнее?',
  `Из воздуха.  2Cu + O₂ = 2CuO.  ${grams(COPPER)} + ${grams(oxygenFor(COPPER))} = ${grams(massOf(COPPER, 1))}`,
  'В отчёте за 1756 год Ломоносов пишет, что нагревал металлы в запаянных сосудах: прибавляется ли вес от одного жара.',
  'Лаборатория на Васильевском острове, осень 1756 года. Он руководил ею до 1757 года.',
  'Какой это был металл, в отчёте не сказано. Медь взяли мы. Числа на весах посчитали мы.',
  'Стол, вещи на нём, рубаха, жаровня и погода — реконструкция. Точные весы держали подальше от огня.',
  'М. В. Ломоносов. Полное собрание сочинений. Т. 10, с. 392. Т. 9, с. 34–43. По электронному изданию ФЭБ.',
  'Ломоносов: краткий энциклопедический словарь, 1999, с. 215.',
];

export function card(host: HTMLElement, look: () => void) {
  document.title = 'Лаборатория Ломоносова · 1756';
  const style = document.createElement('style');
  style.textContent = `
    .lm { position:absolute; inset:0; pointer-events:none; color:#f4ead6; font-family:'Cormorant Garamond',Georgia,serif; text-shadow:0 1px 3px #0b0806,0 0 14px #0b0806cc; }
    .lm button { font:inherit; color:inherit; background:none; border:0; padding:.4em; cursor:pointer; pointer-events:auto; text-shadow:inherit; }
    .lm button:focus-visible { outline:1px solid #e8c98a; outline-offset:2px }
    .lm-line { position:absolute; left:50%; bottom:3.4vh; transform:translateX(-50%); width:max-content; max-width:min(92vw,60em); font-size:clamp(17px,1.42vw,36px); font-weight:600; letter-spacing:.012em; line-height:1.25; text-align:center }
    .lm-tag { position:absolute; left:0; top:0; white-space:nowrap; font-weight:600; font-size:clamp(17px,1.36vw,34px); font-variant-numeric:lining-nums tabular-nums; line-height:1.15; will-change:transform }
    .lm-tag small { display:block; font-size:.74em; font-weight:600; opacity:.86; letter-spacing:.03em }
    .lm-tag { text-align:center }
    .lm-tag::before { content:''; position:absolute; z-index:-1; inset:-.35em -1.1em; background:radial-gradient(closest-side,#0b0806b8,#0b080600) }
    .lm::before { content:''; position:absolute; inset:auto 0 0; height:13vh; background:linear-gradient(#0b080600,#0b0806a6) }`;
  const box = document.createElement('div');
  box.className = 'lm';
  const tag = (side: string, small: string, big: string): HTMLElement => {
    const t = document.createElement('div');
    t.className = 'lm-tag ' + side;
    t.innerHTML = `<small>${small}</small>${big}`;
    box.append(t);
    return t;
  };
  const left = tag('l', 'до огня', grams(COPPER)), right = tag('r', 'после огня', grams(massOf(COPPER, 1)));
  const line = document.createElement('button');
  line.type = 'button';
  line.className = 'lm-line';
  line.setAttribute('aria-live', 'polite');
  let index = 0;
  const show = (i: number): void => { index = (i + LINES.length) % LINES.length; line.textContent = LINES[index]!; };
  line.addEventListener('click', () => show(index + 1));
  addEventListener('keydown', (e) => {
    if (e.code === 'KeyI') show(index + 1);
    if (e.code === 'KeyV') look();
    if (e.key === 'Escape') show(0);
  });
  box.append(line);
  host.append(style, box);
  show(0);
  return {
    show,
    /** the two figures stand under their pans, in pixels of the page */
    put(l: [number, number], r: [number, number]): void {
      /* never down into the line at the foot */
      const foot = innerHeight * .9 - left.offsetHeight * 1.5, low = (y: number): string => Math.min(y, foot).toFixed(1);
      left.style.transform = `translate(${l[0].toFixed(1)}px,${low(l[1])}px) translate(-50%,.35em)`;
      right.style.transform = `translate(${r[0].toFixed(1)}px,${low(r[1])}px) translate(-50%,.35em)`;
    },
  };
}
