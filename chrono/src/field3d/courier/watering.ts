import * as T from 'three';
import { atmosphere, world, type Air } from './air';
import { Kit } from '../room/props';
import { centre, ease, wellZ } from './way';
import { surfaceHeight } from './land';
import type { Journey } from './journey';
import type { Grip } from './glove';

const oak=0x644831, rope=0xb49766, iron=0x352b21;
const wellAt=centre(640)+15.65;
export const trough=new T.Vector3(638.1,surfaceHeight(638.1,wellZ+1.61),wellZ+1.61);

// Two planks spanning the lips make a dry seat for the empty bucket.
const restYaw=-1.685, shelf=.08, top=.643, bottom=.4846;
const dipping=(age:number)=>Math.sin(Math.PI*ease(.961,1.81,age));
export const rest=trough.clone().add(new T.Vector3(shelf,top+bottom,0));

export function handleAt(j:Journey,bit:T.Matrix4,out:T.Vector3) {
  const w=j.ride.water;
  const dip=w.state==='dip'?dipping(w.age):0;
  const lip=out.set(0,1.373,-1.432).applyMatrix4(bit);
  // Carry below the elbow. Until the horse lowers its muzzle the
  // bail is independent of the bit, with the load beside the thigh.
  const chest=j.ride, carryX=chest.x+1.246, carryZ=chest.z+.483;
  lip.y+=.202+.172*(1-w.filled);
  lip.z+=.111;
  out.set(T.MathUtils.lerp(carryX,lip.x,w.drink),
    T.MathUtils.lerp(surfaceHeight(chest.x,chest.z)+1.024,lip.y,w.drink),
    T.MathUtils.lerp(carryZ,lip.z,w.drink));
  out.lerpVectors(rest,lip,w.lift);
  // Lift clear of the boards, draw the bucket sideways and dip the
  // leading stave. Keep the bottom clear of the near wall on return.
  const over=w.state==='dip'?ease(.69,1.04,w.age)*(1-ease(.14,.59,w.lift)):0;
  out.x-=.427*over;
  out.y+=.128*Math.sin(Math.PI*w.lift)-.48*dip+.008*w.lift*Math.sin(chest.elapsed*2);
  if (w.state==='dip') out.y+=.062*Math.sin(Math.PI*over);
  else if (w.state==='return') out.y+=.082*Math.sin(Math.PI*ease(0,.56,w.lift));
  return out;
}

function drawWell() {
  const k=new Kit();
  const z=wellAt, x=640, y=surfaceHeight(x,z);
  k.group(b=>{
    for(let i=-3;i<=4;i++) {
      const h=.158*i;
      for(const s of [-1,1]) {
        b.stick([s*.62,h,-.79],[s*.62,h,.79],.109,.112,i%2?0x73533c:oak,9);
        b.stick([-.79,h+.07,s*.62],[.79,h+.07,s*.62],.115,.108,i%3?oak:0x856044,9);
      }
    }
    b.box(1.17,.05,1.17,0x130f0b,[0,.13,0]);
    for(const s of [-1,1]) {
      const a=s*.817;
      b.stick([a,-.38,0],[a,2.44,.015],.11,.084,oak,10);
      for(const t of [-1,1]) b.rod([a,2.47,0],[a,1.91,t*1.01],.096,oak);
      b.box(1.69,.058,.19,0x907557,[0,.841,.62*s]);
      b.box(.19,.05,1.12,0x826346,[s*.62,.838,0]);
      for(let i=-5;i<=5;i++)b.box(.211,.073,1.37,i%2?0x493c29:0x64513b,[i*.211,2.24,s*.561],[s*.503,0,.014*Math.sin(i)]);
    }
    b.stick([-1.15,1.41,0],[1.154,1.41,0],.071,.067,iron);
    b.stick([-.72,1.41,0],[.72,1.41,0],.174,.162,0x946745,16);
    b.rod([-1.15,1.41,0],[-1.15,1.17,-.21],.059,iron);
    b.stick([-1.15,1.17,-.21],[-1.39,1.17,-.21],.044,.043,oak);
    for(let i=0;i<21;i++) b.arc(.172+.01*Math.sin(i*.422),.013,rope,[.23-.023*i,1.41,0],[0,1.57,.013],undefined,4,16);
    b.stick([-.21,1.41,-.172],[-.21,.142,-.161],.015,.014,rope);
    b.cyl(.23,.23,.31,0x796248,[0,.934,.59]);
  },[x,y,z]);
  k.group(b=>{
    for (const sign of [-1,1]){
      b.box(1.94,.35,.055,0x69523b,[0,.433,.305*sign],[sign*.15,0,0]);
      b.box(.06,.388,.65,0x5a4433,[sign*.934,.427,0]);
      b.rod([sign*.64,.079,-.43],[sign*.64,.079,.43],.27,oak);
    }
    b.box(1.87,.09,.62,oak,[0,.244,0]);
    for(const s of [-1,1])b.box(.176,.037,.753,s<0?0x835d40:0x765239,[shelf+s*.089,top-.0185,0]);
  },trough.toArray());
  return k.done();
}

