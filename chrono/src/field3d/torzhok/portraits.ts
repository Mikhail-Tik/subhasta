// P-17 supplies the skin, features, expression, hair and headwear. The neck
// joint belongs to G-1 so the same hands can still reach a bucket or reins.
import { chin, linen, whiskers } from './folds';
import * as T from 'three';
import { Batch, type Point } from './work';
import { buildFigure, mouthAt, type DressSpec } from '../room/people';
import { STUFF, CLOTH_VERTEX, clothPars, clothColor, clothNormal, CLOTH_ROUGH, CLOTH_METAL, CLOTH_EDGE } from '../room/cloth';
import { skinUniforms, SKIN_VERTEX, SKIN_FRAGMENT } from '../room/skin';
import { KIND, skinCode } from '../room/skeleton';
import { LIP_DROP } from '../room/figure';
import type { Figure } from '../../types/sandbox';

interface Part {
  id: string;
  dress: Figure['dress'];
  years: number;
  hat: DressSpec['hat'];
  beard?: boolean;
  moustache?: boolean;
  width: number;
  scale?: number;
}
export const roles: Part[] = [
  {id:'torzhok-master',dress:'frockcoat-19c',years:50,hat:'none',moustache:true,width:1.035},
  {id:'torzhok-driver',dress:'peasant-19c',years:35,hat:'none',beard:true,width:1.042},
  {id:'keeper-wife',dress:'rus-woman',years:43,hat:'none',width:1.03,scale:.964},
  {id:'torzhok-groom',dress:'peasant-19c',years:17,hat:'none',width:.91,scale:.893},
  {id:'wheelwright',dress:'worker-19c',years:58,hat:'none',beard:true,width:1.17},
  {id:'torzhok-traveller',dress:'frockcoat-19c',years:40,hat:'none',width:.97},
];

// Keep the same pieces buildPeople would draw at close range. In the base
// mesh aFace=1 is the distant stand-in. aFace=2 is its high detail partner.
// Copy just the head vertices, not the uniform, props or limbs of the donor.
export function headGeometry(role: Part, index: number) {
  const fig:Figure={id:role.id,space:'yard',pose:'talk',at:[0,0],height:1.7,
    dress:role.dress,years:role.years,note:{text:'Реконструкция',evidence:'reconstruction',provenance:[]}};
  const base=buildFigure(fig,index,0,null,1812,{hat:role.hat,beard:!!role.beard,
    extras:role.moustache?['moustache']:[]});
  const fine=base.userData.fineLater?.() as T.BufferGeometry | undefined;
  if(!fine)throw Error('P-17: '+role.id);
  const g=new T.BufferGeometry();
  const parts=[base,fine], indices:number[]=[];
  let points=0;
  const kerchief:number[]=[];
  const keep=parts.map((geo,j)=>{
    const a=geo.attributes, src=geo.index!;
    const map=new Map<number,number>();
    // The low end of a P-17 kerchief has the torso bone. Keep the
    // connected cloth all the way down the back, including that end.
    const cloth=new Set<number>();
    if(!j&&role.hat==='kerchief'){
      const edges=new Map<number,number[]>();
      for(let i=0;i<src.count;i+=3){
        const tri=[src.getX(i),src.getX(i+1),src.getX(i+2)];
        for(const v of tri){
          if((a.aSkin.getX(v)>>8)===KIND.hat)cloth.add(v);
          if(!edges.has(v))edges.set(v,[]);
          edges.get(v)!.push(...tri);
        }
      }
      for(const v of cloth)for(const w of edges.get(v)!)cloth.add(w);
    }
    const start=points;
    for(let i=0;i<src.count;i+=3){
      const v=src.getX(i);
      if(!j&&!cloth.has(v)&&(a.aBone.getX(v)!==1||a.aFace.getX(v)===1))continue;
      for(let k=0;k<3;k++){
        const source=src.getX(i+k);
        if(!map.has(source))map.set(source,start+map.size);
        indices.push(map.get(source)!);
      }
    }
    for(const vertex of cloth){
      const dest=map.get(vertex);
      if(dest!==undefined)kerchief.push(dest);
    }
    points+=map.size;
    return map;
  });
  for(const key of ['position','normal','color','aStuff','aFig','aSkin','skinUv','skinW']){
    const n=fine.attributes[key].itemSize;
    const data=new Float32Array(n*points);
    parts.forEach((geo,j)=>{
      const attr=geo.attributes[key];
      if(!attr)return;
      keep[j].forEach((to,from)=>{
        for(let i=0;i<n;i++)data[n*to+i]=attr.array[n*from+i];
      });
    });
    g.setAttribute(key,new T.BufferAttribute(data,n));
  }
  g.setIndex(indices);
  // Only the scarf from this instance. Preserve the common facial
  // geometry and pore normals. The tucked corners pick up less skylight.
  const {position:p,normal:n,color}=g.attributes;
  for(const k of kerchief){
    const x=p.getX(k),y=p.getY(k),z=p.getZ(k);
    const u=139*x+66*z+1.36*Math.sin(25*y+6*z);
    const fold=Math.cos(u)+.43*Math.sin(1.92*u-19*y);
    const under=1-T.MathUtils.smoothstep(y,1.442,1.55);
    const shade=.66+.17*fold-.093*under+.053*Math.cos(35*y+146*z);
    const loose=.35+.65*T.MathUtils.smoothstep(Math.abs(x),.012,.086);
    const pleat=loose*(.0061*fold+.0014*Math.sin(104*z+11*y))+.0028*Math.sin(68*y+51*x);
    p.setXYZ(k,x+pleat*n.getX(k),y+pleat*n.getY(k)-.008*T.MathUtils.smoothstep(y,1.607,1.702),z+pleat*n.getZ(k)-.032*under*(1-T.MathUtils.smoothstep(z,-.074,.022)));
    color.setXYZ(k,color.getX(k)*shade,color.getY(k)*shade*.67,color.getZ(k)*shade*.39);
  }
  for(const src of parts)src.dispose();
  return {g,fig};
}

