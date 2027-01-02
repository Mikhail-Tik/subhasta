import type { Thing } from './thing';

const family = { id: 'galogeny', name: 'Галогены', why: 'У хлора и брома по семь внешних электронов.', src: 'group' };
const sodium = { id: 'shchelochnye', name: 'Натрий', why: 'Атом натрия отдаёт электрон, который принимает атом хлора.', src: 'group' };
const potassium = { id: 'kaliy', name: 'Калий', why: 'С хлором калий тоже образует соль, хлорид калия.', src: 'alkali' };
const salt = { id: 'sol', name: 'Поваренная соль', why: 'Вместо молекул хлора в кристалле находятся ионы Cl⁻.', src: 'group' };

export const chlor: Thing = {
  id: 'chlor', name: 'Хлор', kind: 'Галоген, период 3, группа 17',
  cell: { sign: 'Cl', number: 17, mass: '35,45', shells: [2,8,7] },
  must: {
    figures: [
      { value: '2, 8, 7', unit: 'электроны', means: 'До полного слоя не хватает одного', src: 'rsc' },
      { value: '2,90', unit: 'г/л', means: 'Газ тяжелее воздуха в комнате', src: 'rsc' },
      { value: '−1', unit: 'в NaCl', means: 'Степень окисления хлора в соли', src: 'group' },
      { value: 'Cl₂', unit: 'молекула', means: 'В ней два атома хлора', src: 'group' }
    ],
    formula: { text: '2Na + Cl₂ = 2NaCl', means: 'Каждый атом хлора принимает один электрон.', src: 'group' },
    lines: [
      { what: 'Цвет газа', is: 'жёлто-зелёный', src: 'rsc' },
      { what: 'Опасность', is: 'хлор ядовит', src: 'rsc' },
      { what: 'В быту', is: 'обеззараживает воду', src: 'rsc' }
    ]
  },
  more: [
    { title: 'Семь на внешнем слое', text: 'Атом хлора принимает электрон и превращается в отрицательный ион Cl⁻. В других соединениях хлор может иметь и положительные степени окисления +1, +3, +5 и +7.', src: ['group','rsc'], to: family },
    { title: 'Как узнали хлор', text: 'Карл Шееле описал жёлто-зелёный газ. Позже Гемфри Дэви доказал, что хлор является элементом. Название напоминает о цвете газа.', src: ['rsc'] },
    { title: 'Чистая вода', text: 'Хлором обеззараживают питьевую воду и воду бассейнов. Он уничтожает бактерии. Вдыхать сам газ опасно.', src: ['rsc'] },
    { title: 'Куда исчез цвет', text: 'Хлор в колбе и хлорид в поваренной соли состоят из разных частиц. Ядовитого газа внутри кристалла нет.', src: ['group','rsc'], to: salt },
    { title: 'Слева в таблице', text: 'Натрий и калий легко отдают свой единственный внешний электрон.', src: ['alkali','group'], to: sodium },
    { title: 'Другой металл', text: 'Если заменить натрий калием, вместо NaCl образуется KCl.', src: ['alkali'], to: potassium }
  ],
  near: [sodium, potassium, family, salt],
  sources: {
    rsc: { name: 'RSC, хлор. Свойства и история', url: 'https://periodic-table.rsc.org/element/17/chlorine' },
    group: { name: 'Chemguide, галогены и металлы', url: 'https://www.chemguide.co.uk/14to16/pt/group7.html' },
    alkali: { name: 'RSC Education, щелочные металлы и хлор', url: 'https://edu.rsc.org/experiments/heating-group-1-metals-in-air-and-in-chlorine/732.article' }
  }
};
