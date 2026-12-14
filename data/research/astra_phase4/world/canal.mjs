// A walkable study (U). The bend, sightlines, shops and changes in the
// skyline are staged. None of the house numbers is being reconstructed.
// Bridge motif: https://mostotrest-spb.ru/bridges/demidov (1834–35 design).
// Church motif: https://encspb.ru/object/2855713731?dv=2853952566&lc=en
const PI=Math.PI, TAU=2*PI;
const ink=0x29393a, brass=0xc09a56, granite=0x918882, graniteTop=0xb0a79d;
const trim=0xede4cd, shade=0xb6aa96, sill=0xd4ccba, walnut=0x56352b, eave=0x564d44;
const lead=0x495d60, copper=0x47746d, chimney=0x9a6353;
const near=-6, far=-32, head=-17, tilt=39*PI/180, tangent=Math.tan(tilt);
const crossing=(x)=>head+(x-near)*tangent;
const halfOpening=8/Math.cos(tilt);

// Coordinates are local to each façade: +z faces the pavement.
function canopy(b,x,z,width,colour,end=0.6) {
  const count=Math.round(width/.36)|1;
  for(let j=0;j<count;j++){
    const u=x-width/2+width*(j+.5)/count, tone=j%2===0?colour:0xdacca5;
    b.box(u,2.97,z+end,width/count+.003,.045,end*2.15,tone,'fabric',0,.36);
    b.box(u,2.88-.37*end,z+2*end,width/count+.003,.18,.04,tone,'fabric');
  }
  for(const s of [-1,1]){
    const u=x+s*(width/2-.1);
    b.beam(u,2.24,z,u,2.94-.37*end,z+end*2,.027,ink,'metal');
  }
  b.box(x,2.96-.37*end,z+2*end,width,.05,.05,walnut,'wood');
}

function booksellerSign(b,x){
  // Gilt open book, visible from either direction. This fictional emblem
  // does not identify a historical bookseller or place of publication.
  b.box(x,3.296,.946,.075,.086,1.936,ink,'metal');
  b.beam(x,3.817,0,x,3.336,1.632,.035,ink,'metal');
  for(const s of [-1,1])b.box(x,3.183,1.738+s*.174,.042,.259,.042,brass,'metal');
  b.cyl(x,2.673,1.738,.465,.465,.134,ink,24,'metal',0,0,PI/2);
  b.cyl(x,2.673,1.738,.428,.428,.143,brass,24,'metal',0,0,PI/2);
  b.cyl(x,2.673,1.738,.391,.391,.152,0x5e2c26,24,'plain',0,0,PI/2);
  for(const s of [-1,1]){
    b.box(x,2.641,1.738+s*.153,.162,.312,.294,brass,'metal',0,-s*.195);
    b.box(x,2.671,1.738+s*.138,.172,.299,.247,trim,'plain',0,-s*.195);
    for(const y of [2.609,2.665,2.718])b.box(x,y,1.738+s*.139,.18,.015,.152,walnut,'plain',0,-s*.195);
  }
  b.cyl(x,2.942,1.738,.051,.051,.166,brass,4,'metal',0,0,PI/2);
}

function stall(b,x,tone){
  b.box(x,.46,.43,2.27,.84,.68,walnut,'wood');
  for(let j=0;j<5;j++)b.box(x,.13+j*.16,.78,2.3,.14,.05,j%2?0x9b6846:0x845036,'wood');
  b.box(x,.89,.46,2.4,.09,.85,0xb07c4a,'wood');
  for(const s of [-1,1])b.box(x+s*1.05,.46,.818,.09,.81,.055,0xb48359,'wood');
  for(let k=-1;k<2;k++){
    const u=x+.73*k;
    b.box(u,.985,.5,.71,.15,.66,0xc6955f,'wood');
    b.box(u,1.066,.5,.64,.019,.56,walnut,'wood');
    const fruit=[0xb84c36,0xd0a340,0x8f9e41][k+1];
    for(let j=0;j<4;j++)for(let r=0;r<3;r++){
      b.ell(u-.23+j*.15,1.113+Math.sin(j*2+r)*.022,.33+r*.16,.079,.077,.079,fruit);
    }
    for(let j=0;j<3;j++)b.ell(u-.145+j*.146,1.214,.49,.078,.08,.078,fruit);
  }
  canopy(b,x,.08,2.95,tone,.82);
}

function portal(b,x){
  // Recessed carriage entrance with inset paneled doors and a fanlight.
  b.box(x,1.74,-.735,2.9,3.54,.33,0x302723,'wood');
  for(const sign of [-1,1]){
    const u=x+sign*.62;
    b.box(u,1.19,-.54,1.21,2.38,.075,walnut,'wood');
    for(let j=0;j<2;j++){
      b.box(u,.64+j*1.14,-.492,.98,.95,.06,0x886047,'wood');
      b.box(u,.64+j*1.14,-.454,.84,.78,.04,0x624330,'wood');
    }
    b.box(x+sign*.135,1.15,-.413,.074,.31,.061,brass,'metal');
    b.box(x+sign*1.34,1.19,-.22,.15,2.4,.59,sill,'stone');
    b.box(x+sign*1.44,1.19,.065,.28,2.4,.13,trim,'plaster');
    b.box(x+sign*1.44,2.33,.086,.43,.14,.22,shade,'stone');
    b.box(x+sign*1.44,.19,.072,.47,.38,.26,granite,'stone');
  }
  b.box(x,2.39,-.42,2.67,.13,.15,walnut,'wood');
  for(let j=0;j<13;j++){
    const a=(j+.5)*PI/13,c=Math.cos(a),s=Math.sin(a);
    b.box(x+1.435*c,2.36+1.435*s,.048,j===6?.49:.325,.348,.254,j===6?trim:sill,'stone',0,0,a);
    if(j%2)b.beam(x,2.38,-.475,x+1.208*c,2.38+1.208*s,-.475,.023,brass,'metal',5);
    b.box(x+1.237*c,2.36+1.237*s,-.24,.11,.326,.61,shade,'stone',0,0,a);
  }
}

