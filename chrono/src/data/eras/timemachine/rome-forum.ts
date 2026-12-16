/* Римский форум и Священная дорога: весна 90 года н. э., правление Домициана.

   Почему 90 год. Всё, что стоит в сцене, к этому году уже есть: Колизей открыт Титом в 80 году (Oxford Classical Dictionary,
   «Colosseum»), арка Тита освящена около 81 года, в начале правления Домициана (Э. Шмидт, 2010; Ч. Горгони и соавт., 1993:
   «после 81 года»). Конная статуя Домициана на Форуме — 90/91 год (М. Ройо, 2015), Флавиев дворец на Палатине закончен в 92/93
   году: их в сцене нет, они в «В это же время». День и час — реконструкция для света.

   Источники — записи предметов Метрополитен-музея (Open Access API: V для того, что стоит в записи и видно на фотографии) и
   статьи и статьи словаря с DOI, прочитанные по аннотациям (S). Античные тексты (Светоний, Дион Кассий, Марциал) в печатном
   издании в эту сессию не прочитаны: цитат нет, Марциал и Тиридат — по исследователям.

   План. Ось сцены s проложена от ростр к арке Тита (около 385 м, азимут около 125°, т. е. на 35° южнее востока) по нашим
   приблизительным координатам: ростры 41,8926° с. ш., 12,4847° в. д.; арка Тита 41,8906°, 12,4885°; Колизей 41,8902°,
   12,4922°. Мера Колизея — по словарю, всё остальное — реконструкция, перечисленная в fabric.reconstructed. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the plan along the Via Sacra: s from the Rostra (west-north-west) to the Arch of Titus (east-south-east), t across it
   (t > 0 — the south-west side: Basilica Julia, Castor, Vesta, the Palatine) ———— */
const A = (35 * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A);
const r1 = (n: number) => Math.round(n * 100) / 100;
const P = (s: number, t: number): [number, number] => [r1(s * C - t * S), r1(s * S + t * C)];
type M = FabricPart['material'];
/** a box aligned with the road: ls along it, lt across */
const sbox = (s: number, y: number, t: number, ls: number, h: number, lt: number, material: M): FabricPart => {
  const [x, z] = P(s, t);
  return { kind: 'box', at: [x, y, z], size: [ls, h, lt], turn: -35, material };
};
const cyl = (s: number, y: number, t: number, d: number, h: number, material: M): FabricPart => {
  const [x, z] = P(s, t);
  return { kind: 'cylinder', at: [x, y, z], size: [d, h, d], material };
};
/** a pitched roof: ridge along the road (along = 's') or across it ('t') */
const roof = (s: number, y: number, t: number, ls: number, h: number, lt: number, along: 's' | 't'): FabricPart => {
  const [x, z] = P(s, t);
  return along === 's' ? { kind: 'gable', at: [x, y, z], size: [lt, h, ls], turn: 55, material: 'roof' }
    : { kind: 'gable', at: [x, y, z], size: [ls, h, lt], turn: -35, material: 'roof' };
};
/** the walker's block: the axis-aligned box around a rectangle of the plan */
const block = (s: number, t: number, ls: number, lt: number): [number, number, number, number] => {
  const pts = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => P(s + a! * ls / 2, t + b! * lt / 2));
  const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)];
};
const range = (from: number, to: number, step: number) => { const a: number[] = []; for (let v = from; v <= to + 1e-6; v += step) a.push(r1(v)); return a; };

