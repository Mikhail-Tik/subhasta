/* data/stories/berezina-1812.ts — small stories at the bridge for the wagons by Studyanka, 16 (28) November 1812, about two in the afternoon (BOARD H-42; core/stories.ts lays
   them on the figures; the scene itself is B-66).

   What was read, page by page: Ph.-P. de Ségur, «Histoire de Napoléon et de la Grande-Armée», t. II (1826), the archive.org copy: pp. 316 (what the stragglers wore), 321–322 (Éblé's
   forges, the pontonniers in the water), 340–341 (the press at the bridge, Éblé's count of the wagons), 346–350 (the first Russian balls; the sledges the soldiers drew; those who
   would not leave their officers; the gunner and the child). His words are given in our own translation. The Russian side: Михайловский-Данилевский, ч. 4 (1840), с. 174–175.
   What Ségur tells of the trampled and the drowned stays in his book: the school looks on. Where everyone stands, and most gestures, are ours. */
import type { Doing, Figure } from '../../types/sandbox';
import type { Step, Tales } from '../../core/stories';
import { at, once, ours } from './tell';

const SEG = (pages: string) => at('segur-1826', `t. II, p. ${pages}`), MD = (pages: string) => at('md-1840-4', `ч. 4, с. ${pages}`), BGD = (pages: string) => at('bogd-1860-3', `т. 3, с. ${pages}`);
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Лицо ни с кого не списано. ', OWN = 'перевод наш';
const BANK = { space: 'bank' as const }, FAR: [number, number] = [84, 40];

const GUNNER = `Сегюр, t. II, p. 350 (${OWN}). Имени канонира и ребёнка он не называет, и точного часа тоже. ` + HERE;
const SLED = `Сегюр, t. II, p. 349—350 (${OWN}): «солдаты и даже офицеры впрягались в сани, чтобы вырвать у этого рокового берега больных и раненых товарищей». ` + HERE;
const TRUE = `Сегюр, t. II, p. 350 (${OWN}): «в стороне от толпы несколько солдат стоят неподвижно: они стерегут умирающих офицеров, вверенных их заботам». ` + HERE;

const CHILD: [number, number] = [8.35, 20.3], SANI: [number, number] = [10.1, 15.4], CRATE: [number, number] = [9.0, 10.6];
const bank: Figure[] = [
  { ...BANK, id: 'kanonir', dress: 'fr-guard-chasseur', pose: 'stand', at: [CHILD[0] + 0.52, CHILD[1] - 0.18], turn: 70, height: 1.72, years: 31, wears: { coat: 'overcoat', color: 0x2c3240, hat: 'bare', kit: 'off' },
    note: once('Канонир. Он бросился с моста в реку и вытащил ребёнка из перевернувшейся лодки.', NOBODY + GUNNER + ' Мундира французской пешей артиллерии у фигур пока нет: на нём шинель.', SEG('350')) },
  { ...BANK, id: 'rebenok', dress: 'peasant-19c', pose: 'stand', at: CHILD, turn: -110, height: 1.02, years: 4, palette: [0x7a6a58, 0x5a4e42, 0x8a6a4a], wears: { coat: 'salop', color: 0x6f6257, hat: 'shawl', hatColor: 0x8d7f6c, feet: 'valenki' },
    note: once('Младший из двух детей. Лодка с матерью перевернулась среди льдин, спасли только его.', NOBODY + GUNNER + ' Сколько ему лет и во что его закутали, не сказано.', SEG('350')) },
  { ...BANK, id: 'sani-oficer', dress: 'fr-guard-chasseur', pose: 'stand', at: [SANI[0] - 1.35, SANI[1] - 0.95], turn: -60, height: 1.77, years: 29, wears: { coat: 'overcoat', color: 0x33363c, fur: 0x2a2622, hat: 'bicorne', kit: 'off', sabre: true },
    note: once('Офицер. Он сам впрягся в сани вместе с солдатом.', NOBODY + SLED, SEG('349—350')) },
  { ...BANK, id: 'sani-soldat', dress: 'fr-guard-grenadier', pose: 'stand', at: [SANI[0] - 1.45, SANI[1] + 0.2], turn: -80, height: 1.7, years: 24, wears: { coat: 'tulup', color: 0x7d6a52, hat: 'shawl', hatColor: 0x5d5148, hands: 'mittens', kit: 'off' },
    note: once('Солдат у саней.', NOBODY + SLED, SEG('349—350')) },
  { ...BANK, id: 'sani-bolnoi', dress: 'fr-guard-grenadier', pose: 'sit', at: [SANI[0] + 0.1, SANI[1] + 0.12], turn: 180, height: 1.7, years: 26, wears: { coat: 'shuba', color: 0x54443a, fur: 0x3a2e26, hat: 'bare', kit: 'off', bound: ['head'] },
    note: once('Раненый в санях.', NOBODY + SLED, SEG('349—350')) },
  { ...BANK, id: 'vernyi-oficer', dress: 'fr-guard-chasseur', pose: 'sit', at: CRATE, turn: -150, height: 1.75, years: 44, wears: { coat: 'overcoat', color: 0x3c3a3c, fur: 0x2c2620, hat: 'bare', kit: 'off', bound: ['arm'] },
    note: once('Больной офицер. Он просит своих солдат уходить без него.', NOBODY + TRUE, SEG('350')) },
  { ...BANK, id: 'vernyi-1', dress: 'fr-guard-grenadier', pose: 'stand', at: [CRATE[0] - 0.55, CRATE[1] + 0.75], turn: 25, height: 1.73, years: 38, wears: { coat: 'overcoat', color: 0x4a4640, hat: 'forage', hands: 'mittens', kit: 'off' },
    note: once('Старый солдат. Он не уходит.', NOBODY + TRUE, SEG('350')) },
  { ...BANK, id: 'vernyi-2', dress: 'fr-guard-grenadier', pose: 'stand', at: [CRATE[0] + 1.05, CRATE[1] + 0.35], turn: -120, height: 1.79, years: 33, wears: { coat: 'overcoat', color: 0x44423e },
    note: once('Солдат стоит при офицере с ружьём.', NOBODY + TRUE, SEG('350')) },
];

