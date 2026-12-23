/* field3d/shared/keys.ts — one table of keys and gestures for the whole page: the globe, a field or a town at 1:1, the Paris pilot
   and a 1:1 scene of the time machine. Every hint the viewer reads («Управление» in a scene, the pilot's guide, the page's «Как
   смотреть») is built from it, so the same hand does the same thing in every place and a hint cannot promise a key that the
   place gives to something else.

   The table is data, not behaviour: the handlers stay where they are (field3d/shared/eye.ts for the eye of every place,
   field3d/view.ts for the field, field3d/room/index.ts for a scene's things, main.ts for the page). tests/keys.test.ts holds the
   two together — the eye's own keys are all in the table, and no key means two things in the same state of two places.

   To add a key: write its handler, add a row here with the codes it stands on, and the hints follow. A row's `where` lists the
   places; `when` — the states it is for, when it is not for all of them. */

export type Place = 'globe' | 'field' | 'pilot' | 'scene';
/** How the viewer stands in a place at 1:1: on foot, in a flight, or over a field (the orbit a field opens in). */
export type Stance = 'foot' | 'air' | 'above';

/** A hint's words: the same in every place of the row, or each place's own ('' or a place left out — no such hint there). */
export type Words = string | Partial<Record<Place, string>>;

export interface Control {
  id: string;
  /** what the hand does, as the hint names it */
  what: string;
  /** how, with a keyboard and a mouse */
  fine: Words;
  /** how, with a finger; '' — nothing a finger can do for it */
  coarse: Words;
  /** the keys it stands on (KeyboardEvent.code); none for a row that is a gesture alone */
  codes: readonly string[];
  where: readonly Place[];
  /** the stances it is for; left out — every stance the place has */
  when?: readonly Stance[];
}

const PLACES: readonly Place[] = ['field', 'pilot', 'scene'];
const EVERYWHERE: readonly Place[] = ['globe', 'field', 'pilot', 'scene'];

