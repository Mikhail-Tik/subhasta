import * as T from 'three';
import { apple, fruit, random, V, type Light } from './light';

type Point = T.Vector3;
const tint = (hex:number,k=1) => new V(hex>>16,(hex>>8)&255,hex&255).multiplyScalar(k/255);
const add = (p:Point,x:number,y:number,z:number) => new V(p.x+x,p.y+y,p.z+z);

/** One buffer for many different trees, stalks or stones. UV.z is movement in the breeze. */
class Batch {
  points:number[]=[]; colours:number[]=[]; detail:number[]=[]; index:number[]=[];
  point(p:Point,c:Point,u=0,v=0,wind=0) {
    this.points.push(p.x,p.y,p.z); this.colours.push(c.x,c.y,c.z); this.detail.push(u,v,wind);
    return this.points.length/3-1;
  }
  quad(a:number,b:number,c:number,d:number){ this.index.push(a,b,c,a,c,d); }
  face(a:Point,b:Point,c:Point,d:Point,col:Point) {
    this.quad(this.point(a,col),this.point(b,col),this.point(c,col),this.point(d,col));
  }
  box(x:number,y:number,z:number,w:number,h:number,d:number,hex:number,k=1) {
    const a=new V(x-w/2,y,z-d/2),b=new V(x+w/2,y,z-d/2),c=new V(x+w/2,y,z+d/2),e=new V(x-w/2,y,z+d/2);
    const top=(p:Point)=>add(p,0,h,0);
    this.face(a,b,top(b),top(a),tint(hex,k*.65));this.face(b,c,top(c),top(b),tint(hex,k*1.2));
    this.face(c,e,top(e),top(c),tint(hex,k*.9));this.face(e,a,top(a),top(e),tint(hex,k*.55));
    this.face(top(a),top(b),top(c),top(e),tint(hex,k*1.12));
  }
  twig(a:Point,b:Point,r:number,end:number,hex:number,n=6) {
    const axis=b.clone().sub(a).normalize(), right=axis.clone().cross(Math.abs(axis.z)<.95?new V(0,0,1):new V(1,0,0)).normalize();
    const out=right.clone().cross(axis), start=this.points.length/3;
    for(let i=0;i<=n;i++){
      const angle=i*Math.PI*2/n, dir=right.clone().multiplyScalar(Math.cos(angle)).addScaledVector(out,Math.sin(angle));
      const col=tint(hex,.54+.54*Math.max(0,dir.x)+.18*dir.y);
      const j=this.point(a.clone().addScaledVector(dir,r),col);
      this.point(b.clone().addScaledVector(dir,end),col);
      if(j>start)this.quad(j-2,j-1,j+1,j);
    }
  }
  mesh(light:Light,kind:'hedge'|'stone'|'blade'|'leaf'|'bark'|'ground') {
    const geo=new T.BufferGeometry();
    for(const [name,data] of [['position',this.points],['color',this.colours],['detail',this.detail]] as const)
      geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
    geo.setIndex(this.index);
    const mat=new T.ShaderMaterial({
      uniforms:{time:light.time,grain:light.grain, high:{value:0}}, side:T.DoubleSide,transparent:kind==='ground',forceSinglePass:true,vertexColors:true,
      vertexShader:`
        uniform float time; attribute vec3 detail; varying vec3 col,P; varying vec2 uv0;
        void main(){
          vec3 p=position; uv0=detail.xy; col=color;
          p.x+=detail.z*(sin(time*1.8+p.x*2.+p.z)+.45*sin(time*3.2+p.z*3.+p.y*4.));
          P=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform sampler2D grain; uniform float high;
        varying vec3 col,P; varying vec2 uv0;
        void main(){
          vec3 c=col;
          ${kind==='hedge'?`
            float mottle=texture2D(grain,P.xz*.4+P.y*.8).r;
            float twig=texture2D(grain,P.xy*5.+P.zy*2.).r;
            if(length(uv0)>.39+.56*mottle+.4*twig)discard;
            c*=.39+.82*mottle+.68*twig;
            c+=vec3(.19,.095,.012)*smoothstep(.6,.85,twig);
          `:kind==='leaf'?`
            float x=abs(uv0.x), t=uv0.y;
            float side=abs(fract(t*8.-x*.58)-.5);
            float vein=.19*exp(-x*43.)+.075*exp(-side*20.);
            c*=.9+texture2D(grain,uv0*.54).r*.26;
            c+=vec3(1.,.78,.29)*(vein+.22*pow(x,13.));
          `:kind==='bark'?`
            c*=.54+.78*texture2D(grain,P.xy*vec2(4.,1.5)+P.z).r+.42*texture2D(grain,P.zy*vec2(12.,2.)).r;
          `:kind==='stone'?`
            c*=.72+.55*texture2D(grain,P.xy*2.+P.zy).r;
          `:kind==='ground'?`
            c*=.5+.6*texture2D(grain,P.xz*.11).r+.32*texture2D(grain,P.xz*.019).r+.16*texture2D(grain,P.xz*2.).r;
          `:''}
          float d=distance(cameraPosition,P);
          float mist=1.-exp(-max(0.,d-9.)*(.0058+.0045*exp(-max(0.,P.y)*.45)));
          vec3 fog=mix(vec3(.77,.496,.36),vec3(1.,.77,.48),smoothstep(-.5,1.,normalize(P-cameraPosition).x));
          c=mix(c,fog,mist*(1.-high));
          float fade=1.;
          ${kind==='ground'?`fade=1.-smoothstep(190.,760.,length(P.xz));
          fade*=1.-smoothstep(620.,3200.,cameraPosition.y);
          c=mix(c,vec3(.52,.46,.27),high*.47);`:''}
          gl_FragColor=vec4(c,fade);
        }`
    });
    return new T.Mesh(geo,mat);
  }
}

