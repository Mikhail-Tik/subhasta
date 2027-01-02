import * as T from 'three';
import { Batch, type Exhibit, type XYZ, type Profile, TAU, PI, H, BRASS, IRON, PAPER, LENS, GEM, VELVET, PEARL, FABRIC, gold, bronze, steel, iron, black, parchment, red, ease } from './tools';

const {sin,cos}=Math;
const lying:XYZ=[H,0,0];

function sheet(k:Batch,p:Profile,h:number,color:number){
  const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
  const g=new T.ExtrudeGeometry(shape,{depth:.014,bevelSize:.003,bevelThickness:.003,bevelSegments:1});
  k.add(g.rotateX(-H),color,PAPER,[0,h,0]);
}

export function letter(mat:T.Material):Exhibit{
  const root=new T.Group(),paper=new Batch(),top=new Batch(),binding=new Batch(),seal=new Batch();
  const W=2,D=1.414;
  paper.box([0,.045,0],[4,.065,2*D],0xcfaa73,PAPER,.021);
  for(let i=0;i<3;i++)paper.box([0,.083+i*.009,0],[4-.022*i,.008,2*D+.009*i],i===1?0xb48d5f:parchment,PAPER);
  for(const s of [-1,1]){
    sheet(paper,[[W*s,-D],[W*s,D],[-.22*s,.076]],.112,0xf3d39d);
    paper.bar([W*s,-.003,D],[W*s,.112,D],.008,0xae8355,PAPER,6);
  }
  sheet(paper,[[-W,D],[W,D],[.04,-.195]],.136,0xe9c692);
  sheet(top,[[-W,0],[W,0],[.075,D+.36]],0,0xefd3a1);
  paper.bar([-W,.136,-D],[W,.136,-D],.037,0xebc481,PAPER,14);
  for(const s of [-1,1]){
    top.bar([s*W,.012,0],[.075,.012,D+.36],.009,0xbc9468,PAPER,6);
    paper.bar([s*W,.138,D],[.04,.138,-.195],.011,0xbc9565,PAPER,6);
  }
  // Two strands return beneath the packet. The raised diagonal of the
  // thread remains visible even when the reader turns the reverse side up.
  const flax=0x9d5f27;
  for(let i=0;i<2;i++){
    const line=(u:number,h:number,s:number):XYZ=>i?[.082+.014*u,h,u]:[u,h,.087+.021*u+.006*s];
    const l=i?D:W,y=.19+.037*i;
    for(const s of [-1,1]){
      binding.bar(line(0,y,s),line(s*l,y,s),.023,flax,0,12);
      binding.curve([line(s*(l-.08),y,s),line(s*l,y,s),line(s*(l+.019),y*.62,s),
        line(s*l,-.012,s),line(s*(l-.069),-.017,s)],.023,flax,0,14);
      binding.bar(line(s*l,-.015,s),line(0,-.015,s),.021,flax,0,12);
    }
  }
  const rim=(a:number)=>.34+.021*sin(5*a)+.017*cos(8*a)+.006*sin(13*a);
  const wax=(a:number,s:number,y:number):XYZ=>[s*rim(a)*cos(a),y,s*rim(a)*sin(a)];
  seal.surface((u,v)=>wax(u*TAU,1-.07*v,.148+.124*v),84,3,0x90160c);
  seal.surface((u,v)=>wax(u*TAU,v,.268+.011*sin(v*PI)),84,9,red);
  seal.ring([0,.274,0],.242,.027,0xd33920,0,lying);
  seal.ring([0,.274,0],.203,.008,0x7d1208,0,lying);
  seal.ball([.32,.202,.162],.073,0xa21711,0,[1,.69,.82]);
  seal.ball([-.23,.19,-.25],.058,0xa21711,0,[1,.47,1]);
  const base=paper.object(mat),flap=top.object(mat),cord=binding.object(mat),waxSeal=seal.object(mat);
  root.add(base,flap,cord,waxSeal);flap.position.set(0,.161,-D);
  return {root,yaw:-.286,pitch:1.056,footprint:[2.31,1.59],pose(q){
    const closed=ease(0,1,q),bound=ease(1,2,q),mark=ease(2,3,q);
    flap.rotation.x=-2.24*(1-closed);
    cord.visible=bound>0;cord.position.y=.411*(1-bound);
    cord.scale.set(1.25-.25*bound,1,1.25-.25*bound);
    waxSeal.visible=mark>0;
    waxSeal.position.set(.083,.155*(1-mark),.084);
    waxSeal.scale.set(mark,mark,mark);
  }};
}

