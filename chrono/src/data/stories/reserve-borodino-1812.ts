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
import type { Stood, Vignette } from '../../field3d/vignettes';
import { at, once, ours } from './tell';

export const SOURCES = [
  { id: 'norov-1903', title: 'Норов А. С. Война и мир (1805–1812), изд. 1903', url: 'https://archive.org/details/voinaimir1805181008800',
    note: 'Прапорщик гвардейской артиллерии, в это утро в резерве. Писал в 1868 году. Страницы 45, 46 и 55 сверены по снимкам потоком источников.' },
  { id: 'nilus-1904', title: 'Нилус А. А. История материальной части артиллерии. Т. 2: История материальной части полевой артиллерии XIX века. СПб., 1904', url: 'https://archive.org/details/nilusaaistorijamaterialnojchastiartil76',
    note: 'С. 20: состав лёгкой пешей роты. Взято из записи картриджа о шестифунтовой пушке (data/eras/1812, equipment), по изданию здесь не перечитано.' },
] as const;

const NOR = (pages: string) => at('norov-1903', `с. ${pages}`);
const NOBODY = 'Лицо ни с кого не списано. ', COAT = 'Мундир нарисован как у гвардейской конной артиллерии: другого артиллерийского мундира у фигур пока нет. ';
const WHERE = 'Общий резерв с гвардией стоял за Князьковом (диспозиция 24 августа, по «Военной энциклопедии» Сытина, т. 5, ст. «Бородино»). Где в нём была рота Норова и в какую минуту это было, не записано: место и минуты — наши.';
const HERE = 'Человек, место и жест — наши.';
/* the scene's sound (field3d/ranksound.ts) */
const SOUND = ' Звук сценки — реконструкция: он собран из шумов (кони, шаги, сбруя, катящееся ядро, дальние пушки), записи 1812 года нет, и голосов в нём нет.';
/* the company: how many guns Норов's had the sources of this scene do not say; a light company on foot is eight 6-pounders and four ¼-pud unicorns
   (Нилус, с. 20, as the cartridge's record of the 6-pounder has it), and the row is set by that. Limbers, teams, drivers and what the men are at — ours */
const NIL = at('nilus-1904', 'с. 20', 'S');
const COMPANY = 'Сколько орудий было в роте Норова, источники этой сценки не говорят. Лёгкая пешая рота — восемь шестифунтовых пушек и четыре четвертьпудовых единорога (Нилус, с. 20): ряд из двенадцати орудий поставлен по этой норме, единороги нарисованы той же лёгкой пушкой. Передки, упряжки, ездовые, расстояния и занятия людей — наше допущение. ';

const gunner = (id: string, spot: [number, number], turn: number, height: number, years: number, note: Figure['note']): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-gunner-1812', pose: 'stand', at: spot, turn, height, years, note });
const officer = (id: string, spot: [number, number], turn: number, height: number, years: number, note: Figure['note']): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-officer-1812', pose: 'stand', at: spot, turn, height, years, note });

/* the gun stands at the zero, its muzzle to the west (−x), where the battle is; metres to the east and to the south of it */
const west: [number, number] = [-60, 2];
/* the ball comes from the west, a little to the south of the gun, and lies still five paces past the men */
export const BALL = { r: 0.06, path: [[-34, 4.6], [3.4, 5.6]] as [[number, number], [number, number]], round: 150, from: 18, stops: 36, to: 122 };

/* ── the row: twelve guns eight metres apart, north to south, muzzles to the west; this scene's own gun is the fifth from the north. Behind each its
      limber (part of the gun's shape) and a team of four; by each gun two or three men, a driver by each team. Those by the two guns next to ours
      are people of the scene; the rest stand still, in the field's plainer shapes ── */
