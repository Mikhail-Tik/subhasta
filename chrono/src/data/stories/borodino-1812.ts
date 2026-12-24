/* data/stories/borodino-1812.ts — people of the field of Borodino seen from an arm's length, 26 August (7 September) 1812 (BOARD H-38; field3d/vignettes.ts
   sets them on the ground, core/stories.ts lays the stories on them).

   The battery: Н. Любенков, «Рассказ артиллериста о деле Бородинском» (СПб., 1837), read on 24 December 2026 at archive.org
   (rasskazartilleristaodeleborodinskom3), pp. 30, 31, 36, 37, 42 and 43 against the pictures of the pages. Любенков served in the brigade that was hurried
   from the right flank to the left; he wrote twenty-five years later, and his style is of the 1830s. He stood «где прежде ещё грозный Воронцов с своими
   гренадерами… уничтожал колонны» (p. 30, note): the exact place and the hours are not written, so the spot by the ravine and the minutes are ours.
   What a ball did to Кульков is told in the notes and not shown. */
import type { Figure } from '../../types/sandbox';
import type { Vignette } from '../../field3d/vignettes';
import { at, once, ours } from './tell';

export const SOURCES = [
  { id: 'lyubenkov1837', title: 'Н. Любенков. Рассказ артиллериста о деле Бородинском. СПб.: Тип. Э. Праца и К°, 1837', url: 'https://archive.org/details/rasskazartilleristaodeleborodinskom3',
    note: 'Офицер лёгкой артиллерии, участник боя на левом фланге. Записано через 25 лет. Страницы 30, 31, 36, 37, 42 и 43 сверены по снимкам.' },
  { id: 'bogdanovich1859', title: 'М. И. Богданович. История Отечественной войны 1812 года. Т. 2. СПб., 1859', url: 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo72',
    note: 'Военный историк, не очевидец. Приводит слова Воронцова о Бородине. Страница 183 сверена по снимку.' },
  { id: 'ermolov1863', title: 'Записки Алексея Петровича Ермолова о войне 1812 года. 1863', url: 'https://archive.org/details/zapiskialeksejapetrovichaermolovaovojne173',
    note: 'Начальник штаба 1-й армии, был при Бородине. Страница 79 сверена по снимку.' },
] as const;

const LYU = (pages: string) => at('lyubenkov1837', `с. ${pages}`);
const BOG = at('bogdanovich1859', 'с. 183'), ERM = at('ermolov1863', 'с. 79');
const HERE = 'Место, порядок и жест — наши.', NOBODY = 'Лицо ни с кого не списано. ', COAT = 'Мундир — как у конной артиллерии: пешая отличалась мелочами, которых фигура не передаёт.';
const gunner = (id: string, spot: [number, number], turn: number, height: number, years: number, note: Figure['note']): Figure =>
  ({ id, space: 'field', dress: 'guard-horse-gunner-1812', pose: 'stand', at: spot, turn, height, years, note });

/* the gun stands at the zero, its muzzle to the west (−x); metres to the east and to the south of it */
const officer: Figure = { id: 'lyubenkov', space: 'field', dress: 'guard-horse-officer-1812', pose: 'stand', at: [2.1, -2.7], turn: 90, height: 1.74, years: 24,
  note: once('Николай Любенков, артиллерийский офицер. Через двадцать пять лет он запишет этот день.', NOBODY + COAT, LYU('30—43')) };
const loader = gunner('kanonir-2', [-1.5, 1.35], 40, 1.71, 27, ours('Канонир с зарядом.', NOBODY + 'Расчёт у орудия — Любенков, с. 30; этот человек — наш. ' + COAT, LYU('30')));
const third = gunner('kanonir-3', [1.7, 1.5], 70, 1.76, 38, ours('Старый канонир у хобота лафета.', NOBODY + 'Этот человек — наш. ' + COAT, LYU('30')));
const west: [number, number] = [-60, 4];