function sash(b,x,y,row,index,rich,detail){
  // A dark reveal, double wooden sash and offset sill. Sky-facing top panes
  // are a different tint from the rooms behind the lower panes.
  const tone=[0x5e787e,0x374c53,0x3e535b,0x6d7770,0x495c62,0x293e4a][index%6];
  const lit=index%11===2;
  const h=row===1?2.32:2.04;
  b.box(x,y,.045,1.48,h+.16,.16,0x61574f,'plain');
  b.box(x,y,.139,1.30,h,.047,lit?0xf2cb84:tone,lit?'light':'glass');
  b.box(x,y-h/2-.105,.178,1.83,.145,.38,sill,'stone');
  if(!detail){
    b.box(x,y,.184,.073,h,.062,0x54453a,'wood');
    b.box(x,y+h*.205,.187,1.38,.081,.067,0x54453a,'wood');
    b.box(x,y+h/2+.124,.131,1.765,.124,.279,sill,'stone');
    return;
  }
  const wood=index%7===0?0x90745a:0xdcd7c2;
  b.box(x,y,.184,.057,h,.052,wood,'wood');
  b.box(x,y+h*.205,.187,1.38,.067,.057,wood,'wood');
  if(!lit)b.box(x,y+h*.375,.167,1.31,h*.24,.018,0x78939a,'glass');
  for(const s of [-1,1]){
    b.box(x+s*.798,y,.105,.17,h+.32,.2,trim,'plaster');
    if(rich)b.box(x+s*.692,y,.157,.048,h+.03,.05,wood,'wood');
  }
  b.box(x,y+h/2+.137,.111,1.75,.245,.219,trim,'plaster');
  if(!rich)return;
  b.box(x,y+h/2+.303,.177,2.00,.115,.355,sill,'stone');
  b.box(x,y+h/2+.383,.187,2.11,.06,.38,trim,'stone');
  if(row===1){
    for(const s of [-1,1]){
      b.box(x+s*.77,y-h/2-.28,.13,.19,.2,.22,shade,'stone');
      b.box(x+s*.51,y+h/2+.549,.154,1.104,.08,.295,trim,'plaster',0,0,-s*.298);
    }
  }
}

function balcony(b,x,width){
  const y=4.32;
  b.box(x,y,.585,width,.21,1.23,sill,'stone');
  for(const s of [-1,1]){
    const u=x+s*(width/2-.28);
    b.beam(u,y-.7,.14,u,y-.116,.92,.093,ink,'metal',6);
    for(const h of [.2,1.08])b.box(u+s*.184,y+h,.63,.054,.057,1.08,ink,'metal');
    b.box(u+s*.184,y+.62,.65,.035,.91,.032,ink,'metal');
  }
  for(const h of [.18,.95,1.077])b.box(x,y+h,1.182,width,.049,.054,ink,'metal');
  const count=Math.ceil(width/.32);
  for(let j=0;j<=count;j++){
    const u=x+(j/count-.5)*(width-.155);
    b.box(u,y+.605,1.18,.032,.95,.032,ink,'metal');
    if(j%2===0)b.box(u,y+.56,1.18,.123,.123,.075,brass,'metal',0,0,PI/4);
  }
}

function shop(b,x,seed,detail){
  const frame=[0x324b45,0x774033,0x4d392c,0x26444a][seed%4];
  b.box(x,1.88,.115,2.44,3.22,.24,frame,'wood');
  b.box(x,1.94,.26,2.13,2.57,.061,0x453d32,'glass');
  b.box(x,3.59,.145,2.73,.5,.226,frame,'wood');
  if(!detail){
    b.box(x,2.561,.297,2.16,.102,.077,frame,'wood');
    b.box(x,1.927,.297,.111,2.59,.077,frame,'wood');
    b.box(x,.589,.297,2.34,.166,.118,sill,'stone');
    return;
  }
  b.box(x,3.59,.268,2.48,.346,.026,brass,'metal');
  b.box(x,3.59,.291,2.41,.298,.024,frame,'wood');
  // Painted lozenges rather than invented lettering or shop names.
  for(let j=-1;j<=1;j++)b.box(x+j*.358,3.585,.322,.114,.114,.026,brass,'metal',0,0,PI/4);
  b.box(x,1.93,.299,2.08,.067,.067,frame,'wood');
  b.box(x,2.74,.299,2.08,.067,.067,frame,'wood');
  for(const s of [-1,1])b.box(x+s*.373,1.94,.299,.058,2.6,.069,frame,'wood');
  b.box(x,.63,.302,2.29,.12,.23,0x866046,'wood');
  if(seed%3===0){
    for(let i=-2;i<=2;i++){
      const u=x+i*.329;
      b.box(u,.969,.316,.26,.54,.06,i%2===0?0xa77a44:0x85503e,'wood');
      b.box(u,.967,.353,.184,.167,.027,sill);
    }
  }else if(seed%3===1){
    b.box(x,2.98,.302,2.1,.38,.018,0xeec88d,'light');
    for(let i=0;i<5;i++){
      const u=x-.734+i*.369,glass=i%3?0x32564a:0x84542e;
      b.cyl(u,.885,.333,.08,.085,.399,glass,6);
      b.cyl(u,1.123,.333,.041,.079,.085,glass,6);
      b.cyl(u,1.216,.333,.033,.041,.113,glass,6);
      b.box(u,.877,.401,.106,.146,.024,sill);
    }
  }else{
    for(let i=-4;i<=4;i++){
      const h=.327+.084*((i+5)%3);
      b.box(x+.181*i,.692+h/2,.326,.175,h,.064,[0x6e3124,0x454f3c,0xae834e,0xbd7860][(i+4)%4],'wood');
      b.box(x+.181*i,.573+h,.377,.166,.052,.036,brass);
    }
    b.box(x,1.297,.31,1.848,.083,.122,walnut,'wood');
    for(let i=0;i<6;i++){
      b.box(x+.588-i*.228,1.507,.31,.162,.336,.105,i%2?0xa57945:0x6f4a32,'wood',0,0,.398);
    }
  }
}

