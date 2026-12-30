import * as T from 'three';
import type { person } from '../courier/portrait';
import { Batch } from './work';

type Body = ReturnType<typeof person>;

// G-1 packs skin and hands into one draw. Apply the neck's occlusion only
// above the shirt, and use a softer, warmer fill for the shadowed knuckles.
export function lamplight(r: Body, grey = false) {
  const face = r.man.getObjectByName('Face') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const mat = face.material, original = mat.onBeforeCompile;
  mat.normalScale.setScalar(.32);
  mat.customProgramCacheKey = () => 'lit-skin';
  mat.onBeforeCompile = function(s, renderer) {
    original.call(this,s,renderer);
    s.fragmentShader = s.fragmentShader
      .replace('vec3(.76,1.21,1.36)*(1.-.49*brow)*(.38+.62*shadow)',
        'vec3(1.12,1.02,.92)*(1.-.25*brow)*mix(.94,.61+.39*shadow,step(1.2,vRest.y))')
      .replace('#include <opaque_fragment>', `
        float wrap=.19+.30*max(0.,normal.z)+.14*normal.x;
        outgoingLight+=wrap*diffuseColor.rgb*vec3(.59,.38,.22);
        outgoingLight*=vec3(1.04,.91,.81);
        #include <opaque_fragment>`);
  };
  const hair = r.bones.skull.children.find(o=>o instanceof T.Mesh) as T.Mesh;
  const {position:p,color:c,kind} = hair.geometry.attributes;
  for (let i=0;i<p.count;i++) {
    const x=Math.abs(p.getX(i)),y=p.getY(i),z=p.getZ(i);
    if (kind.getX(i)===3 && y>1.63 && y<1.64) {
      c.setXYZ(i,6,4.8,2.8);
      p.setXYZ(i,p.getX(i)*1.01,1.635+(y-1.635)*1.77,z+.0005);
    }
    if (!grey || kind.getX(i)!==1 || (y<1.67 && x<.065)) continue;
    // Comb a few silver locks down from the parting towards each ear.
    const k = .014 + (.082+.143*T.MathUtils.smoothstep(x,.045,.075)) *
      Math.pow(.5+.5*Math.sin(353*z+57*y+132*x+1.1*Math.sin(x*82)),3);
    c.setXYZ(i,c.getX(i)+k*1.16,c.getY(i)+k,c.getZ(i)+k*.78);
  }
}

