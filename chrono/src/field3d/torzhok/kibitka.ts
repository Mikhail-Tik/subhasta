import * as T from 'three';
import { dice } from '../courier/air';
import type { Wardrobe } from '../courier/skins';
import { Batch, type Point } from './work';
import { ease } from './route';

const iron=0x463931,ash=0xd4a362,hide=0x503321,brass=0xe4ae56;
const tau=Math.PI*2;

// Atkinson and Walker I, 9–10. Coordinates measured from the bolster,
// with +Z towards the shafts. Leave the front of the hood open.
export function kibitka(frame:T.Group,assets:Wardrobe) {
  const rnd=dice(409), oak=new Batch(true), ties=new Batch(), hood=new Batch(true);
  const wood=new T.MeshStandardMaterial({map:assets.maps.bark,normalMap:assets.maps['bark-NR'],
    normalScale:new T.Vector2(.29,.29),color:new T.Color(1.56,1.82,2.05),roughness:.98,vertexColors:true});
  // The wheel shader works in axle space. Silt on a spoke must rotate
  // with that spoke. The step and rubbed edge stay in carriage space.
  const tyre=wood.clone();
  for(const m of [wood,tyre]){
    m.customProgramCacheKey=()=>m===tyre?'torzhok-tyre':'torzhok-ash';
    m.onBeforeCompile=shader=>{
      shader.uniforms.silt={value:assets.maps.earth};
      shader.vertexShader='varying vec3 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nboard=position;');
      shader.fragmentShader='varying vec3 board;uniform sampler2D silt;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 along=vec2(board.x+board.z,.81*board.y-.071*board.x);
        float wear=texture2D(silt,along*.69).r;
        float speck=texture2D(silt,along*3.3).r;
        float fibre=texture2D(silt,along*vec2(.86,32.)).r;
        float grey=dot(diffuseColor.rgb,vec3(.26,.57,.17));
        vec3 ash=mix(diffuseColor.rgb,grey*vec3(1.02,1.,.98),.79);
        ash*=.64+1.13*fibre+.68*wear;
        ${m===tyre?`
          float mud=smoothstep(.234,.51,length(board.yz)+.37*wear+.38*speck);
          mud+=.27*(1.-smoothstep(.05,.159,length(board.yz)));
        `:`
          float lip=abs(board.y-.914+.018*board.z);
          float boot=(1.-smoothstep(.013,.054,lip+wear*.048))*step(board.x,-.446)*
            (1.-smoothstep(.46,.57,abs(board.z-.223)));
          ash=mix(ash,vec3(.53,.394,.247)*(.48+fibre),boot);
          float mud=(1.-smoothstep(.58,.96,board.y-.53*wear-.41*speck));
        `}
        diffuseColor.rgb=mix(ash,vec3(.091,.063,.042)*(.38+2.3*speck+wear),.84*clamp(mud,0.,1.));
      `);
    };
  }
  const wheels:{wheel:T.Mesh;r:number}[]=[];
  for(const front of [false,true]){
    const r=front?.372:.456,z=front?.834:-.81;
    oak.stick([-.902,r,z],[.902,r,z],.062,0x89613c);
    oak.box([0,r+.09,z],[1.34,.125,.137],0x936640);
    for(const s of [-1,1]){
      const b=new Batch(true);
      const ring=(radius:number,width:number,c:number,x=0)=>
        b.add(new T.TorusGeometry(radius,width,7,52).rotateY(Math.PI/2),c,[x,0,0]);
      ring(r-.039,.036,0xb98a52);
      ring(r-.012,.014,iron);
      for(let i=-1;i<=1;i+=2)ring(r-.025,.011,0x504136,i*.025);
      for(let i=0;i<12;i++){
        const a=tau*i/12;
        b.stick([.036*s,0,0],[0,(r-.041)*Math.sin(a),(r-.041)*Math.cos(a)],.024,ash,.012,7);
        b.oval([.033*s,(r-.04)*Math.sin(a),(r-.04)*Math.cos(a)],[.006,.009,.01],iron);
      }
      b.stick([-.153,0,0],[.153,0,0],.087,0x966333);
      for(const d of [-1,1])ring(.084,.01,iron,d*.123);
      b.stick([s*.151,0,0],[s*.177,0,0],.05,iron);
      b.stick([s*.165,-.018,.073],[s*.165,.018,-.073],.01,0x846a49);
      for(let i=0;i<71;i++){
        const a=i*2.4+.08*rnd(),h=r-.091*rnd();
        b.add(new T.SphereGeometry(1,5,3).scale(.011+rnd()*.013,.007+rnd()*.018,.009+.022*rnd()),
          i%3?0x58412e:0x372c21,[.024*s,h*Math.sin(a),h*Math.cos(a)],[rnd(),rnd(),a]);
      }
      const wheel=b.finish(frame,tyre,false);
      wheel.position.set(s*.782,r,z);
      wheels.push({wheel,r});
    }
  }
  for(let i=-4;i<=4;i++){
    oak.box([i*.109,.715,-.07],[.107,.064,2.35],i%2?0x957047:0xc19860);
  }
  for(const s of [-1,1]){
    oak.box([s*.365,.607,-.064],[.084,.151,2.392],0x94643f,[.041,0,0]);
    oak.line([[s*.42,.517,-.797],[s*.494,.491,.85],[s*.428,.896,2.31],[s*.435,1.185,3.862]],.036,ash);
    for(const z of [-.815,.834]){
      for(let i=0;i<5;i++)ties.line([[s*.493,.452,z-.077],[s*.522,.557,z],[s*.451,.635,z+.041],[s*.406,.539,z+.065]],.009,i%2?0x503829:0x8f6d49,6);
    }
    for(let i=0;i<6;i++){
      const k=i/5,h=.735+.36*k,x=s*(.465+.122*Math.sqrt(k));
      const mid=s<0&&i>=3;
      const c=[0x976034,0xc18c50,0xba844c,0xc99958,0xc5904e,0xd8a461][i];
      oak.box([x,h,mid?-.71:-.072],[.035,.07,mid?1.035:2.32],c,[.018,0,-s*(i===0?.63:.213)]);
      if(mid)oak.box([x,h,.887],[.035,.07,.404],c,[.018,0,-s*.213]);
      for(const z of [-1.05,-.418,.898])ties.oval([x+s*.027,h-.018*z,z],[.014,.012,.012],iron);
    }
    for(const z of [-1.126,-.399,.921]){
      oak.stick([s*.48,.683,z],[s*.612,1.16,z-.023],.034,0x885739,.022);
      ties.stick([s*.596,1.124,z-.023],[s*.612,1.169,z-.024],.031,iron);
    }
    oak.line([[s*.58,1.06,.676],[s*.58,1.34,.98],[s*.565,1.384,1.116],[s*.54,.794,1.154]],.036,ash);
    ties.line([[s*.58,1.071,.687],[s*.58,1.341,.978],[s*.565,1.385,1.111]],.039,hide);
    oak.box([s*.604,.427,.194],[.303,.052,.682],0x96603a);
    for(const z of [-.098,.482])ties.stick([s*.707,.421,z],[s*.486,.731,z],.017,iron);
    // Saddle pad, girth over the shafts, tugs on both ends of the bow.
    ties.line([[s*.435,.91,2.4],[s*.351,1.264,2.7],[s*.155,1.567,2.841],[0,1.589,2.87]],.024,hide);
    for(let i=0;i<5;i++){
      ties.line([[s*.45,1.14,3.798],[s*.47,1.226,3.786-i*.016],[s*.304,1.348,3.598],[s*.272,1.191,3.569],[s*.427,1.111,3.777]],.012,i%2?0x6e4829:hide,9,true);
    }
    ties.line([[s*.452,1.09,3.68],[s*.523,.717,1.811],[s*.628,.487,.855]],.014,0x93724d);
    ties.line([[s*.398,.953,2.478],[s*.443,.893,2.485],[s*.438,.968,2.543],[s*.397,.983,2.491]],.009,brass,10,true);
  }
  for(let j=0;j<6;j++){
    oak.box([0,.726+.072*j,-1.231],[1.058,.065,.025],j%2?0xa4835b:0x826749,[0,0,.004*rnd()]);
  }
  for(let i=0;i<90;i++){
    const z=.18+.69*(rnd()-.5);
    const x=-.542+.129*rnd();
    ties.stick([x,.456,z],[x+.035,.456,z+.033*rnd()],.0028,i%3?0x937a57:0x614c37,.001,3);
    for(const s of [-1,1]){
      const k=rnd()**2;
      oak.add(new T.SphereGeometry(1,5,3).scale(.008,.009*rnd()+.002,.022*rnd()+.004),
        0x705942,[s*(.49+.084*Math.sqrt(k)),.726+.175*k,z*2.9-.43]);
    }
  }
  oak.box([0,1.104,.875],[1.19,.079,.342],0xca914f);
  oak.box([0,.653,1.354],[1.22,.065,.22],0x93603a);
  for(const s of [-1,1])oak.stick([s*.561,1.021,1.04],[s*.52,.619,1.396],.031,ash);
  oak.box([0,.904,-1.195],[1.061,.435,.052],0xaf7b49);
  ties.oval([0,.811,-.293],[.531,.184,.84],0x917147);
  for(let i=0;i<610;i++){
    const x=rnd()-.5,z=rnd()*1.467-1.018,h=.86+.106*rnd()+.04*Math.abs(x);
    const end:Point=[x+.13*rnd()-.066,h+.117*rnd(),z+.287*rnd()];
    ties.stick([x,h,z],end,.0038,[0xe4b766,0x936630,0xc39753,0x795434][i%4],.0011,3);
  }
  // Overlapping strips of oilcloth sag between the light hoops.
  const canopy=(a:number,d:number):Point=>{
    const f=.616-.036*Math.sin(Math.PI*d*2)**2+.005*Math.sin(a*29+d*4);
    return [f*Math.sin(a),1.098+.931*Math.cos(a)*(f/.616),-.423-.802*d-.11*Math.cos(a)];
  };
  const cover=new T.PlaneGeometry(1,1,60,22);
  const p=cover.attributes.position;
  for(let j=0;j<=22;j++)for(let i=0;i<=60;i++)p.setXYZ(j*61+i,...canopy(Math.PI*(i/60-.5),j/22));
  cover.computeVertexNormals();
  hood.add(cover,0x3e3b32);
  const back=new T.PlaneGeometry(1,1,48,24);
  for(let j=0;j<=24;j++)for(let i=0;i<=48;i++){
    const a=Math.PI*(i/48-.5),d=j/24;
    const [x,y,z]=canopy(a,1);
    back.attributes.position.setXYZ(j*49+i,x,1.092+(y-1.092)*d,z-.031*(1-d)*Math.cos(a)+.008*Math.sin(12*a+2*d));
  }
  back.computeVertexNormals();
  hood.add(back,0x4e4739);
  for(let i=0;i<4;i++){
    ties.box([0,1.074-.081*i,-1.226],[1.12-.039*i,.079,.029],i%2?0xb27f4c:0xa8794c);
  }
  for(const s of [-1,1]){
    ties.line([[s*.482,.687,-1.241],[s*.516,.985,-1.254],[s*.506,1.461,-1.333],
      [s*.366,1.819,-1.357],[s*.147,1.991,-1.364],[0,2.027,-1.355]],.016,0x96673f);
    ties.line([[s*.554,1.14,-1.255],[s*.496,1.088,-1.287],[s*.513,.829,-1.253]],.015,hide);
    ties.box([s*.504,.953,-1.277],[.039,.071,.018],brass);
  }
  ties.line([[-.579,1.105,-1.255],[0,1.076,-1.383],[.579,1.105,-1.255]],.016,0xa17d51);
  for(const d of [0,.5,1]){
    const rib=Array.from({length:33},(_,i)=>canopy(Math.PI*(i/32-.5),d));
    ties.line(rib,.022,0x5e452c,40);
    ties.line(rib.map(([x,y,z])=>[x,y,z+.022]),.0054,0xb88b55,40);
  }
  // The pair of short bell straps share the apex of the ash bow.
  const arch:Point[]=[[-.436,1.153,3.795],[-.418,1.779,3.765],[-.262,2.115,3.744],[0,2.176,3.743],
    [.262,2.115,3.744],[.419,1.779,3.765],[.436,1.153,3.795]];
  oak.line(arch,.032,ash,44);
  ties.line(arch.map(([x,y,z])=>[x,y,z-.031]),.006,0x71341a,44);
  const bells=[-1,1].map(s=>{
    const bell=new Batch();
    bell.stick([0,0,0],[0,-.107,0],.009,hide);
    bell.add(new T.LatheGeometry([[.006,-.094],[.024,-.1],[.035,-.159],[.052,-.185],[.052,-.193],[.047,-.193],[.027,-.152],[.021,-.112],[0,-.105]].map(v=>new T.Vector2(...v)),24),brass);
    bell.oval([0,-.191,0],[.012,.016,.012],iron);
    const o=bell.finish(frame,new T.MeshStandardMaterial({vertexColors:true,metalness:.26,roughness:.37}),false);
    o.position.set(s*.118,2.163,3.742);
    o.scale.setScalar(.82+s*.09);
    return o;
  });
  oak.stick([.38,.479,.82],[1.684,.575,1.435],.043,0x7e5332);
  oak.stick([.72,.654,1.558],[1.532,.654,1.558],.036,ash);
  for(const x of [.801,1.431])ties.stick([x,.653,1.548],[1.112,.504,1.214],.014,iron);
  oak.finish(frame,wood,false);
  ties.finish(frame,undefined,false);
  hood.finish(frame,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:assets.maps.bark,color:new T.Color(2.6,2.39,2.273),roughness:.95}),false);
  return (d:number,pull:number)=>{
    for(const {wheel,r} of wheels)wheel.rotation.x=d/r;
    for(const [i,b] of bells.entries())b.rotation.x=pull*.52*Math.sin(5.59*d+i*.92);
  };
}

export function collar(horse:T.Object3D,shaft:boolean) {
  const tack=new Batch();
  const bow:Point[]=Array.from({length:24},(_,i)=>{
    const a=i*tau/24;
    return [.286*Math.sin(a)*(1-.171*Math.cos(a)),1.338+.394*Math.cos(a),-.596+.169*Math.cos(a)];
  });
  tack.line(bow,.064,0x382923,40,true);
  tack.line(bow.map(([x,y,z])=>[x*1.13,y,z-.046]),.023,0x976337,40,true);
  for(const s of [-1,1]){
    tack.line([[s*.292,1.245,-.652],[s*.343,1.138,-.17],[s*.362,1.082,.584],
      [s*.233,1.163,.884],[0,1.217,.93]],.019,hide);
    for(const z of [-.178,.418]){
      tack.line([[s*.327,1.116,z],[s*.29,1.358,z],[s*.148,1.473,z],[0,1.501,z]],.016,hide);
      tack.oval([s*.342,1.105,z],[.025,.023,.02],brass);
    }
    tack.stick([s*.181,1.425,.418],[s*.208,1.536,.418],.01,0x675032);
    tack.add(new T.TorusGeometry(.027,.005,6,13),0x987341,[s*.208,1.563,.418]);
    tack.add(new T.TorusGeometry(.046,.009,7,18).rotateY(Math.PI/2),brass,[s*.333,1.29,-.61]);
  }
  if(shaft)tack.oval([0,1.491,.142],[.211,.079,.139],0x453428);
  tack.finish(horse,undefined,false);
}

export function satchel(frame:T.Group) {
  const b=new Batch();
  b.box([0,0,0],[.385,.23,.112],0x62341d);
  b.oval([0,.063,.038],[.201,.088,.043],0x764522);
  for(const s of [-1,1]){
    b.line([[s*.195,-.104,0],[s*.196,.105,0],[s*.163,.115,.065],[s*.124,.049,.08],[s*.123,-.079,.061]],.012,0x442415);
    b.box([s*.122,-.035,.078],[.041,.027,.009],brass);
  }
  b.oval([0,-.02,.082],[.036,.036,.008],0x9b3921);
  b.line([[-.188,.08,0],[-.112,.182,0],[.128,.175,0],[.188,.083,0]],.012,hide);
  return b.finish(frame,undefined,false);
}

// Fling off the crown of the tyre, then fall at g. All drops occupy one call.
export function splashes(frame:T.Group) {
  const rnd=dice(330), m=new T.Matrix4();
  const o=new T.InstancedMesh(new T.IcosahedronGeometry(1),new T.MeshStandardMaterial({color:0x523420,roughness:.56}),48);
  o.frustumCulled=false;
  frame.add(o);
  const drops=Array.from({length:o.count},()=>[rnd(),rnd(),rnd(),rnd()]);
  return (d:number,pull:number)=>{
    o.visible=pull>.1&&d<35;
    if(!o.visible)return;
    for(let i=0;i<o.count;i++){
      const [u,v,w,h]=drops[i],s=i%2?1:-1,age=(u+d*.554)%1*.66;
      const r=.017*w*ease(.63,.38,age)*pull;
      o.setMatrixAt(i,m.makeScale(r,1.6*r,r).setPosition(s*(.782+v*age*.98),.354+(1.8+h)*age-4.905*age*age,.458-age*(1.4+v)));
    }
    o.instanceMatrix.needsUpdate=true;
  };
}
