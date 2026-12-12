/* ---- v37: the time machine. A battle of FIELD.battles (src/data_field.js, made by tools/gen_field.py from data/research/v37/) opens as
   a field of its own above the globe: the ground seen from a low flight or from above, the hour of the day on a rail (the sky, the sun,
   the morning fog as the record gives them), the corps where they stood at that hour (moving between the hours the sources give), the
   smoke where the lines met, the earthworks, villages, streams and roads, the people of the day where they were (the emperor, the
   commanders, the militia, the surgeons, the villagers), the hour told with the voices of those who were there; a unit opens its
   soldier — drawn in his army's colours from the uniform record — with what he carried, what he fired and what he ate. "Today" shows
   the monuments raised later and the photographs of the field. The Soldiers of 1812 open the same figure for every army and arm.
   Bilingual through ruT/ruTT (russia.js). Names: fld*, FLD. ---- */
const FLDX=(typeof FIELD==='object'&&FIELD)?FIELD:{battles:{},uniforms:[],weapons:[],rations:[],life:[],armies:[],weather:[]};
const FLD={on:false,id:null,b:null,min:6*60,play:false,view:'ground',now:false,head:255,zoom:1,sel:null,hover:null,raf:0,t0:0,drag:null,smoke:[],hits:[],last:0};
const fldHM=s=>{if(s&&typeof s==='object')s=s.en||s.ru;const m=String(s||'').match(/(\d{1,2})[:.h](\d{2})/);return m?(+m[1])*60+(+m[2]):null;};
const fldM=x=>x&&typeof x.m==='number'?x.m:fldHM(x&&x.h);   /* minutes from 00:00 of the battle's first day (gen_field.py sets m; a battle may run over several days) */
const fldFmt=m=>{const d=Math.floor(m/1440),r=((m%1440)+1440)%1440,hm=`${String(Math.floor(r/60)).padStart(2,'0')}:${String(Math.floor(r%60)).padStart(2,'0')}`;const days=(FLD.b&&FLD.b.days)||[];if(days.length<2||!days[d])return hm;const [,mo,da]=days[d].split('-');return `${+da}.${mo} · ${hm}`;};
const fldUni=id=>FLDX.uniforms.find(u=>u.id===id)||null;
const fldWeap=id=>FLDX.weapons.find(w=>w.id===id)||null;
const fldArmy=id=>FLDX.armies.find(a=>a.id===id)||null;
const fldHas=id=>{const b=FLDX.battles&&FLDX.battles[id];return !!(b&&b.field&&b.field.center&&(b.units||[]).length>=3&&(b.hours||[]).length>=3);};
/* where a unit stands at a minute: between its two nearest stated hours, eased */
function fldAt(list,min){const a=(list||[]).map(x=>({m:fldM(x),ll:x.ll})).filter(x=>x.m!=null&&x.ll).sort((p,q)=>p.m-q.m);if(!a.length)return null;if(min<=a[0].m)return a[0].ll;if(min>=a[a.length-1].m)return a[a.length-1].ll;
  for(let i=0;i<a.length-1;i++)if(min>=a[i].m&&min<=a[i+1].m){const t=(min-a[i].m)/(a[i+1].m-a[i].m),e=t*t*(3-2*t);return [a[i].ll[0]+(a[i+1].ll[0]-a[i].ll[0])*e,a[i].ll[1]+(a[i+1].ll[1]-a[i].ll[1])*e];}return a[0].ll;}
/* the sky by the minute: night, dawn, day, dusk; the fog of the record's morning */
function fldSky(min,b){const day0=min<1440;min=((min%1440)+1440)%1440;const rise=fldHM(b.sun&&b.sun.rise)||6*60,set=fldHM(b.sun&&b.sun.set)||18*60+40;const P={night:[[14,18,32],[28,34,52]],dawn:[[226,150,110],[112,122,160]],day:[[150,186,222],[206,224,236]],dusk:[[220,120,80],[96,92,130]]};
  const mix=(a,c,t)=>a.map((v,i)=>[0,1,2].map(k=>Math.round(v[k]+(c[i][k]-v[k])*t)));let top;
  if(min<rise-40)top=P.night;else if(min<rise)top=mix(P.night,P.dawn,(min-rise+40)/40);else if(min<rise+90)top=mix(P.dawn,P.day,(min-rise)/90);else if(min<set-60)top=P.day;else if(min<set)top=mix(P.day,P.dusk,(min-set+60)/60);else if(min<set+50)top=mix(P.dusk,P.night,(min-set)/50);else top=P.night;
  const lit=min<rise-30||min>set+40?.25:min<rise+30?.6:min>set-20?.65:1;const fogged=day0&&(b.fogUntil||0)>min;const fog=fogged?Math.min(.75,(b.fogUntil-min)/150):0;return {top:top[0],bot:top[1],lit,fog,sun:min>rise-10&&min<set+10?(min-rise)/(set-rise):null};}
/* the local plane: metres east and north of the field's centre */
function fldXY(ll,b){const c=b.field.center;return [(ll[0]-c[0])*111320*Math.cos(c[1]*Math.PI/180),(ll[1]-c[1])*110540];}
function fldProj(p,W,H){if(FLD.view==='top'){const k=Math.min(W,H)/7200*FLD.zoom;return [W/2+p[0]*k,H*.54-p[1]*k,1,k];}
  const th=FLD.head*Math.PI/180,f=[Math.sin(th),Math.cos(th)],r=[Math.cos(th),-Math.sin(th)];const back=4600/FLD.zoom;const cx=-f[0]*back,cy=-f[1]*back;
  const dx=p[0]-cx,dy=p[1]-cy;const v=dx*f[0]+dy*f[1],u=dx*r[0]+dy*r[1];if(v<120)return null;const F=W*.95,camH=1100/FLD.zoom,hor=H*.30;const s=F/v;return [W/2+u*s,hor+camH*s,v,s];}
/* v46: a battle that ChronoGlobe (chrono/) has on its measured ground opens there — the relief, the plan of the time tied to it, the
   corps battalion by battalion, the smoke, the narrator. This canvas scheme stays for the battles ChronoGlobe has not reached yet, and
   inside an artifact, where the chrono/ folder is not published beside the page. */
/* These are Terminal entry IDs. ChronoGlobe owns the camera, the epoch registry and all further switches. */
const FLD_CHRONO=new Set(['borodino','smolensk','moscow','petersburg','bastille-1789','notre-dame-1789']);
const fldChrono=id=>FLD_CHRONO.has(id)&&!inArtifact()?'chrono/#ground-'+id:null;
let fldPlayer=null;
/* Embed the existing, same-origin player. Keep the globe, open card, selected year and its scroll position.
   No page copies. On return, removing the frame releases its WebGL and audio resources. */
