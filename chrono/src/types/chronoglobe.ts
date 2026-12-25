/**
 * chronoglobe.ts — единая схема картриджа синхронии (SynchronyCartridge). Версия 2.0, 30 ноября 2026 г.
 *
 * Один картридж описывает одну эпоху или тему. Ядро (глобус, лента времени, камера, свет, инспектор синхронии, игры)
 * ничего не знает о 1812 годе: оно читает только то, что описано здесь. Новая эпоха — новая папка JSON по этой же схеме.
 *
 * Версия 2.0 выполняет шаг 1 чертежа v3 («1812 DNA Extraction Protocol»). Пять частей картриджа из чертежа:
 *
 *   chronology_spine[]    →  chapters[] и их сцены (narrativeBeats): хребет времени, по которому идёт фильм;
 *   regional_nodes[]      →  regions[]: места действия с состоянием на каждую главу;
 *   primary_sources[]     →  synchrony[]: узлы сетки «время × регион × линза» — документ, свидетель, слово и образ;
 *   visual_artifacts[]    →  artworks[]: полотна, листы и рукописи с музейной записью и точками фокуса;
 *   perspective_lenses{}  →  поле `lens` у каждого узла и экзаменационный слой глав (fgosMarker); имена — lensLabels.
 *
 * Происхождение (source_provenance) обязательно у каждого узла содержания: у титра сцены, выдержки, числа, записи
 * погоды, полотна, вопроса. Узел называет запись библиотеки источников картриджа (`sources`) и место в ней
 * (`citationDetail`); вместе они дают четыре поля чертежа: source_type, author_or_institution, title, citation_detail.
 * Википедия и другие краудсорсинговые пересказы источником быть не могут: это проверяет `npm run check:era`.
 *
 * Данные приходят из JSON и проходят через проверку. Она ловит то, чего не видит компилятор: диапазоны, порядок глав,
 * согласие экранной даты с машинной, источник у каждого узла, белый список адресов, правило трёх свидетельств.
 */

/* ───────────────────────────── Примитивы ───────────────────────────── */

/** Доля от 0 до 1: позиция на общей ленте времени или внутри главы. */
export type Unit01 = number;
/** Дата по новому (григорианскому) стилю: "1812-09-07". Старый стиль движок выводит сам. */
export type IsoDate = `${number}-${number}-${number}`;
/** Местное время сцены: "06:00". */
export type ClockTime = `${number}:${number}`;
/** Цвет: "#D4AF37". */
export type HexColor = `#${string}`;
/** Идентификатор: латиница, цифры, дефис — "borodino", "kutuzov-report-borodino". */
export type Id = string;

/** Отметка проверки, общая для всего репозитория. */
export type Certainty =
  | 'V'   // сверено по изданию первоисточника (академическое издание с пагинацией, факсимиле, запись самого музея)
  | 'S'   // по надёжной вторичной литературе или по тексту без пагинации издания
  | 'U';  // не проверено: видно только в рабочей сборке, в выпуск не попадает

/**
 * Метка достоверности (схема 2.2; решение автора проекта 2 декабря 2026 г.): насколько прочен сам факт. Стоит рядом с отметкой
 * V/S/U, которая говорит другое — сверена ли ссылка. Деталь без полной уверенности остаётся на экране ради живой картины, но несёт
 * метку, а карточка перечисляет, где именно она упомянута.
 */
export type Evidence =
  | 'documented'      // документ эпохи, два независимых очевидца или вещественное свидетельство (рельеф, укрепления, расчёт)
  | 'mentioned'       // один очевидец, поздний пересказ или художественный текст
  | 'reconstruction'; // наше допущение, с основанием

/* ───────────────────────────── Время ───────────────────────────── */

/**
 * Момент или промежуток. Машинная дата хранится по новому стилю; строку «26 августа (7 сентября) 1812 г.»
 * движок собирает сам и сверяет с тем, что написано в `dateDisplay`.
 */
export interface HistoricalDate {
  start: IsoDate;
  end?: IsoDate;
  time?: ClockTime;
  precision: 'hour' | 'day' | 'month' | 'season' | 'year';
}

/* ───────────────────────────── Место и камера ───────────────────────────── */

export interface GeoCoordinate {
  lat: number;        // градусы, север положительный
  lng: number;        // градусы, восток положительный
  altitude?: number;  // км над поверхностью
}

/** Именованное место: ответ на вопрос «Где». */
export interface PlaceRef {
  name: string;          // историческое имя, как в учебнике: «Ковно»
  modernName?: string;   // нынешнее имя, если оно другое: «Каунас»
  coord: GeoCoordinate;
}

/** Подпись на глобусе. */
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
  fov?: number;          // угол объектива в градусах, по умолчанию 35
}

/* ───────────────────────────── Настроение: свет, воздух, звук ───────────────────────────── */

/** Глава называет настроение по имени; сами настроения — данные картриджа (`moods`). */
export type MoodId = string;

/** Цвета из «Конституции проекта». */
export type PaletteToken = 'obsidian' | 'parchment' | 'gold' | 'vermilion' | 'lazurite';

export type AudioLayer = 'wind' | 'forest' | 'river' | 'cannonade' | 'fire' | 'blizzard' | 'camp';

/**
 * Настроение как данные. Ядро не знает слов «пожар» и «метель»: оно читает числа и плавно переходит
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

/* ───────────────────────────── Происхождение (source_provenance) ───────────────────────────── */

/**
 * Род источника. Первые пять — из чертежа v3; три последних добавлены, потому что без них нельзя честно назвать
 * стихотворение в академическом издании, федеральную программу (она не документ ФИПИ) и карту Минара.
 * Учебник сюда не входит: он не источник фактов, а адресат сверки (`TextbookRef`).
 */
export type SourceType =
  | 'memoir'              // воспоминания, дневники, частные письма
  | 'archival_doc'        // акты власти, приказы, донесения, афиши, архивные дела, печать эпохи
  | 'academic_monograph'  // исследования, документальные публикации с комментарием
  | 'encyclopedia'        // + статья энциклопедии (БРЭ, литовская энциклопедия) — с 2.6
  | 'web_page'            // + страница учреждения или портала: хронологии фонда, «День в истории», порталы — с 2.6
  | 'fipi_codifier'       // кодификаторы и спецификации ФИПИ
  | 'museum_catalog'      // запись музея или Госкаталога о предмете
  | 'literary_work'       // + стихотворение, басня, проза в академическом издании
  | 'state_standard'      // + ФГОС, федеральная рабочая программа, Историко-культурный стандарт
  | 'map_dataset';        // + историческая карта или набор данных