function manor(b:Batch,rand:()=>number) {
  // Light rubble courses, ashlar quoins, slate pitched roofs, mullions. Front to the garden.
  // Three dormers, stacks at the gables, door left of centre: Stukeley, reproduced by
  // Keesing (1998), p. 386, fig. 7. The sketch is later than the scene. Sizes conjectural.
  function casement(x:number,y:number,z:number,n:number,h:number) {
    const width=n*.49+.13;
    b.box(x,y,z,width,h,.17,0xe8d0a9);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*.49;
      b.box(u,y+.06,z+.10,.397,h-.12,.06,0x392f30);
      const rows=Math.round(h*3.65);
      for(let col=-1;col<=1;col++)for(let k=0;k<rows;k++){
        const dh=(h-.16)/rows;
        b.box(u+.12*col,y+.08+dh*k,z+.134,.109,dh-.014,.008,0x665753,.82+.13*Math.sin(k*57+j*8+col));
      }
    }
    b.box(x,y-.065,z+.035,width+.13,.1,.32,0xeac894);
    b.box(x,y+h,z+.035,width+.17,.09,.37,0xf6dbab);
  }
  function dormer(x:number,z:number){
    b.box(x,6.04,z-.83,1.68,1.14,1.66,0xc7996b);
    casement(x,6.22,z,3,.86);
    const crest=new V(x,7.79,z+.16);
    for(const side of [-1,1]){
      const eave=new V(x+side*1.06,7.14,z+.16);
      b.face(eave,crest,add(crest,0,0,-2.8),add(eave,0,0,-2.8),tint(0x77665d,side<0?.62:1.2));
      b.face(add(eave,0,0,-.17),add(crest,0,0,-.17),new V(x,7.12,z-.01),add(eave,0,0,-.17),tint(0xffdfaf));
      b.twig(eave,crest,.063,.055,0xe7cda0);
    }
  }
  function wing(x:number,z:number,w:number,d:number,front:boolean) {
    const near=z+d/2, left=x-w/2, right=x+w/2;
    b.box(x,-.05,z,w,5.85,d,0xb69467);
    for(let row=0;row<33;row++){
      for(let xx=left;xx<right;){
        const width=Math.min(.28+rand()*.48,right-xx);
        b.box(xx+width*.5,row*.176,near,width-.009,.164,.03+rand()*.025,0xf4d9ac,.87+.15*rand());
        xx+=width;
      }
      for(const side of [-1,1]) b.box(x+side*(w/2-.14),row*.176,near-.15,row%2?.32:.51,.17,.42,0xffe3b5);
    }
    for(const side of [-1,1]){
      const u=new V(left-.13,5.82,z+side*(d/2+.22)),v=new V(right+.13,u.y,u.z);
      const a=new V(left-.13,8.25,z),e=new V(right+.13,8.25,z);
      b.face(u,v,e,a,tint(0x62544b));
      b.face(a,u,new V(a.x,u.y,z),a,tint(0x89705b));
      b.face(e,v,new V(e.x,u.y,z),e,tint(0xfce1b5));
      for(let i=0;i<17;i++) {
        const p=u.clone().lerp(a,i/17),q=u.clone().lerp(a,(i+1)/17);
        for(let j=left-.13;j<right+.13;){
          const width=Math.min(.31+rand()*.29,right+.13-j),rise=.02+rand()*.017;
          const tile=(t:Point,dx:number,h:number)=>new V(j+dx,t.y+h,t.z);
          b.face(tile(p,0,rise),tile(p,width,rise),tile(q,width,.002),tile(q,0,.002),tint(0x776963,.68+rand()*.36));
          j+=width;
        }
      }
      b.twig(u,v,.085,.085,0x63422d);
      b.twig(a,e,.125,.125,0x9a7654);
      const cx=x+side*(w/2-.56);
      b.box(cx,7.3,z,1.08,2.3,1.1,0xc9ad87);
      for(const h of [9.28,9.55]) b.box(cx,h,z,1.28,.14,1.3,0xf1d2a5);
      for(const y of [1.08,3.86]){
        const wx=x+side*w*.298;
        b.box(wx,y-.14,near+.06,2.05,1.66,.19,0xffe3b3);
        for(let i=0;i<3;i++){
          const xx=wx+(i-1)*.57;
          b.box(xx,y,near+.16,.45,1.34,.05,0x372f30);
          for(let m=0;m<3;m++)for(let j=0;j<7;j++)
            b.box(xx+(m-1)*.144,y+.19*j,near+.19,.135,.17,.01,rand()<.1?0xb18657:0x5e5350,.7+rand()*.3);
        }
        b.box(wx,y-.15,near+.17,2.16,.12,.33,0xfde3bc);
        b.box(wx,y+1.52,near+.17,2.19,.11,.35,0xffe4b2);
      }
    }
    if(front){
      for(const dx of [-4.18,0,4.18])dormer(x+dx,near-.49);
      casement(x,3.8,near+.12,3,1.54);
      casement(x+.94,.96,near+.12,3,1.56);
      casement(x+5.94,1.28,near+.09,1,.92);
      for(const side of [-1,1]){
        const cx=x+side*(w/2-.56);
        for(const dz of [-.27,.27]){
          b.box(cx,9.67,z+dz,.68,.36,.46,0xba946c);
          b.box(cx,10,z+dz,.77,.105,.53,0xe4c297);
        }
        const ridge=new V(x+side*w/2,8.28,z);
        for(const dz of [-1,1])b.twig(ridge,new V(ridge.x,5.87,z+dz*(d/2+.22)),.105,.1,0xf3d9ac);
      }
      x-=1.04;
      b.box(x,0,near+.05,1.76,2.47,.26,0xffe3ae);
      b.box(x,0,near+.2,1.29,2.24,.06,0x301b12);
      for(let j=0;j<8;j++)b.box(x-.55+j*.156,0,near+.24,.15,2.2,.04,0x68432a,.8+rand()*.23);
      for(const y of [.37,1.86])b.box(x-.31,y,near+.27,.64,.068,.04,0x281916);
      b.box(x+.45,1.02,near+.28,.08,.15,.09,0x271911);
      b.box(x,0,near+.49,1.9,.1,.69,0xac8767);
    }
  }
  wing(-13,-26,7,9,false); wing(-13,-18,14,7,true);
}
function shade(x:number,z:number){
  const a=(x+2.55), b=z+9, k=Math.sin(x*3+z)*.34+Math.sin(z*6)*.15;
  const trunk=Math.abs(b+.047*a)<.16 && a<=0;
  const leaves=a<1 && Math.abs(b+.042*a)<2.85+k && Math.sin(a*1.23+b*4)+Math.cos(b*2.88)>.05;
  return trunk?.27: leaves?.48: .89+.11*Math.sin(x+z*.56);
}
function gardenFloor(rand:()=>number, ground:Batch,grass:Batch,stone:Batch) {
  const groundCol=(x:number,z:number)=>tint(0x896333,shade(x,z));
  for(let i=-26;i<26;i++)for(let j=-29;j<19;j++){
    const v=(x:number,z:number)=>ground.point(new V(x,0,z),groundCol(x,z));
    ground.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1));
  }
  // Worn track past the house. The garden has one tree, with a gap in the hedge.
  ground.face(new V(-26,.016,-14.4),new V(26,.016,-14.4),new V(26,.016,-12),new V(-26,.016,-12),tint(0xac8658));
  for(let j=0;j<39000;j++){
    const x=rand()*32-16,z=rand()*23-12;
    if(z< -11.96 || (Math.abs(x+13)<1 && rand()<.91))continue;
    const shadow=shade(x,z);
    const dry=rand()<.29, h=(.089+rand()**2*.26)*(dry?1.84:1)*(.78+.24*Math.sin(x*1.7+z));
    const base=tint(dry?0xc1873e:0x675028,shadow*.8);
    const top=tint(dry?0xffcc77:rand()<.5?0xc3ad47:0x95882c,shadow*(.58+rand()*.65));
    for(let i=0;i<(dry?1:4);i++){
      const l=h*(.6+rand()*.5),dx=(rand()-.4)*l*.86,w=dry?.003:.008+rand()*.013, u=x+(rand()-.5)*.063;
      const a=grass.point(new V(u-w,.003,z),base);
      const b=grass.point(new V(u+w,.003,z+w),base);
      const c=grass.point(new V(u+dx,l,z+l*(rand()-.5)),top,0,0,l*.13);
      grass.index.push(a,b,c);
      if(dry && h>.24){
        const s=grass.point(new V(u+dx-.008,l,z),top,0,0,l*.13);
        const e=grass.point(new V(u+dx+.01,l,z),top,0,0,l*.13);
        grass.index.push(s,e,grass.point(new V(u+dx*1.21,l+.071,z),tint(0xffdd91,shadow),0,0,l*.13));
      }
    }
  }
  for(let i=-22;i<22;i++) {
    if(i< -14 || i>=-11){
      stone.box(i,.01,-11.89,.12,1.13,.15,0x7b5231);
      for(const y of [.34,.85])stone.box(i+.5,y,-11.92,1,.09,.1,0x91613a);
    }
  }
}
function countryside(g:Batch,hedge:Batch,rand:()=>number) {
  const height=(x:number,z:number)=>{
    const d=Math.hypot(x,z);
    return d<29?-.05:Math.min(1,(d-29)/110)*(5*Math.sin(.024*x-.013*z)+3*Math.cos(z*.047)+d*.055)-.12;
  };
  for(let z=-36;z<36;z++)for(let x=-36;x<36;x++){
    const f=(n:number)=>n*(5+Math.abs(n)*.6);
    const p=(i:number,j:number)=>new V(f(i),height(f(i),f(j)),f(j));
    const a=p(x,z),b=p(x+1,z),c=p(x+1,z+1),d=p(x,z+1);
    if(a.x< -20||a.x>=15||a.z< -23||a.z>=12)g.face(a,b,c,d,tint([0x796931,0x938033,0xb98939,0x726a2b][Math.abs((x>>1)*19+(z>>2)*13)%4],.76+rand()*.15));
  }
  // Hedgerows with irregular scalloped crowns on the skyline and beside the orchard.
  const shrub=(x:number,y:number,z:number,r:number,hex:number)=>{
    // Several crossed sprays rooted at each shrub. The same noise cuts their
    // outlines and lights the sparse tips, so the silhouette stays broken from above.
    for(let j=0;j<4;j++){
      const angle=j*1.61+.5*rand(),q=new V(Math.cos(angle)*r,0,Math.sin(angle)*r);
      const centre=new V(x,y,z),rise=new V(r*(rand()-.5),r,r*(rand()-.5));
      const point=(s:number,t:number)=>hedge.point(centre.clone().addScaledVector(q,s).addScaledVector(rise,t),tint(hex,(.64+.41*t+s*.17)*(.82+rand()*.37)),s,t,t*.012);
      hedge.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1));
    }
  };
  for(let i=0;i<1000;i++){
    const a=rand()*Math.PI*2,r=72+rand()*226,x=r*Math.cos(a),z=r*Math.sin(a);
    const size=rand()**2*3.7+1.6;
    shrub(x,height(x,z)+size*.48,z,size,rand()<.57?0x544f25:0x8a6524);
  }
  for(let i=0;i<1060;i++){
    const side=i%3, x=side===0?10+rand()*.65:rand()*35-21,z=side===0?rand()*26-13:side===1?-11.66+rand()*.68:11+rand();
    if(side===1&&x< -11 && x> -15)continue;
    shrub(x,rand()*.88,z,.33+rand()*.29,rand()>.35?0x676020:0xa3822e);
  }
}