// The common head already contains a sphere and a coloured cap in each
// socket. Turn those caps on the spheres. Keep the eyelids, skin, highlights
// and eyebrows on the head, including while the driver looks down at the bit.
function gazeOf(g:T.BufferGeometry){
  const {position:p,aStuff,color}=g.attributes;
  const bounds=new T.Box3(),one=new T.Box3(),pt=new T.Vector3(),centre=pt.clone(),local=pt.clone();
  for(let j=0;j<p.count;j++)if(aStuff.getX(j)===STUFF.eye&&color.getX(j)>.3){
    bounds.expandByPoint(pt.fromBufferAttribute(p,j));
    if(pt.x>0)one.expandByPoint(pt);
  }
  bounds.getCenter(centre);
  const gaze=new T.Vector3(0,0,one.isEmpty()?0:.502*(one.max.y-one.min.y));
  return {gaze,aim(mesh:T.Mesh,goal:T.Vector3|undefined){
    if(!goal)return;
    mesh.worldToLocal(local.copy(goal)).sub(centre);
    // In the head's bind pose the eyes face -Z. Only the last few degrees
    // of a turn belong to the eyes, the rest belongs to the neck.
    const z=Math.max(.14,-local.z);
    gaze.x=T.MathUtils.clamp(local.x/z,-.245,.245);
    gaze.y=T.MathUtils.clamp(local.y/z,-.226,.157);
  }};
}

