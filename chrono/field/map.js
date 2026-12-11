/* Interactive plates use scene-relative geometry. World locations use decimal degrees.
   The embedded modern physical basemap is Natural Earth II (public domain),
   downsampled from docs/img/relief/relief-4k.jpg. It has no political boundaries. */
const FieldMap = (() => {
  const ns = 'http://www.w3.org/2000/svg';
  const radians = Math.PI / 180;
  let cleanup = () => {};
  let globeTexture;
  let catalogueOrientation;

  function svg(name, attrs = {}, parent) {
    const el = document.createElementNS(ns, name);
    for (const [key, val] of Object.entries(attrs)) el.setAttribute(key, String(val));
    if (parent) parent.append(el);
    return el;
  }

  function node(name, className, parent, text) {
    const el = document.createElement(name);
    if (className) el.className = className;
    if (text) el.textContent = text;
    if (parent) parent.append(el);
    return el;
  }

  function label(el, name, attrs, text) {
    const child = svg(name, attrs, el);
    child.textContent = text;
    return child;
  }

  function button(parent, className, text, title, action) {
    const el = node('button', className, parent, text);
    el.type = 'button';
    el.title = title;
    el.setAttribute('aria-label', title);
    el.addEventListener('click', action);
    return el;
  }

  function clamp(n, min, max) { return Math.max(min, Math.min(max, n)); }
  function dispose() { cleanup(); cleanup = () => {}; }

  function listenSize(parent, draw) {
    let old = -1;
    function size() {
      const width = Math.round(parent.getBoundingClientRect().width);
      if (width > 0 && old !== width) { old = width; draw(width); }
    }
    size();
    const observer = new ResizeObserver(size);
    observer.observe(parent);
    return () => observer.disconnect();
  }

  function pointShape(kind) {
    return ({
      place: 'M-6 5V-2L0-7 6-2V5ZM-1 5V1H2V5',
      terrain: 'M-8 5L-2-5 2 1 5-3 9 5ZM-4-2L-2 0 0-2',
      person: 'M0-2a2.8 2.8 0 1 0 0-5.6A2.8 2.8 0 0 0 0-2ZM-5 6V4Q-5 0 0 0T5 4V6',
      object: 'M0-7L7-3 0 1-7-3ZM-7-3V4l7 4 7-4v-7M0 1v7'
    })[kind] || 'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0';
  }

  function wrapLabel(text, max) {
    const words = text.trim().split(/\s+/);
    const rows = [''];
    for (const word of words) {
      const last = rows.length - 1;
      if (rows[last] && rows[last].length + word.length + 1 > max) rows.push(word);
      else rows[last] += (rows[last] ? ' ' : '') + word;
    }
    return rows;
  }

  const overlap = (a, b) => Math.max(0, Math.min(a.x+a.w, b.x+b.w)-Math.max(a.x,b.x)) *
    Math.max(0, Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y));

  function labelBox(x, y, w, h, width, height, taken, offset, allowCenter = false) {
    const right = x + offset, left = x - offset - w;
    const near = [
      [right, y - h/2], [left, y - h/2], [x - w/2, y - offset - h],
      [x - w/2, y + offset], [right, y-offset-h], [left, y-offset-h],
      [right, y+offset], [left, y+offset]
    ];
    if (allowCenter) near.unshift([x-w/2,y-h/2]);
    let best, score = Infinity;
    for (let i=0; i<near.length; i++) {
      const [rawX, rawY] = near[i];
      const box = {x: clamp(rawX, 5, width-w-5), y: clamp(rawY, 6, height-h-6), w, h};
      const cost = taken.reduce((n, other) => n + overlap(box, other), 0) +
        (Math.abs(rawX-box.x)+Math.abs(rawY-box.y))*2 + i;
      if (cost < score) { score = cost; best = box; }
    }
    return best;
  }

  function ground(container, scene, selectedId, onPoint) {
    dispose();
    container.replaceChildren();
    const wrap = node('div','fm-ground',container);
    const plate = svg('svg', {class:'fm-sheet', role:'group', 'aria-label':scene.map.title},wrap);
    const footer = node('div', 'fm-key', wrap);
    const kinds = {place:'Место',terrain:'Рельеф',person:'Человек',object:'Предмет'};
    for (const kind of Object.keys(kinds)) {
      if (!scene.map.points.some(p => p.kind === kind)) continue;
      const key = node('span','fm-key-item',footer);
      const icon = svg('svg',{viewBox:'-10 -10 20 20',width:16,height:16,'aria-hidden':'true'},key);
      svg('path',{d:pointShape(kind),class:'fm-glyph'},icon);
      key.append(document.createTextNode(kinds[kind]));
    }
    node('span','fm-source',footer,'Схема · без масштаба');
    cleanup = listenSize(wrap, outerWidth => {
      const priorFocus = document.activeElement?.getAttribute('data-field-point');
      const width = Math.min(1100, outerWidth);
      const height = clamp(width * .51, 274, 420);
      plate.setAttribute('viewBox', '0 0 '+width+' '+height);
      plate.replaceChildren();
      label(plate, 'desc', {}, scene.map.caption);
      const defs = svg('defs',{},plate);
      const pattern = svg('pattern',{id:'fm-hatch',height:7,width:7,patternUnits:'userSpaceOnUse'},defs);
      svg('path',{d:'M-1 1L1-1M0 7L7 0M6 8L8 6',stroke:'#829477','stroke-opacity':.28,'stroke-width':.7},pattern);
      const house = svg('pattern',{id:'fm-brick',height:6,width:9,patternUnits:'userSpaceOnUse'},defs);
      svg('path',{d:'M0 3h9M4 0v3M0 3v3M9 3v3',stroke:'#a69476','stroke-opacity':.35,'stroke-width':.7},house);
      const waves = svg('pattern',{id:'fm-waves',width:26,height:11,patternUnits:'userSpaceOnUse'},defs);
      svg('path',{d:'M0 6q6 -2 12 0t13 0',fill:'none',stroke:'#5f9695','stroke-opacity':.42,'stroke-width':.65},waves);
      const grain = svg('pattern',{id:'fm-paper',height:9,width:9,patternUnits:'userSpaceOnUse'},defs);
      svg('circle',{cx:2,cy:3,r:.55,fill:'#968768',opacity:.34},grain);
      svg('rect',{x:0,y:0,width,height,fill:'url(#fm-paper)'},plate);
      for (let xx=22;xx<width-12;xx+=28) svg('path',{d:'M'+xx+' 0v4M'+xx+' '+height+'v-4',class:'fm-tick'},plate);
      for (let yy=22;yy<height-12;yy+=28) svg('path',{d:'M0 '+yy+'h4M'+width+' '+yy+'h-4',class:'fm-tick'},plate);
      const marginX = width < 470 ? 10 : 25, marginY = 15;
      const xy = (p) => [marginX+p[0]*(width-2*marginX)/100, marginY+p[1]*(height-2*marginY)/100];
      const pointPx = scene.map.points.map(p => ({p,xy:xy([p.x,p.y])}));
      const taken = pointPx.map(({xy:[x,y]})=>({x:x-14,y:y-14,w:28,h:28}));
      const lineLabels = [];
      const order = {area:0,building:1,ridge:2,shore:3,water:4,road:5,wall:6};
      const lines = [...(scene.map.lines || [])].sort((a,b)=>(order[a.kind]??8)-(order[b.kind]??8));
      // Some shoreline surveys establish the wet side. Extend these schematics to
      // the edge of the plate only when the scene author supplied the water corners.
      const corners = {NW:[0,0],NE:[width,0],SE:[width,height],SW:[0,height]};
      function nearestEdge([x,y]) {
        const distance = Math.min(x,width-x,y,height-y);
        if (distance===x) return [0,y];
        if (distance===width-x) return [width,y];
        if (distance===y) return [x,0];
        return [x,height];
      }
      for(const line of lines){
        if (line.kind!=='shore' || !line.waterEdge?.length || !line.points?.length) continue;
        const points=line.points.map(xy);
        const ends=line.waterEdge.map(k=>corners[k]).filter(Boolean);
        if(!ends.length) continue;
        const polygon=[...points,nearestEdge(points[points.length-1]),...ends,nearestEdge(points[0])];
        const d='M'+polygon.map(p=>p.join(' ')).join('L')+'Z';
        svg('path',{d,fill:'#b7d2c9'},plate);
        svg('path',{d,fill:'url(#fm-waves)'},plate);
      }
      for (const line of lines) {
        if (!line.points || line.points.length < 2) continue;
        const points = line.points.map(xy);
        const closed = line.kind === 'area' || line.kind === 'building';
        const d = 'M'+points.map(p=>p.join(' ')).join('L') + (closed?'Z':'');
        const g = svg('g', {'class':'fm-feature fm-'+line.kind},plate);
        label(g,'title',{},line.label || '');
        svg('path',{d,class:'fm-base'},g);
        if (closed || ['water','wall','shore','ridge','road'].includes(line.kind)) svg('path',{d,class:'fm-overlay'},g);
        if (line.label) {
          const lengths = points.slice(1).map((b,i)=>Math.hypot(b[0]-points[i][0],b[1]-points[i][1]));
          const half = lengths.reduce((a,b)=>a+b,0)/2;
          let cumulative = 0, mid = points[0];
          for (let i=0; i<lengths.length; i++) {
            if (cumulative + lengths[i] >= half) {
              const t = (half-cumulative)/(lengths[i]||1);
              mid = [points[i][0]+t*(points[i+1][0]-points[i][0]),points[i][1]+t*(points[i+1][1]-points[i][1])]; break;
            }
            cumulative += lengths[i];
          }
          if (closed) mid = points.reduce((a,p)=>[a[0]+p[0]/points.length,a[1]+p[1]/points.length],[0,0]);
          lineLabels.push({name:line.label,x:mid[0],y:mid[1],kind:line.kind});
        }
      }
      // Solve label placement before painting. Point names have priority over line names.
      const small = width < 460;
      const markers = [...pointPx].sort((a,b)=>Number(b.p.id===selectedId)-Number(a.p.id===selectedId));
      const bounds = new Map();
      const canvas = document.createElement('canvas');
      const measure = canvas.getContext('2d');
      function widthOf(s, fallback) { return measure ? measure.measureText(s).width : s.length*fallback; }
      const fontSize=small?12:14;
      if (measure) measure.font='600 '+fontSize+'px system-ui';
      for (const {p,xy:[x,y]} of markers) {
        const rows = wrapLabel(p.label,small?17:25);
        const w = Math.min(width-12,Math.max(...rows.map(row=>widthOf(row,fontSize*.6)))+14);
        const h = rows.length*(fontSize+3)+5;
        const box = labelBox(x,y,w,h,width,height,taken,20);
        taken.push(box);
        bounds.set(p.id,{...box,rows});
      }
      if (measure) measure.font='italic '+(small?12:15)+'px Georgia';
      for (const l of lineLabels) {
        const rows = wrapLabel(l.name,small?17:29);
        const h = rows.length*(small?13:17)+1;
        const w = Math.max(...rows.map(row=>widthOf(row,7)))+3;
        const box = labelBox(l.x,l.y,w,h,width,height,taken,5,true);
        if (taken.some(t=>overlap(t,box)>16)) continue;
        const t = svg('text',{x:box.x+w/2,y:box.y+12,'text-anchor':'middle',class:'fm-feature-name fm-name-'+l.kind},plate);
        rows.forEach((r,i)=>label(t,'tspan',{x:box.x+w/2,dy:i?(small?13:17):0},r));
        taken.push(box);
      }
      for (const {p,xy:[x,y]} of pointPx) {
        const active = p.id === selectedId;
        const g = svg('g',{class:'fm-marker'+(active?' fm-active':''),role:'button',tabindex:0,
          'aria-label':kinds[p.kind]+'. '+p.label,'aria-pressed':active,'data-field-point':p.id},plate);
        label(g,'title',{},p.label);
        const b = bounds.get(p.id);
        svg('circle',{cx:x,cy:y,r:21,fill:'transparent'},g);
        svg('circle',{cx:x,cy:y,r:15.2,class:'fm-point-halo'},g);
        svg('circle',{cx:x,cy:y,r:11.5,class:'fm-point-dot'},g);
        svg('path',{d:pointShape(p.kind),transform:'translate('+x+' '+y+') scale(.83)',class:'fm-glyph'},g);
        svg('rect',{x:b.x,y:b.y,width:b.w,height:b.h,rx:2,class:'fm-tag'},g);
        const t = svg('text',{x:b.x+7,y:b.y+fontSize+1,class:'fm-point-name','font-size':fontSize},g);
        b.rows.forEach((r,i)=>label(t,'tspan',{x:b.x+7,dy:i?fontSize+3:0},r));
        g.addEventListener('click',()=>onPoint(p.id));
        g.addEventListener('keydown',e=>{
          if (e.key==='Enter'||e.key===' ') { e.preventDefault(); onPoint(p.id); }
        });
        if(priorFocus===p.id) g.focus({preventScroll:true});
      }
    });
  }

  function loadTexture() {
    if (globeTexture) return globeTexture;
    globeTexture = new Promise(resolve=>{
      const img = new Image();
      img.onload = ()=>{
        const c = document.createElement('canvas'); c.width=img.naturalWidth; c.height=img.naturalHeight;
        const ctx=c.getContext('2d',{willReadFrequently:true});
        if (!ctx) { resolve(null); return; }
        ctx.drawImage(img,0,0);
        try {resolve({px:ctx.getImageData(0,0,c.width,c.height).data,w:c.width,h:c.height});}
        catch {resolve(null);}
      };
      img.onerror=()=>resolve(null);
      const embedded='__FIELD_GLOBE_TEXTURE__';
      img.src=embedded.startsWith('data:')?embedded:'world-relief.jpg';
    });
    return globeTexture;
  }

  function world(container, themes, sceneId, onScene) {
    dispose();
    container.replaceChildren();
    const all = themes.flatMap(theme=>theme.scenes.map(s=>({s,theme})));
    const current = all.find(x=>x.s.id===sceneId)?.s;
    if (!all.length) return;
    const origin = current || {lon:-19,lat:20};
    const starting = current ? current : catalogueOrientation || origin;
    const wrap = node('div','fm-world',container);
    const body = node('div','fm-world-body',wrap);
    const frame = node('div','fm-world-frame',body);
    const sphere=node('canvas','fm-sphere',frame);
    sphere.setAttribute('aria-hidden','true');
    const overlay = svg('svg',{class:'fm-orbits','aria-hidden':'true'},frame);
    const hits = node('div','fm-world-hits',frame);
    const index=node('div','fm-index',body);
    index.setAttribute('role','group'); index.setAttribute('aria-label','Места уроков');
    const nav = node('div','fm-compass',frame);
    const credit = node('div','fm-world-foot',wrap);
    node('span','',credit,'Современный рельеф · Natural Earth II');
    let lon=starting.lon, lat=clamp(starting.lat,-85,85);
    let side=0, cx=0, cy=0, radius=0, req=0, live=true, texture=null, drag=null;
    let width=380,height=340;
    const ctx=sphere.getContext('2d');
    let surface, hemisphere = new Float32Array(0), end = 0;
    const symbols = {
      crusades:{color:'#904f32',shape:'circle'},
      vikings:{color:'#256468',shape:'diamond'},
      'silk-roads':{color:'#765580',shape:'square'},
      egypt:{color:'#a0751e',shape:'square'},
      swahili:{color:'#197779',shape:'circle'},
      americas:{color:'#913b56',shape:'diamond'}
    };
    const themeMark = id => symbols[id] || {color:'#4b6842',shape:'circle'};
    if (ctx) {
      frame.tabIndex=0;
      frame.setAttribute('role','group');
      frame.setAttribute('aria-label','Вращайте глобус стрелками клавиатуры или перетаскиванием. Клавиша Home возвращает исходный ракурс.');
    }
    function rotate(dx,dy) {
      lon=((lon+dx+540)%360)-180;
      lat=clamp(lat+dy,-85,85); schedule();
    }
    function center() {lon=origin.lon;lat=clamp(origin.lat,-85,85);schedule();}
    button(nav,'','←','Повернуть к западу',()=>rotate(-25,0));
    button(nav,'','◎',current ? 'Вернуться к месту урока' : 'Вернуть исходный ракурс',center);
    button(nav,'','→','Повернуть к востоку',()=>rotate(25,0));
    frame.addEventListener('keydown',e=>{
      if(e.target!==frame) return;
      const change = {ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,12],ArrowDown:[0,-12]};
      if(change[e.key]) {e.preventDefault();rotate(...change[e.key]);}
      if(e.key==='Home') {e.preventDefault();center();}
    });
    frame.addEventListener('pointerdown',e=>{
      if(e.button!==0 || e.target.closest('button')) return;
      drag=[e.clientX,e.clientY,lon,lat];frame.setPointerCapture(e.pointerId);
    });
    frame.addEventListener('pointermove',e=>{
      if(!drag) return;
      lon=((drag[2]-(e.clientX-drag[0])*115/(radius||100)+540)%360)-180;
      lat=clamp(drag[3]+(e.clientY-drag[1])*85/(radius||100),-85,85);
      schedule();
    });
    const release=()=>{drag=null;}; frame.addEventListener('pointerup',release);
    frame.addEventListener('lostpointercapture',release); frame.addEventListener('pointercancel',release);

    const hitById = new Map();
    for(const theme of themes) {
      const section=node('div','fm-group',index);
      const mark=themeMark(theme.id);
      const title=node('p','fm-index-title',section,theme.title);
      title.style.setProperty('--fm-site',mark.color);title.dataset.shape=mark.shape;
      for (const s of theme.scenes) {
        const select = () => onScene(s.id);
        const description=s.title+' · '+s.place+' · '+s.date;
        const b=button(section,'fm-index-site','',description,select);
        node('span','fm-site-name',b,s.title);
        node('small','fm-site-date',b,s.place+' · '+s.date);
        b.setAttribute('aria-pressed',String(s.id===sceneId));
        const pin=button(hits,'fm-world-pin','',description,select);
        pin.style.setProperty('--fm-site',mark.color);pin.dataset.shape=mark.shape;
        pin.setAttribute('aria-pressed',String(s.id===sceneId));
        hitById.set(s.id,pin);
      }
    }
    const note= node('span','fm-world-status',credit);
    const trig=()=>({sin:Math.sin(lat*radians),cos:Math.cos(lat*radians)});
    function project(lng, phi, basis) {
      const a=phi*radians, d=(lng-lon)*radians, c=Math.cos(a),s=Math.sin(a), k=c*Math.cos(d);
      return [cx+radius*c*Math.sin(d), cy-radius*(basis.cos*s-basis.sin*k),basis.sin*s+basis.cos*k];
    }
    function schedule(){ if(live&&!req) req=requestAnimationFrame(draw); }
    function draw() {
      req=0;
      if(!live || !width) return;
      const basis=trig();
      if (ctx && surface) {
        const pix=surface.data, tex=texture?.px,tw=texture?.w||1,th=texture?.h||1;
        for(let k=0;k<end;k+=5) {
          const i=hemisphere[k],x=hemisphere[k+1],y=hemisphere[k+2],z=hemisphere[k+3],light=hemisphere[k+4];
          const sinPhi=y*basis.cos+z*basis.sin;
          const phi=Math.asin(clamp(sinPhi,-1,1));
          const lambda=Math.atan2(x,z*basis.cos-y*basis.sin)+lon*radians;
          const u=((Math.floor(tw*(.5+lambda/(2*Math.PI)))%tw)+tw)%tw;
          const v=clamp(Math.floor(th*(.5-phi/Math.PI)),0,th-1);
          const t=4*(v*tw+u);
          let r=tex?tex[t]:135, g=tex?tex[t+1]:161, b=tex?tex[t+2]:157;
          const lum=.24*r+.60*g+.16*b;
          // Tone the published physical relief like a subdued printed atlas.
          pix[i]=(r*.61+lum*.39+5)*light;
          pix[i+1]=(g*.73+lum*.27+5)*light;
          pix[i+2]=(b*.63+lum*.37+3)*light;
          pix[i+3]=255;
        }
        ctx.putImageData(surface,0,0);
      }
      overlay.replaceChildren();
      const circle = (r,cl)=>svg('circle',{cx,cy,r,class:cl},overlay);
      circle(radius+3,'fm-globe-rim');circle(radius+9,'fm-globe-orbit');
      function sweep(coords){
        let d='',prev=false;
        for(const [lng,phi] of coords){const [x,y,z]=project(lng,phi,basis);if(z>=0) d+=(prev?'L':'M')+x.toFixed(1)+' '+y.toFixed(1); prev=z>=0;}
        svg('path',{d,class:'fm-gridline'},overlay);
      }
      for(let mer=-180;mer<180;mer+=30) sweep(Array.from({length:81},(_,i)=>[mer,-90+i*2.25]));
      for(let par=-60;par<=60;par+=30) sweep(Array.from({length:121},(_,i)=>[-180+i*3,par]));
      const located=[];
      const r=matchMedia('(pointer:coarse)').matches ? 21 : 16;
      const bySelected = [...all].sort((a,b)=>Number(b.s.id===sceneId)-Number(a.s.id===sceneId));
      let visible=0;
      for (const {s} of bySelected) {
        const [x,y,z]=project(s.lon,s.lat,basis);
        const pin=hitById.get(s.id);
        pin.hidden=z<0;
        if(z<0)continue;
        visible++;
        let px=x,py=y;
        // Near-coincident sites get an anchored leader, with a separate target at each end.
        const fits=(a,b)=>a>r&&a<width-r&&b>r&&b<height-r&&located.every(q=>Math.hypot(q[0]-a,q[1]-b)>=r*2);
        if(!fits(px,py)){
          outer:for(let dist=r*2;dist<=r*8;dist+=r*1.55){
            for(let angle=0;angle<360;angle+=30){
              const a=x+dist*Math.cos(angle*radians),b=y+dist*Math.sin(angle*radians);
              if(fits(a,b)){px=a;py=b;break outer;}
            }
          }
        }
        located.push([px,py]);
        if(Math.hypot(px-x,py-y)>2){
          svg('path',{d:'M'+x+' '+y+'L'+px+' '+py,class:'fm-pin-leader'},overlay);
          svg('circle',{cx:x,cy:y,r:1.7,class:'fm-pin-anchor'},overlay);
        }
        pin.style.left=px+'px';pin.style.top=py+'px';
      }
      note.textContent=visible+' / '+all.length+' на видимой стороне';
    }
    const unobserve = listenSize(frame,w=>{
      width=w;height=clamp(w*.77,255,434);
      frame.style.height=height+'px';cx=width/2;cy=height/2-4;radius=Math.min(width*.43,height*.395);
      overlay.setAttribute('viewBox','0 0 '+width+' '+height);
      // The terrain pixel cache is independent of rotation; the overlay remains vector sharp.
      side=Math.min(440,Math.ceil(radius*2*Math.min(1.6,window.devicePixelRatio||1)));
      sphere.width=side;sphere.height=side;
      sphere.style.width=radius*2+'px';sphere.style.height=radius*2+'px';sphere.style.left=(cx-radius)+'px';sphere.style.top=(cy-radius)+'px';
      surface=ctx?.createImageData(side,side);
      hemisphere=new Float32Array(ctx ? side*side*5 : 0); end=0;
      if(ctx) for(let j=0;j<side;j++)for(let i=0;i<side;i++) {
        const x=2*(i+.5)/side-1,y=1-2*(j+.5)/side;
        const rest=1-x*x-y*y;
        if(rest<0) continue;
        const z=Math.sqrt(rest);
        const light=.80+.20*Math.max(0,-.32*x+.48*y+.77*z);
        hemisphere[end++]=4*(j*side+i);
        hemisphere[end++]=x; hemisphere[end++]=y; hemisphere[end++]=z; hemisphere[end++]=light;
      }
      schedule();
    });
    loadTexture().then(t=>{if(live){texture=t;schedule();}});
    cleanup=()=>{
      if(!current) catalogueOrientation={lon,lat};
      live=false;unobserve();cancelAnimationFrame(req);
    };
  }
  return {ground,world,dispose};
})();
