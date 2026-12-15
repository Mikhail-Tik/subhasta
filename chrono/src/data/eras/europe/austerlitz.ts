/**
 * Prologue of the 1812 cartridge. The day, clock and printed page references follow
 * data/research/v52/austerlitz_1805.json. Its md-1844-1805 record already comes from
 * sources.frame.generated.json. Do not link 1805 detachments to the 1812 order of battle.
 */
import type {
  BattleUnit, ClockTime, FieldFeature, GeoCoordinate, Provenance, SourceRecord, TacticalBattle,
} from '../../../types/chronoglobe';

export const austerlitzSources: SourceRecord[] = [
  {
    id: 'stutterheim-1807', sourceType: 'memoir', host: 'facsimile',
    authorOrInstitution: 'Карл фон Штуттерхайм, участник сражения',
    title: 'A Detailed Account of the Battle of Austerlitz. Пер. Дж. Пайн-Коффина. London, T. Goddard, 1807',
    year: 1807, url: 'https://archive.org/details/detailedaccounto00stut',
    note: 'Экземпляр Библиотеки Конгресса, LCCN 24009173. Текст сопоставлен с транскрипцией Project Gutenberg № 66641. Страницы по регистру v52. Для других эпизодов указаны ориентиры в тексте.',
  },
  {
    id: 'austerlitz-atlas', sourceType: 'map_dataset', host: 'official_site',
    authorOrInstitution: 'Archeologický atlas ČR · Národní památkový ústav',
    title: 'Podolí u Brna. Napoleonské bojiště, mohyla Žuráň a hradiště Santon',
    url: 'https://www.archeologickyatlas.cz/cs/lokace/podoli_bi_bojiste_mohyla_zuran_hradiste_santon',
    note: 'Вкладка Publikace, 100 zajímavých archeologických lokalit Moravy a Slezska, с. 286–288. Координаты даны для современных ориентиров. На юге поля исчезли два пруда.',
  },
  {
    id: 'austerlitz-clock', sourceType: 'academic_monograph', host: 'official_site',
    authorOrInstitution: 'Fondation Napoléon',
    title: 'Austerlitz, 2 December, 1805: a timeline',
    url: 'https://www.napoleon.org/en/history-of-the-two-empires/timelines/austerlitz-2-december-1805-a-timeline',
    note: 'Хронология кампании. Время движения отдельных колонн расходится с рассказом Штуттерхайма.',
  },
];

const day = '1805-12-02';
const md = (page: string): Provenance => ({ sourceId: 'md-1844-1805', citationDetail: 'С. ' + page, certainty: 'S' });
const st = (citationDetail: string): Provenance => ({ sourceId: 'stutterheim-1807', citationDetail, certainty: 'S' });
const atlas = (where: string): Provenance => ({
  sourceId: 'austerlitz-atlas', citationDetail: 'Podolí u Brna, с. 286–288. ' + where, certainty: 'S',
});
const timeline = (where: string): Provenance => ({
  sourceId: 'austerlitz-clock', citationDetail: 'December 1805, 1–2 December. ' + where, certainty: 'S',
});

const hill = (lat: number, lng: number): GeoCoordinate => ({ lat, lng });
const zuran = hill(49.17957, 16.73817); // 49°10′46.45″ N, 16°44′17.41″ E
const ridge = hill(49.12763, 16.76388); // 49°07′39.47″ N, 16°45′49.97″ E
const village = (id: string, name: string, lat: number, lng: number, modern: string): FieldFeature => ({
  id, kind: 'village', name, point: { lat, lng }, evidence: 'reconstruction',
  placed: modern + ' · приблизительно по современному селению. Границы застройки 1805 года не установлены.',
  provenance: atlas('Карта поля, ' + modern),
});

type Position = BattleUnit['positions'][number];
// S refers to a published place or direction. The symbol and interpolated route are explicitly schematic.
function at(time: ClockTime, timeLabel: string, lat: number, lng: number, state: Position['state'],
  place: string, provenance: Provenance): Position {
  return {
    time, timeLabel, coord: { lat, lng }, state, evidence: 'reconstruction', provenance,
    placed: place + '. Знак поставлен приблизительно. Точное место и путь между отметками неизвестны (U).',
  };
}