function rose(k:Batch){
  const ink=0x332617,blue=0x224458;
  k.lathe([0,.31,0],[[0,0],[1.419,0],[1.423,.017],[0,.017]],parchment,PAPER,80);
  for(const r of [.278,.691,.994,1.219,1.337,1.399])k.ring([0,.329,0],r,.008,ink,0,lying,90);
  for(let i=0;i<144;i++){
    const a=TAU*i/144;
    const r=i%18===0?1.14:i%6===0?1.22:i%2===0?1.264:1.294;
    k.bar([r*sin(a),.33,r*cos(a)],[1.346*sin(a),.33,1.346*cos(a)],i%6===0?.011:.005,ink,0,4);
  }
  for(let i=0;i<16;i++){
    const a=TAU*i/16,r=i%4===0?.934:i%2===0?.85:.618;
    const tip:[number,number]=[r*sin(a),-r*cos(a)];
    for(const side of [-1,1]){
      const t=a+side*.212;
      sheet(k,[[0,0],[.4*sin(t),-.4*cos(t)],tip],.327+(i%2?.001:.003),
        side===-1?(i%2?bronze:blue):i%2?0xd3af6d:0xb17434);
    }
  }
  // Small cardinal marks, drawn in the metal instead of a font texture.
  const glyphs:Profile[]=[
    [[.056,-.054],[.025,-.08],[-.028,-.08],[-.055,-.054],[-.055,.049],[-.031,.08],[.027,.08],[.056,.052]],
    [[-.048,-.08],[.012,-.08],[.054,-.06],[.054,-.027],[.023,0],[-.048,0],[.028,0],[.058,.02],[.058,.056],[.035,.08],[-.048,.08],[-.048,-.08]],
    [[-.08,-.08],[-.08,.08],[-.08,0],[-.02,0],[-.02,-.062],[.012,-.08],[.04,-.08],[.074,-.061],[.074,.062],[.04,.08],[.012,.08],[-.02,.062],[-.02,0]],
    [[-.056,-.059],[-.035,-.08],[.023,-.08],[.055,-.052],[.035,-.014],[-.016,0],[.033,.005],[.057,.032],[.055,.065],[.018,.08],[-.038,.08],[-.056,.056]],
  ];
  glyphs.forEach((points,i)=>{
    const a=H*i;
    const pos=([x,z]:Profile[number]):XYZ=>[x+1.091*sin(a),.338,z-1.091*cos(a)];
    for(let j=1;j<points.length;j++)k.bar(pos(points[j-1]),pos(points[j]),.01,ink,0,6);
  });
}

