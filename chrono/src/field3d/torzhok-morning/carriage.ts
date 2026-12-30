/* field3d/torzhok-morning/carriage.ts — G-8: a travelling coach of about 1800–1812, seen from an arm's length.
   Built after the general type only: no edition and no museum piece has been checked yet (briefs/torzhok-morning/shag-1/README.md), so
   the whole of it is marked a reconstruction. In short: a close body for four hung by leather braces
   from four C-springs over a perch carriage; the door's glass let down into the door on its strap; a folding iron step; the upper hind
   quarter blind, in black leather like the roof; an imperial on the roof and a trunk behind; the road's dust from the wheels up.
   Which carriage Kutuzov rode in on 16 (28) August 1812 no source of ours says: the whole of it is a reconstruction of the type.
   The coach drives toward +x; its near side (the door we see) looks to +z; the ground is y = 0. Everything is made once; `set` turns the
   wheels and lets the body ride on its braces: a function of the distance gone and of the second, nothing kept between frames. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/** the body's half-breadth; the door's opening; the floor inside; the seat's top (hind seat, looking forward) */
export const COACH = { half: 0.67, floor: 0.9, seat: 1.33, window: { x: [-0.27, 0.27] as const, y: [1.78, 2.38] as const }, door: [-0.34, 0.34] as const, hindSeat: -0.62, axles: [-1.28, 1.38] as const, wheels: [0.72, 0.53] as const, track: 0.8 };
const PAINT = 0x1c3a2a, LEATHER = 0x131211, OCHRE = 0xa87f2e, IRON = 0x2a2a2c, BRASS = 0xb08d45, LINING = 0x6f6a4e, WOOD = 0x3a2a1c;

class Kit {
  private readonly parts: THREE.BufferGeometry[] = [];
  add(g: THREE.BufferGeometry, color: number, shine = 0): this {
    const n = g.getAttribute('position').count, c = new THREE.Color(color), col = new Float32Array(3 * n), sh = new Float32Array(n).fill(shine); for (let i = 0; i < n; i++) { col[3 * i] = c.r; col[3 * i + 1] = c.g; col[3 * i + 2] = c.b; }
    const h = g.index ? g.toNonIndexed() : g; h.deleteAttribute('uv'); h.setAttribute('color', new THREE.BufferAttribute(col, 3)); h.setAttribute('shine', new THREE.BufferAttribute(sh, 1)); this.parts.push(h); return this;
  }
  box(w: number, h: number, d: number, at: [number, number, number], color: number, shine = 0, turn?: [number, number, number]): this { const g = new THREE.BoxGeometry(w, h, d); if (turn) g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...turn))); g.translate(...at); return this.add(g, color, shine); }
  /** a bar of a square section from one point to another */
  bar(a: [number, number, number], b: [number, number, number], w: number, color: number, shine = 0, h = w): this { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.BoxGeometry(w, h, A.distanceTo(B)); g.applyMatrix4(new THREE.Matrix4().lookAt(A, B, new THREE.Vector3(0, 1, 0)).setPosition(A.clone().add(B).multiplyScalar(0.5))); return this.add(g, color, shine); }
  rod(a: [number, number, number], b: [number, number, number], r: number, color: number, shine = 0, sides = 8): this { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), g = new THREE.CylinderGeometry(r, r, A.distanceTo(B), sides).rotateX(Math.PI / 2); g.applyMatrix4(new THREE.Matrix4().lookAt(B, A, new THREE.Vector3(0, 1, 0)).setPosition(A.clone().add(B).multiplyScalar(0.5))); return this.add(g, color, shine); }
  mesh(material: THREE.Material): THREE.Mesh { const m = new THREE.Mesh(mergeGeometries(this.parts)!, material); m.castShadow = m.receiveShadow = true; return m; }
}

