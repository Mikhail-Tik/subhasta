/* The people of Nikolskoye (nikolskoe-1885.ts, two days): who stood there by the sources, what each is busy with, what is on their mind.
   Named by the sources and put here: the watchmen with their clappers, the peat men set at the doors, the weavers in groups (Nevsky, p. 204);
   Volkov, Shelukhin, the governor Sudienko, the infantry and the Cossacks (p. 205–206). Moiseenko and Volkov have the faces of their own
   photographs of 1885 (likeness.ts). A place, a coat, a gesture nobody wrote down is ours and says so.
   A figure upstairs stands `depth: -floor` over the scene's zero, as in every scene. */
import type { Doing, Figure, Sourced, Wears } from '../../../../types/sandbox';
import type { Provenance } from '../../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
type P2 = [number, number]; type C3 = [number, number, number];
/** the turn of one at `a` who faces `b` */
const facing = (a: P2, b: P2): number => Math.round((Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI);

const N204 = at('nevsky1924', 'с. 204'), N205 = at('nevsky1924', 'с. 205'), N206 = at('nevsky1924', 'с. 206'), N201 = at('nevsky1924', 'с. 201', 'S'), B7 = at('barricades1927', 'с. 7');
const FL = 4.6;
const CLOTHES = 'Одежда наша: рубаха, сапоги и платок — обычные для фабричных тех лет, снимка этого цеха мы не нашли.';

/* cloths: calico shirts, wool, sheepskin */
const RED = 0x8a3a30, INDIGO = 0x35445e, GREY = 0x6e6a62, BROWN = 0x4a3a2e, DARK = 0x2c2b2a, SHEEP = 0x8c6b48, TAN = 0x75573a, OCHRE = 0xa07c42, LINEN = 0xcfc8b8, GREEN = 0x4b5753, PLUM = 0x4a3540;
const weaver = (shirt: number, trousers = 0x34322f): { dress: Figure['dress']; palette: C3 } => ({ dress: 'blouse-1880s', palette: [shirt, trousers, 0x3a3028] });
const weaveress = (gown: number, scarf: number): { dress: Figure['dress']; palette: C3 } => ({ dress: 'dress-1917', palette: [gown, 0xcfc4ae, scarf] });
const tulup = (o: Wears = {}): Wears => ({ coat: 'tulup', color: SHEEP, hat: 'furcap', hands: 'mittens', feet: 'valenki', ...o });
const coat = (color: number, o: Wears = {}): Wears => ({ coat: 'poddyovka', color, hat: 'cap', ...o });
const salop = (color: number, scarf: number, o: Wears = {}): Wears => ({ coat: 'salop', color, hat: 'shawl', hatColor: scarf, ...o });

/* ———— the barrack, both days ———— */
/** the family's room: KD the axis of its door and table, KX the room's west wall */
const family = (KD: number, KX0: number, strike: boolean): Figure[] => [
  { id: 'mat', space: 'kamorka', ...weaveress(INDIGO, RED), pose: 'stand', at: [KD + 0.98, 23.32], turn: facing([KD + 0.98, 23.32], [KD + 0.3, 24.4]), height: 1.6,
    note: once('Мать семьи, мотальщица.', 'В комнату в 58 кубометров помещали по три семьи; самовары у каждой свои (сборник 1927 г., с. 7). Кто жил в этой, не записано: семья наша.', B7),
    does: strike ? [{ act: 'wait', for: 16, mind: 'Мука кончается, а лавка закрыта.', note: ours('Слушает, что делается во дворе.', 'Наше допущение; про харчи — в требованиях рабочих (Невский, с. 206).', N206) }, { act: 'cross-self', note: ours('Крестится на тёмный угол.', 'Наше допущение.') }]
      : [{ act: 'make', for: 16, goal: 'Напоить всех чаем: до работы меньше часа.', note: once('Хлопочет у самовара.', 'Кипятка в казармах не было, а от свистка до работы час (сборник 1927 г., с. 7).', B7) }, { act: 'listen', for: 9, with: 'otets', mind: 'Сказали: сегодня праздник. Какой же праздник, коли свисток?', note: ours('Слушает мужа.', 'О стачке договорились накануне, 6 января (Невский, с. 204); разговор наш.', N204) }] },
  { id: 'otets', space: 'kamorka', ...weaver(RED), pose: 'sit', at: [KD - 0.2, 23.72], turn: 180, depth: 0.02, height: 1.72,
    note: once('Ткач, отец семьи.', 'Ткачи жили в казармах семьями (сборник 1927 г., с. 7); сам он собирательный.', B7),
    does: strike ? [{ act: 'count', holds: 'coins', for: 15, mind: 'За декабрь хозяин ещё не заплатил.', note: once('Пересчитывает последние медяки.', 'Требование отдать декабрьский заработок — Невский, с. 206; счёт наш.', N206) }, { act: 'sit-idle', for: 12, note: ours('Сидит, опустив руки.', 'Наше допущение: фабрика стоит пятый день.') }]
      : [{ act: 'drink', holds: 'cup', for: 15, goal: 'К шести надо стоять у станка.', note: once('Пьёт чай перед сменой.', 'Чай перед работой пили в каморке, в цех его нести запрещали (сборник 1927 г., с. 7).', B7) }, { act: 'eat', holds: 'bread', for: 12, mind: 'Вчера в трактире на «Песках» решили: сегодня бросаем.', note: once('Ест хлеб.', 'Собрание 6 января в трактире на «Песках» — Невский, с. 204; был ли он там, не знаем.', N204) }] },
  { id: 'babushka', space: 'kamorka', ...weaveress(0x3a3436, GREY), pose: 'sit', at: [KX0 + 1.12, 22.05], turn: 270, height: 1.54,
    note: ours('Бабушка второй семьи.', 'Наше допущение: в комнате жили по 11–12 человек, старые и малые (сборник 1927 г., с. 7).', B7),
    does: [{ act: 'sew', holds: 'needle', for: 22, goal: strike ? 'Чинит внуку рубаху: новую купить не на что.' : 'Чинит рубаху, пока горит лампа.', note: ours('Чинит рубаху.', 'Наше допущение; лампа почти в каждой каморке — сборник 1890 г., с. 63.', at('borisov1890', 'с. 63')) }, { act: 'doze', for: 14, note: ours('Задремала над шитьём.', 'Наше допущение.') }] },
];

/* ———— 7 (19) January, ten minutes to six ———— */
export function peopleOf7January(KD: number, KX0: number, looms: readonly number[]): Figure[] {
  const [ , , , , , , , , E1 = 2.7, E2 = 4.9] = looms;
  const hall = (f: Omit<Figure, 'space' | 'depth'>): Figure => ({ ...f, space: 'tkatskaya', depth: -FL });
  return [
    ...family(KD, KX0, false),
    { id: 'storozh', space: 'kazarma', dress: 'peasant-19c', pose: 'walk', at: [-20.5, 19.0], path: [[-10.2, 19.0]], palette: [BROWN, 0x3a3632, RED], height: 1.7, wears: { coat: 'tulup', color: TAN, hat: 'cap', feet: 'valenki', sash: 0x5a4632 },
      note: once('Ночной сторож казармы.', 'Сторожа с колотушками будили рабочих в пять утра: Невский, с. 204; сборник 1927 г., с. 7. Облик наш.', N204, B7),
      does: [{ act: 'shout', for: 7, says: 'Денные или сменные, вставайте на работу!', note: once('Кричит на весь коридор.', 'Слова крика — сборник 1927 г., с. 7.', B7) }, { act: 'knock', for: 9, note: once('Стучит в двери: кто ещё спит?', 'Колотушка — Невский, с. 204; стук в двери — наш.', N204) }] },
    { id: 'tkachikha-platok', space: 'kazarma', ...weaveress(GREEN, OCHRE), pose: 'stand', at: [-14.75, 19.98], turn: facing([-14.75, 19.98], [-7, 19.5]), height: 1.58, wears: salop(0x4a4038, OCHRE),
      note: once('Ткачиха собралась на смену.', 'Про хлеб под платком и запрет на чай — сборник 1927 г., с. 7; сама она собирательная.', B7),
      does: [{ act: 'dress', for: 13, goal: 'Дойти до станка раньше штрафа: за опоздание пишут прогул.', note: once('Прячет под платок ломоть хлеба.', 'Хлеб носили тайком, чай в цех не пускали вовсе (сборник 1927 г., с. 7).', B7) }, { act: 'listen', for: 8, with: 'storozh', note: ours('Оглядывается на сторожа.', 'Наше допущение.') }] },
    /* the yard: the peat men set before the doors, the weavers they urge in */
    ...([[-2.55, 0.55, TAN, 'furcap'], [-1.35, 0.95, SHEEP, 'cap'], [1.4, 0.95, 0x5c4532, 'furcap'], [2.6, 0.5, SHEEP, 'lamb'], [3.9, 0.15, 0x86694c, 'furcap']] as const).map(([x, z, c, hat], i): Figure => ({
      id: `torfyanik-${i + 1}`, space: 'dvor', dress: 'peasant-19c', pose: 'stand', at: [x, z], turn: 180 + (2 - i) * 9, palette: [0xb8a888, 0x4a4238, 0x7a3a2a], height: 1.64 + ((i * 7) % 5) * 0.035, wears: tulup({ color: c, hat, sash: [0x7a3a2a, 0x3a3a44, 0x5e4736][i % 3]! }),
      note: once('Рабочий-торфяник в цепи у дверей.', 'Директор Дианов велел расставить торфяников у ткацкого корпуса, чтобы ткачи не останавливались во дворе (Невский, с. 204). Полушубки и валенки наши.', N204),
      does: ([
        [{ act: 'warm', for: 14, mind: 'Свои против своих. Нам за это не прибавят.', note: ours('Греет руки дыханием.', 'Мысль и жест наши: что думали торфяники, никто не записал.') }, { act: 'look-out', for: 10, note: once('Смотрит, не встал ли кто во дворе.', 'Невский, с. 204.', N204) }],
        [{ act: 'point', for: 10, at: [0, -1.9], says: 'Проходи, не стой!', note: once('Показывает на дверь: проходить.', 'Останавливаться не давали (Невский, с. 204); слова наши.', N204) }, { act: 'wait', for: 12, note: ours('Переминается на снегу.', 'Наше допущение.') }],
        [{ act: 'talk', for: 15, with: 'torfyanik-4', note: ours('Тихо говорит с соседом.', 'Наше допущение.') }, { act: 'look-out', for: 9, note: once('Следит за двором.', 'Невский, с. 204.', N204) }],
        [{ act: 'listen', for: 15, with: 'torfyanik-3', note: ours('Слушает соседа.', 'Наше допущение.') }, { act: 'warm', for: 9, note: ours('Прячет руки от мороза.', 'Наше допущение.') }],
        [{ act: 'smoke', holds: 'pipe', for: 18, goal: 'Днём ему снова возить торф к котлам.', note: ours('Курит в кулак.', 'Наше допущение; торфом топили котлы (сборник 1890 г., с. 53).', at('borisov1890', 'с. 53')) }, { act: 'look-out', for: 8, note: once('Поглядывает на ворота.', 'Невский, с. 204.', N204) }],
      ] as Doing[][])[i]!,
    })),
    { id: 'tkach-idet', space: 'dvor', ...weaver(INDIGO), pose: 'walk', at: [-4.6, 18.6], path: [[-1.0, 9.0], [-0.1, 2.6]], height: 1.74, wears: coat(DARK),
      note: once('Ткач идёт на смену.', 'Собраться хотели во дворе, но торфяники не дали встать (Невский, с. 204); сам он собирательный.', N204),
      does: [{ act: 'look-out', for: 8, goal: 'Думал остановиться во дворе, со всеми. Не дают.', note: once('Ищет глазами своих.', 'План начать прямо во дворе — Невский, с. 204.', N204) }] },
    { id: 'tkachikhi-1', space: 'dvor', ...weaveress(PLUM, LINEN), pose: 'stand', at: [-5.5, 6.7], turn: facing([-5.5, 6.7], [-4.7, 6.3]), height: 1.62, wears: salop(0x3a3a44, LINEN, { feet: 'valenki' }),
      note: once('Ткачиха.', `Ткачихи — в толпе с первой минуты (Невский, с. 204). ${CLOTHES}`, N204), does: [{ act: 'talk', for: 13, with: 'tkachikhi-2', mind: 'Муж велел: как крикнут, газ гаси и выходи.', note: ours('Шепчет подруге.', 'Слова наши; о газе условились заранее (Невский, с. 204).', N204) }, { act: 'look-out', for: 8, at: [0, 0], note: ours('Косится на цепь у дверей.', 'Наше допущение.') }] },
    { id: 'tkachikhi-2', space: 'dvor', ...weaveress(0x55543f, RED), pose: 'stand', at: [-4.7, 6.2], turn: facing([-4.7, 6.2], [-5.5, 6.7]), height: 1.57, wears: salop(0x5a4632, RED, { feet: 'valenki' }),
      note: once('Ткачиха.', `Невский, с. 204. ${CLOTHES}`, N204), does: [{ act: 'listen', for: 13, with: 'tkachikhi-1', note: ours('Слушает и кивает.', 'Наше допущение.') }, { act: 'warm', for: 9, note: ours('Греет руки в рукавах.', 'Наше допущение.') }] },
    /* the food shop */
    { id: 'zakharov', space: 'lavka', dress: 'worker-19c', pose: 'stand', at: [13.6, 20.55], turn: 90, palette: [0x3a3430, 0x34302c, LINEN], height: 1.71, wears: { hat: 'bare' },
      note: once('Приказчик лавки.', 'По имени известен один: Иван Захаров, приказчик розничной лавки. Днём, когда лавку громили, он защищал хозяйское добро и умер от ран (Невский, с. 204–205). Портрета нет; он ли стоял здесь утром, не знаем.', at('nevsky1924', 'с. 204–205')),
      does: [{ act: 'write', holds: 'pen', for: 15, goal: 'Вписывает долг: вычтут из получки.', note: once('Пишет взятое в книгу.', 'Харчи брали в долг, на счёт ставили клеймо «деньги получены сполна» (Невский, с. 206).', N206) }, { act: 'count', holds: 'coins', for: 10, note: once('Считает марки.', 'Марки — сборник 1927 г., с. 6–7.', at('barricades1927', 'с. 6–7')) }] },
    { id: 'pokupatelnitsa', space: 'lavka', ...weaveress(GREY, INDIGO), pose: 'stand', at: [12.05, 20.5], turn: 270, height: 1.6, wears: salop(0x4b5753, INDIGO, { feet: 'valenki' }),
      note: once('Жена рабочего берёт муку в долг.', 'Лавка принимала хозяйские марки (сборник 1927 г., с. 6–7); она собирательная.', at('barricades1927', 'с. 6–7')),
      does: [{ act: 'buy', holds: 'coins', for: 13, mind: 'Просила фунт мяса. Дают селёдку: на мясо уже перебор.', note: once('Отдаёт харчевый листок вместо денег.', 'Губернатор Судиенко писал министру: рабочий «получает, например, селедку вместо фунта мяса, так как на последний денег у него не хватает» (Невский, с. 201).', N201) }, { act: 'wait', for: 10, note: ours('Ждёт, пока отвесят.', 'Наше допущение.') }] },
    /* the weaving hall: groups that whisper, one near the gas, those at their looms, the overseer at the desk */
    hall({ id: 'moiseenko', ...weaver(0x4a4a55), pose: 'stand', at: [-0.95, -11.35], turn: facing([-0.95, -11.35], [-0.1, -11.7]), height: 1.7,
      note: once('Пётр Моисеенко, ткач.', 'За три месяца до стачки он перешёл на эту мануфактуру (Невский, с. 204). Стоял ли он в эту минуту в этом зале, источник не говорит: место наше.', N204),
      does: [{ act: 'talk', for: 16, with: 'ivanov', says: 'Безобразий не делать, не грабить.', goal: 'Остановить работу, «чтобы явилось начальство».', note: once('Повторяет товарищам вчерашний уговор.', 'Слова сказаны 6 января в трактире на «Песках» (Невский, с. 204).', N204) }, { act: 'look-out', for: 9, at: [0, -23], mind: 'Шесть часов. Пора.', note: ours('Смотрит на конторку: заметили?', 'Наше допущение.') }] }),
    hall({ id: 'ivanov', ...weaver(LINEN), pose: 'stand', at: [-0.12, -11.75], turn: facing([-0.12, -11.75], [-0.95, -11.35]), height: 1.76,
      note: once('Лука Иванов, ткач, товарищ Моисеенко по сибирской ссылке.', 'Он помогал готовить стачку (Невский, с. 203–204). Портрета нет; место наше.', at('nevsky1924', 'с. 203–204')),
      does: [{ act: 'listen', for: 16, with: 'moiseenko', note: ours('Слушает, глядя в пол.', 'Наше допущение.') }, { act: 'argue', for: 10, with: 'moiseenko', note: ours('Спорит шёпотом.', 'Наше допущение.') }] }),
    hall({ id: 'ekaterina', ...weaveress(INDIGO, LINEN), pose: 'stand', at: [-0.4, -10.85], turn: facing([-0.4, -10.85], [-0.6, -11.5]), height: 1.61,
      note: once('Екатерина Сергеевна, ткачиха, жена Моисеенко.', 'Она работала на той же мануфактуре (Невский, с. 204). Портрета нет; место наше.', N204),
      does: [{ act: 'listen', for: 15, with: 'moiseenko', mind: 'Один раз его уже увозили в Сибирь.', note: once('Слушает мужа.', 'Ссылка в Енисейскую губернию и амнистия 1883 года — Невский, с. 203; мысль наша.', at('nevsky1924', 'с. 203')) }, { act: 'look-out', for: 9, note: ours('Следит за проходом.', 'Наше допущение.') }] }),
    hall({ id: 'u-gaza', ...weaveress(RED, OCHRE), pose: 'stand', at: [0.62, -10.62], turn: 270, height: 1.63,
      note: once('Ткачиха у газового рожка.', '«Бабы, выходите вон, гасите газ» (Невский, с. 204). Кто первая повернула кран, не записано.', N204),
      does: [{ act: 'wait', for: 12, goal: 'Ждёт крика, чтобы повернуть кран.', mind: 'Погашу — и назад дороги нет.', note: once('Стоит у рожка и ждёт.', 'Газ погасили по крику в шесть (Невский, с. 204); мысль наша.', N204) }, { act: 'look-out', for: 9, at: [0, -23], note: ours('Оглядывается на конторку.', 'Наше допущение.') }] }),
    ...([[E1, -12.5, 0, INDIGO, true], [E2, -13.3, 180, GREY, false], [-E1, -12.5, 0, PLUM, true], [-E2, -13.3, 180, RED, false], [E1 + 0.4, -7.95, 180, 0x7d6d57, true], [-E2, -8.65, 0, LINEN, false], [E2, -17.1, 180, GREEN, true], [-E1, -17.9, 0, 0x6a5a48, false]] as const).map(([x, z, turn, c, woman], i): Figure => hall({
      id: `u-stanka-${i + 1}`, ...(woman ? weaveress(c, [LINEN, RED, OCHRE, GREY][i % 4]!) : weaver(c)), pose: 'work', at: [x, z], turn, height: woman ? 1.57 + (i % 3) * 0.03 : 1.68 + (i % 3) * 0.04,
      note: once(woman ? 'Ткачиха у пары станков.' : 'Ткач у пары станков.', `Ткачи и ткачихи этого зала — Невский, с. 204; каждый смотрел за двумя станками (так Моисеенко описывает и свою петербургскую работу, с. 203). ${CLOTHES}`, at('nevsky1924', 'с. 203–204')),
      does: [{ act: 'make', for: 20 + i, goal: ['Доткать кусок без брака: за брак штраф.', 'Не проглядеть обрыв нити.', 'Дождаться шести часов.', 'Не смотреть на соседей: мастер рядом.'][i % 4]!, note: once('Связывает оборванную нить.', 'Штрафы «за плохую работу» — Невский, с. 205; движение наше.', N205) }, { act: 'listen', for: 8, note: ours('Прислушивается сквозь гул: не крикнули?', 'Наше допущение.') }],
    })),
    hall({ id: 'master', dress: 'frockcoat-19c', pose: 'stand', at: [0.95, -22.75], turn: 180, palette: [0x2a2a2c, 0x34322f, 0xd8d0c0], height: 1.73,
      note: once('Подмастерье у конторки, один на семьдесят станков.', 'Число подмастерьев — в записке губернатора: раньше один на пятьдесят станков, теперь на семьдесят (Невский, с. 201). Имени не знаем.', N201),
      does: [{ act: 'write', holds: 'pen', for: 16, goal: 'Записать всех: хозяину из Москвы штрафов всё мало.', note: once('Пишет штраф в книгу.', 'О книге штрафов и о том, что распоряжения шли из Москвы, рассказал на суде мастер Шорин (Невский, с. 201).', N201) }, { act: 'look-out', for: 12, at: [0, -11], mind: 'Что это они сбились в кучу?', note: ours('Поднял голову: ткачи стоят группами.', 'Группы — Невский, с. 204; его взгляд наш.', N204) }] }),
  ];
}

/* ———— 11 (23) January, morning: the governor and the crowd ———— */
const GOV: P2 = [0.7, 2.1], VOLKOV: P2 = [0.55, 4.5];
/** where the reader stands, and the lanes kept clear through the crowd */
const EYE: P2 = [-3.6, 8.9];
const lot = (x: number): number => { const s = Math.sin(x * 12.9898) * 43758.5453; return s - Math.floor(s); };
const soldier = (n: number, a: P2, turn: number): Figure => ({ id: `soldat-${n}`, space: 'dvor', dress: 'greatcoat-1917', pose: 'stand', at: a, turn, palette: [0x68645a, 0x3a3a36, 0x3a2a22], height: 1.67 + (n % 4) * 0.03, wears: { hat: 'lamb', hatColor: 0x1c1a19 },
  note: once('Солдат Великолуцкого полка.', 'Два батальона полка пришли с губернатором (Невский, с. 205). Серая шинель и барашковая шапка — по обычной форме тех лет, снимка полка мы не нашли.', N205),
  does: [{ act: 'stand-guard', holds: 'rifle', ...(n === 3 ? { mind: 'Дома такие же лица.' } : {}), note: once('Стоит в цепи с ружьём у ноги.', 'Войска окружили говоривших (Невский, с. 206); места солдат наши.', N206) }] });
/** the crowd behind those of the front rows: [x, z, turn] */
export const CROWD11: [number, number, number][] = (() => {
  const out: [number, number, number][] = [];
  for (let r = 0; r < 14; r++) for (let i = 0; i < 26; i++) {
    const x = -15.5 + i * 1.18 + (r % 2) * 0.55 + (lot(r * 31 + i) - 0.5) * 0.5, z = 8.2 + r * 0.98 + Math.abs(x) * 0.1 + (lot(r * 17 + i * 3.1) - 0.5) * 0.45;
    if (z > 12.6 && (x < -4.6 || x > 6.4)) continue;                         // the barrack and the shop
    if (Math.abs(x + 9.5) < 0.6 && Math.abs(z - 8.5) < 0.6 || Math.abs(x + 3.9) < 0.6 && z > 25) continue;   // the lamp posts
    if (z > 21.5 || lot(r * 7.3 + i * 1.9) < 0.14) continue;
    if (Math.hypot(x - EYE[0], z - EYE[1]) < 1.5) continue;
    if (Math.abs(x + 4.1 - 0.02 * (z - 9)) < 0.62) continue;                 // a way through to the barrack's door
    out.push([Math.round(x * 100) / 100, Math.round(z * 100) / 100, Math.round(facing([x, z], GOV) + (lot(i * 2.2 + r) - 0.5) * 26)]);
  }
  return out;
})();

export function peopleOf11January(KD: number, KX0: number): Figure[] {
  const D = (f: Omit<Figure, 'space'>): Figure => ({ ...f, space: 'dvor' });
  return [
    ...family(KD, KX0, true),
    D({ id: 'volkov', ...weaver(0x4a4a55), pose: 'stand', at: VOLKOV, turn: facing(VOLKOV, GOV), height: 1.74, wears: { coat: 'poddyovka', color: 0x3a342e, hat: 'bare' },
      note: once('Василий Волков, ткач: говорит от имени восьми тысяч.', 'Его слова и поступок — Невский, с. 205–206. Лицо — по его тюремной фотографии 1885 года.', at('nevsky1924', 'с. 205–206'), at('barricades1927', 'с. 10')),
      does: [{ act: 'argue', for: 14, with: 'gubernator', says: 'Как здесь говорить, здесь все капиталисты, позовите моих людей; где правила?', goal: 'Отдать требования и заставить прочесть их при всех.', note: once('Говорит с губернатором.', 'Слова Волкова — Невский, с. 206.', N206) },
        { act: 'shout', for: 9, says: 'Что же, господа, один за всех или все за одного?', note: once('Оборачивается к толпе и кричит.', 'Невский, с. 206.', N206) }] }),
    D({ id: 'shelukhin', ...weaver(RED), pose: 'stand', at: [-0.75, 4.75], turn: facing([-0.75, 4.75], [0.5, 2.6]), height: 1.69, wears: coat(DARK, { hat: 'bare' }),
      note: once('Шелухин, ткач: у него тетрадь с требованиями.', 'Волков взял тетрадь у Шелухина и отдал губернатору (Невский, с. 206). Имени и портрета источник не даёт.', N206),
      does: [{ act: 'read', holds: 'none', mind: 'Здесь всё, о чём просим. Лишь бы прочёл.', note: once('Держит раскрытую тетрадь.', 'Невский, с. 206; мысль наша.', N206) }] }),
    D({ id: 'gubernator', dress: 'frockcoat-19c', pose: 'stand', at: GOV, turn: facing(GOV, VOLKOV), palette: [0x20232a, 0x24262c, 0xb8a060], height: 1.77, wears: { coat: 'overcoat', color: 0x3c3e44, fur: 0x5a4a3a, hat: 'peakcap', hatColor: 0x20232a, hands: 'gloves' },
      note: once('Судиенко, губернатор Владимирский.', 'Пришёл с войсками и вызвал из Москвы хозяина (Невский, с. 205). Портрета мы не нашли: лицо и шинель наши.', N205),
      does: [{ act: 'listen', for: 13, with: 'volkov', goal: 'Вернуть всех к станкам на прежних условиях.', mind: 'Ни одной расчётной книжки без вычетов: сам просмотрел.', note: once('Слушает и не соглашается.', 'Утром 11 января он предлагал старые условия (Невский, с. 206). А в секретной записке министру признал: «Из массы рассмотренных мною расчетных книжек не встретилось ни одной, где бы не значилось вычетов» (с. 201).', N206, N201) }, { act: 'point', for: 8, at: [0, -1.9], says: 'Разберём в спокойной обстановке.', note: once('Зовёт Волкова и Шелухина за собой.', 'Он позвал их «в спокойную обстановку» (Невский, с. 206).', N206) }] }),
    D({ id: 'ofitser-1', dress: 'greatcoat-1917', pose: 'stand', at: [2.35, 1.5], turn: facing([2.35, 1.5], VOLKOV), palette: [0x55565a, 0x24262c, 0x9a8450], height: 1.8, wears: { hat: 'lamb', hatColor: 0x2a2826, hands: 'gloves' },
      note: once('Офицер.', 'Войска пришли с губернатором (Невский, с. 205); имени этого офицера не знаем.', N205), does: [{ act: 'look-out', for: 14, at: [0, 9], mind: 'Их тысячи. Нас два батальона.', note: ours('Оглядывает толпу.', 'Мысль наша; числа — Невский, с. 204–205.', at('nevsky1924', 'с. 204–205')) }, { act: 'talk', for: 8, with: 'gubernator', note: ours('Наклоняется к губернатору.', 'Наше допущение.') }] }),
    D({ id: 'chinovnik', dress: 'frockcoat-19c', pose: 'stand', at: [-0.95, 1.45], turn: facing([-0.95, 1.45], VOLKOV), palette: [0x24262c, 0x2a2c30, 0xd8d0c0], height: 1.7, wears: { coat: 'overcoat', color: 0x2c2b2a, fur: 0x2a201c, hat: 'lamb', hands: 'gloves' },
      note: ours('Чиновник при губернаторе.', 'Наше допущение: свита в источнике не описана.'), does: [{ act: 'write', holds: 'pen', for: 18, goal: 'Записывает имена.', note: ours('Записывает, кто говорит.', 'В тот же день взяли пятьдесят одного человека (Невский, с. 206); как составляли список, не сказано.', N206) }] }),
    /* the cordon: two wings facing the crowd, a file by the door */
    ...([[-9.6, 4.6], [-8.2, 4.1], [-6.8, 3.7], [-5.4, 3.3], [-4.0, 3.0], [5.0, 3.0], [6.4, 3.3], [7.8, 3.7], [9.2, 4.1], [10.6, 4.6]] as const).map(([x, z], i) => soldier(i + 1, [x, z], facing([x, z], [x * 0.7, 12]))),
    soldier(11, [-1.55, -0.95], 180), soldier(12, [1.45, -0.95], 180),
    ...([[21.0, 11.15, 180], [22.3, 12.7, 90]] as const).map(([x, z, turn], i): Figure => ({ ...soldier(13 + i, [x, z], turn), note: once('Солдат греется у костра.', 'Полк назван (Невский, с. 205); костёр наш.', N205), does: [{ act: 'warm', for: 20, mind: i ? 'Скорей бы в казарму.' : 'Ночь простояли на морозе.', note: ours('Греет руки у костра.', 'Наше допущение.') }] })),
    ...([[21.4, 22.9, 0x2a3a5c], [25.0, 22.7, 0x2a3a5c]] as const).map(([x, z, c], i): Figure => D({ id: `kazak-${i + 1}`, dress: 'greatcoat-1917', pose: 'stand', at: [x, z], turn: i ? 20 : 190, palette: [0x5e5c54, c, 0x3a2a22], height: 1.72 + i * 0.04, wears: { hat: 'furcap', hatColor: 0x231f1d, hands: 'gloves' },
      note: once('Донской казак при лошадях.', 'Первый Донской казачий полк (Невский, с. 205); где стояли лошади, не сказано.', N205), does: [i ? { act: 'smoke', holds: 'pipe', for: 18, note: ours('Курит трубку.', 'Наше допущение.') } : { act: 'look-out', for: 18, note: ours('Смотрит за лошадьми.', 'Наше допущение.') }] })),
    /* the front rows of the crowd: those who answer Volkov */
    ...([
      [-2.6, 6.55, 0, INDIGO, SHEEP, 1.72, 'tulup'], [-1.2, 6.9, 1, PLUM, 0x3a3a44, 1.6, 'salop'], [0.1, 6.6, 0, LINEN, 0x3e3a36, 1.78, 'poddyovka'], [1.4, 6.95, 0, RED, TAN, 1.66, 'tulup'], [2.7, 6.6, 1, 0x55543f, 0x5a4632, 1.57, 'salop'],
      [4.0, 6.95, 0, GREY, 0x2a3040, 1.75, 'poddyovka'], [-5.4, 7.0, 0, 0x4a4a55, 0x5c4532, 1.7, 'tulup'], [-6.8, 7.3, 1, GREEN, 0x4a2c34, 1.62, 'salop'], [5.5, 7.35, 0, INDIGO, 0x4a3a2e, 1.68, 'poddyovka'], [-0.55, 7.75, 1, GREY, 0x36423a, 1.55, 'salop'],
      [2.05, 7.85, 0, LINEN, 0x86694c, 1.73, 'tulup'], [-2.35, 7.7, 0, OCHRE, 0x2c2b2a, 1.76, 'poddyovka'],
    ] as const).map(([x, z, woman, shirt, cloth, h, over], i): Figure => D({
      id: `tolpa-${i + 1}`, ...(woman ? weaveress(shirt, [LINEN, RED, OCHRE, GREY][i % 4]!) : weaver(shirt)), pose: 'stand', at: [x, z], turn: facing([x, z], i % 3 ? VOLKOV : GOV), height: h,
      wears: over === 'salop' ? salop(cloth, [LINEN, RED, OCHRE, GREY][i % 4]!, { feet: 'valenki' }) : over === 'tulup' ? tulup({ color: cloth, hat: ['furcap', 'cap', 'lamb'][i % 3] as 'cap' }) : coat(cloth, { hat: ['cap', 'lamb'][i % 2] as 'cap' }),
      note: once(woman ? 'Работница в первых рядах.' : 'Рабочий в первых рядах.', `Толпа слушала разговор и отвечала Волкову (Невский, с. 206); накануне пришло около тысячи человек (с. 205). ${CLOTHES}`, N206),
      does: ([
        [{ act: 'shout', for: 10, says: 'Все, все, всех берите!', note: once('Кричит в ответ Волкову.', 'Невский, с. 206.', N206) }, { act: 'listen', for: 12, with: 'volkov', note: once('Слушает Волкова.', 'Невский, с. 206.', N206) }],
        [{ act: 'cross-self', mind: 'Солдаты-то с ружьями.', note: ours('Крестится, глядя на солдат.', 'Наше допущение.') }, { act: 'look-out', for: 12, note: ours('Ищет глазами мужа.', 'Наше допущение.') }],
        [{ act: 'argue', for: 14, with: 'tolpa-4', says: 'Штраф не больше пяти копеек с рубля!', note: once('Повторяет соседу требование.', 'Пункт первый — Невский, с. 205; разговор наш.', N205) }, { act: 'shout', for: 8, says: 'Все, все!', note: once('Кричит вместе со всеми.', 'Невский, с. 206.', N206) }],
        [{ act: 'listen', for: 15, with: 'tolpa-3', goal: 'Хочет расчёт и домой, в деревню, до Пасхи.', note: once('Слушает соседа.', '«Разочти нас по Пасху» — листок рабочих (Невский, с. 205).', N205) }, { act: 'warm', for: 9, note: ours('Греет руки.', 'Наше допущение.') }],
        [{ act: 'weep', for: 13, mind: 'Кто детей кормить будет, если и его возьмут?', note: ours('Плачет.', 'Наше допущение.') }, { act: 'listen', for: 11, note: ours('Слушает, утирая глаза концом платка.', 'Наше допущение.') }],
        [{ act: 'look-out', for: 14, at: [7.8, 3.7], mind: 'Земляк, в ружьё-то не станешь стрелять?', note: ours('Смотрит в глаза солдату.', 'Наше допущение.') }, { act: 'shout', for: 8, says: 'Всех берите!', note: once('Кричит.', 'Невский, с. 206.', N206) }],
      ] as Doing[][])[i % 6]!,
    })),
    { id: 'storozh-tkatskoy', space: 'tkatskaya', depth: -FL, dress: 'peasant-19c', pose: 'walk', at: [0.0, -12], path: [[0.0, -21.5]], palette: [BROWN, 0x3a3632, RED], height: 1.68, wears: { coat: 'tulup', color: TAN, hat: 'cap', feet: 'valenki' },
      note: ours('Сторож обходит пустой зал.', 'Фабрика стояла пятый день (Невский, с. 204–207); сторож наш.', at('nevsky1924', 'с. 204–207')), does: [{ act: 'look-out', for: 9, mind: 'Сорок лет такой тишины не слыхал.', note: ours('Слушает тишину.', 'Наше допущение.') }] },
    { id: 'chasovoy', space: 'kazarma', dress: 'greatcoat-1917', pose: 'stand', at: [-12.2, 19.95], turn: 40, palette: [0x68645a, 0x3a3a36, 0x3a2a22], height: 1.7, wears: { hat: 'lamb', hatColor: 0x1c1a19 },
      note: once('Часовой у двери, за которую приведут арестованных.', 'Арестованных заперли в комнате казармы под охраной (Невский, с. 206); в какой казарме, не сказано.', N206), does: [{ act: 'stand-guard', holds: 'rifle', note: once('Стоит у двери.', 'Невский, с. 206.', N206) }] },
  ];
}
