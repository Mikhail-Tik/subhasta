// Original drawing of a hydrostatic balance. The beam revolves about (405,138).
// Both yokes translate without turning with it. The water sits on its own lift.
const grad=(id:string,colours:string[],vertical=false)=>`<linearGradient id="g-${id}" ${vertical?'x1="0" y1="0" x2="0" y2="1"':''}>${colours.map((c,i)=>`<stop offset="${i/(colours.length-1)}" stop-color="#${c}"/>`).join('')}</linearGradient>`;
const brass='url(#g-brass)',broad='url(#g-beam)',black='url(#g-ebony)',silver='url(#g-silver)';
const ring=(x:number,y:number,rx:number,ry:number,paint=brass)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${paint}" stroke="#4f301d" stroke-width="1.4"/>`;
function post(x:number,y:number,s:number){
  return `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-17 0 Q-14 -8 -10 -11 L-10 -24 Q-20 -33 -8 -41 Q-5 -44 -5 -51 L5 -51 Q5 -44 8 -41 Q20 -33 10 -24 L10 -11 Q14 -8 17 0Z" fill="${brass}" stroke="#4b230e"/>
    ${ring(0,-50,9,4)}${ring(0,-23,13,3)}${ring(0,-10,14,3)}${ring(0,0,17,4)}</g>`;
}
function pan(id:string){
 return `<g id="g-${id}">
    <path d="M0 -9q-11 6 0 20q19 10 0 17q-14 -3 -9 -9M0 26L-113 232M0 26L113 232M0 26L4 210" stroke="#976035" stroke-width="3.7" fill="none"/>
    <path d="M0 26L-113 232M0 26L113 232M0 26L4 210" stroke="#fada99" stroke-width="1" fill="none"/>
    <path d="M-112 232Q-95 278 0 279Q95 278 112 232" fill="${brass}" stroke="#68411e"/>
    ${ring(0,232,115,23,broad)}${ring(0,230,111,19,'url(#g-pan)')}
    <g id="g-weight-${id}">${post(-19,230,1.32)}${post(22,236,.93)}</g>
    <path d="M-115 232Q0 271 115 232" stroke="#ffcd75" stroke-width="3" fill="none"/>
    <path d="M0 26L-18 252" stroke="#422b1f" stroke-width="2.2"/><path d="M0 26L-18 252" stroke="#e7be76" fill="none"/>
    ${ring(-18,252,4,4)}
    ${id==='left'?`<path d="M0 279v92" stroke="#dfd0b0" stroke-width="1.3"/>
    <g transform="translate(0 371)"><g id="g-bead"><use href="#g-metal"/></g></g>`:''}</g>`;
}
export const scales=`<svg class="ga-instrument" viewBox="0 0 810 720" role="img" aria-label="Равноплечие весы. Слева под чашкой висит галлий, справа гири. Под образцом сосуд с водой.">
  <defs>
    ${grad('brass',['362018','995423','efc16c','fff3b2','b8792e','643416','2c150c','95552c','4c2a12'])}
    ${grad('beam',['f5d487','ab682f','54351c','a56732','dfb46b','734517','241009'],true)}
    ${grad('ebony',['171216','49342a','241b1a','120f10','0b0809','23191a'])}
    ${grad('pan',['a96828','4c2d1b','be8142','f8da8a','986027'],true)}
    ${grad('glass',['92c2da','447593','9cd1dc','376175','163248','1c384e','759ab0','d4f4f5'])}
    ${grad('silver',['313341','7494b1','eef4ff','fbffff','97a8bc','1d2738','161823','5e7c9c','fff4dc','655444'],true)}
    <radialGradient id="g-hole" cx=".64" cy=".32"><stop stop-color="#05060a"/><stop offset=".72" stop-color="#303844"/><stop offset="1" stop-color="#657385"/></radialGradient>
    <radialGradient id="g-lens" cx=".5" cy=".45"><stop stop-color="#c5dcf1" stop-opacity="0"/><stop offset=".87" stop-color="#aaccef" stop-opacity=".14"/><stop offset="1" stop-color="#051120" stop-opacity=".7"/></radialGradient>
    <radialGradient id="g-vignette"><stop stop-color="#6c4527"/><stop offset=".7" stop-color="#402314"/><stop offset="1" stop-color="#23130d" stop-opacity="0"/></radialGradient>
    <clipPath id="g-cut"><circle r="157"/></clipPath>
    <g id="g-metal">
      <path d="M-34 8C-34-7-21-24-4-25C17-27 34-12 35 7C35 30-34 31-34 8Z" fill="${silver}" stroke="#d4dceb" stroke-width="1"/>
      <path d="M-30 4Q-25-16-10-18L-14-5L-25 0ZM-8-19L-10-5L-1-8L3-20Z" fill="#c0f1ff"/>
      <path d="M5-21Q19-17 26-8L21-1L4-8Z" fill="#ffdda6"/>
      <path d="M-30 9Q-11 27 28 9Q9 24-20 18Z" fill="#fffaef"/>
    </g>
  </defs>
  <ellipse cx="415" cy="362" rx="402" ry="365" fill="url(#g-vignette)" opacity=".72"/>
  <ellipse cx="399" cy="661" rx="362" ry="42" fill="#080400" opacity=".52"/>
  <g stroke="#291610" stroke-width="2">
    <path d="M35 619L101 585H717L778 619V664H35Z" fill="#28170f"/>
    <path d="M35 619L101 585H717L778 619Z" fill="#72452a"/>
    <rect x="35" y="621" width="743" height="39" rx="5" fill="${black}"/>
    <path d="M42 632H772M42 654H772" stroke="#cd904d" stroke-width="1"/>
    ${[118,687].map(x=>`<rect x="${x}" y="658" width="48" height="14" rx="5" fill="${brass}"/>`).join('')}
    ${ring(405,603,116,23,black)}${ring(405,593,103,22)}
    <path d="M319 594V576Q374 568 377 528H433Q436 568 491 576V594Q405 615 319 594Z" fill="${black}"/>
    ${ring(405,577,84,13)}${ring(405,543,46,8)}
    <rect x="378" y="129" width="54" height="415" fill="${brass}"/>
    ${[162,175,364,486,496,517,537].map(y=>ring(405,y,y>513?37:31,6)).join('')}
    ${post(405,105,1.52)}${ring(405,110,46,9)}
    <path d="M321 269Q405 330 489 269L504 303Q405 376 306 303Z" fill="#e6d6ac" stroke="#8a582a" stroke-width="5"/>
    ${Array.from({length:25},(_,i)=>`<path transform="rotate(${(i-12)*2.4},405,138)" d="M405 298v${i%4?10:23}" stroke="#4d3020" stroke-width="${i%4?1:2}"/>`).join('')}
  </g>
  <g id="g-beam" transform="translate(405 138)">
    <path d="M-264 -5L-224-9L0-41L224-9L264-5V6L0 33L-264 6ZM-189 0L-26-22V17ZM189 0L26-22V17Z" fill-rule="evenodd" fill="${broad}" stroke="#bf8c42" stroke-width="1.7"/>
    <path d="M-262 0H262" stroke="#e8ac53" stroke-width="3"/>
    <path d="M-6 0L0 186L6 0" fill="#160e09" stroke="#fed487" stroke-width="1.5"/>
    ${[-250,250].map(x=>ring(x,0,13,13)).join('')}
    ${ring(0,0,28,28,broad)}${ring(0,0,20,20,black)}${ring(0,0,11,11)}
  </g>
  <g id="g-jack">
    <path d="M145 581L188 616H122L169 581" stroke="#a97840" stroke-width="6" fill="none"/>
    ${ring(155,582,100,17,black)}
    <path d="M71 435L78 567Q155 595 232 567L239 435" fill="url(#g-glass)" fill-opacity=".19" stroke="#bfd9e1" stroke-width="2"/>
    ${ring(155,435,84,13,'#6b8ca449')}
    <path d="M74 467L78 561Q155 585 232 561L237 467" fill="#46839a" fill-opacity=".45"/>
    <ellipse cx="155" cy="467" rx="81" ry="12" fill="#86cbd35f" stroke="#b7eaff"/>
  </g>
  ${pan('left')}${pan('right')}
  <g id="g-front">
    <path d="M71 435L78 567Q155 595 232 567L239 435" fill="url(#g-glass)" fill-opacity=".17" stroke="#f3edce" stroke-width="1.4"/>
    <ellipse cx="155" cy="435" rx="84" ry="13" fill="none" stroke="#f0f8fd" stroke-width="2"/>
    <path d="M78 467Q157 491 234 467M90 450L96 556M98 452L104 520M228 446L222 555M81 568Q155 594 232 568" stroke="#defbff" opacity=".76" stroke-width="3" fill="none"/>
    <path d="M112 452L118 564" stroke="#f2ffff" stroke-width="13" opacity=".16" />
  </g>
  <g id="g-loupe" transform="translate(275,373)">
    <path d="M114 104L302 257" stroke="#34180a" stroke-width="40" stroke-linecap="round"/>
    <path d="M114 98L302 251" stroke="#b37235" stroke-width="6" stroke-linecap="round"/>
    ${ring(0,0,177,177,broad)}${ring(0,0,164,164,black)}
    <g clip-path="url(#g-cut)">
      <rect x="-160" y="-160" width="320" height="320" fill="#150e0b"/>
      <g id="g-major"><use href="#g-metal"/></g>
      <g id="g-specks">${[[-92,-47,1.2],[0,-94,.97],[98,-42,.98],[-72,72,.92],[64,75,1.15]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})"><use href="#g-metal"/></g>`).join('')}</g>
      <g id="g-pores">${[[51,-8,29],[-44,-37,24],[-10,39,16],[76,30,10],[-79,9,11],[10,-41,9]].map(([x,y,r])=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g-hole)" stroke="#d1e3f1" stroke-width="2"/>`).join('')}</g>
      <circle r="157" fill="url(#g-lens)"/>
      <path d="M-131-53Q-108-120-34-137" stroke="#fff8d3" stroke-width="8" fill="none" opacity=".7"/>
    </g>
  </g>
</svg>
`;
