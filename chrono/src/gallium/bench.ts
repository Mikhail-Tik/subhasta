import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { incidence, lines, refract, type Sample } from './physics';

export const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
const PI = Math.PI, up = V(0, 1), height = .158, radius = .043;
const electrode = V(-.295, height, -.28 * radius);
export const wick = V(.301, .174, -.035);
export const wheel = V(wick.x, .136, wick.z + .048);
export function random(seed: number) {
  return () => ((seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296);
}

export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d')!);
  return new T.CanvasTexture(c);
}

function grain() {
  const r = random(63);
  return paint(1024, 1024, c => {
    const a = c.createImageData(1024, 1024);
    for (let y = 0; y < 1024; ++y) {
      const streak = r();
      let length = r();
      for (let x = 0; x < 1024; ++x) {
        if (r() < .025) length = r();
        const i = (y * 1024 + x) * 4;
        a.data[i] = r() * 255;
        a.data[i + 1] = 95 * streak + 96 * length + r() * 64;
        const b = y * .3 + 2 * Math.sin(.013 * x + y * .04) + 4 * Math.sin(x * .007 + y * .021);
        a.data[i + 2] = 108 + 22 * Math.cos(b) + 19 * Math.sin(b * .238) + 78 * length + 24 * r();
        a.data[i + 3] = 255;
      }
    }
    c.putImageData(a, 0, 0);
  });
}

function engraving(page: boolean) {
  const r = random(8);
  return paint(1024, 1024, c => {
    if (page) {
      c.fillStyle = '#bca781'; c.fillRect(0, 0, 1024, 1024);
      c.strokeStyle = '#61483766'; c.fillStyle = '#32211b'; c.lineWidth = 2;
      c.font = 'italic 51px serif';
      c.fillText('27 août    1875.', 185, 133);
      for (let i = 0; i < 11; i++) {
        const y = 213 + 68 * i;
        c.beginPath(); c.moveTo(66, y); c.lineTo(949, y); c.stroke();
        if (!i || i === 4 || i === 8) continue;
        c.lineWidth = 2.8;
        c.beginPath(); c.moveTo(103, y);
        for (let x = 103; x < 855 - (i % 4) * 43; x += 11) {
          const h = r() * 47;
          c.bezierCurveTo(x + 25, y - h * 1.8, x - 4, y + r() * 11, x + 11, y - 2);
          if (r() < .15) { x += 28; c.moveTo(x + 11, y); }
        }
        c.stroke();
      }
      c.fillText('Blende de Pierrefitte', 109, 207);
      c.fillText('Zn     α    β     γ', 109, 480);
      return;
    }
    c.translate(512, 512); c.fillStyle = '#ab8549'; c.fillRect(-512, -512, 1024, 1024);
    c.strokeStyle = '#241609'; c.fillStyle = '#211106'; c.textAlign = 'center'; c.font = '25px serif';
    for (let i = 0; i < 360; ++i) {
      c.lineWidth = i % 5 ? 1.5 : 3;
      c.beginPath(); c.moveTo(0, -495); c.lineTo(0, -495 + (i % 5 ? 18 : 39)); c.stroke();
      if (i % 10 === 0) c.fillText(String(i), 0, -420);
      c.rotate(PI / 180);
    }
    for (const size of [400, 410, 499]) {
      c.beginPath(); c.arc(0, 0, size, 0, PI * 2); c.stroke();
    }
  });
}

const vertexShader = /* glsl */ `
varying vec3 P, N;
varying vec2 U;
void main() {
  P = (modelMatrix * vec4(position,1.)).xyz;
  N = mat3(modelMatrix)*normal;
  U = uv;
  gl_Position = projectionMatrix * viewMatrix * vec4(P,1.);
}`;

