/* data/stories/sukharevka-1922.ts — small stories of the market under the Sukharev tower in the summer of 1922 (BOARD H-27; core/stories.ts lays them on the figures).

   What was read, page by page: F. A. Mackenzie, «Russia before Dawn» (1923), p. 18, 38 (the seller of bootlaces, the cabman), 42 (the professor's wife), 211 (the price of a cab);
   Гиляровский, «Москва и москвичи» (1926), с. 33 (the buyers-up) and с. 40 (the booksellers and the students), of the market before the revolution.
   Mackenzie tells whom he met in Moscow, not that it was here: the spot, the hour and the order are ours, and every story says so. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const MACK = (pages: string) => at('mackenzie1923', `p. ${pages}`), GIL = (pages: string) => at('giliarovsky1926', `с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Имени источник не даёт, облик наш. ';

const asker: Figure = { id: 'su-inostranets', space: 'square', dress: 'suit-1917', pose: 'stand', at: [-12.3, 39.0], turn: -60, palette: [0x6a665c, 0x55524a, 0xe6e2d8], height: 1.79, years: 38,
  wears: { hat: 'bowler', hatColor: 0x2c2a28 },
  note: ours('Приезжий, знакомый английского журналиста.', NOBODY + '«My friend asked» («спросил мой друг») — Маккензи, p. 38. Кто был этот друг и как выглядел, в книге не сказано.', MACK('38')) };
const fare: Figure = { id: 'su-sedok', space: 'square', dress: 'suit-1917', pose: 'stand', at: [18.2, 44.8], turn: 200, palette: [0x3c4048, 0x33363c, 0xe2ddd0], height: 1.73, years: 44,
  wears: { hat: 'peakcap', hatColor: 0x3a3c42 },
  note: ours('Седок: ему недалеко, а торговаться придётся долго.', NOBODY + 'Маккензи говорит о московских извозчиках вообще (p. 211); этот седок наш.', MACK('211')) };

const sukharevka: Tales = { people: [asker, fare], stories: [
  { id: 'laces', round: 98,
    tells: once('Прохожий спрашивает старика со шнурками, кем он был раньше. Тот отвечает: членом Думы.', 'Разговор передаёт Маккензи, p. 38, перевод редакции. Где это было, он не пишет: на Сухаревку перенесли мы.', MACK('38')),
    cast: {
      'su-inostranets': { steps: [
        { t: 0, face: 'su-shnurki', does: { act: 'look-out', with: 'su-shnurki', mind: '«Очень необычный уличный торговец».', note: once('Замечает: у продавца лицо учёного человека.', '«A very unusual street seller… with intellectual features and cultivated voice» — Маккензи, p. 38, перевод редакции.', MACK('38')) } },
        { t: 9, by: [[-10.6, 38.5], [-8.95, 38.05]], face: 'su-shnurki', does: { act: 'talk', with: 'su-shnurki', says: '«Кем вы были до того, как стали продавать шнурки?»', note: once('Спрашивает прямо.', '«What were you before you sold bootlaces?» — Маккензи, p. 38, перевод редакции.', MACK('38')) } },
        { t: 30, does: { act: 'listen', with: 'su-shnurki', note: once('Слушает ответ.', 'Маккензи, p. 38.', MACK('38')) } },
        { t: 48, does: { act: 'buy', with: 'su-shnurki', note: ours('Покупает пару шнурков.', HERE, MACK('38')) } },
        { t: 66, does: { act: 'bow', with: 'su-shnurki', note: ours('Кланяется на прощание, как в гостиной.', HERE, MACK('38')) } },
        { t: 78, by: [[-10.6, 38.5], [-12.3, 39.0]] }] },
      'su-shnurki': { steps: [
        { t: 0, does: 0 },
        { t: 14, face: [-8.95, 38.05], does: { act: 'listen', with: 'su-inostranets', note: once('Слушает вопрос спокойно.', 'Маккензи, p. 38.', MACK('38')) } },
        { t: 30, does: { act: 'talk', with: 'su-inostranets', says: '«Я был членом последней Думы».', note: once('Отвечает без стыда.', '«I was a member of the last Duma» — Маккензи, p. 38, перевод редакции. «He had been quite a famous member of the Duma, I afterwards learned»: имени он не называет.', MACK('38')) } },
        { t: 52, does: { act: 'count', holds: 'coins', note: ours('Пересчитывает выручку.', 'Наше допущение: деньги лета 1922 года считали миллионами.', MACK('211')) } },
        { t: 74, does: 0 }] },
    } },
  { id: 'furs', round: 94,
    tells: ours('Перекупщик сбивает цену, уходит и ждёт. Дама не соглашается: шуба у неё последняя.', 'Перекупщики — Гиляровский, с. 33, о прежней Сухаревке; шубы «бывших», отданные за еду, — Маккензи, p. 18. Эта встреча наша.', GIL('33'), MACK('18')),
    cast: {
      'su-baryshnik': { steps: [
        { t: 0, face: 'su-byvshaya', does: { act: 'argue', with: 'su-byvshaya', goal: 'Взять за бесценок и «тут же на глазах» продать «втридорога».', note: once('Сбивает цену.', 'Приём перекупщиков — Гиляровский, с. 33, о Сухаревке до революции.', GIL('33')) } },
        { t: 24, by: [[-20.4, 38.7], [-19.2, 39.4]], face: [-19.6, 45], does: { act: 'smoke', holds: 'cigarette', note: ours('Отошёл и курит: сама позовёт.', HERE, GIL('33')) } },
        { t: 56, by: [[-20.4, 38.7], [-21.9, 38.1]], face: 'su-byvshaya', does: { act: 'hand', holds: 'coins', with: 'su-byvshaya', note: ours('Возвращается и суёт деньги: бери, пока даю.', HERE, GIL('33')) } },
        { t: 78, does: 0 }] },
      'su-byvshaya': { steps: [
        { t: 0, does: 0 },
        { t: 28, face: [-19.2, 39.4], does: { act: 'look-out', with: 'su-baryshnik', mind: '«Прошлый месяц мы жили на свой шифоньер».', note: once('Смотрит ему в спину и считает, на сколько дней хватит.', 'Слова в мыслях сказала Маккензи другая — жена профессора: «We lived on our chiffonier last month» (p. 42, перевод редакции).', MACK('42')) } },
        { t: 58, face: [-21.9, 38.1], does: { act: 'listen', with: 'su-baryshnik', note: ours('Слушает и качает головой: мало.', HERE, MACK('18')) } },
        { t: 76, does: 0 }] },
    } },
  { id: 'book', round: 90,
    tells: ours('Студенту не хватает на книгу. Букинист отдаёт её на время и залога не берёт.', '«Букинисты давали книги без залога — и никогда книги за студентами не пропадали» — Гиляровский, с. 40, о прежней Сухаревке. Что так было и в 1922 году, — наше допущение.', GIL('40')),
    cast: {
      'su-student': { steps: [
        { t: 0, does: { act: 'read', holds: 'book', note: ours('Читает прямо у лотка.', HERE, GIL('40')) } },
        { t: 20, does: { act: 'count', holds: 'coins', note: ours('Считает деньги: не хватает.', HERE, GIL('40')) } },
        { t: 36, does: { act: 'listen', with: 'su-bukinist', note: ours('Слушает и не верит удаче.', HERE, GIL('40')) } },
        { t: 58, does: { act: 'bow', with: 'su-bukinist', note: ours('Благодарит.', HERE, GIL('40')) } },
        { t: 72, does: 0 }] },
      'su-bukinist': { steps: [
        { t: 0, does: { act: 'make', holds: 'none', note: ours('Перекладывает книги на лотке.', 'Букинист, «который ещё торгует и теперь» — Гиляровский, с. 40—41; занятие наше.', GIL('40–41')) } },
        { t: 24, face: 'su-student', does: { act: 'look-out', with: 'su-student', note: ours('Видит пустую ладонь студента.', HERE, GIL('40')) } },
        { t: 36, does: { act: 'hand', holds: 'book', with: 'su-student', goal: 'Вернёт: книги за студентами не пропадали.', note: once('Отдаёт книгу без залога.', 'Гиляровский, с. 40, о прежних годах.', GIL('40')) } },
        { t: 62, does: 0 }] },
    } },
  { id: 'cab', round: 106,
    tells: once('Извозчик просит пятнадцать миллионов, седок даёт четыре. Раньше этот извозчик торговал с Парижем и Лондоном.', 'Два рассказа Маккензи: цена и долгий торг — p. 211, извозчик из купцов — p. 38. В одном человеке соединили мы.', MACK('38, 211')),
    cast: {
      'su-sedok': { steps: [
        { t: 0, does: { act: 'look-out', with: 'su-izvozchik', note: ours('Ищет, на чём доехать.', HERE, MACK('211')) } },
        { t: 8, by: [[20.0, 46.6], [21.15, 48.2]], face: 'su-izvozchik', does: { act: 'argue', with: 'su-izvozchik', goal: 'Сойтись на четырёх или пяти миллионах.', note: once('Торгуется.', '«After protracted argument he accepted 4,000,000 or 5,000,000» («после долгого спора соглашался на четыре или пять миллионов») — Маккензи, p. 211, перевод редакции.', MACK('211')) } },
        { t: 38, does: { act: 'listen', with: 'su-izvozchik', note: once('Спрашивает, давно ли он извозчиком, и слушает.', 'Маккензи расспросил своего извозчика — p. 38; этот седок наш.', MACK('38')) } },
        { t: 66, does: { act: 'hand', holds: 'coins', with: 'su-izvozchik', note: ours('Платит вперёд.', HERE, MACK('211')) } },
        { t: 82, by: [[20.0, 46.6], [18.2, 44.8]] }] },
      'su-izvozchik': { steps: [
        { t: 0, does: 0 },
        { t: 14, face: [21.15, 48.2], does: { act: 'argue', with: 'su-sedok', goal: 'Просит от десяти до пятнадцати миллионов за короткий конец.', note: once('Называет цену.', 'Маккензи, p. 211: рубль летом 1922 года стоил 18 миллионов за фунт.', MACK('211')) } },
        { t: 38, does: { act: 'talk', with: 'su-sedok', says: '«Дела мои идут очень хорошо. Так жить гораздо легче».', note: once('Рассказывает: был купцом, пришла революция, купил пролётку.', '«I am doing very well. It is a much easier life» — Маккензи, p. 38, о своём московском извозчике, перевод редакции.', MACK('38')) } },
        { t: 62, does: { act: 'count', holds: 'coins', note: ours('Считает миллионы.', HERE, MACK('211')) } },
        { t: 82, does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'sukharevka-1922': sukharevka };
