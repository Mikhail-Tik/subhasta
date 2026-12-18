/* v67: On View's city navigator and street plans (data: src/data_city_streets.js; pasted into the app after the On View engines).
   ovxPlan(host, o) draws a city's street plan: true geography only (OpenStreetMap water and streets where OVX_STREETS has them,
   otherwise a quiet grid), every venue at its recorded OV_VENUES latitude and longitude, district names, the 1:1 scenes of
   ChronoGlobe as gold diamonds, and walking legs as dotted straight lines marked «≈ N мин» (great circle at 4.5 km/h: the line never
   pretends to follow the streets). Pins that would touch merge into a numbered cluster; labels are placed by priority (the chosen
   venue first) around their pins, on leaders when the near slots are taken, and dropped rather than drawn over one another.
   Wheel, pinch and ± zoom, drag pans; a camera move eases in and out over 0.65 s, never a jump.
   #onview/navigator[/<city>[/<venueId>]] is the «Навигатор по городу»: districts → museums, galleries and theatres → what is on
   now (OV_EVENTS, the collection's displays) → the neighbours within a short walk → «Войти в 1:1 →» where a scene stands in the city. */
const OVX_PACE=75;                       /* metres a minute at 4.5 km/h */
const OVX_RAD=Math.PI/180;
/** @type {{active:boolean,city:string,venue:string,district:string}} */
const ovxNav={active:false,city:'Moscow',venue:'',district:''};
/** the great-circle distance in metres between two venues (or {lat,lon}) */
function ovxMetres(a,b){
  const h=Math.sin((b.lat-a.lat)*OVX_RAD/2)**2+Math.cos(a.lat*OVX_RAD)*Math.cos(b.lat*OVX_RAD)*Math.sin((b.lon-a.lon)*OVX_RAD/2)**2;
  return 12742000*Math.asin(Math.sqrt(Math.min(1,h)));
}
const ovxMinutes=m=>Math.max(1,Math.round(m/OVX_PACE));
/** «≈ 7 мин» — always marked approximate: a straight line, not the streets */
const ovxWalk=m=>'≈ '+(m>6000?(Math.round(m/100)/10).toLocaleString(ovText('ru','en'))+ovText(' км',' km'):ovxMinutes(m)+ovText(' мин',' min'));
const ovxDistricts=city=>(typeof OVX_DISTRICTS==='object'&&OVX_DISTRICTS[city])||[];
function ovxDistrictOf(id){
  const v=ovVenues.get(id);if(!v)return null;
  const d=ovxDistricts(v.city).find(d=>d[3].includes(id));
  return d?{id:d[0],name:ovText(d[1],d[2]),ids:d[3]}:null;
}
const OVX_KINDS={museum:['Музей','Museum'],gallery:['Галерея','Gallery'],theatre:['Театр','Theatre'],concert:['Концертный зал','Concert hall'],centre:['Культурный центр','Arts centre']};
const ovxKind=id=>{const k=(typeof OVX_KIND==='object'&&OVX_KIND[id])||'';return k?ovText(...OVX_KINDS[k]):'';};
const ovxSlug=city=>ovSlugs[city]||String(city).toLowerCase().replaceAll(' ','-');
function ovxCityOf(slug){
  if(slug==='spb'||slug==='petersburg'||slug==='st-petersburg')return 'Saint Petersburg';
  return Object.keys(ovSlugs).find(c=>ovSlugs[c]===slug)||'';
}
const ovxCities=()=>[...new Set(OV_VENUES.map(v=>v.city))].sort((a,b)=>(ovRussia.includes(b)?1:0)-(ovRussia.includes(a)?1:0)||ovCity(a).localeCompare(ovCity(b),L10N.lang));
/** the address of a venue in the navigator */
const ovxHref=(v)=>'#onview/navigator/'+ovxSlug(v.city)+'/'+v.venueId;
/** what is on at a venue now: current and coming events, the works on display there today */
function ovxNow(v){
  const events=OV_EVENTS.filter(e=>e.venueId===v.venueId).map(e=>({e,s:ovEventStatus(e)})).filter(x=>x.s!=='ended')
    .sort((a,b)=>(a.s==='current'?0:a.s==='scheduled'?1:2)-(b.s==='current'?0:b.s==='scheduled'?1:2)||a.e.from.localeCompare(b.e.from));
  const works=ovAll.filter(w=>ovBuilding(w,v.city)===v.venueId&&ovAvailable(w));
  return {events,works};
}
/** the nearest 1:1 scene of ChronoGlobe in a venue's city (PL_SCENES), within 8 km, or null */
function ovxScene(v){
  if(typeof plScenesNear!=='function')return null;
  return plScenesNear(v.lat,v.lon,8).find(s=>plSceneHref(s.id))||null;
}
/** the venues of a city within `minutes` on foot (straight line), nearest first */
function ovxNeighbours(v,minutes=20,max=5){
  return OV_VENUES.filter(x=>x.city===v.city&&x!==v).map(x=>({x,m:ovxMetres(v,x)})).filter(n=>ovxMinutes(n.m)<=minutes)
    .sort((a,b)=>a.m-b.m).slice(0,max);
}
const ovxShortDate=e=>e.from===e.to?ovDate(e.from):ovDate(e.from,e.from.slice(0,4)===e.to.slice(0,4))+' — '+ovDate(e.to);

/* ---------------------------------------------------------------- the street plan */
let ovxMeasure;
function ovxTextWidth(s,font){
  if(!ovxMeasure){const c=document.createElement('canvas');ovxMeasure=c.getContext('2d');}
  if(!ovxMeasure)return s.length*6.6;
  ovxMeasure.font=font;return ovxMeasure.measureText(s).width;
}
/** a name in one or two lines of at most ~26 characters */
function ovxLines(name){
  if(name.length<=26)return [name];
  const dot=name.indexOf(' · ');
  if(dot>4&&dot<name.length-4)return [name.slice(0,dot),name.slice(dot+3)];
  const mid=name.length/2;let best=-1;
  for(let i=0;i<name.length;i++)if(name[i]===' '&&(best<0||Math.abs(i-mid)<Math.abs(best-mid)))best=i;
  return best>0?[name.slice(0,best),name.slice(best+1)]:[name];
}
const ovxEase=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
/**
 * @param {HTMLElement} host
 * @param {{city:string,ids:string[],selected?:string,live?:Set<string>,focus?:string[],onPick?:(id:string)=>void,height?:number,compact?:boolean}} o
 */
