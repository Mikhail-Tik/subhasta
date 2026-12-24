/* The people of the first night of «The Cherry Orchard» (cherry-orchard-1904.ts): Chekhov on the front of the stage after the third act, the
   company in their parts round him, those who read the addresses, Gorky and his friends in the wings, the full house. Who stood where no one
   wrote down: the places are ours, but Kachalov says that the players stood close by. The house is named by Nemirovich as «вся литературная и
   театральная Москва»; the faces in it are nobody's. On the stage and in the dressing-room a figure stands `depth: -floor`. */
import type { Doing, Figure, Sourced } from '../../../../types/sandbox';
import type { Provenance } from '../../../../types/chronoglobe';

const at = (sourceId: string, citationDetail: string, certainty: 'V' | 'S' = 'V'): Provenance => ({ sourceId, citationDetail, certainty });
const yes = (text: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'confirmed' });
const once = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'mentioned', basis });
const ours = (text: string, basis: string, ...provenance: Provenance[]): Sourced => ({ text, provenance, evidence: 'reconstruction', basis });
type P2 = [number, number];
const facing = (a: P2, b: P2): number => Math.round((Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) * 180) / Math.PI);
const K422 = at('tikhonov1986', 'с. 422, Качалов'), K423 = at('tikhonov1986', 'с. 423, Качалов'), S412 = at('tikhonov1986', 'с. 412, Станиславский'), I504 = at('izmailov1916', 'с. 504'), I505 = at('izmailov1916', 'с. 505–506');
const CAST = at('mhat1938', 'с. 165–166');
const PLACE = 'Место на сцене и движение наши.';

export const CHEKHOV: P2 = [2.3, -1.32], LUZHSKY: P2 = [-1.3, -1.7];
const NEAR: P2 = [2.0, -2.35];

