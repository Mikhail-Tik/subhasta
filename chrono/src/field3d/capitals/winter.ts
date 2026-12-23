import * as THREE from 'three';
import type { Ground } from '../ground';
import { Workshop } from './workshop';

/** Cold light and footprints are a visual hypothesis. Apply before the
 * renderer's existing light, shadow, overlays and air passes, preserving
 * the surveyed heights and water mask. Only this view owns these materials.
 * Returns the way back: a town whose clock runs into the summer puts it off. */
export function frost(scene: THREE.Scene): () => void {
  const originals = new Map<THREE.ShaderMaterial, string>(), drifts: THREE.IUniform[] = [];
  scene.traverse(o => {
    if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.ShaderMaterial)) return;
    const m = o.material;
    if (originals.has(m)) return;
    const f = m.fragmentShader, { winter, fallen } = m.uniforms;
    /* the masonry of the capitals (workshop.ts): its drifts, and the snow on what was built for the summer */
    if (winter?.value === 0) for (const u of [winter, fallen]) if (u) { u.value = 1; drifts.push(u); }
    let ice = f;
    /* the ground, the river and the trees know their own winter (ground.ts, city.ts, trees.ts) */
    if (/#ifn?def WINTER_SQUARE/.test(f)) ice = '#define WINTER_SQUARE\n' + f;
    else if (f.includes('vec3 col = matt(c, n, vW, lit);')) ice = f.replace(
      'vec3 col = matt(c, n, vW, lit);',
      'c = mix(c,vec3(.85,.9,.96),smoothstep(.4,.84,n.y)*.92); vec3 col = matt(c, n, vW, lit);');
    else if (o.geometry.getAttribute('aBlade')) ice = f.replace('void main() {', 'void main() { discard;');
    if (f !== ice) { originals.set(m, f); m.fragmentShader = ice; m.needsUpdate = true; }
  });
  return () => {
    originals.forEach((f, m) => { m.fragmentShader = f; m.needsUpdate = true; });
    for (const u of drifts) u.value = 0;
  };
}

// Each component shares its figure's ground origin. The boots stay planted
// as the hips change support. Turn the face, brim and crown together.
const winterPose = /* glsl */ `
  float y = p.y - aOrigin.y;
  float nearWeight = 1. - smoothstep(26.,55.,distance(cameraPosition,aOrigin));
  if (y > .2 && nearWeight > 0.) {
    float seed = fract(dot(aOrigin.xz, vec2(.7549,.5698)));
    vec2 side = normalize(instanceMatrix[0].xz);
    float breath = sin(uTime*(1.28+.48*seed)+36.*seed);
    float weight = sin(uTime*(.33+.21*seed)+71.*seed);
    if (instanceMatrix[3].y - aOrigin.y > 1.5) {
      // Brief glances towards the monument at the edge of the square.
      float glance = smoothstep(.72,.94,sin(uTime*(.45+.14*seed)+13.*seed));
      float turn = .43*glance*sign(dot(vec2(-310.,60.)-aOrigin.xz,side))*nearWeight;
      float c=cos(turn), s=sin(turn);
      mat2 swivel=mat2(c,-s,s,c);
      p.xz = aOrigin.xz + swivel*(p.xz-aOrigin.xz);
      vN.xz = swivel*vN.xz;
    }
    p.xz += side*(.026*weight*nearWeight*smoothstep(.2,1.,y));
    p.y += .007*breath*nearWeight*smoothstep(.85,1.4,y);
  }`;

/** The two colours distinguish the groups on the timeline. They do not
 * identify regiments or imply a uniform for everyone on either side. */
