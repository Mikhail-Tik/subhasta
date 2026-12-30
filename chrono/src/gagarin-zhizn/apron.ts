import * as T from 'three';
import { buildPeople } from '../field3d/room/people';
import { rod, steel } from '../gagarin-1961/outdoors';
import { batch, box, cable, disc, group, painted, part, randomSequence, tau, type XYZ } from '../gagarin-1961/workshop';

// Generic service crew. Clothing, positions, duties and lorries are interpretive.
// Keep the same head pipeline, gaze, breathing and poses as the field scenes.
function shift(scene:T.Scene) {
  type Figure=Parameters<typeof buildPeople>[0][number];
  const jobs:[string,number,number,number,Figure['pose'],number,'bare'|'cap'|'peakcap'][]=[
    ['rail',-5.07,8.26,1.9,'stand',1.71,'bare'],
    ['lead',-6.91,8.91,2.55,'read',1.79,'peakcap'],
    ['valves',-3.11,9.46,.54,'work',1.68,'cap'],
    ['log',-1.44,11.38,1.03,'read',1.75,'peakcap'],
    ['pipe',3.95,6.35,2.43,'work',1.70,'bare'],
    ['pipe-two',4.76,6.54,-2.14,'stand',1.82,'cap'],
    ['cart',7.27,11.53,1.54,'work',1.73,'cap'],
    ['cable',1.91,16.7,-.28,'carry',1.71,'bare'],
    ['tyres',8.18,18.76,2.25,'stand',1.67,'peakcap'],
    ['pump',-4.82,18.8,.13,'work',1.75,'cap'],
  ];
  const crew=buildPeople(jobs.map(([id,x,z,turn,pose,height,hat],i)=>({
    id:'april-'+id,space:'deck',at:[x,z],turn,pose,height,years:27+(i*19)%25,dress:'tunic-1914',
    wears:{hat,kit:'off'},note:{text:'Работник стартовой команды',evidence:'reconstruction',basis:'Пилле, № 73, 74, 90. Состав и распределение работ условны.',provenance:[]},
  })),{scene:'tyuratam',year:1961})!;
  crew.fineNow();
  scene.add(crew.mesh);
  const spaces=new Set(['deck']);
  return (s:number,visible:boolean)=>{
    crew.mesh.visible=visible;
    if(visible)crew.update(s,'deck',spaces);
  };
}