function tenement(b,width,seed,colour,floors,stately,detail,market,year){
  const count=Math.max(3,Math.round(width/3.37)),pitch=width/count;
  const door=Math.floor(count/2),doorX=(door+.5)*pitch-width/2;
  const h=4.44+(floors-1)*3.75,brick=year>=1890&&seed%4===1,roof=seed%3?lead:copper;
  const body=brick?0xad7257:colour;
  const surface=brick?'brick':'plaster';
  b.box(0,h/2,-7.23,width,h,13.22,body,surface);
  b.box(0,(h+4.06)/2,-.28,width,h-4.06,.56,body,surface);
  // Two wings leave an actual recess for the entrance.
  for(const sign of [-1,1]){
    const w=width/2-sign*doorX-1.325;
    const u=(width-w)*sign/2;
    b.box(u,2.04,-.29,w,4.1,.674,shade,'stone');
    b.box(u,.227,.056,w,.45,.195,granite,'stone');
    if(detail)for(let j=0;j<8;j++){
      b.box(u,.685+j*.434,.073,w,.414,.065,seed%2===0?sill:0xcac3af,'stone');
    }
    const x=sign*(width/2-.27);
    b.box(x,(h+4.1)/2,.04,.45,h-4.1,.18,sill,'plaster');
    if(detail)for(let j=0;j<9;j++){
      b.box(x,.27+j*.432,.161,j%2?.47:.68,.404,.178,sill,'stone');
    }
    if(sign===1||stately){
      b.cyl(x,h/2,.35,.078,.078,h,seed%2?0x4d6159:0x735c47,8,'metal');
      for(let j=1;j<h;j+=3)b.cyl(x,j,.35,.102,.102,.065,ink,8,'metal');
      b.beam(x,.43,.35,x,.22,.653,.089,0x594e43,'metal');
    }
  }
  if(detail)portal(b,doorX);
  else b.box(doorX,1.92,-.225,2.65,3.89,.23,walnut,'wood');
  for(const [y,d,w,c] of [[4,.157,.25,shade],[4.21,.192,.51,sill],[4.369,.091,.65,trim],[h-.175,.21,.31,shade],
      [h,.136,.52,sill],[h+.162,.192,.82,trim],[h+.286,.073,1,eave]]){
    b.box(0,y,w/2-.038,width,d,w,c,'plaster');
  }
  if(stately){
    b.box(0,8.096,.09,width,.179,.22,sill,'plaster');
    if(detail)for(let i=0;i<width/.55;i++){
      b.box(i*.55-width/2+.206,h-.286,.17,.24,.289,.305,trim,'plaster');
    }
  }
  for(let j=0;j<count;j++){
    const x=(j+.5)*pitch-width/2;
    const index=seed*37+j;
    if(j!==door)shop(b,x,index,detail);
    if(detail&&j!==door){
      if(market&&j===count-2)stall(b,x,seed%2?0x8b4031:0x41675e);
      else if((j+seed)%3===0||market){
        const fabric=seed%3?[0x785632,0x8a4032,0x81393b]:[0x345749,0x41675e,0x284664];
        canopy(b,x,.24,Math.min(3.12,pitch-.22),fabric[year<1876?0:year<1890?1:2]);
      }
    }
    for(let row=1;row<floors;row++){
      const y=6.15+(row-1)*3.75;
      sash(b,x,y,row,index+row*7,detail&&(row<3||stately),detail);
      if(stately&&detail&&j!==count-1){
        const mid=x+pitch*.5;
        b.box(mid,y+.104,.111,.33,3.46,.212,sill,'plaster');
        for(const [v,w] of [[-1.465,.428],[1.716,.494]])b.box(mid,y+v,.157,w,.166,.301,trim,'plaster');
      }
    }
  }
  if(market)booksellerSign(b,doorX-pitch/2);
  if(stately||year>=1890&&detail)balcony(b,doorX,stately&&count>4?pitch*2+1.9:2.4);
  if(seed%3===1&&detail)balcony(b,doorX+pitch,2.32);
  // Folded metal pitches, skylights, chimney caps and projecting eaves.
  b.box(0,h+1.39,-6.92,width,2.42,12.34,roof,'roof');
  b.box(0,h+1.912,-2.98,width+.09,.146,8.955,roof,'roof',0,.377);
  b.box(0,h+1.912,-11.0,width+.09,.146,8.784,roof,'roof',0,-.37);
  b.box(0,h+3.529,-7.06,width+.13,.203,.339,roof,'roof');
  for(const s of [-1,1]){
    const u=s*(width*.362);
    b.box(u,h+3.30,-5.4,.907,2.63,.79,chimney,'brick');
    b.box(u,h+4.495,-5.4,1.06,.234,.984,eave,'stone');
    b.box(u,h+4.72,-5.4,.78,.405,.675,0x865648,'brick');
    b.box(u,h+4.98,-5.4,.949,.15,.87,0x695349,'stone');
  }
  if(detail||stately) for(let j=1;j<count;j+=2){
    const x=(j+.5)*pitch-width/2;
    b.box(x,h+1.669,-2.607,1.508,1.308,2.33,roof,'roof');
    b.box(x,h+1.693,-1.426,.935,.84,.084,0x27383d,'glass');
    b.box(x,h+1.66,-1.369,.061,.889,.038,sill,'wood');
    b.box(x,h+2.291,-2.301,1.684,.125,2.206,lead,'roof',0,.09);
  }
}

