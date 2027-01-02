import {inquiry} from './inquiry';
import {forLesson} from './editor';
import type { RecordBook } from './record';
import { link } from './ui';

export interface Room {
  host:HTMLElement; book:RecordBook; save:(reset?:boolean)=>void; signal:AbortSignal;
  standalone:boolean;
}
export const labs:Record<string,{n:number;name:string}>={
  yards:{n:38,name:'Собрать парусник'},
  engine:{n:16,name:'Запустить маховик'},
  france:{n:8,name:'Собрать налог'},
  bread:{n:18,name:'Купить хлеб в Париже'},
  taxes:{n:48,name:'Провести ревизию'},
  coast:{n:73,name:'Снарядить экспедицию'},
  school:{n:86,name:'Открыть университет'},
  gazette:{n:95,name:'Сверить две версии'},
  council:{n:98,name:'Разобрать проекты декабристов'},
};
export const documents:Record<number,string>={5:'Английский Билль о правах',13:'Путешествия Гулливера',17:'Конституция США',18:'Декларация прав человека и гражданина',26:'Дневник Джеймса Кука',32:'Воспоминания Олауды Эквиано'};
export function activities(n:number){
 const branch:{url:string;title:string}[]=[];
 const add=(url:string,title:string)=>branch.push({url,title});
 if(n===94||n===95)add('gonets','В седло · 3D-поездка');
 if([23,24,94,95,96].includes(n))add('atlas/'+n,'Карта похода 1812 года');
 const side:Record<number,string>={4:'bread',8:'bread',16:'bread',40:'yards',44:'coast',52:'school',60:'school',89:'school',67:'taxes',70:'taxes',74:'coast',75:'coast',76:'coast',87:'school',97:'council',99:'council',102:'gazette'};
 for(const [id,x] of Object.entries(labs))if(n===x.n||side[n]===id)add('work/'+id+'/'+n,x.name);
 const debate=inquiry(n);
 if(debate)add('voices/'+n,'Четыре голоса · '+debate.title);
 if(documents[n])add('source/'+n,documents[n]);
 for(const t of forLesson(n))add('edit/'+t.id,'Этикетка · '+t.title);
 if([9,19,23,38,57,63,78,87,91,98,100].includes(n))add('portrait/'+n,'Исторический портрет');
 if([65,80,88,90,94,101,102].includes(n))add('project/'+n,'История моего края');
 return branch;
}
export function shortcuts(n:number){
 return activities(n).map(b=>link(b.url,b.title,'hi-link hi-related')).join('');
}
