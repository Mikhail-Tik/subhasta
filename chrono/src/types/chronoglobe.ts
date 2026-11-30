/**
 * chronoglobe.ts — единая схема пакета эпохи. Версия 1.0, утверждена автором проекта 30 ноября 2026 г.
 *
 * Один пакет описывает одну эпоху или тему. Ядро (глобус, таймлайн, камера, погода, звук, квизы) ничего не знает
 * о 1812 годе: оно читает только то, что описано здесь. Новая эпоха — новая папка JSON по этой же схеме.
 *
 * Основа — эталонная схема из производственного документа (раздел 4). Все её сущности и поля сохранены
 * под прежними именами. Добавленное помечено знаком «+», уточнённое — знаком «~»; список — в конце файла.
 *
 * Данные приходят из JSON и проходят через валидатор (`npm run check:era`). Он проверяет то, чего не видит
 * компилятор: диапазоны, порядок глав, согласие экранной даты с машинной, источник у каждой цитаты и цифры.
 */

/* ───────────────────────────── Примитивы ───────────────────────────── */

/** Доля от 0 до 1: позиция на общем таймлайне или внутри главы. */
export type Unit01 = number;
/** Дата по новому (григорианскому) стилю: "1812-09-07". Старый стиль движок выводит сам. */
export type IsoDate = `${number}-${number}-${number}`;
/** Местное время сцены: "06:00". */
export type ClockTime = `${number}:${number}`;
/** Цвет: "#D4AF37". */
export type HexColor = `#${string}`;
/** Идентификатор: латиница, цифры, дефис — "borodino", "kutuzov-report-borodino". */
export type Id = string;

/** + Отметка проверки, общая для всего репозитория. */
export type Certainty =
  | 'V'   // сверено по изданию первоисточника
  | 'S'   // по надёжной вторичной литературе
  | 'U';  // не проверено: видно только в рабочей сборке, в выпуск не попадает

/* ───────────────────────────── Время ───────────────────────────── */

/**
 * + Момент или промежуток. Машинная дата хранится по новому стилю; строку «26 августа (7 сентября) 1812 г.»
 * движок собирает сам (в XIX веке разница 12 дней) и сверяет с тем, что написано в `dateDisplay`.
 * Две независимые записи одной даты ловят опечатку в любой из них.
 */
export interface HistoricalDate {
  start: IsoDate;
  end?: IsoDate;
  time?: ClockTime;
  precision: 'hour' | 'day' | 'month' | 'season';
}

/* ───────────────────────────── Место и камера ───────────────────────────── */

export interface GeoCoordinate {
  lat: number;        // градусы, север положительный
  lng: number;        // градусы, восток положительный
  altitude?: number;  // км над поверхностью
}

/** + Именованное место: ответ на вопрос «Где». */
export interface PlaceRef {
  name: string;          // историческое имя, как в учебнике: «Ковно»
  modernName?: string;   // нынешнее имя, если оно другое: «Каунас»
  coord: GeoCoordinate;
}

/** + Подпись на глобусе. */
export interface PlaceLabel extends PlaceRef {
  id: Id;
  kind: 'city' | 'village' | 'river' | 'field' | 'fortress' | 'region';
  rank: 1 | 2 | 3;       // 1 — видна всегда, 3 — только вблизи
  emphasis?: boolean;    // место действия главы
}

export interface CameraKeyframe {
  target: GeoCoordinate;
  distance: number;      // ~ км от цели до камеры по лучу зрения
  pitch: number;         // угол наклона: 0 — вид сверху, 60 — кинематографический горизонт
  bearing: number;       // азимут: 0 — на север, 90 — на восток
  transitionMs: number;  // длительность перелёта при переходе по клику; при перемотке позу задаёт время
  fov?: number;          // + угол объектива в градусах, по умолчанию 35
}

/* ───────────────────────────── Настроение: свет, воздух, звук ───────────────────────────── */

