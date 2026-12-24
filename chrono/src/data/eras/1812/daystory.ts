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
}, {
  day: '1812-09-14',
  chapterId: 'moscow',
  title: 'Один день: 2 (14) сентября 1812 года',
  lede: 'Наполеон на Поклонной ждёт ключей от города, а Москва уходит через Коломенскую заставу. В Кастилии Веллингтон идёт на Бургос, ночью в Китай-городе загораются ряды.',
  stops: [
    {
      id: 'plan', place: 'Петербург, Каменный остров', lat: 59.98, lng: 30.3, day: '1812-09-12',
      when: 'за два дня, 31 августа (12 сентября)',
      line: 'Царь ещё верит в бородинскую победу и подписывает план: окружить Наполеона на Березине. Флигель-адъютант Чернышёв везёт его Кутузову.',
      words: 'Подпись под планом: «Александр. С.-Петербург. Августа 31-го дня 1812 года». Чернышёв, объезжая занятые неприятелем места, потерял несколько дней, и Кутузов каждый срок «означил пятью сутками позже проставленного Государем»; войскам сойтись «на Улле и Березине… в половине октября» (Богданович).',
      tie: { kind: 'link', text: 'Настоящая связь: план пишут для армии, которая через два дня оставит Москву. Кутузов получит его, когда Москва уже горит.' },
      source: BGD2, page: 'т. 2, с. 346 (лист 360); с. 343 (лист 357)', certainty: 'V',
    },
    {
      id: 'lubyanka', place: 'Москва, Лубянка, дом Ростопчина', lat: 55.762, lng: 37.629, day: '1812-09-14',
      when: '2 (14) сентября, восемь утра',
      line: 'У дома генерал-губернатора толпа ждёт, что её поведут на врага. Ростопчин выводит к ней купеческого сына Верещагина: «Бейте изменника», и уезжает.',
      words: '«Поутру в восемь часов, 2-го (14-го) сентября… собралась к его дому большая толпа народа»; Ростопчин: «Предаю тебя мщению народа. Бейте изменника; от него гибнет Москва» (Богданович).',
      tie: { kind: 'same-day', text: 'Тот же город, утро. Через несколько часов у заставы появится французский авангард.' },
      source: BGD2, page: 'т. 2, с. 271 (лист 285)', certainty: 'V',
    },
    {
      id: 'torquemada', place: 'Кастилия, Торкемада', lat: 42.03, lng: -4.32, day: '1812-09-14',
      when: 'то же утро, 14 сентября, 8 часов',
      line: 'Веллингтон пишет испанскому генералу: к вечеру войска будут в Паленсуэле, ставка в Кордовилье. Армия идёт на Бургос.',
      words: 'Веллингтон: «Торкемада, 14 сентября, 8 часов утра… мои войска сегодня будут в Паленсуэле, а главная квартира и основные силы армии — в Кордовилье» (перевод редакции; «à Torquemada, ce 14 Sept., à 8 heures du matin… mes troupes seront aujourd’hui à Palenzuela, et le Quartier Général et le gros de l’armée à Cordovilla»).',
      tie: { kind: 'same-day', text: 'В тот же день и час. Другой конец той же войны: осада Бургоса начнётся 19 сентября.' },
      source: 'wellington-1838-9', page: 'vol. 9, p. 425 (лист 432)', certainty: 'V',
    },
    {
      id: 'poklonnaya', place: 'Поклонная гора', lat: 55.731, lng: 37.506, day: '1812-09-14',
      when: '2 (14) сентября, около двух часов дня',
      line: 'Солнце, тысяча куполов, крик «Москва! Москва!». Наполеон смотрит в трубу: «Вот наконец этот знаменитый город!» Депутатов с ключами он ждёт напрасно.',
      words: 'Наполеон: «La voilà donc enfin cette fameuse ville!… Il étoit temps!»; «не видя депутатов из Москвы, он приказал сделать сигнальный выстрел» (Михайловский-Данилевский; перевод редакции: «Вот наконец этот знаменитый город!… Давно пора!»). Сегюр: «Было два часа: солнце заставляло этот великий город сиять тысячей красок… "Москва! Москва!"» (перевод редакции; «It was two o’clock: the sun caused this great city to glisten with a thousand colours»).',
      tie: { kind: 'same-day', text: 'Тот же день. Горожан, которые поднесли бы ключи, в городе почти не осталось.' },
      source: MD2, page: 'ч. 2, с. 323 (лист 334); Сегюр, англ. пер., т. 2, с. 28 (лист 37)', certainty: 'V',
      enter: { kind: 'scene', id: 'poklonnaya-1812', label: 'Войти в сцену 1:1: Поклонная гора' },
    },
    {
      id: 'kremlin', place: 'Кремль, Никольские ворота', lat: 55.7546, lng: 37.62, day: '1812-09-14',
      when: '2 (14) сентября, половина пятого',
      line: 'Мюрат въезжает в Кремль, и по нему стреляют: человек пятьсот горожан взяли ружья из арсенала. Пушка тремя выстрелами разгоняет толпу.',
      words: '«Едва Мюрат въехал в Кремль — это было в половине пятого часа — как по нём сделан выстрел… По приказанию Мюрата поставили пушку, и тремя выстрелами разогнали толпу» (Михайловский-Данилевский). Там же, о въезде: в Новинской части «не встретили они ни одного человека».',
      tie: { kind: 'same-day', text: 'Тот же день. Кто стрелял, источники говорят по-разному: горожане, рекруты или выпущенные колодники, что Богданович отвергает.' },
      source: MD2, page: 'ч. 2, с. 325 (лист 336); с. 324 (лист 335)', certainty: 'V',
      picture: { key: 'brown-239911-triumphzug-napoleons-in-moscau-d-14-sept', caption: 'Ф. Кампе, Нюрнберг, 1812: «Триумфальное шествие Наполеона в Москве». Толпы встречных выдуманы, в городе было пусто' },
    },
    {
      id: 'zastava', place: 'Коломенская застава, у старообрядческого кладбища', lat: 55.737, lng: 37.686, day: '1812-09-14',
      when: '2 (14) сентября, закат',
      line: 'Кутузов сходит с коня и садится на дрожки лицом к Москве. Пыль от беженцев застилает закат, дети ищут родителей. «Москва уходила из Москвы».',
      words: 'Кутузов «сошёл с лошади и сел на дрожки, обращённые к Москве… Пыль вилась столбом и застилала лучи догоравшего солнца. Москва уходила из Москвы»; он «ожидал известия от Милорадовича о том, что делалось в арьергарде». Ростопчин, миновав заставу: «Занавес опустился; моя роль сыграна!» (Михайловский-Данилевский).',
      tie: { kind: 'link', text: 'Настоящая связь: к фельдмаршалу скачут адъютанты Милорадовича, который договорился с Мюратом выпустить арьергард без боя.' },
      source: MD2, page: 'ч. 2, с. 317 (лист 328)', certainty: 'V',
      paths: [{ from: { name: 'Дорогомиловская застава', lat: 55.74, lng: 37.535 }, label: 'адъютанты из арьергарда через весь город' }],
    },
    {
      id: 'fire', place: 'Китай-город, Москательный ряд', lat: 55.7531, lng: 37.6265, day: '1812-09-14',
      when: 'ночь на 3 (15) сентября, около двух часов',
      line: 'Ночью вспыхивает Москательный ряд, огонь идёт по Китай-городу. Наполеону в доме у Дорогомиловской заставы докладывают: горит биржа.',
      words: '«Ночью запылал Москотильный ряд и в Китае-городе распространился пожар» (Михайловский-Данилевский). Сегюр: Наполеон «остановился в одном из первых домов Дорогомиловского предместья… около двух часов ночи ему доложили, что пожар действительно начался. Горела биржа» (перевод редакции; «He stopped in one of the first houses of the Dorogomilow suburb… till about two in the morning, when he was informed that the fire had actually broken out. It was at the exchange»).',
      tie: { kind: 'link', text: 'Настоящая связь: из этого огня начнётся пожар Москвы. Наполеон узнаёт о нём ночью, в доме у заставы, через которую вошёл.' },
      source: MD2, page: 'ч. 2, с. 339 (лист 350); Сегюр, англ. пер., т. 2, с. 38 (лист 47)', certainty: 'V',
      paths: [{ from: { name: 'Дорогомиловское предместье', lat: 55.742, lng: 37.54 }, label: 'Наполеон узнаёт о пожаре в два часа ночи' }],
      picture: { key: 'brown-248744-incendie-de-moscau', caption: 'И. Л. Ругендас, «Пожар Москвы», 1820: лист восемь лет спустя, не с натуры' },
    },
  ],
  more: [
    {
      id: 'truce', place: 'Можайская дорога у Дорогомиловского моста', lat: 55.737, lng: 37.523, day: '1812-09-14',
      when: '2 (14) сентября, до полудня',
      line: 'Ротмистр Акинфов передаёт Мюрату: не дадут выйти, Милорадович будет драться в улицах. Мюрат: «Пойду так тихо, как вам угодно».',
      words: 'Мюрат: «соглашаюсь на предложение генерала Милорадовича и пойду так тихо, как вам угодно, с тем, чтобы Москва занята была нами сегодня же». Адъютант: «On ne brave pas ainsi l’armée française»; Милорадович: «C’est à moi à la braver et à vous à m’obéir» (перевод редакции: «Так не бросают вызов французской армии» — «Бросать вызов — моё дело, а ваше — повиноваться»; Михайловский-Данилевский).',
      tie: { kind: 'link', text: 'Этим уговором арьергард уходит из Москвы без боя.' },
      source: MD2, page: 'ч. 2, с. 321 (лист около 332)', certainty: 'S',
    },
    {
      id: 'fort-wayne', place: 'Форт-Уэйн, Индиана', lat: 41.08, lng: -85.14, day: '1812-09-12',
      when: 'за два дня, 12 сентября',
      line: 'Армия Гаррисона входит в осаждённый форт. Индейцы ушли за четыре дня, вокруг частокола всё сожжено.',
      words: '«Армия генерала Гаррисона в прошлую субботу благополучно достигла форта Уэйн. Индейцы ушли за четыре дня до того, сжёгши и разорив всякое имущество вне гарнизона» (перевод редакции; «General Harrison’s army reached fort Wayne on Saturday last, all safe»).',
      tie: { kind: 'same-day', text: 'Те же дни, другая война 1812 года.' },
      source: 'niles-1812-3', page: 'vol. 3, p. 79 (лист 88)', certainty: 'V',
    },
    {
      id: 'arbat', place: 'Москва, Арбат', lat: 55.752, lng: 37.597, day: '1812-09-15',
      when: 'на другой день, 3 (15) сентября, утро',
      line: 'Пустой Арбат. В окне аптеки мелькает аптекарь с семьёй. Наполеон в сером сюртуке на маленькой арабской лошади едет в Кремль: «Вот гордые стены!»',
      words: '«Арбат был совершенно пуст… мелькнули в окне Арбатской аптеки содержатель её с семьёю… Он ехал на маленькой арабской лошади, в сером сюртуке, без всякого знака отличия»; в Кремле: «Voilà de fières murailles!» (перевод редакции: «Вот гордые стены!»; Михайловский-Данилевский). Час въезда расходится: «в 11-м часу» у Михайловского-Данилевского, «в шесть часов утра» у Богдановича.',
      tie: { kind: 'same-day', text: 'Следующее утро того же въезда.' },
      source: MD2, page: 'ч. 2, с. 340–341 (листы 351–352)', certainty: 'V',
    },
    {
      id: 'militia', place: 'Петербург', lat: 59.93, lng: 30.32, day: '1812-09-15',
      when: 'на другой день, 3 (15) сентября',
      line: 'Первая колонна петербургского ополчения выступает из города. Митрополит благословляет ратников иконой Спасителя и вручает её сенатору Бибикову.',
      words: '«Первый отряд выступил из Петербурга 3-го (15-го) сентября, в тот самый день, когда Наполеон занял московский кремль… Митрополит… благословил воинство святою иконою Спасителя и вручил её Бибикову» (Богданович). Весть о Москве колонна узнает только в Пскове.',
      tie: { kind: 'same-day', text: 'Тот же день, и так сказал сам Богданович.' },
      source: BGD2, page: 'т. 2, с. 421 (лист 435)', certainty: 'V',
    },
    {
      id: 'michaud', place: 'Деревня Жилино на Рязанской дороге', lat: 55.66, lng: 37.93, day: '1812-09-16',
      when: 'через два дня, 4 (16) сентября',
      line: 'Кутузов шлёт полковника Мишо к царю с вестью об оставлении Москвы. Мишо доедет за пять дней.',
      words: '«Кутузов послал из деревни Жилиной… 4-го (16-го) сентября полковника Мишо с донесением к Государю об оставлении Москвы»; «9-го (21-го) сентября прибыл в Петербург… полковник Мишо». Александр: «Наполеон или я, я или он — но вместе мы не можем царствовать» (Богданович).',
      tie: { kind: 'link', text: 'Так весть о Москве идёт в Петербург: пять дней.' },
      source: BGD2, page: 'т. 2, с. 334 (лист 348); с. 288–289 (листы 302–303)', certainty: 'S',
    },
  ],
  sources: [
    { id: MD2, author: 'А. И. Михайловский-Данилевский', title: 'Описание Отечественной войны 1812 года. Ч. 2. СПб., 1840', url: 'https://archive.org/details/opisanieotechestvennojvojny1812godapovy10' },
    { id: BGD2, author: 'М. И. Богданович', title: 'История Отечественной войны 1812 года, по достоверным источникам. Т. 2. СПб., 1859', url: 'https://archive.org/details/istorijaotechestvennojvojny1812godapodo72' },
    { id: 'segur-1825-en-2', author: 'Ф.-П. де Сегюр', title: 'History of the Expedition to Russia, undertaken by the Emperor Napoleon, in the year 1812. Vol. 2. London, 1825', url: 'https://archive.org/details/historyofexpedit02sguoft' },
    { id: 'wellington-1838-9', author: 'А. Уэлсли, граф Веллингтон; сост. Дж. Гарвуд', title: 'The Dispatches of Field Marshal the Duke of Wellington. Vol. 9. London, 1838', url: 'https://archive.org/details/dispatchesoffie09welluoft' },
    { id: 'niles-1812-3', author: 'Х. Найлс (издатель)', title: 'The Weekly Register. Vol. 3. Baltimore, 1812', url: 'https://archive.org/details/nilesweeklyregis03balt' },
  ],
}];

/** The story of a day of a chapter, if one is told: by the day's Julian number's date (ISO, new style). */
export function storyOf(chapterId: string, iso: string): DayStory | null {
  return DAY_STORIES.find((s) => s.chapterId === chapterId && s.day === iso) ?? null;
}
