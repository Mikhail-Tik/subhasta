import { angle, clamp, lines, type Sample } from './physics';

export type Lesson = 'lamp' | 'spark' | 'salt' | 'match' | 'search';
export const ink = (nm:number) => nm<410?'#7241ff':nm<440?'#9750ff':nm<471?'#1754ff':nm<480?'#2387ff':
  nm<490?'#1bbdff':nm<513?'#00ff99':nm<520?'#39ff71':nm<540?'#9aff54':nm<580?'#e0ff23':nm<600?'#ffbf13':'#ff3614';
export const position = (nm:number) => (angle(nm)-angle(392))/(angle(670)-angle(392));
export const aperture = (slit:number) => 1.55+slit**2*18;
export const signatures = ['zinc','sodium'] as const;
export type Known = typeof signatures[number];
export function identify(unknown:Known, candidate:Known) {
  const values = lines[candidate];
  return lines[unknown].length===values.length && lines[unknown].every(([nm],i)=>values[i][0]===nm);
}

// A zinc negative: ONLY cover the parts occupied by zinc. No special-case clearance for gallium.
export const shadeAt = (nm:number, zero:number, span:number, width:number) =>
  lines.zinc.some(([z])=>Math.abs(Math.tan(angle(z)-angle(zero))*span - Math.tan(angle(nm)-angle(zero))*span)<width);

export interface OpticalState {
  lesson:Lesson;
  unknown:Known;
  offset:number;
  stencil:number;
  choice:number;
}
export const opticalState=():OpticalState=>({lesson:'lamp',unknown:'zinc',offset:0,stencil:0,choice:-1});

export function lessonField(c:CanvasRenderingContext2D,w:number,h:number,slit:number,mode:OpticalState){
  const upright=w<h, span=Math.min(w*.78,h*1.42), unit=span/1000;
  const height=Math.min(h*.34,span*.47);
  const size=Math.max(14,Math.min(w/18,h*.041));
  const width=aperture(slit)*unit;
  const name=(text:string,x:number,y:number)=>{
    c.fillStyle='#eddec0';c.font='500 '+size+'px "Manrope", sans-serif';c.textAlign='center';c.fillText(text,x,y);
  };
  const bright=(x:number,y:number,l:number,ink:string,alpha:number)=>{
    c.save();c.globalCompositeOperation='lighter';
    const beam=(r:number,color:string,a:number)=>{
      const g=c.createLinearGradient(x-r,0,x+r,0);
      g.addColorStop(0,color+'00');g.addColorStop(.5,color);g.addColorStop(1,color+'00');
      c.fillStyle=g;c.globalAlpha=alpha*a;c.fillRect(x-r,y-l/2,2*r,l);
    };
    beam(56*unit+width,ink,.23);beam(12*unit+width,ink,.53);
    beam(1.5*width,ink,1);beam(.6*width,'#fff7e4',.84);c.restore();
  };
  function project(sample:Exclude<Sample,'ore'>,left:number,y:number,length:number,scale:number) {
    for(const [nm,k] of lines[sample])bright(left+position(nm)*scale,y,length,ink(nm),.46+k*.53);
  }
  if(mode.lesson==='match'){
    const u=Math.min(h*.15,w*.158), b=u*.82, left=-span*.24, length=span*.68;
    for(const [i,k] of signatures.entries()){
      const y=(i?1:-1)*u;
      c.fillStyle='#090b10';c.fillRect(-span/2,y-b/2,span,b);
      c.strokeStyle='#635341';c.strokeRect(-span/2,y-b/2,span,b);
      name(i?'Натрий':'Цинк',-span*.37,y+.34*size);
      project(k,left,y,b*.77,length);
    }
    const y=mode.offset*u;
    c.fillStyle='#ecc78b0e';c.fillRect(-span/2,y-b/2,span,b);
    c.strokeStyle='#e2be82';c.lineWidth=Math.max(1,unit*1.7);c.strokeRect(-span/2,y-b/2,span,b);
    if(Math.abs(mode.offset)<.42)name('↕  Проба',-span*.37,y+.34*size);
    for(const [nm] of lines[mode.unknown]){
      const x=left+length*position(nm);
      bright(x,y,b*.7,ink(nm),.94);
      c.fillStyle='#fff4cc';c.fillRect(x-Math.max(unit,1),y-b*.49,2*unit,b*.98);
    }
    return;
  }
  const left=-span*.45;
  if(mode.lesson==='lamp'){
    // One continuous field. Integrate neighbouring slit images, so the edges
    // broaden and different colours overlap as the jaws are separated.
    const rainbow=c.createLinearGradient(left,0,left+span*.9,0);
    const stops:[number,string][]=[[392,'#422195'],[404,'#7038eb'],[418,'#953eff'],[442,'#3947ff'],[471,'#008bff'],
      [491,'#04f4e7'],[523,'#58ef55'],[558,'#cce82a'],[583,'#ffda21'],[616,'#ff7521'],[650,'#ea290d'],[670,'#8b120a']];
    for(const [n,color] of stops)rainbow.addColorStop(clamp(position(n)),color);
    c.save();
    c.globalCompositeOperation='lighter';c.fillStyle=rainbow;
    const breadth=(2+slit*slit*117)*unit;
    for(let i=-24;i<=24;i++){
      c.save();c.translate(i*breadth/24,0);c.globalAlpha=.021;
      c.fillRect(left,-height*.5,.9*span,height);c.restore();
    }
    c.globalAlpha=slit*.17;c.fillStyle='#dfd1c7';c.fillRect(left,-height*.5,.9*span,height);
    c.restore();
  } else project(mode.lesson==='salt'?'sodium':'zinc',left,0,height,.9*span);
  const g=c.createLinearGradient(0,-height*.5,0,height*.5);
  for(const [at,opacity] of [[0,1],[.06,.18],[.45,0],[.94,.18],[1,1]])g.addColorStop(at,'rgba(5,6,10,'+opacity+')');
  c.fillStyle=g;c.fillRect(-span*.6,-height*.5,span*1.2,height);
  if(mode.lesson!=='lamp') {
    for(const [nm] of lines[mode.lesson==='salt'?'sodium':'zinc']){
      const x=left+position(nm)*span*.9;
      c.fillStyle=ink(nm);c.fillRect(x-Math.max(1,unit),height*.56,unit*2,height*.05);
    }
  }
  name(mode.lesson==='lamp'?'Свет лампы':mode.lesson==='salt'?'Натрий':'Цинк',0,-height*.5-size*(upright?.81:1.2));
}

/** Pixel offsets of line centres that can actually be pointed to in the
 * search field. Discard occulted zinc and off-axis marks. In the second
 * exposure keep both Ga lines ahead of the comparison spectrum. */
export function visibleMarks(w:number,h:number,centre:number,sample:Sample,mode:OpticalState,second:boolean){
  const R=Math.min(w*.476,h*.88), f=Math.min(w*.845,h*1.55)/.142;
  const x=(nm:number)=>f*Math.tan(angle(nm)-angle(centre));
  const near=(a:number,b:number)=>Math.abs(a)-Math.abs(b);
  const known=sample==='ore'?'zinc':sample;
  const visible=(p:number)=>Math.abs(p)<R*.94;
  const marks=lines[known].map(([nm])=>x(nm)).filter(visible).filter(p=>
    sample!=='ore'||!mode.stencil||p>=(2*mode.stencil-1)*R).sort(near);
  if(sample!=='ore')return marks;
  const violet=lines.gallium.slice(0,second?2:1).map(([nm])=>x(nm)).filter(visible);
  return second?[...violet,...marks]:[...marks,...violet];
}
