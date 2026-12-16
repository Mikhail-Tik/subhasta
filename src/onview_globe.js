/* ON VIEW shares the World’s orthographic coordinates, geodesics, engraved borders and
   Natural Earth relief. Its camera belongs to the section. No global map state is changed. */
const ovRad=Math.PI/180;
/** @param {string} name */
const ovLL=name=>ON_VIEW_PLACES[name].ll;
/** @param {number} x */
const ovWrap=x=>((x%360+540)%360)-180;
/** @param {number} x @param {number} lo @param {number} hi */
const ovLimit=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
/** @param {OnViewPin|undefined} work @param {string} city @returns {OnViewPoint} */
function ovTarget(work,city){
  if(city)return ovLL(city);
  if(!work)return [-32,24];
  const a=ovLL(ovRouteStart(work));
  if(!ovDestination(work)||ovRouteStart(work)===ovDestination(work))return a;
  const b=ovLL(ovDestination(work)),u=glbVec(...a),v=glbVec(...b);
  const x=u[0]+v[0],y=u[1]+v[1],z=u[2]+v[2];
  return [Math.atan2(y,x)/ovRad,Math.atan2(z,Math.hypot(x,y))/ovRad-13];
}
/** @type {ReturnType<typeof glbPlate>|undefined} */
let ovPlate;
/** @type {Promise<ImageData>|undefined} */
let ovSurface;
// The unlabelled relief depends only on the camera. Reuse one stationary
// projection across neighbouring cards, never cache their pins or routes.
/** @type {{key:string,image:ImageData}|undefined} */
let ovStillRelief;
// Compose the land mask only once. Alpha stores the Natural Earth coast, red the relief.
function ovTexture(){
  if(ovSurface)return ovSurface;
  ovSurface=new Promise(resolve=>{
    const map=document.createElement('canvas');
    const w=map.width=2048,h=map.height=w/2;
    const c=/** @type {CanvasRenderingContext2D} */(map.getContext('2d',{willReadFrequently:true}));
    c.fillStyle='white';
    for(const ring of NE_LAND){
      c.beginPath();
      let x=0,y=0;
      for(let i=0;i<ring.length;i+=2){
        x+=ring[i];y+=ring[i+1];
        c.lineTo(w*(x/36000+.5),h*(.5-y/18000));
      }
      c.fill();
    }
    const mask=c.getImageData(0,0,w,h);
    const img=new Image(),url=rlUrl('relief');
    if(!url){resolve(mask);return;}
    img.onerror=()=>resolve(mask);
    img.onload=()=>{
      try{
        c.drawImage(img,0,0,w,h);
        const pixels=c.getImageData(0,0,w,h).data;
        for(let i=0;i<pixels.length;i+=4)mask.data[i]=(pixels[i]+pixels[i+1])/2;
      }catch{/* The engraved coast remains available without the relief image. */}
      resolve(mask);
    };
    img.src=url;
  });
  return ovSurface;
}
// A collection, sale and display can share a city. Count the work once
// there while retaining both roles for the marker in the current filter.
/** @param {OnViewPin[]} works */
function ovGlobeCounts(works,displaysOnly=false){
  /** @type {Map<string,{count:number,sale:boolean,display:boolean}>} */
  const cities=new Map();
  /** @param {string} name @param {boolean} sale @param {boolean} display */
  function add(name,sale,display){
    if(!name)return;
    const row=cities.get(name);
    if(row){row.count++;row.sale||=sale;row.display||=display;}
    else cities.set(name,{count:1,sale,display});
  }
  for(const item of works){
    const end=ovDestination(item);
    if(displaysOnly){add(end,false,true);continue;}
    const from=ovOrigin(item),start=ovRouteStart(item);
    add(from,true,from===end);
    if(start!==from)add(start,true,start===end);
    if(end!==from&&end!==start)add(end,false,true);
  }
  return cities;
}
/** @param {HTMLElement} host @param {OnViewPin[]} works @param {(name:string)=>void} [onCity] */
function ovMakeGlobe(host,works,onCity){
  const cv=/** @type {HTMLCanvasElement} */($('canvas',host));
  if(typeof CanvasRenderingContext2D==='undefined')return;
  const ctx=cv.getContext('2d');
  if(!ctx)return;
  const c=ctx,mini=!onCity,reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const plate=ovPlate??=glbPlate(GLOBE_COUNTRIES);
  const shade=document.createElement('canvas');
  const surface=/** @type {CanvasRenderingContext2D} */(shade.getContext('2d'));
  /** @type {ImageData|undefined} */
  let tex;
  // The relief is independent of the selected object and of the pin count.
  // Reuse the last orthographic raster on each stationary camera redraw.
  let lastRaster='',lastScene='';
  /** @type {OnViewPin|undefined} */
  let work;
  let city='',selectedCity='',pointer=-1,lon=-32,lat=24,zoom=1,cl=1,sl=0,cp=1,sp=0,w=0,h=0,r=0,cx=0,cy=0;
  let alive=true,raf=0,drag=false,sx=0,sy=0,baseLon=0,baseLat=0,moved=false,fly=false,started=false;
  const cities=ovGlobeCounts(works);
  const labels=$('.ov-pins',host),touch=matchMedia('(max-width:800px),(pointer:coarse)');
  const pins=[...cities].map(([name,info])=>{
    const el=document.createElement(onCity?'button':'span');
    el.className='ov-city-pin';
    el.dataset.ovCity=name;
    el.innerHTML=mini?esc(ovCity(name)):`<span class="ov-pin-key"><span>${esc(ovCity(name))}</span> <b>${info.count}</b></span>`;
    if(onCity){
      el.setAttribute('type','button');
      el.addEventListener('click',()=>onCity(name));
    }
    labels.appendChild(el);
    return {name,...info,el,v:glbVec(...ovLL(name)),p:[0,0,0,0],score:0,width:0};
  });
  /** @param {number} x @param {number} y @param {number} z @param {number[]} out */
  function project(x,y,z,out){
    const a=x*cl+y*sl,b=-x*sl+y*cl,d=a*cp+z*sp,up=z*cp-a*sp;
    out[0]=cx+r*b;out[1]=cy-r*up;out[2]=d;out[3]=b*b+up*up;return out;
  }
  /** @param {number} x @param {number} y @param {number} radius */
  function circle(x,y,radius){c.beginPath();c.arc(x,y,radius,0,Math.PI*2);}
  // Invert the rotation for visible pixels only. Use a small working texture during a drag.
  function sphere(){
    const n=Math.min(drag||fly?284:900,Math.ceil(2*r*(drag||fly?1:1.85)));
    if(!tex||n<2)return;
    const key=[lon,lat,n].join('/');
    if(key===lastRaster){c.drawImage(shade,cx-r,cy-r,2*r,2*r);return;}
    lastRaster=key;
    if(shade.width!==n||shade.height!==n)shade.width=shade.height=n;
    if(ovStillRelief?.key===key){
      surface.putImageData(ovStillRelief.image,0,0);
      c.drawImage(shade,cx-r,cy-r,2*r,2*r);
      return;
    }
    const image=surface.createImageData(n,n),out=image.data,data=tex.data;
    for(let j=0;j<n;j++){
      const up=1-(2*j+1)/n,half=Math.sqrt(1-up*up);
      const end=Math.min(n,Math.ceil((1+half)*n/2));
      for(let i=Math.floor((1-half)*n/2);i<end;i++){
        const east=(2*i+1)/n-1,ds=1-up*up-east*east;
        if(ds<0)continue;
        const d=Math.sqrt(ds);
        const u=Math.atan2(east,cp*d-sp*up)/Math.PI+lon/180;
        const v=Math.asin(ovLimit(sp*d+cp*up,-1,1))/Math.PI;
        const k=4*(((Math.floor((u+1)*1024))&2047)+2048*ovLimit(Math.floor(512-1024*v),0,1023));
        const a=data[k+3]/255,light=.6+.38*d+.17*up-.25*east;
        const grain=(((i*17+j*71+i*j*31)%43)/43-.5);
        const land=(104+(data[k]-160)*.58+grain*15)*light;
        const sea=(30+(data[k]-145)*.18+grain*5)*light,idx=4*(j*n+i);
        out[idx]=(1-a)*sea+a*land*1.12;
        out[idx+1]=(1-a)*(sea+9)+a*land*1.05;
        out[idx+2]=(1-a)*(sea+15)+a*land*.88;
        out[idx+3]=255;
      }
    }
    if(!drag&&!fly)ovStillRelief={key,image};
    surface.putImageData(image,0,0);
    c.drawImage(shade,cx-r,cy-r,2*r,2*r);
  }
  /** @param {[number,number,number][]} points @param {boolean} [loft] */
  function path(points,loft=false){
    const o=[0,0,0,0];let pen=false;
    for(const v of points){
      project(...v,o);
      if(o[2]<0&&(!loft||o[3]<=1)){pen=false;continue;}
      if(pen)c.lineTo(o[0],o[1]);else c.moveTo(o[0],o[1]);
      pen=true;
    }
  }
  function ground(){
    c.save();
    circle(cx,cy,r);
    c.shadowColor='rgba(199,182,138,.23)';c.shadowBlur=26;
    c.fillStyle='#202d35';c.fill();c.shadowBlur=0;
    c.clip();sphere();
    c.beginPath();
    for(let b=-75;b<=75;b+=15)path(Array.from({length:121},(_,i)=>glbVec(i*3,b)));
    for(let a=-180;a<180;a+=15)path(Array.from({length:61},(_,i)=>glbVec(a,i*3-90)));
    c.strokeStyle='rgba(224,222,201,.18)';c.lineWidth=.6;c.stroke();
    glbPlateDraw(c,{land:[195,170,125],ink:[250,232,197],light:false},{R:r,w,h,zoom},plate,project,false,{noHatch:!!tex,border:.0017});
    const shade=c.createRadialGradient(cx-r*.15,cy-r*.25,r*.45,cx,cy,r);
    shade.addColorStop(0,'rgba(1,9,12,0)');shade.addColorStop(.91,'rgba(4,10,14,.38)');
    shade.addColorStop(1,'rgba(4,10,14,.67)');c.fillStyle=shade;c.fillRect(0,0,w,h);c.restore();
    circle(cx,cy,r);c.lineWidth=.9;c.strokeStyle='#cfb485a6';c.stroke();
    circle(cx,cy,r+8);c.strokeStyle='#cfb48555';c.lineWidth=.65;c.stroke();
    c.beginPath();
    for(let i=0;i<180;i++){
      const x=Math.cos(i*2*ovRad),y=Math.sin(i*2*ovRad);
      c.moveTo(cx+x*(r+8),cy+y*(r+8));c.lineTo(cx+x*(r+(i%5?10:14)),cy+y*(r+(i%5?10:14)));
    }
    c.strokeStyle='#e6c68c80';c.stroke();
  }
  function route(){
    const a=ovRouteStart(work),b=ovDestination(work);
    host.dataset.origin=a||'';host.dataset.destination=b||'';
    if(!a||!b||a===b||!pins.some(p=>p.name===a&&p.count))return;
    const arc=glbArcPts(ovLL(a),ovLL(b),.32);
    if(!arc)return;
    // These are two documented events, separated by a gap. No intermediate stop is inferred.
    // Raise the geodesic in screen space as well, so the break remains legible head-on.
    const top=Math.min(...arc.map(v=>project(...v,[0,0,0,0])[1]));
    const A=project(...arc[0],[]),B=project(...arc[arc.length-1],[]);
    const rise=Math.max(0,Math.min(top-17,Math.hypot(A[0]-B[0],A[1]-B[1])*.18,r*.19));
    arc.forEach((v,k)=>{
      const up=rise/r*Math.sin(Math.PI*k/(arc.length-1));
      v[0]-=cl*sp*up;v[1]-=sl*sp*up;v[2]+=cp*up;
    });
    const i=Math.floor(arc.length*.3),j=Math.ceil(arc.length*.7);
    c.save();
    c.lineCap='round';c.strokeStyle='#ffda8e';c.lineWidth=1.8;
    c.shadowColor='#e4aa48';c.shadowBlur=6;
    c.beginPath();path(arc.slice(0,i+1),true);path(arc.slice(j),true);c.stroke();
    c.beginPath();path(arc.slice(i,j+1),true);c.setLineDash([2,5]);c.stroke();
    c.restore();
  }
  function markers(){
    /** @type {typeof pins} */
    const left=[];
    /** @type {typeof pins} */
    const right=[];
    const large=!mini&&touch.matches;
    /** @type {typeof pins} */
    const featured=[];
    /** @param {typeof pins[number]} pin */
    function plot(pin){
      const [x,y]=pin.p,selected=pin.name===selectedCity;
      const active=pin.name===ovRouteStart(work)||pin.name===ovDestination(work);
      const isShow=active?ovDestination(work)===pin.name:pin.display&&!pin.sale;
      const color=isShow?'#b8e4cf':'#ffda8e';
      c.save();c.fillStyle=color;
      if(active||selected){
        // The route and city filter remain legible over a dense group of pins.
        circle(x,y,selected?10:9);
        c.lineWidth=3.5;c.strokeStyle='#111b20';c.stroke();
        c.lineWidth=1.6;c.strokeStyle=selected?'#fff6df':color;c.stroke();
        circle(x,y,4.4);c.lineWidth=2.5;c.strokeStyle='#111b20';c.stroke();
      }else circle(x,y,2.65);
      c.fill();c.restore();
    }
    for(const pin of pins){
      project(...pin.v,pin.p);
      const [x,y,d]=pin.p;
      if(!pin.count||d<.02||x<0||x>w||y<0||y>h)continue;
      const active=pin.name===ovRouteStart(work)||pin.name===ovDestination(work);
      const selected=pin.name===selectedCity;
      pin.score=(selected?500:0)+(active?250:0)+Math.min(120,pin.count*2)+d;
      if(pin.el.classList.contains('active')!==active)pin.width=0;
      pin.el.classList.toggle('active',active);
      pin.el.classList.toggle('chosen',selected);
      if(onCity)pin.el.setAttribute('aria-pressed',String(selected));
      (x<cx-.5?left:right).push(pin);
      if(active||selected)featured.push(pin);
      else plot(pin);
    }
    // Put the labels in two gutters. Stacking them leaves London and Paris independently clickable.
    const visible=new Set();
    /** @type {Array<{pin:typeof pins[number],side:number,tx:number,ty:number,ceiling:number}>} */
    const leaders=[];
    for(const [side,group] of [left,right].entries()){
      const narrow=w<480,step=large?41:narrow?30:33;
      const limit=Math.max(1,Math.min(mini?2:narrow?4:6,Math.floor((h-110)/step)));
      const sorted=group.sort((a,b)=>b.score-a.score).slice(0,limit).sort((a,b)=>a.p[1]-b.p[1]);
      let prev=large?15:36;
      sorted.forEach((pin,i)=>{
        const y=pin.p[1],el=pin.el;
        const ceiling=h-(large?78:73)-step*(sorted.length-i-1);
        const ty=ovLimit(y,prev+step,ceiling);
        prev=ty;
        const tx=side?w-(narrow?10:23):(narrow?10:23);
        visible.add(pin);
        if(el.hidden)el.hidden=false;
        el.style.top=ty+'px';
        el.style.left=side?'auto':tx+'px';el.style.right=side?w-tx+'px':'auto';
        leaders.push({pin,side,tx,ty,ceiling});
      });
    }
    for(const pin of pins)if(!visible.has(pin)&&!pin.el.hidden){
      pin.el.hidden=true;pin.el.classList.remove('chosen','active');
      if(onCity)pin.el.setAttribute('aria-pressed','false');
    }
    // Measure after all the text and position updates, never between writes.
    for(const {pin} of leaders)pin.width||=pin.el.offsetWidth;
    const floor=[56,56];
    for(const lead of leaders){
      const {pin,side,tx}=lead;
      let {ty}=lead;
      const [x,y]=pin.p,el=pin.el;
      const end=tx+(side?-1:1)*(pin.width+5);
      if(large){
        const low=floor[side],high=lead.ceiling;
        ty=ovLimit(ty,low,high);
        for(const other of featured){
          const [u,v]=other.p;
          if((side?u>end-7:u<end+7)&&Math.abs(ty-v)<32){
            if(v+32<=high)ty=v+32;
            else if(v-32>=low)ty=v-32;
          }
        }
        floor[side]=ty+41;
        if(ty!==lead.ty)el.style.top=ty+'px';
      }
      c.beginPath();c.moveTo(x,y);
      const turn=end+(side?-1:1)*Math.min(Math.abs(end-x)*.42,30);
      c.lineTo(turn,ty);c.lineTo(end,ty);
      c.lineWidth=pin.score>=500?1.5:pin.score>=250?1.1:.65;
      c.strokeStyle=pin.score>=500?'#fff6df':pin.score>=250?'#fbe3adcc':'#d9d1bd77';c.stroke();
    }
    featured.sort((a,b)=>a.score-b.score).forEach(plot);
    $$('.ov-pulse',host).forEach((el,i)=>{
      const name=i?ovDestination(work):ovRouteStart(work);
      const pt=pins.find(p=>p.name===name&&p.count)?.p;
      el.hidden=!pt||pt[2]<0||(i===1&&name===ovRouteStart(work));
      if(pt){el.style.left=pt[0]+'px';el.style.top=pt[1]+'px';}
    });
  }
  function draw(){
    if(!alive||!w||!h)return;
    const state=[w,h,lon,lat,zoom,drag||fly,!!tex,selectedCity,ovRouteStart(work),ovDestination(work),...pins.map(p=>p.count)].join('/');
    if(state===lastScene)return;
    lastScene=state;
    cl=Math.cos(lon*ovRad);sl=Math.sin(lon*ovRad);cp=Math.cos(lat*ovRad);sp=Math.sin(lat*ovRad);
    cx=w/2;cy=h/2;r=Math.min(w*.432,h*.44)*zoom;
    c.clearRect(0,0,w,h);
    ground();route();markers();
    cv.dataset.center=lon.toFixed(2)+','+lat.toFixed(2);
    cv.dataset.zoom=zoom.toFixed(2);
  }
  function resize(){
    if(!alive)return;
    lastScene='';w=cv.clientWidth;h=cv.clientHeight;
    for(const pin of pins)pin.width=0;
    const dpr=Math.max(1.5,Math.min(2,window.devicePixelRatio||1));
    cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
    c.setTransform(dpr,0,0,dpr,0,0);draw();
  }
  function stop(){cancelAnimationFrame(raf);fly=false;}
  function centre(){
    stop();
    const [a,b]=ovTarget(work,city),x=lon,y=lat,dx=ovWrap(a-x),dy=b-y,t0=performance.now(),z=zoom;
    const targetZoom=city?1.32:1;
    const bounds=host.getBoundingClientRect();
    const instant=!started||bounds.bottom<=0||bounds.top>=innerHeight||
      (Math.abs(dx)+Math.abs(dy)+Math.abs(targetZoom-z)<.001);
    /** @param {number} t */
    function tick(t){
      const u=instant||reduce.matches?1:ovLimit((t-t0)/640,0,1),p=u*u*(3-2*u);
      lon=ovWrap(x+dx*p);lat=y+dy*p;zoom=z+(targetZoom-z)*p;
      fly=u<1;draw();
      if(fly)raf=requestAnimationFrame(tick);
    }
    tick(t0);started=true;
  }
  const observer=new ResizeObserver(resize);
  observer.observe(host);
  ovTexture().then(result=>{if(alive){tex=result;draw();}});
  cv.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||drag)return;
    pointer=e.pointerId;
    stop();drag=true;moved=false;sx=e.clientX;sy=e.clientY;baseLon=lon;baseLat=lat;
    cv.setPointerCapture(e.pointerId);
  };
  cv.onpointermove=e=>{
    if(!drag||e.pointerId!==pointer)return;
    const dx=e.clientX-sx,dy=e.clientY-sy;
    if(Math.abs(dx)+Math.abs(dy)<4&&!moved)return;
    moved=true;lon=ovWrap(baseLon-dx*75/r);lat=ovLimit(baseLat+dy*75/r,-84,84);
    cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);
  };
  cv.onpointercancel=e=>{if(e.pointerId===pointer){drag=false;draw();}};
  cv.onpointerup=e=>{
    if(!drag||e.button!==0||e.pointerId!==pointer)return;
    drag=false;pointer=-1;draw();
    if(!onCity||moved)return;
    const rect=cv.getBoundingClientRect();
    const hits=pins.map(pin=>({pin,d:Math.hypot(pin.p[0]-e.clientX+rect.left,pin.p[1]-e.clientY+rect.top)}))
      .filter(hit=>hit.pin.count>0&&hit.pin.p[2]>0&&hit.d<=14).sort((a,b)=>a.d-b.d);
    if(hits.length)onCity(hits[0].pin.name);
  };
  /** @param {string} action */
  function move(action){
    stop();
    if(action==='Home')return centre();
    if(action==='ArrowLeft'||action==='ArrowRight')lon=ovWrap(lon+(action==='ArrowRight'?18:-18));
    if(action==='ArrowUp'||action==='ArrowDown')lat=ovLimit(lat+(action==='ArrowUp'?12:-12),-84,84);
    if(action==='+'||action==='-')zoom=ovLimit(zoom*(action==='+'?1.3:1/1.3),.76,4);
    draw();
  }
  cv.onkeydown=e=>{
    if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)){
      e.preventDefault();e.stopPropagation();move(e.key);
    }
  };
  $$('[data-ov-move]',host).forEach(b=>b.onclick=()=>move(b.dataset.ovMove||'Home'));
  return {
    /** @param {OnViewPin[]} records */
    filter(records,displaysOnly=false){
      const current=ovGlobeCounts(records,displaysOnly);
      for(const p of pins){
        const row=current.get(p.name),count=row?.count||0;
        if(row&&(row.sale!==p.sale||row.display!==p.display)){
          p.sale=row.sale;p.display=row.display;
          lastScene=''; // Same count, different role and colour.
        }
        if(count!==p.count){
          p.count=count;p.width=0;
          if(!mini)$('b',p.el).textContent=String(count);
        }
      }
    },
    /** @param {OnViewPin|undefined} next @param {string} [focus] @param {string} [selected] */
    set(next,focus='',selected=''){work=next;city=focus;selectedCity=selected;centre();},
    /** City Lens changes venues and filters without restarting a flight or
     * discarding a manual camera adjustment within the same city.
     * @param {string} name */
    showCity(name){
      if(city===name){draw();return;}
      work=undefined;city=selectedCity=name;centre();
    },
    destroy(){
      if(!alive)return;
      alive=false;observer.disconnect();stop();
      cv.onpointerdown=cv.onpointermove=cv.onpointerup=cv.onpointercancel=null;
      cv.onkeydown=null;
      // A page transition or an inspector can hold the detached element.
      // Drop both backing stores now, without waiting for DOM collection.
      cv.width=cv.height=0;
      shade.width=shade.height=0;
      tex=undefined;
    }
  };
}