export function compass(mat:T.Material):Exhibit{
  const root=new T.Group(),k=new Batch(),lid=new Batch(),arrow=new Batch();
  k.lathe([0,0,0],[[0,.016],[1.451,.016],[1.56,.046],[1.603,.091],[1.605,.143],[1.574,.172],[1.567,.426],[1.606,.453],[1.604,.49],[1.562,.525],[1.468,.525],[1.423,.471],[1.421,.285],[0,.285]],gold,BRASS,96);
  for(const y of [.119,.192,.389,.441,.492])k.ring([0,y,0],y>.4?1.602:1.572,.015,bronze,BRASS,lying,100);
  k.ring([0,.386,0],1.416,.014,ebonyBrown,0,lying,96);
  for(let i=0;i<120;i++){
    const a=TAU*i/120;
    k.bar([1.568*cos(a),.211,1.568*sin(a)],[1.568*cos(a),.366,1.568*sin(a)],.009,bronze,BRASS,4);
  }
  rose(k);
  for(const s of [-1,1]){
    const north=s===-1;
    sheet(arrow,[[-.117,0],[.117,0],[0,1.164*s]],.361,north?red:steel);
    sheet(arrow,[[0,0],[.117,0],[0,1.14*s]],.379,north?0x91170e:iron);
  }
  arrow.lathe([0,.366,0],[[.116,0],[.121,.056],[.083,.097],[0,.097]],gold,BRASS,28);
  arrow.ball([0,.457,0],.071,0x752011,GEM,[1,.77,1]);
  // Crown and hanger are free of the hinge.
  k.bar([0,.271,1.548],[0,.271,1.81],.107,gold,BRASS,22,.141);
  k.ring([0,.271,2.09],.346,.052,gold,BRASS,lying);
  for(let j=0;j<5;j++){
    const x=-.452+.18*j;
    k.bar([x,.482,-1.542],[x+.174,.482,-1.542],.095,j%2?bronze:gold,BRASS,18);
  }
  // Lid origin on the axle, not at the centre of the disc.
  lid.lathe([0,.031,1.542],[[0,.086],[1.262,.086],[1.399,.039],[1.447,.003],[1.562,.003],[1.601,.042],[1.594,.101],[1.478,.146],[1.19,.181],[0,.191]],gold,BRASS,96);
  for(const r of [.47,.54,1.19,1.236,1.484])lid.ring([0,r<1?.222:r<1.38?.205:.171,1.542],r,.017,bronze,BRASS,lying,80);
  for(const r of [.32,.41,1.051,1.261])lid.ring([0,.107,1.542],r,.013,bronze,BRASS,lying,80);
  for(let i=0;i<24;i++){
    const a=TAU*i/24,r=i%3?.913:1.142;
    for(const side of [-1,1]){
      const p=(u:number,t:number,s:number):XYZ=>[u*sin(t),s,1.542+u*cos(t)];
      lid.curve([p(.49,a,.221),p(.72,a+.081*side,.216),p(r,a,.214)],.012,bronze,BRASS,9);
    }
  }
  for(let j=0;j<16;j++){
    const a=TAU*j/16;
    const length=j%4===0?1.171:j%2?.625:.817;
    const p=(u:number,t:number):XYZ=>[u*sin(t),.101,1.542+u*cos(t)];
    for(const sign of [-1,1]){
      lid.bar(p(.301,a+.18*sign),p(length,a),.012,0x814423,BRASS,6);
      lid.bar(p(length,a),p(length-.058,a),.016,gold,BRASS,6);
    }
  }
  for(const y of [.107,.221])lid.ball([0,y,1.542],.23,bronze,BRASS,[1,.19,1],36);
  const pointer=arrow.object(mat),cap=lid.object(mat);
  cap.position.set(0,.499,-1.542);
  root.add(k.object(mat),cap,pointer);
  return {root,yaw:.242,pitch:.879,footprint:[1.82,1.91],pose(q){
    cap.rotation.x=-1.918*ease(.06,.986,q);
    pointer.rotation.y=q<2?.64-1.68*ease(1,2,q):
      -1.04*Math.cos((q-2)*PI*3.1)*(1-ease(2,3,q))**1.46;
  }};
}
const ebonyBrown=0x41201c;

