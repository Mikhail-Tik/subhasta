/* lesson/routes/revolution-1917.ts — the routes that come with the film «Путь к революции и Великая российская революция»
   (cartridge revolution-1917, lane R), as samples for a teacher to take whole or to copy and change (LESSONS.md §3). Each is made
   of places the cartridge already has: scenes of the film and the 1:1 scenes of the switcher's row «Путь к революции».

   A route adds no facts. Its lines are questions and tasks, and the teacher's notes say where in the place the answer is: the
   facts, their sources and their marks stay with the places (CLAUDE.md §8). tests/lesson-routes.test.ts holds every stop and
   every detail against the cartridge. The night of 17 July 1918 is a stop of one route only, in the house as it stood three days
   before, with a question about evidence and memory, never about the killing itself: the class is of school age. */
import { PRODUCT_NAME } from '../../brand';
import type { LessonRoute } from '../route';

const by = PRODUCT_NAME;

/** The whole film: from the reading room in London to the USSR, the 1:1 scenes for the turns, the film for the road between. */
const road: LessonRoute = {
  format: 1, id: 'revolution-road', era: 'revolution-1917', author: by, grade: '9–11 класс', minutes: 45,
  title: 'Путь к революции: от «Капитала» до СССР',
  about: 'Двенадцать остановок: читальный зал Маркса, Ходынка, Кровавое воскресенье, первая Дума, Февраль в хлебной очереди, Псков, Финляндский вокзал, Зимний, Смольный — и что из этого вышло.',
  stops: [
    { id: 'capital', title: 'Читальный зал Британского музея', at: { kind: 'address', hash: '#ground-marx-london' },
      say: 'Над чем работает читатель за этим столом? Найдите на столе рукопись и первое издание книги — какой это год?',
      note: 'Вещи «Рукопись» и «Первое издание «Капитала»» — в руки: их карточки называют издание и источник. Хороший вход: книга, которую прочтут в России раньше многих стран.',
      look: [{ kind: 'thing', label: 'Рукопись', id: 'manuscript' }, { kind: 'thing', label: 'Первое издание «Капитала»', id: 'kapital' }, { kind: 'page', label: 'Маркс', ref: { kind: 'person', id: 'marx' } }] },
    { id: 'translation', title: 'Первый перевод — русский', at: { kind: 'film', chapter: 'p0-capital', beat: 4, date: '1872-04-01' },
      say: 'На какой язык «Капитал» перевели первым и почему это удивляет? Проверьте по подписи сцены.',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'canal', title: '1 марта 1881 года', at: { kind: 'film', chapter: 'p0-capital', beat: 6, date: '1881-03-13' },
      say: 'Что произошло на канале и как это повернуло следующее царствование? Откройте страницу царя.',
      look: [{ kind: 'page', label: 'Александр II', ref: { kind: 'person', id: 'alexander-ii' } }] },
    { id: 'khodynka', title: 'Ходынское поле на рассвете', at: { kind: 'address', hash: '#ground-khodynka-1896' },
      say: 'Зачем сюда собрались тысячи людей? Возьмите в руки узелок с гостинцами и кружку: что обещал праздник?',
      note: 'Сцена — рассвет перед давкой: что случилось дальше, рассказывает сцена фильма «Ходынка» и карточки вещей. Можно спросить класс, как это событие отозвалось на образе нового царя.',
      look: [{ kind: 'thing', label: 'Узелок с гостинцами', id: 'uzelok' }, { kind: 'thing', label: 'Коронационная кружка', id: 'kruzhka' }, { kind: 'page', label: 'Николай II', ref: { kind: 'person', id: 'nicholas-ii' } }] },
    { id: 'bloody-sunday', title: 'Кровавое воскресенье у Нарвских ворот', at: { kind: 'address', hash: '#ground-bloody-sunday-1905' },
      say: 'Куда и с чем идут эти люди? Прочитайте петицию: чего они просят у царя?',
      note: 'Петиция и икона в руках юноши — главное: о том, каким было шествие, говорят их карточки с источниками. Листок с призывом объясняет, кто звал к дворцу.',
      look: [{ kind: 'thing', label: 'Петиция рабочих', id: 'petitsiya' }, { kind: 'thing', label: 'Икона', id: 'ikona' }, { kind: 'page', label: 'Гапон', ref: { kind: 'person', id: 'gapon' } }] },
    { id: 'manifesto', title: 'Манифест 17 октября', at: { kind: 'film', chapter: '2-1905', beat: 7, date: '1905-10-30' },
      say: 'Что обещает манифест и кто уговорил царя его подписать?',
      look: [{ kind: 'page', label: 'Витте', ref: { kind: 'person', id: 'witte' } }] },
    { id: 'duma', title: 'Таврический дворец: первая Дума', at: { kind: 'address', hash: '#ground-tauride-duma-1906' },
      say: 'Первый русский парламент собрался. Найдите список членов Думы и «Основные законы»: что Дума может и чего не может?',
      look: [{ kind: 'thing', label: 'Список членов Думы', id: 'spisok' }, { kind: 'thing', label: 'Основные законы', id: 'zakony' }, { kind: 'page', label: 'Муромцев', ref: { kind: 'person', id: 'muromtsev' } }] },
    { id: 'bread', title: 'Выборгская сторона: хлебный хвост', at: { kind: 'address', hash: '#ground-vyborg-bread-1917' },
      say: 'С чего начинается Февраль? Посмотрите на очередь, деньги и листок на двери булочной: чего боятся эти женщины?',
      note: '«Марка вместо медяка» и «Рублёвый кредитный билет» показывают, во что превратились деньги за войну; «Карточка на хлеб — пока слух» — почему очередь тревожна.',
      look: [{ kind: 'thing', label: 'Листок на двери булочной', id: 'obyavlenie' }, { kind: 'thing', label: 'Марка вместо медяка', id: 'marka' }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
    { id: 'pskov', title: 'Псков: салон-вагон', at: { kind: 'address', hash: '#ground-pskov-1917' },
      say: 'Что подписывает царь в этом вагоне и почему телеграммы на столе так и не ушли?',
      note: 'Акт об отречении, указ Сенату и неотправленные телеграммы — вещи в руки. Михаил Александрович престола не примет: это следующая сцена фильма.',
      look: [{ kind: 'thing', label: 'Акт об отречении', id: 'akt' }, { kind: 'thing', label: 'Телеграммы, которые не ушли', id: 'telegrams' }, { kind: 'page', label: 'Шульгин', ref: { kind: 'person', id: 'shulgin' } }] },
    { id: 'finland', title: 'Финляндский вокзал', at: { kind: 'address', hash: '#ground-finland-station-1917' },
      say: 'Кто вернулся в Петроград и с чем? Найдите тезисы и условия, на которых ехал вагон.',
      look: [{ kind: 'thing', label: 'Тезисы', id: 'theses' }, { kind: 'thing', label: 'Условия Платтена', id: 'platten' }, { kind: 'page', label: 'Ленин', ref: { kind: 'person', id: 'lenin' } }] },
    { id: 'winter', title: 'Зимний дворец, два часа ночи', at: { kind: 'address', hash: '#ground-winter-palace-1917' },
      say: 'Кого арестовывают в Малой столовой и что было в ультиматуме, который им прислали?',
      look: [{ kind: 'thing', label: 'Ультиматум ВРК', id: 'ultimatum' }, { kind: 'thing', label: 'Протокол ареста', id: 'protokol' }, { kind: 'page', label: 'Антонов-Овсеенко', ref: { kind: 'person', id: 'antonov-ovseenko' } }] },
    { id: 'smolny', title: 'Смольный: ночь II съезда Советов', at: { kind: 'address', hash: '#ground-petrograd-1917' },
      say: 'Какие декреты принимают этой ночью? Прочитайте Декрет о земле: кому он отдаёт землю?',
      look: [{ kind: 'thing', label: 'Декрет о земле', id: 'decree-land' }, { kind: 'thing', label: 'Первые декреты', id: 'decrees' }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'fates', title: 'Что из этого вышло', at: { kind: 'film', chapter: 'e1-after', beat: 7, date: '1924-01-21' },
      say: 'Что стало с вождями революции? Откройте страницы Ленина, Бухарина и Троцкого и сравните их судьбы.',
      look: [{ kind: 'page', label: 'Бухарин', ref: { kind: 'person', id: 'bukharin' } }, { kind: 'page', label: 'Троцкий', ref: { kind: 'person', id: 'trotsky' } }] },
  ],
};

/** Three men through the same years: the tsar, the émigré who comes back, the minister in between. */
const three: LessonRoute = {
  format: 1, id: 'revolution-three', era: 'revolution-1917', author: by, grade: '9–11 класс', minutes: 35,
  title: 'Революция глазами трёх людей: Николай II, Ленин, Керенский',
  about: 'Коронация и ссылка в Шушенском, Таврический дворец, Псков и Финляндский вокзал, лето Керенского, октябрьская ночь и дом Ипатьева.',
  stops: [
    { id: 'coronation', title: 'Николай II: коронация', at: { kind: 'film', chapter: 'p1-empire', beat: 2, date: '1896-05-26' },
      say: 'Каким видит себя молодой царь в день коронации? Запомните его — к нему вернёмся ещё три раза.',
      look: [{ kind: 'page', label: 'Николай II', ref: { kind: 'person', id: 'nicholas-ii' } }] },
    { id: 'shushenskoe', title: 'Ленин: ссылка в Шушенском', at: { kind: 'film', chapter: 'p1-empire', beat: 5, date: '1898-05-20' },
      say: 'Где в это время Ленин и что он там делает? Чем ссылка в империи отличалась от тюрьмы?',
      look: [{ kind: 'page', label: 'Ленин', ref: { kind: 'person', id: 'lenin' } }, { kind: 'page', label: 'Крупская', ref: { kind: 'person', id: 'krupskaya' } }] },
    { id: 'tauride', title: 'Керенский: Таврический дворец', at: { kind: 'film', chapter: '5-february', beat: 3, date: '1917-03-12' },
      say: 'В одном дворце рождаются две власти. Где в этот день Керенский и почему он нужен обеим?',
      look: [{ kind: 'page', label: 'Керенский', ref: { kind: 'person', id: 'kerensky' } }, { kind: 'page', label: 'Чхеидзе', ref: { kind: 'person', id: 'chkheidze' } }] },
    { id: 'pskov', title: 'Николай II: Псков', at: { kind: 'address', hash: '#ground-pskov-1917' },
      say: 'Что царь подписывает в этом вагоне и кто рядом с ним? Возьмите в руки его часы и акт.',
      note: 'Сравните с коронацией: тот же человек через двадцать один год. Подробности — на карточках вещей, с источниками.',
      look: [{ kind: 'thing', label: 'Акт об отречении', id: 'akt' }, { kind: 'thing', label: 'Карманные часы', id: 'watch' }] },
    { id: 'finland', title: 'Ленин: Финляндский вокзал', at: { kind: 'address', hash: '#ground-finland-station-1917' },
      say: 'Что Ленин привёз с собой? Прочитайте тезисы: с кем из правительства он не согласен?',
      look: [{ kind: 'thing', label: 'Тезисы', id: 'theses' }, { kind: 'thing', label: '«Правда»', id: 'pravda' }] },
    { id: 'premier', title: 'Керенский во главе правительства', at: { kind: 'film', chapter: '6-train', beat: 5, date: '1917-07-21' },
      say: 'Керенский теперь главный. Какие трудности достались ему вместе с властью? Найдите их в соседних сценах главы.',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Корнилов', ref: { kind: 'person', id: 'kornilov' } }] },
    { id: 'october', title: 'Керенский уезжает, Ленин в Смольном', at: { kind: 'film', chapter: '7-october', beat: 2, date: '1917-11-07' },
      say: 'Куда уезжает Керенский, пока Ленин идёт в Смольный? Сравните, на кого каждый из них надеется.',
      look: [{ kind: 'page', label: 'Керенский', ref: { kind: 'person', id: 'kerensky' } }, { kind: 'page', label: 'Ленин', ref: { kind: 'person', id: 'lenin' } }] },
    { id: 'smolny', title: 'Ленин: ночь в Смольном', at: { kind: 'address', hash: '#ground-petrograd-1917' },
      say: 'Ленин у власти. Какие первые решения ложатся на стол президиума?',
      look: [{ kind: 'thing', label: 'Стол президиума', id: 'presidium' }, { kind: 'thing', label: 'Декрет о земле', id: 'decree-land' }] },
    { id: 'ipatiev', title: 'Николай II: дом Ипатьева, 14 июля 1918 года', at: { kind: 'address', hash: '#ground-ipatiev-1918' },
      say: 'Так жила семья за три дня до гибели. Что из этих вещей потом нашло следствие и почему они важны для памяти?',
      note: 'Сцена показывает вечер 14 июля, не ночь расстрела. О ночи 17 июля и о следствии — следующие сцены фильма главы «Екатеринбург»; детям младше 14 лет эти сцены лучше пересказать.',
      look: [{ kind: 'thing', label: 'Листки Алексея', id: 'french' }, { kind: 'thing', label: 'Фёдоровская икона', id: 'fedorovskaya' }] },
    { id: 'fates', title: 'Три судьбы', at: { kind: 'film', chapter: 'e1-after', beat: 7, date: '1924-01-21' },
      say: 'Сравните, чем закончились жизни трёх наших героев. Кто из них мог представить это в 1896 году?',
      look: [{ kind: 'page', label: 'Керенский', ref: { kind: 'person', id: 'kerensky' } }] },
  ],
};

/** The same years across the world: who else was at war, at peace talks and at the drawing board while Russia changed. */
const world: LessonRoute = {
  format: 1, id: 'revolution-same-time', era: 'revolution-1917', author: by, grade: '9–11 класс', minutes: 25,
  title: 'В это же время: мир вокруг русской революции',
  about: 'Парижская коммуна, Порт-Артур, мир в Портсмуте, август 1914 года, Вильсон и Брест, рождение СССР — с листом «В это же время» на каждой остановке.',
  stops: [
    { id: 'commune', title: 'Манифест о Парижской коммуне', at: { kind: 'film', chapter: 'p0-capital', beat: 3, date: '1871-05-30' },
      say: 'Что происходит в Париже и почему за этим следят в Лондоне? Откройте «В это же время»: что ещё в эти дни?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Маркс', ref: { kind: 'person', id: 'marx' } }] },
    { id: 'port-arthur', title: 'Ночная атака на Порт-Артур', at: { kind: 'film', chapter: '1-japan', beat: 0, date: '1904-02-08' },
      say: 'Почему Россия и Япония воюют так далеко от обеих столиц? Найдите на глобусе, откуда идут их флоты.',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Макаров', ref: { kind: 'person', id: 'makarov' } }] },
    { id: 'portsmouth', title: 'Витте в Портсмуте', at: { kind: 'film', chapter: '2-1905', beat: 4, date: '1905-08-30' },
      say: 'Почему мир с Японией подписывают в Америке? Кто был посредником?',
      look: [{ kind: 'page', label: 'Витте', ref: { kind: 'person', id: 'witte' } }, { kind: 'page', label: 'Рузвельт', ref: { kind: 'person', id: 'roosevelt' } }] },
    { id: 'august-1914', title: 'Германия объявляет войну России', at: { kind: 'film', chapter: '4-war', beat: 0, date: '1914-08-01' },
      say: 'Кто ещё вступает в войну в эти же дни? Соберите по «В это же время» карту лета 1914 года.',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Пурталес', ref: { kind: 'person', id: 'pourtales' } }] },
    { id: 'wilson', title: 'Вильсон: «Четырнадцать пунктов»', at: { kind: 'film', chapter: '8-brest', beat: 0, date: '1918-01-08' },
      say: 'Две программы мира в одну зиму: Вильсона и большевиков. Чем они похожи и чем отличаются?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'sheet', label: 'Связи', sheet: 'links' }] },
    { id: 'brest', title: 'Брестский мир подписан', at: { kind: 'film', chapter: '8-brest', beat: 6, date: '1918-03-03' },
      say: 'Что Россия отдала по Брестскому миру? Откройте «В это же время»: что происходит в эти дни в других странах?',
      look: [{ kind: 'sheet', label: 'В это же время', sheet: 'sync' }, { kind: 'page', label: 'Сокольников', ref: { kind: 'person', id: 'sokolnikov' } }] },
    { id: 'ussr', title: 'Образование СССР', at: { kind: 'film', chapter: 'e1-after', beat: 6, date: '1922-12-30' },
      say: 'Что утверждает съезд и из каких республик складывается новое государство? Проверьте по подписи сцены.',
      look: [{ kind: 'sheet', label: 'Связи', sheet: 'links' }, { kind: 'sheet', label: 'В это же время', sheet: 'sync' }] },
  ],
};

export const ROUTES_1917: readonly LessonRoute[] = [road, three, world];
