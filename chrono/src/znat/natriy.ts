import type { Thing } from './thing';

/* Натрий. Сверено 31 декабря 2026 по страницам, названным в `sources`. */
export const natriy: Thing = {
  id: 'natriy', name: 'Натрий', kind: 'Щелочной металл, период 3, группа I',
  cell: { sign: 'Na', number: 11, mass: '22,99', shells: [2, 8, 1] },
  must: {
    figures: [
      { value: '0,97', unit: 'г/см³', means: 'Легче воды, поэтому не тонет', src: 'rsc' },
      { value: '97,8', unit: '°C', means: 'Уже плавится, поэтому стал шариком', src: 'rsc' },
      { value: '2, 8, 1', unit: 'электроны', means: 'Один внешний, держится слабо', src: 'rsc' },
      { value: '+1', unit: 'степень окисления', means: 'Этот электрон он и отдаёт', src: 'rsc' },
    ],
    formula: { text: '2Na + 2H₂O = 2NaOH + H₂↑', means: 'Водород гонит шарик, а в воде остаётся щёлочь.', src: 'water' },
    lines: [
      { what: 'Фенолфталеин', is: 'станет здесь малиновым', src: 'indicator' },
      { what: 'На воздухе', is: 'тускнеет, сгорает в Na₂O₂', src: 'krugosvet' },
      { what: 'Хранят', is: 'под керосином или маслом', src: 'krugosvet' },
    ],
  },
  more: [
    { title: 'Ниже в столбце, сильнее нрав', text: 'Чем ниже металл, тем дальше внешний электрон от ядра и тем легче его отдать.', src: ['trend'],
      table: { head: ['', '°C', 'г/см³', 'в воде'], own: 1, src: 'family', rows: [
        ['Li', '180,5', '0,53', 'плывёт и шипит'], ['Na', '97,8', '0,97', 'бегает шариком'], ['K', '63,5', '0,89', 'вспыхивает сиреневым'], ['Rb', '39,3', '1,53', 'тонет, брызги летят']] } },
    { title: 'Почему металл взрывается', text: 'В 2015 году химики сняли, как в воду падает капля сплава натрия с калием: 10 000 кадров в секунду. Через 0,3 миллисекунды из капли полезли металлические иглы. Электроны ушли в воду, металл остался заряженным и расталкивает сам себя.', src: ['mason', 'spikes'] },
    { title: 'Лондон, октябрь 1807', text: 'Гемфри Дэви пропустил ток через едкий натр и первым увидел чистый натрий. В том же году он получил калий и на публичной лекции бросил его в воду. Зал увидел, как металл бегает и взрывается лавандовым пламенем.', src: ['rsc', 'davy'] },
    { title: 'Один жёлтый цвет', text: 'Пары натрия светят почти одним цветом: две линии рядом, 589,0 и 589,6 нм. Такие лампы выпускают с 1932 года. Кино тоже ими пользовалось: актёра снимали перед экраном в этом свете, призма отделяла жёлтый, и фон меняли на любой. Так снята «Мэри Поппинс».', src: ['nist', 'lamp', 'screen', 'disney'],
      to: { id: 'gallij', hash: 'setka/gallij', name: 'Галлий', why: 'Эти две линии видны там в окуляре' } },
    { title: 'Он есть и в тебе', text: 'В теле человека около 100 граммов натрия, весь в солях. Без него нервы не передадут сигнал.', src: ['rsc'] },
    { title: 'Металлом он не лежит', text: 'Натрия 2,6 % земной коры, шестое место среди элементов. Но в природе есть только его соли. Металл получают, пропуская ток через расплавленную поваренную соль.', src: ['rsc'] },
  ],
  near: [
    { id: 'gallij', hash: 'setka/gallij', name: 'Галлий', why: 'жёлтые линии натрия в окуляре' },
    { id: 'litiy', hash: 'setka/litij', name: 'Литий', why: 'сосед сверху, спокойнее' },
    { id: 'kaliy', hash: 'setka/kalij', name: 'Калий', why: 'сосед снизу, бурнее' },
  ],
  sources: {
    rsc: { name: 'RSC, таблица элементов', url: 'https://periodic-table.rsc.org/element/11/sodium' },
    water: { name: 'Chemguide, 1-я группа и вода', url: 'https://chemguide.co.uk/inorganic/group1/reacth2o.html' },
    trend: { name: 'Chemguide, свойства 1-й группы', url: 'https://chemguide.co.uk/inorganic/group1/properties.html' },
    family: { name: 'RSC, страницы Li, Na, K, Rb', url: 'https://periodic-table.rsc.org/' },
    krugosvet: { name: 'Энциклопедия «Кругосвет», Натрий', url: 'https://krugosvet.ru/enc/nauka_i_tehnika/himiya/NATRI.html' },
    indicator: { name: 'Энциклопедия «Кругосвет», Индикаторы', url: 'https://www.krugosvet.ru/enc/nauka_i_tehnika/himiya/INDIKATORI.html' },
    mason: { name: 'Mason и др., Nature Chemistry 7, 250 (2015)', url: 'https://link.springer.com/article/10.1038/nchem.2161' },
    spikes: { name: 'Chemistry World, 2015', url: 'https://chemistryworld.com/8185.article' },
    davy: { name: 'Science History Institute, о Дэви', url: 'https://www.sciencehistory.org/stories/magazine/science-and-celebrity-humphry-davys-rising-star/' },
    nist: { name: 'NIST, линии натрия в воздухе', url: 'https://physics.nist.gov/PhysRefData/Handbook/Tables/sodiumtable2_a.htm' },
    lamp: { name: 'Edison Tech Center, натриевые лампы', url: 'https://edisontechcenter.org/sodium-lamps/' },
    screen: { name: 'Патент США 3 095 304, П. Влахос', url: 'https://patents.google.com/patent/US3095304A' },
    disney: { name: 'The Walt Disney Company', url: 'https://thewaltdisneycompany.com/sodium-vapor-process/' },
  },
};