export function scope(mat:T.Material):Exhibit{
  const root=new T.Group(),shell=new Batch();
  // Blackened tubes and turned sleeves. Extending a section leaves an
  // overlap inside the next, wider drawtube.
  function band(k:Batch,x:number,r:number,w:number,c=gold){
    k.lathe([x,0,0],[[0,-w/2],[r-.018,-w/2],[r,-w/2+.013],[r,w/2-.014],[r-.018,w/2],[0,w/2]],c,BRASS,56,[0,0,-H]);
  }
  shell.bar([-1.127,0,0],[1.156,0,0],.473,0x592812,VELVET,56);
  for(const x of [-1.043,.955]){
    band(shell,x,.522,.222);
    for(const d of [-.085,.085])band(shell,x+d,.54,.026,bronze);
    for(const d of [-.239,-.19,.19,.239]){
      if(Math.abs(x+d)<1.015)band(shell,x+d,.477,.014,bronze);
    }
  }
  for(let i=0;i<26;i++){
    const x=-.848+.063*i;
    shell.bar([x,.193,.432],[x+.031,.22,.417],.008,0xd1ad70,FABRIC,5);
  }
  band(shell,1.193,.553,.313);
  for(const x of [1.074,1.124,1.309])band(shell,x,.568,.026,bronze);
  shell.ring([1.354,0,0],.501,.046,gold,BRASS,[0,H,0],64);
  shell.ring([1.353,0,0],.45,.015,black,IRON,[0,H,0],64);
  shell.ball([1.354,0,0],.438,0x25455a,LENS,[.153,1,1],42);
  const sections=Array.from({length:3},(_,i)=>{
    const tube=new Batch(),r=.417-.076*i;
    band(tube,0,r,1.406,i===1?0xce8f43:gold);
    band(tube,-.635,r+.039,.133);
    for(const d of [-.621,-.658])band(tube,d,r+.047,.017,bronze);
    for(let n=0;n<3;n++)band(tube,-.49+.035*n,r+.003,.011,bronze);
    if(i===2){
      band(tube,-.789,.235,.258,bronze);
      band(tube,-.973,.294,.163);
      tube.ring([-1.059,0,0],.212,.056,0x201915,IRON,[0,H,0]);
      tube.ball([-1.064,0,0],.155,0x24384b,LENS,[.144,1,1],28);
    }
    return tube.object(mat);
  });
  const barrel=shell.object(mat);
  root.add(barrel,...sections);
  return {root,yaw:.491,pitch:.339,footprint:[3.9,.7],pose(q){
    let left=barrel.position.x=.411+.592*q;
    left-=.727;
    sections.forEach((s,i)=>{
      left-=.184+1.13*ease(i,i+1,q);
      s.position.x=left;
    });
    root.position.y=.58;
    root.rotation.z=.233;
    root.position.y+=.21*q;
  }};
}

