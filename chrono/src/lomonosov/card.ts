import { drachms, grains, grams } from './chemistry';
import type { Entry } from './trial';

/* What is known and what is ours, one line at a time (key I). */
export const LINES = [
  'В отчёте за 1756 год Ломоносов пишет, что нагревал металлы в запаянных сосудах: прибавляется ли вес от одного жара.',
  'Лаборатория на Васильевском острове, 1756 год. Отчёт написан в октябре и ноябре, а месяца опыта в нём нет: снег за окном — наш выбор. Он руководил ею до 1757 года.',
  'Какой это был металл, в отчёте не сказано. Медь взяли мы. Ваши числа считает уравнение 2Cu + O₂ = 2CuO.',
  'В лабораторном журнале 1751 года он весит гранами и драхмами. Граммы здесь — перевод на сегодня: гран — это 62,2 мг.',
  'О запаянных сосудах он записал, что «славного Роберта Боила мнение ложно», ибо «без пропущения внешнего воздуха вес сожженного металла остается в одной мере». Вскрывал ли он их, в отчёте не сказано.',
  'Свист описали другие. Роберт Бойль в 1673 году услышал, как в надломленную реторту ворвался воздух, но взвесил олово уже после и решил, что вес прибавил огонь.',
  'Лавуазье в 1774 году взвесил реторту до вскрытия: вес прежний. Воздух входил со свистом пять или шесть секунд, и только тогда она потяжелела.',
  'Когда воздуха мало, а меди много, под чёрным слоем остаётся и красный оксид Cu₂O. Мы считаем по чёрному CuO: на вес сосуда это не влияет, кислорода внутри столько же.',
  'О чём спорят: чисел 1756 года нет, журнал не сохранился, и историки по-разному судят, насколько точно он мог это взвесить.',
  'Сосуд, двадцать гран меди в нём, свинец под его вес и жар, при котором стекло лопается, выбрали мы. Первую реторту Бойля тоже разорвало на углях, «с шумом, как от выстрела».',
  'У огня время идёт в девяносто раз быстрее. Горячая реторта Лавуазье весила на гран меньше холодной; насколько легче кажется чашка, оценили мы.',
  'Ему помогали Василий Клементьев, его ученик, с 30 июля 1756 года лаборатор, и два истопника. Клементьев искал в тот год зелёные звёздки для фейерверков, а диссертацию написал об увеличении веса металлов после осаждения.',
  'Зал, стол, вещи на нём, рубаха, жаровня и погода — реконструкция. Точные весы держали подальше от огня.',
  'М. В. Ломоносов. Полное собрание сочинений. Т. 10, с. 392–393. Т. 9, с. 34–43, 669, 676. Т. 2, с. 371–438. По электронному изданию ФЭБ, со сканом не сверено.',
  'R. Boyle. Works. London, 1772. Vol. III, p. 719–720. A. L. Lavoisier. Œuvres. Paris, 1862. T. II, p. 105–120. По распознанному тексту сканов archive.org.',
  'Ломоносов: краткий энциклопедический словарь, 1999, с. 215. Рубаха: музей Виктории и Альберта, O13939, 1740–1780.',
];

/** the viewer's own number taken apart, for whoever asks: nothing is said of it unasked */
export function parts(notes: readonly Entry[]): string[] {
  const e = [...notes].reverse().find((n) => n.sum && !n.vessel), s = e?.sum;
  if (!e || !s) return [];
  const one = (x: number): string => x.toFixed(1).replace('.', ','), out = [`Ваши ${grains(e.grains)}: меди было ${Math.round(s.metal)}`];
  if (s.added > .4) out.push(`потом досыпано ${one(s.added)}`);
  if (s.came > .05) out.push(`в огне прибыло ${one(s.came)}`);
  if (s.fell > .05) out.push(`просыпалось ${one(s.fell)}`);
  if (s.hid > .05) out.push(`горячая чашка казалась легче на ${one(s.hid)}`);
  return [out.join(', ') + '.' + (s.burnt < .97 ? ` Если бы вся медь прогорела, прибыло бы ${one((s.metal + s.added) / 4)}.` : '')];
}