// The two light sources are also visible in the brass. Use a striped reflection for
// the tall window and a much narrower one for the flame, stretched on turned parts.
const fragmentShader = /* glsl */ `
vec3 safeUnit(vec3 a){return a*inversesqrt(max(dot(a,a),1e-22));}
vec2 safeUnit(vec2 a){return a*inversesqrt(max(dot(a,a),1e-22));}
varying vec3 P, N;
varying vec2 U;
uniform vec3 tint, wick, electrode;
uniform float breath;
uniform float metal, lamp, arc, kind;
uniform sampler2D noiseMap, ink;
void main() {
  vec3 n=safeUnit(N), v=safeUnit(cameraPosition-P);
  vec3 l=wick-P, s=electrode-P;
  float d=length(l), ds=length(s);
  l/=max(d,.00001); s/=max(ds,.00001);
  vec3 r=reflect(-v,n);
  vec2 uv = vec2(P.x + P.z*.66, P.y + P.z*.48);
  vec3 grain=texture2D(noiseMap,uv*4.).rgb;
  float patina=texture2D(noiseMap,uv*.29,3.).r;
  float fine=(grain.r-.5)*.25 + (grain.g-.5)*.53;
  vec3 base=tint;
  if(kind==1.){
    vec2 w=P.xz*vec2(.86,1.75);
    w.y+=sin(w.x*9.+w.y*3.)*.008;
    vec3 wood=texture2D(noiseMap,w).rgb;
    base*=.52+.83*wood.b+wood.g*.36;
    base*=.65+.35*smoothstep(.0,.003,abs(fract(P.z*7.+.4)-.5));
  }
  if(kind==2.) base=texture2D(ink,U).rgb;
  if(kind==3.) {
    float groove=sin(U.x*389.557);
    base*=.69+.29*groove;
    n=safeUnit(n+vec3(n.z,0.,-n.x)*groove*.22);
  }
  float rim=pow(max(0.,1.-abs(dot(n,v))),3.);
  vec3 warm=vec3(1.,.658,.326)*lamp/(.63+7.3*d*d);
  vec3 blue=vec3(.46,.61,1.)*arc/(.29+16.*ds*ds);
  vec3 cold=safeUnit(vec3(-.75,.82,-.74));
  vec3 sky=vec3(.20,.26,.38);
  float D=max(0.,dot(n,l)), B=max(0.,dot(n,s));
  float fres=.35+rim*.9;
  vec3 c=base*(vec3(.092,.078,.075)+warm*(.16+1.04*D)+blue*(.05+.66*B)+sky*(.14+.8*max(0.,dot(n,cold))));
  float u=clamp(dot(r,l),0.,1.), e=clamp(dot(r,s),0.,1.);
  float windowLight=pow(max(0.,dot(r,cold)),8.);
  vec3 sheen=warm*(pow(u,24.)*.72+pow(u,350.)*2.5)+blue*(pow(e,22.)*.47+pow(e,390.)*1.9)
      +sky*(windowLight*1.2+rim*.62);
  float strip=smoothstep(.82,.93,dot(safeUnit(r.xz),safeUnit(cold.xz)));
  float bars=.25+.75*smoothstep(.04,.1,abs(fract((r.x-r.z)*6.)-.5));
  sheen+=sky*strip*bars*smoothstep(-.45,.0,r.y)*1.25;
  sheen+=warm*pow(max(0.,dot(safeUnit(r.xz),safeUnit(l.xz))),95.)*max(0.,1.-abs(l.y-r.y)*2.);
  c+=sheen*mix(vec3(.065),(.3+base)*fres,metal);
  if(metal>.55) {
    // A partial whorl on the telescope and a mottled patina in its turned ridges.
    vec2 a=vec2(P.z-.101,P.y-.166)*65.;
    a.x+=a.y*a.y*.24;
    float printMark=(1.-smoothstep(.12,1.,length(a)))*(.5+.5*sin(length(a)*145.));
    c*=(.75+.45*patina)*(1.-.23*printMark);
    c+=vec3(.54,.36,.16)*metal*rim*(.18+lamp*.65);
  }
  c*=1.+fine; c*=1.-.72*smoothstep(.14,.61,-P.z);
  // Penumbra from the small window behind the observer, cast over the shelves.
  if(P.z<-.38){
    vec2 q=P.xy-vec2(-.101+.009*breath,.358+.004*breath);
    float head=length((q+vec2(q.y*.17,0.))/vec2(.092,.143));
    float shoulders=length((q+vec2(.027,.251))/vec2(.256,.166));
    float neck=length((q+vec2(.008,.143))/vec2(.059,.13));
    float shade=smoothstep(.90,1.13,min(head,min(neck,shoulders)));
    c=(c+lamp*vec3(.125,.082,.036)*exp(-dot(q,q)*8.))*(.23+.77*shade);
  }
  if(kind==4.) {
    float g=max(0.,1.-abs(dot(n,v)));
    c=base*.22+sheen*.73+(.07+pow(g,3.)*.75)*vec3(.64,.8,.91);
    c+=vec3(.48,.63,1.)*arc*pow(max(0.,1.-9.*abs(P.y-.158)),10.)*.43;
    gl_FragColor=vec4(c,clamp(.105+g*.44+length(sheen)*.34,0.,1.));return;
  }
  gl_FragColor=vec4(c/max(1.+c*.32,vec3(.00001)),1.);
}`;

