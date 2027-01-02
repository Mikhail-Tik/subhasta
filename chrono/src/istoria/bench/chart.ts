import charts from './charts.json';
import type { Point } from './geometry';

// Subsets of Natural Earth (public domain). Coast 1:50M, rivers 1:10M.
// Equirectangular on each sheet, SVG 740×580. Projection centres (λ, φ)
// and vertical units/degree in order: (40.6,49.35) 82, (25.08,59.82) 91,
// (32.48,45.5) 107. Lakes derived from this project's GEO_NE dataset.
export { charts };
export type Chart=keyof typeof charts;
const shape=(points:Point[])=>'M'+points.map(p=>p.join(',')).join(' ');
const text=(x:number,y:number,words:string,s=29,angle=0,sea=false)=>
  `<text transform="translate(${x} ${y})rotate(${angle})" font-size="${s}" ${sea?'fill="#fff0cc" stroke="#284644"':''}>${words}</text>`;

const legends={
  don:text(403,91,'Воронеж',34)+text(357,188,'Дон',31,53)+text(661,249,'Волга',28,-68)+
    text(370,515,'Азов',38)+text(148,524,'Азовское',25,-11,true)+text(153,548,'море',25,-11,true),
  baltic:text(610,212,'Петербург',33)+text(660,315,'Нева',26)+text(198,434,'Балтийское',30,9,true)+
    text(200,468,'море',30,9,true)+text(412,240,'Финский залив',26,-3),
  black:text(411,132,'Херсон',34)+text(537,122,'Днепр',27,-21)+text(573,404,'Севастополь',32)+
    text(551,286,'Крым',30)+text(419,494,'Чёрное море',36,-4,true)
};
const rose=`<g transform="translate(99 111)" stroke="#513823" stroke-width="1.25" fill="none">
  <circle r="54"/><circle r="47" stroke-width="6" stroke-dasharray="1 3"/><circle r="35"/>
  ${Array.from({length:8},(_,i)=>`<g transform="rotate(${45*i})scale(${i%2?.64:1})"><path fill="#623220" d="M-10 -10L0 -66V0Z"/><path d="M10 -10L0 -66V0Z" fill="#f6dfac"/></g>`).join('')}
  <circle r="7" fill="#ca9c57"/><text x="0" y="-70" text-anchor="middle" fill="#422712" stroke="none" font-size="24">С</text>
</g>`;
const defs=`<defs>
  <radialGradient id="hb-land"><stop stop-color="#f4dfb3"/><stop offset=".68" stop-color="#e8cb92"/><stop offset="1" stop-color="#c6965e"/></radialGradient>
  <linearGradient id="hb-brass" x1="0" x2="1" y1=".5" y2=".5"><stop stop-color="#88521b"/><stop offset=".38" stop-color="#ffdf86"/><stop offset="1" stop-color="#a75d18"/></linearGradient>
  <radialGradient id="hb-water"><stop stop-color="#567e79"/><stop offset="1" stop-color="#2e5558"/></radialGradient>
  <pattern id="hb-grid" width="74" height="58" patternUnits="userSpaceOnUse"><path d="M74 0H0V58" stroke="#553616" opacity=".46" stroke-width="1" fill="none"/></pattern>
  <clipPath id="hb-trim"><rect width="740" height="580"/></clipPath>
</defs>`;

