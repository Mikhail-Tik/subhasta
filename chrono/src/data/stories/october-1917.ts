/* data/stories/october-1917.ts — small stories of two nights: the ministers under arrest in the Winter Palace, 26 October (8 November) 1917, and the last minutes
   of the Constituent Assembly, 6 (19) January 1918 (BOARD H-37; core/stories.ts lays them on the figures).

   Read on 24 December 2026 in the recognised text of the archive.org copies the scenes already name (pages by the running heads):
   Малянтович («Былое», 1918, № 12), с. 128, 131—133: the shout about the protocol, the soldier who snapped at Antonov and how the guard silenced him, Gvozdev with
   his ticket, the two sailors at Kartashev's chair. The stenogram (us1930), с. 110: the words of the «гражданин матрос» and of the chairman; Соколов, с. 67—68: what the
   deputies whispered and what the Kronstadt men said in the gallery. The threats and the abuse of that night are named in the notes and not acted.
   Who stood where, the order of the lines and the gestures are ours, and it is said. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const MAL = (pages: string) => at('mal1918', `с. ${pages}`), STEN = at('us1930', 'с. 110'), SOK = (pages: string) => at('sokolov1924', `с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Лицо ни с кого не списано. ';

/* ———— the ministers' room, a quarter past two ———— */
const room: Figure[] = [
  { id: 'soldat-ya', space: 'stolovaya', dress: 'greatcoat-1917', pose: 'stand', at: [-0.42, -2.02], turn: 150, palette: [0x6e6c5e, 0x4c4a40, 0x33291f], height: 1.7, years: 34,
    note: once('Солдат, который огрызнулся на Антонова: «Какое ты тут начальство!»', NOBODY + 'Малянтович, с. 132: стоял около Антонова молча, «с плоским равнодушным лицом». Место — наше.', MAL('132')) },
  { id: 'strazhnik', space: 'stolovaya', dress: 'worker-1917', pose: 'stand', at: [0.42, -2.25], turn: 120, palette: [0x2c2926, 0x3c3832, 0xa82a22], height: 1.77, years: 29,
    note: once('Красногвардеец из стражи. Он заставит солдата замолчать.', NOBODY + 'Малянтович, с. 133: «Стража обрушилась на солдата». Кто именно говорил, не сказано; место — наше.', MAL('133')) },
];
const winter: Tales = { people: room, stories: [
  { id: 'who-are-you', round: 112,
    tells: once('Солдат огрызается на Антонова: «Какое ты тут начальство!» Стража заступается: «Он — выборный!»', 'Малянтович, с. 132—133. Перед этим в толпе грозили министрам расправой; Антонов ответил, что насилия не позволит. Угрозы сцена не разыгрывает. ' + HERE, MAL('132—133')),
    cast: {
      antonov: { pose: 'write', steps: [
        { t: 0, does: { act: 'write', holds: 'pen', goal: 'Кончить протокол, пока толпа ещё слушается.', note: once('Пишет протокол черновиком.', 'Малянтович, с. 131, 133: «Протокол затягивался, возбуждение начинало возникать».', MAL('131, 133')) } },
        { t: 18, does: { act: 'talk', with: 'soldat-ya', says: '«Никакого насилия над ними учинить я не позволю. Ведите себя спокойно!»', note: once('Поднял голову и резко кричит на толпу.', 'Малянтович, с. 132.', MAL('132')) } },
        { t: 36, does: { act: 'listen', with: 'soldat-ya', note: ours('Перо остановилось.', HERE, MAL('132')) } },
        { t: 50, does: { act: 'argue', with: 'soldat-ya', says: '«Теперь власть в ваших руках, вы должны соблюдать порядок!»', note: once('Отвечает солдату.', 'Малянтович, с. 133.', MAL('133')) } },
        { t: 74, does: 0 }] },
      'soldat-ya': { steps: [
        { t: 0, does: { act: 'wait', note: once('Стоит молча.', 'Малянтович, с. 132: «стоявший около него молчаливо солдат».', MAL('132')) } },
        { t: 34, does: { act: 'argue', with: 'antonov', says: '«Что такое „я“ да „я“!.. Какое ты тут начальство!..»', note: once('Вдруг налетает на Антонова.', 'Малянтович, с. 132.', MAL('132')) } },
        { t: 50, does: { act: 'listen', with: 'strazhnik', note: ours('На него кричат с двух сторон.', HERE, MAL('133')) } },
        { t: 82, does: { act: 'talk', with: 'strazhnik', says: '«Порядок, порядок!..»', note: once('Бормочет и замолкает.', 'Малянтович, с. 133.', MAL('133')) } },
        { t: 98, does: 0 }] },
      strazhnik: { steps: [
        { t: 0, does: { act: 'stand-guard', note: once('Стережёт арестованных.', 'Малянтович, с. 131: «Стража уже окружила нас кольцом».', MAL('131')) } },
        { t: 36, does: { act: 'look-out', with: 'soldat-ya', note: ours('Смотрит на крикуна.', HERE, MAL('133')) } },
        { t: 62, does: { act: 'argue', with: 'soldat-ya', says: '«Помолчи! Он — выборный! Надо, чтобы порядок был».', note: once('Осаживает солдата.', 'Малянтович, с. 133: это говорит стража; кто из неё, не сказано.', MAL('133')) } },
        { t: 86, does: 0 }] },
      chudnovsky: { steps: [
        { t: 0, does: 0 },
        { t: 36, does: { act: 'look-out', with: 'soldat-ya', note: ours('Обернулся на крик.', HERE, MAL('131—132')) } },
        { t: 72, does: 0 }] },
    } },
  { id: 'ticket', round: 96,
    tells: once('Министр труда Гвоздев, рабочий от станка, показывает солдату свой билет: какой же он буржуй?', 'Малянтович, с. 132. Кто его слушал, не сказано: солдат — наш, и то, что билет взяли в руки, — тоже.', MAL('132')),
    cast: {
      gvozdev: { steps: [
        { t: 0, does: { act: 'talk', with: 'soldier', says: '«Какую же я кровушку пил, когда я сам — простой рабочий!»', note: once('Говорит «обиженным голосом».', 'Малянтович, с. 132.', MAL('132')) } },
        { t: 22, does: { act: 'hand', holds: 'paper', with: 'soldier', says: '«Вот возьмите, читайте: член совета рабочих и солдатских депутатов».', note: once('Протягивает билет.', 'Малянтович, с. 132.', MAL('132')) } },
        { t: 40, does: { act: 'wait', with: 'soldier', note: once('Ждёт, поверят ли.', 'На его лице «застыло выражение обиды» — Малянтович, с. 132.', MAL('132')) } },
        { t: 66, does: { act: 'argue', with: 'soldier', says: '«Сиживал при самодержавии сколько — за рабочих. Какой же я буржуй!»', note: once('Не выдержал.', 'Малянтович, с. 132.', MAL('132')) } }] },
      soldier: { steps: [
        { t: 0, does: { act: 'listen', with: 'gvozdev', note: once('Слушает с недоумением.', 'Малянтович, с. 132: «На него посматривают с недоумением, иные с сочувствием».', MAL('132')) } },
        { t: 36, does: { act: 'read', holds: 'paper', note: ours('Взял билет и разбирает по складам.', 'Что билет читали, Малянтович не пишет: это наше.', MAL('132')) } },
        { t: 62, does: { act: 'hand', holds: 'paper', with: 'gvozdev', mind: '«Похоже на правду, а может и врёт. Там видно будет: начальство разберёт!..»', note: once('Возвращает билет. Верить боится.', 'Мысль толпы — как её передаёт сам Малянтович, с. 132; солдат — наш.', MAL('132')) } },
        { t: 78, does: 0 }] },
    } },
  { id: 'two-sailors', round: 88,
    tells: once('Матросы спросили Карташева, кто он. Он отвечает, а они слушают, опершись на винтовки.', 'Малянтович, с. 131—132. О чём шёл разговор, он не слышал.', MAL('131—132')),
    cast: {
      'sailor-a': { steps: [
        { t: 0, does: { act: 'talk', with: 'kartashev', says: '«А вы кто будете?»', note: once('Спрашивает спокойно.', 'Малянтович, с. 131.', MAL('131')) } },
        { t: 14, does: 0 },
        { t: 58, does: { act: 'talk', with: 'kartashev', note: ours('Переспрашивает.', 'Беседа была, слов источник не передаёт — Малянтович, с. 131—132.', MAL('131—132')) } },
        { t: 72, does: 0 }] },
      'sailor-b': { steps: [
        { t: 0, does: 0 },
        { t: 44, does: { act: 'look-out', with: 'sailor-a', note: ours('Взглянул на товарища: слыхал?', HERE, MAL('132')) } },
        { t: 58, does: 0 }] },
      kartashev: { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'sailor-a', note: once('Сидит, откинувшись назад.', 'Малянтович, с. 131.', MAL('131')) } },
        { t: 14, does: { act: 'talk', with: 'sailor-b', note: once('Отвечает. Глаза у него «глубокие и ласковые».', 'Малянтович, с. 131—132; слов он не расслышал.', MAL('131—132')) } },
        { t: 58, does: 0 },
        { t: 72, does: 1 }] },
    } },
] };