/** Где прочитан текст: от этого зависит, можно ли ставить отметку V. */
export type SourceHost =
  | 'academic_edition'    // электронное академическое издание с пагинацией печатного
  | 'facsimile'           // постраничное воспроизведение издания
  | 'state_archive'
  | 'museum'
  | 'library'
  | 'official_site';      // сайт ведомства или учреждения, издавшего документ

/** Запись библиотеки источников картриджа. На неё ссылаются все узлы содержания. */
export interface SourceRecord {
  id: Id;
  sourceType: SourceType;
  authorOrInstitution: string;   // «Ф. Н. Глинка», «Государственный Эрмитаж», «ФИПИ»
  title: string;                 // произведение или документ и издание: «Письма русского офицера. М.: Воениздат, 1987»
  year?: number;                 // год издания или документа
  url?: string;                  // страница, по которой сверено; хост — только из белого списка проверки
  host?: SourceHost;
  note?: string;
}

/** Ссылка узла на источник: какая запись и какое место в ней. */
export interface Provenance {
  sourceId: Id;
  citationDetail: string;        // том, часть, № документа, страница, инвентарный номер, код элемента содержания
  certainty: Certainty;
}

/** Происхождение, развёрнутое в четыре поля чертежа: так его получает экран и любой внешний потребитель. */
export interface SourceProvenance {
  source_type: SourceType;
  author_or_institution: string;
  title: string;
  citation_detail: string;
  certainty: Certainty;
  url?: string;
}

/** Изображение: только общественное достояние и открытые лицензии, всегда с подписью. */
export interface ImageRef {
  src: string;
  alt: string;
  credit: string;      // автор, название, собрание
  licence: 'PD' | 'CC0' | 'CC BY' | 'CC BY-SA';
  sourceUrl: string;
}

/* ───────────────────────────── Регионы (regional_nodes) ───────────────────────────── */

/** Пять линз, через которые виден один и тот же момент. */
export type Lens =
  | 'geopolitics'   // власть, война, дипломатия
  | 'literature'    // словесность и мысль
  | 'arts'          // изобразительное искусство, архитектура, театр
  | 'everyday'      // быт и вещи
  | 'exam';         // экзаменационные опоры (не делится по регионам: слой глав)

/**
 * Регион — место, из которого смотрят на общий момент: столица, город, фронт, провинция, заграница.
 * Правило чертежа: чем больше регионов, тем богаче первоисточники. В каждой главе, где регион назван активным,
 * у него должны быть документ власти, свидетель и отклик в слове или образе (проверка считает покрытие).
 */
export interface RegionNode {
  id: Id;
  name: string;                  // «Петербург»
  kind: 'capital' | 'city' | 'front' | 'province' | 'abroad';
  place: PlaceRef;               // где стоит метка региона на глобусе
  /** Для региона, который движется (действующая армия): где он стоит в какой главе. */
  stands?: { chapterId: Id; place: PlaceRef }[];
  /** Главы, в которых регион активен. */
  activeIn: Id[];
  /** Что происходит в регионе в этой главе — одна строка с источником. */
  state?: { chapterId: Id; text: string; provenance: Provenance }[];
}

/* ───────────────────────────── Сетка синхронии (primary_sources) ───────────────────────────── */

/** Чем узел служит правилу трёх свидетельств. */
export type EvidenceKind =
  | 'official'     // документ власти или армии
  | 'witness'      // письмо, дневник, воспоминание очевидца
  | 'reflection'   // отклик в слове или образе
  | 'context';     // сведение из исследования или справочника (в счёт правила не идёт)

/** Вид текста или вещи — для подписи на карточке и для игры «Кто это написал?». */
export type EvidenceForm =
  | 'order' | 'report' | 'letter' | 'diary' | 'memoir' | 'bulletin' | 'manifesto' | 'broadsheet' | 'newspaper' | 'record'
  | 'poem' | 'fable' | 'song' | 'prose' | 'print' | 'painting' | 'drawing' | 'portrait' | 'medal' | 'object' | 'building';

/** Дословная выдержка. Иноязычная приводится в оригинале; перевод — с именем переводчика или «перевод редакции». */
export interface Excerpt {
  text: string;                  // дословно по изданию, до 360 знаков; пропуск помечен […]
  lang: 'ru' | 'fr' | 'de' | 'en' | 'pl' | 'it' | 'es' | 'sv';  // es, sv — с 2.5 (решение автора проекта 23 дек 2026)
  speaker?: string;              // кто говорит или пишет
  addressee?: string;            // кому
  translation?: { text: string; translator: string };
}

/**
 * Узел сетки синхронии: что в этот момент написано, сказано или сделано в этом регионе.
 * Три координаты узла — время (`date`, глава), регион и линза.
 */
export interface SynchronyNode {
  id: Id;
  chapterId: Id;                 // глава, в которой узел показан
  date: HistoricalDate;          // когда написано или создано
  regionId: Id;
  lens: Exclude<Lens, 'exam'>;
  kind: EvidenceKind;
  form: EvidenceForm;
  headline: string;              // до 70 знаков
  context: string;               // современный комментарий: что это, кто, кому, где; до 260 знаков
  excerpt?: Excerpt;             // обязательна для 'official' и 'witness'; у образа её может не быть
  provenance: Provenance;        // обязательно
  place?: PlaceRef;              // где именно; по умолчанию — место региона в этой главе
  artworkId?: Id;                // полотно или лист из `artworks`
  people?: Id[];                 // + 2.1: кто написал, кому, о ком — люди из `people`
  /**
   * Текст или вещь созданы позже событий. Дата узла тогда — либо день, о котором рассказ (записки Давыдова о 26 августа):
   * карточка добавляет «записано позже», — либо дата создания, если она за пределами главы (стихи 1836 года): «позже: 1836 г.».
   */
  later?: boolean;
}

/* ───────────────────────────── Траектории на карте ───────────────────────────── */

export type FactionId = Id;

/** Сторона. */
export interface Faction {
  id: FactionId;
  label: string;         // «Русская армия», «Великая армия», «Партизаны»
  role: 'home' | 'enemy' | 'irregular' | 'ally' | 'neutral';
  color: PaletteToken;
  /** + Цвет, в который уходит линия отступления этой стороны, когда ложится снег. */
  frostColor?: PaletteToken;
}

/** Точка маршрута: координата и, если известно, когда здесь были. */
export interface RoutePoint extends GeoCoordinate {
  at?: Unit01;           // позиция на общей ленте времени
  date?: IsoDate;        // либо дата: день, когда голова колонны уходит из точки
  place?: string;
}

/** Численность вдоль пути: она задаёт ширину ленты на карте (приём Шарля Минара, 1869). */
export interface StrengthPoint {
  along: Unit01;         // доля длины пути, измеренная по прямым между его точками
  men: number;
  provenance: Provenance;
}