export function facadeRuns(year){
  const blocks=[
    // Elevation is relative to the canal. These are design bays, not plots.
    {x:8,rot:-PI/2,edges:[-94,-74,-56,-35,-23],colours:[0xd6b683,0xb3bda9,0xdfc691,0xbd9c88],levels:[3,4,3,3]},
    {x:8,rot:-PI/2,edges:[-11,9,30,54],colours:[0xe0bb80,0xb7c9bf,0xdbca9b],levels:[3,4,3]},
    {x:-38,rot:PI/2,edges:[-116,-94,-72,-49,-28,-7,13,36,58],
      colours:[0xb6bb9f,0xd6b683,0xc5a08a,0xbdc6ba,0xe4c997,0xcbac95,0xb3bea8,0xd4b887],levels:[3,4,3,5,4,3,4,3]}
  ];
  let seed=0;
  for(const block of blocks){
    block.heights=[];
    for(let j=0;j<block.levels.length;j++,seed++){
      const raised=(year>=1876&&[2,8,12].includes(seed))||(year>=1890&&[4,5,10,13].includes(seed));
      if(raised)block.levels[j]++;
      block.heights.push(4.44+(block.levels[j]-1)*3.75);
      if(year>=1890&&seed%4===1)block.colours[j]=0xad7257;
    }
  }
  return blocks;
}

function streets(b,year){
  let seed=0;
  for(const {x,rot,edges,colours,levels} of facadeRuns(year)){
    for(let j=0;j<colours.length;j++){
      const z=(edges[j]+edges[j+1])/2;
      const width=edges[j+1]-edges[j]-.036;
      const floors=levels[j];
      const detail=x===8?z>-80&&z<33:z>-56&&z<24;
      b.local(x,0,z,rot,()=>tenement(b,width,seed,colours[j],floors,seed%3===1,detail,seed===4||seed===2,year));
      seed++;
    }
  }
  if(year>=1890){
    // Late-period roof embellishment in the study, without a real address.
    b.local(10.323,14.19,-25.387,0,()=>{
      b.cyl(0,0,0,2.177,2.34,.41,trim,8,'stone',PI/8);
      b.cyl(0,1.35,0,2.057,2.091,2.54,0xbd9c88,8,'plaster',PI/8);
      for(let i=0;i<8;i++)b.local(0,0,0,i*PI/4,()=>{
        b.box(0,1.41,1.953,.967,1.535,.117,walnut,'wood');
        b.box(0,1.41,2.017,.827,1.382,.058,0x44515a,'glass');
        b.box(0,1.41,2.071,.059,1.448,.067,sill,'wood');
        b.box(0,1.639,2.071,.915,.065,.067,sill,'wood');
        b.box(.74,1.418,1.947,.164,2.439,.217,trim,'plaster');
      });
      b.cyl(0,2.69,0,2.292,2.174,.354,trim,8,'stone',PI/8);
      b.cyl(0,3.279,0,1.756,2.38,.836,lead,8,'roof',PI/8);
      b.cyl(0,4.762,0,.969,1.758,2.129,lead,8,'roof',PI/8);
      b.cyl(0,5.909,0,1.079,1.119,.185,copper,8,'metal',PI/8);
      b.cyl(0,6.476,0,.152,1.129,.965,lead,8,'roof',PI/8);
      b.ell(0,7.047,0,.178,.194,.178,brass,'metal');
      b.cyl(0,7.525,0,.009,.063,.882,ink,8,'metal');
    });
  }
  // A side street recedes beyond the bridge landing. Close its exposed gables.
  b.box(24,-.075,-17,32,.14,12,0x938f88,'stone');
  b.local(35,0,-17,-PI/2,()=>tenement(b,26,23,0xc4c3a9,4,false,true,false,year));
  for(const s of [-1,1]){
    b.box(28.5,6.079,-17+s*11.283,13.73,12.2,10.51,0xb6af97,'plaster');
    b.box(28.5,12.304,-17+s*11.283,13.9,.428,10.834,sill,'stone');
    b.box(28.5,13.218,-17+s*11.37,13.9,.183,11.473,lead,'roof',0,-s*.134);
    b.local(28.5,0,-17+s*5.966,s===1?PI:0,()=>{
      for(let j=-1;j<=1;j++){
        for(let k=1;k<3;k++)sash(b,j*3.8,6.15+(k-1)*3.75,k,31+j+k,false,true);
        shop(b,j*3.8,j+39,true);
      }
      b.box(0,4.307,.089,13.88,.34,.414,sill,'stone');
      canopy(b,0,.25,5.96,s===1?0x79603a:0x704b38);
    });
    b.local(15,0,-17+s*5.99,s===1?PI:0,()=>{
      const h=s===1&&year>=1890?15.69:11.94;
      b.box(0,h/2,-.205,14,h,.401,s===1?0xe0bb80:0xbd9c88,'plaster');
      for(const y of [.2,4.2,h])b.box(0,y,.19,14,.305,.495,sill,'stone');
      for(let j=-1;j<=1;j++){
        for(let k=1;k<=Math.round((h-4.44)/3.75);k++)sash(b,j*3.8,6.15+(k-1)*3.75,k,42+j+k,false,true);
        shop(b,j*3.8,j+21,true);
        if(j===0)canopy(b,0,.236,3.126,s===1?0x36766a:0x90574c);
      }
    });
  }
}

