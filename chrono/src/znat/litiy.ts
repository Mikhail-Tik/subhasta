import type { Thing } from './thing';

/* Литий. Сверено 2 января 2027 по страницам, названным в `sources`. */
export const litiy: Thing = {
  id: 'litiy', name: 'Литий', kind: 'Щелочной металл, период 2, группа I',
  cell: { sign: 'Li', number: 3, mass: '6,94', shells: [2, 1] },
  must: {
    figures: [
      { value: '0,53', unit: 'г/см³', means: 'Почти вдвое легче воды, плывёт высоко', src: 'rsc' },
      { value: '180,5', unit: '°C', means: 'Кипяток его не расплавит', src: 'rsc' },
      { value: '2, 1', unit: 'электроны', means: 'Один внешний, к ядру он ближе', src: 'rsc' },
      { value: '+1', unit: 'степень окисления', means: 'Этот электрон он и отдаёт', src: 'rsc' },
    ],
    formula: { text: '2Li + 2H₂O = 2LiOH + H₂↑', means: 'Шипит водород, а в воде остаётся щёлочь.', src: 'water' },
    lines: [
      { what: 'Фенолфталеин', is: 'станет здесь малиновым', src: 'indicator' },
      { what: 'На воздухе', is: 'темнеет: это нитрид Li₃N', src: 'stanford' },
      { what: 'Хранят', is: 'в масле, но он всплывает', src: 'stanford' },
    ],
  },
  more: [
    { title: 'Тихий, но самый горячий', text: 'На один моль металла литий отдаёт в воде 222&nbsp;кДж тепла, больше всех в столбце. Но отдаёт медленно: разорвать металл на атомы и снять с них электрон у лития труднее всего. Буйный нрав зависит от скорости, а не от запаса энергии.', src: ['water'],
      table: { head: ['', '°C', 'г/см³', 'в воде'], own: 0, src: 'family', rows: [
        ['Li', '180,5', '0,53', 'плывёт и шипит'], ['Na', '97,8', '0,97', 'бегает шариком'], ['K', '63,5', '0,89', 'вспыхивает сиреневым'], ['Rb', '39,3', '1,53', 'тонет, брызги летят']] } },
    { title: 'Ест даже азот', text: 'Почти весь воздух это азот, и большинство металлов его не замечают. Литий соединяется с ним уже при комнатной температуре, поэтому корка у него почти чёрная, а не белая, как у натрия.', src: ['stanford'] },
    { title: 'Камень из Швеции', text: 'В 1817 году Юхан Август Арфведсон разбирал минерал петалит и нашёл в нём неизвестный металл. Имя дали от греческого «литос», камень. Много чистого металла получили только в 1855 году Бунзен и Маттиссен.', src: ['rsc', 'krugosvet'] },
    { title: 'Ровесник Вселенной', text: 'В первые минуты после Большого взрыва появились только три элемента: водород, гелий и совсем немного лития. Углерод и железо родились намного позже, в звёздах.', src: ['nasa'] },
    { title: 'Он у тебя в телефоне', text: 'Лёгкий атом, который охотно отдаёт электрон, это то, что нужно батарее. Литий-ионные аккумуляторы продаются с 1991 года. В 2019 году Гуденаф, Уиттингем и Ёсино получили за них Нобелевскую премию.', src: ['nobel'] },
    { title: 'Карминовое пламя', text: 'Соли лития красят пламя в карминово-красный цвет. По таким цветам химики узнают металлы, не видя их самих.', src: ['krugosvet'],
      to: { id: 'gallij', hash: 'setka/gallij', name: 'Галлий', why: 'Элемент, который нашли по цвету' } },
  ],
  near: [
    { id: 'natriy', hash: 'setka/natriy', name: 'Натрий', why: 'сосед снизу, плавится и бегает' },
    { id: 'kaliy', hash: 'setka/kalij', name: 'Калий', why: 'через один вниз, вспыхивает' },
    { id: 'gallij', hash: 'setka/gallij', name: 'Галлий', why: 'тоже узнали по линиям света' },
  ],
  sources: {
    rsc: { name: 'RSC, таблица элементов', url: 'https://periodic-table.rsc.org/element/3/lithium' },
    water: { name: 'Chemguide, 1-я группа и вода', url: 'https://chemguide.co.uk/inorganic/group1/reacth2o.html' },
    family: { name: 'RSC, страницы Li, Na, K, Rb', url: 'https://periodic-table.rsc.org/' },
    stanford: { name: 'Стэнфорд, о щелочных металлах', url: 'https://ehs-library.stanford.edu/reference/information-alkali-metals' },
    krugosvet: { name: 'Энциклопедия «Кругосвет», Литий', url: 'https://www.krugosvet.ru/enc/nauka_i_tehnika/himiya/LITI.html' },
    indicator: { name: 'Энциклопедия «Кругосвет», Индикаторы', url: 'https://www.krugosvet.ru/enc/nauka_i_tehnika/himiya/INDIKATORI.html' },
    nasa: { name: 'NASA, Imagine the Universe', url: 'https://imagine.gsfc.nasa.gov/educators/elements/imagine/02.html' },
    nobel: { name: 'Нобелевский комитет, 2019', url: 'https://www.nobelprize.org/prizes/chemistry/2019/press-release/' },
  },
};