export function peopleOfTheNight(p: { SY: number; F: number; PROMPT: P2; LEVER: P2; PHONE: P2; SOFA: P2 }): Figure[] {
  const { SY, F, PROMPT, LEVER, PHONE, SOFA } = p;
  const S = (f: Omit<Figure, 'space' | 'depth'>, y = SY): Figure => ({ ...f, space: 'scena', depth: -y });
  /** a player who stands and looks on: the part, the clothes of the photograph */
  const player = (id: string, name: string, role: string, dress: Figure['dress'], a: P2, palette: Figure['palette'], height: number, page: string, does: Doing[], more: Partial<Figure> = {}): Figure =>
    S({ id, dress, pose: 'stand', at: a, turn: facing(a, CHEKHOV), palette, height, note: yes(`${name}: ${role}.`, CAST, at('mhat1938', page)), does, ...more }, F);
  const clap = (s: number, text = 'Аплодирует автору.'): Doing => ({ act: 'applaud', for: s, with: 'chekhov', note: ours(text, `Труппа стояла рядом (Качалов, с. 422). ${PLACE}`, K422) });
  const look = (s: number, mind?: string, basis = 'Мысль наша.'): Doing => ({ act: 'listen', for: s, with: 'veselovsky', ...(mind ? { mind } : {}), note: ours('Слушает речь.', basis) });
  const BARE = { wears: { hat: 'bare' as const } };

  return [
    S({ id: 'chekhov', dress: 'frockcoat-19c', pose: 'stand', at: CHEKHOV, turn: 158, palette: [0x2a2a2e, 0x2e2e33, 0xeeeae0], height: 1.85,
      note: yes('Антон Павлович Чехов, автор. Сегодня его именины.', S412, at('nemirovich1936', 'с. 228')),
      does: [
        { act: 'listen', for: 14, with: 'veselovsky', says: 'Шкаф', mind: 'Почти все речи начинаются одинаково.', note: yes('На словах «Дорогой, многоуважаемый…» тихонько шепнул стоявшим рядом актёрам: «Шкаф».', K422) },
        { act: 'wait', for: 11, note: yes('Мертвенно-бледный, изредка покашливает в платок и терпеливо слушает.', K423) },
        { act: 'signal', for: 5, note: yes('На крики «Сядьте!» делает залу успокаивающие жесты и продолжает стоять.', K423) },
      ] }),
    S({ id: 'veselovsky', dress: 'frockcoat-19c', pose: 'read', at: [0.72, -1.42], turn: facing([0.72, -1.42], CHEKHOV), palette: [0x24252a, 0x2c2d32, 0xeeeae0], height: 1.73,
      note: yes('Профессор Алексей Николаевич Веселовский, от Общества любителей российской словесности.', I504, at('olrs1906', 'предисловие')),
      does: [{ act: 'read-aloud', holds: 'paper', for: 24, with: 'chekhov', note: once('Читает адрес.', 'Что адрес прочёл Веселовский, пишет Измайлов (с. 504). Кто из ораторов начал словами «Дорогой, многоуважаемый», свидетели не называют. Портрета под рукой не было, лицо наше.', I504) }, { act: 'bow', for: 5, note: ours('Кланяется.', PLACE) }] }),
    S({ id: 'nemirovich', dress: 'frockcoat-19c', pose: 'stand', at: [-0.55, -1.95], turn: facing([-0.55, -1.95], CHEKHOV), palette: [0x222328, 0x2a2b30, 0xeeeae0], height: 1.68,
      note: yes('Владимир Иванович Немирович-Данченко. Будет говорить последним, от театра.', at('izmailov1916', 'с. 504–505'), at('vishnevsky1928', 'с. 92')),
      does: [{ act: 'wait', for: 13, goal: 'Сказать ему: «Это твой театр».', note: yes('Ждёт своей очереди. Он скажет: «По праву ты можешь сказать: это мой театр».', I505) }, { act: 'talk', for: 7, with: 'luzhsky', note: ours('Напоминает Лужскому, когда подносить ларец.', PLACE) }] }),
    S({ id: 'luzhsky', dress: 'frockcoat-19c', pose: 'stand', at: LUZHSKY, turn: facing(LUZHSKY, CHEKHOV), palette: [0x26262a, 0x2c2c30, 0xeeeae0], height: 1.76,
      note: yes('Василий Васильевич Лужский, актёр. Держит подарок театра.', I504), does: [{ act: 'hold', holds: 'casket', for: 30, note: yes('Держит ларец с портретами всех артистов.', I504, at('vishnevsky1928', 'с. 92')) }] }),
    S({ id: 'fedotova', dress: 'dress-1917', pose: 'stand', at: [-2.35, -1.55], turn: facing([-2.35, -1.55], CHEKHOV), palette: [0x2c2630, 0x2c2630, 0xe2dccc], height: 1.6, ...BARE,
      note: yes('Гликерия Николаевна Федотова, актриса Малого театра. Прочтёт адрес старшей сцены.', I504, at('vishnevsky1928', 'с. 92')),
      does: [{ act: 'listen', for: 17, with: 'veselovsky', goal: 'Поклониться ему от Малого театра.', note: once('Ждёт с адресом Малого театра.', 'Под адресом подписались Федотова, Ермолова, Южин, Садовские (Записки отдела рукописей, с. 87). Лицо и платье наши.', at('orgbl1941', 'с. 86–87')) }] }),
    ...([[-3.15, -1.95, 'ot-kruzhka', 'Депутат Литературно-художественного кружка.', 'Среди подписей под адресом кружка есть Фёдор Шехтель, архитектор этого самого зала. Кто держал адрес, не сказано: лицо наше.', 1.78, 0x26272c], [-3.95, -1.5, 'ot-redaktsii', 'Депутат от редакции «Русских ведомостей».', 'Газета приветствовала автора (Измайлов, с. 504). Имени он не называет: лицо наше.', 1.7, 0x2e2c2c]] as const).map(([x, z, id, who, basis, height, c]) =>
      S({ id, dress: 'frockcoat-19c', pose: 'stand', at: [x, z], turn: facing([x, z], CHEKHOV), palette: [c, 0x2c2c30, 0xeeeae0], height, note: once(who, basis, I504, at('orgbl1941', 'с. 86')),
        does: [{ act: 'listen', for: 15, with: 'veselovsky', note: ours('Ждёт очереди.', PLACE) }, { act: 'read', holds: 'paper', for: 9, note: ours('Повторяет про себя первую строку.', PLACE) }] })),

    /* the company as the third act left them */
    player('stanislavsky', 'Константин Сергеевич Станиславский', 'Гаев', 'suit-1917', [1.1, -2.75], [0x4a4640, 0x3e3a36, 0xeeeae0], 1.88, 'с. 167', [
      { act: 'listen', for: 15, with: 'chekhov', mind: 'От этого торжества отдаёт похоронами.', note: yes('Чехов покосился на него, исполнителя Гаева, «и коварная улыбка пробежала по его губам».', S412) }, clap(8)]),
    player('kachalov', 'Василий Иванович Качалов', 'студент Трофимов', 'suit-1917', NEAR, [0x8a8878, 0x33343a, 0x7c7a6c], 1.85, 'с. 169', [
      { act: 'listen', for: 13, with: 'chekhov', note: yes('Стоит рядом и еле удерживается, чтобы не фыркнуть.', K422) }, clap(8)]),
    player('knipper', 'Ольга Леонардовна Книппер', 'Раневская; жена Чехова', 'dress-1917', [2.95, -2.6], [0x4a4250, 0xd8cfbc, 0xb8a890], 1.66, 'с. 166', [
      { act: 'wait', for: 16, with: 'chekhov', goal: 'Увезти его домой, как только опустят занавес.', note: ours('Не сводит с него глаз.', 'Она была рядом и играла главную роль; что думала в эту минуту, не записала. Цель наша.', at('tikhonov1986', 'с. 630')) }], BARE),
    player('lilina', 'Мария Петровна Лилина', 'Аня', 'dress-1917', [3.75, -2.95], [0xd9d2c2, 0xd9d2c2, 0x9ab0b8], 1.57, 'с. 168', [clap(12), look(10)], BARE),
    player('andreeva', 'Мария Фёдоровна Андреева', 'Варя', 'dress-1917', [4.55, -3.1], [0x26242a, 0x26242a, 0x3a3840], 1.67, 'с. 165', [
      { act: 'listen', for: 14, with: 'veselovsky', mind: 'Днём в её квартире ждали паспортов двое нелегалов.', note: once('Днём на её квартиру посылали за паспортами для двоих, кто жил по чужим документам.', 'Рассказ В. Н. Кольберг в «Летописи» Горького (с. 465). Снимка в роли мы не нашли, лицо наше.', at('chronicle1958', 'с. 465')) }, clap(8)], BARE),
    player('leonidov', 'Леонид Миронович Леонидов', 'Лопахин', 'suit-1917', [0.35, -3.35], [0x2c2a2a, 0x5a564c, 0xe8e4d8], 1.8, 'с. 170', [look(12, 'Вишнёвый сад теперь мой! Мой! Боже мой, господи, вишнёвый сад мой!', 'Мысль — слова его роли из третьего акта, который только что кончился.'), clap(9)]),
    player('gribunin', 'Владимир Фёдорович Грибунин', 'Симеонов-Пищик', 'blouse-1880s', [-0.7, -3.35], [0xe2ddcf, 0x34302c, 0x3a3028], 1.79, 'с. 171', [clap(10), look(12)], { wears: { coat: 'poddyovka', color: 0x2a2624, hat: 'bare' } }),
    player('muratova', 'Елена Павловна Муратова', 'гувернантка Шарлотта', 'dress-1917', [-1.6, -2.95], [0x5a5c48, 0x3a3a34, 0xd8d0c0], 1.7, 'с. 165', [look(12), clap(9)], BARE),
    player('moskvin', 'Иван Михайлович Москвин', 'конторщик Епиходов', 'suit-1917', [-2.45, -2.75], [0x3a3634, 0x4a4238, 0xe8e4da], 1.67, 'с. 172', [look(11), clap(10)], { wears: { hat: 'bare', feet: 'boots' } }),
    player('khalyutina', 'Софья Васильевна Халютина', 'горничная Дуняша', 'dress-1917', [-3.3, -2.95], [0x6a5a6a, 0xe6e0d2, 0xd8d0c0], 1.58, 'с. 165', [clap(12), look(9)], BARE),
    player('aleksandrov', 'Николай Григорьевич Александров', 'лакей Яша', 'suit-1917', [-4.15, -2.6], [0x4a443c, 0x5a5448, 0xe8e4da], 1.72, 'с. 174', [look(10), { act: 'sit-idle', for: 3, note: ours('Переминается.', PLACE) }, clap(8)]),
    player('artem', 'Александр Родионович Артём', 'старый лакей Фирс', 'frockcoat-19c', [-4.9, -2.05], [0x26262a, 0x26262a, 0xe9e5da], 1.58, 'с. 173', [
      { act: 'listen', for: 18, with: 'chekhov', mind: 'Сейчас четвёртый акт: лечь на диван и забыться.', note: ours('Ждёт последнего выхода.', 'Пьесу кончает Фирс, забытый в пустом доме; это снято в книге 1938 года. Мысль наша.', at('mhat1938', 'с. 175')) }]),

    /* the east wings */
    S({ id: 'vishnevsky', dress: 'frockcoat-19c', pose: 'stand', at: [7.45, -1.75], turn: facing([7.45, -1.75], CHEKHOV), palette: [0x24252a, 0x2c2c32, 0xeeeae0], height: 1.8,
      note: yes('Александр Леонидович Вишневский, актёр, с Чеховым из одной таганрогской гимназии.', at('vishnevsky1928', 'с. 97')),
      does: [{ act: 'wait', for: 14, goal: 'Уложить его на диван у Качалова, а потом отвезти домой со всеми подарками.', note: yes('После занавеса закричит: «Ведите сюда Антона Павловича, в качаловскую уборную!»', K423) }, { act: 'talk', for: 8, with: 'gorky', note: ours('Говорит с Горьким.', PLACE) }] }),
    S({ id: 'gorky', dress: 'blouse-1880s', pose: 'stand', at: [7.7, -2.75], turn: facing([7.7, -2.75], CHEKHOV), palette: [0x26282e, 0x24242a, 0x2a2420], height: 1.84,
      note: yes('Максим Горький. Подарил автору свою карточку.', at('chronicle1958', 'с. 465')),
      does: [{ act: 'argue', for: 12, with: 'miroljubov', says: 'Возмутительно! Надо же меру знать!', note: once('Сердится на чествователей.', 'Эти слова Качалов слышал несколькими минутами позже, в уборной (с. 423). Что Горький ждал за кулисами, наше допущение.', K423) }, { act: 'look-out', for: 12, at: CHEKHOV, note: ours('Следит за Чеховым.', PLACE) }] }),
    S({ id: 'miroljubov', dress: 'frockcoat-19c', pose: 'stand', at: [8.6, -2.6], turn: facing([8.6, -2.6], [7.7, -2.75]), palette: [0x2c2a2c, 0x2e2e32, 0xe8e4da], height: 1.9,
      note: yes('Виктор Сергеевич Миролюбов, редактор «Журнала для всех», бас.', K423), does: [{ act: 'listen', for: 15, with: 'gorky', note: once('Слушает Горького. Через несколько минут тот отчитает его за «богоискательскую» статью.', 'Качалов, с. 423. Место и лицо наши.', K423) }] }),
    S({ id: 'leonid-andreev', dress: 'suit-1917', pose: 'stand', at: [8.35, -4.0], turn: facing([8.35, -4.0], [7.7, -2.75]), palette: [0x1f1f22, 0x26262a, 0x2a2a2e], height: 1.73,
      note: yes('Леонид Андреев, писатель.', K423), does: [{ act: 'smoke', holds: 'cigarette', for: 12, note: once('Курит украдкой.', 'Горький зовёт его курильщиком и велит убираться из уборной (Качалов, с. 423). Что он курил и за кулисами, наше допущение.', K423) }, { act: 'look-out', for: 10, at: CHEKHOV, note: ours('Смотрит на сцену.', PLACE) }] }),
    S({ id: 'pomreg', dress: 'suit-1917', pose: 'stand', at: [PROMPT[0] + 0.75, PROMPT[1]], turn: 90, palette: [0x34363c, 0x2c2e32, 0xe0dcd2], height: 1.7,
      note: ours('Помощник режиссёра у своего столика.', 'Должность известна, лицо наше.'), does: [{ act: 'read', for: 12, goal: 'Дать четвёртый акт: публика ждёт уже полчаса.', note: ours('Смотрит в экземпляр пьесы.', 'Наше допущение: сколько длилось чествование, никто не записал.') }, { act: 'look-out', for: 8, at: CHEKHOV, note: ours('Ждёт знака к занавесу.', 'Наше допущение.') }] }),
    S({ id: 'mashinist', dress: 'worker-19c', pose: 'stand', at: [LEVER[0] + 0.55, LEVER[1] - 0.55], turn: 60, palette: [0x3a3632, 0x3a3632, 0xd8d0c0], height: 1.74,
      note: ours('Машинист сцены у рычага круга.', 'Круг был в театре с 1902 года; крутили ли его в этот вечер, не сказано.', at('mhat1938', 'с. 689–690')), does: [{ act: 'wait', for: 20, goal: 'Повернуть круг к последнему акту.', mind: 'Господа всё говорят, а барин еле стоит.', note: ours('Ждёт с рукой на рычаге.', 'Наше допущение.') }] }),

    /* the dressing-room */
    { id: 'odevalshik', space: 'ubornaya', dress: 'suit-1917', pose: 'stand', at: [SOFA[0] - 0.55, SOFA[1] + 0.95], turn: facing([SOFA[0] - 0.55, SOFA[1] + 0.95], SOFA), depth: -SY, palette: [0x4a4a4e, 0x3a3a3e, 0xe0dcd2], height: 1.64,
      note: ours('Костюмер.', 'Должность известна, лицо наше.'), does: [{ act: 'make', for: 16, goal: 'Освободить диван.', note: ours('Убирает с дивана студенческую шинель.', 'Через несколько минут сюда приведут Чехова (Качалов, с. 423). Костюмер наш.', K423) }, { act: 'listen', for: 9, note: ours('Прислушивается к шуму в зале.', 'Наше допущение.') }] },

    /* the house: they also lend their dress to those who sit behind them (throng.ts) */
    ...([
      ['studentka', 'dress-1917', -8.7, 3.6, 1.62, [0x33343e, 0x33343e, 0xe8e4da], 'Курсистка.', 'shout', 'Сядьте, Антон Павлович!'],
      ['student', 'suit-1917', -8.1, 4.5, 1.76, [0x3e4a44, 0x2e3034, 0xd8d0c0], 'Студент.', 'applaud', undefined],
      ['uchitelnitsa', 'dress-1917', -8.9, 5.6, 1.64, [0x3a2f38, 0x3a2f38, 0xd8d0c0], 'Учительница.', 'weep', undefined],
      ['advokat', 'frockcoat-19c', -8.2, 6.7, 1.79, [0x24252a, 0x2c2c32, 0xeeeae0], 'Присяжный поверенный.', 'applaud', undefined],
      ['dama', 'dress-1917', 8.2, 3.7, 1.66, [0x5a3a44, 0x5a3a44, 0xd9c8a0], 'Дама в вечернем платье.', 'applaud', undefined],
      ['kupets', 'frockcoat-19c', 8.9, 4.6, 1.72, [0x2a2826, 0x2c2a28, 0xe8e4da], 'Купец из постоянной публики.', 'applaud', undefined],
      ['kritik', 'suit-1917', 8.3, 5.7, 1.7, [0x34363c, 0x2c2e32, 0xeeeae0], 'Газетный критик.', 'write', undefined],
      ['gimnazistka', 'dress-1917', 8.9, 6.8, 1.59, [0x4a3428, 0x4a3428, 0xe6e0d2], 'Гимназистка старших классов.', 'shout', 'Просим сесть!'],
    ] as const).map(([id, dress, x, z, height, palette, who, act, says]): Figure => ({
      id, space: 'zal', dress, pose: 'stand', at: [x, z], turn: facing([x, z], CHEKHOV), palette: [...palette] as [number, number, number], height, wears: { hat: 'bare' },
      note: ours(who, 'Зритель собирательный: «вся литературная и театральная Москва» (Немирович-Данченко, с. 228).', at('nemirovich1936', 'с. 228')),
      does: [act === 'write' ? { act, holds: 'pen', for: 14, mind: 'Автора чествуют, а о пьесе что писать?', note: once('Записывает.', 'Спектакль имел «лишь средний успех» (Станиславский, с. 412). Мысль наша.', S412) }
        : act === 'weep' ? { act, for: 12, note: once('Плачет.', '«Тем, кто знал Чехова близко, он казался прощаньем» (Измайлов, с. 505). Зрительница наша.', I505) }
        : { act, for: 12, ...(says ? { says } : {}), note: says ? yes('Кричит с другими. Зал просил Чехова сесть.', K423, I505) : once('Аплодирует стоя.', '«Восторженные аплодисменты» (Вишневский, с. 92).', at('vishnevsky1928', 'с. 92')) },
      { act: 'listen', for: 10, note: ours('Слушает.', 'Наше допущение.') }] })),

    /* the foyer */
    { id: 'u-telefona', space: 'foyer', dress: 'suit-1917', pose: 'stand', at: [PHONE[0] - 0.75, PHONE[1] - 0.45], turn: facing([PHONE[0] - 0.75, PHONE[1] - 0.45], PHONE), palette: [0x34383e, 0x2e3034, 0xe0dcd2], height: 1.72,
      note: once('Служащий конторы у телефона.', 'Чехов просил передавать ему, как идёт пьеса, по телефону; ему звонили и просили приехать (Немирович-Данченко, с. 228). Служащий наш.', at('nemirovich1936', 'с. 228')),
      does: [{ act: 'wait', for: 16, mind: 'Дозвонились. Приехал. А трубка всё тёплая.', note: ours('Отдыхает у аппарата.', 'Мысль наша.') }] },
    { id: 'kapeldiner', space: 'foyer', dress: 'frockcoat-19c', pose: 'stand', at: [1.35, 25.35], turn: 150, palette: [0x3a4038, 0x2e322c, 0xe0dcd2], height: 1.77, note: ours('Капельдинер у дверей зала.', 'Должность известна, лицо наше.'),
      does: [{ act: 'listen', for: 15, goal: 'Никого не впускать до конца речей.', note: ours('Слушает зал через дверь.', 'Наше допущение.') }] },
    ...([['opozdal', -4.4, 27.5, 1.74, 0x3a3c40, 'Не читал? Обещают, что вырубят сад и всё.', -3.5, 27.9], ['priyatel', -3.5, 27.9, 1.69, 0x4a4238, 'А дом? Дом-то чей теперь?', -4.4, 27.5]] as const).map(([id, x, z, height, c, says, tx, tz]): Figure => ({
      id, space: 'foyer', dress: 'suit-1917', pose: 'talk', at: [x, z], turn: facing([x, z], [tx, tz]), palette: [c, 0x2e3034, 0xe0dcd2], height, note: ours('Зритель вышел в фойе.', 'Собирательный.'),
      does: [{ act: 'talk', for: 12, with: id === 'opozdal' ? 'priyatel' : 'opozdal', says, note: ours('Говорит о пьесе.', 'Слова наши.') }, { act: 'listen', for: 9, with: id === 'opozdal' ? 'priyatel' : 'opozdal', note: ours('Слушает приятеля.', 'Наше допущение.') }] })),
  ];
}
