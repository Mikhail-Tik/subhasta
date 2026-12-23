/* Эребуни на холме Арин-Берд: осень около 782 года до н. э., когда Аргишти I закладывает крепость.

   Источники — статьи с DOI, прочитанные по их аннотациям (OpenAlex, Crossref; отметка S), и записи предметов Метрополитен-музея
   (Open Access API, отметка V для того, что стоит в записи). Полные тексты раскопочных отчётов (К. Оганесян, «Арин-Берд»,
   «Росписи Эребуни») и корпус надписей (Г. А. Меликишвили, Н. В. Арутюнян, CTU М. Сальвини) при проверке не прочитаны: строк по
   ним нет. Отсюда главное ограничение сцены: план и размеры крепости — реконструкция, и сцена так её и называет.

   Дата. «Около 782 года до н. э.» — по аннотации С. Дешана и соавторов (2022): основание засвидетельствовано надписями. Время года,
   день и час — реконструкция: выбрана осень (кладовые наполняются), утро — для света на Арарате. Колонный зал (ападана) на холме —
   ахеменидский, на два века позже основания: в сцене его нет. Роспись «Три воина» из большого зала дворца — VII век до н. э.
   (Р. Р. Вергазов, 2023): в сцене она только упомянута как поздняя.

   Арарат. Пеленги и расстояния посчитаны нами по приблизительным координатам холма (40,140° с. ш., 44,536° в. д.) и вершин
   Масиса (39,702°; 44,299°) и Сиса (39,650°; 44,400°): 202,7° и 52,8 км, 192,1° и 55,7 км. Высоты вершин — 5137 и 3896 м
   (В. Авджы и соавт., 2022). Высота холма над морем (около 1060 м) — допущение.

   Схема 2.6 (16 декабря 2026, заметка data/research/v67/streets-upgrade.md): стены с контрфорсами-башнями и зубцами (style
   'urartian'), ворота с пандусом, квадратная башня за храмом Халди, портик как колоннада урартского «ордера», холм — курган
   ('mound'), канал на равнине, карасы, мешки, стога, дым. Колонный зал (ападана) — ахеменидский, его нет, как и прежде.
   Деревьев нет: у рощ схемы 2.6 нет высоты над уровнем двора, а равнина лежит на 66 м ниже (и садов Эребуни мы не нашли).
   Лестница (stair) поднимается к своему −z: подножие пандуса — к +z части, на востоке. */

import type { FabricPart, RoomScene, Sourced } from '../../../types/sandbox';
import type { Provenance } from '../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });

/* ———— the citadel, 1:1 (a reconstruction: see fabric.reconstructed) ———— */
const FOOT = 1.2;                                     // stone footing under the mud brick
const WALL = 8;                                       // citadel wall
const T0 = { x0: -7, x1: 7, z0: -36, z1: -16, t: 2, h: 7.5 };   // the temple of Haldi, outer
const GATE = { x: 30, z0: 7, z1: 15 };                // the gate in the east wall (reconstruction)
type Mat = FabricPart['material'];
const box = (x: number, y: number, z: number, w: number, h: number, d: number, material: Mat, more: Partial<FabricPart> = {}): FabricPart =>
  ({ kind: 'box', at: [x, y, z], size: [w, h, d], material, ...more });
/** 2.6: the dressing of an Urartian wall: a blank face with merlons along its top */
const MERLONS: Partial<FabricPart> = { dress: { style: 'urartian', floors: 0, roof: 'none', crenels: true } };

/** A citadel wall on a stone footing, with buttress-towers on its outer face every 6 m, merlons on the wall and on the towers. */
function citadelWall(axis: 'x' | 'z', fixed: number, from: number, to: number, out: 1 | -1, base = -0.1): FabricPart[] {
  const len = to - from, mid = (from + to) / 2, parts: FabricPart[] = [];
  const along = (c: number, w: number, h: number, d: number, y: number, m: Mat, off = 0, more: Partial<FabricPart> = {}) =>
    axis === 'x' ? box(c, y, fixed + off, w, h, d, m, more) : box(fixed + off, y, c, d, h, w, m, more);
  parts.push(along(mid, len, FOOT - base, 3.4, base, 'stone'));
  parts.push(along(mid, len, WALL - FOOT, 3, FOOT, 'mudbrick', 0, MERLONS));
  for (let c = from + 3; c <= to - 2; c += 6) parts.push(along(c, 2, WALL + 1.6 - base, 1.4, base, 'mudbrick', out * 2.2, MERLONS));
  return parts;
}

