import type { Thing } from './thing';

const sodium = { id: 'shchelochnye', name: 'Натрий', why: 'Отдав электрон, атом натрия стал ионом Na⁺.', src: 'group' };
const chlorine = { id: 'chlor', name: 'Хлор', why: 'Приняв электрон, атом хлора стал ионом Cl⁻.', src: 'group' };
const route = { id: 'solyanoy-put', name: 'Соляной путь', why: 'По Соляной дороге везли соль из Остии.', src: 'trade' };
const tax = { id: 'gabel', name: 'Налог на соль', why: 'Во Франции за покупку соли платили особый налог.', src: 'tax' };
const current = { id: 'tok-v-rastvore', name: 'Ток в растворе', why: 'Подвижные ионы переносят электрический заряд.', src: 'bond' };

export const sol: Thing = {
  id: 'sol', name: 'Поваренная соль', kind: 'Хлорид натрия',
  must: {
    figures: [
      { value: 'NaCl', unit: 'формула', means: 'Поровну ионов Na⁺ и Cl⁻', src: 'bond' },
      { value: 'Ионная', unit: 'связь', means: 'Ионы разных знаков притягиваются', src: 'bond' },
      { value: '800,7', unit: '°C', means: 'Температура плавления', src: 'crc' },
      { value: '36', unit: 'г', means: 'Растворится в 100 г воды при 25 °C', src: 'crc' }
    ],
    formula: { text: '2Na + Cl₂ = 2NaCl', means: 'Белый дым в колбе состоит из частиц соли.', src: 'rsc' },
    lines: [
      { what: 'Натрий', is: 'отдал электрон', src: 'group' },
      { what: 'Хлор', is: 'принял электрон', src: 'group' },
      { what: 'Кристалл', is: 'имеет форму куба', src: 'cube' }
    ]
  },
  more: [
    { title: 'Почему соль можно есть', text: 'Натрий едок, хлор ядовит. В поваренной соли нет ни капель металла, ни молекул газа. Есть ионы, собранные в кристалл. В пищу годится только пищевая соль. Вещество из колбы пробовать нельзя.', src: ['group','trade','na','cl'], to: sodium },
    { title: 'Соседи в кристалле', text: 'Каждый ион притягивает соседей противоположного знака. Так держится весь кристалл. Формула NaCl показывает соотношение ионов в нём.', src: ['bond','group'], to: chlorine },
    { title: 'Соль в крови', text: 'В плазме крови ионы натрия и хлорида помогают поддерживать водный баланс. Оба поступают в организм в том числе с пищевой солью.', src: ['blood','trade'] },
    { title: 'Когда загорается лампочка', text: 'В твёрдой соли ионы удерживаются на своих местах. В воде они могут перемещаться. Поэтому раствор соли проводит электрический ток.', src: ['bond'], to: current },
    { title: 'Дорога для соли', text: 'До холодильников соль помогала сохранить мясо и рыбу. Ради торговли солью прокладывали пути. По римской дороге Виа Салария везли соль из Остии.', src: ['trade'], to: route },
    { title: 'Налог на кухне', text: 'Во Франции королевская казна собирала габель, налог на соль. Дворянство и духовенство от него освобождались. Из-за высоких сборов соль возили тайком.', src: ['tax'], to: tax }
  ],
  near: [sodium, chlorine, route, tax, current],
  sources: {
    bond: { name: 'RSC Education, ионная связь', url: 'https://edu.rsc.org/cpd/how-to-teach-ionic-bonding-at-14-16/4016663.article' },
    crc: { name: 'PubChem, NaCl. Плавление и растворимость', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/5234' },
    group: { name: 'Chemguide, галогены', url: 'https://www.chemguide.co.uk/14to16/pt/group7.html' },
    rsc: { name: 'RSC Education, натрий и хлор', url: 'https://edu.rsc.org/representing-chemical-reactions/the-reaction-between-sodium-and-chlorine/4015463.article' },
    trade: { name: 'Britannica, соль', url: 'https://www.britannica.com/science/salt' },
    tax: { name: 'Britannica, габель', url: 'https://www.britannica.com/topic/gabelle' },
    blood: { name: 'MedlinePlus, хлорид в крови', url: 'https://medlineplus.gov/lab-tests/chloride-blood-test/' },
    cube: { name: 'Т. Зайльнахт, кристаллы NaCl', url: 'https://www.seilnacht.com/Chemie/ch_nacl.htm' },
    na: { name: 'ВОЗ и МОТ, натрий', url: 'https://www.inchem.org/documents/icsc/icsc/eics0717.htm' },
    cl: { name: 'RSC, хлор', url: 'https://periodic-table.rsc.org/element/17/chlorine' }
  }
};
