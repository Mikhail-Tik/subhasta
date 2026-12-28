/* data/stories/war-1812.ts — small stories of 1812 that go on by themselves in the 1:1 scenes (BOARD H-25; core/stories.ts lays them on the figures).

   What was read, page by page: Михайловский-Данилевский, «Описание Отечественной войны 1812 года», ч. 2 (1840), с. 290–295 (the evening of the council)
   and с. 333–336 (the wait at the gate of Moscow), ч. 3 (1840), с. 125–128 (the camp of Tarutino); Ségur, t. II (1826), p. 34–36 (the wait on the hill), p. 55–57 (the morning at Petrovsky) and p. 59–60 (the fires of furniture, the merchants of Moscow by them);
   Михайловский-Данилевский, ч. 3, с. 287–292 (the evening before Maloyaroslavets); Labaume (1814), p. 214 and 222.
   The sources tell that such things were; who met whom, at which spot and in what order is ours, and every story says so. */
import type { Figure } from '../../types/sandbox';
import type { Provenance } from '../../types/chronoglobe';
import type { Step, Tales } from '../../core/stories';
import { hut } from '../eras/timemachine/gorodnya-1812';
import { at, once, ours } from './tell';

/* ———— Tarutino, the evening of 23 September (5 October) ———— */
const MD3 = (pages: string): Provenance => at('md-1840-3', `ч. 3, с. ${pages}`);
const CAMP = 'Михайловский-Данилевский говорит о лагере за все три недели; встреча, место и порядок — наши.';

/* H-49: Радожицкий, «Походные записки артиллериста», ч. 1 (1835), с. 196–197, read page by page: shops among the bivouacs, peasant women in crowds with presents, and the words one of them said to him */
const RAD = (pages: string): Provenance => at('radozhitsky-1835-1', `ч. 1, с. ${pages}`);
const SHOPS = 'Радожицкий служил в артиллерии и стоял в этом лагере. Кто именно, где и в какую минуту — наше.';
const guest: Figure = { id: 'guest', space: 'street', dress: 'rus-woman', pose: 'stand', at: [10.9, 35.2], turn: 5, height: 1.61, years: 31, palette: [0x35506a, 0xd9cfba, 0xc2b48e], wears: { hat: 'kerchief' },
  note: once('Крестьянка пришла в лагерь с гостинцами.', 'Фигура эпохи, не портрет: лицо ни с кого не списано. «Крестьянки толпами ежедневно приходили с гостинцами в полки, отыскивать мужей, сыновей, братьев» — Радожицкий, ч. 1, с. 197. ' + SHOPS, RAD('197')),
  does: [{ act: 'look-out', holds: 'gift', at: [10, 20], goal: 'Отыскать брата. Она знает только его полк.', note: once('Высматривает брата среди огней.', '«Отыскивать мужей, сыновей, братьев» — с. 197. ' + SHOPS, RAD('197')) }] };