/** the dish of copper and sand worked out, once the viewer has given his own answer; before that only what burns and what does not */
export function solved(notes: readonly Entry[]): string[] {
  const at = notes.map((n) => n.mix).lastIndexOf('answer'), mine = notes[at], from = notes.slice(0, Math.max(0, at));
  const raw = [...from].reverse().find((n) => n.mix === 'raw'), out = [...from].reverse().find((n) => n.mix === 'fired' && !n.hot);
  if (notes.slice(at + 1).some((n) => n.mix)) return ['Песок в огне не меняется. Прибавляется только кислород, а медь берёт его всегда в одном отношении.'];
  if (!mine || !raw || !out) return [];
  const n = (x: number, k = 4): string => String(+x.toFixed(k)).replace('.', ','), g = out.grains - raw.grains, of = mine.of ?? 72, m = 10, cu = m * of / 100, o = cu / 4;
  return [
    ...(mine.touched ? [mine.touched === 'added' ? 'Меди в чашке стало больше, чем положил Клементьев: вы подсыпали её из плошки. По весу теперь не узнать, сколько было сначала.' : 'Часть просыпалась, и вес убыл вместе с ней. По весу теперь не узнать, сколько было сначала.']
      : g <= 0 ? ['Чашка не прибавила в весе: медь не успела соединиться с кислородом.']
      : [`Ваши числа: ${out.grains} − ${raw.grains} = ${g}. Песок не изменился, это кислород.`,
        `2Cu + O₂ = 2CuO: 128 частей меди берут 32 части кислорода, вчетверо меньше. Значит, меди сгорело ${g} · 4 = ${g * 4}, это ${n(g * 400 / raw.grains, 1)} % от ${raw.grains}.`,
        ...(g * 4 < of ? [`Клементьев положил ${of}: сгорела не вся медь. Держите чашку в огне, пока вес не перестанет расти.`] : [])]),
    `Задача, похожая на экзаменационную. Смесь меди с песком массой ${m} г прокалили на воздухе до постоянной массы. Масса твёрдого остатка ${n(m + o)} г. Вычислите массовую долю меди в исходной смеси.`,
    `Решение: 2Cu + O₂ = 2CuO; m(O₂) = ${n(m + o)} − ${m} = ${n(o)} г; n(O₂) = ${n(o)} : 32 = ${n(o / 32, 6)} моль; n(Cu) = 2 · ${n(o / 32, 6)} = ${n(o / 16, 6)} моль; m(Cu) = ${n(o / 16, 6)} · 64 = ${n(cu)} г; доля ${n(cu)} : ${m} = ${n(cu / m * 100, 1)} %.`,
    '«До постоянной массы» значит: греют, пока вес не перестанет расти, то есть пока вся медь не прореагирует.',
    'И запаянный сосуд. В нём 6,4 г меди и 2,24 л кислорода (н. у.). Сосуд прокалили до полного превращения меди в оксид меди(II). Найдите массу оксида. Изменилась ли масса сосуда с содержимым?',
    'Решение: n(Cu) = 6,4 : 64 = 0,1 моль; n(O₂) = 2,24 : 22,4 = 0,1 моль, нужно 0,05 моль, кислород в избытке. m(CuO) = 0,1 · 80 = 8 г, кислорода осталось 1,6 г. Было 6,4 + 3,2 = 9,6 г, стало 8 + 1,6 = 9,6 г: масса та же.',
    'Чашку с песком придумали мы: записи о такой проверке нет. Задачи тоже наши, в духе задания 28 ЕГЭ и задания 22 ОГЭ.',
  ];
}

