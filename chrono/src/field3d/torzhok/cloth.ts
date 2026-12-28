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
export function tailor(r: Body, frock: boolean) {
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
    const bag=frock?.024:.13;
    const f=1+fold+(arm?.085+.047*Math.sin(a*5+y*8):bag*Math.exp(-(((y-1.112)*12)**2)));
    p.setXYZ(i,x+s*dx*(f-1),y+.006*k*Math.cos(phase*.8)-(arm?0:bag*k*.22),z+dz*(f-1));
    const shade=1-.37*pinch*k+.07*k*Math.sin(phase);
    c.setXYZ(i,c.getX(i)*shade,c.getY(i)*shade,c.getZ(i)*shade);
  }
  coat.geometry.computeVertexNormals();
  const neck=new Batch(), tone=frock?0x3d5640:0xa03d29;
  for (const s of [-1,1]) {
    neck.line([[s*.093,1.459,.054],[s*.066,1.439,.112],[s*.021,1.37,.131],[s*.012,1.294,.146]],.011,tone);
    neck.box([s*.063,1.431,.106],[.059,.11,.014],tone,[-.29,s*.28,-s*.49]);
    neck.line([[s*.084,1.455,.072],[s*.069,1.403,.115],[s*.02,1.342,.142]],.0025,frock?0x897345:0xd69b62);
  }
  const linen=new T.PlaneGeometry(1,1,24,18);
  const v=linen.attributes.position;
  for(let j=0;j<=18;j++)for(let i=0;i<=24;i++){
    const u=i/24-.5, t=j/18;
    v.setXYZ(j*25+i,(.097-.089*t)*u,1.473-.146*t+.003*Math.sin(u*16),
      .11+.034*t+.0018*Math.cos(u*26+3*t)+.002*Math.sin(t*11));
  }
  linen.computeVertexNormals();
  neck.add(linen,0xa69572);
  if(frock)neck.line([[-.071,1.463,.051],[-.04,1.456,.105],[.002,1.446,.119],[.051,1.457,.102],[.062,1.463,.06]],.019,0x563426,24);
  r.attach('chest',neck.finish(new T.Group()));
  return coat;
}

export function bay(material:T.ShaderMaterial) {
  // Keep the model's fur direction and ear geometry. Replace the cold
  // campfire fill with the light by the porch and allow each ear to swivel.
  material.vertexShader=material.vertexShader.replace('if(surface==1){',`
    if(surface==5){
      float side=sign(p.x), h=smoothstep(1.842,1.978,p.y);
      float listen=.5+.5*sin(3.4*time+side*2.);
      float a=side*h*(.14+.84*pow(listen,6.));
      vec2 root=vec2(side*.052,-1.026);
      p.xz=root+mat2(cos(a),sin(a),-sin(a),cos(a))*(p.xz-root);
      p.z+=h*.024*sin(1.7*time+side);
    }
    if(surface==1){`);
  material.fragmentShader=material.fragmentShader.replace('vec3(1.57,.8,2.24)','vec3(1.18,2.98,-3.96)')
    .replace('if(surface==7)rgb=c;',`
      if(surface==0 || surface==5) rgb=rgb*vec3(1.44,1.03,.62)+c*vec3(.17,.063,.026);
      if(surface==1)rgb*=vec3(1.12,.92,.64);
      if(surface==7)rgb=c;`);
}