const tarutino: Tales = { people: [guest], stories: [
  { id: 'pikes', round: 112,
    tells: once('Крестьянка нашла у костра брата и отдаёт ему гостинец. А потом просит оружия и для себя.', 'Радожицкий, ч. 1, с. 197. Слова сказаны ему самому, офицеру артиллерии; что здесь их слышат солдаты у огня, — наше.', RAD('197')),
    cast: {
      guest: { steps: [
        { t: 0, does: 0 },
        { t: 9, by: [[11.2, 28.0], [12.1, 22.75]], face: 'kin-2', does: { act: 'hand', holds: 'gift', with: 'kin-2', note: once('Нашла! Отдаёт узелок.', '«С гостинцами… отыскивать… братьев» — с. 197. ' + SHOPS, RAD('197')) } },
        { t: 27, does: { act: 'talk', with: 'kin-2', note: ours('Рассказывает, что дома.', SHOPS, RAD('197')) } },
        { t: 54, face: 'kin-4', does: { act: 'talk', with: 'kin-4', says: '«Только дай нам, батюшко, пики, то и мы пойдём на француза!»', note: once('Просит пику.', '«Я видел таких прихожанок, одушевлённых воинским патриотизмом, которые говорили…» — с. 197. Сказано автору; здесь — солдатам у огня, это наше.', RAD('197')) } },
        { t: 76, face: 'kin-2', does: { act: 'embrace', with: 'kin-2', note: ours('Прощается.', SHOPS, RAD('197')) } },
        { t: 86, by: [[11.2, 28.0], [10.9, 35.2]], face: [10, 20] }] },
      'kin-2': { pose: 'sit', steps: [
        { t: 0, does: 0 },
        { t: 19, low: 'up', face: [12.1, 22.75], does: { act: 'wait', holds: 'none', with: 'guest', note: ours('Вскочил: сестра пришла!', 'Радостные встречи в лагере — Михайловский-Данилевский, ч. 3, с. 126. ' + SHOPS, MD3('126')) } },
        { t: 26, does: { act: 'hold', holds: 'gift', with: 'guest', note: ours('Взял узелок.', SHOPS, RAD('197')) } },
        { t: 40, does: { act: 'listen', with: 'guest', note: ours('Слушает про дом.', SHOPS, RAD('197')) } },
        { t: 88, does: { act: 'look-out', with: 'guest', note: ours('Смотрит ей вслед.', SHOPS, RAD('197')) } },
        { t: 98, low: 'sit', face: [10.2, 20.65], does: 0 }] },
    } },
  { id: 'father', round: 96,
    tells: ours('Крестьянин ищет сына: спрашивает у своих, идёт к другому огню, потом смотрит вдаль, на огни, где ещё не был.', '«Приезжали крестьяне в лагерь, узнавать об участи своих родственников» — ч. 3, с. 126. ' + CAMP, MD3('126')),
    cast: {
      'peasant-1': { steps: [
        { t: 0, face: 'militia-6', does: 0 },
        { t: 15, does: 1 },
        { t: 26, by: [[3.5, 25.0], [6.6, 23.9], [8.45, 22.85]], face: 'kin-4', does: { act: 'bow', with: 'kin-4', note: ours('Снимает шапку и кланяется чужим.', 'Наше допущение: поклон при встрече — обычай времени.', MD3('126')) } },
        { t: 38, does: { act: 'talk', with: 'kin-4', goal: 'Обойдёт все огни, пока не скажут.', note: ours('Спрашивает у другого огня.', CAMP, MD3('126')) } },
        { t: 48, does: { act: 'listen', with: 'kin-4', note: ours('Слушает: здесь такого не знают.', CAMP, MD3('126')) } },
        { t: 58, by: [[6.6, 24.0], [3.7, 25.6], [0.9, 28.6], [0.55, 33.2]], face: [-24, 40], does: { act: 'look-out', at: [-24, 40], note: ours('Смотрит на дальние огни: туда он ещё не ходил.', 'Огней велено было разложить множество — с. 76. ' + CAMP, MD3('76, 126')) } },
        { t: 82, by: [[0.9, 28.6], [1.2, 24.5]] }] },
      'militia-6': { steps: [
        { t: 0, face: 'peasant-1', does: 0 },
        { t: 15, face: 'peasant-1', does: 1 },
        { t: 28, face: [8.45, 22.85], does: { act: 'look-out', with: 'peasant-1', note: ours('Смотрит вслед крестьянину.', 'Наше допущение.', MD3('126')) } },
        { t: 44, by: [[2.7, 27.4], [2.8, 29.2]], face: [4.6, 31.4], does: { act: 'look-out', at: [4.6, 31.4], note: ours('Подходит посмотреть, что привезли на продажу.', 'Обозы купеческих обществ — с. 125; его любопытство наше.', MD3('125')) } },
        { t: 72, by: [[2.7, 27.6], [2.6, 23.4]], face: [1.2, 24.5] }] },
      'kin-4': { steps: [
        { t: 0, does: 0 },
        { t: 31, face: 'peasant-1', does: { act: 'listen', with: 'peasant-1', note: ours('Слушает чужого отца.', CAMP, MD3('126')) } },
        { t: 47, does: { act: 'talk', with: 'peasant-1', note: ours('Отвечает: в их дружине такого нет.', CAMP, MD3('126')) } },
        { t: 59, does: { act: 'look-out', with: 'peasant-1', note: ours('Провожает его взглядом: к нему самому никто не пришёл.', 'Встречи с родными — с. 126; этот человек и его взгляд — наше.', MD3('126')) } },
        { t: 68, face: [10.2, 20.6], does: 0 }] },
    } },
  { id: 'envoys', round: 92,
    tells: ours('Посланцев дворянства и купечества зовут к Кутузову. Они кланяются, предлагают всё, что есть, и слышат ответ.', '«Из губерний являлись к нему от дворянского и купеческого сословий нарочные»; их слова и ответ Кутузова — ч. 3, с. 127–128. Что их принимали на улице и в этот вечер, — наше.', MD3('127–128')),
    cast: {
      'officer-3': { steps: [
        { t: 0, does: 0 },
        { t: 5, by: [[2.6, 15.3], [1.5, 15.45]], face: 'deputy-noble', does: { act: 'talk', with: 'deputy-noble', note: ours('Зовёт посланцев: фельдмаршал принимает.', 'Приём — с. 127; кто их звал, не записано.', MD3('127')) } },
        { t: 20, by: [[2.6, 15.3], [4.0, 14.6]], face: 'kutuzov', does: 1 },
        { t: 74, does: 0 }] },
      'deputy-noble': { steps: [
        { t: 0, face: 'deputy-merchant', does: 1 },
        { t: 8, face: [1.5, 15.45], does: { act: 'listen', with: 'officer-3', note: ours('Слушает офицера: пора.', CAMP, MD3('127')) } },
        { t: 19, bare: true, by: [[2.35, 13.1], [3.2, 12.75], [4.1, 12.3]], face: 'kutuzov', does: { act: 'bow', with: 'kutuzov', note: ours('Кланяется фельдмаршалу.', 'Приём — с. 127; поклон — обычай времени.', MD3('127')) } },
        { t: 33, bare: true, does: { act: 'talk', with: 'kutuzov', says: '«Требуйте, Светлейший Князь, требуйте! Вы увидите, с какою поспешностью исполним ваши приказания».', note: once('Говорит от всего дворянства.', 'Слова нарочных — с. 127.', MD3('127')) } },
        { t: 50, bare: true, does: { act: 'listen', with: 'kutuzov', note: once('Слушает ответ.', 'С. 127–128.', MD3('127–128')) } },
        { t: 68, by: [[3.2, 12.75], [2.35, 13.1], [0.9, 14.6]], face: [-0.1, 15.3], does: { act: 'talk', with: 'deputy-merchant', note: ours('Отошёл и пересказывает ответ товарищу.', 'Наше допущение.', MD3('128')) } }] },
      'deputy-merchant': { steps: [
        { t: 0, does: 0 },
        { t: 9, face: [1.5, 15.45], does: { act: 'listen', with: 'officer-3', note: ours('Слушает офицера.', CAMP, MD3('127')) } },
        { t: 21, bare: true, by: [[1.2, 13.9], [2.35, 13.1], [3.2, 12.85], [4.35, 13.25]], face: 'kutuzov', does: { act: 'bow', with: 'kutuzov', note: ours('Кланяется в пояс.', 'Приём — с. 127; поклон — обычай времени.', MD3('127')) } },
        { t: 38, bare: true, does: { act: 'wait', with: 'kutuzov', note: ours('Стоит на шаг позади дворянина: говорить тому.', 'Наше допущение: источник ставит дворянство первым.', MD3('127')) } },
        { t: 66, by: [[3.2, 12.85], [2.35, 13.1], [1.2, 13.9], [-0.1, 15.3]], face: [0.9, 14.6], does: 0 }] },
      kutuzov: { steps: [
        { t: 0, does: 0 },
        { t: 26, face: [4.2, 12.6], does: { act: 'listen', with: 'deputy-noble', note: once('Принимает нарочных «с обворожительною ласкою».', 'Михайловский-Данилевский, ч. 3, с. 127.', MD3('127')) } },
        { t: 49, does: { act: 'talk', with: 'deputy-noble', says: '«Если встретится надобность, то уверен, что ваша преданность к Государю поставит врагу тысячи препон, которых он не в силах будет преодолеть».', note: once('Отвечает: силы и средства уже готовы.', 'С. 127–128: так он «обыкновенно отвечал».', MD3('127–128')) } },
        { t: 72, face: 'officer-1', does: 0 }] },
    } },
  { id: 'bread', round: 80,
    tells: ours('Солдат покупает хлеб на наградные и несёт его женщине, которой сказали, что муж убит.', 'По пять рублей за Бородино, обозы с припасами — ч. 3, с. 125; «проливались слёзы о падших за родину» — с. 126. Что один поделился с другой, — наше допущение.', MD3('125–126')),
    cast: {
      buyer: { steps: [
        { t: 0, does: 0 },
        { t: 16, by: [[3.3, 30.2], [4.3, 27.9], [6.35, 27.35]], face: 'widow', does: { act: 'hand', holds: 'bread', with: 'widow', goal: 'Отдать хлеб и вернуться к своим.', note: ours('Протягивает ей хлеб.', 'Наше допущение; деньги за Бородино и дешёвые припасы — с. 125.', MD3('125–126')) } },
        { t: 36, does: { act: 'cross-self', note: ours('Крестится за убитого.', 'Наше допущение.', MD3('126')) } },
        { t: 48, by: [[4.3, 27.9], [3.3, 30.2], [3.55, 31.9]], face: [4.6, 31.4], does: { act: 'count', holds: 'coins', note: ours('Считает, что осталось.', 'Пять рублей за Бородино — с. 125.', MD3('125')) } }] },
      widow: { steps: [
        { t: 0, does: 0 },
        { t: 26, face: [6.35, 27.35], does: { act: 'hold', holds: 'bread', with: 'buyer', note: ours('Берёт хлеб.', 'Наше допущение.', MD3('126')) } },
        { t: 48, low: 'kneel', does: { act: 'pray', note: ours('Опустилась на колени и молится за мужа.', 'В лагере «проливались слезы о падших за родину» (с. 126), беженцы из Москвы и Смоленска молились «с коленопреклонением» (с. 119). Эта женщина и эта минута — наши.', MD3('119, 126')) } },
        { t: 72, low: 'up', does: 0 }] },
      clerk: { steps: [
        { t: 0, does: 0 },
        { t: 18, does: { act: 'count', holds: 'coins', goal: 'Хозяину отчитаться за каждый рубль.', note: ours('Пересчитывает выручку.', 'Приказчики торговали по приказу хозяев «за самую умеренную цену» — с. 126; счёт денег — наше.', MD3('125–126')) } },
        { t: 38, face: [-2, 33], does: { act: 'shout', at: [-2, 33], note: ours('Зазывает покупателей.', 'Наше допущение.', MD3('126')) } },
        { t: 60, face: [4.6, 31.4], does: 0 }] },
    } },
] };

/* ———— Fili, the evening of 1 (13) September ———— */
const MD2 = (pages: string): Provenance => at('md-1840', `ч. 2, с. ${pages}`);
const NOBODY = 'Фигура эпохи, не портрет: лицо ни с кого не списано. ';
const FILI = 'Источник говорит о чувствах всей армии; эти люди, место и минута — наши.';
/* beside the porch's post, not in the doorway: whoever comes in from the globe walks through it (L-94) */
const PORCH: [number, number] = [5.75, -8.65];
const adjutant: Figure = { id: 'adjutant', space: 'street', dress: 'general-1812', pose: 'stand', at: PORCH, turn: -90, height: 1.75, years: 27, palette: [0x2f4a34, 0xe6e0d2, 0x8a2a22],
  note: ours('Офицер при Кутузове вышел на крыльцо из сеней.', NOBODY + 'Михайловский-Данилевский говорит об одном офицере, который состоял при Кутузове «20 лет безотлучно» (ч. 2, с. 291—292); этот — не он, а ещё один из тех, кто мог стоять у дверей: его имени в источнике нет. Мундир — по общему типу листа Висковатова.', MD2('291–292')) };
const driver: Figure = { id: 'driver', space: 'street', dress: 'peasant-19c', pose: 'stand', at: [15.6, 13.5], turn: -80, height: 1.7, years: 44, palette: [0x7a6a52, 0x5a5048, 0x6a3a26], wears: { feet: 'boots' },
  note: ours('Погонщик обозной телеги.', NOBODY + 'Первыми из-под Москвы той ночью пошли обозы: «Обозам тотчас идти на Рязанскую дорогу» — Михайловский-Данилевский, ч. 2, с. 292. Этот человек и его телега — наши.', MD2('292')) };