/* ———— the gun nearest the eye on Vlastov's battery: its crew, laid out about the gun as it stands (forward along the bore, right of it) ———— */
const BAT = { x: 520, z: 1090 }, GUN = { x: BAT.x + 2.5, z: BAT.z - 7.7 }, BOX: [number, number] = [BAT.x + 3.2, BAT.z + 2.6];
const TURN = (Math.atan2(GUN.x, GUN.z) * 180) / Math.PI, S = Math.sin((TURN * Math.PI) / 180), C = Math.cos((TURN * Math.PI) / 180);
const by = (forward: number, right: number): [number, number] => [Math.round((GUN.x - S * forward + C * right) * 100) / 100, Math.round((GUN.z - C * forward - S * right) * 100) / 100];
const AIM = by(13, 0), BRIDGE: [number, number] = [BAT.x - 10, BAT.z - 21], COAT = 'Мундир — как у гвардейской конной артиллерии: полевого пешего у фигур пока нет. ', CREW = 'Как заряжали, источник не описывает; приём — обычный для дульной пушки. ' + HERE;
const gunner = (id: string, spot: [number, number], height: number, years: number, text: string): Figure =>
  ({ id, space: 'battery', dress: 'guard-horse-gunner-1812', pose: 'stand', at: spot, turn: TURN, height, years, note: ours(text, NOBODY + COAT + 'Двенадцать орудий Властова — Михайловский-Данилевский, ч. 4, с. 174; этот человек — наш.', MD('174')) });
const battery: Figure[] = [
  gunner('bannik', by(1.55, 1.15), 1.75, 27, 'Канонир с банником.'), gunner('zaryad', by(1.5, -1.35), 1.7, 22, 'Канонир подносит заряды.'),
];
const load = (t: number, act: Doing['act'], text: string, more: Partial<Doing> = {}, way: Partial<Step> = {}): Step => ({ t, ...way, does: { act, ...more, note: ours(text, CREW, MD('174')) } });

