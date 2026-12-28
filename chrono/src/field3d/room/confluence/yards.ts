import * as THREE from 'three';
import { surface } from '../figure';
import { rng } from '../wind';
import { Batch, colour, solid, tau, type Point } from './batch';
import { at } from './walk';

const {sin,cos}=Math;
function vessel(b:Batch,x:number,y:number,z:number,h:number,dye:number){
  const rim=.341*h;
  b.add(surface(17,10,(u,v)=>{
    const a=u*tau,w=h*(.21+.242*sin(3.45*v**.81)+.107*v**14);
    return [x+w*cos(a),y+h*v,z+w*sin(a)];
  },(u,v)=>.64+.25*sin(v*3)+.081*cos(v*46+sin(u*tau))),dye);
  b.add(new THREE.CylinderGeometry(rim*.89,rim*.87,.012,17).translate(x,y+h-.018,z),0x331d12);
  b.add(new THREE.TorusGeometry(.286*h,.013,4,17).rotateX(Math.PI/2).translate(x,y+h,z),dye);
}

/** Reconstruction of a low hand-turned disk, a damp batch of clay and drying pots. */
export function workshop(b:Batch){
  b.place(-.81,0,.24,.19);
  for(const s of [-1,1])b.box(.24*s,.32,.08,.093,.645,.51,0x705138);
  b.box(0,.655,.056,.76,.078,.631,0x957451);
  b.rod([0,.69,0],[0,.829,0],.074,.056,0x493521);
  b.rod([0,.794,0],[0,.84,0],.298,.281,0x946747,23);
  for(let j=0;j<6;j++){
    b.add(new THREE.TorusGeometry(.14+.021*j,.0036,3,26).rotateX(Math.PI/2).translate(0,.842,0),0x633f29);
    b.oval([-.47+.09*sin(j),.694+.019*j,.081*cos(j*7)],[.115,.064,.098],j%2?0x9e5d3a:0xa56846,.28*j,0,7);
  }
  vessel(b,0,.841,0,.19,0x9c5f45);
  b.box(-.17,.39,.67,1.34,.061,.47,0x684c35);
  for(const s of [-1,1])b.box(-.16+.51*s,.18,.68,.085,.376,.404,0x735039);
  for(let i=0;i<4;i++)vessel(b,-.683+.324*i,.421,.667+.048*sin(i*5),.26+.085*sin(i*4),i===2?0xb8764d:0xa06d4d);
  b.place(0,0,0);
}

function goat(b:Batch,coat:number){
  b.oval([0,.68,0],[.191,.229,.448],coat,0,.061,9);
  b.rod([0,.726,-.276],[.036,.992,-.482],.161,.108,coat,8);
  b.oval([.042,1,-.528],[.104,.105,.178],coat,0,-.47,9);
  b.oval([.051,.924,-.68],[.071,.041,.045],0x3d3126);
  b.rod([0,.767,.374],[0,.9,.49],.042,.022,coat);
  b.rod([.037,.919,-.577],[.029,.779,-.611],.043,.01,coat);
  for(const k of [-1,1]){
    b.oval([.041+k*.096,1.011,-.57],[.012,.014,.013],0x271e16);
    b.rod([.04+.071*k,1.02,-.483],[.04+.208*k,1.040,-.401],.04,.015,coat);
    b.rod([.042+.061*k,1.08,-.509],[.04+.093*k,1.24,-.439],.031,.018,0x403223);
    b.rod([.04+.093*k,1.24,-.439],[.04+.117*k,1.31,-.312],.019,.001,0x403223);
    for(const s of [-1,1]){
      const z=.27*s+.06*k;
      const knee:Point=[.111*k,.294,z+.049*s];
      b.rod([.101*k,.67,z],knee,.075,.033,coat);
      b.rod(knee,[k*.133,.047,z-.021*k],.032,.027,coat);
      b.oval([k*.133,.041,z-.018*k-.024],[.04,.046,.061],0x3a3028,0,0,5);
    }
  }
}