export type MilitaryTrajectoryStyle =
  | 'solid-advance' | 'flank-maneuver' | 'retreat-dashed' | 'partisan-raid' | 'supply-train';

/** Стили для литературы, искусства и экспедиций. */
export type CultureTrajectoryStyle =
  | 'journey'            // путь человека: писатель, художник, путешественник
  | 'character-path'     // путь литературного героя по реальным местам
  | 'expedition'         // экспедиция, плавание
  | 'diffusion'          // распространение течения, стиля, идеи
  | 'provenance';        // путь вещи: картина, рукопись, собрание

export type TrajectoryStyle = MilitaryTrajectoryStyle | CultureTrajectoryStyle;

/** Общая часть любой линии, которую ведёт время. */
export interface TrajectoryBase {
  id: Id;
  label: string;
  path: RoutePoint[];
  progressStart: Unit01;     // появление на общей ленте времени
  progressEnd: Unit01;
  provenance: Provenance;    // откуда взят маршрут
}

export interface ArmyVector extends TrajectoryBase {
  faction: FactionId;
  style: MilitaryTrajectoryStyle;
  commander?: string;
  strength?: StrengthPoint[];
  /** + 2.1: 'operational' — колонна одного соединения: видна, когда камера опускается к театру войны и к земле. */
  scale?: 'strategic' | 'operational';
  unitId?: Id;                   // соединение из `forces`
}

/** Траектория не армии: человек, герой книги, экспедиция, течение, вещь. */
export interface CultureTrajectory extends TrajectoryBase {
  subject: 'person' | 'character' | 'expedition' | 'movement' | 'object';
  style: CultureTrajectoryStyle;
  who: string;               // чей путь: «Н. М. Карамзин», «Пьер Безухов», «передвижники»
  work?: string;             // для героя — произведение и место в нём: «Война и мир», т. 3, ч. 2
  fictional?: boolean;       // для 'character' обязателен true: вымышленный путь не выдаётся за документ
  color?: PaletteToken;
}

export type Trajectory = ArmyVector | CultureTrajectory;

/** + Счётчик на экране: чья численность и как она названа. */
export interface StrengthCounter {
  factionId: FactionId;
  label: string;             // «Великая армия · по Минару»
  mainLabel: string;         // «главные силы»
}

/* ───────────────────────────── Учебник и экзамен (линза «Экзамен») ───────────────────────────── */

/** Где это сказано в учебнике. `verified` ставится только после сверки со страницей. */
export interface TextbookRef {
  textbook: string;      // название, класс, редактор, год издания
  grade: number;
  paragraph?: string;    // «§ 4»
  pages?: string;
  wording?: string;      // формулировка учебника дословно — только после сверки
  verified: boolean;
}

/** Какому заданию экзамена соответствует материал. */
export interface ExamTaskRef {
  exam: 'ОГЭ' | 'ЕГЭ';
  taskType: string;      // «работа с исторической картой», «хронология», «анализ источника»
}

/** + Опора в официальном документе: элемент кодификатора ФИПИ, единица федеральной программы, строка стандарта. */
export interface CurriculumRef {
  exam?: 'ОГЭ' | 'ЕГЭ';
  subject?: 'история' | 'литература';
  code?: string;         // код элемента содержания
  wording: string;       // формулировка документа дословно
  provenance: Provenance; // sourceType записи — 'fipi_codifier' или 'state_standard'
}

export interface FgosExamMarker {
  datesToMemorize: string[];
  keyFigures: string[];
  terms: string[];
  examTakeaway: string;                               // формулировка причин и итогов для ОГЭ и ЕГЭ

  textbookRefs: TextbookRef[];
  curriculumRefs?: CurriculumRef[];                   // + кодификаторы, программа, стандарт — с происхождением
  causeEffect?: { cause: string; effect: string }[];
  glossary?: { term: string; definition: string }[];
  examTasks?: ExamTaskRef[];
  provenance?: Provenance[];                          // + на чём основаны даты, имена и вывод этого слоя
}

/* ───────────────────────────── Полотна, листы, рукописи (visual_artifacts) ───────────────────────────── */

/** Лицензии, допустимые для изображений высокого разрешения. */
export type OpenLicence = 'PD' | 'CC0' | 'CC BY';

/** Музейный титр. */
export interface MuseumLabel {
  maker: string;         // автор; для рукописи — писавший
  title: string;
  dateLabel: string;     // «1887–1895»
  medium: string;        // «Холст, масло», «Бумага, офорт, акварель»
  dimensions?: string;   // «343 × 419 см»
  collection: string;    // собрание
  inventory?: string;    // инвентарный номер
  city?: string;
}

/** Изображение высокого разрешения: один файл или пирамида плиток. */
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

/** Точка фокуса: куда и насколько приблизиться и что там увидеть. */
export interface FocusPoint {
  id: Id;
  x: Unit01;             // доля ширины от левого края
  y: Unit01;             // доля высоты от верхнего края
  zoom: number;          // 1 — всё полотно, 4 — вчетверо ближе
  title: string;
  note: string;          // до 280 знаков
  provenance: Provenance;
}

/**
 * Картина, лист, рукопись или вещь. Запись существует и без изображения: музейный титр можно привести всегда,
 * а изображение — только с открытой лицензией и, для предмета российского музейного собрания, с разрешением музея.
 */
export interface ArtworkRecord {
  id: Id;
  kind: 'painting' | 'manuscript' | 'drawing' | 'print' | 'map' | 'object' | 'sculpture' | 'building';
  label: MuseumLabel;
  provenance: Provenance;        // запись музея или каталога, по которой дан титр
  image?: ArtworkImage;
  focusPoints?: FocusPoint[];
}

/* ───────────────────────────── Игры ───────────────────────────── */

export interface QuizOption {
  id: Id;
  text: string;
  isCorrect: boolean;
  consequenceCamera?: CameraKeyframe;
  consequenceCaption?: string;   // что произошло на самом деле: альтернативная история не сочиняется
}

/** Общая часть всех механик. */
export interface QuizBase {
  id: Id;
  timeLimitSec: number;
  question: string;
  hint?: string;
  curiosityFact: string;         // факт-награда после ответа
  explanation: string;           // почему ответ верен
  provenance: Provenance[];      // на чём основаны вопрос и факт-награда
  points?: number;               // база очков, по умолчанию 1000
  difficulty?: 1 | 2 | 3;
  exam?: ExamTaskRef;
}

/** «Гео-снайпер»: метка на глобусе; очки — за точность в километрах и за скорость. */
export interface GeoSniperQuiz extends QuizBase {
  type: 'geo-sniper';
  targetCoord: GeoCoordinate;
  toleranceKm: number;
  revealLabel: string;
}

