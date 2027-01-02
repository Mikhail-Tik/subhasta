import type { Story } from './model';

export function shuffle(n:number,round:number,offset=0){
 const orders=[[2,0,1],[1,2,0],[2,1,0],[0,2,1],[1,0,2],[0,1,2]];
 return orders[(n*5+Math.trunc(n/4)+round+offset)%orders.length].slice();
}
export function variants(s:Story){
 const order=shuffle(s.n,1);
 return order.join('')==='012'?[1,2,0]:order;
}
