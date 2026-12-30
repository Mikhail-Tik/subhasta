import * as T from 'three';
import { gold, turned } from './hands';
import { desk, ease, eye } from './route';
import { morning, random, surface } from './plate';

const wood = `
${morning}
varying vec3 wp;
uniform sampler2D grain;
void main(){
  vec2 p=wp.xz;
  float band=floor((p.y+.475)*7.);
  float x=p.x+sin(21.*band)*.61;
  float y=p.y+.009*sin(x*6.+band)+.004*cos(x*10.-p.y*50.);
  float g=texture2D(grain,vec2(x*.72,y*1.31)).r;
  float wave=sin(y*530.+g*4.+x*8.);
  vec3 c=mix(vec3(.23,.085,.038),vec3(.59,.315,.137),g*.88+.078*wave);
  c*=1.-.25*smoothstep(.493,.5,abs(fract((p.y+.475)*7.)-.5));
  float edge=min(.87-abs(p.x),.475-abs(p.y));
  c*=.74+.26*smoothstep(.0,.024,edge);
  if(abs(edge-.043)<.002 || abs(edge-.051)<.00065 || abs(edge-.018)<.0015)c=vec3(.83,.55,.25);
  if(edge>.024 && edge<.04)c*=.58+.38*abs(sin((p.x+p.y)*180.));
  float paper=max(abs(p.x)-.734,abs(p.y)-.358);
  vec3 l=morning(p);
  c=c*l*1.06+pow(l.r,5.)*vec3(.099,.092,.066);
  c*=.31+.69*smoothstep(-.004,.015,paper);
  float s=length((p-vec2(.751,-.332))*vec2(5.9,4.7));
  c*=.35+.65*smoothstep(.57,.86,s);
  c*=.21+.79*smoothstep(.036,.114,length(p-vec2(.732,.334)));
  c*=.35+.65*smoothstep(.028,.082,length(p-vec2(-.687,-.32)));
  gl_FragColor=vec4(c,1.);
}`;

function veneer() {
  const c=surface(1024,1024), rng=random(77);
  c.fillStyle='#8b8b8b'; c.fillRect(0,0,1024,1024);
  for(let i=0;i<13600;i++){
    const v=rng()*255;
    c.strokeStyle='rgba('+v+','+v+','+v+',.29)';
    const y=rng()*1024,x=rng()*1400-600;
    c.lineWidth=.3+Math.pow(rng(),8)*5;
    c.beginPath(); c.moveTo(x,y); c.quadraticCurveTo(x+260,y+rng()*7,x+670*rng(),y); c.stroke();
  }
  const t=new T.CanvasTexture(c.canvas); t.wrapS=t.wrapT=T.MirroredRepeatWrapping; return t;
}

function garden() {
  const c=surface(1250,760), rand=random(55);
  const sky=c.createLinearGradient(0,0,0,760);
  sky.addColorStop(0,'#afd4ce'); sky.addColorStop(.56,'#ffffe1'); sky.addColorStop(1,'#98ac60');
  c.fillStyle=sky;c.fillRect(0,0,1250,760);
  for(let i=0;i<170;i++){
    const x=rand()*1260,y=260+rand()*530;
    c.strokeStyle='#53493388'; c.lineWidth=1+rand()*10;
    c.beginPath(); c.moveTo(x+5,760); c.lineTo(x,y); c.stroke();
    for(let j=0;j<120;j++){
      const v=rand(), r=rand()*24+3;
      c.fillStyle='hsla('+(48+rand()*46)+',35%,'+(20+v*46+Math.max(0,310-y)*.09)+'%,.62)';
      c.beginPath();c.arc(x+rand()*136-68,y+rand()*153-v*42,r,0,7);c.fill();
    }
  }
  c.fillStyle='#fff0b849'; c.fillRect(0,0,1250,760);
  for(let i=0;i<850;i++){
    c.fillStyle='rgba(255,255,212,'+rand()*.68+')'; c.beginPath(); c.arc(rand()*1120,rand()*760,rand()*13,0,7); c.fill();
  }
  const soft=surface(1250,760); soft.filter='blur(6px)'; soft.drawImage(c.canvas,0,0);
  const t=new T.CanvasTexture(soft.canvas);t.colorSpace=T.SRGBColorSpace;return t;
}