function ovxPlan(host,o){
  const t=ovText,geo=(typeof OVX_STREETS==='object'&&OVX_STREETS[o.city])||null;
  const all=o.ids.map(id=>ovVenues.get(id)).filter(Boolean);
  const lat0=geo?geo.o[0]:all.reduce((s,v)=>s+v.lat,0)/(all.length||1),lon0=geo?geo.o[1]:all.reduce((s,v)=>s+v.lon,0)/(all.length||1);
  const KX=111412.84*Math.cos(lat0*OVX_RAD)-93.5*Math.cos(3*lat0*OVX_RAD),KY=111132.954-559.822*Math.cos(2*lat0*OVX_RAD);
  const P=(lat,lon)=>[(lon-lon0)*KX,-(lat-lat0)*KY];
  let sites=all.map(v=>{const [x,y]=P(v.lat,v.lon);return {id:v.venueId,v,x,y};});
  // the plan's frame: the data's box, or the venues' own spread; venues far outside it stand at the edge as arrows
  let box;
  if(geo)box=geo.box;
  else{
    const near=sites.filter(p=>Math.hypot(p.x,p.y)<15000);const xs=(near.length?near:sites).map(p=>p.x),ys=(near.length?near:sites).map(p=>p.y);
    box=[Math.min(...xs)-700,Math.min(...ys)-700,Math.max(...xs)+700,Math.max(...ys)+700];
  }
  const inBox=p=>p.x>=box[0]&&p.x<=box[2]&&p.y>=box[1]&&p.y<=box[3];
  const scenes=(typeof PL_SCENES==='object'?PL_SCENES:[]).map(s=>{const [x,y]=P(s.at[0],s.at[1]);return {s,x,y,href:typeof plSceneHref==='function'?plSceneHref(s.id):null};})
    .filter(p=>p.href&&inBox(p));
  let selected=o.selected||'',focus=new Set(o.focus||[]),live=o.live||new Set();
  const H=o.height||560;
  host.innerHTML=`<div class="ovx-plan${o.compact?' ovx-compact':''}" style="--ovx-h:${H}px">
    <svg class="ovx-svg" role="group" aria-label="${esc(t('План города, север сверху. Колесо или кнопки — масштаб, перетаскивание — сдвиг.','City plan, north up. Wheel or buttons to zoom, drag to pan.'))}">
      <g class="ovx-grid"></g><g class="ovx-geo"></g><g class="ovx-legs"></g><g class="ovx-marks"></g><g class="ovx-labels"></g></svg>
    <div class="ovx-zoom"><button type="button" data-ovx-z="1" aria-label="${t('Приблизить','Zoom in')}">+</button><button type="button" data-ovx-z="-1" aria-label="${t('Отдалить','Zoom out')}">−</button><button type="button" data-ovx-z="0" aria-label="${t('Весь план','Whole plan')}">⤢</button></div>
    <div class="ovx-north" aria-hidden="true"><svg viewBox="0 0 14 22" width="14" height="22"><path d="M7 1L12 14H2Z" fill="currentColor" opacity=".9"/></svg><span>${t('С','N')}</span></div>
    <div class="ovx-scale" aria-hidden="true"><i></i><span></span></div>
    <div class="ovx-credit">${geo?t('Вода и улицы — © участники OpenStreetMap, ODbL','Water and streets — © OpenStreetMap contributors, ODbL'):t('Площадки по их координатам · без подложки','Venues at their coordinates · no base map')}</div>
  </div>`;
  const root=/** @type {HTMLElement} */(host.firstElementChild),svg=/** @type {SVGSVGElement} */(root.querySelector('svg'));
  const gGrid=svg.querySelector('.ovx-grid'),gGeo=svg.querySelector('.ovx-geo'),gLegs=svg.querySelector('.ovx-legs'),gMarks=svg.querySelector('.ovx-marks'),gLabels=svg.querySelector('.ovx-labels');
  // the geography, once, in metres; the group's matrix carries the view
  if(geo){
    const d=f=>{let s='';for(let i=0;i<f.p.length;i+=2)s+=(i?'L':'M')+f.p[i]+' '+f.p[i+1];return s;};
    const areas=geo.water.filter(w=>w.k==='a').map(w=>d(w)+'Z').join('');
    const lines=geo.water.filter(w=>w.k==='w').map(d).join('');
    const coast=geo.water.filter(w=>w.k==='c').map(d).join('');
    const streets=geo.streets.map(d).join('');
    // where an extract stops inside the plan, its water fades out over 350 m instead of ending on a cut edge that would read as a shore
    let fade='';
    if(areas){
      const ps=geo.water.filter(w=>w.k==='a').flatMap(w=>w.p),xs=ps.filter((_,i)=>i%2===0),ys=ps.filter((_,i)=>i%2===1);
      const ax=[Math.min(...xs),Math.max(...xs)],ay=[Math.min(...ys),Math.max(...ys)],F=350,uid='ovx'+Math.random().toString(36).slice(2,8);
      const grad=(id,a,b,lo,hi,horiz)=>{const span=b-a||1,o=v=>Math.max(0,Math.min(1,(v-a)/span)).toFixed(4);
        return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${horiz?a:0}" y1="${horiz?0:a}" x2="${horiz?b:0}" y2="${horiz?0:b}">
          <stop offset="0" stop-color="#fff" stop-opacity="${lo?0:1}"/><stop offset="${o(a+F)}" stop-color="#fff"/>
          <stop offset="${o(b-F)}" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="${hi?0:1}"/></linearGradient>`;};
      const big=[ax[0]-1e5,ay[0]-1e5,2e5+ax[1]-ax[0],2e5+ay[1]-ay[0]];
      fade=`<defs>${grad(uid+'gx',ax[0],ax[1],ax[0]>box[0]+50,ax[1]<box[2]-50,true)}${grad(uid+'gy',ay[0],ay[1],ay[0]>box[1]+50,ay[1]<box[3]-50,false)}
        <mask id="${uid}mx" maskUnits="userSpaceOnUse" x="${big[0]}" y="${big[1]}" width="${big[2]}" height="${big[3]}"><rect x="${big[0]}" y="${big[1]}" width="${big[2]}" height="${big[3]}" fill="url(#${uid}gx)"/></mask>
        <mask id="${uid}my" maskUnits="userSpaceOnUse" x="${big[0]}" y="${big[1]}" width="${big[2]}" height="${big[3]}"><rect x="${big[0]}" y="${big[1]}" width="${big[2]}" height="${big[3]}" fill="url(#${uid}gy)"/></mask></defs>`;
      fade+=`<g mask="url(#${uid}mx)"><path class="ovx-water" d="${areas}" mask="url(#${uid}my)"/></g>`;
    }
    gGeo.innerHTML=`${streets?`<path class="ovx-street" d="${streets}" vector-effect="non-scaling-stroke"/>`:''}
      ${fade}${lines?`<path class="ovx-river" d="${lines}" vector-effect="non-scaling-stroke"/>`:''}
      ${coast?`<path class="ovx-coast" d="${coast}" vector-effect="non-scaling-stroke"/>`:''}`;
  }
  const scaleEl=/** @type {HTMLElement} */(root.querySelector('.ovx-scale'));
  const css=getComputedStyle(root),fam=v=>css.getPropertyValue(v).trim()||'sans-serif';
  const FONTS={ui:{f:'500 12px '+fam('--ui'),ls:0},bold:{f:'600 12px '+fam('--ui'),ls:0},italic:{f:'italic 500 12px '+fam('--ui'),ls:0},
    mono:{f:'500 11px '+fam('--mono'),ls:0},dist:{f:'italic 13px '+fam('--display'),ls:13*.08},water:{f:'italic 12px '+fam('--display'),ls:12*.03},
    small:{f:'11px '+fam('--ui'),ls:0}};
  let W=root.clientWidth||900,s=0.1,tx=0,ty=0,minS=0.01,maxS=2.4,frame=0,anim=0,alive=true;
  const inside=()=>sites.filter(inBox);
  /** the view that holds a set of points, padded */
  function fitOf(points,pad=56,cap=1.1){
    const xs=points.map(p=>p.x),ys=points.map(p=>p.y);
    let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
    const span=Math.max(x1-x0,y1-y0);if(span<300){const cx=(x0+x1)/2,cy=(y0+y1)/2;x0=cx-150;x1=cx+150;y0=cy-150;y1=cy+150;}
    const k=Math.min(cap,Math.max(minS,Math.min((W-2*pad)/(x1-x0||1),(H-2*pad)/(y1-y0||1))));
    return {s:k,tx:W/2-(x0+x1)/2*k,ty:H/2-(y0+y1)/2*k};
  }
  function limits(){
    W=root.clientWidth||W;
    svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('width',String(W));svg.setAttribute('height',String(H));
    minS=Math.min((W-40)/(box[2]-box[0]),(H-40)/(box[3]-box[1]))*0.8;
  }
  function clamp(){
    s=Math.max(minS,Math.min(maxS,s));
    const x0=box[0]*s+tx,x1=box[2]*s+tx,y0=box[1]*s+ty,y1=box[3]*s+ty,m=80;
    if(x1<m)tx+=m-x1;if(x0>W-m)tx-=x0-(W-m);if(y1<m)ty+=m-y1;if(y0>H-m)ty-=y0-(H-m);
  }
  function fly(to,ms=650){
    cancelAnimationFrame(anim);
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)ms=0;
    const from={s,tx,ty},t0=performance.now();
    // zoom in log space and pan in the screen, so the motion reads as one camera move
    const step=now=>{
      const k=ms?Math.min(1,(now-t0)/ms):1,e=ovxEase(k);
      const ls=Math.log(from.s)+(Math.log(to.s)-Math.log(from.s))*e;s=Math.exp(ls);
      tx=from.tx+(to.tx-from.tx)*e;ty=from.ty+(to.ty-from.ty)*e;
      draw();if(k<1&&alive)anim=requestAnimationFrame(step);
    };
    anim=requestAnimationFrame(step);
  }
  function zoomAt(f,cx,cy){
    const ns=Math.max(minS,Math.min(maxS,s*f));f=ns/s;
    tx=cx-(cx-tx)*f;ty=cy-(cy-ty)*f;s=ns;clamp();schedule();
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw();});};
  const nice=(target,steps)=>steps.find(d=>d*s>=target)||steps[steps.length-1];
  function legsFor(){
    // the chosen venue's neighbours within 20 min; with a district in focus and no venue, the district's walk in nearest-next order
    const legs=[];
    const here=sites.find(p=>p.id===selected);
    if(here){
      for(const n of ovxNeighbours(here.v,20,6)){
        const q=sites.find(p=>p.id===n.x.venueId);if(q)legs.push([here,q,n.m]);
      }
    }else if(focus.size>1){
      const pts=sites.filter(p=>focus.has(p.id)&&inBox(p));
      if(pts.length>1){
        let cur=pts.reduce((a,b)=>a.x<b.x?a:b);const left=new Set(pts);left.delete(cur);
        while(left.size){let best=null,bd=Infinity;for(const q of left){const m=ovxMetres(cur.v,q.v);if(m<bd){bd=m;best=q;}}
          if(!best||bd>3500)break;legs.push([cur,best,bd]);left.delete(best);cur=best;}
      }
    }
    return legs;
  }
  function draw(){
    if(!alive||!root.isConnected)return;
    clamp();
    const X=x=>x*s+tx,Y=y=>y*s+ty;
    gGeo.setAttribute('transform',`matrix(${s} 0 0 ${s} ${tx} ${ty})`);
    // a quiet grid of round distances
    const g=nice(110,[100,250,500,1000,2000,5000]);let grid='';
    const gx0=Math.floor(((0-tx)/s)/g)*g,gy0=Math.floor(((0-ty)/s)/g)*g;
    for(let x=gx0;X(x)<=W;x+=g)grid+=`M${X(x).toFixed(1)} 0V${H}`;
    for(let y=gy0;Y(y)<=H;y+=g)grid+=`M0 ${Y(y).toFixed(1)}H${W}`;
    gGrid.innerHTML=`<path d="${grid}"/>`;
    const bar=nice(70,[50,100,200,250,500,1000,2000,5000,10000]);
    scaleEl.querySelector('i').style.width=Math.round(bar*s)+'px';
    scaleEl.querySelector('span').textContent=ovLength(bar);
    // pins: cluster those that would touch, by priority
    const rank=p=>(p.id===selected?0:focus.has(p.id)?1:live.has(p.id)?2:3);
    const vis=inside().map(p=>({p,x:X(p.x),y:Y(p.y)})).filter(q=>q.x>-40&&q.x<W+40&&q.y>-40&&q.y<H+40).sort((a,b)=>rank(a.p)-rank(b.p));
    /** @type {{x:number,y:number,m:typeof vis}[]} */
    const groups=[];
    for(const q of vis){const c=groups.find(c=>Math.hypot(c.x-q.x,c.y-q.y)<15);if(c)c.m.push(q);else groups.push({x:q.x,y:q.y,m:[q]});}
    // at the closest zoom a group that still touches opens into a fan, each pin on a short leader to its true point
    const fan=s>=maxS*.98;
    /** @type {{id:string,x:number,y:number,ax:number,ay:number,n:number,members:string[]}[]} */
    const pins=[];
    for(const c of groups){
      if(c.m.length===1||fan){
        c.m.forEach((q,i)=>{
          const a=c.m.length>1?i/c.m.length*2*Math.PI-Math.PI/2:0,r=c.m.length>1?16+c.m.length*2:0;
          pins.push({id:q.p.id,x:q.x+Math.cos(a)*r,y:q.y+Math.sin(a)*r,ax:q.x,ay:q.y,n:1,members:[q.p.id]});
        });
      }else pins.push({id:c.m[0].p.id,x:c.x,y:c.y,ax:c.x,ay:c.y,n:c.m.length,members:c.m.map(q=>q.p.id)});
    }
    // legs
    const legs=legsFor();
    gLegs.innerHTML=legs.map(([a,b])=>`<path d="M${X(a.x).toFixed(1)} ${Y(a.y).toFixed(1)}L${X(b.x).toFixed(1)} ${Y(b.y).toFixed(1)}"/>`).join('');
    // obstacles: every pin and scene
    /** @type {number[][]} */
    const taken=[];
    const hit=(r)=>r[0]<4||r[1]<4||r[2]>W-4||r[3]>H-4||taken.some(q=>r[0]<q[2]&&r[2]>q[0]&&r[1]<q[3]&&r[3]>q[1]);
    pins.forEach(p=>taken.push([p.x-7,p.y-7,p.x+7,p.y+7]));
    const sc=scenes.map(q=>({q,x:X(q.x),y:Y(q.y)})).filter(q=>q.x>-20&&q.x<W+20&&q.y>-20&&q.y<H+20);
    sc.forEach(q=>taken.push([q.x-7,q.y-7,q.x+7,q.y+7]));
    taken.push([W-150,0,W,52],[0,H-34,260,H],[W-310,H-26,W,H]);   // the zoom buttons, the scale and the credit
    let labels='',leaders='';
    /** place a block of lines next to (x,y), or centred on it; returns true when placed */
    function place(lines,x,y,cls,force=false,near=[9,24,40],font=FONTS.ui,centred=false){
      const w=Math.max(...lines.map(l=>ovxTextWidth(l,font.f)+l.length*font.ls))+8,h=lines.length*14+4;
      const dirs=centred?[[0,0]]:[[1,0],[-1,0],[1,-1],[1,1],[-1,-1],[-1,1],[0,-1],[0,1]];
      let best=null;
      if(centred)for(const d of near){const r=[x-w/2,y-h/2+d,x+w/2,y+h/2+d];if(!hit(r)){best={r,d:0};break;}}
      else for(const d of near)for(const [dx,dy] of dirs){
        const lx=dx>0?x+d:dx<0?x-d-w:x-w/2,ly=dy>0?y+d-2:dy<0?y-d-h+2:y-h/2;
        const r=[lx,ly,lx+w,ly+h];
        if(!hit(r)){best={r,d};break;}
      }
      if(!best&&force)best={r:[Math.min(W-w-6,x+10),Math.max(6,y-h-10),Math.min(W-6,x+10+w),Math.max(6+h,y-10)],d:40};
      if(!best)return false;
      taken.push(best.r);
      const [lx,ly]=best.r;
      if(best.d>12){
        const cx=Math.max(best.r[0],Math.min(x,best.r[2])),cy=Math.max(best.r[1],Math.min(y,best.r[3]));
        leaders+=`<path d="M${x.toFixed(1)} ${y.toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}"/>`;
      }
      labels+=`<g class="${cls}"><rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${w.toFixed(1)}" height="${h}"/>${lines.map((l,i)=>`<text x="${(lx+4).toFixed(1)}" y="${(ly+14+i*14).toFixed(1)}">${esc(l)}</text>`).join('')}</g>`;
      return true;
    }
    // 1. venue labels, the chosen one always
    const close=s>=0.16;
    for(const p of pins){
      const v=ovVenues.get(p.id);if(!v)continue;
      const chosen=p.members.includes(selected),pri=chosen||p.members.some(id=>focus.has(id));
      if(!close&&!pri)continue;
      const name=ovVenueName(v);
      const lines=p.n>1?[ovxLines(name)[0],t('ещё ','and ')+(p.n-1)+t('',' more')]:ovxLines(name);
      place(lines,p.x,p.y,'ovx-lab'+(chosen?' on':live.has(p.id)?' live':''),chosen,[9,24,40],chosen?FONTS.bold:FONTS.ui);
    }
    // 2. the walking legs' minutes
    for(const [a,b,m] of legs){
      const mx=(X(a.x)+X(b.x))/2,my=(Y(a.y)+Y(b.y))/2;
      place([ovxWalk(m)],mx,my,'ovx-leg',false,[0,-12,12],FONTS.mono,true);
    }
    // 3. district names where the view is wide enough to read them as quarters
    if(s<0.5)for(const d of ovxDistricts(o.city)){
      const pts=sites.filter(p=>d[3].includes(p.id)&&inBox(p));if(!pts.length)continue;
      const cx=X(pts.reduce((a,p)=>a+p.x,0)/pts.length),cy=Y(pts.reduce((a,p)=>a+p.y,0)/pts.length);
      if(cx<0||cx>W||cy<0||cy>H)continue;
      place([ovText(d[1],d[2]).toUpperCase()],cx,cy,'ovx-dist',false,[0,-16,16,-30,30],FONTS.dist,true);
    }
    // 4. the water's and the main streets' names, once each, where they fit
    if(geo){
      const named=new Map();
      for(const f of [...geo.water,...(s>0.3?geo.streets:[])]){
        if(f.k==='c')continue;
        const key=f.n[0];if(named.has(key))continue;
        let bx=0,by=0,ok=false;
        const mid=Math.floor(f.p.length/4)*2;
        for(const off of [0,-2,2,-4,4,-6,6]){
          const i=Math.max(0,Math.min(f.p.length-2,mid+off*2));bx=X(f.p[i]);by=Y(f.p[i+1]);
          if(bx>30&&bx<W-30&&by>30&&by<H-30){ok=true;break;}
        }
        if(!ok)continue;
        if(place([ovText(f.n[0],f.n[1])],bx,by,f.k==='s'?'ovx-sname':'ovx-wname',false,[0,-12,12],f.k==='s'?FONTS.small:FONTS.water,true))named.set(key,1);
      }
    }
    // venues beyond the frame: an arrow at the edge with the distance from the centre of the plan
    let edges='';
    for(const p of sites.filter(p=>!inBox(p))){
      const cx=(box[0]+box[2])/2,cy=(box[1]+box[3])/2,ang=Math.atan2(p.y-cy,p.x-cx);
      const ex=Math.max(18,Math.min(W-18,W/2+Math.cos(ang)*W)),ey=Math.max(18,Math.min(H-40,H/2+Math.sin(ang)*H));
      const far=Math.hypot(p.x-cx,p.y-cy),km='≈ '+(far>10000?String(Math.round(far/1000)):(Math.round(far/100)/10).toLocaleString(ovText('ru','en')))+t(' км',' km');
      if(edges.includes('data-ovx-pin="'+p.id+'"'))continue;
      const twin=sites.filter(q=>!inBox(q)&&ovxDistrictOf(q.id)?.id===ovxDistrictOf(p.id)?.id&&q!==p&&edges.includes('data-ovx-pin="'+q.id+'"'));
      if(twin.length)continue;
      edges+=`<g class="ovx-edge" data-ovx-pin="${p.id}" role="button" tabindex="0" aria-label="${esc(ovVenueName(p.v))}"><path transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${(ang/OVX_RAD).toFixed(1)})" d="M8 0L-4 -6L-1 0L-4 6Z"/></g>`;
      const d=ovxDistrictOf(p.id);
      place([(d?d.name:ovVenueName(p.v))+' · '+km],ex,ey,'ovx-lab ovx-far',false,[9,24,40],FONTS.italic);
    }
    gLabels.innerHTML=`<g class="ovx-leaders">${leaders}</g>${labels}`;
    // marks last, above the leaders
    const focused=document.activeElement&&svg.contains(document.activeElement)?document.activeElement.getAttribute('data-ovx-pin')||document.activeElement.getAttribute('data-ovx-group'):'';
    gMarks.innerHTML=sc.map(q=>`<a href="${esc(q.href)}" class="ovx-scene" aria-label="${esc(t('Войти в 1:1','Enter at 1:1')+' · '+(L10N.lang==='ru'?q.q.s.ru:q.q.s.en))}"><title>${esc((L10N.lang==='ru'?q.q.s.ru:q.q.s.en)+' · '+(q.q.s.year<0?-q.q.s.year+t(' до н. э.',' BC'):q.q.s.year)+' · 1:1')}</title><path d="M${q.x.toFixed(1)} ${(q.y-6).toFixed(1)}l6 6-6 6-6-6Z"/></a>`).join('')+
      pins.map(p=>{
        const v=ovVenues.get(p.id),k=(typeof OVX_KIND==='object'&&OVX_KIND[p.id])||'museum';
        const on=p.members.includes(selected),cls=['ovx-pin','k-'+k,on?'on':'',p.members.some(id=>live.has(id))?'live':'',p.members.some(id=>focus.has(id))?'focus':''].join(' ');
        const lead=p.ax!==p.x||p.ay!==p.y?`<path class="ovx-fan" d="M${p.ax.toFixed(1)} ${p.ay.toFixed(1)}L${p.x.toFixed(1)} ${p.y.toFixed(1)}"/><circle class="ovx-true" cx="${p.ax.toFixed(1)}" cy="${p.ay.toFixed(1)}" r="1.6"/>`:'';
        if(p.n>1)return `<g class="${cls} ovx-group" data-ovx-group="${p.members.join(' ')}" role="button" tabindex="0" aria-label="${esc(p.members.map(id=>ovVenueName(ovVenues.get(id))).join(', '))}"><circle r="10" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"/><text x="${p.x.toFixed(1)}" y="${(p.y+4).toFixed(1)}">${p.n}</text></g>`;
        return `${lead}<g class="${cls}" data-ovx-pin="${p.id}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(ovVenueName(v)+(ovxKind(p.id)?' · '+ovxKind(p.id):''))}"><title>${esc(ovVenueName(v))}</title><circle class="ovx-hit" r="12" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"/>${on?`<circle class="ovx-ring" r="10" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"/>`:''}${k==='gallery'?`<rect x="${(p.x-4.5).toFixed(1)}" y="${(p.y-4.5).toFixed(1)}" width="9" height="9"/>`:`<circle class="ovx-dot" r="5" cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}"/>`}</g>`;
      }).join('')+edges;
    if(focused){const back=gMarks.querySelector(`[data-ovx-pin="${focused}"],[data-ovx-group="${focused}"]`);if(back instanceof SVGElement)back.focus({preventScroll:true});}
  }
  // interaction
  /** @type {Map<number,{x:number,y:number}>} */
  const pointers=new Map();let moved=0,pinch=0;
  const local=e=>{const r=svg.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
  svg.addEventListener('pointerdown',e=>{
    if(e.button)return;
    pointers.set(e.pointerId,local(e));moved=0;
    if(pointers.size===2){const [a,b]=[...pointers.values()];pinch=Math.hypot(a.x-b.x,a.y-b.y);}
    cancelAnimationFrame(anim);
  });
  svg.addEventListener('pointermove',e=>{
    const was=pointers.get(e.pointerId);if(!was)return;
    const now=local(e);
    if(pointers.size===1){
      const dx=now.x-was.x,dy=now.y-was.y;moved+=Math.abs(dx)+Math.abs(dy);
      if(moved>4){if(!svg.hasPointerCapture(e.pointerId))svg.setPointerCapture(e.pointerId);tx+=dx;ty+=dy;schedule();}
    }
    pointers.set(e.pointerId,now);
    if(pointers.size===2){
      const [a,b]=[...pointers.values()],d=Math.hypot(a.x-b.x,a.y-b.y);moved=99;
      if(pinch)zoomAt(d/pinch,(a.x+b.x)/2,(a.y+b.y)/2);pinch=d;
    }
  });
  const up=e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=0;};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{e.preventDefault();const q=local(e);zoomAt(Math.exp(-e.deltaY*(e.deltaMode?0.05:0.0018)),q.x,q.y);},{passive:false});
  svg.style.touchAction='none';
  function activate(target){
    const g=target.closest('[data-ovx-group]');
    if(g){
      const ids=(g.getAttribute('data-ovx-group')||'').split(' ');
      const pts=sites.filter(p=>ids.includes(p.id));const f=fitOf(pts,90,maxS);if(f.s<=s*1.05)f.s=Math.min(maxS,s*2.2);
      if(f.s>=maxS*.98){f.s=maxS;const cx=pts.reduce((a,p)=>a+p.x,0)/pts.length,cy=pts.reduce((a,p)=>a+p.y,0)/pts.length;f.tx=W/2-cx*f.s;f.ty=H/2-cy*f.s;}
      fly(f);return true;
    }
    const pin=target.closest('[data-ovx-pin]');
    if(pin){o.onPick?.(pin.getAttribute('data-ovx-pin')||'');return true;}
    return false;
  }
  svg.addEventListener('click',e=>{if(moved>4)return;if(e.target instanceof Element)activate(e.target);});
  svg.addEventListener('keydown',e=>{
    if((e.key==='Enter'||e.key===' ')&&e.target instanceof Element&&e.target.closest('[data-ovx-pin],[data-ovx-group]')){e.preventDefault();activate(e.target);}
    else if(e.key==='+'||e.key==='='){e.preventDefault();zoomAt(1.4,W/2,H/2);}
    else if(e.key==='-'){e.preventDefault();zoomAt(1/1.4,W/2,H/2);}
  });
  root.querySelectorAll('[data-ovx-z]').forEach(b=>b.addEventListener('click',()=>{
    const z=Number(/** @type {HTMLElement} */(b).dataset.ovxZ);
    if(z===0){fly(home());return;}
    const ns=Math.max(minS,Math.min(maxS,s*(z>0?1.6:1/1.6))),cx=W/2,cy=H/2;
    fly({s:ns,tx:cx-(cx-tx)*ns/s,ty:cy-(cy-ty)*ns/s},380);
  }));
  /** the opening view: the venues in focus, else the dense middle of the city's venues */
  function home(){
    const f=sites.filter(p=>focus.has(p.id)&&inBox(p));
    if(f.length)return fitOf(f,70,f.length===1?0.9:1.1);
    const inn=inside();if(!inn.length)return fitOf([{x:box[0],y:box[1]},{x:box[2],y:box[3]}],20);
    const cx=inn.map(p=>p.x).sort((a,b)=>a-b)[inn.length>>1],cy=inn.map(p=>p.y).sort((a,b)=>a-b)[inn.length>>1];
    const core=inn.filter(p=>Math.hypot(p.x-cx,p.y-cy)<(W<600?3200:6500));  // a phone opens on the dense middle; the rest is a pan away
    return fitOf(core.length>1?core:inn,48);
  }
  limits();
  ({s,tx,ty}=home());
  const sel0=sites.find(p=>p.id===selected);
  if(sel0&&!focus.size&&inBox(sel0)){const f=fitOf([sel0,...ovxNeighbours(sel0.v,15,4).map(n=>sites.find(p=>p.id===n.x.venueId)).filter(p=>p&&inBox(p))],70,1.2);({s,tx,ty}=f);}
  draw();
  const ro=typeof ResizeObserver==='function'?new ResizeObserver(()=>{const was=W;limits();if(Math.abs(W-was)>2){tx+=(W-was)/2;draw();}}):null;
  ro?.observe(root);
  return {
    /** choose a venue: its label and legs come up; the camera brings it and its neighbours into view when it is off-screen or far */
    select(id,move=true){
      selected=id||'';
      const p=sites.find(q=>q.id===selected);
      if(move&&p&&inBox(p)){
        const near=[p,...ovxNeighbours(p.v,15,4).map(n=>sites.find(q=>q.id===n.x.venueId)).filter(q=>q&&inBox(q))];
        const f=fitOf(near,80,1.2);
        const sx=p.x*s+tx,sy=p.y*s+ty;
        if(sx<60||sx>W-60||sy<60||sy>H-60||s<f.s*.55)fly(f);else draw();
      }else draw();
    },
    focus(ids,move=true){focus=new Set(ids||[]);if(move)fly(home());else draw();},
    live(set){live=set;draw();},
    home(){fly(home());},
    destroy(){alive=false;cancelAnimationFrame(anim);cancelAnimationFrame(frame);ro?.disconnect();}
  };
}

