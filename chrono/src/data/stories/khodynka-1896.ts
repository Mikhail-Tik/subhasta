/* data/stories/khodynka-1896.ts — small stories of the night camp on the Khodynka field, the dawn of 18 (30) May 1896 (BOARD H-29; core/stories.ts lays them on the figures).

   What was read: «Дни священного коронования» (1896), с. 211 (the fires, the boys, the women from the Presnya, the men of the Khitrovka, the soldiers), in the text of the archive.org copy;
   the brochure of 1917, с. 34 (the rumour of the cow, the carts from far villages, the police drawn off to the Emperor's side), on the page image.
   The crush is not shown and nobody is named. Who stood by which fire, the order and the gestures are ours, and every story says so. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const DNI = at('dni-1896', 'с. 211'), BRO = at('vasiliev-1917', 'с. 34');
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Имени источник не даёт, облик наш. ';

const zemlyak: Figure = { id: 'zemlyak', space: 'pole', dress: 'peasant-19c', pose: 'stand', at: [-13.2, 6.4], turn: 210, palette: [0xb9a888, 0x4e463c, 0x6a4a2a], height: 1.71, years: 47,
  wears: { coat: 'poddyovka', color: 0x5a4a3a, hat: 'cap', hatColor: 0x3a3028 },
  note: once('Мужик из дальней деревни. Приехал на телеге ночью.', NOBODY + '«Из далёких деревень потянулись к Москве крестьянские телеги» — брошюра 1917 г., с. 34.', BRO) };
const teaman: Figure = { id: 'u-ognya', space: 'pole', dress: 'worker-19c', pose: 'stand', at: [2.15, -0.35], turn: -45, palette: [0x4a3a34, 0x3a3632, 0x6a5a48], height: 1.77, years: 35,
  note: once('Мастеровой греется у соседнего костра.', NOBODY + '«Около каждого костра — свой лагерь» (Дни…, с. 211).', DNI) };
const boy: Figure = { id: 'malchishka-3', space: 'pole', dress: 'peasant-19c', pose: 'stand', at: [8.4, 1.9], turn: 90, palette: [0xc9b48e, 0x4a4844, 0x9a4a3a], height: 1.24, years: 8, wears: { hat: 'bare', feet: 'bare' },
  note: once('Мальчишка: перебегает от костра к костру.', NOBODY + '«Мальчишки перебегают от костра к костру» (Дни…, с. 211).', DNI) };
const jester: Figure = { id: 'khitrovets-3', space: 'pole', dress: 'worker-19c', pose: 'stand', at: [17.6, 3.2], turn: 60, palette: [0x6a5a50, 0x4a443c, 0x5a4a3a], height: 1.68, years: 29, wears: { hat: 'bare', feet: 'bare' },
  note: once('Хитровец. Без шапки, без сапог, а веселее всех.', NOBODY + '«Без шапок и без сапог, — зато им веселее, чем кому бы то ни было» (Дни…, с. 211).', DNI) };
const shadow: Figure = { id: 'khitrovets-4', space: 'pole', dress: 'peasant-19c', pose: 'stand', at: [18.5, 2.3], turn: 60, palette: [0x7a6e5c, 0x3e3a34, 0x4a4038], height: 1.63, years: 24, wears: { hat: 'bare', feet: 'bare' },
  note: once('Его товарищ. Смотрит не в лица, а на карманы.', NOBODY + '«…не прочь воспользоваться рассеянностью любого из своих соседей» (Дни…, с. 211).', DNI) };
const strayed: Figure = { id: 'presnya-otstala', space: 'pole', dress: 'dress-1917', pose: 'stand', at: [27.4, 5.2], turn: 60, palette: [0x34323a, 0xb8ad98, 0xb83a2e], height: 1.6, years: 22,
  note: once('Фабричная с Пресни. Потеряла своих в толпе.', NOBODY + '«Сначала они дружно держались вместе, но скоро толпа заметно разъединила их» (Дни…, с. 211).', DNI) };

const khodynka: Tales = { people: [zemlyak, teaman, boy, jester, shadow, strayed], stories: [
  { id: 'cow', round: 96,
    tells: once('По лагерю ходит слух: будут разыгрывать живую корову. Для голодной деревни это целое богатство.', 'Брошюра 1917 г., с. 34: «на Ходынке будут разыгрываться целые коровы, — это богатство и недосягаемая мечта голодающих бедных деревень». Эта семья и этот разговор — наши.', BRO),
    cast: {
      zemlyak: { steps: [
        { t: 0, does: { act: 'look-out', at: [-6, -14], note: ours('Ищет в толпе своих, деревенских.', HERE, BRO) } },
        { t: 10, by: [[-11.4, 4.6], [-8.9, 3.6]], face: 'otets', does: { act: 'talk', with: 'otets', says: '«На Ходынке будут разыгрываться целые коровы».', note: once('Пересказывает слух.', 'Слух передан в брошюре 1917 г., с. 34; кто его повторял, не сказано.', BRO) } },
        { t: 40, does: { act: 'point', at: [0, -30], note: ours('Показывает на буфеты: там и станут раздавать.', HERE, BRO) } },
        { t: 58, does: { act: 'listen', with: 'otets', note: ours('Слушает, что скажет сосед.', HERE, BRO) } },
        { t: 74, by: [[-11.4, 4.6], [-13.2, 6.4]] }] },
      otets: { steps: [
        { t: 0, does: 0 },
        { t: 16, face: [-8.9, 3.6], does: { act: 'listen', with: 'zemlyak', note: ours('Слушает и не верит ушам.', HERE, BRO) } },
        { t: 58, does: { act: 'cross-self', with: 'mat', note: ours('Крестится: а вдруг и правда.', '«Истово крестясь» шли к полю (брошюра 1917 г., с. 34); здесь — наше.', BRO) } },
        { t: 72, face: [-6, -14], does: 0 }] },
    } },
  { id: 'cuff', round: 74,
    tells: once('Мальчишка носится между кострами. Получает подзатыльник, ревёт, встряхивается и бежит дальше.', '«Кому не лень, тот на лету даёт им подзатыльник, и они ревут, но быстро встряхиваются и опять начинают своё» (Дни…, с. 211). Кто дал и у какого костра — наше.', DNI),
    cast: {
      'malchishka-3': { steps: [
        { t: 0, does: { act: 'look-out', at: [3.4, -1.6], note: ours('Высматривает, у какого костра весело.', HERE, DNI) } },
        { t: 8, by: [[5.6, 1.1], [2.9, 0.75]], face: 'u-ognya' },
        { t: 15.5, does: { act: 'weep', with: 'u-ognya', note: once('Получил подзатыльник и ревёт на всё поле.', '«…и они ревут» (Дни…, с. 211).', DNI) } },
        { t: 27, by: [[0.6, 1.6], [-1.4, 0.2]], face: 'garmonist', does: { act: 'listen', with: 'garmonist', note: once('Уже забыл. Слушает гармонь.', '«…но быстро встряхиваются и опять начинают своё» (Дни…, с. 211); что именно он делает — наше.', DNI) } },
        { t: 52, by: [[1.2, 2.2], [5.6, 2.4], [8.4, 1.9]] }] },
      'u-ognya': { steps: [
        { t: 0, does: { act: 'warm', note: once('Греет руки.', '«…сидит на корточках и задумчиво смотрит на огонь» (Дни…, с. 211); этот стоит — наше.', DNI) } },
        { t: 12, face: 'malchishka-3', does: { act: 'hand', holds: 'none', with: 'malchishka-3', note: once('Даёт подзатыльник, не глядя.', '«На лету даёт им подзатыльник» (Дни…, с. 211).', DNI) } },
        { t: 17, face: [3.4, -1.6], does: { act: 'warm', note: ours('И снова к огню, как ни в чём не бывало.', HERE, DNI) } }] },
    } },
  { id: 'khitrovka', round: 92,
    tells: once('Двое с Хитровки обступают господина в цилиндре. Один дразнит, другой считает чужие карманы.', '«Идут, подскакивают на ходу, высмеивают прохожих и, по-видимому, не прочь воспользоваться рассеянностью любого из своих соседей» (Дни…, с. 211). Встреча с этим господином — наша.', DNI),
    cast: {
      'khitrovets-3': { steps: [
        { t: 0, does: { act: 'look-out', at: [11.0, -2.3], note: once('Выбирает, над кем посмеяться.', 'Дни…, с. 211.', DNI) } },
        { t: 9, by: [[14.6, 0.6], [11.9, -0.9]], face: 'gospodin', does: { act: 'bow', with: 'gospodin', note: once('Кланяется цилиндру до земли, как лакей.', '«Высмеивают прохожих» (Дни…, с. 211); поклон — наш.', DNI) } },
        { t: 30, does: { act: 'talk', with: 'gospodin', goal: 'Держать взгляд господина на себе.', note: ours('Дразнит и не даёт отвернуться.', HERE, DNI) } },
        { t: 56, by: [[14.6, 0.6], [17.6, 3.2]] }] },
      'khitrovets-4': { steps: [
        { t: 0, does: { act: 'wait', with: 'khitrovets-3', note: ours('Ждёт знака.', HERE, DNI) } },
        { t: 14, by: [[15.6, 0.4], [13.6, -2.4], [12.5, -3.2]], face: 'gospodin', does: { act: 'look-out', with: 'gospodin', note: once('Подобрался сзади и смотрит на цепочку часов.', '«Не прочь воспользоваться рассеянностью» (Дни…, с. 211); часы — наше.', DNI) } },
        { t: 50, by: [[13.6, -2.4], [15.6, 0.4], [18.5, 2.3]] }] },
      gospodin: { steps: [
        { t: 0, does: 0 },
        { t: 17, face: [11.9, -0.9], does: { act: 'listen', with: 'khitrovets-3', note: ours('Не знает, смеяться или звать городового.', HERE, DNI) } },
        { t: 45, does: { act: 'count', holds: 'watch', note: ours('Спохватился: часы на месте.', HERE, DNI) } },
        { t: 64, face: 'baryshnya', does: 0 }] },
    } },
  { id: 'strayed', round: 88,
    tells: once('Женщины с Пресни шли все вместе, но толпа их развела. Одна спрашивает солдата, не видел ли он своих.', '«Сначала они дружно держались вместе, но скоро толпа заметно разъединила их… от яркого пятна уже следа не было» (Дни…, с. 211). Солдаты на поле — там же; разговор наш.', DNI),
    cast: {
      'presnya-otstala': { steps: [
        { t: 0, does: { act: 'look-out', at: [6, -14], note: once('Ищет в толпе красные платки.', '«Главным образом красное» (Дни…, с. 211).', DNI) } },
        { t: 10, by: [[24.4, 2.4], [22.3, 0.6]], face: 'soldat-1', does: { act: 'talk', with: 'soldat-1', goal: 'Найти своих, пока поле не заполнилось совсем.', note: ours('Спрашивает солдата.', HERE, DNI) } },
        { t: 34, does: { act: 'listen', with: 'soldat-1', note: ours('Слушает, куда идти.', HERE, DNI) } },
        { t: 50, does: { act: 'bow', with: 'soldat-1', note: ours('Благодарит.', HERE, DNI) } },
        { t: 58, by: [[24.4, 2.4], [27.4, 5.2]] }] },
      'soldat-1': { steps: [
        { t: 0, does: 0 },
        { t: 16, face: [22.3, 0.6], does: { act: 'listen', with: 'presnya-otstala', note: ours('Наклоняется: в гуле плохо слышно.', HERE, DNI) } },
        { t: 34, does: { act: 'point', at: [6, -26], note: ours('Показывает на буфеты: все идут туда.', HERE, DNI) } },
        { t: 54, face: [6, -10], does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'khodynka-1896': khodynka };