function soldier(k: Workshop, x: number, z: number, yaw: number, index: number, rebel: boolean) {
  const v = Math.sin(index * 753.4), h = .04 * v, build = .018 * Math.cos(index * 32.1);
  const wool = (rebel ? [0x46413b, 0x565149, 0x374349, 0x615349] : [0x1d3836, 0x283945, 0x3a4148])[index % (rebel ? 4 : 3)]!;
  const boot = 0x211f23, trim = rebel ? 0xb13e2b : 0xc3a869, skin = 0xce9771;
  k.at(x + .09 * v, z - .05 * v, yaw + v * .18);
  k.put('post', 0x827f7d, 0, .008, 0, .65, .021, .43);
  for (const sign of [-1, 1]) {
    const step = .065 * sign * v, arm = (.226 + build) * sign;
    k.box(boot, .1 * sign, .31, step, .128, .61, .155, .048 * sign);
    k.box(boot, .11 * sign, .07, step + .05, .14, .14, .255);
    const bend = index % 5 === 0 && sign < 0 ? 1.08 : .33 + .15 * v * sign;
    const dy = .29 * Math.cos(bend), dz = .29 * Math.sin(bend);
    k.put('coat', wool, arm, 1.235 + h, -.025, .16, .35, .184, sign * .115);
    k.put('box', wool, arm + sign * .018, 1.09 + h - dy/2, dz/2 - .025, .12, .316, .14, 0, -bend);
    k.put('ball', boot, arm + sign * .018, 1.09 + h - dy, dz - .025, .115, .167, .135, 0, -bend);
  }
  k.put('coat', wool, 0, .763 + h, 0, .534 + build, .62 + .08*v, .445);
  k.put('coat', wool, 0, 1.214 + h, 0, .455 + 2*build, .463, .343, 0, Math.PI);
  k.box(boot, 0, .988 + h, 0, .41, .085, .32);
  // The cross-belt wraps over the chest from the waist to the shoulder.
  k.put('box', 0xd2bd96, -.077, 1.12 + h, .121, .054, .265, .025, -.66, .34);
  k.put('box', 0xd2bd96, .077, 1.316 + h, .14, .054, .265, .025, -.66, -.18);
  const wrapped = index % 3 === 0;
  k.put('post', wrapped ? 0x594943 : trim, 0, 1.444 + h, 0, .319, wrapped ? .14 : .076, .31);
  if (wrapped) k.box(0x594943, .084, 1.315 + h, .163, .098, .232, .043, .24);
  k.put('ball', skin, 0, 1.554 + h, .037, .224, .28, .24);
  k.put('ball', skin, 0, 1.552 + h, .147, .045, .068, .065);
  const cap = index % 4 === 0 ? .035 : 0;
  k.put('post', boot, 0, 1.737 + h - cap, .009, .256 + cap, .221 - 2*cap, .257, v * .078);
  k.box(boot, 0, 1.646 + h, .126, .222, .021, .126);
  k.box(trim, 0, 1.755 + h - cap, .138, .065, .064, .017);
  if (index % 7 === 0) k.put('ball', trim, 0, 1.876 + h - cap*2, .077, .09, .093, .088);
}

export function winterSquare(g: Ground, scene: THREE.Scene, light?: Record<string, THREE.IUniform>) {
  const restore = frost(scene);
  const a = new Workshop(g, winterPose), b = new Workshop(g, winterPose);
  // U: hollow square at the monument and distant lines across the square.
  // Rendered figures sample the formations; they are not head counts.
  let n = 0;
  for (let rank = 0; rank < 2; rank++) {
    const w = 22 - rank * 1.14, d = 26 - rank * 1.14;
    for (const sign of [-1, 1]) {
      for (let x = -w; x <= w; x += .97) soldier(a, -318 + x, 106 + d * sign, sign > 0 ? 0 : Math.PI, ++n, true);
      for (let z = -d + 1; z < d - .85; z += .97) soldier(a, -318 + w * sign, 106 + z, -sign * Math.PI / 2, ++n, true);
    }
    /* the Horse Guards' line: its right flank rests on the stone yard by the Neva, fifty paces from the monument
       (Presnyakov 1926, p. 118; the yard is the plan's «Склад камня для стройки собора») */
    for (let z = -11; z < 158; z += 1.12) soldier(b, -238 + 1.25 * rank, z, Math.PI / 2, ++n, false);
  }
  const clock = { value: 0 };
  const outdoors = { ...light, uTime: clock };
  const rebels = a.addTo(scene, true, outdoors), guards = b.addTo(scene, true, outdoors);
  const flakes = new THREE.BufferGeometry();
  const points = new Float32Array(3 * 1850);
  for (let i = 0; i < points.length; i++) points[i] = Math.sin(i * 93.451 + 9) * 219.43 % 1;
  flakes.setAttribute('position', new THREE.BufferAttribute(points, 3));
  const snow = new THREE.ShaderMaterial({
    uniforms: { seconds: clock }, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      uniform float seconds;
      varying float opacity;
      void main() {
        vec3 p = position * 24.;
        p.y -= seconds * (.54 + .44 * abs(position.z));
        p.x += seconds * .34 + .38 * sin(seconds * 1.1 + position.x * 4.);
        p = mod(p - cameraPosition + 13., 26.) - 13.;
        float d = length(p);
        opacity = .72 * smoothstep(.7, 2., d) * (1. - smoothstep(8., 13., d));
        gl_Position = projectionMatrix * viewMatrix * vec4(p + cameraPosition, 1.);
        gl_PointSize = clamp(11. / max(.5, d), 1., 4.);
      }`,
    fragmentShader: /* glsl */ `varying float opacity; void main(){
      gl_FragColor=vec4(.95,.975,1.,opacity*(1.-smoothstep(.21,.5,length(gl_PointCoord-.5))));
    }`,
  });
  const veil = new THREE.Points(flakes, snow);
  veil.frustumCulled = false;
  scene.add(veil);
  return {
    update(seconds: number, camera: THREE.Camera, minute = 780) {
      const near = Math.hypot(camera.position.x + 300, camera.position.z - 100) < 680;
      const rebelsChanged = rebels.visible(near && minute >= 660 && minute < 990);
      const guardsChanged = guards.visible(near && minute >= 780 && minute < 990);
      clock.value = seconds;
      veil.visible = camera.position.y < 70;
      return rebelsChanged || guardsChanged;
    },
    dispose() {
      restore(); guards.dispose(); rebels.dispose(); scene.remove(veil); snow.dispose(); flakes.dispose();
    },
  };
}
