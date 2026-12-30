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
  'Очаг стоит посреди зала под кирпичным сводом: так просили строить в 1745 году, своды разобрали в 1811–1812. Из чего был пол, мы не нашли, плитки наши.',
  'К августу 1752 года лабораторию перестроили. Что изменилось, мы не прочитали, поэтому стены и печи в 1752 и 1756 годах здесь одни и те же.',
  'М. В. Ломоносов. Полное собрание сочинений. Т. 10, с. 392–393. Т. 9, с. 28, 34–43, 668–669, 676. Т. 2, с. 371–438. По электронному изданию ФЭБ, со сканом не сверено.',
  'R. Boyle. Works. London, 1772. Vol. III, p. 719–720. A. L. Lavoisier. Œuvres. Paris, 1862. T. II, p. 105–120. По распознанному тексту сканов archive.org.',
  'Ломоносов: краткий энциклопедический словарь, 1999, с. 215–216. Рубаха: музей Виктории и Альберта, O13939, 1740–1780.',
];

/** the same for the glass of 1752 */
export const GLASS_LINES = [
  'Осадки металлов он сплавлял с белой фриттой и искал стёкла для мозаики. Опытов вышло «больше четырех тысяч», напишет он в 1764 году.',
  'Три стекла взяты из его лабораторного журнала 1751 года. № 65: купорос и постоянная щёлочь, осадок светло-зелёный, стекло «берилловое». № 5: купорос и животная щёлочь, осадок серо-зеленоватый, стекло «цвета печени».',
  'Третье из таблицы VIII, № 3: пурпура минерального три грана, фритты четыре драхмы. Прозрачное, «после обжигания красное».',
  'Сколько медного осадка он брал на пробу, мы в журнале не нашли. Три грана и для меди выбрали мы, как у золота.',
  'Животная щёлочь — это аммиак. По примечаниям издания, он полностью или частично восстанавливает медь до закиси, Cu₂O, и стекло выходит бурым. Но в пробе № 74 тоже аммиак, а стекло голубое: правило не без исключений.',
  'Уравнение с аммиаком составили мы. Думаем, что часть его осталась в сухом осадке. Состав осадка № 5 не записан, поэтому меди в нём мы кладём столько же, сколько в № 65. И то, что в буром стекле так изменилось 85 % меди, тоже наша цифра.',
  'В учебнике гидроксид меди голубой, а у него осадок светло-зелёный. Вероятно, в щёлоке был поташ, и выпадала основная соль, как малахит: (CuOH)₂CO₃. Это наша догадка.',
  'Золото краснит стекло, только когда вырастет в нём мельчайшими частицами. Для этого стекло греют второй раз. Что происходит с золотом до покраснения, изучали и в наше время: журнал Nature, 2000 год.',
  'Жар печи, время плавки, вид капли, мехи, сосуды и мозаичный цветок придумали мы. Сколько нашатырного спирта растворяет осадок, показано условно. Для чего здесь бочка, полки и печи, рассказываем по общему устройству таких лабораторий. Время у огня идёт быстрее настоящего.',
  'Журнал 1751 года лежит открытым на прошлогодней странице: зимой 1752 года вы повторяете его пробы. Так решили мы.',
  'М. В. Ломоносов. Полное собрание сочинений. Т. 2, с. 371–438, 669, 681, 684–686. Т. 9, с. 28, 34–43. По электронному изданию ФЭБ, со сканом не сверено.',
  'F. E. Wagner et al. Before striking gold in gold-ruby glass. Nature 407, 2000, p. 691–692.',
];

