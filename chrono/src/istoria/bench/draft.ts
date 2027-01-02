import type { WorkView } from '../art';
import { ease } from '../art/tools';
import { limit } from './geometry';

// Scalable working drawings for a classroom computer without WebGL 2.
// Identical inputs and stages to the exhibit. No network or image decoder.
type Control=Pick<WorkView,'drive'|'project'|'dispose'>;
const repeat=(n:number,f:(i:number)=>string)=>Array.from({length:n},(_,i)=>f(i)).join('');
const shipOutline='M99 333Q276 369 569 336L632 321Q607 437 548 451L191 464Q114 453 99 333Z';
const ship=`
  <defs><clipPath id="hb-hull"><path d="${shipOutline}"/></clipPath>
    <clipPath id="hb-reveal"><rect data-hull x="88" y="470" width="555" height="160"/></clipPath></defs>
  <path d="M83 481H632V496H83Z M160 424L183 481H205L187 436M577 428L548 481H526L546 436" fill="#815026"/>
  <path d="${shipOutline}" stroke-width="6"/>
  <g clip-path="url(#hb-hull)">
    ${repeat(17,i=>`<path d="M${112+31*i} 323Q${95+30*i} 393 ${127+28*i} 467" stroke-width="7"/>`)}
    <g clip-path="url(#hb-reveal)">
      <path d="${shipOutline}" fill="#8b4c27"/>
      ${repeat(10,i=>`<path transform="translate(0 ${i*15})" d="M83 319Q283 356 653 311" stroke-width="2"/>`)}
      <path d="M92 360Q290 398 651 346" stroke-width="11"/>
      ${repeat(13,i=>`<rect x="${122+38*i}" y="${362+19*Math.sin(Math.PI*(i+1)/13)}" width="17" height="16" fill="#21100a"/>`)}
    </g>
  </g>
  <g transform="translate(0 348)">
    <g data-masts>
      <path d="M544 5L689 -76 M190 -194L351 -288L521 -220L694 -77M114 -11L190 -194L260 0L351 -288L443 0L521 -220L607 -17" stroke-width="2"/>
      ${[[190,194,92],[351,288,146],[521,220,121]].map(([x,h,width])=>`
        <g transform="translate(${x} ${-h})">
          <path d="M0 -13V${h}" stroke-width="7"/>
          <path d="M0 -10Q-40 4 -60 -9Q-34 15 0 7Z" fill="#be5430" stroke-width="1"/>
          ${repeat(3,i=>{
            const r=(.56+i*.22)*width/2,H=.212*h;
            return `<g transform="translate(0 ${h*(.1+i*.265)})">
              <path d="M${-r-9} 0H${r+9}" stroke-width="5"/>
              <g data-sail>
                <path d="M${-r} 0H${r}L${r+7} ${H}Q0 ${H*.8} ${-r-7} ${H}Z" fill="#f0d495" stroke="#a36736"/>
                <path d="M${-.47*r} 0V${H*.93}M0 0V${H*.88}M${.47*r} 0V${H*.93}" opacity=".6" stroke="#a36736"/>
              </g>
            </g>`;
          })}
        </g>`).join('')}
    </g>
  </g>`;
const engine=`
  <path d="M74 474H584V504H74Z M202 474L225 277H233L257 474Z M398 470V31H476V470Z" fill="#38291d"/>
  <path d="M378 473V293Q435 262 493 293V473Z" fill="#783e24" stroke-width="4"/>
  ${repeat(4,i=>`<path d="M376 ${300+49*i}H495" stroke-width="7"/>`)}
  <path d="M416 288V472H453V288Z" fill="#2d1a10"/>
  <g transform="translate(229 284)">
    <g data-wheel stroke-width="3">
      <circle r="134" stroke-width="16" stroke="#aa4428"/><circle r="142"/><circle r="126"/>
      ${repeat(8,i=>`<g transform="rotate(${45*i})"><path d="M0 -22V-125" stroke="#bc5c32" stroke-width="9"/><circle cy="-134" r="3" fill="#fff2cf"/></g>`)}
      <circle r="26" fill="#a6652f"/><path d="M0 0V-50" stroke-width="13"/>
      <circle r="9" fill="#613e2c"/>
    </g>
  </g>
  <g data-piston>
    <path d="M435 0V235" stroke-width="10"/>
    <path d="M417 228H453V242H417Z M397 -9H475V9H397Z" fill="#c4824c"/>
  </g>
  <g data-rod>
    <path d="M0 0V-266.57" stroke="#b27137" stroke-width="14"/><path d="M0 0V-266.57"/>
    <circle r="10" fill="#daa452"/><circle cy="-266.57" r="11" fill="#ae6e31"/>
  </g>`;

export function drawing(stage:HTMLElement,kind:'ship'|'engine',pose:number):Control{
  const boat=kind==='ship';
  stage.innerHTML=`<svg class="hbench-draft" viewBox="0 0 720 540" aria-label="${boat?'Сборка парусного судна':'Вал, маховик и поршень в разрезе'}" role="img">
    <defs><pattern id="hb-ruling" width="30" height="30" patternUnits="userSpaceOnUse">
      <path d="M30 0H0V30" stroke="#dfb477" stroke-opacity=".23" fill="none"/></pattern></defs>
    <rect x="15" y="15" width="690" height="510" fill="url(#hb-ruling)" stroke="#ab824f"/>
    <g stroke="#edbd77" stroke-width="2" stroke-linejoin="round" fill="none">${boat?ship:engine}</g>
  </svg>`;
  const node=(sel:string)=>stage.querySelector<SVGGraphicsElement>(sel)!;
  const transform=(sel:string,attr:string)=>node(sel).setAttribute('transform',attr);
  const sails=stage.querySelectorAll('[data-sail]');
  function drive(q:number){
    if(boat){
      node('[data-hull]').setAttribute('y',String(470-156*limit(q)));
      transform('[data-masts]',`scale(1 ${limit(q-1)})`);
      sails.forEach(s=>s.setAttribute('transform',`scale(1 ${limit(q-2)})`));
    }else{
      // Same offset crank as in art/machines.ts, in front elevation.
      const arm=.437*115,rod=2.318*115,angle=Math.PI+Math.asin(1.797/(2.318-.437))+2*Math.PI*ease(2,3,q);
      const x=229+arm*Math.sin(angle),y=284-arm*Math.cos(angle),turn=Math.asin((435-x)/rod);
      transform('[data-wheel]',`rotate(${angle*180/Math.PI})`);
      transform('[data-piston]',`translate(0 ${y-Math.cos(turn)*rod})`);
      transform('[data-rod]',`translate(${x} ${y}) rotate(${turn*180/Math.PI})`);
    }
  }
  drive(pose);
  return {drive,dispose(){},project(){
    const r=stage.getBoundingClientRect(),m=node('svg').getScreenCTM();
    if(!m||!r.width||!r.height)return [.32,.53];
    const center=new DOMPoint(229,284).matrixTransform(m);
    return [(center.x-r.left)/r.width,(center.y-r.top)/r.height];
  }};
}
