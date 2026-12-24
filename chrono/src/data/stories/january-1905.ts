/* data/stories/january-1905.ts — small stories of 9 (22) January 1905 that go on by themselves on the Peterhof highway and in the Narva section (BOARD H-27; core/stories.ts lays them on the figures).

   What was read, page by page: Гапон, «Записки» (1918), с. 66–72; Гуревич, «Народное движение…» (1906), с. 32 (checked on the scan) and с. 59–61;
   the petition as the Berlin brochure prints it («Кровавое воскресенье…», 1905), с. 6–12.
   Nobody named is shown, and none of these stories goes past the minute of the scene: the volley is told in the words of the sources, not played.
   Who met whom, at which spot and in what order is ours, and every story says so. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const GAPON = (pages: string) => at('gapon1918', `с. ${pages}`), GUREVICH = (pages: string) => at('gurevich1906', `с. ${pages}`, 'S'), PETITION = (pages: string) => at('krov1905', `с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Имени источники не дают, облик наш. ';
const LETTERS = '«Почти что все неграмотны» — рабочий о своих товарищах, запись с Шлиссельбургского тракта (Гуревич, с. 32). ';

/* ———— those whom the stories add ———— */
const listener: Figure = { id: 'negramotnyi', space: 'shosse', dress: 'peasant-19c', pose: 'stand', at: [11.55, 27.3], turn: 20, palette: [0x6a5a44, 0x3a3632, 0x5a4a3a], height: 1.68, years: 47,
  wears: { coat: 'tulup', color: 0x75593f, hat: 'bare', sash: 0x39424e, feet: 'valenki' },
  note: ours('Рабочий, который не умеет читать.', NOBODY + LETTERS + 'Петицию перед шествием брали прочесть те, кто её не знал (Гапон, с. 70); что ему читали вслух здесь, — наше.', GUREVICH('32'), GAPON('70')) };
const friend: Figure = { id: 'ugovarivaet', space: 'shosse', dress: 'suit-1917', pose: 'stand', at: [-9.4, 23.6], turn: -30, palette: [0x34363e, 0x2a2826, 0xd8d0c0], height: 1.75, years: 34,
  wears: { coat: 'poddyovka', color: 0x3f3a30, hat: 'bare', hands: 'mittens', feet: 'boots' },
  note: once('Рабочий уговаривает женщин отойти назад.', NOBODY + '«Большого труда стоило уговорить их» — Гапон, с. 72; кто именно уговаривал, он не пишет.', GAPON('72')) };
const signer: Figure = { id: 'krestik', space: 'otdel', dress: 'peasant-19c', pose: 'stand', at: [-24.6, 87.6], turn: 30, palette: [0x5c4a3a, 0x33302c, 0x4a5a4a], height: 1.72, years: 55,
  wears: { coat: 'tulup', color: 0x80654a, hat: 'bare', sash: 0x4a5a4a, feet: 'valenki' },
  note: ours('Старый рабочий: читать и писать не умеет, а подписать хочет.', NOBODY + 'Последние подписи собирали утром здесь — Гуревич, с. 60. ' + LETTERS + 'Крест вместо имени — обычай неграмотных; этот человек наш.', GUREVICH('32, 60')) };