function pail() {
  const k=new Kit(), tau=Math.PI*2;
  for(let i=0;i<22;i++) {
    const a=i*tau/22;
    k.box(.05,.315,.017,[0x987052,0x64442c,0x896347,0x745238][i%4],[.156*Math.sin(a),-.327,.156*Math.cos(a)],[.094,a,0]);
  }
  k.cyl(.147,.147,.021,oak,[0,-.474,0],undefined,32);
  for(const h of [-.447,-.232]) {
    const r=.174+(h+.232)*.091;
    k.put(new T.CylinderGeometry(r+.002,r,.032,32,1,true),iron,[0,h,0]);
    k.ring(r,.004,0x82694b,[0,h+.016,0],[Math.PI/2,0,0]);
    for(let i=0;i<8;i++)k.ball(.005,0xb49c70,[r*Math.cos(i*tau/8),h,r*Math.sin(i*tau/8)]);
  }
  for (const s of [-1,1]) {
    k.ring(.021,.006,iron,[s*.174,-.182,0],[0,Math.PI/2,0]);
    k.stick([s*.176,-.18,0],[s*.158,-.081,0],.006,.006,iron,9);
    k.stick([s*.158,-.081,0],[s*.065,0,0],.006,.006,iron,9);
  }
  k.stick([-.073,0,0],[.073,0,0],.016,.016,0x795239,14);
  return k.done();
}

// Thin, moving dielectric over the actual staves. Fresnel reflection
// uses the same cloud field as the sky. The depth buffer sees the bottom.
function surface(u:Air) {
  const centre={value:new T.Vector3()}, level={value:0};
  const material=new T.ShaderMaterial({
    uniforms:{...u,pail:centre,splash:level},transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:world,fragmentShader:atmosphere+/* glsl */ `
      uniform vec3 pail;
      uniform float splash;
      void main(){
        vec3 ray=normalize(pos-cameraPosition);
        vec2 uv=pos.xz-pail.xz;
        float r=length(uv);
        float wave=splash*sin(r*188.-time*16.)*exp(-8.*r);
        vec2 drift=pos.xz*24.+vec2(.74,-.35)*time;
        vec2 ripple=vec2(n(drift),n(drift.yx*1.57))-.5;
        vec3 N=normalize(vec3(.066*ripple.x,1.,.054*ripple.y)+
          .19*wave*vec3(uv.x,0.,uv.y)/max(.002,r));
        vec3 mirror=reflect(ray,N);
        float f=.16+.793*pow(max(0.,1.-abs(dot(N,ray))),3.);
        float glint=pow(max(0.,dot(sun(),mirror)),53.);
        vec3 sky=overcast(mirror);
        // Darken toward the wet sides. Break the bright strip of sky
        // into small moving slivers at the lip of the bucket.
        float bankSide=smoothstep(.124,.166,r)*(1.-smoothstep(.174,.243,r));
        float depth=.51+.39*n(pos.xz*6.4+vec2(.1*time,.04*time));
        vec3 bottom=mix(vec3(.102,.136,.114),vec3(.031,.056,.05),depth);
        float ribbon=exp(-abs(mirror.y-.627+.097*ripple.y+.06*wave)*28.);
        vec3 c=mix(bottom,sky,.073+.847*f)+vec3(.7,.54,.36)*glint+.071*wave;
        c+=ribbon*vec3(.282,.276,.216)*(.66+.65*ripple.x);
        c*=1.-.58*bankSide;
        gl_FragColor=vec4(pow(max(vec3(.001),c),vec3(2.2)),clamp(.61+.46*f+.21*wave,.43,.94));
        #include <colorspace_fragment>
      }`});
  return {material,centre,level};
}