const centreAccount = st('С. 97–98. Четвёртая колонна и французская пехота перед Праценом.');
const fourth = st('Четвёртая колонна. Начало движения и встреча с французами у Працена, с. 97–98.');
const lossOfHeights = st('Бой за высоты. Два часа борьбы и отход четвёртой колонны в сторону Waschan.');
const guard = st('Блазовиц. Гвардия великого князя Константина и отход через Krzenowitz.');
const south = st('Левое крыло. Движение от Tellnitz к Aujest и отход части первой колонны к плотине.');

export const austerlitz: TacticalBattle = {
  id: 'austerlitz', chapterId: 'austerlitz', name: 'Аустерлицкое сражение',
  date: { start: day, precision: 'day' }, centre: { lat: 49.133, lng: 16.775 }, extentKm: 16,
  method: '20 ноября (2 декабря) 1805 года. Рельеф по современной съёмке Copernicus. Показаны избранные отряды. Места и ход событий взяты из описаний (S). Точные координаты войск, маршруты и минуты между эпизодами неизвестны (U). Строй и мундиры условны, число фигур не передаёт численность армий.',
  provenance: [md('175–206'), st('С. 80, 86, 97–98, 114. Ход боя.'), atlas('План и рельеф поля.'), timeline('7am – Circa 1pm.')],
  features: [
    {
      id: 'pratzen-front', kind: 'height', name: 'На склоне у Працена', point: { lat: 49.139, lng: 16.763 },
      placed: 'Точка обзора юго-западнее села. Привязка передовых отрядов к склону условна (U).',
      evidence: 'reconstruction', provenance: centreAccount,
    },
    {
      id: 'pratzen-ridge', kind: 'height', name: 'Праценские высоты', point: ridge, evidence: 'documented',
      placed: 'Pratecký kopec. Координаты современного ориентира на гребне.', provenance: atlas('Navigační bod, Pratecký kopec.'),
    },
    {
      id: 'zuran', kind: 'height', name: 'Курган Журань', point: zuran, evidence: 'documented',
      placed: 'Журань у Шлапаница. Координаты кургана взяты из чешского археологического атласа.',
      provenance: atlas('Navigační bod, Žuráň. О месте Наполеона см. также описание памятника.'),
    },
    village('pratzen', 'Працен', 49.141, 16.765, 'Prace'),
    village('telnitz', 'Тельниц', 49.102, 16.718, 'Telnice'),
    village('sokolnitz', 'Сокольниц', 49.114, 16.722, 'Sokolnice'),
    village('blasowitz', 'Блазовиц', 49.166, 16.786, 'Blažovice'),
    village('aujest', 'Аугест', 49.104, 16.757, 'Újezd u Brna'),
    {
      id: 'slavkov', kind: 'town', name: 'Аустерлиц', point: { lat: 49.15481, lng: 16.87561 },
      evidence: 'documented', placed: 'Современный Славков-у-Брна. Метка стоит у замка на востоке поля.',
      provenance: atlas('Navigační bod, Slavkov zámek.'),
    },
  ],
  phases: [
    {
      time: '06:30', timeLabel: 'перед рассветом', title: 'Туман в долинах',
      text: 'Ветра нет. Холодный туман скрывает и низины, и высоты. Внизу, у Тельница, за виноградниками начинаются дома.',
      evidence: 'mentioned', provenance: md('175. О погоде. О виноградниках см. Штуттерхайм, эпизод боя за Tellnitz.'),
    },
    {
      time: '07:00', timeLabel: 'с семи часов', title: 'С высот к двум деревням',
      text: 'Колонны союзников идут к Тельницу и Сокольницу. Чем ближе к деревням, тем шире промежутки между колоннами. Штуттерхайм относит начало движения к семи.',
      evidence: 'mentioned', provenance: st('С. 80. Сравните время у Михайловского-Данилевского, с. 177.'),
    },
    {
      time: '07:30', timeLabel: 'на восходе', title: '«Солнце Аустерлица»',
      text: 'С кургана у Шлапаница Наполеон всматривается в туман. Когда солнце освещает вершины, становится видно, как редеют ряды на высотах.',
      evidence: 'mentioned', provenance: md('177. Восход солнца. Точная минута в книге не названа.'),
    },
    {
      time: '08:30', timeLabel: 'около половины девятого', title: 'У Тельница и на плато',
      text: 'Внизу союзники ведут бой за Тельниц. На другом участке поля Наполеон посылает Сульта к Праценским высотам.',
      evidence: 'mentioned', provenance: timeline('7am, 8am, 8-30am. О Дохтурове у Тельница см. Михайловский-Данилевский, с. 178.'),
    },
    {
      time: '09:00', timeLabel: 'около девяти', title: 'Встреча у Працена',
      text: 'У деревни передовые части Милорадовича видят внизу французскую пехоту. Она уже поднимается навстречу. С четвёртой колонной идут Кутузов и Александр I.',
      evidence: 'mentioned', provenance: centreAccount,
    },
    {
      time: '11:00', timeLabel: 'около одиннадцати', title: 'Высоты потеряны',
      text: 'После двух часов боя четвёртая колонна отходит. Штуттерхайм запомнил тяжёлую глину на склонах. В ней увязли колёса.',
      evidence: 'mentioned', provenance: lossOfHeights,
    },
    {
      time: '13:00', timeLabel: 'днём, час условный', title: 'Гвардия у Блазовица',
      text: 'Севернее Працена в бой вступает русская гвардия. После столкновения с французской конницей она отходит к Аустерлицу.',
      evidence: 'mentioned', provenance: guard,
    },
    {
      time: '15:30', timeLabel: 'к вечеру, час условный', title: 'Мост и лёд у Аугеста',
      text: 'Левое крыло отступает. У переправы рушится мост. Часть людей выходит на лёд. На современной карте прежних прудов уже нет.',
      evidence: 'mentioned', provenance: md('204. О переменах ландшафта см. Podolí u Brna, с. 288.'),
    },
    {
      time: '17:30', timeLabel: 'в шестом часу вечера', title: 'Поле в темноте',
      text: 'Сражение завершается поражением русско-австрийской армии. На поле в темноте загораются бивачные огни французов.',
      evidence: 'mentioned', provenance: md('206.'),
    },
  ],
  hq: [
    {
      who: 'Наполеон I', personId: 'napoleon', time: '07:30', timeLabel: 'на восходе',
      coord: zuran, place: 'Курган Журань у Шлапаница', evidence: 'mentioned',
      placed: 'На карте отмечен сам курган. Точная точка наблюдения неизвестна (U).',
      provenance: atlas('Žuráň, описание и координаты. Сопоставлено с Михайловским-Данилевским, с. 177.'),
    },
    {
      who: 'М. И. Кутузов', personId: 'kutuzov', time: '09:00', timeLabel: 'около девяти',
      coord: { lat: 49.142, lng: 16.769 }, place: 'При четвёртой колонне у Працена',
      placed: 'Приблизительно по положению головы колонны. Точная точка неизвестна (U).',
      evidence: 'reconstruction', provenance: fourth,
    },
    {
      who: 'Александр I', personId: 'alexander-i', time: '09:00', timeLabel: 'около девяти',
      coord: { lat: 49.143, lng: 16.77 }, place: 'С пехотой четвёртой колонны',
      placed: 'Знаки императора и Кутузова разнесены для чтения. Расстояние между ними неизвестно (U).',
      evidence: 'reconstruction', provenance: fourth,
    },
  ],
  units: [
    {
      id: 'pratzen-miloradovich', side: 'russia', name: 'Пехота четвёртой колонны', arm: 'infantry', level: 'detachment',
      commander: 'М. А. Милорадович', commanderId: 'miloradovich',
      note: 'Показана часть русской пехоты. Всей русско-австрийской колонной командовал Коловрат.',
      positions: [
        at('08:00', 'к восьми', 49.146, 16.788, 'deployed', 'За третьей колонной', fourth),
        at('09:00', 'около девяти', 49.139, 16.76275, 'defending', 'У Працена', centreAccount),
        at('11:00', 'через два часа боя', 49.136, 16.772, 'withdrawing', 'Восточный склон высот', lossOfHeights),
        at('13:00', 'после потери высот', 49.13, 16.85, 'withdrawing', 'В сторону Вашана', lossOfHeights),
      ],
    },
    {
      id: 'pratzen-soult', side: 'coalition', name: 'Пехота корпуса Сульта', arm: 'infantry', level: 'detachment',
      commander: 'Жан де Дьё Сульт', note: 'Часть корпуса. На высоты поднимались дивизии Сент-Илера и Вандама.',
      positions: [
        at('08:30', 'около половины девятого', 49.14, 16.735, 'deployed', 'Из долины у Кобельница',
          st('К центру после взятия Сокольница. Движение Сульта через Kobelnitz и Puntowitz. Час по Fondation Napoléon.')),
        at('09:00', 'около девяти', 49.139, 16.757, 'attacking', 'Подъём перед Праценом', centreAccount),
        at('11:00', 'к концу боя за высоты', 49.135, 16.763, 'deployed', 'Между селом и вершиной', lossOfHeights),
      ],
    },
    {
      id: 'pratzen-dokhturov', side: 'russia', name: 'Пехота первой колонны', arm: 'infantry', level: 'detachment',
      commander: 'Д. С. Дохтуров', positions: [
        at('07:00', 'утром', 49.111, 16.766, 'deployed', 'На пути к Аугесту', st('Первая колонна на высотах у Klein-Hostieradeck. Начало движения, с. 80.')),
        at('08:30', 'к половине девятого', 49.102, 16.722, 'attacking', 'У Тельница', md('178–179.')),
        at('15:30', 'к вечеру', 49.095, 16.734, 'withdrawing', 'Между Тельницем и прежними прудами', south),
      ],
    },
    {
      id: 'pratzen-langeron', side: 'russia', name: 'Пехота второй колонны', arm: 'infantry', level: 'detachment',
      commander: 'А. Ф. Ланжерон', positions: [
        at('08:00', 'около восьми', 49.127, 16.761, 'deployed', 'На Праценских высотах', timeline('8am.')),
        at('09:00', 'утром', 49.114, 16.725, 'attacking', 'У Сокольница', st('Вторая и третья колонны у Sokolnitz.')),
        at('15:30', 'во время отхода', 49.105, 16.75, 'withdrawing', 'В направлении Аугеста', st('Остатки второй колонны отходят к Aujest.')),
      ],
    },
    {
      id: 'pratzen-bernadotte', side: 'coalition', name: 'Пехота корпуса Бернадота', arm: 'infantry', level: 'detachment',
      commander: 'Жан Батист Бернадот', positions: [
        at('08:30', 'утром', 49.167, 16.758, 'deployed', 'У Гиршиковица', st('Бернадот переходит мост у Girschikowitz.')),
        at('13:00', 'днём', 49.166, 16.782, 'attacking', 'У Блазовица', st('Взятие Blasowitz корпусом Бернадота.')),
      ],
    },
    {
      id: 'pratzen-guards', side: 'russia', name: 'Русская гвардия', arm: 'guard', level: 'detachment',
      commander: 'Великий князь Константин Павлович', positions: [
        at('08:00', 'утром', 49.154, 16.837, 'reserve', 'Высоты перед Аустерлицем', st('Исходное расположение гвардии между Krzenowitz и большой дорогой.')),
        at('13:00', 'днём', 49.163, 16.788, 'defending', 'У Блазовица', guard),
        at('15:30', 'после боя', 49.144, 16.83, 'withdrawing', 'К Крженовицу', guard),
      ],
    },
  ],
  strengths: [], losses: [],
  atmosphere: [
    {
      id: 'pratzen-dawn', date: day, kind: 'fog', where: 'field', from: '06:30', to: '07:30',
      rise: 20, fall: 60, strength: 0.62, evidence: 'mentioned',
      text: 'Холодный туман над полем. Первым свет показался на высотах.',
      timing: 'Перед зарёй и на восходе. Время, плотность и скорость рассеивания выбраны для показа.',
      provenance: [md('175, 177.')],
    },
    {
      id: 'telnitz-mist', date: day, kind: 'fog', where: 'valleys', from: '08:55', to: '09:05',
      rise: 10, fall: 20, strength: 0.5, evidence: 'reconstruction',
      text: 'У Тельница низина снова скрылась в тумане.',
      timing: 'Около девяти у Тельница. Длительность и распространение на другие низины условны.',
      provenance: [st('С. 86. Внезапный туман в долине у Tellnitz.'), md('178–179.')],
    },
  ],
};