export function feather() {
  const c=surface(176,730),rng=random(333);
  for(let i=0;i<2;i++) {
    const s=i?1:-1;
    for(let j=0;j<485;j++) {
      const k=j/485,y=600-k*538;
      const w=74*Math.pow(Math.sin((k*.91+.09)*Math.PI),.65)*(i?.76:1)*(1-.17*rng());
      c.strokeStyle='rgba(255,243,209,'+(.54+.41*rng())+')';
      c.beginPath();c.moveTo(88,y);
      c.quadraticCurveTo(88+w*.93*s,y-50,88+w*s,y-65-rng()*14);
      c.stroke();
    }
  }
  c.fillStyle='#f7e5bf'; c.fillRect(86,28,4,670);
  const tex=new T.CanvasTexture(c.canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}

export function cabinet(scene:T.Scene,light:Record<string,T.IUniform>) {
  scene.background=new T.Color(0x3b251a);
  scene.add(new T.HemisphereLight(0xffedd8,0xb87952,1.01));
  const sun=new T.DirectionalLight(0xffeed1,1.83);
  sun.position.set(-.86,.86,-.35); scene.add(sun);
  const right=new T.DirectionalLight(0xc5e4ff,.48);right.position.set(.1,.7,.6);scene.add(right);
  const material=(color:number)=>new T.MeshPhongMaterial({color,shininess:13,specular:0x201916});
  const copper=gold(), ebony=material(0x2c1610), cream=material(0xffebbd), verde=material(0x1b3830);
  function box(parent:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,m:T.Material){
    const part=new T.Mesh(new T.BoxGeometry(w,h,d),m); part.position.set(x,y,z); parent.add(part); return part;
  }
  const walnut=new T.ShaderMaterial({uniforms:{...light,grain:{value:veneer()}},
    vertexShader:'varying vec3 wp; void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}',
    fragmentShader:wood});
  const board=new T.Mesh(new T.PlaneGeometry(1.74,.95),walnut);
  board.rotation.x=-Math.PI/2;board.position.y=-.002;scene.add(board);
  box(scene,0,-.037,0,1.738,.069,.949,ebony);
  box(scene,0,-.026,0,1.743,.004,.953,copper);
  box(scene,0,-.084,0,1.684,.043,.895,ebony);
  for(const a of [-1,1]) for(const b of [-1,1])
    turned(scene,[[.027,-.8],[.052,-.72],[.04,-.68],[.049,-.32],[.072,-.28],[.049,-.193],[.074,-.12],[.073,-.085]],ebony).position.set(a*.75,0,b*.37);
  box(scene,0,-.821,0,8,.06,8,material(0x673721));
  box(scene,.5,-.784,.04,3.3,.012,2.46,material(0x521d1b));
  const wall=material(0x385452);
  for(let i=0;i<4;i++) {
    const side=new T.Group();side.rotation.y=i*Math.PI/2;scene.add(side);
    const z=i===0 ? -1.075 : -2.2;
    box(side,0,.63,z,5.5,3.1,.08,wall);
    box(side,0,-.3,z+.061,5.5,1,.04,ebony);
    for(const y of [.23,.19,-.71]) box(side,0,y,z+.087,5.5,.016,.019,copper);
    for(let j=-4;j<=4;j++) box(side,j*.51,.99,z+.05,.015,1.5,.02,copper);
  }
  // Leave walking space on the window side. Keep the opening at its
  // original angle and apparent size from the first position at the desk.
  const windowBay=new T.Group();scene.add(windowBay);
  const scale=1.12;
  windowBay.position.fromArray(eye(desk,1)).multiplyScalar(1-scale);
  windowBay.scale.setScalar(scale);
  const pane=new T.Mesh(new T.PlaneGeometry(1.52,1.56),new T.MeshBasicMaterial({map:garden()}));
  pane.position.set(-.465,.52,-.731);windowBay.add(pane);
  for(let i=0;i<=4;i++)box(windowBay,-1.225+i*.38,.52,-.708,i===2?.054:.03,1.66,.04,cream);
  for(let i=0;i<=3;i++)box(windowBay,-.465,-.26+i*.43,-.699,1.56,.04,.05,cream);
  box(windowBay,-.465,-.264,-.668,1.64,.058,.21,cream);
  for(const x of [-1.28,.55]){
    const curtain=new T.PlaneGeometry(.35,2.6,60,14), p=curtain.getAttribute('position');
    for(let i=0;i<p.count;i++){
      const a=p.getX(i), b=p.getY(i);
      p.setXYZ(i,a*(1-.52*Math.cos(3.1*b))+.04*Math.sin(4*b),b,.046*Math.sin(126*a+b*2));
    }
    curtain.computeVertexNormals();
    const t=new T.Mesh(curtain,material(0x72352a));t.position.set(x,.48,-.59);windowBay.add(t);
  }

  box(windowBay,-.465,1.29,-.697,1.56,.046,.055,cream);
  box(windowBay,-.37,1.62,-.582,2.33,.13,.16,ebony);
  box(windowBay,-.37,1.55,-.505,2.36,.014,.024,copper);
  // A silhouette against the glass, seen only from the ends of the table.
  const court=new T.Group();scene.add(court);
  // The far sleeve disappears into the shaded bodice in front of the window.
  const gown=material(0x47192c);
  const dress=turned(court,[[.29,-.72],[.34,-.12],[.285,-.04],[.225,.14],[.214,.29],[.219,.48],[.08,.61]],gown,88);
  dress.scale.z=.66; dress.position.set(.143,0,-.644);
  const sash=turned(court,[[.25,.076],[.252,.085],[.231,.147],[.228,.15]],material(0x19374c),88);
  sash.scale.z=.68; sash.position.copy(dress.position);
  for (const [h,r] of [[.078,.252],[.144,.236]]) {
    const cord=turned(court,[[r,h-.002],[r+.002,h],[r,h+.002]],copper,84);
    cord.scale.z=.68;cord.position.copy(dress.position);
  }
  const flower=new T.InstancedMesh(new T.SphereGeometry(1,12,9),copper,12);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    flower.setMatrixAt(i,new T.Matrix4().compose(
      new T.Vector3(.14+.021*Math.cos(a),.112+.02*Math.sin(a),-.476),
      new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),a),new T.Vector3(.015,.004,.005)));
  }
  court.add(flower);
  const shadow=new T.MeshBasicMaterial({color:0x2d1b20});
  const coiffure=new T.MeshBasicMaterial({color:0x281a1e});
  const silhouette=new T.Group();court.add(silhouette);
  silhouette.position.set(.143,.6,-.637);
  function oval(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number) {
    const o=new T.Mesh(new T.SphereGeometry(1,24,18),mat);
    o.scale.set(w,h,d);o.position.set(x,y,z);parent.add(o);return o;
  }
  turned(silhouette,[[.09,-.016],[.052,.023],[.056,.097],[.085,.131]],shadow);
  oval(silhouette,shadow,0,.148,.02,.089,.12,.097);
  oval(silhouette,coiffure,0,.216,-.012,.113,.104,.117);
  oval(silhouette,coiffure,0,.201,-.106,.095,.078,.071);
  for(const side of [-1,1]){
    oval(silhouette,coiffure,side*.085,.176,-.004,.038,.068,.075);
    const arm=oval(court,gown,.143+side*.18,.326,-.638,.09,.254,.098);
    arm.rotation.z=side*.028;
  }
  oval(court,gown,.342,.066,-.628,.083,.198,.098);
  const book=new T.Group();scene.add(book);book.position.set(.702,.001,-.317);book.rotation.y=-.17;
  box(book,0,.029,0,.182,.048,.24,material(0xd5b177));
  for(let i=0;i<7;i++)box(book,0,.012+i*.0058,0,.183,.0008,.242,material(0x815329));
  for(const y of [.004,.056])box(book,0,y,0,.196,.008,.253,verde);
  const spine=new T.Mesh(new T.CylinderGeometry(.03,.03,.254,28),verde);
  spine.rotation.x=Math.PI/2;spine.position.set(-.092,.03,0);book.add(spine);
  for(let i=-2;i<=2;i++){
    const ring=new T.Mesh(new T.TorusGeometry(.03,.0023,6,32),copper);
    ring.position.set(-.092,.03,.048*i);book.add(ring);
  }
  for(const s of [-1,1]){
    box(book,s*.081,.0605,0,.0018,.001,.219,copper);
    box(book,0,.0605,s*.109,.162,.001,.0018,copper);
  }
  for(const r of [.028,.033,.051]){
    const seal=new T.Mesh(new T.TorusGeometry(r,.001,6,52),copper);
    seal.rotation.x=Math.PI/2;seal.scale.y=1.33;seal.position.y=.061;book.add(seal);
  }
  box(book,.014,.016,.15,.018,.001,.071,material(0xa4341c));
  const tobacco=new T.Group();scene.add(tobacco); tobacco.position.set(-.69,.001,-.321);
  tobacco.rotation.y=.28; tobacco.scale.z=.67;
  turned(tobacco,[[0,0],[.052,.001],[.059,.01],[.06,.034],[.059,.039],[.05,.043],[0,.043]],copper);
  turned(tobacco,[[.059,.011],[.061,.014],[.061,.03],[.06,.032]],material(0x134853));
  turned(tobacco,[[.055,.041],[.049,.045],[0,.047]],material(0x24465a));
  turned(tobacco,[[.031,.044],[.030,.047],[.028,.047],[.027,.045]],copper);
  const grain=veneer();grain.repeat.set(4,4);
  verde.bumpMap=grain;verde.bumpScale=.0005;
  const knob=new T.Mesh(new T.IcosahedronGeometry(.012,2),cream);knob.position.y=.048;tobacco.add(knob);
  const pot=new T.Group();scene.add(pot);pot.position.set(.708,.001,.317);
  turned(pot,[[0,0],[.07,0],[.072,.004],[.069,.009],[.050,.011],[.044,.015],[.046,.021],[0,.021]],copper,8);
  turned(pot,[[.036,.018],[.042,.03],[.042,.069],[.027,.081],[.025,.087],[0,.086]],material(0x102423),12);
  turned(pot,[[.027,.076],[.03,.084],[.026,.09],[.027,.095],[.031,.097],[.03,.102],[.021,.102],[.02,.085]],copper);
  const quill=new T.Group(); pot.add(quill);quill.position.y=.09;quill.rotation.z=.47;quill.rotation.x=-.4;
  turned(quill,[[.0018,0],[.0019,.099],[.0002,.29]],cream);
  const f=new T.Mesh(new T.PlaneGeometry(.066,.255),new T.MeshPhongMaterial({map:feather(),transparent:true,side:T.DoubleSide,depthWrite:false}));
  f.position.y=.155;quill.add(f);
  // Batch the mouldings, window bars, floorboards and covers by finish.
  const batches=new Map<T.Material,T.Mesh[]>();
  scene.updateMatrixWorld(true);
  scene.traverse(part=>{
    if (part instanceof T.Mesh && part.geometry instanceof T.BoxGeometry) {
      if(!batches.has(part.material))batches.set(part.material,[]);
      batches.get(part.material)!.push(part);
    }
  });
  for(const [finish,parts] of batches) if(parts.length>1){
    const group=new T.InstancedMesh(new T.BoxGeometry(),finish,parts.length);
    parts.forEach((part,i)=>{
      const b=part.geometry as T.BoxGeometry, {width,height,depth}=b.parameters;
      group.setMatrixAt(i,part.matrixWorld.clone().scale(new T.Vector3(width,height,depth)));
      part.removeFromParent(); b.dispose();
    });
    scene.add(group);
  }
  return (yaw:number,time:number)=>{
    // Make space at the far edge as the viewer walks round to it.
    court.position.x=1.22*ease((.80-Math.cos(yaw))/.80);
    silhouette.rotation.set(.24+.032*Math.sin(.79*time),-.38+.14*Math.sin(.71*time),-.064);
    return court.position.x;
  };
}