export function apron(scene:T.Scene) {
  const crew=shift(scene),g=new T.Group(),random=randomSequence(462);
  const black=steel(0x262727,0),rim=steel(0x868570),paint=steel(0x555f48),brown=steel(0x695844),
    window=steel(0x2f474d,.8),cream=steel(0xcfc2a4),red=steel(0x873619),rust=steel(0x754d2b);
  // Weathered yellow grass and drainage berms beyond the apron. The
  // contour is a reconstruction. Keep the dry morning horizon uninterrupted.
  const dry=painted(768,768,c=>{
    c.fillStyle='#ad9a6f';c.fillRect(0,0,768,768);
    for(let k=1;k<64;k*=2)for(let j=0;j<146000/k;j++){
      c.fillStyle=random()>.53?'#f9e4a90d':'#3f361717';
      c.fillRect(random()*768,random()*768,k*1.8,Math.sqrt(k)*.79);
    }
  });
  dry.wrapS=dry.wrapT=T.RepeatWrapping;dry.repeat.set(9,9);
  const ground=new T.PlaneGeometry(425,425,136,136).rotateX(-Math.PI/2);
  const v=ground.getAttribute('position');
  for(let i=0;i<v.count;i++){
    const x=v.getX(i),z=v.getZ(i),d=Math.hypot(x,z);
    const rough=.91*Math.sin(.135*x+.057*z)+1.35*Math.cos(.074*z-.182*x)+.43*Math.sin(z*.344)+.43*random();
    v.setY(i,-.21+T.MathUtils.smoothstep(d,40,142)*(3.18+rough));
  }
  ground.computeVertexNormals();
  part(scene,new T.MeshStandardMaterial({map:dry,roughness:1}),ground,0,0,0);
  const umbra=new T.MeshBasicMaterial({map:painted(128,128,c=>{
    const gradient=c.createRadialGradient(64,64,6,64,64,64);
    gradient.addColorStop(0,'#130d08dc');gradient.addColorStop(.65,'#281d1099');gradient.addColorStop(1,'#281d1000');
    c.fillStyle=gradient;c.fillRect(0,0,128,128);
  }),transparent:true,depthWrite:false});
  const shadow=(parent:T.Group,x:number,z:number,w:number,h:number)=>{
    part(parent,umbra,new T.PlaneGeometry(w,h),x,.012,z).rotation.x=-Math.PI/2;
  };
  // Two different service bodies on a short post-war truck chassis.
  function lorry(x:number,z:number,yaw:number,cistern:boolean) {
    const c=group(g,x,.01,z);c.rotation.y=yaw;
    const coat=cistern?paint:brown;
    shadow(c,0,0,3.67,8.29);
    for(const k of [-1,1]){
      box(c,black,k*.47,.62,0,.14,.18,5.49);
      box(c,black,k*.91,.61,.93,.48,.08,1.41);
      box(c,coat,k*.87,1.07,1.88,.47,.14,1.46,.05);
      box(c,coat,k*.84,.91,1.26,.47,.34,.13);
      box(c,coat,k*.78,1.77,.43,.054,.7,.1);
      box(c,coat,k*.78,1.79,1.24,.055,.64,.08).rotation.x=.16;
      box(c,window,k*.776,1.76,.855,.046,.52,.76);
      box(c,rim,k*.806,1.4,.58,.03,.027,.152);
      box(c,window,k*.382,1.839,1.237,.749,.522,.03).rotation.x=.16;
      rod(c,black,[k*.81,1.54,1.08],[k*1.05,1.8,1.12],.014);
      disc(c,black,k*1.05,1.83,1.12,.091,.03);
      disc(c,black,k*.845,1.22,2.41,.15,.18);
      disc(c,cream,k*.845,1.22,2.508,.111,.024);
      disc(c,red,k*.912,1.01,-2.76,.069,.03);
      for(const axle of [-1.95,1.88]){
        shadow(c,k*.89,axle,1.12,1.58);
        const tire=group(c,k*.89,.467,axle);tire.rotation.y=k*Math.PI/2;
        disc(tire,black,0,0,0,.469,.302,28);
        disc(tire,coat,0,0,.158,.299,.027,24);
        disc(tire,rim,0,0,.184,.104,.139,8);
        for(let a=0;a<30;a++){
          const at=a*tau/30;
          box(tire,black,.449*Math.sin(at),.449*Math.cos(at),0,.055,.064,.297).rotation.z=-at;
        }
      }
    }
    box(c,coat,0,1.249,.852,1.62,.688,1.032,.054);
    box(c,coat,0,1.95,.41,1.54,.374,.075);
    box(c,coat,0,2.112,.84,1.67,.123,1.075,.061);
    box(c,coat,0,1.17,1.86,1.21,.729,1.46,.111);
    box(c,black,0,1.12,2.578,1.06,.66,.06);
    for(let j=-6;j<=6;j++)box(c,coat,j*.08,1.12,2.62,.027,.728,.04);
    box(c,black,0,.68,2.74,2.24,.196,.161);
    box(c,brown,0,.97,-1.25,2.24,.14,3.23);
    if(cistern) {
      disc(c,rim,0,1.68,-1.25,.706,3.14);
      for(const s of [-1,1])disc(c,paint,0,1.68,-1.25+s*.98,.728,.12);
      rod(c,black,[0,2.29,-1.32],[0,2.47,-1.32],.26,18);
    } else {
      for(let j=0;j<5;j++){
        for(const k of [-1,1])box(c,j%2?paint:coat,k*1.09,1.13+j*.127,-1.25,.07,.119,3.23);
        box(c,coat,0,1.13+j*.127,-2.81,2.26,.12,.068);
      }
      for(let j=0;j<4;j++)for(const k of [-1,1])box(c,black,k*1.13,1.36,.28-j,.05,.87,.076);
      for(let i=0;i<4;i++)box(c,i%2?paint:rim,(i%2-.5)*.91,1.48,-.35-Math.floor(i/2)*1.36,.87,.9,1.14);
    }
  }
  lorry(9.3,15.3,-2.68,true);lorry(-3.74,21.04,2.61,false);
  for(const [x,z] of [[7.53,11.65],[-4.85,18.16],[2.1,19],[12,11]]){
    shadow(g,x,z,1.83,1.47);
    box(g,paint,x,.34,z,1.04,.59,.64,.024);
    box(g,brown,x,.68,z,1.13,.081,.72);
    for(const k of [-1,1])box(g,black,x+k*.39,.347,z,.049,.73,.733);
    disc(g,black,x,.451,z+.323,.135,.056);
    disc(g,cream,x,.451,z+.355,.113,.028);
    rod(g,black,[x,.45,z+.377],[x+.067,.505,z+.377],.009);
  }
  for(const [i,s] of [1,-1].entries()){
    const path:XYZ[]=[];
    for(let n=0;n<19;n++){
      const u=n/18;
      path.push([s*(4.28+u*3.18+.58*Math.sin(u*9)),.043+u**27*.65,6.4+u*(i?12:5)]);
    }
    cable(g,black,.043,path);
    for(let j=0;j<4;j++){
      const curve:XYZ[]=[];
      for(let k=0;k<=18;k++){
        const a=k*tau/18;curve.push([s*6.1+.75*Math.cos(a),.044+j*.062,14.8+.805*Math.sin(a)]);
      }
      cable(g,j%3?black:rust,.038,curve);
    }
  }
  for(let j=0;j<7;j++){
    const x=10.4+j*4.4,z=37.1+j*2;
    rod(g,brown,[x,-.26,z],[x,2.9,z],.079);
    rod(g,black,[x,2.7,z],[x+4.4,2.7,z+2],.045);
    if(j%2===1)box(g,paint,x,1.17,z,.51,2.4,.58);
  }
  for(const s of [-1,1]){
    for(let i=0;i<3;i++){
      const x=s*(16+2.9*i),z=23.4+s*1.41*i;
      rod(g,paint,[x,.42,z],[x,.42,z+4.66],.41,18);
      for(const l of [1,3.57])rod(g,rim,[x,.42,z+l],[x,.42,z+l+.16],.428,18);
    }
    for(let i=0;i<5;i++)box(g,brown,s*(21+i*1.3),.394,22,.993,.78,.79);
  }
  // Rubber on concrete, dry patches of different ages. No painted tracks on the steppe.
  const tread=new T.MeshStandardMaterial({color:0x403b31,transparent:true,opacity:.25,depthWrite:false});
  for(let j=0;j<3;j++)for(let n=0;n<199;n++){
    const z=10.5+n*.116;
    for(const k of [-1,1]){
      if(random()<.28)continue;
      const u=n*.009-.54;
      const x=[6.55,-2.81,14.26][j]+.88*k+Math.sin(u)*2.7;
      box(g,tread,x,.009,z,.189,.002,.027+random()*.064).rotation.y=.084+k*.23+.1*Math.cos(u);
    }
  }
  batch(g);scene.add(g);
  const mist=new T.BufferGeometry(),particles=[];
  for(let j=0;j<212;j++)particles.push(random(),random()-.5,random());
  mist.setAttribute('position',new T.Float32BufferAttribute(particles,3));
  const tick={value:0};
  const vent=new T.Points(mist,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{tick},
    vertexShader:`uniform float tick;varying float alpha;
      void main(){
        float u=fract(position.x+tick*(.28+.09*position.z));
        vec3 p=vec3(-2.69,5.13,2.72)+vec3(-u*2.3,-.78*u+1.04*position.y*u,1.49*u*position.z);
        vec4 v=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*v;
        gl_PointSize=(130.+u*810.)/max(1.,-v.z);
        alpha=.096*smoothstep(0.,.14,u)*(1.-u)*(1.-u);
      }`,
    fragmentShader:`varying float alpha;
      void main(){gl_FragColor=vec4(.94,.98,1.,alpha*(1.-smoothstep(.02,.5,length(gl_PointCoord-.5))));}`}));
  vent.frustumCulled=false;scene.add(vent);
  return (s:number,side:boolean)=>{
    tick.value=s;g.visible=true;vent.visible=true;
    crew(s,!side);
  };
}
