import type { Thing } from './thing';

/* Числа в первом слое те же, что у калия в таблице «Натрия» (RSC, Fact box).
   Альтернативные значения из Technical data приведены рядом с источниками во втором слое. */
const sodium = { id: 'natriy', hash: 'shchelochnye', name: 'Натрий', why: 'С водой реагирует медленнее калия.', src: 'water' };
const light = { id: 'gallij', hash: 'gallij', name: 'Галлий', why: 'Узнай металл по линиям спектра.', src: 'gallium' };
const davy = { id: 'devi-1807', name: 'Гемфри Дэви, 1807 год', why: 'За один год получил калий и натрий.', src: 'davy' };
const nerve = { id: 'nervnyy-impuls', name: 'Биология · Нервный импульс', why: 'Ионы калия помогают передать сигнал.', src: 'nih' };

export const kaliy: Thing = {
  id: 'kaliy', name: 'Калий', kind: 'Щелочной металл, период 4, группа I',
  cell: { sign: 'K', number: 19, mass: '39,10', shells: [2, 8, 8, 1] },
  must: {
    figures: [
      { value: '0,89', unit: 'г/см³', means: 'Плотность ниже, чем у воды', src: 'rsc' },
      { value: '63,5', unit: '°C', means: 'Температура плавления', src: 'rsc' },
      { value: '2, 8, 8, 1', unit: 'электроны', means: 'На внешнем слое один', src: 'rsc' },
      { value: '+1', unit: 'степень окисления', means: 'Атом отдаёт электрон', src: 'rsc' },
    ],
    formula: { text: '2K + 2H₂O = 2KOH + H₂↑', means: 'Водород вспыхивает, в воде остаётся щёлочь.', src: 'water' },
    lines: [
      { what: 'Фенолфталеин', is: 'в щёлочи малиновый', src: 'indicator' },
      { what: 'На воздухе', is: 'при горении KO₂ и K₂O₂', src: 'air' },
      { what: 'Хранят', is: 'под слоем масла', src: 'air' },
    ],
  },
  more: [
    { title: 'На один слой дальше', text: 'В таблице калий стоит под натрием. У обоих по одному внешнему электрону. У калия он дальше от ядра, и его легче отдать. Поэтому с водой калий реагирует бурнее.', src: ['rsc', 'trend', 'water'],
      table: { head: ['', 'Плавится, °C', 'г/см³', 'Электроны'], own: 1, src: 'sodium', rows: [
        ['Na', '97,8', '0,97', '2, 8, 1'], ['K', '63,5', '0,89', '2, 8, 8, 1']] }, to: sodium },
    { title: 'Откуда сиреневый свет', text: 'От тепла реакции калий плавится. Пузырьки водорода толкают шарик по воде. Жара хватает даже на то, чтобы водород вспыхнул. Сиреневый цвет пламени дают пары калия. Спектроскоп разделяет свет на отдельные линии. У каждого элемента свой набор.', src: ['water', 'flame', 'spectrum'], to: light },
    { title: 'Что остаётся после горения', text: 'Когда калий горит на воздухе, образуются надпероксид KO₂ и пероксид K₂O₂. У натрия получаются пероксид Na₂O₂ и оксид Na₂O.', src: ['air'] },
    { title: 'Почему буква K', text: 'В 1807 году в Лондоне Гемфри Дэви с помощью электрического тока получил блестящие капли нового металла. Он назвал его potassium. Шведский химик Берцелиус предпочёл название kalium. Отсюда и знак K.', src: ['rsc'], to: davy },
    { title: 'От пальца к мозгу', text: 'Когда ты касаешься экрана, по нервам идёт сигнал. Для него важно, что внутри клетки ионов калия больше, чем снаружи. Растения тоже нуждаются в калии. С урожаем часть его уходит с поля, а удобрения возвращают его в почву.', src: ['nih', 'rsc'], to: nerve },
    { title: 'Две таблицы, разные числа', text: 'В карточках калия и натрия мы взяли числа из таблицы Королевского химического общества. Справочник Periodic Table даёт для калия плотность 0,856 г/см³ и температуру плавления 63,38 °C. По обоим справочникам калий легче воды и плавится при более низкой температуре, чем натрий.', src: ['rsc', 'data', 'sodium'] },
  ],
  near: [sodium, light, davy, nerve],
  sources: {
    rsc: { name: 'RSC, калий', url: 'https://periodic-table.rsc.org/element/19/potassium' },
    sodium: { name: 'RSC, натрий', url: 'https://periodic-table.rsc.org/element/11/sodium' },
    water: { name: 'Chemguide, реакция с водой', url: 'https://www.chemguide.co.uk/inorganic/group1/reacth2o.html' },
    indicator: { name: 'Chemguide, индикаторы', url: 'https://www.chemguide.co.uk/physical/acidbaseeqia/indicators.html' },
    air: { name: 'Chemguide, кислород', url: 'https://www.chemguide.co.uk/inorganic/group1/reacto2.html' },
    trend: { name: 'Chemguide, свойства 1-й группы', url: 'https://www.chemguide.co.uk/inorganic/group1/properties.html' },
    flame: { name: 'Chemguide, цвет пламени', url: 'https://www.chemguide.co.uk/inorganic/group1/flametests.html' },
    spectrum: { name: 'NIST, линии спектра калия', url: 'https://physics.nist.gov/PhysRefData/Handbook/Tables/potassiumtable2_a.htm' },
    gallium: { name: 'RSC, открытие галлия', url: 'https://periodic-table.rsc.org/element/31/gallium' },
    davy: { name: 'Science History Institute, открытие Дэви', url: 'https://www.sciencehistory.org/stories/magazine/science-and-celebrity-humphry-davys-rising-star/' },
    nih: { name: 'NIH, роль калия в передаче сигнала', url: 'https://ods.od.nih.gov/factsheets/Potassium-HealthProfessional/' },
    data: { name: 'Periodic Table, свойства калия', url: 'https://periodictable.com/Elements/019/data.html' },
  },
};
