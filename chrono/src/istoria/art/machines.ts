import * as T from 'three';
import { Batch, type Exhibit, type XYZ, type Profile, foot, vec, orient, TAU, PI, H, WOOD, VERTICAL, BRASS, IRON, PAPER, oak, walnut, ebony, gold, bronze, steel, iron, black, parchment, ease } from './tools';

const {sin,cos}=Math;
const horizontal:XYZ=[H,0,0];
const vermilion=0xab3420;

function bench(k:Batch,w:number,d:number){
  for(const s of [-1,1])for(const t of [-1,1])foot(k,s*(w*.5-.22),0,t*(d*.5-.22),.158);
  k.box([0,.196,0],[w,.116,d],ebony,WOOD,.045);
  k.box([0,.269,0],[w-.063,.037,d-.063],gold,BRASS,.013);
  k.box([0,.359,0],[w-.143,.153,d-.143],walnut,WOOD,.042);
  k.box([0,.448,0],[w-.263,.057,d-.263],oak,WOOD,.024);
  for(const s of [-1,1])for(const t of [-1,1]){
    const x=s*(w*.5-.27),z=t*(d*.5-.27);
    k.ball([x,.478,z],.041,gold,BRASS,[1,.36,1]);
    k.ring([x,.478,z],.061,.006,bronze,BRASS,horizontal,16);
  }
}
function pedestal(){
  const k=new Batch();
  bench(k,3.37,1.32);
  const profile:Profile=[
    [0,.476],[.458,.476],[.453,.528],[.426,.546],[.425,.575],[.354,.59],[.273,.637],
    [.239,.755],[.219,.853],[.166,.878],[.164,.966],[.126,1.062],[.104,1.192],
    [.081,2.454],[.116,2.53],[.116,2.568],[.141,2.648],[.141,2.71],[.061,2.81],[.061,3.25],[0,3.25],
  ];
  k.lathe([0,0,0],profile,gold,BRASS);
  for(const [y,r] of [[.561,.431],[.639,.269],[.853,.213],[.901,.173],[1.107,.12],[2.531,.121],[2.658,.14]])
    k.ring([0,y,0],r,.019,bronze,BRASS,horizontal,32);
  for(let i=0;i<12;i++){
    const a=TAU*i/12;
    k.bar([.118*cos(a),1.131,.118*sin(a)],[.087*cos(a),2.415,.087*sin(a)],.012,bronze,BRASS,5);
  }
  for(const s of [-1,1])k.curve([[0,2.645,0],[.196*s,2.76,0],[.21*s,2.998,0],[.162*s,3.253,0],[0,3.302,0]],.035,gold,BRASS,18,8);
  k.bar([0,3.235,-.124],[0,3.235,.317],.062,bronze,BRASS,18);
  k.ball([0,3.232,.321],.085,gold,BRASS);
  k.ring([0,3.622,0],.189,.034,gold,BRASS,undefined,36);
  k.lathe([0,3.266,0],[[0,0],[.094,0],[.084,.08],[.041,.098],[.085,.14],[.036,.179],[0,.179]],bronze,BRASS,20);
  return k;
}

function pan(){
  const k=new Batch();
  k.ring([0,-.065,0],.084,.017,gold,BRASS,horizontal);
  k.ring([0,-.159,0],.087,.022,bronze,BRASS);
  for(let i=0;i<3;i++){
    const a=TAU*i/3+H;
    const p=(t:number):XYZ=>[(.035+.59*t)*cos(a),-.218-1.712*t,(.035+.59*t)*sin(a)];
    // Each chain has two fine rails and regular links. A narrow bead catches
    // the light where a line made from a single polygon would disappear.
    k.bar(p(0),p(1),.011,bronze,BRASS,7);
    for(let j=1;j<21;j++)k.ball(p(j/21),.018,gold,BRASS,[1,1.41,1],6);
    k.ring(p(1),.037,.009,gold,BRASS,[0,H-a,0],12);
  }
  k.lathe([0,-2.197,0],[[0,0],[.161,0],[.286,.034],[.462,.104],[.601,.206],
    [.662,.248],[.666,.263],[.645,.276],[.591,.233],[.454,.138],[.262,.066],[.122,.049],[0,.049]],gold,BRASS,48);
  k.ring([0,-1.934,0],.661,.022,bronze,BRASS,horizontal);
  k.ring([0,-2.13,0],.295,.014,bronze,BRASS,horizontal);
  return k;
}

