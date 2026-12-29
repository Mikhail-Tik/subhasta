/* data/stories/ranks-borodino-1812.ts — BOARD F-44, a private's day at Borodino, 26 August (7 September) 1812: the men who stand about the viewer
   when he takes a man's place in the ranks (field3d/ranks.ts finds the place and the men; field3d/vignettes.ts sets them on the ground).

   No one wrote down who stood beside whom in a battalion of Vorontsov's division, what a private of it did at half past seven or what he said.
   So every man here is ours. What each does is a guess from what the witnesses of that day tell of other soldiers (Любенков, с. 37: «солдаты
   перекрестились»), and every note says so.

   What they say is of two kinds, and each line's note says which:
   - short everyday phrases composed for them — the author's leave of 28 December 2026 («Да, можно говорить», through the coordinator, to the
     question whether soldiers in the ranks at Borodino may speak short composed phrases marked «реконструкция»). They tell no fact of the battle;
   - words out of «Война и мир» (Л. Н. Толстой, ПСС в 90 т., т. 11, М.: ГИХЛ, 1940, с. 234 — read against the facsimile of the printed volume,
     tolstoy.ru, on 28 December 2026): what soldiers say on Raevsky's battery in the novel, brought here by us and called the novel's.
   A rumour goes along the rank to the viewer (story/ranks/rumour.ts): that the count is walking round his grenadiers — which is the small scene
   of data/stories/borodino-1812.ts, itself a reconstruction (Богданович, с. 183, has the count's words on his division, not that minute).

   The sources are those of data/stories/borodino-1812.ts, read there, and Tolstoy's volume. */
import type { Doing, Figure } from '../../types/sandbox';
import type { Step, Story } from '../../core/stories';
import type { Rumour } from '../../story/ranks/rumour';
import { type Around, type Company, mateAt, own01, type Place, type Post } from '../../field3d/ranks';
import { at, once, ours } from './tell';
import { SOURCES } from './borodino-1812';

const BOG = at('bogdanovich1859', 'с. 183'), LYU = at('lyubenkov1837', 'с. 37'), TOL = at('tolstoy-pss-11', 'с. 234');
/** Tolstoy's volume: a novel, not a witness — its words are called its own wherever they stand */
export const TOLSTOY = { id: 'tolstoy-pss-11', title: 'Л. Н. Толстой. Полное собрание сочинений: в 90 т. Т. 11: Война и мир. Том третий. М.: ГИХЛ, 1940', url: 'https://tolstoy.ru/creativity/90-volume-collection-of-the-works/683/',
  note: 'Роман (1863–1869), не свидетельство. Страница 234 сверена по снимку печатного тома.' } as const;
const NOBODY = 'Лицо ни с кого не списано. ';
const WHERE = 'Богданович, с. 183: гренадерские батальоны Воронцова стояли во флешах. Кто стоял в этой шеренге, не записано: место — по расстановке поля, человек — наш.';
const OURS = 'Что делал и говорил рядовой этого батальона, не записано. Место и жест — наши.';
const SAID = 'Слова сочинены нами: что говорили в этой шеренге, никто не записал.';
const NOVEL = 'Слова из романа: так говорит солдат на батарее Раевского у Л. Н. Толстого («Война и мир», т. 3, ч. 2, гл. XXXI; ПСС, т. 11, с. 234). Роман, не свидетельство; сюда перенесено нами.';
/** a battery of the field fires a volley every so many seconds (field3d/army.ts SHOT; tests/ranks.test.ts holds the two together) */
export const EVERY = 40;
const COUNT = 'Что граф обходил гренадер в эту минуту, не записано: сценка у флешей — реконструкция (у Богдановича, с. 183, — слова графа о его дивизии). ' + SAID;

/** The company in the northern lunette of the flèches from six to eight: four metres behind where the route's door sets the eye, ten west of the
 *  small scene of Vorontsov and his grenadiers (data/stories/borodino-1812.ts `borodino-fleches`) — behind the limbers of Boguslavsky's guns, in
 *  the lane between two of them (the door's own point is on a limber's pole). The field's record gathers the
 *  division into battalions behind the works; Богданович (с. 183) has its grenadier battalions in the flèches themselves. Three ranks, seven files:
 *  as many as are seen from a place in them, not a count of the company. */
