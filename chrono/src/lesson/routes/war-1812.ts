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
  format: 1, id: 'war-1812', era: 'war-1812', author: by, grade: '8 класс', minutes: 45,
  title: 'Отечественная война 1812 года: от Немана до Березины',
  about: 'Десять остановок: дорога войны по фильму, решения — в избе в Филях, у Петровского дворца, в Тарутине и у Малоярославца.',
  stops: [
    { id: 'neman', title: 'Переправа через Неман', at: { kind: 'film', chapter: 'neman', beat: 0, date: '1812-06-24' },
      say: 'Сколько человек идёт в поход и кто их посчитал? Найдите число в подписи и откройте источник.',
      note: 'Число — по Минару (1869): так решено для всего фильма. «Источники» под подписью показывают издание и страницу.',
      look: [{ kind: 'page', label: 'Наполеон', ref: { kind: 'person', id: 'napoleon' } }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'smolensk', title: 'Армии соединяются у Смоленска', at: { kind: 'film', chapter: 'smolensk', beat: 3, date: '1812-08-03' },
      say: 'Почему русские армии отходят порознь и где они наконец соединяются? Проследите их линии на карте.',
      look: [{ kind: 'follow', label: 'За Барклаем де Толли', person: 'barclay' }, { kind: 'follow', label: 'За Багратионом', person: 'bagration' }] },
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
    { id: 'maloyaroslavets', title: 'Малоярославец', at: { kind: 'address', hash: '#ground-maloyaroslavets-1812' },
      say: 'Почему Наполеону так нужна Калужская дорога и что значит для него поворот на Смоленскую?',
      look: [{ kind: 'thing', label: 'Донесение Государю', id: 'report' }, { kind: 'thing', label: 'План сражения', id: 'plan' }] },
    { id: 'berezina', title: 'Переправа через Березину', at: { kind: 'film', chapter: 'berezina', beat: 4, date: '1812-11-26' },
      say: 'Что такое «параллельное преследование»? Покажите на карте, где идёт Великая армия и где — армия Кутузова.',
      look: [{ kind: 'page', label: 'Чичагов', ref: { kind: 'person', id: 'chichagov' } }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'end', title: 'Манифест об окончании войны', at: { kind: 'film', chapter: 'berezina', beat: 12, date: '1813-01-06' },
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
  format: 1, id: 'moscow-1812', era: 'war-1812', author: by, grade: '8 класс', minutes: 25,
  title: 'Москва 1812: оставить, чтобы сберечь армию',
  about: 'Изба в Филях, Поклонная гора без ключей, город в огне глазами трёх свидетелей, Петровский дворец и Тарутино.',
  stops: [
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
    { id: 'after', title: 'Москва после пожара', at: { kind: 'address', hash: '#scene-moscow-after-fire' },
      say: 'Сравните картину с городом на земле: что уцелело, а что сгорело?' },
    { id: 'tarutino', title: 'Тарутино', at: { kind: 'address', hash: '#ground-tarutino-1812' },
      say: 'Армия ушла из Москвы. Как лагерь у Тарутина закрывает Наполеону дорогу на юг? Возьмите циркуль и план.',
      look: [{ kind: 'thing', label: 'Циркуль', id: 'dividers' }, { kind: 'thing', label: 'План лагеря', id: 'plan' }] },
  ],
};

/** The same day elsewhere: the core of the platform — what Europe and the world did while the war went on. */
const synchrony: LessonRoute = {
  format: 1, id: 'same-time-1812', era: 'war-1812', author: by, grade: '8–9 класс', minutes: 20,
  title: 'В это же время: мир вокруг 1812 года',
  about: 'Пять дней от Бухарестского мира до Парижа, и на каждом — что в тот же день писали и делали в других столицах.',
  stops: [
    { id: 'eve', title: 'Бухарестский мир', at: { kind: 'film', chapter: 'eve', beat: 9, date: '1812-05-28' },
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
    { id: 'paris', title: 'Русские в Париже', at: { kind: 'film', chapter: 'paris', beat: 6, date: '1814-03-31' },
      say: 'От Москвы до Парижа — за полтора года. Проследите по «Связям», что к этому привело.',
      look: [{ kind: 'sheet', label: 'Связи', sheet: 'links' }, { kind: 'page', label: 'Александр I', ref: { kind: 'person', id: 'alexander-i' } }] },
  ],
};

/** Across two epochs (U-10): the age of revolutions from the Bastille to the Smolny, by the places the switcher of 1812 already
 *  holds; the film of the revolution goes on from the last stop. */
const revolutions: LessonRoute = {
  format: 1, id: 'age-of-revolutions', era: 'war-1812', author: by, grade: '9–11 класс', minutes: 30,
  title: 'Век революций: от Бастилии до Смольного',
  about: 'Шесть остановок через полтора века: Париж 1789 года, лето революции, русская армия в Париже, Сенатская площадь, читальный зал Маркса и ночь в Смольном.',
  stops: [
    { id: 'bastille', title: 'Париж, 14 июля 1789 года', at: { kind: 'address', hash: '#ground-bastille-1789' },
      say: 'Что штурмуют парижане и почему этот день считают началом новой эпохи?',
      note: 'Пройдите по кварталу пилота: дома, улица, крепость. В «В это же время» — что делает в эти дни Россия.',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'summer-1789', title: 'Французская революция', at: { kind: 'film', chapter: 'roots', beat: 0, date: '1789-08-04' },
      say: 'Что меняется во Франции этим летом? Найдите в «Связях», к чему это приведёт в Европе.',
      look: [{ kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'paris-1814', title: 'Вступление в Париж', at: { kind: 'film', chapter: 'paris', beat: 6, date: '1814-03-31' },
      say: 'Русская армия в Париже через двадцать пять лет после Бастилии. Что офицеры увидят здесь и что увезут домой?',
      look: [{ kind: 'page', label: 'Александр I', ref: { kind: 'person', id: 'alexander-i' } }] },
    { id: 'senate', title: 'Сенатская площадь, 14 декабря 1825 года', at: { kind: 'address', hash: '#ground-senate-1825' },
      say: 'Кто вышел на площадь и чего они хотели? Сравните с Парижем 1789 года: что похоже, что нет?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'marx', title: 'Читальный зал Британского музея, 1867 год', at: { kind: 'address', hash: '#ground-marx-london' },
      say: 'Над чем работает этот читатель? Чем его революция должна отличаться от тех, что мы видели?',
      look: [{ kind: 'thing', label: 'Рукопись', id: 'manuscript' }, { kind: 'thing', label: 'Первое издание «Капитала»', id: 'kapital' }] },
    { id: 'smolny', title: 'Смольный, октябрь 1917 года', at: { kind: 'address', hash: '#ground-petrograd-1917' },
      say: 'Ночь в Смольном: что здесь продолжает 1789 и 1825 годы, а что совсем новое? Прочитайте первые декреты.',
      note: 'Дальше — фильм «Путь к революции и Великая российская революция»: в нём три готовых маршрута по этим годам.',
      look: [{ kind: 'thing', label: 'Первые декреты', id: 'decrees' }, { kind: 'thing', label: 'Декрет о земле', id: 'decree-land' }] },
  ],
};

export const ROUTES_1812: readonly LessonRoute[] = [war, borodino, moscow, synchrony, revolutions];