const january: Tales = { people: [listener, friend, signer], stories: [
  { id: 'mother', round: 84,
    tells: once('Старушка обходит ряд и крестит сына. Она сама поставила его вперёд: пусть увидит царя.', 'Гапон, с. 71: дала икону 17-летнему сыну и поставила его в первый ряд. Как она прощалась с ним, не записано: это наше.', GAPON('71')),
    cast: {
      starushka: { steps: [
        { t: 0, face: 'yunosha', does: 0 },
        { t: 15, by: [[4.5, 19.95], [4.05, 18.75]], face: 'yunosha', does: { act: 'cross-self', with: 'yunosha', note: ours('Крестит сына и образ в его руках.', HERE, GAPON('71')) } },
        { t: 32, does: { act: 'talk', with: 'yunosha', goal: 'Чтобы сын увидел царя.', note: ours('Шепчет ему: держи ровно, смотри вперёд.', 'Что она говорила, не записано. ' + HERE, GAPON('71')) } },
        { t: 50, by: [[4.5, 19.95], [4.1, 21.0]], face: 'yunosha', does: 1 },
        { t: 70, does: 0 }] },
    } },
  { id: 'reading', round: 104,
    tells: ours('Один читает петицию, другой не умеет читать и подходит послушать, что они несут царю.', 'Кто не знал петиции, брали её прочесть — Гапон, с. 70; слова — из неё самой (брошюра, с. 6—12). ' + LETTERS + 'Эта встреча — наша.', GAPON('70'), PETITION('6—12'), GUREVICH('32')),
    cast: {
      negramotnyi: { steps: [
        { t: 0, does: { act: 'look-out', at: [0, -45], note: ours('Смотрит поверх голов: что там, у ворот?', 'Солдаты стояли поперёк моста — Гуревич, с. 62; взгляд — наш.', GUREVICH('62')) } },
        { t: 10, by: [[10.6, 26.3], [9.85, 25.75]], face: 'chitatel', does: { act: 'talk', with: 'chitatel', goal: 'Узнать, что там написано.', note: ours('Просит: прочти и мне.', HERE, GAPON('70')) } },
        { t: 22, does: { act: 'listen', with: 'chitatel', mind: '«Мы голодаем… всегда измучены и притом невежественны… почти что все неграмотны».', note: once('Слушает, что скажут царю.', 'Слова в мыслях — рабочий о своих, Гуревич, с. 32; этот слушатель — наш.', GUREVICH('32')) } },
        { t: 72, does: { act: 'cross-self', note: ours('Крестится: лучше и не скажешь.', HERE, GUREVICH('60—61')) } },
        { t: 84, by: [[10.6, 26.3], [11.55, 27.3]] }] },
      chitatel: { steps: [
        { t: 0, does: 0 },
        { t: 22, does: { act: 'read', holds: 'none', says: '«Государь! Мы, рабочие г. Петербурга, наши жены, дети и беспомощные старцы-родители пришли к тебе, Государь, искать правды и защиты».', note: once('Читает вслух с начала.', 'Петиция — брошюра, с. 6; что её читали и на ходу, — наше.', PETITION('6')) } },
        { t: 40, does: { act: 'read', holds: 'none', says: '«Государь, нас здесь больше 300 000 — и все это люди только по виду…»', note: once('Читает дальше.', 'Петиция — брошюра, с. 8.', PETITION('8')) } },
        { t: 56, does: { act: 'read', holds: 'none', says: '«У нас только два пути: или к свободе и счастью, или в могилу».', note: once('Дочитывает последние строки.', 'Петиция — брошюра, с. 12.', PETITION('12')) } },
        { t: 74, does: 0 }] },
    } },
  { id: 'road', round: 96,
    tells: once('Полицейский офицер без шапки просит возчика не трогаться: дорогу шествию. Полиция идёт вместе со всеми.', 'Гапон, с. 72: два офицера «шли впереди нас, расчищая дорогу и направляя в сторону встречавшиеся нам экипажи». Этот возчик и разговор — наши.', GAPON('72')),
    cast: {
      'pristav-1': { steps: [
        { t: 0, does: 1 },
        { t: 8, by: [[-6.5, 14.2], [-11.6, 11.2], [-14.75, 9.3]], face: 'izvozchik', does: { act: 'signal', with: 'izvozchik', note: once('Показывает возчику: в сторону.', 'Гапон, с. 72; этот возчик — наш.', GAPON('72')) } },
        { t: 32, does: { act: 'look-out', at: [-2, 20], note: ours('Ждёт вместе с ним, пока покажутся образа.', HERE, GAPON('72')) } },
        { t: 48, by: [[-11.6, 11.2], [-6.5, 14.2], [-3.0, 16.6]], face: [0, 6], does: 0 },
        { t: 78, does: 1 }] },
      izvozchik: { steps: [
        { t: 0, does: 1 },
        { t: 17, face: [-14.75, 9.3], does: { act: 'listen', with: 'pristav-1', note: ours('Слушает: стоять, пока не пройдут.', HERE, GAPON('72')) } },
        { t: 34, bare: true, face: [-2, 20], does: { act: 'bow', at: [-2, 20], note: ours('Снимает шапку и кланяется образам.', 'Полицейские на пути «снимали шапки» — Гуревич, с. 61; возчик — наш.', GUREVICH('61')) } },
        { t: 50, bare: true, does: 0 },
        { t: 74, does: 1 }] },
    } },
  { id: 'front-row', round: 90,
    tells: once('Работницу уговаривают уйти из первого ряда. Она остаётся.', '«Некоторые женщины настаивали идти в первом ряду, чтобы своими телами защищать меня, и большого труда стоило уговорить их» — Гапон, с. 72. Эта встреча и её конец — наши.', GAPON('72')),
    cast: {
      ugovarivaet: { steps: [
        { t: 0, does: { act: 'look-out', at: [-8, 20.6], note: ours('Видит в первом ряду платок.', HERE, GAPON('72')) } },
        { t: 9, by: [[-9.6, 21.4], [-9.0, 20.15]], face: 'zhenshchina-1', does: { act: 'talk', with: 'zhenshchina-1', goal: 'Увести женщин из первого ряда.', note: once('Уговаривает её отойти назад.', '«Большого труда стоило уговорить их» — Гапон, с. 72.', GAPON('72')) } },
        { t: 34, does: { act: 'listen', with: 'zhenshchina-1', note: ours('Слушает и понимает: не уйдёт.', HERE, GAPON('72')) } },
        { t: 50, does: { act: 'bow', with: 'zhenshchina-1', note: ours('Кланяется ей и уходит на своё место.', HERE, GAPON('72')) } },
        { t: 60, by: [[-9.6, 21.4], [-9.4, 23.6]] }] },
      'zhenshchina-1': { steps: [
        { t: 0, does: 0 },
        { t: 14, face: [-9.0, 20.15], does: { act: 'listen', with: 'ugovarivaet', note: ours('Слушает и качает головой.', HERE, GAPON('72')) } },
        { t: 32, does: { act: 'talk', with: 'ugovarivaet', goal: '«Своими телами защищать» того, кто их ведёт.', note: once('Отвечает: останусь.', 'Зачем женщины шли впереди, передаёт Гапон, с. 72; её ответ — наш.', GAPON('72')) } },
        { t: 58, face: [-8, -40], does: 0 },
        { t: 78, does: 1 }] },
    } },
  /* the hall of the section, an hour after the procession left it */
  { id: 'cross', round: 100,
    tells: ours('Старый рабочий не умеет писать. Ему показывают строку, и он ставит под петицией крест.', 'Последние подписи собирали утром в этом зале — Гуревич, с. 60. ' + LETTERS + 'Эта встреча — наша.', GUREVICH('32, 60')),
    cast: {
      krestik: { steps: [
        { t: 0, face: [-45.3, 91.4], does: { act: 'cross-self', at: [-45.3, 91.4], note: ours('Крестится на образ в углу.', '«Каждый митинг начинался и кончался молитвой» — Гапон, с. 44; этот человек — наш.', GAPON('44')) } },
        { t: 10, by: [[-25.3, 86.3], [-25.5, 84.6], [-26.65, 84.5]], face: 'podpis', does: { act: 'talk', with: 'podpis', goal: 'Поставить своё имя рядом с другими.', note: ours('Признаётся: писать не обучен.', LETTERS + HERE, GUREVICH('32')) } },
        { t: 36, face: [-26.75, 85.4], does: { act: 'write', holds: 'pen', note: ours('Ставит крест вместо имени.', 'Подписи — Гуревич, с. 60; крест — обычай неграмотных, наше допущение.', GUREVICH('60')) } },
        { t: 58, does: { act: 'cross-self', note: ours('Перекрестился: теперь и он просит.', HERE, GUREVICH('60')) } },
        { t: 70, by: [[-25.5, 84.6], [-25.3, 86.3], [-24.6, 87.6]] }] },
      podpis: { steps: [
        { t: 0, does: 0 },
        { t: 20, face: [-26.65, 84.5], does: { act: 'listen', with: 'krestik', note: ours('Отрывается от листа и слушает старика.', HERE, GUREVICH('60')) } },
        { t: 31, face: [-27.2, 85.4], does: { act: 'point', at: [-26.9, 85.4], note: ours('Показывает строку: вот здесь.', HERE, GUREVICH('60')) } },
        { t: 48, does: 0 }] },
    } },
  { id: 'tea', round: 126,
    tells: ours('Работница получила пособие, взяла в чайной стакан чаю и отнесла его матери у окна.', 'Пособия — Гуревич, с. 60; чай в чайных Союза — Гапон, с. 43; матерям Гапон советовал идти домой — Гуревич, с. 60. Эта встреча — наша.', GUREVICH('60'), GAPON('43')),
    cast: {
      rabotnitsa: { steps: [
        { t: 0, does: 0 },
        { t: 14, does: 1 },
        { t: 24, by: [[-28.9, 77.3], [-29.4, 74.3], [-39.7, 73.45]], face: 'chainaya', does: { act: 'buy', with: 'chainaya', note: ours('Просит чаю.', 'В чайных подавали чай и минеральную воду — Гапон, с. 43. ' + HERE, GAPON('43')) } },
        { t: 50, by: [[-29.4, 74.3], [-28.9, 79.0], [-25.9, 82.5], [-25.1, 83.3]], face: 'mat', does: { act: 'carry', holds: 'glass', at: [-25.1, 83.3], goal: 'Отнести чай матери у окна.', note: ours('Несёт полный стакан через зал.', HERE, GAPON('43')) } },
        { t: 74, does: { act: 'hand', holds: 'glass', with: 'mat', note: ours('Отдаёт стакан матери с ребёнком.', HERE, GUREVICH('60')) } },
        { t: 88, does: { act: 'look-out', at: [-20.2, 80], note: ours('Стоят у окна вдвоём и слушают, как уходит пение.', 'Пели «Спаси, Господи, люди Твоя» — Гуревич, с. 61; слышно ли было здесь, — наше.', GUREVICH('61')) } },
        { t: 108, by: [[-25.9, 82.0], [-27.1, 77.38]], face: 'kassir' }] },
      chainaya: { steps: [
        { t: 0, does: 0 },
        { t: 38, face: [-39.7, 73.45], does: { act: 'hand', holds: 'glass', with: 'rabotnitsa', note: ours('Наливает стакан и денег не берёт.', 'Сколько стоил чай, не сказано: наше допущение.', GAPON('43')) } },
        { t: 54, does: 1 },
        { t: 72, does: 0 }] },
      mat: { steps: [
        { t: 0, does: 0 },
        { t: 72, face: [-25.1, 83.3], does: { act: 'listen', with: 'rabotnitsa', note: ours('Оборачивается: и правда, не одна.', HERE, GUREVICH('60')) } },
        { t: 92, does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'bloody-sunday-1905': january };
