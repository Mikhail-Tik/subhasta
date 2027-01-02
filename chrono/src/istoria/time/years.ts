import type {Exhibit} from '../model';

// Additional references here cover dates beyond each linked lesson's own bibliography.
export type Moment={lesson:number; place:string; title:string; art:Exhibit; extra?:string};
export type Parallel={date:number; world:Moment; russia:Moment; compare:string; ask:string};
const book=(p:string)=>'Э. Кордас и др. World History. Т. 2. OpenStax, 2026, с. '+p+'.';
export const pairs:readonly Parallel[]=[
  {
    date:1714,
    world:{lesson:6,place:'Западная Европа',title:'Завершается война за испанское наследство',art:'crown',extra:book('296')},
    russia:{lesson:44,place:'Балтийское море',title:'Русские галеры побеждают шведов у мыса Гангут',art:'ship'},
    compare:'За испанскую корону уже заканчивают воевать, а за выход к Балтике ещё сражаются. Северную войну завершит Ништадтский мир в 1721 году.',
    ask:'Кто усомнился бы в газетном заголовке «Европа больше не воюет»?',
  },
  {
    date:1755,
    world:{lesson:13,place:'Лиссабон',title:'Разрушительное землетрясение. Вольтер откликнется на него в «Кандиде»',art:'press',extra:'Британская энциклопедия, «Candide», вводная часть о влиянии Лиссабонского землетрясения.'},
    russia:{lesson:60,place:'Москва',title:'В здании бывшей Главной аптеки торжественно открывают университет',art:'letter'},
    compare:'В Москве создают место для подготовки учёных. В Европе катастрофа заставляет философов спорить, действительно ли мир устроен наилучшим образом. Сам «Кандид» выйдет в 1759 году.',
    ask:'Где искать объяснение причин землетрясения, а где — свидетельства о том, как люди его восприняли?',
  },
  {
    date:1759,
    world:{lesson:13,place:'Европа',title:'Читатели впервые открывают «Кандида» Вольтера',art:'press',extra:book('252')},
    russia:{lesson:61,place:'Кунерсдорф',title:'Российские и австрийские войска разбивают армию Фридриха II',art:'compass'},
    compare:'Книга Вольтера выходит в разгар Семилетней войны. Совпадение годов ещё не доказывает, что писатель знал об исходе именно этой битвы, когда работал над книгой.',
    ask:'Что придётся датировать точнее, чтобы проверить такую связь?',
  },
  {
    date:1775,
    world:{lesson:17,place:'Северная Америка',title:'Начинается война британских колоний за независимость',art:'letter',extra:book('264')},
    russia:{lesson:72,place:'Российская империя',title:'Заканчивается восстание Пугачёва. Начинается губернская реформа',art:'crown'},
    compare:'Один вооружённый конфликт разгорается, другой завершается. Колонии будут воевать с метрополией, а в России правительство укрепляет управление на местах.',
    ask:'С какой стороны океана годом позже опубликуют Декларацию независимости?',
  },
  {
    date:1785,
    world:{lesson:27,place:'Франция',title:'«Буссоль» и «Астролябия» выходят в экспедицию Лаперуза',art:'ship',extra:'Британская энциклопедия, «Jean-François de Galaup, comte de La Pérouse», начало плавания из Франции.'},
    russia:{lesson:70,place:'Российская империя',title:'Екатерина II выдаёт жалованные грамоты дворянству и городам',art:'letter'},
    compare:'В России определяют, кто может решать городские дела. Французские моряки отправляются составлять карты. Их пути с Россией ещё пересекутся, когда Лаперуз отправит бумаги с Камчатки.',
    ask:'Какая из бумаг покажет права жителей, а какая поможет найти удобную гавань?',
  },
  {
    date:1787,
    world:{lesson:17,place:'Северная Америка',title:'В США подписана Конституция. В ней предусмотрен двухпалатный Конгресс',art:'letter',extra:'Национальный архив США. Конституция, заключительная формула о подписании и статья I, раздел 1.'},
    russia:{lesson:76,place:'Юг Российской империи',title:'Екатерина II отправляется в путешествие на юг',art:'scope'},
    compare:'Текст Конституции говорит о полномочиях органов власти. О поездке императрицы можно судить по впечатлениям её спутников. Каждому источнику стоит задать свой вопрос.',
    ask:'Узнаем ли мы из текста Конституции, как избиратели оценивали работу своих представителей?',
  },
  {
    date:1799,
    world:{lesson:22,place:'Франция',title:'После переворота 18–19 брюмера власть переходит к консулам',art:'crown'},
    russia:{lesson:79,place:'Италия и Швейцария',title:'Суворов ведёт войска в Итальянский и Швейцарский походы',art:'compass'},
    compare:'Русские войска сражаются с Францией вдали от её столицы. В самой Франции за этот год успевает смениться власть. Союзникам теперь придётся иметь дело с Бонапартом.',
    ask:'Почему военному донесению и письму дипломата нужна дата точнее года?',
  },
  {
    date:1804,
    world:{lesson:31,place:'Карибское море',title:'На Гаити провозглашена независимость от Франции',art:'letter',extra:book('272')},
    russia:{lesson:93,place:'Кавказ',title:'Начинается война России с Персией, которая закончится Гюлистанским миром',art:'compass'},
    compare:'На месте французской колонии возникает государство. На Кавказе начинается долгая война. Когда армия Наполеона перейдёт Неман, эта война будет ещё идти.',
    ask:'Как проверить, что война на Кавказе не закончилась к началу похода Наполеона?',
  },
  {
    date:1807,
    world:{lesson:32,place:'Великобритания',title:'Британия запрещает работорговлю',art:'scales',extra:book('94')},
    russia:{lesson:92,place:'Тильзит',title:'Александр I и Наполеон заключают мир. Россия присоединяется к блокаде Британии',art:'ship'},
    compare:'Британский запрет касается торговли людьми. Континентальная блокада нацелена на торговлю с Британией. Это разные запреты с разными целями. Прекращение работорговли и отмена рабства тоже разные решения.',
    ask:'Какой документ нужен для проверки того, что люди, уже находившиеся в рабстве, получили свободу?',
  },
  {
    date:1812,
    world:{lesson:16,place:'Великобритания',title:'Поэт Байрон выступает в защиту рабочих, ломавших машины',art:'engine',extra:'Парламент Великобритании, Hansard. Палата лордов, «Frame Work Bill», 27 февраля 1812 года, т. 21, стб. 966–974. '+book('237–238')},
    russia:{lesson:94,place:'Бородино',title:'После сражения русская армия продолжает отход к Москве',art:'scope'},
    compare:'Речь Байрона в защиту луддитов прозвучала в феврале. До Бородинского сражения оставалось ещё больше полугода. В одном году у британского рабочего и русского гонца были разные причины для тревоги.',
    ask:'Что можно узнать из речи поэта, а что потребует свидетельства самого рабочего?',
  },
  {
    date:1815,
    world:{lesson:24,place:'Ватерлоо',title:'Союзники наносят последнее военное поражение Наполеону',art:'compass',extra:'Британская энциклопедия, «Battle of Waterloo», дата сражения.'},
    russia:{lesson:96,place:'Вена',title:'Россия участвует в подписании Заключительного акта Венского конгресса',art:'letter',extra:'Британская энциклопедия, «Congress of Vienna», вводный раздел.'},
    compare:'Оба события произошли в июне. Сначала в Вене подписали Заключительный акт. Позже союзники разбили армию Наполеона при Ватерлоо. Дипломаты вели переговоры, пока исход борьбы был ещё неясен.',
    ask:'Что исказит подпись «После победы при Ватерлоо державы подписали Заключительный акт»?',
  },
  {
    date:1825,
    world:{lesson:31,place:'Рио-де-Жанейро',title:'Португалия по договору признаёт независимость Бразилии',art:'ship',extra:book('318')},
    russia:{lesson:99,place:'Санкт-Петербург',title:'Декабристы выводят войска на Сенатскую площадь',art:'crown'},
    compare:'В Южной Америке бывшая метрополия признаёт независимость Бразилии. В России выступление декабристов связано с борьбой за перемены внутри государства.',
    ask:'Почему для объяснения целей декабристов недостаточно слова «независимость»?',
  },
];