/* H-46: the council in the izba (Михайловский-Данилевский, ч. 2, с. 285–290, read page by page). That Kutuzov rose from his chair to give the order is his (с. 290); that the generals rose after him is ours */
const COUNCIL = 'Протокола не вели (с. 286): автор пересказывает донесения и записки участников. Порядок и жест — наши.';
const say = (t: number, says: string, text: string, pages: string, act: 'talk' | 'argue' = 'talk', more: Partial<Step> = {}): Step =>
  ({ t, ...more, does: { act, with: 'kutuzov', says, note: once(text, `Михайловский-Данилевский, ч. 2, с. ${pages}. ${COUNCIL}`, MD2(pages)) } });
/** who speaks when; the others turn to him, one a little sooner than another */
const FLOOR: [number, string, string][] = [[0, 'kutuzov', 'Слушает Кутузова.'], [18, 'barclay', 'Слушает Барклая.'], [38, 'bennigsen', 'Слушает Беннигсена.'], [57, 'barclay', 'Слушает Барклая.'], [74, 'ostermann', 'Слушает Остермана.'],
  [94, 'raevsky', 'Слушает Раевского.'], [114, 'kutuzov', 'Ждёт, что решит Кутузов.']];
const hears = (who: string, late = 0): Step[] => FLOOR.filter(([, by]) => by !== who).map(([t, by, text]) => ({ t: !t ? 0 : FLOOR[FLOOR.findIndex((q) => q[0] === t) - 1]![1] === who ? t - 0.5 : t + late, does: { act: 'listen', with: by, note: ours(text, COUNCIL, MD2('286–290')) } }));
const speaks = (who: string, late: number, own: Step[], end: Step[]): Step[] => [...hears(who, late), ...own, ...end].sort((a, b) => a.t - b.t);
/** the seated ones get up when the commander does, each in their own time, and sit down for the next round */
const rises = (t: number, text = 'Встал вслед за главнокомандующим.'): Step[] => [{ t, low: 'up', does: { act: 'wait', holds: 'none', with: 'kutuzov', note: ours(text, `Что генералы встали, источник не пишет: обычай при старшем. ${COUNCIL}`, MD2('290')) } }, { t: t + 34, low: 'sit', does: { act: 'wait', holds: 'none', note: ours('Сел и молчит.', COUNCIL, MD2('290')) } }];
const council: Tales['stories'][number] = { id: 'council', round: 196,
  tells: once('Генералы спорят, отдавать ли Москву. Кутузов слушает всех, потом встаёт со стула и берёт решение на себя.', `Михайловский-Данилевский, ч. 2, с. 285—290. ${COUNCIL}`, MD2('285–290')),
  cast: {
    kutuzov: { pose: 'sit', steps: [
      { t: 0, does: { act: 'talk', with: 'barclay', says: '«Доколе будет существовать армия, до тех пор останется надежда счастливо довершить войну».', note: once('Открывает совет.', `Михайловский-Данилевский, ч. 2, с. 285—286, с пропуском. ${COUNCIL}`, MD2('285–286')) } },
      { t: 17, does: { act: 'listen', with: 'barclay', note: ours('Слушает Барклая.', COUNCIL, MD2('286')) } },
      { t: 38, does: { act: 'listen', with: 'bennigsen', note: ours('Слушает Беннигсена.', COUNCIL, MD2('287')) } },
      { t: 58, does: { act: 'listen', with: 'barclay', note: ours('Слушает Барклая.', COUNCIL, MD2('288')) } },
      { t: 74, does: { act: 'listen', with: 'ostermann', note: ours('Слушает Остермана.', COUNCIL, MD2('289')) } },
      { t: 94, does: { act: 'listen', with: 'raevsky', note: ours('Слушает Раевского.', COUNCIL, MD2('289')) } },
      { t: 114, does: { act: 'talk', with: 'raevsky', says: '«С потерею Москвы не потеряна Россия. Первою обязанностью поставляю сохранить армию».', note: once('Заключает совет.', `Михайловский-Данилевский, ч. 2, с. 290. ${COUNCIL}`, MD2('290')) } },
      { t: 134, low: 'up', does: { act: 'talk', with: 'bennigsen', says: '«Приказываю отступать».', note: once('Встал со стула и отдал приказ.', 'Михайловский-Данилевский, ч. 2, с. 290: «Сказав, он встал со стула и присовокупил: „Приказываю отступать“».', MD2('290')) } },
      { t: 154, does: { act: 'wait', holds: 'none', mind: '«Знаю, что ответственность обрушится на меня, но жертвую собою для блага Отечества».', note: once('Молчит.', 'Слова — с. 290, он сказал их вслух перед самым приказом.', MD2('290')) } },
      { t: 176, low: 'sit', does: 0 }] },
    barclay: { pose: 'sit', steps: speaks('barclay', 1, [
      say(18, '«Горестно оставить столицу, но если мы не лишимся мужества… овладение Москвою приготовит гибель Наполеону».', 'Предлагает оставить Москву, чтобы сберечь армию.', '286'),
      say(57, '«Надлежало ранее помышлять о наступательном движении».', 'Отвечает Беннигсену: теперь уже поздно.', '288', 'argue')], rises(137)) },
    bennigsen: { steps: speaks('bennigsen', 1.5, [say(38, '«Стыдно оставить столицу без выстрела!»', 'Предлагает драться.', '287', 'argue')], [
      { t: 136, does: { act: 'wait', holds: 'none', with: 'kutuzov', note: ours('Замолчал: решено без него.', COUNCIL, MD2('290')) } }]) },
    ostermann: { pose: 'sit', steps: speaks('ostermann', 0.8, [say(74, '«Москва не составляет России. Наша цель не в одном защищении столицы, но всего Отечества».', 'Он за отступление.', '289')], rises(139)) },
    raevsky: { pose: 'sit', steps: speaks('raevsky', 1.2, [say(94, '«Россия не в Москве, среди сынов она».', 'Приехал последним. Советует отступить без боя.', '289')], rises(138)) },
    konovnitsyn: { pose: 'sit', steps: speaks('konovnitsyn', 1.8, [], rises(140, 'Встал. Он был за бой.')) },
    dokhturov: { pose: 'sit', steps: speaks('dokhturov', 2.4, [], rises(141, 'Встал. Он был за бой.')) },
    uvarov: { pose: 'sit', steps: speaks('uvarov', 0.5, [], rises(138, 'Встал. Он был за бой.')) },
    ermolov: { steps: [...hears('ermolov', 1.4), { t: 176, does: 0 }] },
    kaisarov: { steps: [...hears('kaisarov', 2), { t: 176, does: 0 }] },
    toll: { steps: [{ t: 0, does: { act: 'listen', with: 'kutuzov', note: ours('Слушает.', COUNCIL, MD2('286')) } }, { t: 59, does: { act: 'read', holds: 'none', note: ours('Смотрит на карту.', COUNCIL, MD2('288')) } }, { t: 114, does: 0 }] },
  } };