/** Выбор манёвра в критический момент. Имя на экране — из `quizLabels` картриджа. */
export interface CommanderChoiceQuiz extends QuizBase {
  type: 'commander-choice';
  options: QuizOption[];
}

/** «Детектив архивов»: чей это документ и к какому моменту он относится. */
export interface ArchiveDetectiveQuiz extends QuizBase {
  type: 'archive-detective';
  nodeId: Id;                    // узел сетки синхронии, по которому задан вопрос
  options: QuizOption[];
}

/** «Блиц-дуэль»: десять секунд на дату, имя или термин. */
export interface BlitzDuelQuiz extends QuizBase {
  type: 'blitz-duel';
  options: QuizOption[];
}

/** Найти деталь на полотне или в рукописи. */
export interface ArtworkDetailQuiz extends QuizBase {
  type: 'artwork-detail';
  artworkId: Id;
  target: { x: Unit01; y: Unit01 };
  toleranceFraction: Unit01;
  revealFocusPointId?: Id;
}

export type GlobeQuizChallenge =
  | GeoSniperQuiz | CommanderChoiceQuiz | ArchiveDetectiveQuiz | BlitzDuelQuiz | ArtworkDetailQuiz;

export type QuizType = GlobeQuizChallenge['type'];

/**
 * Имена механик на экране. Картридж переопределяет любое из них. По умолчанию:
 * geo-sniper — «Гео-снайпер», commander-choice — «Точка поворота», archive-detective — «Детектив архивов»,
 * blitz-duel — «Блиц-дуэль», artwork-detail — «Деталь полотна».
 */
export type QuizLabels = Partial<Record<QuizType, string>>;

/* ───────────────────────────── Капсулы времени и сенсорный слой ───────────────────────────── */

/** Вещь или подробность, которую можно рассмотреть: мундир, ружьё, паёк, цена, погода дня, картина. */
export interface TimeCapsule {
  id: Id;
  kind: 'uniform' | 'weapon' | 'ration' | 'price' | 'object' | 'weather' | 'daily-life' | 'construction' | 'artwork';
  title: string;
  text: string;                  // до 180 знаков
  timeOffset: Unit01;            // когда капсула доступна внутри главы
  facts: { label: string; value: string; provenance: Provenance }[];
  image?: ImageRef;
  artworkId?: Id;
}

/** Погода дня как запись с источником. */
export interface WeatherRecord {
  sky?: 'clear' | 'cloud' | 'overcast' | 'fog' | 'rain' | 'sleet' | 'snow' | 'blizzard';   // источник может дать одну температуру
  tempC?: { min?: number; max?: number };
  wind?: string;
  provenance: Provenance;
}

/** Сенсорная деталь. Реконструкция без источника так и помечается. */
export interface SensoryDetail {
  sense: 'smell' | 'sound' | 'sight' | 'touch' | 'taste';
  text: string;
  basis: 'source' | 'reconstruction';
  provenance?: Provenance;       // обязательно при basis: 'source'
}

/* ───────────────────────────── Хребет времени (chronology_spine) ───────────────────────────── */

/** Сцена на 12–20 секунд: титр и ответ на «Что · Где · Когда» в эту секунду. */
export interface NarrativeBeat {
  timeOffset: Unit01;            // смещение внутри главы
  caption: string;               // субтитр до 180 знаков, читается за 6 секунд
  what?: string;                 // «Что»: по умолчанию — заголовок главы
  where?: PlaceRef;              // «Где»: по умолчанию — место главы
  date?: HistoricalDate;         // «Когда»: между сценами дата идёт плавно
  camera?: CameraKeyframe;       // свой план сцены
  durationSec?: number;          // длительность при воспроизведении, 12–20
  provenance: Provenance[];      // на чём основан титр: не меньше одной ссылки
  /** + Узел сетки синхронии, чья выдержка выходит на главный экран в этой сцене (кинетическая цитата). */
  pullQuoteNodeId?: Id;
}

export interface ChronoChapter {
  id: Id;
  order: number;
  title: string;                 // короткий кинематографический заголовок (2–4 слова)
  subtitle: string;              // подзаголовок по учебнику
  dateDisplay: string;           // «26 августа (7 сентября) 1812 г.»
  /** + 2.6: стиль каждого конца даты в шапке; нет поля — оба конца в двух стилях (где календарь картриджа двойной) */
  dateStyle?: { start: 'dual' | 'gregorian'; end: 'dual' | 'gregorian' };
  timelineStart: Unit01;         // позиция на общей ленте времени
  timelineEnd: Unit01;
  mood: MoodId;
  sensorySummary: {
    weather: string;             // экранная строка погоды
    smellAndSound: string;       // экранная строка запахов и звуков
    colorPaletteHex: HexColor[];
    weatherRecord?: WeatherRecord;
    details?: SensoryDetail[];
  };
  camera: CameraKeyframe;        // общий план главы
  vectors: Trajectory[];
  narrativeBeats: NarrativeBeat[];
  fgosMarker: FgosExamMarker;
  quizzes: GlobeQuizChallenge[];

  date: HistoricalDate;          // машинная дата главы; сверяется с dateDisplay
  place: PlaceRef;               // место главы
  places?: PlaceLabel[];         // подписи на глобусе
  capsules?: TimeCapsule[];
}

/* ───────────────────────────── Попечитель картриджа ───────────────────────────── */

/** Музей, галерея, архив или фонд, при поддержке которого выпущен картридж. */
export interface CuratorAttribution {
  role: 'museum' | 'gallery' | 'foundation' | 'archive' | 'library' | 'university' | 'patron';
  name: string;
  line?: string;                 // строка благодарности для титров
  city?: string;
  url?: string;                  // только проверенный адрес
  logo?: { src: string; alt: string; permission: string }; // логотип — только с разрешения владельца
  agreementRef?: string;         // письмо или договор: номер и дата
}

/* ───────────────────────────── Картридж ───────────────────────────── */

/* ───────────────────── Схема 2.1: глубина эпохи — люди, войска, оружие, мундиры, поле боя, хроника ─────────────────────
   Всё здесь необязательно: картридж 2.0 остаётся годным. Каждая запись несёт происхождение; ничто не показывается без источника. */