const ARCH = 192, ROSTRA = -170, COL = { s: 469, t: -140 };
const fabric: FabricPart[] = [
  /* the ground, the Palatine to the south-west, the Capitoline to the west-north-west */
  { kind: 'box', at: [150, -0.14, 0], size: [1600, 0.1, 1600], material: 'earth' },
  sbox(150, -0.1, 190, 380, 14, 200, 'grass'), sbox(150, 13.9, 220, 320, 16, 140, 'grass'),
  sbox(-300, -0.1, 10, 140, 28, 240, 'grass'),
  /* the square of the Forum (paving) and the Via Sacra (basalt cobbles) to the Arch */
  sbox(-105, -0.06, -2, 140, 0.06, 64, 'travertine'),
  sbox(80, -0.05, 0, 240, 0.06, 8, 'cobble'),
  /* the Rostra: a marble platform with bronze prows on its face */
  sbox(ROSTRA, 0, 0, 12, 3.4, 24, 'marble'),
  ...range(-9, 9, 3.6).map((t) => sbox(ROSTRA + 6.3, 1.4, t, 0.8, 0.7, 0.5, 'bronze')),
  /* the Temple of Saturn behind the Rostra: podium, six columns, entablature, roof */
  sbox(-206, 0, 22, 40, 9, 22, 'travertine'),
  ...range(13.5, 30.5, 3.4).map((t) => cyl(-187.5, 9, t, 1.4, 11, 'marble')),
  sbox(-200, 20, 22, 28, 1.8, 22, 'marble'), roof(-200, 21.8, 22, 28, 4, 22, 's'),
  /* the Curia: the senate house on the north side, its bronze door to the Comitium */
  sbox(-165, 0, -50, 21, 20, 27, 'brick'), roof(-165, 20, -50, 21, 6, 27, 't'),
  sbox(-165, 0, -36.4, 4, 7, 0.3, 'bronze'),
  /* the Basilica Aemilia (north) and the Basilica Julia (south): bodies, arcaded fronts, steps */
  sbox(-100, 0, -56, 90, 16, 30, 'marble'),
  ...range(-140, -60, 8).map((s) => sbox(s, 0, -40, 1.6, 10, 1.6, 'marble')),
  sbox(-100, 10, -40, 90, 1.4, 2, 'marble'), sbox(-100, 0, -37.6, 90, 0.45, 1.2, 'stone'),
  sbox(-100, 0, 56, 100, 15, 44, 'marble'),
  ...range(-148, -52, 8).map((s) => sbox(s, 0, 33.6, 1.6, 10, 1.6, 'travertine')),
  sbox(-100, 10, 33.6, 100, 1.4, 2, 'marble'), sbox(-100, 0, 31.8, 100, 0.45, 1.2, 'stone'),
  /* the Temple of Castor: podium across the road, eight columns to the Forum, three a side, entablature, roof */
  sbox(-34, 0, 57, 30, 7, 40, 'travertine'),
  ...range(-46.6, -21.4, 3.6).map((s) => cyl(s, 7, 38.5, 1.45, 12.5, 'marble')),
  ...[-47.3, -20.7].flatMap((s) => [44, 51, 58].map((t) => cyl(s, 7, t, 1.45, 12.5, 'marble'))),
  sbox(-34, 19.5, 57, 30, 1.8, 40, 'marble'), roof(-34, 21.3, 57, 30, 5, 40, 't'),
  /* the round Temple of Vesta */
  cyl(2, 0, 30, 15, 3, 'travertine'),
  ...range(0, 330, 30).map((deg) => { const a = (deg * Math.PI) / 180; return cyl(2 + 6.2 * Math.cos(a), 3, 30 + 6.2 * Math.sin(a), 0.6, 7, 'marble'); }),
  cyl(2, 10, 30, 14, 0.8, 'marble'), { kind: 'cone', at: [...P(2, 30)].reduce<[number, number, number]>((_, __, i, p) => [p[0]!, 10.8, p[1]!], [0, 0, 0]), size: [15, 4, 15], material: 'bronze' },
  /* the shops and porticoes along the Via Sacra up to the Velia */
  sbox(95, 0, -19, 170, 7, 10, 'brick'), sbox(95, 7, -19, 172, 0.4, 11, 'roof'),
  sbox(110, 0, 19, 140, 7, 10, 'brick'), sbox(110, 7, 19, 142, 0.4, 11, 'roof'),
  ...range(14, 178, 8.2).map((s) => cyl(s, 0, -12.6, 0.55, 5.2, 'travertine')),
  ...range(42, 178, 8.5).map((s) => cyl(s, 0, 12.6, 0.55, 5.2, 'travertine')),
  /* the Arch of Titus over the road: two piers, the span over the bay, the attic, engaged columns on both faces */
  sbox(ARCH, 0, -4.71, 4.75, 11, 4.07, 'marble'), sbox(ARCH, 0, 4.71, 4.75, 11, 4.07, 'marble'),
  sbox(ARCH, 8.3, 0, 4.75, 2.7, 5.36, 'marble'), sbox(ARCH, 11, 0, 5.05, 4.4, 13.5, 'marble'),
  ...[-2.5, 2.5].flatMap((ds) => [-6.3, -3.1, 3.1, 6.3].map((t) => cyl(ARCH + ds, 1.2, t, 0.8, 8.6, 'marble'))),
  /* the Flavian Amphitheatre: an oval of 187.75 × 155.60 m as three overlapping drums, 48.5 m, with its tier lines */
  ...[-16.1, 0, 16.1].map((ds) => cyl(COL.s + ds, 0, COL.t, 155.6, 48.5, 'travertine')),
  ...[11.5, 23.5, 35.5].map((y) => cyl(COL.s, y, COL.t, 156.4, 0.9, 'stone')),
  /* the benches by the Curia */
  sbox(-152, 0, -35, 3.2, 0.45, 0.8, 'stone'),
  sbox(ARCH - 6, 0, 7.5, 1, 0.6, 1, 'stone'),
];