/* ———— the hall of the Tauride palace, twenty to five in the morning ———— */
const assembly: Tales = { stories: [
  { id: 'guard-is-tired', round: 132,
    tells: once('Матрос велит расходиться: «караул устал». Чернов отвечает, что устали все, и дочитывает закон о земле.', 'Стенограмма, с. 110; Соколов из зала слов не слышал: матрос говорил «вполголоса» (с. 68). Паузы и жесты — наши.', STEN, SOK('68')),
    cast: {
      chernov: { steps: [
        { t: 0, does: { act: 'read-aloud', holds: 'paper', says: '«Право собственности на землю в пределах Российской республики отныне и навсегда отменяется…»', goal: 'Успеть принять закон, пока их не разогнали.', note: once('Читает закон «быстро, спеша, неразборчиво».', 'Слова — стенограмма, с. 110; как он читал — Соколов, с. 67.', STEN, SOK('67')) } },
        { t: 28, does: { act: 'listen', with: 'zheleznyakov', note: once('Оборвал чтение. «Видим мы волнение нашего председателя».', 'Соколов, с. 68.', SOK('68')) } },
        { t: 50, does: { act: 'talk', with: 'zheleznyakov', says: '«Какую инструкцию? От кого?»', note: once('Спрашивает матроса.', 'Стенограмма, с. 110.', STEN) } },
        { t: 62, does: 1 },
        { t: 78, does: { act: 'argue', with: 'zheleznyakov', says: '«…никакая усталость не может прервать оглашения того земельного закона, которого ждет Россия».', note: once('Отказывается уходить.', 'Стенограмма, с. 110.', STEN) } },
        { t: 104, does: 0 }] },
      zheleznyakov: { steps: [
        { t: 0, does: { act: 'wait', with: 'chernov', note: once('Поднялся к председателю и стоит за плечом.', 'Соколов, с. 68: «подходит к В. Чернову»; пауза — наша.', SOK('68')) } },
        { t: 26, does: { act: 'talk', with: 'chernov', says: '«Я получил инструкцию… чтобы все присутствующие покинули зал заседания, потому что караул устал».', note: once('Говорит негромко.', 'Стенограмма, с. 110; «вполголоса» — Соколов, с. 68.', STEN, SOK('68')) } },
        { t: 50, does: { act: 'listen', with: 'chernov', note: ours('Слушает и не отходит.', HERE, STEN) } },
        { t: 60, does: { act: 'talk', with: 'chernov', says: '«Я являюсь начальником охраны Таврического дворца, имею инструкцию от комиссара».', note: once('Называет себя.', 'Стенограмма, с. 110; в печатном издании назван и комиссар: Дыбенко.', STEN) } },
        { t: 78, does: 1 },
        { t: 106, does: 0 }] },
      'deputy-peasant': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'chernov', note: once('Слушает закон о земле.', 'Чернов читает — стенограмма, с. 110; этот слушатель — наш выбор.', STEN) } },
        { t: 44, does: { act: 'shout', with: 'zheleznyakov', says: '«Нам не нужно караула!»', note: once('Кричит с места.', 'Стенограмма, с. 110: «Голоса: Нам не нужно караула». Чьи голоса, не записано.', STEN) } },
        { t: 62, does: 0 }] },
      'sailor-front-a': { steps: [
        { t: 0, does: { act: 'wait', with: 'chernov', note: once('Ждёт, когда это кончится.', 'Матросы и солдаты теснились у депутатских скамей — Соколов, с. 68; ожидание — наше.', SOK('68')) } },
        { t: 90, does: { act: 'shout', with: 'chernov', says: '«Довольно, довольно!»', note: once('Кричит председателю.', 'Стенограмма, с. 110: «Крики: Довольно, довольно!» Кто кричал, не записано.', STEN) } },
        { t: 110, does: 0 }] },
    } },
  { id: 'rumour', round: 92,
    tells: once('По скамьям шёпотом ползёт слух: сейчас погасят свет и начнут избивать. Никто не уходит.', 'Соколов, с. 68; он сам сидел среди депутатов. Кто кому шептал, — наше.', SOK('68')),
    cast: {
      'deputy-talker': { pose: 'sit', steps: [
        { t: 0, does: { act: 'wait', note: ours('Прислушивается к залу.', HERE, SOK('68')) } },
        { t: 16, does: 0 },
        { t: 42, does: { act: 'listen', with: 'deputy-elder', note: ours('Ждёт, что скажет старик.', HERE, SOK('68')) } },
        { t: 66, does: { act: 'vote', holds: 'none', note: once('Поднимает руку: «Голосуем молча. Без возражений».', 'Соколов, с. 67.', SOK('67')) } }] },
      'deputy-elder': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'chernov', mind: '«Только бы успеть».', note: once('Старается разобрать, что читает Чернов.', 'Соколов, с. 67—68.', SOK('67—68')) } },
        { t: 18, does: { act: 'listen', with: 'deputy-talker', note: ours('Наклонился к соседу.', HERE, SOK('68')) } },
        { t: 42, does: { act: 'talk', with: 'deputy-talker', says: '«Пусть... Мы пострадаем ради народа!»', note: once('Отвечает и остаётся на месте.', 'Соколов, с. 68: так он передаёт общее чувство фракции; отдал эти слова старику — наш выбор.', SOK('68')) } },
        { t: 66, does: { act: 'vote', holds: 'none', note: once('Голосует.', 'Соколов, с. 67; стенограмма, с. 110.', SOK('67'), STEN) } }] },
    } },
  { id: 'how-long', round: 84,
    tells: once('На хорах кронштадтцы зевают: «Скоро ли, пора кончать». Их одёргивают: ждите распоряжений.', 'Соколов, с. 68: он поднимался наверх и слышал это сам. Он враг большевиков, и это слышно.', SOK('68')),
    cast: {
      'kron-a': { steps: [
        { t: 0, does: { act: 'look-out', at: [9, 12.2], note: ours('Глядит через перила: внизу всё читают.', HERE, SOK('68')) } },
        { t: 18, does: { act: 'talk', with: 'kron-b', says: '«Скоро ли, пора кончать. Надо разогнать этих буржуев».', note: once('Ворчит и зевает.', 'Соколов, с. 68.', SOK('68')) } },
        { t: 40, does: { act: 'listen', with: 'kron-b', note: ours('Слушает и вздыхает.', HERE, SOK('68')) } },
        { t: 58, does: { act: 'wait', note: once('Ждёт.', 'Соколов, с. 66: «зевая и скучая, ждут».', SOK('66')) } }] },
      'kron-b': { steps: [
        { t: 0, does: { act: 'drink', holds: 'glass', note: once('Пьёт: «откуда-то привезли ещё водки и вина».', 'Соколов, с. 68.', SOK('68')) } },
        { t: 20, does: { act: 'listen', with: 'kron-a', note: ours('Опустил стакан.', HERE, SOK('68')) } },
        { t: 40, does: { act: 'talk', with: 'kron-a', says: '«Терпение, товарищи. Ждите распоряжений».', note: once('Одёргивает.', 'Соколов, с. 68; кто это сказал, не названо.', SOK('68')) } },
        { t: 58, does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'winter-palace-1917': winter, 'constituent-1918': assembly };