function fldEnterGround(href){
  if(fldPlayer){fldPlayer.frame.focus();return true;}
  const panel=document.createElement('dialog');
  if(typeof panel.showModal!=='function'){location.href=href;return true;}
  const opener=rememberOpener(panel);
  const label=ruTT('ChronoGlobe · Ground 1:1','ChronoGlobe · Земля 1:1');
  panel.setAttribute('aria-label',label);
  panel.className='fld-player';
  panel.style.cssText='position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;box-sizing:border-box;padding:env(safe-area-inset-top,0px) 0 0;margin:0;border:0;background:#07090d;color:#f2ece1;overflow:hidden';
  panel.innerHTML=`<div style="display:flex;align-items:center;justify-content:space-between;height:32px;border-bottom:1px solid #ffffff26;padding:0 15px;font:500 12px/1 system-ui">
    <button type="button" data-fld-return style="height:100%;font:inherit;color:#efd399">← ${ruTT('Back to the globe','К глобусу')}</button>
    <a target="_blank" rel="noopener" style="color:inherit" title="${esc(ruTT('Open in new tab','Открыть в новой вкладке'))}">ChronoGlobe <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M2 10 10 2M3 2h7v7"/></svg></a>
  </div>`;
  const frame=document.createElement('iframe'),direct=panel.querySelector('a');
  frame.title=label;
  frame.style.cssText='display:block;width:100%;height:calc(100% - 33px);border:0';
  frame.allowFullscreen=true;
  direct.href=frame.src=href;
  const directLink=()=>{try{direct.href='chrono/'+(frame.contentWindow.location.hash||'');}catch(_){direct.href=href;}};
  direct.addEventListener('pointerdown',directLink);
  direct.addEventListener('focus',directLink);
  direct.addEventListener('click',directLink);
  let pushed=false;
  const back=()=>{if(!history.state?.fldPlayer){pushed=false;panel.close();}};
  panel.querySelector('[data-fld-return]').addEventListener('click',()=>panel.close());
  panel.addEventListener('close',()=>{
    window.removeEventListener('popstate',back);
    panel.remove();
    fldPlayer=null;
    if(pushed&&history.state?.fldPlayer)history.back();
    window.dispatchEvent(new CustomEvent('subhasta-ground',{detail:false}));
    returnFocus(opener);
  },{once:true});
  try{history.pushState({fldPlayer:true},'',location.href);pushed=true;}catch(_){/* a restricted viewer can still use the return button */}
  if(pushed)window.addEventListener('popstate',back);
  fldPlayer={panel,frame};
  window.dispatchEvent(new CustomEvent('subhasta-ground',{detail:true}));
  panel.append(frame);
  document.body.append(panel);
  panel.showModal();
  frame.focus();
  return true;
}
/* v52: the best view the time machine has of each battle, so that none is a dead end. ChronoGlobe's ground at 1:1 first (Borodino, and
   Shevardino, whose redoubt stands on the same measured field); while the ground of the others is in the works: ChronoGlobe's plan by the
   hours (the battles of its cartridge — Красный is `krasnoi` here, `krasnoe` there) or the chapter of its film; then the scheme of v37;
   then the battle's card on the globe. Inside an artifact the chrono/ folder is not beside the page: the scheme or the globe. */
const FLD_CHRONO_VIEW={shevardino:['ground','chrono/#ground-borodino'],maloyaroslavets:['plan','chrono/#plan-maloyaroslavets'],krasnoi:['plan','chrono/#plan-krasnoe'],berezina:['plan','chrono/#plan-berezina'],tarutino:['film','chrono/#tarutino']};
const FLD_VIEW_NAME={ground:['the ground 1:1','земля 1:1'],plan:['the plan by the hour','план по часам'],film:['a chapter of the film','глава фильма'],scheme:['a scheme','схема'],globe:['on the globe','на глобусе']};
function fldView(id){const g=fldChrono(id);if(g)return {k:'ground',href:g};const v=FLD_CHRONO_VIEW[id];if(v&&!inArtifact())return {k:v[0],href:v[1]};if(fldHas(id))return {k:'scheme',href:null};return {k:'globe',href:null};}
const fldViewName=k=>{const n=FLD_VIEW_NAME[k]||[k,k];return typeof ruL==='function'&&ruL()==='ru'?n[1]:n[0];};
/* the battle's best view, opened: ChronoGlobe by its link, else the scheme, else the battle's card on the globe */
function fldGo(id){const v=fldView(id);if(v.k==='ground')return fldEnterGround(v.href);if(v.href){location.href=v.href;return true;}if(v.k==='scheme')return fldOpen(id,{scheme:true});if(typeof ru12Battle==='function'){ru12Battle(id);return true;}return false;}
function fldOpen(id,opt){const cg=fldChrono(id);if(cg&&!(opt&&opt.scheme))return fldEnterGround(cg);const b=FLDX.battles&&FLDX.battles[id];if(!b)return false;opt=opt||{};FLD.on=true;FLD.id=id;FLD.b=b;FLD.sel=null;FLD.zoom=1.3;FLD.view=opt.view||'ground';FLD.now=false;FLD.head=b.head!=null?b.head:255;
  FLD.min=fldHM(opt.h)||fldM((b.hours||[])[0])||6*60;FLD.smoke=[];
  const W=(FLDX.weather||[]).filter(w=>w.date===b.date||(b.days||[]).includes(w.date));b.wx=W;b.fogUntil=W.some(w=>/fog/.test(w.sky||''))?fldHM(b.fog_until)||9*60:0;
  let el=document.querySelector('.tm');if(!el){el=document.createElement('div');el.className='tm';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el);}
  const hrs=(b.hours||[]).map(fldM).filter(x=>x!=null);const multi=(b.days||[]).length>1;const m0=multi?Math.min(...hrs):Math.min(...hrs,6*60),m1=multi?Math.max(...hrs)+120:Math.max(...hrs,19*60);FLD.m0=m0;FLD.m1=m1;FLD.rate=Math.max(12,(m1-m0)/75);   /* the whole record plays in about 75 s */
  const wx=W[0];el.innerHTML=`<canvas class="tm-cv" aria-label="${esc(ruTT('The field','Поле боя'))}"></canvas>
    <header class="tm-top"><div class="tm-t"><span class="tm-k">${ruTT('The time machine','Машина времени')} · ${esc(ruD(b))}</span><h2>${esc(ruT(b.n))}</h2>${wx?`<span class="tm-wx">${esc(cut((ruT(wx.t)||'').split(/(?<=[.!?])\s/)[0],96))}${wx.temp?` · ${esc(String(wx.temp))}`:''}</span>`:''}</div>
      <div class="tm-ctl" role="group"><button data-tmv="ground" class="on">${ruTT('From the ground','С земли')}</button><button data-tmv="top">${ruTT('From above','Сверху')}</button><span class="tm-sep"></span><button data-tmn="0" class="on">1812</button><button data-tmn="1">${ruTT('Today','Сегодня')}</button><span class="tm-sep"></span><button data-tms="1">${ruTT('Soldiers','Солдаты')}</button><button class="tm-x" data-tmx aria-label="${esc(ruTT('Leave the field','Покинуть поле'))}">×</button></div></header>
    <aside class="tm-hour" aria-live="polite"></aside><aside class="tm-sel" hidden></aside>
    <footer class="tm-rail"><button class="tm-play" data-tmp aria-label="${esc(ruTT('Play the day','Проиграть день'))}">▶</button><input type="range" min="${m0}" max="${m1}" step="5" value="${FLD.min}" aria-label="${esc(ruTT('The hour','Час'))}"><output class="tm-clock">${fldFmt(FLD.min)}</output>
      <div class="tm-ticks">${hrs.map(m=>`<i style="left:${((m-m0)/(m1-m0)*100).toFixed(2)}%" title="${fldFmt(m)}"></i>`).join('')}</div></footer>`;
  el.hidden=false;document.documentElement.classList.add('tm-open');fldBind(el);fldHour(true);cancelAnimationFrame(FLD.raf);FLD.raf=requestAnimationFrame(fldLoop);
  if(typeof trailAdd==='function')try{trailAdd({k:'view',id:'tm-'+id,t:ruT(b.n),sub:ruTT('the time machine','машина времени')});}catch(e){}
  setTimeout(()=>{const x=el.querySelector('.tm-x');if(x)x.focus();},60);return true;}
