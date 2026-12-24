/* data/stories/smolny-1917.ts — small stories of the night of 26–27 October (8–9 November) 1917 in Smolny, the Second Congress of Soviets (BOARD H-43; core/stories.ts lays them on the figures).

   What was read: John Reed, «Ten Days that Shook the World» (Boni and Liveright, 1919), the archive.org copy: pp. 125–127 (Lenin at the reading stand, his look and his voice), pp. 130–133 (the vote at
   10:35, the one hand raised against and brought down, the Internationale, the old soldier in tears, the workman's words, the Funeral March). His English words are given here in our own translation.
   The scene's hour is eleven: the vote was twenty-five minutes earlier, and the story says so. Who sat on which bench and most gestures are ours. */
import type { Figure } from '../../types/sandbox';
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const R = (pages: string) => at('reed1919', `p. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', OWN = 'перевод наш';
const STAGE = 0.9, STAND: [number, number] = [13.74, -1.9], CHAIR: [number, number] = [15.25, 0.1];

const presidium: Figure[] = [
  { id: 'lenin-smolny', space: 'hall', dress: 'suit-1917', pose: 'stand', at: STAND, turn: 90, depth: -STAGE, palette: [0x35322e, 0x3a3630, 0x35322e], height: 1.65,
    note: once('В. И. Ленин за пюпитром. Бороды нет: в июле он её сбрил, скрываясь, и щетина только начала пробиваться.', `Рид, p. 125: «чисто выбрит, но уже начинает пробиваться хорошо знакомая борода его прошлого и будущего», «потертая одежда, брюки слишком длинны» (${OWN}). Место пюпитра — наше.`, R('125')) },
  { id: 'kamenev', space: 'hall', dress: 'suit-1917', pose: 'stand', at: CHAIR, turn: 90, depth: -STAGE, palette: [0x2c2c30, 0x26262a, 0xe4e0d6], height: 1.72,
    note: once('Л. Б. Каменев ведет заседание.', `Рид, p. 126, 132. ${HERE}`, R('126, 132')) },
  { id: 'prezidium-1', space: 'hall', dress: 'greatcoat-1917', pose: 'sit', at: [15.45, -1.35], turn: 90, depth: -STAGE, palette: [0x6a685c, 0x4a4638, 0x30291f], height: 1.74, wears: { hat: 'bare' },
    note: ours('Член президиума в солдатской шинели.', 'Кто сидел за столом, Рид не перечисляет (p. 125): фигура наша и без имени.', R('125')) },
  { id: 'prezidium-2', space: 'hall', dress: 'suit-1917', pose: 'sit', at: [15.45, 1.55], turn: 90, depth: -STAGE, palette: [0x34302a, 0x2a2622, 0xdcd6c8], height: 1.7,
    note: ours('Член президиума записывает.', 'Кто сидел за столом, Рид не перечисляет (p. 125): фигура наша и без имени.', R('125')) },
];

const sing = (t: number, who: string) => ({ t, low: 'up' as const, does: { act: 'sing' as const, note: once('Встал и поёт «Интернационал».', `«Внезапно, общим порывом, мы оказались на ногах» — Рид, p. 132 (${OWN}). ${who} — наш выбор.`, R('132')) } });

export const smolny: Tales = { people: presidium, stories: [
  { id: 'peace', round: 226,
    tells: once('Ленин читает декрет о мире. Один делегат решается поднять руку против. Потом весь зал встаёт и поёт, а старый солдат плачет, как ребёнок.', `Рид, p. 126—127, 132 (${OWN}). Голосовали в 10:35 вечера, за полчаса до часа этой сцены; кто где сидел — наше.`, R('126—127, 132')),
    /* the whole hall on its feet */
    all: [{ space: 'hall', from: 84, to: 96, act: 'raise-card', note: once('Зал поднимает мандаты: за мир.', `Рид, p. 132 (${OWN}).`, R('132')) },
      { space: 'hall', from: 121, to: 192, low: 'up', act: 'sing', note: once('Весь зал встал и поёт.', `Рид, p. 132: «звук прокатился по залу, вырвался из окон и дверей» (${OWN}).`, R('132')) }],
    cast: {
      'lenin-smolny': { steps: [
        { t: 0, does: { act: 'look-out', at: [6, 0], goal: 'Закончить войну декретом.', note: once('Держится за край пюпитра и ждёт, пока стихнет овация.', `Рид, p. 126: «обводя толпу маленькими прищуренными глазами… не замечая долгой, в несколько минут, овации» (${OWN}).`, R('126')) } },
        { t: 14, does: { act: 'talk', at: [6, 0], says: '«Теперь мы приступим к построению социалистического порядка!»', note: once('Говорит просто, хрипловатым голосом, без жестов.', `Рид, p. 126—127 (${OWN}): «Жестов не было. Для выразительности он слегка наклонялся вперёд».`, R('126—127')) } },
        { t: 34, does: { act: 'read-aloud', holds: 'paper', at: [6, 0], says: '«...предлагает всем воюющим народам и их правительствам начать немедленно переговоры о справедливом, демократическом мире».', note: once('Читает воззвание к народам и правительствам воюющих стран.', `Рид, p. 127 (${OWN}).`, R('127')) } },
        { t: 62, does: { act: 'read-aloud', holds: 'paper', at: [6, 0], says: '«...немедленный мир без аннексий и без контрибуций».', note: once('Читает дальше.', `Рид, p. 127 (${OWN}).`, R('127')) } },
        { t: 82, does: { act: 'wait', holds: 'none', note: ours('Опустил лист и смотрит в зал: голосуют.', HERE, R('132')) } },
        { t: 122, does: { act: 'sing', note: ours('Поёт вместе с залом.', '«Мы оказались на ногах» — Рид, p. 132; о самом Ленине он здесь не пишет.', R('132')) } },
        { t: 196, does: 0 }] },
      kamenev: { steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает.', HERE, R('126')) } },
        { t: 82, does: { act: 'signal', holds: 'paper', at: [6, 0], note: once('Просит всех, кто за, поднять мандаты.', `«Ровно в 10:35 Каменев попросил всех, кто за воззвание, поднять карточки» — Рид, p. 132 (${OWN}).`, R('132')) } },
        { t: 100, does: { act: 'count', note: ours('Смотрит, есть ли против.', HERE, R('132')) } },
        { t: 122, does: { act: 'sing', note: ours('Поёт.', HERE, R('132')) } },
        { t: 196, does: 0 }] },
      'prezidium-1': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает.', HERE, R('126')) } }, sing(121, 'Этот член президиума'), { t: 194, low: 'sit', does: 0 }] },
      'prezidium-2': { pose: 'sit', steps: [
        { t: 0, does: { act: 'write', holds: 'pen', note: ours('Записывает.', HERE, R('125')) } }, sing(123, 'Этот член президиума'), { t: 195, low: 'sit', does: 0 }] },
      delegate2: { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', goal: 'Вернуться домой живым.', note: ours('Старый солдат слушает, приложив ладонь к уху.', HERE, R('132')) } },
        { t: 86, does: { act: 'raise-card', note: once('Поднял мандат: за мир.', `Рид, p. 132. ${HERE}`, R('132')) } },
        { t: 124, low: 'up', does: { act: 'weep', note: once('Встал и плачет.', `«Седой старый солдат рыдал, как ребенок» — Рид, p. 132 (${OWN}). На этой скамье он сидит по нашему выбору.`, R('132')) } },
        { t: 196, low: 'sit', does: 0 }] },
      'bench-2': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает, подавшись вперед.', HERE, R('127')) } },
        { t: 84, does: { act: 'raise-card', note: once('Голосует за.', 'Рид, p. 132.', R('132')) } },
        sing(120, 'Этот рабочий'),
        { t: 150, does: { act: 'shout', at: [2.05, 3.6], says: '«Войне конец! Войне конец!»', note: once('Говорит соседу, и лицо у него сияет.', `«„Война кончена! Война кончена!“ — сказал рядом со мной молодой рабочий, и лицо его сияло» — Рид, p. 132 (${OWN}).`, R('132')) } },
        { t: 193, low: 'sit', does: 0 }] },
      'bench-3': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает и хмурится.', HERE, R('127')) } },
        { t: 98, does: { act: 'raise-card', goal: 'Не поднимать руку вместе со всеми, если не согласен.', note: once('Один во всём зале поднял руку против.', `«Один делегат осмелился поднять руку против, но внезапный резкий взрыв вокруг быстро заставил его опустить ее» — Рид, p. 132 (${OWN}). Имени Рид не назвал; место и одежда наши.`, R('132')) } },
        { t: 106, does: { act: 'sit-idle', note: once('Опустил руку.', 'Рид, p. 132: «Единогласно».', R('132')) } },
        { t: 130, low: 'up', does: { act: 'wait', holds: 'none', note: ours('Встал последним и молчит.', HERE, R('132')) } },
        { t: 190, low: 'sit', does: 0 }] },
      'bench-1': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает.', HERE, R('127')) } },
        { t: 87, does: { act: 'raise-card', note: once('Голосует за.', 'Рид, p. 132.', R('132')) } }, sing(122, 'Этот солдат'), { t: 197, low: 'sit', does: 0 }] },
      'bench-4': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает.', HERE, R('127')) } },
        { t: 85, does: { act: 'raise-card', note: once('Голосует за.', 'Рид, p. 132.', R('132')) } },
        { t: 103, does: { act: 'shout', at: [2.05, 3.6], note: once('Кричит на того, кто поднял руку против.', `Рид, p. 132: «резкий взрыв вокруг». ${HERE}`, R('132')) } }, sing(123, 'Этот солдат'), { t: 194, low: 'sit', does: 0 }] },
      'bench-5': { pose: 'sit', steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Опустил листок и слушает.', HERE, R('127')) } },
        { t: 86, does: { act: 'raise-card', note: once('Голосует за.', 'Рид, p. 132.', R('132')) } }, sing(121, 'Этот рабочий'), { t: 195, low: 'sit', does: 0 }] },
      sailor2: { steps: [
        { t: 0, does: { act: 'listen', with: 'lenin-smolny', note: ours('Слушает стоя.', HERE, R('139')) } },
        { t: 86, does: { act: 'raise-card', note: once('Голосует за.', 'Рид, p. 132.', R('132')) } },
        { t: 122, does: { act: 'sing', note: once('Поёт.', 'Рид, p. 132.', R('132')) } },
        { t: 198, does: 0 }] },
    } },
  { id: 'corridor', round: 88,
    tells: ours('В коридоре гремят сапоги. Матрос на бегу останавливается у телефона: рабочий ждёт звонка с телеграфа.', 'Гул тяжёлых сапог по деревянному полу — Рид, p. 33; встреча и разговор — наши.', R('33')),
    cast: {
      sailor: { pose: 'walk', steps: [
        { t: 0, by: [[-19.4, 10.6]], face: 'worker', does: { act: 'talk', with: 'worker', note: ours('Спрашивает, есть ли вести.', HERE, R('33')) } },
        { t: 40, does: { act: 'smoke', holds: 'cigarette', note: ours('Закуривает: минута есть.', HERE, R('33')) } }] },
      worker: { steps: [
        { t: 0, does: { act: 'wait', goal: 'Не пропустить звонок.', note: ours('Ждёт у телефона.', HERE, R('33')) } },
        { t: 14, does: { act: 'listen', with: 'sailor', note: ours('Слушает матроса.', HERE, R('33')) } },
        { t: 28, does: { act: 'talk', with: 'sailor', note: ours('Говорит, что вестей с телеграфа пока нет.', HERE, R('33')) } },
        { t: 58, does: 0 }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'petrograd-1917': smolny };