/** Настроения 1812 года из эталонной схемы. */
export type EraMood =
  | 'dawn-invasion'      // Тревожный рассвет (июнь 1812)
  | 'heat-smoke'         // Зной, пыль и пороховой дым (Смоленск, Бородино)
  | 'fire-ash'           // Зарево пожара и пепел (Москва)
  | 'autumn-maneuver'    // Золотая осень и скрытый марш (Тарутино)
  | 'frost-blizzard';    // Лютый мороз и метель (Малоярославец, Березина)

/** ~ Глава называет настроение по имени. Другая эпоха добавляет свои настроения в `moods` пакета. */
export type MoodId = EraMood | (string & {});

/** Цвета из «Конституции проекта». */
export type PaletteToken = 'obsidian' | 'parchment' | 'gold' | 'vermilion' | 'lazurite';

export type AudioLayer = 'wind' | 'forest' | 'river' | 'cannonade' | 'fire' | 'blizzard' | 'camp';

/**
 * + Настроение как данные. Ядро не знает слов «пожар» и «метель»: оно читает числа и плавно переходит
 * от одного набора к другому. Солнце сюда не входит — оно ставится по дате, часу и долготе сцены.
 */
export interface MoodPreset {
  id: MoodId;
  label: string;
  air: { haze: HexColor; rim: HexColor; exposure: number };
  ground: { tint: HexColor; snow: Unit01; saturation: number };
  particles: {
    smoke: Unit01;
    embers: Unit01;
    snowfall: Unit01;
    rain: Unit01;
    dust: Unit01;
    windBearing: number;   // откуда дует, градусы
    windForce: Unit01;
  };
  audio: Partial<Record<AudioLayer, Unit01>>;
}

/* ───────────────────────────── Источники и проверка ───────────────────────────── */

/** + Библиографическая ссылка, по которой можно найти страницу. */
export interface Citation {
  title: string;       // «М. И. Кутузов. Сборник документов»
  editor?: string;
  place?: string;
  year?: number;
  volume?: string;     // «Т. 4, ч. 1»
  pages?: string;      // «С. 154»
  archive?: string;    // фонд, опись, дело
  url?: string;        // только проверенный адрес: ссылки не выдумываются
}

/** + Запись библиографии пакета. На неё ссылаются цитаты, титры, погода, численность, вопросы. */
export interface BibliographyEntry {
  id: Id;
  kind: 'primary' | 'monograph' | 'textbook' | 'standard' | 'dataset' | 'map';
  citation: Citation;
  certainty: Certainty;
  note?: string;
}

/** + Изображение: только общественное достояние и открытые лицензии, всегда с подписью. */
export interface ImageRef {
  src: string;
  alt: string;
  credit: string;      // автор, название, собрание
  licence: 'PD' | 'CC0' | 'CC BY' | 'CC BY-SA';
  sourceUrl: string;
}

export type SourceKind =
  | 'order' | 'report' | 'letter' | 'diary' | 'memoir' | 'bulletin' | 'manifesto' | 'newspaper' | 'record';

export interface PrimarySourceArtifact {
  id: Id;
  author: string;        // «Денис Васильевич Давыдов»
  role: string;          // «Подполковник Ахтырского гусарского полка, командир партизанского отряда»
  dateLabel: string;     // «2 сентября 1812 г.»
  locationName: string;  // «Окрестности Бородина»
  quote: string;         // подлинная цитата, дословно по изданию
  archiveRef: string;    // экранная строка ссылки
  sensoryTags: string[]; // [«запах пороховой гари», «густой дым», «звон стали»]

  kind: SourceKind;          // +
  bibliographyId: Id;        // + запись библиографии с томом и страницей
  certainty: Certainty;      // + цитата с отметкой 'U' в выпуск не попадает
  date?: HistoricalDate;     // + когда написано
  location?: GeoCoordinate;  // + где написано
  timeOffset?: Unit01;       // + когда карточка появляется внутри главы
  original?: {               // + для источников не на русском языке
    lang: 'fr' | 'de' | 'en' | 'pl' | 'it';
    text: string;
    translator: string;      // имя переводчика по изданию или «перевод редакции»
  };
  image?: ImageRef;          // + факсимиле или портрет автора
}

