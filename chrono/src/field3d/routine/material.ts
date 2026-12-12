import * as THREE from 'three';
import { B, JOINT, P } from '../geometry';
import { AIR_GLSL } from '../common';
import { CHARACTER_GLSL } from '../shared/finish';

const vertexShader = /* glsl */ `
attribute float bone, part;
attribute vec3 aHue, aTrim, aPaint;
attribute vec4 aPlace; // east, height, south, bearing in radians
attribute vec4 aPose;  // phase, stride, gesture, height ratio
varying vec3 vWorld, vNorm;
varying vec4 vColour;
vec3 swing(vec3 p,vec3 origin,float a) {
  vec3 q = p-origin;
  q.yz=mat2(cos(a),sin(a),-sin(a),cos(a))*q.yz;
  return q+origin;
}
mat2 bearing(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
void main() {
  vec3 p=position,n=normal;
  float phase=aPose.x, stride=aPose.y, gesture=aPose.z;
  float stepCycle=sin(phase)*stride;
  if (bone==${B.head}.0) {
    // A nod on the forward beat of the hand.
    float nod=sin(phase*1.7)*.08*gesture;
    p=swing(p,vec3(${JOINT.neck}),nod);
    n=swing(n,vec3(0.),nod);
    mat2 look=bearing(sin(phase*.52)*.26);
    p.xz=look*p.xz; n.xz=look*n.xz;
  } else if ((bone>=${B.thighL}.0&&bone<=${B.shinR}.0)||bone==${B.footL}.0||bone==${B.footR}.0) {
    bool left=bone==${B.thighL}.0||bone==${B.shinL}.0||bone==${B.footL}.0;
    float s=left?1.:-1.;
    float hip=.33*stepCycle*s;
    float bend=bone==${B.thighL}.0||bone==${B.thighR}.0?0.:-.51*max(0.,s*cos(phase))*stride;
    p=swing(swing(p,vec3(${JOINT.kneeL}),bend),vec3(${JOINT.hipL}),hip);
    n=swing(n,vec3(0.),hip+bend);
  } else if (bone>=${B.upperArmL}.0&&bone<=${B.foreArmR}.0) {
    bool left=bone==${B.upperArmL}.0||bone==${B.foreArmL}.0;
    float raise=left?0.:gesture*(.7+.3*sin(phase*1.7));
    float arm=stepCycle*(left?-.28:.24)+.04*sin(phase*.83)+raise*.63;
    float elbow=bone==${B.foreArmL}.0||bone==${B.foreArmR}.0?.11+raise*1.04:0.;
    p=swing(swing(p,vec3(${JOINT.elbowL}),elbow),vec3(${JOINT.shoulderL}),arm);
    n=swing(n,vec3(0.),elbow+arm);
  } else if (bone==${B.tails}.0) {
    p.z+=.039*stepCycle*(1.-p.y);
  } else if (bone==${B.neck}.0||bone==${B.hhead}.0) {
    float dip=-.10-.13*sin(phase);
    p=swing(p,vec3(0.,1.26,-.58),dip);
    n=swing(n,vec3(0.),dip);
  } else if (bone==${B.body}.0) p.x*=1.+.014*sin(phase*2.2);
  else if (bone==${B.tail}.0) p.x+=.22*sin(phase*3.)*(1.42-p.y);
  p.y-=.023*stepCycle*stepCycle;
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