function fldClose(){if(fldPlayer)fldPlayer.panel.close();FLD.on=false;FLD.play=false;cancelAnimationFrame(FLD.raf);const el=document.querySelector('.tm');if(el){el.hidden=true;el.innerHTML='';}document.documentElement.classList.remove('tm-open');}
function fldBind(el){const q=s=>el.querySelector(s);const rng=q('input[type=range]');
  rng.addEventListener('input',()=>{FLD.min=+rng.value;FLD.play=false;q('[data-tmp]').textContent='▶';fldHour();});
  q('[data-tmp]').addEventListener('click',()=>{FLD.play=!FLD.play;if(FLD.play&&FLD.min>=FLD.m1)FLD.min=FLD.m0;q('[data-tmp]').textContent=FLD.play?'❚❚':'▶';});
  el.querySelectorAll('[data-tmv]').forEach(b=>b.addEventListener('click',()=>{FLD.view=b.dataset.tmv;el.querySelectorAll('[data-tmv]').forEach(x=>x.classList.toggle('on',x===b));}));
  el.querySelectorAll('[data-tmn]').forEach(b=>b.addEventListener('click',()=>{FLD.now=b.dataset.tmn==='1';el.querySelectorAll('[data-tmn]').forEach(x=>x.classList.toggle('on',x===b));if(FLD.now)fldShowNow();else fldHour(true);}));
  q('[data-tms]').addEventListener('click',()=>fldSoldiers());q('[data-tmx]').addEventListener('click',fldClose);
  el.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();if(!q('.tm-sel').hidden){q('.tm-sel').hidden=true;FLD.sel=null;}else fldClose();}else if(e.key==='ArrowRight'||e.key==='ArrowLeft'){if(e.target&&e.target.tagName==='INPUT')return;FLD.min=Math.max(FLD.m0,Math.min(FLD.m1,FLD.min+(e.key==='ArrowRight'?30:-30)));rng.value=FLD.min;fldHour();}});
  const cv=q('.tm-cv');
  cv.addEventListener('pointerdown',e=>{FLD.drag={x:e.clientX,y:e.clientY,h:FLD.head,moved:false};cv.setPointerCapture(e.pointerId);});
  cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;if(FLD.drag){const dx=e.clientX-FLD.drag.x;if(Math.abs(dx)>3)FLD.drag.moved=true;if(FLD.view==='ground')FLD.head=(FLD.drag.h-dx*.25+360)%360;}FLD.hover=fldHit(x,y);cv.style.cursor=FLD.hover?'pointer':FLD.view==='ground'?'grab':'default';});
  cv.addEventListener('pointerup',e=>{const r=cv.getBoundingClientRect();const moved=FLD.drag&&FLD.drag.moved;FLD.drag=null;if(moved)return;const h=fldHit(e.clientX-r.left,e.clientY-r.top);if(h)fldSelect(h);});
  cv.addEventListener('wheel',e=>{e.preventDefault();FLD.zoom=Math.max(.6,Math.min(4,FLD.zoom*(e.deltaY<0?1.12:1/1.12)));},{passive:false});}
function fldHit(x,y){let best=null,bd=1e9;for(const h of FLD.hits){const d=Math.hypot(h.x-x,h.y-y);if(d<h.r&&d<bd){bd=d;best=h;}}return best;}
/* the hour told: the record's text for the hour, its voices */
function fldHour(force){const b=FLD.b,el=document.querySelector('.tm');if(!b||!el)return;const box=el.querySelector('.tm-hour');const clock=el.querySelector('.tm-clock');if(clock)clock.textContent=fldFmt(FLD.min);
  const H=(b.hours||[]).map(x=>({...x,m:fldM(x)})).filter(x=>x.m!=null).sort((p,q)=>p.m-q.m);let cur=H[0];for(const x of H)if(x.m<=FLD.min)cur=x;if(!cur||(!force&&box.dataset.h===String(cur.m)))return;box.dataset.h=String(cur.m);
  box.innerHTML=`<p class="tm-hh">${esc(fldFmt(cur.m))}</p><p>${esc(ruT(cur.t))}</p>${(cur.voices||[]).slice(0,3).map(v=>`<blockquote>${esc((ruL()==='ru'&&v.quote&&v.quote.ru)||(v.quote&&(v.quote.en||v.quote.ru))||'')}<footer>${esc(ruT(v.who)||'')}</footer></blockquote>`).join('')}${typeof ruSrc==='function'?ruSrc(cur.src):''}`;}
function fldShowNow(){const b=FLD.b,el=document.querySelector('.tm');if(!b||!el)return;const box=el.querySelector('.tm-hour');box.dataset.h='';const mons=(b.field.features||[]).filter(f=>f.kind==='monument');
  box.innerHTML=`<p class="tm-hh">${ruTT('The field today','Поле сегодня')}</p><p>${ruTT('The monuments raised on the field after 1812, and the photographs of it.','Памятники, поставленные на поле после 1812 года, и его фотографии.')}</p>${mons.map(f=>`<p><b>${esc(ruT(f.n))}</b>${f.t?` <span class="faint">${esc(ruT(f.t))}</span>`:''}</p>`).join('')}<div class="tm-ph">${(b.cm||[]).slice(0,8).map(f=>`<a class="ru-ph" data-commons="${esc(f)}" data-cm-cap="${esc(ruT(b.n))}" target="_blank" rel="noopener"></a>`).join('')}</div>`;if(typeof hydrateCommons==='function')hydrateCommons(box);}
function fldSelect(h){FLD.sel=h;const el=document.querySelector('.tm');const box=el&&el.querySelector('.tm-sel');if(!box)return;box.hidden=false;
  if(h.k==='unit'){const u=h.o,uni=fldUni(u.uniform);box.innerHTML=fldSoldierCard(uni,u);}
  else if(h.k==='person'){const p=h.o;box.innerHTML=`<button class="tm-close" data-tmc aria-label="${esc(ruTT('Close','Закрыть'))}">×</button><p class="tm-kk">${esc(ruT(p.role)||'')}</p><h3>${esc(ruT(p.n))}</h3><p>${esc(ruT(p.t)||'')}</p>${typeof ruSrc==='function'?ruSrc(p.src):''}`;}
  else if(h.k==='feature'){const f=h.o;box.innerHTML=`<button class="tm-close" data-tmc aria-label="${esc(ruTT('Close','Закрыть'))}">×</button><p class="tm-kk">${esc(fldKindT(f.kind))}</p><h3>${esc(ruT(f.n))}</h3><p>${esc(ruT(f.t)||'')}</p>${(f.cm||[]).length?`<div class="tm-ph">${f.cm.slice(0,4).map(c=>`<a class="ru-ph" data-commons="${esc(c)}" data-cm-cap="${esc(ruT(f.n))}" target="_blank" rel="noopener"></a>`).join('')}</div>`:''}${typeof ruSrc==='function'?ruSrc(f.src):''}`;}
  const c=box.querySelector('[data-tmc]');if(c)c.addEventListener('click',()=>{box.hidden=true;FLD.sel=null;});box.querySelectorAll('[data-tmw]').forEach(x=>x.addEventListener('click',()=>{box.innerHTML=fldWeaponCard(fldWeap(x.dataset.tmw));const cc=box.querySelector('[data-tmc]');if(cc)cc.addEventListener('click',()=>{box.hidden=true;});}));if(typeof hydrateCommons==='function')hydrateCommons(box);}
