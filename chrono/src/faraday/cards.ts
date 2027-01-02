import { card } from '../znat/card';
import type { Thing } from '../znat/thing';
import { nodes } from '../../briefs/fizika-faradej/setka.json';
import { katushka } from './katushka';
import { magnit } from './magnit';
import { strelka } from './strelka';
import type { Part } from './network';

const parts: Record<Part,Thing>={katushka,magnit,strelka};
const signs={
  katushka:'<path d="M2 23h5c0-10 6-10 6 0 0-10 6-10 6 0 0-10 6-10 6 0 0-10 6-10 6 0h5"/>',
  magnit:'<g transform="rotate(-32 19 19)"><rect x="4" y="14" width="30" height="10" rx="2"/><path d="M11 14v10m3-10v10m13-10v10"/></g>',
  strelka:'<circle cx="19" cy="19" r="14"/><path d="m11 27 6-10 10-6-6 10Z"/>'
};

// Keep the shared card unchanged. Only these instruments need a symbol
// instead of an element cell, and destinations inside the current lesson.
export function instruments(root:HTMLElement, canvas:HTMLElement, pause:(on:boolean)=>void, signal:AbortSignal) {
  const facts=card(root,{open:()=>pause(true),close:()=>pause(false)});
  let id:Part='katushka';
  function show(next:Part) {
    id=next;
    root.dataset.part=id;
    facts.show(parts[id],canvas);
  }
  const decorate=new MutationObserver(()=>{
    const box=facts.box;
    if (!facts.shown) return;
    if (box.dataset.layer==='must') {
      box.querySelector('.zn-head')!.insertAdjacentHTML('afterbegin',
        '<span class="zn-cell"><svg viewBox="0 0 38 38" aria-hidden="true">'+signs[id]+'</svg></span>');
      return;
    }
    const node=nodes.find(n=>n.id===id)!;
    box.querySelectorAll('section').forEach((section,i)=>{
      const edge=node.more[i];
      const next=edge.to.id;
      const door=document.createElement(Object.hasOwn(parts,next)?'button':'div');
      door.className='fa-near';
      const label=document.createElement('span');
      label.textContent=edge.to.name;
      door.append(label,edge.to.why);
      if (door instanceof HTMLButtonElement) {
        label.append('  ›');
        door.onclick=()=>show(next as Part);
      }
      const sources=section.querySelector('.zn-srcs')!;
      // Move the citation(s) for this edge directly below the reason.
      // Other citations stay with the chapter text.
      const refs=document.createElement('div');
      refs.className='zn-srcs';
      for (const key of edge.src) {
        const source=parts[id].sources[key]!;
        const link=[...sources.querySelectorAll('a')].find(a=>a.textContent===source.name);
        if (link) refs.append(link);
      }
      section.append(door,refs);
    });
  });
  decorate.observe(facts.box,{childList:true});
  signal.addEventListener('abort',()=>{decorate.disconnect();facts.dispose();},{once:true});
  return {show,hide:facts.hide};
}
