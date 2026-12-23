import * as THREE from 'three';
import type { Ground } from '../ground';
import { CASTS } from '../sunshadow';
import { AIR_GLSL } from '../common';
import { SURFACE_GLSL } from '../shared/surfaces';

import { graniteWave, horseman } from './monument';

// A material tag on the existing instance, so panes, stucco and stone
// still share the same box draw. The tag stays with the geometry at disposal.
const finish = { plain: 0, plaster: 1, ashlar: 2, glass: 3, timber: 4, iron: 5, brass: 6, lantern: 7, limestone: 8, granite: 9, patina: 10 };
type Finish = keyof typeof finish;
type Form = keyof typeof shape;
const shape = {
  graniteWave, horseman,
  box: () => new THREE.BoxGeometry(),
  post: () => new THREE.CylinderGeometry(.5, .5, 1, 8),
  cone: () => new THREE.CylinderGeometry(.02, .5, 1, 8),
  ball: () => new THREE.IcosahedronGeometry(.55, 0),
  bronze: () => new THREE.SphereGeometry(.5, 12, 8),
  coat: () => new THREE.CylinderGeometry(.36, .5, 1, 7),
};

/** Local frame follows plan1812.ts: positive X along the facade, +Z out.
 * Every shape is one instanced batch across the whole district. */
export class Workshop {
  private readonly batches = new Map<Form, { matrix: THREE.Matrix4; tint: number; surface: Finish; origin?: THREE.Vector3 }[]>();
  private readonly frame = new THREE.Matrix4();
  private readonly part = new THREE.Object3D();
  private origin?: THREE.Vector3;
  constructor(readonly ground: Ground, private readonly pose?: string) {}

  at(x: number, z: number, yaw = 0, y = this.ground.heightAt(x, z)): void {
    this.frame.makeRotationY(-yaw).setPosition(x, y, z);
    // One pivot for the entire assembly, across all its instanced batches.
    if (this.pose) this.origin = new THREE.Vector3(x, y, z);
  }

  put(type: Form, tint: number, x: number, y: number, z: number, w: number, h: number, d: number, lean = 0, pitch = 0, surface: Finish = 'plain'): void {
    const p = this.part;
    p.position.set(x, y, z);
    p.rotation.set(pitch, 0, lean);
    p.scale.set(w, h, d);
    p.updateMatrix();
    const batch = this.batches.get(type) ?? [];
    batch.push({ matrix: new THREE.Matrix4().multiplyMatrices(this.frame, p.matrix), tint, surface, origin: this.origin });
    this.batches.set(type, batch);
  }

  box(tint: number, x: number, y: number, z: number, w: number, h: number, d: number, lean = 0, surface: Finish = 'plain'): void {
    this.put('box', tint, x, y, z, w, h, d, lean, 0, surface);
  }

