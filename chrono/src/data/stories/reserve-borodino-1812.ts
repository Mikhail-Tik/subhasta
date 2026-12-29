/* data/stories/reserve-borodino-1812.ts — the Guard artillery in reserve on the morning of Borodino, 26 August (7 September) 1812, after
   А. С. Норов (BOARD F-44; field3d/vignettes.ts sets the people on the ground, core/stories.ts lays the stories on them).

   The author's word of 29 December 2026 (through the coordinator): three places of Норов's recollections go into the scenes — the vodka in the lid
   of a canteen, the ball that came rolling, and what he wrote of the reserve. Норов was an ensign of the Guard artillery and stood in reserve, not at
   the flèches; so they stand here, where he is to be believed, and not in the rank of grenadiers by the lunette.

   What is read and by whom. The pages (45, 45–46, 55 of the edition of 1903) were read against the pictures of the pages by the sources lane
   (data/research/armies-1812/README.md, §5 and §7; demography.json `emotions`). From there this file takes: «водка в крышке манерки» (с. 45), «новички
   кланяются ядрам, старые бойцы велят не кланяться» (с. 45), «медленно катящееся ядро и рука капитана Полиньяка» (с. 45–46) — he would have pushed the
   ball with his foot and was pulled back — and the words «гораздо веселее под этим сильным огнём, чем в резерве» (с. 55). Only the last is set as his
   words. Who pulled him back is not named on the screen and nothing is put into anyone's mouth: the sentence about Captain Полиньяк has not been
   read here word for word (asked of the sources lane on the board).

   Where. The disposition of 24 August puts the general reserve «за д. Князьково, близ Новой Смол. дороги», the Guard corps with it (the field's
   roster, after the article «Бородино» of the Военная энциклопедия of Сытин, vol. 5, pp. 19–31). Where in it Норов's company stood, and at what
   minute each thing happened, is not written: the spot by the village and the minutes are ours, and every card says so. */
import type { Figure } from '../../types/sandbox';
import type { Vignette } from '../../field3d/vignettes';
import { at, once, ours } from './tell';

export const SOURCES = [
  { id: 'norov-1903', title: 'Норов А. С. Война и мир (1805–1812), изд. 1903', url: 'https://archive.org/details/voinaimir1805181008800',
    note: 'Прапорщик гвардейской артиллерии, в это утро в резерве. Писал в 1868 году. Страницы 45, 46 и 55 сверены по снимкам потоком источников.' },
] as const;

const NOR = (pages: string) => at('norov-1903', `с. ${pages}`);
const NOBODY = 'Лицо ни с кого не списано. ', COAT = 'Мундир нарисован как у гвардейской конной артиллерии: другого артиллерийского мундира у фигур пока нет. ';
const WHERE = 'Общий резерв с гвардией стоял за Князьковом (диспозиция 24 августа, по «Военной энциклопедии» Сытина, т. 5, ст. «Бородино»). Где в нём была рота Норова и в какую минуту это было, не записано: место и минуты — наши.';
const HERE = 'Человек, место и жест — наши.';

const gunner = (id: string, spot: [number, number], turn: number, height: number, years: number, note: Figure['note']): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-gunner-1812', pose: 'stand', at: spot, turn, height, years, note });
const officer = (id: string, spot: [number, number], turn: number, height: number, years: number, note: Figure['note']): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-officer-1812', pose: 'stand', at: spot, turn, height, years, note });

/* the gun stands at the zero, its muzzle to the west (−x), where the battle is; metres to the east and to the south of it */
const west: [number, number] = [-60, 2];
/* the ball comes from the west, a little to the south of the gun, and lies still five paces past the men */
export const BALL = { r: 0.06, path: [[-34, 4.6], [3.4, 5.6]] as [[number, number], [number, number]], round: 150, from: 18, stops: 36, to: 122 };

