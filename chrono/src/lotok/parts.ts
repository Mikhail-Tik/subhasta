import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { TURN, LENGTH, WIDTH } from './relief'
import oak from './oak.webp?url&no-inline'

const vertex = `
varying vec3 p,n,local;
void main(){
  vec4 q=modelMatrix*vec4(position,1.);
  p=q.xyz;
  n=mat3(modelMatrix)*normal;
  local=position;
  gl_Position=projectionMatrix*viewMatrix*q;
}`
// The room is already in display space. Keep the brass highlights and wet
// reflections on that same scale. All positions refer to the Blender set.
export const room = `
  const vec3 flame=vec3(.134,.257,.168);
  float sq(float x){return x*x;}
  float spot(vec3 a,vec3 b,float width){
    return exp(-(1.-min(1.,dot(a,b)))*width);
  }
  vec3 studio(vec3 R,vec3 L,float gloss){
    float stripe=pow(abs(sin(13.*R.x+3.*R.y)),12.);
    vec3 c=vec3(.19,.137,.089)+vec3(.18,.135,.08)*smoothstep(-.1,.7,-R.z);
    c+=vec3(.185,.209,.25)*smoothstep(.12,.7,R.z);
    c+=vec3(.48,.52,.66)*smoothstep(.69,.92,-R.x)*(.4+.64*stripe);
    c+=vec3(.73,.76,.88)*spot(R,normalize(vec3(.1,-.85,.29)),24.)*(.2+stripe);
    c+=vec3(1.,.67,.29)*(.99*spot(R,L,15.)+1.7*spot(R,L,gloss));
    return c;
  }`

function metal() {
  return new T.ShaderMaterial({vertexShader:vertex,fragmentShader:room+`
    varying vec3 p,n,local;
    void main(){
      vec3 N=normalize(n), V=normalize(cameraPosition-p), L=normalize(flame-p);
      vec3 R=reflect(-V,N);
      float tool=sin(5300.*local.z+sin(211.*local.x))*.027;
      float a=clamp(dot(N,L)*.73+.42,0.,1.);
      vec3 c=vec3(1.,.691,.31)*studio(R,L,183.)+vec3(.21,.142,.055)*a;
      c*=.68+tool+.08*sin(5.*R.y+3.*R.z);
      c+=vec3(.25,.208,.15)*pow(1.-abs(clamp(dot(N,V),-1.,1.)),3.);
      gl_FragColor=vec4(c,1.);
    }`})
}
function join(parts:T.BufferGeometry[],material:T.Material){
  const geo=mergeGeometries(parts.map(g=>g.index?g.toNonIndexed():g))
  return new T.Mesh(geo,material)
}
const block=(x:number,y:number,z:number,w:number,h:number,d:number,r=.002)=>
  new RoundedBoxGeometry(w,h,d,2,r).translate(x,y,z)
const rod=(x:number,y:number,z:number,r:number,h:number)=>
  new T.CylinderGeometry(r,r,h,36).rotateX(Math.PI/2).translate(x,y,z)
const bead=(x:number,y:number,z:number,r:number,t:number)=>
  new T.TorusGeometry(r,t,8,42).translate(x,y,z)