function tree(rand:()=>number, bark:Batch,leaves:Batch,world:T.Group,light:Light) {
  const root=new V(-2.55,0,-9);
  function leaf(a:Point,dir:Point,size:number,roll:number,near=false){
    const axis=dir.clone().normalize(),right=axis.clone().cross(new V(0,0,1)).normalize().applyAxisAngle(axis,roll);
    const up=right.clone().cross(axis), warm=rand();
    const hex=near && size===.091?0x839125:warm<.19?0xe5aa31:warm<.45?0xadb62c:0x849829;
    const gain=near?.84:(.42+.44*rand()+.24*axis.x);
    const parts=near?24:4;
    for(let i=0;i<=parts;i++){
      const t=i/parts,p=a.clone().addScaledVector(axis,t*size);
      p.y-=t*t*size*.22;
      const width=size*.28*Math.pow(Math.sin(t*Math.PI),.8)*(i%2?.916:1);
      for(const side of [-1,0,1]){
        const q=p.clone().addScaledVector(right,side*width).addScaledVector(up,Math.abs(side)*width*.32);
        const j=leaves.point(q,tint(hex,gain*(.71+.29*t+side*.12)),side,t,size*t*(near?.032:.09));
        if(i&&side!==-1)leaves.quad(j-4,j-3,j,j-1);
      }
    }
  }
  const small=new T.IcosahedronGeometry(.047,1);
  const apples=new T.InstancedMesh(small,new T.MeshStandardMaterial({roughness:.44}),128);
  apples.count=0;world.add(apples);
  function bough(base:Point,towards:Point,r:number,level:number){
    const end=base.clone().add(towards);
    const bend=base.clone().lerp(end,.46);
    bend.y+=towards.length()*(.12-rand()*.21);
    bend.z+=(rand()-.5)*towards.length()*.16;
    bark.twig(base,bend,r,r*.81,0x926342); bark.twig(bend,end,r*.81,r*.58,0x875734);
    if(level){
      for(let j=0;j<3;j++){
        const a=rand()*6.28, len=towards.length()*(.38+.33*rand());
        const dir=new V(Math.cos(a),rand()*1.6-.48,Math.sin(a)).addScaledVector(towards.clone().normalize(),.83).setLength(len);
        bough(bend.clone().lerp(end,j*.5),dir,r*.51,level-1);
      }
    }else{
      if(end.x>-.45 && end.y>3.4 && Math.abs(end.y-1.67+end.z*.269)<.46)return;
      for(let i=0;i<8;i++){
        const bud=bend.clone().lerp(end,i/7);
        const theta=rand()*6.28;
        for(let j=0;j<3;j++)leaf(bud,new V(Math.cos(theta+j*2),rand()*1.7-.5,Math.sin(theta+j*2)),.083+rand()*.107,rand()*3);
      }
      if(apples.count<128 && rand()<.22){
        const p=add(end,0,-.065,0);
        bark.twig(end,p,.0025,.0015,0x816137);
        const id=apples.count++;
        if(id<6){
          const ob=apple(light,id+1);ob.position.copy(p);ob.rotation.y=rand()*3;ob.scale.setScalar(.95+rand()*.29);world.add(ob);
        }else{
          const s=.84+rand()*.44;
          apples.setMatrixAt(id,new T.Matrix4().makeScale(s,s*.9,s).setPosition(p));
          apples.setColorAt(id,new T.Color(rand()<.5?0xb74116:0xbb8024));
        }
      }
    }
  }
  let here=root;
  for(let i=0;i<9;i++){
    const next=add(here,(rand()-.42)*.22,.48,(rand()-.5)*.23);
    const r=.151-i*.014;
    bark.twig(here,next,r,r-.012,0x93623a,10);
    if(i>1)for(let j=0;j<2;j++){
      const a=i*2.37+j*3.21,len=1.64-.10*i;
      bough(next,new V(Math.cos(a)*len,.41+rand()*.97,Math.sin(a)*len),r*.6,3);
    }
    here=next;
  }
  // The terminal spur runs all the way back to the central leader.
  const spur=add(fruit,-.006,.052,0), fork=add(spur,-.084,.038,.008);
  const elbow=add(fork,-.97,.068,-.21);
  bark.twig(here,elbow,.051,.025,0x805532,9);bark.twig(elbow,fork,.026,.0075,0x98653b,10);
  bark.twig(fork,spur,.008,.0026,0xb68149,10);
  bark.twig(spur,add(spur,.053,.063,-.004),.003,.001,0x987736);
  leaf(spur,new V(.92,.41,.04),.091,.26,true);
  leaf(fork,new V(-.6,-.64,.1),.143,-.42,true);
  leaf(fork,new V(-.65,.38,.4),.155,.22,true);
  leaf(add(spur,.029,.034,-.002),new V(.8,.22,-.5),.127,-.2,true);
  const web:number[]=[];
  const centre=add(fork,-.046,-.084,0);
  for(let i=0;i<13;i++){
    const radial=(n:number,k:number)=>add(centre,Math.cos(n*6.283/13)*k*.09,Math.sin(n*6.283/13)*k*.081,0);
    web.push(...centre.toArray(),...radial(i,1).toArray());
    for(let j=1;j<=11;j++)web.push(...radial(i,j/12).toArray(),...radial(i+1,j/12).toArray());
  }
  // Main anchors run up to the fork and along the adjacent leaf.
  web.push(...centre.toArray(),...fork.toArray(),...centre.toArray(),...add(fork,-.088,-.103,.004).toArray());
  const thread=new T.BufferGeometry();thread.setAttribute('position',new T.Float32BufferAttribute(web,3));
  world.add(new T.LineSegments(thread,new T.LineBasicMaterial({color:0xffe4ad,transparent:true,opacity:.27})));
}