function surface(expression:T.Vector2,gaze:T.Vector3,chestFromHead:T.Matrix4,role:number) {
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide,envMapIntensity:.3});
  mat.onBeforeCompile=s=>{
    Object.assign(s.uniforms,skinUniforms(),{outsideAge:{value:role===0?1:role===1?.79:0},expression:{value:expression},gaze:{value:gaze},chestFromHead:{value:chestFromHead}});
    s.vertexShader=s.vertexShader
      .replace('#include <common>','#include <common>\n'+CLOTH_VERTEX.pars+'\n'+SKIN_VERTEX.pars+
        '\nuniform mat4 chestFromHead; attribute float aFig; attribute vec3 aSkin; uniform vec2 expression; uniform vec3 gaze;')
      .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
        // P-17's neck is weighted between torso and head. Bring
        // the torso into skull coordinates using the G-1 bind pose.
        int code=int(aSkin.x+.5);
        float low=code==${skinCode(1,2)}?1.-aSkin.y:0.;
        if((code&15)==1 && code!=${skinCode(1,2)})low=1.;
        // The beard is as low as the throat but turns with the jaw.
        // Only neck skin should stretch back towards the coat.
        if(abs(aStuff.x-1.)<.5)low=0.;
        objectNormal=mix(objectNormal,mat3(chestFromHead)*objectNormal,low);
        vec3 arc=vec3(0.);
        if(aStuff.x>8.5 && color.r<.3){
          vec3 pole=normalize(vec3(gaze.xy,-1.));
          vec3 spin=vec3(pole.y,-pole.x,0.);
          arc=cross(spin,normal);
          arc+=cross(spin,arc)/(1.-pole.z);
          objectNormal+=arc;
        }`)
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ${CLOTH_VERTEX.main}
        ${SKIN_VERTEX.main}
        // Leave the base of the shared neck inside the stock when the
        // head rises. The crown, features and facial weights stay intact.
        transformed.y-=.042*low*(1.-smoothstep(1.42,1.515,transformed.y));
        transformed=mix(transformed,(chestFromHead*vec4(transformed,1.)).xyz,low);
        int kind=code>>8;
        if(kind==${KIND.lid}){
          transformed+=arc*gaze.z;
          transformed.y=mix(transformed.y,aSkin.z-.0045,expression.x*.94);
          transformed.z+=.0035*expression.x;
        }
        if(kind==${KIND.lip}){
          transformed.y-=${LIP_DROP}*expression.y*aSkin.y;
          transformed.z+=expression.y*aSkin.z;
        }`);
    s.fragmentShader=s.fragmentShader
      .replace('#include <common>','#include <common>\n'+clothPars(true)+'\n'+SKIN_FRAGMENT.pars+'\nuniform float outsideAge;')
      .replace('#include <color_fragment>','#include <color_fragment>\n'+clothColor(true,9)+'\nif(diffuseColor.a<.49)discard;\n'+SKIN_FRAGMENT.color+`
        // Cold on the cheekbones, short whiskers below the mouth. Bind
        // this wash to the common skin coordinates so it follows the head.
        if(outsideAge>.01 && skW>.01){
          vec2 cheek=vec2(abs(vRest.x),vRest.y-1.585);
          float weight=skW*smoothstep(.028,.084,-vRest.z);
          vec2 dx=(cheek-vec2(.042,-.031))*vec2(28.,38.);
          float red=exp(-dot(dx,dx))+.58*exp(-dot(cheek*vec2(93.,32.),cheek*vec2(93.,32.)));
          float creases=textureGrad(uSkinTone,vSkinUv,skDx,skDy).a;
          float line=max(0.,.5-creases)*.791;
          vec2 a=cheek-vec2(.046,.001);
          float crow=smoothstep(-.008,.009,a.x)*(1.-smoothstep(.016,.033,length(a)));
          float arc=sin(936.*a.y+28.*atan(2.*a.y,a.x+.023)+6.*sin(73.*a.x));
          float crease=crow*pow(max(0.,arc),6.)*(1.-smoothstep(.001,.005,length(skDx)*.05));
          float chin=smoothstep(.042,.071,-cheek.y+cheek.x*.37)*(1.-smoothstep(.094,.122,-cheek.y));
          vec2 grain=textureGrad(uSkinBump,vSkinUv*1.37,skDx,skDy).xy-.5;
          float stubble=chin*(.19+min(.4,3.3*length(grain)));
          diffuseColor.rgb*=mix(vec3(1.),vec3(.966,.91,.838)+red*vec3(.11,-.082,-.058)
            -stubble*vec3(.96,.77,.523)-min(.43,line+.31*crease)*outsideAge,weight);
        }
        if(outsideAge>.01&&vCloth.x>.5&&vCloth.x<1.5)diffuseColor.rgb*=vec3(.76,.67,.62);
        `)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n'+CLOTH_ROUGH+'\n'+SKIN_FRAGMENT.rough)
      .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n'+CLOTH_METAL)
      .replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
        // At the narrow inside fold, P-17 supplies the outward skin
        // normal on both sides. Three inverts it for a two-sided cloth.
        if(vCloth.x<.5 && !gl_FrontFacing && vRest.y<1.53 && vRest.y>1.4){
          normal=-normal;
          diffuseColor.rgb*=1.56;
        }`)
      .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+clothNormal(true)+'\n'+SKIN_FRAGMENT.normal.replace('skG * 3.5','skG * (3.5+outsideAge*2.1)').replace('uSkinK.y * skW','uSkinK.y * (1.+.31*outsideAge) * skW'))
      .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n'+CLOTH_EDGE)
      .replace('#include <opaque_fragment>',`
        vec3 nw=inverseTransformDirection(normal,viewMatrix);
        float bounce=.34+.62*max(0.,nw.y)+.27*max(0.,dot(nw,vec3(-.47,.31,-.82)));
        outgoingLight += diffuseColor.rgb * vec3(.168,.164,.166)*bounce;
        if(vCloth.x>8.5){
          vec3 glint=normalize(normalize(vViewPosition)+vec3(-.33,.46,1.));
          outgoingLight+=vec3(2.85,2.46,1.91)*pow(max(dot(normal,glint),0.),118.);
        }
        #include <opaque_fragment>`);
  };
  return mat;
}

