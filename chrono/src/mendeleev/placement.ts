import { FIRST, LATER } from './elements';
import { lay } from './order';

const {places,gaps}=lay([...FIRST,...LATER.slice(0,2)]);
export const zinc=places.find(v=>v.sign==='Zn')!.row;
export const arsenic=places.find(v=>v.sign==='As')!.row;
export const empty=gaps.map(v=>v.row);
export type Scene='move'|'blank'|'quiet'|'light';
export type Layout={as:number;blanks:number[];phase:Scene;note:string};
export const initial=():Layout=>({as:zinc+1,blanks:[],phase:'move',note:''});

/** Only weight and combining properties determine the holes. The later discoveries
 * are kept out of this calculation. The evidence is available before a move. */
export function place(old:Layout,row:number,moveAs=false):Layout{
  if(row<=zinc||row>arsenic)return {...old,note:'Здесь уже лежит цинк. Карточки не должны закрывать друг друга.'};
  if(old.phase==='light'||old.phase==='quiet')return old;
  if(old.phase==='move'||moveAs){
    const note=row===arsenic?'':row===zinc+1?'В AlCl₃ три атома хлора. Мышьяк в AsH₃ связан с водородом.':'У Si в SiH₄ четыре атома водорода, у As в AsH₃ — три.';
    return {phase:row===arsenic?'blank':'move',as:row,note,blanks:[]};
  }
  if(!empty.includes(row))return {...old,note:'Мышьяк здесь уже лежит.'};
  const blanks=old.blanks.includes(row)?old.blanks.filter(r=>r!==row):[...old.blanks,row];
  return {...old,blanks,phase:blanks.length===empty.length?'quiet':'blank',note:''};
}
