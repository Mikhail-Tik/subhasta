import * as T from 'three';

// The overlay knows nothing about a particular stop, its clock or its rig.
// A scene supplies points in world space only when the reader opens a view.
export type Note={what:string;why:string;at?:T.Vector3};
export interface View {
  where:string;
  route:string;
  notes:Note[];
  sources:string;
}
export function projectNotes(notes:Note[],camera:T.Camera){
  camera.updateMatrixWorld();
  const view=notes.map(note=>{
    const p=note.at?.clone().project(camera);
    const seen=p&&Math.abs(p.x)<.965&&Math.abs(p.y)<.945&&Math.abs(p.z)<1;
    return {...note,point:p&&seen?{x:.5+.5*p.x,y:.5-.5*p.y}:undefined};
  });
  // Do not point through the back of the viewer, or to an object
  // outside the picture. Keep the explanation if the view is empty.
  const visible=view.filter(n=>n.point);
  return [...visible,...view.filter(n=>!n.point).slice(0,Math.max(0,3-visible.length))].slice(0,4);
}

export function fieldNotes(canvas:HTMLCanvasElement,signal:AbortSignal,freeze:(on:boolean)=>void){
  const host=canvas.parentElement!;
  const panel=document.createElement('section'),handle=document.createElement('button');
  panel.className='way-notes';panel.hidden=true;
  panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Что я вижу');
  panel.setAttribute('aria-modal','true');
  handle.className='way-handle';handle.textContent='Что я вижу';
  handle.setAttribute('aria-keyshortcuts','I');
  const style=document.createElement('style');
  style.textContent=`
    .way-handle,.way-notes{position:absolute;font:500 clamp(16px,1.28vw,28px)/1.29 var(--sans);color:#fff1d9;z-index:115}
    .way-handle{right:2.4%;bottom:3%;pointer-events:none;border:1px solid #ffe0ae70;border-radius:18px;background:#191611de;padding:.42em .87em;cursor:pointer;opacity:0;transition:opacity .23s}
    .way-handle:focus-visible,.way-handle:hover,.way-handle[data-here]{opacity:1;pointer-events:auto}
    [data-road]:has(.way-prompt:not([hidden]),.rm-talk:not([hidden]),.rm-desk:not([hidden])) .way-handle{bottom:auto;top:2.65%}
    .way-notes{inset:0;background:linear-gradient(#090e14bd,transparent 21%,transparent 76%,#0d0c0a91);text-shadow:0 1px 4px #080501;overflow:hidden}
    .way-notes[hidden],.way-handle[hidden]{display:none}
    .way-notes>header{position:absolute;top:3%;left:3%;max-width:81%;display:grid;gap:.22em}
    .way-notes b,.way-notes h2{font:600 clamp(24px,2.2vw,44px)/1.04 var(--serif);color:#ffdda2;letter-spacing:0;margin:0}
    .way-notes b{font-size:1.47em;display:block;margin-bottom:.15em}
    .way-notes button{cursor:pointer;font:inherit;color:inherit;padding:.4em .77em;background:#17130ece;border-radius:4px;border:1px solid #ffdcaa60}
    .way-notes .way-back{position:absolute;right:2.4%;top:3%}
    .way-notes article,.way-notes aside{background:rgba(21,18,15,.9);position:absolute;box-sizing:border-box;border-radius:4px;padding:.65em .91em}
    .way-notes article{max-width:24%;border-left:2px solid #d8af72}
    .way-notes aside{right:3%;bottom:10%;max-width:min(88%,35em)}
    .way-notes footer{position:absolute;bottom:2.4%;left:3%;right:2.4%;display:flex;align-items:center;justify-content:space-between;font-size:.91em}
    .way-notes svg{position:absolute;inset:0;pointer-events:none;width:100%;height:100%;filter:drop-shadow(0 1px 2px #100900)}
    @media(max-width:800px),(max-height:520px){
      .way-notes{font-size:clamp(12px,2.4vw,15px)}
      .way-notes article{max-width:36%;padding:.36em .45em}
      .way-notes h2,.way-notes b{font-size:1.19em}
      .way-notes>header{max-width:68%}
      .way-notes button{padding:.28em .45em}
    }`;
  let get:((camera:T.Camera)=>View)|undefined,eye:T.Camera|undefined,hide=0,previous:HTMLElement|null=null;
  host.append(style,handle,panel);
  const node=<K extends keyof HTMLElementTagNameMap>(type:K,parent:HTMLElement,title='')=>{
    const el=document.createElement(type);el.textContent=title;parent.append(el);return el;
  };
  const ns='http://www.w3.org/2000/svg';
  function render(){
    if(!eye||!get)return;
    const view=get(eye),w=panel.clientWidth,h=panel.clientHeight;
    const narrow=w<800||h<520;
    const notes=projectNotes(view.notes,eye).slice(0,narrow?3:4);
    panel.replaceChildren();
    const head=node('header',panel);
    node('h2',head,view.where);
    node('span',head,view.route);
    const back=node('button',panel,'Вернуться');back.className='way-back';back.onclick=close;
    const svg=document.createElementNS(ns,'svg');panel.append(svg);
    const foot=node('footer',panel);
    node('span',foot,'Реконструкция · пауза');
    const why=node('button',foot,'Источники');
    const list=node('aside',panel,view.sources);list.hidden=true;
    why.onclick=()=>{list.hidden=!list.hidden;why.setAttribute('aria-expanded',String(!list.hidden));};
    const groups=[0,0],gap=w*.029;
    const y0=Math.max(head.offsetTop+head.offsetHeight+13,h*.18),y1=foot.offsetTop-8;
    const cards=notes.map((note,rank)=>{
      const el=node('article',panel);node('b',el,note.what);node('span',el,note.why);
      const x=note.point?.x??(rank%2),y=note.point?.y??.8;
      return {el,x,y,point:note.point};
    });
    cards.sort((a,b)=>a.x-b.x);
    // Enumerate the small set of splits. Match top to top on each
    // margin. Penalise crossings and candidates that would cover a tip.
    const layouts:{left:boolean;row:typeof cards[number];top:number}[][]=[];
    for(let mask=0;mask<1<<cards.length;mask++){
      const slots=cards.map((row,j)=>({left:!!(mask&(1<<j)),row,top:0}));
      const n=slots.filter(s=>s.left).length;
      if(n>2||cards.length-n>2)continue;
      groups.fill(0);
      for(const entry of slots.sort((a,b)=>a.row.y-b.row.y)){
        const side=entry.left?0:1,one=entry.left?n===1:cards.length-n===1;
        entry.top=y0+(y1-y0)*(one?T.MathUtils.clamp((entry.row.y*h-y0)/(y1-y0),.23,.77):.31+.48*groups[side]++);
      }
      layouts.push(slots);
    }
    function cost(slots:typeof layouts[number]){
      let cost=0;
      for(const {row,left,top} of slots){
        const edge=gap+row.el.offsetWidth;
        const x=left?edge:w-edge,tx=row.x*w,ty=row.y*h;
        cost+=Math.hypot(tx-x,ty-top);
        if(!row.point)continue;
        for(const other of slots){
          if(other.row.point&&Math.abs(other.row.y*h-top)<row.el.offsetHeight/2+13&&
             (left?other.row.x:1-other.row.x)*w<edge+15)cost+=w;
          if(other.row===row||!other.row.point)continue;
          const px=other.left?gap+other.row.el.offsetWidth:w-gap-other.row.el.offsetWidth;
          const cross=(a:number,b:number,c:number,d:number)=>a*d-b*c;
          const rx=tx-x,ry=ty-top,sx=other.row.x*w-px,sy=other.row.y*h-other.top;
          const d=cross(rx,ry,sx,sy);
          const u=cross(px-x,other.top-top,sx,sy)/d,v=cross(px-x,other.top-top,rx,ry)/d;
          if(u>0&&u<1&&v>0&&v<1)cost+=w;
        }
      }
      return cost;
    }
    const best=layouts.map(items=>({items,score:cost(items)})).sort((a,b)=>a.score-b.score)[0];
    for(const {row,left,top} of best.items){
      const {el,point}=row;
      const y=Math.max(y0,Math.min(top-el.offsetHeight/2,y1-el.offsetHeight));
      el.style.top=y+'px';el.style[left?'left':'right']=gap+'px';
      if(!point)continue;
      const tx=point.x*w,ty=point.y*h;
      const right=left?gap+el.offsetWidth:w-gap,from=right-(left?0:el.offsetWidth);
      let ax=from,ay=y+el.offsetHeight*.5;
      if(tx>right-el.offsetWidth-10&&tx<right+10){
        ax=right-el.offsetWidth*.5;ay=y+(ty<top?0:el.offsetHeight);
        if(ty>y-8&&ty<y+el.offsetHeight+8){
          const dst=ty>top?ty-el.offsetHeight-33:ty+33;
          if(dst>y0&&dst+el.offsetHeight<y1){el.style.top=dst+'px';ay+=dst-y;}
          else continue;
        }
      }
      const dx=tx-ax,dy=ty-ay,len=Math.hypot(dx,dy);
      if(len<10)continue;
      const path=document.createElementNS(ns,'path');
      const ux=dx/len,uy=dy/len,r=Math.min(12,w*.0086);
      path.setAttribute('d',`M${ax} ${ay}L${tx} ${ty}l${-r*ux-r*.47*uy} ${-r*uy+r*.47*ux}M${tx} ${ty}l${-r*ux+r*.47*uy} ${-r*uy-r*.47*ux}`);
      path.setAttribute('stroke','#ffdda2');path.setAttribute('stroke-width','1.6');
      path.setAttribute('fill','none');svg.append(path);
    }
    back.focus({preventScroll:true});
  }
  function close(){
    if(panel.hidden)return;
    panel.hidden=true;handle.hidden=false;
    delete host.dataset.explain;
    freeze(false);
    (previous?.isConnected&&previous!==handle?previous:canvas).focus({preventScroll:true});
  }
  function toggle(){
    if(!panel.hidden){close();return;}
    if(!eye||!get)return;
    previous=document.activeElement as HTMLElement|null;
    freeze(true);
    host.dataset.explain='';panel.hidden=false;handle.hidden=true;
    render();
  }
  function key(e:KeyboardEvent){
    if((e.altKey||e.metaKey||e.ctrlKey)&&panel.hidden)return false;
    const flip=e.code==='KeyI';
    if(panel.hidden&&!flip)return false;
    if(panel.hidden&&e.target instanceof HTMLElement&&e.target.closest('input,textarea,[contenteditable]'))return false;
    e.stopImmediatePropagation();e.preventDefault();
    if(e.repeat)return true;
    if(flip||e.key==='Escape')toggle();
    else if(e.code==='Space'||e.key==='Enter'){
      if(document.activeElement instanceof HTMLButtonElement&&panel.contains(document.activeElement))document.activeElement.click();
      else close();
    }else if(e.key==='Tab'){
      const pair=panel.querySelectorAll('button');pair[document.activeElement===pair[0]?1:0]?.focus();
    }
    return true;
  }
  const life={signal};
  handle.onclick=toggle;
  const reveal=()=>{
    if(!panel.hidden)return;
    handle.dataset.here='';
    window.clearTimeout(hide);
    hide=window.setTimeout(()=>{delete handle.dataset.here;},2450);
  };
  host.addEventListener('pointermove',e=>{if(!e.buttons)reveal();},life);
  host.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')reveal();},life);
  window.addEventListener('resize',()=>{if(!panel.hidden)render();},life);
  signal.addEventListener('abort',()=>{
    window.clearTimeout(hide);style.remove();handle.remove();panel.remove();delete host.dataset.explain;
  },{once:true});
  return {key,bind(read:(cam:T.Camera)=>View){get=read;},camera(cam:T.Camera){eye=cam;},get open(){return !panel.hidden;}};
}
