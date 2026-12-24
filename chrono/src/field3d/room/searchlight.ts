/* field3d/room/searchlight.ts — the ray of a searchlight over a square at night (BOARD H-39, schema 2.33 `RoomScene.searchlights`): a cone of lit
   haze, bright at the lamp and along its axis, lost towards its end, slowly turning where the record says so; the first ray that `lights` also throws
   a real light on what it meets. One draw a ray, nothing by day or indoors. Where it points is a function of the scene's second alone. */
import * as THREE from 'three';
import type { Searchlight } from '../../types/sandbox';

export interface Searchlights { readonly group: THREE.Group; light(dark: number, outside: boolean): void; update(t: number): void; dispose(): void }

/** the way of a ray at the scene's second: its first way turned about the upright by its sweep, slow at both ends */
export function wayOf(s: Searchlight, t: number, out = new THREE.Vector3()): THREE.Vector3 {
  out.set(s.to[0] - s.from[0], s.to[1] - s.from[1], s.to[2] - s.from[2]);
  if (s.sweep) { const a = ((s.sweep.degrees * Math.PI) / 180) * Math.sin((2 * Math.PI * t) / s.sweep.period), c = Math.cos(a), n = Math.sin(a), x = out.x; out.x = x * c + out.z * n; out.z = out.z * c - x * n; }
  return out;
}

export function buildSearchlights(list: readonly Searchlight[] | undefined): Searchlights | null {
  if (!list?.length) return null;
  const group = new THREE.Group(); group.name = 'Лучи прожекторов';
  const up = new THREE.Vector3(0, 1, 0), way = new THREE.Vector3();
  const rays = list.map((s) => {
    const long = Math.hypot(s.to[0] - s.from[0], s.to[1] - s.from[1], s.to[2] - s.from[2]);
    const g = new THREE.CylinderGeometry(s.radius[1], s.radius[0], long, 40, 1, true).translate(0, long / 2, 0);
    const uniforms = { uK: { value: 0 }, uT: { value: 0 }, uColor: { value: new THREE.Color(s.color) }, uLong: { value: long } };
    const m = new THREE.ShaderMaterial({
      uniforms, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false,
      vertexShader: /* glsl */ `varying vec3 vN, vV, vW; varying float vS; uniform float uLong;
        void main(){ vS = position.y / uLong; vec4 w = modelMatrix * vec4(position, 1.); vW = w.xyz; vec4 v = viewMatrix * w; vV = -v.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * v; }`,
      fragmentShader: /* glsl */ `varying vec3 vN, vV, vW; varying float vS; uniform float uK, uT; uniform vec3 uColor;
        float h(vec3 p){ return fract(sin(dot(p, vec3(12.99, 78.23, 37.72))) * 43758.55); }
        float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
          return mix(mix(mix(h(i), h(i + vec3(1,0,0)), f.x), mix(h(i + vec3(0,1,0)), h(i + vec3(1,1,0)), f.x), f.y), mix(mix(h(i + vec3(0,0,1)), h(i + vec3(1,0,1)), f.x), mix(h(i + vec3(0,1,1)), h(i + vec3(1,1,1)), f.x), f.y), f.z); }
        void main(){
          /* thick through the middle, thin at the rim: how squarely the side of the cone is met */
          float rim = abs(dot(normalize(vN), normalize(vV))), body = pow(rim, 3.2);
          float far = (.16 + .84 * exp(-5. * vS)) * (1. - smoothstep(.6, 1., vS)), haze = .62 + .55 * n3(vW * .33 + vec3(uT * .11, uT * .03, 0.)) * n3(vW * 1.1 - vec3(uT * .17, 0., uT * .06));
          /* it never covers the eye that stands in it */
          float near = smoothstep(.4, 3.5, length(vV));
          gl_FragColor = vec4(uColor * body * far * haze * near * uK * .3, 1.);
          #include <colorspace_fragment>
        }`,
    });
    const mesh = new THREE.Mesh(g, m); mesh.position.set(...s.from); mesh.frustumCulled = false; mesh.renderOrder = 6; group.add(mesh);
    return { s, mesh, uniforms, long };
  });
  const lit = rays.find((r) => r.s.lights), spot = lit ? new THREE.SpotLight(lit.s.color, 0, lit.long * 1.6, Math.atan2(lit.s.radius[1], lit.long) * 1.15, 0.45, 0) : null;
  if (spot && lit) { spot.position.set(...lit.s.from); group.add(spot, spot.target); }
  let dark = 0;
  const aim = (t: number): void => { for (const r of rays) { wayOf(r.s, t, way); if (r === lit && spot) spot.target.position.copy(way).add(spot.position); r.mesh.quaternion.setFromUnitVectors(up, way.normalize()); r.uniforms.uT.value = t; } };
  aim(0);
  return {
    group,
    light(k, outside) { dark = outside ? k : 0; group.visible = dark > 0.01; for (const r of rays) r.uniforms.uK.value = r.s.level * dark; if (spot && lit) spot.intensity = 1.5 * lit.s.level * dark; },
    update(t) { if (group.visible) aim(t); },
    dispose() { group.removeFromParent(); for (const r of rays) { r.mesh.geometry.dispose(); (r.mesh.material as THREE.Material).dispose(); } spot?.dispose(); },
  };
}