const GAP = 8, ROW = [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6, 7];
const own = (i: number, k: number): number => { const x = Math.sin(i * 91.7 + k * 47.3) * 43758.5453; return x - Math.floor(x); };
const COATS = [0x5e3f29, 0x3e2a1c, 0x7a4a28, 0x1c1917, 0x5e3f29, 0x4a3221, 0x8a8780];
const PARK: Stood[] = ROW.flatMap((k, i): Stood[] => {
  const z = k * GAP, near = Math.abs(k) <= 1, out: Stood[] = [];
  if (k !== 0) out.push({ kind: 'gun', at: [0, z], turn: 90 });
  /* the team: two pairs along the pole, heads to the east, away from the guns; each horse its own coat */
  for (const [n, x] of [9.9, 12.8].entries()) for (const side of [-1, 1]) out.push({ kind: 'horse', at: [x + 0.2 * (own(i, n * 2 + side) - 0.5), z + side * 0.56], turn: -90 + 8 * (own(i, 9 + n + side) - 0.5), tone: COATS[Math.floor(own(i, 20 + n * 2 + side) * COATS.length)]! });
  /* the driver at the leaders' heads; by the far guns the men of the gun */
  out.push({ kind: 'man', at: [14.6, z + 0.9 * (own(i, 31) - 0.5)], turn: 60 + 60 * own(i, 32) });
  if (!near) {
    out.push({ kind: 'man', at: [-1.5 + 0.5 * own(i, 41), z - 1.3], turn: 80 + 20 * own(i, 42) }, { kind: 'man', at: [1.9 + 0.6 * own(i, 43), z + 1.5], turn: 60 + 50 * own(i, 44) });
    if (own(i, 45) < 0.6) out.push({ kind: 'man', at: [3.4, z - 0.6 + own(i, 46)], turn: 250 + 40 * own(i, 47) });
    if (i % 3 === 0) out.push({ kind: 'chest', at: [4.6, z - 2.1], turn: 20 + 30 * own(i, 48) });
  }
  return out;
});
/* the ground about the seven guns nearest: earth worn bare at each gun and where each team stands, the ruts by which each gun was driven in from the
   east, the sward and its tufts within thirty metres */
const NEAR_GUNS = ROW.filter((k) => Math.abs(k) <= 3);
const GROUND: NonNullable<Vignette['ground']> = {
  sward: 30, tufts: 9000,
  trodden: NEAR_GUNS.flatMap((k, i): [number, number, number, number, number][] => [[2.4, k * GAP, 4.6, 3.1, 8 * (own(i, 51) - 0.5)], [11.4, k * GAP, 3.6, 1.7, 6 * (own(i, 52) - 0.5)]]),
  ruts: NEAR_GUNS.map((k, i): [[number, number], [number, number]] => [[14.5, k * GAP], [29, k * GAP + 5 * (own(i, 53) - 0.5)]]),
};

/* ── the captions a sentence at a time, each at its seconds of its story's round: the stories' own words (their `tells`), not held on the screen for the
      whole of the scene ── */
const LINES: NonNullable<Vignette['lines']> = {
  lid: [{ from: 2, to: 11, text: 'Рассвет. Перед делом в гвардейской артиллерии наливают водку в крышку манерки.' }],
  bow: [{ from: 8.5, to: 16.5, text: 'До резерва долетают ядра. Молодой кланяется каждому.' }, { from: 18, to: 26, text: 'Старый велит не кланяться.' }],
  ball: [{ from: 19, to: 28.5, text: 'По земле медленно катится ядро.' }, { from: 30.5, to: 37.5, text: 'Норов шагнул толкнуть его ногой — его отдёрнули.' }, { from: 39, to: 47, text: 'Такое ядро отрывает ногу.' }],
  idle: [{ from: 30, to: 41, text: '«…гораздо веселее под этим сильным огнём, чем в резерве», — напишет Норов о своих солдатах, когда роту двинут в дело.' }, { from: 42.5, to: 51, text: 'Резерв — это здесь: стоять под ядрами и ждать.' }],
  company: [{ from: 2, to: 12, text: 'Рота стоит в резерве: двенадцать орудий в ряд, за ними передки и упряжки.' }, { from: 13.5, to: 23.5, text: 'Люди при орудиях: кто чинит ремень, кто жуёт сухарь, кто глядит туда, где гремит.' }],
};

