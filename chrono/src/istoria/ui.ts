export const esc=(v:unknown='')=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
export const path=(route:string|number='')=>'#istoria'+(route!==''?'/'+route:'');
export function go(route:string|number=''){
 const target=path(route);
 if(location.hash!==target)location.hash=target;
}
const draw={
 back:'M20 12H4m7-7-7 7 7 7',next:'M4 12h16m-7-7 7 7-7 7',thin:'m9 6 6 6-6 6',close:'M6 6l12 12M18 6 6 18',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',check:'m4 13 5 5L20 6',book:'M12 6C9 3 5 3 2 4v15c3-1 7-1 10 1 3-2 7-2 10-1V4c-3-1-7-1-10 2v14',
 rotate:'M3 12a9 9 0 1 0 3-6M3 3v6h6',expand:'M3 9V3h6M21 9V3h-6M3 15v6h6M21 15v6h-6',
 search:'M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',bars:'M8 6h13M8 12h13M8 18h13M3 6h.1M3 12h.1M3 18h.1',
 medal:'M20 10a8 8 0 1 0-16 0 8 8 0 1 0 16 0M7 17l-1 5 6-2 6 2-1-5M9 10l2 2 4-4',
 hat:'M1 9l11-5 11 5-11 5L1 9ZM5 11v6c5 3 9 3 14 0v-6m3-1.5V17',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16 8l-2.5 5.5L8 16l2.5-5.5L16 8Zm-5 3 2 2',
 light:'M9 18c0-5-4-4-4-9a7 7 0 1 1 14 0c0 5-4 4-4 9H9Zm0 3h6',up:'m6 15 6-6 6 6',down:'m6 9 6 6 6-6',
 drag:'M2 12h20m-5-5 5 5-5 5M7 7l-5 5 5 5',pin:'M12 22c3-4 8-9 8-13A8 8 0 1 0 4 9c0 4 5 9 8 13ZM15 9a3 3 0 1 0-6 0 3 3 0 1 0 6 0Z',
 edit:'M4 20l1-5L17 3l4 4L9 19l-5 1Zm10-14 4 4',
};
export type Icon=keyof typeof draw;
export const icon=(name:Icon)=>`<svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="${draw[name]}"/></svg>`;
export const link=(to:string|number,label:string,cls='hi-link')=>`<a class="${cls}" href="${path(to)}">${esc(label)} ${icon('thin')}</a>`;
export const back=(to:string|number='',label='К началу')=>`<a class="hi-back" href="${path(to)}">${icon('back')} ${esc(label)}</a>`;
export function get<E extends HTMLElement=HTMLElement>(root:ParentNode,selector:string){
 const found=root.querySelector<E>(selector);
 if(!found)throw Error('Нет элемента '+selector);
 return found;
}
export function bind(root:ParentNode,selector:string,action:(el:HTMLElement)=>void){
 root.querySelectorAll<HTMLElement>(selector).forEach(b=>b.onclick=()=>action(b));
}
export const closeDialog=()=>document.querySelectorAll<HTMLDialogElement>('dialog.hi-layer').forEach(d=>d.close());
export function sheet(heading:string,body:string){
 const layer=document.createElement('dialog');
 layer.className='hi-layer';layer.setAttribute('aria-label',heading);
 layer.innerHTML=`<div class="hi-layer-line"><h2>${esc(heading)}</h2><button aria-label="Закрыть" class="hi-round" data-shut>${icon('close')}</button></div><div class="hi-text">${body}</div>`;
 document.body.append(layer);layer.onclose=()=>layer.remove();bind(layer,'[data-shut]',()=>layer.close());
 layer.addEventListener('click',e=>{
  if(e.target!==layer)return;
  const r=layer.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)layer.close();
 });
 layer.showModal();return layer;
}
export function copyText(label:string,button:HTMLElement){
 const fallback=()=>sheet('Скопируй текст',`<textarea rows="5" readonly>${esc(label)}</textarea>`).querySelector('textarea')?.select();
 if(!navigator.clipboard){fallback();return}
 void navigator.clipboard.writeText(label).then(()=>{button.textContent='Скопировано'},fallback);
}