/** paint, leather, iron and wood in one material: the colour and the gloss by the point, the dust by the height above the road */
function coachwork(dust: { value: number }): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    s.uniforms.uDust = dust;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float shine; varying float vShine; varying vec3 vAt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvShine = shine; vAt = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', /* glsl */ `#include <common>
      varying float vShine; varying vec3 vAt; uniform float uDust;
      float cw(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float cn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(cw(i), cw(i + vec2(1, 0)), f.x), mix(cw(i + vec2(0, 1)), cw(i + 1.), f.x), f.y); }
      float gDust;`)
      .replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      { /* the dust of the road: thick on the wheels and the perch, thinner up the panels, laid in streaks by the wind of the going; splashes behind the wheels */
        vec2 q = vec2(vAt.x + vAt.z, vAt.y); float n = .2 * cn(q * 5.) + .35 * cn(q * 31.) + .45 * cn(q * 113.), streak = cn(vec2(vAt.x * 2.2 - vAt.y * .8, vAt.y * 26. + vAt.z * 9.));
        gDust = uDust * clamp(smoothstep(1.75, .3, vAt.y) * (.3 + .62 * n) + .3 * smoothstep(1.4, .5, vAt.y) * streak + .1, 0., .93);
        diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.48, .40, .29) * (.8 + .4 * n), gDust); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(mix(.86, .3, vShine), .97, gDust);')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = step(1.5, vShine) * (1. - gDust);');
  };
  m.customProgramCacheKey = () => 'torzhok-coachwork'; return m;
}
/** the glass: one sees through it; the sky lies on it aslant; the dust has dried on it in the corners */
function glass(dust: { value: number }): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uDust: dust, uSky: { value: new THREE.Color(0xbfd0de) } },
    vertexShader: 'varying vec3 vN, vV; varying vec2 vU; void main(){ vU = uv; vec4 w = modelMatrix * vec4(position, 1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `varying vec3 vN, vV; varying vec2 vU; uniform float uDust; uniform vec3 uSky;
      float cw(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ float f = pow(1. - abs(dot(normalize(vN), normalize(vV))), 2.6); vec2 e = min(vU, 1. - vU); float corner = smoothstep(.16, .0, min(e.x, e.y)) + .5 * smoothstep(.3, 0., vU.y), d = uDust * clamp(.12 + .55 * corner + .12 * cw(floor(vU * 90.)), 0., .8);
        vec3 c = mix(uSky * (.55 + .6 * f), vec3(.5, .43, .33), d); gl_FragColor = vec4(c, clamp(.06 + .6 * f + .45 * d, 0., .85));
        #include <colorspace_fragment>
      }` });
}

/* the body's side as one looks at the near side: x forward, y up */
const SIDE: [number, number][] = [[-1.12, 1.04], [-0.98, 0.95], [-0.72, 0.885], [-0.4, 0.865], [0.4, 0.865], [0.72, 0.885], [0.98, 0.95], [1.12, 1.04], [1.2, 1.74], [1.15, 2.5], [1.05, 2.56], [-1.05, 2.56], [-1.15, 2.5], [-1.2, 1.74]];
const QUARTER: [number, number, number, number] = [0.44, 0.98, 1.84, 2.36];

function wheel(r: number, spokes: number): THREE.BufferGeometry {
  const k = new Kit(), rim = (r0: number, r1: number, w: number, color: number, shine: number): void => { const g = new THREE.LatheGeometry([new THREE.Vector2(r0, -w / 2), new THREE.Vector2(r1, -w / 2), new THREE.Vector2(r1, w / 2), new THREE.Vector2(r0, w / 2), new THREE.Vector2(r0, -w / 2)], 56).rotateX(Math.PI / 2); k.add(g, color, shine); };
  rim(r - 0.085, r - 0.012, 0.062, OCHRE, 0.25); rim(r - 0.014, r, 0.066, IRON, 1.6);
  k.add(new THREE.CylinderGeometry(0.105, 0.085, 0.3, 18).rotateX(Math.PI / 2), OCHRE, 0.2); k.add(new THREE.CylinderGeometry(0.06, 0.05, 0.1, 12).rotateX(Math.PI / 2).translate(0, 0, 0.19), IRON, 1.6); k.add(new THREE.CylinderGeometry(0.112, 0.112, 0.03, 18).rotateX(Math.PI / 2).translate(0, 0, 0.1), IRON, 1.6);
  for (let i = 0; i < spokes; i++) { const a = (i / spokes) * 2 * Math.PI, c = Math.cos(a), s = Math.sin(a); k.bar([c * 0.09, s * 0.09, 0.03], [c * (r - 0.08), s * (r - 0.08), -0.012], 0.034, OCHRE, 0.2, 0.05); }
  return (k.mesh(new THREE.MeshBasicMaterial()).geometry);
}

export interface Coach { group: THREE.Group; /** `gone` metres driven; `t` the second (the body rides on its braces); `sway` how hard it rides, 0 at rest */ set: (gone: number, t: number, sway: number) => void; triangles: number; dispose: () => void }
export function coach(dustOn = 0.85): Coach {
  const dust = { value: dustOn }, work = coachwork(dust), pane = glass(dust), group = new THREE.Group(), hung = new THREE.Group(), H = COACH.half, body = new Kit(), under = new Kit();
  /* ---- the body ---- */
  const outline = new THREE.Shape(SIDE.map(([x, y]) => new THREE.Vector2(x, y))), hole = (x0: number, x1: number, y0: number, y1: number, r = 0.035): THREE.Path => { const p = new THREE.Path(); p.moveTo(x0 + r, y0); p.lineTo(x1 - r, y0); p.quadraticCurveTo(x1, y0, x1, y0 + r); p.lineTo(x1, y1 - r); p.quadraticCurveTo(x1, y1, x1 - r, y1); p.lineTo(x0 + r, y1); p.quadraticCurveTo(x0, y1, x0, y1 - r); p.lineTo(x0, y0 + r); p.quadraticCurveTo(x0, y0, x0 + r, y0); return p; };
  const [wx0, wx1] = COACH.window.x, [wy0, wy1] = COACH.window.y; outline.holes.push(hole(wx0, wx1, wy0, wy1), hole(...QUARTER));
  /* (each wall's triangles are wound to face the way the wall looks: the triangulation of a shape with holes does not promise it) */
  const wall = (z: number, facing: number): THREE.BufferGeometry => { const g = new THREE.ShapeGeometry(outline, 6).toNonIndexed(), P = g.getAttribute('position'), N = g.getAttribute('normal'); for (let t = 0; t < P.count; t += 3) { const ax = P.getX(t + 1) - P.getX(t), ay = P.getY(t + 1) - P.getY(t), bx = P.getX(t + 2) - P.getX(t), by = P.getY(t + 2) - P.getY(t); if ((ax * by - ay * bx) * facing < 0) { const x = P.getX(t + 1), y = P.getY(t + 1); P.setXY(t + 1, P.getX(t + 2), P.getY(t + 2)); P.setXY(t + 2, x, y); } for (let k = 0; k < 3; k++) N.setXYZ(t + k, 0, 0, facing); } return g.translate(0, 0, z); };
  for (const z of [H, -H]) { body.add(wall(z, Math.sign(z)), PAINT, 1); body.add(wall(z - Math.sign(z) * 0.035, -Math.sign(z)), LINING, 0); }
  /* (the upper quarters and the roof in black leather, over the paint, a hair proud of it) */
  const upper = (x0: number, x1: number, z: number): void => { body.box(x1 - x0, 0.74, 0.004, [(x0 + x1) / 2, 2.16, z + Math.sign(z) * 0.003], LEATHER, 0.35); };
  for (const z of [H, -H]) { upper(-1.17, -0.37, z); }
  /* round the ends, under the floor and over the roof: a strip along the side's own outline, across the body */
  { const pos: number[] = [], n = SIDE.length; for (let i = 0; i < n; i++) { const [x0, y0] = SIDE[i]!, [x1, y1] = SIDE[(i + 1) % n]!; pos.push(x0, y0, H, x1, y1, H, x1, y1, -H, x0, y0, H, x1, y1, -H, x0, y0, -H); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals(); const col = new Kit(); void col; body.add(g, LEATHER, 0.3);
    /* painted panels over it below the waist, at both ends and under the floor */
    for (const s of [-1, 1]) body.bar([s * 1.125, 1.05, 0], [s * 1.203, 1.73, 0], 2 * H - 0.02, PAINT, 1, 0.012); }
  /* the floor, the two seats and their backs inside */
  body.box(2.1, 0.03, 2 * H - 0.05, [0, COACH.floor, 0], WOOD); for (const s of [-1, 1]) { body.box(0.5, 0.12, 2 * H - 0.08, [s * 0.86, COACH.seat - 0.06, 0], LINING); body.box(0.48, 0.3, 2 * H - 0.08, [s * 0.87, COACH.seat - 0.27, 0], LINING); body.box(0.1, 0.95, 2 * H - 0.08, [s * 1.1, 1.95, 0], LINING, 0, [0, 0, s * -0.07]); }
  /* mouldings: the waist rail, the door's two edges, the frames of the lights, the drip rail under the roof */
  for (const z of [H + 0.006, -H - 0.006]) {
    body.box(2.36, 0.028, 0.012, [0, 1.745, z], LEATHER, 0.4); body.box(2.24, 0.03, 0.02, [0, 2.545, z], LEATHER, 0.4);
    for (const x of COACH.door) body.box(0.008, 1.66, 0.006, [x, 1.7, z], 0x060807, 0.2);
    const frame = (x0: number, x1: number, y0: number, y1: number): void => { const w = 0.022; body.box(x1 - x0 + 2 * w, w, 0.014, [(x0 + x1) / 2, y0 - w / 2, z], LEATHER, 0.5); body.box(x1 - x0 + 2 * w, w, 0.014, [(x0 + x1) / 2, y1 + w / 2, z], LEATHER, 0.5); body.box(w, y1 - y0, 0.014, [x0 - w / 2, (y0 + y1) / 2, z], LEATHER, 0.5); body.box(w, y1 - y0, 0.014, [x1 + w / 2, (y0 + y1) / 2, z], LEATHER, 0.5); };
    frame(wx0, wx1, wy0, wy1); frame(...QUARTER);
    /* the handle of the door, brass, and the two hinges */
    body.rod([COACH.door[1] - 0.07, 1.66, z], [COACH.door[1] - 0.07, 1.66, z + Math.sign(z) * 0.035], 0.008, BRASS, 2); body.rod([COACH.door[1] - 0.115, 1.66, z + Math.sign(z) * 0.035], [COACH.door[1] - 0.03, 1.66, z + Math.sign(z) * 0.035], 0.0075, BRASS, 2);
    for (const y of [1.15, 1.62]) body.rod([COACH.door[0], y - 0.03, z], [COACH.door[0], y + 0.03, z], 0.009, IRON, 1.6);
  }
  /* the sill the arm lies on, inside the door's light, and the strap the glass is let down by */
  body.box(wx1 - wx0, 0.03, 0.075, [0, wy0 - 0.012, H - 0.02], WOOD, 0.4); body.box(0.045, 0.3, 0.004, [0.05, wy0 - 0.16, H - 0.05], 0x4a3a22, 0.1);
  /* the imperial on the roof, strapped; the roof a little rounded under it */
  body.box(1.5, 0.2, 0.98, [-0.05, 2.68, 0], LEATHER, 0.3); for (const x of [-0.5, 0.4]) body.box(0.05, 0.21, 1.0, [x, 2.682, 0], 0x4a3a22, 0.1);
  body.box(2.0, 0.025, 2 * H - 0.1, [0, 2.572, 0], LEATHER, 0.3);
  /* two lamps at the front corners */
  for (const z of [H + 0.07, -H - 0.07]) { body.box(0.11, 0.2, 0.11, [1.1, 2.12, z], IRON, 1.6); body.box(0.06, 0.07, 0.06, [1.1, 2.26, z], IRON, 1.6); body.bar([1.1, 2.1, z], [1.12, 2.1, Math.sign(z) * H], 0.02, IRON, 1.6); }
  /* the folding step, let down: two iron stays and the tread, with its second tread folded under */
  for (const z of [H, -H]) { const o = Math.sign(z); for (const x of [-0.2, 0.2]) under.bar([x, 0.88, z - o * 0.02], [x, 0.5, z + o * 0.2], 0.014, IRON, 1.6, 0.03); under.box(0.46, 0.014, 0.2, [0, 0.5, z + o * 0.2], IRON, 1.4); under.box(0.4, 0.012, 0.16, [0, 0.47, z + o * 0.2], IRON, 1.4); }
  /* ---- the carriage: axles, beds, the perch, the C-springs and their braces, the box, the hind platform with the trunk ---- */
  const [ax0, ax1] = COACH.axles, [r0, r1] = COACH.wheels, T = COACH.track;
  under.rod([ax0, r0, -T - 0.12], [ax0, r0, T + 0.12], 0.04, IRON, 1.6); under.rod([ax1, r1, -T - 0.12], [ax1, r1, T + 0.12], 0.04, IRON, 1.6);
  under.box(0.14, 0.13, 1.36, [ax0, r0 + 0.09, 0], OCHRE, 0.2); under.box(0.14, 0.12, 1.3, [ax1, r1 + 0.08, 0], OCHRE, 0.2); under.box(0.16, 0.1, 1.2, [ax1, r1 + 0.21, 0], OCHRE, 0.2);
  under.bar([ax0, r0 + 0.1, 0], [ax1, r1 + 0.2, 0], 0.1, OCHRE, 0.2, 0.11); for (const s of [-1, 1]) under.bar([ax0, r0 + 0.1, s * 0.55], [ax0 + 1.0, r0 + 0.02, s * 0.06], 0.045, OCHRE, 0.2);
  /* the fifth wheel under the front bed, the pole going forward to the horses */
  under.add(new THREE.TorusGeometry(0.36, 0.014, 6, 36).rotateX(Math.PI / 2).translate(ax1, r1 + 0.15, 0), IRON, 1.6); under.bar([ax1, r1 + 0.06, 0], [ax1 + 2.9, 0.92, 0], 0.07, OCHRE, 0.2); for (const s of [-1, 1]) under.bar([ax1 + 0.05, r1 + 0.06, s * 0.3], [ax1 + 0.75, r1 + 0.12, s * 0.04], 0.04, OCHRE, 0.2);
  under.box(0.07, 0.07, 1.5, [ax1 + 0.6, r1 + 0.13, 0], OCHRE, 0.2);
  const spring = (x: number, dir: number, z: number): void => {
    /* a C of steel leaves standing on the bed: thick at the foot, thin at the tip, which bends over toward the body */
    const cx = x + dir * 0.02, cy = 1.2, R = 0.34, n = 22; let prev: [number, number, number] | null = null;
    for (let i = 0; i <= n; i++) { const a = (-0.52 + (1.62 * i) / n) * Math.PI, p: [number, number, number] = [cx + dir * R * Math.cos(a) * (1 - 0.18 * (i / n)), cy + R * 1.12 * Math.sin(a), z]; if (prev) under.bar(prev, p, 0.062, IRON, 1.2, 0.05 - 0.032 * (i / n)); prev = p; }
    under.bar([cx + dir * 0.1, r0 > 0 ? 0.86 : 0.86, z], [cx + dir * 0.18, 0.84, z], 0.07, IRON, 1.2, 0.06);
    /* the brace: thick harness leather from the spring's tip down under the body's corner, with its buckle */
    const tip: [number, number, number] = [cx + dir * R * Math.cos(1.1 * Math.PI) * 0.82, cy + R * 1.12 * Math.sin(1.1 * Math.PI), z], at: [number, number, number] = [-dir * 1.0, 0.985, z]; void tip;
    const top: [number, number, number] = [prev![0], prev![1], z]; under.bar(top, [top[0] - dir * 0.05, 1.3, z], 0.075, 0x2a1d12, 0.15, 0.012); under.bar([top[0] - dir * 0.05, 1.3, z], at, 0.075, 0x2a1d12, 0.15, 0.012); under.box(0.05, 0.06, 0.085, [top[0] - dir * 0.05, 1.3, z], BRASS, 2);
  };
  for (const z of [0.56, -0.56]) { spring(ax0 - 0.34, -1, z); spring(ax1 + 0.16, 1, z); }
  under.box(0.7, 0.07, 1.2, [ax0 - 0.3, 0.83, 0], OCHRE, 0.2); under.box(0.6, 0.07, 1.2, [ax1 + 0.12, 0.83, 0], OCHRE, 0.2);
  for (const z of [0.56, -0.56]) { under.bar([ax0 - 0.3, 0.83, z], [ax0, r0 + 0.14, z], 0.05, IRON, 1.2); under.bar([ax1 + 0.12, 0.83, z], [ax1, r1 + 0.26, z], 0.05, IRON, 1.2); }
  /* the trunk behind, on the hind platform, under its straps; the coachman's box before, on iron stays, with the footboard */
  under.box(0.62, 0.05, 1.1, [ax0 - 0.32, 0.9, 0], WOOD, 0.1); under.box(0.56, 0.42, 0.98, [ax0 - 0.34, 1.135, 0], LEATHER, 0.25); for (const z of [-0.3, 0.3]) under.box(0.58, 0.43, 0.045, [ax0 - 0.34, 1.137, z], 0x4a3a22, 0.1);
  under.box(0.5, 0.1, 1.0, [ax1 + 0.22, 1.62, 0], LEATHER, 0.25); under.box(0.5, 0.26, 0.96, [ax1 + 0.22, 1.44, 0], OCHRE, 0.2); under.box(0.34, 0.03, 0.9, [ax1 + 0.62, 1.12, 0], WOOD, 0.1, [0, 0, 0.35]);
  for (const z of [0.42, -0.42]) { under.bar([ax1 + 0.05, 0.86, z], [ax1 + 0.1, 1.32, z], 0.03, IRON, 1.6); under.bar([ax1 + 0.4, 0.86, z], [ax1 + 0.36, 1.32, z], 0.03, IRON, 1.6); under.bar([ax1 + 0.42, 1.34, z], [ax1 + 0.74, 1.08, z], 0.03, IRON, 1.6); }
  const bodyMesh = body.mesh(work), underMesh = under.mesh(work); hung.add(bodyMesh);
  /* the glass: the door's let down till a hand's breadth stands over the sill; the front quarter's whole */
  const sheet = (x0: number, x1: number, y0: number, y1: number, z: number): THREE.Mesh => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0).translate((x0 + x1) / 2, (y0 + y1) / 2, z), pane); m.renderOrder = 3; return m; };
  for (const z of [H - 0.014, -H + 0.014]) hung.add(sheet(wx0, wx1, wy0 - 0.02, wy0 + 0.05, z), sheet(QUARTER[0], QUARTER[1], QUARTER[2], QUARTER[3], z));
  /* the blinds of green silk drawn on the far side, against the low sun of the evening before: the whole of the quarter's light, two
     thirds of the door's */
  { const silk = new THREE.MeshStandardMaterial({ color: 0x4d5f45, roughness: 0.85, side: THREE.DoubleSide }), blind = (x0: number, x1: number, y0: number, y1: number): THREE.Mesh => { const g = new THREE.PlaneGeometry(x1 - x0, y1 - y0, 14, 1), P = g.getAttribute('position'); for (let i = 0; i < P.count; i++) P.setZ(i, 0.006 * Math.sin(P.getX(i) * 70)); g.computeVertexNormals(); g.translate((x0 + x1) / 2, (y0 + y1) / 2, -H + 0.03); const m = new THREE.Mesh(g, silk); m.castShadow = m.receiveShadow = true; return m; };
    hung.add(blind(QUARTER[0] - 0.02, QUARTER[1] + 0.02, QUARTER[2] - 0.02, QUARTER[3] + 0.02), blind(wx0 - 0.02, wx1 + 0.02, wy0 + 0.2, wy1 + 0.02)); }
  group.add(hung, underMesh);
  const wg = [wheel(r0, 12), wheel(r1, 10)], wheels: THREE.Mesh[] = [];
  for (const [k, x] of COACH.axles.entries()) for (const s of [1, -1]) { const w = new THREE.Mesh(wg[k]!, work); w.position.set(x, COACH.wheels[k]!, s * T); w.scale.z = s; w.castShadow = w.receiveShadow = true; w.userData.r = COACH.wheels[k]!; wheels.push(w); group.add(w); }
  const set = (gone: number, t: number, sway: number): void => {
    for (const w of wheels) w.rotation.z = -gone / (w.userData.r as number);
    /* on its braces the body rocks fore and aft and from side to side, each at its own slow pace, and sinks a little at each rut */
    hung.position.set(0.012 * sway * Math.sin(t * 2.3 + 0.4), 0.014 * sway * Math.sin(t * 3.1) + 0.006 * sway * Math.sin(t * 7.3 + 1), 0.016 * sway * Math.sin(t * 1.7 + 2)); hung.rotation.set(0.012 * sway * Math.sin(t * 1.7 + 2), 0, 0.009 * sway * Math.sin(t * 2.3));
  };
  set(0, 0, 0);
  const count = (g: THREE.BufferGeometry): number => g.getAttribute('position').count / 3;
  return { group, set, triangles: count(bodyMesh.geometry) + count(underMesh.geometry) + 2 * (count(wg[0]!) + count(wg[1]!)) + 8, dispose: () => { bodyMesh.geometry.dispose(); underMesh.geometry.dispose(); wg.forEach((g) => g.dispose()); work.dispose(); pane.dispose(); hung.traverse((o) => { if (o instanceof THREE.Mesh && o.material === pane) o.geometry.dispose(); }); } };
}
