/* data/stories/ranks-borodino-1812.ts — BOARD F-44, a private's day at Borodino, 26 August (7 September) 1812: the men who stand about the viewer
   when he takes a man's place in the ranks (field3d/ranks.ts finds the place and the men; field3d/vignettes.ts sets them on the ground).

   No one wrote down who stood beside whom in a battalion of Vorontsov's division, what a private of its second line did at half past seven or what
   he said. So every man here is ours, and says nothing: what each does is a guess from what the witnesses of that day tell of other soldiers
   (Любенков, с. 37: «солдаты перекрестились»), and every note says so. The sources are those of data/stories/borodino-1812.ts, read there. */
import type { Doing, Figure } from '../../types/sandbox';
import type { Story } from '../../core/stories';
import { type Around, type Company, mateAt, own01, type Place, type Post } from '../../field3d/ranks';
import { at, ours } from './tell';
import { SOURCES } from './borodino-1812';

const BOG = at('bogdanovich1859', 'с. 183'), LYU = at('lyubenkov1837', 'с. 37');
const NOBODY = 'Лицо ни с кого не списано. ';
const WHERE = 'Богданович, с. 183: гренадерские батальоны Воронцова стояли во флешах. Кто стоял в этой шеренге, не записано: место — по расстановке поля, человек — наш.';
const OURS = 'Что делал и говорил рядовой этого батальона, не записано. Место и жест — наши.';

/** The company in the northern lunette of the flèches from six to eight: four metres behind where the route's door sets the eye, ten west of the
 *  small scene of Vorontsov and his grenadiers (data/stories/borodino-1812.ts `borodino-fleches`) — behind the limbers of Boguslavsky's guns, in
 *  the lane between two of them (the door's own point is on a limber's pole). The field's record gathers the
 *  division into battalions behind the works; Богданович (с. 183) has its grenadier battalions in the flèches themselves. Three ranks, seven files:
 *  as many as are seen from a place in them, not a count of the company. */
export const POSTS: readonly Post[] = [
  { id: 'north-lunette', at: { lat: 55.50834, lng: 35.82633 }, east: -9.5, south: 0.9, bearing: 228, from: 6 * 60, to: 8 * 60, files: 7, ranks: 3, me: [3, 1], unit: 'ru-2-comb-gren' },
];

