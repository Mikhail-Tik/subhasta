// QR Code Model 2, byte mode, level M. Render [row][column] with a light
// quiet zone of at least four modules on every side. No external service.
/** @param {string} payload @returns {boolean[][]|undefined} */
function ovQr(payload){
  if(typeof payload!=='string'||!payload.length||payload.length>550||/[^!-~]/.test(payload))return;
  // Version, data codewords, number of RS blocks, parity per block,
  // distance between the final two alignment centres.
  const [v,size,blocks,ecc,step]=payload.length<=106?[6,108,4,16,28]:
    payload.length<=213?[10,216,5,26,22]:payload.length<=362?[14,365,9,24,20]:[18,563,13,26,26];
  const n=17+4*v, data=new Uint8Array(size);
  let cursor=0;
  /** @param {number} word @param {number} bits */
  function put(word,bits){
    while(bits--){data[cursor>>3]|=((word>>bits)&1)<<(7-(cursor&7));cursor++;}
  }
  put(4,4);put(payload.length,v<10?8:16);
  for(let i=0;i<payload.length;i++)put(payload.charCodeAt(i),8);
  put(0,4);
  for(let pad=236;cursor<size*8;pad^=253)put(pad,8);

  // Reed–Solomon in GF(256), primitive polynomial x^8 + x^4 + x^3 + x^2 + 1.
  /** @param {number} a @param {number} b */
  function mul(a,b){
    let p=0;
    for(;b;b>>=1){if(b&1)p^=a;a=(a<<1)^(a&128?285:0);}
    return p;
  }
  const g=[1];
  for(let i=0,root=1;i<ecc;i++,root=mul(root,2)){
    g.push(0);
    for(let j=i+1;j>0;j--)g[j]^=mul(root,g[j-1]);
  }
  const stream=new Uint8Array(size+blocks*ecc),short=Math.floor(size/blocks);
  for(let b=0,pos=0;b<blocks;b++){
    const len=short+Number(b>=blocks-size%blocks),work=new Uint8Array(len+ecc);
    for(let i=0;i<len;i++){
      const byte=data[pos++];
      work[i]=byte;
      stream[i===short?size-blocks+b:i*blocks+b]=byte;
    }
    for(let i=0;i<len;i++)for(let j=1;j<=ecc;j++)work[i+j]^=mul(work[i],g[j]);
    for(let j=0;j<ecc;j++)stream[size+j*blocks+b]=work[len+j];
  }

  // -1 means a data module. The timing tracks pass behind the alignment marks.
  const base=new Int8Array(n*n).fill(-1);
  for(let i=0;i<n;i++)base[i*n+6]=base[6*n+i]=1-(i&1);
  /** @param {number} x @param {number} y @param {number} r */
  function square(x,y,r){
    for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){
      if(x+i<0||x+i>=n||y+j<0||y+j>=n)continue;
      const d=Math.max(Math.abs(i),Math.abs(j));
      base[(y+j)*n+x+i]=Number(r===2?d!==1:d!==4&&d!==2);
    }
  }
  square(3,3,4);square(3,n-4,4);square(n-4,3,4);
  const centres=[6];
  for(let i=n-7;i>6;i-=step)centres.push(i);
  for(const x of centres)for(const y of centres){
    if(x===6&&(y===6||y===n-7)||y===6&&x===n-7)continue;
    square(x,y,2);
  }
  /** @param {number} value @param {number} degree @param {number} poly */
  function bch(value,degree,poly){
    let rest=value<<degree;
    for(let i=5;i>=0;i--)if(rest&(1<<(degree+i)))rest^=poly<<i;
    return (value<<degree)|rest;
  }
  if(v>=7){
    const version=bch(v,12,0x1f25);
    for(let i=0;i<18;i++){
      const a=n-11+i%3,b=Math.floor(i/3);
      base[a*n+b]=base[b*n+a]=(version>>i)&1;
    }
  }
  base[(n-8)*n+8]=1;
  /** @param {number} mask */
  function format(mask){
    const code=bch(mask,10,0x537)^0x5412; // level M = 00
    for(let i=0;i<15;i++){
      const p=i<8?(i<6?i:i+1)*n+8:8*n+(i===8?7:14-i);
      const q=i<8?8*n+n-1-i:(n-15+i)*n+8;
      base[p]=base[q]=(code>>i)&1;
    }
  }
  format(0);
  // Each free cell stores its eight masked bits, ready for scoring.
  const masked=new Uint8Array(n*n);
  let ix=0,up=true;
  for(let x=n-1;x>0;x-=2,up=!up){
    if(x===6)x--;
    for(let r=0;r<n;r++)for(let col=x;col>=x-1;col--){
      const y=up?n-1-r:r,k=y*n+col;
      if(base[k]!==-1)continue;
      const bit=(stream[ix>>3]>>(7-(ix&7)))&1;ix++;
      const p=col*y,s=col+y,t=p%2+p%3;
      const tests=[s%2,y%2,col%3,s%3,((y>>1)+Math.floor(col/3))%2,t,t%2,(s+p%3)%2];
      for(let m=0;m<8;m++)masked[k]|=(bit^Number(!tests[m]))<<m;
    }
  }
  if(ix!==stream.length*8+(v===6?7:v>=14?3:0))return;
  const cells=new Uint8Array(n*n);
  /** @param {number} start @param {number} stride */
  function line(start,stride){
    let points=0,run=0,last=-1,windowBits=0;
    for(let i=0;i<n;i++){
      const bit=cells[start+i*stride];
      run=bit===last?run+1:1;last=bit;
      if(run>=5)points+=run===5?3:1;
      windowBits=((windowBits<<1)|bit)&2047;
      if(i>=10&&(windowBits===0x05d||windowBits===0x5d0))points+=40;
    }
    return points;
  }
  let best=Infinity;
  const chosen=new Uint8Array(n*n);
  for(let m=0;m<8;m++){
    format(m);
    let dark=0,penalty=0;
    for(let k=0;k<cells.length;k++){
      const bit=base[k]<0?(masked[k]>>m)&1:base[k];
      cells[k]=bit;dark+=bit;
      if(k>n&&k%n&&bit===cells[k-1]&&bit===cells[k-n]&&bit===cells[k-n-1])penalty+=3;
    }
    for(let i=0;i<n;i++)penalty+=line(i*n,1)+line(i,n);
    penalty+=10*Math.floor(Math.abs(20*dark-10*n*n)/(n*n));
    if(penalty<best){best=penalty;chosen.set(cells);}
  }
  return Array.from({length:n},(_,y)=>Array.from(chosen.subarray(y*n,(y+1)*n),Boolean));
}