/** Человек эпохи: кто он, что он делал в эту эпоху и где он был день за днём. */
export interface Person {
  id: Id;
  name: string;                  // полное имя: «Михаил Илларионович Голенищев-Кутузов»
  short: string;                 // как в титрах: «М. И. Кутузов»
  nameOriginal?: string;         // на родном языке, если он не русский: «Napoléon Bonaparte»
  side: FactionId | 'civil';     // чьей стороны: id стороны из `factions` или 'civil'
  born?: string;                 // как в источнике: «5 (16) сентября 1745, Санкт-Петербург»
  died?: string;
  rank?: string;                 // чин или титул в начале эпохи
  role: string;                  // 2–3 предложения о роли в эпохе, до 450 знаков
  roleProvenance: Provenance;
  posts?: PersonPost[];          // должности и командования с датами
  stops?: PersonStop[];          // маршрут: где он был (ставка, ночлег), по датам
  portrait?: PortraitRecord;     // портрет эпохи в музее: запись, а не картинка
  /** 2.4 (предложение) — облик: во что одет, конь, телосложение; чего источник не называет, то не раскрашено */
  figure?: PersonFigure;
  /** 2.4 (предложение) — глава державы: титул, держава, столица двора */
  realm?: PersonRealm;
  provenance: Provenance[];      // общая опора записи
}
/** Глава державы в эпоху. `seat` — столица двора (справочная точка): где сам государь был в названный день, говорят `stops`. */
export interface PersonRealm { title: string; realm: string; seat: PlaceRef; provenance: Provenance }

/* ───────── 2.4 (предложение, 7 декабря 2026 г.): облик человека ─────────
   Рисунок фигуры — реконструкция по словам источников, как рисунок мундира в альбоме. Цвет стоит только там, где его называет
   источник; иначе 'unknown' — часть рисуется нераскрашенной. Слова источников лежат рядом по частям (`parts`), каждая деталь —
   со своей меткой достоверности и ссылкой. */
export type FigurePartName = UniformPartName | 'overcoat' | 'sash' | 'orders' | 'hair' | 'face' | 'build' | 'horse' | 'saddlecloth';
export interface FigurePart { part: FigurePartName; text: string; evidence: Evidence; provenance: Provenance }
/** Как он был в названные часы сражения: верхом, стоя или сидя — по записи; `text` — экранная строка, до 320 знаков. */
export interface FigurePosture { battleId: Id; from: ClockTime; to: ClockTime; pose: 'mounted' | 'standing' | 'seated'; text: string; evidence: Evidence; provenance: Provenance }
/** Кто был при нём в эти часы: названный источником человек (`personId`, если он есть в пакете) или безымянные офицеры (`count`). */
export interface FigureCompanion { battleId: Id; from: ClockTime; to: ClockTime; name: string; personId?: Id; count?: number; text: string; evidence: Evidence; provenance: Provenance }
export interface PersonFigure {
  basis: 'reconstruction';
  drawing: UniformDrawing;       // мундир под верхним платьем: покрой и цвета по словам источников
  over?: { kind: 'redingote' | 'surtout' | 'greatcoat' | 'cloak'; colour: string };   // верхнее платье и его цвет
  sash?: { colour: string; worn: 'waist' | 'shoulder' };                              // шарф
  stars?: number;                // звёзды орденов на груди
  carried?: 'nagaika' | 'telescope' | 'cane';
  hair?: { colour: string; style: 'short' | 'thin' | 'bald' | 'long' };
  build?: { heightCm?: number; tall?: boolean; girth?: 'slender' | 'average' | 'stout' };
  horse?: { coat: string; colour: string; name?: string; marks?: string; bridle?: 'snaffle' | 'curb'; saddlecloth?: string };
  postures?: FigurePosture[];
  suite?: FigureCompanion[];
  parts: FigurePart[];           // слова источников по частям
  provenance: Provenance[];
}
export interface PersonPost {
  from?: IsoDate; to?: IsoDate;
  post: string;                  // «главнокомандующий всеми русскими армиями»
  unitId?: Id;                   // часть из `forces`, если он ею командовал
  provenance: Provenance;
}
/** Остановка на маршруте человека: с какого по какой день он был здесь (или его ставка). */
export interface PersonStop {
  from: IsoDate; to?: IsoDate;
  place: PlaceRef;
  what: string;                  // до 120 знаков: «ставка в Гжатске», «переправа через Неман»
  provenance: Provenance;
}
/** Портрет в музейном собрании: художник, название, инвентарный номер, ссылка на страницу музея. Изображение не копируется. */
export interface PortraitRecord {
  maker: string; title: string; date?: string; collection: string; inventory?: string; url?: string;
  provenance: Provenance;
}

/** Воинская часть или соединение: армия, корпус, дивизия; состав, командиры, численность по источникам. */
export interface ForceUnit {
  id: Id;
  side: FactionId;
  name: string;                  // «I пехотный корпус»
  nameOriginal?: string;         // «1er corps d'armée»
  level: 'army' | 'corps' | 'cavalry-corps' | 'division' | 'brigade' | 'regiment' | 'guard' | 'detachment' | 'militia';
  parentId?: Id;
  commanders: { personId?: Id; name: string; from?: IsoDate; to?: IsoDate; provenance: Provenance }[];
  composition?: string;          // «французы, голландцы, немцы» — как в источнике
  arms?: ArmOfService[];         // рода войск в составе
  strength: StrengthFigure[];    // каждая цифра — со своим источником; разные цифры не сводятся
  uniformIds?: Id[];             // мундиры, которые носили в этой части
  provenance: Provenance;
}
export type ArmOfService = 'infantry' | 'light-infantry' | 'grenadiers' | 'guard' | 'cavalry' | 'heavy-cavalry' | 'light-cavalry' | 'cossacks'
  | 'artillery' | 'horse-artillery' | 'engineers' | 'militia' | 'staff';
/** Род войск стороны: что он делал на поле и как воевал — по источнику. */
export interface ArmRecord {
  id: Id;
  side: FactionId;
  arm: ArmOfService;
  name: string;                  // «Егеря», «Кирасиры»
  nameOriginal?: string;
  role: string;                  // до 600 знаков
  numbers?: string;              // численность словами источника
  provenance: Provenance;
}
/** Численность на дату: люди и орудия, как их называет один источник. */
export interface StrengthFigure {
  date?: IsoDate;
  men?: number; guns?: number;
  what: string;                  // «к началу кампании», «к Бородину», «по донесению Кутузова»
  provenance: Provenance;
}

/** Оружие или орудие: что это, кто им воевал и его характеристики — каждая со своим источником. */
export interface EquipmentItem {
  id: Id;
  sides: FactionId[];
  kind: 'musket' | 'rifle' | 'carbine' | 'pistol' | 'sabre' | 'sword' | 'sidearm' | 'lance' | 'bayonet' | 'cannon' | 'unicorn' | 'howitzer' | 'mortar';  // sidearm — тесак, с 2.6
  name: string;                  // «½-пудовый единорог образца 1805 года»
  nameOriginal?: string;
  system?: string;               // «система 1805 года (аракчеевская)»
  year?: string;
  description: string;           // до 500 знаков
  usedBy?: string;
  specs: EquipmentSpec[];
  museumObject?: { museum: string; title: string; inventory?: string; url?: string };
  /** Чертёж — схема по размерам, не изображение предмета. */
  drawing?: { barrelCalibres?: number; calibreMm?: number; lengthMm?: number; bladeMm?: number; curve?: number };
  provenance: Provenance;
}
export interface EquipmentSpec { what: string; value: string; unit?: string; provenance: Provenance }

