import * as THREE from 'three';
import { B, JOINT, P } from '../geometry';
import { AIR_GLSL } from '../common';
import { WALK_GLSL } from '../shared/walk';
import { CHARACTER_GLSL } from '../shared/finish';

const vertexShader = /* glsl */ `
attribute float bone, part;
attribute vec3 aHue, aTrim, aPaint;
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
  float phase=aPose.x*6.2831853, stride=aPose.y, gesture=max(aPose.z,0.);
  float reach=cos(phase), stepCycle=reach*stride;
  float dip=pelvisDip(stride,reach);
  float rest=stride==0. ? sin(phase+.6) : 0.;
  if (bone==${B.head}.0) {
    // A nod on the forward beat of the hand.
    float nod=sin(phase*1.7)*.08*gesture;
    p=swing(p,vec3(${JOINT.neck}),nod);
    n=swing(n,vec3(0.),nod);
    mat2 look=bearing(sin(phase*.52)*(stride>0.?.064:.215));
    p.xz=look*p.xz; n.xz=look*n.xz;
  } else if (stepLeg(p,n,bone,aPose.x,stride,dip)) {
    float ankleWeight=1.-smoothstep(.08,.9,p.y);
    float side=sign(p.x);
    // Feet close to the line of travel, an uneven stance at rest.
    p.x+=side*ankleWeight*(stride>0.?-.037:.026);
    if (stride==0.) p.z+=side*ankleWeight*.075*sin(aPlace.x);
  } else if (bone>=${B.upperArmL}.0&&bone<=${B.foreArmR}.0) {
    bool left=bone==${B.upperArmL}.0||bone==${B.foreArmL}.0;
    float raise=left?0.:gesture*(.7+.3*sin(phase*1.7));
    float arm=stepCycle*(left?-.205:(aPose.z<0.?.042:.205))+.032*rest+raise*.63;
    float elbow=bone==${B.foreArmL}.0||bone==${B.foreArmR}.0?.17+.06*abs(stepCycle)+raise*.92:0.;
    p=swing(swing(p,vec3(${JOINT.elbowL}),elbow),vec3(${JOINT.shoulderL}),arm);
    n=swing(n,vec3(0.),elbow+arm);
  } else if (bone==${B.tails}.0) {
    p.z+=.058*stepCycle*(1.-p.y)*clamp(3.*p.x,-1.,1.);
  } else if (bone==${B.neck}.0||bone==${B.hhead}.0) {
    float dip=-.10-.13*sin(phase);
    p=swing(p,vec3(0.,1.26,-.58),dip);
    n=swing(n,vec3(0.),dip);
  } else if (bone==${B.body}.0) p.x*=1.+.014*sin(phase*2.2);
  else if (bone==${B.tail}.0) p.x+=.22*sin(phase*3.)*(1.42-p.y);
  if (bone!=${B.root}.0 && (bone<=${B.foreArmR}.0 || bone==${B.tails}.0)) {
    float upper=smoothstep(.42,1.03,p.y);
    mat2 twist=bearing(-.069*stepCycle*upper);
    p.xz=twist*p.xz; n.xz=twist*n.xz;
    p.x+=upper*(.023*sin(phase)*stride+.021*rest);
    p.z-=upper*(p.y-.91)*(.051*stride+.018*rest);
  }
  p.y-=dip;
  mat2 yaw=bearing(aPlace.w);
  p.xz=yaw*p.xz; n.xz=yaw*n.xz;
  vWorld=p*aPose.w+aPlace.xyz;
  vNorm=n;
  vec3 c=aPaint;
  if (part==${P.coat}.0) c=aHue;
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