const before: Vignette = {
  id: 'borodino-battery', at: { lat: 55.50905, lng: 35.82985 }, from: 10 * 60 + 40, to: 12 * 60 + 40,
  things: [{ kind: 'gun', at: [0, 0], turn: 90 }, { kind: 'chest', at: [3.6, 2.6], turn: 12 }],
  people: [
    gunner('kulkov', [-1.55, -1.15], 88, 1.73, 22, once('Бомбардир Кульков, «молодой храбрый солдат». Товарищи любили его «за храбрость и добрые качества».', NOBODY + 'Любенков, с. 36—37. ' + COAT, LYU('36—37'))),
    officer, loader, third,
    { id: 'baggovut', space: 'field', dress: 'general-1812', pose: 'stand', at: [8.6, -5.2], turn: 80, height: 1.76, years: 51, wears: { hat: 'bicorne' },
      note: once('Генерал Карл Фёдорович Багговут, командир корпуса. Под Тарутином через полтора месяца его убьёт одним из первых ядер.', NOBODY + 'Любенков, с. 31: «прискакал к нам». Лошади здесь нет: он спешился — это наше.', LYU('31')) },
  ],
  tales: { stories: [
    { id: 'bride', round: 140,
      tells: once('Орудие заряжено, пушки на минуту смолкли. Бомбардир Кульков опёрся на банник и думает о невесте. Офицер это угадал.', 'Любенков, с. 36. Разговор — его запись. Вскоре ядро убило Кулькова; сцена останавливается раньше. ' + HERE, LYU('36')),
      cast: {
        'kanonir-2': { steps: [
          { t: 0, does: { act: 'carry', holds: 'charge', note: ours('Несёт заряд от передка к дулу.', HERE, LYU('30')) } },
          { t: 3, by: [[-1.9, 1.7], [-1.95, 0.62]], face: [-1.2, 0.1], does: { act: 'pick', note: ours('Вкладывает заряд в дуло.', HERE, LYU('30')) } },
          { t: 13, by: [[-1.9, 1.7], [-1.5, 1.35]], face: west, does: { act: 'look-out', at: west, note: ours('Отошёл в сторону от дула.', HERE, LYU('30')) } },
          { t: 60, does: { act: 'wait', note: ours('Ждёт команды.', HERE, LYU('30')) } },
          { t: 108, by: [[-1.2, 2.3], [2.4, 2.9]], face: [3.6, 2.6], does: { act: 'pick', note: ours('Берёт из ящика новый заряд.', HERE, LYU('30')) } },
          { t: 124, by: [[-1.2, 2.3], [-1.5, 1.35]], does: 0 }] },
        kulkov: { steps: [
          { t: 0, does: { act: 'hold', holds: 'sponge', note: ours('Ждёт с банником, пока вложат заряд.', HERE, LYU('36')) } },
          { t: 14, by: [[-1.86, -0.38]], face: [-0.86, 0.62], does: { act: 'ram', note: ours('Досылает заряд банником.', 'Как заряжали, Любенков не описывает; приём — обычный для дульной пушки. ' + HERE, LYU('30')) } },
          { t: 32, by: [[-1.55, -1.15]], face: west, does: { act: 'hold', holds: 'sponge', note: once('Опёрся на банник и задумался.', 'Любенков, с. 36.', LYU('36')) } },
          { t: 54, does: { act: 'hold', holds: 'sponge', with: 'lyubenkov', says: '«Точно так, Ваше Благородие; жалко, когда больше с ней не увижусь».', note: once('Отвечает офицеру.', 'Любенков, с. 36.', LYU('36')) } },
          { t: 74, does: 2 },
          { t: 86, does: { act: 'hold', holds: 'sponge', with: 'lyubenkov', says: '«Нет, Ваше Благородие, лучше света не увидеть, чем отдать её бусурманам».', note: once('Отвечает и крепче берётся за банник.', 'Любенков, с. 36; жест — наш.', LYU('36')) } },
          { t: 108, does: { act: 'hold', holds: 'sponge', at: west, goal: 'Прочистить ствол и зарядить, как только прикажут.', note: ours('Смотрит туда, откуда пойдёт неприятель.', HERE, LYU('36')) } }] },
        lyubenkov: { steps: [
          { t: 0, face: west, does: { act: 'look-out', at: west, note: ours('Следит за дымом впереди.', HERE, LYU('35—36')) } },
          { t: 37, by: [[0.2, -2.7], [-0.75, -2.35]], face: 'kulkov', does: { act: 'talk', with: 'kulkov', says: '«Ты думаешь о суженой!»', note: once('Угадал: он знал бомбардира давно.', 'Любенков, с. 36.', LYU('36')) } },
          { t: 54, does: { act: 'listen', with: 'kulkov', note: once('Слушает.', 'Любенков, с. 36.', LYU('36')) } },
          { t: 70, does: { act: 'talk', with: 'kulkov', says: '«Бей больше французов, чтобы они её у тебя не отняли».', note: once('Подбадривает.', 'Любенков, с. 36.', LYU('36')) } },
          { t: 86, does: 2 },
          { t: 110, by: [[0.2, -2.7], [2.1, -2.7]], face: west, does: 0 }] },
      } },
    { id: 'hot', round: 124,
      tells: once('Багговут спросил, не жарко ли. Ему ответили шуткой. Он обещал подкрепление и велел не отступать ни на шаг.', 'Любенков, с. 31. Кто отвечал, он не пишет: «отвечали мы»; здесь отвечает старый канонир. ' + HERE, LYU('31')),
      cast: {
        baggovut: { steps: [
          { t: 0, does: { act: 'look-out', at: west, note: ours('Осматривает батарею.', HERE, LYU('31')) } },
          { t: 14, by: [[5.4, -1.2], [3.5, 0.5]], face: 'kanonir-3', does: { act: 'talk', with: 'kanonir-3', says: '«У вас очень жарко».', note: once('Говорит с расчётом.', 'Любенков, с. 31.', LYU('31')) } },
          { t: 40, does: { act: 'listen', with: 'kanonir-3', note: ours('Услышал шутку.', HERE, LYU('31')) } },
          { t: 56, does: { act: 'talk', with: 'kanonir-3', says: '«Вам нужно подкрепление, стойте, братцы, ни шагу, вы изумляете неприятеля».', note: once('Обещает помощь и велит стоять.', 'Любенков, с. 31.', LYU('31')) } },
          { t: 84, by: [[5.4, -1.2], [8.6, -5.2]], face: west, does: 0 }] },
        'kanonir-3': { steps: [
          { t: 0, does: { act: 'wait', note: ours('Переводит дух.', HERE, LYU('35')) } },
          { t: 22, face: [3.5, 0.5], does: { act: 'listen', with: 'baggovut', note: ours('Вытянулся: перед ним генерал.', HERE, LYU('31')) } },
          { t: 40, does: { act: 'talk', with: 'baggovut', says: '«Мы греемся с неприятелем».', note: once('Отшучивается.', 'Любенков, с. 31: «отвечали мы».', LYU('31')) } },
          { t: 56, does: 1 },
          { t: 86, face: west, does: 0 }] },
      } },
  ] },
};