// Each date opens once. The first comparison is a bridge from the messenger.
// Later rounds shuffle periods, avoiding a sequence a pupil could answer by position alone.
export function deal(random:()=>number=Math.random){
  const queue=pairs.map((pair,i)=>pair.date===1812?-1:i).filter(i=>i>=0);
  for(let i=queue.length-1;i>0;i--){
    const j=Math.floor(random()*(i+1));
    [queue[i],queue[j]]=[queue[j],queue[i]];
  }
  return [pairs.findIndex(p=>p.date===1812),...queue];
}
export function tick(index:number){
  return ((index%pairs.length)+pairs.length)%pairs.length;
}
export function needle(dx:number,dy:number){
  return tick(Math.round(Math.atan2(dx,-dy)*pairs.length/(2*Math.PI)));
}
export function compareDates(target:number,choice:number){
  const delta=pairs[target].date-pairs[choice].date;
  if(!delta)return null;
  const diff=Math.abs(delta);
  const word=diff%100>=11&&diff%100<=14?'лет':diff%10===1?'год':diff%10>=2&&diff%10<=4?'года':'лет';
  return 'Сдвинь стрелку на '+diff+' '+word+(delta>0?' вперёд.':' назад.');
}

export type Run={
  order:number[]; round:number; choice:number|null; misses:number; solved:boolean; first:number;
};
export function start(random:()=>number=Math.random):Run{
  return {order:deal(random),round:0,choice:null,misses:0,solved:false,first:0};
}
export function choose(run:Run,i:number){
  if(!run.solved&&Number.isInteger(i)&&pairs[i])run.choice=i;
}
export function verify(run:Run){
  if(run.solved)return null;
  if(run.choice===null)return 'Выбери один из годов на циферблате.';
  const clue=compareDates(run.order[run.round],run.choice);
  if(clue){run.misses++;return clue}
  if(!run.misses)run.first++;
  run.solved=true;
  return null;
}
export function next(run:Run){
  if(!run.solved||run.round===pairs.length-1)return;
  run.round++;run.choice=null;run.solved=false;run.misses=0;
}