function shadow() {
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const ctx=c.getContext('2d')!, map=new T.CanvasTexture(c);
  const mesh=new T.Mesh(new T.PlaneGeometry(12,2),new T.MeshBasicMaterial({map,transparent:true,opacity:.54,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;
  function update(eye:Point,walk:number){
    mesh.position.set(eye.x-5.88,.026,eye.z);
    ctx.clearRect(0,0,768,192); ctx.fillStyle=ctx.strokeStyle='#281921';ctx.lineCap='round';
    function line(w:number,...pts:number[]){
      ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
      for(let j=2;j<pts.length;j+=2)ctx.lineTo(pts[j],pts[j+1]);ctx.stroke();
    }
    for(const s of [-1,1]){
      const step=Math.sin(walk)*s;
      line(18,766,96+s*14+step*19,602,96+s*13+step*11,444,96+s*7);
      line(14,286,96+s*24,393,96+s*32-step*11,455,96+s*34-step*22);
    }
    line(56,443,96,277,96);line(34,270,96,193,96);
    ctx.beginPath();ctx.ellipse(145,96,76,23,0,0,6.29);ctx.fill();map.needsUpdate=true;
  }
  return {mesh,update};
}

export function grove(light:Light) {
  const rand=random(6442),world=new T.Group(),ground=new Batch(),stone=new Batch(),grass=new Batch(),hedge=new Batch(),leaves=new Batch(),bark=new Batch();
  gardenFloor(rand,ground,grass,stone);manor(stone,rand);countryside(ground,hedge,rand);tree(rand,bark,leaves,world,light);
  const batches=[ground.mesh(light,'ground'),hedge.mesh(light,'hedge'),stone.mesh(light,'stone'),bark.mesh(light,'bark'),leaves.mesh(light,'leaf'),grass.mesh(light,'blade')];
  const silhouette=shadow(), hero=apple(light); hero.position.copy(fruit);
  const specks=new T.BufferGeometry(),dust=[];
  for(let i=0;i<940;i++)dust.push(rand()*19-9,rand()*6,rand()*17-12);
  specks.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const bugs=new T.Points(specks,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:light.time},
    vertexShader:`
      uniform float time;
      void main(){vec3 p=position; p+=.16*sin(p.yzx*2.+time*vec3(1.7,1.1,1.));vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;gl_PointSize=clamp(12./(-q.z),1.,7.);}`,
    fragmentShader:`void main(){gl_FragColor=vec4(1.,.89,.57,.84*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`
  }));
  world.add(...batches,silhouette.mesh,hero,bugs);
  return {world,hero,silhouette, high:(u:number)=>{
    for(const b of batches)b.material.uniforms.high.value=u;
    bugs.visible=u<.4;
  }};
}