const after: Vignette = {
  id: 'borodino-battery-after', at: before.at, from: before.to, to: 17 * 60,
  things: [...before.things!, { kind: 'grave', at: [6.4, -3.4], turn: 90 }],
  people: [officer, loader, third,
    gunner('kanonir-4', [5.3, -4.5], -60, 1.69, 25, ours('Канонир без кивера: он только что рыл землю тесаком.', NOBODY + 'Любенков, с. 37: могилу рыли тесаками; этот человек — наш. ' + COAT, LYU('37'))),
    { id: 'pekhotinets', space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: [5.9, 3.9], turn: 60, height: 1.72, years: 31,
      note: once('Солдат, который отдал врагу последний хлеб. За Бородино он получил Георгия.', NOBODY + 'Любенков, с. 42—43: полка и имени он не называет.', LYU('42—43')) },
    { id: 'plennyi', space: 'field', dress: 'fr-guard-grenadier', pose: 'sit', at: [3.62, 2.62], turn: -110, height: 1.7, years: 26, wears: { hat: 'bare', kit: 'off', bound: ['arm'] },
      note: once('Пленный француз, раненный в этом бою. Он просил хлеба.', NOBODY + 'Любенков, с. 42—43: ему оторвало ногу. Этого мы не показываем: у фигуры перевязана рука. Мундир — синий с белыми отворотами, полк не назван.', LYU('42—43')) },
  ],
  tales: { stories: [
    { id: 'cross', round: 116,
      tells: once('Кулькова убило ядром. Товарищи вырыли тесаками неглубокую могилу и поставили крест из расщеплённого кола. Через минуту они снова у пушек.', 'Любенков, с. 36—37. Кто стоял у могилы, он не пишет: люди наши. ' + HERE, LYU('36—37')),
      cast: {
        'kanonir-4': { steps: [
          { t: 0, does: { act: 'pick', note: once('Бросает последнюю горсть земли.', 'Любенков, с. 37.', LYU('37')) } },
          { t: 28, does: { act: 'cross-self', note: once('Крестится.', 'Любенков, с. 37: «солдаты перекрестились».', LYU('37')) } },
          { t: 46, does: { act: 'wait', holds: 'none', says: '«Бог с тобою, Царство тебе небесное».', note: once('Прощается с товарищем.', 'Любенков, с. 37.', LYU('37')) } },
          { t: 66, face: west, does: { act: 'look-out', at: west, note: once('Поднял голову: «неприятель снова атаковал нас».', 'Любенков, с. 37.', LYU('37')) } },
          { t: 92, face: [6.4, -3.4], does: 2 }] },
        lyubenkov: { steps: [
          { t: 0, face: west, does: { act: 'look-out', at: west, note: ours('Не отрывает глаз от поля.', HERE, LYU('37')) } },
          { t: 14, face: [5.3, -4.5], does: { act: 'talk', with: 'kanonir-4', says: '«Не успеете, братцы, теперь. А успеете, делайте что знаете, мне теперь некогда».', note: once('Так он ответил, когда у него просили позволения похоронить Кулькова.', 'Любенков, с. 37.', LYU('37')) } },
          { t: 40, does: { act: 'wait', note: ours('Молчит.', HERE, LYU('37')) } },
          { t: 64, face: west, does: 0 }] },
      } },
    { id: 'bread', round: 100,
      tells: once('Раненый пленный просит хлеба. У батареи хлеба нет, обоз далеко. Солдат отдаёт ему последний кусок.', 'Любенков, с. 42—43. Где это было, он не пишет: место наше. ' + HERE, LYU('42—43')),
      cast: {
        plennyi: { pose: 'sit', steps: [
          { t: 0, does: { act: 'hand', holds: 'none', with: 'pekhotinets', note: once('Просит хлеба.', 'Любенков, с. 42.', LYU('42')) } },
          { t: 28, does: { act: 'listen', with: 'pekhotinets', note: ours('Слов не понимает, но хлеб понятен.', HERE, LYU('43')) } },
          { t: 44, does: { act: 'eat', holds: 'bread', note: ours('Ест.', HERE, LYU('43')) } },
          { t: 84, does: 1 }] },
        pekhotinets: { steps: [
          { t: 0, does: { act: 'wait', note: ours('Смотрит на пленного.', HERE, LYU('42')) } },
          { t: 12, by: [[4.95, 3.35]], face: 'plennyi', does: { act: 'hand', holds: 'bread', with: 'plennyi', says: '«На тебе, камрад, я с ногами, пока и достану где-нибудь, а тебе негде его взять».', note: once('Вынул кусок хлеба и отдаёт.', 'Любенков, с. 43. Офицер знал, что кусок последний, и обнял солдата.', LYU('43')) } },
          { t: 46, does: { act: 'look-out', with: 'plennyi', note: ours('Стоит рядом, пока тот ест.', HERE, LYU('43')) } },
          { t: 74, by: [[5.9, 3.9]], face: west, does: 0 }] },
      } },
  ] },
};