function quays(b){
  for(const bank of [near,far]){
    const dir=bank===near?1:-1;
    const x=bank+dir*.21;
    b.box(bank+dir*.38,-1.33,-26,.75,2.626,176,granite,'stone');
    b.box(bank,-1.58,-26,.132,.7,176,0x534e4b,'stone');
    b.box(bank,-1.158,-26,.086,.174,176,0x726a5e,'stone');
    b.box(bank,-.306,-26,.117,.116,176,0x76675e,'stone');
    const centre=crossing(bank);
    for(const [start,end] of [[-114,centre-halfOpening],[centre+halfOpening,62]]){
      const mid=(start+end)/2,len=end-start;
      b.box(x,-.074,mid,.82,.265,len,graniteTop,'stone');
      for(const h of [.18,.914,1.01])b.box(x,h,mid,.068,.054,len,ink,'metal');
      b.box(x,1.052,mid,.098,.056,len,0x584033,'wood');
      const bays=Math.ceil(len/5.62);
      for(let j=0;j<bays;j++){
        const a=start+len*j/bays,span=len/bays;
        const n=bank===far||Math.abs(a)>67?14:24;
        for(let k=1;k<n;k++){
          const z=a+k/n*span;
          b.box(x,.545,z,.035,.778,.036,ink,'metal');
          if(!(k%4)&&n===24)b.box(x,.63,z,.068,.1,.068,ink,'metal');
        }
        if(j>0){
          b.box(x,.434,a,.37,.84,.37,granite,'stone');
          b.box(x,.15,a,.465,.19,.465,graniteTop,'stone');
          b.box(x,.889,a,.448,.174,.448,graniteTop,'stone');
          b.box(x,1.004,a,.311,.079,.311,granite,'stone');
        }
      }
    }
  }
}

function bridgeLight(b,x){
  b.box(x,.37,0,.651,.74,.65,granite,'stone');
  b.box(x,.762,0,.73,.14,.73,graniteTop,'stone');
  b.cyl(x,.955,0,.234,.308,.245,ink,8,'metal');
  b.cyl(x,1.343,0,.165,.21,.55,ink,8,'metal');
  b.cyl(x,2.511,0,.074,.123,1.9,ink,10,'metal');
  b.cyl(x,3.461,0,.277,.093,.19,ink,10,'metal');
  for(const [y,r] of [[1.081,.224],[1.522,.191],[1.64,.167],[3.282,.127],[3.56,.292]]){
    b.cyl(x,y,0,r,r,.057,brass,12,'metal');
  }
  b.cyl(x,3.936,0,.355,.255,.69,0xffd38b,6,'light');
  for(let j=0;j<6;j++){
    const c=Math.cos(j*PI/3),s=Math.sin(j*PI/3);
    b.beam(x+s*.255,3.566,c*.255,x+s*.365,4.321,c*.365,.022,ink,'metal',5);
  }
  b.cyl(x,4.312,0,.413,.387,.081,ink,6,'metal');
  b.cyl(x,4.471,0,.116,.399,.26,ink,6,'metal');
  b.cyl(x,4.593,0,.143,.152,.07,brass,8,'metal');
  b.cyl(x,4.767,0,.01,.095,.318,ink,8,'metal');
}

function bridge(b){
  // 51° between crossing and embankment, 16 m clear span across the deck.
  // Translate successive strips along the deck so their ends meet both quays.
  const length=(near-far)/Math.cos(tilt), width=16;
  b.local(-19,0,crossing(-19),-tilt,()=>{
    for(let i=0;i<64;i++){
      const v=(i+.5)*width/64-width/2;
      const side=Math.abs(v)>6.25;
      b.box(v*tangent,side?-.094:-.135,v,length+.418,.27,width/64,
        side?(i%2?0xb49a7a:0xb7a384):0x928576,side?'wood':'cobble');
    }
    for(const s of [-1,1]){
      const v=s*width/2;
      b.local(v*tangent,0,v,0,()=>{
        const deep=0x1f3332,green=0x396158;
        const arch=u=>-.35-.98*(u*2/length)**2;
        b.box(0,-.119,0,length,.28,.176,green,'metal');
        b.box(0,.023,0,length,.086,.237,deep,'metal');
        const n=32,dx=length/n;
        for(let j=0;j<n;j++){
          const a=j*dx-length/2,c=a+dx/2,u=a+dx;
          const h=-arch(c);
          b.box(c,-.5*h-.061,0,dx+.002,h-.12,.143,deep,'metal');
          b.box(c,-.5*h-.127,s*.089,.086,h-.165,.085,green,'metal');
          b.beam(a,arch(a),s*.05,u,arch(u),s*.05,.088,green,'metal',6);
          b.box(c,-.132,s*.104,.059,.059,.058,brass,'metal');
        }
        for(const y of [.154,1.029,1.128]){
          b.box(0,y,0,length,.055,.076,ink,'metal');
        }
        b.box(0,1.17,0,length,.041,.102,brass,'metal');
        const count=22,step=length/count;
        for(let j=0;j<count;j++){
          const x=(j+.5)*step-length/2;
          b.box(x-step/2,.59,0,.068,1.15,.072,ink,'metal');
          for(let k=-4;k<=4;k++){
            const a=k*.276,H=.731-Math.abs(k)*.011;
            b.box(x+.52*H*Math.sin(a),.247+.52*H*Math.cos(a),0,.046,H,.05,ink,'metal',0,0,-a);
            if(k%2===0)b.box(x+H*Math.sin(a),.247+H*Math.cos(a),0,.077,.126,.06,k===0?brass:ink,'metal',0,0,-a);
          }
          b.cyl(x,.254,0,.134,.134,.099,brass,10,'metal',0,PI/2);
          b.cyl(x,.254,0,.079,.079,.111,ink,10,'metal',0,PI/2);
        }
        for(const end of [-1,1])bridgeLight(b,end*length/2);
      });
    }
  });
}

