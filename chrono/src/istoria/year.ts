import { inquiry } from './inquiry';
import { forLesson } from './editor';
import { seminar } from './data/seminar';
import plan from './data/plan.json';
import { world } from './data/world';
import { peter } from './data/peter';
import { empire } from './data/empire';
import { finale } from './data/finale';
import type { Exhibit,Story } from './model';

export const year=plan;
export const cases:Story[]=[...world,...peter,...empire,...finale].sort((a,b)=>a.n-b.n);
export const item=(n:number)=>cases.find(c=>c.n===n);
export const syllabus=(n:number)=>year[n-1];
export const isNumber=(n:number)=>Number.isInteger(n)&&n>=1&&n<=year.length;
export const blocks=[
 {from:1,to:15,title:'Век перемен',side:'Европа',art:'letter'},
 {from:16,to:25,title:'От фабрики до революции',side:'Европа и Америка',art:'engine'},
 {from:26,to:34,title:'Мир за пределами Европы',side:'Морские пути',art:'compass'},
 {from:35,to:56,title:'Рождение империи',side:'Пётр I',art:'ship'},
 {from:57,to:62,title:'Дворцовые перевороты',side:'Россия после Петра',art:'crown'},
 {from:63,to:83,title:'Власть и общество',side:'Екатерина II и Павел I',art:'scales'},
 {from:84,to:90,title:'Наука и искусство',side:'Культура России',art:'scope'},
 {from:91,to:102,title:'От реформ до декабристов',side:'Александр I',art:'press'},
] as const;
export const block=(n:number)=>blocks.find(b=>n>=b.from&&n<=b.to)!;
export const controls=new Set([15,25,33,34,56,100,102]);
export const topic=(n:number)=>n<=34?'Всеобщая история':'История России';
export const entries=[38,18,87,94,95,98];
export const chains=[
 {title:'Одна весть меняет всё',name:'Гонец',steps:[92,94,95,96,98,99],detail:'Война, путь донесения и люди на Сенатской площади.'},
 {title:'Куда ведут корабли',name:'Верфь',steps:[38,44,73,74,79,93],detail:'От стапеля на реке до флота в Средиземном море.'},
 {title:'Кто платит за перемены',name:'Казна',steps:[4,8,18,48,67,78],detail:'Сословия, долги и повинности во Франции и России.'},
 {title:'Кому верить',name:'Свидетель',steps:[1,26,76,85,88,89,95,102],detail:'Письмо, карта, портрет и пропавшая строка в газете.'},
 {title:'Кому доступно знание',name:'Наука',steps:[3,12,52,60,86,87,90],detail:'От идей Просвещения до следов науки в своём городе.'},
] as const;
export const instrument:Record<Exhibit,{name:string;scenes:string[];look:string;proof:string}>={
  ship:{name:'Корабль на стапеле',scenes:['Киль и шпангоуты','Обшивка и палуба','Мачты и снасти','Паруса'],look:'Поверни модель носом к себе. Изогнутые рёбра корпуса называются шпангоутами. По ним видно, каким будет обвод борта.',proof:'Учебная модель парусника. Детали оснастки условны, принадлежность к конкретному флоту не установлена.'},
  scales:{name:'Чашечные весы',scenes:['Пустые чаши','Поставили гирю','Добавили монеты','Равновесие'],look:'Взгляни на коромысло сбоку. Для одинаковых плеч важна масса груза, а цена монет по их положению неизвестна.',proof:'Весы иллюстрируют сравнение. Масса гирь и стоимость монет в модели условны.'},
  press:{name:'Печатный станок',scenes:['Чистый лист','Лист под плитой','Нажим винта','Готовый оттиск'],look:'Найди винт над листом. Когда он поворачивается, плита опускается и прижимает бумагу к форме.',proof:'Показан принцип ручного пресса. Оттиск не является воспроизведением исторической газеты.'},
  compass:{name:'Компас в футляре',scenes:['Закрытый футляр','Открытая крышка','Колебание стрелки','Стрелка в покое'],look:'Посмотри сверху. Чтобы определить направление, нужно различать движущуюся стрелку и неподвижную шкалу.',proof:'Морской прибор показан условно. По его положению на экране нельзя определить реальный азимут.'},
  crown:{name:'Корона',scenes:['Обруч','Камни и узор','Дуги','Навершие'],look:'Наклони корону и рассмотри, как дуги соединяются вверху. Это знак монархической власти. Установить по нему права подданных нельзя.',proof:'Собирательный символ монархии. Не приписан конкретному государю или стране.'},
  letter:{name:'Письмо с печатью',scenes:['Сложенный лист','Закрытый клапан','Перевязь','Сургучная печать'],look:'Рассмотри место, где пересекаются нити. Нарушенная печать могла выдать вскрытие. Сама по себе целая печать не доказывает правдивость текста.',proof:'Форма пакета, бумага и печать условны. Внешний вид подлинного письма по этой модели установить нельзя.'},
  engine:{name:'Маховик и поршень',scenes:['Механизм в сборе','Поршень наверху','Поршень внизу','Оборот колеса'],look:'Поверни механизм боком. Проследи за тягой, соединяющей поршень с колесом. Поршень движется туда и обратно, а колесо вращается.',proof:'Учебный механизм без котла. Пропорции, материалы и скорость работы условны.'},
  scope:{name:'Зрительная труба',scenes:['Сложенная труба','Первая секция','Вторая секция','Труба раздвинута'],look:'Поверни трубу торцом к себе. Секции разного диаметра входят одна в другую. Перед перевозкой прибор можно сложить.',proof:'Учебная оптика. Конструкция не приписана конкретному владельцу. Действующий вид в окуляре доступен в поездке гонца.'},
};
export const normalize=(text:string)=>text.toLocaleLowerCase('ru').replaceAll('ё','е').replace(/[«».,:;()?!—–\-]/g,' ').replace(/\s+/g,' ').trim();
export function search(list:Story[],input:string){
 if(!input.trim())return list;
 const terms=normalize(input.replace(/^\s*№\s*/, '')).split(' ');
 return list.filter(c=>{
  const data=normalize([c.title,c.at,inquiry(c.n)?.title,inquiry(c.n)?.claim,syllabus(c.n).title,c.intro,c.end,c.discuss,c.task,c.moves.flat().join(' '),instrument[c.exhibit].name,seminar[c.n]?.title,seminar[c.n]?.ask,seminar[c.n]?.guide,...forLesson(c.n).map(t=>t.title+' '+t.at+' '+t.scene+' '+t.versions[0]+' '+t.why)].join(' '));
  return terms.every(t=>t===String(c.n)||(!/^\d{1,3}$/.test(t)&&data.includes(t)));
 });
}