function coins(stack:number){
  const k=new Batch();
  for(let i=0;i<(stack===0?5:4);i++){
    const x=stack?.169:-.17,z=.039*cos(i*6.07),y=i*.056;
    k.lathe([x,y,z],[[0,0],[.153,0],[.162,.007],[.162,.049],[.149,.054],[0,.054]],i%2?0xe7b368:0xc89358,BRASS,32);
    k.ring([x,y+.049,z],.151,.007,gold,BRASS,horizontal,30);
    if(i===(stack===0?4:3)){
      k.ring([x,y+.057,z],.122,.005,bronze,BRASS,horizontal,24);
      for(let j=0;j<8;j++){
        const a=TAU*j/8;
        k.ball([x+.088*sin(a),y+.056,z+.088*cos(a)],.011,gold,BRASS,[1,.31,1],6);
      }
    }
  }
  return k;
}

export function scales(mat:T.Material):Exhibit{
  const root=new T.Group(),k=new Batch(),weight=new Batch();
  const pivot=3.235,arm=1.49;
  for(const s of [-1,1]){
    k.bar([0,0,0],[arm*s,0,0],.058,bronze,BRASS,12,.031);
    k.curve([[0,.079,0],[.32*s,.136,0],[.76*s,.114,0],[1.296*s,.075,0],[arm*s,0,0]],.024,gold,BRASS,16);
    for(const x of [.284,.764,1.27])k.bar([s*x,.007,0],[s*x,.143-.044*x,0],.015,gold,BRASS,8);
    k.ring([s*arm,0,0],.061,.016,gold,BRASS,[0,H,0],18);
    k.ball([s*1.362,0,0],.061,gold,BRASS);
  }
  k.plaque([[-.045,.061],[-.017,-.43],[0,-.573],[.02,-.43],[.045,.061]],.036,.025,iron,IRON);
  weight.lathe([0,0,0],[[0,0],[.242,0],[.252,.036],[.238,.069],[.228,.284],[.195,.343],[.094,.36],
    [.081,.416],[.143,.448],[.145,.525],[.113,.545],[0,.545]],0x54483b,IRON,36);
  for(const [y,r] of [[.072,.239],[.295,.221],[.495,.144]])weight.ring([0,y,0],r,.009,bronze,BRASS,horizontal);
  const bar=k.object(mat),left=pan().object(mat),right=pan().object(mat);
  const load=[weight.object(mat),coins(0).object(mat),coins(1).object(mat)];
  root.add(pedestal().object(mat),bar,left,right);
  bar.position.set(0,pivot,.19);
  left.add(load[0]);right.add(load[1],load[2]);
  return {root,yaw:-.316,pitch:.202,footprint:[2.26,.92],pose(q){
    const s=[0,.221,.107,0];
    let theta=0;
    load.forEach((m,i)=>{
      const raised=ease(i,i+.46,q);
      m.visible=raised>0;
      m.position.y=-2.11+(1-raised)*.79;
      const u=ease(i+.246,i+1,q);
      theta+=(s[i+1]-s[i])*(u+.11*sin(PI*u*3)*sin(PI*u));
    });
    bar.rotation.z=theta;
    left.position.set(-arm*cos(theta),pivot-arm*sin(theta),.19);
    right.position.set(arm*cos(theta),pivot+arm*sin(theta),.19);
  }};
}