const FLD_KIND={redoubt:['a redoubt','редут'],fleche:['a flèche','флешь'],battery:['a battery','батарея'],village:['a village','деревня'],church:['a church','церковь'],river:['a river','река'],stream:['a stream','ручей'],ravine:['a ravine','овраг'],road:['a road','дорога'],wood:['a wood','лес'],kurgan:['a mound','курган'],command:['a command post','ставка'],monument:['a monument','памятник']};
const fldKindT=k=>(FLD_KIND[k]||[k,k])[ruL()==='ru'?1:0];
/* a soldier, drawn from his uniform's record: the headwear by its kind, the coat, facings, trousers and metal in their colours, his arm's weapon */
function fldHat(u){const s=`${(u.headwear&&(u.headwear.en||''))} ${(u.headwear&&u.headwear.ru)||''} ${u.arm||''}`.toLowerCase();
  if(/bearskin|медвеж/.test(s))return 'bearskin';if(/czapka|chapka|lancer cap|уланк|конфедератк/.test(s)||u.arm==='uhlans')return 'czapka';if(/busby|colpack|kolpak|колпак|меховая/.test(s))return 'busby';
  if(/helmet|каск|шлем/.test(s)||/cuirass|dragoon|carabin/.test(u.arm||''))return 'helmet';if(/bicorn|двууг|cocked hat|треуг/.test(s)||/general|officer/.test(u.arm||''))return 'bicorne';if(/cossack|казач|papakha|папах/.test(s)||u.arm==='cossacks')return 'papakha';
  if(/militia|ополч|cap|фуражк|шапк/.test(s)&&!/shako|кивер/.test(s))return 'cap';return 'shako';}
function fldSoldierSVG(u,w){u=u||{};const c=Object.assign({coat:'#3a4a3a',facings:'#b3242a',collar:null,cuffs:null,trousers:'#efeadf',headwear:'#151515',plume:'#d8d2c4',lace:null,metal:'brass'},u.colours||{});c.collar=c.collar||c.facings;c.cuffs=c.cuffs||c.facings;
  const metal={gold:'#c9a441',silver:'#c9ccd1',brass:'#b8923a',steel:'#9aa3ab'}[c.metal]||'#b8923a';const hat=fldHat(u),arm=u.arm||'',cav=/cuirass|dragoon|hussar|uhlan|chevau|carabin|cossack|horse/.test(arm),off=/general|officer/.test(arm),cossack=/cossack/.test(arm),militia=/militia/.test(arm);
  const ink='#1d1b18',W=w||150,Hh=W*1.9;const coatLong=militia||cossack;
  const hatSVG={shako:`<path d="M54 24 L96 24 L94 52 L56 52 Z" fill="${c.headwear}"/><rect x="55" y="49" width="40" height="4" fill="${metal}"/><path d="M74 26 l4 -16 l4 16 z" fill="${c.plume}"/><circle cx="75" cy="38" r="4" fill="${metal}"/>`,
    bearskin:`<path d="M52 56 C48 18 102 10 98 56 Z" fill="${c.headwear}"/><path d="M95 30 l8 -6 l-2 10 z" fill="${c.plume}"/>`,
    busby:`<path d="M54 54 C52 30 98 30 96 54 Z" fill="${c.headwear}"/><path d="M90 34 q14 6 8 22" stroke="${c.facings}" stroke-width="5" fill="none"/><path d="M74 32 l4 -18 l4 18 z" fill="${c.plume}"/>`,
    czapka:`<path d="M60 54 L90 54 L92 40 L58 40 Z" fill="${c.headwear}"/><path d="M50 22 L100 22 L92 40 L58 40 Z" fill="${c.facings}"/><path d="M60 22 l4 -12 l4 12 z" fill="${c.plume}"/>`,
    helmet:`<path d="M56 54 C54 26 96 26 94 54 Z" fill="${metal}"/><path d="M60 30 C66 12 96 14 104 44" stroke="${c.headwear}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M64 26 l4 -14 l4 14 z" fill="${c.plume}"/>`,
    bicorne:`<path d="M40 46 Q75 18 110 46 Q75 38 40 46 Z" fill="${c.headwear}"/><path d="M74 30 l3 -10 l3 10 z" fill="${c.plume}"/>`,
    papakha:`<path d="M56 54 L58 28 Q75 22 92 28 L94 54 Z" fill="${c.headwear}"/><path d="M58 30 Q75 24 92 30 L90 38 Q75 32 60 38 Z" fill="${c.facings}"/>`,
    cap:`<path d="M56 54 L58 36 Q75 28 92 36 L94 54 Z" fill="${c.headwear}"/><path d="M71 38 h8 M75 34 v10" stroke="${metal}" stroke-width="2.4"/>`}[hat];
  const weapon=cav?(/uhlan|cossack/.test(arm)?`<path d="M118 20 L118 250" stroke="#6b4b2a" stroke-width="3"/><path d="M118 20 l-3 -14 l6 0 z" fill="#9aa3ab"/><path d="M119 28 l18 6 l-18 6 z" fill="${c.facings}"/>`:`<path d="M34 150 Q26 200 30 236" stroke="#9aa3ab" stroke-width="4" fill="none"/><path d="M32 148 l6 -8" stroke="${metal}" stroke-width="4"/>`)
    :off?`<path d="M110 150 Q120 200 116 236" stroke="#9aa3ab" stroke-width="3.4" fill="none"/>`:`<path d="M112 230 L112 58" stroke="#5b3f22" stroke-width="5"/><path d="M112 58 L112 22" stroke="#aab2ba" stroke-width="2"/><rect x="109" y="120" width="6" height="12" fill="#3a3a3a"/>`;
  const coat=coatLong?`<path d="M54 78 Q75 70 96 78 L104 214 Q75 222 46 214 Z" fill="${c.coat}"/>`:`<path d="M54 78 Q75 70 96 78 L100 160 L84 210 L80 160 L70 160 L66 210 L50 160 Z" fill="${c.coat}"/><path d="M66 82 L70 160 L80 160 L84 82 Z" fill="${c.facings}" opacity=".95"/>`;
  const belts=coatLong||off?`<path d="M54 128 L96 128" stroke="${off?metal:c.facings}" stroke-width="6"/>`:`<path d="M56 84 L94 150 M94 84 L56 150" stroke="#f1ede2" stroke-width="5"/><circle cx="75" cy="117" r="3.5" fill="${metal}"/>`;
  const legs=cav||off?`<path d="M58 160 L60 252 L72 252 L74 172 L78 172 L80 252 L92 252 L94 160 Z" fill="${c.trousers}"/><path d="M58 214 L60 258 L73 258 L74 214 Z M78 214 L80 258 L93 258 L94 214 Z" fill="${ink}"/>`
    :`<path d="M58 160 L60 252 L72 252 L74 172 L78 172 L80 252 L92 252 L94 160 Z" fill="${coatLong?c.coat:c.trousers}"/><path d="M59 232 L60 258 L73 258 L73 232 Z M79 232 L80 258 L93 258 L93 232 Z" fill="${ink}"/>`;
  const epaul=off||/guard|grenad/.test(arm)?`<ellipse cx="54" cy="82" rx="9" ry="4" fill="${metal}"/><ellipse cx="96" cy="82" rx="9" ry="4" fill="${metal}"/>`:'';
  return `<svg class="tm-fig" viewBox="20 0 120 266" width="${W}" height="${Hh}" role="img" aria-label="${esc(ruT(u.n)||'')}">
    <ellipse cx="76" cy="260" rx="34" ry="5" fill="rgba(0,0,0,.18)"/>${legs}${coat}${belts}
    <path d="M52 82 L42 150 L50 152 L58 96 Z M98 82 L108 150 L100 152 L92 96 Z" fill="${c.coat}"/><rect x="40" y="146" width="11" height="9" fill="${c.cuffs}"/><rect x="99" y="146" width="11" height="9" fill="${c.cuffs}"/>
    <circle cx="46" cy="160" r="5" fill="#e6c9a8"/><circle cx="104" cy="160" r="5" fill="#e6c9a8"/>${epaul}
    <rect x="64" y="66" width="22" height="14" fill="${c.collar}"/><circle cx="75" cy="58" r="11" fill="#e6c9a8"/>${hatSVG}${weapon}</svg>`;}
