/* data/eras/1812/daystory.ts — «Рассказ дня»: one day told as a few pictures, from place to place on the globe (C-32).

   The sheet «В это же время» lists what the cartridge holds for these weeks; a newcomer needs the day itself first: five to seven
   pictures, each one sentence, each true on its own, walked in the order of the day, the globe turning from one to the next. A
   picture names how it stands to the scene's own place: «связь» only where a source says so (a portrait carried from Paris, a
   courier from the field, the news that comes four days later), otherwise «в тот же день», said as such. Every line is in the
   words of the edition it rests on or close to them, with the page and the leaf read on the scan (V: the page number seen on the
   image of the leaf). What is good but weaker stands in «Ещё в эти дни», the second layer: nothing is dropped.

   Read 24 December 2026 in the scans of archive.org: Mikhailovsky-Danilevsky 1840, parts 2 and 3; Bogdanovich, vol. 2, 1859;
   Bausset, Mémoires anecdotiques, vol. 2, 1827; Ségur, Histoire de Napoléon et de la Grande-Armée, vol. 1, 1825; Wellington's
   Dispatches, vol. 9, 1838; Niles' Weekly Register, 10 October 1812; the Edinburgh Annual Register for 1812; J. de Maistre's
   diplomatic correspondence, vol. 1, 1860; A. Matthews, «Uncle Sam», 1908. */

export interface StorySource { id: string; author: string; title: string; url: string }
export interface StoryStop {
  id: string;
  /** where, as the viewer reads it: «Шевардино, палатка Наполеона» */
  place: string;
  lat: number; lng: number;
  /** when, in both styles where Russia is the clock: «26 августа (7 сентября), рассвет» */
  when: string;
  /** the picture: one sentence for the eye */
  line: string;
  /** the source's own words (a translation is marked «перевод редакции»), for «Подробнее» */
  words: string;
  /** how it stands to the field: a link a source gives, or plainly the same day */
  tie: { kind: 'link' | 'same-day' | 'echo'; text: string };
  source: string;
  page: string;
  certainty: 'V' | 'S';
  /** the day of the film the picture belongs to (ISO, new style); a picture of another day only turns the globe */
  day: string;
  /** a real link drawn on the globe: a line from where it came, with its time on the road («37 дней в пути») */
  paths?: readonly { from: { name: string; lat: number; lng: number }; label: string }[];
  /** a picture of the epoch from «Картины» (its key there) that honestly shows this place or this day, with what it is */
  picture?: { key: string; caption: string };
  /** a way in: the battle's ground, or a 1:1 scene (an id of the time machine), with an honest label of its own day */
  enter?: { kind: 'field' | 'scene'; id: string; time?: string; label: string };
}
export interface DayStory {
  /** the day it tells, new style */
  day: string;
  chapterId: string;
  title: string;
  /** one line over the pictures */
  lede: string;
  stops: readonly StoryStop[];
  /** «Ещё в эти дни»: good pictures that are farther in time or weaker in tie */
  more: readonly StoryStop[];
  sources: readonly StorySource[];
}

const MD2 = 'md-1840-2', MD3 = 'md-1840-3', BGD2 = 'bogdanovich-1859-2';