const fili: Tales = { people: [adjutant, driver], stories: [
  council,
  { id: 'news', round: 84,
    tells: ours('Гренадеры ждут, что решат в избе. Офицер выходит на улицу, но сказать ему пока нечего.', '«Неописанно было любопытство узнать об его решении»; потом весть разошлась «шёпотом» — ч. 2, с. 290—291. ' + FILI, MD2('290–291')),
    cast: {
      adjutant: { steps: [
        { t: 0, does: { act: 'wait', note: ours('Переводит дух у крыльца.', FILI, MD2('290')) } },
        { t: 6, by: [[7.0, -8.65], [7.1, -4.4], [6.3, -1.4], [4.68, 0.0], [4.68, 1.3], [5.05, 4.35]], face: [3.65, 4.5], does: { act: 'talk', with: 'pair-1', goal: 'Найти свою лошадь: с приказом пошлют его.', note: ours('Отвечает коротко: ещё спорят.', 'Совет «продолжался долго» — с. 290; его ответ наш.', MD2('290')) } },
        { t: 40, by: [[4.68, 1.3], [4.68, 0.0], [6.3, -1.4], [7.1, -4.4], [7.0, -8.65], PORCH], face: [12, -9.75], does: { act: 'wait', note: ours('Снова ждёт у дверей.', FILI, MD2('290')) } }] },
      'pair-1': { pose: 'talk', steps: [
        { t: 0, does: 0 },
        { t: 20, face: 'adjutant', does: { act: 'argue', with: 'adjutant', note: ours('Допытывается: отдадут Москву или нет?', FILI, MD2('290–291')) } },
        { t: 30, does: { act: 'listen', with: 'adjutant', note: ours('Слушает офицера.', FILI, MD2('290')) } },
        { t: 44, face: [3.92, 5.2], does: 0 }] },
      'pair-2': { steps: [
        { t: 0, does: 1 },
        { t: 12, face: [6.3, -1.4], does: { act: 'look-out', with: 'adjutant', note: ours('Первым замечает офицера.', FILI, MD2('290')) } },
        { t: 22, face: 'adjutant', does: { act: 'listen', with: 'adjutant', note: ours('Ловит каждое слово.', FILI, MD2('290')) } },
        { t: 50, face: 'pair-1', does: 1 }] },
    } },
  { id: 'water', round: 128,
    tells: ours('Женщина несёт воду от колодца. Гренадер останавливается напиться и идёт дальше, а она относит вёдра к воротам, где ждёт хозяин.', 'Наша сцена: войска стояли у деревни, Фролов был хозяином избы (Безотосный, с. 141); кто проходил по улице, не записано.', MD2('290'), at('bezotosny', 'с. 141')),
    cast: {
      patrol: { steps: [
        { t: 0, by: [[-14, 9.4], [-2.6, 9.0]], face: [-1.7, 8.0], does: { act: 'drink', holds: 'cup', goal: 'На позицию перед Москвой, к своему батальону.', note: ours('Пьёт воду из ковша.', 'Наше допущение.', MD2('290')) } },
        { t: 46, by: [[4.5, 9.4], [20.5, 9.3]], face: [40, 9.3], does: { act: 'look-out', at: [40, 9], note: ours('Смотрит вдоль улицы на обоз.', 'Обозам велено уходить первыми — с. 292; его взгляд наш.', MD2('292')) } },
        { t: 74, by: [[4.5, 10.4], [-14, 10.2], [-30, 9.1]] }], turn: -90 },
      woman: { pose: 'walk', turn: -60, steps: [
        { t: 0, does: { act: 'wait', note: ours('Набирает воду у колодца.', 'Колодец и вода — наше допущение.', at('panorama-class', 'занятие «Всякий дом хозяином держится»', 'S')) } },
        { t: 12, by: [[-8, 10.9], [-1.7, 8.0]], face: [-2.6, 9.0], does: { act: 'wait', with: 'patrol', note: ours('Даёт солдату напиться.', 'Наше допущение.', at('panorama-class', 'занятие «Всякий дом хозяином держится»', 'S')) } },
        { t: 46, by: [[1.6, 6.9], [5.6, 6.3], [8.5, 3.5]], face: 'host', does: { act: 'wait', with: 'host', goal: 'Напоить постояльцев и скотину.', note: ours('Приносит воду к воротам.', 'Наше допущение.', at('panorama-class', 'занятие «Всякий дом хозяином держится»', 'S')) } },
        { t: 80, by: [[5.6, 6.3], [1.6, 6.9], [-8, 10.9], [-12, 12.9]] }] },
      host: { steps: [
        { t: 0, does: 0 },
        { t: 56, face: [8.5, 3.5], does: { act: 'talk', with: 'woman', note: ours('Говорит: в избу пока нельзя, там генералы.', 'Изба Фролова занята советом (Безотосный, с. 141); разговор наш.', at('bezotosny', 'с. 141')) } },
        { t: 80, does: 0 }] },
    } },
  { id: 'cart', round: 76,
    tells: ours('Погонщик осматривает телегу перед ночной дорогой: стучит по колесу, гладит лошадь и ждёт приказа.', '«Обозам тотчас идти на Рязанскую дорогу» — ч. 2, с. 292: приказ отдадут этой ночью. Работа у телеги — наше допущение.', MD2('292')),
    cast: {
      driver: { steps: [
        { t: 0, face: [17.0, 12.7], does: { act: 'mend', goal: 'К ночи всё должно быть готово в дорогу.', note: ours('Подбивает чеку у колеса.', 'Обозам велено идти первыми — с. 292; починка — наше.', MD2('292')) } },
        { t: 26, by: [[15.0, 12.0], [15.35, 11.2]], face: [16.65, 11.0], does: { act: 'make', holds: 'none', note: ours('Оглаживает лошадь: ей идти всю ночь.', 'Обозы ушли с позиции ночью — с. 292; эта минута наша.', MD2('292')) } },
        { t: 46, by: [[14.6, 10.7]], face: [0, 0], does: { act: 'look-out', at: [0, 0], note: ours('Смотрит на избу: скоро ли выйдут.', 'Любопытство всей армии — с. 290.', MD2('290')) } },
        { t: 62, by: [[14.8, 12.2], [15.6, 13.5]] }] },
    } },
] };

/* ———— Poklonnaya hill, 2 (14) September, about two in the afternoon ———— */
const SEGUR = (pages: string): Provenance => at('segur-1826', `t. II, p. ${pages}`);
const EAST: [number, number] = [70, -20];
const HILL = 'Сегюр говорит о «нескольких офицерах» и о беспокойстве императора; кто именно, где стоял и что ответил, — наше.';
const scout: Figure = { id: 'scout', space: 'hill', dress: 'fr-general', pose: 'stand', at: [19.6, -5.6], turn: -100, height: 1.77, years: 31,
  note: ours('Офицер штаба, которого посылали в город.', NOBODY + '«Quelques officiers ont pénétré dans l’enceinte de la ville» — Сегюр, т. II, с. 36; по Михайловскому-Данилевскому, посланные были «большею частью поляки» (ч. 2, с. 334). Имени источники не дают; мундир — тот же общий тип, что у свиты.', SEGUR('36'), MD2('334')) };