function fldSoldierCard(uni,unit){const close=`<button class="tm-close" data-tmc aria-label="${esc(ruTT('Close','Закрыть'))}">×</button>`;if(!uni&&!unit)return close;const a=uni&&fldArmy(uni.army);const ws=((uni&&uni.weapons)||[]).map(fldWeap).filter(Boolean);
  const ra=(FLDX.rations||[]).filter(r=>uni&&r.army===uni.army||(a&&r.army===a.side));const life=(FLDX.life||[]).filter(l=>uni&&(l.army===uni.army||(!l.army&&/soldier|officer|cossack|militia/.test(l.who||'')))).slice(0,3);
  return `${close}${unit?`<p class="tm-kk">${esc(unit.side==='ru'?ruTT('Russia','Россия'):ruTT('France and allies','Франция и союзники'))}${unit.men?` · ${esc(ruT(unit.men)||String(unit.men))}`:''}</p><h3>${esc(ruT(unit.n))}</h3>${unit.cmd?`<p>${esc(ruT(unit.cmd)||String(unit.cmd))}</p>`:''}${unit.t?`<p class="faint">${esc(ruT(unit.t))}</p>`:''}${unit.uniform_typ?`<p class="faint">${ruTT('Shown in the typical uniform of its arm.','Показан в типичном мундире своего рода войск.')}</p>`:''}`:''}
    ${uni?`<div class="tm-sold">${fldSoldierSVG(uni,128)}<div><p class="tm-kk">${esc(a?ruT(a.n):'')}</p><h4>${esc(ruT(uni.n))}</h4>${uni.headwear?`<p><b>${ruTT('Headwear','Головной убор')}</b>: ${esc(ruT(uni.headwear))}</p>`:''}${uni.coat?`<p><b>${ruTT('Coat','Мундир')}</b>: ${esc(ruT(uni.coat))}</p>`:''}${uni.weight_kg?`<p><b>${ruTT('Carried','Нёс на себе')}</b>: ${esc(String(uni.weight_kg))} ${ruTT('kg','кг')}</p>`:''}</div></div>
    ${(uni.kit||[]).length?`<p class="tm-kit">${uni.kit.map(k=>`<span>${esc(ruT(k.t)||k.k)}</span>`).join('')}</p>`:''}
    ${ws.length?`<p class="tm-kk">${ruTT('Arms','Оружие')}</p>${ws.map(w=>`<button class="ru-row" data-tmw="${esc(w.id)}"><b>${esc(ruT(w.n))}</b> <span class="faint">${esc([w.calibre,w.range&&ruT(w.range)].filter(Boolean).map(x=>typeof x==='string'?x:ruT(x)).join(' · '))}</span></button>`).join('')}`:''}
    ${ra.length?`<p class="tm-kk">${ruTT('What he ate','Что он ел')}</p>${ra.slice(0,2).map(r=>`<p><b>${esc(ruT(r.period_t)||r.period||'')}</b> ${(r.items||[]).map(i=>`${esc(ruT(i.n))}${i.qty?` ${esc(String(i.qty))}${i.unit?' '+esc(ruT(i.unit)||String(i.unit)):''}`:''}`).join(', ')}${r.t?` <span class="faint">${esc(ruT(r.t))}</span>`:''}</p>`).join('')}`:''}
    ${life.length?`<p class="tm-kk">${ruTT('His day','Его день')}</p>${life.map(l=>`<p><b>${esc(ruT(l.n))}</b> <span class="faint">${esc(ruT(l.t))}</span></p>`).join('')}`:''}
    ${(uni.cm||[]).length?`<div class="tm-ph">${uni.cm.slice(0,4).map(f=>`<a class="ru-ph" data-commons="${esc(f)}" data-cm-cap="${esc(ruT(uni.n))}" target="_blank" rel="noopener"></a>`).join('')}</div>`:''}
    ${typeof ruSrc==='function'?ruSrc(uni.src):''}`:''}`;}
function fldWeaponCard(w){const close=`<button class="tm-close" data-tmc aria-label="${esc(ruTT('Close','Закрыть'))}">×</button>`;if(!w)return close;const row=(k,v)=>v?`<dt>${k}</dt><dd>${esc(typeof v==='string'||typeof v==='number'?String(v):ruT(v))}</dd>`:'';
  return `${close}<p class="tm-kk">${esc(ruTT('Arms','Оружие'))}${w.model?` · ${esc(typeof w.model==='string'?w.model:ruT(w.model))}`:''}</p><h3>${esc(ruT(w.n))}</h3><dl class="wd-sync">${row(ruTT('Calibre','Калибр'),w.calibre)}${row(ruTT('Weight','Вес'),w.weight)}${row(ruTT('Length','Длина'),w.length)}${row(ruTT('Range','Дальность'),w.range)}${row(ruTT('Rate','Скорострельность'),w.rate)}${row(ruTT('Ammunition','Боеприпасы'),w.ammo)}${row(ruTT('Crew','Расчёт'),w.crew)}${row(ruTT('Made at','Где делали'),w.made)}</dl>${w.t?`<p>${esc(ruT(w.t))}</p>`:''}${(w.cm||[]).length?`<div class="tm-ph">${w.cm.slice(0,4).map(f=>`<a class="ru-ph" data-commons="${esc(f)}" data-cm-cap="${esc(ruT(w.n))}" target="_blank" rel="noopener"></a>`).join('')}</div>`:''}${typeof ruSrc==='function'?ruSrc(w.src):''} <span class="tag vf">${esc(w.vf||'S')}</span>`;}
