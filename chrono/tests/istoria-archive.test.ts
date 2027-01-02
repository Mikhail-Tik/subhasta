import { describe,expect,it } from 'vitest';
import {files} from '../src/istoria/archive/cases';
import {edit,initial,repair} from '../src/istoria/archive/play';
import {documents} from '../src/istoria/routes';

const expected:Record<number,number[]>={
  5:[1,0,1], 13:[2,1], 17:[1,0,1], 18:[0,1,0,1], 26:[1,0,2], 32:[2,0,1],
};

describe('Архив. Чтение первоисточника',()=>{
  it('Открывает ровно свой текст для каждого заявленного урока',()=>{
    expect(files.map(c=>String(c.n))).toEqual(Object.keys(documents));
    expect(files.map(c=>String(c.n))).toEqual(Object.keys(expected));
    expect(new Set(files.map(c=>c.tool)).size).toBe(6);
  });

  for(const c of files){
    it(c.source.name+' · публикация и сверенные фрагменты',()=>{
      const s=c.source;
      expect(c.basis).toBe('reconstruction');
      expect(s.verified).toBe('V');
      expect(s.where.length).toBeGreaterThan(36);
      expect(s.edition.length).toBeGreaterThan(40);
      expect(s.excerpts.length).toBe(3);
      for(const [part,original,ru] of s.excerpts){
        expect(part).toBeTruthy();
        expect(original).toMatch(/[a-z]{3}/);
        expect(ru).toMatch(/[а-яё]{3}/);
        expect(ru.includes('[…]')).toBe(original.includes('[…]'));
        expect(original).not.toMatch(/[а-яё]/i);
      }
    });

    it(c.source.name+' · только полная реконструкция даёт завершить дело',()=>{
      const start=initial(c);
      expect(repair(c,start)).not.toBeNull();
      let states:number[][]=[[]];
      // Test every admissible setting of all controls including their initial states.
      for(const r of c.rows){
        const last=c.tool==='strike'?2:r.choices.length;
        const values=Array.from({length:last+1},(_,i)=>i-1);
        states=states.flatMap(row=>values.map(v=>[...row,v]));
      }
      expect(states.filter(state=>!repair(c,state))).toEqual([expected[c.n]]);
      let board:readonly number[]=start;
      expected[c.n].forEach((v,i)=>{board=edit(c,board,i,v)});
      expect(repair(c,board)).toBeNull();
      expect(start).toEqual(initial(c));
      expect(edit(c,board,0,15)).toEqual(board);
      expect(edit(c,board,1,-1)).toEqual(board);
      for(const [i,r] of c.rows.entries()){
        const wrong=[...board];wrong[i]=r.correct===0?1:0;
        expect(repair(c,wrong)).toEqual({row:i,reason:r.clue});
      }
    });
  }
  it('Отрывок можно перенести и поменять местами, один номер не дублируется',()=>{
    const c=files.find(f=>f.tool==='label')!;
    expect(edit(c,[0,1,-1],1,0)).toEqual([1,0,-1]);
    expect(edit(c,[2,0,1],1,1)).toEqual([2,1,0]);
    expect(edit(c,[-1,1,0],0,1)).toEqual([1,-1,0]);
  });
});