/* ───────────────────────────── Траектории на карте ───────────────────────────── */

export type FactionId = Id;

/** + Сторона. Эталонные 'russia' | 'coalition' | 'partisans' становятся записями этого справочника. */
export interface Faction {
  id: FactionId;
  label: string;         // «Русская армия», «Великая армия», «Партизаны»
  role: 'home' | 'enemy' | 'irregular' | 'ally' | 'neutral';
  color: PaletteToken;
}

/** + Точка маршрута: координата и, если известно, когда здесь были. */
export interface RoutePoint extends GeoCoordinate {
  at?: Unit01;           // позиция на общем таймлайне
  date?: IsoDate;        // либо дата: движок сам переведёт её в позицию на таймлайне
  place?: string;
}

/** + Численность вдоль пути: она задаёт ширину ленты на карте (приём Шарля Минара, 1869). */
export interface StrengthPoint {
  along: Unit01;         // доля длины пути
  men: number;
  bibliographyId: Id;
  certainty: Certainty;
}

/** Военные стили линии — из эталона; обозы добавлены. */
export type MilitaryTrajectoryStyle =
  | 'solid-advance' | 'flank-maneuver' | 'retreat-dashed' | 'partisan-raid' | 'supply-train';

/** + Стили для литературы, искусства и экспедиций. Задел: ядро Фазы 1 ведёт их тонкой линией. */
export type CultureTrajectoryStyle =
  | 'journey'            // путь человека: писатель, художник, путешественник
  | 'character-path'     // путь литературного героя по реальным местам
  | 'expedition'         // экспедиция, плавание
  | 'diffusion'          // распространение течения, стиля, идеи
  | 'provenance';        // путь вещи: картина, рукопись, собрание

export type TrajectoryStyle = MilitaryTrajectoryStyle | CultureTrajectoryStyle;

/** + Общая часть любой линии, которую ведёт время. */
export interface TrajectoryBase {
  id: Id;
  label: string;
  path: RoutePoint[];        // ~ GeoCoordinate с необязательным временем
  progressStart: Unit01;     // появление на общем таймлайне
  progressEnd: Unit01;
  bibliographyId?: Id;       // + откуда взят маршрут
}

export interface ArmyVector extends TrajectoryBase {
  faction: FactionId;        // ~ ссылка на справочник сторон пакета
  style: MilitaryTrajectoryStyle;
  commander?: string;        // +
  strength?: StrengthPoint[]; // +
}

/** + Траектория не армии: человек, герой книги, экспедиция, течение, вещь. */
export interface CultureTrajectory extends TrajectoryBase {
  subject: 'person' | 'character' | 'expedition' | 'movement' | 'object';
  style: CultureTrajectoryStyle;
  who: string;               // чей путь: «Н. М. Карамзин», «Пьер Безухов», «передвижники»
  work?: string;             // для героя — произведение и место в нём: «Война и мир», т. 3, ч. 2
  fictional?: boolean;       // для 'character' обязателен true: вымышленный путь не выдаётся за документ
  color?: PaletteToken;
}

/** + Любая линия на карте. Поле `vectors` принимает и армии, и культурные траектории. */
export type Trajectory = ArmyVector | CultureTrajectory;

/* ───────────────────────────── Учебник и экзамен ───────────────────────────── */

/** + Где это сказано в учебнике. `verified` ставится только после сверки со страницей. */
export interface TextbookRef {
  textbook: string;      // название, класс, редактор, год издания
  grade: number;
  paragraph?: string;    // «§ 4»
  pages?: string;
  wording?: string;      // формулировка учебника дословно — для режима ЕГЭ/ОГЭ
  verified: boolean;
}