export function card(host: HTMLElement, signal: AbortSignal, sums: () => string[] = () => []) {
  document.title = 'Лаборатория Ломоносова · 1756';
  const style = document.createElement('style');
  style.textContent = `
    .lm { position:absolute; inset:0; pointer-events:none; color:#f4ead6; font-family:'Cormorant Garamond',Georgia,serif; font-weight:600; text-shadow:0 1px 3px #0b0806,0 0 14px #0b0806cc; user-select:none; -webkit-user-select:none }
    .lm::before { content:''; position:absolute; inset:auto 0 0; height:15vh; background:linear-gradient(#0b080600,#0b0806a6) }
    .lm button { font:inherit; color:inherit; background:none; border:0; padding:.4em .6em; cursor:pointer; pointer-events:auto; text-shadow:inherit }
    .lm button:focus-visible { outline:1px solid #e8c98a; outline-offset:2px }
    .lm-line { position:absolute; left:50%; bottom:4.4vh; transform:translateX(-50%); width:max-content; max-width:min(92vw,46em); font-size:clamp(18px,1.55vw,38px); letter-spacing:.012em; line-height:1.25; text-align:center; transition:opacity .45s }
    .lm-keys { position:absolute; left:50%; bottom:1.1vh; transform:translateX(-50%); width:max-content; max-width:92vw; text-align:center; font-size:clamp(14px,1vw,24px); opacity:.86; transition:opacity 1.2s }
    .lm-i { position:absolute; right:1.2vw; top:1.6vh; font-size:clamp(17px,1.3vw,32px); min-width:44px; min-height:44px }
    .lm-tag,.lm-name { position:absolute; left:0; top:0; white-space:nowrap; text-align:center; font-size:clamp(20px,1.62vw,42px); font-weight:700; text-shadow:0 0 2px #0b0806,0 1px 4px #0b0806,0 0 12px #0b0806,0 0 26px #0b0806cc; font-variant-numeric:lining-nums tabular-nums; line-height:1.12; will-change:transform; transition:opacity .3s }
    .lm-tag small { display:block; font-size:.86em; letter-spacing:.015em }
    .lm-tag::before,.lm-name::before { content:''; position:absolute; z-index:-1; inset:-.55em -1.5em; background:radial-gradient(closest-side,#0b0806b8,#0b080678 55%,#0b080600) }
    .lm-name { font-size:clamp(19px,1.45vw,36px) } .lm-name b { font-weight:600; color:#f0cf93 }`;
  const box = document.createElement('div');
  box.className = 'lm';
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag); e.className = name; e.textContent = text; box.append(e); return e;
  };
  const left = add('div', 'lm-tag'), right = add('div', 'lm-tag'), pot = add('div', 'lm-tag'), name = add('div', 'lm-name');
  const line = add('div', 'lm-line'), keys = add('div', 'lm-keys'), about = add('button', 'lm-i', 'Что здесь известно');
  line.setAttribute('aria-live', 'polite');
  about.type = 'button';
  keys.textContent = matchMedia('(pointer: coarse)').matches ? 'Ведите пальцем, чтобы смотреть. Коснитесь вещи, чтобы взять. Коснитесь пола, чтобы подойти.'
    : 'Нажмите на вещь, чтобы взять. Тяните мышью, чтобы осмотреться. W A S D, чтобы ходить. Колесо, чтобы наклониться.';
  let story = '', fact = -1, timer = 0;
  const show = (s: string): void => {
    if (line.textContent === s) return;
    line.style.opacity = '0';
    clearTimeout(timer);
    timer = window.setTimeout(() => { line.textContent = s; line.style.opacity = '1'; }, line.textContent ? 380 : 0);
  };
  const next = (): void => { const all = [...sums(), ...LINES]; fact = fact + 1 < all.length ? fact + 1 : -1; show(fact < 0 ? story : all[fact]!); about.textContent = fact < 0 ? 'Что здесь известно' : 'Дальше'; };
  about.addEventListener('click', next);
  addEventListener('keydown', (e) => { if (e.code === 'KeyI' && !e.repeat) next(); }, { signal });
  host.append(style, box);
  const set = (e: HTMLElement, at: [number, number] | null, html: string, dy = '.35em'): void => {
    e.style.opacity = at && html ? '1' : '0';
    if (!at || !html) return;
    if (e.dataset.t !== html) { e.dataset.t = html; e.innerHTML = html; }
    /* never down into the line at the foot, never off the side */
    const w = e.offsetWidth / 2 + 12, y = Math.min(at[1], innerHeight * .885 - e.offsetHeight * 1.4), x = Math.max(w, Math.min(innerWidth - w, at[0]));
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${dy})`;
  };
  return {
    /** the line that leads; facts called up by the viewer stand over it until they are turned through */
    say(s: string): void { if (s === story) return; story = s; if (fact < 0) show(s); },
    left: (at: [number, number] | null, small = '', big = '') => set(left, at, at ? `<small>${small}</small>${big}` : ''),
    right: (at: [number, number] | null, small = '', big = '') => set(right, at, at ? `<small>${small}</small>${big}` : ''),
    pot: (at: [number, number] | null, small = '', big = '') => set(pot, at, at ? `<small>${small}</small>${big}` : ''),
    name: (at: [number, number] | null, what = '', act = '') => set(name, at, at ? `${what}${act ? ` <b>${act}</b>` : ''}` : '', '-2.1em'),
    quiet(): void { keys.style.opacity = '0'; },
    remove(): void { clearTimeout(timer); box.remove(); style.remove(); },
  };
}

/** the page of the journal where the viewer's own weighings are written: ink that comes letter by letter */
export function page() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 1440;
  const g = c.getContext('2d')!, lines: string[] = [];
  let shown = 0, dirty = true;
  const total = (): number => lines.reduce((s, l) => s + l.length, 0);
  return {
    canvas: c,
    write(e: Entry, first: Entry | undefined, given?: { copper: number; sand: number } | null): void {
      if (e.mix) {
        lines.push(e.mix === 'raw' ? `медь с песком:  ${drachms(e.grains)}` : e.mix === 'fired' ? `${e.hot ? 'из огня, горячая' : 'из огня'}:  ${drachms(e.grains)}` : `меди было:  ${grains(e.grains)}`);
        if (e.mix === 'answer' && given) lines.push(`Клементьев:  ${given.copper} и песку ${given.sand}`);
        while (lines.length > 9) shown -= lines.shift()!.length;
        return;
      }
      if (e.vessel) {
        const g = e.grains, how = g === 0 ? 'столько же' : g > 0 ? `прибыло ${grains(g)}` : `убыло ${grains(-g)}`;
        lines.push(`${e.vessel === 'open' ? 'сосуд вскрыт' : e.vessel === 'fired' ? e.hot ? 'сосуд из огня, горячий' : 'сосуд из огня' : 'сосуд запаян'}:  ${e.vessel === 'sealed' && g === 0 ? 'ровно со свинцом' : how}`);
        while (lines.length > 9) shown -= lines.shift()!.length;
        return;
      }
      const what = e.burnt ? (e.hot ? 'из огня, горячая' : 'из огня') : 'медь';
      lines.push(`${what}:  ${drachms(e.grains)}`);
      if (first && e.burnt && !e.hot) lines.push(e.grains > first.grains ? `прибыло ${grains(e.grains - first.grains)}` : e.grains < first.grains ? `убыло ${grains(first.grains - e.grains)}` : 'сколько было, столько и есть');
      while (lines.length > 9) shown -= lines.shift()!.length;
    },
    /** true when the page has changed */
    step(dt: number): boolean {
      const all = total();
      if (shown < all) { shown = Math.min(all, shown + dt * 17); dirty = true; }
      if (!dirty) return false;
      dirty = false;
      g.clearRect(0, 0, c.width, c.height);
      g.fillStyle = 'rgba(46,28,15,.93)';
      g.font = "italic 600 72px 'Cormorant Garamond', Georgia, serif";
      let left = shown;
      lines.forEach((l, i) => { const n = Math.max(0, Math.floor(left)); left -= l.length; g.save(); g.translate(92, 720 + i * 80); g.rotate(-.012 + .006 * Math.sin(i * 2.3)); g.fillText(l.slice(0, n), 0, 0); g.restore(); });
      return true;
    },
    get writing(): boolean { return shown < total(); },
  };
}
export const both = (g: number): string => `${grains(g)} · ${grams(g)}`;
