import { FIRST, LATER } from './elements';
import { lay } from './order';
import { estimate, parseMass } from './estimate';

const {places,gaps}=lay([...FIRST,...LATER.slice(0,2)]);
export const zinc=places.find(v=>v.sign==='Zn')!.row;
export const arsenic=places.find(v=>v.sign==='As')!.row;
export const empty=gaps.map(v=>v.row);
export type Scene='move'|'blank'|'quiet'|'estimate'|'light';
export type Layout={as:number;blanks:number[];phase:Scene;note:string;ink:string;tried:boolean};
export const initial=():Layout=>({as:zinc+1,blanks:[],phase:'move',note:'',ink:'',tried:false});

/** Only weight and combining properties determine the holes. The later discoveries
 * are kept out of this calculation. The evidence is available before a move. */
export function place(old:Layout,row:number,moveAs=false):Layout{
  if(row<=zinc||row>arsenic)return {...old,note:'Подвинь мышьяк. Цинк уже на своём месте.'};
  if(!['move','blank'].includes(old.phase))return old;
  if(old.phase==='move'||moveAs){
    const note=row===arsenic?'':row===zinc+1?'Тоже три черты. У алюминия они слева, у мышьяка справа.':'У кремния четыре черты, у мышьяка три.';
    return {...initial(),phase:row===arsenic?'blank':'move',as:row,note};
  }
  if(!empty.includes(row))return {...old,note:'Мышьяк здесь уже лежит.'};
  const blanks=old.blanks.includes(row)?old.blanks.filter(r=>r!==row):[...old.blanks,row];
  return {...old,blanks,phase:blanks.length===empty.length?'quiet':'blank',note:''};
}

export function propose(old:Layout,ink:string):Layout{
  if(old.phase!=='quiet')return old;
  const {ok,note}=estimate(ink);
  return {...old,ink,note,tried:old.tried||parseMass(ink)!==null,phase:ok?'estimate':'quiet'};
}