/** The men about the viewer's place, each where the army has him, and what goes on among them. */
export function company(place: Place, o: { unit: string; files: number; ranks: number }): Company {
  const { me, mates, turn } = place, c = Math.cos(me.yaw), s = Math.sin(me.yaw);
  /* a spot of the viewer's frame (m to his right, m behind him) in metres to the east and to the south of him */
  const spot = (right: number, behind: number): [number, number] => [right * c - behind * s, right * s + behind * c];
  const ahead = spot(0, -160), id = (m: Around): string => `r${m.row}m${m.man}`;
  const wait = (text: string, secs?: number): Doing => ({ act: 'wait', note: ours(text, OURS, BOG), ...(secs ? { for: secs } : {}) });
  const left = mateAt(mates, -0.62, 0), right = mateAt(mates, 0.62, 0), frontL = mateAt(mates, -0.62, -0.66), frontR = mateAt(mates, 0.62, -0.66), front = mateAt(mates, 0, -0.66);
  const cast = new Set([left, right, frontL, frontR, front].filter((m): m is Around => !!m));
  const people: Figure[] = mates.map((m): Figure => {
    const tall = 1.7 + 0.14 * own01(m.row, m.man, 1), years = 21 + Math.floor(25 * own01(m.row, m.man, 2));
    const f: Figure = { id: id(m), space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: [m.x - me.x, m.z - me.z], turn, height: +tall.toFixed(2), years,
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
  if (left) stories.push({ id: 'cross', round: 58,
    tells: ours('Сосед слева крестится.', 'О гренадерах Воронцова так никто не написал. Любенков пишет о своих солдатах в этом бою: «солдаты перекрестились» (с. 37). Место и жест — наши.', LYU),
    cast: { [id(left)]: { steps: [
      { t: 0, face: ahead, does: wait('Молчит. Смотрит перед собой.') },
      { t: 9, does: { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) } },
      { t: 21, face: [0, 0], does: wait('Глянул на вас.') },
      { t: 28, face: ahead, does: { act: 'look-out', at: ahead, note: ours('Снова смотрит вперёд, на дым.', OURS, BOG) } },
      { t: 44, does: 0 }] } } });
  /* the man before the neighbour crosses himself a little after him: from behind it is his bowed head and his hand at the shoulder that are seen */
  if (frontL) stories.push({ id: 'cross-too', round: 58,
    tells: ours('Глядя на соседа, крестится и гренадер первой шеренги.', 'Любенков, с. 37: «солдаты перекрестились» — о других солдатах того же боя. Место и жест — наши.', LYU),
    cast: { [id(frontL)]: { steps: [
      { t: 0, face: ahead, does: wait('Ждёт.') },
      { t: 30, does: { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. Место и жест — наши.', LYU) } },
      { t: 41, face: ahead, does: 0 }] } } });
  if (right) stories.push({ id: 'smoke', round: 47,
    tells: ours('Сосед справа всматривается в дым над флешами.', OURS, BOG),
    cast: { [id(right)]: { steps: [
      { t: 0, face: ahead, does: { act: 'look-out', at: ahead, note: ours('Всматривается в дым.', OURS, BOG) } },
      { t: 15, face: spot(6, -6), does: wait('Повернул голову на звук справа.') },
      { t: 24, face: ahead, does: wait('Ждёт.') }] } } });
  if (frontR && front) stories.push({ id: 'word', round: 66,
    tells: ours('Двое в первой шеренге переговариваются вполголоса.', 'Слова не записаны. Место и жест — наши.', BOG),
    cast: {
      [id(frontR)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 12, face: id(front), does: { act: 'talk', with: id(front), note: ours('Говорит соседу. Слова не записаны.', OURS, BOG) } },
        { t: 24, face: ahead, does: 0 }] },
      [id(front)]: { steps: [
        { t: 0, face: ahead, does: wait('Ждёт.') },
        { t: 13, face: id(frontR), does: wait('Слушает, не поворачиваясь всем телом.') },
        { t: 25, face: ahead, does: 0 }] },
    } });
  stories.push({ id: 'unter', round: 84,
    tells: ours('Унтер-офицер проходит перед шеренгой и ровняет её.', 'Кто и как проходил перед этим батальоном, не записано. Человек, его путь и жест — наши.', BOG),
    cast: { unter: { steps: [
      { t: 0, by: [spot(0.9, lane)], face: spot(0.9, 0), does: wait('Идёт вдоль шеренги и оглядывает её.') },
      { t: 13, face: spot(-0.62, -0.66), does: { act: 'point', at: spot(-0.62, -0.66), note: ours('Показывает, кому подровняться.', OURS, BOG) } },
      { t: 20, by: [spot(7.5, lane)], face: spot(7.5, 0), does: wait('Идёт дальше, к правому флангу.') },
      { t: 40, face: ahead, does: { act: 'look-out', at: ahead, note: ours('Смотрит, что делается у флешей.', OURS, BOG) } },
      { t: 52, by: [spot(-7.5, lane)], face: spot(-7.5, 0), does: wait('Возвращается.') }] } } });
  return {
    v: { id: `ranks/${o.unit}/${me.row}/${me.man}`, at: { lat: 0, lng: 0 }, from: 0, to: 24 * 60, people: [...people, unter], tales: { stories } },
    books: SOURCES,
    /* the infantry musket of 1808 (field3d/musket.ts); the coat and its red cuff as the men about him wear them (room/people.ts `grenadier-coat-1812`) */
    own: { piece: 'field-musket', cloth: 0x1f3a2a, cuff: 0xa3302a },
  };
}