/** + Какому заданию экзамена соответствует материал. */
export interface ExamTaskRef {
  exam: 'ОГЭ' | 'ЕГЭ';
  taskType: string;      // «работа с исторической картой», «хронология», «анализ источника»
}

export interface FgosExamMarker {
  datesToMemorize: string[];
  keyFigures: string[];
  terms: string[];
  examTakeaway: string;                               // чёткая формулировка причин и итогов для ОГЭ и ЕГЭ

  textbookRefs: TextbookRef[];                        // +
  standardRef?: string;                               // + раздел Историко-культурного стандарта
  causeEffect?: { cause: string; effect: string }[];  // + причинно-следственные связи
  glossary?: { term: string; definition: string }[];  // + определения терминов
  examTasks?: ExamTaskRef[];                          // +
}

/* ───────────────────────────── Разбор полотен и рукописей ───────────────────────────── */

/** + Лицензии, допустимые для изображений высокого разрешения в музейном разборе. */
export type OpenLicence = 'PD' | 'CC0' | 'CC BY';

/** + Музейный титр. */
export interface MuseumLabel {
  maker: string;         // автор; для рукописи — писавший
  title: string;
  dateLabel: string;     // «1887–1895»
  medium: string;        // «Холст, масло», «Бумага, чернила»
  dimensions?: string;   // «343 × 419 см»
  collection: string;    // собрание
  inventory?: string;    // инвентарный номер
  city?: string;
}

/** + Изображение высокого разрешения: один файл или пирамида плиток. */
export interface ArtworkImage {
  src: string;
  width: number;         // пиксели оригинала
  height: number;
  tiles?: { template: string; tileSize: number; levels: number }; // «tiles/{z}/{x}_{y}.jpg»
  licence: OpenLicence;
  credit: string;
  sourceUrl: string;
  permission?: string;   // разрешение собрания на использование изображения: номер и дата письма или договора
}

/** + Точка фокуса: куда и насколько приблизиться и что там увидеть. */
export interface FocusPoint {
  id: Id;
  x: Unit01;             // доля ширины от левого края
  y: Unit01;             // доля высоты от верхнего края
  zoom: number;          // 1 — всё полотно, 4 — вчетверо ближе
  title: string;
  note: string;          // до 280 знаков
  bibliographyIds?: Id[];
  certainty: Certainty;
}

/** + Картина, рукопись или лист, которые можно рассмотреть по точкам фокуса. */
export interface ArtworkInspection {
  id: Id;
  kind: 'painting' | 'manuscript' | 'drawing' | 'print' | 'map' | 'object';
  label: MuseumLabel;
  image: ArtworkImage;
  focusPoints: FocusPoint[];
  bibliographyIds: Id[];
  certainty: Certainty;  // проверка титра и атрибуции
  timeOffset?: Unit01;   // когда разбор доступен внутри главы
}

/* ───────────────────────────── Квизы ───────────────────────────── */

export interface QuizOption {
  id: Id;
  text: string;
  isCorrect: boolean;
  consequenceCamera?: CameraKeyframe;
  consequenceCaption?: string;   // + что произошло на самом деле: альтернативная история не сочиняется
}

/** Общая часть всех механик. */
export interface QuizBase {
  id: Id;
  timeLimitSec: number;
  question: string;
  hint?: string;
  curiosityFact: string;         // факт-награда после ответа
  explanation: string;           // + почему ответ верен
  bibliographyIds: Id[];         // + на чём основаны вопрос и факт-награда
  points?: number;               // + база очков, по умолчанию 1000
  difficulty?: 1 | 2 | 3;        // +
  exam?: ExamTaskRef;            // +
}