// A brass token with a tiny rigged vessel. Upright on both charts.
const ship=`<g data-boat stroke="#412716" stroke-linejoin="round" stroke-width="2">
  <circle cy="3" r="32" fill="#21140166" stroke="none"/>
  <circle r="31" fill="url(#hb-brass)"/><circle r="25" fill="#452c20"/>
  <path d="M-19 8H18L11 16H-11Z" fill="#f1bc5d" stroke="none"/>
  <path d="M0 -19V10" stroke="#fbd797" stroke-width="2.5"/>
  <path d="M-3 -16Q-15 -10 -17 5H-3ZM3 -11L16 5H3Z" fill="#ffefc9" stroke="none"/>
</g>`;
export function chart(name:Chart){
  const {wet,main,minor,track}=charts[name];
  const south=name==='black',don=name==='don';
  const line=shape(track);
  const title={don:'От Воронежа по Дону к Азову',baltic:'От Невы через Финский залив в Балтийское море',black:'От Днепровского лимана по Чёрному морю к Севастополю'}[name];
  return `<svg class="hbench-chart" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 740 580">
    ${defs}
    <g clip-path="url(#hb-trim)">
    <rect width="740" height="580" fill="url(#hb-land)"/>
    <g fill="none" stroke="#3b6460" stroke-linejoin="round">
      <path d="${minor}" opacity=".38" stroke-width="1.15"/>
      <path d="${main}" opacity=".69" stroke-width="2"/>
      <path d="${wet}" stroke-width="9" stroke="#81633b" stroke-opacity=".25"/>
      <path d="${wet}" fill="url(#hb-water)" fill-rule="evenodd" stroke-width="2" stroke="#263f3a"/>
      <path d="${wet}" stroke="#f5d39b" stroke-width="1"/>
    </g>
    <rect width="740" height="580" fill="url(#hb-grid)"/>
    <g stroke="#52351d" stroke-width=".8" opacity=".31"><path d="M0 80L740 500M0 500L740 80M0 290H740M370 0V580M50 0L690 580M50 580L690 0"/></g>
    <g fill="none" stroke-linecap="round" stroke-linejoin="round">
      ${don?`<path d="${line}" stroke="#395453" stroke-width="10"/><path d="${line}" stroke="#fce8ad" stroke-width="3" stroke-dasharray="5 8"/>`:''}
      ${south?'<path d="M382 167L353 171L305 172L287 178" stroke="#fbdda1" stroke-width="3" stroke-dasharray="3 6"/>':''}
      ${name==='baltic'?'<path d="M605 281L588 272L566 267" stroke="#fbdda1" stroke-width="3" stroke-dasharray="3 6"/>':''}
      <path data-sailed fill="none" d="${line}" stroke="${don?'#a23917':'#ffe29e'}" stroke-width="${don?6:4}" pathLength="1000" stroke-dasharray="1000" stroke-dashoffset="1000"/>
    </g>
    <g fill="#402619" stroke="#eddbad" stroke-width="5" paint-order="stroke" text-anchor="middle" font-weight="700">
      ${legends[name]}
    </g>
    ${name==='baltic'?rose.replace('99 111','379 111'):rose}
    <rect x="10" y="10" width="720" height="560" stroke="#4a2a19" fill="none" stroke-width="6"/>
    <rect x="10" y="10" width="720" height="560" stroke="#f5dd90" fill="none" stroke-width="4" stroke-dasharray="14 14"/>
    <rect x="18" y="18" width="704" height="544" stroke="#4a2a19" fill="none" stroke-width="1"/>
    <g fill="#732c1a" stroke="#f4dcab" stroke-width="3">
      ${[track[0],track.at(-1)!,...(south?[[382,167]]:name==='baltic'?[[605,281]]:[])].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8"/>`).join('')}
    </g>
    <g data-goal transform="translate(${track[1].join(' ')})">
      <circle class="hbench-pulse" r="27" fill="#fff5b73d" stroke="#fff8c9" stroke-width="4"/>
      <circle r="15" fill="#831f09" stroke="#ffdea2" stroke-width="4"/><circle r="6" fill="#fffcdb"/>
    </g>
    <g data-pointer>
      <path fill="#22150d55" transform="translate(3 5)" d="M0 -130L9 -104V1H-9V-104Z"/>
      <path fill="url(#hb-brass)" stroke="#4c2814" stroke-width="2" d="M0 -130L9 -104V1H-9V-104Z"/>
      <path fill="#7a2916" d="M0 -124L6 -105H-6Z"/>
      <path stroke="#57361f" stroke-dasharray="1 8" stroke-width="11" d="M3 -100V-30"/>
      <path d="M0 -136V-900" stroke="#fff8d0" stroke-dasharray="8 8" stroke-width="2"/>
    </g>
    ${ship}
    </g>
  </svg>`;
}