const columnsZ = [-10, -4.4, 1.2, 6.8, 12.4, 18];     // the portico's six posts (reconstruction)
const fabric: FabricPart[] = [
  /* the hill of Arin-Berd: a broad hill with a smooth crown and a lower spur over the Ararat plain; the citadel's terrace on its top */
  { kind: 'mound', at: [-10, -66.2, -8], size: [300, 52.2, 320], material: 'earth' },
  { kind: 'mound', at: [60, -66.2, 60], size: [180, 30, 160], material: 'earth' },
  box(0, -24, -11, 76, 23.9, 78, 'earth'),
  /* mud bricks drying in stacks in the yard for the walls still going up (the building of the citadel: a reconstruction) */
  box(-7.6, -0.1, -5.2, 1.5, 0.62, 0.9, 'mudbrick', { turn: 12 }),
  box(-6.2, -0.1, -6.6, 1.1, 0.42, 0.8, 'mudbrick', { turn: -8 }),
  box(-9.1, -0.1, -3.6, 1.3, 0.78, 0.9, 'mudbrick', { turn: 20 }),
  box(0, -66.2, 0, 4000, 0.2, 4000, 'grass'),
  /* the ramp: an earthen causeway of shallow steps from the plain to the gate in the east wall */
  { kind: 'stair', at: [106, -66.2, (GATE.z0 + GATE.z1) / 2], size: [6, 66.1, 140], turn: 90, material: 'earth', count: 70 },
  /* the court: beaten earth, and the passage to the gate */
  box(-2, -0.06, 4, 56, 0.06, 42, 'earth'),
  box(29.5, -0.06, (GATE.z0 + GATE.z1) / 2, 9, 0.06, GATE.z1 - GATE.z0, 'earth'),
  /* the citadel walls: the east wall with its gate between two towers, the north wall behind the temple, the west wall */
  ...citadelWall('z', GATE.x, -46, GATE.z0, 1),
  ...citadelWall('z', GATE.x, GATE.z1, 26, 1),
  ...[GATE.z0 - 2.5, GATE.z1 + 2.5].map((z) => box(GATE.x + 1.2, -0.1, z, 6, WALL + 3.1, 5, 'mudbrick', MERLONS)),
  ...citadelWall('x', -46, -32, 30, -1),
  ...citadelWall('z', -34, -46, 26, -1),
  /* the south side: the terrace wall rises from the slope, a parapet at the court (the view to Ararat) */
  box(-2, -24, 25.9, 66, 24, 2.6, 'stone'),
  box(-2, 0, 25.5, 62, 1.1, 1.5, 'mudbrick'),
  ...[-28, -22, -16, -10, -4, 2, 8, 14, 20, 26].map((x) => box(x, -24, 27.8, 2, 25, 1.4, 'mudbrick')),
  /* the palace wing to the west, its face painted under the portico; a flat roof behind merlons */
  box(-29, -0.1, 4, 8.6, FOOT + 0.1, 41, 'stone'),
  box(-29, FOOT, 4, 8, 6, 40, 'mudbrick', { dress: { style: 'urartian', floors: 0, roof: 'flat', crenels: true } }),
  box(-24.97, 1.2, 4, 0.06, 2.6, 30, 'fresco'),
  /* the portico: six wooden posts on stone bases under a beam (2.6: one colonnade of the Urartian order), a flat roof of earth on timber */
  { kind: 'colonnade', at: [-22, 0, 4], size: [29, 5.4, 0.5], turn: 90, material: 'timber', order: 'urartian', count: columnsZ.length },
  box(-23.4, 5.4, 4, 3.8, 0.5, 32, 'earth'),
  /* the storeroom wing to the east (karases), with a dark doorway */
  box(22.5, -0.1, -5, 9.4, FOOT + 0.1, 22.4, 'stone'),
  box(22.5, FOOT, -5, 9, 5, 22, 'mudbrick', { dress: { style: 'urartian', floors: 0, roof: 'flat' } }),
  box(17.95, 0, -6, 0.12, 2.2, 1.6, 'timber'),
  /* the temple of Haldi: footing of dressed tuff, walls of mud brick, a flat roof of earth on beams; painted inside */
  box(0, -0.1, -26, 14.6, FOOT + 0.1, 20.6, 'tuff'),
  box(-4, FOOT, T0.z1 - 1, 6, T0.h - FOOT, 2, 'mudbrick'), box(4, FOOT, T0.z1 - 1, 6, T0.h - FOOT, 2, 'mudbrick'),
  box(0, 3.4, T0.z1 - 1, 2, T0.h - 3.4, 2, 'mudbrick'),
  box(0, FOOT, T0.z0 + 1, 14, T0.h - FOOT, 2, 'mudbrick'),
  box(T0.x0 + 1, FOOT, -26, 2, T0.h - FOOT, 16, 'mudbrick'), box(T0.x1 - 1, FOOT, -26, 2, T0.h - FOOT, 16, 'mudbrick'),
  box(0, 0, -26, 10, 0.06, 16, 'tuff'),
  box(0, T0.h, -26, 14, 0.3, 20, 'timber'), box(0, T0.h + 0.3, -26, 14.4, 0.5, 20.4, 'earth'),
  box(-4.95, 1.2, -26, 0.1, 3, 15, 'fresco'), box(4.95, 1.2, -26, 0.1, 3, 15, 'fresco'), box(0, 1.2, -33.95, 9.8, 3, 0.1, 'fresco'),
  /* the square tower behind the temple, on a tuff footing (reconstruction after the square plan of Urartian tower-temples) */
  box(0, -0.1, -40.5, 8.6, FOOT + 0.1, 7.6, 'tuff'),
  box(0, FOOT, -40.5, 8, 14, 7, 'mudbrick', MERLONS),
  /* the plinths of the two inscribed stones and the painter's step */
  box(3.6, 0, -14.6, 1.2, 0.9, 0.7, 'tuff'),
  box(16.2, 0, -8, 0.7, 0.9, 1.2, 'tuff'),
  box(-23.8, 0, 9, 1.6, 0.45, 0.7, 'stone'),
  /* bronze discs hung in the temple: votive shields (reconstruction after the Anzaf shield) */
  ...[-30, -22].map((z): FabricPart => ({ kind: 'cylinder', at: [-4.85, 2.4, z], size: [0.9, 0.06, 0.9], material: 'bronze' })),
];