const poklonnaya: Tales = { people: [scout], stories: [
  { id: 'waiting', round: 100,
    tells: ours('Наполеон ждёт депутацию: смотрит на карту, ходит взад и вперёд, снимает и надевает перчатки.', 'Беспокойство на горе — Сегюр, т. II, с. 34—36. Как он ходил, снимал перчатки и клал платок мимо кармана, рассказал очевидец Корбелецкий о минутах у Дорогомиловской заставы, немного позже (Михайловский-Данилевский, ч. 2, с. 334): сюда, на гору, перенесли мы.', SEGUR('34–36'), MD2('333–334')),
    cast: {
      napoleon: { steps: [
        { t: 0, does: 0 },
        { t: 16, by: [[5.35, -1.3], [6.2, 0.5], [9.0, 0.9]], face: EAST, does: 1 },
        { t: 34, by: [[6.2, 0.7], [1.6, 0.6]], face: [1.4, 6], does: { act: 'dress', mind: 'Глаза его «выражали одно нетерпение».', note: ours('Снимает перчатки и надевает снова.', 'Перчатки — Михайловский-Данилевский, ч. 2, с. 334, со слов Корбелецкого, о заставе; нетерпение на горе — Сегюр, т. II, с. 34, перевод редакции. Соединили мы.', MD2('334'), SEGUR('34')) } },
        { t: 54, by: [[6.2, 0.7], [9.0, 0.9]], face: EAST, does: { act: 'look-out', at: [26, -7], note: once('«Когда же откроются ворота?»', 'Так передаёт его мысль Сегюр, т. II, с. 34, перевод редакции.', SEGUR('34')) } },
        { t: 78, by: [[6.2, 0.5], [5.35, -1.3], [5.55, -2.6]], does: 0 }] },
      'general-3': { steps: [
        { t: 0, does: 0 },
        { t: 24, face: [9.0, 0.9], does: { act: 'wait', with: 'napoleon', note: ours('Замолкает, когда император подходит.', 'Окружавшие «стояли в молчании» — Михайловский-Данилевский, ч. 2, с. 334, о заставе.', MD2('334')) } },
        { t: 40, face: EAST, does: 0 }] },
    } },
  { id: 'deserted', round: 88,
    tells: ours('Из города возвращается офицер: Москва пуста. Генералы решают, кто скажет это императору.', '«Moscou est déserte!» — весть принесли офицеры, побывавшие в городе; Наполеон «отверг её с раздражением» и только тогда спустился с горы (Сегюр, т. II, с. 36). Сам он скажет «Moscou déserte!» («Москва пуста!») позже, у Дорогомиловской заставы (там же). ' + HILL, SEGUR('36')),
    cast: {
      scout: { steps: [
        { t: 0, by: [[14.4, -2.4], [10.2, -2.6], [8.75, -3.5]], face: 'general-1', does: { act: 'talk', with: 'general-1', says: '«Moscou est déserte!» («Москва пуста!»)', goal: 'Вернуться в город: император не верит и пошлёт снова.', note: once('Докладывает, что видел в городе.', 'Сегюр, т. II, с. 36, перевод редакции.', SEGUR('36')) } },
        { t: 34, does: { act: 'wait', with: 'general-1', note: ours('Ждёт, что ему прикажут.', HILL, SEGUR('36')) } },
        { t: 56, by: [[10.2, -2.6], [14.4, -2.4], [19.6, -5.6]] }] },
      'general-1': { steps: [
        { t: 0, does: 0 },
        { t: 9, face: [8.75, -3.5], does: { act: 'listen', with: 'scout', note: ours('Слушает и не верит.', HILL, SEGUR('36')) } },
        { t: 33, by: [[6.3, -5.0], [5.45, -4.95]], face: 'general-2', does: { act: 'talk', with: 'general-2', note: ours('Вполголоса: как сказать это императору?', HILL, SEGUR('36')) } },
        { t: 56, by: [[6.3, -5.0], [6.9, -4.15]], face: 'napoleon', does: 0 }] },
      'general-2': { steps: [
        { t: 0, does: 0 },
        { t: 38, face: [5.45, -4.95], does: { act: 'listen', with: 'general-1', note: ours('Слушает новость и молчит.', HILL, SEGUR('36')) } },
        { t: 60, face: EAST, does: 0 }] },
    } },
  { id: 'parade', round: 72,
    tells: ours('Гвардия чистится и надевает парадную форму: сегодня она войдёт в Москву.', 'Войска «готовились к церемониальному маршу, чистились и одевались во всю парадную форму» — Михайловский-Данилевский, ч. 2, с. 335, у Дорогомиловской заставы; эти двое и ранец — наши.', MD2('335')),
    cast: {
      'rank-2-1': { steps: [
        { t: 0, does: 0 },
        { t: 6, by: [[-0.4, -13.2], [-1.75, -13.15]], face: [-2.5, -12.5], does: { act: 'pick', note: ours('Достаёт из ранца щётку.', 'Готовились к параду — с. 335; ранец и щётка наши.', MD2('335')) } },
        { t: 24, by: [[-0.1, -13.2], [-0.35, -11.75]], face: 'rank-1-1', does: { act: 'make', holds: 'none', with: 'rank-1-1', note: ours('Чистит товарищу мундир.', '«Чистились» — с. 335; что помогали друг другу, — наше.', MD2('335')) } },
        { t: 54, by: [[-0.1, -13.1], [1.0, -12.45]] }] },
      'rank-1-1': { steps: [
        { t: 0, does: 0 },
        { t: 28, does: { act: 'wait', with: 'rank-2-1', note: ours('Стоит смирно, пока его чистят.', 'С. 335; сцена наша.', MD2('335')) } },
        { t: 55, does: { act: 'dress', note: once('Оправляет парадный мундир.', '«Одевались во всю парадную форму» — с. 335.', MD2('335')) } }] },
    } },
] };

/* ———— The Petrovsky palace, the morning of 5 (17) September ———— */
const LAB = (pages: string): Provenance => at('labaume-1814', `p. ${pages}`);
const TOWN: [number, number] = [70, 75], BLAZE: [number, number] = [8, 10.8];
const PALACE = 'Сегюр рассказывает об этом утре и ближайших днях у дворца; кто где стоял и что было за чем, — наше.';
const CAMPS = 'Сегюр видел это в лагерях между дворцом и городом (т. II, с. 59—60); эти люди и этот костёр — наши.';
const muscovite: Figure = { id: 'muscovite', space: 'court', dress: 'peasant-19c', pose: 'stand', at: [4.7, 14.9], turn: -60, height: 1.72, years: 51, palette: [0x3a3632, 0xd2c6ac, 0x2c2622],
  wears: { coat: 'poddyovka', color: 0x3c3a3e, hat: 'cap', hatColor: 0x26262a, sash: 0x5a2c26, feet: 'boots' },
  note: once('Московский купец, оставшийся без дома.', NOBODY + '«Quelques uns des Moscovites, hommes ou femmes, paraissaient bien vêtus; c’étaient des marchands. On les vit se réfugier, avec les débris de leurs biens, auprès de nos feux» («Иные москвичи казались хорошо одетыми; это были купцы. Они искали приюта с остатками своего добра у наших огней») — Сегюр, т. II, с. 60, перевод редакции. Этот человек — наш.', SEGUR('60')) };
const sleeper: Figure = { id: 'mess-4', space: 'court', dress: 'fr-guard-grenadier', pose: 'sit', at: [9.62, 11.72], turn: 62, height: 1.77, wears: { hat: 'forage', kit: 'off' },
  note: once('Гренадер дремлет на шёлковом диване посреди грязи.', NOBODY + '«…assis dans des fauteuils, ou couchés sur des canapés de soie» («сидели в креслах или лежали на шёлковых диванах») — Сегюр, т. II, с. 59, перевод редакции. Этот солдат — наш.', SEGUR('59')),
  does: [{ act: 'doze', note: once('Дремлет в тепле.', CAMPS, SEGUR('59')) }] };

/* the emperor's room stands in the palace's own axes: u along its front, n towards the camp (petrovsky-room-1812.ts palXZ) */
const pal = (u: number, n: number): [number, number] => [-38 + (u + n) * Math.SQRT1_2, -38 + (n - u) * Math.SQRT1_2];
const CAUL = (pages: string): Provenance => at('caulaincourt-1935', `p. ${pages}`), CONST = (pages: string): Provenance => at('constant-1830', `t. V, p. ${pages}`);

