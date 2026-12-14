import {objectScale,hasScale} from './object-scale.mjs';

export const compareStyles=`
  .compare-picker{display:grid;gap:6px;margin:0 0 12px;font-size:14px}
  .compare-picker label{margin:0;color:var(--ink)}
  .compare-picker select{min-width:0;width:100%;text-overflow:ellipsis;background:#19262e;padding:9px}
  .compare-picker .peer-info{border-left:2px solid #a8d4cf;padding:0 0 0 12px;margin:6px 0}
  .peer-info .meta{margin:4px 0;color:#d3e3e5}
  .peer-info a,.peer-info button{font-size:14px;padding:6px 8px}
  .peer-info button:first-child{padding:0;border:0;color:#afe2da;font-weight:600}
`;

// Cache the catalogue once per language and atlas. Build option nodes only
// when the visitor asks to compare, never on every render of an object.
const catalogue=new WeakMap();
function choices(atlas,lang){
  if(!catalogue.has(atlas))catalogue.set(atlas,new Map());
  const lists=catalogue.get(atlas);
  if(!lists.has(lang)){
    const collator=new Intl.Collator(lang,{numeric:true});
    lists.set(lang,[...atlas.list('artifacts'),...atlas.list('catalogue')]
      .filter(hasScale).sort((a,b)=>collator.compare(a.title[lang],b.title[lang])));
  }
  return lists.get(lang);
}

// View state belongs to this history entry, never to a route or the atlas.
export function mountScale(parent,record,lang,atlas,show,view){
  if(!hasScale(record))return;
  const t=(ru,en)=>lang==='ru'?ru:en;
  const node=(p,tag,text,cls)=>{
    const el=p.ownerDocument.createElement(tag);
    if(text)el.textContent=text;
    if(cls)el.className=cls;
    p.append(el);
    return el;
  };
  const plot=node(parent,'div',null,'scale-plot');
  objectScale(plot,record,lang);
  const items=choices(atlas,lang);
  if(items.length<2)return;
  const box=node(parent,'div',null,'compare-picker');
  const start=node(box,'button',t('Сравнить два предмета','Compare two objects'));
  start.type='button';
  start.dataset.compare=record.id;
  start.onclick=()=>{
    box.replaceChildren();
    const label=node(box,'label',t('Второй предмет для сравнения','Second object to compare'));
    const select=node(box,'select');
    select.id=label.htmlFor='compare-object';
    node(select,'option',t('Только первый предмет','First object only')).value='';
    for(const item of items){
      if(item.id===record.id)continue;
      const text=[item.title[lang],item.inventory].filter(Boolean).join(' · ');
      node(select,'option',text).value=item.id;
    }
    const info=node(box,'div');
    info.setAttribute('aria-live','polite');
    select.onchange=()=>{
      view.peer=select.value;
      const peer=select.value?atlas.get(select.value):null;
      plot.replaceChildren();
      objectScale(plot,record,lang,peer);
      info.replaceChildren();
      if(!peer)return;
      const panel=node(info,'div',null,'peer-info');
      const title=node(panel,'button','B · '+peer.title[lang]);
      title.type='button';
      title.onclick=()=>show(peer.id);
      node(panel,'div',[peer.holder&&atlas.get(peer.holder).title[lang],peer.inventory,peer.grade].filter(Boolean).join(' · '),'meta');
      const note=node(panel,'details');
      node(note,'summary',t('Данные второго предмета','Second object details'));
      node(note,'p',peer.text[lang]);
      if(peer.gaps?.[lang])node(note,'p',peer.gaps[lang],'meta');
      const line=node(panel,'div',null,'line');
      const link=node(line,'a',t('Источник размеров','Source for dimensions'));
      link.href=atlas.source(peer.catalog).url;
      link.target='_blank';
      link.rel='noopener noreferrer';
      const clear=node(line,'button',t('Убрать сравнение','Clear comparison'));
      clear.type='button';
      clear.onclick=()=>{select.value='';select.onchange();select.focus({preventScroll:true});};
    };
    if(view.peer){
      select.value=view.peer;
      select.onchange();
    }
    select.focus({preventScroll:true});
  };
  if(view.peer)start.click();
}