/** Draw one printable invitation on demand. Only the public guest URL goes
 * into the QR. The artwork is opaque paper in both screen themes.
 * @param {OnViewPlan} p */
function ovPostcard(p){
  const invite=ovInviteText(p),qr=ovQr(invite.url);
  if(!qr||!/^https?:$/.test(location.protocol))return;
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1540;
  const drawing=canvas.getContext('2d',{alpha:false});
  if(!drawing)return;
  const ctx=drawing;
  const t=ovText,first=ovVenue(p.stops[0]),city=first.city;
  const ink='#19272a',ivory='#f6efe2',gold='#dabb85',brass='#775124';
  const serif='Georgia, "Times New Roman", serif',sans='Arial, sans-serif';
  /** @param {string} color @param {number} x @param {number} y @param {number} w @param {number} h */
  const rect=(color,x,y,w,h)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  /** @param {string} line @param {number} x @param {number} y @param {number} width @param {number} size @param {string} [color] @param {string} [font] */
  function label(line,x,y,width,size,color=ink,font=sans){
    ctx.font=size+'px '+font;
    ctx.fillStyle=color;
    ctx.fillText(line,x,y,width);
  }
  /** Fit up to two lines, with a balanced break at a word boundary.
   * @param {string} text @param {number} x @param {number} cy @param {number} width @param {number} size @param {string} [color] @param {string} [font] */
  function lines(text,x,cy,width,size,color=ink,font=serif){
    ctx.font=size+'px '+font;
    const words=text.split(' ');
    let best=ctx.measureText(text).width,pair=[text];
    if(best>width)for(let i=1;i<words.length;i++){
      const parts=[words.slice(0,i).join(' '),words.slice(i).join(' ')];
      const needed=Math.max(...parts.map(s=>ctx.measureText(s).width));
      if(needed<best){best=needed;pair=parts;}
    }
    pair.forEach((s,i)=>label(s,x,cy+size*(.32+(i-(pair.length-1)*.5)*1.08),width,size,color,font));
  }
  rect(ivory,0,0,1080,1540);rect(ink,0,0,1080,405);
  rect(brass,0,405,1080,4);
  ctx.strokeStyle=gold;ctx.lineWidth=2;ctx.strokeRect(27,27,1026,1486);
  label('S U B H A S T A    /    O N   V I E W',76,94,575,27,gold);
  ctx.textAlign='right';
  label(ovCity(city).toUpperCase(),1004,94,350,28,gold);
  ctx.textAlign='left';rect(gold,76,132,928,1);
  lines(ovWalkTitle(p),76,227,930,72,ivory);
  label(ovTime(p)+(p.when?'   ·   '+OV_TIME_ZONES[city]:''),76,356,928,34,gold);
  label(t('ВСТРЕЧА','MEETING POINT'),76,478,500,26,brass);
  lines(t(...first.address),76,552,928,40);
  rect('#bba37d',76,627,928,2);
  const step=404/p.stops.length;
  p.stops.forEach((id,i)=>{
    const y=651+(i+.5)*step;
    if(i+1<p.stops.length)rect('#bba37d',110,y+28,2,step-56);
    label('0'+(i+1),92,y+11,64,32,brass,serif);
    const stop=ovVenue(id);
    lines(ovVenueName(stop)+(stop.outdoorStop?t(" · снаружи"," · outside"):""),185,y,812,p.stops.length===4?36:41);
  });
  rect('#bba37d',76,1080,928,2);
  const unit=Math.floor(370/(qr.length+8)),side=unit*(qr.length+8);
  const x=812-Math.floor(side/2),y=1298-Math.floor(side/2);
  rect('#fff',x,y,side,side);
  qr.forEach((row,r)=>row.forEach((dark,c)=>{
    if(dark)rect('#10191b',x+(c+4)*unit,y+(r+4)*unit,unit,unit);
  }));
  label(t('ПЕШКОМ  /  БЕЗ ПОСЕЩЕНИЙ','WALKING  /  EXCLUDING VISITS'),76,1150,519,24,brass);
  label(ovDistance(p),76,1211,519,46,ink,serif);
  label(t('До ','Up to ')+p.capacity+t(' человек',' people'),76,1267,518,33);
  label(t('Открой маршрут по QR-коду.','Scan to open the walk.'),76,1349,519,30);
  label(t('Подтверди участие в чате.','Confirm in the group chat.'),76,1394,519,30);
  label(t('Проверь часы работы и билеты.','Check hours and tickets.'),76,1458,519,27,brass);
  return canvas;
}