function body(){
  const k=new Batch();
  for(const s of [-1,1]){
    const x=1.046*s;
    k.box([x,.136,0],[.396,.248,2.27],walnut,WOOD,.047);
    k.box([x,1.694,0],[.244,3.071,.443],oak,VERTICAL,.021);
    k.box([x,.295,0],[.324,.107,.494],ebony,WOOD,.027);
    for(const t of [-1,1]){
      k.beam([x,.23,.965*t],[x,1.011,0],.181,.166,walnut,VERTICAL,.02);
      k.bar([x-.164,.349,t*.847],[x+.164,.349,t*.847],.043,bronze,BRASS);
      k.box([x,3.191,t*.218],[.279,.588,.039],iron,IRON,.013);
      for(const y of [3.054,3.324])k.ball([x,y,t*.239],.045,bronze,BRASS,[1,1,.53]);
      k.box([x,1.219,t*.231],[.281,.192,.027],iron,IRON,.012);
      k.ball([x,1.22,t*.249],.041,bronze,BRASS);
    }
  }
  for(const [y,w,h,d,c] of [[.523,2.076,.19,.239,walnut],[1.204,2.441,.254,.527,walnut],
    [2.955,2.286,.226,.351,walnut],[3.231,2.532,.37,.618,oak],[3.44,2.642,.108,.691,walnut],
    [3.527,2.541,.093,.625,oak]])
    k.box([0,y,0],[w,h,d],c,WOOD,.021);
  for(const s of [-1,1]){
    k.box([s*.661,1.368,.386],[.191,.148,2.387],oak,WOOD,.012);
    k.box([s*.657,1.451,.392],[.092,.037,2.375],steel,IRON,.007);
    k.box([s*.665,3.123,.34],[.091,.343,.061],bronze,BRASS,.016);
    k.box([s*.881,2.441,.012],[.071,.815,.09],steel,IRON,.014);
    k.beam([s*.682,1.328,1.447],[s*.971,.739,.039],.111,.113,walnut,WOOD,.011);
  }
  k.lathe([0,2.69,0],[[.138,0],[.232,0],[.236,.062],[.33,.082],[.327,.136],[.126,.146]],bronze,BRASS);
  k.lathe([0,3.559,0],[[.138,0],[.336,0],[.31,.067],[.21,.084],[.176,.18],[.144,.18]],bronze,BRASS);
  return k;
}
function runner(){
  const k=new Batch();
  k.box([0,0,0],[1.626,.134,1.167],walnut,WOOD,.034);
  k.box([0,.093,0],[1.478,.077,1.038],iron,IRON,.018);
  k.box([0,.156,0],[1.314,.036,.931],0x523320,WOOD);
  k.box([0,.179,0],[1.271,.013,.894],parchment,PAPER);
  for(const s of [-1,1]){
    k.bar([s*.72,.054,.583],[s*.72,.054,.71],.035,bronze,BRASS);
    k.box([s*.735,.172,0],[.037,.097,1.028],steel,IRON);
  }
  k.bar([-.74,.054,.71],[.74,.054,.71],.041,walnut,WOOD);
  return k;
}
function impression(){
  // Printer's rules and compositors' short/long slugs, no fabricated text.
  const k=new Batch(),ink=0x31221d;
  for(const z of [-.283,.332])k.box([0,.19,z],[1.142,.002,.008],ink);
  k.box([0,.192,-.341],[.462,.004,.032],ink);
  k.box([0,.189,.046],[.006,.004,.531],ink);
  for(const s of [-1,1])for(let j=0;j<10;j++){
    for(let i=0;i<4;i++){
      const width=.107+.011*sin(3*i+j);
      if(j===9&&i>1)continue;
      k.box([s*.292-.198+i*.131,.191,-.219+j*.054],[width,.004,.016],ink);
    }
  }
  return k;
}
export function press(mat:T.Material):Exhibit{
  const root=new T.Group(),bolt=new Batch(),plate=new Batch();
  bolt.bar([0,-.063,0],[0,2.125,0],.135,iron,IRON,32);
  bolt.curve(Array.from({length:361},(_,i):XYZ=>[.14*sin(i*PI/11),.002+.00582*i,.14*cos(i*PI/11)]),.026,steel,IRON,360);
  bolt.lathe([0,2.063,0],[[.071,0],[.192,0],[.192,.084],[.128,.142],[.061,.178],[0,.18]],bronze,BRASS);
  bolt.lathe([0,.012,0],[[0,0],[.214,0],[.22,.192],[.172,.219],[0,.228]],bronze,BRASS);
  // The long lever passes in front of the posts and can be swung through
  // just under a half turn without crossing an upright.
  bolt.bar([-.127,.104,0],[.997,.104,.738],.042,iron,IRON,14);
  bolt.bar([.883,.104,.663],[1.326,.104,.956],.077,walnut,WOOD,16,.095);
  bolt.ball([1.326,.104,.956],.097,bronze,BRASS);
  plate.box([0,-.041,0],[1.704,.172,1.04],walnut,WOOD,.021);
  plate.box([0,-.159,0],[1.484,.078,.979],iron,IRON,.013);
  plate.box([0,-.216,0],[1.361,.041,.921],black,IRON);
  plate.lathe([0,.011,0],[[0,0],[.302,0],[.27,.095],[.191,.113],[0,.113]],iron,IRON);
  for(const s of [-1,1])for(const z of [-.396,.396])plate.ball([s*.676,.056,z],.047,bronze,BRASS);
  const bed=runner().object(mat),print=impression().object(mat),screw=bolt.object(mat),platen=plate.object(mat);
  root.add(body().object(mat),bed,screw,platen);bed.add(print);
  return {root,yaw:.506,pitch:.368,footprint:[1.72,1.55],pose(q){
    const inwards=ease(0,1,q)-ease(2.39,3,q);
    const down=ease(1,1.93,q)-ease(2,2.38,q);
    bed.position.set(0,1.54,1.053*(1-inwards));
    print.visible=q>2.119;
    platen.position.y=2.002-.04*down;
    screw.position.y=platen.position.y+.113;
    screw.rotation.y=-.007-1.87*down;
  }};
}