function cargo(b){
  // A small moored cargo lighter. Planked gunwales, ribs, timber and casks.
  b.local(-27.8,-1.5,-3,0,()=>{
    b.box(0,.099,0,1.66,.409,10.34,walnut,'wood');
    b.box(0,.339,0,1.974,.1,10.717,0xa88464,'wood');
    for(const s of [-1,1]){
      for(let j=0;j<5;j++){
        const h=.135+j*.165,w=1.075+.0475*j;
        b.box(s*w,h,0,.106,.183,8.958,j===4?0x3d554a:0x6a4531,'wood',0,0,-s*.255);
        for(const t of [-1,1])b.box(s*(w-.235),h,t*5.003,.107,.183,1.265,0x6a4634,'wood',-s*t*.388,0,-s*.25);
        b.box(0,h,s*5.562,2*w-1,.169,.123,0x543926,'wood');
      }
      for(let j=-4;j<=4;j++)b.box(s*1.077,.587,j,.094,.503,.143,0x694830,'wood',0,0,-s*.273);
      b.box(s*1.301,.941,0,.17,.102,9.163,0xc09467,'wood');
      b.box(0,.826,s*4.955,1.705,.135,1.015,0xb38c62,'wood');
      b.box(0,1.018,s*5.31,.234,.65,.265,walnut,'wood');
      b.beam(0,1.194,s*5.31,-4.155,1.563,s*7.51,.034,0x816744,'wood');
    }
    for(let i=-1;i<=1;i++)for(let j=0;j<3;j++){
      const x=i*.595,z=j*.67+1.01;
      b.cyl(x,.591,z,.301,.255,.393,0xbe8b55,10,'wood');
      b.cyl(x,.967,z,.255,.301,.359,0xbe8958,10,'wood');
      for(const [h,r] of [[.52,.277],[.772,.313],[1.06,.278]]){
        b.cyl(x,h,z,r,r,.052,ink,10,'metal');
      }
    }
    for(let j=0;j<4;j++)for(let i=-2;i<3;i++){
      b.box(i*.351,.463+j*.126,-1.918,.337,.12,4.4-.15*((i+j)%3),i%2?0xb38959:0xb4976b,'wood');
    }
    for(let j=0;j<3;j++){
      b.box(.154,1.14+j*.465,-1.715,1.051,.444,.749,0xae7b4c,'wood');
      b.box(.154,1.311+j*.465,-1.715,1.081,.075,.773,0xdeaa6d,'wood');
      for(const x of [-.203,.547])b.box(x,1.14+j*.465,-1.715,.057,.48,.785,0x734128,'wood');
    }
  });
}

export function buildCanal(b,year){
  streets(b,year);
  quays(b);
  bridge(b);
  cargo(b);
  church(b);
  backdrop(b,year);
}

const churchWall=0xcfd8be, churchTrim=0xfff2d4, gilt=0xe3b951;
const cupola=0x356e61, patina=0x3e7c70, recess=0x27372e;

function cross(b,x,y,z,h){
  b.ell(x,y,z,h*.115,h*.12,h*.115,gilt,'metal');
  b.box(x,y+h*.5,z,h*.044,h,h*.044,gilt,'metal');
  for(const [v,w,a] of [[.79,.271,0],[.584,.632,0],[.247,.36,-.36]]){
    b.box(x,y+h*v,z,w*h,.044*h,.044*h,gilt,'metal',0,0,a);
  }
}