const reserve: Vignette = {
  id: 'borodino-reserve', at: { lat: 55.5226, lng: 35.8492 }, from: 5 * 60 + 45, to: 9 * 60,
  things: [{ kind: 'gun', at: [0, 0], turn: 90 }, { kind: 'chest', at: [4.4, -2.2], turn: 20 }],
  rolls: [BALL],
  people: [
    officer('norov', [1.2, 3.0], 90, 1.7, 17, once('Прапорщик гвардейской артиллерии Авраам Норов. В 1868 году он запишет это утро.', NOBODY + COAT + WHERE, NOR('45—46'))),
    officer('ofitser', [2.3, 2.1], 100, 1.75, 31, ours('Офицер гвардейской артиллерии.', NOBODY + 'Кто стоял рядом с Норовым, сцена не называет: человек — наш. ' + COAT, NOR('45—46'))),
    gunner('staryi', [-1.6, -1.3], 85, 1.72, 43, once('Старый канонир.', NOBODY + 'Норов, с. 45: старые бойцы велят новичкам не кланяться ядрам. Этот человек — наш. ' + COAT, NOR('45'))),
    gunner('novichok', [-0.7, -2.4], 80, 1.69, 19, once('Молодой канонир: первое дело.', NOBODY + 'Норов, с. 45: новички кланяются ядрам. Этот человек — наш. ' + COAT, NOR('45'))),
    gunner('kanonir-a', [3.5, -1.2], 200, 1.74, 34, ours('Канонир у зарядного ящика.', NOBODY + HERE + ' ' + COAT, NOR('45'))),
    gunner('kanonir-b', [4.6, -0.9], 250, 1.7, 27, ours('Канонир.', NOBODY + HERE + ' ' + COAT, NOR('45'))),
    gunner('feierverker', [0.2, -2.9], 88, 1.77, 38, ours('Фейерверкер, старший у орудия.', NOBODY + HERE + ' ' + COAT, NOR('55'))),
  ],
  tales: { stories: [
    /* ── the vodka in the lid of a canteen, at dawn ── */
    { id: 'lid', round: 110,
      tells: once('Рассвет. Перед делом в гвардейской артиллерии наливают водку в крышку манерки.',
        'Норов, с. 45 — о своей роте. Кто пил и где стоял, он не пишет: люди, место и минуты — наши. В руке нарисована чарка: крышки манерки среди вещей сцены пока нет. ' + WHERE, NOR('45')),
      cast: {
        'kanonir-a': { steps: [
          { t: 0, face: 'kanonir-b', does: { act: 'drink', holds: 'charka', note: once('Пьёт из крышки манерки.', 'Норов, с. 45: водка в крышке манерки. ' + HERE, NOR('45')) } },
          { t: 15, face: 'kanonir-b', does: { act: 'hand', holds: 'charka', with: 'kanonir-b', note: ours('Наливает товарищу и подаёт.', HERE, NOR('45')) } },
          { t: 25, face: west, does: { act: 'look-out', at: west, note: ours('Смотрит туда, где гремит.', HERE, NOR('45')) } },
          { t: 92, face: 'kanonir-b', does: 0 }] },
        'kanonir-b': { steps: [
          { t: 0, face: 'kanonir-a', does: { act: 'wait', note: ours('Ждёт своей очереди.', HERE, NOR('45')) } },
          { t: 22, does: { act: 'drink', holds: 'charka', note: once('Пьёт из крышки манерки.', 'Норов, с. 45: водка в крышке манерки. ' + HERE, NOR('45')) } },
          { t: 38, face: west, does: { act: 'wait', note: ours('Утёрся и стал на место.', HERE, NOR('45')) } },
          { t: 92, face: 'kanonir-a', does: 0 }] },
      } },
    /* ── the first balls: the young bow to them, the old tell them not to ── */
    { id: 'bow', round: 96,
      tells: once('До резерва долетают ядра. Молодой кланяется каждому; старый велит не кланяться.',
        'Норов, с. 45: новички кланяются ядрам, старые бойцы велят не кланяться. Слова старого в сцену не поставлены: дословно они здесь не сверены. Ядра в полёте сцена не показывает. ' + WHERE, NOR('45')),
      cast: {
        novichok: { steps: [
          { t: 0, face: west, does: { act: 'look-out', at: west, note: ours('Слушает, как идёт ядро.', HERE, NOR('45')) } },
          { t: 14, does: { act: 'bow', note: once('Поклонился ядру.', 'Норов, с. 45: новички кланяются ядрам. ' + HERE, NOR('45')) } },
          { t: 17, face: 'staryi', does: { act: 'listen', with: 'staryi', note: ours('Слушает старого и краснеет.', HERE, NOR('45')) } },
          { t: 30, face: west, does: 0 },
          { t: 58, does: { act: 'flinch', note: ours('Вздрогнул, но устоял.', HERE, NOR('45')) } },
          { t: 59.5, face: west, does: 0 }] },
        staryi: { steps: [
          { t: 0, face: west, does: { act: 'wait', note: ours('Стоит ровно. Ядрам не кланяется.', HERE, NOR('45')) } },
          { t: 17, face: 'novichok', does: { act: 'talk', with: 'novichok', note: once('Велит не кланяться.', 'Норов, с. 45: старые бойцы велят новичкам не кланяться ядрам. Слова не поставлены: дословно они здесь не сверены.', NOR('45')) } },
          { t: 30, face: west, does: 0 }] },
      } },
    /* ── the ball that came rolling: he would have pushed it with his foot, and was pulled back ── */
    { id: 'ball', round: BALL.round,
      tells: once('По земле медленно катится ядро. Норов шагнул толкнуть его ногой — его отдёрнули: такое ядро отрывает ногу.',
        'Норов, с. 45–46. Кто его отдёрнул, сцена не называет, и слов никому не даёт: фраза о капитане Полиньяке дословно здесь не сверена. ' + WHERE, NOR('45—46')),
      cast: {
        norov: { steps: [
          { t: 0, face: west, does: { act: 'look-out', at: west, note: ours('Смотрит, что впереди.', HERE, NOR('45—46')) } },
          { t: 26, face: [-2, 5.2], does: { act: 'look-out', at: [-2, 5.2], note: once('Увидел ядро: оно катится по земле совсем медленно.', 'Норов, с. 45–46.', NOR('45—46')) } },
          { t: 30.5, by: [[1.5, 4.2]], face: [1.8, 5.5], does: { act: 'wait', note: once('Шагнул к ядру: толкнуть его ногой.', 'Норов, с. 45–46.', NOR('45—46')) } },
          { t: 33.6, by: [[1.3, 3.1]], face: [3.2, 5.6], does: { act: 'look-out', at: [3.4, 5.6], note: once('Его отдёрнули. Ядро прокатилось мимо и легло.', 'Норов, с. 45–46.', NOR('45—46')) } },
          { t: 44, face: 'ofitser', does: { act: 'listen', with: 'ofitser', note: ours('Слушает. Запомнит на всю жизнь.', HERE, NOR('45—46')) } },
          { t: 60, face: west, does: 0 }] },
        ofitser: { steps: [
          { t: 0, face: west, does: { act: 'wait', note: ours('Ждёт приказа.', HERE, NOR('45—46')) } },
          { t: 31.2, by: [[1.95, 3.5]], face: 'norov', does: { act: 'hand', holds: 'none', with: 'norov', note: once('Отдёргивает его за руку.', 'Норов, с. 45–46: его отдёрнули. Кто — сцена не называет. ' + HERE, NOR('45—46')) } },
          { t: 36, face: 'norov', does: { act: 'talk', with: 'norov', note: once('Объясняет: и такое ядро отрывает ногу.', 'Норов, с. 45–46. Слов сцена не приводит: дословно они здесь не сверены.', NOR('45—46')) } },
          { t: 48, by: [[2.3, 2.1]], face: west, does: 0 }] },
      } },
    /* ── what he wrote of the reserve ── */
    { id: 'idle', round: 80,
      tells: once('«…гораздо веселее под этим сильным огнём, чем в резерве», — напишет Норов о своих солдатах, когда роту двинут в дело. Резерв — это здесь: стоять под ядрами и ждать.',
        'Норов, с. 55 — о линии огня после полудня, в сравнении с этим стоянием в резерве. ' + WHERE, NOR('55')),
      cast: {
        feierverker: { steps: [
          { t: 0, face: west, does: { act: 'wait', note: ours('Ждёт.', HERE, NOR('55')) } },
          { t: 30, face: west, does: { act: 'look-out', at: west, note: once('Глядит туда, где стреляют. Стоять без дела хуже.', 'Норов, с. 55: его солдатам было «гораздо веселее под этим сильным огнём, чем в резерве». ' + HERE, NOR('55')) } },
          { t: 62, face: west, does: 0 }] },
      } },
  ] },
};

export const VIGNETTES: readonly Vignette[] = [reserve];