export const berezina: Tales = { people: [...bank, ...battery], stories: [
  { id: 'child', round: 132,
    tells: once('Лодка с матерью и двумя детьми перевернулась среди льдин. Канонир прыгнул с моста и спас младшего. Теперь он будет ему отцом.', GUNNER, SEG('350')),
    cast: {
      kanonir: { steps: [
        { t: 0, face: 'rebenok', low: 'kneel', does: { act: 'hand', holds: 'none', with: 'rebenok', note: ours('Опустился на колени и укутывает ребёнка.', HERE, SEG('350')) } },
        { t: 14, does: { act: 'talk', with: 'rebenok', says: '«Не плачь. Я не для того спас тебя из воды, чтобы бросить на берегу».', note: once('Утешает.', `Сегюр, t. II, p. 350 (${OWN}); у него эти слова пересказаны от третьего лица.`, SEG('350')) } },
        { t: 38, does: { act: 'talk', with: 'rebenok', says: '«У тебя всё будет. Я буду тебе отцом и семьёй».', note: once('Обещает.', `Сегюр, t. II, p. 350 (${OWN}); у него эти слова пересказаны от третьего лица.`, SEG('350')) } },
        { t: 60, does: { act: 'embrace', with: 'rebenok', note: ours('Прижал ребёнка к себе.', 'Сегюр пишет, что он унёс его на руках (p. 350). ' + HERE, SEG('350')) } },
        { t: 80, low: 'up', does: { act: 'look-out', at: [0, 0], goal: 'Пройти на тот берег вдвоём.', note: ours('Встал и смотрит, свободен ли мост.', HERE, SEG('349—350')) } },
        { t: 104, does: { act: 'warm', at: CHILD, note: ours('Дышит на руки: он весь мокрый.', HERE, SEG('350')) } },
        { t: 122, low: 'kneel', does: 0 }] },
      rebenok: { steps: [
        { t: 0, face: 'kanonir', does: { act: 'weep', note: once('Плачет и зовёт маму.', `Сегюр, t. II, p. 350 (${OWN}): «звал мать криками отчаяния».`, SEG('350')) } },
        { t: 36, does: { act: 'listen', with: 'kanonir', note: ours('Затих и слушает.', HERE, SEG('350')) } },
        { t: 62, does: { act: 'embrace', with: 'kanonir', note: ours('Обнял его за шею.', HERE, SEG('350')) } },
        { t: 80, does: { act: 'wait', holds: 'none', note: ours('Стоит, закутанный в чужой платок.', HERE, SEG('350')) } },
        { t: 112, does: 0 }] },
    } },
  { id: 'sledge', round: 104,
    tells: once('Офицер и солдат впряглись в сани вместо лошади: в санях раненый товарищ.', SLED, SEG('349—350')),
    cast: {
      'sani-soldat': { steps: [
        { t: 0, face: SANI, low: 'kneel', does: { act: 'mend', holds: 'none', note: ours('Связывает верёвку у полозьев.', HERE, SEG('349—350')) } },
        { t: 26, low: 'up', does: { act: 'listen', with: 'sani-oficer', note: ours('Верёвка держит. Слушает офицера.', HERE, SEG('349—350')) } },
        { t: 46, face: [-10, 0], does: { act: 'wait', holds: 'none', goal: 'Тянуть сани, как только толпа тронется.', note: ours('Стоит в лямке и ждёт просвета в толпе.', HERE, SEG('349—350')) } },
        { t: 92, low: 'kneel', does: 0, face: SANI }] },
      'sani-oficer': { steps: [
        { t: 0, face: [-10, 0], does: { act: 'look-out', at: [-10, 0], goal: 'Перевезти раненого, пока стоит мост.', note: ours('Ищет глазами проход к мосту.', HERE, SEG('349—350')) } },
        { t: 24, does: { act: 'talk', with: 'sani-soldat', note: ours('Говорит солдату, где пройти. Слова не записаны.', HERE, SEG('349—350')) } },
        { t: 48, by: [[SANI[0] - 0.45, SANI[1] - 0.72]], face: SANI, does: { act: 'hand', holds: 'none', with: 'sani-bolnoi', note: ours('Укрывает раненого.', HERE, SEG('349—350')) } },
        { t: 78, by: [[SANI[0] - 1.35, SANI[1] - 0.95]], does: 0, face: [-10, 0] }] },
      'sani-bolnoi': { pose: 'sit', steps: [
        { t: 0, does: { act: 'sit-idle', note: ours('Сидит, прикрыв глаза.', HERE, SEG('349—350')) } },
        { t: 50, does: { act: 'listen', with: 'sani-oficer', note: ours('Поднял голову.', HERE, SEG('349—350')) } },
        { t: 80, does: 0 }] },
    } },
  { id: 'faithful', round: 118,
    tells: once('Больной офицер просит солдат спасаться без него. Они отказались и остались.', TRUE + ` Там же: «те тщетно заклинают их думать только о своём спасении».`, SEG('350')),
    cast: {
      'vernyi-oficer': { pose: 'sit', steps: [
        { t: 0, does: { act: 'sit-idle', note: ours('Сидит на ящике, говорить ему трудно.', HERE, SEG('350')) } },
        { t: 18, does: { act: 'talk', with: 'vernyi-1', goal: 'Чтобы его солдаты спаслись.', note: once('Просит их думать только о своём спасении.', `Сегюр, t. II, p. 350 (${OWN}). Самих слов он не приводит.`, SEG('350')) } },
        { t: 44, does: { act: 'point', at: [-10, 0], note: ours('Показывает на мост: идите.', HERE, SEG('350')) } },
        { t: 62, does: { act: 'listen', with: 'vernyi-1', note: ours('Замолчал.', HERE, SEG('350')) } },
        { t: 96, does: 0 }] },
      'vernyi-1': { steps: [
        { t: 0, face: 'vernyi-oficer', low: 'kneel', does: { act: 'hand', holds: 'none', with: 'vernyi-oficer', note: ours('На коленях укрывает офицеру ноги.', HERE, SEG('350')) } },
        { t: 20, does: { act: 'listen', with: 'vernyi-oficer', note: ours('Слушает.', HERE, SEG('350')) } },
        { t: 50, low: 'up', does: { act: 'wait', holds: 'none', note: once('Качает головой и не уходит.', `Сегюр, t. II, p. 350 (${OWN}): «они отказываются и, вместо того чтобы бросить своих начальников, ждут смерти или рабства».`, SEG('350')) } },
        { t: 74, does: { act: 'look-out', at: FAR, note: ours('Смотрит на высоты, откуда бьют пушки.', HERE, MD('174')) } },
        { t: 104, low: 'kneel', does: 0 }] },
      'vernyi-2': { steps: [
        { t: 0, does: { act: 'stand-guard', note: once('Стоит неподвижно.', 'Сегюр, t. II, p. 350.', SEG('350')) } },
        { t: 46, does: { act: 'listen', with: 'vernyi-oficer', note: ours('Обернулся к офицеру.', HERE, SEG('350')) } },
        { t: 70, does: 0 }] },
    } },
  { id: 'eble', round: 96,
    tells: once('Генерал Эбле третий день держит мост. За двое суток настил для повозок ломался трижды.', `Мост для обозов ломался трижды за двое суток — Сегюр, t. II, p. 339; понтонёры, инструмент и кузницы — p. 321—322. ${HERE}`, SEG('321—322, 339')),
    cast: {
      eble: { steps: [
        { t: 0, does: { act: 'look-out', at: [-22, 0], goal: 'Удержать мост, пока не пройдёт армия.', note: ours('Следит за козлами: выдержат ли.', HERE, SEG('339')) } },
        { t: 20, by: [[3.4, -4.9]], face: [-9.4, -2.6], does: { act: 'point', at: [-9.4, -2.6], note: ours('Показывает понтонёру, где бьёт льдина.', HERE, BGD('265')) } },
        { t: 40, face: [40, 0], does: { act: 'count', holds: 'none', mind: 'Шести дней не хватит, чтобы все эти повозки прошли.', note: once('Смотрит на повозки. Накануне он их пересчитал и доложил Наполеону.', `Сегюр, t. II, p. 340—341 (${OWN}). ${HERE}`, SEG('340—341')) } },
        { t: 64, face: 'guard-1', does: { act: 'talk', with: 'guard-1', note: ours('Велит караульному держать проход. Слова не записаны.', HERE, SEG('340')) } },
        { t: 82, by: [[3.2, -5.6]], does: 0 }] },
      'guard-1': { steps: [
        { t: 0, does: { act: 'stand-guard', note: once('Держит проход к настилу.', 'Караулы и понтонёры сдерживали толпу — Сегюр, t. II, p. 340.', SEG('340')) } },
        { t: 64, face: 'eble', does: { act: 'listen', with: 'eble', note: ours('Вытянулся перед генералом.', HERE, SEG('340')) } },
        { t: 82, does: 0 }] },
      'pontonnier-1': { steps: [
        { t: 0, does: { act: 'mend', holds: 'hammer', goal: 'Успеть до следующей льдины.', note: once('Вбивает скобу. Он стоит в ледяной воде.', `«Погружённые в воду по самый рот» — Сегюр, t. II, p. 322 (${OWN}), о строительстве мостов; кто чинил их на третий день и чем, не сказано.`, SEG('322')) } },
        { t: 22, face: [3.4, -4.9], does: { act: 'listen', with: 'eble', note: ours('Поднял голову на голос генерала.', HERE, SEG('322')) } },
        { t: 38, does: 0 }] },
    } },
  { id: 'jam', round: 74,
    tells: once('Русские ядра ложатся на мост, в середину повозок. Ни вперёд, ни назад.', 'Михайловский-Данилевский, ч. 4, с. 174: «нельзя было подаваться ни взад ни вперед». ' + HERE, MD('174')),
    cast: {
      'deck-1': { steps: [
        { t: 0, does: { act: 'wait', holds: 'none', goal: 'Сойти на тот берег до темноты.', note: ours('Зажат между повозками, ждёт.', HERE, MD('174')) } },
        { t: 24, does: { act: 'look-out', at: [28, 70], note: ours('Обернулся на гул с высот.', HERE, MD('174')) } }, { t: 40, does: 0 }] },
      'deck-2': { steps: [
        { t: 0, does: { act: 'shout', at: [-31, 0], note: ours('Кричит передним. Слова не записаны.', HERE, MD('174')) } },
        { t: 22, does: { act: 'look-out', at: [28, 70], note: ours('Оглянулся: рядом ударило ядро.', HERE, MD('174')) } }, { t: 40, does: { act: 'wait', holds: 'none', note: ours('Ждёт.', HERE, MD('174')) } }, { t: 56, does: 0 }] },
    } },
  { id: 'battery', round: 92,
    tells: once('Батарея Властова бьёт по мосту. Отсюда люди у реки — одно тёмное пятно на снегу.', `Двенадцать орудий и огонь по мосту — Михайловский-Данилевский, ч. 4, с. 174. Чёрное на снегу — Сегюр, t. II, p. 350—351 (${OWN}): он говорит о ночи.`, MD('174'), SEG('350—351')),
    cast: {
      zaryad: { steps: [
        load(0, 'carry', 'Несёт заряд к дулу.', { holds: 'charge' }), load(3, 'pick', 'Вкладывает заряд в дуло.', {}, { by: [by(1.9, -1.7), by(1.95, -0.62)], face: by(1.2, -0.1) }),
        load(13, 'look-out', 'Отошёл от дула в сторону.', { at: AIM }, { by: [by(1.9, -1.7), by(1.5, -1.35)], face: AIM }),
        load(48, 'pick', 'Берёт новый заряд из ящика.', {}, { by: [by(1.2, -2.3), by(-4, -2.4), [BOX[0] - 1.0, BOX[1] - 0.6]], face: BOX }),
        { t: 72, by: [by(-4, -2.4), by(1.2, -2.3), by(1.5, -1.35)], face: AIM, does: 0 }] },
      bannik: { steps: [
        load(0, 'hold', 'Ждёт с банником, пока вложат заряд.', { holds: 'sponge' }), load(14, 'ram', 'Досылает заряд банником.', {}, { by: [by(1.86, 0.38)], face: by(0.86, -0.62) }),
        load(30, 'hold', 'Отступил и ждёт выстрела.', { holds: 'sponge' }, { by: [by(1.55, 1.15)], face: AIM }), { t: 76, does: 0 }] },
      'gunner-7': { at: by(-2.1, 0.55), turn: TURN, steps: [
        load(0, 'wait', 'Ждёт у хобота, пока зарядят.', { holds: 'none' }), load(26, 'look-out', 'Наводит орудие на мост.', { at: AIM }), load(48, 'signal', 'Орудие готово.', { holds: 'none', at: AIM }), { t: 62, does: 0 }] },
      'battery-officer': { steps: [
        load(0, 'look-out', 'Смотрит, куда легло последнее ядро.', { at: BRIDGE }), load(20, 'signal', 'Поднял руку: готово.', { holds: 'none', at: AIM }),
        load(34, 'talk', 'Докладывает Властову. Слова не записаны.', { with: 'vlastov' }, { face: 'vlastov' }), { t: 60, face: BRIDGE, does: 0 }] },
      vlastov: { steps: [
        { t: 0, does: { act: 'look-out', at: BRIDGE, goal: 'Отрезать путь к мосту.', note: ours('Смотрит на мост.', HERE, MD('174')) } },
        { t: 34, face: 'battery-officer', does: { act: 'listen', with: 'battery-officer', note: ours('Слушает доклад.', HERE, MD('174')) } }, { t: 60, face: BRIDGE, does: 0 }] },
    } },
] };
export const STORIES: Readonly<Record<string, Tales>> = { 'berezina-1812': berezina };