  addTo(scene: THREE.Scene, winter: boolean, light?: Record<string, THREE.IUniform>) {
    if (!this.batches.size) return { visible(_on: boolean) { return false; }, dispose() {} };
    const group = new THREE.Group();
    group.name = 'Capital · reconstruction U';
    const meshes: THREE.InstancedMesh[] = [];
    // Only assemblies with an articulated pose allocate a pivot attribute.
    const material = new THREE.ShaderMaterial({
      uniforms: {
        ...light,
        uSun: light?.uSun ?? { value: new THREE.Vector3(.5, .65, .4) },
        uSky: light?.uSky ?? { value: new THREE.Vector3(.78, .8, .86) },
        uSunColour: light?.uSunColour ?? { value: new THREE.Vector3(1, .92, .84) },
        uFog: light?.uFog ?? { value: new THREE.Vector3(.7, .76, .8) },
        winter: { value: winter ? 1 : 0 },
        /* snow lying on a place built in its summer, on the days of its clock that are winter (winter.ts, frost) */
        fallen: { value: 0 },
      },
      vertexShader: /* glsl */ `
        attribute float aFinish;
        ${this.pose ? 'attribute vec3 aOrigin; uniform float uTime;' : ''}
        varying vec3 vW, vN, vTint, vPanel;
        varying vec2 vUV;
        void main(){
          vec4 p = instanceMatrix * vec4(position, 1.);
          mat3 m = mat3(instanceMatrix);
          vec3 scale2 = vec3(dot(m[0],m[0]), dot(m[1],m[1]), dot(m[2],m[2]));
          vN = normalize(m * (normal / max(scale2, vec3(.000001))));
          { ${this.pose ?? ''} }
          vW = p.xyz;
          vTint = instanceColor;
          vec3 local = (position + vec3(0.,.5,0.)) * sqrt(scale2);
          vec2 plane = abs(normal.y) > .9 ? local.xz : abs(normal.x) > .9 ? local.zy : local.xy;
          vPanel = vec3(plane, aFinish);
          vUV = uv;
          gl_Position = projectionMatrix * viewMatrix * p;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 uSun, uSunColour, uSky, uFog, uEye;
        uniform float uFogDensity, winter, fallen;
        varying vec3 vW, vN, vTint, vPanel;
        varying vec2 vUV;
        ${AIR_GLSL}
        ${SURFACE_GLSL}
        // A GGX lobe in the sun and a broad sky reflection, evaluated
        // in the field's existing light pass. The sky closes under eaves.
        vec3 sheen(vec3 n, vec3 v, vec3 base, float roughness, float metalness, float sun) {
          vec3 h = normalize(uSun+v+vec3(1e-5));
          float nv = clamp(dot(n,v),.01,1.);
          float nh = clamp(dot(n,h),0.,1.);
          float a = roughness * roughness;
          float t = (a*a-1.)*nh*nh + 1.;
          float k = (roughness+1.)*(roughness+1.)*.125;
          float spec = a*a / (12.56637*t*t*mix(nv,1.,k)*mix(max(dot(n,uSun),0.),1.,k));
          vec3 f0 = mix(vec3(.04),base*.85,metalness);
          vec3 f = mix(f0,vec3(1.),pow(1.-clamp(dot(v,h),0.,1.),5.));
          vec3 sky = mix(.26*uSky,uFog,smoothstep(-.4,.4,reflect(-v,n).y));
          return uSunColour*f*min(3.,spec*sun) + sky*(1.-roughness)
            * mix(f0,vec3(1.),pow(1.-nv,5.));
        }
        void main(){
          vec3 n = normalize(vN), eye = cameraPosition - vW;
          float d = length(eye);
          vec3 base = vTint;
          float ao = 1., roughness = .9, metalness = 0., glow = 0.;
          vec3 v = eye / max(.01,d);
          if (vPanel.z > .5) {
            // Metre-space finish, with the fine grain and mortar fading
            // before their width drops below one pixel.
            vec2 st = vPanel.z > 8.5 ? vW.xy + vW.z*vec2(.74,-.28) : vPanel.xy;
            float pixel = length(fwidth(st));
            float grain = surfNoise(st * 3.2) - .5;
            float detail = 1. - smoothstep(.04,.36,pixel);
            float relief = .012*grain;
            if (vPanel.z > 9.5) {
              float oxide = surfNoise(st*2.4+grain);
              base = mix(vec3(.31,.235,.155),base,smoothstep(.08,.65,oxide));
              roughness = .31+.34*oxide;
              metalness = .91-.56*oxide;
              relief = .003*grain;
            } else if (vPanel.z > 8.5) {
              // Granite with long mineral seams, flecks and a dusting of snow.
              float quartz = surfNoise(st*31.)-.5;
              float vein = surfNoise(st*vec2(.63,3.7)+grain*.61);
              float drift = winter*smoothstep(.5,.84,n.y+grain*.31);
              base *= .81 + .25*grain + .38*vein + .46*quartz*detail;
              base = mix(base,vec3(.81,.85,.91),drift);
              roughness = .64+.18*vein;
              relief = .014*vein+.007*quartz;
            } else if (vPanel.z < 2.5 || vPanel.z > 7.5) {
              float wash = surfNoise(st * vec2(.82,.16)) - .5;
              base *= .97 + .19 * wash + .12 * grain * (1. - smoothstep(.08,.42,pixel));
              roughness = .81+.16*wash;
              if (vPanel.z < 1.5) {
                ao = .69 + .31 * smoothstep(0.,2.8,st.y + wash*.6);
                ao *= 1. - .27 * smoothstep(.91,1.,vUV.y);
              } else if (vPanel.z < 2.5) {
                vec2 block = st / vec2(1.34,.59);
                block.x += .5 * mod(floor(block.y),2.);
                vec2 edge = (.5 - abs(fract(block)-.5)) * vec2(1.34,.59);
                float mortar = 1. - smoothstep(.003,.022+pixel*.3,min(edge.x,edge.y));
                base *= 1. + (.15*(surfHash(floor(block))-.5)-.3*mortar)*detail;
                relief -= .013*mortar;
              } else {
                float pores = surfNoise(st*29.)-.5;
                base *= 1. + detail * (.23*pores-.18*smoothstep(.21,.49,wash));
                relief += .004*pores;
              }
            } else if (vPanel.z < 3.5) {
              // Deep reveal and the sky catching in uneven, small panes.
              vec2 inset = min(vUV,1.-vUV);
              float glass = smoothstep(.01,.14,min(inset.x,inset.y));
              vec2 pane = vUV*vec2(4.,6.);
              vec2 joint = abs(fract(pane+.5)-.5);
              vec2 span = max(fwidth(pane), vec2(.045));
              vec2 wire = (1.-smoothstep(vec2(.01),.02+.53*span,joint))*(.045/span);
              float bars = max(wire.x,wire.y);
              float tilt = surfHash(floor(pane))-.5;
              float lift = smoothstep(-.16,.3,reflect(-v,n).y+.08*grain+.17*tilt);
              base = mix(.49*base,uSky,glass*(.07+.46*lift));
              base = mix(base,vec3(.52,.45,.36),bars*detail);
              ao = .56 + .44 * glass;
              roughness = .24+.08*grain;
              relief = .002*grain;
            } else if (vPanel.z < 4.5) {
              float board = surfHash(vec2(floor(st.x * 5.),1.));
              float fibre = surfNoise(st*vec2(26.,.53)+.17*grain)-.5;
              base *= .91 + .18*board + .26*fibre*detail;
              roughness = .67+.14*board;
              relief = .005*fibre;
            } else if (vPanel.z < 6.5) {
              float brass = step(5.5,vPanel.z);
              float tarnish = surfNoise(vW.xz*7.+vW.y*3.);
              roughness = mix(.45,.24,brass)+.19*tarnish;
              metalness = .97-.3*tarnish;
              base *= 1.1-.23*tarnish;
              relief = .001*tarnish;
            } else {
              roughness = .31;
              glow = (1.-smoothstep(-.045,.08,uSun.y))*(1.-.68*abs(vUV.y-.49));
              relief = 0.;
            }
            // Project the height gradient onto the face, including
            // sloping copings. No normal map or additional draw needed.
            vec3 dx = dFdx(vW), dy = dFdy(vW);
            vec3 a = cross(dy,n), b = cross(n,dx);
            float det = dot(dx,a);
            vec3 slope = (a*dFdx(relief) + b*dFdy(relief))*sign(det)/max(1e-7,abs(det));
            n = normalize(n-clamp(slope,vec3(-.18),vec3(.18))*detail);
          }
          base = mix(base, vec3(.81,.86,.93), .94*fallen*smoothstep(.5,.84,n.y));
          float direct = max(dot(uSun,n),0.)*sunShadow(vW+n*.2);
          vec3 ambient = uSky * mix(.39,.97,n.y*.5+.5);
          vec3 c = base * (ambient + uSunColour*(.07+.71*direct)) * (1.-.48*metalness);
          if (vPanel.z > .5) c += sheen(n,v,base,roughness,metalness,direct);
          c = c*ao + glow*vec3(1.52,1.02,.51);
          c *= mix(vec3(1.), vec3(.94, .99, 1.08), winter);
          c += base * edgeLight(n,vW);
          gl_FragColor = vec4(inAir(c,vW,d),1.);
        }`,
    });
    const tint = new THREE.Color();
    for (const [type, parts] of this.batches) {
      const mesh = new THREE.InstancedMesh(shape[type](), material, parts.length);
      mesh.layers.enable(CASTS);
      const surfaces = new Uint8Array(parts.length);
      mesh.geometry.setAttribute('aFinish', new THREE.InstancedBufferAttribute(surfaces, 1));
      const origins = this.pose ? new THREE.InstancedBufferAttribute(new Float32Array(parts.length * 3), 3) : undefined;
      if (origins) mesh.geometry.setAttribute('aOrigin', origins);
      parts.forEach(({ matrix, tint: hex, surface, origin }, i) => {
        if (origin && origins) origins.setXYZ(i, origin.x, origin.y, origin.z);
        surfaces[i] = finish[surface];
        mesh.setMatrixAt(i, matrix);
        // The measured grounds use display-space RGB up to the post pass.
        mesh.setColorAt(i, tint.setHex(hex, THREE.LinearSRGBColorSpace));
      });
      meshes.push(mesh);
      group.add(mesh);
    }
    this.batches.clear();
    scene.add(group);
    return {
      visible(on: boolean) {
        const changed = group.visible !== on;
        group.visible = on;
        return changed;
      },
      dispose() {
        scene.remove(group);
        for (const mesh of meshes) { mesh.geometry.dispose(); mesh.dispose(); }
        material.dispose();
      },
    };
  }
}
