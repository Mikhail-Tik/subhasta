import water from './water.json';
import { towns, stops, trail, type Point, type Town, type Line } from './campaign';
import { clamp, screen, xy, placeLabel, overlap, lines, routeColor, type Rect, type View, type Mark } from './cartography';

// Natural Earth, public domain. water.json — отрезки ne_10m_rivers_lake_centerlines,
// ne_10m_rivers_europe и ne_50m_coastline у Балтики, естественные озёра из
// src/data_geo.js, без границ, каналов и современных водохранилищ.
// x=(λ−20)·640, y=(60−φ)·1112, формат компактных относительных путей SVG.
const riverNames:[string,Point,number][]=[
  ['Днепр',[30.74,53.55],-1.39],['Днепр',[30.24,53.43],-1.38],['Днепр',[31.29,54.52],-.19],['Днепр',[33.35,55.30],-1.41],
  ['Неман',[24.14,54.23],-1.35],['Вилия',[26.14,54.52],.28],
  ['Зап. Двина',[27.82,55.98],.13],['Зап. Двина',[31.64,55.82],-1.1],
  ['Березина',[28.98,53.93],1.08],['Березина',[28.43,54.78],-1.38],['Березина',[29.19,53.57],1.24],
  ['Ока',[37.57,54.64],-.18],['Ока',[36.3,53.98],-1.5],['Волга',[34.02,56.57],.7],
  ['Москва',[36.72,55.79],-.24],['Москва',[38.44,55.34],.53],['Десна',[33.60,53.34],-.72],
];
const priorities:Town[]=['mos','kov','smo','bor','vil','mal','tar','brs','vit','vyz','moz','min','kal','pol','ors','gzh',
  'tver','tul','mog','rzh','riga','gro','vla','orl','bry','dri','mir','kra','sal','zub','pah','per','bov','ver','tol','kru'];
