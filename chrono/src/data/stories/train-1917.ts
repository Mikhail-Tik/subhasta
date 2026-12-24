/* data/stories/train-1917.ts — small stories of the carriage that took the Russian emigrants through Germany, April 1917 (BOARD H-40; core/stories.ts lays them on the figures).

   What was read, page by page: Н. К. Крупская, «Воспоминания о Ленине» (1989), с. 227 (checked on the sheet, n246); Fritz Platten, «Lenin's Return» in «They Knew Lenin» (1968), p. 91—92.
   The boy Robert, four years old, son of a woman of the Bund, is Krupskaya's. Platten's words are told, not quoted: we have them in an English translation of a Russian text.
   Who stood where and most gestures are ours, and every story says it. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const K = at('krup1989', 'с. 227'), P = (pages: string) => at('platten1968', `p. ${pages}`);
const HERE = 'Место, порядок и жест — наши.';

const robert: Figure = { id: 'robert', space: 'corridor', dress: 'sailor-1917', pose: 'stand', at: [5.0, 0.02], turn: 0, palette: [0x2b3348, 0x2b3348, 0xe8e4da], height: 1.03, years: 4, wears: { hat: 'bare' },
  note: once('Роберт, четырёх лет, самый весёлый в вагоне.', 'Крупская, с. 227: «четырехлетний сынишка бундовки, ехавшей с нами, — кудрявый Роберт». Фамилия матери — в примечании издания: Б. Н. Поговская. Матроска и лицо — наши.', K) };
const german = (id: string, z: number, height: number, palette: [number, number, number], text: string): Figure => ({ id, space: 'corridor', dress: 'suit-1917', pose: 'sit', at: [6.38, z], turn: -90, palette, height,
  note: once(text, 'Крупская, с. 227: «Около Берлина в особое купе сели какие-то немецкие социал-демократы. Никто из наших с ними не говорил». Имён она не называет; сколько их было, не сказано. Что их купе было за чертой, рядом с офицерами, — наше допущение.', K) });

export const train: Tales = { people: [robert,
  german('sd-1', 0.34, 1.73, [0x3e3c38, 0x2e2c2a, 0xe6e0d2], 'Немецкий социал-демократ, сел у Берлина. С ним никто не разговаривает.'),
  german('sd-2', 0.96, 1.68, [0x4a4236, 0x342e28, 0xdcd4c2], 'Второй немецкий социал-демократ. У него есть вопросы, но задать их некому.')], stories: [
  { id: 'conductor', round: 96,
    tells: once('Взрослые не говорят с немцами из принципа. Пойти к ним за черту решается один Роберт, ему четыре года.', 'Крупская, с. 227: вопросов своих немцам «так и не удалось предложить большевикам». Путь мальчика и место купе — наши.', K),
    cast: {
      robert: { steps: [
        { t: 0, does: { act: 'look-out', at: [5.0, -1.3], goal: 'Посмотреть, кто едет за чертой.', note: ours('Выглядывает в коридор.', HERE + ' «По вагону раздавался веселый голосок Роберта» — Крупская, с. 227.', K) } },
        { t: 14, by: [[5.0, -0.68], [6.55, -0.68], [7.0, -0.2]], face: [6.5, 0.6], does: { act: 'talk', with: 'sd-1', says: '«Кондуктор, он что делает?»', note: once('Допрашивает немцев по-французски.', 'Крупская, с. 227: «только Роберт заглянул к ним в купе и стал допрашивать их на французском языке».', K) } },
        { t: 40, does: { act: 'wait', with: 'sd-2', note: ours('Ждёт ответа.', '«Не знаю, ответили ли немцы Роберту, что делает кондуктор» — Крупская, с. 227.', K) } },
        { t: 58, by: [[6.55, -0.68], [5.0, -0.68], [5.0, 0.02]], face: 'abramovich', does: { act: 'talk', with: 'abramovich', note: ours('Вернулся и рассказывает.', HERE, K) } }] },
      abramovich: { pose: 'sit', steps: [
        { t: 0, does: { act: 'wait', note: ours('Едет молча.', HERE, K) } },
        { t: 62, does: { act: 'listen', with: 'robert', note: ours('Слушает доклад Роберта.', HERE, K) } }] },
      'sd-1': { pose: 'sit', steps: [
        { t: 0, does: { act: 'wait', note: once('Сидит молча: с ним не говорят.', 'Крупская, с. 227.', K) } },
        { t: 20, does: { act: 'listen', with: 'robert', note: ours('Наклонился к мальчику.', HERE, K) } },
        { t: 58, does: 0 }] },
      'sd-2': { pose: 'sit', steps: [
        { t: 0, does: { act: 'look-out', at: [7.0, -1.3], note: ours('Смотрит в коридор: не подойдёт ли кто.', HERE, K) } },
        { t: 24, does: { act: 'laugh', with: 'robert', note: ours('Смеётся: первый, кто с ними заговорил.', HERE, K) } },
        { t: 46, does: 0 }] },
    } },
  { id: 'compliments', round: 104,
    tells: ours('В коридоре вспоминают Штутгарт: немецкие профсоюзы передали русским привет, а Ленин три года ругал их вождей в печати. Вагон снова хохочет.', 'Привет через Янсона и общий хохот в ответ — Платтен, 1968, p. 91—92 (перевод наш). Это было в Штутгарте; что в Берлине историю вспоминали, — наше допущение.', P('91—92')),
    cast: {
      platten: { at: [5.35, -1.2], turn: -90, steps: [
        { t: 0, does: { act: 'listen', with: 'officer-door', note: ours('Говорит с германским офицером: сколько ещё стоять.', '«На берлинском вокзале наш поезд поставили на запасный путь» — Крупская, с. 227. С немцами за всех говорил один Платтен.', K, P('91')) } },
        { t: 22, by: [[4.25, -1.18]], face: 'usievich', does: { act: 'talk', with: 'usievich', goal: 'Рассказать ещё раз, как всё было.', note: ours('Рассказывает: вызвал его офицер, а там господин Янсон с приветом от Генеральной комиссии профсоюзов.', 'Сам случай — Платтен, 1968, p. 91; пересказ в коридоре — наш.', P('91')) } },
        { t: 48, does: { act: 'wait', with: 'radek', note: ours('Пережидает хохот.', HERE, P('91—92')) } },
        { t: 72, does: { act: 'listen', with: 'radek', note: ours('Кивает: пришлось передать отказ помягче.', 'Платтен, 1968, p. 92: решение он передал Янсону «в несколько смягчённой форме» (перевод наш).', P('92')) } }] },
      radek: { steps: [
        { t: 0, does: { act: 'talk', with: 'usievich', note: once('Болтает с соседом.', '«Дорогой говорили больше о мелочах» — Крупская, с. 227; «за день наговорились, начитались, напелись» — М. Л. Гоберман, ехавший с ними. Кто с кем говорил, не сказано.', K, at('goberman1974', 'с. 51')) } },
        { t: 26, face: [4.25, -1.18], does: { act: 'listen', with: 'platten', note: ours('Прислушался: от кого привет?', HERE, P('91')) } },
        { t: 42, does: { act: 'laugh', with: 'platten', note: ours('Хохочет.', 'Так встретили привет в Штутгарте — Платтен, 1968, p. 91—92; кто смеялся первым, не сказано.', P('91—92')) } },
        { t: 72, does: { act: 'argue', with: 'platten', note: ours('Напоминает, что решили: войдёт Янсон в вагон — его просто выставят.', 'Платтен, 1968, p. 92: решали все вместе; кто говорил, не сказано.', P('92')) } }] },
      usievich: { steps: [
        { t: 0, does: { act: 'listen', with: 'radek', note: ours('Слушает соседа.', HERE, K) } },
        { t: 24, face: [4.25, -1.18], does: { act: 'listen', with: 'platten', note: ours('Обернулся на Платтена.', HERE, P('91')) } },
        { t: 44, does: { act: 'laugh', with: 'platten', note: ours('Смеётся вместе со всеми.', 'Платтен, 1968, p. 91—92.', P('91—92')) } },
        { t: 74, face: 'radek', does: { act: 'listen', with: 'radek', note: ours('Согласен с Радеком.', HERE, P('92')) } }] },
      zinoviev: { steps: [
        { t: 0, does: { act: 'read', holds: 'newspaper', note: ours('Читает.', HERE, K) } },
        { t: 46, face: [2.9, -1.02], does: { act: 'laugh', at: [2.9, -1.02], note: ours('Засмеялся и он: услышал из-за газеты.', 'Платтен, 1968, p. 91—92; про газету — наше.', P('91—92')) } },
        { t: 68, face: [-0.7, -2.4], does: 0 }] },
      'officer-door': { at: [6.35, -1.18], steps: [
        { t: 0, does: { act: 'talk', with: 'platten', note: ours('Отвечает Платтену через черту.', 'Меловая черта — у Цвейга; что говорил офицер, не записано.', K, P('91')) } },
        { t: 22, does: { act: 'look-out', at: [3.6, -1.06], note: ours('Смотрит, чему смеются русские.', HERE, P('91')) } }] },
    } },
  { id: 'no-men', round: 90,
    tells: once('За окном только женщины, подростки и дети. Крупская ищет взглядом взрослого мужчину и не находит: все на войне.', 'Крупская, с. 227. Кто стоял с ней у окна, она не пишет: Арманд здесь — наше допущение.', K),
    cast: {
      krupskaya: { steps: [
        { t: 0, does: { act: 'look-out', at: [-3.5, -4.8], mind: '«Поражало полное отсутствие взрослых мужчин: одни женщины, подростки и дети были видны на станциях, на полях, на улицах города».', note: once('Смотрит в окно.', 'Крупская, с. 227.', K) } },
        { t: 34, face: 'armand', does: { act: 'talk', with: 'armand', note: ours('Показывает глазами: опять ни одного.', HERE, K) } },
        { t: 58, face: [-3.5, -4.8], does: 0 }] },
      armand: { steps: [
        { t: 0, does: { act: 'look-out', at: [-2.3, -4.8], note: ours('Тоже смотрит на перрон.', HERE, K) } },
        { t: 36, face: 'krupskaya', does: { act: 'listen', with: 'krupskaya', note: ours('Кивает.', HERE, K) } },
        { t: 60, face: [-2.3, -4.8], does: 0 }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'sealed-train-1917': train };