export async function instrument(){
  const frame=new T.Group(), tray=new T.Group()
  frame.rotation.z=TURN
  frame.add(tray)
  const map=await new T.TextureLoader().loadAsync(oak)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  const wood=new T.ShaderMaterial({uniforms:{timber:{value:map}},vertexShader:vertex,fragmentShader:room+`
    uniform sampler2D timber;
    varying vec3 local,p,n;
    void main(){
      vec3 N=normalize(n),V=normalize(cameraPosition-p),L=normalize(flame-p);
      vec2 grain=vec2(abs(local.x)>.3201?local.y+.5:local.x,local.z*1.33+local.y*.72);
      vec3 w=texture2D(timber,grain*vec2(2.2,5.8)).rgb;
      float edge=smoothstep(.69,1.,abs(N.z));
      vec3 R=reflect(-V,N);
      vec3 c=w*vec3(.89,.78,.71)*(.51+.72*max(.0,dot(N,L))+.32*edge);
      c+=studio(R,L,86.)*(.065+.045*edge+.16*pow(1.-abs(clamp(dot(N,V),-1.,1.)),3.));
      c*=.68+.32*smoothstep(.031,.079,local.z);
      c+=vec3(.073,.048,.027)*smoothstep(.074,.076,local.z)*edge;
      gl_FragColor=vec4(c,1.);
    }`})
  const rails:T.BufferGeometry[]=[block(0,0,.038,LENGTH+.027,WIDTH+.026,.015)]
  const band:T.BufferGeometry[]=[]
  for(const s of [-1,1]){
    rails.push(block(0,.138*s,.057,.665,.014,.039),block(s*.326,0,.057,.014,.262,.039))
    for(const j of [-1,1]){
      band.push(block(.314*j,.145*s,.056,.041,.0015,.037,.0006))
      band.push(block(.333*j,.122*s,.056,.0015,.047,.037,.0006))
      for(const x of [.302,.324])band.push(new T.SphereGeometry(.0028,12,6).scale(1,.48,1).translate(j*x,s*.146,.054))
      band.push(block(.316*j,.138*s,.077,.037,.0145,.002,.0006))
      for(const x of [.306,.325])band.push(rod(j*x,s*.138,.078,.0028,.0014))
    }
  }
  const brass=metal()
  tray.add(join(rails,wood),join(band,brass))
  const x=-.266,y=-.111
  // The toothed wheel turns on a horizontal axle. A lead screw below the
  // left rail carries the frame, whose other end rests on two pivots.
  const support=[rod(x,y,.032,.026,.023),bead(x,y,.042,.025,.0023),bead(x,y,.027,.025,.002)]
  support.push(new T.CylinderGeometry(.012,.012,.061,24).translate(x,-.159,.029))
  const screw=[rod(0,0,.001,.010,.056),bead(0,0,.028,.013,.003)]
  for(let i=0;i<16;i++)screw.push(bead(0,0,.024-i*.0034,.0106,.0016))
  const stem=join(screw,brass)
  const spokes:T.BufferGeometry[]=[bead(0,0,0,.033,.0042),bead(0,0,.002,.036,.0015),rod(0,0,0,.012,.019),rod(0,0,.01,.008,.006)]
  for(let i=0;i<6;i++)spokes.push(block(.019,0,0,.026,.005,.005,.002).rotateZ(Math.PI*i/3))
  for(let i=0;i<60;i++)spokes.push(block(.0368,0,0,.0017,.0013,.005,.00045).rotateZ(Math.PI*i/30))
  spokes.push(rod(.029,0,.012,.0045,.024),bead(.029,0,.022,.004,.002))
  const rim=join(spokes,brass)
  const wheel=new T.Group()
  wheel.position.set(x,-.182,.039)
  wheel.rotation.x=1.19
  wheel.add(rim)
  frame.add(wheel,stem,join(support,brass))
  const clock={value:0}
  const stream=new T.Mesh(new T.CylinderGeometry(.00237,.00148,1,24,20,true),new T.ShaderMaterial({
    uniforms:{clock},vertexShader:vertex,transparent:true,depthWrite:false,fragmentShader:room+`
      varying vec3 n,p;
      uniform float clock;
      void main(){
        vec3 N=normalize(n), V=normalize(cameraPosition-p);
        float edge=pow(1.-abs(clamp(dot(V,N),-1.,1.)),2.);
        vec3 R=reflect(-V,N);
        vec3 c=vec3(.24,.201,.157)+studio(R,normalize(flame-p),150.)*.79+edge*.42;
        gl_FragColor=vec4(c+vec3(.18,.21,.26)*pow(.5+.5*cos(p.z*555.+clock*42.),8.),.71);
      }`}))
  stream.rotation.x=Math.PI/2
  frame.add(stream)
  function setTilt(fall:number){
    // Rigid hinge, specified by its vertical travel in metres.
    const angle=Math.asin(fall/LENGTH)
    tray.rotation.y=angle
    tray.position.set(LENGTH*.5*(1-Math.cos(angle))-.04*Math.sin(angle),0,fall*.5+.04*(1-Math.cos(angle)))
    stem.position.set(x,y,.01+fall*.832)
    stem.scale.z=Math.min(1,.72+fall*4.2)
    rim.rotation.z=fall*177
    const start=.059+.95*fall
    stream.position.set(-.289,.007,(start+.154)*.5)
    stream.scale.y=.154-start
  }
  const pebble=new T.IcosahedronGeometry(1,6)
  const points=pebble.attributes.position
  for(let i=0;i<points.count;i++){
    const x=points.getX(i),y=points.getY(i),z=points.getZ(i)
    const r=1+.046*Math.sin(6*y+2*z)+.061*Math.sin(7*x-z)+.035*Math.cos(5*z-2*y)
    points.setXYZ(i,x*r*.0188,y*r*.0152,z*r*.016)
  }
  pebble.computeVertexNormals()
  const rock=new T.Mesh(pebble,new T.ShaderMaterial({
    vertexShader:vertex,fragmentShader:room+`
      varying vec3 p,n,local;
      void main(){
        vec3 L=normalize(flame-p),V=normalize(cameraPosition-p),N=normalize(n);
        float f=fract(67.511*fract(dot(floor(local.xy*2400.),vec2(.06711,.005837))));
        float band=smoothstep(.84,.98,sin(520.*local.x+103.*local.z+1.5*sin(222.*local.y)));
        vec3 c=vec3(.214,.205,.196)*(.48+.46*f+.39*band+max(0.,dot(L,N)));
        c+=studio(reflect(-V,N),L,77.)*.25;
        gl_FragColor=vec4(c,1.);
      }`
  }))
  rock.position.z=-10
  tray.add(rock)
  return {frame,tray,wheel,setTilt,rock,clock}
}
