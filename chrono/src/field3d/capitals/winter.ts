import * as THREE from 'three';
import type { Ground } from '../ground';
import { Workshop } from './workshop';

/** Cold light and footprints are a visual hypothesis. Apply before the
 * renderer's existing light, shadow, overlays and air passes, preserving
 * the surveyed heights and water mask. Only this view owns these materials. */
function frost(scene: THREE.Scene) {
  const originals = new Map<THREE.ShaderMaterial, string>();
  scene.traverse(o => {
    if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.ShaderMaterial)) return;
    const m = o.material;
    if (originals.has(m)) return;
    const f = m.fragmentShader;
    let ice = f;
    if (m.uniforms.uCityOn) ice = f.replace('float hAbs =', /* glsl */ `
      float drift = n2(p * .42) * .12 + n2(p * 5.) * .09;
      float track = abs(fract((p.y + p.x * .17 + n2(p * .04)) * .135) - .5);
      float rut = (1. - smoothstep(.004, .023, abs(track - .09))) * (1. - smoothstep(18., 68., d));
      vec3 powder = vec3(.69,.77,.84) + drift - rut * .13;
      base = mix(base, powder, .91 - .14 * n2(p * .15));
      float hAbs =`);
    else if (f.includes('vec3 col = matt(c, n, vW, lit);')) ice = f.replace(
      'vec3 col = matt(c, n, vW, lit);',
      'c = mix(c,vec3(.85,.9,.96),smoothstep(.4,.84,n.y)*.92); vec3 col = matt(c, n, vW, lit);');
    else if (f.includes('varying float vS;') && f.includes('riverNormal(p, uTime)')) ice = f.replace(
      'float a = smoothstep(0.3, 0.55, vS);',
      'col = mix(col,sky * .9 + vec3(.19,.23,.25)*surfNoise(p*.85),.84); float a = smoothstep(0.3, 0.55, vS);');
    else if (o.geometry.getAttribute('aBlade')) ice = f.replace('void main() {', 'void main() { discard;');
    if (f !== ice) { originals.set(m, f); m.fragmentShader = ice; m.needsUpdate = true; }
  });
  return () => { originals.forEach((f, m) => { m.fragmentShader = f; m.needsUpdate = true; }); };
}

/** The two colours distinguish the groups on the timeline. They do not
 * identify regiments or imply a uniform for everyone on either side. */
function soldier(k: Workshop, x: number, z: number, yaw: number, index: number, rebel: boolean) {
  const v = Math.sin(index * 753.4), h = .04 * v;
  const wool = (rebel ? [0x46413b, 0x565149, 0x374349, 0x615349] : [0x1d3836, 0x283945, 0x3a4148])[index % (rebel ? 4 : 3)]!;
  const boot = 0x211f23, trim = rebel ? 0xb13e2b : 0xc3a869, skin = 0xce9771;
  k.at(x + .09 * v, z - .05 * v, yaw + v * .18);
  k.put('post', 0x827f7d, 0, .008, 0, .65, .021, .43);
  for (const sign of [-1, 1]) {
    k.box(boot, .1 * sign, .31, 0, .128, .61, .155, .048 * sign);
    k.box(boot, .11 * sign, .07, .05, .14, .14, .25);
    k.box(wool, .241 * sign, 1.11 + h, .033, .132, .588, .16, sign * .12);
    k.box(boot, .271 * sign, .79 + h, .042, .11, .14, .125);
  }
  k.put('coat', wool, 0, .763, 0, .534, .62, .445);
  k.box(wool, 0, 1.214 + h, 0, .395, .463, .306);
  k.box(boot, 0, .988 + h, 0, .41, .085, .32);
  k.box(0xd2bd96, 0, 1.22 + h, .164, .056, .51, .035, -.66);
  k.box(trim, 0, 1.444 + h, 0, .282, .076, .29);
  k.put('ball', skin, 0, 1.554 + h, .037, .224, .28, .24);
  k.put('post', boot, 0, 1.737 + h, .009, .256, .221, .257, v * .078);
  k.box(boot, 0, 1.646 + h, .126, .222, .021, .126);
  k.box(trim, 0, 1.755 + h, .146, .065, .064, .017);
  if (index % 7 === 0) k.put('ball', trim, 0, 1.876 + h, .077, .09, .093, .088);
}

export function winterSquare(g: Ground, scene: THREE.Scene, light?: Record<string, THREE.IUniform>) {
  const restore = frost(scene);
  const a = new Workshop(g), b = new Workshop(g);
  // U: hollow square at the monument and distant lines across the square.
  // Rendered figures sample the formations; they are not head counts.
  let n = 0;
  for (let rank = 0; rank < 2; rank++) {
    const w = 22 - rank * 1.14, d = 26 - rank * 1.14;
    for (const sign of [-1, 1]) {
      for (let x = -w; x <= w; x += .97) soldier(a, -318 + x, 106 + d * sign, sign > 0 ? 0 : Math.PI, ++n, true);
      for (let z = -d + 1; z < d - .85; z += .97) soldier(a, -318 + w * sign, 106 + z, -sign * Math.PI / 2, ++n, true);
    }
    for (let z = 32; z < 158; z += 1.12) soldier(b, -238 + 1.25 * rank, z, Math.PI / 2, ++n, false);
  }
  const rebels = a.addTo(scene, true, light), guards = b.addTo(scene, true, light);
  const flakes = new THREE.BufferGeometry();
  const points = new Float32Array(3 * 1850);
  for (let i = 0; i < points.length; i++) points[i] = Math.sin(i * 93.451 + 9) * 219.43 % 1;
  flakes.setAttribute('position', new THREE.BufferAttribute(points, 3));
  const snow = new THREE.ShaderMaterial({
    uniforms: { seconds: { value: 0 } }, transparent: true, depthWrite: false,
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
      snow.uniforms.seconds!.value = seconds;
      veil.visible = camera.position.y < 70;
      return rebelsChanged || guardsChanged;
    },
    dispose() {
      restore(); guards.dispose(); rebels.dispose(); scene.remove(veil); snow.dispose(); flakes.dispose();
    },
  };
}