/* the Soldiers of 1812: every uniform of the record as a figure, by army */
function fldSoldiers(){let el=document.querySelector('.tm');const inField=FLD.on&&el&&!el.hidden;const html=`<button class="tm-close" data-tmc aria-label="${esc(ruTT('Close','Закрыть'))}">×</button><p class="tm-kk">${ruTT('1812','1812')}</p><h3>${ruTT('The soldiers of 1812','Солдаты 1812 года')}</h3>
    ${(FLDX.armies||[]).map(a=>{const us=(FLDX.uniforms||[]).filter(u=>u.army===a.id);return us.length?`<p class="tm-kk">${esc(ruT(a.n))}</p><div class="tm-gal">${us.map(u=>`<button data-tmu="${esc(u.id)}" title="${esc(ruT(u.n))}">${fldSoldierSVG(u,58)}<span>${esc(ruT(u.n))}</span></button>`).join('')}</div>`:'';}).join('')}`;
  if(inField){const box=el.querySelector('.tm-sel');box.hidden=false;box.innerHTML=html;fldGalBind(box);return;}
  if(typeof ruOpen==='function'){ruOpen(ruTT('1812 · the armies','1812 · армии'),ruTT('The soldiers of 1812','Солдаты 1812 года'),`<div class="tm-cardwrap">${html.replace(/^<button[^>]*>×<\/button>/,'')}</div>`);const c=document.querySelector('.wd-card .tm-cardwrap');if(c)fldGalBind(c);}}
function fldGalBind(box){const c=box.querySelector('[data-tmc]');if(c)c.addEventListener('click',()=>{box.hidden=true;});box.querySelectorAll('[data-tmu]').forEach(b=>b.addEventListener('click',()=>{box.innerHTML=fldSoldierCard(fldUni(b.dataset.tmu),null);box.hidden=false;const cc=box.querySelector('[data-tmc]');if(cc)cc.addEventListener('click',()=>{if(box.classList.contains('tm-cardwrap'))fldSoldiers();else box.hidden=true;});box.querySelectorAll('[data-tmw]').forEach(x=>x.addEventListener('click',()=>{box.innerHTML=fldWeaponCard(fldWeap(x.dataset.tmw));}));if(typeof hydrateCommons==='function')hydrateCommons(box);}));}
/* the frame */
function fldLoop(ts){if(!FLD.on)return;FLD.raf=requestAnimationFrame(fldLoop);const dt=Math.min(.1,(ts-(FLD.last||ts))/1000);FLD.last=ts;
  if(FLD.play){FLD.min+=dt*(FLD.rate||12);if(FLD.min>=FLD.m1){FLD.min=FLD.m1;FLD.play=false;const p=document.querySelector('.tm [data-tmp]');if(p)p.textContent='▶';}const r=document.querySelector('.tm input[type=range]');if(r)r.value=FLD.min;fldHour();}
  fldDraw(ts/1000,dt);}
