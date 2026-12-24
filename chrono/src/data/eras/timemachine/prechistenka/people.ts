/* The people of the house on Prechistenka (prechistenka-1919.ts), two days of 1919. Named by the sources: Ivan Morozov, who showed the
   rooms himself on Sunday mornings with his kin and the last servants (Ternovets, 1977, p. 122); the keeper Boris Ternovets, and Kandinsky,
   Falk, Kuznetsov, Altman, who came to choose pictures (p. 123). Faces: Morozov from Serov's portrait of 1910, Kandinsky from a photograph
   of 1913, Ternovets from the frontispiece of his book. Of Falk, Kuznetsov and Altman no free portrait was found: the faces are ours. */
import type { Doing, Figure, Sourced, Wears } from '../../../../types/sandbox';
import type { Provenance } from '../../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
type P2 = [number, number];
const facing = (a: P2, b: P2): number => Math.round((Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI);
const T122 = at('ternovets1977', 'с. 122'), T123 = at('ternovets1977', 'с. 123');
const F1 = 0.6, F2 = 5.0;
const COLD = 'В доме холодно, поэтому гости в пальто: о топливе в источнике ни слова, это наше допущение по зиме 1918/19 года.';
const winter = (color: number, o: Wears = {}): Wears => ({ coat: 'overcoat', color, hat: 'bare', ...o });
const up = (f: Omit<Figure, 'depth'>): Figure => ({ ...f, depth: -F2 });
const look = (whom: P2, text: string, over: Partial<Doing> = {}): Doing => ({ act: 'look-out', for: 17, at: whom, note: ours(text, 'Наше допущение: о посетителях известно только их число.', T123), ...over });

/** the soldiers' dormitory on the ground floor */
const dormitory = (TAB: P2, STOVE: P2, june: boolean): Figure[] => [
  { id: 'krasnoarmeets-1', space: 'obshchezhitie', depth: -F1, dress: 'greatcoat-1917', pose: 'sit', at: [TAB[0] - 0.4, TAB[1] - 0.62], turn: 180, palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.72, wears: { hat: 'bare' },
    note: once('Сотрудник Московского военного округа.', 'Нижний этаж был занят общежитием округа (Терновец, с. 122). Имён не названо.', T122),
    does: [{ act: 'eat', holds: 'spoon', for: 16, goal: 'Доесть и лечь: смена была ночная.', note: ours('Ест из котелка.', 'Наше допущение.') }, { act: 'talk', for: 11, with: 'krasnoarmeets-2', mind: 'Наверху, говорят, картин на миллионы. А дров нет.', note: ours('Говорит с соседом.', 'Наше допущение.') }] },
  { id: 'krasnoarmeets-2', space: 'obshchezhitie', depth: -F1, dress: 'blouse-1880s', pose: 'sit', at: [TAB[0] + 0.35, TAB[1] + 0.62], turn: 0, palette: [0x7a7458, 0x4a4a40, 0x3a2a22], height: 1.68, wears: { hat: 'bare' },
    note: once('Его сосед по комнате.', 'Терновец, с. 122; сам он собирательный.', T122),
    does: [{ act: 'write', holds: 'pen', for: 17, goal: 'Письмо домой, в деревню.', note: ours('Пишет письмо.', 'Наше допущение.') }, { act: 'listen', for: 10, with: 'krasnoarmeets-1', note: ours('Поднял голову.', 'Наше допущение.') }] },
  ...(june ? [] : [{ id: 'istopnik', space: 'obshchezhitie', depth: -F1, dress: 'greatcoat-1917' as const, pose: 'stand' as const, at: [STOVE[0] + 0.05, STOVE[1] + 0.85] as P2, turn: 0, palette: [0x68645a, 0x4a4a40, 0x3a2a22] as [number, number, number], height: 1.66, wears: { hat: 'furcap' as const },
    note: ours('Дежурный у печки.', 'Печь-времянка — наше допущение.', T122), does: [{ act: 'warm' as const, for: 18, note: ours('Греет руки у печки.', 'Наше допущение.') }] }]),
];
const street = (june: boolean): Figure[] => [
  { id: 'prohozhaya', space: 'ulitsa', dress: 'dress-1917', pose: 'walk', at: [9.5, 5.6], path: [[-4.5, 5.0]], palette: [0x3a3a44, 0xcfc4ae, 0x77736c], height: 1.62, holds: 'bundle', ...(june ? {} : { wears: { coat: 'salop', color: 0x40353f, hat: 'shawl', hatColor: 0x77736c, feet: 'valenki' } as Wears }),
    note: ours('Прохожая с узлом.', 'Наше допущение: прохожих в этот день никто не записал.'), does: [{ act: 'look-out', for: 7, goal: june ? 'Сменять платье на муку.' : 'Донести вещи до рынка и сменять на хлеб.', note: ours('Остановилась передохнуть.', 'Наше допущение; меняли вещи на еду по всей Москве тех лет.') }] },
  { id: 'chitaet', space: 'ulitsa', dress: 'worker-1917', pose: 'stand', at: [-8.75, 1.62], turn: facing([-8.75, 1.62], [-8.95, 0.6]), palette: [0x3a342e, 0x34322f, 0x3a342e], height: 1.73, ...(june ? {} : { wears: { coat: 'overcoat', color: 0x34322f, hat: 'cap' } as Wears }),
    note: ours('Рабочий у стены с газетой.', 'Декрет напечатали в газетах осенью 1918 года (Терновец, с. 122); читатель наш.', T122), does: [{ act: 'read', holds: 'none', for: 18, mind: 'Стало быть, и нам теперь смотреть можно?', note: ours('Читает декрет.', 'Мысль наша.', T122) }] },
];

export function peopleOfWinter(TAB: P2, STOVE: P2): Figure[] {
  const CAFE: P2 = [11.9, -5.3];
  return [
    up({ id: 'ivan-morozov', space: 'anfilada', dress: 'suit-1917', pose: 'stand', at: [10.55, -3.1], turn: facing([10.55, -3.1], [11.7, -2.6]), palette: [0x26272b, 0x2c2e32, 0xeeeae0], height: 1.78, wears: winter(0x2a2a2e, { fur: 0x3a2e26 }),
      note: once('Иван Абрамович Морозов: бывший хозяин картин.', '«По воскресеньям, в утренние часы, сам И. А. Морозов… показывал собрание, давая иногда пояснения» (Терновец, с. 122). Лицо — по портрету Серова 1910 года.', T122),
      does: [{ act: 'point', for: 11, at: CAFE, goal: 'Объяснить, почему это не мазня.', mind: 'Картины уже не мои. А развесил их опять я.', note: once('Показывает гостям Ван Гога.', 'Пояснения он давал «иногда»; осенью 1918-го сам начал заново развешивать картины (Терновец, с. 122). Мысль наша.', T122) }, { act: 'wait', for: 13, note: once('Молчит и ждёт вопроса.', 'Он «неохотно открывал двери своего особняка» (Терновец, с. 122).', T122) }] }),
    up({ id: 'kursistka', space: 'anfilada', dress: 'dress-1917', pose: 'stand', at: [11.85, -2.45], turn: facing([11.85, -2.45], [11.4, -4.6]), palette: [0x34404a, 0xe0dcd2, 0x5e4736], height: 1.63, wears: { coat: 'salop', color: 0x34404a, hat: 'kerchief', hatColor: 0x6e6a62 },
      note: ours('Студентка с тетрадью.', COLD, T122), does: [{ act: 'write', holds: 'pen', for: 15, goal: 'Записать всё: вдруг завтра не пустят.', note: ours('Записывает имена художников.', 'Наше допущение.') }, look(CAFE, 'Смотрит на зелёный бильярд.')] }),
    up({ id: 'soldat', space: 'anfilada', dress: 'greatcoat-1917', pose: 'stand', at: [12.95, -3.05], turn: facing([12.95, -3.05], CAFE), palette: [0x6d6a5c, 0x4a4a40, 0x3a2a22], height: 1.71, wears: { hat: 'bare' },
      note: ours('Красноармеец из общежития внизу.', 'Общежитие военного округа занимало первый этаж (Терновец, с. 122); что оттуда заходили наверх, — наше допущение.', T122),
      does: [look(CAFE, 'Стоит перед «Ночным кафе», мнёт шапку.', { mind: 'Лампы как настоящие, глаза режет. Кто ж так живёт?' }), { act: 'listen', for: 10, with: 'ivan-morozov', note: ours('Слушает объяснение.', 'Наше допущение.') }] }),
    up({ id: 'uchitel', space: 'anfilada', dress: 'frockcoat-19c', pose: 'stand', at: [2.55, -2.35], turn: facing([2.55, -2.35], [3.0, -5.3]), palette: [0x2c2b2a, 0x34322f, 0xd8d0c0], height: 1.69, wears: winter(0x3a3632),
      note: ours('Пожилой учитель.', COLD, T122), does: [look([3.0, -5.3], 'Долго стоит перед «Курильщиком».', { mind: 'Двадцать лет слышал про этот дом. Впервые пустили.' })] }),
    up({ id: 'rodstvennitsa', space: 'anfilada', dress: 'gown-19c', pose: 'stand', at: [-5.1, -1.55], turn: facing([-5.1, -1.55], [-7.6, -1.4]), palette: [0x3a3440, 0x2a2228, 0xd9cfc0], height: 1.64, wears: { hat: 'bare' },
      note: once('Родственница хозяина: помогает показывать дом.', 'Собрание показывали «при помощи родных» (Терновец, с. 122). Кто именно, не сказано.', T122), does: [{ act: 'talk', for: 12, with: 'student', says: 'Начните отсюда. Матисс в дальнем зале.', note: ours('Встречает у дверей.', 'Матисс был в последнем из открытых залов (Терновец, с. 122); слова наши.', T122) }, { act: 'wait', for: 12, note: ours('Кутает руки.', 'Наше допущение.') }] }),
    up({ id: 'student', space: 'anfilada', dress: 'suit-1917', pose: 'stand', at: [-6.35, -1.95], turn: facing([-6.35, -1.95], [-5.1, -1.55]), palette: [0x34383e, 0x2e3034, 0xd8d4c8], height: 1.75, wears: winter(0x4a463c, { hat: 'peakcap', hatColor: 0x2a3040 }),
      note: ours('Молодой художник.', COLD, T122), does: [{ act: 'listen', for: 12, with: 'rodstvennitsa', note: ours('Слушает и смотрит мимо, на Ренуара.', 'Наше допущение.') }, look([-6.05, -5.3], 'Смотрит на Жанну Самари.')] }),
    up({ id: 'sluga', space: 'lestnitsa', dress: 'frockcoat-19c', pose: 'stand', at: [-9.55, -2.6], turn: facing([-9.55, -2.6], [-10.9, -5.6]), palette: [0x2a2a2c, 0x34343a, 0xe8e4da], height: 1.66, wears: { hat: 'bare' },
      note: once('Старый слуга.', 'Из прислуги остались немногие: «немногочисленной оставшейся прислуги» (Терновец, с. 122). Имени не знаем.', T122),
      does: [{ act: 'hold', holds: 'cap', for: 15, mind: 'Раньше по этой лестнице ходили по записке. Теперь все.', note: ours('Принимает у гостя шапку.', 'Мысль и жест наши.') }, { act: 'bow', for: 6, note: ours('Кланяется вошедшим.', 'Наше допущение.') }] }),
    up({ id: 'gostya-deni', space: 'deni', dress: 'dress-1917', pose: 'stand', at: [0.35, -8.9], turn: facing([0.35, -8.9], [-3.2, -12]), palette: [0x5a3a3a, 0xe0dcd2, 0x8a7a62], height: 1.6, wears: { coat: 'salop', color: 0x5a463a, hat: 'shawl', hatColor: 0x8a7a62 },
      note: ours('Работница в первый раз в музее.', COLD, T122), does: [look([-3.2, -12], 'Стоит перед островом Психеи.', { mind: 'Комната больше всей нашей квартиры, а в ней одна сказка.' })] }),
    up({ id: 'gost-deni', space: 'deni', dress: 'worker-1917', pose: 'stand', at: [-0.55, -8.75], turn: facing([-0.55, -8.75], [-3.2, -5.6]), palette: [0x2e2b28, 0x34322f, 0x2e2b28], height: 1.74, wears: winter(0x2e2b28, { hat: 'cap' }),
      note: ours('Её муж.', COLD, T122), does: [look([-3.2, -5.6], 'Рассматривает Амура.'), { act: 'talk', for: 9, with: 'gostya-deni', note: ours('Говорит жене вполголоса.', 'Наше допущение.') }] }),
    ...dormitory(TAB, STOVE, false), ...street(false),
  ];
}

export function peopleOfJune(TAB: P2, STOVE: P2): Figure[] {
  const K: P2 = [-1.55, -2.05], T: P2 = [-0.45, -1.75];
  return [
    up({ id: 'kandinsky', space: 'anfilada', dress: 'suit-1917', pose: 'stand', at: K, turn: facing(K, [-1.7, -5.3]), palette: [0x3c4048, 0x34383e, 0xf0ece2], height: 1.8, wears: { hat: 'bare' },
      note: once('Василий Кандинский, художник; служит в Отделе изобразительных искусств.', 'Пришёл отобрать картины для Музея живописной культуры (Терновец, с. 123). Лицо — по фотографии в альбоме «Kandinsky 1901–1913».', T123),
      does: [{ act: 'look-out', for: 19, at: [-1.7, -5.3], goal: 'Отобрать картины для музея нового искусства.', mind: '«Мне казалось, что без каталога не догадаться, что это».', note: once('Молча стоит перед Сезанном.', 'Мысль — из «Ступеней» (с. 19): так он вспоминал «Стог сена» Моне в 1896 году. Перед какой картиной он стоял здесь, дневник не говорит.', at('kandinsky1918', 'с. 19'), T123) }, { act: 'talk', for: 10, with: 'ternovets', note: once('Говорит с хранителем.', 'Терновец, с. 123.', T123) }] }),
    up({ id: 'ternovets', space: 'anfilada', dress: 'suit-1917', pose: 'stand', at: T, turn: facing(T, K), palette: [0x2a2c30, 0x2a2c30, 0xeeeae0], height: 1.73, wears: { hat: 'bare' },
      note: once('Борис Терновец, хранитель.', 'Назначен 10 апреля 1919 года (дневник, с. 123). Лицо — по фотографии в книге его писем.', T123),
      does: [{ act: 'argue', for: 13, with: 'kandinsky', goal: 'Не отдать ничего: «сохранить частное собрание в целости».', mind: '«Они метят получить все самое характерное».', note: once('Спорит с художниками.', 'Дневник 13 июня 1919 года (с. 123).', T123) }, { act: 'listen', for: 10, with: 'kandinsky', note: ours('Слушает, стиснув руки.', 'Наше допущение.') }] }),
    up({ id: 'falk', space: 'deni', dress: 'suit-1917', pose: 'stand', at: [2.35, -9.55], turn: facing([2.35, -9.55], [4.4, -9.7]), palette: [0x5a5248, 0x3a3a38, 0xd8d4c8], height: 1.79, wears: { hat: 'bare' },
      note: once('Роберт Фальк, художник.', 'Назван в дневнике среди пришедших (с. 123). Открытого портрета мы не нашли: лицо наше.', T123), does: [{ act: 'write', holds: 'pen', for: 15, goal: 'Составить список.', note: ours('Помечает картины на листке.', 'Наше допущение.') }, look([0.8, -12], 'Смотрит на панно Дени.')] }),
    up({ id: 'altman', space: 'deni', dress: 'suit-1917', pose: 'walk', at: [-3.0, -7.0], path: [[1.9, -6.9]], palette: [0x26272b, 0x2c2e32, 0xe8e4da], height: 1.67, wears: { hat: 'bare' },
      note: once('Натан Альтман, художник.', 'Назван в дневнике (с. 123); 13 июня записан и среди посетителей. Лицо наше.', T123), does: [{ act: 'count', holds: 'none', for: 7, goal: 'Понять, сколько новых холстов встанет рядом с французами.', note: once('Меряет зал шагами.', 'Хотели «повесить свои сомнительные искания рядом с шедеврами французов» (Терновец, с. 123); шаги наши.', T123) }] }),
    up({ id: 'kuznetsov', space: 'anfilada', dress: 'blouse-1880s', pose: 'stand', at: [11.7, -2.75], turn: facing([11.7, -2.75], [11.9, -5.3]), palette: [0xb8ac94, 0x4a4640, 0x3a3028], height: 1.76,
      note: once('Павел Кузнецов, художник.', 'В дневнике просто «Кузнецов» (с. 123); что это Павел, — обычное чтение. Лицо наше.', T123), does: [look([11.9, -5.3], 'Стоит перед «Ночным кафе».', { mind: 'Это нельзя отдавать никому. И нельзя не показать всем.' })] }),
    ...([[6.4, -1.9, 0x8a5a4a, 1.58], [5.95, -2.75, 0x5a6a7a, 1.61], [7.0, -1.35, 0xb0a890, 1.55]] as const).map(([x, z, c, h], i): Figure => up({ id: `ekskursiya-${i + 1}`, space: 'anfilada', dress: 'dress-1917', pose: 'stand', at: [x + (i === 0 ? 0 : i === 1 ? 0.0 : 0.1), z], turn: facing([x, z], [4.5, -5.3]), palette: [c, 0xe0dcd2, [0x8a3a30, 0xcfc8b8, 0xa07c42][i]!], height: h,
      note: ours('Из экскурсии: курсы для работниц.', 'Музей посещали экскурсии, в день от 50 до 165 человек (Терновец, с. 123); эта — наша.', T123), does: [look([4.5, -5.3], ['Смотрит на гору Сезанна.', 'Шепчется с подругой.', 'Ищет подпись под картиной.'][i]!, i === 1 ? { act: 'talk', with: 'ekskursiya-1', at: undefined } : {}), { act: 'listen', for: 11, with: `ekskursiya-${i === 0 ? 2 : 1}`, note: ours('Слушает.', 'Наше допущение.') }] })),
    up({ id: 'smotritel', space: 'lestnitsa', dress: 'frockcoat-19c', pose: 'stand', at: [-9.55, -2.6], turn: facing([-9.55, -2.6], [-10.9, -5.6]), palette: [0x2a2a2c, 0x34343a, 0xe8e4da], height: 1.66, wears: { hat: 'bare' },
      note: ours('Смотритель, прежний слуга дома.', 'Наше допущение: кто смотрел за залами летом, не сказано.', T122), does: [{ act: 'count', holds: 'none', for: 14, mind: 'Сегодня девяносто. А хозяин уехал.', note: once('Считает посетителей.', 'Число посетителей записывали (Терновец, с. 123); счётчик наш.', T123) }, { act: 'bow', for: 6, note: ours('Кланяется вошедшим.', 'Наше допущение.') }] }),
    ...dormitory(TAB, STOVE, true), ...street(true),
  ];
}
