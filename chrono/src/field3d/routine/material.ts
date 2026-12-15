import * as THREE from 'three';
import { B, JOINT, P } from '../geometry';
import { AIR_GLSL } from '../common';
import { WALK_GLSL } from '../shared/walk';
import { CHARACTER_GLSL } from '../shared/finish';

const vertexShader = /* glsl */ `
attribute float bone, part;
attribute vec3 aTrim, aPaint;
attribute vec4 aHue;  // coat dye and cut
attribute vec4 aMood; // gaze, nod, breath, pause
attribute vec4 aPlace; // east, height, south, bearing in radians
attribute vec4 aPose;  // phase (cycles), stride in local metres, gesture (negative for a load), height ratio
varying vec3 vWorld, vNorm;
varying vec4 vColour;
vec3 swing(vec3 p,vec3 origin,float a) {
  vec3 q = p-origin;
  q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;
  return q+origin;
}
mat2 bearing(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
${WALK_GLSL}
void main() {
  vec3 p=position,n=normal;
  float phase=aPose.x*6.2831853, stride=aPose.y*(1.-aMood.w), gesture=max(aPose.z,0.);
  vec2 beat=vec2(cos(phase),sin(phase))*stride;
  float dip=pelvisDip(stride,cos(phase));
  float rest=aPose.y==0. ? sin(phase*.56+.6) : aMood.w*.6;
  if (bone==${B.head}.0) {
    if (part==${P.headgear}.0 || part==${P.belts}.0) {
      p.xz*=1.+.16*aHue.w;
      p.y+=max(0.,p.y-1.66)*aHue.w*.39;
    }
    float nod=aMood.y-.021*beat.x;
    p=swing(p,vec3(${JOINT.neck}),nod);
    n=swing(n,vec3(0.),nod);
    mat2 look=bearing(aMood.x);
    p.xz=look*p.xz; n.xz=look*n.xz;
  } else if (stepLeg(p,n,bone,aPose.x,stride,dip)) {
    float ankleWeight=1.-smoothstep(.08,.9,p.y);
    float side=sign(p.x);
    // Feet close to the line of travel, an uneven stance at rest.
    p.x+=side*ankleWeight*(aPose.y>0.?-.037:.026);
    if (aPose.y==0.) p.z+=side*ankleWeight*.075*sin(aPlace.x);
  } else if (bone>=${B.upperArmL}.0&&bone<=${B.foreArmR}.0) {
    bool left=bone==${B.upperArmL}.0||bone==${B.foreArmL}.0;
    float raise=left?0.:gesture*(.7+.3*sin(phase*1.7));
    bool loaded=!left && aPose.z<0.;
    float arm=(beat.x+.27*beat.y)*(left?-.19:(loaded?.047:.19))+.04*rest+raise*.63;
    float flex=loaded?.092:.214+(left?-1.:1.)*(.052*beat.x+.084*beat.y)+raise*.92;
    float elbow=bone==${B.foreArmL}.0||bone==${B.foreArmR}.0?flex:0.;
    p=swing(swing(p,vec3(${JOINT.elbowL}),elbow),vec3(${JOINT.shoulderL}),arm);
    n=swing(n,vec3(0.),elbow+arm);
  } else if (bone==${B.tails}.0) {
    p.z+=(.057*beat.x-.026*beat.y)*(1.-p.y)*clamp(3.*p.x,-1.,1.);
    if (part==${P.coat}.0) p.y+=.23*aHue.w*max(0.,.9-p.y);
  } else if (bone==${B.neck}.0||bone==${B.hhead}.0) {
    float dip=-.10-.13*sin(phase);
    p=swing(p,vec3(0.,1.26,-.58),dip);
    n=swing(n,vec3(0.),dip);
  } else if (bone==${B.body}.0) p.x*=1.+.014*sin(phase*2.2);
  else if (bone==${B.tail}.0) p.x+=.22*sin(phase*3.)*(1.42-p.y);
  if (bone!=${B.root}.0 && (bone<=${B.foreArmR}.0 || bone==${B.tails}.0)) {
    float lean=-.051*stride-.048*gesture-.024*rest+.033*aHue.w;
    balanceBody(p,n,beat,aMood.z,.031*rest,lean);
  }
  p.y-=dip;
  mat2 yaw=bearing(aPlace.w);
  p.xz=yaw*p.xz; n.xz=yaw*n.xz;
  vWorld=p*aPose.w+aPlace.xyz;
  vNorm=n;
  vec3 c=aPaint;
  if (part==${P.coat}.0) c=aHue.rgb;
  if (part==${P.trousers}.0 || part==${P.belts}.0 || part==${P.headgear}.0 && bone==${B.head}.0 && aPose.w<1.) c=aTrim;
  vColour=vec4(c, part==${P.hide}.0?1.:0.);
  gl_Position=projectionMatrix*viewMatrix*vec4(vWorld,1.);
}`;

export function streetMaterial(light?:Record<string,THREE.IUniform>) {
  return new THREE.ShaderMaterial({
    uniforms: light ?? {
      uSun:{value:new THREE.Vector3(-.34,.78,-.52)},
      uSky:{value:new THREE.Vector3(.77,.83,.9)}, uGround:{value:new THREE.Vector3(.41,.34,.28)},
      uSunColour:{value:new THREE.Vector3(.56,.47,.34)}
    },
    vertexShader,
    fragmentShader: /* glsl */ `
      varying vec3 vWorld,vNorm;
      varying vec4 vColour;
      uniform vec3 uSun,uSunColour,uSky,uGround,uFog,uEye;
      uniform float uFogDensity;
      ${CHARACTER_GLSL}
      ${light ? AIR_GLSL : ''}
      void main(){
        vec3 n=normalize(vNorm);
        float sun=clamp((dot(n,uSun)+.12)/1.12,0.,1.)${light?'*sunShadow(vWorld+n*.08)':''};
        vec3 c=vColour.rgb*(mix(uGround,uSky,.5+.5*n.y)*.96+uSunColour*sun*.90);
        c=fibreFinish(c,n,cameraPosition-vWorld,vColour.a);
        ${light?'c=inAir(c,vWorld,distance(cameraPosition,vWorld));':''}
        gl_FragColor=vec4(c,1.);
      }`,
  });
}
