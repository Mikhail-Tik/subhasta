/* v67: the School for pupils — the engine of SCX_SUBJECTS (data_school_subjects.js). Addresses: #school (the six subjects and the
   separate Art market tab), #school/<subject>, #school/<subject>/<module>, #school/art-market; #school/onview and
   #school/onview-russia open the art-market tab at their workshop. A task is answered once a round: the answer is checked on the
   spot, the real answer and its explanation are shown either way, and «Ещё раз» clears it. Answers are kept on this device
   (store 'scx.res': {<subject>/<module>/<n>: {ok, a}}); the score is the tasks right first time. Every text is [ru, en] and is
   read in the reader's language when drawn (a language switch redraws the page on the same address). Bridges: the 1:1 scene
   (plSceneHref), the World's THEN layer at the module's year (worldJump), the Eye's mode for the subject. */
let scxState={page:'home'};
const scxLang=()=>{try{if(typeof L10N==='object'&&L10N)return L10N.lang==='ru'?'ru':'en';}catch(e){}return window.__L10N&&window.__L10N.lang==='ru'?'ru':'en';};   /* L10N lives in the app's scope: data_platform's plLang() cannot see it from the data script */
const scxT=x=>x==null?'':Array.isArray(x)?(scxLang()==='ru'?scxNb(String(x[0])):(x[1]!=null?x[1]:x[0])):(typeof x==='object'?(scxLang()==='ru'?(x.ru||x.en||''):(x.en||x.ru||'')):String(x));
/* Russian typography: a short preposition or conjunction keeps to the next word (non-breaking space) */
const scxNb=s=>s.replace(/(^|[\s(«—])(в|к|с|о|у|а|и|на|по|до|от|за|из|не|об|во|со|ко|но|же|В|К|С|О|У|А|И|На|По|До|От|За|Из|Не|Но) /g,'$1$2\u00a0').replace(/(^|[\s(«—])(в|к|с|о|у|а|и|на|по|до|от|за|из|не) /g,'$1$2\u00a0').replace(/ —/g,'\u00a0—').replace(/(\d) (\d{3})(?!\d)/g,'$1\u00a0$2').replace(/(\d)—(\d)/g,'$1\u2060—\u2060$2');
const scxU=k=>scxT(SCX_UI[k]);
const scxSubj=id=>(typeof SCX_SUBJECTS!=='undefined'?SCX_SUBJECTS:[]).find(s=>s.id===id)||null;
const scxName=id=>{const p=(typeof PL_SUBJECTS!=='undefined'?PL_SUBJECTS:[]).find(s=>s.id===id);return p?scxT([p.ru,p.en]):id;};
/* Russian plural: 1 модуль, 2 модуля, 5 модулей */
function scxPlural(n,one,few,many){if(scxLang()!=='ru')return n===1?scxT(one):scxT(many);const a=n%10,b=n%100;return scxT(a===1&&b!==11?one:a>=2&&a<=4&&(b<10||b>=20)?few:many);}
const scxRes=()=>{const r=store.get('scx.res',{});return r&&typeof r==='object'?r:{};};
function scxSave(key,v){const r=scxRes();if(v==null)delete r[key];else r[key]=v;store.set('scx.res',r);}
/* a fixed shuffle per task (the same order on every visit and in both languages) */
function scxShuffle(n,seed){let h=2166136261;for(const c of seed)h=Math.imul(h^c.charCodeAt(0),16777619);const rnd=()=>{h=Math.imul(h^(h>>>15),2246822507);h=Math.imul(h^(h>>>13),3266489909);return ((h^=h>>>16)>>>0)/4294967296;};
  const a=[...Array(n).keys()];for(let i=n-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}
  if(n>1&&a.every((v,i)=>v===i))a.push(a.shift());return a;}
function scxStats(S,M){const r=scxRes();let n=0,done=0,ok=0;const mods=M?[M]:S.modules;for(const m of mods)m.tasks.forEach((t,i)=>{n++;const x=r[`${S.id}/${m.id}/${i}`];if(x){done++;if(x.ok)ok++;}});return {n,done,ok};}
const scxNorm=s=>String(s||'').toLowerCase().replace(/ё/g,'е').replace(/[«»"“”„.!]/g,'').replace(/[‐-‒–—]/g,'-').replace(/\s+/g,' ').trim();
function scxNum(s){const t=String(s||'').replace(/\s| /g,'').replace(',','.').match(/-?\d+(?:\.\d+)?/);return t?parseFloat(t[0]):NaN;}
function scxCheckInput(t,a){if(t.num!=null){const v=scxNum(a);return !isNaN(v)&&Math.abs(v-t.num)<=(t.tol||0);}
  const acc=(t.accept||[[],[]]).flat().map(scxNorm);return acc.includes(scxNorm(a));}
/* ---- addresses ---- */
function scxParse(sub){const p=String(sub||'').split('/').filter(Boolean);
  if(!p.length)return {page:'home'};
  if(p[0]==='art-market'||p[0]==='onview'||p[0]==='onview-russia')return {page:'market',open:p[0]==='art-market'?null:p[0]};
  const S=scxSubj(p[0]);if(!S)return {page:'home'};
  const M=p[1]&&S.modules.find(m=>m.id===p[1]);return M?{page:'module',s:S.id,m:M.id}:{page:'subject',s:S.id};}
function scxAddr(st){return st.page==='home'?'school':st.page==='market'?(st.open?'school/'+st.open:'school/art-market'):st.page==='subject'?'school/'+st.s:`school/${st.s}/${st.m}`;}
/* route() hands every #school/… address here */
function scxRoute(sub){const st=scxParse(sub),was=!!rendered.school,same=was&&scxAddr(scxState)===scxAddr(st);scxState=st;
  go('school');if(was)renderSchool();setHash(scxAddr(st));
  if(st.page==='market'&&st.open){scOpenOnView(st.open==='onview-russia');return;}
  if(!same)window.scrollTo({top:0});}
/* the masthead's School and a typed #school return to the six subjects */
function scxHome(){scxState={page:'home'};if(typeof rendered==='object')delete rendered.school;}
window.addEventListener('hashchange',()=>{if(location.hash==='#school')scxHome();});
window.addEventListener('popstate',()=>{if(location.hash==='#school')scxHome();});
document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#nav [data-v="school"],[data-go="school"]');if(b&&!b.closest('#v-school'))scxHome();},true);
/* ---- pages ---- */
function scxBridges(S,M){const href=typeof plSceneHref==='function'?plSceneHref(M.scene):null,sc=typeof plScene==='function'?plScene(M.scene):null;
  return `<div class="scx-bridges">${href?`<a class="scx-go" href="${esc(href)}">${esc(scxU('bridge'))} →</a>`:''}<button type="button" class="scx-lk" data-scx-globe="${M.year}">${esc(scxU('globe'))} →</button>${S.eye!=null?`<a class="scx-lk" href="#eye${S.eye?'/'+S.eye:''}">${esc(scxU('eye'))} →</a>`:''}</div>
    ${href&&sc?`<p class="scx-scene"><span>${esc(scxU('scene'))}</span> ${esc(scxT([sc.ru,sc.en]))} — ${esc(scxT([sc.ruWhat,sc.enWhat]))}</p>`:''}`;}
function scxBar(st){const p=st.n?Math.round(st.done/st.n*100):0;return `<span class="scx-bar" aria-hidden="true"><i style="width:${p}%"></i></span>`;}
function scxStatLine(st){return `${esc(scxU('solved'))} ${st.done} ${esc(scxU('of'))} ${st.n}${st.done?` · ${esc(scxU('firstTry'))} ${st.ok}`:''}`;}
function scxCrumbs(parts){return `<nav class="scx-crumbs" aria-label="${esc(scxU('school'))}">${parts.map(([h,t])=>h?`<a href="#${esc(h)}">${esc(t)}</a>`:`<span>${esc(t)}</span>`).join('<i>/</i>')}</nav>`;}
function scxReadOn(){return `<nav class="scx-readon" aria-label="${esc(scxU('readOn'))}"><b>${esc(scxU('readOn'))}</b>
  <button type="button" data-scx-go="world"><span>${esc(scxU('world'))}</span><small>${esc(scxU('worldWhat'))}</small></button>
  <a href="#eye"><span>${esc(scxU('eyeSec'))}</span><small>${esc(scxU('eyeWhat'))}</small></a>
  <a href="#onview"><span>${esc(scxU('onview'))}</span><small>${esc(scxU('onviewWhat'))}</small></a></nav>`;}
function scxHomePage(){const subs=SCX_SUBJECTS,am=typeof PL_ART_MARKET==='object'?PL_ART_MARKET:{ru:'Арт-рынок и провенанс',en:'Art market and provenance'};
  return `<header class="scx-head"><h1 id="h-school">${esc(scxU('school'))}</h1><p class="scx-lead">${esc(scxU('lead'))}</p><p class="scx-note">${esc(scxU('examNote'))}</p></header>
  <h2 class="scx-h2">${esc(scxU('subjects'))}</h2>
  <ol class="scx-tiles">${subs.map((S,i)=>{const st=scxStats(S);const nt=st.n;return `<li><a class="scx-tile" href="#school/${S.id}">
    <span class="scx-num">${['I','II','III','IV','V','VI','VII'][i]||i+1}</span><b>${esc(scxName(S.id))}</b>
    <span class="scx-count">${S.modules.length} ${esc(scxPlural(S.modules.length,SCX_UI.module1,SCX_UI.module2,SCX_UI.modules))} · ${nt} ${esc(scxPlural(nt,SCX_UI.task1,SCX_UI.task2,SCX_UI.tasks))}</span>
    <span class="scx-mods">${S.modules.map(m=>esc(scxT(m.title))).join(' · ')}</span>
    <span class="scx-prog">${scxBar(st)}<small>${scxStatLine(st)}</small></span></a></li>`;}).join('')}</ol>
  <h2 class="scx-h2 scx-h2-quiet">${esc(scxU('extra'))}</h2>
  <a class="scx-market" href="#school/art-market"><b>${esc(scxT([am.ru,am.en]))} →</b><span>${esc(scxU('marketLead'))}</span></a>
  <details class="scx-method"><summary>${esc(scxU('method'))}</summary><p>${esc(scxU('methodText'))}</p>${Object.keys(scxRes()).length?`<button type="button" class="scx-lk" data-scx-resetall="1">${esc(scxU('resetAll'))}</button>`:''}</details>
  ${scxReadOn()}`;}
function scxSubjectPage(S){const st=scxStats(S);
  return `${scxCrumbs([['school',scxU('school')],[null,scxName(S.id)]])}
  <header class="scx-head"><h1 id="h-school">${esc(scxName(S.id))}</h1><p class="scx-lead">${esc(scxT(S.lead))}</p><p class="scx-stat">${scxBar(st)}<small>${scxStatLine(st)}</small></p></header>
  <ol class="scx-modlist">${S.modules.map((M,i)=>{const ms=scxStats(S,M),sc=typeof plScene==='function'?plScene(M.scene):null;return `<li><a class="scx-mod${ms.n&&ms.done===ms.n?' is-done':''}" href="#school/${S.id}/${M.id}">
    <span class="scx-kick">${esc(scxU('module'))} ${i+1} · ${ms.n} ${esc(scxPlural(ms.n,SCX_UI.task1,SCX_UI.task2,SCX_UI.tasks))}${ms.done?` · ${esc(scxU('solved'))} ${ms.done}`:''}</span>
    <b>${esc(scxT(M.title))}</b><span class="scx-mlead">${esc(scxT(M.lead))}</span>
    ${sc?`<span class="scx-scene"><span>${esc(scxU('scene'))}</span> ${esc(scxT([sc.ru,sc.en]))}</span>`:''}</a></li>`;}).join('')}</ol>
  ${S.eye!=null?`<p class="scx-bridges"><a class="scx-lk" href="#eye${S.eye?'/'+S.eye:''}">${esc(scxU('eye'))} →</a></p>`:''}
  ${scxReadOn()}`;}
function scxModulePage(S,M){const idx=S.modules.indexOf(M),next=S.modules[idx+1],st=scxStats(S,M);
  return `${scxCrumbs([['school',scxU('school')],['school/'+S.id,scxName(S.id)],[null,`${scxU('module')} ${idx+1}`]])}
  <header class="scx-head scx-mhead"><p class="scx-kick">${esc(scxName(S.id))} · ${esc(scxU('module'))} ${idx+1} ${esc(scxU('of'))} ${S.modules.length}</p><h1 id="h-school">${esc(scxT(M.title))}</h1>
    <p class="scx-lead">${esc(scxT(M.lead))}</p>${scxBridges(S,M)}</header>
  <ol class="scx-tasks">${M.tasks.map((t,i)=>scxTaskHtml(S,M,t,i)).join('')}</ol>
  <footer class="scx-mfoot"><p class="scx-stat" data-scx-stat="1">${scxBar(st)}<small>${scxStatLine(st)}</small></p>
    <p class="scx-after"><b>${esc(scxU(st.n&&st.done===st.n?'done':'after'))}</b></p>${scxBridges(S,M)}
    <p class="scx-nav">${next?`<a class="scx-next" href="#school/${S.id}/${next.id}">${esc(scxU('next'))}: ${esc(scxT(next.title))} →</a>`:''}<a class="scx-lk" href="#school/${S.id}">${esc(scxU('back'))}</a></p></footer>`;}
/* ---- a task ---- */
function scxTaskHtml(S,M,t,i){const key=`${S.id}/${M.id}/${i}`,r=scxRes()[key];const fmt=t.fmt?scxT(t.fmt):scxT(SCX_UI.fmt[t.k]);
  const exam=SCX_UI.exam[t.exam]?scxT(SCX_UI.exam[t.exam]):'';
  return `<li class="scx-task${r?(r.ok?' is-right':' is-wrong'):''}" data-scx-key="${esc(key)}">
    <p class="scx-tmeta"><span class="scx-tn">${String(i+1).padStart(2,'0')}</span><span>${esc(fmt)}</span>${exam?`<span class="scx-exam${t.exam==='fgos'?' is-fgos':''}">${esc(exam)}${t.area?` — ${esc(scxT(t.area))}`:''}</span>`:''}</p>
    <p class="scx-q">${esc(scxT(t.q))}</p>${scxTaskBody(t,key,r)}<div class="scx-fb" role="status" aria-live="polite">${r?scxFeedback(t,r):''}</div></li>`;}
function scxTaskBody(t,key,r){const dis=r?' disabled':'';
  if(t.k==='choice'){const ord=scxShuffle(t.opts.length,key);return `<div class="scx-opts">${ord.map(j=>`<button type="button" class="scx-opt${r?(j===t.key?' is-key':r.a===j?' is-miss':''):''}" data-scx-choice="${j}"${dis}>${esc(scxT(t.opts[j]))}</button>`).join('')}</div>`;}
  if(t.k==='order'){const ord=scxShuffle(t.items.length,key),seq=r?r.a:[];return `<p class="scx-hint">${esc(scxU('orderHint'))}</p><div class="scx-opts scx-order">${ord.map(j=>{const n=seq.indexOf(j);return `<button type="button" class="scx-opt" data-scx-item="${j}"${dis}><span class="scx-badge">${n>=0?n+1:''}</span>${esc(scxT(t.items[j]))}</button>`;}).join('')}</div>${r?'':`<button type="button" class="scx-lk scx-clear" data-scx-clear="1" hidden>${esc(scxU('reset'))}</button>`}`;}
  if(t.k==='match'){const rights=t.pairs.map(p=>p[1]).concat(t.extra||[]),ord=scxShuffle(rights.length,key+'r');
    return `<div class="scx-match">${t.pairs.map((p,i)=>{const v=r?r.a[i]:'';const cls=r?(v===i?' is-ok':' is-bad'):'';return `<label class="scx-row${cls}"><span>${esc(scxT(p[0]))}</span><select data-scx-row="${i}"${dis}><option value="">${esc(scxU('choose'))}</option>${ord.map(j=>`<option value="${j}"${v===j?' selected':''}>${esc(scxT(rights[j]))}</option>`).join('')}</select></label>`;}).join('')}</div>${r?'':`<button type="button" class="scx-btn" data-scx-check="match" disabled>${esc(scxU('check'))}</button>`}`;}
  if(t.k==='input'){const u=t.unit?`<span class="scx-unit">${esc(scxT(t.unit))}</span>`:'';return `<div class="scx-input"><input type="text" inputmode="${t.num!=null?'decimal':'text'}" autocomplete="off" spellcheck="false" aria-label="${esc(scxU('inputPh'))}" placeholder="${esc(t.ph?scxT(t.ph):scxU('inputPh'))}" value="${r?esc(r.a):''}"${dis}>${u}${r?'':`<button type="button" class="scx-btn" data-scx-check="input">${esc(scxU('check'))}</button>`}</div>`;}
  return '';}
function scxFeedback(t,r){let ans='';
  if(!r.ok){if(t.k==='choice')ans=`${scxU('answer')} ${scxT(t.opts[t.key])}. `;
    else if(t.k==='order')ans=`${scxU('order')} ${t.items.map(x=>scxT(x)).join(' → ')}. `;
    else if(t.k==='match')ans=`${scxU('answer')} ${t.pairs.map(p=>`${scxT(p[0])} — ${scxT(p[1])}`).join('; ')}. `;
    else if(t.k==='input')ans=`${scxU('answer')} ${t.num!=null?String(t.num)+(t.unit?' '+scxT(t.unit):''):scxT([t.accept[0][0],t.accept[1][0]])}. `;}
  return `<p><b>${esc(scxU(r.ok?'right':'wrong'))}</b> ${esc(ans+scxT(t.why))}</p><button type="button" class="scx-lk" data-scx-again="1">${esc(scxU('again'))}</button>`;}
function scxTaskOf(key){const [s,m,i]=key.split('/');const S=scxSubj(s),M=S&&S.modules.find(x=>x.id===m);return M?{S,M,t:M.tasks[+i],i:+i}:null;}
function scxRedrawTask(li){const o=scxTaskOf(li.dataset.scxKey);if(!o)return;const tmp=document.createElement('div');tmp.innerHTML=scxTaskHtml(o.S,o.M,o.t,o.i);const n=tmp.firstElementChild;li.replaceWith(n);
  const root=$('#v-school'),st=scxStats(o.S,o.M);$$('[data-scx-stat]',root).forEach(p=>{p.innerHTML=`${scxBar(st)}<small>${scxStatLine(st)}</small>`;});return n;}
function scxAnswer(li,ok,a){scxSave(li.dataset.scxKey,{ok:ok?1:0,a});const n=scxRedrawTask(li);if(n){const fb=$('.scx-fb',n);if(fb&&fb.firstElementChild){fb.firstElementChild.tabIndex=-1;try{fb.firstElementChild.focus({preventScroll:true});}catch(e){}}}}
/* one listener for the whole section, bound once */
function scxBind(el){if(el.__scxBound)return;el.__scxBound=1;
  el.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b||!el.contains(b))return;const li=b.closest('.scx-task');
    if(b.dataset.scxGlobe){e.preventDefault();if(typeof worldJump==='function')worldJump({mode:'then',year:+b.dataset.scxGlobe});else go('world');return;}
    if(b.dataset.scxGo){go(b.dataset.scxGo);return;}
    if(b.dataset.scxResetall){store.set('scx.res',{});renderSchool();return;}
    if(!li)return;const o=scxTaskOf(li.dataset.scxKey);if(!o)return;const t=o.t;
    if(b.dataset.scxAgain){scxSave(li.dataset.scxKey,null);const n=scxRedrawTask(li);const f=n&&$('button:not([disabled]),input,select',n);if(f)f.focus();return;}
    if(b.dataset.scxChoice!=null){const j=+b.dataset.scxChoice;scxAnswer(li,j===t.key,j);return;}
    if(b.dataset.scxItem!=null){const seq=li.__seq||(li.__seq=[]);const j=+b.dataset.scxItem,at=seq.indexOf(j);if(at>=0)seq.splice(at);else seq.push(j);
      $$('[data-scx-item]',li).forEach(x=>{const n=seq.indexOf(+x.dataset.scxItem);$('.scx-badge',x).textContent=n>=0?String(n+1):'';x.classList.toggle('is-picked',n>=0);});
      const c=$('[data-scx-clear]',li);if(c)c.hidden=!seq.length;
      if(seq.length===t.items.length){const ok=seq.every((v,i)=>v===i);scxAnswer(li,ok,seq.slice());}return;}
    if(b.dataset.scxClear){li.__seq=[];$$('[data-scx-item]',li).forEach(x=>{$('.scx-badge',x).textContent='';x.classList.remove('is-picked');});b.hidden=true;return;}
    if(b.dataset.scxCheck==='match'){const a=$$('select[data-scx-row]',li).map(s=>s.value===''?-1:+s.value);if(a.some(v=>v<0))return;scxAnswer(li,a.every((v,i)=>v===i),a);return;}
    if(b.dataset.scxCheck==='input'){const v=$('input',li).value;if(!v.trim()){$('input',li).focus();return;}scxAnswer(li,scxCheckInput(t,v),v.trim());return;}});
  el.addEventListener('change',e=>{const s=e.target;if(!s.matches||!s.matches('select[data-scx-row]'))return;const li=s.closest('.scx-task');const btn=li&&$('[data-scx-check="match"]',li);if(btn)btn.disabled=$$('select[data-scx-row]',li).some(x=>x.value==='');});
  el.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('.scx-input input')){e.preventDefault();const b=$('[data-scx-check="input"]',e.target.closest('.scx-task'));if(b)b.click();}});}
/* draw the pupil's pages into the School's view */
function scxRender(el){const st=scxState;let html='';const S=st.s&&scxSubj(st.s);
  if(st.page==='module'&&S){const M=S.modules.find(m=>m.id===st.m);html=M?scxModulePage(S,M):scxSubjectPage(S);}
  else if(st.page==='subject'&&S)html=scxSubjectPage(S);
  else html=scxHomePage();
  el.dataset.scxPage=st.page;el.innerHTML=`<div class="scx" data-l10n="no">${html}</div>`;scxBind(el);}
