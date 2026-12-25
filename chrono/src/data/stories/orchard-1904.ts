/* data/stories/orchard-1904.ts — the small story of the first night of «The Cherry Orchard», 17 (30) January 1904, after the third act (BOARD H-45; core/stories.ts lays it on the figures of
   cherry-orchard-1904.ts, whose doings and sources it uses: the pages were read by the lane of the Morozov scenes, data/research/v94/premiere-1904.md).

   Kachalov (pp. 422–423): at the words «Дорогой, многоуважаемый…» Chekhov whispered to the players about him «Шкаф» — Gaev's speech to the bookcase of the first act; they could hardly keep from
   laughing; the hall cried «Сядьте!», he made calming signs and went on standing. Which of the speakers began so nobody names, and the story does not either. That the hall rose is ours. */
import type { Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const K = (pages: string) => at('tikhonov1986', `с. ${pages}, Качалов`), VISH = at('vishnevsky1928', 'с. 92');
const HERE = 'Место, порядок и жест — наши.';
const stifle = (t: number, text: string) => ({ t, does: { act: 'stifle' as const, with: 'chekhov', note: once(text, `Качалов, с. 422: стоявшие рядом актёры еле удержались, чтобы не фыркнуть. ${HERE}`, K('422')) } });
const claps = (t: number, who: string) => ({ t, does: { act: 'applaud' as const, at: [2.3, -1.32] as [number, number], note: ours(who, `Зал аплодировал восторженно (Вишневский, с. 92). ${HERE}`, VISH) } });

export const orchard: Tales = { stories: [
  { id: 'shkaf', round: 148,
    tells: once('Очередную речь начинают словами «Дорогой, многоуважаемый…». Чехов шепчет актёрам: «Шкаф». Так Гаев в первом акте говорит с книжным шкафом. Актёры еле держатся, а зал просит больного автора сесть.', `Качалов, с. 422—423. Кто из ораторов так начал, он не называет. ${HERE}`, K('422—423')),
    all: [{ space: 'zal', from: 92, to: 134, low: 'up', act: 'applaud', note: ours('Зал встал и аплодирует.', 'Аплодисменты были восторженные (Вишневский, с. 92); что зал встал — наше допущение.', VISH) }],
    cast: {
      chekhov: { steps: [
        { t: 0, does: 1 },
        { t: 20, face: 'kachalov', does: { act: 'talk', with: 'kachalov', says: '«Шкаф».', note: once('Тихонько шепчет стоящим рядом актёрам.', 'Качалов, с. 422.', K('422')) } },
        { t: 32, face: 'veselovsky', does: 1 },
        { t: 62, face: [0, 6], does: 2 },
        { t: 82, face: 'veselovsky', does: 1 },
        { t: 96, face: [0, 6], does: { act: 'nod', note: ours('Молча кланяется залу.', HERE, K('423')) } },
        { t: 122, face: 'veselovsky', does: 1 }] },
      veselovsky: { steps: [{ t: 0, does: 0 }, { t: 88, does: 1 }, { t: 98, does: { act: 'wait', holds: 'none', note: ours('Дочитал и ждёт, пока стихнет зал.', HERE, at('izmailov1916', 'с. 504')) } }, { t: 136, does: 0 }] },
      kachalov: { steps: [{ t: 0, does: 0 }, stifle(23, 'Еле удерживается, чтобы не фыркнуть.'), { t: 48, does: 0 }, { t: 92, does: 1 }, { t: 134, does: 0 }] },
      leonidov: { steps: [{ t: 0, does: 0 }, stifle(27, 'Прикрыл рот рукой.'), { t: 46, does: 0 }, { t: 94, does: 1 }, { t: 134, does: 0 }] },
      khalyutina: { steps: [{ t: 0, does: 1 }, { t: 93, does: 0 }, { t: 134, does: 1 }] },
      lilina: { steps: [{ t: 0, does: 1 }, { t: 92, does: 0 }, { t: 135, does: 1 }] },
      studentka: { steps: [{ t: 0, does: 1 }, { t: 54, does: 0 }, claps(92, 'Аплодирует.'), { t: 134, does: 1 }] },
      gimnazistka: { steps: [{ t: 0, does: 1 }, { t: 58, does: 0 }, claps(94, 'Аплодирует.'), { t: 136, does: 1 }] },
      student: { steps: [{ t: 0, does: 1 }, { t: 91, does: 0 }, { t: 135, does: 1 }] },
      dama: { steps: [{ t: 0, does: 1 }, { t: 93, does: 0 }, { t: 133, does: 1 }] },
    } },
  { id: 'wings', round: 76,
    tells: once('За кулисами Горький сердится: больного человека держат на ногах.', `Слова Горького Качалов слышал чуть позже, в уборной (с. 423). ${HERE}`, K('423')),
    cast: {
      gorky: { steps: [{ t: 0, does: 1 }, { t: 18, face: 'miroljubov', does: 0 }, { t: 46, face: [2.3, -1.32], does: 1 }] },
      miroljubov: { steps: [{ t: 0, does: { act: 'look-out', at: [2.3, -1.32], note: ours('Смотрит на сцену.', HERE, K('423')) } }, { t: 20, face: 'gorky', does: 0 }, { t: 50, face: [2.3, -1.32], does: { act: 'look-out', at: [2.3, -1.32], note: ours('Смотрит на сцену.', HERE, K('423')) } }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'cherry-orchard-1904': orchard };