const petrovsky: Tales = { people: [muscovite, sleeper], stories: [
  { id: 'evidence', round: 92,
    tells: ours('Офицер приносит секретарю поджигательный фитиль: его нашли в одном из домов. Секретарь записывает, где и когда.', '«Несколько таких фитилей принесли императору» — Коленкур, p. 121, пересказ редакции. Кто их принимал и записывал, не сказано: эти двое наши.', CAUL('121')),
    cast: {
      'pal-officer': { steps: [
        { t: 0, does: 0 },
        { t: 14, by: [pal(12.75, 5.3), pal(12.1, 4.75)], face: 'pal-secretary', does: { act: 'hand', holds: 'none', with: 'pal-secretary', note: ours('Кладёт на стол фитиль.', 'Фитили приносили императору — Коленкур, p. 121; этот офицер наш.', CAUL('121')) } },
        { t: 34, does: { act: 'talk', with: 'pal-secretary', goal: 'Доложить императору, когда тот заговорит.', note: once('Говорит: такие же нашли в других домах, все на один лад.', 'Коленкур, p. 121, пересказ редакции.', CAUL('121')) } },
        { t: 58, by: [pal(12.75, 5.3), pal(12.55, 6.25)], does: 0 }] },
      'pal-secretary': { pose: 'write', steps: [
        { t: 0, does: 0 },
        { t: 20, does: { act: 'listen', with: 'pal-officer', note: ours('Поднимает голову и слушает.', 'Наше допущение.', CAUL('121')) } },
        { t: 44, does: { act: 'write', holds: 'pen', note: ours('Записывает, где нашли.', 'Наше допущение.', CAUL('121')) } }] },
    } },
  { id: 'bed', round: 84,
    tells: ours('Камердинер застилает походную постель. Потом подходит к окну: не тише ли пожар? Пока Кремль в опасности, возвращаться нельзя.', 'Император «ждал в смертельной тревоге, пока в Кремле не погаснет огонь, чтобы снова туда переехать» — Констан, t. V, p. 94, перевод редакции; кровать — p. 97. Минуты и жесты наши.', CONST('94, 97')),
    cast: {
      'pal-valet': { steps: [
        { t: 0, does: { act: 'make', holds: 'none', note: ours('Поправляет одеяло.', 'Железная кровать — Констан, p. 97; его работа утром — наша.', CONST('97')) } },
        { t: 24, by: [pal(9.35, 3.9), pal(9.5, 6.35), pal(10.1, 6.85)], face: pal(10.6, 9), does: { act: 'look-out', at: pal(10.5, 7.4), goal: 'Знать, когда укладываться: переезд обратно в Кремль в любую минуту.', note: ours('Смотрит, не тише ли пожар.', 'Тревога за Кремль — Констан, p. 94.', CONST('94')) } },
        { t: 52, by: [pal(9.5, 6.35), pal(9.35, 3.9), pal(8.75, 2.98)] }] },
    } },
  { id: 'omen', round: 104,
    tells: ours('Наполеон долго молчит, глядя на горящий город. Потом объявляет, что пойдёт на Петербург, а Бертье и другой маршал его отговаривают.', 'Молчание и слова о пожаре — Сегюр, т. II, с. 55; поход на Петербург и возражения Бертье и Бессьера — с. 56. ' + PALACE, SEGUR('55–56')),
    cast: {
      napoleon: { steps: [
        { t: 0, does: 0 },
        { t: 18, does: { act: 'talk', says: '«Ceci nous présage de grands malheurs !» («Это предвещает нам большие беды!»)', note: once('Нарушает долгое молчание.', '«Il ne sortit d’un morne et long silence que pour s’écrier» — Сегюр, т. II, с. 55, перевод редакции.', SEGUR('55')) } },
        { t: 32, by: [[2.2, 2.1], [2.25, 2.6]], face: [3.4, 2.6], does: { act: 'point', at: [3.5, 2.5], mind: 'Сказанное вслух было, по Сегюру, скорее попыткой удержать достойный вид.', note: once('Показывает по карте: на Петербург.', '«Il déclare donc qu’il va marcher sur Pétersbourg… sa décision n’est qu’apparente» — Сегюр, т. II, с. 56, перевод редакции. Карта на столе — наша.', SEGUR('56')) } },
        { t: 52, face: 'berthier', does: { act: 'listen', with: 'berthier', note: once('Слушает возражения.', 'Сегюр, т. II, с. 56.', SEGUR('56')) } },
        { t: 72, by: [[2.2, 2.1], [2.3, 1.4]], face: TOWN, does: 0 }] },
      berthier: { steps: [
        { t: 0, does: { act: 'wait', with: 'napoleon', note: ours('Молчит рядом с императором.', PALACE, SEGUR('55')) } },
        { t: 34, by: [[1.05, 3.3]], face: [2.25, 2.6], does: { act: 'listen', with: 'napoleon', note: ours('Слушает: на Петербург.', PALACE, SEGUR('56')) } },
        { t: 50, does: { act: 'argue', with: 'napoleon', goal: 'Удержать его от похода на север.', note: once('Отговаривает: нет ни времени, ни припасов, ни дорог.', '«Le temps, les vivres, les routes, … tout lui manquait» — Сегюр, т. II, с. 56, перевод редакции: так убеждали Бертье и особенно Бессьер.', SEGUR('56')) } },
        { t: 74, by: [[1.0, 2.9]], face: 'napoleon', does: 0 }] },
      'general-2': { steps: [
        { t: 0, does: 0 },
        { t: 38, by: [[4.75, 1.6], [4.7, 2.7]], face: [2.25, 2.6], does: { act: 'listen', with: 'napoleon', note: ours('Подходит к столу.', PALACE, SEGUR('56')) } },
        { t: 58, does: { act: 'talk', with: 'napoleon', note: ours('Поддерживает Бертье.', 'Возражал и Бессьер — Сегюр, т. II, с. 56; что этот генерал — он, мы не утверждаем.', SEGUR('56')) } },
        { t: 76, by: [[4.75, 1.6], [4.6, 0.6]], face: TOWN, does: 0 }] },
    } },
  { id: 'fire', round: 96,
    tells: ours('Гренадеры топят костёр московской мебелью. К огню подходит купец, чей дом сгорел, и его пускают погреться.', '«De vastes feux entretenus par des meubles d’acajou, par des fenêtres et des portes dorées» («огромные костры из мебели красного дерева, оконных рам и золочёных дверей») — Сегюр, т. II, с. 59; купцы у солдатских огней, «protégés par quelques uns» («иные солдаты их защищали»), — с. 60, перевод редакции. Встреча наша.', SEGUR('59–60')),
    cast: {
      'mess-2': { steps: [
        { t: 0, does: 0 },
        { t: 14, face: BLAZE, does: { act: 'stoke', goal: 'Дождь идёт третий час, а дров у дворца нет.', holds: 'poker', note: once('Подталкивает в огонь золочёную дверь.', 'Двери и мебель в кострах — Сегюр, т. II, с. 59; погода и час — наши.', SEGUR('59')) } },
        { t: 34, face: 'muscovite', does: { act: 'hand', holds: 'charka', with: 'muscovite', note: ours('Наливает купцу и подаёт чарку.', CAMPS, SEGUR('60')) } },
        { t: 54, face: BLAZE, does: 0 }] },
      muscovite: { steps: [
        { t: 0, face: BLAZE, does: { act: 'look-out', at: BLAZE, note: ours('Не решается подойти: у огня чужие солдаты.', CAMPS, SEGUR('60')) } },
        { t: 14, bare: true, by: [[4.9, 12.6], [5.75, 11.2]], face: BLAZE, does: { act: 'bow', at: BLAZE, note: ours('Снимает шапку и кланяется.', 'Наше допущение: поклон при встрече — обычай времени.', SEGUR('60')) } },
        { t: 30, face: 'mess-2', does: { act: 'wait', with: 'mess-2', note: ours('Берёт чарку: здесь пьют из его города.', CAMPS, SEGUR('60')) } },
        { t: 44, face: BLAZE, does: { act: 'warm', at: BLAZE, note: once('Греется у чужого огня.', 'Сегюр, т. II, с. 60; этот человек наш.', SEGUR('60')) } },
        { t: 74, by: [[4.9, 12.6], [4.7, 14.9]] }] },
    } },
  { id: 'loot', round: 84,
    tells: ours('Солдат продаёт погорельцу вещь из его же дома. Тот идёт советоваться к своим и возвращается ни с чем.', '«Продавали у них на глазах вещи, взятые из их же домов» — Э. Лабом, p. 214, перевод редакции; торг и отказ — наши.', LAB('214')),
    cast: {
      seller: { steps: [
        { t: 0, does: 0 },
        { t: 22, does: { act: 'count', holds: 'coins', note: ours('Пересчитывает дневную выручку.', 'Наше допущение.', LAB('214')) } },
        { t: 48, does: { act: 'talk', with: 'refugee-4', note: ours('Сбавляет цену.', 'Наше допущение.', LAB('214')) } },
        { t: 66, does: 0 }] },
      'refugee-4': { pose: 'carry', steps: [
        { t: 0, does: 0 },
        { t: 16, by: [[5.2, 39.2], [3.8, 38.4], [3.35, 38.35]], face: 'refugee-6', does: { act: 'talk', with: 'refugee-6', note: ours('Спрашивает жену: выкупить своё или беречь деньги на хлеб?', 'Наше допущение: погорельцы остались «без крова, без помощи» — p. 214.', LAB('214')) } },
        { t: 42, by: [[3.8, 38.4], [5.2, 39.2], [6.29, 40.29]], face: 'seller', does: 0 }] },
      'refugee-6': { pose: 'carry', steps: [
        { t: 0, does: { act: 'look-out', at: [44, 46], note: ours('Оглядывается на город.', 'Наше допущение.', LAB('214')) } },
        { t: 20, face: [3.35, 38.35], does: { act: 'listen', with: 'refugee-4', note: ours('Слушает мужа и качает головой.', 'Наше допущение.', LAB('214')) } },
        { t: 46, face: 'refugee-4', does: 0 }] },
    } },
  { id: 'dispatch', round: 92,
    tells: ours('В саду офицер штаба читает донесение: Кутузов повернул на юг. Он велит седлать лошадь.', '«Il apprend que Kutusof, après avoir fui vers l’orient, a tourné subitement vers le midi» — Сегюр, т. II, с. 56—57, перевод редакции; штабы в беседках сада — Э. Лабом, p. 222. Что донесение прошло через этого офицера, — наше.', SEGUR('56–57'), LAB('222')),
    cast: {
      aide: { steps: [
        { t: 0, does: 0 },
        { t: 20, face: [20.3, -39.05], does: { act: 'signal', at: [20.3, -39.05], note: ours('Зовёт солдата от лошадей.', 'Наше допущение.', LAB('222')) } },
        { t: 34, face: 'groom', does: { act: 'talk', with: 'groom', goal: 'Отвезти донесение императору, во дворец.', note: ours('Велит седлать.', 'Наше допущение; сама весть — Сегюр, т. II, с. 56—57.', SEGUR('56–57')) } },
        { t: 50, does: 0 }] },
      groom: { steps: [
        { t: 0, does: 0 },
        { t: 24, by: [[19.9, -38.35], [15.0, -38.5], [10.1, -38.55]], face: 'aide', does: { act: 'listen', with: 'aide', note: ours('Слушает приказ.', 'Наше допущение.', LAB('222')) } },
        { t: 50, by: [[15.0, -38.5], [19.9, -38.35], [20.3, -39.05]], does: { act: 'make', holds: 'none', note: ours('Поправляет сбрую.', 'Лошади под липами — p. 222; работа наша.', LAB('222')) } }] },
    } },
] };

