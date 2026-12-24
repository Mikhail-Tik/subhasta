/* data/stories/yasnaya-1873.ts — a small story of the study at Yasnaya Polyana, 23 September (5 October) 1873: Kramskoy paints, Tolstoy sits (BOARD H-35; core/stories.ts lays it on the figures).

   What was read, in the text of the archive.org copy: Переписка И. Н. Крамского, т. 1 (М., 1953): № 53, 5 сентября 1873 года (с. 66–67, how he won the consent to a portrait), № 55, 15 сентября (с. 68–69, the two portraits at once).
   Both letters are older than the day of the scene: his own words stand here as what he remembers at work, and the story says so. In which room he painted is not known. */
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const KRAM = (detail: string) => at('kramskoy1953', detail), PSS = at('pss62', 'т. 62, № 34—35, с. 48—50'), HERE = 'Место и жест — наши.';

const study: Tales = { stories: [
  { id: 'sitting', round: 100,
    tells: once('Толстой не хотел портрета. Крамской уговаривал его два часа и теперь пишет сразу два: один себе в галерею заказал Третьяков, другой останется детям.', 'Крамской — Третьякову, 5 и 15 сентября 1873 года (№ 53, 55). Комната и порядок этой минуты — наши.', KRAM('№ 53, 55, с. 66—69')),
    cast: {
      kramskoy: { steps: [
        { t: 0, face: 'tolstoy', does: { act: 'look-out', with: 'tolstoy', mind: '«Портрет Ваш должен быть и будет в галлерее».', note: once('Всматривается. Этими словами он убеждал Толстого.', 'Письмо Третьякову от 5 сентября 1873 года, № 53, с. 66: сказано при первой встрече, здесь он это помнит.', KRAM('№ 53, с. 66')) } },
        { t: 20, does: 1 },
        { t: 46, by: [[-28.0, -1.3]], face: [-29.3, -0.9], does: { act: 'look-out', at: [-29.3, -0.9], goal: 'Чтобы лучший из двух достался галерее.', mind: '«Не знаю, который из них будет лучший».', note: once('Отходит и сравнивает.', '«Я пишу разом два» и «ручаюсь Вам за то, что лучший будет Ваш» — письмо Третьякову от 15 сентября 1873 года, № 55, с. 68—69.', KRAM('№ 55, с. 68—69')) } },
        { t: 72, by: [[-28.4, -0.45]], face: 'tolstoy', does: 1 }] },
      tolstoy: { pose: 'write', steps: [
        { t: 0, does: 0 },
        { t: 24, does: { act: 'look-out', with: 'kramskoy', note: ours('Замер: его просят посидеть так ещё минуту.', HERE, PSS) } },
        { t: 50, does: 0 },
        { t: 74, does: { act: 'look-out', with: 'kramskoy', goal: 'Скорее кончить начатый роман.', note: ours('Снова поднял голову от листа.', 'Он «скорее кончает начатый роман» — ПСС, т. 62, с. 48; жест — наш.', PSS) } }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'yasnaya-polyana-1873': study };