/** «Гео-снайпер»: метка на глобусе; очки — за точность в километрах и за скорость. */
export interface GeoSniperQuiz extends QuizBase {
  type: 'geo-sniper';
  targetCoord: GeoCoordinate;
  toleranceKm: number;           // дальше этого расстояния очков нет
  revealLabel: string;           // + подпись точки после ответа: «Фили»
}

/** Выбор манёвра в критический момент. Имя на экране — из `quizLabels` пакета. */
export interface CommanderChoiceQuiz extends QuizBase {
  type: 'commander-choice';
  options: QuizOption[];
}

/** «Детектив архивов»: чей это документ и к какому моменту он относится. */
export interface ArchiveDetectiveQuiz extends QuizBase {
  type: 'archive-detective';
  sourceId: Id;                  // + карточка первоисточника, по которой задан вопрос
  options: QuizOption[];
}

/** «Блиц-дуэль»: десять секунд на дату, имя или термин. */
export interface BlitzDuelQuiz extends QuizBase {
  type: 'blitz-duel';
  options: QuizOption[];
}

/** + Пятая механика: найти деталь на полотне или в рукописи. */
export interface ArtworkDetailQuiz extends QuizBase {
  type: 'artwork-detail';
  artworkId: Id;
  target: { x: Unit01; y: Unit01 };  // где искомая деталь
  toleranceFraction: Unit01;         // радиус попадания в долях ширины изображения
  revealFocusPointId?: Id;           // какую точку фокуса показать после ответа
}

/**
 * ~ В эталоне это один интерфейс с необязательными полями. Здесь — объединение по `type`:
 * компилятор не даст описать «Гео-снайпер» без цели, а выбор — без вариантов.
 */
export type GlobeQuizChallenge =
  | GeoSniperQuiz | CommanderChoiceQuiz | ArchiveDetectiveQuiz | BlitzDuelQuiz | ArtworkDetailQuiz;

export type QuizType = GlobeQuizChallenge['type'];

/**
 * + Имена механик на экране. Пакет переопределяет любое из них. По умолчанию:
 * geo-sniper — «Гео-снайпер», commander-choice — «Точка поворота», archive-detective — «Детектив архивов»,
 * blitz-duel — «Блиц-дуэль», artwork-detail — «Деталь полотна».
 */
export type QuizLabels = Partial<Record<QuizType, string>>;

/* ───────────────────────────── Капсулы времени и сенсорный слой ───────────────────────────── */

/** + Вещь или подробность, которую можно рассмотреть: мундир, ружьё, паёк, цена, погода дня, картина. */
export interface TimeCapsule {
  id: Id;
  kind: 'uniform' | 'weapon' | 'ration' | 'price' | 'object' | 'weather' | 'daily-life' | 'construction' | 'artwork';
  title: string;
  text: string;                  // до 180 знаков
  timeOffset: Unit01;            // когда капсула доступна внутри главы
  facts: { label: string; value: string; bibliographyId: Id; certainty: Certainty }[];
  image?: ImageRef;
  artworkId?: Id;                // + разбор полотна или рукописи из `artworks` главы
}

/** + Погода дня как запись с источником. */
export interface WeatherRecord {
  sky: 'clear' | 'cloud' | 'overcast' | 'fog' | 'rain' | 'sleet' | 'snow' | 'blizzard';
  tempC?: { min?: number; max?: number };
  wind?: string;
  bibliographyId?: Id;
  certainty: Certainty;
}

/** + Сенсорная деталь. Реконструкция без источника так и помечается. */
export interface SensoryDetail {
  sense: 'smell' | 'sound' | 'sight' | 'touch' | 'taste';
  text: string;
  basis: 'source' | 'reconstruction';
  bibliographyId?: Id;           // обязателен при basis: 'source'
}

/* ───────────────────────────── Глава ───────────────────────────── */

