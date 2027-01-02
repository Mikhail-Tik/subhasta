import type { Case } from './cases';

export function initial(c:Case){
  return c.rows.map(()=>c.tool==='strike'||c.tool==='type'?0:-1);
}
export function edit(c:Case,board:readonly number[],i:number,value:number){
  const row=c.rows[i];
  if(!row||!Number.isInteger(value)||value<0||value>=(c.tool==='strike'?2:row.choices.length))return board;
  const after=[...board];
  if(c.tool==='label'){
    // A slip already on the board moves to its new place. If occupied, exchange them.
    const j=after.indexOf(value);
    if(j!==-1)after[j]=board[i];
  }
  after[i]=value;
  return after;
}
export function repair(c:Case,board:readonly number[]){
  const blank=c.rows.findIndex((_,i)=>!Number.isInteger(board[i])||board[i]<0);
  if(blank>=0)return {row:blank,reason:c.tool==='label'?'Прикрепи фрагмент к каждой строке пояснения.':'Для этой строки ещё нет решения.'};
  const mismatch=c.rows.findIndex((r,i)=>r.correct!==board[i]);
  return mismatch===-1?null:{row:mismatch,reason:c.rows[mismatch].clue};
}