const tau=Math.PI*2;
const body='Manrope, sans-serif', serif='"Cormorant Garamond", Georgia, serif';
type Ctx = CanvasRenderingContext2D;
function circle(c:Ctx,x:number,y:number,r:number,fill:string,stroke?:string,width=1){
  c.beginPath(); c.arc(x,y,r,0,tau); c.fillStyle=fill; c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}
}
function line(c:Ctx,p:Point[],color:string,width:number,fill?:string){
  c.beginPath(); c.moveTo(...p[0]); for(let i=1;i<p.length;i++)c.lineTo(...p[i]);
  if(fill){c.closePath();c.fillStyle=fill;c.fill()}
  c.strokeStyle=color;c.lineWidth=width;c.stroke();
}
// Волокна и мраморность — материал листа. Шум не обозначает рельеф.
function paper(c:Ctx){
  const tile=document.createElement('canvas');
  tile.width=tile.height=520;
  const pen=tile.getContext('2d')!;
  let state=1812;
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223|0)>>>0)/4294967296;
  pen.fillStyle='#e1c693';pen.fillRect(0,0,520,520);
  for(const size of [5,12,26,132,520]){
    const temp=document.createElement('canvas');temp.width=temp.height=size;
    const t=temp.getContext('2d')!,data=t.createImageData(size,size);
    for(let j=0;j<data.data.length;j+=4){
      const u=rnd()>.45;
      data.data.set([u?255:97,u?253:54,u?221:12,(size===520?26:24)*rnd()],j);
    }
    t.putImageData(data,0,0);
    pen.drawImage(temp,0,0,520,520);
  }
  for(let i=0;i<3500;i++){
    const x=rnd()*520,y=rnd()*520;
    line(pen,[[x,y],[x+rnd()*6,y+rnd()*3-1.5]],rnd()>.6?'#faf5e144':'#75490c25',rnd()*.8);
  }
  return c.createPattern(tile,'repeat')!;
}
function compass(c:Ctx,small:boolean){
  c.save();c.translate(small?38:65,small?45:72);
  if(small)c.scale(.65,.65);
  const ink='#53412d';
  circle(c,0,0,36,'#f0d39988',ink,1); circle(c,0,0,33,'transparent',ink,.7); circle(c,0,0,25,'transparent',ink,.6);
  for(let i=0;i<64;i++){
    line(c,[[0,-33],[0,i%4?-30:-27]],ink,.8);c.rotate(tau/64);
  }
  for(let i=0;i<8;i++){
    const n=i%2?27:41;
    line(c,[[-6,-6],[0,-n],[0,0]],ink,.75,i===0?'#9b2816':ink);
    line(c,[[6,-6],[0,-n],[0,0]],ink,.75,'#f5deb0');
    c.rotate(tau/8);
  }
  circle(c,0,0,4,'#f9e8bb',ink,1);
  c.textAlign='center'; c.textBaseline='middle';c.fillStyle=ink;c.font='bold 16px Georgia,serif';
  c.fillText('С',0,-50); c.fillText('З',-49,1);c.fillText('В',49,1);c.fillText('Ю',0,51);
  c.restore();
}
function drawLeg(c:Ctx,leg:Line,toPx:(t:Point|Town)=>Point,opacity:number, reveal:number){
  const route=leg.via.map(toPx);
  // Прорисовываем очередное направление, не имитируя реальную скорость войск.
  if(reveal<1){
    const fraction=reveal*(route.length-1),index=Math.floor(fraction);
    const [x,y]=route[index],[x1,y1]=route[index+1];
    route.splice(index+1,route.length,[x+(x1-x)*(fraction-index),y+(y1-y)*(fraction-index)]);
  }
  const color=routeColor[leg.side];
  // Несколько пикселей между условными линиями на одной дороге.
  const n=leg.side==='ru'?-4:leg.side==='in'?1:6;
  const drawn:Point[]=route.map(([x,y])=>[x,y+n]);
  c.save(); c.globalAlpha=opacity; c.lineJoin='round'; c.lineCap='round';
  line(c,drawn,'#ffebbc',5.9);
  if(leg.side==='out')c.setLineDash([7,5]);
  line(c,drawn,color,3.7);
  c.setLineDash([]);
  for(let j=1;j<drawn.length;j++){
    const [a,b]=drawn[j-1],[x,y]=drawn[j];
    const dist=Math.hypot(x-a,y-b);
    if(dist<33)continue;
    for(let i=0,count=Math.ceil(dist/148);i<count;i++){
      const t=(i+.62)/count;
      c.save();c.translate(a+t*(x-a),b+t*(y-b));c.rotate(Math.atan2(y-b,x-a));
      line(c,[[-6,-6],[8,0],[-6,6],[-3,0]],color,1,color);c.restore();
    }
  }
  c.restore();
}

