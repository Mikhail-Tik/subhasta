import type { Thing } from './thing';

/* RSC, Fact box and Atomic data. Non-bonded radius in pm (Å × 100),
   first ionisation energy in kJ/mol. The rings are a model, not orbits. */
export const atoms = [
  { sign: 'Li', shells: [2, 1], radiusPm: 182, ionisation: 520.222, src: 'li' },
  { sign: 'Na', shells: [2, 8, 1], radiusPm: 227, ionisation: 495.845, src: 'na' },
  { sign: 'K', shells: [2, 8, 8, 1], radiusPm: 275, ionisation: 418.81, src: 'k' },
  { sign: 'Rb', shells: [2, 8, 18, 8, 1], radiusPm: 303, ionisation: 403.032, src: 'rb' },
] as const;

const lithium = { id: 'litiy', hash: 'litiy', name: 'Литий', why: 'Шипит, но остаётся твёрдым.', src: 'water' };
const sodium = { id: 'natriy', hash: 'shchelochnye', name: 'Натрий', why: 'Плавится и бежит шариком по воде.', src: 'water' };
const potassium = { id: 'kaliy', hash: 'kalij', name: 'Калий', why: 'Узнай, отчего пламя сиреневое.', src: 'water' };

const charge = { id: 'prityazhenie-zaryadov', name: 'Физика · Притяжение зарядов', why: 'Дальше от ядра притяжение слабее.', src: 'trend' };
const davy = { id: 'devi-1807', name: 'Гемфри Дэви, 1807 год', why: 'Первым получил и калий, и натрий.', src: 'k' };

export const alkali: Thing = {
  id: 'alkali', name: 'Щелочные металлы', kind: 'Литий, натрий, калий и их соседи',
  must: {
    figures: [
      { value: '1', unit: 'группа', means: 'Первый столбец таблицы', src: 'group' },
      { value: '1', unit: 'электрон', means: 'На внешнем слое каждого атома', src: 'group' },
    ],
    formula: { text: '2M + 2H₂O = 2MOH + H₂', means: 'Вместо M подставь Li, Na или K.', src: 'school' },
    lines: [
      { what: 'В воде', is: 'образуется щёлочь', src: 'school' },
      { what: 'В пузырьках', is: 'водород', src: 'school' },
      { what: 'Вниз по группе', is: 'реакция идёт бурнее', src: 'water' },
    ],
  },
  more: [
    { title: 'Где тепла больше?', text: 'Литий шипит тише всех. А если сравнить теплоту реакции с водой в расчёте на один моль металла, у лития она самая большая из трёх. Просто тепло выделяется медленно. По виду чаш судим о том, как быстро идёт реакция.', src: ['water', 'heat'], to: lithium },
    { title: 'Почему бежит шарик?', text: 'Натрий плавится легче лития. Тепла реакции хватает, чтобы он расплавился. Каплю подталкивает выделяющийся водород. Литий при тех же условиях сохраняет форму ломтика.', src: ['water', 'li', 'na'], to: sodium },
    { title: 'Что меняет картину?', text: 'Здесь ломтики одного размера. Важна площадь, на которой металл касается воды. На воздухе свежий срез быстро покрывается плёнкой. При реакции калия тепло выделяется так быстро, что водород может вспыхнуть в воздухе. Пары калия окрашивают пламя.', src: ['water', 'surface', 'air', 'school'], to: potassium },
    { title: 'Чем ниже, тем легче отдать электрон', text: 'От лития до рубидия у каждого следующего металла на один электронный слой больше. Внешний электрон в среднем дальше от ядра. Внутренние электроны ослабляют притяжение к ядру. Чтобы оторвать внешний электрон от свободного атома, требуется всё меньше энергии.', src: ['trend', 'group'], to: charge },
    { title: 'Сравни четыре атома', text: 'В таблице дан радиус несвязанного атома в пикометрах. Первая энергия ионизации показывает, сколько энергии нужно, чтобы оторвать по одному электрону от каждого атома в моле газообразного металла. Кольца на рисунке условны.', src: atoms.map((a) => a.src),
      table: { head: ['', 'Радиус, пм', 'Ионизация, кДж/моль'], src: atoms[0].src,
        rows: atoms.map((a) => [a.sign, String(a.radiusPm), String(a.ionisation).replace('.', ',')]) } },
    { title: 'Как из двух щёлочей получили металлы', text: 'В октябре 1807 года в Лондоне Гемфри Дэви пропустил ток через едкое кали. На поверхности заблестели капли калия. В том же году он повторил опыт с едким натром и получил натрий.', src: ['k', 'na'], to: davy },
    { title: 'Почему мы остановились на калии?', text: 'При встрече рубидия или цезия с водой возможен взрыв. В школе этого опыта не делают. Здесь мы только предсказываем результат по месту металла в группе.', src: ['rb', 'cs', 'safety', 'school'] },
  ],
  near: [lithium, sodium, potassium, charge, davy],
  sources: {
    group: { name: 'OpenStax, группа 1', url: 'https://openstax.org/books/chemistry-2e/pages/18-1-periodicity' },
    school: { name: 'RSC, опыты в школе', url: 'https://edu.rsc.org/experiments/reactivity-trends-of-the-alkali-metals/731.article' },
    water: { name: 'Chemguide, вода', url: 'https://www.chemguide.co.uk/inorganic/group1/reacth2o.html' },
    heat: { name: 'OpenStax, таблица энтальпий', url: 'https://openstax.org/books/chemistry-2e/pages/g-standard-thermodynamic-properties-for-selected-substances' },
    surface: { name: 'Chemguide, площадь поверхности', url: 'https://www.chemguide.co.uk/physical/basicrates/surfacearea.html' },
    air: { name: 'Стэнфордский университет, воздух и вода', url: 'https://ehs-library.stanford.edu/reference/information-alkali-metals' },
    trend: { name: 'Chemguide, строение атомов', url: 'https://www.chemguide.co.uk/inorganic/group1/properties.html' },
    safety: { name: 'Chemguide, рубидий и цезий в школе', url: 'https://www.chemguide.co.uk/14to16/pt/group1.html' },
    li: { name: 'RSC, литий', url: 'https://periodic-table.rsc.org/element/3/lithium' },
    na: { name: 'RSC, натрий', url: 'https://periodic-table.rsc.org/element/11/sodium' },
    k: { name: 'RSC, калий', url: 'https://periodic-table.rsc.org/element/19/potassium' },
    rb: { name: 'RSC, рубидий', url: 'https://periodic-table.rsc.org/element/37/rubidium' },
    cs: { name: 'RSC, цезий', url: 'https://periodic-table.rsc.org/element/55/caesium' },
  },
};