function flywheel(){
  const k=new Batch(),r=1.179;
  // The channel on the face of the cast rim and a narrow, machined edge.
  k.lathe([0,0,0],[[r-.136,-.132],[r-.022,-.132],[r,-.109],[r,.109],[r-.022,.132],
    [r-.136,.132],[r-.173,.096],[r-.173,-.096],[r-.136,-.132]],vermilion,IRON,72,horizontal);
  for(const z of [-.138,.138]){
    k.ring([0,0,z],r-.042,.023,steel,IRON,undefined,72);
    k.ring([0,0,z],r-.134,.019,bronze,BRASS,undefined,72);
  }
  for(let i=0;i<8;i++){
    const a=TAU*i/8,x=cos(a),y=sin(a);
    k.beam([0,0,0],[x*1.028,y*1.028,0],.09,.125,vermilion,IRON,.02);
    k.bar([0,0,.063],[x*1.021,y*1.021,.063],.025,0xe7874e,IRON,6,.011);
    k.ball([1.093*x,1.093*y,.124],.032,gold,BRASS);
  }
  k.bar([0,0,-.146],[0,0,.145],.244,bronze,BRASS,28);
  for(const z of [-.156,.168])k.ring([0,0,z],.196,.029,gold,BRASS);
  k.bar([0,0,.145],[0,0,.224],.124,iron,IRON,12);
  k.bar([0,0,.214],[0,0,.273],.094,gold,BRASS,6);
  k.bar([0,-.083,.253],[0,.44,.253],.07,vermilion,IRON,10);
  k.bar([0,.437,.185],[0,.437,.428],.077,gold,BRASS,15);
  return k;
}
function cylinder(){
  const k=new Batch();
  bench(k,4.441,1.924);
  for(const s of [-1,1]){
    k.box([-.706+s*.363,.591,-.271],[.279,.207,.398],iron,IRON,.028);
    k.beam([-.706+s*.363,.681,-.271],[-.706,1.831,-.271],.142,.194,iron,IRON,.033);
    k.bar([-.706+s*.363,.691,-.148],[-.706,1.831,-.148],.037,gold,BRASS);
  }
  k.bar([-.706,1.831,-.542],[-.706,1.831,.008],.185,iron,IRON,24);
  k.bar([-.706,1.831,-.41],[-.706,1.831,.469],.079,gold,BRASS,14);
  const x=1.091,z=.646;
  // Long vertical cylinder suspended from guide rails.
  for(const side of [-1,1]){
    k.lathe([x+.408*side,.471,z-.24],[[0,0],[.132,0],[.13,.073],[.073,.138],[.043,1.724],[.067,1.781],[0,1.781]],bronze,BRASS,18);
    k.bar([x+.345*side,1.88,z-.193],[x+.345*side,4.18,z-.193],.041,steel,IRON,14);
  }
  k.lathe([x,.511,z],[[0,0],[.368,0],[.377,.112],[.316,.161],[.315,1.228],[.378,1.261],
    [.378,1.339],[.281,1.391],[.148,1.399],[.107,1.487],[.057,1.487]],0x963f23,BRASS,44);
  for(const [h,r] of [[.62,.366],[.85,.319],[1.47,.319],[1.803,.387],[1.905,.293]])
    k.ring([x,h,z],r,.028,gold,BRASS,horizontal);
  for(let j=0;j<8;j++)k.bar([x+.303*sin(j*PI/4),.667,z+.303*cos(j*PI/4)],
    [x+.303*sin(j*PI/4),1.811,z+.303*cos(j*PI/4)],.027,bronze,BRASS,8);
  k.box([x,4.18,z-.193],[.787,.105,.15],iron,IRON,.029);
  for(const side of [-1,1])k.ball([x+.343*side,4.245,z-.193],.064,gold,BRASS);
  // Copper feed and exhaust bends. No cut-away or pressure diagram.
  for(const y of [1.453,.85]){
    const u=y>1?.07:-.316;
    k.curve([[x+.32,y,z],[x+.601,y,z],[x+.679,y+.124,z-.065],
      [x+.679,y+.124,u],[x+.677,.512+u*u,u],[x+.294,.511+u*u,u]],.042,gold,BRASS,36,9);
  }
  k.lathe([1.237,.483,-.263],[[0,0],[.373,0],[.369,.072],[.32,.145],[.318,.525],[.211,.627],[.111,.656],
    [.108,1.662],[.156,1.719],[.155,1.839],[.096,1.839],[.072,1.651]],iron,IRON,30);
  for(const y of [1.246,2.241])k.ring([1.237,y,-.263],y<2?.118:.16,.02,gold,BRASS,horizontal);
  return k;
}