function fldDraw(t,dt){const cv=document.querySelector('.tm-cv');const b=FLD.b;if(!cv||!b)return;const dpr=Math.min(2,window.devicePixelRatio||1);const W=cv.clientWidth,H=cv.clientHeight;if(!W||!H)return;
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);}const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
  const sky=FLD.now?{top:[150,186,222],bot:[206,224,236],lit:1,fog:0,sun:.4}:fldSky(FLD.min,b);const rgb=(a,al)=>`rgba(${a[0]},${a[1]},${a[2]},${al==null?1:al})`;FLD.hits=[];
  const ground=FLD.view==='ground';const hor=H*.30;
  /* sky and ground */
  if(ground){let g=c.createLinearGradient(0,0,0,hor);g.addColorStop(0,rgb(sky.top));g.addColorStop(1,rgb(sky.bot));c.fillStyle=g;c.fillRect(0,0,W,hor+1);
    if(sky.sun!=null){const sx=W*(.15+.7*Math.max(0,Math.min(1,sky.sun))),sy=hor-Math.sin(Math.PI*Math.max(0,Math.min(1,sky.sun)))*hor*.8;const sg=c.createRadialGradient(sx,sy,2,sx,sy,60);sg.addColorStop(0,'rgba(255,240,200,.95)');sg.addColorStop(1,'rgba(255,240,200,0)');c.fillStyle=sg;c.fillRect(sx-60,sy-60,120,120);}
    g=c.createLinearGradient(0,hor,0,H);const L=sky.lit;g.addColorStop(0,`rgb(${Math.round(120*L)},${Math.round(124*L)},${Math.round(98*L)})`);g.addColorStop(1,`rgb(${Math.round(70*L)},${Math.round(84*L)},${Math.round(52*L)})`);c.fillStyle=g;c.fillRect(0,hor,W,H-hor);}
  else{c.fillStyle=`rgb(${Math.round(214*sky.lit+30)},${Math.round(206*sky.lit+30)},${Math.round(180*sky.lit+26)})`;c.fillRect(0,0,W,H);}
  /* the grid: every 500 m, faint, for scale */
  c.lineWidth=1;c.strokeStyle=ground?'rgba(220,235,255,.10)':'rgba(40,40,40,.08)';for(let k=-6000;k<=6000;k+=500){c.beginPath();let on=false;for(let j=-6000;j<=6000;j+=250){const p=fldProj([k,j],W,H);if(!p){on=false;continue;}if(on)c.lineTo(p[0],p[1]);else{c.moveTo(p[0],p[1]);on=true;}}c.stroke();c.beginPath();on=false;for(let j=-6000;j<=6000;j+=250){const p=fldProj([j,k],W,H);if(!p){on=false;continue;}if(on)c.lineTo(p[0],p[1]);else{c.moveTo(p[0],p[1]);on=true;}}c.stroke();}
  if(!ground){const k=Math.min(W,H)/7200*FLD.zoom;c.fillStyle='rgba(40,36,30,.7)';c.font='11px Instrument Sans, system-ui, sans-serif';c.fillText(`500 ${ruTT('m','м')}`,24,H-92);c.fillRect(24,H-86,500*k,3);c.fillText('N ↑',W-40,80);}
  /* the features: lines first, then the rest by depth */
  const items=[];const F=b.field.features||[];
  for(const f of F){if(f.kind==='monument'&&!FLD.now)continue;if(f.line){const pts=f.line.map(ll=>fldProj(fldXY(ll,b),W,H));c.beginPath();let on=false;for(const p of pts){if(!p){on=false;continue;}if(on)c.lineTo(p[0],p[1]);else{c.moveTo(p[0],p[1]);on=true;}}
      const water=/river|stream/.test(f.kind);c.lineWidth=water?(f.kind==='river'?3.2:1.8):f.kind==='ravine'?2.2:1.6;c.setLineDash(f.kind==='road'?[6,5]:[]);c.strokeStyle=water?'rgba(70,120,180,.9)':f.kind==='ravine'?'rgba(60,48,30,.55)':ground?'rgba(230,220,190,.6)':'rgba(120,96,60,.7)';c.stroke();c.setLineDash([]);
      const mid=pts.filter(Boolean)[Math.floor(pts.filter(Boolean).length/2)];if(mid)FLD.hits.push({x:mid[0],y:mid[1],r:12,k:'feature',o:f});continue;}
    if(!f.ll)continue;const p=fldProj(fldXY(f.ll,b),W,H);if(p)items.push({d:p[2],p,f});}
  /* the units at this minute */
  const now=FLD.now?[]:(b.units||[]).map(u=>{const ll=fldAt(u.at,FLD.min);return ll?{u,ll,xy:fldXY(ll,b)}:null;}).filter(Boolean);
  for(const x of now){const p=fldProj(x.xy,W,H);if(p)items.push({d:p[2],p,unit:x});}
  for(const pe of (FLD.now?[]:(b.people||[]))){const ll=fldAt(pe.at,FLD.min);if(!ll)continue;const p=fldProj(fldXY(ll,b),W,H);if(p)items.push({d:p[2],p,person:pe});}
  items.sort((a,q)=>q.d-a.d);
  /* names are collected and drawn last, by rank, each only where it has room — never under the hour, the selection or the title */
  const labels=[],taken=[];const cr=cv.getBoundingClientRect();for(const q of ['.tm-hour','.tm-sel','.tm-t','.tm-ctl','.tm-rail']){const e=document.querySelector('.tm '+q);if(!e||e.hidden)continue;const r=e.getBoundingClientRect();if(r.width>2)taken.push([r.left-cr.left-6,r.top-cr.top-6,r.right-cr.left+6,r.bottom-cr.top+6]);}
  const say=(pri,text,x,y,o)=>labels.push(Object.assign({pri,text,x,y},o||{}));
  for(const it of items){const [x,y,,s]=it.p;const sc=ground?Math.max(.35,Math.min(1.8,s*4.5)):1;
    if(it.f){const f=it.f;fldGlyph(c,f.kind,x,y,sc,ground,sky.lit);FLD.hits.push({x,y:y-6*sc,r:14*sc+4,k:'feature',o:f});{const hov=FLD.hover&&FLD.hover.o===f,key=/redoubt|fleche|battery|command|village/.test(f.kind);say(hov?0:key?2:4,ruT(f.n),x,y-18*sc-4,{font:`${hov?600:500} ${Math.round(10+2*Math.min(1,sc))}px Instrument Sans, system-ui, sans-serif`,fill:ground?'rgba(250,247,238,.95)':'rgba(40,32,24,.95)',stroke:ground?'rgba(20,20,20,.55)':'rgba(250,247,238,.85)',force:hov});}}
    else if(it.unit){const {u}=it.unit;const uni=fldUni(u.uniform);const col=uni&&uni.colours&&uni.colours.coat||(u.side==='ru'?'#2f6b46':'#2a4d9c');const fac=uni&&uni.colours&&uni.colours.facings||(u.side==='ru'?'#b3242a':'#f2efe6');
      const men=typeof u.men==='number'?u.men:8000;const n=Math.max(6,Math.min(28,Math.round(Math.sqrt(men)/5)));const sel=FLD.sel&&FLD.sel.o===u,hov=FLD.hover&&FLD.hover.o===u;
      const cav=/cav|cuirass|dragoon|hussar|uhlan|cossack/.test(u.arm||''),art=/artil/.test(u.arm||'');
      const tr=uni&&uni.colours&&uni.colours.trousers||'#e8e2d2',hw=uni&&uni.colours&&uni.colours.headwear||'#151515';
      /* two ranks of small figures, the rear rank first and staggered: headwear, face, coat (a line of facings), trousers; a horse under a rider */
      for(const row of [1,0])for(let i=0;i<Math.ceil(n/2);i++){const ox=(i-n/4)*4.2*sc+(row?2.1*sc:0),oy=row?-3*sc:0,X=x+ox,Y=y+oy;
        if(cav){c.fillStyle='rgba(74,52,34,.95)';c.fillRect(X-2.6*sc,Y-4*sc,5.2*sc,3*sc);c.fillRect(X-2.2*sc,Y-1*sc,.8*sc,2*sc);c.fillRect(X+1.4*sc,Y-1*sc,.8*sc,2*sc);}
        const base=cav?Y-4*sc:Y;c.fillStyle=tr;c.fillRect(X-1*sc,base-3.4*sc,2*sc,3.4*sc);c.fillStyle=col;c.fillRect(X-1.2*sc,base-7.4*sc,2.4*sc,4.2*sc);c.fillStyle=fac;c.fillRect(X-1.2*sc,base-7.4*sc,2.4*sc,.7*sc);
        c.fillStyle='#e3c6a4';c.fillRect(X-.8*sc,base-8.6*sc,1.6*sc,1.2*sc);c.fillStyle=hw;c.fillRect(X-1*sc,base-10.4*sc,2*sc,1.9*sc);if(!cav&&!art){c.fillStyle='rgba(70,50,30,.9)';c.fillRect(X+1.3*sc,base-11.5*sc,.45*sc,8*sc);}}
      if(art){c.fillStyle='rgba(30,30,30,.9)';c.fillRect(x-6*sc,y+6*sc,12*sc,3*sc);}
      c.fillStyle=u.side==='ru'?'#fff':'#fff';c.strokeStyle=u.side==='ru'?'#2f6b46':'#2a4d9c';c.lineWidth=1;const fx=x+(n/4+.6)*4.2*sc,fy=y-16*sc;c.beginPath();c.moveTo(fx,y);c.lineTo(fx,fy);c.stroke();c.fillStyle=u.side==='ru'?'#f2efe6':'#2a4d9c';c.fillRect(fx,fy,8*sc,5*sc);if(u.side==='ru'){c.fillStyle='#2b62b0';c.fillRect(fx,fy+1.6*sc,8*sc,1.8*sc);}else{c.fillStyle='#f2efe6';c.fillRect(fx+2.7*sc,fy,2.6*sc,5*sc);c.fillStyle='#b3242a';c.fillRect(fx+5.3*sc,fy,2.7*sc,5*sc);}
      if(sel||hov){c.strokeStyle='rgba(255,215,120,.95)';c.lineWidth=2;c.strokeRect(x-(n/4+1)*4.2*sc,y-12*sc,(n/2+2.6)*4.2*sc,20*sc);}
      say(sel||hov?0:5,ruT(u.n),x,y-20*sc-6,{font:`${sel||hov?600:500} 11px Instrument Sans, system-ui, sans-serif`,fill:ground?'#f6f2e8':'rgba(40,32,24,.95)',stroke:ground?'rgba(15,15,15,.6)':'rgba(250,247,238,.85)',force:sel||hov});
      FLD.hits.push({x,y:y-4*sc,r:Math.max(14,(n/4+1)*4.2*sc),k:'unit',o:u});}
    else if(it.person){const pe=it.person;c.fillStyle='rgba(201,164,65,.95)';c.beginPath();c.moveTo(x,y-14*sc);c.lineTo(x+5*sc,y-7*sc);c.lineTo(x,y);c.lineTo(x-5*sc,y-7*sc);c.closePath();c.fill();{const hov=FLD.hover&&FLD.hover.o===pe;say(hov?0:/command|император|emperor|главнокоманд/i.test(JSON.stringify(pe.role||''))?1:3,ruT(pe.n),x+8,y-8*sc,{font:'600 11px Instrument Sans, system-ui, sans-serif',fill:ground?'#ffe7a8':'#7a5a16',stroke:ground?'rgba(15,15,15,.6)':'rgba(250,247,238,.85)',align:'left',force:hov});}FLD.hits.push({x,y:y-7*sc,r:14,k:'person',o:pe});}}
  labels.sort((a,q)=>a.pri-q.pri);for(const L of labels){c.font=L.font;const w=c.measureText(L.text).width,x0=L.align==='left'?L.x:L.x-w/2,bx=[x0-3,L.y-11,x0+w+3,L.y+4];if(bx[0]<4||bx[2]>W-4||bx[1]<4)continue;if(taken.some(t=>t[0]<bx[2]&&bx[0]<t[2]&&t[1]<bx[3]&&bx[1]<t[3])){if(!L.force)continue;}taken.push(bx);c.textAlign='left';c.lineJoin='round';c.lineWidth=3;c.strokeStyle=L.stroke;c.strokeText(L.text,x0,L.y);c.fillStyle=L.fill;c.fillText(L.text,x0,L.y);}
  /* the smoke where the lines meet (within 900 m) */
  if(!FLD.now){const ru=now.filter(x=>x.u.side==='ru'),fr=now.filter(x=>x.u.side!=='ru');for(const a of ru)for(const q of fr){const d=Math.hypot(a.xy[0]-q.xy[0],a.xy[1]-q.xy[1]);if(d<900&&Math.random()<dt*6){FLD.smoke.push({x:(a.xy[0]+q.xy[0])/2+(Math.random()-.5)*300,y:(a.xy[1]+q.xy[1])/2+(Math.random()-.5)*300,a:0,r:40+Math.random()*60});}}}
  FLD.smoke=FLD.smoke.filter(s=>(s.a+=dt)<6).slice(-260);for(const s of FLD.smoke){const p=fldProj([s.x+s.a*40,s.y+s.a*12],W,H);if(!p)continue;const sc=ground?Math.max(.35,Math.min(1.8,p[3]*4.5)):1;const r=Math.min(44,Math.max(3,s.r*(1+s.a*.4)*(ground?p[3]:Math.min(W,H)/7200*FLD.zoom)));c.fillStyle=`rgba(236,232,224,${Math.max(0,.2-s.a*.033)})`;c.beginPath();c.arc(p[0],p[1]-(ground?18*sc*s.a:0),r,0,Math.PI*2);c.fill();}
  /* fog and the light of the hour */
  if(sky.fog>0){sky.fog=Math.min(.6,sky.fog);const g=c.createLinearGradient(0,ground?hor-40:0,0,H);g.addColorStop(0,`rgba(232,232,228,${sky.fog})`);g.addColorStop(1,`rgba(232,232,228,${sky.fog*.55})`);c.fillStyle=g;c.fillRect(0,ground?hor-40:0,W,H);}
  if(sky.lit<1){c.fillStyle=`rgba(8,10,24,${(1-sky.lit)*.55})`;c.fillRect(0,0,W,H);}}