/* ———— behind the northern flèche, from the first cannonade to the hour when Ney's men broke in ———— the zero is at the gorge; the guns and the ranks are the field's own ———— */
const WAY: [number, number] = [0.65, -0.76], far = (d: number): [number, number] => [3 + WAY[0] * d, -5 + WAY[1] * d];
const grenadier = (id: string, spot: [number, number], height: number, years: number, text = 'Гренадер сводной дивизии Воронцова.'): Figure =>
  ({ id, space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: spot, turn: 90, height, years, note: ours(text, NOBODY + 'Богданович, с. 183: гренадерские батальоны стояли во флешах; этот человек — наш.', BOG) });
const bearer = (id: string, spot: [number, number], height: number, years: number): Figure =>
  ({ id, space: 'field', dress: 'militia-1812', pose: 'stand', at: spot, turn: -40, height, years, wears: { kit: 'off' }, note: ours('Ратник Московского ополчения. Он уносит раненых.', NOBODY + 'Ермолов, с. 79: ополчение с пиками раздали по корпусам «для принятия раненых»; этот человек — наш.', ERM) });
const LITTER = 'Ермолов, с. 79. Шинель на двух пиках вместо носилок — наше предположение. ' + HERE;

const fleches: Vignette = {
  id: 'borodino-fleches', at: { lat: 55.50834, lng: 35.82633 }, from: 6 * 60, to: 8 * 60,
  things: [{ kind: 'chest', at: [5.2, 5.6], turn: 100 }],
  people: [
    { id: 'vorontsov', space: 'field', dress: 'general-1812', pose: 'stand', at: [4.4, 0.6], turn: 90, height: 1.8, years: 30, wears: { hat: 'bicorne' },
      note: once('Граф Михаил Семёнович Воронцов, 30 лет. Его гренадеры держат флеши. К концу восьмого часа он будет тяжело ранен штыком.', 'Богданович, с. 183. Лицо — по портрету мастерской Дау. ' + HERE, BOG) },
    grenadier('gren-1', [1.4, 1.5], 1.79, 34), grenadier('gren-2', [1.5, 2.5], 1.75, 23), grenadier('gren-3', [1.4, 3.5], 1.81, 41, 'Старый гренадер. Он крестится перед атакой.'),
    bearer('ratnik-1', far(0), 1.72, 36), bearer('ratnik-2', far(-2.55), 1.7, 44),
    gunner('podnoschik', [4.3, 5.1], 60, 1.7, 21, ours('Подносчик зарядов.', NOBODY + 'Богданович, с. 178: пушки полковника Богуславского стояли во флешах; этот человек — наш. ' + COAT, at('bogdanovich1859', 'с. 178'))),
  ],
  borne: { by: ['ratnik-1', 'ratnik-2'], when: [0], who: { id: 'ranenyi', space: 'field', dress: 'grenadier-coat-1812', pose: 'stand', at: [0, 0], turn: 0, height: 1.74, years: 28, wears: { hat: 'bare', kit: 'off', bound: ['head'] },
    note: ours('Раненый гренадер.', NOBODY + LITTER, ERM) } },
  tales: { stories: [
    { id: 'count', round: 96,
      tells: once('Граф Воронцов обходит своих гренадер. Потом он напишет: «Мое сопротивление не могло быть продолжительно, но прекратилось не прежде, как с уничтожением моей дивизии».', 'Слова Воронцова — у Богдановича, с. 183. Что он делал в эту минуту, не записано. ' + HERE, BOG),
      cast: {
        vorontsov: { steps: [
          { t: 0, does: { act: 'look-out', at: west, note: ours('Смотрит, где строятся французы.', HERE, BOG) } },
          { t: 16, by: [[3.0, 1.4]], face: 'gren-1', does: { act: 'talk', with: 'gren-1', note: ours('Говорит с гренадером. Слова не записаны.', HERE, BOG) } },
          { t: 34, by: [[3.1, 2.6]], face: 'gren-2', does: { act: 'point', at: west, note: ours('Показывает, откуда ждать удара.', HERE, BOG) } },
          { t: 54, face: west, does: { act: 'wait', note: ours('Слушает канонаду.', HERE, BOG) } },
          { t: 74, by: [[4.4, 0.6]], face: west, does: 0 }] },
        'gren-1': { steps: [
          { t: 0, does: { act: 'wait', note: ours('Ждёт в строю.', HERE, BOG) } },
          { t: 20, face: [3.0, 1.4], does: { act: 'listen', with: 'vorontsov', note: ours('Вытянулся перед графом.', HERE, BOG) } },
          { t: 36, face: west, does: 0 }] },
        'gren-2': { steps: [
          { t: 0, does: { act: 'look-out', at: west, note: ours('Высматривает неприятеля в дыму.', HERE, BOG) } },
          { t: 36, face: [3.1, 2.6], does: { act: 'listen', with: 'vorontsov', note: ours('Слушает графа.', HERE, BOG) } },
          { t: 56, face: west, does: 0 }] },
      } },
    { id: 'cross', round: 64,
      tells: ours('Перед атакой старый гренадер крестится.', 'О гренадерах во флешах так никто не написал. Любенков пишет о своих солдатах в этом бою: «солдаты перекрестились» (с. 37). ' + HERE, LYU('37')),
      cast: { 'gren-3': { steps: [
        { t: 0, does: { act: 'wait', note: ours('Молчит.', HERE, LYU('37')) } },
        { t: 14, does: { act: 'cross-self', note: ours('Крестится.', 'Любенков, с. 37, — о других солдатах того же боя. ' + HERE, LYU('37')) } },
        { t: 34, does: { act: 'look-out', at: west, note: ours('Смотрит на колонны.', HERE, LYU('37')) } },
        { t: 50, does: 0 }] } } },
    { id: 'wounded', round: 150,
      tells: once('Раненых уносят ратники Московского ополчения, чтобы солдаты не выходили из строя.', 'Ермолов, с. 79: «для принятия раненых, не отвлекая для того людей от фронта». Шинель на пиках — наше предположение. ' + HERE, ERM),
      cast: {
        'ratnik-1': { steps: [
          { t: 0, by: [far(46)], does: { act: 'carry', holds: 'poles', goal: 'Донести раненого за овраг, к Семёновскому.', note: once('Несёт раненого.', LITTER, ERM) } },
          { t: 66, does: { act: 'wait', note: ours('Раненого приняли дальше. Переводит дух.', HERE, ERM) } },
          { t: 74, by: [far(0)], does: { act: 'carry', holds: 'poles', goal: 'Вернуться за следующим.', note: ours('Идёт назад с пустой шинелью.', LITTER, ERM) } },
          { t: 138, does: 1 }] },
        'ratnik-2': { steps: [
          { t: 0, by: [far(43.45)], does: { act: 'carry', holds: 'poles', goal: 'Донести раненого за овраг, к Семёновскому.', note: once('Несёт раненого.', LITTER, ERM) } },
          { t: 66, does: { act: 'wait', note: ours('Переводит дух.', HERE, ERM) } },
          { t: 74, by: [far(-2.55)], does: { act: 'carry', holds: 'poles', goal: 'Вернуться за следующим.', note: ours('Идёт назад с пустой шинелью.', LITTER, ERM) } },
          { t: 138, does: 1 }] },
      } },
    { id: 'charges', round: 58,
      tells: once('Пушки во флешах бьют картечью. Подносчик бегает за зарядами.', 'Богданович, с. 178: головы французских колонн поражала картечь артиллерии полковника Богуславского. ' + HERE, at('bogdanovich1859', 'с. 178')),
      cast: { podnoschik: { steps: [
        { t: 0, face: [5.2, 5.6], does: { act: 'pick', note: ours('Берёт заряд из ящика.', HERE, at('bogdanovich1859', 'с. 178')) } },
        { t: 9, by: [[1, 6.4], [-7, 4.6]], face: west, does: { act: 'carry', holds: 'charge', note: ours('Несёт картечь к пушкам.', HERE, at('bogdanovich1859', 'с. 178')) } },
        { t: 28, by: [[1, 6.4], [4.3, 5.1]], face: [5.2, 5.6], does: { act: 'wait', note: ours('Переводит дух.', HERE, at('bogdanovich1859', 'с. 178')) } }] } } },
  ] },
};

export const VIGNETTES: readonly Vignette[] = [fleches, before, after];