export function engine(mat:T.Material):Exhibit{
  const root=new T.Group(),slider=new Batch(),coupling=new Batch();
  const cylinderX=1.091,axle:XYZ=[-.706,1.831,.283],pin=.437,plane=.646;
  slider.box([0,0,-.106],[.738,.131,.352],bronze,BRASS,.027);
  slider.bar([0,-1.969,0],[0,0,0],.065,steel,IRON,18);
  for(const s of [-1,1])slider.bar([s*.171,-.068,0],[s*.171,.241,0],.052,steel,IRON,12);
  slider.bar([0,0,-.094],[0,0,.155],.102,bronze,BRASS,14);
  slider.ball([0,0,.166],.062,gold,BRASS);
  const length=2.318;
  coupling.bar([0,-length/2,0],[0,length/2,0],.069,bronze,BRASS,14,.052);
  for(const y of [-length/2,length/2])coupling.bar([0,y,-.061],[0,y,.086],.113,iron,IRON,12);
  const wheel=flywheel().object(mat),piston=slider.object(mat),connecting=coupling.object(mat);
  root.add(cylinder().object(mat),wheel,piston,connecting);wheel.position.set(...axle);
  // Offset crank-slider. The constant length of the coupling fixes the
  // crosshead height. Extremes of the stroke occur at tangencies.
  const dx=cylinderX-axle[0];
  const top=-Math.asin(dx/(length+pin)),bottom=-PI-Math.asin(dx/(length-pin));
  return {root,yaw:-.369,pitch:.217,footprint:[2.83,1.283],pose(q){
    const a=T.MathUtils.lerp(1.06,top,ease(0,1,q))
      +(bottom-top)*ease(1,2,q)-TAU*ease(2,3,q);
    wheel.rotation.z=a;
    const x=axle[0]-pin*sin(a),y=axle[1]+pin*cos(a);
    const z=plane;
    const p:XYZ=[x,y,z],q2:XYZ=[cylinderX,y+Math.sqrt(Math.max(0,length*length-(cylinderX-x)**2)),z];
    piston.position.set(...q2);
    connecting.position.copy(vec(p).lerp(vec(q2),.5));
    connecting.quaternion.copy(orient(p,q2));
  }};
}