// A heraldic symbol built from a circlet, velvet cap and crossed arches.
// It deliberately omits the insignia and stone layout of any regalia.
export function crown(mat:T.Material):Exhibit{
  const root=new T.Group(),band=new Batch(),ornament=new Batch(),arches=new Batch(),top=new Batch();
  const ruby=0xc31d25,emerald=0x087760,sapphire=0x25569d,pearl=0xffeac7;
  function at(a:number,r:number,y:number):XYZ{return [sin(a)*r,y,cos(a)*r]}
  function gem(k:Batch,p:XYZ,r:number,c:number,a:number){
    k.ring(p,r,.026,gold,BRASS,[0,a,0],20);
    k.add(new T.IcosahedronGeometry(r,.0).scale(1,1,.82),c,GEM,p,[.31,a,.09]);
  }
  band.lathe([0,0,0],[[1.073,.018],[1.198,.018],[1.226,.054],[1.217,.124],[1.174,.153],[1.199,.396],[1.256,.413],[1.273,.467],[1.23,.523],[1.097,.521],[1.071,.071],[1.073,.018]],gold,BRASS,80);
  for(const y of [.051,.14,.419,.481])band.ring([0,y,0],1.215+.086*y,.021,bronze,BRASS,lying,84);
  for(let i=0;i<82;i++){
    const a=i*TAU/82;
    for(const y of [.089,.446])band.ball(at(a,1.225+.082*y,y),.034,pearl,PEARL,[1,1,1],7);
  }
  for(let i=0;i<16;i++){
    const a=i*TAU/16;
    gem(ornament,at(a,1.221,.281),.115,[ruby,emerald,sapphire,emerald][i%4],a);
    for(const d of [-1,1]){
      ornament.curve([at(a+.185*d,1.21,.371),at(a+.124*d,1.194,.28),at(a+.185*d,1.197,.186)],.018,bronze,BRASS,8,5);
    }
  }
  for(let i=0;i<8;i++){
    const a=i*TAU/8+PI/8;
    const points:Profile=[[-.18,.467],[-.39,.689],[-.34,.804],[-.2,.739],[-.149,.633],[-.116,.789],[0,1.11],[.116,.789],[.149,.633],[.2,.739],[.34,.804],[.39,.689],[.18,.467]];
    const shape=new T.Shape(points.map(p=>new T.Vector2(...p)));
    const leaf=new T.ExtrudeGeometry(shape,{depth:.041,bevelThickness:.017,bevelSize:.015,bevelSegments:2});
    ornament.add(leaf.rotateX(.28).rotateY(a),gold,BRASS,at(a,1.061,0));
    gem(ornament,at(a,1.316,.758),.091,i%2?sapphire:ruby,a);
    ornament.ball(at(a,1.406,1.084),.069,pearl,PEARL,[1,1,1],10);
    ornament.ball(at(a+PI/8,1.301,.703),.091,pearl,PEARL,[1,1,1],12);
  }
  arches.surface((u,v)=>{
    const a=u*TAU;
    const r=1.014+.275*sin(v*PI)-1.008*v**5+.031*cos(a*8)*sin(v*PI);
    return at(a,r,.34+1.527*v);
  },80,24,0x941528,VELVET);
  for(let i=0;i<8;i++){
    const a=i*TAU/8;
    const arch=(t:number):XYZ=>at(a,1.293+.32*sin(t*PI)-1.274*t**3,.48+1.453*t+.239*sin(t*PI));
    const line=(t:number,d:number)=>{
      const p=arch(t);
      return [p[0]+d*cos(a),p[1],p[2]-d*sin(a)] as XYZ;
    };
    const trace=(d:number)=>Array.from({length:21},(_,j)=>line(j/20,d));
    arches.curve(trace(0),.071,gold,BRASS,42,10);
    for(const d of [-1,1])arches.curve(trace(.067*d),.022,bronze,BRASS,36,6);
    for(let j=0;j<15;j++){
      const t=.179+.776*j/14,p=arch(t),d=Math.min(1,t*1.9);
      p[0]+=sin(a)*.067*(1-d);p[1]+=d*.081;p[2]+=cos(a)*.067*(1-d);
      arches.ball(p,.058,pearl,PEARL,[1,1,1],9);
    }
  }
  top.lathe([0,1.922,0],[[0,0],[.193,0],[.194,.052],[.139,.1],[.121,.13],[0,.135]],gold,BRASS);
  top.ball([0,2.222,0],.229,0x9f0b18,GEM,[1,1,1],24);
  for(const ang of [0,H])top.ring([0,2.22,0],.231,.027,gold,BRASS,[ang,0,0]);
  top.box([0,2.641,0],[.083,.483,.068],gold,BRASS,.016);
  top.box([0,2.68,0],[.36,.084,.069],gold,BRASS,.015);
  for(const [x,y] of [[0,2.68],[0,2.861],[-.158,2.68],[.158,2.68]])
    top.ball([x,y,.023],.049,pearl,PEARL,[1,1,1],10);
  const stages=[ornament,arches,top].map(k=>k.object(mat));
  root.add(band.object(mat),...stages);
  return {root,yaw:.263,pitch:.303,footprint:[1.61,1.61],pose(q){
    stages.forEach((mesh,i)=>{
      const progress=ease(i,i+1,q);
      mesh.visible=progress>0;
      const base=[.24,.46,1.92][i];
      mesh.scale.y=progress;mesh.position.y=base*(1-progress);
    });
  }};
}