export function halo() {
  return paint(192, 192, c => {
    const g = c.createRadialGradient(96, 96, 0, 96, 96, 96);
    for (const [p, a] of [[0,1],[.04,.83],[.13,.35],[.42,.095],[.74,.018],[1,0]]) g.addColorStop(p!, 'rgba(255,255,255,'+a+')');
    c.fillStyle = g; c.fillRect(0, 0, 192, 192);
  });
}

export function laboratory(scene: T.Scene) {
  const breath={value:0};
  const noiseMap = grain();
  noiseMap.wrapS = noiseMap.wrapT = T.RepeatWrapping;
  const lamp = {value: 1}, arc = {value: 0};
  const surface = (hex: number, metal = 0, kind = 0, ink = noiseMap) => new T.ShaderMaterial({
    vertexShader, fragmentShader, transparent: kind === 4, depthWrite: kind !== 4,
    side: kind === 4 ? T.DoubleSide : T.FrontSide,
    uniforms: { breath, tint: {value: new T.Color(hex).convertLinearToSRGB()}, lamp, arc, wick: {value: wick},
      electrode: {value: electrode}, noiseMap: {value: noiseMap}, ink: {value: ink}, metal: {value: metal}, kind: {value: kind} },
  });
  const brass = surface(0xd7a761,.95), old = surface(0x906039,.87), copper = surface(0xad5832,.78);
  const knurl = surface(0xc3985c,.91,3), iron = surface(0x292021,.47), wood = surface(0x794330,.19,1);
  const glass = surface(0x749cac,.73,4), amber = surface(0x8e411c,.36), card = surface(0xcebd93);
  const book = surface(0x53372b,.08), ivory = surface(0xf2eee1,.12);
  // Batch static objects by finish. Moving pieces have their own local coordinates.
  const batch = new Map<T.Material,T.BufferGeometry[]>();
  function add(g: T.BufferGeometry, m: T.Material, at: T.Vector3, axis = up) {
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(up, axis)).translate(at.x,at.y,at.z);
    if (!batch.has(m)) batch.set(m, []);
    batch.get(m)!.push(g.index ? g.toNonIndexed() : g);
  }
  function box(x: number,y: number,z: number,w: number,h: number,d: number,m: T.Material, turn=0) {
    add(new T.BoxGeometry(w,h,d).rotateY(turn),m,V(x,y,z));
  }
  function round(m: T.Material, at: T.Vector3, radius: number, h: number, axis = up, top=radius, steps=48) {
    add(new T.CylinderGeometry(top,radius,h,steps),m,at,axis);
  }
  function between(m: T.Material,a: T.Vector3,b: T.Vector3,r: number) {
    round(m,a.clone().lerp(b,.5),r,a.distanceTo(b),b.clone().sub(a).normalize(),r,14);
  }
  function turned(m: T.Material, at: T.Vector3, profile: number[][], axis = up) {
    add(new T.LatheGeometry(profile.map(([y,x]) => new T.Vector2(x!*.001,y!*.001)),64),m,at,axis);
  }
  const shadowMap = paint(256,256,c => {
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#030102ff'); g.addColorStop(.57,'#080407c9'); g.addColorStop(1,'#07030200');
    c.fillStyle=g;c.fillRect(0,0,256,256);
  });
  const shade = new T.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false});
  const shadow = (x:number,z:number,w:number,d:number) => add(new T.PlaneGeometry(w,d).rotateX(-PI/2),shade,V(x,.0006,z));
  // The near edge lies under the observer, so an upright page has no void below.
  box(0,-.025,.2,1.64,.05,1.44,wood);
  box(0,.53,-.78,2.6,1.8,.07,book);
  const rnd = random(741);
  function bottle(x: number, y: number,z: number, scale: number) {
    const p=V(x,y,z);
    const profile=[[0,0],[0,26],[3,29],[65,29],[68,28],[77,14],[80,12],[92,12],[93,15],[97,15],[99,10],[99,0]];
    turned(rnd()>.42?amber:iron,p,profile.map(pair=>pair.map(v=>v*scale)));
    round(wood,V(x,y+.104*scale,z),.010*scale,.014*scale,up,.012*scale);
    round(card,V(x,y+.041*scale,z),.0293*scale,.033*scale);
    if(y===0)shadow(x,z,.115*scale,.094*scale);
  }
  for(let i=0;i<3;i++) {
    const y=i*.221+.008;
    box(0,y,-.615,1.8,.02,.264,wood);
    for(let j=0;j<16;j++) bottle(j*.104-.78,y+.01,-.56-rnd()*.05,.73+rnd()*.92);
  }
  for(const x of [-.69,-.29,.162,.568]) box(x,.37,-.61,.024,.74,.25,wood);
  for(let i=0;i<5;i++) bottle(-.438+i*.082,0,-.285-rnd()*.06,.89+.43*rnd());
  // A curtained window, also seen looking back from the drop.
  const pane=new T.MeshBasicMaterial({color:0xabc8ed});
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)box(-.93,.14+.238*j,-.32+i*.27,.02,.216,.244,pane);
  for (let i=0;i<4;i++) {
    box(.32,.018+.036*i,-.345,.26,.033,.169,i%2?book:wood,-.2+i*.08);
    box(.32,.02+.036*i,-.341,.25,.024,.17,card,-.2+i*.08);
  }
  for(const [x,z] of [[-.366,.118],[-.303,.14],[-.239,.16],[-.175,.182]]) bottle(x!,0,z!,.60);
  // Open notebook and steel nib
  const page = surface(0xffffff,0,2,engraving(true));
  for (const sign of [-1,1]) {
    const x=.276+.078*sign, z=.254-.025*sign;
    box(x,.006,z,.165,.01,.225,book,.31);
    box(x,.014,z,.157,.01,.213,card,.31);
    add(new T.PlaneGeometry(.156,.212).rotateX(-PI/2).rotateY(.31),page,V(x,.0193,z));
  }
  between(iron,V(.264,.025,.33),V(.396,.025,.207),.0055);
  between(brass,V(.264,.025,.33),V(.242,.022,.35),.003);
  // Duboscq pattern, central stand and graduated circle.
  shadow(-.015,.009,.42,.33);
  turned(iron,V(),[[0,0],[1,102],[6,102],[9,97],[11,94],[17,91],[22,66],[24,40],[28,37],[32,24],[90,21],[96,31],[108,32],[110,0]]);
  for(const [y,r,h] of [[.011,.095,.002],[.03,.035,.006],[.04,.025,.007],[.085,.024,.004],[.101,.04,.008],[.112,.092,.009],[.121,.069,.008]]) round(brass,V(0,y,0),r,h);
  add(new T.CircleGeometry(.092,112).rotateX(-PI/2),surface(0, .56,2,engraving(false)),V(0,.117,0));
  round(iron,V(0,.13,0),.061,.011);
  for(let i=0;i<3;i++){
    const x=.068*Math.cos(PI*2*i/3),z=.068*Math.sin(PI*2*i/3);
    round(iron,V(x,.132,z),.004,.021);
    round(knurl,V(x,.141,z),.008,.009);
  }
  const prism = new T.CylinderGeometry(radius,radius,.044,3,1,false,-PI/2);
  add(prism,glass,V(0,height,0));
  const edge=new T.LineSegments(new T.EdgesGeometry(prism),new T.LineBasicMaterial({color:0xadbcd4,transparent:true,opacity:.56}));
  scene.add(edge);
  // Collimator, viewing telescope and illuminated scale
  const outgoing=V(Math.cos(refract(530).deviation),0,Math.sin(refract(530).deviation));
  const eyepiece=outgoing.clone().multiplyScalar(.302).setY(height);
  for(const [i,axis] of [V(-1),outgoing,V(.43,0,-.903).normalize()].entries()) {
    const p=V(0,height,i===0?electrode.z:0);
    const a=(t:number)=>p.clone().addScaledVector(axis,t);
    turned(brass,p,[[61,0],[61,25],[65,26],[68,24],[185,22],[190,21],[191,0]],axis);
    for(const t of [.068,.077,.169,.174,.19])round(old,a(t),t<.1?.026:.0235,.003,axis);
    round(iron,a(.196),.024,.02,axis);
    round(knurl,a(.201),.0246,.007,axis);
    round(old,a(.228),.016,.057,axis);
    round(brass,a(.256),.02,.012,axis);
    round(iron,a(.264),.018,.007,axis);
    if(i===1) {
      turned(iron,p,[[264,14],[275,13],[281,18],[286,22],[291,22],[294,20],[294,0]],axis);
      round(brass,a(.289),.0226,.002,axis);
      round(glass,a(.295),.012,.002,axis);
    }
    if(i===0){
      box(-.27,height,electrode.z,.006,.039,.0018,ivory);
      round(knurl,a(.255).add(V(0,.032,0)),.011,.009);
      round(brass,a(.255).add(V(0,.024,0)),.004,.015);
    }
    between(old,a(.055).add(V(0,-.051,0)),a(.144).add(V(0,-.024,0)),.007);
    round(iron,a(.146).add(V(0,-.013,0)),.023,.011,axis);
    between(brass,a(.18),a(.18).add(V(0,.041,0)),.003);
    round(knurl,a(.18).add(V(0,.035,0)),.01,.008);
  }
  // A loop in the sample and the second lead just over the liquid.
  shadow(-.326,0,.19,.21);
  round(iron,V(-.318,.007,0),.065,.012);
  round(brass,V(-.318,.015,0),.059,.004);
  round(old,V(-.367,.114,-.021),.006,.214);
  for (const y of [.119,.206]){
    between(brass,V(-.368,y,-.021),V(-.295,y,electrode.z),.004);
    round(knurl,V(-.367,y,-.021),.013,.015);
    round(iron,V(-.295,y,electrode.z),.011,.011);
  }
  round(glass,electrode.clone().add(V(0,-.021,0)),.009,.035);
  round(surface(0x7c9fa6,.36),electrode.clone().add(V(0,-.024,0)),.007,.033);
  between(iron,electrode.clone().add(V(0,-.051,0)),electrode.clone().add(V(0,-.01,0)),.0015);
  between(iron,electrode.clone().add(V(0,.008,0)),electrode.clone().add(V(0,.046,0)),.0014);
  for (let j=0;j<2;j++){
    const curve=new T.CatmullRomCurve3([V(-.367,j?.207:.117,-.021),V(-.4,j?.21:.12,.01),V(-.43,.055,.04),V(-.46,.008,-.02),V(-.47,.01,-.15)]);
    add(new T.TubeGeometry(curve,30,.0028,8),j?copper:iron,V());
  }
  // Oil lamp, wick wheel and chimney
  const foot=V(wick.x,0,wick.z);
  shadow(.296,-.033,.24,.2);
  turned(old,foot,[[0,0],[0,69],[6,69],[11,62],[13,54],[18,53],[25,24],[32,18],[56,16],[64,31],[70,49],[84,57],[99,54],[110,45],[118,26],[126,24],[145,19],[149,0]]);
  for(const [y,r] of [[.012,.061],[.024,.031],[.057,.024],[.087,.057],[.096,.056],[.122,.031],[.144,.037]])round(brass,V(wick.x,y,wick.z),r,.004);
  for(let i=0;i<40;i++)round(brass,V(wick.x+.029*Math.sin(i*PI/20),.134,wick.z+.029*Math.cos(i*PI/20)),.001,.018,up,.001,6);
  between(brass,V(wick.x,.136,wick.z),wheel,.003);
  round(knurl,wheel,.013,.006,V(0,0,1));
  turned(glass,foot,[[145,33],[159,39],[174,42],[189,41],[216,26],[233,22],[327,20],[329,21]]);
  round(iron,V(wick.x,.152,wick.z),.008,.009);
  // Two steering mirrors for the lamp. Their normals bisect the incoming
  // and the reversed outgoing direction. The spark uses the same slit.
  const path=[wick,V(-.355,.23,-.213),V(-.355,height,electrode.z),electrode];
  for(const i of [1,2]){
    const point=path[i], normal=path[i-1].clone().sub(point).normalize().add(path[i+1].clone().sub(point).normalize()).normalize();
    between(old,V(point.x,0,point.z),point,.0028);
    round(brass,point,.017,.003,normal);
    round(ivory,point.clone().addScaledVector(normal,.002),.015,.001,normal);
  }
  for(const [material,list] of batch) scene.add(new T.Mesh(mergeGeometries(list),material));
  const glow=halo();
  function light(p:T.Vector3,hex:number,width:number,h=width) {
    const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,color:hex,blending:T.AdditiveBlending,depthWrite:false,transparent:true}));
    sprite.position.copy(p); sprite.scale.set(width,h,1); scene.add(sprite); return sprite;
  }
  const fire=light(wick,0xff982e,.53), core=light(wick,0xffd677,.108,.19);
  const flame=new T.Mesh(new T.SphereGeometry(1,24,16),new T.MeshBasicMaterial({color:0xffedaa}));
  flame.position.copy(wick); scene.add(flame);
  const white=light(electrode,0xffffff,.049), spark=light(electrode,0x736dff,.32), bloom=light(V(0,height,.013),0x94beff,.145);
  const flash=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:19},()=>V())),new T.LineBasicMaterial({color:0xffffff}));
  scene.add(flash);
  const rays=new T.Group();
  scene.add(rays);
  const rayMats:T.MeshBasicMaterial[]=[];
  for(const [name,spectrum] of Object.entries(lines)){
    const group=new T.Group(); group.name=name; rays.add(group);
    for(const [nm,intensity] of spectrum) {
      const {inside,deviation}=refract(nm);
      const x=-radius+Math.abs(electrode.z)/Math.tan(PI/6);
      const entry=V(x,height,electrode.z);
      const exit=V(radius*.5,height,entry.z+(radius*.5-x)*Math.tan(incidence-inside));
      const end=exit.clone().addScaledVector(V(Math.cos(deviation),0,Math.sin(deviation)),.067);
      for (const [i,[a,b]] of [[electrode,entry],[entry,exit],[exit,end]].entries()){
        const dir=b!.clone().sub(a!);
        const col=nm<430?0x8b43ff:nm<475?0x236aff:nm<500?0x19ceff:nm<560?0x23ee98:nm<600?0xffc434:0xff3021;
        const m=new T.MeshBasicMaterial({color:i?col:0xd2d4ff,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
        const ray=new T.Mesh(new T.CylinderGeometry(.00046,.00046,dir.length(),6),m);
        ray.position.copy(a!).lerp(b!,.5);ray.quaternion.setFromUnitVectors(up,dir.normalize());
        m.userData.strength=intensity*(i?.74:.23);rayMats.push(m);group.add(ray);
      }
    }
  }
  const filament=new T.Line(new T.BufferGeometry().setFromPoints([...path,V(0,height,electrode.z)]),
    new T.LineBasicMaterial({color:0xffdd9b,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
  scene.add(filament);
  const fan=new T.Group();scene.add(fan);
  for(const [nm,color] of [[407,0x954dff],[475,0x1190ff],[527,0x45f875],[580,0xffdb38],[651,0xff5938]]){
    const {inside,deviation}=refract(nm);
    const x=-radius+Math.abs(electrode.z)/Math.tan(PI/6);
    const exit=V(radius*.5,height,electrode.z+(radius*.5-x)*Math.tan(incidence-inside));
    const end=exit.clone().addScaledVector(V(Math.cos(deviation),0,Math.sin(deviation)),.068);
    fan.add(new T.Line(new T.BufferGeometry().setFromPoints([V(x,height,electrode.z),exit,end]),
      new T.LineBasicMaterial({color,transparent:true,opacity:.87,blending:T.AdditiveBlending,depthWrite:false})));
  }
  const particles=new T.BufferGeometry();
  particles.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:550},()=>[rnd()-.5,.39*rnd(),.48*rnd()-.18]).flat(),3));
  const dust=new T.Points(particles,new T.PointsMaterial({size:.003,map:glow,color:0xffd598,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
  scene.add(dust);
  function update(t:number, lit:number, power:number, sample:Sample) {
    breath.value=Math.sin(t*1.37);filament.material.opacity=lit*.72;fan.visible=lit>.1;
    const flicker=.96+.03*Math.sin(t*9)+.018*Math.sin(t*23);
    lamp.value=lit*flicker;
    arc.value=power*(.86+.11*Math.sin(t*35)+.03*Math.sin(t*107));
    fire.material.opacity=lamp.value*.86; core.material.opacity=lit;
    flame.visible=lit>.01;
    flame.scale.set(.006*lit,.018*lit*flicker,.005*lit);
    flame.rotation.z=.064*Math.sin(t*6.3)+.085*Math.sin(t*2.1);
    white.material.opacity=power;spark.material.opacity=arc.value;bloom.material.opacity=arc.value*.48;
    flash.visible=power>.25;
    const points=flash.geometry.getAttribute('position');
    const j=random(197+Math.floor(t*53));
    for(let i=0;i<points.count;i++) points.setXYZ(i,electrode.x+.003*(j()-.5),height+.008-i*.00087,electrode.z+.002*j());
    points.needsUpdate=true; flash.frustumCulled=false;
    for(const g of rays.children)g.visible=g.name===sample||(sample==='ore'&&['gallium','zinc'].includes(g.name));
    for(const m of rayMats)m.opacity=arc.value*m.userData.strength;
    dust.position.set(.026*Math.sin(.36*t),.025*Math.sin(.6*t),.018*Math.cos(.38*t));dust.rotation.y=Math.sin(t*.21)*.046;
    dust.material.opacity=.27*lamp.value+.21*arc.value;
  }
  return { update, eyepiece, electrode, noiseMap, ivory, iron, brass };
}