/** Микро-сцена на 12–20 секунд: титр и ответ на «Что · Где · Когда» в эту секунду. */
export interface NarrativeBeat {
  timeOffset: Unit01;            // смещение внутри главы
  caption: string;               // субтитр до 180 знаков, читается за 6 секунд
  what?: string;                 // + «Что»: по умолчанию — заголовок главы
  where?: PlaceRef;              // + «Где»: по умолчанию — место главы
  date?: HistoricalDate;         // + «Когда»: между сценами дата идёт плавно
  camera?: CameraKeyframe;       // + свой план сцены
  durationSec?: number;          // + длительность при воспроизведении, 12–20
  bibliographyIds?: Id[];        // + на чём основан титр
}

export interface ChronoChapter {
  id: Id;
  order: number;
  title: string;                 // короткий кинематографический заголовок (2–4 слова)
  subtitle: string;              // подзаголовок по учебнику
  dateDisplay: string;           // «26 августа (7 сентября) 1812 г.»
  timelineStart: Unit01;         // позиция на общем скруббере
  timelineEnd: Unit01;
  mood: MoodId;
  sensorySummary: {
    weather: string;             // экранная строка погоды
    smellAndSound: string;       // экранная строка запахов и звуков
    colorPaletteHex: HexColor[];
    weatherRecord?: WeatherRecord;  // +
    details?: SensoryDetail[];      // +
  };
  camera: CameraKeyframe;        // общий план главы
  vectors: Trajectory[];         // ~ армии и, для других тем, культурные траектории
  narrativeBeats: NarrativeBeat[];
  primarySources: PrimarySourceArtifact[];
  fgosMarker: FgosExamMarker;
  quizzes: GlobeQuizChallenge[];

  date: HistoricalDate;          // + машинная дата главы; сверяется с dateDisplay
  place: PlaceRef;               // + место главы
  places?: PlaceLabel[];         // + подписи на глобусе
  capsules?: TimeCapsule[];      // +
  artworks?: ArtworkInspection[]; // + разбор полотен и рукописей
}

/* ───────────────────────────── Попечитель пакета ───────────────────────────── */

/** + Музей, галерея, архив или фонд, при поддержке которого выпущен пакет. */
export interface CuratorAttribution {
  role: 'museum' | 'gallery' | 'foundation' | 'archive' | 'library' | 'university' | 'patron';
  name: string;
  line?: string;                 // строка благодарности для титров
  city?: string;
  url?: string;                  // только проверенный адрес
  logo?: { src: string; alt: string; permission: string }; // логотип — только с разрешения владельца
  agreementRef?: string;         // письмо или договор: номер и дата
}

/* ───────────────────────────── Пакет эпохи ───────────────────────────── */

export interface HistoricalEraPackage {
  schemaVersion: '1.0';          // + меняется только вместе с миграцией пакетов
  eraId: string;
  title: string;
  curriculumStandard: string;    // «ФГОС ООО / СОО, Историко-культурный стандарт РФ»
  globalTimelineRange: {
    startDate: IsoDate;          // ~ машинная дата по новому стилю
    endDate: IsoDate;
  };
  chapters: ChronoChapter[];

  locale: 'ru';                  // + язык пакета; переводы подключаются отдельными файлами-накладками
  factions: Faction[];           // +
  moods?: MoodPreset[];          // + настроения эпохи сверх базовых
  vectors?: Trajectory[];        // + сквозные линии, идущие через несколько глав
  bibliography: BibliographyEntry[]; // +
  quizLabels?: QuizLabels;       // + имена механик на экране
  curators?: CuratorAttribution[]; // + попечители пакета
}

/* ───────────────────────────── Личный атлас ───────────────────────────── */

/**
 * + Избранное пользователя с его заметками. Живёт на устройстве (localStorage, ключ `chrono.personal-atlas.v1`),
 * выгружается и загружается одним файлом JSON; на сервер ничего не уходит. В режиме киоска атлас выключен.
 * К пакету эпохи не относится: это данные читателя, а не издателя.
 */