// Fold the actual bound garment, in bind coordinates, before bending the
// elbows. Tight inside creases die away on the stretched outside of the arm.
export function tailor(r: Body, frock: boolean, lapels=true) {
  const coat = r.man.getObjectByName('Coat') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>;
  coat.geometry=coat.geometry.clone();
  const {position:p,color:c,panel}=coat.geometry.attributes;
  for (let i=0; i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i), z=p.getZ(i), s=Math.sign(x), u=Math.abs(x);
    if (panel.getX(i)===2 || y<.85 || y>1.425) continue;
    const arm=u>.168 && (u>.21 || y<1.2);
    const dx=arm?u-.232:u, dz=z-.011;
    const a=Math.atan2(dx,dz), k=arm ? Math.exp(-(((y-1.109)*7)**2)) : Math.exp(-(((y-1.075)*9)**2));
    const phase=(arm?83:72)*y+2*Math.sin(a*1.7+s*2+y*8)+s*.6;
    const pinch=Math.pow(Math.max(0,Math.cos(phase)),3);
    const fold=k*(.072*Math.sin(phase)-.127*pinch+.049*Math.sin(2.73*phase));
    const bag=frock?.009:.081;
    const f=1+fold+(arm?-.212+.034*Math.sin(a*5+y*8):bag*Math.exp(-(((y-1.112)*12)**2)));
    p.setXYZ(i,x+s*dx*(f-1),y+.006*k*Math.cos(phase*.8)-(arm?0:bag*k*.22),z+dz*(f-1));
    const shade=1-.37*pinch*k+.07*k*Math.sin(phase);
    // G-1 uses normalized unsigned colours. Saturate the peaks instead
    // of wrapping a bright fold round to black.
    c.setXYZ(i,Math.min(1,c.getX(i)*shade),Math.min(1,c.getY(i)*shade),Math.min(1,c.getZ(i)*shade));
  }
  coat.geometry.computeVertexNormals();
  if(!lapels)return coat;
  const neck=new Batch(), tone=frock?0x3d5640:0x314463;
  for (const s of [-1,1]) {
    neck.line([[s*.093,1.459,.054],[s*.066,1.439,.112],[s*.021,1.37,.131],[s*.012,1.294,.146]],.011,tone);
    neck.box([s*.063,1.431,.106],[.059,.11,.014],tone,[-.29,s*.28,-s*.49]);
    neck.line([[s*.084,1.455,.072],[s*.069,1.403,.115],[s*.02,1.342,.142]],.0025,frock?0x897345:0xd69b62);
  }
  const linen=new T.PlaneGeometry(1,1,24,18);
  const v=linen.attributes.position;
  for(let j=0;j<=18;j++)for(let i=0;i<=24;i++){
    const u=i/24-.5, t=j/18;
    v.setXYZ(j*25+i,(.097-.089*t)*u,1.438-.119*t+.003*Math.sin(u*16),
      .095+.049*t+.0018*Math.cos(u*26+3*t)+.002*Math.sin(t*11));
  }
  linen.computeVertexNormals();
  neck.add(linen,0xa69572);
  if(frock)neck.line([[-.065,1.451,.04],[-.045,1.433,.093],[.002,1.407,.108],[.045,1.43,.095],[.062,1.45,.05]],.009,0x685440,24);
  r.attach('chest',neck.finish(new T.Group()));
  return coat;
}

export function bay(material:T.ShaderMaterial) {
  // Keep the model's fur direction and ear geometry. Replace the cold
  // campfire fill with the light by the porch and allow each ear to swivel.
  material.vertexShader=material.vertexShader.replace('if(surface==1){',`
    if(surface==6&&p.z>.29&&p.y>1.37){
      float edge=abs(abs(p.x)-.21);
      float fold=sin(56.*p.x+21.*p.z)+.62*sin(88.*p.x-33.*p.y);
      p+=objectNormal*(.0026*fold*smoothstep(.012,.046,edge)-.004*(1.-smoothstep(.01,.046,edge)));
    }
    if(surface==5){
      float side=sign(p.x), h=smoothstep(1.842,1.978,p.y);
      float listen=.5+.5*sin(3.4*time+side*2.);
      float a=side*h*(.14+.84*pow(listen,6.));
      vec2 root=vec2(side*.052,-1.026);
      p.xz=root+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xz-root);
      p.z+=h*.024*sin(1.7*time+side);
    }
    if(surface==1){`);
  material.uniforms.fresh={value:0};
  material.fragmentShader='uniform float fresh;\n'+material.fragmentShader.replace('vec3(1.57,.8,2.24)','vec3(1.18,2.98,-3.96)')
    .replace('if(surface==7)rgb=c;',`
      if(surface==0 || surface==5){
        // Diffuse, short hair. The yard lantern reaches the near shoulder
        // but the hindquarters pick up the cold sky above the palisade.
        float ripple=noise2(vec2(rest.z+.43*rest.y,rest.y-.29*rest.z)*vec2(62.,530.));
        vec3 bay=mix(c,vec3(dot(c,vec3(.31,.53,.16))),.105)*vec3(.86,.95,.78);
        float dapple=noise2(rest.yz*13.+rest.x*.64);
        bay=mix(bay,vec3(.21,.185,.151)*(.68+.19*ripple+.43*dapple),fresh);
        vec3 coatLight=vec3(.36,.32,.295)+max(0.,n.y)*vec3(.28,.30,.36)
            +vec3(.52,.43,.28)*smoothstep(-.5,1.,dot(sky,n))+amber*.47*max(0.,dot(fire,n));
        float sheen=pow(max(0.,dot(normalize(eye+sky),n)),12.)*(.48+.52*ripple);
        rgb=bay*coatLight*(.88+.21*ripple)+vec3(.029,.025,.019)*sheen
             +vec3(.019,.014,.009)*rim;
      }
      if(surface==6 && rest.z>.29 && rest.y>1.37){
        float edge=abs(abs(rest.x)-.21);
        float roll=rest.y-1.575+.934*rest.x*rest.x;
        float fold=sin(56.*rest.x+21.*rest.z)+.62*sin(88.*rest.x-33.*rest.y);
        float flap=smoothstep(-.007,.002,roll+.02+.007*sin(18.*rest.x));
        float rim=1.-smoothstep(.0,.009,abs(roll+.022+.007*sin(18.*rest.x)));
        float nap=noise2(vec2(rest.x,rest.z+roll)*vec2(230.,484.));
        float soil=noise2(q*11.);
        vec3 wool=mix(vec3(.086,.083,.074),vec3(.173,.129,.083),soil);
        rgb=wool*(.6+.49*nap+.13*fold+.22*flap-.39*rim)
          *(.38+.62*smoothstep(.014,.041,edge))*(.57+.48*n.y+.19*max(dot(n,sky),0.))
          *(.27+.73*smoothstep(.041,.15,c.r));
      }
      if(surface==1)rgb*=vec3(.93,.86,.71);
      if(surface==7)rgb=c;`);
}