export const DAY_STORIES: readonly DayStory[] = [{
  day: '1812-09-07',
  chapterId: 'borodino',
  title: 'Один день: 26 августа (7 сентября) 1812 года',
  lede: 'Пока у Семёновского стреляют пушки, в Москве ловят курьеров, в Испании взрывают мост, а на Балтике тонут суда с драгунами. Петербург узнает обо всём через четыре дня.',
  stops: [
    {
      id: 'eve-portrait', place: 'Шевардино, палатка Наполеона', lat: 55.5097, lng: 35.8231, day: '1812-09-06',
      when: 'накануне, 25 августа (6 сентября), с утра до вечера',
      line: 'Из Парижа привезли портрет сына: Наполеон ставит его на стул у палатки, гвардия весь день ходит смотреть. Вечером скачет гонец из-под Саламанки.',
      words: 'Боссе: «Я прибыл 6 сентября в девять утра к палатке Его Величества, после тридцати семи дней пути… Он велел поставить портрет перед палаткой на стул… Портрет простоял так весь день» (перевод редакции; «j’arrivai, le 6 septembre à neuf heures du matin, à la tente de S. M…»). Сегюр: «Вечером адъютант Мармона, выехавший с поля битвы при Арапилах, прибыл на поле Москвы-реки» (перевод редакции; «Dans la soirée, un aide-de-camp de Marmont, parti du champ de bataille des Aropyles, arriva sur celui de la Moskwa»).',
      tie: { kind: 'link', text: 'Настоящая связь: портрет везли из Сен-Клу 37 дней, гонец — из Испании, где французы только что проиграли.' },
      source: 'bausset-1827-2', page: 'т. 2, с. 76–77 (листы 89–90); Сегюр, т. 1, с. 388–389 (лист 398)', certainty: 'V',
      paths: [{ from: { name: 'Сен-Клу', lat: 48.842, lng: 2.214 }, label: 'портрет: 37 дней в пути' }, { from: { name: 'Арапилы', lat: 40.905, lng: -5.597 }, label: 'гонец с поля под Саламанкой' }],
      picture: { key: 'loc-2018679973-the-shevardino-redoubt-seen-from-the-bel', caption: 'Шевардинский редут — снимок С. М. Прокудина-Горского, 1911 год: место, не день' },
    },
    {
      id: 'dawn', place: 'Бородинское поле', lat: 55.52, lng: 35.82, day: '1812-09-07',
      when: '26 августа (7 сентября), рассвет',
      line: 'Туман расходится, блестит первый луч. Наполеон: «Это солнце Аустерлица!» У Семёновских флешей ждут гренадеры Воронцова.',
      words: '«Заря занялась, туман рассеялся, блеснул первый луч солнца»; Наполеон: «Это солнце Аустерлица!» (Михайловский-Данилевский). Воронцов о своей дивизии во флешах: сопротивление «прекратилось не прежде, как с уничтожением моей дивизии» (Богданович).',
      tie: { kind: 'link', text: 'Здесь начинается день.' },
      source: MD2, page: 'ч. 2, с. 205 (лист 212); Богданович, т. 2, с. 183 (лист 196)', certainty: 'V',
      picture: { key: 'brown-228172-auf-dem-schlachtfelde-an-der-moskowa-vor', caption: 'Х. В. Фабер дю Фор, «На поле битвы у Москвы-реки, перед Семёновским, 7 сентября 1812» — очевидец, рисунок того дня' },
      enter: { kind: 'field', id: 'borodino', time: '06:00', label: 'На поле в 6 утра' },
    },
    {
      id: 'valladolid', place: 'Вальядолид, мост через Писуэргу', lat: 41.656, lng: -4.731, day: '1812-09-07',
      when: 'то же утро, 7 сентября',
      line: 'Французы уходят из Вальядолида и взрывают за собой мост, по пятам скачут английские драгуны. Это та же война, другой её конец.',
      words: 'Веллингтон — лорду Батерсту, «Valladolid, 7th Sept., 1812»: «при нашем приближении утром они оставили город, перешли Писуэргу и взорвали мост. За ними через город по пятам шёл подполковник Фредерик Понсонби с отрядом 12-го лёгкого драгунского полка» (перевод редакции; «they abandoned the town on our approach to it in the morning, and crossed the Pisuerga, and blew up the bridge»).',
      tie: { kind: 'same-day', text: 'В тот же день. Связь есть и сильнее: накануне вечером Наполеон слушал гонца с испанского поля.' },
      source: 'wellington-1838-9', page: 'vol. 9, p. 399–400 (лист 407)', certainty: 'V',
    },
    {
      id: 'baltic', place: 'Хельсингфорс — Ревель, Финский залив', lat: 59.8, lng: 24.85, day: '1812-09-07',
      when: 'ночь на 26 августа и 7 часов утра',
      line: 'В бурю тонут суда с драгунами, казаками и пушками. В семь утра граф Штейнгель всё равно уводит остальные полки в море — на помощь Риге.',
      words: '«…будучи застигнуты, в ночи на 26-е число, сильною бурею, потонули с 179-ю драгунами, 110-ю казаками и шестью орудиями… 26-го, в 7 часов утра, отплыл граф Штейнгель с остальными полками» (Богданович). «Первые войска вступили на берег в самый день Бородинского сражения» (Михайловский-Данилевский).',
      tie: { kind: 'same-day', text: 'В тот же день. Корпус шёл из Финляндии после встречи царя с Бернадотом в Або, а не из-за Бородина.' },
      source: BGD2, page: 'т. 2, с. 425 (лист 439); Михайловский-Данилевский, ч. 3, с. 165 (лист 173)', certainty: 'V',
    },
    {
      id: 'moscow', place: 'Москва, Дорогомиловская застава', lat: 55.742, lng: 37.537, day: '1812-09-07',
      when: '26 августа (7 сентября), днём',
      line: 'По Москве несут икону Смоленской Божьей Матери. У заставы горожане останавливают курьеров. В два часа Кутузов просит прислать заряды на 500 орудий.',
      words: '«В самый день Бородинской битвы, когда бывает крестный ход из Успенского собора в Сретенский монастырь, носили туда икону Смоленской Божией Матери… многие выходили за Дорогомиловскую заставу и останавливали курьеров… В два часа пополудни 26-го августа фельдмаршал послал к графу Ростопчину…: „прикажите к нам немедленно из арсенала прислать на 500 орудий комплектных зарядов“».',
      tie: { kind: 'link', text: 'Настоящая связь: курьеры и письмо Кутузова едут прямо с поля, за 124 километра.' },
      source: MD2, page: 'ч. 2, с. 304–305 (листы 315–316)', certainty: 'V',
      paths: [{ from: { name: 'Бородинское поле', lat: 55.52, lng: 35.82 }, label: 'курьеры с поля: 124 км, в тот же день' }],
      enter: { kind: 'scene', id: 'poklonnaya-1812', label: 'Сцена 1:1 рядом: Поклонная гора, 2 (14) сентября' },
    },
    {
      id: 'tula', place: 'Тула, оружейный завод', lat: 54.193, lng: 37.617, day: '1812-09-07',
      when: '26 августа (7 сентября)',
      line: 'В Туле готовят 400 подвод: если враг подойдёт, оружейников и станки увезут на Ижевский завод, за Волгу.',
      words: '«Согласно с высочайшим повелением от 26-го августа, в Туле уже было заготовлено 400 подвод для вывозки на Ижевский завод оружейников и тяжестей».',
      tie: { kind: 'same-day', text: 'В тот же день: повеление дано, когда о битве ещё никто не знал.' },
      source: MD3, page: 'ч. 3, с. 20 (лист 27)', certainty: 'V',
    },
    {
      id: 'petersburg', place: 'Петербург, Александро-Невская лавра', lat: 59.9206, lng: 30.3887, day: '1812-09-11',
      when: 'через четыре дня, 30 августа (11 сентября)',
      line: 'Донесение Кутузова читают в лавре на молебне в именины царя. На улицах незнакомые люди обнимаются: «Отечество спасено».',
      words: '«Донесение князя Кутузова получили в Петербурге в день святого Александра Невского… Хотя князь Кутузов вовсе не упоминал о победе… встречавшиеся на улицах обнимали друг друга, полагая, что Отечество спасено» (Михайловский-Данилевский). Богданович: «молва приписывала нам решительную победу».',
      tie: { kind: 'link', text: 'Настоящая связь: столько шла весть. Четыре дня Петербург не знал, что было под Бородином.' },
      source: MD2, page: 'ч. 2, с. 256–257 (листы 266–267); Богданович, т. 2, с. 231 (лист 244)', certainty: 'V',
      paths: [{ from: { name: 'Бородинское поле', lat: 55.52, lng: 35.82 }, label: 'весть идёт четыре дня' }],
      picture: { key: 'brown-242019-kutusoff', caption: 'Кутузов — гравюра Д. Дайтона, 1814: автор донесения, не сам день' },
    },
  ],
  more: [
    {
      id: 'fort-harrison', place: 'Форт Харрисон, река Уобаш (Индиана)', lat: 39.52, lng: -87.41, day: '1812-09-05',
      when: 'ночь с 4 на 5 сентября, за два дня',
      line: 'Война 1812 года идёт и в Америке: ночью индейцы поджигают блокгауз, больной лихорадкой капитан Закари Тейлор гонит людей с вёдрами.',
      words: 'Тейлор — генералу Харрисону, «Sept. 10»: «Около 11 часов меня разбудил выстрел часового; я вскочил, выбежал и приказал людям по местам… Я велел приготовить вёдра и носить воду из колодца» (перевод редакции; «About 11 o’clock I was awakened by the firing of one of the centinels»).',
      tie: { kind: 'same-day', text: 'В эти же дни, без связи с Бородином. Тейлор потом станет президентом США.' },
      source: 'niles-1812-10-10', page: 'vol. 3, № 58, p. 90 (лист 9)', certainty: 'V',
    },
    {
      id: 'london', place: 'Лондон, Уайтхолл и Сент-Джеймсский дворец', lat: 51.503, lng: -0.127, day: '1812-09-05',
      when: '4–5 сентября, за два-три дня',
      line: 'Лондон празднует взятие Мадрида, а у дворца вывешен бюллетень о безумном короле: «почти в том же состоянии».',
      words: '«4 сентября 1812, 6 часов пополудни. Граф Батерст получил депеши маркиза Веллингтона… с известием о вступлении союзной армии в Мадрид…»; «Виндзорский замок, 5 сентября. Его Величество пребывает почти в том же состоянии, что и ко времени последнего месячного отчёта» (перевод редакции).',
      tie: { kind: 'same-day', text: 'В эти же дни, без связи с Бородином.' },
      source: 'edinburgh-register-1812', page: 'vol. V, part 2, Chronicle, p. 144–145 (листы 190–191)', certainty: 'V',
    },
    {
      id: 'furs', place: 'Петербург, Комитет министров', lat: 59.94, lng: 30.31, day: '1812-09-08',
      when: 'на другой день, 27 августа (8 сентября)',
      line: 'О битве ещё не знают, а царь уже велит обсудить «овчинные шубы для армии» — к зиме.',
      words: '«Еще 27-го августа император Александр повелел внести, в тот же день, на обсуждение в Комитет министров „о предстоящей надобности овчинных шуб для армии“».',
      tie: { kind: 'same-day', text: 'На другой день, без вести о битве.' },
      source: BGD2, page: 'т. 2, с. 376 (лист 390)', certainty: 'V',
    },
    {
      id: 'maistre', place: 'Петербург, письмо Жозефа де Местра', lat: 59.94, lng: 30.31, day: '1812-09-15',
      when: '3 (15) сентября',
      line: 'Сардинский посланник узнаёт, что под Бородином граната разорвалась у коня его сына и задела его самого в колено.',
      words: '«…une grenade est venue tuer un soldat à côté de lui, briser la tête de son cheval en éclatant et le toucher lui-même au genou» — «граната убила солдата рядом с ним, разорвавшись, разбила голову его коню и задела его самого в колено» (перевод редакции).',
      tie: { kind: 'link', text: 'Настоящая связь: так весть о битве доходила до отцов.' },
      source: 'maistre-1860-1', page: 't. 1, p. 182–183 (листы 199–200)', certainty: 'V',
    },
    {
      id: 'uncle-sam', place: 'Трой, штат Нью-Йорк', lat: 42.728, lng: -73.692, day: '1813-09-07',
      when: 'ровно через год, 7 сентября 1813',
      line: 'Газета Troy Post впервые печатает прозвище «Дядя Сэм» — по буквам U. S. на казённых фургонах.',
      words: '«Беда за бедой, и любая неудача падает на плечи Дяди Сэма»; «Буквы U. S. на казённых фургонах, как полагают, и дали начало прозвищу» (перевод редакции; «Loss upon loss, and no ill luck stiring but what lights upon UNCLE SAM’S shoulders»). Не в 1812-м, как часто пишут: в номере от 7 сентября 1813 года.',
      tie: { kind: 'echo', text: 'Не в тот же день, а через год: дату часто путают.' },
      source: 'matthews-1908', page: 'p. 33 (лист 20)', certainty: 'V',
    },
  ],
  sources: [
    { id: MD2, author: 'А. И. Михайловский-Данилевский', title: 'Описание Отечественной войны 1812 года. Ч. 2. СПб., 1840', url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy10' },
    { id: MD3, author: 'А. И. Михайловский-Данилевский', title: 'Описание Отечественной войны 1812 года. Ч. 3. СПб., 1840', url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy97' },
    { id: BGD2, author: 'М. И. Богданович', title: 'История Отечественной войны 1812 года, по достоверным источникам. Т. 2. СПб., 1859', url: 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo72' },
    { id: 'bausset-1827-2', author: 'Л.-Ф.-Ж. де Боссе, префект императорского дворца; А. де Сегюр', title: 'Mémoires anecdotiques sur l’intérieur du palais. T. 2. Paris, 1827; Ф.-П. де Сегюр, Histoire de Napoléon et de la Grande-Armée pendant l’année 1812. T. 1. Paris, 1825', url: 'https://archive.org/details/mmoiresanecdot02bausuoft' },
    { id: 'wellington-1838-9', author: 'А. Уэлсли, граф Веллингтон; сост. Дж. Гарвуд', title: 'The Dispatches of Field Marshal the Duke of Wellington. Vol. 9. London, 1838', url: 'https://archive.org/details/dispatchesoffie09welluoft' },
    { id: 'niles-1812-10-10', author: 'Х. Найлс (издатель)', title: 'The Weekly Register. Vol. 3, No. 58. Baltimore, 10 October 1812', url: 'https://archive.org/details/sim_niles-national-register_1812-10-10_3_58' },
    { id: 'edinburgh-register-1812', author: 'Edinburgh Annual Register', title: 'The Edinburgh Annual Register for 1812. Vol. V, part 2. Chronicle', url: 'https://archive.org/details/in.ernet.dli.2015.99689' },
    { id: 'maistre-1860-1', author: 'Ж. де Местр', title: 'Correspondance diplomatique de Joseph de Maistre, 1811–1817. T. 1. Paris, 1860', url: 'https://archive.org/details/correspondanced02maisgoog' },
    { id: 'matthews-1908', author: 'A. Matthews', title: '«Uncle Sam». Proceedings of the American Antiquarian Society, vol. XIX. Worcester, 1908', url: 'https://archive.org/details/unclesam00matt' },
  ],
}];

/** The story of a day of a chapter, if one is told: by the day's Julian number's date (ISO, new style). */
export function storyOf(chapterId: string, iso: string): DayStory | null {
  return DAY_STORIES.find((s) => s.chapterId === chapterId && s.day === iso) ?? null;
}