export const CONTROLS: readonly Control[] = [
  /* ── the globe ── */
  { id: 'globe-look', what: 'Осмотреться', fine: 'тяните глобус; отпустите — камера вернётся к фильму', coarse: 'проведите пальцем вбок; отпустите — камера вернётся к фильму',
    codes: [], where: ['globe'] },
  { id: 'globe-zoom', what: 'Ближе, дальше', fine: 'Ctrl + колесо или щипок на трекпаде', coarse: 'щипок двумя пальцами', codes: [], where: ['globe'] },
  { id: 'film', what: 'По фильму', fine: 'колесо или линия времени внизу; пробел — пуск и пауза', coarse: 'проведите пальцем вверх или вниз; линия времени внизу',
    codes: ['Space'], where: ['globe'] },
  { id: 'free', what: 'Облёт', fine: 'кнопка «Облёт»: тяните Землю, колесо — ближе, двойной щелчок — перелёт; Esc — к фильму',
    coarse: 'кнопка «Облёт»: ведите — вращать Землю, щипок — ближе, двойное касание — перелёт', codes: [], where: ['globe'] },
  { id: 'sync', what: 'В это же время', fine: 'S или вкладка «В это же время»', coarse: 'вкладка «В это же время»', codes: ['KeyS'], where: ['globe'] },
  { id: 'links', what: 'Связи', fine: 'L или вкладка «Связи»', coarse: 'вкладка «Связи»', codes: ['KeyL'], where: ['globe'] },

  /* ── the eye of every place at 1:1 (field3d/shared/eye.ts) ── */
  { id: 'look', what: 'Осмотреться', fine: 'тяните мышью по картине или стрелки ← →', coarse: 'ведите пальцем по картине',
    codes: ['ArrowLeft', 'ArrowRight'], where: PLACES },
  { id: 'over', what: 'Над полем', fine: 'колесо — ближе, дальше; правой кнопкой или с Shift — сдвинуть поле', coarse: 'щипок — ближе, дальше; двумя пальцами — сдвинуть поле',
    codes: [], where: ['field'], when: ['above'] },
  { id: 'stand', what: 'Встать на землю',
    fine: 'F или кнопка «Встать на землю»; двойной щелчок по земле — подлететь туда по дуге и встать на высоте глаз; «Подняться» — обратно вверх',
    coarse: 'кнопка «Встать на землю»; двойное касание земли — подлететь туда по дуге и встать на высоте глаз; «Подняться» — обратно вверх',
    codes: ['KeyF'], where: ['field'], when: ['above'] },
  { id: 'walk', what: 'Идти', fine: 'щелчок по земле — идти туда; W и S или ↑ ↓ — вперёд и назад, A и D — шаг вбок', coarse: 'коснитесь земли — пойдёте туда шагом',
    codes: ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown'], where: PLACES },
  { id: 'run', what: 'Бегом', fine: 'Shift — 3,2\u00a0м/с вместо 1,4', coarse: '', codes: ['ShiftLeft', 'ShiftRight'], where: PLACES },
  { id: 'fly', what: 'Лететь', fine: 'F — взлететь над местом и сесть обратно', coarse: { scene: 'кнопка «Полёт» — взлететь и сесть обратно', pilot: 'вид «С высоты»' },
    codes: ['KeyF'], where: PLACES, when: ['foot', 'air'] },
  { id: 'height', what: 'Высота в полёте', fine: 'пробел — выше, C — ниже; колесо — высота', coarse: '', codes: ['Space', 'KeyC'], where: PLACES, when: ['air'] },
  { id: 'lens', what: 'Объектив', fine: 'на земле колесо приближает и отдаляет', coarse: 'щипок двумя пальцами', codes: [], where: PLACES, when: ['foot'] },

  /* ── things (field3d/room/index.ts; on a ground — field3d/things.ts and the shared hand) ── */
  { id: 'hand', what: 'Взять в руки', fine: 'E или щелчок по золотой точке; вещь в руках поворачивается мышью, колесо — ближе',
    coarse: 'коснитесь золотой точки; вещь в руках поворачивается пальцем, щипок — ближе', codes: ['KeyE'], where: ['scene', 'field'] },

  /* ── the battle's clock (field3d/view.ts, main.ts) ── */
  { id: 'clock', what: 'Время', fine: 'пробел — пуск и пауза; ×¼ … ×60 — скорость часов боя', coarse: '×¼ … ×60 — скорость часов боя',
    codes: ['Space'], where: ['field'], when: ['foot', 'above'] },
  { id: 'phase', what: 'Фазы боя', fine: 'PageUp и PageDown или ‹ ›', coarse: '‹ ›', codes: ['PageUp', 'PageDown'], where: ['field'] },
  { id: 'tactics', what: 'Тактика сверху', fine: 'T или вкладка «Тактика»', coarse: 'вкладка «Тактика»', codes: ['KeyT'], where: ['field'] },

  /* ── the screen ── */
  { id: 'back', what: 'Назад',
    fine: { globe: 'Esc — закрыть лист; из облёта — к фильму', field: 'Esc — положить вещь, закрыть лист', pilot: 'Esc — закрыть лист', scene: 'Esc — положить вещь, закрыть лист' },
    coarse: { globe: '× — закрыть лист; «К фильму» — из облёта', field: '× — положить вещь, закрыть лист', pilot: '× — закрыть лист', scene: '× — положить вещь, закрыть лист' },
    codes: ['Escape'], where: EVERYWHERE },
  { id: 'projector', what: 'Проектор', fine: 'H — крупно, для класса', coarse: 'кнопка «Проектор» — крупно, для класса', codes: ['KeyH'], where: ['globe', 'field'] },
];

/** How a row is done in a place: with a mouse and keys, or with a finger; '' when the place or the hand has nothing for it. */
function howOf(c: Control, place: Place, coarse: boolean): string {
  if (!c.where.includes(place)) return '';
  const words = coarse ? c.coarse : c.fine;
  return typeof words === 'string' ? words : words[place] ?? '';
}

/** The rows of «Управление» for a place, in the table's order: what the hand does and how — with a mouse and keys, or with a
 *  finger (a row a finger has nothing for is left out). */
export function controlsOf(place: Place, coarse: boolean): [what: string, how: string][] {
  const out: [string, string][] = [];
  for (const c of CONTROLS) { const how = howOf(c, place, coarse); if (how) out.push([c.what, how]); }
  return out;
}

/** A hint in one line for a button's title: the named rows of a place as «What: how.», in the order asked for (a row the place
 *  or the hand has nothing for is left out). */
export function say(place: Place, coarse: boolean, ...ids: string[]): string {
  const out: string[] = [];
  for (const id of ids) {
    const c = CONTROLS.find((x) => x.id === id), how = c ? howOf(c, place, coarse) : '';
    if (c && how) out.push(`${c.what}: ${how}.`);
  }
  return out.join(' ');
}

/** What a key does in a place for someone standing so: the ids of the rows it stands on (one at most, by the table's test). */
export function meaning(code: string, place: Place, stance: Stance): string[] {
  return CONTROLS.filter((c) => c.codes.includes(code) && c.where.includes(place) && (!c.when || c.when.includes(stance))).map((c) => c.id);
}

/** The stances a place has: over a field one may also hang in its orbit. */
export const stancesOf = (place: Place): readonly Stance[] => (place === 'field' ? ['foot', 'air', 'above'] : place === 'globe' ? ['above'] : ['foot', 'air']);
