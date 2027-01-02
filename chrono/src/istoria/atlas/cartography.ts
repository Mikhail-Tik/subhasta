import { point, project, stops, trail, type Town, type Point, type Line } from './campaign';

export type View = { x:number; y:number; z:number };
export const xy = (t:Town|Point) => project(point(t));
export const clamp = (v:number,l:number,r:number) => Math.max(l,Math.min(r,v));
export const screen = (cam:View,w:number,h:number,[x,y]:Point):Point =>
  [w/2+(x-cam.x)*cam.z,h/2+(y-cam.y)*cam.z];
export const limits = ({x,y,z}:View,w:number,h:number):View => {
  z=clamp(z,Math.min(w/1180,h/845),Math.max(10,w/86));
  const a=Math.min(700,w/2/z),b=Math.min(550,h/2/z);
  return {x:clamp(x,a,1408-a), y:clamp(y,b,1112-b), z};
};
export function fit(stage:number, overview:boolean, w:number,h:number): View {
  const step=stops[stage];
  const shown:Town[]=overview||!step ? ['kov','mos','mir','dri','mal'] :
    [step.from,...step.frame,...step.options.map(([key])=>key)];
  const xs=shown.map(t=>xy(t)[0]), ys=shown.map(t=>xy(t)[1]);
  const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  const z=Math.min(Math.max(100,w-(w<500?98:162))/(x1-x0),Math.max(80,h-118)/(y1-y0));
  return limits({x:(x0+x1)/2,y:(y0+y1)/2+5/z,z},w,h);
}
export function lines(stage:number, solved:boolean) {
  return trail.slice(0,stage*2+(solved?2:1)).flat();
}
export type Rect = [number,number,number,number];
export const contains = ([l,t,r,b]:Rect, x:number,y:number)=>x>=l&&x<=r&&y>=t&&y<=b;
export function overlap([l,t,r,b]:Rect,[a,c,d,e]:Rect){
  return Math.max(0,Math.min(r,d)-Math.max(l,a))*Math.max(0,Math.min(b,e)-Math.max(t,c));
}
// Подписи занимают место независимо от масштаба основы. Сначала размещаем
// варианты хода и пункт отправления, второстепенные города уступают им место.
export function placeLabel(w:number,h:number,x:number,y:number,tw:number,th:number,
                            occupied:Rect[],important:boolean):Rect|undefined {
  let score=Infinity,rect:Rect|undefined;
  for(const radius of important?[1,1.75,2.6,3.5,4.6]:[1]){
    const sx=tw/2+radius*11,sy=th/2+radius*13;
    for(const [dx,dy] of [[0,-sy],[0,sy],[sx,0],[-sx,0],[sx,-sy],[-sx,-sy],[sx,sy],[-sx,sy]]){
      const l=clamp(x+dx-tw/2,8,w-tw-8),t=clamp(y+dy-th/2,9,h-th-9);
      const test:Rect=[l,t,l+tw,t+th];
      const cost=occupied.reduce((s,o)=>s+overlap(test,o),0);
      if(cost===0)return test;
      if(important && cost<score){score=cost;rect=test}
    }
  }
  return rect;
}
export type Mark = { name:Town; box:Rect; pin:Point };
export function hitTest(marks:Mark[],x:number,y:number){
  const label=marks.find(m=>contains(m.box,x,y));
  if(label)return label.name;
  let dist=17,name:Town|undefined;
  for(const m of marks){
    const d=Math.hypot(x-m.pin[0],y-m.pin[1]);
    if(d<dist){dist=d;name=m.name}
  }
  return name;
}
export const routeColor = { ru:'#1e4166', in:'#a6311c', out:'#92200e' } satisfies Record<Line['side'],string>;