export function plate(canvas:HTMLCanvasElement) {
  const c=canvas.getContext('2d',{alpha:false})!;
  const grain=paper(c);
  const wet=new Path2D(water.wet), rivers=[water.small,water.medium,water.major].map(d=>new Path2D(d));
  return (cam:View,w:number,h:number,stage:number,done:boolean,hidden:ReadonlySet<Line['side']>,reveal:number,over?:Town,replayPhase?:number)=>{
    const dpr=clamp(window.devicePixelRatio,1,2);
    const W=Math.floor(w*dpr),H=Math.floor(h*dpr);
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    c.setTransform(dpr,0,0,dpr,0,0);
    const toPx=(t:Town|Point)=>screen(cam,w,h,xy(t)),step=stops[stage];
    const mobile=w<505||h<335;
    c.fillStyle=grain;c.fillRect(0,0,w,h);
    const [ox,oy]=screen(cam,w,h,[0,0]);
    c.save();c.translate(ox,oy);c.scale(cam.z/10,cam.z/10);
    c.lineJoin='round';c.lineCap='round';
    c.fillStyle='#89a8a3';c.fill(wet);c.strokeStyle='#345c64';c.lineWidth=17/cam.z;c.stroke(wet);
    rivers.forEach((p,i)=>{
      c.strokeStyle=['#42747994','#356b77bd','#2e5e6ac4'][i];
      c.lineWidth=[7,13,18][i]*clamp(cam.z**.4,.7,2)/cam.z;c.stroke(p);
    });
    c.restore();
    c.textBaseline='middle';c.textAlign='center';
    const spacing=cam.z>3?.25:cam.z>1.15?.5:cam.z>.55?1:2;
    c.font='500 10px '+body;c.fillStyle='#473420aa';
    const startX=Math.ceil((20+(cam.x-w/2/cam.z)/64)/spacing)*spacing;
    const startY=Math.ceil((60-(cam.y+h/2/cam.z)/111.2)/spacing)*spacing;
    for(let i=startX;i<44;i+=spacing){
      const x=toPx([i,55])[0];if(x>w)break;
      line(c,[[x,0],[x,h]],'#5f492e33',.85);
      if(x>110&&x<w-40&&Number.isInteger(i))c.fillText(i+'°',x,16);
    }
    for(let i=startY;i<61;i+=spacing){
      const y=toPx([30,i])[1];if(y<0)break;
      line(c,[[0,y],[w,y]],'#5f492e33',.85);
      if(y>115&&y<h-80&&Number.isInteger(i))c.fillText(i+'°',23,y);
    }
    const historic=replayPhase===undefined?lines(stage,done):trail.slice(0,replayPhase+1).flat();
    const old=done?lines(stage,false).length:historic.length;
    historic.forEach((leg,i)=>{
      if(hidden.has(leg.side))return;
      const alpha=step&&stage>=4&&leg.side==='in' ? .51 : .97;
      drawLeg(c,leg,toPx,alpha,i>=old?reveal:1);
    });
    const occupied:Rect[]=[
      [0,0,mobile?73:123,mobile?85:130],
      [0,h-57,113,h],[w-184,h-56,w,h],
    ];
    // Не даём подписям населённых пунктов лечь на проходящую рядом
    // стрелку (иначе кажется, будто армия заходила в этот город).
    for(const leg of historic){
      if(hidden.has(leg.side))continue;
      const pts=leg.via.map(toPx);
      for(let i=1;i<pts.length;i++){
        const [x,y]=pts[i-1],dx=pts[i][0]-x,dy=pts[i][1]-y;
        const count=Math.ceil(Math.hypot(dx,dy)/14);
        for(let j=1;j<count;j++){
          const a=x+dx*j/count,b=y+dy*j/count;
          if(a>0&&a<w&&b>0&&b<h)occupied.push([a-4,b-5,a+4,b+5]);
        }
      }
    }
    const active=step?step.options.map(([key])=>key):[];
    const selected=step?[...active.filter(k=>!done||k===step.to),step.from]:[];
    const guides:Town[][]=[
      ['pol','vil','sal'],['moz','mos'],['bov'],['mos','per'],['tar','kal'],['bor','bov'],['tol'],
      ['kov','mos','smo','bor','mal','stu','vil'],
    ];
    const guidesHere=mobile&&stage===0?['pol','vil'] as Town[]:(guides[stage]??[]);
    [...selected,...guidesHere].forEach(key=>{
      const [x,y]=toPx(key);
      occupied.push([x-8,y-9,x+8,y+9]);
    });
    const marks:Mark[]=[];
    function label(key:Town){
      const [x,y]=toPx(key);
      if(x<3||y<3||x>w-3||y>h-3)return;
      const pick=active.indexOf(key),origin=key===step?.from, important=origin||pick!==-1;
      const guided=guidesHere.includes(key);
      // Не ставим знак малой станции поверх подписи главной.
      if(!important&&!guided&&occupied.some(o=>overlap(o,[x-7,y-7,x+7,y+7])))return;
      const hot=pick!==-1&&(!done||key===step.to), trueEnd=done&&key===step?.to;
      const city=towns[key][0];
      if(pick!==-1&&done&&!trueEnd)return;
      const smallLabel=w<590;
      const anchor=important||['smo','mos','kov','bor'].includes(key);
      const size=anchor?(smallLabel?16:21):(smallLabel?14:17);
      c.font=hot?'700 '+(smallLabel?12:14)+'px '+body:'600 '+size+'px '+serif;
      const tw=Math.ceil(c.measureText(city).width)+(hot?(trueEnd?20:38):6);
      const th=hot?(smallLabel?28:34):size+4;
      const rect=placeLabel(w,h,x,y,tw,th,occupied,important||guided);
      if(!rect)return;
      const [l,t,r,b]=rect;
      occupied.push([l-3,t-2,r+3,b+2],[x-7,y-7,x+7,y+7]);
      const a=(l+r)/2,j=(t+b)/2;
      const ink='#372417';
      if(important){
        line(c,[[x,y],[clamp(x,l+3,r-3),clamp(y,t+2,b-2)]],ink,1.15);
        circle(c,x,y,7.6,'#f4dfa8',ink,1.25);
        circle(c,x,y,4.8,origin?'#9b2b1e':trueEnd?'#315534':ink);
      }else{
        const target:Point=[clamp(x,l+2,r-2),clamp(y,t+2,b-2)];
        if(Math.hypot(x-target[0],y-target[1])>8)line(c,[[x,y],target],'#55412a',.9);
        circle(c,x,y,anchor?4.5:3,'#f4dda8',ink,1.5);
        if(anchor)circle(c,x,y,2,ink);
      }
      if(hot){
        const hover=over===key;
        c.save();c.shadowColor='#3b210879';c.shadowBlur=7;c.shadowOffsetY=3;
        c.beginPath();c.roundRect(l,t,tw,th,5);c.fillStyle=trueEnd?'#274c39':hover?'#79341d':'#32251c';c.fill();
        c.restore();c.strokeStyle='#ecc685';c.lineWidth=1.4;c.stroke();
        if(!trueEnd){
          circle(c,l+14,j,9.5,'#f6ce87');
          c.fillStyle='#32251c';c.fillText('АБВ'[pick],l+14,j);
          marks.push({name:key,box:rect,pin:[x,y]});
        }
        c.fillStyle='#fff4de';c.fillText(city,a+(trueEnd?0:10),j);
      }else{
        c.lineJoin='round';c.lineWidth=4;c.strokeStyle='#ecd4a2';c.strokeText(city,a,j);
        c.fillStyle=ink;c.fillText(city,a,j);
      }
    }
    selected.forEach(label);
    for(const key of guidesHere)if(!selected.includes(key))label(key);
    c.font='italic '+(mobile?13:16)+'px '+serif;
    const captions=new Map<string,Point>();
    for(const [caption,where,angle] of riverNames){
      const [x,y]=toPx(where);
      if(x<28||x>w-28||y<27||y>h-25)continue;
      const last=captions.get(caption);
      if(last&&Math.hypot(x-last[0],y-last[1])<166)continue;
      const l=c.measureText(caption).width/2;
      const a=Math.abs(Math.cos(angle))*l+6,b=Math.abs(Math.sin(angle))*l+6;
      const area:Rect=[x-a,y-b,x+a,y+b];
      if(occupied.some(o=>overlap(o,area)))continue;
      occupied.push(area);captions.set(caption,[x,y]);
      c.save();c.translate(x,y);c.rotate(angle);c.strokeStyle='#e7cc98';c.lineWidth=3.8;c.strokeText(caption,0,0);
      c.fillStyle='#0e4965';c.fillText(caption,0,0);c.restore();
    }
    for(const key of priorities){
      if(mobile&&!step&&!['pol','vyz','kra','tar','vit'].includes(key))continue;
      if(!selected.includes(key)&&!guidesHere.includes(key))label(key);
    }
    compass(c,mobile);
    const km=[1,2,5,10,20,50,100,200,500].filter(k=>k*cam.z<90).at(-1)??1;
    const y=h-21;
    c.fillStyle='#39291d';c.font='700 11px '+body;c.textAlign='left';
    c.fillText('≈ '+km+' км',18,y-11);
    line(c,[[18,y-4],[18,y],[18+km*cam.z,y],[18+km*cam.z,y-4]],'#39291d',2);
    const shade=c.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.hypot(w,h)/2);
    shade.addColorStop(0,'#ffedb300');shade.addColorStop(.65,'#7c380400');shade.addColorStop(1,'#55260455');
    c.fillStyle=shade;c.fillRect(0,0,w,h);
    return marks;
  };
}