/** Air over the valley. Continue the field boundaries beyond walking distance
 * until the atlas can resolve a coast. No political or cadastral data. */
export function valley(light:Light) {
  const haze=new T.Mesh(new T.PlaneGeometry(130000,130000),new T.ShaderMaterial({
    uniforms:{grain:light.grain},depthWrite:false,transparent:true,
    vertexShader:`varying vec2 metres;
      void main(){metres=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 metres;uniform sampler2D grain;
      void main(){
        float h=cameraPosition.y;
        vec2 q=metres*.00032;
        float low=texture2D(grain,q*.062).r,cloud=texture2D(grain,q*.38).r;
        vec2 wind=vec2(low,texture2D(grain,q*.12+vec2(.19,.04)).r);
        vec2 p=vec2(q.x*.86+q.y*.4,q.y-q.x*.36)*11.+wind*2.;
        // Separate parcels by the bisectors of irregularly sited field centres.
        vec2 cell=floor(p),f=fract(p),chosen=cell;
        float d=8.,d2=9.;
        for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
          vec2 offset=vec2(float(i),float(j)),id=cell+offset;
          vec2 site=.12+.76*fract(sin(vec2(dot(id,vec2(39.9,21.83)),dot(id,vec2(61.27,25.1))))*546.32);
          vec2 v=offset+site-f;
          float r=dot(v,v);
          if(r<d){d2=d;d=r;chosen=id;}else d2=min(d2,r);
        }
        float seed=fract(sin(dot(chosen,vec2(23.52,39.1)))*197.43);
        float furrow=texture2D(grain,q*vec2(1.7,4.3)+vec2(seed)).r;
        float field=mix(seed,furrow,.36);
        float bank=smoothstep(.0,.036,d2-d);
        vec3 crop=mix(vec3(.33,.30,.145),vec3(.83,.59,.31),field);
        vec3 col=crop*(.86+.14*bank)*(.65+.63*low);
        float canopy=smoothstep(.37,.59,low*.64+cloud*.36);
        col=mix(col,vec3(.24,.28,.145)*(.66+.73*furrow),.76*canopy);
        float vapour=smoothstep(.41,.73,cloud*.51+low*.49);
        col=mix(col,vec3(.95,.82,.68),vapour*.79);
        col=mix(col,vec3(.47,.52,.62),smoothstep(1900.,22000.,h)*.6);
        float alpha=smoothstep(280.,820.,h)*(1.-smoothstep(10500.,34500.,h));
        gl_FragColor=vec4(col,alpha);
      }`
  }));
  haze.rotation.x=-Math.PI/2;haze.position.y=-10;haze.renderOrder=-5;
  return haze;
}