export const romeForum: RoomScene = {
  schemaVersion: '2.5',
  id: 'rome-forum',
  place: 'Рим',
  title: 'Римский форум и Священная дорога',
  year: 90,
  date: '0090-04-15',
  hour: 10,
  lat: 41.8916,
  lng: 12.4866,
  calendar: 'julian',
  dateLine: '90 год н. э., весна',
  person: { name: 'Домициан, император', life: 'правил в 81—96 годах' },
  lede: yes('90 год, Римом правит Домициан. Священная дорога ведёт с Форума к новой арке Тита, а за ней встаёт Колизей, открытый десять лет назад.',
    at('richmond2016', 'статья «via Sacra», аннотация', 'S'), at('schmidt2010', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S')),
  spaces: [
    { id: 'forum', name: 'Форум и Священная дорога', kind: 'street', bounds: [-165, 177, -128, 136], ceiling: 120,
      blocks: [block(ROSTRA, 0, 12, 24), block(2, 30, 15, 15), block(ARCH, -4.71, 4.75, 4.07), block(ARCH, 4.71, 4.75, 4.07),
        block(-34, 57, 30, 40), block(-152, -35, 3.2, 0.8), block(ARCH - 6, 7.5, 1, 1)],
      eye: [...P(-140, 6), 0].map((v, i) => (i === 1 ? 1.7 : i === 0 ? P(-140, 6)[0] : P(-140, 6)[1])) as [number, number, number],
      aim: [P(200, 0)[0], 8, P(200, 0)[1]], fov: 55,
      doors: [] },
  ],
  fabric: {
    parts: fabric,
    measure: yes('Колизей — овал 187,75 × 155,60 м, травертиновый фасад 48,5 м: три яруса аркад и аттик. На Форуме — курия, базилики Юлия и Эмилия, ростры, храмы Кастора, Сатурна и Весты.',
      at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('thomas2001', 'аннотация диссертации', 'S')),
    reconstructed: [
      'Положение ростр, арки Тита и Колизея — по нашим приблизительным координатам, без сверки с обмерным планом; ось Форума и дороги упрощена до одной прямой (на 35° южнее востока).',
      'Размеры и высоты храмов, базилик, курии и ростр, число колонн — реконструкция: обмерных планов в эту сессию не прочитали. Курия — простой объём: нынешнее здание — перестройка Диоклетиана (Миддлтон, 1886).',
      'Арка Тита: 13,5 × 4,75 м, высота 15,4 м, пролёт 5,36 × 8,3 м — по общим справочным цифрам, источником в эту сессию не сверены.',
      'Колизей сложен из трёх перекрывающихся барабанов, чтобы дать овал; направление его длинной оси — приблизительно.',
      'Лавки и портики вдоль Священной дороги — по общему описанию словаря (лавки ювелиров после пожара 64 года); их ритм и высота — допущение.',
      'Мостовая Форума из травертина и базальтовая мостовая дороги, медная кровля храма Весты, бронзовые носы кораблей на рострах — допущение.',
      'Палатин и Капитолий даны массами, без построек; храмы Божественного Юлия, Согласия и Веспасиана не построены — их нет в прочитанных источниках.',
      'День и час (15 апреля 90 года по григорианскому счёту, 10:00) выбраны для света.',
    ],
  },
  items: [
    {
      id: 'coin-titus', name: 'Сестерций Тита', shape: 'coin', space: 'forum', at: [...P(-96, 31.8), 0].map((v, i, a) => (i === 1 ? 0.45 : i === 0 ? a[0]! : P(-96, 31.8)[1])) as [number, number, number],
      lenses: ['history', 'society'], feel: 'metal',
      caption: yes('Сестерций Тита, 80—81 годы: бронза, 3,4 см. На обороте — колесница и буквы S P Q R: «Сенат и народ римский».',
        at('met-titus', 'запись предмета 08.170.117 и фотография оборота')),
      detail: yes('В эти годы Тит открывает амфитеатр, который его отец Веспасиан начал строить в 71—72 годах на добычу, взятую в Иерусалиме.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      action: { verb: 'Перевернуть монету', done: 'Монета перевёрнута', states: 2 },
    },
    {
      id: 'aureus', name: 'Ауреус Веспасиана', shape: 'coin', space: 'forum', at: [P(-80, -37.6)[0], 0.45, P(-80, -37.6)[1]], lenses: ['history'], feel: 'metal',
      caption: yes('Золотой ауреус Веспасиана, 77—78 годы, 2 см. Веспасиан правил в 69—79 годах; его сыновья — Тит и Домициан.',
        at('met-aureus', 'запись предмета 99.35.163'), at('schmidt2010', 'аннотация', 'S')),
      detail: yes('Амфитеатр Флавиев Веспасиан финансировал в 71—72 годах из богатств, взятых при завоевании Иерусалима; Домициан достроил квартал вокруг него.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      action: { verb: 'Перевернуть монету', done: 'Монета перевёрнута', states: 2 },
    },
    {
      id: 'bust', name: 'Мраморный портрет', shape: 'bust', space: 'forum', at: [P(-120, -34.5)[0], 0, P(-120, -34.5)[1]], turn: 145, lenses: ['art'], feel: 'stone',
      caption: yes('Мраморный портрет мужчины, 81—96 годы — время Домициана; 41,9 см. Метрополитен-музей, 09.221.5.',
        at('met-bust', 'запись предмета 09.221.5')),
      detail: ours('Портрет поставлен у базилики Эмилия нами: где он стоял в древности, запись музея не говорит.', 'Запись Метрополитен-музея 09.221.5 (датировка 81—96 гг.); место — допущение.'),
    },
    {
      id: 'lamp', name: 'Масляная лампа', shape: 'lamp', space: 'forum', at: [P(-104, 31.8)[0], 0.45, P(-104, 31.8)[1]], lenses: ['society', 'science'], feel: 'glass',
      caption: yes('Стеклянная масляная лампа второй половины I века, 11,1 см. Метрополитен-музей, 74.51.286.',
        at('met-lamp', 'запись предмета 74.51.286')),
      detail: ours('Лампа на ступенях базилики — наша деталь: так торговцы могли светить себе в тёмной галерее.', 'Запись Метрополитен-музея 74.51.286; место и назначение — допущение.'),
      action: { verb: 'Зажечь лампу', done: 'Лампа горит', states: 2 },
    },
    {
      id: 'inkwell', name: 'Чернильница и стиль', shape: 'inkwell', space: 'forum', at: [P(-153, -35)[0], 0.45, P(-153, -35)[1]], lenses: ['society'], feel: 'clay',
      caption: yes('Глиняная чернильница и бронзовый стиль I—II веков. Рядом курия — дом, где заседает сенат.',
        at('met-inkwell', 'запись предмета 26.60.34'), at('thomas2001', 'аннотация диссертации', 'S')),
    },
    {
      id: 'scroll', name: 'Свиток эпиграмм', shape: 'scroll', space: 'forum', at: [P(-151, -35)[0], 0.45, P(-151, -35)[1]], lenses: ['art', 'history'], feel: 'paper',
      caption: yes('Марциал приехал в Рим около 64 года. К открытию Колизея в 80-м он написал «Книгу зрелищ», потом — двенадцать книг эпиграмм.',
        at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')),
      detail: ours('Свиток — наш образ книги: в каком виде Марциал выпускал свои книги, прочитанные нами источники не говорят.', 'Статья словаря о Марциале (Oxford Classical Dictionary).'),
      action: { verb: 'Развернуть свиток', done: 'Свиток развёрнут', states: 2 },
    },
    {
      id: 'marble', name: 'Пентелийский мрамор', shape: 'slab', space: 'forum', at: [P(ARCH - 6, 7.5)[0], 0.6, P(ARCH - 6, 7.5)[1]], lenses: ['science', 'history'], feel: 'stone',
      caption: yes('Арка Тита почти целиком из белого мрамора горы Пентеликон под Афинами — так показали изотопные анализы проб.',
        at('gorgoni1993', 'аннотация', 'S'), at('romano2012', 'аннотация', 'S')),
      detail: yes('Пентелийский мрамор Домициан брал и для восстановленного Капитолия, портика Октавии, своей арки: мрамор города Афины, его покровительницы Минервы.',
        at('romano2012', 'аннотация', 'S')),
    },
  ],
  quest: {
    title: 'Дорога триумфа',
    steps: [
      { prompt: 'Найдите белый мраморный блок у арки в конце Священной дороги.', need: { looked: 'marble' },
        reveal: yes('Рельефы арки показывают триумф 71 года над Иудеей. Арку освятили около 81 года, в начале правления Домициана, в память о брате.',
          at('schmidt2010', 'аннотация', 'S'), at('gorgoni1993', 'аннотация', 'S')) },
      { prompt: 'Переверните сестерций на ступенях базилики Юлия.', need: { item: 'coin-titus', state: 1 },
        reveal: yes('Колизей построен на добычу Иудейской войны: Веспасиан начал, Тит открыл в 80 году. Овал 187,75 × 155,60 м, до 55 000 зрителей.',
          at('beste2016', 'статья «Colosseum», аннотация', 'S')) },
      { prompt: 'Включите линзу «ИЗО и литература».', need: { lens: 'art' },
        reveal: yes('Марциал видел, как строили амфитеатр, и ставил его выше пирамид, чудес Вавилона и храма Артемиды Эфесской.',
          at('stekelenburg1990', 'аннотация', 'S')) },
    ],
    finale: yes('В 66 году здесь, у ростр Августа, армянский царь Тиридат I склонился перед Нероном и получил корону на глазах у римского народа.',
      at('clark2021', 'аннотация, с. 269—296', 'S'), at('nabel2020', 'аннотация', 'S')),
  },
  eggs: [
    { id: 'colossus', item: 'aureus', title: 'Откуда имя «Колизей»',
      reveal: yes('Амфитеатр прозвали Колизеем по колоссальной статуе рядом с ним. А конная статуя Домициана на Форуме, по М. Ройо, вторила Колоссу Нерона.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('royo2015', 'аннотация, с. 61—86', 'S')) },
    { id: 'pius', item: 'marble', title: 'Арка через 1700 лет',
      reveal: yes('Арку Тита восстановили в 1823 году при папе Пии VII.', at('mason2019', 'аннотация', 'S')) },
    { id: 'bookshop', item: 'scroll', title: 'Книжные лавки Марциала',
      reveal: yes('В Аргилете, между базиликой Эмилия и курией, были лавки книготорговцев Атректа и Секунда — к ним заходил Марциал.',
        at('bordoni2023', 'аннотация', 'S')) },
  ],
  horizon: {
    then: yes('90 год: правит Домициан (81—96). Арка Тита освящена около 81 года, Колизей открыт в 80-м; в 90—91 годах на Форуме встанет конная статуя императора.',
      at('schmidt2010', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('royo2015', 'аннотация', 'S')),
    today: {
      ...yes('С 2012 года в Институте строительной физики Фраунгофера рассчитывают, как звучали Форум и курия Юлия. Арку Тита восстановили в 1823 году; Колизей — крупнейший амфитеатр римского мира.',
        at('zhou2020', 'аннотация', 'S'), at('mason2019', 'аннотация', 'S'), at('beste2016', 'статья «Colosseum», аннотация', 'S')),
      asof: '2020',
    },
    vector: {
      forecast: yes('Марциал в стихах к открытию амфитеатра ставит его выше пирамид, чудес Вавилона и храма Артемиды.',
        at('stekelenburg1990', 'аннотация', 'S'), at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')),
      outcome: yes('Амфитеатром Колизей служил до 523 года, последней звериной травли; и в XIX веке, сохранив половину громады, он поражал лорда Байрона.',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('stekelenburg1990', 'аннотация', 'S')),
    },
  },
  sametime: [
    { id: 'erebuni', date: '-000781', place: 'Эребуни (Ереван)',
      line: yes('Около 782 года до н. э. Аргишти I основал Эребуни — за 29 лет до варроновой даты основания Рима, 753 года до н. э.',
        at('deschamps2022', 'аннотация', 'S'), at('johnston2026', 'аннотация', 'S')) },
    { id: 'tiridates', date: '0066', place: 'Рим, Форум',
      line: yes('Нерон коронует Тиридата I царём Армении: на Форуме, у ростр Августа, перед римским народом.', at('clark2021', 'аннотация', 'S')) },
    { id: 'colosseum', date: '0080', place: 'Рим',
      line: yes('Тит открывает амфитеатр Флавиев; Марциал пишет к играм «Книгу зрелищ».',
        at('beste2016', 'статья «Colosseum», аннотация', 'S'), at('roman2016', 'статья «Martial, Latin poet», аннотация', 'S')) },
    { id: 'alexandria', date: '0086', place: 'Александрия',
      line: yes('С 86/87 года монеты Александрии чеканят триумфальную арку, с 91/92 — маяк Фарос, впервые за три века его жизни.', at('sheedy2010', 'аннотация', 'S')) },
    { id: 'equus', date: '0090', place: 'Рим, Форум',
      line: yes('В 90/91 году на Форуме ставят конную статую Домициана: площадь становится преддверием его дворца на Палатине.', at('royo2015', 'аннотация', 'S')) },
    { id: 'palace', date: '0092', place: 'Рим, Палатин',
      line: yes('В 92/93 году закончен Флавиев дворец на Палатине.', at('royo2015', 'аннотация', 'S')) },
  ],
  sound: [
    { id: 'crowd', space: 'forum', gain: 0.6, note: ours('Гул толпы, голос с ростр.', 'Акустика ростр и Форума рассчитана исследователями (Копий и Пильх, 2019; Чжоу и соавт., 2020); голоса синтезированы.',
      at('kopij2019', 'аннотация', 'S'), at('zhou2020', 'аннотация', 'S')) },
    { id: 'steps', space: 'forum', gain: 0.45, note: ours('Шаги по каменной мостовой.', 'Мостовая — допущение (см. «Реконструировано»); звук синтезирован.') },
    { id: 'wind', space: 'forum', gain: 0.25, note: ours('Весенний ветер между холмами.', 'Записи погоды нет; звук синтезирован.') },
  ],
  people: [
    { id: 'orator', space: 'forum', dress: 'roman-toga', pose: 'talk', at: P(-160, 2), turn: 55, palette: [0xe9e2d0, 0xd8cdb6, 0x6b2737], height: 1.7,
      note: ours('Гражданин в тоге говорит у ростр.', 'Тога — по мраморной статуе тогата I века (Метрополитен-музей, 04.15); цвет ткани и полоса — допущение.') },
    { id: 'listener', space: 'forum', dress: 'roman-tunic', pose: 'stand', at: P(-150, 9), turn: -125, palette: [0xb59b72, 0xd9caa8, 0x6d5a3a],
      note: ours('Слушатель в тунике.', 'Туника — по статуе тогата (Метрополитен-музей, 04.15), где она видна под тогой; цвет — допущение.') },
    { id: 'walker', space: 'forum', dress: 'roman-toga', pose: 'walk', at: P(-120, -4), path: [P(-120, -4), P(40, -2), P(170, 2)], palette: [0xe4dcc8, 0xd3c7ae, 0x7b6a4c],
      note: ours('Гражданин идёт по Священной дороге к арке.', 'Тога — по статуе Метрополитен-музея 04.15; маршрут и цвет — допущение.') },
    { id: 'matron', space: 'forum', dress: 'roman-stola', pose: 'walk', at: P(-100, 24), path: [P(-100, 24), P(-40, 22), P(-20, 14)], palette: [0x8c4a3c, 0xe3d6bd, 0xb89a5a], height: 1.62,
      note: ours('Горожанка с высокой причёской из локонов.', 'Причёска и драпировка — по портрету Коминии Тихе на погребальном алтаре ок. 90—100 гг. (Метрополитен-музей, 38.27); цвета — допущение.') },
    { id: 'porter', space: 'forum', dress: 'roman-tunic', pose: 'carry', at: P(20, 4), path: [P(20, 4), P(150, 5)], palette: [0x9b8158, 0xcbb991, 0x5a4a32],
      note: ours('Носильщик с поклажей поднимается к Велии.', 'Туника — по статуе Метрополитен-музея 04.15; работа и цвета — допущение.') },
    { id: 'vendor', space: 'forum', dress: 'roman-tunic', pose: 'work', at: P(-110, 29.5), turn: 55, palette: [0x7f6a4a, 0xd5c6a2, 0x8a3b2b],
      note: ours('Торговец на ступенях базилики Юлия.', 'Ступени и галерея базилики (Томас, 2001); торговля на ступенях и облик торговца — допущение.') },
  ],
  view: 'city',
  sources: [
    { id: 'met-titus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Bronze sestertius of Titus. Roman, Early Imperial, Flavian, 80—81 CE. 3.4 cm. Acc. 08.170.117',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/248039' },
    { id: 'met-aureus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Gold aureus of Vespasian. Roman, Early Imperial, Flavian, 77—78 CE. 2 cm. Acc. 99.35.163',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/246877' },
    { id: 'met-bust', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble portrait bust of a man. Roman, Early Imperial, Flavian, 81—96 CE. H. 41.9 cm. Acc. 09.221.5',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/248142' },
    { id: 'met-lamp', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Glass oil lamp. Roman, Early Imperial, ca. 2nd half of 1st century CE. 11.1 cm. Acc. 74.51.286',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/239871' },
    { id: 'met-inkwell', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Terracotta inkwell and bronze stylus. Roman, Imperial, 1st—2nd century CE. Acc. 26.60.34',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/252501' },
    { id: 'met-togatus', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble statue of a togatus (man wearing a toga). Roman, 1st century CE. H. 182.9 cm. Acc. 04.15',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/247105' },
    { id: 'met-tyche', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Marble funerary altar of Cominia Tyche. Roman, Flavian or Trajanic, ca. 90—100 CE. H. 101.6 cm. Acc. 38.27',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/253569' },
    { id: 'beste2016', sourceType: 'academic_monograph', authorOrInstitution: 'H.-J. Beste',
      title: 'Colosseum // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.1733; прочитана аннотация статьи (OpenAlex).' },
    { id: 'roman2016', sourceType: 'academic_monograph', authorOrInstitution: 'L. Roman',
      title: 'Martial, Latin poet // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.3987; прочитана аннотация статьи (OpenAlex).' },
    { id: 'richmond2016', sourceType: 'academic_monograph', authorOrInstitution: 'I. A. Richmond, J. Patterson',
      title: 'via Sacra // Oxford Classical Dictionary. Oxford University Press, 2016 (онлайн-издание)', year: 2016,
      note: 'DOI 10.1093/acrefore/9780199381135.013.6782; прочитана аннотация статьи (OpenAlex).' },
    { id: 'schmidt2010', sourceType: 'academic_monograph', authorOrInstitution: 'E. A. Schmidt',
      title: 'The Flavian Triumph and the Arch of Titus: The Jewish God in Flavian Rome. University of California, 2010', year: 2010,
      note: 'eScholarship, item 9xw0k5kh; прочитана аннотация (OpenAlex).' },
    { id: 'gorgoni1993', sourceType: 'academic_monograph', authorOrInstitution: 'C. Gorgoni, P. Pallante, L. Lazzarini',
      title: 'Identification of ancient white marbles in Rome. I: the arch of Titus', year: 1993,
      note: 'Репозиторий Università Iuav di Venezia, hdl 11578/72; прочитана аннотация (OpenAlex). Издание статьи по записи не установлено.' },
    { id: 'romano2012', sourceType: 'academic_monograph', authorOrInstitution: 'I. B. Romano, S. H. Pike, E. K. Gazda',
      title: 'The use and symbolism of Pentelic marble in Domitianic Rome', year: 2012,
      note: 'Dialnet, artículo 7549152; прочитана аннотация (OpenAlex). Издание статьи по записи не установлено.' },
    { id: 'mason2019', sourceType: 'academic_monograph', authorOrInstitution: 'S. Mason',
      title: 'Josephus: Importance for Early Christianity', year: 2019,
      note: 'Research database University of Groningen; прочитана аннотация (OpenAlex).' },
    { id: 'clark2021', sourceType: 'academic_monograph', authorOrInstitution: 'T. Clark',
      title: 'Processing into Dominance: Nero, the Crowning of Tiridates I, and a New Narrative of Rome’s Supremacy in the East // Journal of Ancient History. 2021. Vol. 9, no. 2. P. 269—296', year: 2021,
      note: 'DOI 10.1515/jah-2020-0030; прочитана аннотация (OpenAlex).' },
    { id: 'nabel2020', sourceType: 'academic_monograph', authorOrInstitution: 'J. Nabel',
      title: 'Tiridates in the Forum, Peroz on His Knees: Religion and Reputation in Ancient Iranian Diplomacy // Anabasis. Studia Classica et Orientalia. 2020', year: 2020,
      note: 'Прочитана аннотация (OpenAlex; журнал Жешувского университета).' },
    { id: 'stekelenburg1990', sourceType: 'academic_monograph', authorOrInstitution: 'A. V. van Stekelenburg',
      title: 'The Colosseum from Late Antiquity till the End of the Middle Ages: A Case of Lost Identity // Akroterion. 1990. Vol. 35, no. 3—4', year: 1990,
      note: 'DOI 10.7445/35-3-4-565; прочитана аннотация (OpenAlex).' },
    { id: 'royo2015', sourceType: 'academic_monograph', authorOrInstitution: 'M. Royo',
      title: 'Triumphal Milestones: The equus maximus in foro and the Domitianic Project on the Palatine Hill // Cityscaping. Berlin: De Gruyter, 2015. P. 61—86', year: 2015,
      note: 'DOI 10.1515/9783110400960-005; прочитана аннотация (OpenAlex).' },
    { id: 'sheedy2010', sourceType: 'academic_monograph', authorOrInstitution: 'K. A. Sheedy',
      title: 'Scenes from Alexandria in the time of Domitian', year: 2010,
      note: 'Macquarie University, research record 7199fde0; прочитана аннотация (OpenAlex).' },
    { id: 'thomas2001', sourceType: 'academic_monograph', authorOrInstitution: 'M. L. Thomas',
      title: 'Constructing dynastic legitimacy: imperial building programs in the Forum Romanum from Augustus to Diocletian. Diss. University of Texas at Austin, 2001', year: 2001,
      note: 'Texas ScholarWorks, hdl 2152/11337; прочитана аннотация (OpenAlex).' },
    { id: 'bordoni2023', sourceType: 'academic_monograph', authorOrInstitution: 'C. Bordoni',
      title: 'Librerie di area occidentale. Archeologia // Dalib — dal libro alla biblioteca. Firenze: DILEF, 2023', year: 2023,
      note: 'DOI 10.35948/dilef/dalib/39; прочитана аннотация (OpenAlex).' },
    { id: 'zhou2020', sourceType: 'academic_monograph', authorOrInstitution: 'X. Zhou, P. Leistner, B. Müller, P. Scholz, V. Stappmanns',
      title: 'Wie klang es auf dem Forum Romanum? Fraunhofer-Institut für Bauphysik IBP, 2020', year: 2020,
      note: 'Fraunhofer-Publica 499709, DOI 10.24406/publica-6547; прочитана аннотация (OpenAlex).' },
    { id: 'kopij2019', sourceType: 'academic_monograph', authorOrInstitution: 'K. Kopij, A. Pilch',
      title: 'The Acoustics of Contiones, or How Many Romans Could Have Heard Speakers // Open Archaeology. 2019', year: 2019,
      note: 'DOI 10.1515/opar-2019-0021; прочитана аннотация (OpenAlex).' },
    { id: 'middleton1886', sourceType: 'academic_monograph', authorOrInstitution: 'J. H. Middleton',
      title: 'The Rostra and the Graecostasis, with the Umbilicus Romae and the Milliarium Aureum // Archaeologia. 1886. Vol. 49, no. 2. P. 424—433', year: 1886,
      note: 'DOI 10.1017/s0261340900006378; прочитана аннотация (OpenAlex).' },
    { id: 'deschamps2022', sourceType: 'academic_monograph', authorOrInstitution: 'S. Deschamps, F. Fichet de Clairfontaine, B. Helly, A. Rideaud, M. Badalyan, A. Avagyan',
      title: 'Identification et caractérisation des phénomènes sismiques : la forteresse ourartéenne d’Erebuni au cours du premier quart du VIIe siècle av. J.-C. (Arménie) // Living with Seismic Phenomena in the Mediterranean and Beyond between Antiquity and the Middle Ages. Oxford: Archaeopress, 2022. P. 301—316',
      year: 2022, note: 'DOI 10.2307/jj.14638138.32; прочитана аннотация (OpenAlex).' },
    { id: 'johnston2026', sourceType: 'academic_monograph', authorOrInstitution: 'P. A. Johnston, A. Mastrocinque, G. Stern',
      title: 'Origines gentium: The origins of Greeks, Etruscans, Romans, and others // Acta Antiqua Academiae Scientiarum Hungaricae. 2026. Vol. 65, no. 3—4. P. 261—264',
      year: 2026, note: 'DOI 10.1556/068.2025.00198; прочитана аннотация (OpenAlex).' },
  ],
  gaps: [
    'Античные тексты (Светоний, «Нерон», 13; Дион Кассий, кн. 63; Марциал, «Книга зрелищ») в печатном издании в эту сессию не прочитаны — поэтому в сцене нет ни одной цитаты.',
    'План и высоты зданий Форума — реконструкция: обмерные планы и фотографии (Библиотека Конгресса) в эту сессию не открылись.',
    'Нет храмов Божественного Юлия, Согласия, Веспасиана и Тита, Регии и дома весталок: прочитанные источники их не описывают или ставят вне Форума.',
    'Конной статуи Домициана (90/91) и колоссальной статуи у амфитеатра в сцене нет: года и места их установки в пределах весны 90 года не уточнены.',
    'Курия внутри не показана: нынешнее здание — перестройка Диоклетиана, а облик курии I века по прочитанным источникам не восстановить.',
  ],
};
