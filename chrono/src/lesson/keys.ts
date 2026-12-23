/* lesson/keys.ts — the keys of the lesson mode, read while a route plays and in every place. A presenter's remote sends PageDown
   and PageUp (and «.» or B to blank the screen): so those lead from stop to stop wherever the class is — on a battle's plan the
   phases are then on the strip's own ‹ › (field3d/shared/keys.ts gives PageUp and PageDown to the phases outside a lesson). The
   other letters are ones no place uses (tests/lesson-player.test.ts holds them against the page's table). */

export type LessonAct = 'next' | 'prev' | 'first' | 'last' | 'world' | 'pointer' | 'spotlight' | 'blank' | 'back';

export interface LessonKey { act: LessonAct; codes: readonly string[]; what: string; how: string }

export const LESSON_KEYS: readonly LessonKey[] = [
  { act: 'next', codes: ['PageDown'], what: 'Следующая остановка', how: 'PageDown или ›' },
  { act: 'prev', codes: ['PageUp'], what: 'Предыдущая остановка', how: 'PageUp или ‹' },
  { act: 'first', codes: ['Home'], what: 'Первая остановка', how: 'Home' },
  { act: 'last', codes: ['End'], what: 'Последняя остановка', how: 'End' },
  { act: 'world', codes: ['KeyK'], what: 'Мир: пауза и пуск', how: 'K' },
  { act: 'pointer', codes: ['KeyP'], what: 'Указка', how: 'P' },
  { act: 'spotlight', codes: ['KeyO'], what: 'Прожектор', how: 'O; колесо с Shift — шире или уже' },
  { act: 'blank', codes: ['KeyB', 'Period'], what: 'Затемнить экран', how: 'B или точка; любая клавиша — назад' },
  { act: 'back', codes: ['Escape'], what: 'Убрать указку, прожектор, затемнение', how: 'Esc' },
];

/** What a key does in the lesson mode: an act, or null (the page's own key). */
export function lessonAct(code: string): LessonAct | null {
  return LESSON_KEYS.find((k) => k.codes.includes(code))?.act ?? null;
}
