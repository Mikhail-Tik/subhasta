/* data/stories/war-1914.ts — small stories of 20 July (2 August) 1914 at the Winter Palace, the day the war was proclaimed (BOARD H-41; core/stories.ts lays them on the figures).

   What was read, page by page: «Слова Государя Императора Николая Александровича о войне» (1914), с. 11–15 (pp. 12–14 checked on the sheets of the archive.org copy, n17–n19);
   M. Paléologue, «An Ambassador's Memoirs», vol. 1 (1925), pp. 50–52: he stood opposite the Tsar. The Tsar's words are those of the official report; the ambassador gives them a little otherwise.
   The balcony has its own minute, after the hall: so the Tsar is met in both. Who stood by whom and most gestures are ours, and every story says it. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const O = (pages: string) => at('slova1914', `с. ${pages}`), P = (pages: string) => at('paleo1925', `т. 1, с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', HF = 8.4;
/* the middle of the hall, where the service is held; the ways are given from it */
const h = (x: number, z: number): [number, number] => [41 + x, -150 + z];

const IN: [number, number] = [-0.6, 0.4], IN2: [number, number] = [0.5, 0.3];
const balcony: Figure[] = [
  { id: 'nicholas-balkon', space: 'balkon', dress: 'tunic-1914', pose: 'stand', at: IN, turn: 180, depth: -HF, palette: [0x6e6a52, 0x4a4a40, 0xb49a52], height: 1.7, wears: { ribbon: 0x86acca },
    note: once('Николай II вышел на балкон.', 'Отчёт, с. 15; Палеолог, англ., т. 1, с. 52. В зале он ещё у аналоя: здесь несколькими минутами позже.', O('15'), P('52')) },
  { id: 'alexandra-balkon', space: 'balkon', dress: 'dress-1917', pose: 'stand', at: IN2, turn: 180, depth: -HF, palette: [0xe8e2d6, 0xd8d0c2, 0x9a8a7a], height: 1.73, wears: { hat: 'wide', hatColor: 0xeee8dc },
    note: once('Императрица Александра Фёдоровна рядом с царём на балконе.', 'Отчёт, с. 15: «Государь Император и Государыня Императрица изволили выйти на балкон». Платье и шляпа — наши.', O('15')) },
];