/** Мундир: как выглядели солдат или офицер такой-то части, по частям — для рисунка и для сравнения. */
export interface UniformPlate {
  id: Id;
  side: FactionId;
  army: string;                  // «Русская армия», «Великая армия: Франция», «Великая армия: Польша»
  arm: ArmOfService;
  rank: string;                  // «рядовой», «офицер», «маршал»
  name: string;                  // «Рядовой мушкетёрского полка»
  year: string;
  parts: UniformPart[];          // описание по частям, словами источника
  /** Цвета и покрой для рисунка: реконструкция по описанию, не изображение подлинника. */
  drawing: UniformDrawing;
  provenance: Provenance;
}
export type UniformPartName = 'coat' | 'collar' | 'cuffs' | 'lapels' | 'turnbacks' | 'piping' | 'shoulder-straps' | 'epaulettes' | 'buttons'
  | 'waistcoat' | 'trousers' | 'headgear' | 'plume' | 'cords' | 'plate' | 'belts' | 'cartridge-box' | 'footwear' | 'rank-marks' | 'armour' | 'other';
export interface UniformPart { part: UniformPartName; text: string; provenance: Provenance }
/** Цвет части — #rrggbb по словам источника; 'unknown' — источник цвета не называет, часть рисуется нераскрашенной (штриховкой).
    Двухцветный султан или эполеты — «#rrggbb/#rrggbb». */
export interface UniformDrawing {
  basis: 'reconstruction';
  body: 'coatee' | 'lapelled-coat' | 'kolet' | 'dolman' | 'kaftan' | 'surtout';
  headgear: 'shako' | 'kiver' | 'bicorne' | 'bearskin' | 'helmet-crest' | 'czapka' | 'busby' | 'colpack' | 'cossack-cap' | 'forage-cap' | 'militia-cap' | 'none';
  coat: string; facing: string; collar?: string; cuffs?: string; lapels?: string; piping?: string;
  trousers: string; metal: 'gold' | 'silver'; headgearColour?: string; plume?: string; belts?: string;
  armour?: 'cuirass-steel' | 'cuirass-brass' | 'cuirass-black';
  weapon?: 'musket' | 'rifle' | 'sabre' | 'lance' | 'sword' | 'rammer' | 'none';
  epaulettes?: boolean; epaulettesColour?: string; frogging?: string; pelisse?: string;
}

/** Сражение крупным планом: поле, его части по часам, ставки, фазы, силы и потери — каждое со своим источником. */
export interface TacticalBattle {
  id: Id;
  name: string;
  chapterId: Id;
  date: HistoricalDate;
  centre: GeoCoordinate;
  extentKm: number;              // сторона квадрата поля на карте
  features: FieldFeature[];
  phases: BattlePhase[];
  units: BattleUnit[];
  hq: BattleHq[];
  strengths: (StrengthFigure & { side: FactionId })[];
  losses: (StrengthFigure & { side: FactionId })[];
  /** Как поставлены части: «по описаниям в источниках; схема, не съёмка». */
  method: string;
  /** 2.2 — воздух по часам */
  atmosphere?: AtmosphereSpan[];
  /** 2.2 — дорожка романа и стихов: строки литературного отклика по часам боя */
  literature?: LiteraryLine[];
  provenance: Provenance[];
}
/** Строки романа или стихотворения на часах сражения. Литература — не свидетельство: час выбирает редакция по ходу рассказа в
    произведении, и `timing` говорит, почему этот. Текст — как напечатано в издании, строки через \n; полного текста в пакете нет. */
export interface LiteraryLine {
  id: Id;
  date?: IsoDate;
  from: ClockTime;
  to: ClockTime;
  text: string;
  author: string;                // «М. Ю. Лермонтов»
  work: string;                  // «Бородино»
  year: number;                  // год первой публикации
  timing: string;
  provenance: Provenance;        // издание и страница
}
export interface FieldFeature {
  id: Id;
  kind: 'village' | 'river' | 'stream' | 'road' | 'wood' | 'height' | 'redoubt' | 'fleche' | 'battery' | 'bridge' | 'ravine' | 'town';
  name: string;
  point?: GeoCoordinate;
  line?: GeoCoordinate[];
  placed: string;                // как получены координаты: «справочник», «по описанию: …»
  evidence?: Evidence;           // 2.2
  provenance: Provenance;
  /** what the place is, where the kind's own word would mislead (a monastery drawn by its wall) */
  what?: string;
  /** what happened here and why it matters: the card's first line, with its own source */
  told?: { text: string; provenance: Provenance };
  /** a town drawn as the plan draws it: its quarters (closed outlines) and its streets */
  quarters?: GeoCoordinate[][];
  streets?: GeoCoordinate[][];
  /** who holds the place from each recorded hour (`contested`: the source has both sides fighting in it) */
  held?: { time: ClockTime; timeLabel?: string; side: string; provenance: Provenance }[];
  /** 2.9: the hour from which the place is no longer there — a bridge taken up — with what became of it, in a word, and the source.
      The field takes it away at that minute and has it again when the clock goes back; what the source does not say of the hour
      (`timeLabel`) is said */
  gone?: { time: ClockTime; timeLabel?: string; date?: IsoDate; what: string; evidence: Evidence; provenance: Provenance };
  /** the sheet shows the ground within this many kilometres of the place in a close view beside the plan (a crossing too tight
      to read at the sheet's scale) */
  closeKm?: number;
}
/** `time` places a moment on the battle's clock; `timeLabel`, when given, is how the source says it («рано утром», «около 7 ч»). */
export interface BattlePhase { time: ClockTime; timeLabel?: string; date?: IsoDate; title: string; text: string; evidence?: Evidence; provenance: Provenance }
export interface BattleUnit {
  id: Id;
  side: FactionId;
  name: string;
  unitId?: Id;                   // соединение из `forces`, если оно там есть
  level: 'army' | 'corps' | 'division' | 'brigade' | 'regiment' | 'detachment' | 'battery';
  arm: ArmOfService;
  commander?: string; commanderId?: Id;
  positions: { time: ClockTime; timeLabel?: string; date?: IsoDate; coord: GeoCoordinate; state: 'deployed' | 'attacking' | 'defending' | 'reserve' | 'withdrawing'; placed: string; evidence?: Evidence; provenance: Provenance }[];
  note?: string;
  /** артиллерия: сколько орудий у части по записи (например, сколько вмещало укрепление); без него — схема движка, 12 */
  guns?: number;
}
export interface BattleHq { personId?: Id; who: string; time: ClockTime; timeLabel?: string; date?: IsoDate; coord: GeoCoordinate; place: string; placed: string; evidence?: Evidence; provenance: Provenance }

