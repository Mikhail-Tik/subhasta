import { clamp, EARTH_KM as R } from '../core/math';
import { chartRadius, directions, routes, scaleHeight, stationHeight, type Direction } from './cargo';
import { shipTime, type State } from './journey';

// 1000 chart units per screen height. Only the altitude above the
// projected limb is stretched. True anomaly and elapsed time are intact.
const enlarged=(height:number)=>1+height*scaleHeight/R;
const spot=(d:Direction,t:number)=>{
  const p=routes[d].point(t),r=Math.hypot(p.x,p.y),scale=enlarged(r-R)/r;
  return {x:p.y*scale,y:-p.x*scale};
};
const paths=new Map(directions.map(d=>{
  const v=Array.from({length:301},(_,i)=>spot(d,routes[d].length*i/300));
  return [d,v.map(({x,y},i)=>(i?'L':'M')+x.toFixed(6)+' '+y.toFixed(6))];
}));
export function plot(){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.classList.add('ny-plot');
  svg.setAttribute('viewBox','-500 -500 1000 1000');
  svg.setAttribute('aria-hidden','true');
  svg.innerHTML=`<g fill="none">
    <circle r="${enlarged(stationHeight)}" stroke="#e9f2ff" opacity=".64" stroke-dasharray=".026 .028" stroke-width=".005"/>
    <path stroke="#91ceff" stroke-width=".008" opacity=".65"/>
    <path stroke="#ffcb72" stroke-width=".011"/>
    <circle cy="-${enlarged(stationHeight)}" r=".018" fill="#fff4df" stroke="none"/>
    <g stroke="none"><circle r=".061" fill="#ffbc5d" opacity=".23"/><circle r=".033" fill="#ffc368"/><circle r=".018" fill="#fffbd9"/></g>
  </g>`;
  const [group,dot]=svg.querySelectorAll('g');
  const [old,path]=svg.querySelectorAll('path');
  let key='';
  function draw(u:State,aspect:number){
    const d=u.direction||'back',end=u.stage==='night';
    const show=end&&u.age<1.59||u.stage==='burn'&&u.age>u.delay-.12;
    svg.style.display=show?'block':'none';
    if(!show)return;
    svg.style.opacity=String(end?clamp(1-u.age/1.55):clamp((u.age-u.delay+.12)/.15));
    const scale=chartRadius(aspect)*1000;
    group.setAttribute('transform','scale('+scale+')');
    if(key!==d+u.lastBurn){
      key=d+u.lastBurn;
      old.setAttribute('d',u.lastBurn&&u.lastBurn!==d?paths.get(u.lastBurn)!.join(''):'');
    }
    const t=end?routes[d].length:shipTime(u);
    const {x,y}=spot(d,t);
    dot.setAttribute('transform','translate('+x+' '+y+')');
    // The velocity is not constant, even on these near-circular paths.
    const n=Math.floor(300*clamp(t/routes[d].length));
    const pts=paths.get(d)!;
    path.setAttribute('d',pts.slice(0,n+1).join('')+'L'+x+' '+y);
    return {x:scale*x/500/aspect,y:-scale*y/500};
  }
  return {svg,draw};
}