export function watering(scene:T.Scene,camera:T.PerspectiveCamera,u:Air) {
  const wood=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide});
  wood.onBeforeCompile=shader=>{
    shader.uniforms.grain=u.grain;
    shader.vertexShader='varying vec3 board;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n board=position;');
    shader.fragmentShader='uniform sampler2D grain; varying vec3 board;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        float rings=texture2D(grain,vec2((board.x+.46*board.z)*2.17,board.y*.047)).r;
        float grit=texture2D(grain,board.xy*1.9).r;
        float wet=board.y<0.?smoothstep(-.37,-.16,board.y):1.;
        diffuseColor.rgb*=vec3(.81,.85,.88)*(.32+.46*rings+.46*grit)*(.58+.42*wet);
      `);
  };
  const {material:water,centre:pool,level}=surface(u);
  const wet=new T.Mesh(new T.PlaneGeometry(1.822,.577).rotateX(-Math.PI/2),water);
  wet.position.copy(trough);wet.position.y+=.565;
  const well=new T.Mesh(drawWell(),wood), bucket=new T.Mesh(pail(),wood);
  const filling=new T.Mesh(new T.CircleGeometry(.159,48).rotateX(-Math.PI/2),water);
  const ripples=new T.Mesh(new T.RingGeometry(.75,1,46),new T.MeshBasicMaterial({
    color:0xc6d5db,transparent:true,opacity:.25,side:T.DoubleSide,depthWrite:false}));
  ripples.rotation.x=-Math.PI/2;
  bucket.add(filling,ripples);scene.add(well,bucket,wet);

  const drops=new T.InstancedMesh(new T.SphereGeometry(1,7,5),
    new T.MeshStandardMaterial({color:0xaec3bd,roughness:.14,transparent:true,opacity:.69}),28);
  const drop=new T.Object3D(), axis=new T.Vector3();
  drops.frustumCulled=false;
  scene.add(drops);
  const point=new T.Vector3(), eye=new T.Vector3(), look=new T.Vector3();
  const rotation=new T.Quaternion(), start=new T.Quaternion();
  return (j:Journey, hand:Grip, bit:T.Matrix4, time:number, warm=false) => {
    const r=j.ride,w=r.water;
    drops.visible=bucket.visible=wet.visible=well.visible=warm || Math.abs(r.x-638)<78;
    if (!bucket.visible) return 0;
    const dip=w.state==='dip'?dipping(w.age):0;
    const work=w.lift, drink=w.drink, slosh=.007*Math.sin(11*time);
    // No motion until the fingers have closed around the bail.
    const held=w.state==='dip'?ease(.69,.77,w.age):w.state==='return'?1-ease(2.91,3.04,w.age):w.reaching;
    handleAt(j,bit,bucket.position).lerp(hand.palm,held);
    // Align the wooden grip with the gap through the curled fingers.
    // The body swings under the grip, the free surface stays almost level.
    axis.subVectors(hand.top,hand.exit).normalize();
    const yaw=Math.atan2(-axis.z,axis.x);
    const swing=Math.sin(Math.PI*work)*.131+.021*work*Math.sin(time*3.6);
    const roll=Math.asin(T.MathUtils.clamp(axis.y,-.24,.24));
    bucket.rotation.set(w.nod*work*(1-drink)*.6-.645*dip+swing,
      T.MathUtils.lerp(restYaw,yaw,held),(roll+.057*dip)*held,'YXZ');
    filling.visible=w.filled>0;
    filling.scale.setScalar(.852+.148*w.filled);
    filling.position.y=-.441+.213*w.filled+slosh*w.contact;
    filling.rotation.set(-bucket.rotation.x+slosh*work*2.7,0,-bucket.rotation.z+.015*Math.sin(time*5.3)*work,'ZXY');
    pool.value.copy(filling.position).applyQuaternion(bucket.quaternion).add(bucket.position);
    level.value=w.contact+dip;
    drops.visible=warm||w.contact+dip>.01||w.state==='dip'&&work>0;
    if(drops.visible) {
      for(let i=0;i<drops.count;i++){
        const f=(time*(1.3+.022*i)+.618*i)%1, a=i*13.92;
        const splash=w.contact>.01;
        const distance=splash?.037+.066*f:.163+.034*f;
        drop.position.set(Math.sin(a)*distance,splash?.085*f*(1-f)*4:.071-.42*f*f,
          distance*Math.cos(a)).add(pool.value);
        const size=(.0016+.0026*(i%3))*(1-f);
        drop.scale.set(size,size*(1.1+1.88*f),size);drop.updateMatrix();
        drops.setMatrixAt(i,drop.matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }
    const age=(1.84*time)%1;
    ripples.position.y=filling.position.y+.009;
    ripples.material.opacity=.49*(1-age)*w.contact;
    ripples.scale.setScalar(.15*age);
    // A side view includes the body, the bucket and the steaming muzzle.
    // The point of view moves in an arc, continuously from the dismount.
    if (!w.here || !r.beside.side) return 0;
    const k=ease(.04,.97,1-j.progress);
    if (!k) return 0;
    const a=r.yaw+1.38*r.beside.side;
    const dist=3.13-1.83*work+.12*drink;
    eye.set(r.x+dist*Math.sin(a),surfaceHeight(r.x,r.z)+1.61+.089*work-.093*drink,r.z+dist*Math.cos(a));
    eye.addScaledVector(point.set(-Math.sin(r.yaw),0,-Math.cos(r.yaw)),.61+work*1.85+drink*.12);
    look.set(r.x,surfaceHeight(r.x,r.z)+1.17,r.z).lerp(trough,.25);
    look.y+=.11;
    point.copy(bucket.position);
    point.y+=.167;
    look.lerp(point,work*.91);
    // On giving the bucket back the woman, her bundle and the open
    // road behind her belong in the same view. Pass above the rim.
    const since=r.elapsed-w.returned;
    const reply=w.served && w.returned>=0?Math.max(r.encounters.dialogue.waterView,
      ease(0,1.81,since)*(1-ease(3.91,5.76,since))):0;
    if(reply>0){
      const x=639.7, z=centre(x)+13.75, y=surfaceHeight(x,z);
      // Changing the target in a straight line used to drag it under
      // the moving eye. Pan at eye level over the trough instead.
      const heading=Math.atan2(look.z-eye.z,look.x-eye.x);
      // Keep the eye clear of the dismounted rider's head. Fit the
      // bundle by widening the lens instead of backing into the rider.
      const along=1.05, across=1.24;
      const arc=Math.atan2(across,along)-heading;
      const bearing=heading+reply*Math.atan2(Math.sin(arc),Math.cos(arc));
      const radius=T.MathUtils.lerp(Math.hypot(look.z-eye.z,look.x-eye.x),Math.hypot(across,along),reply);
      eye.lerp(point.set(x-along,y+1.56,z-across),reply);
      eye.x+=.16*Math.sin(reply*Math.PI);
      eye.y+=.09*Math.sin(reply*Math.PI);
      look.set(eye.x+radius*Math.cos(bearing),T.MathUtils.lerp(look.y,y+1.17,reply),eye.z+radius*Math.sin(bearing));
    }
    camera.position.lerp(eye,k);start.copy(camera.quaternion);camera.lookAt(look);
    camera.quaternion.slerpQuaternions(start,rotation.copy(camera.quaternion),k);
    // The riding lens is off-centre. Retain its vertical shift through
    // the dismount and ease the same three coefficients back on remount.
    const lens=camera.projectionMatrix.elements;
    const scaleX=lens[0],scaleY=lens[5],shift=lens[9];
    camera.fov=T.MathUtils.lerp(camera.fov,51+5*work+2*drink+7.5*reply,k);
    camera.updateProjectionMatrix();
    if (k<1) {
      lens[0]=T.MathUtils.lerp(scaleX,lens[0],k);
      lens[5]=T.MathUtils.lerp(scaleY,lens[5],k);
      lens[9]=shift*(1-k);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    return camera.position.distanceTo(look);
  };
}

// Reach the bail, carry the weight to the head, then put it back. The
// shoulder, elbow and fingers all belong to the regular riding skeleton.
export function drawArm(bones:Record<string,T.Bone>) {
  const from=new T.Vector3(), to=new T.Vector3(), origin=new T.Vector3();
  const q=new T.Quaternion(), parent=new T.Quaternion();
  const goal=new T.Vector3(),axis=new T.Vector3(), level=new T.Vector3();
  const joints=[bones.armR,bones.upperR];
  return (handle:T.Vector3,grasp:()=>Grip,weight:number) => {
    goal.lerpVectors(grasp().palm,handle,weight);
    // Keep the wrist aligned with the bail over the trough. Otherwise
    // crossing the elbow axis can flip the pail through half a turn.
    const bail=Math.abs(handle.x-trough.x)<1.2?weight*(1-ease(.22,.63,trough.z-handle.z)):0;
    for(let i=0;i<8;i++) {
      const grip=grasp(), hand=bones.handR;
      axis.subVectors(grip.top,grip.exit).normalize();
      level.copy(axis);level.y*=1-weight;level.normalize();
      if(bail>0){
        const yaw=Math.atan2(-axis.z,axis.x), delta=restYaw-yaw;
        const aim=yaw+bail*Math.atan2(Math.sin(delta),Math.cos(delta));
        level.set(Math.cos(aim),0,-Math.sin(aim));
      }
      hand.parent!.getWorldQuaternion(parent);
      q.setFromUnitVectors(axis,level).multiply(parent).premultiply(parent.invert());
      hand.quaternion.premultiply(q);
      for (const joint of joints) {
      const palm=grasp().palm;
      origin.setFromMatrixPosition(joint.matrixWorld);
      from.subVectors(palm,origin).normalize();to.subVectors(goal,origin).normalize();
      joint.parent!.getWorldQuaternion(parent);
      q.setFromUnitVectors(from,to).multiply(parent).premultiply(parent.invert());
      joint.quaternion.premultiply(q);
      }
    }
  };
}
