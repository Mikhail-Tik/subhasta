import * as T from 'three';
import { Batch, type Point } from './work';

// Cut a single textile between two selvedges. All dimensions are in
// the bind coordinates of G-1. No extra head or change of skeleton.
function panel(b:Batch, rows:number,cols:number,at:(u:number,v:number)=>Point,c:number) {
  const g=new T.PlaneGeometry(1,1,cols,rows),p=g.attributes.position;
  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)
    p.setXYZ(j*(cols+1)+i,...at(i/cols,j/rows));
  g.computeVertexNormals();
  b.add(g,c);
}

function pin(b:Batch,bone:T.Object3D,bind:T.Matrix4){
  const o=b.finish(bone,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.97}),false);
  o.matrixAutoUpdate=false;
  o.matrix.copy(bind);
  return o;
}

export function nape(man:T.Object3D){
  const face=man.getObjectByName('Face') as T.SkinnedMesh<T.BufferGeometry,T.MeshStandardMaterial>;
  const mat=face.material, base=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>'torzhok-visor';
  mat.onBeforeCompile=function(s,r){
    base.call(this,s,r);
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      // Only the rear of the neck and the ears, in the shade of the cap.
      float fall=1.-smoothstep(.059,.125,vRest.z);
      vec3 clothShadow=outgoingLight/(1.+2.95*max(outgoingLight.r,outgoingLight.g));
      outgoingLight=mix(outgoingLight,clothShadow*vec3(.81,.89,.94)*(.55+.45*smoothstep(1.48,1.555,vRest.y)),fall);
      #include <opaque_fragment>`);
  };
  const bone=man.getObjectByName('skull')!,b=new Batch();
  const at=(u:number,v:number):Point=>{
    const a=(u-.5)*3.14+.263*v+.033*Math.sin(13*u+5*v);
    const p=17*a+2.4*v+.51*Math.sin(8*a-4*v);
    const w=Math.cos(a),f=.0036*Math.sin(p)+.002*Math.sin(2.25*p+v);
    const cut=.009*w+.006*Math.sin(4*a-1.2)+.003*Math.cos(13*a);
    return [(.081+.007*Math.sin(v*3)-.011*v*v+f)*Math.sin(a),1.692-v*(.099+cut),
      .053-(.112+.015*Math.sin(v*2.7)-.006*v*v+f)*w];
  };
  panel(b,18,88,at,0x291e18);
  for(let j=1;j<88;j++){
    const u=j/88;
    b.line([0,.28,.62,.83,.992+.044*Math.sin(j*3)].map(v=>at(u,v)),.00086,
      [0x31221c,0x211614,0x3e2c20,0x473326,0x281d14][j%5],7);
  }
  pin(b,bone,face.skeleton.boneInverses[face.skeleton.bones.indexOf(bone as T.Bone)]);
}