const reserve: Vignette = {
  id: 'borodino-reserve', at: { lat: 55.5226, lng: 35.8492 }, from: 5 * 60 + 45, to: 9 * 60,
  things: [{ kind: 'gun', at: [0, 0], turn: 90 }, { kind: 'chest', at: [4.4, -2.2], turn: 20 }, { kind: 'chest', at: [3.9, -9.2], turn: 15 }],
  rolls: [BALL], park: PARK, ground: GROUND, lines: LINES,
  /* (the reserve is quiet — the guns are two kilometres off: the whole of it is set louder, to the loudness the scenes are to have; measured −15,7 LUFS) */
  sounds: { guns: 4200, level: 1.8 },
  people: [
    officer('norov', [1.2, 3.0], 90, 1.7, 17, once('Прапорщик гвардейской артиллерии Авраам Норов. В 1868 году он запишет это утро.', NOBODY + COAT + WHERE, NOR('45—46'))),
    officer('ofitser', [2.3, 2.1], 100, 1.75, 31, ours('Офицер гвардейской артиллерии.', NOBODY + 'Кто стоял рядом с Норовым, сцена не называет: человек — наш. ' + COAT, NOR('45—46'))),
    gunner('staryi', [-1.6, -1.3], 85, 1.72, 43, once('Старый канонир.', NOBODY + 'Норов, с. 45: старые бойцы велят новичкам не кланяться ядрам. Этот человек — наш. ' + COAT, NOR('45'))),
    gunner('novichok', [-0.7, -2.4], 80, 1.69, 19, once('Молодой канонир: первое дело.', NOBODY + 'Норов, с. 45: новички кланяются ядрам. Этот человек — наш. ' + COAT, NOR('45'))),
    gunner('kanonir-a', [3.5, -1.2], 200, 1.74, 34, ours('Канонир у зарядного ящика.', NOBODY + HERE + ' ' + COAT, NOR('45'))),
    gunner('kanonir-b', [4.6, -0.9], 250, 1.7, 27, ours('Канонир.', NOBODY + HERE + ' ' + COAT, NOR('45'))),
    gunner('feierverker', [0.2, -2.9], 88, 1.77, 38, ours('Фейерверкер, старший у орудия.', NOBODY + HERE + ' ' + COAT, NOR('55'))),
    /* by the gun to the north and by the gun to the south: people of the scene, each at something */
    { ...gunner('kanonir-c', [3.92, -9.18], 250, 1.71, 29, ours('Канонир соседнего орудия. Сидит на зарядном ящике.', NOBODY + COMPANY + COAT, NOR('45'), NIL)), pose: 'sit' },
    gunner('kanonir-d', [1.5, -9.6], 130, 1.75, 41, ours('Канонир соседнего орудия.', NOBODY + COMPANY + COAT, NOR('45'), NIL)),
    gunner('kanonir-e', [-1.3, -6.9], 85, 1.68, 22, ours('Канонир соседнего орудия.', NOBODY + COMPANY + COAT, NOR('45'), NIL)),
    gunner('kanonir-f', [-1.4, 9.3], 80, 1.78, 36, ours('Канонир соседнего орудия, с банником.', NOBODY + COMPANY + COAT, NOR('45'), NIL)),
    gunner('kanonir-g', [0.7, 10.1], 110, 1.7, 25, ours('Канонир соседнего орудия.', NOBODY + COMPANY + COAT, NOR('45'), NIL)),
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
          { t: 33.6, by: [[0.95, 3.25]], face: [3.2, 5.6], does: { act: 'look-out', at: [3.4, 5.6], note: once('Его отдёрнули. Ядро прокатилось мимо и легло.', 'Норов, с. 45–46.', NOR('45—46')) } },
          /* and what came of it: he breathes out, hears why, goes to look at the thing where it lies, and stands at his place again, looking back at it */
          { t: 38.5, does: { act: 'nod', note: ours('Перевёл дух.', HERE, NOR('45—46')) } },
          { t: 42, face: 'ofitser', does: { act: 'listen', with: 'ofitser', note: ours('Слушает. Запомнит на всю жизнь.', HERE, NOR('45—46')) } },
          { t: 53, by: [[1.05, 4.55], [3.55, 4.55]], face: [3.4, 5.6], does: { act: 'look-out', at: [3.4, 5.6], note: ours('Подошёл и смотрит на ядро. Рукой не трогает.', HERE, NOR('45—46')) } },
          { t: 66, by: [[1.05, 4.55], [1.2, 3.0]], face: west, does: 0 },
          { t: 88, face: [3.4, 5.6], does: { act: 'look-out', at: [3.4, 5.6], note: ours('Оглянулся на ядро ещё раз.', HERE, NOR('45—46')) } },
          { t: 95, face: west, does: 0 }] },
        ofitser: { steps: [
          { t: 0, face: west, does: { act: 'wait', note: ours('Ждёт приказа.', HERE, NOR('45—46')) } },
          { t: 31.2, by: [[2.2, 3.72]], face: 'norov', does: { act: 'hand', holds: 'none', with: 'norov', note: once('Отдёргивает его за руку.', 'Норов, с. 45–46: его отдёрнули. Кто — сцена не называет. ' + HERE, NOR('45—46')) } },
          { t: 36, face: [3.4, 5.6], does: { act: 'point', at: [3.4, 5.6], note: once('Показывает на ядро: и такое отрывает ногу.', 'Норов, с. 45–46. Слов сцена не приводит: дословно они здесь не сверены. Жест — наш.', NOR('45—46')) } },
          { t: 43, face: 'norov', does: { act: 'talk', with: 'norov', note: once('Объясняет: и такое ядро отрывает ногу.', 'Норов, с. 45–46. Слов сцена не приводит: дословно они здесь не сверены.', NOR('45—46')) } },
          { t: 52.5, face: [3.55, 4.55], does: { act: 'wait', with: 'norov', note: ours('Смотрит, как он идёт к ядру.', HERE, NOR('45—46')) } },
          { t: 66, by: [[2.3, 2.1]], face: west, does: 0 }] },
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
    /* ── the company about them: the men by the neighbouring guns, each at something ── */
    { id: 'company', round: 120,
      tells: ours('Рота стоит в резерве: двенадцать орудий в ряд, за ними передки и упряжки. Люди при орудиях: кто чинит ремень, кто жуёт сухарь, кто глядит туда, где гремит.', COMPANY + WHERE + SOUND, NIL, NOR('45')),
      cast: {
        'kanonir-c': { pose: 'sit', steps: [
          { t: 0, does: { act: 'eat', holds: 'bread', note: ours('Жуёт сухарь.', HERE, NOR('45')) } },
          { t: 46, face: west, does: { act: 'look-out', at: west, note: ours('Поднял голову на гул.', HERE, NOR('45')) } },
          { t: 58, does: 0 }] },
        'kanonir-d': { steps: [
          { t: 0, does: { act: 'sew', note: ours('Чинит ремень.', HERE, NOR('45')) } },
          { t: 70, face: 'kanonir-c', does: { act: 'talk', with: 'kanonir-c', note: ours('Говорит товарищу. Слова не записаны.', HERE, NOR('45')) } },
          { t: 84, does: 0 }] },
        'kanonir-e': { steps: [
          { t: 0, face: west, does: { act: 'look-out', at: west, note: ours('Глядит туда, где гремит.', HERE, NOR('45')) } },
          { t: 34, does: { act: 'cross-self', note: ours('Крестится.', HERE, NOR('45')) } },
          { t: 46, face: west, does: 0 }] },
        'kanonir-f': { steps: [
          { t: 0, face: west, does: { act: 'hold', holds: 'sponge', note: ours('Стоит с банником.', HERE, NOR('45')) } },
          { t: 60, face: 'kanonir-g', does: { act: 'listen', with: 'kanonir-g', note: ours('Слушает товарища.', HERE, NOR('45')) } },
          { t: 76, face: west, does: 0 }] },
        'kanonir-g': { steps: [
          { t: 0, face: west, does: { act: 'wait', note: ours('Ждёт.', HERE, NOR('45')) } },
          { t: 60, face: 'kanonir-f', does: { act: 'talk', with: 'kanonir-f', note: ours('Говорит товарищу. Слова не записаны.', HERE, NOR('45')) } },
          { t: 76, face: west, does: { act: 'look-out', at: west, note: ours('Смотрит вперёд.', HERE, NOR('45')) } },
          { t: 100, does: 0 }] },
      } },
  ] },
};

export const VIGNETTES: readonly Vignette[] = [reserve];
