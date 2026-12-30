import { ground as meadowHeight } from './path';
import { sprays } from './sprays';
import * as T from 'three';
import { apple, fruit, random, V, type Light } from './light';

type Point = T.Vector3;
const tint = (hex:number,k=1) => new V(hex>>16,(hex>>8)&255,hex&255).multiplyScalar(k/255);
const add = (p:Point,x:number,y:number,z:number) => new V(p.x+x,p.y+y,p.z+z);

/** One buffer per surface. Detail.z stores crown light for the hedges,
 * movement in the breeze for the remaining batches. */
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
  mesh(light:Light,silhouette:ReturnType<typeof shadow>,kind:'hedge'|'stone'|'blade'|'leaf'|'bark'|'ground',underTrees?:T.Texture) {
    const geo=new T.BufferGeometry();
    for(const [name,data] of [['position',this.points],['color',this.colours],['detail',this.detail]] as const)
      geo.setAttribute(name,new T.Float32BufferAttribute(data,3));
    geo.setIndex(this.index);
    const mat=new T.ShaderMaterial({
      uniforms:{story:{value:0},night:{value:0},local:{value:0},time:light.time,grain:light.grain,high:{value:0},canopy:{value:kind==='hedge'?sprays():null},
        treeShade:{value:underTrees},walker:{value:silhouette.map},foot:{value:silhouette.mesh.position}}, side:T.DoubleSide,transparent:kind==='ground',forceSinglePass:true,vertexColors:true,
      vertexShader:`
        uniform float time,local,story; attribute vec3 detail; varying vec3 col,P; varying vec2 uv0;
        ${kind==='blade'?'uniform vec3 brush;':''}
        void main(){
          vec3 p=position; uv0=detail.xy; col=color;
          float sway=${kind==='hedge'?'(1.+detail.y)*.009':'detail.z'};
          ${kind==='hedge'?'col*=mix(1.,detail.z,local*story);':''}
          float wind=sin(time*1.74-p.x*.93+p.z*.62);
          p.x+=sway*(.5+wind+.35*sin(time*3.2+p.z*3.+p.y*4.));
          p.y-=abs(sway)*wind*.23;
          if(sway>0.)col*=1.+.108*wind;
          ${kind==='blade'?`
          // Part only the stems between the low camera and the rolling
          // apple. The stubble in the field follows its own ground height.
          if(brush.y<.66&&sway>0.){
            vec2 line=cameraPosition.xz-brush.xz,offset=p.xz-brush.xz;
            float along=clamp(dot(offset,line)/max(.001,dot(line,line)),0.,1.);
            vec2 across=offset-along*line;
            float stem=max(0.,p.y-(p.z< -14.?detail.x:.003));
            float bend=(1.-smoothstep(.18,.62,length(across)-.21*stem))*(1.-smoothstep(.14,.66,brush.y));
            p.x+=.26*stem*bend*(2.*smoothstep(-.17,.17,across.x)-1.);
            p.z-=.19*stem*bend;
            p.y-=(.978-.14*along)*stem*bend;
          }`:''}
          P=p; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:`
        uniform sampler2D grain,canopy,walker,treeShade; uniform vec3 foot; uniform float high,night,local,story;
        varying vec3 col,P; varying vec2 uv0;
        void main(){
          vec3 c=col;
          ${kind==='hedge'?`
            vec4 bunch=texture2D(canopy,uv0*.5+.5);
            if(bunch.a<.394)discard;
            c*=.37+.92*bunch.rgb;
            c+=vec3(.129,.084,.014)*smoothstep(.72,.94,bunch.r)*max(.0,uv0.y+.31);
          `:kind==='leaf'?`
            float x=min(1.,abs(uv0.x)), t=uv0.y;
            float side=abs(fract(t*8.-x*.58)-.5);
            float vein=.19*exp(-x*43.)+.075*exp(-side*20.);
            c*=.9+texture2D(grain,uv0*.54).r*.26;
            c+=vec3(1.,.78,.29)*(vein+.19*pow(x,13.))*(1.-smoothstep(20.,72.,cameraPosition.y));
          `:kind==='bark'?`
            vec2 uv=vec2(P.x+.71*P.z,P.y);
            float patina=texture2D(grain,uv*1.36+P.zy).r;
            float crack=texture2D(grain,uv*vec2(6.1,.99)+patina*.42).r;
            float moss=texture2D(grain,uv*4.).r;
            c*=.56+.58*crack+.29*patina+.27*smoothstep(.46,.57,crack);
            c*=.74+.26*smoothstep(.31,.435,crack);
            c=mix(c,vec3(.568,.585,.38)*(.59+.61*moss),smoothstep(.581,.672,moss*.4+patina*.6));
          `:kind==='stone'?`
            float chalk=texture2D(grain,P.xy*1.27+P.zy*.84).r;
            float age=texture2D(grain,P.xy*.23).r;
            c*=.49+.59*chalk+.32*age;
            if(P.z< -14. && P.y<5.86){
              float drain=texture2D(grain,P.xy*vec2(3.86,.14)).r;
              float dx=abs(P.x+13.);
              float ledge=min(abs(dx-4.172),abs(P.x+13.));
              float streak=(1.-smoothstep(.82,1.18,ledge))*(1.-smoothstep(.01,1.23,3.67-P.y))*step(P.y,3.67);
              c*=1.-streak*(.085+.28*drain)-.26*smoothstep(5.28,5.85,P.y)-.26*(1.-smoothstep(.13,1.39,P.y));
            }
          `:kind==='ground'?`
            float swath=texture2D(grain,P.xz*.11).r,tuft=texture2D(grain,P.xz*.019).r;
            float grit=texture2D(grain,P.xz*2.).r;
            c*=.5+.6*swath+.32*tuft+.16*grit;
            // Estimate cycles per pixel before branching or folding the row.
            // Preserve the mean crop colour as the stubble falls below a pixel.
            vec2 footprint=fwidth(P.xz);
            float rows=dot(footprint,vec2(.71,.074));
            if(story>.5 && P.z< -14. && P.z> -76.){
              float furrow=abs(fract(P.x*.71+.074*P.z+tuft+.34*swath)-.5);
              vec2 stalk=mat2(.97,-.23,.23,.97)*P.xz+vec2(tuft,swath)*1.4;
              float cut=texture2D(grain,stalk*vec2(.72,.48)).r;
              float ridge=mix(smoothstep(.08,.4,furrow),.52,smoothstep(.09,.42,rows));
              float straw=mix(cut,.49,smoothstep(.05,.35,footprint.y));
              float dry=.26+.25*swath+.23*straw+.19*ridge+.094*grit;
              c=mix(c,mix(vec3(.27,.24,.106),vec3(.83,.643,.32),dry),.72*smoothstep(14.,17.,-P.z)*(1.-smoothstep(68.,76.,-P.z)));
              c*=.705+.21*dry+.23*texture2D(grain,P.xz*3.9+stalk.yx).r;
            }
          `:''}
          ${kind==='blade'||kind==='ground'?`
            vec2 s=(P.xz-foot.xz+vec2(7.1,-.465)*P.y)/vec2(12.,-2.)+.5;
            if(all(lessThan(abs(s-.5),vec2(.5))))c*=1.-texture2D(walker,s).a*.61;
          `:''}
          float d=distance(cameraPosition,P);
          float mist=1.-exp(-max(0.,d-9.)*(.0096+.004*exp(-max(0.,P.y)*.45)));
          vec3 fog=mix(vec3(.736,.72,.674),vec3(.973,.82,.631),smoothstep(-.5,1.,normalize(P-cameraPosition).x));
          mist*=1.-.944*smoothstep(4.,117.,cameraPosition.y);
          ${kind==='hedge'||kind==='bark'?`
            float aerial=local*story;
            float distanceFog=1.-exp(-max(d-52.,0.)/(490.+5.6*max(0.,cameraPosition.y)));
            mist=mix(mist,distanceFog*.92,aerial);
            fog=mix(fog,vec3(.86,.74,.55),aerial);`:''}
          c=mix(c,fog,mist);
          float fade=1.;
          ${kind==='ground'?`vec2 uv=P.xz*.003;
          float crop=texture2D(grain,uv*vec2(.94,2.)+tuft*.065).r;
          float grove=texture2D(treeShade,P.xz/640.+.5).r;
          c*=1.+smoothstep(16.,58.,length(P.xz))*(smoothstep(.36,.52,crop)*.4-.2);
          c*=1.-grove*(1.-local)*(.61-.46*mist);
          fade=1.-smoothstep(305.,605.,length(P.xz));
          fade*=1.-smoothstep(196.,1250.,cameraPosition.y);
          fade*=1.-local*smoothstep(17.,31.,length(P.xz));
          c=mix(c,vec3(.46,.47,.29),high*.54);`:''}
          vec3 nocturne=c*vec3(.105,.205,.395)+vec3(.004,.014,.043);
          gl_FragColor=vec4(mix(c,nocturne,night),fade);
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
        b.box(u+.12*col,y+.08+dh*k,z+.134,.109,dh-.014,.008,k>rows/2?0xa4abb2:0x5a5b59,.81+.15*Math.sin(k*57+j*8+col));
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
    for(let row=0,y=0;y<5.79;row++){
      const h=Math.min(5.8-y,.105+rand()*.162);
      for(let xx=left;xx<right;){
        const width=Math.min(.15+rand()**2*.68,right-xx);
        const z0=near+.01+.029*rand(),a=xx+.003,e=xx+width-.002;
        const corners=[[a,y+.026],[a+.015,y+.003],[e-.013,y+.004],[e,y+.026],
          [e,y+h-.023],[e-.021,y+h-.003],[a+.022,y+h-.006],[a,y+h-.026]];
        const mid=b.point(new V(xx+width*.48,y+h*.47,z0+.008),tint(0xe9cc9d));
        const tone=.74+rand()*.33;
        corners.forEach(([u,v],i)=>{
          b.point(new V(u+rand()*.009,v+rand()*.008,z0),tint(0xf4ddb1,tone*(i===1||i===2?.89:1)));
          b.index.push(mid,mid+1+i,mid+1+(i+1)%8);
        });
        xx+=width;
      }
      for(const side of [-1,1]) b.box(x+side*(w/2-.14),y,near-.15,row%2?.32:.51,h-.005,.42,0xffe3b5);
      y+=h;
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
            b.box(xx+(m-1)*.144,y+.19*j,near+.19,.135,.17,.01,[0x3d3932,0x3d4337,0x535746,0x797b71,0xb6aea3,0xacb9c2,0x8797a4][j],.72+rand()*.47);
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
  // Footpath to the gap. Compressed turf, a dirt strip and dry edges.
  const track=(x:number,z:number)=>Math.abs(x-.89-.51*Math.sin(z*.81)-Math.min(0,z+7)*1.7);
  const groundCol=(x:number,z:number)=>{
    const edge=Math.max(0,Math.min(1, (Math.max(Math.abs(x+4)-14,Math.abs(z)-11))*.29));
    const c=tint(0x676130,shade(x,z)).lerp(tint(0xa8864f,shade(x,z)),Math.max(0,1-track(x,z)*.87));
    return c.lerp(tint(0x8d813e,.898),edge);
  };
  for(let i=-52;i<52;i++)for(let j=-58;j<38;j++){
    const v=(x:number,z:number)=>ground.point(new V(x/2,0,z/2),groundCol(x/2,z/2));
    ground.quad(v(i,j),v(i+1,j),v(i+1,j+1),v(i,j+1));
  }
  ground.face(new V(-26,.016,-14.4),new V(26,.016,-14.4),new V(26,.016,-12),new V(-26,.016,-12),tint(0xac8658));
  for(let j=0;j<43700;j++){
    const x=rand()*32-21,z=rand()*23-12;
    const trail=Math.min(track(x,z),Math.abs(x+13));
    // The sunlit clear patch beneath the experimental throws.
    const bare=Math.min(trail,Math.max(Math.abs(z+4.35)*.64,Math.abs(x-.36)*.29));
    const lane=Math.max(Math.abs(x)-.39,Math.abs(z+5.6)-2.81);
    const sparse=Math.min(1,Math.max(.024,Math.min(lane*2.6,(bare-.24)*1.81)+rand()*.14));
    if(z< -11.96 || rand()>sparse+.1)continue;
    const sun=shade(x,z),patch=Math.sin(x*.84+z*1.71)*Math.cos(z*1.14-x*.21);
    const dry=rand()<.24+.246*patch;
    const h=(.18+rand()**2*.28)*(1+.28*patch)*sparse*(.38+.62*Math.min(1,trail));
    const base=tint(dry?0x9e7735:0x485127,sun*.7);
    const top=tint(dry?0xf2bf67:rand()<.5?0xb8bd55:0x969c36,sun*(.65+rand()*.52));
    const tuft=rand()-.46;
    const stalk=(p:Point,q:Point,w:number,tip:Point,stem:Point)=>{
      const a=grass.point(add(p,-w,0,0),stem,0,0,p.y*.16);
      grass.point(add(p,w,0,.002),stem,0,0,p.y*.16);
      grass.point(add(q,w*.36,0,0),tip,0,0,q.y*.16);
      grass.point(add(q,-w*.36,0,0),tip,0,0,q.y*.16);
      grass.quad(a,a+1,a+2,a+3);
    };
    for(let i=0;i<5;i++){
      const l=h*(.54+rand()*.67),dx=(rand()-.44+tuft*.53)*l,w=.007+rand()*.012, u=x+(rand()-.5)*.108;
      const zd=(rand()-.5)*.138+z;
      const a=grass.point(new V(u-w,.003,zd),base);
      grass.point(new V(u+w,.003,zd+w),base);
      grass.point(new V(u+dx,l,zd+l*(rand()-.5)),top,0,0,l*.17);
      grass.index.push(a,a+1,a+2);
    }
    if(h>.23&&rand()<.175){
      const q=new V(x+tuft*.26,h*1.37,z),gold=tint(0xffd17c,sun*(.72+.31*rand()));
      stalk(new V(x,.004,z),q,.0046,top,base);
      for(let k=0;k<6;k++){
        const a=add(q,tuft*k*.005,k*.014,0);
        const b=add(a,(k%2?1:-1)*(.023-.003*k)+tuft*.008,.03,rand()*.016);
        stalk(a,b,.006,gold,top);
      }
    }
  }
  const grit=random(479);
  for(let i=0;i<680;i++){
    const z=grit()*15-9,x=.89+.51*Math.sin(z*.81)+Math.min(0,z+7)*1.7+(grit()-.5)*1.14;
    const t=grit()*6.28,l=.011+grit()**3*.072;
    const chip=(a:number,b:number)=>new V(x+l*(Math.cos(t)*a+Math.sin(t)*b),.006+Math.abs(b*l*.24),z+l*(Math.sin(t)*a-Math.cos(t)*b));
    ground.face(chip(-1,0),chip(.1,.39),chip(1,0),chip(.05,-.32),tint(grit()<.36?0xd3a352:0x503f26,.63+.46*grit()));
  }
  for(let i=-22;i<22;i++) {
    if(i< -14 || i>=-11){
      stone.box(i,.01,-11.89,.12,1.13,.15,0x7b5231);
      for(const y of [.34,.85])stone.box(i+.5,y,-11.92,1,.09,.1,0x91613a);
    }
  }
}
function countryside(g:Batch,hedge:Batch,bark:Batch,grass:Batch,rand:()=>number) {
  const woods:number[]=[];
  // Put contact and cast shadows in a single static channel. The same
  // trunks already mark the aerial survey in relief.ts farther above.
  const n=512,shade=new Uint8Array(n*n);
  const occlusion=(x:number,z:number,rx:number,rz:number,strength:number)=>{
    const scale=n/640,cx=n/2+x*scale-.5,cz=n/2+z*scale-.5;
    rx*=scale;rz*=scale;
    for(let j=Math.ceil(cz-rz);j<cz+rz;j++)for(let i=Math.ceil(cx-rx);i<cx+rx;i++){
      const t=1-((i-cx)/rx)**2-((j-cz)/rz)**2;
      if(t>0)shade[j*n+i]=Math.max(shade[j*n+i],strength*t*(2-t));
    }
  };
  const height=(x:number,z:number)=>{
    const d=Math.hypot(x,z);
    return d<29?-.09:Math.min(1,(d-29)/110)*(5*Math.sin(.024*x-.013*z)+3*Math.cos(z*.047)+d*.055)-.12;
  };
  for(let z=-36;z<36;z++)for(let x=-36;x<36;x++){
    const f=(n:number)=>n*(5+Math.abs(n)*.6);
    const p=(i:number,j:number)=>new V(f(i),height(f(i),f(j)),f(j));
    const a=p(x,z),b=p(x+1,z),c=p(x+1,z+1),d=p(x,z+1);
    g.face(a,b,c,d,tint(0x8d813e,.88+rand()*.033));
  }
  // Leaf clusters form layered crowns in depth, branches below are actual tapered stems.
  const shrub=(x:number,y:number,z:number,r:number,hex:number,crown?:Point,size=1)=>{
    const centre=new V(x,y,z);
    for(let j=0;j<(crown?3:5);j++){
      const a=j*2.399+rand()*.68;
      const q=new V(Math.cos(a)*r,0,Math.sin(a)*r);
      const rise=new V(r*(rand()-.5)*.68,r*(.68+rand()*.52),r*(rand()-.5)*.72);
      const offset=add(centre,r*(rand()-.5)*.76,r*(rand()-.5)*.69,r*(rand()-.5)*.77);
      // A shared light gradient across a whole crown, independent of the
      // angle of each spray. Its wind weight already follows the v axis.
      const point=(s:number,t:number)=>{
        const p=offset.clone().addScaledVector(q,s).addScaledVector(rise,t);
        const k=(.64+.44*t+s*.094)*(.68+rand()*.41);
        const sun=crown?T.MathUtils.clamp(.865+(.61*(p.x-crown.x)+.42*(p.y-crown.y))/size,.34,1.85):1;
        return hedge.point(p,tint(hex,k),s,t,sun);
      };
      hedge.quad(point(-1,-1),point(1,-1),point(1,1),point(-1,1));
    }
  };
  for(let i=0;i<1220;i++){
    const a=rand()*Math.PI*2,r=62+rand()*230,x=r*Math.cos(a),z=r*Math.sin(a);
    const size=rand()**2*3.66+1.43;
    // On the visible slope use the actual triangle under the foot, not
    // the continuous hill whose vertices were sampled to make the mesh.
    const y=z< -29?meadowHeight(x,z):height(x,z);
    if(z<55)woods.push(x,z,size);
    occlusion(x-1.95*size,z+.17*size,size*2.64,size*1.11,148);
    occlusion(x,z,size*.87+.66,size*.82+.58,227);
    const hex=rand()<.7?0x484a1f:0x826329;
    const lean=Math.sin(x*.93-z*.61);
    const base=new V(x,y-.51,z),crown=new V(x+lean*size*.148,y+size*(1.17+lean*.089),z);
    bark.twig(base,crown,.16+size*.017,.094,0x392717,4);
    for(let k=0;k<5;k++){
      const node=add(crown,size*Math.cos(k*2.4)*.43,size*(.06+rand()*.63),size*Math.sin(k*2.4)*.42);
      shrub(node.x,node.y,node.z,size*(.58+rand()*.53),hex,crown,size);
    }
  }
  for(let i=0;i<506;i++){
    const side=i%3, x=side===0?10+rand()*.65:rand()*33-21,z=side===0?rand()*26-13:side===1?-11.66+rand()*.58:11+rand();
    if(side===1&&x< -11 && x> -15)continue;
    const base=new V(x,0,z),h=.92+.14*Math.sin(x*1.51)+rand()*.38+.123*Math.cos(x*.63+z);
    const fork=add(base,.13*rand(),h*.58,.08);
    bark.twig(base,fork,.028,.015,0x503320);
    for(let k=0;k<5;k++){
      const node=add(fork,(rand()-.5)*.68,(rand()-.48)*h*.94,(rand()-.5)*.68);
      bark.twig(fork,node,.012,.003,0x76513a,4);
      if(side===1 && k<2){
        const fine=random(1431+i*8+k);
        const tip=add(node,(fine()-.5)*.33,.36+fine()*.19,.36);
        bark.twig(node,tip,.005,.0017,0x987039,3);
        for(let j=0;j<19;j++){
          const stem=tip.clone().lerp(node,j*.05),theta=j*2.39;
          const q=add(stem,Math.cos(theta)*.074,.015+fine()*.044,.048*Math.sin(theta));
          const mid=stem.clone().lerp(q,.47);
          const c=tint(j%4?0xa4ab4a:0xd9a349,.61+fine()*.59);
          const v=(p:Point)=>grass.point(p,c,0,0,.009);
          grass.quad(v(stem),v(add(mid,.014,-.006,.009)),v(q),v(add(mid,-.014,.016,-.011)));
        }
      }
      shrub(node.x,node.y,node.z,.26+rand()*.31,node.y<h*.65?0x44451c:rand()>.36?0x828c37:0xa8923b);
    }
  }
  const shadow=new T.DataTexture(shade,n,n,T.RedFormat);
  shadow.magFilter=T.LinearFilter;shadow.minFilter=T.LinearMipmapLinearFilter;
  shadow.generateMipmaps=shadow.needsUpdate=true;
  return {woods,shadow};
}

function tree(rand:()=>number, bark:Batch,leaves:Batch,world:T.Group,light:Light) {
  const root=new V(-2.55,0,-9);
  function leaf(a:Point,dir:Point,size:number,roll:number,near=false){
    const axis=dir.clone().normalize(),right=axis.clone().cross(new V(0,0,1)).normalize().applyAxisAngle(axis,roll);
    const up=right.clone().cross(axis), warm=rand();
    const hex=near && size===.091?0x839125:warm<.105?0xd2a134:warm<.42?0x95a635:0x75892d;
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
  const small=new T.IcosahedronGeometry(.041,2);
  const colour=[];
  for(let k=0;k<small.attributes.position.count;k++){
    const {position:p}=small.attributes,dx=p.getX(k),y=p.getY(k),z=p.getZ(k);
    const brown=Math.hypot(dx-.026,y+.014,z-.031)<.014;
    colour.push(...(brown?[.33,.21,.12]:[1,1+y*8,1]));
  }
  small.setAttribute('color',new T.Float32BufferAttribute(colour,3));
  const apples=new T.InstancedMesh(small,new T.MeshStandardMaterial({roughness:.55,vertexColors:true}),148);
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
      if(apples.count<126 && rand()<.139){
        const p=add(end,0,-.065,0);
        bark.twig(end,p,.0025,.0015,0x816137);
        const id=apples.count++;
        if(id<6){
          const ob=apple(light,id+1);ob.position.copy(p);ob.rotation.y=rand()*3;ob.scale.setScalar(.95+rand()*.29);world.add(ob);
        }else{
          const s=.84+rand()*.44;
          apples.setMatrixAt(id,new T.Matrix4().makeScale(s,s*.9,s).setPosition(p));
          apples.setColorAt(id,new T.Color(rand()<.6?0xb53816:0xbd6a21));
        }
        if(rand()<.64){
          const other=add(p,-.068,-.041,.046);
          bark.twig(end,add(other,0,.029,0),.003,.0018,0x725122);
          const n=apples.count++;
          apples.setMatrixAt(n,new T.Matrix4().makeScale(.92,.85,.92).setPosition(other));
          apples.setColorAt(n,new T.Color(rand()<.62?0x7a2912:0x947034));
          leaf(end,new V(-.94,-.86,1),.143,.32);
        }
      }
    }
  }
  for(const [x,z] of [[1.326,-5.11],[.665,-4.43],[.84,-6.16],[.53,-5.85],[-2.13,-8.2],[-1.75,-7.6],[-1.23,-7.88],[.24,-8.33],[-.47,-6.61],[1.17,-3.52]]){
    const id=apples.count++;
    apples.setMatrixAt(id,new T.Matrix4().makeRotationZ(id*2.73).setPosition(x,.043,z));
    apples.setColorAt(id,new T.Color(id%2?0x982814:0xb05b26));
  }
  let here=root;
  for(let i=0;i<9;i++){
    const next=add(here,(rand()-.42)*.22,.48,(rand()-.5)*.23);
    const r=.184-i*.017;
    bark.twig(here,next,r,r-.017,0x895836,16);
    for(let j=0;j<18;j++){
      const a=j*Math.PI/9+.09*i,rad=(p:Point,d:number,turn:number)=>add(p,Math.cos(turn)*d,0,Math.sin(turn)*d);
      bark.twig(rad(here,r*.965,a),rad(next,(r-.017)*.962,a+.09),r*.069,r*.045,j%4?0x805739:0x634327,4);
    }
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
  const silk=new T.LineSegments(thread,new T.LineBasicMaterial({color:0xffe4ad,transparent:true,opacity:.27}));
  world.add(silk);return silk;
}

function shadow() {
  const c=document.createElement('canvas');c.width=768;c.height=192;
  const ctx=c.getContext('2d')!, map=new T.CanvasTexture(c);
  const mesh=new T.Mesh(new T.PlaneGeometry(12,2),new T.MeshBasicMaterial({map,transparent:true,opacity:.54,depthWrite:false}));
  mesh.rotation.x=-Math.PI/2;
  function update(eye:Point,walk:number){
    mesh.position.set(eye.x-5.91,.026,eye.z+.38);
    ctx.clearRect(0,0,768,192); ctx.fillStyle=ctx.strokeStyle='#281921';ctx.lineCap='round';
    function line(w:number,...pts:number[]){
      ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(pts[0],pts[1]);
      for(let j=2;j<pts.length;j+=2)ctx.lineTo(pts[j],pts[j+1]);ctx.stroke();
    }
    for(const s of [-1,1]){
      const step=Math.sin(walk)*s;
      line(18,766,59+s*14+step*28,602,74+s*13+step*16,444,91+s*7);
      line(14,286,105+s*24,393,96+s*32-step*11,455,88+s*34-step*22);
    }
    line(56,443,91,277,105);line(34,270,105,193,116);
    ctx.beginPath();ctx.ellipse(107,121,76,21,0,0,6.29);ctx.fill();map.needsUpdate=true;
  }
  return {mesh,update,map};
}

export function grove(light:Light,story=false) {
  const rand=random(6442),world=new T.Group(),ground=new Batch(),stone=new Batch(),grass=new Batch(),hedge=new Batch(),leaves=new Batch(),bark=new Batch();
  gardenFloor(rand,ground,grass,stone);manor(stone,rand);
  const forest=countryside(ground,hedge,bark,grass,rand);
  world.userData.woods=forest.woods;
  const web=tree(random(1851),bark,leaves,world,light);
  if(story) {
    const draw=random(6649);
    // Low stubble in the mown field. Keep the centre of the throw visible.
    for(let j=0;j<12900;j++){
      const x=draw()*24-8,z=-15-46*draw(),y=meadowHeight(x,z);
      const boundary=x<1||x>9,straw=j%3===0;
      const h=(.008+draw()**3*.079)*(boundary?1.74:.62);
      const w=.003+draw()*.011;
      const root=new V(x,y-.007,z),end=new V(x+.01+draw()*.03,y+h,z-.02);
      const a=grass.point(root,tint(0x94682c,.83)),b=grass.point(add(root,w,0,w),tint(0xb27c37,.88));
      const tip=grass.point(end,tint(straw?0xffdb89:0xd8af60,.76+draw()*.35),y,0,.002);
      grass.index.push(a,b,tip);
    }
  }
  const silhouette=shadow();
  const batches=[ground.mesh(light,silhouette,'ground',forest.shadow),hedge.mesh(light,silhouette,'hedge'),stone.mesh(light,silhouette,'stone'),bark.mesh(light,silhouette,'bark'),leaves.mesh(light,silhouette,'leaf'),grass.mesh(light,silhouette,'blade')];
  if(story)for(const b of batches)b.material.uniforms.story.value=1;
  const brush=new V(0,20,0);
  batches[5].material.uniforms.brush={value:brush};
  const hero=apple(light); hero.position.copy(fruit);
  const specks=new T.BufferGeometry(),dust=[];
  for(let i=0;i<188;i++)dust.push(rand()*19-9,rand()*1.5,rand()*17-12);
  specks.setAttribute('position',new T.Float32BufferAttribute(dust,3));
  const nearGround={value:1};
  const bugs=new T.Points(specks,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{time:light.time,nearGround},
    vertexShader:`
      uniform float time;
      void main(){vec3 p=position; p+=.16*sin(p.yzx*2.+time*vec3(1.7,1.1,1.));vec4 q=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*q;gl_PointSize=clamp(12./max(.01,-q.z),1.,7.);}`,
    fragmentShader:`uniform float nearGround;
      void main(){gl_FragColor=vec4(1.,.89,.57,.84*nearGround*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5))));}`
  }));
  world.add(...batches,hero,bugs);
  return {world,hero,silhouette,brush, stage:(height:number,night:number)=>{
    if(story){
      // Retire the fine threads and the motes before the fields come in.
      nearGround.value=1-T.MathUtils.smoothstep(height,2.1,3.65);
      web.material.opacity=.27*nearGround.value;
      web.visible=night<=0&&nearGround.value>0;
    }
    // Draw the lawn over the hill but before the fading cottages and trees.
    batches[0].renderOrder=height>3.65?-58:0;
    for(const b of batches){
      b.material.uniforms.local.value=T.MathUtils.smoothstep(height,3.65,7.6);
      b.material.uniforms.night.value=night;
    }
  }, high:(u:number)=>{
    for(const b of batches)b.material.uniforms.high.value=u;
    bugs.visible=u<.4&&nearGround.value>0;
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
        vec2 p=vec2(q.x*.86+q.y*.4,q.y-q.x*.36)*16.+wind*3.7;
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
        float furrow=texture2D(grain,q*vec2(3.,28.)+vec2(seed)).r;
        float field=mix(seed,furrow,.46);
        float pixel=length(fwidth(p));
        float bank=smoothstep(.0,.031+pixel,d2-d);
        field=mix(field,.49,smoothstep(.06,.57,pixel));
        vec3 crop=mix(vec3(.329,.352,.204),vec3(.68,.59,.34),field);
        vec3 col=crop*(.86+.14*bank)*(.65+.63*low);
        float canopy=smoothstep(.37,.59,low*.64+cloud*.36);
        col=mix(col,vec3(.24,.28,.145)*(.66+.73*furrow),.76*canopy);
        float vapour=smoothstep(.41,.73,cloud*.51+low*.49);
        col=mix(col,vec3(.95,.82,.68),vapour*.79);
        col=mix(col,vec3(.36,.415,.328),smoothstep(2900.,43000.,h)*.53);
        float alpha=smoothstep(93.,491.,h)*(1.-smoothstep(9800.,56300.,h));
        gl_FragColor=vec4(col,alpha);
      }`
  }));
  haze.rotation.x=-Math.PI/2;haze.position.y=-10;haze.renderOrder=5;haze.material.depthTest=false;
  return haze;
}