// Seat the lower neck in a folded strip of linen. The strip follows the
// chest, so turning one's head never turns the shirt with it.
function stock(chest:T.Bone, inverse:T.Matrix4, i:number) {
  // The courier has a separate piece of red piping at 1.48 m, carried
  // directly by the chest. Tuck it into the seam of this lower neckline.
  for(const child of chest.children){
    if(!(child instanceof T.Mesh)||!child.geometry.attributes.kind)continue;
    const p=child.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      if(y>1.46)p.setXYZ(j,x*.7,y-.087,z*.665);
      else if(y>1.416&&Math.abs(x)>.08)p.setXYZ(j,x,y-.028,z*.84);
    }
    p.needsUpdate=true;
  }
  const b=new Batch();
  const colour=[0x76624e,0x324362,0xb89b74,0x596038,0x675745,0x503c2d][i];
  const strip=new T.PlaneGeometry(1,1,72,12), edge:Point[]=[];
  const pos=strip.attributes.position;
  for(let k=0;k<=12;k++)for(let j=0;j<=72;j++){
    const a=j*Math.PI/36, h=k/12;
    const around=.116-.056*Math.pow(h,.747)+.002*Math.sin(a*3+h*4)+.0025*Math.sin(12*h+2*a);
    const y=1.38+h*(i===2?.082:.096)+.005*Math.sin(a*2+1.3*h)+.006*Math.cos(a+1)-.013*Math.cos(a);
    const point:Point=[around*Math.sin(a),y,.018+around*1.05*Math.cos(a)];
    pos.setXYZ(73*k+j,...point);
    if(k===12&&j<72)edge.push(point);
  }
  strip.computeVertexNormals();
  b.add(strip,colour);
  b.line(edge,.0017,i===0?0x9e8863:colour,72,true);
  const sweater=b.finish(chest,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.95}),false);
  sweater.matrixAutoUpdate=false;
  sweater.matrix.copy(inverse);
}

