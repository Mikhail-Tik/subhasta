import { foliage, forestAir, sprays } from './sprays';
import { ownOf, offAt, clumpsAt, bushOf, bushTall } from '../shared/stand';
import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';
import { trees } from './scenery';
import { vergeTufts } from './litter';
import { centre, ease, fork, spur, stream, yard } from './way';

// The trunk, its two orders of forks and the leaf masses belong to one
// tree. No billboard turns to meet the eye when looking back up the slope.
export function verges(scene: T.Scene, u: Air) {
  const rnd = dice(7149);
  const stem = new T.CylinderGeometry(1, 1, 1, 7, 1, true);
  const crown = new T.IcosahedronGeometry(1, 0);
  const twigs=new T.IcosahedronGeometry(1,1);
  // The deferred meshes use the same material and exactly the positions reached
  // by folding the near triangles. No second tree or transparent crossfade.
  const pole=new T.CylinderGeometry(1,1,1,4,1,true);
  const lobe=new T.OctahedronGeometry(1,0);
  const stalks = new T.BufferGeometry(), bank=new T.BufferGeometry();
  const blades: number[] = [];
  for (let i = 0; i < 13; i++) {
    const x = (rnd() - .5)*.59, z = (rnd() - .5)*.61, a = 6 * rnd(), s = .005 + .008 * rnd();
    const r = s * Math.sin(a), t = s * Math.cos(a);
    blades.push(x-r, 0, z-t, x+t*.8, .38+rnd()*.64, z-t*3, x+r, 0, z+t);
  }
  // Keep four widely spread blades at distance. Thicken their bases as their
  // neighbours fold into lines, preserving the amount of straw against the mud.
  const keep=[0,6,9,11];
  const thin:number[]=[], wide:number[]=[];
  for(let i=0;i<13;i++){
    const j=9*i;
    const x=(blades[j]+blades[j+6])*.5,z=(blades[j+2]+blades[j+8])*.5;
    const w=keep.includes(i)?2.48:0;
    const dx=(blades[j]-x)*w,dz=(blades[j+2]-z)*w;
    thin.push(x+dx,0,z+dz,blades[j+3],blades[j+4],blades[j+5],x-dx,0,z-dz);
    if(w) wide.push(...thin.slice(j));
  }
  stalks.setAttribute('position', new T.Float32BufferAttribute(blades, 3));
  stalks.setAttribute('outline', new T.Float32BufferAttribute(thin, 3));
  bank.setAttribute('position', new T.Float32BufferAttribute(wide, 3));
  bank.setAttribute('outline',bank.attributes.position);
  const materials = [0, 1, 2].map(kind => new T.ShaderMaterial({
    uniforms: kind===1 ? { ...u, shoot: { value: sprays() } } : u, defines: { KIND: kind }, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      attribute vec4 origin, end;
      #if KIND == 2
        attribute vec3 outline;
      #endif
      varying vec3 pos, leaf;
      #if KIND == 1
        varying vec3 localLeaf;
      #endif
      varying float shade, seed;
      void main(){
        float range=distance(cameraPosition,origin.xyz);
        leaf=position;
        seed=end.w;
        #if KIND == 0
          vec2 side=abs(position.x)>abs(position.z)?vec2(sign(position.x),0.):vec2(0.,sign(position.z));
          vec2 rim=mix(position.xz,side*1.16,smoothstep(10.,23.,range));
          vec3 axis=normalize(end.xyz-origin.xyz);
          vec3 a=normalize(cross(axis,vec3(.73,.11,.19)));
          float k=position.y+.5;
          // The next ring starts at the same radius. Reserve full taper for twigs.
          // Trunks store the upper radius, signed by bark, in the stem pair.
          float radius=origin.w<0.?mix(-origin.w,abs(seed),k):origin.w*(1.-.72*k);
          if(origin.w<0.) seed=seed<0.?2.:3.;
          else radius*=1.-smoothstep(.57,1.,range/(origin.w<.045?46.:96.));
          pos=mix(origin.xyz,end.xyz,k)+radius*(a*rim.x+cross(a,axis)*rim.y);
          shade=.48+.36*rim.x+.14*k;
        #elif KIND == 1
          // Each opposed pair of corners on the icosahedron meets on one of
          // six axes. Exactly eight faces remain at the end of the transition.
          vec3 p=abs(position);
          vec3 axis=p.x>max(p.y,p.z)?vec3(sign(position.x),0.,0.)
                    :p.y>p.z?vec3(0.,sign(position.y),0.):vec3(0.,0.,sign(position.z));
          float cutoff=origin.w==.03?12.:43.;
          float merge=smoothstep(cutoff*.5,cutoff,range);
          leaf=mix(position,axis,merge);
          float phase=origin.x+origin.z;
          vec3 q=position*(.85+.24*sin(81.3*position.yzx+phase));
          q.y+=.145*sin(phase+q.z*4.);
          vec3 outer=axis*(1.06+.12*sin(phase));
          outer.y+=.113*sin(phase+outer.z*4.);
          q=mix(q,outer,merge);
          if(origin.w==.03||origin.w>.13) q*=1.-smoothstep(.56,1.,range/(origin.w>.13?62.:94.));
          localLeaf=q*end.xyz;
          pos=origin.xyz+localLeaf;
          pos.x+=.092*sin(time*1.19+phase)*(.58+q.y);
          shade=dot(normalize(leaf),normalize(vec3(.46,.78,-.44)))*.3+.42+origin.w;
        #else
          leaf=mix(position,outline,smoothstep(8.,16.,range));leaf.xz*=1.-smoothstep(38.,43.,range);
          float h=origin.w*(1.-smoothstep(24.,43.,range));
          pos=origin.xyz+vec3(leaf.x*.66,h*leaf.y,leaf.z*.55);
          vec2 bend=vec2(sin(leaf.x*42.+origin.z),cos(leaf.z*32.+origin.x));
          float lean=sin(23.5*origin.x+origin.z*1.51);
          pos.xz+=leaf.y*h*(bend*.62+.16*lean);
          pos.xz+=leaf.y*leaf.y*vec2(end.y+.07*sin(time*2.+origin.x*.8+origin.z),end.z)*h;
          shade=leaf.y;
        #endif
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + (kind===1 ? forestAir + foliage : kind===0 ? forestAir : '') + /* glsl */ `
      #if KIND == 1
        varying vec3 localLeaf;
      #endif
      varying vec3 leaf;
      varying float shade,seed;
      void main(){
        #if KIND == 0
          vec2 uv=vec2(pos.x+pos.z*.71,pos.y);
          float sap=n(uv*vec2(28.,4.))*.35+.65*n(uv*vec2(6.,18.));
          if(distance(pos,cameraPosition)>165.&&sap<smoothstep(165.,218.,distance(pos,cameraPosition)))discard;
          float bark=step(seed,2.67)*smoothstep(.32,.55,sap);
          vec3 c=mix(vec3(.122,.093,.081),vec3(.517,.512,.448),bark);
          c*=(.43+.64*shade)*(.67+.66*sap);
        #elif KIND == 1
          vec2 p=vec2(pos.x+.58*pos.z,pos.y+.72*pos.z);
          float dist=distance(pos,cameraPosition);
          float lod=clamp(log2(max(.001,dist*.026)),0.,1.58);
          float grainLeaf=textureLod(grain,(p*26.+.5)/256.,lod).b;
          vec2 cut=p+vec2(seed*3.7,seed*5.8);
          float small=textureLod(grain,(cut*7.3+.5)/256.,0.).g;
          float cluster=.37*n(p*2.9)+.32*small+.31*grainLeaf;
          cluster+=.064*(n(p*1.74)-.5);
          float grazing=abs(dot(normalize(leaf),normalize(pos-cameraPosition)));
          float rim=1.-smoothstep(.08,.76,grazing);
          float density=cluster+.023-.054*sin(seed*137.)+.019*smoothstep(45.,122.,dist)-.7*smoothstep(171.,218.,dist);
          float tip=max(.0,shade+.34*(small-.5))*(.41+.63*cluster)*(.36+cluster)*(.36+1.34*grainLeaf);
          vec3 c=mix(vec3(.064,.073,.041),vec3(.257,.26,.144)+vec3(.11,.048,.023)*sin(seed*61.),tip);
          c+=vec3(.217,.13,.031)*pow(max(.0,dot(sun(),normalize(pos-cameraPosition))),6.)*tip;
          c=spray(c,normalize(leaf),localLeaf,seed,rim,density);
        #else
          float patchTone=.61*n(pos.xz*.49)+.39*n(pos.xz*4.7);
          vec3 c=mix(vec3(.139,.146,.076),vec3(.36,.269,.141),smoothstep(.26,.94,seed*.51+patchTone*.62));
          c*=(.61+shade*.72)*(.79+.42*patchTone);
          float dew=pow(max(0.,dot(sun(),normalize(pos-cameraPosition))),5.);
          c+=vec3(.15,.094,.026)*dew*smoothstep(.49,.98,shade)*seed;
          c+=vec3(.266,.17,.051)*smoothstep(.965,.999,seed)*shade*dew;
        #endif
        #if KIND == 2
          paint(air(c,pos));
        #else
          paint(throughWood(c));
        #endif
      }`,
  }));
  // Bin by footprint and visible range. Entire 40 m road sections leave the
  // active window together, then cells that cannot touch the view are skipped.
  function layer(detail:T.BufferGeometry,outline:T.BufferGeometry,kind:number,transition:number,cell:number) {
    type Piece = {box:T.Box3; data:Float32Array; start:number; fine:boolean; frame:number};
    type Section = {box:T.Box3; range:number; pieces:Piece[]; size:number};
    const sections:Section[]=[];
    function add(rows:number[]) {
      const bins=new Map<number,Map<number,number[]>>();
      for(let i=0;i<rows.length;i+=8){
        const w=rows[i+3];
        const range=kind===0?(w<0?218:w<.045?46:96):kind===1?(w===.03?94:w>.13?62:218):43;
        const key=Math.floor(rows[i]/cell)*1000+Math.floor(rows[i+2]/cell);
        let group=bins.get(range);
        if(!group)bins.set(range,group=new Map());
        let a=group.get(key);
        if(!a)group.set(key,a=[]);
        for(let j=0;j<8;j++)a.push(rows[i+j]);
      }
      const at=new T.Vector3();
      for(const [range,group] of bins){
        const section:Section={box:new T.Box3(),range,pieces:[],size:0};
        for(const bin of group.values()){
          const box=new T.Box3();
          let radius=kind===2?1.34:.48;
          for(let i=0;i<bin.length;i+=8){
            box.expandByPoint(at.fromArray(bin,i));
            if(kind===0)box.expandByPoint(at.fromArray(bin,i+4));
            if(kind===1) radius=Math.max(radius,1.5*Math.max(bin[i+4],bin[i+5],bin[i+6])+.24);
          }
          box.expandByScalar(radius);
          section.pieces.push({box,data:new Float32Array(bin),start:-1,fine:false,frame:-1});
          section.box.union(box);
          section.size+=bin.length;
        }
        sections.push(section);
      }
    }
    function build() {
      function batch(src:T.BufferGeometry,fine:boolean){
        const geometry=new T.InstancedBufferGeometry();
        geometry.setIndex(src.index);geometry.setAttribute('position',src.attributes.position);
        if(src.attributes.outline) geometry.setAttribute('outline',src.attributes.outline);
        // The largest set of overlapping section intervals bounds any view,
        // including a complete turn with the camera off the road.
        let size=0;
        for(const a of sections){
          const x=a.box.min.x-(fine?transition:a.range);
          let used=0;
          for(const b of sections){
            const reach=fine?transition:b.range;
            if(x>=b.box.min.x-reach&&x<=b.box.max.x+reach) used+=b.size;
          }
          size=Math.max(size,used);
        }
        const buf=new T.InstancedInterleavedBuffer(new Float32Array(size),8).setUsage(T.DynamicDrawUsage);
        geometry.setAttribute('origin',new T.InterleavedBufferAttribute(buf,4,0));
        geometry.setAttribute('end',new T.InterleavedBufferAttribute(buf,4,4));
        const mesh=new T.Mesh(geometry,materials[kind]);
        mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
        scene.add(mesh);
        const region={start:0,count:0};
        return {end:0,changed:size,buf,finish(warm:boolean){
          if(this.changed<this.end){
            region.start=this.changed;
            region.count=this.end-this.changed;
            buf.updateRanges[0]=region;
            buf.needsUpdate=true;
          }
          geometry.instanceCount=this.end/8;
          mesh.visible=warm||this.end>0;
          this.end=0;this.changed=size;
        }};
      }
      const close=batch(detail,true),far=batch(outline,false);
      let frame=0;
      return (warm:boolean,eye:T.Vector3,view?:T.Frustum)=>{
        frame++;
        for(let i=0;i<sections.length;i++){
          const s=sections[i];
          if(eye.x<s.box.min.x-s.range || eye.x>s.box.max.x+s.range || (view&&!view.intersectsBox(s.box)))continue;
          for(let j=0;j<s.pieces.length;j++){
            const p=s.pieces[j];
            if(view&&!view.intersectsBox(p.box))continue;
            const d=p.box.distanceToPoint(eye);
            if(d>s.range)continue;
            const fine=d<transition;
            const out=fine?close:far;
            if(p.start!==out.end||p.fine!==fine||p.frame!==frame-1) {
              out.buf.array.set(p.data,out.end);
              out.changed=Math.min(out.changed,out.end);
              p.start=out.end;
              p.fine=fine;
            }
            p.frame=frame;
            out.end+=p.data.length;
          }
        }
        close.finish(warm);far.finish(warm);
      };
    }
    return {add,build};
  }
  const trunks=layer(stem,pole,0,23,6), leaves=layer(crown,lobe,1,43,6);
  const sprigs=layer(twigs,lobe,1,12,2), grass=layer(stalks,bank,2,16,4);
  // Broken banks on the descent from camp, including bent grass
  // extending into the wheel lane. Independent seed preserves the route.
  const scatter=dice(1832), fringe:number[]=[];
  for(let i=0;i<3920;i++){
    const x=5+56*scatter(), side=scatter()<.28?-1:1;
    const drift=Math.sin(.8*x)*.21+Math.cos(2.2*x)*.11;
    const d=side*(4.42+drift+4.3*scatter()**2)-1.17;
    const z=centre(x)+d;
    const patch=.52+.24*Math.sin(x*1.35+z*.63)+.23*Math.cos(z*3.12-x*.6);
    const w=ease(4.32,5.63,Math.abs(d+1.14));
    const h=(.061+.354*patch)*(.44+1.01*scatter())*(.32+.68*w);
    fringe.push(x,rise(x,z)-.021,z,h,0,scatter()-.19+.92*(1-w),scatter()-.47,.12+.47*patch+.36*scatter());
  }
  grass.add(fringe);
  if(typeof document!=='undefined')scene.add(vergeTufts(rise));
  clumpsAt(610,-133,1220,342);
  const young=dice(49325);
  for (let lo = 42; lo < 1202; lo += 40) {
    const fine:number[]=[], stems: number[] = [], crowns: number[] = [], tufts: number[] = [];
    for (const {x, z, w, h, species, r} of trees) {
      if (x < lo || x >= lo+40) continue;
      const y=rise(x,z), type=ownOf(species);
      const parts=Math.abs(z-centre(x))<45?6:2;
      for(let j=0;j<parts;j++){
        const t=.9*j/parts, u=.9*(j+1)/parts;
        const [a,b]=offAt(type,t),[c,d]=offAt(type,u);
        const trunk=1.16*r;
        stems.push(x+h*a,y+h*t-(j?.056:.71),z+h*b,-trunk*(1-t)*(j?1:1.18),
          x+h*c,y+u*h,z+h*d,trunk*(1-u)*(species<2.67?-1:1));
      }
      for (let k = 0; k < 10; k++) {
        const a = k*2.4 + species*57, t = .39 + k*.058;
        const [dx,dz]=offAt(type,t-.22);
        const edge = type.broad*(.21+.53*Math.sin(t*Math.PI))*(.57+.6*rnd())*w;
        const ex=x+h*dx+Math.cos(a)*edge, ez=z+h*dz+Math.sin(a)*edge;
        const ey = y+t*h, size = w*type.broad*(.34+.245*rnd());
        stems.push(x+h*dx, ey-.22*h, z+h*dz, r*(.43-.25*t), ex, ey, ez, species);
        crowns.push(ex, ey, ez, .083*(t-.6), size, size*(.79+rnd()*.87), size*(.7+rnd()*.52), species+t);
        if (Math.abs(z - centre(x)) < 42) {
          for (let j = 0; j<3; j++) {
            const b = a+j*2.21, vx = ex+Math.cos(b)*size, vz = ez+Math.sin(b)*size;
            const vy = ey+size*(rnd()-.26);
            stems.push(ex, ey, ez, .135*r, vx, vy, vz, species+.37);
            fine.push(vx,vy,vz,.03,size*.42,size*.66,size*.47,species+b);
            if (Math.abs(z-centre(x))<19) {
              const tip=vx+.44*size*Math.cos(b+.57), high=vy+size*.4, back=vz+.42*size*Math.sin(b+.57);
              stems.push(vx,vy,vz,.051*r,tip,high,back,species+.53);
              crowns.push(tip,high,back,.134,size*.28,size*.29,size*.26,species+b*.18);
            }
          }
        }
      }
    }
    for(let i=0;i<43;i++){
      const x=lo+40*young(), z=centre(x)+(i%2?1:-1)*(8+young()*43);
      const b=bushOf(lo,i,x,z), delta=b.z-centre(b.x);
      if (Math.abs(delta)<7.8 || b.x<173 || b.x>974 || Math.abs(b.x-463)<14 ||
        Math.abs(b.x-636)<41 && delta>0 || Math.abs(delta-spur(b.x))<4 ||
        Math.abs(delta-fork(b.x))<6)continue;
      const y=rise(b.x,b.z), h=.51*bushTall(b,young());
      for(let k=0;k<4;k++){
        const a=2.41*k+i, px=b.x+.35*h*Math.cos(a),pz=b.z+.35*h*Math.sin(a);
        stems.push(b.x,y-.19,b.z,.056,px,y+.68*h,pz,3.21);
        crowns.push(px,y+.58*h,pz,-.041,.52*h,.57*h,.45*h,2.4+a);
      }
    }
    for (let i = 0; i < 5300 && lo < 1042; i++) {
      const x = lo+40*rnd(), along = x>67 && x<203 && i%3 === 0;
      const d = along ? spur(x)+(rnd()-.5)*12 : (rnd()<.5 ? -1 : 1)*(4.75+38*rnd()**2.7)-1;
      const z = centre(x)+d;
      const bank = Math.abs(d+1)-4.77;
      const trail = x>62 && x<208 ? Math.abs(d-spur(x)) : 55;
      const nearYard=x>586&&x<666?Math.abs(d-yard(x))-.86:80;
      const space = Math.min(bank,nearYard,Math.hypot(x-638,d-13)-3.4, trail-.84, Math.abs(d-fork(x))-3.68, Math.abs(stream(x, d))-5);
      if (space<-.35 || x>1000 && Math.abs(d)>5.9) continue;
      const patch = .5+.25*Math.sin(x*1.3+z*.85)+.25*Math.cos(z*.99-x*.25);
      const h = (.158+.58*patch)*(.63+.68*rnd())*ease(-.36, 1.6, space);
      if (h<.037) continue;
      tufts.push(x, rise(x, z)-.036, z, h, 0, .35+(.7-patch)*rnd(), rnd()-.5, .27+.42*patch+.32*rnd());
    }
    trunks.add(stems);
    leaves.add(crowns);
    sprigs.add(fine);
    grass.add(tufts);
  }
  const layers=[trunks,leaves,sprigs,grass].map(l=>l.build());
  const standby=new T.Vector3();
  return (x:number,warm:boolean,view?:T.Frustum,eye=standby.set(x,2,centre(x)))=>{
    for(let i=0;i<layers.length;i++)layers[i](warm,eye,view);
  };
}