/** One renderer for two distinct payloads. Preserve the four-module quiet zone.
 * @param {string} url @param {string} label */
function ovQrImage(url,label){
  const grid=ovQr(url);
  if(!grid)return;
  const extent=grid.length+8;
  const path=grid.map((row,i)=>row.map((dark,j)=>dark?'M'+(j+4)+' '+(i+4)+'h1v1h-1z':'').join('')).join('');
  return `<svg width="${extent}" height="${extent}" viewBox="0 0 ${extent} ${extent}" shape-rendering="crispEdges"
      role="img" aria-label="${esc(label)}">
      <rect width="100%" height="100%" fill="white"/><path fill="#10191b" d="${path}"/></svg>`;
}
/** @param {OnViewPlan} p @param {string} url */
function ovScanView(p,url){
  const image=ovQrImage(url,ovText('QR-код гостевого приглашения','Guest invitation QR code'));
  if(!image)return;
  const holder=document.createElement('div');
  holder.className='ow-scan';
  holder.id='ow-scan';
  const first=ovVenue(p.stops[0]),t=ovText;
  holder.innerHTML=`<div class="ov-caption">ON VIEW · ${esc(ovCity(first.city))}</div>
    <h3>${esc(ovWalkTitle(p))}</h3>
    <small>${esc(ovTime(p))} · ${esc(t(...first.address))}</small>
    ${image}
    <small>${t('Откройте приглашение камерой телефона. Подтвердите участие в чате.','Use your phone camera to open the invitation. Confirm in chat.')}</small>`;
  return holder;
}