export function yards(group:THREE.Group,clock:THREE.IUniform<number>){
  const g=new THREE.Group();group.add(g);
  const b=new Batch(), r=rng(1296), smoke=new Batch();
  const roots:THREE.Vector3[]=[];
  for(const [i,t] of [60,65,71.8,76.5,82,87.4,97,101,106.7,113,119,126,132].entries()){
    const side=i%2?1:-1,lane=t<87 && side<0?'birches':'road', off=side*(8.7+2.6*r());
    const p=at(t,lane,off),yaw=(side<0?Math.PI:0)-.48+.35*r();
    b.place(p.x,p.y-.17,p.z,yaw);
    const half=2.16+.71*r(),d=1.78+.51*r(), height=2.01+.68*r(),wall=colour(0x674831,.76+.59*r());
    b.box(0,height/2,0,half*2,height,d*2,wall);
    const door=(r()-.5)*1.64;
    for(let j=0;j<12;j++){
      const y=(j+.48)*height/12;
      b.rod([-half-.22,y,-d],[half+.2,y,-d],height/20,height/21,wall.clone().multiplyScalar(.8+.51*r()),6);
      for(const k of [-1,1])b.rod([half*k,y,d+.142],[half*k,y,-d-.261],height/20,height/21,wall,5);
    }
    b.box(door,.917,-d-.134,1.11,1.84,.06,0x251c16);
    b.box(door+.61,.868,-d-.288,.875,1.74,.08,0x674128);
    b.box(door,.166,-d-.37,1.293,.271,.458,wall);
    const top=r()>.63?0x765137:0x997442;
    for(const k of [-1,1]){
      b.box(0,height+.684,k*d*.56,2*half+.82,.25,d*1.37,top,k*.62);
      for(let j=0;j<26;j++){
        const x=(j/25-.5)*(2*half+.68);
        b.rod([x,height+1.58,0],[x+.04*r(),height-.016,k*(1.18*d+.21*r())],.053,.102,colour(top,.68+.54*r()),4);
      }
      b.rod([half*k,height+.01,0],[half*k,height+1.4,0],d,0,wall,4);
      for(let j=0;j<11;j++){
        const z=-d-.33-j*.343;
        b.rod([k*(half+.91),0,z],[k*(half+.94),.89+r()*.51,z+.042*r()],.054,.038,0x735135,4);
      }
      for(let j=0;j<4;j++)b.rod([k*(half+.9),.34+.207*j,-d-.28],[k*(half+.9),.37+.202*j,-d-3.79],.034,.029,wall,5);
    }
    for(let j=0;j<9;j++)b.rod([-half,.181+j*.066,-d-.48-.25*sin(j*3)],[-half+1.22*r(),.208+j*.066,-d-.431-.25*sin(j*3)],.073,.063,wall);
    vessel(b,1.44,.145,-d-.76,.41,0x975934);
    vessel(b,1.82,.145,-d-.631,.295,0xb27452);
    if(i%3!==0){
      const pen=new THREE.Vector3(-1.36,.135,-d-2.76).applyMatrix4(b.frame);
      b.place(pen.x,pen.y,pen.z,yaw+.46+1.41*r(),.84+r()*.21);
      goat(b,i%2?0xc4ac89:0x685041);
    }
    if(i%3!==1)roots.push(new THREE.Vector3(p.x-.7,p.y+height+1.25,p.z));
  }
  solid(g,b.geometry(),'Дворы у дороги, поленницы, посуда и козы');
  for(const p of roots)for(let n=0;n<13;n++) {
    smoke.oval([p.x,p.y+n*.319,p.z],[.287+n*.052,.56,.248+n*.073],0xf5deb8,0,0,5);
  }
  const m=new THREE.Mesh(smoke.geometry(),new THREE.MeshBasicMaterial({
    transparent:true,opacity:.048,depthWrite:false,vertexColors:true
  }));
  m.material.onBeforeCompile=s=>{
    s.uniforms.t=clock;
    s.vertexShader='uniform float t; varying float opacityK;\n'+s.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      float h=position.y-3.36;
      transformed.x+=.11*h*h+.19*sin(1.27*h+.67*t+position.z);
      transformed.z+=.19*h*cos(.7*h+t*.52);
      transformed.y+=.22*sin(h+t);
      opacityK=1.-smoothstep(1.,4.4,h);`);
    s.fragmentShader='varying float opacityK;\n'+s.fragmentShader.replace('#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.a*=opacityK;');
  };
  m.name='Дым над кровлями';g.add(m);
  return g;
}
