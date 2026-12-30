import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {buildPeople} from '../field3d/room/people';
import {box,disc,enamel,group,part,ring,cable,painted,tau,randomSequence,type XYZ} from '../gagarin-1961/workshop';
import {wave} from './route';
import type {Eye} from './freedom';

// Single vertex-coloured draw per rigid, independently movable assembly.
// Millimetres, +y up. The unused areas of the sphere follow the fitted liner.
export function packed(root:T.Group,roughness=.7,metalness=.17) {
  const pieces:T.BufferGeometry[]=[];
  root.updateMatrixWorld(true);
  root.traverse(m=>{
    if(!(m instanceof T.Mesh))return;
    const src=m.geometry as T.BufferGeometry;
    const g=src.index?src.toNonIndexed():src.clone();
    g.applyMatrix4(m.matrixWorld);
    for(const k of Object.keys(g.attributes))if(k!=='normal'&&k!=='position')g.deleteAttribute(k);
    if(!g.hasAttribute('normal'))g.computeVertexNormals();
    const a=new Float32Array(g.attributes.position.count*3);
    for(let i=0;i<a.length;i+=3)m.material.color.toArray(a,i);
    g.setAttribute('color',new T.BufferAttribute(a,3));
    pieces.push(g);
  });
  const mat=new T.MeshStandardMaterial({vertexColors:true,roughness,metalness,side:T.DoubleSide});
  const mesh=new T.Mesh(mergeGeometries(pieces),mat);
  return mesh;
}
const ivory=enamel(0xddd4ae),blue=enamel(0x40555d),steel=enamel(0x96a6a4),ink=enamel(0x171e20),
  ochre=enamel(0xb69a5e),leather=enamel(0x5e4432),olive=enamel(0x63614a),red=enamel(0xa8341a);
export function oval(root:T.Object3D,mat:T.Material,at:XYZ,scale:XYZ){
  const mesh=part(root,mat,new T.SphereGeometry(1,32,20),...at);
  mesh.scale.set(...scale);return mesh;
}
function commonHead(){
  const people=buildPeople([{id:'sk1-rest',space:'seat',note:{text:'Образец из набора проекта',evidence:'reconstruction',basis:'Общее лицо',provenance:[]},dress:'suit-1917',pose:'sit',height:1.7,years:27,at:[0,0],turn:0,wears:{hat:'bare',kit:'off'}}],{year:1961})!;
  const source=people.mesh.geometry;
  const bone=source.getAttribute('aBone'),p=source.getAttribute('position'),color=source.getAttribute('color');
  const v=[],rgb=[],norm=[],indices=[],normal=source.getAttribute('normal');
  const ids=new Map<number,number>();
  for(let i=0;i<(source.index?.count??p.count);i++){
    const j=source.index?.getX(i)??i;
    if(bone.getX(j)!==1)continue;
    if(!ids.has(j)){
      ids.set(j,v.length/3);
      v.push(p.getX(j)*1000,(p.getY(j)-1.585)*1000,p.getZ(j)*1000-14);
      rgb.push(color.getX(j),color.getY(j),color.getZ(j));
      norm.push(normal.getX(j),normal.getY(j),normal.getZ(j));
    }
    indices.push(ids.get(j)!);
  }
  people.dispose();
  const geo=new T.BufferGeometry().setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
  const head=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}));
  head.name='Общая голова · без портретного сходства';
  return head;
}