/* ---------------------------------------------------------------- the navigator: #onview/navigator[/<city>[/<venueId>]] */
/** @param {string} path @returns {boolean} true when the path is the navigator's (or an old City Lens address it now answers) */
function ovxOpen(path){
  const parts=path.split('/');
  if(parts[0]==='lens'){
    // City Lens's own addresses (a venue, an event, a work) open in the navigator; a walk's stop and a shared meeting point stay walks
    const [,slug,,target,code]=parts;
    if(path==='lens/point'||(code&&code!=='event'&&code!=='work'))return ovxNav.active=false;
    const city=ovxCityOf(slug||'')||'Moscow',v=ovVenues.get(target||'');
    Object.assign(ovxNav,{active:true,city,venue:v&&v.city===city?v.venueId:'',district:''});
    return true;
  }
  if(parts[0]!=='navigator')return ovxNav.active=false;
  const city=ovxCityOf(parts[1]||'')||(ovxNav.city&&OV_VENUES.some(v=>v.city===ovxNav.city)?ovxNav.city:'Moscow');
  const v=ovVenues.get(parts[2]||'');
  const d=ovxDistricts(city).find(d=>d[0]===parts[2]);
  Object.assign(ovxNav,{active:true,city,venue:v&&v.city===city?v.venueId:'',district:d?d[0]:''});
  return true;
}
const ovxNavHash=()=>'onview/navigator/'+ovxSlug(ovxNav.city)+(ovxNav.venue?'/'+ovxNav.venue:ovxNav.district?'/'+ovxNav.district:'');
/** @type {ReturnType<typeof ovxPlan>|undefined} */
let ovxNavPlan;
/** @param {HTMLElement} el */
function ovxNavView(el){
  const t=ovText,city=ovxNav.city;
  ovxNavPlan?.destroy();ovxNavPlan=undefined;
  const venues=OV_VENUES.filter(v=>v.city===city);
  const districts=ovxDistricts(city).filter(d=>d[3].some(id=>ovVenues.get(id)?.city===city));
  const loose=venues.filter(v=>!districts.some(d=>d[3].includes(v.venueId)));
  const groups=districts.map(d=>({id:d[0],name:t(d[1],d[2]),ids:d[3].filter(id=>ovVenues.get(id)?.city===city)}));
  if(loose.length)groups.push({id:'city',name:groups.length?t('Другие адреса','Other addresses'):ovCity(city),ids:loose.map(v=>v.venueId)});
  const nowOf=new Map(venues.map(v=>[v.venueId,ovxNow(v)]));
  const liveIds=new Set(venues.filter(v=>{const n=nowOf.get(v.venueId);return n&&(n.events.some(x=>x.s==='current'||x.s==='scheduled')||n.works.length);}).map(v=>v.venueId));
  const scenes=typeof plScenesNear==='function'&&venues.length?[...new Map(venues.flatMap(v=>plScenesNear(v.lat,v.lon,8)).filter(s=>plSceneHref(s.id)).map(s=>[s.id,s])).values()]:[];
  el.innerHTML=ovHeader()+`<div class="ovx" data-city="${esc(ovxSlug(city))}">
    <div class="ovx-bar">
      <label class="ovx-city"><span>${t('Город','City')}</span><select id="ovx-city">${ovxCities().map(c=>`<option value="${esc(c)}"${c===city?' selected':''}>${esc(ovCity(c))}</option>`).join('')}</select></label>
      <div class="ovx-districts" role="group" aria-label="${t('Районы','Districts')}">
        <button type="button" data-ovx-d="" aria-pressed="${!ovxNav.district}">${t('Весь город','Whole city')}</button>
        ${groups.filter(g=>g.id!=='city').map(g=>`<button type="button" data-ovx-d="${g.id}" aria-pressed="${ovxNav.district===g.id}">${esc(g.name)}</button>`).join('')}
      </div>
    </div>
    <div class="ovx-stage"><div class="ovx-map"></div><aside class="ovx-card" aria-live="polite"></aside></div>
    <section class="ovx-dir" aria-label="${t('Площадки по районам','Venues by district')}">
      <h2>${t('Районы и площадки','Districts and venues')}</h2>
      <div class="ovx-cols">${groups.map(g=>`<div class="ovx-group-col" data-ovx-col="${g.id}"><h3>${esc(g.name)}</h3><ol>${g.ids.map(id=>{
        const v=ovVenues.get(id);const n=nowOf.get(id);const on=n?n.events.filter(x=>x.s!=='upcoming').length+n.works.length:0;
        return `<li><button type="button" data-ovx-v="${id}" aria-pressed="${ovxNav.venue===id}"><span class="ovx-k">${esc(ovxKind(id))}</span><b>${esc(ovVenueName(v))}</b>${on?`<small class="live">${t('Сейчас','On now')} · ${on}</small>`:''}</button></li>`;
      }).join('')}</ol></div>`).join('')}</div>
    </section>
    <details class="pl-src ovx-src"><summary>${t('Источник +','Source +')}</summary>
      <p>${t('Площадки стоят по своим координатам из реестра ON VIEW; адреса и программы — по сайтам учреждений (ссылка в карточке площадки).','Venues stand at their coordinates from the ON VIEW register; addresses and programmes come from the institutions’ own sites (linked from each venue).')}</p>
      <p>${t('Время пешком — по прямой при 4,5 км/ч, поэтому со знаком «≈»: линия на плане не повторяет улицы. Маршрут по улицам — в «Плане площадки и прогулке».','Walking times are straight-line at 4.5 km/h, hence «≈»: the line on the plan does not follow the streets. A street route is in “Venue plan and walk”.')}</p>
      ${(OVX_STREETS[city]?.src||[]).map(s=>`<p>${esc(t(s[0],s[1]))}.</p>`).join('')}
      ${OVX_STREETS[city]?`<p>${t('© участники OpenStreetMap, лицензия ODbL 1.0 (openstreetmap.org/copyright).','© OpenStreetMap contributors, ODbL 1.0 (openstreetmap.org/copyright).')}</p>`:`<p>${t('Для этого города в сборке нет подложки улиц: план показывает только точки площадок, масштаб и север.','This city has no street base in the build: the plan shows the venues’ points, the scale and north only.')}</p>`}
      <p>${t('Районы — редакционные группы по историческим кварталам; границ на плане нет.','Districts are editorial groups by historic quarter; the plan draws no borders.')}</p>
    </details>
  </div>`;
  ovBindLayers(el);
  const card=/** @type {HTMLElement} */($('.ovx-card',el));
  const focusIds=()=>ovxNav.district?groups.find(g=>g.id===ovxNav.district)?.ids||[]:[];
  function setDistrict(id,move=true){
    ovxNav.district=id;ovxNav.venue='';
    $$('[data-ovx-d]',el).forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.ovxD||'')===id)));
    $$('[data-ovx-v]',el).forEach(b=>b.setAttribute('aria-pressed','false'));
    plan.select('',false);plan.focus(focusIds(),move);
    fill();setHash(ovxNavHash());
  }
  function pick(id,move=true){
    const v=ovVenues.get(id);if(!v)return;
    ovxNav.venue=id;
    const d=ovxDistrictOf(id);
    if(ovxNav.district&&d?.id!==ovxNav.district){ovxNav.district='';plan.focus([],false);$$('[data-ovx-d]',el).forEach(b=>b.setAttribute('aria-pressed',String(!b.dataset.ovxD)));}
    $$('[data-ovx-v]',el).forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ovxV===id)));
    plan.select(id,move);fill();setHash(ovxNavHash());
  }
  function fill(){
    const v=ovxNav.venue?ovVenues.get(ovxNav.venue):undefined;
    if(!v){
      const g=ovxNav.district?groups.find(x=>x.id===ovxNav.district):undefined;
      const ids=g?g.ids:venues.map(v=>v.venueId);
      const live=ids.filter(id=>liveIds.has(id)).length;
      const local=g?scenes.filter(s=>ids.some(id=>{const v=ovVenues.get(id);return v&&Math.hypot(v.lat-s.at[0],(v.lon-s.at[1])*Math.cos(v.lat*OVX_RAD))<0.03;})):scenes;
      card.innerHTML=`<p class="ovx-kicker">${g?esc(ovCity(city)):t('Навигатор по городу','City navigator')}</p>
        <h2>${esc(g?g.name:ovCity(city))}</h2>
        <p class="ovx-lede">${t('Площадок','Venues')} · ${ids.length}${live?` <span class="live">${t('Сейчас с выставками','Showing now')} · ${live}</span>`:''}</p>
        <p class="ovx-hint">${g?t('Пунктир — прогулка по району от площадки к соседней, время пешком по прямой.','The dotted line walks the district from venue to venue; times are straight-line.'):t('Выберите площадку на плане или в списке: что идёт сейчас, кто рядом пешком и куда войти в 1:1.','Choose a venue on the plan or in the list: what is on, what is a short walk away, and where to step in at 1:1.')}</p>
        ${g?`<ol class="ovx-mini">${ids.map(id=>`<li><button type="button" data-ovx-v="${id}"><span>${esc(ovVenueName(ovVenues.get(id)))}</span>${liveIds.has(id)?`<small class="live">${t('сейчас','on now')}</small>`:''}</button></li>`).join('')}</ol>`:
          `<ol class="ovx-mini">${groups.filter(x=>x.id!=='city').map(x=>`<li><button type="button" data-ovx-dd="${x.id}"><span>${esc(x.name)}</span><small>${x.ids.length}</small></button></li>`).join('')}</ol>`}
        ${local.length?`<div class="ovx-doors"><p class="ovx-sub">${t('Машина времени · 1:1','The time machine · 1:1')}</p>${local.slice(0,3).map(s=>plSceneLink(s.id,L10N.lang==='ru')).join('')}</div>`:''}`;
    }else{
      const d=ovxDistrictOf(v.venueId),now=nowOf.get(v.venueId)||ovxNow(v),near=ovxNeighbours(v,20,5),scene=ovxScene(v);
      const going=now.events.filter(x=>x.s!=='upcoming'),soon=now.events.filter(x=>x.s==='upcoming');
      const sceneM=scene?ovxMetres(v,{lat:scene.at[0],lon:scene.at[1]}):0;
      card.innerHTML=`<p class="ovx-kicker">${[d?esc(d.name):esc(ovCity(v.city)),esc(ovxKind(v.venueId))].filter(Boolean).join(' · ')}</p>
        <h2>${esc(ovVenueName(v))}</h2>
        <p class="ovx-addr">${esc(t(...v.address))}</p>
        ${going.length||now.works.length?`<div class="ovx-now"><p class="ovx-sub">${t('Сейчас здесь','On now')}</p><ul>
          ${going.slice(0,3).map(({e})=>`<li><a href="#onview/events/${e.id}">${esc(t(...e.title))}</a><small>${esc(ovxShortDate(e))}</small></li>`).join('')}
          ${now.works.slice(0,Math.max(0,4-Math.min(3,going.length))).map(w=>`<li><a href="#onview/${w.id}">${esc(ovArtist(w))} · <i>${esc(ovTitle(w))}</i></a></li>`).join('')}
          ${now.works.length>4?`<li class="ovx-more"><a href="#onview/russia/${ovxSlug(v.city)}">${t('Все работы на показе','All works on view')} · ${now.works.length} →</a></li>`:''}</ul></div>`:
          soon.length?'':`<p class="ovx-quiet">${t('Текущих показов в нашем реестре нет — программу смотрите на сайте площадки.','No current displays in our register — see the venue’s own programme.')}</p>`}
        ${soon.length?`<div class="ovx-now"><p class="ovx-sub">${t('Скоро','Coming')}</p><ul>${soon.slice(0,2).map(({e})=>`<li><a href="#onview/events/${e.id}">${esc(t(...e.title))}</a><small>${esc(ovxShortDate(e))}</small></li>`).join('')}</ul></div>`:''}
        ${near.length?`<div class="ovx-near"><p class="ovx-sub">${t('Рядом пешком','A short walk away')}</p><ul>${near.map(n=>`<li><button type="button" data-ovx-v="${n.x.venueId}"><span>${esc(ovVenueName(n.x))}</span><small>${ovxWalk(n.m)}</small></button></li>`).join('')}</ul></div>`:''}
        <div class="ovx-acts">
          ${scene?plSceneLink(scene.id,L10N.lang==='ru'):''}
          ${scene?`<p class="ovx-scene-note">${esc(t((L10N.lang==='ru'?scene.ruWhat:scene.enWhat),(scene.enWhat)))} · ${ovxWalk(sceneM)} ${t('от площадки','from here')}</p>`:''}
          <a class="ovx-go" href="#onview/plan/${v.venueId}">${t('План площадки и прогулка','Venue plan and walk')} →</a>
          ${OV_EVENTS.some(e=>ovOrigin(e)===v.city)?`<a class="ovx-go" href="#onview/events/${ovxSlug(v.city)}">${t('Афиша города','City calendar')} →</a>`:''}
          ${v.url?`<a class="ovx-go ovx-ext" href="${esc(v.url)}" target="_blank" rel="noopener">${t('Сайт площадки','Venue website')} ↗</a>`:''}
        </div>`;
    }
    $$('[data-ovx-v]',card).forEach(b=>b.onclick=()=>pick(b.dataset.ovxV||''));
    $$('[data-ovx-dd]',card).forEach(b=>b.onclick=()=>setDistrict(b.dataset.ovxDd||''));
  }
  const plan=ovxPlan(/** @type {HTMLElement} */($('.ovx-map',el)),{city,ids:venues.map(v=>v.venueId),selected:ovxNav.venue,live:liveIds,
    focus:ovxNav.venue?[]:focusIds(),onPick:id=>pick(id),height:innerWidth<700?440:600});
  ovxNavPlan=plan;
  fill();
  $('#ovx-city',el).onchange=e=>{const c=/** @type {HTMLSelectElement} */(e.target).value;Object.assign(ovxNav,{city:c,venue:'',district:''});setHash(ovxNavHash(),true);ovxNavView(el);};
  $$('[data-ovx-d]',el).forEach(b=>b.onclick=()=>setDistrict(b.dataset.ovxD||''));
  $$('.ovx-dir [data-ovx-v]',el).forEach(b=>b.onclick=()=>{pick(b.dataset.ovxV||'');scrollToEl($('.ovx-stage',el));});
}

