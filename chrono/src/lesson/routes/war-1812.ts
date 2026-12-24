/* lesson/routes/war-1812.ts — the routes that come with the cartridge of 1812, as samples for a teacher to take whole or to copy
   and change (LESSONS.md §3). Each is made of places the cartridge already has: scenes of the film, the measured ground of
   Borodino and Moscow at their hours, the 1:1 scenes of the campaign, a scene after a painting.

   A route adds no facts. Its lines are questions and tasks, and the teacher's notes say where in the place the answer is: the
   facts, their sources and their marks stay with the places (CLAUDE.md §8). tests/lesson-routes.test.ts holds every stop and
   every detail against the cartridge. */
import { PRODUCT_NAME } from '../../brand';
import type { LessonRoute } from '../route';

const by = PRODUCT_NAME;

/** The war of 1812 from the Neman to the Berezina: the film for the road, the 1:1 scenes for the decisions. */
const war: LessonRoute = {
  format: 1, id: 'war-1812', era: 'war-1812', author: by, grade: '8 класс', minutes: 55,
  title: 'Отечественная война 1812 года: от Немана до Березины',
  about: 'Тринадцать остановок: дорога войны по фильму, решения — в избе в Филях, у Петровского дворца, в Тарутине и у Малоярославца.',
  stops: [
    { id: 'neman', title: 'Переправа через Неман', at: { kind: 'film', chapter: 'neman', beat: 0, date: '1812-06-24' },
      say: 'Сколько человек идёт в поход и кто их посчитал? Найдите число в подписи и откройте источник.',
      note: 'Число — по Минару (1869): так решено для всего фильма. «Источники» под подписью показывают издание и страницу.',
      look: [{ kind: 'page', label: 'Наполеон', ref: { kind: 'person', id: 'napoleon' } }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'sloboda', title: 'Собрание в Слободском дворце', at: { kind: 'film', chapter: 'neman', beat: 11, date: '1812-07-27' },
      say: 'Царь приезжает в Москву. Что дворянство и купечество обещают армии? Найдите в подписи сцены и в её источниках.',
      look: [{ kind: 'page', label: 'Александр I', ref: { kind: 'person', id: 'alexander-i' } }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'smolensk', title: 'Армии соединяются у Смоленска', at: { kind: 'film', chapter: 'smolensk', beat: 3, date: '1812-08-03' },
      say: 'Почему русские армии отходят порознь и где они наконец соединяются? Проследите их линии на карте.',
      look: [{ kind: 'follow', label: 'За Барклаем де Толли', person: 'barclay' }, { kind: 'follow', label: 'За Багратионом', person: 'bagration' }] },
    { id: 'icon', title: 'Икона уходит с армией', at: { kind: 'film', chapter: 'smolensk', beat: 8, date: '1812-08-17' },
      say: 'Армия оставляет Смоленск и уносит с собой икону. Почему это важно солдатам и горожанам?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'borodino', title: 'Бородинское сражение', at: { kind: 'film', chapter: 'borodino', beat: 4, date: '1812-09-07' },
      say: 'Что задумал Наполеон и почему этот план не удался?',
      note: 'Итог Бородина — по учебнику: нравственная и политическая победа русской армии, срыв плана Наполеона разгромить её в генеральном сражении.',
      look: [{ kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } }, { kind: 'page', label: 'Багратион', ref: { kind: 'person', id: 'bagration' } }] },
    { id: 'borodino-ground', title: 'Бородино, 10 часов утра', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' },
      say: 'Что Кутузов видит отсюда своими глазами, а о чём может узнать только из донесений?',
      note: 'Это «Урок за три минуты» на земле: смените глаза кнопками ниже — час останется тем же.',
      look: [{ kind: 'view', label: 'Глазами пехотинца у флешей', hash: '#ground-borodino-d1812-09-07-1000-soldier' },
        { kind: 'view', label: 'Глазами Наполеона', hash: '#ground-borodino-d1812-09-07-1000-napoleon' }, { kind: 'sheet', label: 'Часы боя', sheet: 'hours' }] },
    { id: 'fili', title: 'Совет в Филях', at: { kind: 'address', hash: '#ground-fili-1812' },
      say: 'Защищать Москву или сохранить армию? Найдите в избе карту и журнал: что они говорят о решении?',
      note: 'Протокола совета не вели — об этом говорит карточка журнала. Хорошее место спросить, откуда мы вообще знаем о совете.',
      look: [{ kind: 'thing', label: 'Карта', id: 'map' }, { kind: 'thing', label: 'Журнал военных действий', id: 'journal' }, { kind: 'thing', label: 'Афиша Ростопчина', id: 'afisha' }] },
    { id: 'petrovsky', title: 'Петровский дворец: Москва в огне', at: { kind: 'address', hash: '#ground-petrovsky-1812' },
      say: 'Наполеон в Москве, но мира нет. Что он видит в подзорную трубу и чего ждёт от письма?',
      look: [{ kind: 'thing', label: 'Подзорная труба', id: 'spyglass' }, { kind: 'thing', label: 'Письмо к Александру I', id: 'letter' }, { kind: 'thing', label: 'Узел погорельца', id: 'bundle' }] },
    { id: 'tarutino', title: 'Тарутинский лагерь', at: { kind: 'address', hash: '#ground-tarutino-1812' },
      say: 'Зачем лагерю велено жечь костры и петь, когда приезжает посол Наполеона?',
      look: [{ kind: 'thing', label: 'Письмо Наполеона', id: 'letter' }, { kind: 'thing', label: 'Костёр с котлом', id: 'kettle' }, { kind: 'thing', label: 'Шапка ополченца', id: 'cap' }] },
    { id: 'tarutino-battle', title: 'Атака отложена на сутки', at: { kind: 'film', chapter: 'tarutino', beat: 5, date: '1812-10-17' },
      say: 'Атаку на лагерь Мюрата откладывают на сутки. Почему? Ответ — в подписи сцены, итог — в следующей сцене фильма.',
      look: [{ kind: 'page', label: 'Беннигсен', ref: { kind: 'person', id: 'bennigsen' } }] },
    { id: 'maloyaroslavets', title: 'Малоярославец', at: { kind: 'address', hash: '#ground-maloyaroslavets-1812' },
      say: 'Почему Наполеону так нужна Калужская дорога и что значит для него поворот на Смоленскую?',
      look: [{ kind: 'thing', label: 'Донесение Государю', id: 'report' }, { kind: 'thing', label: 'План сражения', id: 'plan' }] },
    { id: 'berezina', title: 'Переправа через Березину', at: { kind: 'film', chapter: 'berezina', beat: 5, date: '1812-11-26' },
      say: 'Что такое «параллельное преследование»? Покажите на карте, где идёт Великая армия и где — армия Кутузова.',
      look: [{ kind: 'page', label: 'Чичагов', ref: { kind: 'person', id: 'chichagov' } }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'end', title: 'Манифест об окончании войны', at: { kind: 'film', chapter: 'berezina', beat: 13, date: '1813-01-06' },
      say: 'Почему войну назвали Отечественной? Назовите армию, ополчение и партизан — кого из них вы видели сегодня?',
      look: [{ kind: 'page', label: 'Давыдов', ref: { kind: 'person', id: 'davydov' } }, { kind: 'page', label: 'Кожина', ref: { kind: 'person', id: 'kozhina' } }] },
  ],
};

/** Borodino in one day: the same hours through three pairs of eyes, then the painter's look and the evening. */
const borodino: LessonRoute = {
  format: 1, id: 'borodino-day', era: 'war-1812', author: by, grade: '8 класс', minutes: 25,
  title: 'Бородино: один день глазами трёх людей',
  about: 'Ночь перед боем, поле в 10 часов глазами солдата, Кутузова и Наполеона, редут у Семёновского по картине, вечер.',
  stops: [
    { id: 'night', title: 'Ночь перед сражением', at: { kind: 'film', chapter: 'borodino', beat: 3, date: '1812-09-07' },
      say: 'Что Наполеон говорит армии перед боем и чего он от неё ждёт?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'soldier', title: 'Пехотинец у флешей, 10:00', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-soldier' },
      say: 'Найдите место, которое рельеф скрывает от пехотинца. Что его закрывает: холм, овраг или лес?',
      look: [{ kind: 'view', label: 'Глазами Кутузова', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' },
        { kind: 'view', label: 'Глазами Наполеона', hash: '#ground-borodino-d1812-09-07-1000-napoleon' }] },
    { id: 'kutuzov', title: 'Кутузов у Горок, 10:00', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' },
      say: 'Что видно с Горок в этот час, а что Кутузов знает только из донесений? Сравните с тем, что видел Наполеон у Шевардина.',
      look: [{ kind: 'view', label: 'Глазами Наполеона', hash: '#ground-borodino-d1812-09-07-1000-napoleon' }, { kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } }] },
    { id: 'painting', title: 'Мюрат в редуте у Семёновского', at: { kind: 'address', hash: '#scene-borodino-semenovskoye' },
      say: 'Где художник следует документам, а где нет? Откройте картину и сравните с полем.',
      note: 'Разбор картины — в панели сцены: что подтверждено, что только упоминается, что реконструкция.' },
    { id: 'battery', title: 'Курганная высота, 16:00', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1600-kutuzov' },
      say: 'Что происходит на батарее Раевского в этот час? Найдите её на поле.',
      look: [{ kind: 'sheet', label: 'Часы боя', sheet: 'hours' }, { kind: 'page', label: 'Раевский', ref: { kind: 'person', id: 'raevsky' } }] },
    { id: 'evening', title: 'Вечер на Бородинском поле', at: { kind: 'film', chapter: 'borodino', beat: 9, date: '1812-09-07' },
      say: 'Обе армии остались на поле. Кто победил при Бородине и почему ответ не так прост?',
      note: 'Формула учебника: нравственная и политическая победа русской армии; план Наполеона разгромить её в генеральном сражении сорван.' },
  ],
};

/** Moscow, September 1812: the council, the hill without keys, the fire, the camp. */
const moscow: LessonRoute = {
  format: 1, id: 'moscow-1812', era: 'war-1812', author: by, grade: '8 класс', minutes: 30,
  title: 'Москва 1812: оставить, чтобы сберечь армию',
  about: 'Слободской дворец в июле, изба в Филях, Поклонная гора без ключей, город в огне глазами трёх свидетелей, Петровский дворец и Тарутино.',
  stops: [
    { id: 'sloboda', title: 'Собрание в Слободском дворце', at: { kind: 'film', chapter: 'neman', beat: 11, date: '1812-07-27' },
      say: 'С чего Москва начинает свою войну? Что решают дворяне и купцы в Слободском дворце?',
      look: [{ kind: 'page', label: 'Александр I', ref: { kind: 'person', id: 'alexander-i' } }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'fili', title: 'Совет в Филях', at: { kind: 'address', hash: '#ground-fili-1812' },
      say: 'Возьмите в руки карту: почему позиция у стен Москвы плоха для сражения?',
      look: [{ kind: 'thing', label: 'Карта', id: 'map' }, { kind: 'thing', label: 'Журнал военных действий', id: 'journal' }] },
    { id: 'hill', title: 'Поклонная гора', at: { kind: 'address', hash: '#ground-poklonnaya-1812' },
      say: 'Наполеон ждёт ключей от города. Кто должен их принести и почему никто не пришёл?',
      look: [{ kind: 'thing', label: 'Подзорная труба', id: 'spyglass' }, { kind: 'thing', label: 'Альбом офицера', id: 'sketchbook' }, { kind: 'thing', label: 'Карманные часы', id: 'watch' }] },
    { id: 'fire', title: 'Пожар: кто что мог видеть', at: { kind: 'address', hash: '#ground-moscow-d1812-09-16-1200-kremlin' },
      say: 'Три свидетеля в один час: что видно из Кремля, от Торговых рядов и из лагеря за городом?',
      look: [{ kind: 'view', label: 'От Торговых рядов', hash: '#ground-moscow-d1812-09-16-1200-rows' }, { kind: 'view', label: 'Из лагеря', hash: '#ground-moscow-d1812-09-16-1200-camp' }] },
    { id: 'palace', title: 'Петровский дворец', at: { kind: 'address', hash: '#ground-petrovsky-1812' },
      say: 'Почему Наполеону пришлось уйти из Кремля и что он предлагает Александру I?',
      look: [{ kind: 'thing', label: 'Письмо к Александру I', id: 'letter' }, { kind: 'thing', label: 'Фарфор и серебро', id: 'plate' }] },
    { id: 'yakovlev', title: 'Наполеон принимает Яковлева', at: { kind: 'film', chapter: 'moscow', beat: 7, date: '1812-09-21' },
      say: 'Кто такой Яковлев и с каким поручением Наполеон отпускает его из Москвы? Сравните с письмом в Петровском дворце.',
      look: [{ kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'after', title: 'Москва после пожара', at: { kind: 'address', hash: '#scene-moscow-after-fire' },
      say: 'Сравните картину с городом на земле: что уцелело, а что сгорело?' },
    { id: 'tarutino', title: 'Тарутино', at: { kind: 'address', hash: '#ground-tarutino-1812' },
      say: 'Армия ушла из Москвы. Как лагерь у Тарутина закрывает Наполеону дорогу на юг? Возьмите циркуль и план.',
      look: [{ kind: 'thing', label: 'Циркуль', id: 'dividers' }, { kind: 'thing', label: 'План лагеря', id: 'plan' }] },
  ],
};

/** The same day elsewhere: the core of the platform — what Europe and the world did while the war went on. */
const synchrony: LessonRoute = {
  format: 1, id: 'same-time-1812', era: 'war-1812', author: by, grade: '8–9 класс', minutes: 25,
  title: 'В это же время: мир вокруг 1812 года',
  about: 'Шесть дней от Бухарестского мира до Парижа, с концертом в Вене, и на каждом — что в тот же день писали и делали в других столицах.',
  stops: [
    { id: 'eve', title: 'Бухарестский мир', at: { kind: 'film', chapter: 'eve', beat: 11, date: '1812-05-28' },
      say: 'Зачем России мир с Турцией за месяц до вторжения? Откройте «В это же время»: кто ещё готовится к войне?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } }] },
    { id: 'neman', title: 'Неман', at: { kind: 'film', chapter: 'neman', beat: 0, date: '1812-06-24' },
      say: 'Великая армия переходит Неман. Что в этот день происходит в других столицах?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'borodino', title: 'День Бородина', at: { kind: 'film', chapter: 'borodino', beat: 4, date: '1812-09-07' },
      say: 'В Лондоне, Вене и Стокгольме ещё не знают о сражении. О чём они пишут в этот день?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'moscow', title: 'Москва горит', at: { kind: 'film', chapter: 'moscow', beat: 2, date: '1812-09-14' },
      say: 'Как вести о пожаре доходят до Петербурга и до Европы? Сколько дней идёт письмо?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'wellington', title: '«Победа Веллингтона» в Вене', at: { kind: 'film', chapter: 'leipzig', beat: 10, date: '1813-12-08' },
      say: 'Вена слушает новую музыку о победе. Чья это музыка и о какой победе она? Откройте «В это же время»: что ещё в эти дни?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'paris', title: 'Русские в Париже', at: { kind: 'film', chapter: 'paris', beat: 7, date: '1814-03-31' },
      say: 'От Москвы до Парижа — за полтора года. Проследите по «Связям», что к этому привело.',
      look: [{ kind: 'sheet', label: 'Связи', sheet: 'links' }, { kind: 'page', label: 'Александр I', ref: { kind: 'person', id: 'alexander-i' } }] },
  ],
};

/** Where the news of the war came from, and how far to trust it: seven documents and witnesses of 1812–1815, each standing in its
    own place. The route asserts no link between its stops (the author, 23 Dec 2026): the class puts the answer together. Taken from
    the draft of 24 Dec into the ready routes on the author's word, with the title widened past 1812. */
const news: LessonRoute = {
  format: 1, id: 'news-napoleon', era: 'war-1812', author: by, grade: '8–9 класс', minutes: 35,
  title: 'Откуда узнавали о войне с Наполеоном — и можно ли этому верить?',
  about: 'Семь документов и свидетельств 1812–1815 годов, каждый в своём месте: глаза командующего на поле, журнал и афиша в Филях, письмо Наполеона, два донесения, концерт в Вене, весть о бегстве с Эльбы.',
  stops: [
    { id: 'eyes', title: 'Бородино, 10 часов: что видно самому', at: { kind: 'address', hash: '#ground-borodino-d1812-09-07-1000-kutuzov' },
      say: 'Что Кутузов видит отсюда сам, а о чём может узнать только из донесений? Покажите на поле.',
      note: 'Каждая остановка этого урока — один документ или свидетельство в своём месте. Связей между остановками маршрут не утверждает: класс собирает ответ на вопрос урока сам.',
      look: [
        { kind: 'view', label: 'Глазами пехотинца у флешей', hash: '#ground-borodino-d1812-09-07-1000-soldier' },
        { kind: 'sheet', label: 'Часы боя', sheet: 'hours' },
      ] },
    { id: 'fili', title: 'Совет в Филях: протокола нет', at: { kind: 'address', hash: '#ground-fili-1812' },
      say: 'Протокола совета не вели. Откуда же мы знаем, что там говорили? Прочитайте журнал и афишу Ростопчина: кому и зачем написана афиша?',
      note: 'Карточка журнала говорит, что протокола не вели; источники карточек названы. Хороший вопрос классу: чем воспоминание отличается от документа того же дня.',
      look: [{ kind: 'thing', label: 'Журнал военных действий', id: 'journal' }, { kind: 'thing', label: 'Афиша Ростопчина', id: 'afisha' }] },
    { id: 'letter', title: 'Письмо Наполеона к Александру I', at: { kind: 'address', hash: '#ground-petrovsky-1812' },
      say: 'Что Наполеон пишет царю и чего он ждёт? Это документ одной стороны: что в нём может быть сказано ради цели?',
      look: [{ kind: 'thing', label: 'Письмо к Александру I', id: 'letter' }] },
    { id: 'report-tarutino', title: 'Кутузов о Тарутинском бое', at: { kind: 'film', chapter: 'tarutino', beat: 9, date: '1812-10-20' },
      say: 'Как командующий описывает бой в донесении? Сравните с тем, что показывает сцена самого боя двумя днями раньше.',
      look: [{ kind: 'page', label: 'Кутузов', ref: { kind: 'person', id: 'kutuzov' } }] },
    { id: 'report-maloyaroslavets', title: 'Малоярославец: донесение Государю', at: { kind: 'address', hash: '#ground-maloyaroslavets-1812' },
      say: 'Что сказано в донесении и чего в нём нет? Сравните донесение с планом сражения.',
      look: [{ kind: 'thing', label: 'Донесение Государю', id: 'report' }, { kind: 'thing', label: 'План сражения', id: 'plan' }] },
    { id: 'concert', title: '«Победа Веллингтона» в Вене', at: { kind: 'film', chapter: 'leipzig', beat: 10, date: '1813-12-08' },
      say: 'Победа становится музыкой для публики. Что слушатели узнают о войне из концерта, а чего не узнают?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'elba', title: 'Вена узнаёт о бегстве с Эльбы', at: { kind: 'film', chapter: 'vienna', beat: 3, date: '1815-03-07' },
      say: 'Как весть о бегстве Наполеона доходит до Вены и сколько дней она идёт? Кто узнаёт первым?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
  ],
};

export const ROUTES_1812: readonly LessonRoute[] = [war, borodino, moscow, synchrony, news];