/**
 * Воздух сражения по часам (схема 2.2): туман, мгла, дым, дождь — в какой день и час, где, насколько густо, по каким источникам.
 * Часы `from`–`to` — когда источники застают его в полную силу; `rise` и `fall` — за сколько минут он набирается и сходит
 * (обычно допущение, и `timing` так и говорит). Движок рисует воздух как функцию часа боя: перемотка даёт тот же кадр.
 */
export interface AtmosphereSpan {
  id: Id;
  kind: 'fog' | 'haze' | 'smoke' | 'rain';
  where: 'valleys' | 'field';    // туман собирается в низинах; мгла, дым и дождь — над всем полем
  date: IsoDate;                 // день по новому стилю
  from: ClockTime; to: ClockTime;
  rise: number; fall: number;    // минуты
  strength: Unit01;              // густота в полную силу — чтение слов источника («густой», «сильный»)
  text: string;                  // экранная строка, до 160 знаков
  timing: string;                // как прочитаны часы, до 320 знаков
  evidence: Evidence;
  provenance: Provenance[];      // все, кто о нём говорит: документы, очевидцы, потом роман
}

/** Событие хроники эпохи: бой, приказ, шаг дипломатии — с датой, местом, участниками и источником. */
export interface ChronicleEvent {
  id: Id;
  date: HistoricalDate;
  place?: PlaceRef;
  kind: 'battle' | 'combat' | 'siege' | 'movement' | 'decision' | 'diplomacy' | 'people' | 'culture';
  title: string;                 // до 90 знаков
  text: string;                  // до 400 знаков
  sides?: { side: FactionId; commanders?: string[]; forces?: StrengthFigure[]; losses?: StrengthFigure[] }[];
  personIds?: Id[]; unitIds?: Id[]; battleId?: Id;
  provenance: Provenance;
}

export interface SynchronyCartridge {
  schemaVersion: '2.0' | '2.1' | '2.2' | '2.3' | '2.4' | '2.5' | '2.6' | '2.7' | '2.8' | '2.9';  // 2.9 — час, с которого места нет (`gone`); 2.6 — тесак, род источника «энциклопедия» и «страница», стиль даты в шапке главы; 2.5 — выдержки по-испански и по-шведски; 2.4 — облик человека и глава державы (предложение); меняется только вместе с миграцией картриджей; 2.1 добавляет глубину эпохи, 2.2 — метку
                                         // достоверности и воздух сражения, 2.3 — уроки, пожары и архивные листы; ни одна не отнимает прежнего
  eraId: string;
  title: string;
  curriculumStandard: string;    // «ФГОС ООО / СОО, Историко-культурный стандарт РФ»
  globalTimelineRange: { startDate: IsoDate; endDate: IsoDate };
  locale: 'ru';                  // язык картриджа; переводы подключаются отдельными файлами-накладками
  /** + Как показывать даты: в двух стилях (Россия до февраля 1918 г.) или в одном. */
  calendar: 'julian-gregorian' | 'gregorian';

  chapters: ChronoChapter[];     // chronology_spine
  regions: RegionNode[];         // regional_nodes
  synchrony: SynchronyNode[];    // primary_sources: сетка «время × регион × линза»
  artworks: ArtworkRecord[];     // visual_artifacts
  lensLabels?: Partial<Record<Lens, string>>;   // perspective_lenses: имена линз на экране
  sources: SourceRecord[];       // библиотека источников: на неё ссылается каждое происхождение

  factions: Faction[];
  moods?: MoodPreset[];
  vectors?: Trajectory[];        // сквозные линии, идущие через несколько глав
  strengthCounter?: StrengthCounter;   // + счётчик численности на экране
  methodNotes?: string[];        // + как читать карту: строки для панели источников
  quizLabels?: QuizLabels;
  curators?: CuratorAttribution[];
  /* 2.1 — глубина эпохи */
  people?: Person[];
  forces?: ForceUnit[];
  arms?: ArmRecord[];
  equipment?: EquipmentItem[];
  uniforms?: UniformPlate[];
  battles?: TacticalBattle[];
  chronicle?: ChronicleEvent[];
  /* 2.3 (решения автора проекта 6 декабря 2026 г.): все три поля необязательны, прежние картриджи читаются как были */
  lessons?: Lesson[];
  fires?: FireRecord[];
  archive?: ArchiveSheet[];
  /* 2.7 (решение автора проекта 23 декабря 2026 г.): вещи на земле сражений и городов; поле необязательно */
  fieldThings?: FieldThing[];
}

/** 2.7 — вещь на земле сражения или города: её можно рассмотреть, взять в руки, повернуть и применить (решение автора проекта
    23 декабря 2026 г.: «вводим предметы поля в схему картриджа… Предметы бери по источникам»). Вещь не добавляет фактов: её слова
    стоят на записи полки или на издании (`provenance`), её место — на ориентире поля или месте части (`placedBy`), а насколько
    прочно, что она лежала именно здесь, говорит метка `evidence` с основанием `placed`. Объём вещи — схема по размерам источника. */
export interface FieldThing {
  id: Id;
  battleId: Id;                  // на чьей земле лежит: TacticalBattle.id
  name: string;
  shape: string;                 // какую геометрию строит движок (field3d/room/props.ts, SHAPES)
  feel?: 'wood' | 'metal' | 'glass' | 'paper' | 'stone' | 'cloth' | 'clay';   // из чего она: звук и свет в руке
  at: GeoCoordinate;
  turn?: number;                 // поворот вокруг вертикали, градусы
  near: string;                  // у чего лежит: «Багратионовы флеши: южный люнет»
  placed: string;                // почему здесь: основание места, до 400 знаков
  placedBy: Provenance[];        // на чём стоит место: ориентир, место части, страница издания
  evidence: Evidence;            // насколько прочно, что вещь была здесь
  equipmentId?: Id;              // запись полки «Оружие», о той же вещи
  caption: string;               // до 140 знаков: читается за 5–8 секунд
  detail?: string;               // до 600 знаков: в одно касание глубже
  provenance: Provenance[];      // на чём стоят слова подписи и подробностей
  /** «Применить»: что делают с вещью в руках (`label`), как вернуть (`undo`) и что при этом видно (`text`) */
  action?: { label: string; undo: string; text: string };
  /** 2.8 — у кого и как вещь была (слово автора проекта 24 декабря 2026 г.: «Вещи поля должны лежать и быть на людях
      естественно, а не просто на полу… Главный вопрос к каждой вещи: как было на самом деле?»). Нет поля — вещь лежит на земле. */
  kept?: FieldThingKept;
}
/** Где вещь была: на человеке своей части (на голове, в руках, за спиной, на перевязи, у бедра, у седла), у орудия или на земле.
    `by` — часть, чей человек (или чьё орудие) держит вещь: движок ведёт вещь за ним по часам боя; без `by` вещь остаётся на
    своём месте. `where` — строка карточки («на голове гренадера»); `basis` — на чём стоит это «как было»: слова источника
    (тогда с `provenance`) или «реконструкция» с основанием. */