export function mannequin(){
  const root=new T.Group(),coat=new T.Group(),straps=new T.Group(),helmet=new T.Group();
  const forearm=new T.Group(),mitt=new T.Group(),tips=new T.Group();
  const orange=enamel(0xf16620),crease=enamel(0xa5350b),thread=enamel(0xf78537),white=enamel(0xf2eee1);
  oval(coat,orange,[0,-401,37],[202,291,165]);
  oval(coat,orange,[0,-596,-50],[185,131,167]);
  const hose:XYZ[]=[[145,-111,22],[230,-174,-8],[193,-329,-80],[224,-448,-74],[332,-304,32],[338,-253,192]];
  cable(coat,ink,21,hose);
  const line=new T.CatmullRomCurve3(hose.map(v=>new T.Vector3(...v)));
  for(let i=0;i<66;i++){
    const t=i/66, k=line.getPointAt(t);
    const band=disc(coat,blue,k.x,k.y,k.z,22.6,5,16);
    band.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),line.getTangentAt(t));
  }
  for(const k of [-1,1]){
    oval(coat,orange,[k*194,-291,14],[91,186,90]).rotation.z=k*.18;
    oval(k>0?forearm:coat,orange,[k*235,-407,-152],[73,72,201]).rotation.x=.16;
    oval(k>0?mitt:coat,ivory,[k*225,-365,-384],[58,41,83]).rotation.x=.21;
    for(let i=0;i<4;i++){
      oval(k>0?tips:coat,ivory,[k*(192+21*i),-353,-444],[13-i*.6,17,46-i*2]).rotation.x=-.51;
    }
    oval(k>0?mitt:coat,ivory,[k*177,-373,-401],[17,16,51]).rotation.y=k*.63;
    oval(coat,orange,[k*92,-577,-243],[113,133,231]).rotation.x=.12;
    oval(coat,orange,[k*101,-717,-456],[97,214,99]).rotation.x=.27;
    oval(coat,ink,[k*104,-884,-585],[95,83,151]);
    for(let i=0;i<11;i++){
      const a=ring(k>0?forearm:coat,i%4===0?crease:i%2?orange:thread,k*234,-418+i*4,-92-i*19,69+Math.sin(i*57)*3,3+i%3);
      a.rotation.set(.13+.095*Math.cos(i*4),.08*k,.12*i);
    }
    for(let i=0;i<6;i++){
      const a=ring(coat,i%2?orange:thread,k*92,-591+i*2,-179-34*i,103+Math.sin(i*6.3)*4,5);
      a.rotation.x=.12+.12*Math.cos(i*6);a.scale.y=1.18;
    }
    for(const [j,mat] of [ink,steel,blue,ink].entries()){
      disc(k>0?forearm:straps,mat,k*229,-378,-278-j*13,67,12).rotation.x=.21;
    }
    const belt:XYZ[]=[[k*138,-172,107],[k*157,-169,-42],[k*123,-265,-105],[k*51,-440,-136],[k*13,-512,-159]];
    const curve=new T.CatmullRomCurve3(belt.map(x=>new T.Vector3(...x)));
    for(let i=0;i<24;i++){
      const u=curve.getPoint(i/24),v=curve.getPoint((i+1)/24),t=v.clone().sub(u);
      const mid=u.lerp(v,.5);
      const b=box(straps,olive,mid.x,mid.y,mid.z,48,t.length()+2,10);
      b.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),t.normalize());
    }
    for(const n of [-1,1])cable(straps,leather,3.2,belt.map(([x,y,z])=>[x+n*19,y,z-5]));
    const buckle=group(straps,k*112,-300,-124);buckle.rotation.z=-k*.4;
    box(buckle,steel,0,0,0,69,40,12,3);box(buckle,ink,0,0,-7,52,22,5);box(buckle,olive,0,0,-11,51,13,6);
    cable(straps,leather,18,[[0,-516,-153],[k*129,-539,-164],[k*199,-578,-98],[k*250,-546,40]]);
  }
  // Cuff mirror in the fixed scale model. The seated eye uses the
  // separately raised, reflective glove.
  const wrist=group(straps,-252,-323,-298);
  wrist.rotation.set(-1.15,.34,-.09);
  disc(wrist,steel,0,0,0,28,7,32).scale.x=.81;
  disc(wrist,blue,0,0,4,25,1,32).scale.x=.81;
  ring(wrist,ochre,0,0,6,27,2).scale.x=.81;
  for(const k of [-1,1]){
    for(let j=0;j<4;j++){
      const x=k*(192+j*21);
      cable(k>0?tips:coat,ochre,.74,[[x,-332,-429],[x,-343,-452],[x,-365,-477+j*2]]);
    }
    for(const n of [-1,0,1]){
      const x=k*(224+18*n);
      cable(k>0?mitt:coat,ochre,1.18,[[x,-335,-338],[x,-329+3*Math.abs(n),-381],[x,-325+4*Math.abs(n),-419]]);
    }
  }
  for(const [j,m] of [ink,steel,blue,steel].entries()){
    disc(straps,m,0,-516,-178-j*4,49-j*6,6,36);
    disc(straps,m,0,-139-j*12,9,157-j*3,13,56).rotation.x=Math.PI/2;
  }
  box(straps,ochre,0,-519,-205,56,13,8,2);
  // Open-faced pressure shell: the visor reflects light while leaving
  // the common face and its removable mount visible through the aperture.
  const dome=new T.SphereGeometry(1,64,40,0,tau,.855,Math.PI-.855);
  dome.rotateX(-Math.PI/2);
  const shell=part(helmet,white,dome,0,0,12);shell.scale.set(159,181,177);
  const lining=part(helmet,ink,dome.clone(),0,0,10);lining.scale.set(151,174,170);
  for(const [i,m] of [white,steel,ink,blue].entries()){
    ring(helmet,m,0,0,-101-i*3,126-6*i,5.8).scale.set(.95,1.065,1);
  }
  for(const side of [-1,1]){
    for(const [j,m] of [blue,white,steel,ivory].entries()){
      disc(helmet,m,side*(151+j*5),-5,-12,55-j*6,12).rotation.y=Math.PI/2;
    }
    for(let j=0;j<3;j++)box(helmet,blue,side*109,-28+j*26,-117,13,21,8,3);
    oval(helmet,ink,[side*90,-2,0],[16,91,72]);
    cable(helmet,blue,4,[[side*109,-51,-81],[side*80,-68,-112],[side*40,-73,-125]]);
    disc(helmet,ink,side*32,-72,-126,14,24,14).rotation.y=1.57;
  }
  for(const k of [-1,1]){
    cable(coat,crease,3.1,[[k*88,-166,-18],[k*122,-218,-76],[k*138,-359,-85],[k*149,-530,-97]]);
    for(let j=0;j<8;j++){
      const y=-193-j*21;
      const r=80*Math.sqrt(1-((y+291)/186)**2);
      const a=ring(coat,j%4===0?crease:thread,k*(180-.182*(y+200)),y,14,r,3+(j%4)*.62);
      a.rotation.set(1.42+.14*Math.cos(j*3),k*.035*j,k*.18);
      a.scale.set(1.18,1.13,1);
    }
    box(straps,leather,152*k,-390,-102,66,112,17,8).rotation.y=-k*.49;
    disc(straps,steel,k*149,-359,-114,7,7,12);
    for(const h of [21,0,-21])box(straps,ochre,k*147,-404+h,-115,30,3,2);
    for(let j=0;j<9;j++)disc(helmet,steel,k*109,-43+j*11,-117,3,6,8);
  }
  const fabric=packed(coat,.88,.01);
  const gp=fabric.geometry.getAttribute('position');
  const gc=fabric.geometry.getAttribute('color');
  for(let i=0;i<gp.count;i++){
    const x=gp.getX(i),y=gp.getY(i),z=gp.getZ(i);
    const ridge=Math.sin(y*.17+2*Math.sin(.043*x)+2*Math.cos(.021*z))*.047+Math.cos(z*.12+y*.08)*.04;
    const tone=.95+ridge-.18*Math.exp(-Math.abs(y+440)/41);
    gc.setXYZ(i,gc.getX(i)*tone,gc.getY(i)*tone,gc.getZ(i)*tone);
  }
  fabric.material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb *= .932 + .133*fract(sin(dot(floor(gl_FragCoord.xy),vec2(26.36,52.58)))*487.);');
  };
  // A pressure-suit demonstrator. No individual facial features or eye animation.
  const helmetMount=group(root);helmetMount.name='seal';
  fabric.name='bellows';
  root.add(fabric,packed(straps));
  const head=commonHead();head.material.color.setHex(0x383c43);
  helmetMount.add(head,packed(helmet,.34,.21));group(helmetMount).name='portrait-port';
  const elbow=group(root,235,-413,-105),wristJoint=group(elbow,-6,41,-207);
  const knuckle=group(wristJoint,-4,21,-107);
  elbow.name='elbow';wristJoint.name='wrist';knuckle.name='knuckle';
  const pivot=(g:T.Group,src:T.Group,x:number,y:number,z:number)=>{
    const mesh=packed(src);mesh.position.set(-x,-y,-z);g.add(mesh);
  };
  pivot(elbow,forearm,235,-413,-105);pivot(wristJoint,mitt,229,-372,-312);
  pivot(knuckle,tips,225,-351,-419);
  const letters=painted(512,128,c=>{
    c.fillStyle='#f6f3e8';c.fillRect(0,0,512,128);
    c.fillStyle='#a92619';c.font='bold 104px serif';c.textAlign='center';c.fillText('СССР',256,102);
  });
  box(helmetMount,enamel(0xffffff,0,.52,letters),0,141,-101,103,26,2,0).rotation.set(.67,Math.PI,0);
  const mask=new T.SphereGeometry(1,48,30,0,tau,0,.837);mask.rotateX(-Math.PI/2);
  const glass=new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec3 v,n;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);
        n=normalMatrix*normal;v=p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying vec3 v,n;
      void main(){
        vec3 N=normalize(n),V=normalize(v),r=reflect(V,N);
        float f=pow(1.-max(0.,dot(-V,N)),3.);
        float edge=r.y+.19*r.x;
        float port=smoothstep(.17,.38,r.x)*(1.-smoothstep(.54,.66,r.x))*smoothstep(.01,.21,r.y)*(1.-smoothstep(.24,.40,r.y));
        vec3 c=vec3(.004,.011,.018)+vec3(.09,.18,.27)*(f+.23*smoothstep(.02,.84,edge));
        c+=vec3(.42,.68,1.)*port*(.21+.69*f);
        c+=vec3(.87,.63,.39)*exp(-62.*abs(edge-.20))*.19*smoothstep(-.36,.4,-r.x);
        c+=vec3(.24,.48,.77)*exp(-36.*abs(edge+.07))*.24*smoothstep(-.4,.48,r.x);
        gl_FragColor=vec4(c,.91+.087*f);
        #include <colorspace_fragment>
      }`
  });
  part(helmetMount,glass,mask,0,0,6).scale.set(156,175,169);
  root.name='СК-1 · манекен для масштаба';
  return root;
}

// The same mechanical test cycle is visible in the section and mirror.
function joints(root:T.Object3D){
  const dome=root.getObjectByName('seal')!,bellows=root.getObjectByName('bellows')!;
  const elbow=root.getObjectByName('elbow')!,wrist=root.getObjectByName('wrist')!,tips=root.getObjectByName('knuckle')!;
  return (s:number)=>{
    const cycle=Math.sin(1.52*s+.23*Math.sin(.41*s)),lift=wave(s,356.5,359,361,364.1);
    bellows.scale.z=1+.023*cycle;
    dome.position.y=2.8*cycle;
    dome.rotation.set(.038*cycle-.132*wave(s,355.6,358,361,363),.12*Math.sin(.68*s)+.052*Math.sin(.93*s),-.024*cycle);
    elbow.rotation.set(.061*Math.sin(.73*s)+.39*lift,.175*lift,0);
    elbow.position.y=-413+5*cycle+46*wave(s,356.2,358.9,361,364.35);
    wrist.rotation.set(.057*cycle+.31*wave(s,356.85,359.2,361,363.9),.08*lift,.14*Math.cos(s*.54));
    tips.rotation.x=-.19-.53*wave(s,358.77,359.55,360.82,361.29)+.09*Math.sin(.89*s);
  };
}
export function room(){
  const root=new T.Group(),back=new T.Group(),fixed=new T.Group(),chair=new T.Group(),pilot=mannequin();
  const rng=randomSequence(484);
  box(chair,ink,0,-342,204,532,984,145,46);
  box(chair,leather,0,8,163,398,340,120,36);
  box(chair,olive,0,-680,-59,512,113,540,45);
  cable(chair,blue,19,[[73,-487,-445],[73,-508,-472],[268,-504,-466],[295,-495,-341]]);
  disc(chair,steel,73,-486,-446,26,26,24).rotation.x=1.28;
  box(chair,ink,295,-488,-353,78,49,101,14);
  for(const k of [-1,1]){
    box(chair,blue,k*245,-346,250,45,1064,99,12);
    box(chair,steel,k*250,-319,316,20,997,32,4);
    box(chair,leather,k*169,10,103,77,300,137,32);
    box(chair,blue,k*295,-508,-82,89,115,547,18);
    box(chair,ink,k*295,-446,-83,83,29,540,10);
    for(let n=0;n<13;n++){
      disc(chair,steel,k*249,111-n*71,302,12,34,8);
      disc(chair,ink,k*249,111-n*71,321,6,8,6);
    }
    cable(back,steel,21,[[k*346,580,580],[k*494,244,801],[k*412,-301,770],[k*268,-778,450]]);
    for(const [i,m] of [ivory,ink,blue,leather].entries()){
      cable(back,m,8+i,[[k*(93+i*26),-167,220],[k*(253+i*24),-230,459],[k*(360+i*23),-538,687],
        [k*(550+i*26),-462,681],[k*(778+i*26),-260,415],[k*926,-186,8]]);
    }
  }
  for(let j=0;j<12;j++){
    const t=tau*j/12;
    const ribs:XYZ[]=[];
    for(let k=0;k<=10;k++){
      const a=.46+.21*k;
      ribs.push([Math.sin(t)*1143*Math.sin(a),1143*Math.cos(a),Math.cos(t)*1143*Math.sin(a)]);
    }
    cable(back,olive,8,ribs);
  }
  for(const n of [-1,1]){
    const rail=group(back,n*446,513,804);
    rail.rotation.y=n*.47;rail.rotation.x=-.42;
    for(let i=0;i<4;i++)box(rail,i%2?steel:ink,0,i*12,0,250,9,37);
  }
  for(let j=0;j<3;j++){
    const base=group(back,85+192*j,-206,950-j*58);
    base.rotation.y=Math.PI+.22*j;
    box(base,olive,0,0,0,190,580,204,27);
    for(let i=0;i<12;i++)box(base,blue,0,141-i*20,107,135,6,12);
    for(const n of [-1,1]){
      box(base,ink,n*63,-176,109,49,101,18,5);
      for(let i=0;i<3;i++)disc(base,steel,n*63,-207+32*i,124,14,21,12);
    }
  }
  // Supply pockets, retaining tapes, the edge of a tube under each flap.
  const shelf=group(fixed,819,-176,-363);shelf.rotation.y=-1.16;
  box(shelf,blue,0,0,0,515,655,190,45);
  for(let j=0;j<4;j++)for(const k of [-1,1]){
    const pouch=group(shelf,k*117,-222+151*j,98);
    pouch.rotation.z=rng()*.07-.035;
    box(pouch,olive,0,0,7,216,142,56,16);
    for(let n=0;n<4;n++){
      const x=-79+n*51;
      disc(pouch,ivory,x,31,31,19,84,18).rotation.x=Math.PI/2;
      disc(pouch,ochre,x,65,31,17,6,18).rotation.x=Math.PI/2;
      disc(pouch,n%2?red:blue,x,77,31,11,17,12).rotation.x=Math.PI/2;
    }
    box(pouch,leather,0,-21,48,214,88,37,12);
    for(const n of [-1,1])box(pouch,ochre,89*n,-19,68,12,91,5);
    disc(pouch,steel,0,-24,72,11,9,10);
  }
  const radio=group(fixed,-898,-130,-344);radio.rotation.y=1.21;
  box(radio,blue,0,0,0,462,521,198,32);
  box(radio,olive,0,0,98,425,477,31,8);
  for(const n of [-1,1]){
    box(radio,steel,n*178,0,123,15,442,17);
    for(let i=0;i<14;i++)disc(radio,ink,n*178,202-i*31,137,6,10,8);
  }
  for(let j=0;j<14;j++)box(radio,ink,0,-182+j*10,117,243,6,15,2);
  for(const x of [-92,92]){
    disc(radio,ink,x,89,134,71,27);
    disc(radio,ivory,x,89,150,61,7);
    for(let j=0;j<33;j++){
      const a=(j-16)*.132;
      box(radio,j%4?ink:red,x+Math.sin(a)*52,89+Math.cos(a)*52,157,2,j%4?7:14,4).rotation.z=-a;
    }
    disc(radio,blue,x,89,168,42,36,24);
    box(radio,ivory,x-5,119,188,2,22,2);
    disc(radio,ink,x,-16,145,23,45,16);
  }
  // Tube crimps, fastening stitches, scale markings and screw slots.
  for(let j=0;j<4;j++)for(const k of [-1,1]){
    const x=k*117,y=-222+j*151;
    for(let i=0;i<4;i++){
      const roll=group(shelf,x-79+i*51,y,129);
      for(const h of [37,41,60])disc(roll,h===41?(j%2?red:blue):ochre,0,h,0,19.7,2,18).rotation.x=Math.PI/2;
    }
    for(const n of [-1,1])box(shelf,ochre,x,y-21+39*n,166,200,1.6,2);
    box(shelf,ink,x,y-24,176,11,2,3).rotation.z=.7*k+.2*j;
  }
  for(const x of [-92,92]){
    for(let n=0;n<36;n++){
      const a=n*tau/36;
      box(radio,ink,x+Math.sin(a)*41,89+Math.cos(a)*41,172,2,4,26).rotation.z=-a;
    }
    disc(radio,ink,x,89,186,30,3);
    disc(radio,steel,x,89,188,23,3);
    box(radio,ink,x,89,190,24,4,2).rotation.z=.72*x/92;
  }
  const backMesh=packed(back),chairMesh=packed(chair),gear=packed(fixed);
  root.add(backMesh,chairMesh,gear,pilot);
  // The mirror has its own virtual eye. Its contents are geometry in the
  // same coordinates as the cabin. No image of a person is loaded.
  const reflection=new T.Scene();
  const reflectedSuit=pilot.clone(),cycle=joints(pilot),echo=joints(reflectedSuit);
  reflection.add(reflectedSuit,chairMesh.clone(),backMesh.clone(),gear.clone());
  const lining=new T.MeshStandardMaterial({color:0x768880,side:T.BackSide});
  part(reflection,lining,new T.SphereGeometry(1172,40,24),0,0,0);
  const key=new T.DirectionalLight(0xffe6bd,2.5);
  key.position.set(-.54,.96,-.93);
  reflection.add(key,new T.HemisphereLight(0xe5f3ff,0xbd9173,1.33));
  const mirror=new T.WebGLRenderTarget(448,448,{samples:2});
  const reflected=new T.PerspectiveCamera(50,1,10,2400);
  const shader=new T.MeshBasicMaterial({color:0xf2f9ff,map:mirror.texture});
  // Cylinder cap UVs are a quarter-turn from screen up. Transpose
  // the cap and invert the horizontal coordinate in the specular view.
  mirror.texture.matrixAutoUpdate=false;
  mirror.texture.matrix.set(0,-1,1,-1,0,1,0,0,1);
  const pos=new T.Vector3(),normal=new T.Vector3(),incident=new T.Vector3();
  function draw(renderer:T.WebGLRenderer,camera:T.Camera,eye:Eye|undefined,glass:T.Mesh,s:number){
    const inside=!!eye?.free;
    root.visible=!!eye;
    pilot.visible=chairMesh.visible=inside;
    if(inside)cycle(s);
    if(!eye?.mirror)return;
    echo(s);
    glass.material=shader;
    glass.getWorldPosition(pos);
    normal.set(0,0,1).transformDirection(glass.matrixWorld);
    incident.copy(pos).sub(camera.position);
    reflected.position.copy(pos).sub(incident.reflect(normal));
    reflected.lookAt(pos);
    reflected.updateMatrixWorld();
    renderer.setRenderTarget(mirror);renderer.render(reflection,reflected);renderer.setRenderTarget(null);
  }
  return {root,pilot,draw,cycle};
}