export function portraits(root:T.Group) {
  const cast=roles.map((role,i)=>{
    const man=root.getObjectByName(role.id)!;
    const skin=man.getObjectByName('Face') as T.SkinnedMesh;
    const bone=man.getObjectByName('skull') as T.Bone;
    const bind=skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(bone)];
    // In the courier's combined Face + Hands draw, the hands are panel 1.
    // Pull the G-1 uniform collar down onto the shoulders, below the
    // shared neck. Keep the brass and seams out of the throat on a turn.
    const coat=man.getObjectByName('Coat') as T.SkinnedMesh;
    if(i>=2)coat.geometry=coat.geometry.clone();
    const p=coat.geometry.attributes.position;
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      if(y>1.383&&Math.abs(x)<.15){
        const k=T.MathUtils.smoothstep(y,1.383,1.457);
        p.setXYZ(j,x*(1-.18*k),1.383+(y-1.383)*.33,z*(1-.16*k));
      }else if(i>=2&&y>.839&&y<1.407&&Math.abs(x)>.166){
        const axis=Math.sign(x)*.212, k=.21*T.MathUtils.smoothstep(Math.abs(x),.166,.21);
        p.setXYZ(j,x-(x-axis)*k,y,z*(1-k));
      }
    }
    // Reduce cloth thickness about each sleeve seam. Pull the shoulder
    // seam down towards its outer end without changing the joint centres.
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j);
      const sleeve=T.MathUtils.smoothstep(Math.abs(x),.14,.208)*T.MathUtils.smoothstep(y,.794,.956);
      const cap=T.MathUtils.smoothstep(y,1.18,1.409);
      const centre=Math.sign(x)*(.226-.025*cap);
      const pinch=(i<2?.187:.11)*sleeve;
      p.setXYZ(j,x-(x-centre)*pinch,y-.034*cap*sleeve,z-(z-.004)*pinch);
    }
    coat.geometry.computeVertexNormals();
    const hands=skin.geometry.clone(), panel=hands.getAttribute('panel'), idx=hands.index!;
    let start=0;
    while(start<idx.count&&!panel.getX(idx.getX(start)))start+=3;
    hands.setDrawRange(start,idx.count-start);
    skin.geometry=hands;
    for(const part of bone.children)if(part instanceof T.Mesh)part.visible=false;
    const {g,fig}=headGeometry(role,i);
    if(i===1){whiskers(g);chin(bone,bind);}
    const expression=new T.Vector2();
    const eyes=gazeOf(g);
    const chestFromHead=new T.Matrix4();
    const mesh=new T.Mesh(g,surface(expression,eyes.gaze,chestFromHead,i));
    // The shared figure looks down -Z. G-1 looks down +Z. Set the rigid
    // bind transform once and let the actual neck carry it on every step.
    const size=i===3?1.125:1.089;
    mesh.matrixAutoUpdate=false;
    mesh.matrix.makeRotationY(Math.PI);
    mesh.matrix.scale(new T.Vector3(size/role.width,size,size));
    mesh.matrix.setPosition(0,1.587+(i<2?.047:.024)-1.585*size,.033);
    mesh.matrix.premultiply(bind);
    mesh.name='P-17 '+role.id;
    bone.add(mesh);
    const chest=man.getObjectByName('chest') as T.Bone;
    const shirt=skin.skeleton.boneInverses[skin.skeleton.bones.indexOf(chest)];
    const base=shirt.clone().multiply(bind.clone().invert()).multiply(mesh.matrix);
    stock(chest,shirt,i);
    if(i===2&&role.hat!=='kerchief'){
      // Pin only the top locks underneath the linen. Leave her brow free.
      const {position:p,aStuff}=g.attributes;
      for(let j=0;j<p.count;j++){
        if(aStuff.getX(j)!==1||p.getY(j)<1.622)continue;
        const tuck=T.MathUtils.smoothstep(p.getY(j),1.623,1.649);
        p.setXYZ(j,p.getX(j)*(1-.09*tuck),p.getY(j)-.008*tuck,p.getZ(j)*(1-.14*tuck));
      }
      linen(bone,bind);
    }
    if(i===2&&role.hat==='kerchief'){
      // Under-chin tie and rolled selvedges, following the head. The
      // tucked ends of the common scarf would otherwise hide in the bib.
      const knot=new Batch();
      knot.oval([.016,1.464,.143],[.032,.015,.023],0x9d794f);
      for(const s of [-1,1]){
        for(let fold=0;fold<3;fold++){
          const dx=.008*fold;
          const path:Point[]=[[s*(.081+dx),1.578,.072],[s*(.071+dx),1.519,.112],
            [s*(.04+dx),1.482,.128],[.016,1.464,.149],[.02+s*(.021+dx),1.429,.156],
            [.04+s*(.039+dx),1.391+.018*s+.004*fold,.153]];
          knot.line(path,fold?.007:.009,fold===1?0x967851:0xc2a57c,22);
        }
      }
      // The edge is rolled toward the forehead. A few ends of hair
      // escape the fold by the left ear, inside the actual scarf.
      for(let j=0;j<5;j++){
        const points:Point[]=[];
        for(let k=-18;k<=18;k++){
          const a=k/18;
          points.push([.084*a,1.669-.057*a*a+.002*j+.0038*Math.sin(a*6+j*.36),
            .139-.049*a*a-.002*j+.0043*Math.cos(11*a)]);
        }
        knot.line(points,j===0?.004:.0027,[0x824a32,0xb47649,0xebbd7a,0xb67d4e,0xa25634][j],42);
      }
      for(let j=0;j<29;j++){
        const k=j/29;
        knot.line([[-.029-.026*k,1.666,.132],[-.052-.011*k,1.645-.012*k,.127],
          [-.061-.006*k,1.627-.016*k,.119],[-.065-.009*k,1.606-.024*k,.112+.004*Math.cos(j)],
          [-.069-.01*k,1.588-.035*k,.103+.005*Math.sin(.56*j)]],.00063,j%3?0x633f28:0x93664b,12);
      }
      for(const side of [-1,1]){
        const wing=new T.PlaneGeometry(1,1,16,17),w=wing.attributes.position;
        for(let j=0;j<=17;j++)for(let k=0;k<=16;k++){
          const a=k/16-.5,f=j/17;
          const x=.016+side*(.079*f+.044*a*(.61+f));
          w.setXYZ(j*17+k,x,1.474-f*(.103+.024*side+.026*a),.146+.038*f+.011*Math.cos(a*14+f*4));
        }
        wing.computeVertexNormals();knot.add(wing,0xbd8651);
      }
      // A small offset lets the knot lie on the chemise when she bends.
      const bow=knot.finish(bone,undefined,false);
      bow.material.side=T.DoubleSide;bow.matrixAutoUpdate=false;
      bow.matrix.copy(bind);
      bow.matrix.multiply(new T.Matrix4().makeTranslation(0,.017,.008));
    }
    if(role.scale)man.scale.setScalar(role.scale);
    man.scale.x*=role.width;
    return {expression,fig,eyes,mesh,man,chest,base,chestFromHead};
  });
  return (clock:number,speaking:string,outside:boolean)=>{
    cast.forEach(({expression,fig,eyes,mesh,man,chest,base,chestFromHead},i)=>{
      if(!outside&&i!==0&&i!==2&&i!==5)return;
      // This rigid attachment has matrixAutoUpdate off. Synchronise it
      // to the current skull before testing eye and neck directions.
      mesh.updateWorldMatrix(true,false,true);
      eyes.aim(mesh,man.userData.gaze);
      chestFromHead.copy(mesh.matrixWorld).invert().multiply(chest.matrixWorld).multiply(base);
      const dt=(clock+i*1.43+(i===1?.41:0))%(3.45+i*.32);
      const shut=1-T.MathUtils.smoothstep(Math.abs(dt-.47),.017,.103);
      expression.set(shut,speaking===fig.id?mouthAt(fig,clock,null,i):0);
    });
  };
}