// The exported bay is G-1's. Average only the direction of the light on the
// croup. Neither skin weights, silhouette, joints nor contact points move.
export function croup(mount:T.Object3D) {
  const back=mount.getObjectByName('Barrel') as T.SkinnedMesh;
  const g=back.geometry, a=g.attributes, idx=g.index!;
  const normals=a.normal, p=a.position;
  const sums=new Float32Array(p.count*3);
  const normalsAt=new T.Vector3(), v=new T.Vector3();
  for(let pass=0;pass<3;pass++){
    sums.fill(0);
    for(let j=0;j<idx.count;j+=3){
      const x=idx.getX(j),y=idx.getX(j+1),z=idx.getX(j+2);
      if(p.getZ(x)<-.09||p.getY(x)<.69)continue;
      normalsAt.fromBufferAttribute(normals,x).add(v.fromBufferAttribute(normals,y)).add(v.fromBufferAttribute(normals,z));
      for(let k=j;k<j+3;k++){
        const b=idx.getX(k)*3;
        sums[b]+=normalsAt.x;sums[b+1]+=normalsAt.y;sums[b+2]+=normalsAt.z;
      }
    }
    for(let i=0;i<p.count;i++){
      if(p.getZ(i)<0||p.getY(i)<.76)continue;
      v.fromArray(sums,3*i);
      if(v.lengthSq()===0)continue;
      const k=.88*T.MathUtils.smoothstep(p.getY(i),.76,.94)*T.MathUtils.smoothstep(p.getZ(i),.0,.16);
      normalsAt.fromBufferAttribute(normals,i).lerp(v.normalize(),k).normalize();
      normals.setXYZ(i,normalsAt.x,normalsAt.y,normalsAt.z);
    }
  }
}

// Keep G-1's gusset, porous leather and finger solve on both sides of the gate.
export function gloves(officer:T.Object3D){
  const hands=officer.getObjectByName('Hands') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const mat=hands.material, compile=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'torzhok-gloves';
  mat.onBeforeCompile=function(shader,r){
    compile.call(this,shader,r);
    shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
      outgoingLight+=diffuseColor.rgb*vec3(.48,.32,.17)+vec3(.023,.009,.003);
      #include <opaque_fragment>`);
  };
}