function dome(b,x,y,z,r){
  // An octagonal drum carries a ribbed, bell-shaped cupola and lantern.
  b.local(x,y,z,0,()=>{
    const ring=(h,t,rt,rb,c,m='plaster',n=16)=>
      b.cyl(0,r*h,0,rt*r,rb*r,t*r,c,n,m,PI/n);
    ring(.081,.246,1.114,1.192,churchTrim);
    ring(.823,1.346,.963,.963,churchWall);
    for(let j=0;j<16;j++){
      const a=j*PI/8;
      b.local(0,0,0,a,()=>{
        if(j%2===0){
          b.box(0,r*.794,r*.948,r*.269,r*.84,r*.038,recess);
          b.cyl(0,r*1.208,r*.944,r*.135,r*.135,r*.045,recess,10,'plain',0,PI/2);
          b.box(0,r*.846,r*.979,r*.027,r*1.01,r*.031,sill);
          b.box(0,r*.89,r*.982,r*.28,r*.029,r*.03,sill);
          b.box(0,r*.36,r*.994,r*.36,r*.059,r*.118,churchTrim,'stone');
        }else{
          b.cyl(0,r*.841,r*.949,.056*r,.079*r,r*1.212,churchTrim,8,'plaster');
          b.box(0,1.385*r,.961*r,.191*r,.116*r,.17*r,churchTrim,'plaster');
        }
      });
    }
    ring(1.455,.154,1.027,.993,churchTrim);
    ring(1.584,.103,1.114,1.042,churchTrim);
    ring(1.654,.054,1.114,1.114,ink,'roof');
    const contour=[[1.681,1.118],[1.806,1.018],[2.108,.96],[2.359,.801],
      [2.583,.545],[2.692,.302],[2.743,.238]];
    for(let k=1;k<contour.length;k++){
      const [a,ra]=contour[k-1],[u,ru]=contour[k];
      ring((a+u)/2,u-a,ru,ra,k<3?cupola:patina,'roof',24);
      for(let j=0;j<12;j++){
        const c=Math.cos(j*PI/6),s=Math.sin(j*PI/6);
        b.beam(r*ra*c,r*a,r*ra*s,r*ru*c,r*u,r*ru*s,.016*r,0x659486,'metal',5);
      }
    }
    ring(2.768,.141,.234,.278,churchTrim);
    ring(2.972,.352,.188,.191,recess);
    for(let j=0;j<6;j++){
      const a=j*PI/3;
      b.cyl(r*.186*Math.cos(a),r*2.976,r*.186*Math.sin(a),.026*r,.03*r,.36*r,churchTrim,6,'plaster');
    }
    ring(3.166,.096,.232,.211,gilt,'metal');
    ring(3.274,.149,.272,.185,cupola,'roof');
    ring(3.427,.166,.159,.273,patina,'roof');
    ring(3.556,.096,.037,.164,gilt,'metal');
    cross(b,0,3.616*r,0,r*.552);
  });
}

function belfry(b,x,z){
  b.local(x,0,z,0,()=>{
    // Open arcades and a bell in each tier of the freestanding tower.
    b.box(0,5.763,0,7.942,11.541,8.53,churchWall,'plaster');
    for(const [base,w,h] of [[0,4.26,11.73],[11.73,3.776,8.275],[20.005,3.033,6.624]]){
      for(let j=0;j<4;j++){
        b.local(0,base,0,j*PI/2,()=>{
          b.box(w*.687,h/2,w*.691,w*.566,h,w*.572,churchWall,'plaster');
          b.box(0,h*.841,w*.717,w*1.33,h*.315,w*.437,churchWall,'plaster');
          for(const side of [-1,1]){
            const u=side*w*.586;
            b.cyl(u,h*.49,w*.951,w*.08,w*.095,h*.866,churchTrim,8,'plaster');
            b.box(u,h*.861,w*.973,w*.241,w*.259,w*.278,churchTrim,'plaster');
          }
          if(base===0){
            b.box(0,h*.334,w*.98,w*.939,h*.643,.425,walnut,'wood');
            b.cyl(0,h*.647,w*.999,w*.475,w*.475,.357,recess,12,'plain',0,PI/2);
            for(let k=0;k<9;k++){
              const a=(k+.5)*PI/9;
              b.box(w*.542*Math.cos(a),h*.649+w*.542*Math.sin(a),w*1.049,.665,.844,.526,churchTrim,'plaster',0,0,a);
            }
          }
        });
      }
      b.box(0,base+.32,0,w*2.27,.611,w*2.27,churchTrim,'plaster');
      b.box(0,base+h-.747,0,w*2.07,.355,w*2.07,churchTrim,'plaster');
      b.box(0,base+h-.258,0,w*2.252,.441,w*2.252,churchTrim,'plaster');
      b.box(0,base+h,0,w*2.326,.194,w*2.326,patina,'roof');
      if(base>0){
        b.cyl(0,base+h*.468,0,w*.189,w*.316,w*.37,0x674f38,12,'metal');
        b.cyl(0,base+h*.265,0,w*.303,w*.396,w*.121,0x755c42,12,'metal');
        b.box(0,base+h*.674,0,.234,w*.305,.235,ink,'metal');
        b.box(0,base+h*.732,0,w*1.489,.459,.408,walnut,'wood');
      }
    }
    for(const [y,h,rt,rb,c] of [[27.35,1.33,2.267,3.431,cupola],[28.84,1.67,2.117,2.259,patina],
        [30.29,1.258,1.277,2.111,patina],[31.321,.856,.43,1.306,cupola],
        [31.89,.37,.582,.794,gilt],[34.59,5.173,.06,.552,cupola]]){
      b.cyl(0,y,0,rt,rb,h,c,12,'metal');
    }
    cross(b,0,37.229,0,2.181);
  });
}

