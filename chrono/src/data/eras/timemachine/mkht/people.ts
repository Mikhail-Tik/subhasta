/* The people of the Art Theatre's new stage (mkht-1902.ts): Savva Morozov as Gorky met him, with a tape measure and in a coat smeared
   with lime; Gorky, who came for calico for a thousand children; Stanislavsky; the joiners, the electricians, the seamstress. Who
   worked by name on that stage the books do not say: they are of the trade, not portraits. Upstairs and in the trap room a figure
   stands `depth: -floor`. */
import type { Doing, Figure, Sourced } from '../../../../types/sandbox';
import type { Provenance } from '../../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
type P2 = [number, number];
const facing = (a: P2, b: P2): number => Math.round((Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI);
const G13 = at('gorky1957', 'с. 13'), G14 = at('gorky1957', 'с. 14'), ST386 = at('stanislavsky1924', 'p. 386'), ST387 = at('stanislavsky1924', 'p. 387');
const TRADE = 'Рабочие сцены в книгах не названы: занятие известно, имя и лицо наши.';

/** Savva on the front of the stage, off the turning floor; his tape measure is a thing of the scene, in his hands */
export const SAVVA: P2 = [2.55, -1.45];
const GORKY: P2 = [3.65, -1.2];

export function peopleOfTheStage(p: { SY: number; TY: number; BENCH: P2; JOIN: P2; LEVER: P2; FLAT: P2; KEYS: P2; SEW: P2; MODEL: P2 }): Figure[] {
  const { SY, TY, BENCH, JOIN, LEVER, FLAT, KEYS, SEW, MODEL } = p;
  const S = (f: Omit<Figure, 'space' | 'depth'>): Figure => ({ ...f, space: 'scena', depth: -SY });
  const joiner = (n: number, a: P2, turn: number, shirt: number, h: number, does: Doing[]): Figure => S({ id: `stolyar-${n}`, dress: 'worker-19c', pose: 'work', at: a, turn, palette: [0x6a5a48, 0x3a3632, shirt], height: h,
    note: once('Столяр.', `«Морозов… досадно говорил столярам: — Разве это работа?» (Горький, с. 13). ${TRADE}`, G13), does });
  return [
    S({ id: 'savva', dress: 'frockcoat-19c', pose: 'stand', at: SAVVA, turn: facing(SAVVA, [1.2, -2.2]), palette: [0x2c2d30, 0x34343a, 0xe8e4da], height: 1.68,
      note: once('Савва Тимофеевич Морозов, фабрикант.', '«Стоя на сцене с рулеткой в руках, в сюртуке, выпачканном известью» (Горький, с. 13). Лицо — по фотографии и словам Горького.', G13),
      does: [{ act: 'read', holds: 'none', for: 13, says: 'Разве это работа?', goal: 'Успеть к открытию. С утра ничего не ел.', note: once('Меряет раму рулеткой и сердится на столяров.', 'Горький, с. 13.', G13) },
        { act: 'talk', for: 12, with: 'gorky', says: 'Сделаем! Четыре тысячи аршин — довольно? А — сластей надо?', mind: 'О Станиславском он скажет сегодня: «Гениальнейший ребенок!»', note: once('Оборачивается к Горькому.', 'Горький, с. 13–14.', G13, G14) }] }),
    S({ id: 'gorky', dress: 'blouse-1880s', pose: 'stand', at: GORKY, turn: facing(GORKY, SAVVA), palette: [0x26282e, 0x24242a, 0x2a2420], height: 1.84,
      note: once('Максим Горький, писатель.', 'Их познакомили здесь, на сцене (Горький, с. 13). Лицо — по портрету Серова 1904 года.', G13),
      does: [{ act: 'talk', for: 12, with: 'savva', goal: 'Просит ситцу на тысячу детей: в Нижнем готовят ёлку для окраин.', note: once('Просит у Морозова ситцу для детей.', 'Горький, с. 13.', G13) }, { act: 'look-out', for: 12, note: ours('Оглядывает новую сцену.', 'Наше допущение; через месяц здесь сыграют его «На дне».', at('mhat1938', 'с. 689–690')) }] }),
    joiner(1, [JOIN[0] - 0.95, JOIN[1] - 0.5], 270, 0xcfc8b8, 1.72, [{ act: 'make', holds: 'hammer', for: 18, note: once('Сколачивает раму.', '«Стук топоров» и крики рабочих — Горький, с. 14.', G14) }, { act: 'listen', for: 8, with: 'savva', mind: 'Хозяин сам с аршином. При таком не схалтуришь.', note: ours('Косится на Морозова.', 'Мысль наша.') }]),
    joiner(2, [JOIN[0] - 0.95, JOIN[1] + 0.85], 270, 0x8a3a30, 1.66, [{ act: 'make', holds: 'hammer', for: 14, note: once('Строгает и подгоняет доску.', 'Горький, с. 13–14.', G13) }, { act: 'argue', for: 9, with: 'stolyar-1', note: ours('Спорит с товарищем, чья рама крива.', 'Наше допущение.') }]),
    S({ id: 'nosit', dress: 'worker-19c', pose: 'walk', at: [8.9, -13.4], path: [[8.9, -6.2]], palette: [0x4a4038, 0x34322f, 0x6e6a62], height: 1.77,
      note: ours('Рабочий сцены.', TRADE, G14), does: [{ act: 'look-out', for: 7, goal: 'Перенести доски от ворот к кругу.', note: ours('Ищет, куда сложить доски.', 'Наше допущение.') }] }),
    S({ id: 'elektrik', dress: 'worker-1917', pose: 'stand', at: [BENCH[0] + 0.86, BENCH[1] - 0.15], turn: 90, palette: [0x34383e, 0x2e3034, 0x34383e], height: 1.7,
      note: once('Электрик у верстака с лаками.', 'Морозов работал рядом с электриками в рабочей одежде и сам варил лаки для ламп (Станиславский, с. 386).', ST386),
      does: [{ act: 'make', for: 18, goal: 'Покрасить лампы к вечерней пробе света.', mind: 'Барин, а в лампах понимает больше инженера.', note: once('Окунает лампу в цветной лак.', 'Станиславский, с. 386: знания Морозова в электричестве удивляли специалистов. Мысль наша.', ST386) }, { act: 'look-out', for: 8, at: [0, -9.6], note: ours('Смотрит, как ляжет цвет на полотно.', 'Наше допущение.') }] }),
    S({ id: 'u-rychaga', dress: 'worker-19c', pose: 'stand', at: [LEVER[0] + 0.1, LEVER[1] + 0.75], turn: 0, palette: [0x3a3632, 0x3a3632, 0xd8d0c0], height: 1.74,
      note: once('Машинист сцены у рычага круга.', `Вращающийся круг с трюмом под ним описан в «Русских ведомостях» (сборник МХТ, с. 689–690). ${TRADE}`, at('mhat1938', 'с. 689–690')),
      does: [{ act: 'wait', for: 16, goal: 'Ждёт команды повернуть круг.', note: ours('Держится за рычаг и ждёт.', 'Наше допущение.') }, { act: 'smoke', holds: 'cigarette', for: 12, note: ours('Закурил украдкой: на сцене нельзя.', 'Наше допущение.') }] }),
    S({ id: 'krasit', dress: 'worker-19c', pose: 'stand', at: [FLAT[0] + 0.35, FLAT[1] + 1.75], turn: 0, palette: [0x9a927e, 0x5a5448, 0xd8d0c0], height: 1.64,
      note: once('Декоратор над полотном.', `Декорации к «Мещанам» и «Власти тьмы» готовили той же осенью. ${TRADE}`, at('mhat1938', 'с. 689–690')), does: [{ act: 'make', for: 20, goal: 'Дописать задник, пока сохнет клей.', note: ours('Красит полотно на козлах.', 'Наше допущение.') }] }),

    /* the hall */
    { id: 'stanislavsky', space: 'zal', dress: 'suit-1917', pose: 'stand', at: [0.05, 9.4], turn: 0, palette: [0x33353c, 0x2c2e34, 0xeeeae0], height: 1.88,
      note: once('Константин Сергеевич Станиславский.', 'В 33 года у него «была совершенно седая голова, но толстые черные усы и густые черные брови» (Немирович-Данченко, с. 83). Что он стоял в зале именно в этот вечер, — наше допущение.', at('nemirovich1936', 'с. 83')),
      does: [{ act: 'shout', for: 11, says: 'Синее! Дайте синее!', goal: 'Найти такой свет, чтобы сцена задышала.', note: ours('Кричит на сцену.', 'Слова наши; о пробах света — его книга, с. 386.', ST386) }, { act: 'look-out', for: 13, at: [0, -2], mind: 'Морозов сам лазит по лестницам и вешает драпировки. Трогательно видеть.', note: once('Смотрит, как ложится свет.', 'О Морозове — его собственные слова (с. 387).', ST387) }] },
    ...([[8.75, 12.2, 90, 1.71, 0x5a5248], [-8.8, 6.3, 270, 1.67, 0x44403a]] as const).map(([x, z, turn, h, c], i): Figure => ({ id: `kresla-${i + 1}`, space: 'zal', dress: 'worker-19c', pose: 'stand', at: [x, z], turn, palette: [c, 0x34322f, 0xcfc8b8], height: h,
      note: ours('Рабочий ставит кресла.', `Зал обновляли к открытию (сборник МХТ, с. 689). ${TRADE}`, at('mhat1938', 'с. 689')), does: [{ act: 'mend', holds: 'hammer', for: 17, goal: 'Закрепить ряд до субботы.', note: ours('Закрепляет крайнее кресло.', 'Наше допущение.') }, { act: 'rise', for: 6, note: ours('Разгибает спину.', 'Наше допущение.') }] })),
    /* the trap room */
    { id: 'u-pulta', space: 'tryum', dress: 'suit-1917', pose: 'sit', at: [KEYS[0], KEYS[1] - 1.33], turn: 180, depth: -TY, palette: [0x3a3c40, 0x2c2e32, 0xd8d4c8], height: 1.7,
      note: once('Осветитель у электрической клавиатуры.', `Клавиатуру света в трюме описали «Русские ведомости» (сборник МХТ, с. 690). ${TRADE}`, at('mhat1938', 'с. 690')),
      does: [{ act: 'type', for: 16, goal: 'Погасить зал и зажечь рассвет одним движением.', note: once('Пробует клавиши света.', 'Сборник МХТ, с. 690.', at('mhat1938', 'с. 690')) }, { act: 'listen', for: 9, note: ours('Прислушивается к крикам из зала.', 'Наше допущение.') }] },
    /* the foyer */
    { id: 'shveya', space: 'foyer', dress: 'dress-1917', pose: 'sit', at: [SEW[0] - 0.4, SEW[1] + 0.82], turn: 0, palette: [0x4a4a55, 0xe0dcd2, 0x6e6a62], height: 1.6, wears: { hat: 'bare' },
      note: once('Швея.', `Чайка на занавесе — знак театра после пьесы Чехова (Станиславский, с. 388). ${TRADE}`, at('stanislavsky1924', 'p. 388')),
      does: [{ act: 'sew', holds: 'needle', for: 22, goal: 'Дошить чайку на занавес.', mind: 'Говорят, птица эта из пьесы, где всех жалко.', note: ours('Пришивает чайку.', 'Мысль и жест наши.') }] },
    { id: 'uchenik', space: 'foyer', dress: 'suit-1917', pose: 'stand', at: [MODEL[0] - 0.95, MODEL[1] + 0.25], turn: facing([MODEL[0] - 0.95, MODEL[1] + 0.25], [MODEL[0], MODEL[1] - 0.05]), palette: [0x4a4038, 0x3a3632, 0xe8e4da], height: 1.62,
      note: ours('Ученик школы при театре.', 'Школа при театре была; этот юноша наш.', at('mhat1938', 'с. 689–690')), does: [{ act: 'look-out', for: 17, at: [MODEL[0], MODEL[1]], mind: 'Вот бы хоть слугу дали сыграть.', note: ours('Крутит пальцем маленький круг.', 'Наше допущение.') }] },
  ];
}