/* ———— Maloyaroslavets, the evening of 12 (24) October ———— */
const EVENING = 'Час, место и порядок — наши.';
const SOLDIER_1812 = NOBODY + 'Мундир — по листу Висковатова «Гренадер, 1809» (ч. 10, рис. 1314). ', SOLDIER_AT: Provenance = at('viskovatov-10', 'рис. 1314 «Гренадер, 1809»');
const konovnitsyn: Figure = { id: 'konovnitsyn', space: 'gate', dress: 'general-1812', pose: 'stand', at: [-5.1, 3.2], turn: -20, height: 1.76,
  note: once('Коновницын: ему Кутузов поручил очистить город.', 'Лицо, рост и приметы — по портрету эпохи (см. «Облик +»). «Призвав Коновницына, фельдмаршал сказал ему…» — Михайловский-Данилевский, ч. 3, с. 290. Генеральский мундир — по листу Висковатова (ч. 10, рис. 1307). ' + EVENING, MD3('290'), at('viskovatov-10', 'рис. 1307 «Штаб-офицер и генерал гренадерских полков, 1807–1811»')) };
const LOG: [number, number] = [-7.08, 27.45];
const wounded: Figure = { id: 'wounded', space: 'gate', dress: 'grenadier-1812', pose: 'sit', at: LOG, turn: 99, height: 1.7, years: 24, wears: { hat: 'bare', kit: 'off', bound: ['head'] },
  note: ours('Раненый: его вывели из города к огню.', SOLDIER_1812 + '«В нашей и неприятельской армии выбыло из строя тысяч по пяти» — Михайловский-Данилевский, ч. 3, с. 290. Этот человек и его рана — наши.', MD3('290'), SOLDIER_AT) };
const comrade: Figure = { id: 'comrade', space: 'gate', dress: 'grenadier-1812', pose: 'stand', at: [-6.0, 26.75], turn: 57, height: 1.74, years: 33, wears: { hat: 'forage', kit: 'off', bound: ['arm'] },
  note: ours('Солдат того же полка: он вывел раненого.', SOLDIER_1812 + 'Утомлённых сражением сменял к ночи 8-й корпус — Михайловский-Данилевский, ч. 3, с. 290. Этот человек наш.', MD3('290'), SOLDIER_AT) };