function church(b){
  // A deliberately composed distant landmark, not a claim of visibility
  // from a particular historical address on the canal.
  b.box(-4,-1.024,-116,101,2.041,64,0xa59d8b,'stone');
  b.box(-19,-.208,-84.032,26,.446,.48,granite,'stone');
  b.local(-6.83,0,-103,.036,()=>{
    b.box(0,8.56,0,25.34,17.178,26.88,churchWall,'plaster');
    b.box(0,17.249,0,26.81,.717,27.64,churchTrim,'plaster');
    b.box(0,17.754,0,27.21,.298,28.08,patina,'roof');
    b.box(0,18.881,0,23.67,2.039,23,cupola,'roof');
    b.cyl(0,19.66,0,9.58,13.68,2.42,cupola,8,'roof',PI/8);
    for(const s of [-1,1])for(const t of [-1,1]){
      dome(b,s*9.08,17.78,t*9.04,3.235);
    }
    dome(b,0,20.465,0,6.426);
    for(const a of [0,PI/2,-PI/2]){
      const w=a===0?13.44:12.67;
      b.local(0,0,0,a,()=>{
        for(let j=-3;j<=3;j++){
          const x=j*3.596;
          for(const h of [5.159,12.477]){
            b.box(x,h,w,1.87,4.553,.211,recess);
            b.cyl(x,h+2.275,w,.928,.928,.211,recess,10,'plain',0,PI/2);
            b.box(x,h,w+.154,.11,4.635,.139,churchTrim,'wood');
            for(let k=-1;k<=1;k++)b.box(x,h+k*1.328,w+.154,1.876,.123,.125,sill,'wood');
            b.box(x,h-2.346,w+.2,2.467,.321,.621,churchTrim,'plaster');
          }
          for(const side of [-1,1])b.box(x+side*1.546,8.815,w+.105,.323,15.432,.401,churchTrim,'plaster');
        }
        for(const y of [.526,8.982,16.375])b.box(0,y,w+.147,25.393,.48,.578,churchTrim,'plaster');
      });
    }
  });
  belfry(b,4.086,-86.43);
  for(let i=0;i<6;i++){
    b.box(4.086,.522-i*.101,-82.413+i*.391,7.321+i*.236,.123,.409,graniteTop,'stone');
  }
  // Pair of carved doors and fanlight below the tower.
  for(const s of [-1,1]){
    const x=4.086+s*.972;
    b.box(x,3.922,-81.999,1.877,6.621,.161,0x694631,'wood');
    for(let j=0;j<3;j++){
      b.box(x,1.748+j*2.073,-81.9,1.569,1.86,.171,0x9f7454,'wood');
      b.box(x,1.748+j*2.073,-81.773,1.344,1.608,.144,walnut,'wood');
    }
    b.box(4.086+s*.251,2.205,-81.726,.108,.625,.16,gilt,'metal');
  }
  b.box(4.086,7.573,-81.727,4.086,.21,.24,churchTrim,'stone');
  for(let j=1;j<8;j++){
    const a=j*PI/8;
    b.beam(4.086,7.611,-81.811,4.086+2.036*Math.cos(a),7.611+2.036*Math.sin(a),-81.811,.054,gilt,'metal');
  }
  // Quiet market arcade beside the church.
  b.local(-29.15,0,-92,0,()=>{
    b.box(0,3.871,-3.91,19.4,7.852,7.715,0xb99968,'plaster');
    b.box(0,7.876,-2.257,19.7,.405,11.198,sill,'plaster');
    b.box(0,8.557,.957,19.9,.203,6.151,copper,'roof',0,.197);
    b.box(0,8.557,-5.052,19.9,.203,6.154,copper,'roof',0,-.197);
    for(let i=-2;i<=2;i++){
      const x=i*3.824;
      shop(b,x,52+i,false);
      b.box(x,5.816,.024,2.007,1.934,.145,walnut,'wood');
      b.box(x,5.816,.107,1.835,1.789,.051,0x657471,'glass');
      b.box(x,5.816,.149,.088,1.811,.061,sill,'wood');
      b.box(x,5.816,.149,1.842,.095,.061,sill,'wood');
      canopy(b,x,.089,3.4,i%2?0x567364:0x835448);
    }
    for(let j=0;j<6;j++){
      const x=(j-2.5)*3.824;
      b.cyl(x,3.841,3.08,.301,.42,7.597,sill,10,'plaster');
      for(const y of [.526,7.184])b.box(x,y,3.08,1.007,.545,.986,trim,'stone');
    }
  });
  b.local(-29.12,0,-113,0,()=>tenement(b,21,27,0xc8b088,4,false,false,false,1866));
}

function backdrop(b,year){
  // Enclose the two distant vistas. The stone pier below the distant
  // gallery conceals the end of the animated water surface.
  b.box(-3,-1.643,77,118,3.238,52,granite,'stone');
  b.box(-19,-.187,51.062,26,.4,.547,graniteTop,'stone');
  for(const [z,sign] of [[51,-1],[-84,1]]){
    const arch=0x354e4c;
    // Recessed silhouette under each distant crossing lets the canal
    // continue optically behind the buildings that close the set.
    for(let i=0;i<24;i++){
      const u=(i+.5)/12-1,x=-19+u*12;
      const h=.346+u*u*.881;
      b.box(x,-1.143-h/2,z+sign*.29,1.003,2.282-h,.127,0x172329);
      b.box(x,-h,z+sign*.312,1.006,.132,.175,arch,'metal',0,0,-u*.146);
    }
    b.box(-19,-.473,z+sign*.114,26,.361,.319,arch,'metal');
    b.box(-19,-.181,z+sign*.165,26,.226,.394,graniteTop,'stone');
    b.box(-19,.596,z,26,.056,.106,ink,'metal');
    b.box(-19,1.044,z,26,.082,.119,ink,'metal');
    for(let j=0;j<68;j++){
      const u=-32+26*j/68;
      b.box(u,.52,z,.054,1.058,.054,ink,'metal');
      if(j%17===0){
        b.box(u,.59,z,.469,1.235,.462,granite,'stone');
        b.box(u,1.173,z,.53,.217,.537,graniteTop,'stone');
      }
    }
  }
  for(const [x,z,n,dir] of [[-49,-97,5,0],[49,62,5,PI]]){
    b.local(x,0,z,dir,()=>{
      for(let j=0;j<n;j++){
        if(dir===0&&(j===1||j===2))continue;
        const tint=[0xb89b82,0xc7b593,0xb9beb1,0xceb18c,0xccd2c7][j];
        b.local(j*21,0,0,0,()=>tenement(b,21,18+j,tint,j%2+3,false,false,false,year));
      }
    });
  }
}