export const war: Tales = { people: balcony, stories: [
  { id: 'oath', round: 168,
    tells: once('Царь клянётся не заключать мира, пока на русской земле останется хоть один враг. Великий князь бросается обнимать французского посла.', 'Речь — отчёт, с. 14; объятие — Палеолог, англ., т. 1, с. 51: «обнял меня так, что едва не раздавил» (перевод наш). Порядок и места — наши.', O('14'), P('51')),
    all: [{ space: 'zal', from: 121, to: 142, low: 'kneel', act: 'cross-self', note: once('Весь зал опускается на колени.', 'Отчёт, с. 14.', O('14')) }],
    cast: {
      'nicholas-ii': { steps: [
        { t: 0, does: { act: 'cross-self', note: once('Молится.', '«Николай II молился со святым усердием, которое придавало его бледному лицу мистическое выражение» — Палеолог, с. 51 (перевод наш).', P('51')) } },
        { t: 20, does: { act: 'hand', with: 'vasiliev', says: '«Со спокойствием и достоинством встретила наша великая матушка-Русь известие об объявлении нам войны».', note: once('Поднимает правую руку к Евангелию и говорит медленно, вполголоса.', 'Слова — отчёт, с. 14; рука и голос — Палеолог, с. 51.', O('14'), P('51')) } },
        { t: 44, does: { act: 'hand', with: 'vasiliev', says: '«Я здесь торжественно заявляю, что не заключу мира до тех пор, пока последний неприятельский воин не уйдет с земли нашей».', note: once('Повторяет клятву Александра I 1812 года.', 'Отчёт, с. 14; о клятве 1812 года — Палеолог, с. 51.', O('14'), P('51')) } },
        { t: 72, does: { act: 'wait', note: once('Молчит: зал кричит «ура».', '«Громовым, единодушным, долго не смолкаемым „ура“» — отчёт, с. 14; «почти десять минут» — Палеолог, с. 51.', O('14'), P('51')) } },
        { t: 126, does: { act: 'cross-self', note: ours('Снова крестится.', HERE, P('51')) } }] },
      vasiliev: { steps: [
        { t: 0, does: { act: 'hold', holds: 'book', note: once('Держит Евангелие.', 'Палеолог, с. 51: Евангелие «ему поднесли»; кто, он не пишет.', P('51')) } },
        { t: 76, does: { act: 'pray', note: ours('Молится.', HERE, O('13')) } },
        { t: 128, does: 0 }] },
      alexandra: { steps: [
        { t: 0, does: { act: 'wait', holds: 'none', note: once('Стоит неподвижно, время от времени закрывает глаза.', '«Её мертвенно-бледное лицо напоминало посмертную маску» — Палеолог, с. 51 (перевод наш).', P('51')) } },
        { t: 74, does: { act: 'cross-self', note: ours('Крестится.', HERE, P('51')) } },
        { t: 96, does: 0 }] },
      'nikolai-nikolaevich': { steps: [
        { t: 0, does: { act: 'listen', with: 'nicholas-ii', note: ours('Слушает царя.', HERE, P('51')) } },
        { t: 72, does: { act: 'shout', at: h(-0.95, -0.25), note: once('Кричит «ура» вместе с залом.', 'Отчёт, с. 14: кричали все присутствовавшие.', O('14')) } },
        { t: 88, by: [h(-2.2, 3.98)], face: 'paleolog', does: { act: 'embrace', with: 'paleolog', note: once('Бросается на посла и обнимает.', '«Со своей обычной порывистостью» — Палеолог, с. 51 (перевод наш).', P('51')) } },
        { t: 116, does: { act: 'talk', with: 'paleolog', note: ours('Говорит послу что-то: за шумом не слышно.', HERE, P('51')) } },
        { t: 140, by: [h(-2.8, 4.1)], does: 0 }] },
      paleolog: { steps: [
        { t: 0, does: { act: 'wait', goal: 'Запомнить каждое слово.', note: once('Стоит напротив царя: тот сам просил.', '«Воздать публичную честь верности французской союзницы» — Палеолог, с. 51 (перевод наш).', P('51')) } },
        { t: 92, face: h(-2.2, 3.98), does: { act: 'wait', with: 'nikolai-nikolaevich', note: once('Его едва не раздавили.', 'Палеолог, с. 51.', P('51')) } },
        { t: 122, face: h(-5.8, -2.6), does: { act: 'bow', at: h(-5.8, -2.6), note: ours('Кланяется залу.', HERE + ' Он пишет только, что с трудом проложил себе дорогу к двери.', P('51')) } },
        { t: 146, face: h(-0.95, -0.25), does: 0 }] },
      'wp14-officer-a': { steps: [
        { t: 0, does: { act: 'listen', with: 'nicholas-ii', note: once('Слушает: царь говорит с ними, с гвардией.', 'Отчёт, с. 14.', O('14')) } },
        { t: 70, does: { act: 'shout', at: h(-0.95, -0.25), says: '«Ура!»', note: once('Кричит.', 'Отчёт, с. 14.', O('14')) } },
        { t: 100, face: h(-1.6, 3.6), does: { act: 'shout', with: 'paleolog', says: '«Vive la France!..»', note: once('Кричит французскому послу.', 'Палеолог, с. 51: «поверх всего шума раздавались крики: „Vive la France!“»; кто кричал, не сказано.', P('51')) } },
        { t: 130, face: h(-0.95, -0.25), does: 0 }] },
      'wp14-officer-c': { steps: [
        { t: 0, does: { act: 'look-out', at: h(-0.95, -0.25), note: ours('Вытягивает шею: отсюда плохо видно.', HERE, P('50')) } },
        { t: 71, does: { act: 'shout', at: h(-0.95, -0.25), note: once('Кричит «ура».', 'Отчёт, с. 14.', O('14')) } },
        { t: 122, low: 'kneel', does: { act: 'cross-self', note: once('Царь благословляет армию: офицер опускается на колени.', 'Отчёт, с. 14: присутствовавшие «опустились на колени».', O('14')) } },
        { t: 146, low: 'up', does: 0 }] },
    } },
  { id: 'balcony', round: 150,
    tells: once('Царь выходит на балкон, и вся площадь опускается на колени. Девять лет назад в этой же толпе шли к дворцу с иконами, и по ней стреляли.', 'Балкон и колени — отчёт, с. 15; о 9 января 1905 года посол вспомнил, уходя с площади (Палеолог, англ., т. 1, с. 52). Старик, женщина и хоругвеносец — наши.', O('15'), P('52')),
    all: [{ space: 'ploshchad', from: 22, to: 100, low: 'kneel', act: 'cross-self', note: once('Площадь опускается на колени.', 'Отчёт, с. 15: «весь народ опустился на колени».', O('15')) }],
    cast: {
      'nicholas-balkon': { steps: [
        { t: 0, away: IN },
        { t: 18, by: [[-0.7, 2.75]], face: [0, 40], does: { act: 'wait', note: once('Стоит над площадью.', 'Отчёт, с. 15.', O('15')) } },
        { t: 44, does: { act: 'nod', at: [0, 6.8], note: once('Кланяется народу.', 'Отчёт, с. 15: «изволили милостиво отвечать на приветствия народа наклонением головы».', O('15')) } },
        { t: 72, does: { act: 'cross-self', note: ours('Крестится.', HERE, O('15')) } },
        { t: 100, by: [IN], away: IN }] },
      'alexandra-balkon': { steps: [
        { t: 0, away: IN2 },
        { t: 20, by: [[0.6, 2.7]], face: [0, 40], does: { act: 'wait', holds: 'none', note: once('Стоит рядом.', 'Отчёт, с. 15.', O('15')) } },
        { t: 48, does: { act: 'nod', at: [0, 6.8], note: once('Наклоняет голову.', 'Отчёт, с. 15.', O('15')) } },
        { t: 76, does: 0 },
        { t: 98, by: [IN2], away: IN2 }] },
      'wp14-starik': { pose: 'pray', steps: [
        { t: 0, does: { act: 'look-out', at: [0, 3], note: ours('Ждёт на коленях и смотрит на балкон.', HERE, O('15')) } },
        { t: 24, does: { act: 'cross-self', at: [0, 3], note: once('Увидел царя.', 'Отчёт, с. 15: «весь народ опустился на колени».', O('15')) } },
        { t: 60, does: { act: 'weep', note: ours('Плачет.', HERE, P('52')) } },
        { t: 104, does: { act: 'pray', note: ours('Молится, хотя балкон уже пуст.', HERE, P('52')) } }] },
      'wp14-khorugv': { steps: [
        { t: 0, does: { act: 'hold', holds: 'horugv', note: once('Держит хоругвь.', 'Хоругви на площади — Палеолог, фр., с. 46.', at('paleo1921', 'т. 1, с. 46')) } },
        { t: 26, does: { act: 'sing', holds: 'horugv', note: once('Поёт гимн вместе с площадью.', 'Отчёт, с. 15: «пение гимна „Боже, Царя храни“».', O('15')) } },
        { t: 100, does: 0 }] },
      'wp14-kupchikha': { steps: [
        { t: 0, does: { act: 'look-out', at: [0, 3], note: ours('Смотрит на балкон.', HERE, O('15')) } },
        { t: 24, low: 'kneel', does: { act: 'sing', at: [0, 3], note: once('Опустилась на колени и поёт гимн.', 'Отчёт, с. 15.', O('15')) } },
        { t: 104, low: 'up', does: { act: 'cross-self', note: ours('Встала и крестится.', HERE, O('15')) } }] },
    } },
  { id: 'manifesto', round: 150,
    tells: ours('Площадь поднялась с колен. Господин в котелке читает студенту манифест по газете, и студент уже видит, как завтра все станут заодно.', 'Слова — Высочайший манифест 20 июля 1914 года (с. 9—10). Кто и где его читал на площади, никто из прочитанных не пишет: люди и разговор — наши.', O('9—10')),
    cast: {
      'wp14-chitatel': { steps: [
        { t: 0, does: { act: 'look-out', at: [0, 3], holds: 'newspaper', note: ours('Смотрит на балкон.', HERE, O('15')) } },
        { t: 25, low: 'kneel', bare: true, does: { act: 'cross-self', note: once('Опустился на колени вместе со всеми.', 'Отчёт, с. 15: «весь народ опустился на колени».', O('15')) } },
        { t: 98, low: 'up', face: 'wp14-student', does: { act: 'read-aloud', with: 'wp14-student', holds: 'newspaper', says: '«Ныне предстоит уже не заступаться только за несправедливо обиженную родственную нам страну...»', note: once('Читает вполголоса.', 'Манифест, с. 9—10.', O('9—10')) } },
        { t: 122, does: { act: 'read-aloud', with: 'wp14-student', holds: 'newspaper', says: '«...но оградить честь, достоинство, целость России и положение ее среди великих держав».', note: once('Дочитывает фразу.', 'Манифест, с. 10.', O('10')) } }] },
      'wp14-student': { steps: [
        { t: 0, does: { act: 'argue', with: 'wp14-chitatel', note: ours('Горячится: теперь все заодно, и дворец, и заводы.', 'Подъём «в рабочих кварталах» так же, как в богатых, — Палеолог, англ., т. 1, с. 46.', P('46')) } },
        { t: 27, low: 'kneel', bare: true, does: { act: 'sing', at: [0, 3], note: once('На коленях поёт гимн.', 'Отчёт, с. 15.', O('15')) } },
        { t: 100, low: 'up', does: { act: 'listen', with: 'wp14-chitatel', note: ours('Слушает.', HERE, O('10')) } }] },
      'wp14-zapasnoy': { steps: [
        { t: 0, does: { act: 'wait', goal: 'Успеть домой до отправки.', note: ours('Запасной, которого уже призвали, стоит молча.', HERE, O('10')) } },
        { t: 24, low: 'kneel', bare: true, does: { act: 'cross-self', note: once('Опустился на колени и крестится.', 'Отчёт, с. 15.', O('15')) } },
        { t: 106, low: 'up', does: 0 }] },
      'wp14-rabochiy': { steps: [
        { t: 0, does: { act: 'look-out', at: [0, 3], note: ours('Смотрит на балкон.', HERE, O('15')) } },
        { t: 30, low: 'kneel', bare: true, does: { act: 'wait', holds: 'none', note: once('Опустился на колени последним.', 'Отчёт, с. 15: «весь народ»; что он был последним, — наше.', O('15')) } },
        { t: 97, low: 'up', does: { act: 'talk', with: 'wp14-zapasnoy', note: ours('Говорит запасному: две недели назад их завод бастовал, а теперь все поют гимн.', '7 (20) июля крупнейшие заводы столицы забастовали, были стычки с полицией — Палеолог, англ., т. 1, с. 15; разговор наш.', P('15')) } }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'winter-palace-1914': war };