export const POSTS: readonly Post[] = [
  { id: 'north-lunette', at: { lat: 55.50834, lng: 35.82633 }, east: -9.5, south: 0.9, bearing: 228, from: 6 * 60, to: 8 * 60, files: 7, ranks: 3, me: [3, 1], unit: 'ru-2-comb-gren' },
];

/** The men about the viewer's place, each where the army has him, and what goes on among them. */
export function company(place: Place, o: { unit: string; files: number; ranks: number; shots: readonly number[] }): Company {
  const { me, mates, turn } = place, c = Math.cos(me.yaw), s = Math.sin(me.yaw);
  /* a spot of the viewer's frame (m to his right, m behind him) in metres to the east and to the south of him */
  const spot = (right: number, behind: number): [number, number] => [right * c - behind * s, right * s + behind * c];
  const ahead = spot(0, -160), id = (m: Around): string => `r${m.row}m${m.man}`, here: [number, number] = [0, 0];
  const wait = (text: string, secs?: number): Doing => ({ act: 'wait', note: ours(text, OURS, BOG), ...(secs ? { for: secs } : {}) });
  /* a composed phrase and the novel's word: each with its note */
  const says = (text: string, to: string | undefined, what: string, basis = SAID): Doing => ({ act: 'talk', ...(to ? { with: to } : {}), says: text, note: ours(what, basis, BOG) });
  const M = (files: number, ranks: number): Around | null => mateAt(mates, files * 0.62, ranks * 0.66);
  const left = M(-1, 0), l2 = M(-2, 0), l3 = M(-3, 0), right = M(1, 0), r2 = M(2, 0), r3 = M(3, 0), front = M(0, -1), frontL = M(-1, -1), frontR = M(1, -1), fl2 = M(-2, -1), fl3 = M(-3, -1);
  /* ── by height. The tallest stand in the front rank, the next in the rear, the shortest between them, and in each rank they fall from the right
        flank to the left: an ASSUMPTION of ours until the regulations of 1811 and the measures of grenadiers are read (the sources lane is to lay
        a file of the two armies' heights in the shared base; the numbers here are placeholders in the engine's own range and claim nothing).
        Each man is a centimetre or so off the rule, his own every time. ── */
  const span = Math.max(1, ...mates.map((m) => Math.abs(m.right))), rankOf = (m: Around): number => Math.round(m.behind / 0.66);
  const tallOf = (m: Around): number => {
    const k = rankOf(m), base = k < 0 ? 1.77 : k === 0 ? 1.685 : k === 1 ? 1.725 : 1.7;
    return +(base + 0.022 * (m.right / span) + 0.014 * (own01(m.row, m.man, 1) - 0.5)).toFixed(3);
  };
  /* ── a shot of the battery before them: two young soldiers start at it, the old one beside them does not. Who is young and who is old among these
        men is ours ── */
  const fr2 = M(2, -1), fr3 = M(3, -1), bl2 = M(-2, 1), young = new Set([fr2, bl2].filter((m): m is Around => !!m)), old = fr3;
  const cast = new Set([left, l2, l3, right, r2, front, frontL, frontR, fl2, fl3, fr2, fr3, bl2].filter((m): m is Around => !!m));
  const people: Figure[] = mates.map((m): Figure => {
    const tall = tallOf(m), years = young.has(m) ? 20 + Math.floor(3 * own01(m.row, m.man, 2)) : m === old ? 44 : 23 + Math.floor(21 * own01(m.row, m.man, 2));
    const f: Figure = { id: id(m), space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: [m.x - me.x, m.z - me.z], turn, height: tall, years,
      note: ours(m === left ? 'Сосед слева. Гренадер сводной дивизии Воронцова.' : m === right ? 'Сосед справа. Гренадер сводной дивизии Воронцова.' : 'Гренадер сводной дивизии Воронцова.', NOBODY + WHERE, BOG) };
    if (cast.has(m)) return f;
    /* each waits his own way and looks up at his own minute: no two stand alike */
    const k = own01(m.row, m.man, 3), long = 16 + 22 * own01(m.row, m.man, 4);
    const own: Doing = k < 0.34 ? { act: 'look-out', at: ahead, note: ours('Всматривается в дым впереди.', OURS, BOG), for: 7 + 6 * k }
      : k < 0.6 ? { act: 'wait', at: spot(m.right + (own01(m.row, m.man, 5) < 0.5 ? -4 : 4), m.behind - 1), note: ours('Оглянулся на соседей.', OURS, BOG), for: 5 + 5 * k }
        : { act: 'wait', at: spot(m.right, m.behind - 3), note: ours('Смотрит под ноги.', OURS, BOG), for: 6 };
    return { ...f, does: [wait('Ждёт в шеренге.', long), own] };
  });
  /* the non-commissioned officer who walks before the front: not a man of the army's ranks, one added */
  const lane = -0.66 - 1.35, unter: Figure = { id: 'unter', space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: spot(-7.5, lane), turn, height: 1.79, years: 39,
    note: ours('Унтер-офицер. Проходит перед шеренгой.', NOBODY + 'Кто проходил перед этим батальоном, не записано. Нашивок унтер-офицера фигура не передаёт. Человек и его путь — наши.', BOG) };
  const stories: Story[] = [];
  const ROUND = 600, LOOP = 96, loops = [0, 1, 2, 3, 4, 5];
  /* ── the rank the viewer stands in: the neighbour on the left crosses himself, looks at him, says a word; then a rumour comes along from the left,
        is said to the viewer, and goes on to the right — or does not (what the men on the right say is his doing: story/ranks/rumour.ts) ── */
  const rumoured = !!(left && l2 && right && r2), parts: Story['cast'] = {};
  if (left) {
    const silent = wait('Молчит. Смотрит перед собой.'), cross: Doing = { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) };
    const looks = wait('Глянул на вас.'), word = says('«Ну, с Богом.»', undefined, 'Говорит вам.'), out: Doing = { act: 'look-out', at: ahead, note: ours('Снова смотрит вперёд, на дым.', OURS, BOG) };
    /* the lips move, no word is written: a whispered prayer is not ours to compose */
    const whisper: Doing = { act: 'talk', note: ours('Шепчет молитву. Слов не слышно.', 'Любенков, с. 37: «солдаты перекрестились» — о других солдатах того же боя. Что он шептал, не записано. Место и жест — наши.', LYU) };
    const steps: Step[] = [];
    for (const k of loops) {
      const b = k * LOOP;
      steps.push({ t: b, face: ahead, does: silent }, { t: b + 9, does: cross }, { t: b + 15, face: ahead, does: whisper }, { t: b + 21, face: here, does: k === 0 ? word : looks }, { t: b + 27, face: ahead, does: out });
      if (k === 0 && rumoured) steps.push({ t: 44, face: id(l2!), does: wait('Слушает соседа.') }, { t: 48, face: here, does: says('«Граф обходит. Передай дальше.»', undefined, 'Передаёт вам то, что услышал.', COUNT) }, { t: 54.5, face: ahead, does: silent });
    }
    parts[id(left)] = { steps };
  }
  if (right) {
    const out: Doing = { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) }, turned = wait('Повернул голову на звук справа.'), waits = wait('Ждёт.');
    const steps: Step[] = [];
    for (const k of loops) {
      const b = k * LOOP;
      steps.push({ t: b, face: ahead, does: out }, { t: b + 15, face: spot(6, -6), does: turned }, { t: b + 24, face: ahead, does: waits });
      if (k === 0 && rumoured) steps.push({ t: 50, face: here, does: wait('Слушает, что вам сказали.') },
        { t: 60, face: id(r2!), does: { act: 'talk', with: id(r2!), note: ours('Говорит соседу справа. Что именно — зависит от того, передали ли вы слух.', COUNT, BOG) } },
        { t: 66, face: ahead, does: waits },
        { t: 70, face: here, does: { act: 'talk', note: ours('Спрашивает вас. Ответить можно только тем, что вы видели или слышали сами.', SAID, BOG) } },
        { t: 89.5, face: ahead, does: waits });
    }
    parts[id(right)] = { steps };
  }
  if (rumoured) {
    const starts = l3 ?? l2!;
    if (l3) parts[id(l3)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, { t: 40, face: id(l2!), does: says('«Слышь, граф по рядам идёт.»', id(l2!), 'Говорит соседу.', COUNT) }, { t: 44.5, face: ahead, does: 0 }, { t: 210, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } }, { t: 222, does: 0 }] };
    parts[id(l2!)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, ...(l3 ? [{ t: 40, face: id(starts), does: wait('Слушает.') }] : []), { t: 44, face: id(left!), does: says('«Граф идёт. Передай.»', id(left!), 'Передаёт дальше.', COUNT) }, { t: 48.5, face: ahead, does: 0 }, { t: 300, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } }, { t: 311, does: 0 }] };
    parts[id(r2!)] = { steps: [{ t: 0, face: ahead, does: wait('Ждёт.') }, { t: 60, face: id(right!), does: wait('Слушает.') }, { t: 64, face: r3 ? id(r3) : spot(8, 0), does: { act: 'talk', note: ours('Говорит дальше по шеренге. Что именно — зависит от того, передали ли вы слух.', COUNT, BOG) } }, { t: 69, face: ahead, does: 0 }] };
  }
  if (Object.keys(parts).length) stories.push({ id: 'rank', round: ROUND,
    tells: ours(rumoured ? 'По шеренге идёт слух: граф обходит гренадер.' : 'Сосед слева крестится.', 'О гренадерах Воронцова так никто не написал. Любенков пишет о своих солдатах в этом бою: «солдаты перекрестились» (с. 37). ' + (rumoured ? COUNT : 'Место и жест — наши.'), LYU, BOG),
    cast: parts });
  /* the man before the neighbour crosses himself a little after him: from behind it is his bowed head and his hand at the shoulder that are seen */
  if (frontL) stories.push({ id: 'cross-too', round: 58,
    tells: ours('Глядя на соседа, крестится и гренадер первой шеренги.', 'Любенков, с. 37: «солдаты перекрестились» — о других солдатах того же боя. Место и жест — наши.', LYU),
    cast: { [id(frontL)]: { steps: [
      { t: 0, face: ahead, does: wait('Ждёт.') },
      { t: 30, does: { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) } },
      { t: 41, face: ahead, does: 0 }] } } });
  if (frontR && front) stories.push({ id: 'rusk', round: 66,
    tells: ours('Двое в первой шеренге делят сухарь.', SAID + ' Место и жест — наши.', BOG),
    cast: {
      [id(frontR)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 12, face: id(front), does: says('«Сухарь остался?»', id(front), 'Спрашивает соседа.') },
        { t: 16.5, face: id(front), does: wait('Ждёт, пока тот достанет.') },
        { t: 24, face: ahead, does: 0 }] },
      [id(front)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 13, face: id(frontR), does: wait('Слушает, не поворачиваясь всем телом.') },
        { t: 16, face: id(frontR), does: { act: 'hand', holds: 'bread', with: id(frontR), says: '«Держи.»', note: ours('Отдаёт сухарь.', SAID + ' Жест — наш.', BOG) } },
        { t: 23, face: ahead, does: 0 }] },
    } });
  /* one ducks, another laughs at him in the novel's words */
  if (fl2 && fl3) stories.push({ id: 'duck', round: 74,
    tells: once('Один пригнулся, другой над ним смеётся: «Что, знакомая?»', NOVEL, TOL),
    cast: {
      [id(fl2)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 30, does: { act: 'bow', note: ours('Пригнулся: что-то пролетело над рядами.', 'У Толстого так приседает под пролетевшим ядром мужик на батарее (ПСС, т. 11, с. 234); здесь это наш гренадер. Ядра в полёте сцена не показывает.', TOL), for: 2.6 } },
        { t: 33, face: ahead, does: 0 }] },
      [id(fl3)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 31.4, face: id(fl2), does: { act: 'laugh', with: id(fl2), says: '«Что, знакомая?»', note: once('Смеётся над пригнувшимся.', NOVEL, TOL) } },
        { t: 36.5, face: ahead, does: 0 }] },
    } });
  /* the battery's shots: the men's clock is in step with its volleys (field3d/view.ts sets it so), and a volley comes every EVERY seconds */
  const starts = [...young].filter(() => o.shots.length > 0);
  if (starts.length) {
    const first = o.shots[0]!, second = o.shots.find((q) => q > first + 1.1), flinch = (text: string): Doing => ({ act: 'nod', note: ours(text, 'Что молодые вздрагивают на выстрел своей батареи, а старые нет — наше предположение о людях этой шеренги; выстрелы — те, что видны у орудий.', BOG), for: 0.7 });
    const parts: Story['cast'] = {};
    starts.forEach((m, i) => {
      const lag = 0.16 + 0.09 * i, steps: Step[] = [{ t: 0, face: ahead, does: wait('Ждёт. Плечи подняты.') }, { t: first + lag, does: flinch('Вздрогнул на выстрел.') }, { t: first + lag + 0.8, face: ahead, does: 0 }];
      if (second !== undefined && i === 0) steps.push({ t: second + lag, does: flinch('Вздрогнул снова.') }, { t: second + lag + 0.8, face: ahead, does: 0 });
      steps.push({ t: 14 + 5 * i, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } }, { t: 24 + 5 * i, face: ahead, does: 0 });
      parts[id(m)] = { steps };
    });
    if (old) parts[id(old)] = { steps: [{ t: 0, face: ahead, does: wait('Старый солдат. На выстрел не оглядывается.') }, { t: first + 1.4, face: id(starts[0]!), does: wait('Покосился на молодого.') }, { t: first + 4.2, face: ahead, does: 0 }] };
    stories.push({ id: 'shot', round: EVERY,
      tells: ours('Батарея бьёт. Молодой вздрагивает, старый — нет.', 'Кто из этих людей молод и кто стар, не записано; выстрелы — те, что видны у орудий. Место и жест — наши.', BOG),
      cast: parts });
  }
  stories.push({ id: 'unter', round: 84,
    tells: ours('Унтер-офицер проходит перед шеренгой и ровняет её.', 'Кто и как проходил перед этим батальоном, не записано. Человек, его путь и жест — наши.', BOG),
    cast: { unter: { steps: [
      { t: 0, by: [spot(0.9, lane)], face: spot(0.9, 0), does: wait('Идёт вдоль шеренги и оглядывает её.') },
      { t: 13, face: spot(-0.62, -0.66), does: { act: 'point', at: spot(-0.62, -0.66), says: '«Третий, не выпирай. Ровней.»', note: ours('Показывает, кому подровняться.', SAID + ' Это не уставная команда.', BOG) } },
      { t: 19.5, face: spot(-1.6, -0.66), does: { act: 'talk', says: '«Своё дело гляди.»', note: once('Одёргивает тех, кто засмотрелся на дым.', 'Слова из романа: так старый унтер-офицер одёргивает солдат, глядящих через вал, у Л. Н. Толстого («Война и мир», т. 3, ч. 2, гл. XXXI; ПСС, т. 11, с. 234). Роман, не свидетельство; сюда перенесено нами.', TOL) } },
      { t: 25, by: [spot(7.5, lane)], face: spot(7.5, 0), does: wait('Идёт дальше, к правому флангу.') },
      { t: 44, face: ahead, does: { act: 'look-out', at: ahead, note: ours('Смотрит, что делается у флешей.', OURS, BOG) } },
      { t: 56, by: [spot(-7.5, lane)], face: spot(-7.5, 0), does: wait('Возвращается.') }] } } });
  /* the rumour as it concerns the viewer: his turn, what is said after by what he did, and the question he may answer only with what he has */
  const rumour: Rumour | null = rumoured ? { id: 'count', fact: 'count', round: ROUND, heard: 48.6,
    pass: { who: id(right!), from: 49, to: 60, say: '— Граф обходит. Передай.', keep: 'Промолчать' },
    after: [
      { who: id(right!), from: 60.5, to: 65.5, passed: '«Граф идёт. Передай.»', kept: '«Что слева говорили? Не слыхал?»' },
      { who: id(r2!), from: 64.5, to: 68.6, passed: '«Граф идёт.»', kept: '«Не слыхал.»' }],
    ask: { who: id(right!), from: 70.5, to: 84, line: '«А сам-то видал его?»',
      answers: [
        { id: 'saw', needs: 'seen', say: '— Видел. Позади стоит, с гренадерами говорит.', reply: '«Ну, значит, с нами.»' },
        { id: 'heard', needs: 'heard', say: '— Не видал. Слышал только.', reply: '«Слышал… Все слышали.»' }],
      silent: { say: 'Промолчать', reply: '«Молчишь. Ну, молчи.»' } },
    /* the count himself: a figure of the small scene at the flèches, some fourteen metres behind and to the left */
    sight: { who: 'vorontsov', within: 10 } } : null;
  return {
    v: { id: `ranks/${o.unit}/${me.row}/${me.man}`, at: { lat: 0, lng: 0 }, from: 0, to: 24 * 60, people: [...people, unter], tales: { stories } },
    books: [...SOURCES, TOLSTOY],
    /* the infantry musket of 1808 (field3d/musket.ts); the coat and its red cuff as the men about him wear them (room/people.ts `grenadier-coat-1812`) */
    own: { piece: 'field-musket', cloth: 0x1f3a2a, cuff: 0xa3302a },
    life: { rumour, novel: ['«Что, знакомая?»', '«Своё дело гляди.»'], composed: 'слова — реконструкция', quoted: 'слова из романа Л. Н. Толстого' },
    every: EVERY,
  };
}
