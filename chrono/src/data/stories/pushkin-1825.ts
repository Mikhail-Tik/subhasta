/* data/stories/pushkin-1825.ts — small stories of the house at Mikhailovskoe on 7 (19) November 1825, the day under the fair copy of «Boris Godunov» (BOARD H-35; core/stories.ts lays them on the figures).

   What they stand on is what the scene itself has read (its sources pss13, pushchin): Pushkin's letter to Vyazemsky of about 7 November 1825 (ПСС, т. 13, № 223, с. 239)
   and Пущин's visit of January 1825 («Записки о Пушкине», с. 92–96). The letter does not say at what hour he read the tragedy over, nor who heard him: that is ours, and it is said. */
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const LETTER = at('pss13', 'т. 13, № 223, с. 239'), PUSHCHIN = (pages: string) => at('pushchin', `с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.';

const house: Tales = { stories: [
  { id: 'finished', round: 104,
    tells: once('Пушкин перечитывает трагедию вслух, один, бьёт в ладоши и кричит от радости. Няня слышит его через коридор.', 'Письмо Вяземскому около 7 ноября 1825 года: «…я перечел ее в слух, один, и бил в ладоши и кричал, ай-да Пушкин…» (ПСС, т. 13, с. 239). Час и то, что его слышали, — наше.', LETTER, PUSHCHIN('92, 95')),
    cast: {
      poet: { steps: [
        { t: 0, face: [6.7, 4.9], does: 0 },
        { t: 20, by: [[5.75, 3.4]], face: [4.6, 1.6], does: { act: 'read-aloud', holds: 'paper', goal: 'Услышать, как она звучит целиком.', note: once('Перечитывает вслух, один.', 'ПСС, т. 13, № 223, с. 239.', LETTER) } },
        { t: 52, does: { act: 'applaud', says: '«…ай-да Пушкин…»', note: once('Бьёт в ладоши и кричит.', 'ПСС, т. 13, № 223, с. 239.', LETTER) } },
        { t: 72, does: { act: 'wait', note: ours('Замолчал: читать её пока некому.', 'Ссылка: гости редки. Молчание — наше.', LETTER) } },
        { t: 86, by: [[6.65, 3.8]], face: [6.7, 4.9], does: 0 }] },
      nanny: { steps: [
        { t: 0, does: 0 },
        { t: 24, by: [[6.35, -3.1]], face: 'seamstress-1', does: { act: 'look-out', with: 'seamstress-1', note: once('Ходит с чулком в руках и смотрит шитьё.', 'Так её застал Пущин в январе 1825 года, с. 95; день здесь другой.', PUSHCHIN('95')) } },
        { t: 54, face: [4.4, 0.9], does: { act: 'listen', at: [4.4, 0.9], note: ours('Прислушивается: барин кричит и хлопает. А в комнате он один.', HERE, PUSHCHIN('92')) } },
        { t: 78, by: [[5.5, -3.0]], face: 'seamstress-2', does: 0 }] },
      'seamstress-1': { pose: 'sit', steps: [
        { t: 0, does: 0 },
        { t: 56, does: { act: 'look-out', with: 'nanny', note: ours('Подняла глаза на няню: что там?', HERE, PUSHCHIN('95')) } },
        { t: 74, does: 0 }] },
    } },
  { id: 'firewood', round: 88,
    tells: ours('Дворовый носит дрова к печам: так велела няня. Кучер подошёл поговорить, на дороге всё равно никого.', 'О печах, которые велела топить няня, — Пущин, с. 96, январь 1825 года; разговор и этот день — наши.', PUSHCHIN('96')),
    cast: {
      stoker: { at: [5.2, 8.4], steps: [
        { t: 0, does: 0 },
        { t: 14, by: [[4.6, 10.6]], face: 'coachman', does: { act: 'talk', with: 'coachman', goal: 'Натаскать дров до темноты.', note: ours('Жалуется: печей много, а он один.', HERE, PUSHCHIN('96')) } },
        { t: 44, does: { act: 'listen', with: 'coachman', note: ours('Слушает и переминается: руки заняты.', HERE, PUSHCHIN('96')) } },
        { t: 62, by: [[5.2, 8.4]], does: 0 }] },
      coachman: { at: [-1.6, 15.2], steps: [
        { t: 0, does: { act: 'look-out', at: [0, 39], note: ours('Смотрит на дорогу: не едет ли кто.', HERE, at('pss13', 'т. 13, № 115, с. 121')) } },
        { t: 8, by: [[1.6, 13.4], [3.4, 11.8]], face: 'stoker', does: { act: 'listen', with: 'stoker', note: ours('Слушает и кивает.', HERE, PUSHCHIN('96')) } },
        { t: 44, does: { act: 'talk', with: 'stoker', note: ours('Отвечает своё: по такой грязи и лошадей не запряжёшь.', HERE, at('pss13', 'т. 13, № 115, с. 121')) } },
        { t: 64, by: [[1.6, 13.4], [-1.6, 15.2]], face: [0, 39], does: 0 }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'pushkin-mikhailovskoe-1825': house };