// Each section runs over the crown, past the temple and down to the
// underside of the chin. The rear of the scarf falls over the hair bun.
export function linen(bone:T.Object3D,bind:T.Matrix4) {
  const b=new Batch(),knot=.016;
  const cuts=[
    [[0,1.685,.122],[.044,1.675,.122],[.075,1.642,.095],[.082,1.6,.084],[.068,1.545,.102],[.044,1.509,.128],[0,1.491,.147]],
    [[0,1.715,.095],[.053,1.699,.092],[.085,1.658,.076],[.092,1.591,.061],[.078,1.536,.082],[.049,1.494,.116],[0,1.483,.138]],
    [[0,1.733,.041],[.06,1.71,.042],[.087,1.666,.028],[.092,1.59,.019],[.078,1.524,.048],[.044,1.479,.096],[0,1.474,.132]],
    [[0,1.727,-.016],[.06,1.705,-.02],[.088,1.656,-.025],[.088,1.582,-.026],[.074,1.51,.006],[.042,1.466,.051],[0,1.454,.085]],
    [[0,1.683,-.082],[.05,1.677,-.077],[.078,1.637,-.069],[.077,1.578,-.069],[.064,1.511,-.053],[.038,1.461,-.044],[0,1.422,-.032]],
    [[0,1.646,-.126],[.036,1.64,-.119],[.048,1.613,-.114],[.047,1.558,-.107],[.039,1.499,-.089],[.026,1.45,-.073],[0,1.396,-.068]],
    [[0,1.64,-.129],[0,1.621,-.131],[0,1.604,-.131],[0,1.552,-.114],[0,1.49,-.098],[0,1.438,-.09],[0,1.399,-.074]]
  ].map(section=>new T.CatmullRomCurve3(section.map(p=>new T.Vector3(...p))));
  const warp=Array.from({length:65},(_,j)=>new T.CatmullRomCurve3(cuts.map(c=>c.getPoint(j/64))));
  for(const sign of [-1,1]){
    const at=(u:number,v:number):Point=>{
      const {x,y,z}=warp[Math.round(v*64)].getPoint(u);
      const phase=27*u+3.47*v+sign*.49+Math.sin(8*v+.42*sign);
      const f=(.0054*Math.cos(phase)+.0013*Math.sin(2.2*phase))*(.32+v)*Math.sin(Math.PI*v);
      const turn=T.MathUtils.smoothstep(v,.66,1);
      const hem=1-T.MathUtils.smoothstep(u,0,.52);
      const crease=.0051*Math.sin(22*u+7*v+sign)*Math.sin(Math.PI*v);
      const crown=1-T.MathUtils.smoothstep(v,.23,.54);
      return [sign*(x+f+crease-.011*Math.sin(Math.PI*v)*turn*hem)+knot*turn*(1-u),
        y+f*.64+.003*Math.sin(v*8+u*3)+.006*crown*hem+.006*sign*Math.sin(v*5)*hem-.005*Math.sin(u*17)*crown,
        z+(f+crease)*(.6+turn)+hem*(.014*crown+.006)-turn*.009];
    };
    panel(b,64,46,at,0xc3a779);
    for(const [u,r,c] of [[0,.0015,0xecd5a4],[.035,.001,0x854334],[.052,.00082,0x984c36]]){
      b.line(warp.map((_,j)=>at(u,j/64)),r,c,56);
    }
    const end=(u:number,v:number):Point=>{
      const w=u-.5,h=.022+.046*v,d=.005*Math.cos(12*w+3*v+sign);
      return [knot+sign*(.053*v+.019*Math.sin(v*3))+h*w,1.486-v*(.112+.031*sign+.04*w),
        .152+.034*v+d+.012*Math.sin(v*4.2+sign)*v];
    };
    panel(b,23,22,end,sign>0?0xb89969:0xc5a575);
    for(const v of [.91,.95])b.line(Array.from({length:18},(_,j)=>end(j/17,v)),.0011,0x934831,17);
  }
  b.oval([knot,1.484,.147],[.021,.015,.017],0xb48b5e,[.1,.6,-.4]);
  b.oval([knot+.005,1.484,.152],[.011,.016,.014],0xd4b685,[.25,0,-.64]);
  pin(b,bone,bind);
}

// Work on the driver's own hair vertices only. P-17's cheek and lips
// stay in their original positions. Scatter the ends along the jaw.
export function whiskers(g:T.BufferGeometry) {
  const {position:p,color:c,aStuff:a}=g.attributes;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    if(a.getX(i)!==1||z>-.008||y>1.578)continue;
    const curl=.5*Math.sin(426*x+77*y)+.5*Math.cos(237*x-43*y);
    const base=1-T.MathUtils.smoothstep(y,1.438,1.508);
    const side=T.MathUtils.smoothstep(Math.abs(x),.023,.061);
    const tip=Math.max(0,1.495-y);
    const fall=tip*(.84-.428*side);
    const shadow=.54+.19*curl+.08*side;
    p.setXYZ(i,x*(1+.16*base),y+fall+.0037*curl*base+.011*side,z+.017*base+.002*curl);
    c.setXYZ(i,c.getX(i)*shadow,c.getY(i)*shadow*.85,c.getZ(i)*shadow*.81);
  }
}

// A few locks combed down from the edge of the cheek. The beard proper
// is still P-17. Match the map of the jaw in the driver's skull frame.
export function chin(bone:T.Object3D,bind:T.Matrix4){
  const b=new Batch();
  panel(b,11,48,(u,v)=>{
    const a=(u-.5)*2.51,c=Math.cos(a),x=.074*Math.sin(a);
    return [x*(1-.147*v),1.604-.055*c-(.018+.022*c)*v+.0015*Math.sin(62*u+v),
      .069+.087*c-.014*v*v+.0024*Math.sin(74*u+v)];
  },0x49321e);
  for(let j=0;j<159;j++){
    const a=(j/158-.5)*2.83,c=Math.cos(a),x=.077*Math.sin(a);
    const z=.069+.089*c+.002*Math.sin(5*j);
    const y=1.61-.058*c+.003*Math.cos(2.9*j);
    const h=.025+.018*c+.005*Math.sin(19*j);
    b.line([[x,y,z-.003],[x*1.035,y-.014,z+.004],[x*.91+.003,y-.68*h,z+.007],
      [x*.86+.005*Math.sin(j),y-h,z-.009+.003*Math.sin(3*j)]],.00084+.00029*Math.sin(j*3.5),
      [0x614632,0x714e35,0x543923,0x815637,0x60412a][j%5],5);
  }
  pin(b,bone,bind);
}
