// Hand-drawn scene compositions share small printmaking primitives. Geometry is
// illustrative; the neighbouring plan carries the geographic evidence.
const FieldGround = (() => {
  const ink = '#403c2e', pale = '#eadab6', umber = '#805b3d';
  const slate = '#526b69', blue = '#78918c', red = '#a55d45';
  const moss = '#727657', gold = '#c3975c', clay = '#b18860';
  const svg = (tag, attrs, body = '') => '<' + tag + ' ' + Object.entries(attrs)
    .map(([k, v]) => k + '="' + v + '"').join(' ') + '>' + body + '</' + tag + '>';
  const group = (transform, content, more = {}) => svg('g', {transform,...more}, content);
  const paths = (d, fill = 'none', stroke = ink, width = 1.25, more = {}) =>
    svg('path', {d,fill,stroke,'stroke-width':width,'stroke-linejoin':'round','stroke-linecap':'round',...more});
  const oval = (x,y,rx,ry,color,stroke='none') =>
    svg('ellipse',{cx:x,cy:y,rx,ry,fill:color,stroke,'stroke-width':1.1});
  const rect = (x,y,w,h,color,more={}) => svg('rect',{x,y,width:w,height:h,fill:color,...more});
  const shape = (points,color,stroke=ink,w=1) => paths('M'+points.map(p=>p.join(' ')).join(' L')+' Z',color,stroke,w);
  const stroke = (points,color=ink,w=1,more={})=>paths('M'+points.map(p=>p.join(' ')).join(' L'),'none',color,w,more);
  const hatch = (d,color,pattern='ground-cut') => paths(d,color) + paths(d,'url(#'+pattern+')','none');
  const repeat = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const escape = text => String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');

  function random(seed) {
    let state=2166136261;
    for (const ch of seed) state=Math.imul(state^ch.charCodeAt(0),16777619);
    return () => { state^=state<<13; state^=state>>>17; state^=state<<5; return (state>>>0)/4294967296; };
  }
  function definitions() {
    return '<defs><linearGradient id="ground-sky" x2=".18" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#b7c4b8"/><stop offset=".65" stop-color="#e7dcc0"/><stop offset="1" stop-color="#ebd6a8"/></linearGradient>' +
      '<linearGradient id="ground-shade" x2="0" y2="1"><stop stop-color="#3d4638" stop-opacity="0"/><stop offset="1" stop-color="#3d392c" stop-opacity=".24"/></linearGradient>' +
      '<pattern id="ground-cut" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M-2 9L5 2 M5 11L12 4" fill="none" stroke="#443c2c" stroke-width=".7" opacity=".43"/></pattern>' +
      '<pattern id="ground-warp" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M1 0v6 M4 0v6 M0 2h7" fill="none" stroke="#544531" stroke-width=".6" opacity=".6"/></pattern>' +
      '<filter id="ground-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".57" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>' +
      '</defs>';
  }
  function bank(r,y,rough,fill,base=380) {
    const pts=[[-8,y]];
    for(let x=5;x<=923;x+=11) pts.push([x,+(y+rough*(.65*Math.sin(x/75)+.48*Math.sin(x/41+.8)+.37*r())).toFixed(1)]);
    return shape([...pts,[923,base],[-8,base]],fill,'none')+stroke(pts,'#616052',1.1);
  }
  function cloud(x,y,s,r) {
    let cloud='';
    for(let i=0;i<18;i++){
      const t=i/17,w=74*Math.sin(Math.PI*t)**.5,off=12*Math.sin(t*5);
      const a=-w+off+r()*5,b=w+off-r()*7;
      cloud+=paths('M'+a+' '+(i*1.25)+'Q'+(a+(b-a)*.18)+' '+(i*.95+3)+' '+(a+(b-a)*.39)+' '+(i*1.1+1)+'T'+b+' '+(i*1.18),'none','#929d90',.7,{opacity:(.22+.3*Math.sin(Math.PI*t))});
    }
    return group('translate('+x+' '+y+') scale('+s+')',cloud);
  }
  function sky(r,mode='plain') {
    let out=rect(0,0,900,360,'url(#ground-sky)');
    out+=repeat(15,()=> {
      const x=Math.round(r()*940)-30,y=15+r()*99,w=24+r()*123;
      return paths('M'+x+' '+y+'q'+w*.4+' -5 '+w+' -2','none','#acada0',.75,{opacity:.75});
    });
    out+=cloud(172,31,.86,r)+cloud(288,45,.52,r)+cloud(740,53,.78,r)+cloud(773,42,.5,r);
    if(mode==='dry') out+=oval(657,72,19,19,'#efe3c2','#c8b79b');
    return out;
  }
  function hill(r,x,y,w,h,color) {
    const d='M'+x+' '+y+'q'+w*.12+' '+(-h*.23)+' '+w*.24+' '+(-h*.49)+'q'+w*.10+' '+(-h*.18)+' '+w*.23+' '+(-h*.43)+'q'+w*.06+' '+(-h*.17)+' '+w*.14+' '+h*.04+'q'+w*.22+' '+h*.75+' '+w*.39+' '+h*.88+'Z';
    let out=paths(d,color,'#857f68',1);
    const clip='ridge-'+Math.abs(Math.round(x))+'-'+Math.round(y);
    out+=svg('defs',{},svg('clipPath',{id:clip},paths(d,'white','none')));
    out+=svg('g',{'clip-path':'url(#'+clip+')'},repeat(70,i=>{
      const px=x+r()*w,py=y-r()*h*.85,l=8+r()*w*.12;
      return paths('M'+px+' '+py+'q'+(-l*.4)+' '+(l*.11)+' '+(-l)+' '+(l*.35),'none','#837d64',.7,{opacity:.6});
    }));
    return out;
  }
  function flecks(r,top,count,color='#75694e',span=900) {
    return repeat(count,()=>{ const x=+(r()*span).toFixed(1),y=+(top+r()*(365-top)).toFixed(1),l=(1+r()*8)*(y/top);
      return paths('M'+x+' '+y+'q'+l*.4+' -1 '+l+' -1.5','none',color,.8,{opacity:.65}); });
  }
  function grass(r,x,y,scale=1) {
    return group('translate('+x+' '+y+') scale('+scale+')',repeat(7,i=>{
      const a=-14+i*4+r()*2,h=6+r()*16;
      return paths('M0 0Q'+a*.32+' '+(-h*.66)+' '+a+' '+(-h),'none',i%2?ink:moss,.85);
    }));
  }
  function grasses(r,y,count) {
    return repeat(count,()=>{const yy=y+r()*(363-y);return grass(r,r()*900,yy,.35+(yy-y)/(363-y)*.6);});
  }
  function sea(r,y,deep='#839b94',base=360) {
    let out=rect(0,y,900,base-y,deep);
    out+=stroke([[0,y],[900,y]],'#5b746e',1.4);
    out+=repeat(190,()=>{const yy=y+r()*(base-y),x=r()*920-10,l=(5+30*r())*(.35+(yy-y)/(base-y));
      return paths('M'+x+' '+yy+'q'+l*.45+' -1.7 '+l+' 0','none',r()<.57?'#e7dfc3':'#536e69',.83);});
    return out;
  }
  function ashlar(r,x,y,w,h,base=clay) {
    let out=rect(x,y,w,h,base,{stroke:ink,'stroke-width':1.5});
    const courses=Math.max(3,Math.round(h/10));
    for(let row=0;row<courses;row++){
      const yy=y+row*h/courses;
      out+=stroke([[x,yy+.8],[x+w,yy+1.2]],'#e1cda5',.8);
      out+=stroke([[x,yy],[x+w,yy+.5]],'#6f6049',.82);
      let xx=x;
      while(xx<x+w-2) {
        const ww=Math.min(w+x-xx,(xx===x && row%2?9:18)+r()*12),rh=h/courses;
        if(r()<.54) out+=rect(xx+1,yy+1,Math.max(0,ww-2),Math.max(1,rh-2),r()<.6?'#655a49':'#e7d4ab',{opacity:.08+r()*.14});
        if(r()<.6) out+=paths('M'+(xx+2)+' '+(yy+rh-2)+'l'+Math.max(1,ww*.3)+' -.7','none','#76664e',.7,{opacity:.63});
        xx+=ww;
        if(xx<x+w-1) out+=stroke([[xx,yy+1],[xx-.7,yy+rh-1]],'#716047',.8);
      }
    }
    return out;
  }
  function turret(r,x,base,w,h,color) {
    const top=base-h; let out=ashlar(r,x,top,w,h,color);
    out+=shape([[x+w,top],[x+w+13,top+6],[x+w+13,base],[x+w,base]],'#8a785a');
    for(let a=0;a<w-3;a+=12) out+=rect(x+a,top-8,7,9,color,{stroke:ink,'stroke-width':1});
    return out+rect(x+w*.52,top+h*.28,2.5,h*.16,ink)+stroke([[x+2,top+4],[x+w-2,top+4]],pale,2);
  }
  function dome(x,y,s,color=slate) {
    return group('translate('+x+' '+y+') scale('+s+')',
      paths('M-47 1Q-46 -24 -20 -37Q-7 -42 0 -48Q7 -42 20 -37Q46 -24 47 1Z',color)+
      paths('M-28 0Q-25 -28 0 -47M-12 0Q-12 -26 0 -47M18 0Q17 -29 0 -47','none','#c7c2a3',1)+
      paths('M-48 1H48V7H-48Z',gold)+paths('M0 -48v-8','none',ink,1.2));
  }
  function person(x,y,s,robe=red,pose='stand',flip=1) {
    const soldier=pose==='soldier', carrying=pose==='load', seated=pose==='sit';
    const body=seated?'M-6 -38Q0 -44 6 -37L8 -20L20 -13L17 -5L4 -13L-8 -16Z':'M-5 -38Q1 -43 6 -37L7 -26L12 -12Q4 -8 -10 -13L-7 -26Z';
    let out=oval(1,1,seated?19:11,2,'#534e36');
    out+=paths(seated?'M6 -15l11 3 3 10 5 1 M1 -17l6 9 -1 7 -5 1':'M-4 -14l-2 12 -4 2 M4 -13l3 12 5 1','none',ink,2.8);
    out+=hatch(body,robe)+paths('M-6 -36Q-1 -34 5 -36L7 -30L-5 -26Z',robe,ink,.7)+paths('M-4 -40l1 -6 6 1 -1 7Z','#b38a64')+
      paths('M-5 -49Q-3 -57 3 -55Q7 -54 6 -49L8 -47L6 -46Q6 -41 2 -41Q-3 -42 -4 -46Z','#c29c75');
    out+=soldier?paths('M-7 -48q2 -11 8 -11l2 2q4 3 4 9Z','#757c6d') : paths('M-6 -49Q-5 -57 1 -56Q7 -56 7 -51L1 -52L-3 -46Z','#554a38');
    out+=paths(carrying?'M5 -36l8 9 7 -7 M-3 -35l-7 10 6 7':seated?'M5 -34l9 7 10 -1': 'M5 -35l7 12 9 -2','none',ink,2.5);
    out+=paths('M-5 -29l-1 11 M1 -29l5 13','none','#655844',.8);
    if(soldier) out+=paths('M10 -32q9 -3 14 3l-1 14 -6 8 -6 -7Z','#8a6045')+paths('M16 -31v19','none',pale,1.4);
    if(!seated) out+=paths('M-6 -24L7 -26M-3 -23l1 8','none','#4a4b3b',1.1);
    if(carrying) out+=paths('M10 -39l11 -4 5 8 -12 4Z',gold);
    return group('translate('+x+' '+y+') scale('+(s*flip)+' '+s+')',out);
  }
  function horse(x,y,s,color='#927553') {
    return group('translate('+x+' '+y+') scale('+s+')',
      oval(-5,-1,39,3,'#726f53')+
      paths('M-35 -27Q-39 -44 -12 -42L8 -40Q16 -44 19 -55L20 -64L25 -61L29 -65L30 -59L40 -49L37 -44L25 -45L17 -27L14 -23L10 -3L6 -1L7 -24L-6 -23L-10 -4L-15 -2L-13 -24L-25 -26L-33 -9L-37 -8L-30 -29Z',color)+
      paths('M-33 -37Q-43 -35 -45 -15L-41 -19Q-38 -24 -34 -23 M20 -56q-8 9 -7 15','none',ink,3)+
      paths('M-19 -40l1 15 16 1 3 -15Z',red)+paths('M23 -56l12 10 -16 9','none',pale,1.2));
  }
  function ship(x,y,s,sail=false) {
    let out=paths('M-64 -23Q-59 -15 -50 -16L41 -13Q58 -14 66 -30Q63 -7 46 -1Q-9 11 -47 -3Q-60 -8 -64 -23Z','#7d5c3d');
    out+=paths('M-54 -13Q2 1 53 -10M-43 -6Q0 4 40 -4','none','#d2b282',1.5);
    out+=paths('M-2 -7L-3 -95M-47 -12L-3 -92L49 -11','none',ink,1.7);
    if(sail) out+=paths('M-30 -79Q-9 -72 19 -79Q15 -57 27 -34Q-2 -29 -32 -37Q-24 -55 -30 -79Z','#d3be91')+
      paths('M-15 -76Q-7 -55 -15 -35M1 -75Q2 -52 3 -33M14 -76Q9 -56 17 -34','none','#9f785a',2.5);
    out+=repeat(7,i=>paths('M'+(-43+14*i)+' -13l-17 20','none','#554a36',1.4));
    return group('translate('+x+' '+y+') scale('+s+')',out);
  }
  function timber(r,x,y,s,roof='#777b57',turf=false) {
    let out=shape([[-67,-35],[-38,-74],[13,-58],[13,0],[-64,-3]],'#ab9872')+
      shape([[13,-58],[77,-45],[74,-1],[13,0]],'#95846a');
    out+=repeat(17,i=>{const px=-60+i*8;return stroke([[px,px<10?-31:-43],[px-1,-4]],'#6b5c45',1)});
    out+=hatch('M-76 -34L-39 -80L70 -65L89 -41L13 -41L-39 -70L-66 -32Z',roof);
    if(!turf) out+=repeat(16,i=>paths('M'+(-31+i*6)+' '+(-74+i*.8)+'l18 22','none','#746954',.85));
    if(turf) out+=repeat(35,()=>{const xx=r()*100-32;return paths('M'+xx+' '+(-71+(xx+32)*.13+r()*8)+'l3 -5','none','#71794f',1.1);});
    out+=paths('M-55 -3v-22q8 -10 16 0v23Z','#3d4134')+paths('M12 -42v41 M-67 -32v30','none',ink,2.5);
    return group('translate('+x+' '+y+') scale('+s+')',out);
  }
  function sheet(x,y,s,folded=false) {
    const base=folded?'M-32 -16L25 -22L39 9L-20 19Z':'M-55 -23Q-30 -34 -13 -27L55 -19L45 23Q24 19 2 24L-59 13Q-51 -3 -55 -23Z';
    let out=hatch(base,'#d8bd83','ground-warp');
    if(folded) out+=paths('M-17 -18L-6 16M-32 -6L33 -11 M-6 -8q-9 -9 -11 -4q-3 6 11 4q10 -11 12 -6q2 4 -12 6','none',umber,1.8);
    else out+=repeat(6,i=>paths('M-38 '+(-15+i*5)+'q16 1 28 0t36 1','none',umber,1,{ 'stroke-dasharray':'4 3 8 2 1 3'}));
    return group('translate('+x+' '+y+') scale('+s+')',out);
  }
  function roll(x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',paths('M-29 -8L24 -12Q32 -11 33 -4Q34 4 28 5L-27 10Z','#d2ac71')+
      oval(-27,1,6,9,'#c59962',ink)+paths('M-28 6q-4 -2 -2 -7q1 -3 4 -2q3 4 0 6','none',umber,1)+paths('M1 -10l5 16M6 -10l5 15','none',umber,1.4));
  }
  function rock(r,x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',hatch('M-20 0L-15 -9L-2 -17L12 -12L21 -2L14 2Z','#a7a085')+paths('M-2 -16l-4 12 19 4','none','#6a6a54',1));
  }
  function frame(r,terrain='dry'){
    const warm=terrain==='dry';
    return sky(r,warm?'dry':'plain')+hill(r,-120,193,420,60,warm?'#c8bb9a':'#9aa896')+
      hill(r,180,195,530,warm?86:36,warm?'#b3a786':'#9aa998')+hill(r,594,192,370,62,warm?'#c2b697':'#a2b2a0')+
      bank(r,184,8,warm?'#c4b38b':'#a3a784')+bank(r,231,12,warm?'#b89b73':'#969778')+
      flecks(r,215,155,warm?'#8b775b':'#68765b');
  }
  function shoreline(r) {
    return sky(r)+sea(r,144)+paths('M0 188Q130 163 223 199Q300 201 358 240Q412 254 560 261Q652 266 900 323V360H0Z','#a29f7d')+
      paths('M0 190Q130 164 222 201T361 243Q417 255 553 264T900 326','none','#e3d7b4',3)+grasses(r,305,36);
  }
  function cross(x,y,s){
    return group('translate('+x+' '+y+') scale('+s+')',paths('M-5 0L-4 -51H-16V-58H-4V-70H4V-58H16V-51H4L6 0Z','#a09c80'));
  }
  function jar(x,y,s,color=clay) {
    return group('translate('+x+' '+y+') scale('+s+')',hatch('M-7 -30H7L5 -25Q19 -13 13 -4Q7 2 -6 0Q-20 -5 -15 -15Q-12 -22 -5 -25Z',color)+oval(0,-30,7,2.2,ink));
  }
  function interior(r,tone='#9f8462',floor='#b9a17b') {
    return rect(0,0,900,360,tone)+shape([[0,0],[240,46],[240,220],[0,310]],'#8c785d')+
      shape([[900,0],[693,46],[693,220],[900,310]],'#bca785')+
      shape([[0,309],[240,219],[693,219],[900,309],[900,360],[0,360]],floor)+
      repeat(5,i=>stroke([[240+i*95,220],[40+i*199,360]],'#928165',.85))+
      stroke([[0,308],[240,219],[693,219],[900,308]],'#76674f',1.2)+flecks(r,278,80);
  }
  function pile(x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',roll(-24,-2,.78)+roll(15,-5,.85)+roll(-9,-15,.82)+sheet(29,3,.45,true));
  }
  function gate(r,x,y,s) {
    let out=ashlar(r,-43,-58,86,58,'#b7a684')+paths('M-16 0v-23q0 -12 16 -20q16 8 16 20V0Z','#47493c');
    out+=paths('M-22 0v-24q0 -17 22 -26q22 10 22 26V0','none','#ddcc9f',4);
    out+=turret(r,-66,0,25,76,'#ad9c78')+turret(r,42,0,24,74,'#c2ad84');
    return group('translate('+x+' '+y+') scale('+s+')',out);
  }
  function city(r,y,count,color='#c6b38d') {
    let x=-15, out='';
    for(let i=0;i<count;i++) {
      const w=18+r()*42,h=11+r()*29,yy=y+r()*13;
      out+=rect(x,yy-h,w,h,color,{stroke:'#948468','stroke-width':.8});
      out+=paths('M'+(x-1)+' '+(yy-h)+'h'+(w+2),'none','#e0cda6',2);
      if(i%2===0) out+=rect(x+w*.6,yy-h+6,3,5,'#89846a');
      x+=w*.88;
    }
    return out;
  }
  function palms(r,x,y,s) {
    let tree=paths('M-3 0Q6 -36 4 -67L7 -69Q12 -27 3 0Z','#74684c');
    tree+=repeat(11,i=>{const angle=(-155+i*27)*Math.PI/180,dx=Math.cos(angle)*32,dy=Math.sin(angle)*16;
      return paths('M6 -67q'+(dx*.55)+' '+(dy-15)+' '+dx+' '+dy+'q'+(-dx*.4)+' '+(-dy*.65)+' '+(-dx)+' '+(-dy)+'Z','#7d8057','#535e42',.7);});
    return group('translate('+x+' '+y+') scale('+s+')',tree);
  }
  function seating(r,x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',shape([[-65,-16],[42,-22],[66,-13],[-45,-6]],'#c9b79b')+
      shape([[-45,-6],[66,-13],[66,0],[-43,8]],'#978369')+shape([[-65,-16],[-45,-6],[-43,8],[-66,-3]],'#80735e'));
  }
  function jerusalem(r,id){
    let out=frame(r)+city(r,183,30);
    if(id==='citadel'){
      out+=ashlar(r,38,158,341,73,'#bca682')+ashlar(r,607,159,293,73,'#bca682')+
        turret(r,116,228,128,158,'#baa381')+gate(r,487,237,1.45)+peopleAtGate();
    } else if(id==='sepulchre'){
      out+=ashlar(r,221,129,400,113,'#c0aa86')+dome(385,127,1.85,'#8b9381')+
        paths('M300 238v-28q0 -27 24 -36q24 9 24 36v28Z','#4b4938')+
        paths('M515 241v-29q0 -27 20 -34q21 9 21 34v28Z','#58513d')+
        person(317,259,.82,slate)+person(369,265,.91,red)+person(585,291,1.12,'#9a8161');
    } else {
      out+=shape([[85,242],[346,180],[867,184],[792,239]],'#d2c4a3')+
        shape([[235,184],[293,151],[455,151],[499,182],[499,204],[234,203]],'#c7ad82')+
        rect(293,133,155,32,'#b49e72')+dome(370,131,1.55,'#b39460')+
        repeat(13,i=>paths('M'+(252+i*18)+' 196v-11q4 -7 8 0v10','none','#5e6657',2))+
        ashlar(r,40,239,624,37,'#bfaf91')+person(195,295,1.05,'#907454')+person(505,283,.84,slate);
    }
    out+=rock(r,70,327,1.2)+grasses(r,312,17); return out;
  }
  function peopleAtGate() {
    return person(507,245,.54,slate)+person(478,247,.6,'#906a48','soldier')+
      person(419,263,.8,'#78806a')+person(352,295,1.24,red)+person(322,293,.88,slate,'stand',-1);
  }
  function shoreTown(r) {
    return sky(r,'dry')+sea(r,140,'#8da6a1')+
      paths('M0 178Q102 157 197 171T389 207Q459 223 557 233T900 267V361H0Z','#c8b895')+
      city(r,178,10)+paths('M0 246Q180 203 326 233T620 259Q738 262 900 288V361H0Z','#baa17b')+
      flecks(r,273,110);
  }
  function ascalon(r,id) {
    if(id==='rampart') return shoreTown(r)+ashlar(r,0,169,503,85,'#ad9573')+
      turret(r,176,256,103,124,'#b09a78')+ashlar(r,406,204,243,64,'#bda581')+
      rock(r,538,287,1.25)+rock(r,581,277,.8)+person(342,280,1.04,slate)+person(380,280,.99,red)+grasses(r,310,20);
    let out=interior(r,'#bb9f77','#beac88')+
      paths('M582 219V108q0 -32 35 -48q35 16 35 48v111Z','#ebdbb7')+
      seating(r,343,229,.85);
    if(id==='people') return out+person(345,235,.96,slate,'sit')+person(438,255,1.25,red,'load',-1)+
      person(519,255,1.08,'#7a825f')+jar(295,259,.9)+jar(672,257,.66);
    return out+person(365,237,.93,'#7c8168','sit')+person(479,248,1.02,'#9c674f','load',-1)+
      shape([[77,289],[338,253],[571,296],[290,346]],'#ab8661')+pile(291,283,1.7)+roll(411,293,1.35)+sheet(230,307,.8);
  }
  function acre(r,id) {
    if(id==='harbour') return shoreTown(r)+ship(669,198,.84,true)+ship(784,179,.34)+
      paths('M0 232L326 226L572 288L489 312L0 272Z','#ba9c78')+
      repeat(14,i=>stroke([[i*37,232+Math.max(0,i-8)*7],[i*37-9,269+Math.max(0,i-8)*6]],'#836e52',.9))+
      jar(323,249,.68)+jar(340,252,.83)+person(294,255,.9,slate,'load');
    if(id==='home') return shoreTown(r)+ashlar(r,52,129,250,119,'#c2ac85')+
      paths('M133 248v-67q2 -14 18 -18q18 6 18 19v66Z','#554f3b')+
      person(193,257,.95,red)+person(245,266,1.02,slate,'stand',-1)+jar(99,261,.9)+ship(647,171,.35,true)+palms(r,393,250,.67);
    let out=sky(r,'dry')+bank(r,214,4,'#c9b28d')+ashlar(r,91,83,665,150,'#c4b08b');
    out+=repeat(5,i=>paths('M'+(132+i*118)+' 230v-64q0 -36 36 -47q37 14 37 47v64Z','#756f52'));
    return out+seating(r,298,249,1.03)+person(284,251,.94,'#81815f','sit')+
      person(431,260,1.16,red,'load',-1)+jar(492,268,.89)+jar(516,277,1.04)+
      sheet(329,240,.35)+rect(348,224,13,11,'#413e32',{stroke:gold,'stroke-width':1.9})+flecks(r,285,73);
  }
  function hattin(r,id) {
    if(id==='tiberias') return sky(r,'dry')+hill(r,-80,165,545,94,'#b8ad8c')+
      hill(r,312,167,676,98,'#a6a586')+sea(r,170,'#8ca3a1')+
      paths('M0 185Q250 160 362 211Q442 241 651 270Q726 291 900 299V360H0Z','#b4a07b')+
      city(r,201,9)+gate(r,198,218,.62)+person(314,255,.86,'#747d64','soldier')+grasses(r,300,39);
    let out=sky(r,'dry')+hill(r,-90,185,540,72,'#c8b997')+
      paths('M0 203Q113 191 213 164Q283 147 337 111Q348 98 369 96L391 109Q410 128 431 136Q491 150 527 131Q554 115 578 93Q592 77 612 80Q634 92 648 108Q688 137 776 170Q828 185 900 189V241H0Z','#a6a17d','#79795e',1.6)+
      repeat(14,i=>paths('M'+(337+i*3)+' '+(115+i*.7)+'q-22 18 -54 24','none','#7d7e61',.75))+
      bank(r,191,8,'#b8ab86')+bank(r,224,10,'#b79b71')+flecks(r,215,140);
    if(id==='pool') out+=paths('M177 282Q255 242 385 257Q428 264 469 280Q373 296 267 299Q207 297 177 282Z','#a08d69')+
      paths('M204 280Q305 255 422 279Q316 294 231 287','none','#dac29b',2)+rock(r,448,289,.96);
    if(id==='springs') out+=paths('M558 222Q485 236 503 251Q533 269 455 284Q398 296 405 310Q445 342 315 360H487Q566 335 512 310Q492 296 568 279Q608 270 561 253Q536 243 582 232Z','#819998','#78836d',1.2)+grasses(r,280,24);
    out+=person(259,277,.91,'#7e826b','soldier')+person(299,284,1.01,'#8a6e55','soldier',-1)+horse(359,278,.76);
    if(id==='horns')out+=person(464,306,1.38,'#9a7051','soldier')+horse(543,307,1.06,'#968264');
    return out+grasses(r,307,32);
  }
  function dunhuang(r,id){
    if(id==='tower'){
      let out=frame(r)+hatch('M0 210Q118 195 208 184L345 176L345 188Q160 213 0 225Z','#ae9069');
      out+=hatch('M341 223L350 142L361 139L364 118L380 117L383 102L405 103L410 109L430 107L431 121L447 123L456 219Z','#a78a61');
      out+=paths('M341 220l19 -58 3 -32m9 70l12 -83m14 -7l-2 29m12 -8l13 61','none','#7a6c50',1.4)+
        repeat(10,i=>paths('M'+(350+i*.6)+' '+(160+i*5)+'q42 -3 96 1','none','#c6ac7e',1));
      return out+rock(r,281,251,.86)+grasses(r,315,24);
    }
    let out=rect(0,0,900,360,'#bfab85')+hill(r,93,148,660,67,'#b6aa8f')+
      hatch('M0 0H138L313 157L309 235L0 320Z','#ac916b')+
      hatch('M900 0H764L589 147V231L900 329Z','#b69b74')+
      shape([[0,322],[308,230],[589,225],[900,329],[900,360],[0,360]],'#c8b18d')+
      flecks(r,229,150);
    if(id==='room') out+=repeat(11,i=>group('rotate(-9 '+(380+i*8)+' 267)',hatch('M'+(366+i*8)+' 233l7 -1 3 64 -7 1Z',i%3===0?'#947557':'#bb996b')))+
      paths('M362 255l99 -8M367 284l97 -7','none','#554c37',2);
    else out+=sheet(416,268,1.1,true)+sheet(517,283,.98)+pile(347,280,.55);
    return out;
  }
  function fresco(r,id){
    let out=interior(r,'#b59e77','#bbad8c');
    const section='M245 96L261 83L286 91L312 72L337 87L352 81L386 100L417 93L438 109L462 98L499 101L520 87L558 96L583 79L606 91L639 77L654 90L687 82V204H245Z';
    out+=hatch(section,'#747f83');
    if(id==='south') {
      out+=group('translate(340 184) scale(.73)',paths('M-55 -30Q-47 -65 6 -61Q26 -58 28 -48Q43 -51 50 -39L58 -45Q65 -42 63 -32L59 -11Q55 -3 48 -7L44 -14Q49 -9 52 -14L51 -30L40 -32L34 -22L29 0H20L19 -21L-17 -19L-19 1H-29L-31 -23L-42 -19L-43 0H-53Z','#d1c7ac')+person(0,-56,.5,red,'sit'))+
        horse(460,181,.76,'#b7a27a')+person(469,152,.6,'#be8c60','sit')+horse(588,186,.66)+person(585,160,.53,'#8f5f53','sit');
    } else {
      out+=repeat(7,i=>person(279+i*57,187+(i%2)*5,.78+(i%3)*.04,[red,gold,'#b5afa0'][i%3],i%2?'load':'stand',i>3?-1:1));
    }
    out+=paths('M353 88l9 24 -8 14 5 29M536 108l-8 24 11 17M627 146l-12 13 5 21','none','#baa680',1.5)+shape([[243,202],[687,202],[703,210],[232,210]],'#b29c78')+shape([[232,210],[703,210],[702,220],[232,220]],'#9c8567');
    if(id==='door')out+=hatch('M0 0H161V360H0Z','#706347')+hatch('M746 0H900V360H746Z','#8e7759')+person(678,310,1.42,'#756d56','stand',-1);
    return out;
  }
  function mogao(r,id){
    if(id==='corridor') return interior(r,'#a08b69','#ac9471')+
      shape([[214,0],[388,46],[385,225],[213,308]],'#a38d6a')+
      paths('M259 257V117l79 -28v139Z','#454738')+
      paths('M585 218V88l53 8v124Z','#d8c49f')+person(389,269,1.01,'#8f7656');
    if(id==='library') return interior(r,'#9c825e','#ad9573')+
      repeat(6,i=>pile(219+i*85,242+(i%2)*11,.84))+
      shape([[34,321],[484,264],[772,317],[530,360],[114,361]],'#8d7355')+
      sheet(462,296,1.64)+roll(349,305,1.28);
    let out=interior(r,'#ac9270','#b9a27d')+hatch('M311 54Q455 11 587 55V196H311Z','#a37c5e');
    out+=oval(452,108,53,66,'#b69e70','#80745a')+oval(452,105,43,52,'#a89569','#7b7055')+
      paths('M437 163Q420 166 406 178Q404 187 428 188H479Q499 187 497 179Q492 170 471 162Q465 154 466 132Q465 119 454 118Q439 117 437 132Z','#80765b')+
      oval(452,107,12,16,'#9e8d67',ink)+oval(452,93,9,6,'#716950')+
      paths('M439 136q5 17 20 24m-26 14q19 9 40 4m-18 -56l-12 28','none','#c6b188',1.8)+
      seating(r,455,211,1.77);
    return out;
  }
  function island(r) {
    let out=sky(r)+sea(r,130,'#98aca3');
    out+=paths('M0 177Q108 166 186 172T330 182Q482 171 672 192Q720 199 900 207V360H0Z','#a4a588')+
      paths('M0 216Q77 205 180 210T347 210Q452 215 574 235T900 259V360H0Z','#989979')+
      flecks(r,210,138,'#6b745d')+grasses(r,279,55);
    return out;
  }
  function cutaway(r,x,y,s,object) {
    const paper='M-92 -80L92 -77L96 79L-95 81Z';
    return group('translate('+x+' '+y+') rotate(-3) scale('+s+')',
      paths('M-88 -75L97 -72L99 83L-90 85Z','#847961','none',1,{opacity:.4})+paths(paper,'#e6d8b8','#8a7b5e',1.1)+
      shape([[-84,-72],[84,-69],[86,67],[-84,70]],'#ddd0ac','none')+object);
  }
  function lindisfarne(r,id) {
    let out=island(r);
    if(id==='community') return out+timber(r,324,219,.97,'#97866b')+timber(r,208,218,.53,'#92866b')+
      cross(410,233,.65)+person(470,260,1.04,'#72674f')+person(513,254,.87,'#8a7759')+ship(725,150,.42);
    if(id==='stone') {
      const slab=hatch('M-47 55L-46 -25Q-22 -66 0 -67Q28 -64 46 -27L49 57Z','#a5906e')+
        repeat(4,i=>group('translate('+(-34+i*21)+' '+(24-i%2*4)+') scale(.36)',person(0,0,1,'#8c795c','soldier')))+
        paths('M-38 29H42M-36 34H39M-23 -29l17 -13m-9 18l12 -11','none','#71654e',1.1);
      return out+cross(247,229,.43)+timber(r,343,215,.67,'#92856c')+cutaway(r,615,176,1.64,slab);
    }
    if(id==='trenches') return out+
      shape([[143,279],[289,231],[404,243],[278,302]],'#736c54')+
      shape([[143,279],[289,231],[292,243],[159,285]],'#5a5949')+
      shape([[439,282],[548,248],[641,261],[543,304]],'#716a52')+
      repeat(4,i=>stroke([[162+i*37,277-i*11],[285+i*22,290-i*10]],'#ada78a',1));
    return out+paths('M0 232Q126 236 243 205Q364 168 493 170Q537 182 608 179Q661 180 737 213Q779 245 900 267V360H0Z','#929474')+
      paths('M7 264Q159 252 286 210T533 194Q628 188 706 222','none','#71775c',2)+grasses(r,262,100)+rock(r,374,307,1.34);
  }
  function birka(r,id) {
    const shore=sky(r)+hill(r,-50,158,422,42,'#9eae96')+hill(r,330,166,622,53,'#abb69d')+sea(r,157);
    if(id==='harbour'){
      const dragon=paths('M-9 60L-8 16Q-29 11 -28 -8Q-26 -26 -34 -34Q-18 -34 -12 -24Q-4 -31 5 -31L15 -45L21 -29Q37 -23 42 -12L35 -9L31 -2L20 -5L11 -8Q6 -3 9 5Q15 14 7 19L2 62Z','#a39169',ink,2)+
        oval(18,-22,2.3,2.2,ink)+paths('M-19 -16q15 -6 24 9M-16 -6q8 1 10 9M-5 16l-1 42','none',umber,1.7);
      return shore+paths('M0 209Q151 197 280 239T508 310Q615 328 695 360H0Z','#9b9776')+
        ship(375,211,.76,true)+timber(r,108,204,.65)+person(202,234,.8,'#8b7156')+cutaway(r,684,172,1.35,dragon);
    }
    let out=frame(r,'green')+timber(r,192,213,.66)+timber(r,286,207,.53)+grasses(r,302,39);
    if(id==='hem') return out+paths('M0 274Q37 213 109 222Q175 221 223 258Q251 235 295 236Q365 227 403 264Q449 229 496 238Q561 239 606 274Q664 229 708 244Q761 244 813 282L900 298V360H0Z','#8e946d')+
      grasses(r,281,75)+rock(r,291,304,.92);
    if(id==='ring'){
      const silver=paths('M-29 -30C-67 -7 -45 43 0 41C44 39 61 7 42 -22C35 -32 25 -37 16 -38L12 -28C37 -21 43 3 28 19C11 37 -17 35 -28 15C-34 3 -32 -9 -23 -16Z','#adb2a2',ink,2.3)+
        paths('M-30 -24C-62 3 -39 37 -8 38M18 -33Q54 -21 45 10','none','#e5debd',2.6);
      return out+cutaway(r,622,177,1.41,silver);
    }
    const coins=repeat(5,i=>group('translate('+[-44,-12,27,42,-21][i]+' '+[-13,-28,-14,21,20][i]+')',
      oval(0,0,18,15,'#b9b7a1',ink)+oval(0,0,14,11,'none','#777f6c')+
      (i===4?'':repeat(3,j=>paths('M-9 '+(-4+4*j)+'q6 -2 15 0','none','#6f7768',.9,{'stroke-dasharray':'2 2 4 1'})))));
    return out+cutaway(r,628,172,1.35,coins);
  }
  function fence(r,x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',
      repeat(11,i=>paths('M'+(i*13)+' '+(-20+r()*3)+'l2 38','none','#665640',3))+
      repeat(7,i=>paths('M-3 '+(-13+i*4)+'q19 4 38 -1t39 0t42 1t19 0','none',i%2?'#917553':'#b79b71',2.6)));
  }
  function shoe(x,y,s){
    return group('translate('+x+' '+y+') scale('+s+')',hatch('M-53 7Q-29 2 -19 -18L-1 -25Q14 -12 23 -18L39 -19L44 4Q35 14 2 18Q-39 24 -55 18Z','#956e49')+
      paths('M-51 13Q-13 10 7 12L40 2M-20 -11l11 5m-8 -10l13 6','none','#dfbd86',1.5,{'stroke-dasharray':'3 2'}));
  }
  function coppergate(r,id) {
    if(id==='leather-b') return interior(r,'#8a7760','#a78e6e')+
      paths('M226 0v244M672 0v232M206 54L664 117','none','#68543c',11)+
      person(319,236,1.03,'#7c8064','sit')+shape([[126,293],[433,239],[657,293],[398,354]],'#ad8960')+
      shoe(390,279,1.05)+
      shape([[490,272],[531,265],[552,272],[533,286],[508,284]],'#846244')+
      paths('M505 291l39 2 -1 3 -41 -3Z','#9d9d85')+
      paths('M505 292l-15 1','none','#5d4935',3.5);
    let out=frame(r,'green');
    if(id==='yard') return out+timber(r,226,215,1,'#94815d')+fence(r,320,239,1.65)+
      paths('M287 287Q354 262 421 284Q383 302 301 295Z','#72694e')+shoe(381,287,.37)+grasses(r,295,51);
    out+=paths('M427 192Q351 222 288 259L110 360H698Q552 288 508 256L458 194Z','#c1aa82');
    out+=timber(r,132,257,1.5,'#927e5f')+timber(r,291,227,.83,'#988363')+timber(r,365,211,.48,'#8b7e61')+
      timber(r,743,245,1.42,'#9b865e')+timber(r,574,222,.74,'#8a7c60');
    if(id==='front') return out+fence(r,40,279,1.13)+person(333,257,.9,'#717e69');
    return out+person(372,256,.99,'#9a654f')+person(399,251,.82,slate)+person(483,229,.63,'#85704f')+jar(197,269,.74);
  }
  function northStream(r) {
    return frame(r,'green')+paths('M139 195Q322 190 369 211Q396 218 340 227Q275 239 295 249Q339 263 550 266Q702 269 717 302Q726 331 580 360H766Q843 322 786 292Q738 265 628 260Q415 253 350 249Q326 240 384 228Q435 217 401 208Q370 196 280 191Z','#849c92','#667d73',.85);
  }
  function meadows(r,id){
    let out=northStream(r);
    if(id==='terrace') return out+grasses(r,265,65)+repeat(9,i=>rock(r,306+Math.cos(i*.698)*48,273+Math.sin(i*.698)*10,.38))+
      paths('M268 274q42 -17 80 -1q-36 13 -80 1Z','#746e59','none')+
      repeat(3,i=>paths('M'+(575+i*31)+' '+(91+i*7)+'q-7 -9 -14 -7q8 -1 14 5q8 -7 17 -5q-9 0 -17 7','none',slate,1.3));
    if(id==='forge') return out+timber(r,252,230,1.08,'#869373',true)+rock(r,432,259,1.35)+
      hatch('M460 259Q454 236 466 219Q478 205 493 208Q508 214 511 256Z','#8b7d61')+
      paths('M473 254q1 -13 11 -19q9 7 10 17Z','#ac7150')+person(536,268,1.01,slate,'stand',-1);
    if(id==='workshop') return out+timber(r,204,224,.9,'#788764',true)+person(388,269,1.07,'#8f7154','sit')+
      repeat(3,i=>group('translate('+(465+i*14)+' '+(278+i*10)+') rotate(-6)',paths('M-63 -6L52 -7Q66 -5 66 4L-61 9Z','#a18460')+oval(-61,1,4.5,7.5,'#d1af7c',ink)+stroke([[-51,0],[48,-1]],'#715c42',1)));
    return out+timber(r,248,239,1.44,'#788763',true)+timber(r,419,213,.67,'#7b8769',true)+
      person(356,255,1,'#94694e')+person(386,250,.83,slate)+grasses(r,268,60);
  }
  function trees(r,y) {
    return repeat(84,i=>{const x=i*11+r()*4,h=5+r()*10;
      return paths('M'+(x-9)+' '+y+'q1 '+(-h*.65)+' 5 '+(-h*.7)+'q4 '+(-h*.9)+' 10 0q4 1 7 '+h*.7+'Z','#89917a','none');
    });
  }
  function stamford(r,id){
    let out=sky(r)+hill(r,80,167,620,43,'#a4af99')+trees(r,170)+bank(r,171,3,'#a7ac89')+bank(r,222,6,'#939a76');
    if(id==='ford'||id==='meeting') out+=paths('M106 184Q305 169 392 188Q473 202 445 218Q432 229 469 235Q602 240 709 267Q798 293 900 296V343Q763 333 653 289Q540 259 422 255Q365 247 378 225Q406 206 345 193Q282 185 106 184Z','#849b91','#6a8377',1.2);
    if(id==='ford') return out+grasses(r,261,61)+rock(r,421,248,.59)+rock(r,464,251,.4);
    if(id==='flat') out+=repeat(13,i=>stroke([[50+i*45,205],[i*67,309]],'#7d8467',1));
    if(id==='approach') out+=paths('M185 199Q335 208 359 229Q393 269 549 277L680 360H758Q652 283 550 263Q408 237 411 220Q392 204 250 198Z','#b2a281','none');
    out+=person(270,263,1,slate,'soldier')+person(303,262,.93,'#986949','soldier')+
      person(340,257,.85,'#79785c','soldier',-1)+person(449,225,.52,'#8f7858')+
      person(475,229,.57,slate);
    if(id==='meeting')out+=person(381,270,1.03,'#8b775a','stand',-1);
    return out+grasses(r,276,50);
  }

  // Set a few large, near-field shapes against distant structures. These
  // unnamed figures establish scale; the source panel identifies real people.
  function nearFigure(x,y,s,mode,cloth,flip=1) {
    const armed=mode==='guard', hooded=mode==='hood';
    let art=paths('M-59 13Q-52 -30 -38 -67Q-31 -83 -13 -91L15 -91Q36 -84 43 -63L54 14Z',cloth,ink,1.65);
    art+=paths('M-28 -75Q-10 -64 16 -81L38 -64Q24 -49 21 -32L33 14H-51Q-43 -35 -28 -75Z','url(#ground-cut)','none');
    art+=paths('M-29 -74Q-15 -63 -7 -66Q-17 -33 -35 3M-17 -76Q4 -66 18 -79Q15 -43 26 -29M-1 -64Q-5 -36 -14 -12M-39 -46q-6 32 -12 49','none','#544b38',1.4);
    art+=paths('M-26 -76Q-3 -66 22 -77L25 -71Q1 -58 -28 -69Z','#a4885e',ink,1);
    if(armed) {
      art+=paths('M-20 -91Q-19 -110 -16 -127Q-8 -139 6 -137Q23 -132 24 -112L25 -94L15 -79L-12 -79Z','#808273');
      art+=paths('M-26 -112Q-22 -137 -9 -143Q3 -149 13 -140Q26 -131 26 -117L31 -114L30 -110Q2 -108 -26 -105Z','#8a8a77',ink,1.85);
      art+=paths('M-22 -112Q-1 -114 26 -116M-13 -134Q-11 -141 -3 -145M2 -143Q12 -136 15 -119','none','#d1c6a3',1.4);
      art+=paths('M-18 -104L24 -108L22 -91L11 -78L-13 -81Z','url(#ground-warp)',ink,.7);
      art+=paths('M-31 -66Q-13 -43 13 11L22 11Q1 -37 -24 -70Z','#795f42',ink,1);
    } else if(hooded) {
      art+=hatch('M-29 -80Q-19 -93 -22 -113Q-26 -132 -15 -142Q-4 -150 12 -141Q22 -132 22 -113L27 -94L36 -77Q13 -68 -2 -72Q-17 -72 -29 -80Z',cloth);
      art+=paths('M-16 -129q7 -16 19 -15q9 1 15 10M-15 -87q12 4 21 -6','none','#bda885',1.8);
    } else {
      art+=paths('M-10 -88l-3 -19 -4 -12q-2 -17 10 -23q14 -7 24 4q8 9 4 20l4 8 -6 4 -3 15Z','#b28d6c');
      art+=hatch('M-19 -112Q-28 -135 -11 -146Q4 -153 18 -143Q24 -138 23 -132Q13 -131 11 -123Q1 -118 3 -107L-4 -97L-15 -104Z','#66543e');
      art+=paths('M-22 -82Q-5 -93 12 -91L20 -82L7 -78Q-8 -79 -22 -73Z',cloth);
    }
    return group('translate('+x+' '+y+') scale('+(flip*s)+' '+s+')',art);
  }
  function grainEdge(r,x,y,s) {
    return group('translate('+x+' '+y+') scale('+s+')',
      repeat(23,i=>{
        const xx=-60+r()*120,base=7+r()*12,lean=9+r()*11,h=8+r()*28;
        return paths('M'+xx+' '+base+'q'+lean*.3+' '+(-h*.6)+' '+lean+' '+(-h),'none',i%3?'#6d7157':'#a8a17b',1.2);
      }));
  }
  function foreground(scene,id,r) {
    switch(scene) {
      case 'jerusalem-1099': return nearFigure(798,367,.96,id==='citadel'?'guard':'hood',id==='esplanade'?'#877154':'#8c7560',-1);
      case 'ascalon-1100': return id==='rampart'?nearFigure(104,371,.92,'hood','#887359'):id==='scrolls'?roll(151,333,1.75):'';
      case 'acre-1184': return id==='customs'?nearFigure(768,375,.92,'hood','#8b7355',-1):id==='harbour'?jar(62,343,1.95):'';
      case 'hattin-1187': return id==='horns'?nearFigure(790,375,1.07,'guard','#8c795e',-1):grainEdge(r,85,339,1.6)+grainEdge(r,721,349,.8);
      case 'lindisfarne': return id==='community'?nearFigure(125,370,.85,'hood','#756c57'):grainEdge(r,96,345,1.5);
      case 'coppergate': return id==='street'?nearFigure(824,376,.94,'person','#947454',-1):'';
      case 'stamford-bridge': return id==='flat'||id==='approach'?nearFigure(766,373,.94,'guard','#747c62',-1):grainEdge(r,117,344,1.6);
      case 'lanse-aux-meadows': return grainEdge(r,81,342,1.55)+grainEdge(r,834,345,1.33);
      default: return '';
    }
  }

  const placed = (x,y,s,art) => group(`translate(${x} ${y}) scale(${s})`,art);
  const fill = (d,color,border='none') => paths(d,color,border);
  const line = (d,color,width=1) => paths(d,'none',color,width);
  function wash(id,top,bottom) {
    return svg('defs',{},svg('linearGradient',{id,x2:0,y2:1},
      svg('stop',{offset:0,'stop-color':top})+svg('stop',{offset:1,'stop-color':bottom})))+rect(0,0,900,360,`url(#${id})`);
  }
  function basket(x,y,s,goods='empty'){
    let art=paths('M-24 -13Q-21 6 1 6Q21 5 25 -13Z','#b58e58','#705b3c');
    art+=repeat(4,i=>line(`M${-21+i*2} ${-9+i*3}q19 7 ${40-i*4} 0`,'#785f3c',.95));
    art+=repeat(7,i=>line(`M${-19+i*6} -11l${(3-i)*.8} 13`,'#d5b176',1))+oval(0,-13,23,4,'#5d5037','#d9b67a');
    if(goods==='grain') art+=paths('M-22 -13Q0 -28 22 -13Q2 -8 -22 -13Z','#cdab60','#826d45',.8)+repeat(14,i=>oval(-15+(i*13%30),-14-(i*7%5),1.1,.55,'#edd89b'));
    if(goods==='peppers') art+=repeat(13,i=>placed(-15+i*7%31,-14-i%4,.49,paths('M-6 2Q-4 -5 3 -5Q8 -3 10 -6Q8 1 2 1L-5 5Z','#ad4c32','#62392a',1)));
    return placed(x,y,s,art);
  }
  // Figures establish activity and scale. Their clothes and positions are schematic.
  function inhabitant(x,y,s,{cloth='#e5d8b9',skin='#946244',pose='walk',shawl=false,mirror=false}={}) {
    const seated=pose==='seated',carrying=pose==='carrying';
    let art=oval(6,1,seated?18:16,2,'#514a3760');
    art+=line(seated?'M-2 -20l18 2 5 14 6 1M-5 -20l10 8 -4 9 -7 1':'M-3 -20l-4 17 -7 2M5 -21l7 17 6 1',skin,4);
    art+=paths('M-6 -47Q-12 -43 -10 -33L-7 -24Q-1 -21 7 -24L8 -38Q10 -44 5 -47Z',shawl?cloth:skin,'#574337',.8);
    art+=paths(seated?'M-7 -29Q1 -27 7 -30L17 -19L13 -14L-5 -18L-11 -21Z':'M-7 -30Q1 -27 7 -31L13 -17Q5 -13 -10 -17Z',cloth,'#665442',.8)+line('M-6 -28Q0 -26 8 -29M2 -27l4 9','#a18057',.8);
    if(shawl)art+=paths('M-7 -46Q0 -48 5 -46L9 -39L1 -18L-10 -20Z',cloth,'#65553f',.8)+line('M-4 -42l-2 18M1 -42l-4 16','#a59c80',.9);
    art+=paths('M-3 -45l1 -6 -2 -4q-2 -7 4 -9q6 -2 8 4l1 4 2 2 -2 1q0 4 -5 5l-1 5Z',skin,'#5d4435',.8)+fill('M-5 -52q-5 -11 2 -14q7 -4 12 3v4l-6 -1 -2 7 -5 3Z','#49392d');
    art+=line(pose==='working'?'M-5 -43l7 10 13 2M5 -41l9 4 9 -1':carrying?'M-4 -43l-8 0 3 -13M6 -43l9 -2 2 -14':seated?'M5 -42l8 10 12 2':'M6 -42l5 12 9 4',skin,3.7);
    if(carrying)art+=basket(3,-64,.65,'grain');
    return group(`translate(${x} ${y}) scale(${mirror?-s:s} ${s})`,art);
  }
  function limestoneValley(r){
    return wash('gd-dawn','#94b7b5','#f0d8a4')+
      fill('M0 111L94 78 165 85 217 68 269 73 345 114 394 110 486 143 540 144 638 107 698 92 750 98 817 61 900 32V214H0Z','#bda585')+
      fill('M0 101L87 74 167 84 208 73 172 98 129 105 104 128 50 139 0 162Z M267 73l89 49 39 -10 82 44 -33 9 -76 -23 -56 -10Z M900 34l-82 35 -60 44 -56 3 -66 32 77 -6 38 -15 53 -3 96 -39Z','#968775')+
      repeat(24,i=>line(`M${i*42-42} ${136+12*Math.cos(i*.57)}l22 -5 19 -1 21 -9`,'#e4cba1',1.2))+
      fill('M0 166Q136 142 260 157T540 158Q729 134 900 144V360H0Z','#cfb383')+flecks(r,212,106,'#a58a66');
  }
  function mudHouse(x,y,s){
    return placed(x,y,s,fill('M-63 -59L15 -65 52 -43 52 -1 -62 2Z','#b89269','#806c53')+
      fill('M15 -63L52 -45 52 0 15 5Z','#927659')+fill('M-65 -62L13 -68 52 -49 52 -43 13 -61 -65 -55Z','#dec08c','#a18560')+
      paths('M-36 1v-36l19 -2v36Z','#514b3e','#775d43',1.3)+line('M-38 0v-38l23 -1','#dbc499',2.6)+rect(-3,-39,8,4,'#75664f')+
      repeat(7,i=>line(`M${-59+i*9} ${-47+i*13%35}l9 -1 6 .2`,'#ae8860',1)));
  }
  function village(r,id){
    if(id==='street')return limestoneValley(r)+repeat(6,i=>mudHouse(221+i*37,213-i*5,.87-i*.11))+repeat(5,i=>mudHouse(724-i*59,233-i*10,1.05-i*.16))+
      mudHouse(107,268,1.98)+mudHouse(837,273,2.06)+fill('M57 274L178 256 241 270 127 298Z M668 258L857 241 899 250 711 279Z','#947958')+
      inhabitant(348,231,.48)+inhabitant(312,261,.91,{pose:'carrying'})+jar(217,282,1.16)+basket(197,290,.9);
    let art=interior(r,'#bc9f73','#bca47a')+fill('M410 219V76H531V219Z','#665640')+fill('M426 215V93H508V215Z','#88785b');
    if(id==='threshold')return art+fill('M0 284L179 238 310 255 135 317Z','#e0c899','#ad9674')+fill('M0 284L135 317 135 353 0 322Z','#b39a76')+
      fill('M135 317L310 255V279L135 353Z','#9d845f')+fill('M142 332L230 297 239 304 149 342Z','#d2bc8e')+inhabitant(589,246,.79,{mirror:true})+jar(646,235,.58);
    if(id==='bench')return art+seating(r,467,226,2.65)+inhabitant(480,237,.9,{pose:'seated'})+inhabitant(337,267,.94,{mirror:true,shawl:true})+basket(579,268,1.09);
    return art+jar(357,252,1.05)+jar(408,249,1.52,'#a77452')+basket(621,278,1.35,'grain')+
      paths('M493 270l9 -24q14 -11 32 0l11 24Z','#98704e','#806145',1)+oval(519,247,15,4,'#625240')+inhabitant(631,234,.79,{pose:'working',mirror:true});
  }
  function sennedjem(r,id,plates){
    if(id==='entrance')return limestoneValley(r)+fill('M0 157L147 112 244 128 337 159 410 163 578 210 618 255 540 278 0 330Z','#ba9566')+
      fill('M0 178L156 131 249 150 300 167 150 158Z','#d8b582')+rock(r,164,246,2.6)+paths('M379 244l2 -35 47 -4 3 31Z','#5c513d','#a18461',2)+inhabitant(493,245,.71);
    const facsimile=plates.find(p=>p.file==='egypt-fields-large.webp');
    // Exhibit a documented facsimile on a flat display plane. Its scale inside the
    // schematic chamber does not imply a measured wall position.
    let art=wash('gd-tomb','#b38e62','#d2b379')+fill('M0 0H900V280H0Z','#a78152')+
      paths('M123 244V121Q128 13 450 5Q772 13 779 122V244Z','#d9b674','#936d4b',2)+fill('M0 307L123 243H780L900 307V360H0Z','#b59969');
    if(id==='box'){
      const photo=plates.find(p=>p.file==='egypt-box.webp');
      return interior(r,'#b59b73','#c3ac85')+seating(r,456,246,3.35)+(photo?
        svg('image',{href:photo.image,x:294,y:37,width:311,height:181,preserveAspectRatio:'xMidYMid meet'}):
        placed(441,174,1.4,fill('M-47 -3L8 9 48 -5 48 50 8 65 -47 52Z','#b99059','#624d39')+fill('M-47 -3L-39 -19 15 -8 48 -15V-5L8 9Z','#d2aa73','#6f5640')));
    }
    const close=id==='fields';
    if(facsimile)art+=svg('image',{href:facsimile.image,x:close?110:241,y:close?22:57,width:close?680:420,height:close?275:164,preserveAspectRatio:'xMidYMid meet'});
    else art+=repeat(3,i=>rect(224,86+i*36,450,5,['#50847c','#996f47','#956749'][i]));
    return art+fill('M0 0L103 37V244L0 306Z','#92704d')+fill('M900 0L794 37V245L900 306Z','#b99868');
  }
  function rations(r,id){
    if(id==='grain')return interior(r,'#bd9c70','#c5b18b')+basket(419,273,1.4,'grain')+basket(500,291,1.9,'grain')+jar(573,276,1.12)+
      inhabitant(360,268,1.2,{pose:'working'})+inhabitant(610,253,.93,{mirror:true})+basket(284,310,1.65);
    let art=limestoneValley(r);
    if(id==='ramesseum')art+=rect(144,109,616,80,'#c4ae83')+repeat(6,i=>placed(218+i*96,226-i%2*5,.84,
      fill('M-15 -110L-23 -121H23L15 -110 12 -3 -12 -3Z','#d2b98e','#8d7959')+rect(-14,-4,28,4,'#af976f')+line('M9 -103l-2 94','#aa9571',1.7)))+fill('M106 99L791 99 760 112 141 113Z','#e0c9a0');
    else art+=fill(id==='checkpoint'?'M0 142L252 173V226L0 311Z M900 120L558 173V218L900 313Z':'M0 75L901 114V209L0 257Z','#c4aa7d','#9d835f');
    return art+inhabitant(387,257,.84,{pose:'seated'})+inhabitant(421,268,1.02,{pose:'seated'})+inhabitant(463,251,.83,{pose:'seated'})+inhabitant(536,246,.81,{mirror:true})+basket(313,270,.73);
  }

  function coralWall(r,x,y,w,h,tone){
    return rect(x,y,w,h,tone)+line(`M${x} ${y}h${w}`,'#f4e4be',2.4)+
      repeat(Math.round(w*h/155),()=>paths(`M${x+r()*w} ${y+r()*h}l2 -1 3 .5`,'none',r()>.46?'#a39d80':'#ece0bc',.9,{opacity:.72}));
  }
  function coastalLight(r){
    return wash('gd-coast','#85b8ba','#dce1c6')+sea(r,146,'#72a7a3',254)+bank(r,236,3,'#d1c398')+
      fill('M0 187Q127 165 200 167L302 175 345 181 229 177 154 180 92 193 0 202Z','#678c7b');
  }
  function archBay(x,y,s){
    return placed(x,y,s,paths('M-38 0V-65Q-37 -87 0 -103Q37 -87 38 -65V0Z','#6c8071','#858e77',1.5)+
      line('M-42 0v-66q1 -25 42 -42q41 17 42 42V0','#e4daba',4));
  }
  const swahiliFigure=(x,y,s,pose='walk')=>inhabitant(x,y,s,{skin:'#81583d',shawl:true,pose});
  function kilwa(r,id){
    if(id==='north'){
      let art=wash('gd-hall','#a6ad90','#ccbea0')+fill('M0 0H900L702 103H245Z','#766f56')+
        fill('M0 360V264L278 174H645L900 253V360Z','#d8c8a6')+coralWall(r,280,95,365,84,'#bcb399');
      art+=repeat(12,i=>line(`M${i*88-40} 0L${269+i*37} 99`,'#544f40',3.2));
      // Successive bays opening toward the centre, drawn from farthest to nearest.
      for(const [left,middle,right,base,scale] of [[269,404,611,185,.77],[202,376,696,211,1.26],[75,324,829,258,2.2]]){
        for(const x of [left,middle,right])art+=placed(x,base,scale,fill('M-6 0l2 -94h8l3 94Z','#77725b','#5a5646')+line('M0 -86L1 -2','#a19771',1.3));
      }
      return art+swahiliFigure(429,203,.5)+swahiliFigure(538,231,.76);
    }
    let art=wash('gd-mosque','#a3b2a3','#dfd0ae')+coralWall(r,0,20,900,204,'#d0c6aa')+fill('M0 311L236 207H686L900 302V360H0Z','#d8c8a5');
    if(id==='mihrab')return art+placed(456,257,1.75,paths('M-36 0v-69q0 -24 36 -42q36 18 36 42V0Z','#9d9f86','#a99e80',2)+
      fill('M-22 -1v-65q0 -20 22 -35q-11 17 -9 35v65Z','#88927c')+line('M-46 0v-72q1 -29 46 -49q45 20 46 49V0','#e3d8b8',4))+
      fill('M0 147L119 105V222L0 271Z','#e7d8ac')+swahiliFigure(694,240,.79);
    art+=repeat(4,i=>archBay(288+i*114,211,.99))+repeat(3,i=>line(`M${199+i*205} 63q75 -87 159 -27`,'#e9ddc0',7));
    return art+paths('M0 0H900V101Q838 8 748 27Q676 42 643 130V219H605V131Q581 40 450 28Q327 38 293 129V219H253V122Q188 -17 69 26Q25 46 0 93Z','#b8b19a','#9b9d89',1.4)+
      fill('M0 297L272 213 291 215 54 312Z M611 219L644 218 900 278V299Z','#b2ad91')+swahiliFigure(552,244,.74);
  }
  function husuni(r,id){
    let art=coastalLight(r);
    if(id==='shore'){
      // The excavation photograph shows a narrow flight with raised sidewalls.
      // The water and distant headland situate the passage, not a surveyed view.
      art+=fill('M0 149L251 139 371 145 494 135 582 155 610 183 681 194 717 215 793 231 900 244V360H0Z','#9ca187')+
        coralWall(r,30,81,225,77,'#c9bfa0')+coralWall(r,255,103,190,43,'#d1c7a7')+
        fill('M0 212L316 180 383 168 449 174 582 158 644 177 563 190 385 195 178 232 0 275Z','#b8ae8e')+
        fill('M65 360L404 167 502 164 858 360Z','#bfaf8c','#83836d')+
        fill('M0 360L374 156 405 150 405 169 89 360Z','#a1987b','#817b64')+
        fill('M498 149L531 148 900 320V359L499 168Z','#aaa184','#847e67')+
        line('M6 353L382 154 404 151M512 148l388 181','#eee1bd',3);
      for(let i=0;i<13;i++){
        const t=(i+1)/14,depth=t*t,y=167+193*depth,left=409-343*depth,right=497+351*depth;
        art+=fill(`M${left} ${y}L${right} ${y-3}v${1+7*depth}L${left-2} ${y+2+7*depth}Z`,'#8b8067')+
          line(`M${left} ${y}L${right} ${y-3}`,'#e1d1a9',1+depth);
      }
      return art+palms(r,173,148,.63)+swahiliFigure(453,169,.43)+rock(r,63,294,.81);
    }
    art+=coralWall(r,0,139,246,85,'#c7bfa0')+coralWall(r,246,155,373,52,'#d3c9aa')+coralWall(r,653,118,247,116,'#c2bb9d')+fill('M0 224L246 208H652L900 236V360H0Z','#d0c19b');
    if(id==='court')return art+archBay(729,225,.86)+fill('M102 237L375 190 443 195 159 253Z','#b5ad8c')+coralWall(r,36,67,68,173,'#c1b79a')+
      coralWall(r,164,101,46,120,'#cbc2a2')+swahiliFigure(425,238,.64)+swahiliFigure(574,266,.98);
    return art+fill('M120 260L254 226 516 219 672 239 715 269 574 305 291 318 121 290Z','#e0ceaa','#9b947c')+
      fill('M147 263L262 234 513 226 653 243 688 268 564 295 294 306 146 285Z','#8a927d','#9b957b')+
      fill('M150 273L267 243 510 235 649 250 675 269 560 293 294 302 150 283Z','#809f95')+
      line('M193 278l72 -22 194 -7M325 286l174 -10 53 -8','#c3c8ad',1.65)+swahiliFigure(757,252,.72)+flecks(r,324,37);
  }
  function songo(r,id){
    if(id==='entry')return coastalLight(r)+coralWall(r,123,56,614,187,'#d9cfb1')+coralWall(r,57,87,66,177,'#bdb899')+
      fill('M737 55L862 104V268L737 244Z','#b6b098','#9e9a81')+fill('M0 288L125 245H735L900 281V360H0Z','#c7b28d')+
      rect(354,102,104,142,'#8a927c')+rect(364,112,82,132,'#535e51')+line('M349 241V98H462V241','#e2d8bb',7)+
      fill('M313 246L465 237 498 249 334 259Z','#ddcbac')+fill('M335 259L498 249V258L336 270Z','#ad9d7e')+swahiliFigure(562,263,.87)+jar(217,259,.77,'#96735a');
    let art=interior(r,'#c3bea3','#c7b490')+coralWall(r,249,47,440,171,'#c6c0a4')+rect(423,89,89,129,'#77816c')+rect(442,110,51,107,'#536253')+line('M418 217V85H516V217','#e2d5b5',6);
    if(id==='plaster')return art+fill('M0 309L240 219H693L900 309V360H0Z','#d8d0b3')+fill('M0 300L198 239 291 242 68 313Z','#ede1bb')+
      line('M327 252q44 -7 71 -4m172 59 54 -8','#afa991',1.3)+swahiliFigure(579,234,.64);
    return art+flecks(r,222,91,'#7c6c53')+jar(433,263,1.21,'#82674f')+jar(470,262,.83,'#83694e')+basket(604,292,1.24)+
      oval(537,281,11,3,'#79624d','#665845')+oval(537,281,1.7,.7,'#e3d7b6')+swahiliFigure(358,259,.88,'working');
  }

  function basin(r){
    return wash('gd-basin','#77a9ae','#dfdec2')+hill(r,-100,166,650,76,'#a2b2a3')+hill(r,310,164,765,91,'#94aba2')+
      fill('M0 153Q104 132 192 146T421 146Q507 131 597 146T900 136V174H0Z','#809989')+sea(r,166,'#87aba0',360);
  }
  function maize(x,y,s){
    return placed(x,y,s,line('M0 0Q-3 -21 0 -46','#71804b',1.8)+paths('M-1 -11Q-15 -20 -17 -15Q-8 -14 -1 -9M-1 -22Q10 -36 18 -32Q9 -30 -1 -19M0 -31Q-13 -43 -20 -39Q-10 -38 0 -28','#788748','#5d6e44',.65)+line('M0 -42l-3 -5m3 4 3 -6','#a48d58',1));
  }
  function willow(r,x,y,s){
    let art=paths('M-9 0q10 -29 5 -63l-13 -32 17 22 8 -29 -3 39q6 -16 19 -25l-15 26q-6 34 -5 62Z','#786b51','#586044',1);
    art+=repeat(29,i=>{const angle=i/28*Math.PI,xx=Math.cos(angle)*38,yy=-70-21*Math.sin(angle)-r()*15;
      return fill(`M3 -63Q${xx*.52} ${yy-32} ${xx} ${yy}q5 12 3 ${13+r()*21}q-4 -12 -5 -14q1 14 -2 21q-1 -13 -5 -29Z`,['#7f916e','#829b75','#627f60','#96a580'][i%4]);});
    return placed(x,y,s,art);
  }
  function dugout(x,y,s){
    return placed(x,y,s,paths('M-66 -5Q-51 -6 -40 -12L45 -22L64 -26Q56 -11 35 -5L-41 7Q-56 7 -66 -5Z','#927450','#5f5941',1.5)+
      paths('M-62 -5L-40 -10 48 -21 56 -22 40 -15 -40 -2Z','#5e5a43','#b9986b',1.1));
  }
  const basinFigure=(x,y,s,pose='walk')=>inhabitant(x,y,s,{skin:'#996e4d',shawl:true,pose,cloth:'#dfd1ac'});
  function chinampas(r,id){
    let art=basin(r)+fill('M0 182L382 176 463 183 0 235Z','#87946c')+fill('M0 237L494 184 556 188 0 288Z','#777a55')+
      fill('M900 184L632 184 586 191 900 222Z','#a6aa7d')+fill('M900 230L605 193 560 200 900 298Z','#929c6b');
    art+=repeat(9,i=>willow(r,229+i*33,181-i*.18,.17+i*.002));
    const field=id==='bank';
    art+=fill(field?'M0 307L446 214 512 214 202 360H0Z':'M0 360L395 230 456 224 189 360Z','#a29468','#726e50');
    art+=repeat(field?52:17,i=>{const y=219+i%13*10,x=400-(y-219)*(field?2.95:2.32)+Math.floor(i/13)*16;return maize(x,y,.18+(y-219)/157);});
    if(id==='willow')return art+fill('M900 248L656 211 625 225 900 333Z','#a69772')+willow(r,739,270,1.95)+
      line('M720 273q-13 5 -31 6m43 -9 -14 14m19 -15 19 14','#786749',2.4)+dugout(422,263,.52);
    if(id==='canoe')return art+dugout(505,281,1.65)+basinFigure(514,263,.71,'working')+line('M559 229l-39 60','#69563c',3)+paths('M520 282l-9 10 -2 8 7 -2 6 -13Z','#916f49')+basket(458,271,.51,'grain');
    return art+basinFigure(241,277,.78,'working')+dugout(601,237,.74)+willow(r,816,229,.82);
  }
  function houseCourt(r,y){
    return fill(`M0 ${y}Q383 ${y-14} 900 ${y}V360H0Z`,'#c7b48f')+
      repeat(15,i=>{const x=i*64-40,h=19+i*19%13;return rect(x,y-h,63,h,'#c8bda1',{stroke:'#988e72','stroke-width':.7})+line(`M${x-1} ${y-h}h65`,'#dfceb1',3);})+flecks(r,y+15,98,'#a49473');
  }
  function plaza(r,id){
    let art=basin(r)+houseCourt(r,191)+placed(238,202,id==='portico'?1.64:1.05,fill('M-96 -40L-70 -56 90 -54 111 -39Z','#a38565','#806f52')+
      rect(-88,-39,192,37,'#837f66')+repeat(6,i=>rect(-88+i*36,-38,6,37,'#cebc94'))+rect(-98,-2,208,3,'#ac9877'));
    art+=repeat(12,i=>basinFigure(110+i*60,207+i*7%16,.33+i%4*.06))+fill('M143 273L267 249 410 261 291 287Z M520 256L623 243 727 261 611 276Z','#baa074')+
      basinFigure(486,255,.91,'working')+basinFigure(658,258,.75,'seated');
    if(id==='produce')return art+basket(342,293,1.83,'peppers')+basket(432,284,1.53,'grain')+basket(245,286,1.18,'grain')+basinFigure(261,271,.88,'seated');
    if(id==='pottery')return art+jar(300,286,1.65,'#a96549')+jar(389,295,1.1,'#a87855')+jar(434,274,.93,'#986148')+
      paths('M508 284q35 6 61 -3q-4 18 -27 20q-24 -1 -34 -17Z','#b27f57','#765840')+oval(539,283,31,4,'#805d45');
    return art+basinFigure(399,276,1.03);
  }
  function mexicoCity(r,id){
    let art=basin(r)+houseCourt(r,189);
    if(id==='waterway')return art+fill('M440 189L495 188 778 360H99Z','#82a599','#6c887e')+
      repeat(38,i=>{const y=193+i*13%168,x=450+(i*23%100/100-.5)*(y-182)*2.9;return line(`M${x} ${y}q8 -1 19 -1`,'#adc0a9',1);})+
      dugout(428,275,1.2)+basinFigure(437,265,.59,'working')+line('M464 238l-27 43','#776145',2.6)+willow(r,121,219,.67);
    art+=fill('M0 68L271 142V208L0 293Z','#ab9678','#8e8268')+fill('M900 83L635 143V207L900 293Z','#d0bd94','#9a8a6b')+
      repeat(4,i=>placed(i*62-16,263-i*16,1-i*.17,fill('M0 0V-65L15 -59V-5Z','#736e58')))+repeat(5,i=>rect(709+i*42,162+i*3,7+i*2,19+i*4,'#9c9173'));
    if(id==='church')art+=placed(456,211,1.29,fill('M-74 0V-55L-5 -78 72 -54V0Z','#caba9a','#927f64')+fill('M72 -54L127 -66V-13L72 0Z','#a69476')+
      fill('M-75 -55l69 -25 134 11 -56 16 -78 -22Z','#ab8b65')+paths('M-13 0v-22q0 -16 12 -16q13 2 13 16V0Z','#706c59')+line('M-5 -77v-18m-5 6h10','#776648',2));
    if(id==='street')art+=line('M0 317L312 209 393 191M900 328L597 208','#a58f6c',1.7);
    return art+basinFigure(573,240,.7)+basinFigure(313,252,.82)+basinFigure(493,225,.5);
  }

  const scenes = {
    "xochimilco-chinampas":chinampas,"tlatelolco-market":plaza,"mexico-city-map":mexicoCity,
    "kilwa-mosque":kilwa,"husuni-kubwa":husuni,"songo-house":songo,
    "deir-village":village,"deir-sennedjem":sennedjem,"thebes-rations":rations,
    'jerusalem-1099':jerusalem,'ascalon-1100':ascalon,'acre-1184':acre,'hattin-1187':hattin,
    'dunhuang-letters':dunhuang,'afrasiab-envoys':fresco,'mogao-scroll':mogao,
    lindisfarne,birka,coppergate,'lanse-aux-meadows':meadows,'stamford-bridge':stamford
  };
  const plateByPoint = {
    'deir-sennedjem':{chamber:'egypt-fields-large.webp',fields:'egypt-fields-large.webp',box:'egypt-box.webp'},
    'thebes-rations':{ramesseum:'egypt-ramesseum-plan.webp'},
    'kilwa-mosque':{north:'swahili-mosque-plan.jpg',vaults:'swahili-mosque-hall.jpg',mihrab:'swahili-mosque-plan.jpg'},
    'husuni-kubwa':{shore:'swahili-stair.jpg',pool:'swahili-pool.jpg'},
    'songo-house':{entry:'swahili-house-plan.jpg',plaster:'swahili-house-plan.jpg',kitchen:'swahili-whorls.jpg'},
    'tlatelolco-market':{pottery:'americas-tripod.jpg'},
    'mexico-city-map':{street:'americas-uppsala.jpg',church:'americas-uppsala.jpg',waterway:'americas-uppsala.jpg'}
  };
  // Centre the first portrait view on the subject of the current observation.
  // Coordinates refer only to the illustration; they are not geographic data.
  const subjects = {
    'deir-village':{threshold:[190,269],bench:[460,215],kitchen:[509,252]},
    'deir-sennedjem':{entrance:[402,203],fields:[451,138],box:[450,131]},
    'thebes-rations':{temple:[425,228],grain:[482,245]},
    'husuni-kubwa':{shore:[454,225],court:[427,181],pool:[438,248]},
    'kilwa-mosque':{mihrab:[460,163]},'songo-house':{entry:[410,188],plaster:[415,245],kitchen:[481,250]},
    'xochimilco-chinampas':{bank:[293,239],willow:[735,165],canoe:[502,248]},
    'tlatelolco-market':{portico:[248,175],pottery:[401,253],produce:[359,251]},
    'mexico-city-map':{waterway:[429,232]}
  };
  function plateForPoint(scene,point,themePlates){
    const file=plateByPoint[scene.id]?.[point.id];
    return themePlates.find(p=>p.file===file)||themePlates[0];
  }
  let reopenAt = null;
  function button(label,cls,onClick,aria=label){
    const el=document.createElement('button');
    el.type='button';el.className=cls;el.textContent=label;el.setAttribute('aria-label',aria);el.title=aria;
    el.addEventListener('click',onClick);return el;
  }
  function render(container,theme,scene,point,voice,themePlates,pickPoint,openPlate){
    const points=scene.map.points, index=points.findIndex(p=>p.id===point.id);
    const draw=scenes[scene.id];
    if(!draw){container.textContent=point.detail;return;}
    const r=random(scene.id+'/'+point.id);
    const plate=plateForPoint(scene,point,themePlates);
    const sceneArt=draw(r,point.id,themePlates)+foreground(scene.id,point.id,r);
    const start=subjects[scene.id]?.[point.id]||[450,180];
    const artworkNote=scene.id==='deir-sennedjem'&&point.id!=='entrance'?
      (point.id==='box'?'Предмет на рисунке — музейная фотография ларца.':'На рисунке — музейное факсимиле настенной росписи.'):'';
    const holding=document.createElement('div');
    holding.className='gd-plate';
    holding.innerHTML=svg('svg',{viewBox:'0 0 900 360',preserveAspectRatio:'xMidYMid meet',
      class:'gd-art',role:'img','aria-labelledby':'gd-title gd-desc'},
      svg('title',{id:'gd-title'},escape(scene.place+' · '+point.label))+
      svg('desc',{id:'gd-desc'},escape('Условная иллюстрация. '+point.detail))+definitions()+sceneArt+
      rect(0,0,900,360,'url(#ground-shade)',{opacity:.37})+
      rect(0,0,900,360,'#92826e',{filter:'url(#ground-grain)',opacity:.085,'pointer-events':'none'}));
    container.replaceChildren(holding);
    const art=holding.firstElementChild;
    const modal=document.createElement('dialog');modal.className='gd-inspector';
    modal.setAttribute('aria-labelledby','gd-place');
    const header=document.createElement('header');
    header.innerHTML='<div><small></small><h2 id="gd-place"></h2></div>';
    header.querySelector('small').textContent=scene.place+' · '+scene.date;
    header.querySelector('h2').textContent=point.label;
    const canvas=document.createElement('div');canvas.className='gd-canvas';canvas.tabIndex=0;
    canvas.setAttribute('role','group');canvas.setAttribute('aria-label','Осмотр рисунка. Стрелки перемещают вид, плюс и минус меняют масштаб.');
    const footer=document.createElement('footer');footer.className='gd-controls';
    const notes=document.createElement('details');notes.className='gd-notes';
    const summary=document.createElement('summary');summary.textContent='О точке';
    const note=document.createElement('p');note.textContent=point.detail;
    const caveat=document.createElement('small');caveat.textContent='Условная иллюстрация · '+scene.precision;
    notes.append(summary,note,caveat);
    if(artworkNote){const credit=document.createElement('small');credit.textContent=artworkNote;notes.append(credit);}
    const previous=points[(index-1+points.length)%points.length], next=points[(index+1)%points.length];
    const navigate=(target,control)=>{
      const fromKeyboard=document.activeElement?.matches(':focus-visible');
      const expanded=modal.open;
      if(expanded){reopenAt={scene:scene.id,point:target.id,control};observer?.disconnect();}
      pickPoint(target.id);
      if(!expanded&&fromKeyboard)document.querySelector('.stage-ground > .gd-nav .'+control)?.focus({preventScroll:true});
    };
    function arrows(){
      const bar=document.createElement('div');bar.className='gd-nav';bar.setAttribute('role','group');bar.setAttribute('aria-label','Точки наблюдения');
      const counter=document.createElement('span');counter.className='gd-counter';counter.textContent=(index+1)+' / '+points.length;
      bar.append(button('‹','gd-arrow gd-prev',()=>navigate(previous,'gd-prev'),'Предыдущая точка — '+previous.label),counter,
        button('›','gd-arrow gd-next',()=>navigate(next,'gd-next'),'Следующая точка — '+next.label));
      return bar;
    }
    // Only the bounded viewBox changes during exploration. All tablet, mouse and
    // keyboard inputs therefore show details from the same underlying sheet.
    let cx=start[0],cy=start[1],zoom=1,w=900,h=360,drag=null;
    const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
    function camera(){
      const width=canvas.clientWidth,height=canvas.clientHeight;
      if(!width||!height)return;
      const ratio=width/height;
      h=Math.min(360,900/ratio)/zoom;w=h*ratio;
      cx=clamp(cx,w/2,900-w/2);cy=clamp(cy,h/2,360-h/2);
      art.setAttribute('viewBox',[cx-w/2,cy-h/2,w,h].join(' '));
      smaller.disabled=zoom<=1;larger.disabled=zoom>=3;
    }
    function magnify(factor){zoom=clamp(zoom*factor,1,3);camera();}
    const smaller=button('−','gd-scale',()=>magnify(1/1.4),'Отдалить');
    const larger=button('+','gd-scale',()=>magnify(1.4),'Приблизить');
    function reset(){cx=start[0];cy=start[1];zoom=1;camera();}
    function open(){
      container.dispatchEvent(new Event('fieldinspect',{bubbles:true}));
      canvas.append(art);
      modal.showModal();
      reset();
      canvas.focus({preventScroll:true});
    }
    let observer=null;
    const expand=button('⤢  Осмотреть','gd-expand',open,'Осмотреть на весь экран');
    expand.setAttribute('aria-haspopup','dialog');
    const close=button('Закрыть ×','gd-close',()=>modal.close());
    header.append(close);
    canvas.onpointerdown=e=>{
      if(e.button!==0||drag)return;
      drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);
    };
    canvas.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      cx-=(e.clientX-drag.x)*w/canvas.clientWidth;cy-=(e.clientY-drag.y)*h/canvas.clientHeight;
      drag.x=e.clientX;drag.y=e.clientY;camera();
    };
    canvas.onlostpointercapture=()=>{drag=null;};
    // The inspector pans its own drawing. Prevent native fling on touch browsers,
    // which otherwise consumes the first tap on a control after a fast pan.
    canvas.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
    canvas.addEventListener('keydown',e=>{
      const shifts={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
      if(shifts[e.key]){
        const [dx,dy]=shifts[e.key];cx+=dx*w*.12;cy+=dy*h*.12;camera();
      }else if(e.key==='+'||e.key==='=')magnify(1.4);
      else if(e.key==='-')magnify(1/1.4);
      else if(e.key==='Home')reset();
      else return;
      e.preventDefault();
    });
    const showPlate=()=>{
      if(openPlate)openPlate(plate);
      else container.closest('.groundpair')?.querySelector('.evidence-sheet')?.click();
    };
    footer.append(arrows(),smaller,larger,notes);
    if(plate)footer.append(button('Архив','gd-archive',showPlate,'Рассмотреть источник — '+plate.title));
    modal.append(header,canvas,footer);
    const previewNav=arrows();container.append(expand,previewNav,modal);
    // Layout also changes on rotation while the inspector is open.
    modal.addEventListener('close',()=>{
      observer?.disconnect();observer=null;drag=null;notes.open=false;
      holding.append(art);art.setAttribute('viewBox','0 0 900 360');
      if(container.isConnected)expand.focus({preventScroll:true});
    });
    const observe=()=>{observer?.disconnect();observer=new ResizeObserver(camera);observer.observe(canvas);};
    expand.addEventListener('click',observe);
    if(reopenAt?.scene===scene.id&&reopenAt.point===point.id){
      const target=reopenAt.control;reopenAt=null;open();observe();
      footer.querySelector('.'+target)?.focus({preventScroll:true});
    }else reopenAt=null;
  }
  return {render,plateForPoint};
})();