/* ---------------------------------------------------------------- the street plan inside the Russia view and the city calendar */
/** @type {{key:string,plan?:ReturnType<typeof ovxPlan>,host?:HTMLElement}} */
const ovxEmbed={key:''};
/** true for the cities with a street plan in the build */
const ovxStreetCity=city=>typeof OVX_STREETS==='object'&&!!OVX_STREETS[city];
/**
 * the street plan for #ov-buildings: the venues with records here, the chosen one, the live ones
 * @param {HTMLElement} el @param {string} city @param {string[]} ids @param {string} selected @param {Set<string>} live @param {(id:string)=>void} apply
 */
function ovxBuildingsPlan(el,city,ids,selected,live,apply){
  const host=/** @type {HTMLElement|null} */(el.querySelector('.ovx-embed'));
  if(!host)return;
  const key=city+'|'+ids.join(',');
  if(ovxEmbed.key===key&&ovxEmbed.host&&ovxEmbed.host.isConnected&&ovxEmbed.host===host&&ovxEmbed.plan){ovxEmbed.plan.live(live);ovxEmbed.plan.select(selected);return;}
  ovxEmbed.plan?.destroy();
  ovxEmbed.key=key;ovxEmbed.host=host;
  ovxEmbed.plan=ovxPlan(host,{city,ids,selected,live,onPick:id=>apply(id===selected?'':id),height:innerWidth<700?400:500,compact:true});
}
