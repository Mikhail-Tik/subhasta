import type { Vector2 } from 'three';
import { ramp } from './reaction';
import { signAt,sites } from './lattice';
import { type Bond, centre, near } from './bond';

export function readout(root:HTMLElement){
  const holder=document.createElement('div');
  holder.className='s-points';
  const spots=Array.from({length:10},()=>{
    const span=document.createElement('span');
    holder.append(span);return span;
  });
  root.append(holder);
  return (b:Bond|undefined)=>{
    holder.hidden=!b?.inside;
    if(!b?.inside)return;
    const scale=root.clientHeight/(2*b.half);
    let i=0;
    function label(p:Vector2,text:string,k:number,alpha=1,below=false){
      if(alpha<.02)return;
      const span=spots[i++]!;
      span.hidden=false;
      const style=span.style;
      if(span.textContent!==text)span.textContent=text;
      style.fontSize=Math.max(13,k*scale)+'px';
      style.opacity=String(alpha);
      const x=p.x-(below&&b?.portrait?1.19:0);
      const y=-p.y+(below?(b?.portrait?1.02:1.56):0);
      style.transform='translate(-50%,-50%) translate('+x*scale+'px,'+y*scale+'px)';
    }
    if(b.atoms){
      const ion=b.transfer>.44;
      const a=b.reveal;
      label(b.donor,ion?'Na⁺':'Na',.251,a);
      label(b.acceptor,ion?'Cl⁻':'Cl',.251,a);
      const shells=a*(1-ramp(0,.43,b.join));
      label(b.donor,ion?'2, 8':'2, 8, 1',.146,shells,true);
      label(b.acceptor,ion?'2, 8, 8':'2, 8, 7',.146,shells,true);
    }else if(b.phase==='add'){
      for(const k of b.filled)label(b.projected(k),signAt(sites[k]!)>0?'Na⁺':'Cl⁻',.225);
      label(b.moving,b.charge>0?'Na⁺':'Cl⁻',.255);
    }else if(b.phase==='grow'){
      const alpha=1-ramp(2.13,2.73,b.time);
      label(b.projected(centre),'Cl⁻',.235,alpha);
      for(const k of near)label(b.projected(k),'+',.32,b.size(k)*alpha);
    }
    for(;i<spots.length;i++)spots[i]!.hidden=true;
  };
}