export interface FieldThingKept {
  how: 'head' | 'hands' | 'back' | 'belt' | 'side' | 'saddle' | 'gun' | 'ground';
  by?: Id;
  where: string;                 // до 80 знаков
  basis: string;                 // до 320 знаков
  provenance?: Provenance[];
}

/** Прежнее имя типа: пакет эпохи. */
export type HistoricalEraPackage = SynchronyCartridge;

/* ───────────────────────────── Личный атлас ───────────────────────────── */

/**
 * Избранное пользователя с его заметками. Живёт на устройстве (localStorage, ключ `chrono.personal-atlas.v2`),
 * выгружается и загружается одним файлом JSON; на сервер ничего не уходит. В режиме киоска атлас выключен.
 * К картриджу не относится: это данные читателя, а не издателя.
 */
export type AtlasItemRef =
  | { kind: 'beat'; eraId: Id; chapterId: Id; timeOffset: Unit01 }
  | { kind: 'node'; eraId: Id; nodeId: Id; excerpt?: string }
  | { kind: 'capsule'; eraId: Id; chapterId: Id; capsuleId: Id }
  | { kind: 'artwork-fragment'; eraId: Id; artworkId: Id; x: Unit01; y: Unit01; zoom: number; focusPointId?: Id }
  | { kind: 'place'; eraId: Id; placeId: Id };

export interface PersonalAtlasEntry {
  id: Id;
  savedAt: string;               // ISO 8601 с временем
  ref: AtlasItemRef;
  t?: Unit01;                    // момент общей ленты времени, к которому можно вернуться
  note?: string;                 // личная заметка
  tags?: string[];
  snapshot: {                    // что показать, если картриджа нет под рукой
    title: string;
    text?: string;
    credit?: string;             // источник цитаты или подпись изображения
  };
}

export interface PersonalAtlas {
  schemaVersion: '2.0';
  product: string;               // название продукта на момент выгрузки
  exportedAt?: string;
  entries: PersonalAtlasEntry[];
}

/*
 * ЧТО ИЗМЕНИЛОСЬ ОТ ВЕРСИИ 1.0 К 2.0 (миграция: tools/migrate_era_v2.py)
 *
 *  1. Пакет эпохи назван картриджем синхронии (SynchronyCartridge); прежнее имя типа осталось синонимом.
 *  2. Библиография стала библиотекой источников (`sources`: SourceRecord) с родом источника из белого списка;
 *     пары «bibliographyId + certainty» заменены объектом Provenance, обязательным у каждого узла содержания.
 *  3. Появились регионы (`regions`), сетка синхронии (`synchrony`: SynchronyNode) и пять линз (Lens).
 *     Карточки первоисточников главы (PrimarySourceArtifact) вошли в сетку синхронии как её узлы.
 *  4. Полотна и листы вынесены на уровень картриджа (`artworks`: ArtworkRecord); запись может жить без изображения.
 *  5. Экзаменационный слой получил опоры в официальных документах (CurriculumRef) с происхождением.
 *  6. Из движка в данные ушло последнее, что знало о 1812 годе: счётчик численности (strengthCounter), цвет
 *     зимнего отступления стороны (Faction.frostColor), пояснения к карте (methodNotes), способ показа дат (calendar).
 *  7. Настроения — только данные: закрытый список настроений 1812 года из типа убран.
 *  8. У сцены может быть кинетическая цитата: выдержка узла синхронии на главном экране (pullQuoteNodeId).
 *  9. Личный атлас ссылается на узел сетки (`node`) вместо карточки главы; версия его схемы — 2.0.
 */

/* ───────── 2.3: уроки, пожары, архивные листы ───────── */

/** Урок: на земле (перспективы с одной даты и часа) или маршрут по записям одного очевидца. */
export interface Lesson {
  id: Id;
  kind: 'ground' | 'route';
  title: string;
  battleId?: Id;
  minute?: ClockTime;            // час, с которого урок открывается
  perspectives?: LessonPerspective[];
  steps?: LessonStep[];
  questions: { middle: string; senior: string };
  archive?: Id[];                // листы `archive`, которые урок кладёт рядом с реконструкцией
  map?: LessonMap;
}
/** Чьими глазами: место по записи (ставка `who` или укрепление `featureId`), высота глаза, как получено место. */
export interface LessonPerspective { id: Id; label: string; who?: string; featureId?: Id; back?: number; eye: number; placed: string; evidence: Evidence }
export interface LessonStep { nodeId?: Id; fireId?: Id; title: string; note?: string }
/** Оригинал карты: экземпляры у держателей, что из него читать; пока изображения нет в сборке — `status` так и говорит. */
export interface LessonMap { title: string; copies: { holder: string; callNumber?: string; url: string; note: string }[]; status?: string; legendTasks: string[] }

/** Пожар: наблюдение огня в названный день (откуда и что видели) отдельно от итогового учёта ущерба. */
export interface FireRecord {
  id: Id;
  kind: 'observation' | 'damage-tally';
  place: { name: string; coord?: GeoCoordinate; area?: GeoCoordinate[] };
  /** насколько точно источник локализует огонь: точка, квартал, часть города, город, неизвестно */
  localisation: 'point' | 'quarter' | 'district' | 'city' | 'unknown';
  /** дата так, как её пишет источник, в названном календаре */
  when: { calendar: 'julian' | 'gregorian'; start: IsoDate; end?: IsoDate; label: string };
  date: HistoricalDate;          // то же по новому стилю — для движка
  observed: string;              // что именно видели или сосчитали
  observer?: { name: string; coord: GeoCoordinate; placed: string };
  evidence: Evidence;
  note?: string;
  provenance: Provenance;
}

/** Архивный лист рядом с реконструкцией: карточка предмета, автор, шифр, дата оригинала, условия цифровой копии. */
export interface ArchiveSheet {
  id: Id; title: string; titleOriginal: string; creator: string;
  date: string;                  // дата оригинала (съёмки, издания)
  shot: string;                  // что этот лист показывает и чего не показывает: позднейший вид места подписан датой
  institution: string; callNumber: string; itemUrl: string; rights: string; rightsUrl: string;
  file: string;                  // копия в сборке, от папки текстур
  featureId?: Id; place?: string;
  provenance: Provenance;
}