/** the room itself, whichever table one came to: each thing with where it is known from, or said to be ours */
export const ROOM_LINES = [
  'Кабинет вынесли вперёд, к фасаду, и дали ему окно в сад на солнечную сторону; кладовая ушла к задней стене, дверь в неё из зала. Так в энциклопедии «Ломоносов», 1999, статья «Химическая лаборатория».',
  'Двор за окном: лаборатория стояла на участке, отрезанном от Ботанического сада, во дворе Бонова дома. Дом перестраивали и кончили к августу 1752 года (ПСС, т. 9, с. 668), поэтому он в лесах. Деревья, забор, штабеля и сам вид дома: реконструкция.',
  'Микроскоп и термометры, около дюжины, названы в рапорте за май 1752 года (ПСС, т. 9, с. 663, 670). Как они выглядели, мы не нашли: их вид здесь реконструкция.',
  'Книги на полке он купил в Марбурге или ссылается на них сам. Список книг, стоявших именно в лаборатории, нам не встретился. Переплёты, надписи на корешках и место каждой книги: реконструкция.',
  'Чёрной доски, стремянки и ушата в описи и рапортах, которые мы читали, нет: они взяты из музейного макета 1940-х годов, и здесь это реконструкция. Двери с коваными петлями, полки кабинета, ящички, банки и бумаги: реконструкция.',
  'Зеркала в описаниях лаборатории, которые мы прочли, нет. Поэтому нет его и здесь: отражает только вода в ушате. Источники прочитаны в электронном виде, со сканами не сверены.',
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

export interface CardActs { up?: () => void; home(): void; since?: number; keys: Pick<Window, 'addEventListener'>; /** the hearth of 1752 in place of the table of 1756 */ hearth?: boolean; /** the viewer's own table */ free?: boolean; /** what he came for */ want?: string }
export function card(host: HTMLElement, signal: AbortSignal, act: CardActs, sums: () => string[] = () => []) {
  const year = act.hearth ? 1752 : 1756;
  document.title = act.free ? 'Свободный стол химика' : `Лаборатория Ломоносова · ${year}`;
  const style = document.createElement('style');
  style.textContent = `
    .lm { position:absolute; inset:0; pointer-events:none; color:#fff6e2; font-family:'Cormorant Garamond',Georgia,serif; font-weight:600; text-shadow:0 1px 3px #0b0806,0 0 14px #0b0806cc; user-select:none; -webkit-user-select:none }
    .lm::before { content:''; position:absolute; inset:auto 0 0; height:25vh; background:linear-gradient(#0b080600,#0b080699 55%,#0b0806d9); transition:opacity 1s }
    .lm-bare::before { opacity:0 }
    .lm button { font:inherit; color:inherit; background:none; border:0; padding:.4em .6em; cursor:pointer; pointer-events:auto; text-shadow:inherit }
    .lm button:focus-visible { outline:1px solid #e8c98a; outline-offset:2px }
    .lm-foot { position:absolute; left:0; right:0; bottom:max(1.5vh,env(safe-area-inset-bottom)); display:flex; flex-direction:column; align-items:center; gap:.9vh }
    .lm-ask { display:flex; flex-wrap:wrap; justify-content:center; gap:.35em 1.1em; max-width:94vw; font-size:clamp(23px,2.1vw,54px) } .lm-ask:empty { display:none }
    .lm .lm-ask button { color:#ffd98f; min-height:44px; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:.22em } .lm .lm-ask button:hover { color:#fff6e2 }
    .lm-line { position:relative; width:max-content; max-width:min(92vw,40em); font-size:clamp(23px,2.25vw,56px); letter-spacing:.012em; line-height:1.25; text-align:center; transition:opacity .45s }
    .lm .lm-afar .lm-keys, .lm .lm-mute .lm-line { opacity:0 !important }
    .lm-keys { position:relative; width:max-content; max-width:94vw; text-align:center; font-size:clamp(16px,1.35vw,34px); opacity:1; transition:opacity 1.2s }
    .lm .lm-i { position:absolute; right:1.2vw; top:1.6vh; font-size:clamp(19px,1.6vw,40px); min-width:44px; min-height:44px }
    .lm-tag,.lm-name { position:absolute; left:0; top:0; white-space:nowrap; text-align:center; font-size:clamp(23px,2.1vw,54px); font-weight:700; text-shadow:0 0 2px #0b0806,0 1px 4px #0b0806,0 0 12px #0b0806,0 0 26px #0b0806cc; font-variant-numeric:lining-nums tabular-nums; line-height:1.12; will-change:transform; transition:opacity .3s }
    .lm-tag small { display:block; font-size:.86em; letter-spacing:.015em }
    .lm-tag::before,.lm-name::before { content:''; position:absolute; z-index:-1; inset:-.55em -1.5em; background:radial-gradient(closest-side,#0b0806b8,#0b080678 55%,#0b080600) }
    
    .lm-name { font-size:clamp(22px,2vw,50px) } .lm-name b { font-weight:700; color:#ffd98f }
    .lm .lm-out { position:absolute; left:1.2vw; top:1.6vh; font-size:clamp(19px,1.6vw,40px); min-height:44px }
    .lm .lm-back { position:absolute; left:0; top:0; white-space:nowrap; font-size:clamp(24px,2.2vw,56px); font-weight:700; color:#ffe1a4; opacity:0; transition:opacity .35s }
    .lm .lm-back::before { content:''; position:absolute; z-index:-1; inset:-.5em -1.2em; background:radial-gradient(closest-side,#0b0806c8,#0b080684 55%,#0b080600) }
    .lm .lm-back::after { position:absolute; content:''; pointer-events:none }
    .lm .lm-back[data-way=here]::after { left:50%; top:calc(50% + .72em); width:2px; height:1.7em; margin-left:-1px; background:linear-gradient(#ffe1a400,#ffe1a4e6); box-shadow:0 0 .4em #ffb84d99; border-radius:2px }
    .lm .lm-back[data-way=left]::after { content:'‹'; right:100%; top:50%; transform:translateY(-56%) } .lm .lm-back[data-way=right]::after { content:'›'; left:100%; top:50%; transform:translateY(-56%) }
    .lm-ring { position:absolute; left:0; top:0; width:3.4vw; height:3.4vw; margin:-1.7vw 0 0 -1.7vw; opacity:0; transition:opacity .6s }
    .lm-ring::before { content:''; position:absolute; inset:0; border-radius:50%; background:radial-gradient(closest-side,#ffe2a000 52%,#ffe2a0d0 74%,#ffe2a000); animation:lm-ring 1.9s ease-in-out infinite }
    @keyframes lm-ring { 0%,100% { transform:scale(.8); opacity:.35 } 50% { transform:scale(1.12); opacity:1 } }
    .lm-open { position:absolute; left:50%; top:17vh; transform:translateX(-50%); width:max-content; max-width:92vw; text-align:center; opacity:0 }
    .lm-open::before { content:''; position:absolute; z-index:-1; inset:-1.4em -5em; background:radial-gradient(closest-side,#0b0806d0,#0b080690 60%,#0b080600) }
    .lm-open b { display:block; font-weight:600; font-size:clamp(64px,8.4vw,210px); line-height:.95; letter-spacing:.02em; font-variant-numeric:lining-nums }
    .lm-open span { display:block; margin-top:.35em; font-size:clamp(23px,2.3vw,58px); line-height:1.2 }
    /* what is of today is written in another ink than what is of 1752 */
    .lm-eq { position:relative; text-align:center; color:#bfe0ff; font-size:clamp(28px,3vw,76px); letter-spacing:.02em; font-variant-numeric:lining-nums }
    .lm-eq::before { content:''; position:absolute; z-index:-1; inset:-.5em -2em; background:radial-gradient(closest-side,#0b0806d0,#0b080690 60%,#0b080600) }
    .lm .lm-eq button { padding:.1em .12em; min-height:44px; border-radius:.2em } .lm .lm-eq button:hover:not(:disabled) { background:#bfe0ff26 } .lm .lm-eq button:disabled { cursor:default }
    .lm-eq b { color:#ffd98f; font-weight:700; margin-right:.08em } .lm-done b { color:inherit } .lm-put b { display:inline-block; color:#ffd98f; animation:lm-put .9s cubic-bezier(.2,.9,.3,1) } @keyframes lm-put { 0% { transform:translateY(-.5em) scale(1.7); opacity:0 } 45% { transform:none; opacity:1 } } .lm-count { font-size:.5em; min-height:1.3em; color:#fff6e2 }
    @media (prefers-reduced-motion: reduce) { .lm-ring::before { animation:none } }`;
  const box = document.createElement('div');
  box.className = 'lm';
  const add = <K extends keyof HTMLElementTagNameMap>(tag: K, name: string, text = ''): HTMLElementTagNameMap[K] => {
    const e = document.createElement(tag); e.className = name; e.textContent = text; box.append(e); return e;
  };
  const left = add('div', 'lm-tag'), right = add('div', 'lm-tag'), pot = add('div', 'lm-tag'), name = add('div', 'lm-name');
  const line = add('div', 'lm-line'), keys = add('div', 'lm-keys'), about = add('button', 'lm-i', 'Что здесь известно'), out = add('button', 'lm-out', act.hearth ? 'Отойти от огня' : 'Встать из-за стола'), back = add('button', 'lm-back', 'к столу'), ring = add('div', 'lm-ring'), open = add('div', 'lm-open');
  line.setAttribute('aria-live', 'polite');
  about.type = out.type = back.type = 'button';
  if (act.up) out.addEventListener('click', act.up); else out.remove();
  back.addEventListener('click', act.home);
  /* where one is, and who: said once on sitting down */
  open.innerHTML = `<b>${year}</b><span>${act.since && act.since !== year ? 'Та же лаборатория, четыре года спустя.' : 'Петербург, химическая лаборатория.'}<br>Вы Михаил Ломоносов.</span>`;
  if (act.free) open.innerHTML = '<b>Ваш стол</b><span>Лаборатория Ломоносова. Пять веществ и один стакан.<br>' + (act.want ?? 'Смешайте любые два.') + '</span>';
  keys.textContent = matchMedia('(pointer: coarse)').matches ? 'Ведите пальцем, чтобы смотреть. Коснитесь вещи, чтобы взять. Коснитесь пола, чтобы подойти.'
    : 'Нажмите на вещь, чтобы взять. Тяните мышью, чтобы осмотреться. W A S D, чтобы ходить. Колесо, чтобы наклониться.';
  let story = '', fact = -1, timer = 0;
  const show = (s: string): void => {
    if (line.textContent === s) return;
    line.style.opacity = '0';
    clearTimeout(timer);
    timer = window.setTimeout(() => { line.textContent = s; line.style.opacity = '1'; }, line.textContent ? 380 : 0);
  };
  const next = (): void => { const all = [...sums(), ...(act.free ? [] : act.hearth ? GLASS_LINES : LINES), ...ROOM_LINES]; fact = fact + 1 < all.length ? fact + 1 : -1; show(fact < 0 ? story : all[fact]!); about.textContent = fact < 0 ? 'Что здесь известно' : 'Дальше'; };
  about.addEventListener('click', next);
  act.keys.addEventListener('keydown', (e) => { if (e.code === 'KeyI' && !e.repeat) next(); }, { signal });
  const foot = add('div', 'lm-foot'); foot.append(line, keys);
  host.append(style, box);
  let opening = 0;
  const set = (e: HTMLElement, at: [number, number] | null, html: string, dy = '.35em'): void => {
    e.style.opacity = at && html ? '1' : '0';
    if (!at || !html) return;
    if (e.dataset.t !== html) { e.dataset.t = html; e.innerHTML = html; }
    /* never down into the line at the foot, never up into the words in the corners, never off the side */
    const w = e.offsetWidth / 2 + 12, y = Math.max(about.offsetTop + about.offsetHeight + (dy[0] === '-' ? e.offsetHeight * 1.6 : 0), Math.min(at[1], innerHeight * .885 - e.offsetHeight * 1.4)), x = Math.max(w, Math.min(innerWidth - w, at[0]));
    e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,${dy})`;
  };
  const ask = add('div', 'lm-ask'); foot.prepend(ask); let laid: HTMLElement | null = null;
  return {
    /** a question answered with one touch; an empty list takes it away */
    choose(all: readonly (readonly [string, () => void])[]): void {
      ask.replaceChildren(...all.map(([text, take]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', take); return b; }));
    },
    /** something of its own over the line: the equation; nothing takes it away */
    lay(e: HTMLElement | null): void { if (e === laid) return; laid?.remove(); laid = e; if (e) foot.prepend(e); },
    /** the line that leads; facts called up by the viewer stand over it until they are turned through */
    say(s: string): void { if (s === story) return; story = s; if (fact < 0) show(s); },
    /** what the table says is said at the table: across the room only what one looks at there speaks (`told`) */
    afar(away: boolean, told: boolean): void { foot.classList.toggle('lm-afar', away); foot.classList.toggle('lm-mute', away && !told && fact < 0); box.classList.toggle('lm-bare', away && !told && fact < 0); },
    left: (at: [number, number] | null, small = '', big = '') => set(left, at, at ? `<small>${small}</small>${big}` : ''),
    right: (at: [number, number] | null, small = '', big = '') => set(right, at, at ? `<small>${small}</small>${big}` : ''),
    pot: (at: [number, number] | null, small = '', big = '') => { if (performance.now() < opening) at = null; set(pot, at, at ? `<small>${small}</small>${big}` : ''); },
    name: (at: [number, number] | null, what = '', act = '') => set(name, at, at ? `${what}${act ? ` <b>${act}</b>` : ''}` : '', '-2.1em'),
    /** the ring of light round the thing to take first */
    ring(at: [number, number] | null): void { ring.style.opacity = at ? '1' : '0'; if (at) ring.style.transform = `translate(${at[0].toFixed(1)}px,${at[1].toFixed(1)}px)`; },
    /** the way back to the table: over it, or at the edge of the picture on its side */
    back(at: [number, number] | null, front = true): void {
      back.style.opacity = at ? '1' : '0'; back.style.pointerEvents = at ? 'auto' : 'none'; back.tabIndex = at ? 0 : -1;
      if (!at) return;
      const w = back.offsetWidth / 2 + 16, x = front ? at[0] : innerWidth - at[0] > innerWidth / 2 ? 0 : innerWidth, y = front ? at[1] : innerHeight / 2;
      back.dataset.way = front && x > w && x < innerWidth - w ? 'here' : x > innerWidth / 2 ? 'right' : 'left';
      back.style.transform = `translate(${Math.max(w, Math.min(innerWidth - w, x)).toFixed(1)}px,${Math.max(innerHeight * .12, Math.min(innerHeight * .78, y)).toFixed(1)}px) translate(-50%,-50%)`;
    },
    /** the opening words: the year, the place, who one is; then they go */
    open(): void { opening = performance.now() + 4200; open.animate([{ opacity: 0 }, { opacity: 1, offset: .1 }, { opacity: 1, offset: .8 }, { opacity: 0 }], { duration: 4600, easing: 'ease-in-out' }); },
    quiet(): void { keys.style.opacity = '0'; },
    /** out of the scene, where there is a way out */
    leave: act.up,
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