const maloyaroslavets: Tales = { people: [konovnitsyn, wounded, comrade], stories: [
  { id: 'order', round: 100,
    tells: once('Кутузова упрашивают уйти из-под пуль, он не слушает. Он зовёт Коновницына и просит его очистить город.', '«Тщетно упрашивали его удалиться из-под выстрелов» — ч. 3, с. 288; приказ Коновницыну и слова — с. 290. По книге это было до того, как в город пошёл 8-й корпус; здесь минуты сжаты. ' + EVENING, MD3('288, 290')),
    cast: {
      'staff-1': { steps: [
        { t: 0, does: 0 },
        { t: 24, face: [-4.75, -4.85], does: { act: 'wait', with: 'konovnitsyn', note: ours('Замолкает: фельдмаршал отдаёт приказ.', EVENING, MD3('290')) } },
        { t: 66, face: 'kutuzov', does: 0 }] },
      kutuzov: { steps: [
        { t: 0, does: 0 },
        { t: 22, face: [-4.75, -4.85], does: { act: 'talk', with: 'konovnitsyn', says: '«Ты знаешь, как я тебя берегу и всегда упрашиваю не кидаться в огонь, но теперь прошу тебя очистить город».', note: once('Просит Коновницына взять город.', 'Михайловский-Данилевский, ч. 3, с. 290; орфография современная.', MD3('290')) } },
        { t: 48, does: { act: 'look-out', with: 'konovnitsyn', note: ours('Смотрит ему вслед.', 'Наше допущение.', MD3('290')) } },
        { t: 64, face: [-2, -60], does: 0 }] },
      konovnitsyn: { steps: [
        { t: 0, does: { act: 'look-out', at: [-2, -40], note: ours('Ждёт с войсками у дороги.', EVENING, MD3('290')) } },
        { t: 8, by: [[-4.9, -1.2], [-4.75, -4.85]], face: 'kutuzov', does: { act: 'listen', with: 'kutuzov', goal: 'Повести пехотную дивизию в горящий город.', note: once('Слушает приказ.', 'С. 290.', MD3('290')) } },
        { t: 48, by: [[-4.9, -1.2], [-4.2, 3.4]], face: [-1.4, -8], does: { act: 'signal', at: [-1.4, -8], note: ours('Подаёт знак: вперёд, в город.', 'Коновницын «повёл с собою» дивизию и «оттеснил французов» — с. 290; жест наш.', MD3('290')) } },
        { t: 82, by: [[-5.1, 3.2]] }] },
    } },
  { id: 'charge', round: 88,
    tells: ours('Канонир бегом несёт заряд от повозки к крайнему орудию. Его ждут: у заставы может показаться неприятель.', 'Козен велел зарядить четыре орудия картечью и «до конца сражения не дозволял неприятелю показываться из заставы» — ч. 3, с. 287. Кто подносил заряды и как, не записано.', MD3('287')),
    cast: {
      'carrier-1': { pose: 'walk', steps: [
        { t: 0, face: [8.2, 11], does: { act: 'pick', note: ours('Берёт заряд с повозки.', 'Наше допущение.', MD3('287')) } },
        { t: 13, by: [[7.6, 3.0], [7.9, -8.2], [8.5, -10.9]], face: 'gunner-4-1', does: { act: 'carry', holds: 'charge', with: 'gunner-4-1', note: ours('Несёт картечь к орудию и отдаёт канониру.', 'Картечь — с. 287; этот канонир наш.', MD3('287')) } },
        { t: 42, does: { act: 'wait', with: 'gunner-4-1', note: ours('Переводит дух.', 'Наше допущение.', MD3('287')) } },
        { t: 52, by: [[7.9, -8.2], [7.6, 3.0], [7.4, 8.4]] }] },
      'gunner-4-1': { steps: [
        { t: 0, does: 0 },
        { t: 26, face: [8.5, -10.9], does: { act: 'wait', with: 'carrier-1', note: ours('Торопит: скорее!', 'Наше допущение.', MD3('287')) } },
        { t: 42, face: [9.8, -13], does: { act: 'make', holds: 'charge', note: ours('Готовит заряд к стволу.', 'Наше допущение; картечь — с. 287.', MD3('287')) } },
        { t: 62, face: [9.8, -54], does: { act: 'look-out', at: [0, -34], note: ours('Следит за заставой.', '«…не дозволял неприятелю показываться из заставы» — с. 287.', MD3('287')) } }] },
    } },
  { id: 'wounded', round: 108,
    tells: ours('Раненого вывели из города к чужому огню. Товарищ поит его, а солдат у костра делится хлебом.', 'Потери — «тысяч по пяти» с каждой стороны, перестрелка «вокруг обгорелых труб» до одиннадцатого часа — ч. 3, с. 290; биваки у города — с. 292. Эти трое и их встреча — наши.', MD3('290, 292')),
    cast: {
      wounded: { pose: 'sit', steps: [
        { t: 0, does: { act: 'doze', note: ours('Клонит в сон у тепла.', 'Наше допущение; ночь была тёплая — с. 292.', MD3('292')) } },
        { t: 22, does: { act: 'drink', holds: 'charka', note: ours('Пьёт, что дал товарищ.', 'Наше допущение.', MD3('290')) } },
        { t: 58, does: { act: 'eat', holds: 'bread', note: ours('Ест чужой хлеб.', 'Наше допущение.', MD3('292')) } },
        { t: 88, does: { act: 'listen', with: 'comrade', note: ours('Слушает пальбу и товарища.', 'Перестрелка длилась до одиннадцатого часа — с. 290.', MD3('290')) } }] },
      comrade: { steps: [
        { t: 0, does: { act: 'look-out', with: 'wounded', note: ours('Смотрит, не хуже ли ему.', 'Наше допущение.', MD3('290')) } },
        { t: 14, does: { act: 'hand', holds: 'charka', with: 'wounded', note: ours('Подаёт ему чарку.', 'Наше допущение.', MD3('290')) } },
        { t: 30, by: [[-5.0, 24.0], [-4.6, 21.0]], face: [-2, -40], does: { act: 'look-out', at: [-2, -40], mind: 'Там его полк.', note: ours('Выходит к дороге посмотреть на город.', 'Перестрелка «посреди пламени» — с. 290; этот человек наш.', MD3('290')) } },
        { t: 68, by: [[-5.0, 24.0], [-6.0, 26.75]], face: 'wounded', does: { act: 'talk', with: 'wounded', note: ours('Рассказывает: полки в городе сменяют.', '8-й корпус шёл «сменить утомлённые сражением войска» — с. 290.', MD3('290')) } },
        { t: 96, does: 0 }] },
      'bivouac-4': { steps: [
        { t: 0, does: 0 },
        { t: 44, by: [[-7.3, 26.1], [-6.6, 26.3]], face: LOG, does: { act: 'hand', holds: 'bread', with: 'wounded', note: ours('Делится хлебом.', 'Наше допущение.', MD3('292')) } },
        { t: 64, by: [[-7.3, 26.1], [-8.35, 26.56]], does: 0 }] },
    } },
  /* H-28: the same night over the river: the emperor in the weaver's hut */
  { id: 'hut', round: 176,
    tells: once('Ночь в избе ткача. Бессьер докладывает: русских не сбить. Наполеон молчит, ходит и говорит Коленкуру то, чего не скажет маршалам.', 'Доклад Бессьера в одиннадцать вечера — Сегюр, т. II, с. 120—121; разговор с Коленкуром за час до рассвета — его мемуары, p. 171—172. Ночь здесь сжата в три минуты; кто где стоял, — наше.', SEGUR('120–121'), CAUL('171–172')),
    cast: {
      napoleon: { steps: [
        { t: 0, low: 'sit', does: { act: 'doze', note: ours('Сидит у стола, опустив голову.', 'Таким его видел Сегюр в той же избе на совете: «сидит у стола, голова опирается на руки, которые закрывают лицо» (т. II, с. 128, перевод редакции); что он сидел и этой ночью — наше допущение.', SEGUR('128')) } },
        { t: 15, face: hut(4.05, 3.2), does: { act: 'listen', with: 'bessieres', note: once('Слушает доклад.', 'Сегюр, т. II, с. 120—121.', SEGUR('120–121')) } },
        { t: 30, low: 'up', does: { act: 'talk', with: 'bessieres', says: '«О небо! Хорошо ли вы видели? Правда ли это? Вы мне за это отвечаете?»', note: once('Всплёскивает руками.', '«O ciel!.. avez-vous bien vu? est-il bien vrai? m’en répondez-vous?» — Сегюр, т. II, с. 121, перевод редакции.', SEGUR('121')) } },
        { t: 56, face: hut(4.7, 0), does: { act: 'wait', holds: 'none', mind: '«Кутузов, старик, скиф, его опередил!»', note: once('Скрестил руки, опустил голову и застыл.', 'Сегюр, т. II, с. 121, перевод редакции; мысли императора передаёт Сегюр.', SEGUR('121')) } },
        { t: 84, by: [hut(3.6, 2.5), hut(3.35, 3.55)] },
        { t: 96, by: [hut(4.5, 3.35), hut(5.45, 3.1)], face: hut(4.45, 3.75), does: { act: 'talk', with: 'caulaincourt', says: '«Плохо дело. Я каждый раз бью русских, но это ни к чему не ведёт».', note: once('Говорит Коленкуру наедине.', '«This is a bad business. I beat the Russians every time, but that doesn’t get me anywhere» — Коленкур, p. 171, перевод редакции с английского издания. У Коленкура они одни; часовой и маршалы рядом — наше.', CAUL('171')) } },
        { t: 124, does: { act: 'argue', with: 'caulaincourt', says: '«Этот чёрт Кутузов боя не примет! Велите подать лошадей, едем!»', note: once('Хочет ехать к аванпостам, не дожидаясь рассвета.', '«That devil Kutusof will never make a fight of it! Fetch the horses» — Коленкур, p. 172, перевод редакции с английского издания.', CAUL('172')) } },
        { t: 150, by: [hut(4.6, 2.75), hut(4.6, 1.94)], face: hut(4.6, 1.0), low: 'sit' }] },
      bessieres: { steps: [
        { t: 0, does: { act: 'wait', with: 'napoleon', note: ours('Вошёл с темноты и ждёт, пока император поднимет голову.', 'Наше допущение; вошёл он в одиннадцать вечера — Сегюр, т. II, с. 120.', SEGUR('120')) } },
        { t: 7, by: [hut(4.05, 3.2)], face: 'napoleon', does: { act: 'talk', with: 'napoleon', says: '«Она неприступна!»', note: once('Докладывает о русской позиции.', '«Elle est inattaquable!» — Сегюр, т. II, с. 121, перевод редакции.', SEGUR('121')) } },
        { t: 30, does: { act: 'listen', with: 'napoleon', note: once('Слушает, как император не верит.', 'Сегюр, т. II, с. 121.', SEGUR('121')) } },
        { t: 46, does: { act: 'talk', with: 'napoleon', says: '«Трёхсот гренадеров хватит там, чтобы остановить целую армию».', note: once('Повторяет и отвечает за свои слова.', '«Trois cents grenadiers suffiraient là pour arrêter une armée» — Сегюр, т. II, с. 121, перевод редакции.', SEGUR('121')) } },
        { t: 68, by: [hut(4.62, 4.9)], face: 'napoleon', does: { act: 'wait', with: 'napoleon', note: once('Ждёт слова, которого так и не будет.', 'После долгого молчания Наполеон отпустил маршалов, «не объявив им своего мнения» — Михайловский-Данилевский, ч. 3, с. 291.', MD3('291')) } }] },
      caulaincourt: { steps: [
        { t: 0, does: { act: 'wait', holds: 'cap', note: ours('Стоит у холста: могут позвать в любую минуту.', 'За ним посылали несколько раз — Коленкур, p. 171; место наше.', CAUL('171')) } },
        { t: 88, by: [hut(3.1, 4.4), hut(4.2, 3.95)], face: hut(5.45, 3.1), does: { act: 'listen', with: 'napoleon', note: once('Слушает то, чего император не говорит при всех.', 'Коленкур, p. 171.', CAUL('171')) } },
        { t: 136, does: { act: 'talk', with: 'napoleon', goal: 'Уговорить его дождаться рассвета.', note: once('Просит подождать: темно, и никто не знает, где стоят корпуса.', 'Коленкур, p. 172, пересказ редакции.', CAUL('172')) } },
        { t: 158, by: [hut(3.1, 4.4), hut(2.6, 4.35)], face: hut(4.6, 1.94) }] },
    } },
] };

export const STORIES: Readonly<Record<string, Tales>> = { 'tarutino-1812': tarutino, 'fili-1812': fili, 'poklonnaya-1812': poklonnaya,
  'petrovsky-1812': petrovsky, 'maloyaroslavets-1812': maloyaroslavets };
