/*
 * U · Tolmachi, a walkable study in metres. Local façades look along +Z.
 * The phases follow the gallery's history of the Lavrushinsky building
 * (walk-zamoskvorechye). Positions, fabric, shop, temple and bell tower
 * are interpretive. In particular this is not a plot survey of Moscow.
 */
const pi=Math.PI, half=pi/2;
const lime=0xe7d7b9, chalk=0xf4e6ca, sand=0xc6af8d, granite=0x948576,
  pine=0x926140, oak=0x603d2a, ink=0x302b26, iron=0x34403b, verdigris=0x426d62,
  spruce=0x315047, gold=0xe6a331, darkGold=0xa86528, slate=0x536266;

export function buildLane(b,year) {
  const box=(...a)=>b.box(...a), beam=(...a)=>b.beam(...a), lathe=(...a)=>b.cyl(...a);
  const at=(x,y,z,fn)=>b.local(x,y,z,0,fn);
  // side=1 is the gallery bank. The recess of each house lies outside the walk strip.
  const frontage=(side,z,setback,fn)=>b.local(side*(8+setback),0,z,-side*half,fn);
  const ball=(x,y,z,r,c,m='stone')=>b.ell(x,y,z,r,r,r,c,m);
  const ring=(x,y,z,r,h,c,n=12,m='stone')=>lathe(x,y,z,r,r,h,c,n,m);
  function arch(x,y,z,r,thick,hue,n=12,mat='stone'){
    let u=x+r,v=y;
    for(let j=1;j<=n;j++){
      const t=j*pi/n,a=x+Math.cos(t)*r,d=y+Math.sin(t)*r;
      beam(u,v,z,a,d,z,thick,hue,mat,6);u=a;v=d;
    }
  }
  function finial(x,y,z,h){
    const p=h/2.3;
    ring(x,y+h/2,z,.045*p,h,gold,8,'metal');
    for(const [w,dy,rz] of [[1.4,1.52,0],[.75,2,0],[.96,.52,.32]])
      box(x,y+p*dy,z,w*p,.08*p,.08*p,gold,'metal',0,0,rz);
    ball(x,y,z,.18*p,gold,'metal');
  }
  function onion(x,y,z,r,base) {
    ring(x,y-.16,z,r*.76,.36,base,16,'roof');
    const profile=[[0,.6],[.11,.79],[.3,.94],[.54,1],[.78,.98],[1.02,.87],
      [1.29,.65],[1.51,.37],[1.77,.16],[2.06,.065]];
    for(let i=1;i<profile.length;i++){
      const [h0,a]=profile[i-1],[h1,d]=profile[i];
      lathe(x,y+r*(h0+h1)*.5,z,r*d,r*a,(h1-h0)*r+.005,gold,20,'metal');
    }
    ring(x,y+.07*r,z,.73*r,.08*r,darkGold,16,'metal');
    finial(x,y+2.05*r,z,1.18*r);
  }
  function column(x,z,y,h,r){
    lathe(x,y+h*.5,z,r*.82,r,h-.15,chalk,12,'stone');
    for(const [dy,m,t] of [[.12,1.4,.24],[.32,1.17,.15],[h-.52,1,.08],[h-.28,1.17,.28]]){
      ring(x,y+dy,z,r*m,t,lime,12);
    }
    box(x,y+h-.075,z,2.7*r,.15,2.7*r,chalk,'stone');
  }
  // Triangular returns are stepped back under the overhanging eaves.
  function pediment(x,y,z,w,rise,c,depth=.36){
    const slope=Math.atan2(rise,w/2), len=Math.hypot(w/2,rise);
    const rows=Math.ceil(rise/.12);
    for(let j=0;j<rows;j++)
      box(x,y+rise*(j+.5)/rows,z,w*(1-j/rows),rise/rows+.002,depth,c,'plaster');
    for(const sign of [-1,1]){
      box(x+sign*w/4,y+rise/2+.08,z,len+.22,.22,depth+.28,chalk,'stone',0,0,-sign*slope);
      box(x+sign*w/4,y+rise/2+.24,z,len+.35,.09,depth+.35,verdigris,'roof',0,0,-sign*slope);
    }
    box(x,y,z,w+.24,.21,depth+.18,lime,'stone');
    if(w>4){
      const v=y+rise*.45,p=z+depth/2;
      lathe(x,v,p,.304,.304,.161,sand,16,'stone',0,half);
      lathe(x,v,p+.09,.227,.227,.112,lime,12,'stone',0,half);
      for(const sign of [-1,1]){
        for(let j=0;j<4;j++)box(x+sign*(.493+j*.188),v-j*.047,p+.064,.115,.274-.022*j,.127,
          chalk,'stone',0,0,-sign*.87);
        box(x+sign*.815,v-.217,p+.052,1.07,.071,.11,lime,'stone',0,0,-sign*.15);
      }
    }
  }
  function church(){
    // Painted masonry, a cluster of five drums and a separate open belfry.
    const white=0xf3e5c7, blush=0xd5a27d, roof=0x387469;
    box(-7.4,7.4,-83.6,14.8,14.8,14.6,white,'plaster');
    box(.5,4.1,-82,29,8.2,13.4,0xe0c7a4,'plaster');
    box(.5,1,-75.16,29.4,1.6,.46,granite,'stone');
    for(let j=0;j<4;j++){
      const dx=-7.4+(j-1.5)*3.52;
      for(const level of [4.3,10.85]){
        const zz=level<8?-75.24:-76.23;
        box(dx,level,zz,1.48,3.2,.18,0x363d39,'glass');
        arch(dx,level+1.48,zz+.09,.96,.14,blush,9);
        for(const s of [-1,1])box(dx+s*.88,level,zz+.09,.22,3.35,.32,chalk,'stone');
        box(dx,level-1.69,zz+.07,2.3,.25,.53,lime,'stone');
        box(dx,level,zz+.12,.09,3.19,.12,sand);
        box(dx,level+.58,zz+.12,1.5,.1,.12,sand);
      }
      arch(dx,13.29,-76.18,1.42,.18,lime,10);
      box(dx+1.7,10,-76.24,.38,6,.4,lime,'stone');
    }
    for(const h of [7.5,8.1,13.2,14.72]){
      const lower=h<9;
      box(lower ? .5:-7.4,h,lower?-82:-83.6,lower?29.7:15.4,.32,lower?14.1:15.3,
        h===8.1?roof:lime,h===8.1?'roof':'stone');
    }
    lathe(-7.4,15.56,-83.6,8.2,11.17,1.34,roof,4,'roof',pi/4);
    for(const [x,z,r,h] of [[-7.4,-83.6,2.42,7.3],[-12,-79,1.49,4.1],[-2.8,-79,1.49,4.1],
      [-12,-88.2,1.49,4.1],[-2.8,-88.2,1.49,4.1]]){
      const top=15.36+h;
      ring(x,15.36+h/2,z,r*.82,h,white,16,'plaster');
      for(const y of [16.5,top-.4,top-.13])ring(x,y,z,r*.89,.19,lime,16);
      for(let i=0;i<8;i++)b.local(x,top,z,i*pi/4,()=>{
        box(0,-h*.48,r*.81,r*.32,h*.45,.08,iron,'glass');
      });
      onion(x,top+.05,z,r,roof);
    }
    at(5,0,-77,()=>{
      box(0,5,0,10.8,10,10.8,blush,'plaster');
      box(0,.67,0,11.2,1.34,11.2,granite,'stone');
      box(0,2.9,5.5,4.24,5.8,.42,oak,'wood');
      arch(0,5.78,5.56,2,.31,ink,12);
      lathe(0,5.78,5.51,1.94,1.94,.19,ink,16,'wood',0,half);
      box(0,3,5.75,.09,5.96,.06,ink);
      for(const sx of [-1,1]){
        const x=sx*.981;
        for(const y of [1.49,4.08]){
          box(x,y,5.78,1.6,2.21,.105,pine,'wood');
          box(x,y,5.84,1.4,2.03,.079,oak,'wood');
          ball(x,y,5.88,.086,gold,'metal');
        }
        for(const y of [.41,2.78,5.16])box(x,y,5.89,1.89,.13,.1,iron,'metal');
        ball(.23*sx,1.82,5.96,.118,darkGold,'metal');
      }
      for(let j=0;j<13;j++){
        const t=pi*j/12;
        beam(0,5.77,5.78,1.93*Math.cos(t),5.77+1.93*Math.sin(t),5.78,.045,darkGold,'metal');
      }
      for(let j=0;j<3;j++)box(0,.068+.124*j,6.98-j*.4,6.2,.153,.67,granite,'stone');
      for(const sign of [-1,1])for(let i=0;i<2;i++)column(sign*(2.94+i*1.49),5.74,.6,8.21,.53);
      pediment(0,9.45,5.76,11.5,2.23,blush,1.44);
      // Leave the sky visible through the two levels of bells.
      function stage(y,s,h){
        for(const dx of [-1,1])for(const dz of [-1,1])
          box(dx*s*.79,y+h/2,dz*s*.79,s*.45,h,s*.45,blush,'plaster');
        for(let i=0;i<4;i++)b.local(0,y,0,i*half,()=>{
          const r=s*.545;
          arch(0,h-r-.32,s-.19,r,.31,white,12);
          for(const sign of [-1,1]){
            column(sign*s*.79,s+.04,0,h-.1,s*.092);
            for(let j=0;j<7;j++){
              const dy=r*(j+.5)/7;
              const cut=Math.sqrt(r*r-dy*dy);
              box(sign*(cut+s)*.5,h-r-.32+dy,s-.4,s-cut,r/7+.01,.75,white,'plaster');
            }
          }
        });
        for(const [dy,ext,c] of [[0,.31,white],[-.34,.13,lime],[.23,.4,roof]])
          box(0,y+h+dy,0,2*(s+ext),.27,2*(s+ext),c,'stone');
        const belly=y+h*.48;
        beam(-s,belly+1.28,0,s,belly+1.28,0,.12,oak,'wood');
        ring(0,belly+1,0,.16,.9,iron,8,'metal');
        lathe(0,belly,0,.46,1.05,1.4,iron,12,'metal');
        ring(0,belly-.71,0,1.14,.16,darkGold,12,'metal');
        ball(0,belly-1.07,0,.14,ink,'metal');
      }
      stage(10,4.26,8.5);stage(18.8,3.47,7.1);
      ring(0,26.93,0,3.63,1.73,lime,16);
      b.ell(0,28.91,0,3.76,2.01,3.76,roof,'roof');
      ring(0,30.75,0,1.1,.74,white);
      ring(0,31.2,0,1.32,.25,roof);
      onion(0,31.44,0,1.25,roof);
    });
  }

  function roof(w,h,d,hue,near){
    const pitch=1.85+d*.038, over=.45, run=d/2+over;
    const angle=Math.atan2(pitch,run), span=Math.hypot(pitch,run);
    for(const sign of [1,-1]){
      const z=-d/2+sign*run/2;
      box(0,h+pitch/2,z,w+.84,.17,span,hue,'roof',0,angle*sign);
      if(near)for(let x=-w/2;x<w/2+.01;x+=.87)
        box(x,h+pitch/2+.116,z,.034,.084,span,hue,'roof',0,angle*sign);
    }
    for(const sign of [1,-1]){
      const x=sign*(w/2-.095);
      for(let j=0;j<12;j++)
        box(x,h+pitch*(j+.5)/12,-d/2,.17,pitch/12+.009,2*run*(1-j/12),hue,'wood');
    }
    box(0,h+pitch,-d/2,w+.91,.3,.32,hue,'roof');
    for(const x of [-w*.28,w*.29]){
      box(x,h+2,-d*.59,.68,2.9,.66,0xa7634b,'brick');
      box(x,h+3.43,-d*.59,.85,.26,.84,0xbd8464,'brick');
      box(x,h+3.63,-d*.59,.66,.12,.67,ink);
    }
    if(near){
      const y=h+pitch*.71;
      box(0,y-.34,-1.4,1.17,2.01,1.65,sand,'wood');
      box(0,y+.07,-.55,.79,.77,.15,ink,'glass');
      for(const sign of [-1,1])
        box(sign*.22,y+.07,-.44,.08,.84,.08,chalk,'wood');
      box(0,y+.81,-1.38,1.6,.14,2.32,hue,'roof',0,.19);
    }
  }
  function windowBay(x,y,h,trim,timber,near,variant) {
    const w=timber?1.22:1.36;
    const top=y+h/2,bottom=y-h/2, edge=timber?'wood':'stone';
    box(x,y,.035,w+.34,h+.35,.12,ink,'wood');
    box(x,y,.099,w,h,.044,variant%5===0?0x39454d:0x506971,'glass');
    box(x,y,.147,.069,h,.06,lime,'wood');
    box(x,y+h*.19,.15,w,.07,.064,lime,'wood');
    box(x,bottom-.15,.18,w+.62,.17,.44,trim,edge);
    box(x,top+.18,.16,w+.57,.23,.35,trim,edge);
    for(const s of [-1,1])box(x+s*(w/2+.063),y,.154,.15,h+.27,.21,trim,edge);
    if(!near)return;
    box(x,top+.332,.18,w+.68,.082,.42,timber?lime:chalk,edge);
    box(x,y-h*.185,.138,w,.043,.08,lime,'wood');
    if(variant%4===2){
      const length=.22+variant*.025;
      box(x,top-length/2,.134,w-.05,length,.018,0xd4c197,'fabric');
      box(x,top-length,.151,w-.025,.036,.043,0xaa814b,'wood');
    }
    for(const s of [-1,1]){
      const dx=x+s*(w/2+.064);
      box(dx,bottom-.29,.151,.12,.25,.27,sand,edge);
      if(variant%3!==1)box(x+s*(w*.421),y-h*.097,.126,w*.115,h*.596,.013,0xcebc9b,'fabric');
      if(timber){
        box(dx,top+.16,.30,.216,.21,.09,lime,'wood',0,0,pi/4);
        beam(x,top+.58,.227,dx+s*.22,top+.31,.227,.078,trim,'wood',5);
        if(variant%3!==1){
          const shutter=dx+s*.348;
          box(shutter,y,.13,.52,h+.1,.09,trim,'wood');
          for(const u of [-1,1])box(shutter,y+h*.24*u,.19,.36,h*.36,.07,spruce,'wood');
          for(const v of [-1,1])box(shutter,y+h*.38*v,.249,.49,.042,.025,iron,'metal');
        }
      }else if(variant%2===0){
        box(dx,top+.014,.25,.19,.31,.19,trim,'stone');
      }
    }
    box(x,top+.255,.309,.19,.28,.19,timber?chalk:lime,edge,0,0,timber?pi/4:0);
    if(timber&&variant%2){
      box(x,bottom+.06,.37,.98,.24,.28,0xa65a41,'wood');
      for(let i=-2;i<3;i++){
        b.ell(x+i*.193,bottom+.22,.37,.147,.158,.168,0x54703e);
        ball(x+i*.19,bottom+.33+(i%2)*.07,.476,.077,i%2?0xd4563c:0xe0bb69,'plain');
      }
    }
  }
  function entry(x,trim,awning) {
    for(let j=0;j<4;j++)box(x,.085+j*.146,1.11-j*.295,2.44,.18,.72,granite,'stone');
    box(x,1.98,.11,1.91,2.95,.16,ink,'wood');
    for(const s of [-1,1]){
      const u=x+s*.378;
      box(u,1.78,.19,.73,2.36,.09,oak,'wood');
      for(let j=0;j<3;j++){
        box(u,1.04+j*.75,.256,.54,.62,.08,pine,'wood');
        box(u,1.04+j*.75,.30,.43,.48,.03,oak,'wood');
      }
      box(x+s*.88,1.95,.218,.23,2.97,.42,trim,'stone');
      ball(x+s*.13,1.64,.36,.058,gold,'metal');
      box(x+s*.386,3.16,.197,.71,.32,.088,0x536462,'glass');
    }
    box(x,3.48,.213,2.29,.21,.57,trim,'stone');
    if(awning){
      box(x,3.44,.91,2.93,.142,1.86,verdigris,'roof',0,.16);
      for(const s of [-1,1]){
        const u=x+s*1.13;
        beam(u,3.48,.09,u,3.2,1.82,.073,iron,'metal');
        beam(u,2.53,.09,u,3.2,1.73,.049,iron,'metal');
        ball(u,3.14,1.78,.079,gold,'metal');
      }
    }
  }
  function house(w,floors,color,hue,trim,timber,near,door=0,portico=false,shop=false){
    const d=timber?8:10.8, h=.56+floors*3.57;
    box(0,h/2,-d/2,w,h,d,color,timber?'wood':'plaster');
    box(0,.29,-d/2,w+.21,.62,d+.25,granite,'stone');
    box(0,h-.22,-d/2,w+.52,.29,d+.62,trim,timber?'wood':'stone');
    box(0,h-.48,-d/2,w+.22,.13,d+.27,lime,'stone');
    if(near&&timber){
      for(let j=0;j<Math.floor((h-1.19)/.222);j++)
        box(0,.78+j*.222,.011,w+.05,.028,.059,oak,'wood');
    }
    if(near){
      for(let k=0;k<w-.46;k+=.44)box(k-w/2+.3,h-.32,.29,.19,.21,.27,trim,'wood');
      for(const sign of [-1,1]){
        const x=sign*(w/2-.28);
        box(x,h/2,.063,.46,h,.21,trim,timber?'wood':'stone');
        if(!timber) for(let j=0;j<Math.floor((h-.5)/.57);j++)
          box(x,.36+.57*j,.098,.62,.52,.25,lime,'stone');
        const gutter=sign*(w/2-.635);
        ring(gutter,h/2,.262,.072,h,slate,6,'metal');
        beam(gutter,.37,.26,gutter,.21,.64,.11,slate,'metal');
      }
    }
    let bays=Math.max(3,Math.floor((w-.7)/2.46));
    if(bays%2===0)bays--;
    const interval=(w-1.15)/bays;
    for(let floor=0;floor<floors;floor++){
      const level=floor*3.57, y=2.17+level;
      if(floor>0)box(0,level+.26,-d/2,w+.39,.18,d+.4,trim,'stone');
      for(let i=0;i<bays;i++){
        const j=i-(bays-1)/2, x=j*interval;
        if(floor===0&&j===door)entry(x,trim,near&&!portico&&!shop);
        else windowBay(x,y,timber?1.7:1.96,trim,timber,near,Math.abs(i+floor+door));
      }
      // The flanks of the house are visible while approaching, before its façade.
      for(const sign of [-1,1]) b.local(sign*w/2,level,-d/2,sign*half,()=>{
        for(const x of [-2.6,0,2.6]){
          box(x,2.18,.08,1.39,2,.2,trim,'stone');
          box(x,2.18,.19,1.16,1.77,.06,slate,'glass');
          box(x,2.56,.24,1.19,.075,.05,lime,'wood');
          box(x,2.17,.242,.06,1.78,.051,lime,'wood');
          box(x,1.13,.21,1.74,.11,.31,lime,'stone');
        }
      });
    }
    roof(w,h,d,hue,near);
    if(portico){
      for(const x of [-3.4,-1.47,1.47,3.4])column(x,1.38,.55,h-.9,.26);
      box(0,.28,1.06,7.71,.56,2.09,granite,'stone');
      for(let j=0;j<3;j++)box(0,.071+j*.143,2.94-.34*j,6.9,.16,.49,granite,'stone');
      box(0,h-.27,1.04,8.03,.47,2.18,lime,'stone');
      pediment(0,h+.045,1.03,8.28,1.83,color,2.1);
    }
  }

  // Hipped pier caps, forged panels and repoussé gate rosettes.
  function pier(x,tall=false) {
    const w=tall ? .78:.46, h=tall?2.69:1.92;
    box(x,h*.5,0,w,h,w,0xd7c19e,'plaster');
    for(const [dy,d,c] of [[.17,.34,granite],[h-.25,.11,lime],[h,.21,chalk]])
      box(x,dy,0,w+.13,d,w+.13,c,'stone');
    lathe(x,h+.22,0,w*.28,w*.86,.26,verdigris,4,'roof',pi/4);
    if(tall){
      ring(x,h+.43,0,.21,.19,iron,8,'metal');
      lathe(x,h+.79,0,.28,.17,.62,0xffdb94,6,'light');
      for(let i=0;i<6;i++)b.local(x,h,0,i*pi/3,()=>{
        beam(0,.47,.17,0,1.12,.28,.023,iron,'metal',5);
      });
      lathe(x,h+1.24,0,.062,.38,.32,iron,6,'metal');
      ball(x,h+1.47,0,.068,gold,'metal');
    }else ball(x,h+.46,0,.153,chalk);
  }
  function bars(x,w,gate=false,slope=1) {
    const n=Math.round(w/.21), top=gate?2.31:1.72;
    for(const y of [.41,top-.26,top-.06])box(x,y,0,w,.062,.086,iron,'metal');
    for(let j=0;j<n;j++){
      const dx=x+w*((j+.5)/n-.5);
      const h=top+(gate ? .28*((slope>0?j:n-1-j)+.5)/n:0);
      box(dx,(h+.32)/2,0,.039,h-.28,.039,ink,'metal');
      lathe(dx,h+.086,0,.001,.061,.169,j%2===1?iron:darkGold,4,'metal',pi/4);
    }
    if(gate){
      for(const s of [-1,1])box(x+s*w*.5,1.38,0,.11,2.32,.12,iron,'metal');
      for(const y of [.55,1.85])
        for(let j=-1;j<=1;j++)box(x+j*.47,y,0,.31,.31,.093,iron,'metal',0,0,pi/4);
      box(x,1.18,.05,.79,.79,.09,spruce,'metal',0,0,pi/4);
      lathe(x,1.18,.128,.239,.239,.06,gold,12,'metal',0,half);
      lathe(x,1.18,.166,.202,.202,.046,darkGold,12,'metal',0,half);
      ball(x,1.18,.2,.096,gold,'metal');
    }
  }
  function fence(side,start,end,plank=false,cap=true){
    const w=end-start, n=Math.ceil(w/(plank?2.15:3.24));
    frontage(side,(start+end)/2,.66,()=>{
      if(plank){
        const boards=Math.ceil(w/.221);
        for(let j=0;j<boards;j++)
          box((j+.5)*w/boards-w/2,.94,0,w/boards-.011,1.82,.102,
            [pine,0x996f4c,0x9c704a,0x906644][j%4],'wood');
        for(const y of [.27,1.57,1.85])box(0,y,.068,w,.11,.14,oak,'wood');
        for(let j=0;j<=n;j++)box(j*w/n-w/2,.956,.088,.17,1.9,.21,oak,'wood');
      }else{
        box(0,.19,0,w,.38,.45,granite,'stone');
        box(0,.375,0,w,.105,.52,sand,'stone');
        for(let j=0;j<n;j++){
          const u=j*w/n-w/2;
          if(j||cap)pier(u);
          bars(u+w/(2*n),w/n-.35);
        }
        if(cap)pier(w/2);
      }
    });
  }
  function gallery(){
    // The enlargements are condensed into three readable summer states.
    // https://www.tretyakovgallery.ru/about/history/zdanie-v-lavrushinskom-pereulke/
    const garden=year<1873, expanded=year>=1892;
    frontage(1,-9,6.8,()=>house(15.9,2,0xe4b476,verdigris,chalk,false,true,0,true));
    box(11.39,.015,-9,6.91,.069,3.91,sand,'stone');
    for(const s of [-1,1]){
      box(11.37,.072,-9+s*2.02,6.7,.145,.16,granite,'stone');
      for(let j=0;j<3;j++){
        const x=10.14+.73*j, z=-9+s*2.76;
        b.ell(x,.34,z,.58,.49,.62,0x586932);
        for(let d=-2;d<=2;d++)
          ball(x+d*.157,.63+.088*Math.cos(j+d),z+d*.129,.079,d%2?0xe88e52:0xefcc9c,'plain');
      }
    }
    frontage(1,-9,.66,()=>{
      for(const sign of [-1,1]){
        pier(2.23*sign,true);
        b.local(1.87*sign,0,0,garden?0:-sign*1.14,()=>{
          // Mirror the rising crest without reversing the normal of the gate.
          bars(-sign*.926,1.82,true,-sign);
          if(garden)box(-sign*.926,1.17,-.11,1.8,1.66,.12,oak,'wood');
        });
      }
    });
    fence(1,-35.75,-11.23,garden,false);
    fence(1,-6.77,-.66,false,false);
    pierAtEnd(-.66);
    if(!garden)pierAtEnd(-35.75);
    function pierAtEnd(z){frontage(1,z,.66,()=>pier(0));}
    if(garden){
      for(let row=0;row<4;row++){
        const z=-19.6-row*3.9;
        box(17.5,.051,z,11.4,.13,1.71,0x745239,'wood');
        for(let i=0;i<14;i++)b.ell(12.1+i*.791,.31,z,.46,.37,.74,i%3?0x718549:0x597236);
      }
    }else{
      // Tall exhibition bays set back in the garden, without the later
      // twentieth-century entrance front. Roof lanterns are conjectural.
      function hall(z,w,x,h,c){
        frontage(1,z,x-8,()=>{
          box(0,h/2,-5.8,w,h,11.6,c,'brick');
          for(const y of [.52,h-.44,h-.11])
            box(0,y,-5.8,w+.39,.25,11.98,lime,'stone');
          for(let j=0;j<4;j++){
            const dx=(w-.28)*((j+.5)/4-.5);
            windowBay(dx,h-.7-1.84,2.31,lime,false,false,j);
            arch(dx,h-1.32,.24,.99,.12,lime,9);
            box(dx,.97,.18,1.98,.58,.19,0x935945,'brick');
          }
          roof(w,h,11.6,slate,false);
          box(0,h+2.31,-5.8,w*.68,.97,2.78,0x8ba4a1,'glass');
          box(0,h+2.91,-5.8,w*.74,.17,3.12,slate,'metal');
          for(let i=-3;i<=3;i++)box(i*w*.11,h+2.35,-5.8,.077,.97,2.88,iron,'metal');
        });
      }
      hall(-23.14,12.2,17,6.9,0xb47f63);
      if(expanded)hall(-32.75,6.91,16.7,9.3,0xb77250);
    }
  }
  // A provision stall. A pretzel on a forged bracket supplies the trade sign
  // rather than a fabricated merchant's inscription.
  function market() {
    const stripe=year<1873?0x486664:year<1892?0x9d4135:0x375666;
    for(let j=0;j<19;j++){
      const x=(j-9)*.379,c=j%2?0xf4ddab:stripe;
      box(x,3.11,1.61,.38,.059,3.29,c,'fabric',0,.23);
      box(x,2.61,3.19,.38,.26,.056,c,'fabric');
      b.ell(x,2.49,3.19,.19,.099,.033,c,'fabric');
    }
    for(const s of [-1,1]){
      const x=s*3.44;
      ring(x,1.41,3.04,.051,2.83,oak,7,'wood');
      beam(x,3.43,0,x,2.62,3.18,.041,iron,'metal');
      beam(x,1.84,3.04,x,2.77,2.36,.058,pine,'wood');
    }
    box(0,2.65,3.048,7.12,.084,.084,oak,'wood');
    // Stalls leave the central stair clear.
    for(const s of [-1,1]){
      const x=s*2.23;
      for(const u of [-.77,.77])for(const z of [2.16,2.91])box(x+u,.41,z,.13,.82,.13,oak,'wood');
      box(x,.81,2.55,2.14,.13,1.12,pine,'wood');
      box(x,.22,2.55,1.62,.11,.086,oak,'wood');
      for(const u of [-1,1]){
        box(x+u*.77,.22,2.55,.083,.086,.81,pine,'wood');
        beam(x+u*.78,.29,2.94,x+u*.38,.761,2.94,.046,pine,'wood',5);
      }
      for(let i=0;i<3;i++){
        const dx=x+(i-1)*.68;
        for(const sz of [-1,1]){
          box(dx,.965,2.53+.47*sz,.65,.22,.063,0xab764c,'wood');
          box(dx+.291*sz,.97,2.53,.061,.22,.97,pine,'wood');
        }
        for(let j=0;j<4;j++)for(let k=0;k<3;k++){
          const colour=[0xcb5230,0xe6a638,0x9aa147,0x963a34,0xcd822d,0xe9b166][i+(s>0?3:0)];
          b.ell(dx+(k-1)*.166,1.055+.04*Math.cos(j+k),2.22+j*.203,.093,.098,.115,colour);
        }
      }
    }
    for(const [x,z,h] of [[4.5,2.16,1.19],[5.21,2.72,.8],[-4,2.52,.85],[-4.91,1.91,1.16]]){
      for(const sign of [-1,1])lathe(x,h*(.5+sign*.25),z,.362-sign*.031,.362+sign*.031,h/2,pine,12,'wood');
      for(const a of [.11,.34,.71,.89])ring(x,a*h,z,a<.2||a>.8 ? .363:.391,.062,iron,12,'metal');
      ring(x,h,z,.343,.05,oak,12,'wood');
    }
    for(const [x,z,y] of [[-5.71,2.44,0],[4.61,2.95,0],[-4,2.52,.875]]){
      // Wicker baskets resting on the ground or on the smaller cask.
      lathe(x,y+.21,z,.315,.219,.412,0xc3915b,12,'wood');
      for(let j=0;j<6;j++)
        ring(x,y+.036+.069*j,z,.244+.018*j,.031,j%2?0x98724d:0xdaaf70,12,'wood');
      arch(x,y+.391,z,.303,.031,pine,8,'wood');
      for(let j=-2;j<=2;j++)b.ell(x+j*.081,y+.391+.05*Math.cos(j),z,.077,.091,.17,0xc47c3d);
    }
    at(-5.51,3.86,.22,()=>{
      beam(0,0,0,0,0,2.97,.067,ink,'metal');
      beam(0,.84,0,0,0,2.24,.046,ink,'metal');
      ball(0,0,3.02,.105,gold,'metal');
      for(const z of [1.45,2.32])beam(0,0,z,0,-.47,z,.031,iron,'metal');
      b.local(0,-.97,1.87,-half,()=>{
        for(const side of [-1,1]){
          const hue=side===-1?0xeeb954:0xd49b41;
          arch(side*.26,.04,0,.282,.077,hue,9,'metal');
          beam(0,-.33,0,side*.46,.155,0,.071,hue,'metal');
          beam(0,.19,.028,side*.38,-.32,.024,.07,hue,'metal');
        }
        beam(-.39,-.32,0,.39,-.32,0,.071,gold,'metal');
      });
    });
  }
  // Retain the principal corners and approach when changing year, so even
  // with the player standing at the gate the two states can be compared.
  const late=year>=1892;
  for(const side of [-1,1]) {
    box(side*20,-.044,-30,24,.1,174,0xa69b7a,'plain');
    for(let i=0;i<7;i++){
      const z=34-21.4*i,h=[6,9,5.3,8,7.2,8.8,6.7][i];
      frontage(side,z,21,()=>{
        box(0,h/2,-5,18,h,10,i%2?0xdaaf89:0xc3aa92,'plaster');
        box(0,h,-5,18.5,.32,10.55,lime,'stone');
        for(const sign of [1,-1])
          box(0,h+1,-5+sign*2.76,18.8,.26,5.87,slate,'roof',0,sign*.347);
        box(4.48,h+1.76,-5,.79,3.87,.79,0x995d43,'brick');
        for(let j=-2;j<=2;j++)box(j*3.47,h-2.24,.11,1.38,2.3,.21,iron,'glass');
      });
    }
  }
  // On the return walk, a vaulted carriage entrance frames a second yard.
  // It is beyond the turn of the carriage path. The two flanks are distinct.
  box(0,-.025,51,17,.08,20,0xa19880,'stone');
  for(const sign of [-1,1]){
    b.local(sign*25,0,-108,0,()=>house(19.3,2,0xcc9d77,slate,lime,false,false));
    b.local(sign*11.48,0,45,pi,()=>house(16.64,sign>0?3:2,sign>0?0xcc9d77:0xafb6a1,
      sign>0?0x6b5246:slate,lime,false,true,-1));
  }
  b.local(0,0,45,pi,()=>{
    const cornice=7.54;
    for(const sign of [-1,1]){
      box(2.87*sign,cornice/2,-3,.76,cornice,6,lime,'stone');
      box(2.88*sign,.42,-2.947,.91,.84,6.32,granite,'stone');
      for(let j=0;j<7;j++)
        box(sign*2.86,.97+j*.35,.16,.79,.32,.38,sand,'stone');
    }
    for(let i=0;i<20;i++){
      const x=(i-9.5)*.25;
      const bottom=3+Math.sqrt(6.25-x*x);
      box(x,(bottom+cornice)/2,-3,.251,cornice-bottom,6,0xdfc395,'plaster');
    }
    arch(0,3,.18,2.56,.215,lime,19);
    box(0,5.56,.31,.46,.81,.27,chalk,'stone');
    box(0,cornice,-3,6.46,.29,6.57,lime,'stone');
    pediment(0,cornice+.18,-3,6.49,1.26,0xdfc395,6.2);
    box(0,6.19,-12,15,12.38,2,0xb28560,'brick');
    at(0,0,-11,()=>{
      for(const x of [-3,0,3])windowBay(x,10.14,1.94,lime,false,false,0);
      box(0,12.38,-1,15.5,.42,2.8,slate,'roof');
    });
    // A single pendant in the darkness of the carriage entrance.
    ring(0,5.04,-2,.031,1,iron,7,'metal');
    lathe(0,4.39,-2,.24,.139,.51,0xffdfa3,6,'light');
    lathe(0,4.72,-2,.055,.31,.183,iron,6,'metal');
    ring(0,4.12,-2,.185,.084,iron,6,'metal');
    box(0,6.57,.13,6.14,.17,.41,sand,'stone');
    for(let j=-6;j<=6;j++)box(j*.436,6.89,.19,.22,.31,.28,lime,'stone');
    for(let j=-9;j<=9;j++)box(j*.289,1.8,-5.1,.285,3.61,.18,oak,'wood');
    for(const y of [.32,3.26])box(0,y,-4.98,5,.24,.13,pine,'wood');
    box(0,1.85,-4.97,.14,3.69,.13,pine,'wood');
  });

  const western = [
    [36.1,2.68,15,2,0xc99271,slate,chalk,false,false,-1],
    [19.6,2.09,15,1,0xba8554,spruce,0x66968c,true,true,1],
    [-22,4.46,17,2,0x9fb7ab,verdigris,chalk,false,true,0,true],
    [-47.7,2.03,14,1,0xa26d43,0x764434,lime,true,true,-1],
    [-63.79,2.48,15.94,2,0xd2b278,slate,chalk,false,false,1],
    [-82.41,3.56,17,1,0x986843,spruce,0xf8e7c2,true,false,1],
  ];
  for(const [z,u,...profile] of western)frontage(-1,z,u,()=>house(...profile));
  frontage(-1,2,3.51,()=>{
    house(15,2,0xc47f60,slate,lime,false,true,0,false,true);
    market();
  });
  fence(-1,9.53,12,true);
  fence(-1,-13.48,-5.59,false);
  fence(-1,-40.54,-30.58,true);
  fence(-1,-55.69,-54.86,true);

  const eastern = [
    [36,3.88,16,2,0xb2bfae,0x576863,lime,false,false,0,true],
    [19.2,2.23,15.5,2,0xe3c395,0x75524a,lime,false,true,-1],
    [-44.28,2.31,15,1,0xab8059,spruce,0xc3d3be,true,true,1],
    [-61.32,3.91,17,2,0xe5b190,verdigris,chalk,false,true,0,true],
    [-82.72,4.41,18,1,0xc79772,slate,chalk,false,false,1],
  ];
  for(const [z,u,...profile] of eastern)frontage(1,z,u,()=>house(...profile));
  frontage(1,4.96,2.03,()=>{
    if(late){
      house(10.24,3,0xba7354,slate,lime,false,true,0);
      // An iron balcony on the taller house in the last summer.
      box(0,4.34,.84,4.77,.23,1.77,lime,'stone');
      for(const s of [-1,1]){
        beam(1.856*s,3.17,.071,1.856*s,4.22,1.36,.07,iron,'metal');
        for(let j=0;j<6;j++)box(2.23*s,4.92,.29+j*.251,.047,.954,.044,iron,'metal');
        box(2.23*s,5.39,.84,.095,.079,1.59,iron,'metal');
        box(2.23*s,4.91,1.56,.092,.98,.089,iron,'metal');
        ball(2.23*s,5.5,1.56,.093,darkGold,'metal');
      }
      box(0,5.39,1.56,4.52,.094,.093,iron,'metal');
      for(let i=-9;i<=9;i++){
        box(i*.221,4.91,1.56,.035,.94,.035,iron,'metal');
        if(i%2===0)box(i*.221,4.911,1.56,.168,.168,.057,iron,'metal',0,0,pi/4);
      }
    }else{
      house(10.24,1,0xcb9a60,verdigris,0x44715d,true,true,1);
      for(const x of [-3.1,-.29]){
        for(const sign of [-1,1])box(x+sign*.875,.23,.656,.18,.46,.42,oak,'wood');
        box(x,.474,.656,2.17,.096,.484,pine,'wood');
      }
    }
  });
  gallery();
  // Keep the church forecourt clear of the carriage turning loop at z=-83.
  box(0,-.023,-104,18,.071,31,0xa9a28e,'stone');
  b.ell(0,-2.16,-131,57,7.05,19,0x677c4f);
  at(0,0,-20,church);
}