export const erebuni782: RoomScene = {
  schemaVersion: '2.18',
  id: 'erebuni-782bc',
  place: 'Ереван',
  title: 'Эребуни: крепость Аргишти I',
  year: -782,
  date: '-000781-10-04',
  hour: 9.5,
  lat: 40.14,
  lng: 44.536,
  calendar: 'gregorian',
  dateLine: 'около 782 года до н. э., осень',
  person: { name: 'Аргишти I, царь Урарту (Биайнили)', life: 'правил в 785/780—756 годах до н. э.' },
  lede: yes('Около 782 года до н. э. царь Урарту Аргишти I ставит на холме Арин-Берд крепость Эребуни — за 29 лет до основания Рима по счёту Варрона.',
    at('deschamps2022', 'аннотация, с. 301—316', 'S'), at('keheyan2018', 'аннотация', 'S'), at('johnston2026', 'аннотация', 'S')),
  spaces: [
    { id: 'court', name: 'Двор крепости', kind: 'yard', bounds: [-24.4, 17.4, -15.2, 23.8], ceiling: 120,
      blocks: [...columnsZ.map((z): [number, number, number, number] => [-22.35, -21.65, z - 0.35, z + 0.35]),
        [13.8, 15.2, -3.7, -2.3], [2.9, 4.3, -15, -14.2], [15.8, 16.6, -8.7, -7.3], [-24.6, -23, 8.6, 9.4],
        [-8.5, -6.7, -5.8, -4.6], [-6.9, -5.5, -7.1, -6.1], [-9.9, -8.3, -4.2, -3.0]],
      eye: [-4, 1.7, -10], aim: [-43, 5.2, 82], fov: 55,
      doors: [{ to: 'temple', at: [0, -15], label: 'В храм Халди' }] },
    { id: 'temple', name: 'Храм Халди', kind: 'interior', bounds: [-4.4, 4.4, -33.4, -18.6], ceiling: T0.h,
      blocks: [[-0.6, 0.6, -33.4, -31.2]],
      eye: [0, 1.7, -19.4], aim: [0, 1.4, -32], fov: 60,
      doors: [{ to: 'court', at: [0, -18.8], label: 'Во двор' }] },
  ],
  fabric: {
    parts: fabric,
    measure: yes('Стены Эребуни — сырцовый кирпич на каменных фундаментных блоках: раскопки показали сдвинутые землетрясением блоки и опрокинутые сырцовые стены. Масис — 5137 м, Сис — 3896 м.',
      at('deschamps2022', 'аннотация, с. 301—316', 'S'), at('avci2022', 'аннотация', 'S')),
    reconstructed: [
      'Штабеля сырцового кирпича во дворе — допущение: крепость в год основания ещё строится, а стены сложены из сырца на каменном цоколе (Дешан и соавт., 2022); где сушили кирпич, не известно.',
      'План двора, храма Халди, портика, дворцового крыла и кладовой, их размеры и высоты стен (8 м, храм 7,5 м) — реконструкция: обмерных планов раскопок (К. Оганесян) при проверке не прочитаны.',
      'Контрфорсы-башни через 6 м, зубцы по верху стен и башен, каменный цоколь 1,2 м и плоские земляные кровли на балках — по общему облику урартских крепостей, без обмера Эребуни. Урартские изображения ставят крепость фоном для богов и обрядов (А. Смит, 1996), но рисунка стен Эребуни мы не видели.',
      'Ворота в восточной стене между двумя башнями и земляной пандус к ним с равнины — допущение: где был вход в крепость, прочитанные источники не говорят.',
      'Квадратная башня за храмом Халди — по квадратному плану урартского храма-«сусы» (С. Эрдоган и А. Сюглюм, 2025, о храме в Кёрзюте); была ли такая башня у храма Халди в Эребуни, прочитанные источники не говорят.',
      'Портик — шесть деревянных столбов на каменных базах под балкой; роспись под портиком и в храме — полосой, без сюжета: росписи найдены у внешнего портика и храма Халди (Погосян, 2024), но их композиции спорны. Колонный зал (ападана) — ахеменидский, в сцене его нет.',
      'Канал у подножия холма — по сведениям о каналах в царских надписях и о водной системе самой крепости (М. Бадалян и соавт., 2024) и о садах у каналов под урартскими крепостями (В. Севин, 2000); трасса канала — допущение.',
      'Бронзовые щиты на стене храма — допущение по щиту-приношению из храмовой зоны Анзафа (конец IX века до н. э.).',
      'Холм — пологий курган с площадкой крепости и низким отрогом над Араратской равниной; высота холма (около 1060 м над морем) и его форма — допущение.',
      'Пеленги на Масис и Сис посчитаны нами по приблизительным координатам холма и вершин; кривизна Земли не вычтена.',
      'День и час (4 октября, 9:30, пролептический григорианский календарь) выбраны для света: документ называет только год, и тот приблизительно.',
    ],
  },
  items: [
    {
      id: 'inscription', name: 'Надпись с именем крепости', shape: 'slab', space: 'court', at: [3.6, 0.9, -14.6], lenses: ['history', 'art'], feel: 'stone',
      caption: yes('Имя «Эребуни» высечено клинописью: его называют надписи с этого холма, из Кармир-Блура и летопись Аргишти I из Ванской крепости.',
        at('keheyan2018', 'аннотация', 'S')),
      detail: yes('По этим надписям крепость на Арин-Берде опознана уверенно. Первую надпись Аргишти I нашли у подножия холма в 1879 году; в 1894 году холм обследовал А. А. Ивановский по поручению Императорского Московского археологического общества.',
        at('keheyan2018', 'аннотация', 'S')),
      action: { verb: 'Прочитать надпись', done: 'Строки проступили', states: 2 },
    },
    {
      id: 'granary', name: 'Надпись о зернохранилище', shape: 'slab', space: 'court', at: [16.2, 0.9, -8], turn: 90, lenses: ['society', 'history'], feel: 'stone',
      caption: yes('Царь высекает в камне учёт зерна, как опись кладовой. Глагол šu- в таких надписях, по Б. Кристиансен, значит «наполнить».',
        at('christiansen2019', 'аннотация, с. 134—143', 'S')),
      detail: yes('Разбирая урартские надписи о зернохранилищах, Кристиансен особо читает надпись CTU I A 9—20 с Арин-Берда и сравнивает их с ассирийскими хозяйственными записями.',
        at('christiansen2019', 'аннотация, с. 134—143', 'S')),
    },
    {
      id: 'karas', name: 'Карас', shape: 'pithos', space: 'court', at: [14.5, 0, -3], lenses: ['society', 'science'], feel: 'clay',
      caption: yes('Карас — огромный глиняный кувшин кладовой. На обломках карасов из Эребуни процарапаны меры ёмкости, среди них мера «аруси».',
        at('badalyan2026', 'аннотация, с. 276—290', 'S')),
      detail: yes('Один обломок найден в 2011 году на северо-западном склоне холма, три — в 2024 году армяно-французской экспедицией в карасной кладовой к северу от «Малого зала». Мера «аруси» на территории Армении отмечена впервые.',
        at('badalyan2026', 'аннотация, с. 276—290', 'S')),
      action: { verb: 'Снять крышку', done: 'Карас открыт', states: 2 },
    },
    {
      id: 'paint', name: 'Чаша с краской', shape: 'bowl', space: 'court', at: [-23.8, 0.45, 9], lenses: ['art', 'science'], feel: 'clay',
      caption: yes('Росписи Эребуни найдены у внешнего портика и храма Халди. Их восстановил К. Оганесян; часть его реконструкций сегодня оспаривают.',
        at('pogosyan2024', 'аннотация, с. 168—173', 'S')),
      detail: ours('Чаша с растёртой краской — наша деталь: пигменты Эребуни изучены анализом (Кехеян, Бадалян, Дан, 2018), но состав красок в аннотации не приведён, и цвета мы не называем.',
        'Статья об анализе пигментов (Aramazd, 2018) прочитана только по аннотации.', at('keheyan2018', 'название и аннотация', 'S')),
      action: { verb: 'Растереть краску', done: 'Краска готова', states: 2 },
    },
    {
      id: 'helmet', name: 'Шлем', shape: 'helmet', space: 'court', at: [6, 1.1, 25.2], lenses: ['history', 'art'], feel: 'metal',
      caption: yes('Остроконечные шлемы — у воинов на бронзовой пластине с колесницами и именем царя Аргишти (Метрополитен-музей, 1976.5).',
        at('met-plaque', 'запись предмета 1976.5 и его фотография')),
      detail: yes('Пластина — бронза, 15,1 × 9 см, ок. 713—679 до н. э.: по датировке музея это поздний царь того же имени, не основатель. Шлем на парапете — по её рисунку.',
        at('met-plaque', 'запись предмета 1976.5: датировка, размер, материал')),
    },
    {
      id: 'spear', name: 'Копьё', shape: 'spear', space: 'court', at: [8, 0, 24.3], lenses: ['history'], feel: 'wood',
      caption: yes('На той же бронзовой пластине с именем Аргишти воин в колеснице держит копьё.',
        at('met-plaque', 'фотография предмета 1976.5')),
      detail: ours('Копьё у парапета — наша деталь: оружия стражи Эребуни раскопки, которые мы прочитали, не называют.', 'Изображение на пластине Метрополитен-музея 1976.5.'),
    },
    {
      id: 'shield', name: 'Щит-приношение', shape: 'shield', space: 'temple', at: [-4.6, 1.5, -26], turn: 90, lenses: ['art', 'history'], feel: 'metal',
      caption: yes('Бронзовый щит дарили богу. На щите из храмовой зоны Анзафа (найден в 1995 году) бог в огненном ореоле ведёт битву.',
        at('kuntner2025', 'аннотация, с. 257—270', 'S')),
      detail: yes('Анзафский щит — конец IX века до н. э., ранняя пора урартского государства: по В. Кунтнеру и С. Хайнш, фриз соединяет разные образы божества в одну победную битву.',
        at('kuntner2025', 'аннотация, с. 257—270', 'S')),
    },
    {
      id: 'altar', name: 'Жертвенник Халди', shape: 'altar', space: 'temple', at: [0, 0, -32.2], lenses: ['history', 'society'], feel: 'stone',
      caption: yes('Халди — верховный бог Урарту. Царская надпись у Йыландага сообщает: в его честь приносили жертвы, строили крепость и святилище.',
        at('bahseliyev2019', 'аннотация (о надписи у Йыландага)', 'S')),
      detail: ours('Каменный жертвенник в глубине храма — наша деталь: внутреннего убранства храма Халди в Эребуни прочитанные нами источники не описывают.',
        'Сооружение названо храмом верховного бога Халди в статье Г. Р. Погосян (2024).', at('pogosyan2024', 'аннотация', 'S')),
      action: { verb: 'Возжечь огонь', done: 'Дым над жертвенником', states: 2 },
    },
  ],
  quest: {
    title: 'Имя крепости',
    steps: [
      { prompt: 'Откуда мы знаем, что этот холм — Эребуни? Найдите камень с клинописью у дверей храма.', need: { looked: 'inscription' },
        reveal: yes('Имя стоит в надписях, найденных на самом Арин-Берде и в Кармир-Блуре: поэтому крепость отождествлена с Эребуни уверенно.', at('keheyan2018', 'аннотация', 'S')) },
      { prompt: 'Загляните в карас у кладовой.', need: { item: 'karas', state: 1 },
        reveal: yes('Меры ёмкости на карасах и надписи о зернохранилищах — следы царского учёта: запасы крепости считали и записывали.',
          at('badalyan2026', 'аннотация', 'S'), at('christiansen2019', 'аннотация', 'S')) },
      { prompt: 'Включите линзу «ИЗО и литература» и посмотрите на роспись под портиком.', need: { lens: 'art' },
        reveal: yes('Фрагмент «Три воина» из большого зала дворца Аргишти I (помещение № 15) Р. Р. Вергазов относит к середине — последней трети VII века до н. э.: роспись моложе крепости на век.',
          at('vergazov2023', 'аннотация, с. 12—24', 'S')) },
    ],
    finale: yes('В первой четверти VII века до н. э. Эребуни пережила землетрясение: блоки фундаментов сдвинуты, сырцовые стены опрокинуты. Считалось, что крепость тогда оставили ради Тейшебаини (Кармир-Блур) Русы II; новые раскопки показывают, что её глубоко перестроили.',
      at('deschamps2022', 'аннотация, с. 301—316', 'S')),
  },
  eggs: [
    { id: 'bell', item: 'inscription', title: 'Колокольчик с именем царя',
      reveal: yes('Имя Аргишти стоит и на бронзовом колокольчике с железным языком, ок. 789—766 до н. э., высотой 8,7 см: Метрополитен-музей, 1977.186.',
        at('met-bell', 'запись предмета 1977.186')) },
    { id: 'song', item: 'paint', title: '«Эребуни-Ереван»',
      reveal: yes('В 1968 году Эдгар Оганесян написал песню «Эребуни-Ереван» на стихи Паруйра Севака; она стала официальным гимном Еревана.',
        at('margaryan2025', 'аннотация, с. 388—408', 'S')) },
    { id: 'ararat', item: 'helmet', title: 'Две вершины',
      reveal: yes('К юго-юго-западу от холма — два конуса Арарата: Масис — 5137 м и Сис — 3896 м. Выше 2500 м гора распадается на две вулканические вершины.',
        at('avci2022', 'аннотация', 'S')) },
  ],
  horizon: {
    then: yes('Около 782 года до н. э. Аргишти I основывает крепость Эребуни; основание засвидетельствовано надписями, найденными на самом холме.',
      at('deschamps2022', 'аннотация', 'S'), at('keheyan2018', 'аннотация', 'S')),
    today: {
      ...yes('В октябре 1968 года праздновали 2750-летие Еревана, ведущего счёт от Эребуни; в 1969 году журнал Museum International описал музей Арин-Берд. «Эребуни» — один из главных археологических музеев-заповедников Армении.',
        at('lang2021', 'с. 286—296, аннотация главы', 'S'), at('smith2015', 'аннотация заключения', 'S'),
        at('grigorian1969', 'т. 22, № 1, с. 56—69 (библиографическая запись)', 'S'), at('piliposyan2018', 'аннотация', 'S')),
      asof: '2018',
    },
  },
  sametime: [
    { id: 'rome', date: '-000752', place: 'Рим',
      line: yes('По счёту Варрона Рим основан в 753 году до н. э., в апреле — через 29 лет после Эребуни. Римские авторы до Варрона в этой дате не сходились.',
        at('johnston2026', 'аннотация, с. 261—264', 'S'), at('heilen2007', 'аннотация, с. 43—68', 'S')) },
    { id: 'khorkhor', date: '-000780', place: 'Тушпа (Ван)',
      line: yes('Аргишти I правит в 785/780—756 годах до н. э.; его Хорхорская летопись в Ванской крепости называет Эребуни.', at('keheyan2018', 'аннотация', 'S')) },
    { id: 'bell', date: '-000788', place: 'Урарту',
      line: yes('Бронзовый колокольчик с именем Аргишти, ок. 789—766 до н. э., — теперь в Метрополитен-музее (1977.186).', at('met-bell', 'запись предмета 1977.186')) },
    { id: 'athens', date: '-000774', place: 'Аттика',
      line: yes('В Аттике около 775 года до н. э. гончары расписывают кратеры геометрического стиля высотой около метра (Метрополитен-музей, 34.11.2).', at('met-krater', 'запись предмета 34.11.2')) },
  ],
  sound: [
    { id: 'wind', space: 'court', gain: 0.55, note: ours('Ветер над холмом и равниной.', 'Открытый холм над Араратской равниной; записи погоды нет, звук синтезирован.') },
    { id: 'steps', space: 'court', gain: 0.4, note: ours('Шаги по утоптанной земле двора.', 'Двор — утоптанная земля (допущение); звук синтезирован.') },
    { id: 'bells', space: 'court', gain: 0.2, note: ours('Звон бронзовых колокольчиков.', 'Бронзовый колокольчик с именем Аргишти (Метрополитен-музей, 1977.186); для чего его вешали, запись не говорит. Звук синтезирован.') },
    { id: 'fire', space: 'temple', gain: 0.5, note: ours('Огонь на жертвеннике.', 'Жертвы Халди по царским надписям (Бахшелиев, 2019); убранство храма — допущение, звук синтезирован.') },
  ],
  people: [
    { id: 'guard-parapet', space: 'court', dress: 'urartian-warrior', pose: 'stand', at: [3.5, 23.2], turn: 180, palette: [0x7a3b2a, 0xc8b48c, 0x9c7a3c], height: 1.72,
      note: ours('Стражник у парапета смотрит на юг, к Арарату.', 'Остроконечный шлем и длинная одежда — по бронзовой пластине Метрополитен-музея 1976.5 (фотография предмета); цвета ткани — допущение.') },
    { id: 'guard-walk', space: 'court', dress: 'urartian-warrior', pose: 'walk', at: [-16, 22], path: [[-16, 22], [12, 22], [12, 18]], palette: [0x6e3424, 0xbfa77c, 0x8a6a34],
      note: ours('Стражник обходит двор вдоль парапета.', 'Облик — по пластине Метрополитен-музея 1976.5; маршрут и цвета — допущение.') },
    { id: 'porter', space: 'court', dress: 'urartian-worker', pose: 'carry', holds: 'sack', at: [13, -1], path: [[13, -1], [4, 8], [-12, 10]], palette: [0xa8916a, 0xd9c8a4, 0x6b5536],
      note: ours('Носильщик несёт зерно от кладовой.', 'Кладовая карасов (Бадалян и соавт., 2026); одежда работника не изображена на предметах, которые мы видели, — допущение.') },
    { id: 'builder', space: 'court', dress: 'urartian-worker', pose: 'work', at: [-19.5, 15], palette: [0x9a8460, 0xcdb994, 0x5d4a30],
      note: ours('Работник подмазывает сырцовую стену у портика.', 'Стены из сырцового кирпича (Дешан и соавт., 2022); облик работника — допущение.') },
    { id: 'scribe', space: 'court', dress: 'urartian-court', pose: 'read', at: [2.2, -12.6], turn: 0, palette: [0x5a3a5e, 0xe2d6bc, 0xb08d3c],
      note: ours('Писец у надписи.', 'Длинная одежда — по фигурам пешеходов на пластине Метрополитен-музея 1976.5; роль писца — наше допущение, цвета тоже.') },
    { id: 'porter-2', space: 'court', dress: 'urartian-worker', pose: 'carry', holds: 'sack', at: [12, 4.8], path: [[12, 4.8], [2, 12], [-10, 14]], palette: [0xb09a72, 0xd4c29c, 0x6b5536], height: 1.66,
      note: ours('Носильщик с мешком зерна идёт к кладовым.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; кладовые с карасами для зерна — по Бадалян и соавт., 2026.', at('badalyan2026', 'аннотация, с. 276—290', 'S')) },
    { id: 'porter-3', space: 'court', dress: 'urartian-worker', pose: 'carry', holds: 'sack', at: [13.5, 6.2], path: [[13.5, 6.2], [3, 15.5], [-14, 18]], palette: [0x9c8862, 0xcdb994, 0x5d4a30], height: 1.7,
      note: ours('Второй носильщик идёт следом.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; кладовые с карасами — по Бадалян и соавт., 2026.', at('badalyan2026', 'аннотация, с. 276—290', 'S')) },
    { id: 'bricks', space: 'court', dress: 'urartian-worker', pose: 'carry', holds: 'bricks', at: [-2, 22], path: [[-2, 22], [-14, 20.5], [-18.5, 17]], palette: [0xa8916a, 0xc9b48c, 0x5a4030], height: 1.64,
      note: ours('Работник несёт сырцовые кирпичи к стене.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; стены из сырцового кирпича на каменном цоколе — по Дешан и соавт., 2022.', at('deschamps2022', 'аннотация, с. 301—316', 'S')) },
    { id: 'mason-1', space: 'court', dress: 'urartian-worker', pose: 'work', at: [-20.6, 12.4], turn: 90, palette: [0x947e5a, 0xcdb994, 0x5d4a30], height: 1.68,
      note: ours('Каменщик кладёт кирпич.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; сырцовая кладка — по Дешан и соавт., 2022.', at('deschamps2022', 'аннотация, с. 301—316', 'S')) },
    { id: 'mason-2', space: 'court', dress: 'urartian-worker', pose: 'work', at: [-20.6, 18], turn: 90, palette: [0xa08a64, 0xd9c8a4, 0x6b5536], height: 1.72,
      note: ours('Второй каменщик у стены.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; сырцовая кладка — по Дешан и соавт., 2022.', at('deschamps2022', 'аннотация, с. 301—316', 'S')) },
    { id: 'painter', space: 'court', dress: 'urartian-worker', pose: 'work', at: [-21.1, 3.8], turn: 90, palette: [0xbfa77f, 0xe2d6bc, 0x8c2f22], height: 1.66,
      note: ours('Мастер расписывает стену под портиком.', 'Стены Эребуни были расписаны (Погосян, 2024); кто и когда писал росписи в год основания, не известно — допущение, как и облик мастера.', at('pogosyan2024', 'аннотация, с. 168—173', 'S')) },
    { id: 'overseer', space: 'court', dress: 'urartian-court', pose: 'talk', at: [-12.5, 9], turn: 80, palette: [0x34466e, 0xd8ccb0, 0xc9a04a], height: 1.74,
      note: ours('Распорядитель стройки.', 'Длинная одежда — по фигурам на пластине Метрополитен-музея 1976.5; должность и место — наше допущение.', at('met-plaque', 'фотография предмета 1976.5')) },
    { id: 'gate-guard-1', space: 'court', dress: 'urartian-warrior', pose: 'stand', at: [16.4, 9.8], turn: -90, palette: [0x7a3b2a, 0xc8b48c, 0x9c7a3c], height: 1.74,
      note: ours('Стражник у прохода к воротам.', 'Шлем и одежда — по пластине Метрополитен-музея 1976.5; ворота в восточной стене и проход к ним — реконструкция.', at('met-plaque', 'фотография предмета 1976.5')) },
    { id: 'gate-guard-2', space: 'court', dress: 'urartian-warrior', pose: 'stand', at: [16.4, 13.2], turn: -90, palette: [0x6e3424, 0xbfa77c, 0x8a6a34], height: 1.7,
      note: ours('Второй стражник у прохода.', 'Облик — по пластине Метрополитен-музея 1976.5; место — реконструкция.', at('met-plaque', 'фотография предмета 1976.5')) },
    { id: 'water', space: 'court', dress: 'urartian-worker', pose: 'carry', holds: 'jar', at: [8, 20.5], path: [[8, 20.5], [-6, 4.5]], palette: [0xc4ae88, 0xd9c8a4, 0x6a4a30], height: 1.62,
      note: ours('Работник несёт воду для раствора.', 'Облик работника на предметах, которые мы видели, не изображён — допущение; вода на холм — по каналу на равнине (Севин, 2000, о каналах под крепостями), путь — наш.', at('sevin2000', 'т. 64, № 240, с. 407—414, аннотация', 'S')) },
    { id: 'priest', space: 'temple', dress: 'urartian-court', pose: 'stand', at: [1.4, -30], turn: 0, palette: [0xe6dcc6, 0xcdbf9f, 0x8c2f22],
      note: ours('Служитель у жертвенника Халди.', 'Жертвы Халди по царским надписям (Бахшелиев, 2019); облик служителя — допущение.') },
  ],
  skyline: [
    { label: 'Масис (Большой Арарат)', bearing: 202.7, distanceKm: 52.8, heightM: 4077, spread: 15, snow: true,
      note: ours('Большой Арарат на юго-юго-западе.', 'Высота 5137 м (Авджы и соавт., 2022) минус около 1060 м высоты холма (допущение); пеленг и расстояние посчитаны нами по приблизительным координатам холма (40,140°; 44,536°) и вершины (39,702°; 44,299°). Снег на вершине — допущение.',
        at('avci2022', 'аннотация', 'S')) },
    { label: 'Сис (Малый Арарат)', bearing: 192.1, distanceKm: 55.7, heightM: 2836, spread: 7,
      note: ours('Малый Арарат левее Масиса.', 'Высота 3896 м (Авджы и соавт., 2022) минус около 1060 м; пеленг и расстояние посчитаны нами по приблизительным координатам (39,650°; 44,400°).',
        at('avci2022', 'аннотация', 'S')) },
  ],
  view: 'mountains',
  /* 2.6: the canal on the plain, the things of the court and the harvest, the smoke */
  water: [
    { id: 'canal', kind: 'canal', bounds: [-320, 320, 180, 186], level: -66.05, flow: [90, 0.3], shores: ['n', 's'],
      note: ours('Оросительный канал у подножия холма.', 'Цари Урарту в надписях называют построенные ими каналы; в Эребуни открыта своя водная система (М. Бадалян и соавт., 2024); сады урартских крепостей лежали у каналов (В. Севин, 2000). Трасса и ширина канала — допущение.',
        at('badalyan2024', 'с. 117—124, аннотация', 'S'), at('sevin2000', 'т. 64, № 240, с. 407—414, аннотация', 'S')) },
  ],
  clutter: [
    { kind: 'amphora', at: [[15, -11.5], [15.3, -13.2, 40], [16.6, -14.4, 80], [14.6, 2.6, 20]], scale: 1.5,
      note: ours('Карасы у кладовой.', 'Карасная кладовая Эребуни и меры ёмкости на карасах (Бадалян и соавт., 2026); у движка нет караса — он нарисован большим кувшином; число и места — допущение.',
        at('badalyan2026', 'аннотация, с. 276—290', 'S')) },
    { kind: 'sack', at: [[12.6, 4.5], [11.9, 5.1, 30], [13.2, 5.6, 70], [-1.9, -2.2, 15], [-1.2, -2.8, 60]],
      note: ours('Мешки с зерном на пути к кладовой.', 'Надписи о зернохранилищах (Кристиансен, 2019) и карасная кладовая (Бадалян и соавт., 2026); мешки — допущение.',
        at('christiansen2019', 'аннотация, с. 134—143', 'S')) },
    { kind: 'woodpile', at: [[-23.6, 20.5, 90]],
      note: ours('Поленница у дворцового крыла.', 'Дрова для очагов и жертвенника — допущение; лес для крепости источники, которые мы прочитали, не описывают.') },
    { kind: 'torch', at: [[-1.4, -15.6], [1.4, -15.6]],
      note: ours('Факелы у дверей храма.', 'Жертвы Халди по царским надписям (Бахшелиев, 2019); факелы у входа — допущение.', at('bahseliyev2019', 'аннотация', 'S')) },
    { kind: 'haystack', at: [[80, 150, 0, -66.2], [104, 166, 0, -66.2], [126, 148, 0, -66.2], [-90, 160, 0, -66.2], [-112, 146, 0, -66.2]],
      note: ours('Стога на убранном поле у подножия.', 'Осень: зерно идёт в кладовые (надписи о зернохранилищах — Кристиансен, 2019); стога на равнине — допущение.',
        at('christiansen2019', 'аннотация', 'S')) },
  ],
  roads: [
    { line: [[GATE.x + 3, 11], [16, 11.5], [4, 2], [0, -14]], width: 3, surface: 'dirt',
      note: ours('Тропа от ворот к храму Халди.', 'Ворота и тропа — допущение (см. «Реконструировано»).') },
  ],
  smoke: [[-30, 7.6, -6], [0, 8.4, -30]],
  sources: [
    { id: 'deschamps2022', sourceType: 'academic_monograph', authorOrInstitution: 'S. Deschamps, F. Fichet de Clairfontaine, B. Helly, A. Rideaud, M. Badalyan, A. Avagyan',
      title: 'Identification et caractérisation des phénomènes sismiques : la forteresse ourartéenne d’Erebuni au cours du premier quart du VIIe siècle av. J.-C. (Arménie) // Living with Seismic Phenomena in the Mediterranean and Beyond between Antiquity and the Middle Ages. Oxford: Archaeopress, 2022. P. 301—316',
      year: 2022, note: 'DOI 10.2307/jj.14638138.32; прочитана аннотация (OpenAlex; HAL halshs-03935247). Полный текст не прочитан.' },
    { id: 'keheyan2018', sourceType: 'academic_monograph', authorOrInstitution: 'Y. Keheyan, M. Badalyan, R. Dan',
      title: 'Some analyses of pigments from Erebuni // Aramazd: Armenian Journal of Near Eastern Studies. 2018. Vol. 12, no. 2. P. 83—97',
      year: 2018, note: 'DOI 10.32028/ajnes.v12i2.905; прочитана аннотация (OpenAlex).' },
    { id: 'badalyan2026', sourceType: 'academic_monograph', authorOrInstitution: 'М. С. Бадалян, С. Ф. Дешамп, Ф. Ж. Фише де Клерфонтен и др.',
      title: 'Новые находки фрагментов урартских карасов с надписями с указанием мер ёмкости из Эребуни (Республика Армения) // Краткие сообщения Института археологии. 2026. Вып. 282. С. 276—290',
      year: 2026, note: 'DOI 10.25681/iaras.0130-2620.282.276-290; прочитана аннотация (OpenAlex, Crossref).' },
    { id: 'christiansen2019', sourceType: 'academic_monograph', authorOrInstitution: 'B. Christiansen',
      title: 'Granaries in Urartu and Neighboring States and the Monumentalization of Administrative Records // Over the Mountains and Far Away: Studies in Near Eastern history and archaeology presented to Mirjo Salvini on the occasion of his 80th birthday. Oxford: Archaeopress, 2019. P. 134—143',
      year: 2019, note: 'DOI 10.2307/j.ctvndv9f0.19; прочитана аннотация (OpenAlex).' },
    { id: 'pogosyan2024', sourceType: 'academic_monograph', authorOrInstitution: 'Г. Р. Погосян',
      title: 'Composition Schemes of Erebuni Wall Paintings (Based on Preserved Fragments) // Сохранение культурного наследия. Изобразительные искусства. Исследования и реставрация: материалы V Междунар. науч.-практ. конф. 2024. С. 168—173',
      year: 2024, note: 'DOI 10.62625/2807.2024.26.71.022; прочитана аннотация на русском и английском (OpenAlex).' },
    { id: 'vergazov2023', sourceType: 'academic_monograph', authorOrInstitution: 'Р. Р. Вергазов',
      title: 'Urartian Wall Painting Fragment with Three Warriors from Erebuni: Archaeological Context, Attribution, and Iconography // Actual Problems of Theory and History of Art. Vol. 13. St. Petersburg: St. Petersburg State University, 2023. P. 12—24',
      year: 2023, note: 'DOI 10.18688/aa2313-1-1; прочитана аннотация (OpenAlex).' },
    { id: 'kuntner2025', sourceType: 'academic_monograph', authorOrInstitution: 'W. Kuntner, S. Heinsch',
      title: 'Divine Splendour in Urartian Religion: the Anzaf Votive Shield as a Pictorial Translation of Religious Syncretism // Greeks and Barbarians Networking on the Shores of the Black Sea and Beyond. Leiden: Brill, 2025. P. 257—270',
      year: 2025, note: 'DOI 10.1163/9789004310070_017; прочитана аннотация (OpenAlex).' },
    { id: 'bahseliyev2019', sourceType: 'academic_monograph', authorOrInstitution: 'E. Bahşeliyev, V. Bahşeliyev',
      title: 'Urartu devletinin Güney Kafkasya politikasında Nahçıvan’ın yeri // Amisos. 2019',
      year: 2019, note: 'Прочитана английская аннотация (OpenAlex; запись журнала на dergipark.org.tr, article/583939).' },
    { id: 'avci2022', sourceType: 'map_dataset', authorOrInstitution: 'V. Avcı, M. Sunkar, A. Toprak',
      title: 'Morphometric Analysis of Mount Ararat (Eastern Anatolia, Türkiye) // Journal of Advanced Research in Natural and Applied Sciences. 2022',
      year: 2022, note: 'DOI 10.28979/jarnas.1037716; прочитана аннотация (OpenAlex): Большой Арарат 5137 м, Малый 3896 м.' },
    { id: 'johnston2026', sourceType: 'academic_monograph', authorOrInstitution: 'P. A. Johnston, A. Mastrocinque, G. Stern',
      title: 'Origines gentium: The origins of Greeks, Etruscans, Romans, and others // Acta Antiqua Academiae Scientiarum Hungaricae. 2026. Vol. 65, no. 3—4. P. 261—264',
      year: 2026, note: 'DOI 10.1556/068.2025.00198; прочитана аннотация (OpenAlex).' },
    { id: 'heilen2007', sourceType: 'academic_monograph', authorOrInstitution: 'S. Heilen',
      title: 'Ancient Scholars on the Horoscope of Rome // Culture and Cosmos. 2007. Vol. 11, no. 1—2. P. 43—68',
      year: 2007, note: 'DOI 10.46472/cc.01211.0207; прочитана аннотация (OpenAlex).' },
    { id: 'lang2021', sourceType: 'academic_monograph', authorOrInstitution: 'D. M. Lang',
      title: 'Death and Resurrection // Armenia. London; New York: Routledge, 2021 (переиздание). P. 286—296',
      year: 2021, note: 'DOI 10.4324/9781003251033-12; прочитана аннотация главы (OpenAlex).' },
    { id: 'smith2015', sourceType: 'academic_monograph', authorOrInstitution: 'A. T. Smith',
      title: 'Conclusion // The Political Machine. Princeton: Princeton University Press, 2015',
      year: 2015, note: 'DOI 10.23943/princeton/9780691163239.003.0007; прочитана аннотация (OpenAlex).' },
    { id: 'grigorian1969', sourceType: 'academic_monograph', authorOrInstitution: 'M. Grigorian',
      title: 'The Arin-Berd Museum, Erevan // Museum International. 1969. Vol. 22, no. 1. P. 56—69',
      year: 1969, note: 'DOI 10.1111/j.1468-0033.1969.tb01727.x; прочитана только библиографическая запись Crossref.' },
    { id: 'piliposyan2018', sourceType: 'academic_monograph', authorOrInstitution: 'А. С. Пилипосян, Л. П. Геворгян',
      title: 'Роль и задачи археологических музеев-заповедников в сохранении исторической среды и социально-экономическом развитии территорий // Наследие и современность. 2018',
      year: 2018, note: 'Прочитана английская аннотация (OpenAlex; копия статьи в «КиберЛенинке»).' },
    { id: 'margaryan2025', sourceType: 'academic_monograph', authorOrInstitution: 'Ю. А. Маргарян, Г. С. Маргарян',
      title: 'Yerevan in the Musical and Verbal Text of the Song Art of the Second Half of the 20th Century // Критика и семиотика. 2025. № 1. С. 388—408',
      year: 2025, note: 'DOI 10.25205/2307-1753-2025-1-388-408; прочитана аннотация (OpenAlex).' },
    { id: 'erdogan2025', sourceType: 'academic_monograph', authorOrInstitution: 'S. Erdoğan, A. Süğlüm',
      title: 'Recently Discovered Urartian Cuneiform Inscriptions in the Temple of the Körzüt Fortress // Anadolu Araştırmaları / Anatolian Research. 2025. No. 31. P. 145—169',
      year: 2025, note: 'DOI 10.26650/anar.2024.31.1593151; прочитана аннотация (OpenAlex): храм-«суси» в Кёрзюте квадратного плана, характерного для урартских храмов.' },
    { id: 'smith1996', sourceType: 'academic_monograph', authorOrInstitution: 'A. T. Smith',
      title: 'Imperial Archipelago: The Making of the Urartian Landscape in Southern Transcaucasia. Diss. University of Arizona, 1996',
      year: 1996, note: 'UA Campus Repository; прочитана аннотация (OpenAlex): Аргишти I в начале VIII в. до н. э. превращает край крепостей в провинцию; изображения крепостей как фона для богов и обрядов.' },
    { id: 'sevin2000', sourceType: 'academic_monograph', authorOrInstitution: 'V. Sevin',
      title: 'Urartian Gardens // Belleten. 2000. Vol. 64, no. 240. P. 407—414',
      year: 2000, note: 'DOI 10.37879/belleten.2000.407; прочитана аннотация (OpenAlex): сады и виноградники у каналов, на южных склонах под крепостями; павильоны на столбах с каменными базами.' },
    { id: 'badalyan2024', sourceType: 'academic_monograph', authorOrInstitution: 'M. Badalyan, S. Deschamps, H. Danielyan, F. Fichet de Clairfontaine',
      title: 'On the Water System of Erebuni Fortress // The Culture of Water Use in Armenia from Ancient Times to Our Days. Yerevan: AICA-Armenia, 2024. P. 117—124',
      year: 2024, note: 'DOI 10.70459/cm/2024.001.117; прочитана аннотация (OpenAlex), выходные данные — Crossref.' },
    { id: 'met-plaque', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Plaque fragment with chariot scenes inscribed with the Urartian royal name Argishti. Urartian, ca. 713—679 BCE. Bronze. Rogers Fund, 1976. Acc. 1976.5',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/326172' },
    { id: 'met-bell', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Bell inscribed with the Urartian royal name Argishti. Urartian, ca. 789—766 BCE. Bronze, iron. Acc. 1977.186',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/326225' },
    { id: 'met-krater', sourceType: 'museum_catalog', host: 'museum', authorOrInstitution: 'The Metropolitan Museum of Art',
      title: 'Terracotta krater. Greek, Attic, Middle Geometric II, ca. 775 BCE. H. 99.1 cm. Acc. 34.11.2',
      url: 'https://collectionapi.metmuseum.org/public/collection/v1/objects/253422' },
  ],
  weather: { cover: 0.15, wind: { k: 0.5 },
    note: ours('Сухая ясная осень, ветер над равниной.', 'Записи погоды нет: ясное небо и ветер даны по климату Араратской равнины.') },
  gaps: [
    'План и размеры крепости, храма Халди и дворца — реконструкция: отчёты раскопок К. Оганесяна («Арин-Берд», «Росписи Эребуни») и обмеры армяно-французской экспедиции при проверке не прочитаны.',
    'Текст закладной надписи Аргишти I не приводится: корпуса надписей (Г. А. Меликишвили, Н. В. Арутюнян, CTU М. Сальвини) не прочитаны, а пересказывать надпись по памяти мы не будем. Дата находки 1950 года из задания не подтверждена прочитанными источниками.',
    'Колонный зал (ападана) на Арин-Берде — ахеменидский, на два века моложе основания; серебряные ритоны из клада 1968 года — той же поздней поры. В сцене их нет.',
    'Сюжеты росписей не воспроизведены: восстановленные композиции оспариваются (Г. Р. Погосян, 2024), а фрагмент «Три воина» — VII века до н. э.',
    'Лица и одежда людей — по одной бронзовой пластине Метрополитен-музея; урартских доспехов из Кармир-Блура (Эрмитаж) мы не видели: сайт музея не открылся.',
    'Садов и деревьев под холмом нет: урартские сады и виноградники лежали у каналов под крепостями (В. Севин, 2000), но что росло под Эребуни около 782 года, прочитанные источники не говорят.',
    'Повозок нет: на бронзовой пластине Метрополитен-музея — боевые колесницы, а хозяйственных телег Эребуни прочитанные источники не называют.',
  ],
};