function fldGlyph(c,kind,x,y,sc,ground,lit){const ink=ground?'rgba(40,34,26,.95)':'rgba(60,46,30,.9)';c.save();c.translate(x,y);c.scale(sc,sc);
  if(kind==='redoubt'||kind==='battery'){c.fillStyle=ground?'rgba(122,100,66,.95)':'rgba(140,110,70,.9)';c.beginPath();c.moveTo(-14,0);c.lineTo(-10,-7);c.lineTo(10,-7);c.lineTo(14,0);c.closePath();c.fill();c.fillStyle=ink;for(let i=-8;i<=8;i+=8)c.fillRect(i-2,-10,4,3);}
  else if(kind==='fleche'){c.fillStyle=ground?'rgba(122,100,66,.95)':'rgba(140,110,70,.9)';c.beginPath();c.moveTo(-12,0);c.lineTo(0,-9);c.lineTo(12,0);c.lineTo(8,0);c.lineTo(0,-5);c.lineTo(-8,0);c.closePath();c.fill();}
  else if(kind==='village'){for(const [dx,dy] of [[-10,0],[0,-3],[10,1],[-4,5],[6,6]]){c.fillStyle=ground?'rgba(150,120,80,.95)':'rgba(120,96,60,.85)';c.fillRect(dx-3,dy-4,6,4);c.fillStyle=ink;c.beginPath();c.moveTo(dx-4,dy-4);c.lineTo(dx,dy-7);c.lineTo(dx+4,dy-4);c.fill();}}
  else if(kind==='church'){c.fillStyle='rgba(236,230,214,.95)';c.fillRect(-4,-12,8,12);c.fillStyle='rgba(60,110,90,.95)';c.beginPath();c.arc(0,-13,4,Math.PI,0);c.fill();c.fillStyle=ink;c.fillRect(-.6,-20,1.2,5);}
  else if(kind==='wood'){for(const [dx,dy] of [[-8,0],[0,-2],[8,0],[-4,4],[4,4]]){c.fillStyle=ground?'rgba(40,70,40,.95)':'rgba(60,96,56,.8)';c.beginPath();c.moveTo(dx,dy-12);c.lineTo(dx+4,dy);c.lineTo(dx-4,dy);c.closePath();c.fill();}}
  else if(kind==='kurgan'){c.fillStyle='rgba(110,96,60,.9)';c.beginPath();c.ellipse(0,0,12,6,0,Math.PI,0);c.fill();}
  else if(kind==='command'){c.strokeStyle=ink;c.lineWidth=1.2;c.beginPath();c.moveTo(0,0);c.lineTo(0,-20);c.stroke();c.fillStyle='rgba(201,164,65,.95)';c.fillRect(0,-20,10,6);}
  else if(kind==='monument'){c.fillStyle='rgba(200,196,186,.95)';c.beginPath();c.moveTo(-3,0);c.lineTo(-1.6,-22);c.lineTo(1.6,-22);c.lineTo(3,0);c.closePath();c.fill();c.fillStyle='rgba(201,164,65,.95)';c.fillRect(-1,-26,2,4);}
  else{c.fillStyle=ink;c.beginPath();c.arc(0,-3,3,0,Math.PI*2);c.fill();}
  c.restore();}
window.__FIELD={open:(id,o)=>fldOpen(id,o),chrono:fldChrono,view:fldView,go:fldGo,close:fldClose,has:fldHas,soldiers:fldSoldiers,svg:(id)=>fldSoldierSVG(fldUni(id)),state:()=>({on:FLD.on,id:FLD.id,min:FLD.min,view:FLD.view,hits:FLD.hits.length}),data:()=>FLDX,
  set:(o)=>{if(o.min!=null){FLD.min=o.min;fldHour();}if(o.view)FLD.view=o.view;if(o.head!=null)FLD.head=o.head;if(o.zoom)FLD.zoom=o.zoom;if(o.now!=null)FLD.now=!!o.now;},select:(id)=>{const u=FLD.b&&(FLD.b.units||[]).find(x=>x.id===id);if(u)fldSelect({k:'unit',o:u});return !!u;}};