export type AtlasItemRef =
  | { kind: 'beat'; eraId: Id; chapterId: Id; timeOffset: Unit01 }
  | { kind: 'source'; eraId: Id; chapterId: Id; sourceId: Id; excerpt?: string }
  | { kind: 'capsule'; eraId: Id; chapterId: Id; capsuleId: Id }
  | { kind: 'artwork-fragment'; eraId: Id; chapterId: Id; artworkId: Id; x: Unit01; y: Unit01; zoom: number; focusPointId?: Id }
  | { kind: 'place'; eraId: Id; placeId: Id };

export interface PersonalAtlasEntry {
  id: Id;
  savedAt: string;               // ISO 8601 с временем
  ref: AtlasItemRef;
  t?: Unit01;                    // момент общего таймлайна, к которому можно вернуться
  note?: string;                 // личная заметка
  tags?: string[];
  snapshot: {                    // что показать, если пакета эпохи нет под рукой
    title: string;
    text?: string;
    credit?: string;             // источник цитаты или подпись изображения
  };
}

export interface PersonalAtlas {
  schemaVersion: '1.0';
  product: string;               // название продукта на момент выгрузки
  exportedAt?: string;
  entries: PersonalAtlasEntry[];
}

/*
 * ОТЛИЧИЯ ОТ ЭТАЛОННОЙ СХЕМЫ (раздел 4 производственного документа)
 *
 * Сохранено: все девять сущностей и все их поля под прежними именами.
 *
 * Уточнено (~):
 *   1. GlobeQuizChallenge — объединение механик по `type` вместо одного интерфейса с необязательными полями.
 *   2. ArmyVector.faction — ссылка на справочник сторон пакета: у другой эпохи другие стороны.
 *   3. ChronoChapter.mood — имя настроения; пять настроений 1812 года остаются типом EraMood.
 *   4. globalTimelineRange и colorPaletteHex — типизированные дата и цвет вместо произвольной строки.
 *   5. CameraKeyframe.distance — единица названа: километры по лучу зрения.
 *   6. ChronoChapter.vectors — принимает любую траекторию, не только армию.
 *
 * Добавлено (+):
 *   1. Проверяемость: BibliographyEntry, Citation, Certainty (V/S/U) и ссылка на источник у цитат, титров,
 *      погоды, численности, фактов капсул и вопросов.
 *   2. Учебник: TextbookRef с признаком `verified` и дословной формулировкой; ExamTaskRef.
 *   3. Время: HistoricalDate (машинная дата по новому стилю) рядом с экранной строкой.
 *   4. «Что · Где · Когда» в каждой сцене: what, where, date и свой план камеры у NarrativeBeat.
 *   5. Армии: численность вдоль пути (ширина ленты), время в точках маршрута, обозы, сквозные линии пакета.
 *   6. Настроение как данные (MoodPreset) и справочник сторон (Faction) — основа «конструктора эпох».
 *   7. Капсулы времени (TimeCapsule), запись погоды (WeatherRecord), сенсорные детали с пометкой реконструкции.
 *   8. Подписи на глобусе (PlaceLabel) с историческим и нынешним именем места.
 *   9. Изображения с лицензией и подписью (ImageRef); оригинал и переводчик для иноязычных источников.
 *  10. schemaVersion и locale у пакета.
 *
 * Добавлено по решению автора проекта 30 ноября 2026 г. (задел под искусство, литературу и «Личный атлас»):
 *  11. Универсальные траектории: CultureTrajectory и стили journey, character-path, expedition, diffusion, provenance.
 *  12. Музейный разбор: ArtworkInspection с точками фокуса, титром и проверкой; пятая механика artwork-detail.
 *  13. Личный атлас: PersonalAtlas и PersonalAtlasEntry — избранное с заметками, на устройстве, с выгрузкой в файл.
 *  14. Попечитель пакета: CuratorAttribution в HistoricalEraPackage.
 *  15. Имена механик на экране: QuizLabels в пакете (commander-choice по умолчанию — «Точка поворота»).
 */
