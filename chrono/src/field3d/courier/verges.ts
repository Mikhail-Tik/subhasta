import { ownOf, offAt, clumpsAt, bushOf, bushTall } from '../shared/stand';
import * as T from 'three';
import { atmosphere, dice, type Air } from './air';
import { rise } from './land';
import { trees } from './scenery';
import { centre, ease, fork, spur, stream, yard } from './way';

// The trunk, its two orders of forks and the leaf masses belong to one
// tree. No billboard turns to meet the eye when looking back up the slope.
export function verges(scene: T.Scene, u: Air) {
  const rnd = dice(7149);
  const stem = new T.CylinderGeometry(1, 1, 1, 7, 1, true);
  const crown = new T.IcosahedronGeometry(1, 0);
  const twigs=new T.IcosahedronGeometry(1,1);
  const stalks = new T.BufferGeometry();
  const blades: number[] = [];
  for (let i = 0; i < 13; i++) {
    const x = rnd() - .5, z = rnd() - .5, a = 6 * rnd(), s = .013 + .023 * rnd();
    const r = s * Math.sin(a), t = s * Math.cos(a);
    blades.push(x-r, 0, z-t, x+t*.8, .38+rnd()*.64, z-t*3, x+r, 0, z+t);
  }
  stalks.setAttribute('position', new T.Float32BufferAttribute(blades, 3));
  const materials = [0, 1, 2].map(kind => new T.ShaderMaterial({
    uniforms: u, defines: { KIND: kind }, side: T.DoubleSide,
    vertexShader: /* glsl */ `
      uniform float time;
      attribute vec4 origin, end;
      varying vec3 pos, leaf;
      varying float shade, seed;
      void main(){
        leaf=position;
        seed=end.w;
        #if KIND == 0
          vec3 axis=normalize(end.xyz-origin.xyz);
          vec3 a=normalize(cross(axis,vec3(.73,.11,.19)));
          float k=position.y+.5;
          // The next ring starts at the same radius. Reserve full taper for twigs.
          // Trunks store the upper radius, signed by bark, in the stem pair.
          float radius=origin.w<0.?mix(-origin.w,abs(seed),k):origin.w*(1.-.72*k);
          if(origin.w<0.) seed=seed<0.?2.:3.;
          pos=mix(origin.xyz,end.xyz,k)+radius*(a*position.x+cross(a,axis)*position.z);
          shade=.48+.36*position.x+.14*k;
        #elif KIND == 1
          float phase=origin.x+origin.z;
          vec3 q=position*(.85+.24*sin(81.3*position.yzx+phase));
          q.y+=.145*sin(phase+q.z*4.);
          pos=origin.xyz+q*end.xyz;
          pos.x+=.092*sin(time*1.19+phase)*(.58+q.y);
          shade=dot(normalize(position),normalize(vec3(.46,.78,-.44)))*.3+.42+origin.w;
        #else
          float range=distance(cameraPosition,origin.xyz);
          float h=origin.w*(1.-smoothstep(24.,43.,range));
          pos=origin.xyz+vec3(position.x*.66,h*position.y,position.z*.55);
          pos.xz+=position.y*position.y*vec2(end.y+.07*sin(time*2.+origin.x*.8+origin.z),end.z)*h;
          shade=position.y;
        #endif
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader: atmosphere + /* glsl */ `
      varying vec3 leaf;
      varying float shade,seed;
      void main(){
        #if KIND == 0
          vec2 uv=vec2(pos.x+pos.z*.71,pos.y);
          float sap=n(uv*vec2(28.,4.))*.35+.65*n(uv*vec2(6.,18.));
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
          float airspace=.477+.234*(1.-smoothstep(.08,.76,grazing))+.054*sin(seed*137.);
          if(cluster<airspace-.019*smoothstep(45.,122.,dist)) discard;
          float tip=max(.0,shade+.34*(small-.5))*(.41+.63*cluster)*(.36+cluster)*(.36+1.34*grainLeaf);
          vec3 c=mix(vec3(.064,.073,.041),vec3(.257,.26,.144)+vec3(.11,.048,.023)*sin(seed*61.),tip);
          c+=vec3(.217,.13,.031)*pow(max(.0,dot(sun(),normalize(pos-cameraPosition))),6.)*tip;
        #else
          vec3 c=mix(vec3(.105,.124,.061),vec3(.352,.273,.149),seed);
          c*=.53+shade*.82;
          float dew=pow(max(0.,dot(sun(),normalize(pos-cameraPosition))),5.);
          c+=vec3(.267,.174,.059)*dew*smoothstep(.49,.98,shade)*seed;
          c+=vec3(.44,.43,.34)*smoothstep(.965,.999,seed)*shade*dew;
        #endif
        paint(air(c,pos));
      }`,
  }));
  // Keep the old 40 m boundaries, but draw all the visible trees of a
  // kind together. Each patch keeps its own bounds including wind throw.
  // Only a change in the visible set needs a write to the instance buffer.
  function layer(src:T.BufferGeometry,kind:number) {
    const pieces:{x:number; box:T.Box3; data:Float32Array; start:number}[]=[];
    const range=kind===2?64:226;
    function add(rows:number[],x:number) {
      const bins:number[][]=[[],[],[]];
      for(let i=0;i<rows.length;i+=8){
        const side=rows[i+2]-centre(rows[i]);
        const a=bins[side< -37?0:side>37?2:1];
        for(let j=0;j<8;j++)a.push(rows[i+j]);
      }
      const at=new T.Vector3();
      for(const bin of bins){
        if(!bin.length)continue;
        const box=new T.Box3();
        for(let i=0;i<bin.length;i+=8){
          box.expandByPoint(at.fromArray(bin,i));
          if(kind===0)box.expandByPoint(at.fromArray(bin,i+4));
        }
        box.expandByScalar(kind===1?12:2);
        pieces.push({x,box,data:new Float32Array(bin),start:-1});
      }
    }
    function build() {
      const geometry=new T.InstancedBufferGeometry();
      geometry.setIndex(src.index);geometry.setAttribute('position',src.attributes.position);
      // Bound capacity by the widest possible window of consecutive patches.
      let size=0;
      for(const first of pieces){
        let available=0;
        for(const p of pieces)if(p.x>=first.x&&p.x-first.x<range*2)available+=p.data.length;
        size=Math.max(size,available);
      }
      const buf=new T.InstancedInterleavedBuffer(new Float32Array(size),8).setUsage(T.DynamicDrawUsage);
      geometry.setAttribute('origin',new T.InterleavedBufferAttribute(buf,4,0));
      geometry.setAttribute('end',new T.InterleavedBufferAttribute(buf,4,4));
      const mesh=new T.Mesh(geometry,materials[kind]);
      mesh.frustumCulled=false;mesh.matrixAutoUpdate=false;
      scene.add(mesh);
      return (x:number,warm:boolean,view?:T.Frustum)=>{
        let end=0,changed=size;
        for(const p of pieces) {
          if(Math.abs(x-p.x)>=range || (view&&!view.intersectsBox(p.box))) {
            p.start=-1;
            continue;
          }
          if(p.start!==end) {
            buf.array.set(p.data,end);
            changed=Math.min(changed,end);
            p.start=end;
          }
          end+=p.data.length;
        }
        if(changed<end){
          buf.clearUpdateRanges();
          buf.addUpdateRange(changed,end-changed);
          buf.needsUpdate=true;
        }
        geometry.instanceCount=end/8;
        mesh.visible=warm||end>0;
      };
    }
    return {add,build};
  }
  const trunks=layer(stem,0), leaves=layer(crown,1), sprigs=layer(twigs,1), grass=layer(stalks,2);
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
    trunks.add(stems,lo+20);
    leaves.add(crowns,lo+20);
    sprigs.add(fine,lo+20);
    grass.add(tufts,lo+20);
  }
  const layers=[trunks,leaves,sprigs,grass].map(l=>l.build());
  return (x:number,warm:boolean,view?:T.Frustum)=>{
    for(const draw of layers)draw(x,warm,view);
  };
}
