import {LATER} from './elements';

// Equal steps are a rule of thumb for the two gaps, never a law about masses.
export const bounds=[LATER[0].weight,LATER[1].weight] as const;
export const stride=(bounds[1]-bounds[0])/3;
export const approx=(n:1|2)=>bounds[0]+n*stride;
export const decimal=(n:number,digits=2)=>String(+n.toFixed(digits)).replace('.',',');
export const parseMass=(text:string)=>{
  const word=text.trim().replace(',','.');
  return /^\d{1,3}(?:\.\d{0,4})?$/.test(word)?Number(word):null;
};
export function estimate(text:string){
  const value=parseMass(text);
  if(value===null)return {ok:false,note:'Запиши число. Дробную часть можно отделить запятой.'};
  if(value<=bounds[0]||value>=bounds[1])return {ok:false,note:'Твоё число должно лежать между массами цинка и мышьяка.'};
  if(Math.abs(value-approx(1))>stride/2)return {ok:false,note:'Два пропуска дают три шага. Прибавь к 65,2 треть разницы.'};
  return {ok:true,note:'Шаги в природе не равны. Твоё число — прикидка.'};
}
export const toLab=(url:string,text:string)=>{
  const link=new URL(url);
  link.searchParams.delete('capture');
  const value=parseMass(text);
  if(value!==null&&estimate(text).ok)link.searchParams.set('prognoz',String(value));
  else link.searchParams.delete('prognoz');
  link.hash='gallij';
  return link.href;
};

