import * as T from 'three';
import sleeperPic from './sleeper.webp?url&no-inline';
import { FIRST, LATER } from './elements';
import { LIT, clear, cloud, flame, portion, type Finish } from './finish';
import type { Portion } from './load';
import { awake } from './awake';
import { COMES, DOUBT, FALL, NIGHT, burst, ease, smooth } from './hours';
import { nap, type Mark } from './nap';
import { lay } from './order';
import { strokes } from './signs';

/* dream.ts — the cloth of the desk under the feet of one a card tall. The unit is ten centimetres. The lightest stand nearest; kin stand in
   a row, the weights go away from the viewer, towards the lamp and towards the one who sleeps. Where each stands is told by order.ts. */
const STEP = { x: 1.24, z: 1.10 };
const LAMP = new T.Vector3(4.7, 2.45, -9.0);
const POND = new T.Vector3(.02, 0, .10), WET = .36;
const rnd = (n: number): number => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
/** where a row and a column cross. Two of a kind stand level, side by side; the farther rows a little wider, for the eye */
const cross = (column: number, row: number): T.Vector3 => new T.Vector3((column - .5) * STEP.x + (column ? .06 : -.06) * (1 + row * 1.9), 0, -row * STEP.z);
const ALL = lay([...FIRST, ...LATER]).places, spot = (sign: string): { column: number; row: number } => ALL.find((q) => q.sign === sign)!;
export const placeOf = (sign: string): T.Vector3 => { const p = spot(sign), i = FIRST.findIndex((q) => q.sign === sign); return cross(p.column, p.row).add(new T.Vector3((rnd(i) - .5) * .08, 0, (rnd(i + 40) - .5) * .08)); };

const pick = (p: { column: number; row: number }): { column: number; row: number } => ({ column: p.column, row: p.row });
const lathe = (p: [number, number][], seg = 48): T.LatheGeometry => new T.LatheGeometry(p.map(([r, y]) => new T.Vector2(Math.max(r, 1e-4), y)), seg);
/** a turned outline with its corners eased */
const eased = (p: [number, number][]): [number, number][] => { let q = p; for (let k = 0; k < 2; k++) { const n: [number, number][] = [q[0]!]; for (let i = 1; i < q.length; i++) { const [a, b] = [q[i - 1]!, q[i]!]; n.push([a[0] * .78 + b[0] * .22, a[1] * .78 + b[1] * .22], [a[0] * .22 + b[0] * .78, a[1] * .22 + b[1] * .78]); } n.push(q[q.length - 1]!); q = n; } return q; };

export async function dream(renderer: T.WebGLRenderer, all: Portion[], plain: boolean) {
  const scene = new T.Scene();
  scene.background = new T.Color(.0065, .0060, .0075); scene.fog = new T.FogExp2(new T.Color(.0080, .0070, .0078), .044);
  /* what bright things mirror: a warm lamp ahead, a tall blue window behind the eye, a dark room between */
  {
    const r = new T.Scene(), box = (x: number, y: number, z: number, w: number, h: number, c: [number, number, number]): void => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(...c), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); r.add(m); };
    r.background = new T.Color(.020, .017, .020);
    box(5.0, 2.9, -9.5, 3.0, 1.6, [26, 14, 5.2]); box(5.0, 1.0, -9.5, .9, 1.2, [9, 4.2, 1.4]); box(0, 7, -11, 30, 8, [.34, .19, .095]);
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) box(-4.2 + i * 3.1, 3.2 + j * 3.3, 11, 2.7, 2.9, [.66, .84, 1.16]);
    box(0, -2, 0, 40, 40, [.016, .030, .020]);
    const g = new T.PMREMGenerator(renderer); scene.environment = g.fromScene(r, .015).texture; g.dispose();
  }
  const lamp = new T.SpotLight(new T.Color(1, .60, .275), 820, 0, 1.0, .6, 2);
  lamp.position.copy(LAMP); lamp.target.position.set(-.3, 0, -1.6); lamp.castShadow = true; lamp.shadow.mapSize.set(plain ? 2048 : 4096, plain ? 2048 : 4096); lamp.shadow.camera.near = 4; lamp.shadow.camera.far = 22; lamp.shadow.bias = -.00008; lamp.shadow.normalBias = .010; lamp.shadow.radius = 5;
  LIT.lamp.value.copy(LAMP); LIT.glow.value.setRGB(1, .60, .275).multiplyScalar(820 / Math.PI);
  const window_ = new T.DirectionalLight(new T.Color(.40, .60, 1), .30); window_.position.set(-2.2, 6, 9);
  const own = new T.PointLight(new T.Color(1, 1, 1), 0, 0, 2);                 // what burns lights its neighbours
  /* under its shade a lamp lights its own foot and the cloth about it */
  const foot = new T.PointLight(new T.Color(1, .60, .275), 150, 12, 2); foot.position.set(LAMP.x - .1, 2.5, LAMP.z - .1);
  const flash = new T.PointLight(new T.Color(.92, .96, 1), 0, 9, 2);
  scene.add(lamp, lamp.target, window_, own, foot, flash);

  const cloth = nap(plain); scene.add(cloth.group);
  cloth.uniforms.lamp.value = LAMP; cloth.uniforms.glow.value.copy(LIT.glow.value); cloth.uniforms.pond.value.set(POND.x, POND.z, WET, 0);
  /* a sign in front of each, larger the farther it stands; a stroke of chalk joins two of a kind */
  const marks: Mark[] = FIRST.map((e, i) => { const p = placeOf(e.sign), r = spot(e.sign).row; return { text: `${e.sign} = ${String(e.weight).replace('.', ',')}`, x: p.x + (p.x > 0 ? .06 : -.06), z: -r * STEP.z + .37, high: .150 * (1 + .15 * r), turn: (rnd(i + 9) - .5) * .10 }; });
  for (let r = 0; r < 7; r++) marks.push({ line: [cross(0, r).x + .36 + .05 * r, cross(1, r).x - .40 - .05 * r], text: '', x: 0, z: -r * STEP.z + .37, high: .150 * (1 + .15 * r), turn: 0 });
  cloth.signs(marks);
  const desk = await awake(scene, cross, [...FIRST.map((e) => ({ sign: e.sign, ...pick(spot(e.sign)) })), ...['Zn', 'Se', 'Br'].map((g) => ({ sign: g, ...pick(spot(g)) }))]);

  /* the portions, one body each */
  const things: Record<string, { at: T.Vector3; body: T.Group; skin: Finish[]; r: number; deep: number; slab?: { m: T.Object3D; low: number; far: number }; with?: T.Object3D }> = {};
  FIRST.forEach((e, i) => {
    const body = new T.Group(), skin: Finish[] = [], at = placeOf(e.sign); let r = .15;
    let slab: { m: T.Object3D; low: number; far: number } | undefined;
    for (const p of all.filter((q) => q.item === e.sign)) {
      const m = portion(p.kind === 'wax' ? (e.sign === 'P' ? .22 : .7) : p.kind === 'crystal' ? 1.35 : 0, p.kind === 'crystal' ? .15 : e.sign === 'Li' || e.sign === 'Na' ? .55 : 1), x = new T.Mesh(p.geometry, m);
      x.castShadow = true; x.receiveShadow = e.sign !== 'Li' && e.sign !== 'Na'; skin.push(m);      // soft lumps of few corners would lie in their own shade
       p.geometry.computeBoundingBox(); const b = p.geometry.boundingBox!;
      if (p.kind === 'slab') { const h = new T.Group(); x.position.set(0, -b.min.y, -b.max.z); h.position.set(0, b.min.y, b.max.z); h.add(x); body.add(h); slab = { m: h, low: b.min.y, far: b.max.z }; continue; }
      body.add(x); r = Math.max(b.max.x - b.min.x, b.max.z - b.min.z) / 2;
    }
    body.position.copy(at); body.rotation.y = rnd(i + 70) * 6.28;
    scene.add(body); things[e.sign] = { at, body, skin, r, deep: .35 + .65 * Math.sqrt(e.weight / 35.5), slab };
  });
  things.Li!.body.rotation.y = .20; things.Na!.body.rotation.y = -.16; things.Al!.body.rotation.y = .5; things.Mg!.body.rotation.y = -.5; things.F!.body.rotation.y = .9; things.C!.body.rotation.y = .4;

  /* glass: three gases in bottles, the jar of the phosphorus, a pane by the spar */
  const glassy = clear({ tint: 0xbfd2c4, thin: .06, edge: .80 }), stop = clear({ tint: 0xc9d8cc, thin: .16, edge: .7 });
  const bottle = lathe(eased([[0, .012], [.15, .012], [.172, .03], [.172, .30], [.15, .365], [.075, .405], [.066, .43], [.066, .475], [.088, .49], [.088, .505], [.066, .508], [.056, .49], [.056, .43], [.066, .40], [.142, .355], [.162, .30], [.162, .04], [0, .034]]));
  const stopper = lathe(eased([[0, .43], [.050, .43], [.055, .50], [.058, .512], [.088, .530], [.092, .56], [.070, .590], [0, .596]]));
  const vessel = (sign: string, dx: number, open: boolean): T.Group => { const g = new T.Group(), b = new T.Mesh(bottle, glassy), s = new T.Mesh(stopper, stop); b.renderOrder = 5; s.renderOrder = 6; s.visible = !open; b.castShadow = true; b.customDepthMaterial = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking, alphaHash: true, opacity: .25, transparent: true }); g.add(b, s); g.position.set(dx, 0, 0); things[sign]!.body.add(g); things[sign]!.r = .19; things[sign]!.deep = .7; return g; };
  vessel('N', 0, true); vessel('O', 0, true); vessel('Cl', 0, true);
  const jar = new T.Mesh(lathe(eased([[0, .01], [.150, .01], [.165, .025], [.165, .40], [.172, .418], [.160, .425], [.152, .40], [.152, .035], [0, .028]])), clear({ tint: 0xc4d6c8, thin: .08, edge: .85 })); jar.renderOrder = 5; things.P!.body.add(jar);
  const level = new T.Mesh(new T.CircleGeometry(.152, 40).rotateX(-Math.PI / 2).translate(0, .37, 0), clear({ tint: 0x8fa89a, thin: .10, edge: .5, rough: .02 })); level.renderOrder = 4; things.P!.body.add(level);
  /* a watch glass by the spar: what comes off it dims the glass, and that is all that was ever seen of fluorine then */
  const paneGlass = clear({ tint: 0xc4d6cc, thin: .05, edge: .72, frost: true }), pane = new T.Mesh(lathe([[0, .0], [.05, .003], [.10, .014], [.15, .034], [.153, .039], [.146, .037], [.10, .019], [.05, .008], [0, .005]], 56), paneGlass); pane.position.set(.27, .125, .13); pane.rotation.set(1.02, 0, -.30, 'YXZ'); pane.renderOrder = 6; things.F!.body.rotation.y = 0; { const g = new T.Group(); g.position.copy(things.F!.at); g.add(pane); scene.add(g); things.F!.with = g; }
  /* melted snow: on wool it does not soak in but stands, a lens with a swollen edge */
  const water = (() => { const g = new T.CircleGeometry(1, 180, 0).toNonIndexed(); g.dispose(); const R = 40, S = 160, v: number[] = [], ix: number[] = [];
    for (let j = 0; j <= R; j++) for (let i = 0; i < S; i++) { const a = i / S * Math.PI * 2, q = Math.pow(j / R, .6), w = WET * (1 + .10 * Math.sin(a * 2 + 1) + .06 * Math.sin(a * 3 + 2.4) + .025 * Math.sin(a * 7)); v.push(Math.cos(a) * w * q, .058 * Math.pow(1 - Math.pow(q, 7), .5), Math.sin(a) * w * q); if (j) { const n = (i + 1) % S, a0 = (j - 1) * S; ix.push(a0 + i, a0 + n, j * S + i, a0 + n, j * S + n, j * S + i); } }
    const m = new T.BufferGeometry(); m.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); m.setIndex(ix); m.computeVertexNormals(); return m; })();
  const drops = { value: Array.from({ length: 4 }, () => new T.Vector4(0, 0, 0, 0)) };
  const wet = clear({ tint: 0x1c3a2c, thin: .26, edge: .22, rough: .015 }); wet.envMapIntensity = 2.6;
  { const was = wet.onBeforeCompile; wet.onBeforeCompile = (s, r) => { was.call(wet, s, r); s.uniforms.drops = drops; s.fragmentShader = s.fragmentShader.replace('varying vec3 vL, vW;', 'varying vec3 vL, vW; uniform vec4 drops[4];')
    /* rings that run from what moves on it */
    .replace('#include <normal_fragment_maps>', `{ vec3 nw = normalize((vec4(normal, 0.) * viewMatrix).xyz); vec2 g = vec2(0.); for (int i = 0; i < 4; i++) { vec4 d = drops[i]; vec2 v = vW.xz - d.xy; float q = length(v); g += v / max(q, .004) * cos(q * 150. - time * d.w) * d.z * exp(-q * 9.); } g += (vec2(n3(vec3(vW.xz * 13., time * .5)), n3(vec3(vW.zx * 13. + 7., time * .5))) - .5) * .05; nw = normalize(nw + vec3(g.x, 0., g.y)); normal = normalize((viewMatrix * vec4(nw, 0.)).xyz); }`); }; }
  const pond = new T.Mesh(water, wet); pond.position.copy(POND); pond.renderOrder = 3; scene.add(pond);

  /* crumbs that go to work: of lithium and of sodium on the water, charcoal, a pinch of beryllium, the ribbon, sulphur */
  const metal = (rough: number, c: number): T.MeshStandardMaterial => new T.MeshStandardMaterial({ color: c, metalness: 1, roughness: rough });
  const chip = new T.Mesh(new T.IcosahedronGeometry(.044, 1).scale(1.4, .8, 1), metal(.55, 0x9b958b)), ball = new T.Mesh(new T.SphereGeometry(.032, 32, 20), metal(.08, 0xf2eee6)); chip.castShadow = ball.castShadow = true; scene.add(chip, ball);
  const emberPart = all.find((p) => p.item === 'ember')!, emberSkin = portion(0), ember = new T.Mesh(emberPart.geometry, emberSkin); ember.position.set(things.C!.at.x + .22, .004, things.C!.at.z + .10); ember.castShadow = true; scene.add(ember);
  const bark = new T.MeshStandardMaterial({ color: 0x9a6f43, roughness: .85 }), burnt = new T.MeshStandardMaterial({ color: 0x14100d, roughness: .95 });
  const splint = (x: number, z: number, turn: number): T.Group => { const g = new T.Group(), a = new T.Mesh(new T.BoxGeometry(.016, .62, .026), bark), b = new T.Mesh(new T.BoxGeometry(.015, .09, .024), burnt); a.position.y = .31; b.position.y = .655; a.castShadow = b.castShadow = true; g.add(a, b); g.position.set(x, 0, z); g.rotation.set(0, turn, -.55); scene.add(g); return g; };
  const splints = { N: splint(things.N!.at.x - .33, things.N!.at.z + .05, 0), O: splint(things.O!.at.x - .33, things.O!.at.z + .05, 0) };
  const tip = (s: string): T.Vector3 => new T.Vector3(things[s]!.at.x - .33 + Math.sin(.55) * .69, Math.cos(.55) * .69, things[s]!.at.z + .05);
  const fires = { N: flame([.13, .28], 'wood', 6), Be: flame([.20, .26], 'magnesium', 2), Mg: flame([.24, .34], 'magnesium', 12), O: flame([.15, .34], 'wood', 3), Na: flame([.11, .20], 'sodium', 8), S: flame([.17, .27], 'sulphur', 5) };
  fires.O.mesh.position.copy(tip('O')).y -= .03; fires.N.mesh.position.copy(tip('N')).y -= .03; fires.S.mesh.position.set(things.S!.at.x + .26, .03, things.S!.at.z + .10); for (const f of Object.values(fires)) scene.add(f.mesh);
  /* what beryllium and magnesium leave alike: a white earth */
  const earths = (['Be', 'Mg'] as const).map((g, n) => { const q = new T.CircleGeometry(.115, 60, 0), R2 = new T.PlaneGeometry(.30, .30, 44, 44).rotateX(-Math.PI / 2), a = R2.attributes.position as T.BufferAttribute; q.dispose(); for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), r = Math.hypot(x, z) / (.115 * (1 + .16 * Math.sin(Math.atan2(z, x) * 3 + n * 2) + .08 * Math.sin(Math.atan2(z, x) * 7))); a.setY(i, Math.max(-.03, .060 * Math.pow(Math.max(0, 1 - r), .85) - (r > 1 ? .03 : 0) + .010 * (rnd(i + n) - .5) * Math.max(0, 1 - r * .8))); } R2.computeVertexNormals();
    const m = new T.Mesh(R2, new T.MeshStandardMaterial({ color: 0xe9e8e2, roughness: 1 })); m.position.set(things[g]!.at.x + (n ? -.34 : .30), .012, things[g]!.at.z + .12); m.castShadow = m.receiveShadow = true; scene.add(m); return m; });
  fires.Be.mesh.position.copy(earths[0]!.position); fires.Mg.mesh.position.copy(earths[1]!.position);
  const crumb = new T.Mesh(new T.IcosahedronGeometry(.036, 1), new T.MeshStandardMaterial({ color: 0xd8b41e, roughness: .4 })); crumb.position.set(things.S!.at.x + .26, .022, things.S!.at.z + .10); scene.add(crumb);

  const mist = cloud(46, 0xe9e4da, { size: .16, dense: .34 }), smoke = cloud(18, 0xcfc9c0, { size: .17, dense: .55 }), green = cloud(70, 0xa6c62a, { size: .40, dense: .62, shine: 0 });
  /* flakes and dust that a blow throws up */
  const puff = cloud(80, 0xd8d6d0, { size: .20, dense: .30 }), brown = cloud(26, 0x7a5236, { size: .22, dense: .5 });
  scene.add(mist.mesh, smoke.mesh, green.mesh, puff.mesh, brown.mesh);

  /* snow: it comes from the window over the dreamer's head, and the lamp lights each flake from behind */
  const N = 2600, sg = new T.BufferGeometry(), sp = new Float32Array(N * 3), sk = new Float32Array(N); for (let i = 0; i < N; i++) { sp[i * 3] = (rnd(i) - .5) * 13; sp[i * 3 + 1] = rnd(i + .3) * 7; sp[i * 3 + 2] = -9.5 + rnd(i + .6) * 11.5; sk[i] = rnd(i + .8); }
  sg.setAttribute('position', new T.BufferAttribute(sp, 3)); sg.setAttribute('k', new T.BufferAttribute(sk, 1));
  const tall = { value: 1080 }, snow = new T.Points(sg, new T.ShaderMaterial({ uniforms: { ...LIT, tall }, transparent: true, depthWrite: false, blending: T.AdditiveBlending,
    vertexShader: `attribute float k; uniform float time, tall; varying float vK; varying vec3 vW; void main() { vec3 p = position; p.y = mod(p.y - time * (.16 + .16 * k), 7.); p.x += .28 * sin(time * (.4 + .5 * k) + k * 40.); p.z += .20 * cos(time * (.3 + .4 * k) + k * 70.); vK = k; vW = p; vec4 v = viewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * v; gl_PointSize = clamp((.012 + .026 * k * k) * tall / -v.z * 1.4, 1.2, 60.); }`,
    fragmentShader: `uniform vec3 lamp, glow; varying float vK; varying vec3 vW; void main() { vec2 p = gl_PointCoord * 2. - 1.; float r = length(p), a = atan(p.y, p.x); float s = smoothstep(1., .25, r + .16 * sin(a * 6. + vK * 30.)); vec3 L = lamp - vW, V = normalize(vW - cameraPosition); float d2 = dot(L, L); float near = smoothstep(.35, 1.3, distance(vW, cameraPosition));
      gl_FragColor = vec4((vec3(.012, .018, .030) + glow / d2 * (.010 + .13 * pow(max(0., dot(normalize(L), V)), 6.))) * s * near, 1.); }` })); snow.frustumCulled = false; snow.renderOrder = 9; scene.add(snow);

  /* the lamp, a tower: porcelain, brass, a chimney, a white shade with the light in it */
  {
    const g = new T.Group(), brass = metal(.32, 0xc99a4e), china = new T.MeshStandardMaterial({ color: 0x2c4a5e, roughness: .22 });
    const add = (p: [number, number][], m: T.Material): T.Mesh => { const x = new T.Mesh(lathe(eased(p), 72), m); g.add(x); return x; };
    add([[0, 0], [.82, 0], [.86, .10], [.70, .20], [.34, .30], [.24, .46]], brass); add([[.24, .44], [.60, .70], [.72, 1.05], [.60, 1.45], [.30, 1.66]], china); add([[.30, 1.64], [.40, 1.70], [.38, 1.90], [.22, 1.96], [.20, 2.12]], brass);
    const shade = new T.MeshBasicMaterial({ side: T.DoubleSide, toneMapped: false }); shade.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <opaque_fragment>', 'float h = (vH - 2.55) / 1.45; gl_FragColor = vec4(mix(vec3(5.6, 2.9, 1.05), vec3(1.9, .74, .20), smoothstep(.0, 1., h)) * (.82 + .3 * exp(-pow((h - .28) * 3.2, 2.))), 1.);'); };
    add([[1.36, 2.55], [1.30, 2.78], [1.02, 3.42], [.56, 3.90], [.44, 4.0]], shade); add([[.20, 2.1], [.26, 2.4], [.20, 3.1], [.17, 4.7]], clear({ tint: 0xffe0b0, thin: .10, edge: .5 }));
    const wick = new T.Mesh(new T.SphereGeometry(.17, 20, 16).scale(.8, 1.7, .8), new T.MeshBasicMaterial({ color: new T.Color(26, 14, 5) })); wick.position.y = 2.55; g.add(wick);
    g.scale.setScalar(.80); g.position.set(LAMP.x + .25, 0, LAMP.z - .85); scene.add(g);
  }
  /* what lies about his desk: ink, a steel pen, letters, books — ours, they are far and soft */
  {
    /* the backs of letters with columns of differences of weights (that he reckoned so on a letter of that day: Scerri; whose numbers stand where is ours) */
    const sums = (n: number): T.CanvasTexture => { const c = document.createElement('canvas'); c.width = 512; c.height = 720; const g = c.getContext('2d')!; g.fillStyle = '#d8ccb0'; g.fillRect(0, 0, 512, 720);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(110,84,48,${(.05 * rnd(i + n)).toFixed(3)})`; g.fillRect(rnd(i + n * 3) * 512, rnd(i + n * 5) * 720, 2 + 40 * rnd(i + 9), 1 + 2 * rnd(i + 4)); }
      g.strokeStyle = 'rgba(44,32,30,.86)'; g.lineCap = 'round'; const rows = ['23', '7', '16', '39', '24', '15', '85,4', '65,2', '20,2', '133', '112', '21'];
      rows.forEach((w, i) => { const { lines } = strokes(w, i + n * 31), x = 60 + (i % 3) * 150 + rnd(i + n) * 20, y = 130 + Math.floor(i / 3) * 140 + rnd(i) * 26; for (const l of lines) { g.lineWidth = 3 + 2 * rnd(i + l.length); g.beginPath(); l.forEach((p, k) => (k ? g.lineTo(x + p[0] * 62, y + p[1] * 62) : g.moveTo(x + p[0] * 62, y + p[1] * 62))); g.stroke(); } if (i % 3 === 2) { g.lineWidth = 2; g.beginPath(); g.moveTo(40, y + 34); g.lineTo(300 + rnd(i) * 120, y + 28); g.stroke(); } });
      const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };
    const paper = (x: number, z: number, w: number, d: number, turn: number, y: number, n: number): void => { const q = new T.PlaneGeometry(w, d, 40, 40).rotateX(-Math.PI / 2), a = q.attributes.position as T.BufferAttribute; for (let i = 0; i < a.count; i++) a.setY(i, .035 * Math.pow(Math.abs(a.getX(i) / w * 2), 3) * (.65 + .35 * a.getZ(i) / d * 2) + .010 * Math.sin(a.getX(i) * 3 + n) + .008 * Math.sin(a.getZ(i) * 4 + n * 2)); q.computeVertexNormals(); const m = new T.Mesh(q, new T.MeshStandardMaterial({ map: sums(n), color: 0xe9e0cc, roughness: .9, side: T.DoubleSide })); m.position.set(x, y + .05, z); m.rotation.y = turn; m.castShadow = m.receiveShadow = true; scene.add(m); };
    paper(-3.5, -4.9, 1.7, 2.4, .4, .01, 1); paper(-2.95, -5.9, 1.7, 2.4, -.25, .03, 2); paper(3.7, -4.6, .75, 1.1, .5, .012, 3); paper(3.35, -3.5, .75, 1.1, -.2, .012, 4); paper(4.0, -2.6, .75, 1.1, .15, .012, 5);
    const ink = new T.Mesh(lathe(eased([[0, 0], [.46, 0], [.50, .08], [.50, .46], [.36, .58], [.20, .62], [.20, .78], [.26, .80], [.15, .81], [.14, .5], [0, .5]])), new T.MeshStandardMaterial({ color: 0x10151c, roughness: .12 })); ink.position.set(-2.75, -.03, -3.4); ink.castShadow = true; scene.add(ink);
    const pen = new T.Mesh(new T.CylinderGeometry(.045, .032, 1.9, 20).rotateZ(Math.PI / 2), new T.MeshStandardMaterial({ color: 0x5a2f1b, roughness: .4 })); pen.position.set(-2.35, .05, -2.0); pen.rotation.y = .5; pen.castShadow = true; scene.add(pen);
    /* three books, worn: boards, a round back, the leaves between them */
    let y = 0; for (const [i, [w, h, c, t]] of ([[4.6, .62, 0x3a1c12, .10], [4.3, .46, 0x17231f, -.13], [3.9, .66, 0x40301c, .07]] as const).entries()) {
      const b = new T.Group(), board = new T.MeshStandardMaterial({ color: c, roughness: .62 }), leaves = new T.MeshStandardMaterial({ color: 0x8f7f5f, roughness: .95 });
      const put = (g: T.BufferGeometry, m: T.Material, px: number, py: number): void => { const q = new T.Mesh(g, m); q.position.set(px, py, 0); q.castShadow = q.receiveShadow = true; b.add(q); };
      put(new T.BoxGeometry(w * .55, .05, 1.95), board, 0, .025); put(new T.BoxGeometry(w * .55, .05, 1.95), board, 0, h - .025); put(new T.BoxGeometry(w * .52, h - .1, 1.80), leaves, -.03, h / 2); put(new T.CylinderGeometry(h / 2, h / 2, 1.95, 28, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-Math.PI / 2).scale(.45, 1, 1), board, w * .275, h / 2);
      b.position.set(-6.9 + i * .1, y, -8.6); b.rotation.y = t + .5; scene.add(b); y += h; }
  }
  cloth.dent(15, { x: -2.75, z: -3.4, r: .52, deep: 1 }); cloth.dent(16, { x: LAMP.x + .25, z: LAMP.z - .85, r: .72, deep: 1 });
  /* he sleeps: himself, seen by himself; his breath is the wind here */
  const pic = await new T.TextureLoader().loadAsync(sleeperPic); pic.colorSpace = T.SRGBColorSpace;
  const breathing = { value: 0 }, he = new T.Mesh(new T.PlaneGeometry(12.4, 6.2, 40, 24).translate(0, 3.1, 0), new T.MeshBasicMaterial({ map: pic, transparent: true, depthWrite: false, fog: false, toneMapped: false }));
  he.material.onBeforeCompile = (s) => { s.uniforms.breathing = breathing; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float breathing;').replace('#include <begin_vertex>', 'vec3 transformed = position; { vec2 b = (position.xy - vec2(.35, 3.75)) / vec2(2.5, 1.35); float k = exp(-dot(b, b)); transformed.y += .085 * breathing * k; transformed.x += .030 * breathing * k * b.x; transformed.y += .018 * breathing * exp(-dot((position.xy - vec2(-.1, 2.6)) / 1.2, (position.xy - vec2(-.1, 2.6)) / 1.2)); }'); };
  he.material.color.setRGB(.74, .74, .78); he.position.set(-2.6, -.62, -12.9); he.renderOrder = -1; scene.add(he);

  const v = new T.Vector3(), over = new T.Vector3(), home = things.Na!.at.clone(), next = cross(0, 7), over_ = new T.Color();
  /** where sodium is before it touches: on along the line, a halt, and back over all of them to the first */
  const sodium = (t: number, out: T.Vector3): T.Vector3 => {
    const k = ease(DOUBT.turns, COMES.Na! - .34, t), fell = Math.min(1, (t - DOUBT.from) / (DOUBT.halts - DOUBT.from)), y0 = 4.6 - 3.3 * (1 - (1 - fell) ** 2) + .05 * Math.sin((t - DOUBT.halts) * 5) * Math.exp(-(t - DOUBT.halts) * 1.2) * (t > DOUBT.halts ? 1 : 0);
    out.set(next.x + (home.x - next.x) * k + .55 * Math.sin(k * Math.PI), y0 + 1.15 * Math.sin(k * Math.PI) - .10 * k, next.z + (home.z - next.z) * k);
    const d = Math.max(0, (t - (COMES.Na! - .34)) / .34); if (d > 0) out.set(home.x, 1.2 * (1 - d * d), home.z); return out;
  };
  return {
    scene, cloth, things, tall,
    /** the night at a moment, `t` seconds from its first look; answers how the ground shakes the one who stands on it */
    step(t: number): number {
      LIT.time.value = t; const asleep = t > NIGHT.shut + .28; desk.step(t); lamp.shadow.normalBias = asleep ? .010 : .045; lamp.shadow.bias = asleep ? -.00008 : -.0004;
      const br = Math.sin(t * 1.35); breathing.value = br; cloth.uniforms.breath.value = asleep ? .35 + .5 * Math.max(0, br) : 0;
      cloth.uniforms.grow.value = asleep ? .22 + .78 * ease(NIGHT.opens - .2, NIGHT.stands - .4, t) : .10;
      he.visible = snow.visible = pond.visible = asleep; cloth.uniforms.pond.value.z = asleep ? WET : .0005;
      let jolt = 0, near = 99, by = 'Li'; const w = cloth.uniforms.wrote.value;
      FIRST.forEach((e, i) => {
        const g = things[e.sign]!, a = t - COMES[e.sign]!, soft = e.volume === null && e.sign !== 'F' || e.sign === 'P', from = e.sign === 'Na' ? DOUBT.from - COMES.Na! : -FALL;
        g.body.visible = a > from; if (g.with) g.with.visible = a > .15;
        if (e.sign === 'Na' && a < 0) { sodium(t, g.body.position); g.body.rotation.set(.35 * Math.sin(t * 1.9) * Math.min(1, -a), -.16 + a * 1.1 * smooth(0, 1, -a), .25 * Math.sin(t * 1.3) * Math.min(1, -a)); }
        else { const f = Math.max(0, -a / FALL); g.body.position.set(g.at.x, -.012 + (soft ? 1.5 * f * f * (3 - 2 * f) : 3.9 * (1 - (1 - f) ** 2)), g.at.z); if (e.sign === 'Na') g.body.rotation.set(0, -.16, 0); }
        const hit = a < 0 ? 0 : Math.min(1, a / .07) * (1 + .30 * burst(.05, .04, .16, a)); const open_ = g.slab ? smooth(.4, .75, a) : 0; cloth.dent(i, { x: g.at.x, z: g.at.z + .13 * open_, r: g.r * 1.02 + .12 * open_, deep: Math.min(1, g.deep * hit) });
        if (a >= 0) { if (a < near) { near = a; by = e.sign; } jolt += (soft ? .3 : 1) * e.weight / 35 * Math.exp(-a / .16) * Math.sin(a * 42) * .020; }
        const say = ({ Li: 1.75, Na: 1.7, Be: .85, B: .40 } as Record<string, number>)[e.sign] ?? (spot(e.sign).column ? .45 : .70); w[i] = a < say ? -1 : 1.05 * smooth(0, 1, (a - say) / .75);
        if (spot(e.sign).column) w[14 + spot(e.sign).row] = a < say + .55 ? -1 : 1.05 * smooth(0, 1, (a - say - .55) / (e.sign === 'Na' ? .7 : .4));
        if (g.slab) { const k = Math.min(1, Math.max(0, (a - .34) / .44)); g.slab.m.rotation.x = 1.43 * k * k * (1 - .10 * Math.sin(k * Math.PI)) + (k >= 1 ? -.07 * Math.abs(Math.sin((a - .78) * 13)) * Math.exp(-(a - .78) * 6) : 0); g.slab.m.position.set(0, g.slab.low + .030 * k, g.slab.far + .02 * k); for (const s of g.skin) s.own.dull.value = (e.sign === 'Li' ? .66 : .62) * smooth(1.2, e.sign === 'Li' ? 8.5 : 6, a); }
      });
      if (near < 90) cloth.uniforms.shock.value.set(things[by]!.at.x, things[by]!.at.z, near, things[by]!.deep);
      /* a crumb leaps from each fresh cut into the water. Lithium keeps by its bank and hisses; sodium runs, a ball, and its wake with it */
      const li = t - COMES.Li!, na = t - COMES.Na!, leap = (a: number, from: T.Vector3, to: T.Vector3, out: T.Vector3): void => { const k = Math.min(1, Math.max(0, a / .42)); out.lerpVectors(from, to, k); out.y += .42 * 4 * k * (1 - k); };
      chip.visible = li > 1.05; v.set(POND.x - .17 + .012 * Math.sin(t * 2.1), .066, POND.z + .06 + .010 * Math.cos(t * 1.7)); leap(li - 1.05, over.set(things.Li!.at.x + .05, .10, things.Li!.at.z + .18), v, chip.position); chip.rotation.set(0, t * .3, 0); chip.scale.setScalar(1 - .45 * smooth(2, 24, li));
      const run = (s: number, out: T.Vector3): T.Vector3 => { const a = s * 2.6 + .9 * Math.sin(s * 1.9), q = .20 + .035 * Math.sin(s * 3.3); return out.set(POND.x + .055 + Math.cos(a) * q * .82, .078, POND.z + Math.sin(a) * q * .8); };
      ball.visible = na > 1.05; run(t, v); leap(na - 1.05, over.set(things.Na!.at.x - .06, .12, things.Na!.at.z + .18), v, ball.position); ball.scale.setScalar(1.12 - .35 * smooth(1.5, 9, na));
      const wetA = smooth(1.42, 1.7, li), wetB = smooth(1.42, 1.7, na);
      drops.value[0]!.set(chip.position.x, chip.position.z, (.10 + .30 * burst(1.45, .03, .5, li)) * wetA, 22); drops.value[1]!.set(ball.position.x, ball.position.z, (.20 + .30 * burst(1.45, .03, .5, na)) * wetB, 34);
      for (let i = 0; i < mist.count; i++) { const own_ = i % 5 < 2, u = (t * (.55 + .3 * rnd(i)) + rnd(i + 3)) % 1; if (own_) v.copy(chip.position); else run(t - u * .55, v);
        mist.set(i, v.x + (rnd(i + 7) - .5) * .05 * (1 + u * 3), .075 + u * (.16 + .12 * rnd(i + 5)), v.z + (rnd(i + 8) - .5) * .05 * (1 + u * 3), .22 + u * .9, (1 - u) * smooth(0, .12, u) * (own_ ? .7 * wetA : wetB), rnd(i + 11)); }
      mist.done();
      fires.Na.mesh.visible = false;
      const A = (g: string): number => t - COMES[g]!;
      /* two white lights, four seconds of thought apart, and after both the same white earth */
      const be = burst(.45, .07, .22, A('Be')), mg = smooth(.30, .42, A('Mg')) * (1 - smooth(1.25, 1.55, A('Mg'))) * (.85 + .15 * Math.sin(t * 31) * Math.sin(t * 47)); fires.Be.u.power.value = be; fires.Mg.u.power.value = mg; fires.Be.mesh.visible = be > .01; fires.Mg.mesh.visible = mg > .01;
      earths[0]!.visible = A('Be') > -.05; earths[0]!.scale.setScalar(.35 + .65 * smooth(.4, .8, A('Be'))); (earths[0]!.material as T.MeshStandardMaterial).color.setHex(0x77766f).lerp(over_.setHex(0xe9e8e2), smooth(.42, .7, A('Be'))); earths[1]!.visible = A('Mg') > .5; earths[1]!.scale.setScalar(.2 + .8 * smooth(.5, 1.5, A('Mg')));
      const lit = be > mg ? earths[0]! : earths[1]!; flash.position.copy(lit.position).setY(.34); flash.intensity = 26 * Math.max(be, mg);
      emberSkin.own.hot.value = .60 * smooth(.2, 1, A('C')); ember.visible = A('C') > 0;
      things.Si!.skin.forEach((s) => { s.own.hot.value = .95 * (1 - smooth(.0, 1.7, A('Si'))); }); const ph = smooth(.15, 1, A('P')); things.P!.skin.forEach((s) => { s.own.self.value.setRGB(.10 * ph, .27 * ph, .115 * ph); });
      paneGlass.frost.value = .52 * smooth(.6, 2.6, A('F'));
      /* one flame is put into two bottles: in the first it dies, in the second a mere spark of it leaps up */
      for (const g of ['N', 'O'] as const) { splints[g].visible = A(g) > -.10; splints[g].position.y = .75 * (1 - ease(-.10, .62, A(g))); }
      fires.N.mesh.position.y = tip('N').y - .03 + splints.N.position.y; fires.N.u.power.value = 1 - smooth(.52, .72, A('N')); fires.N.mesh.visible = A('N') > -.10 && A('N') < .75; fires.N.mesh.scale.setScalar(1 - .6 * smooth(.45, .72, A('N')));
      const flare = smooth(.58, .72, A('O')) * (1 + .8 * burst(.62, .08, .30, A('O'))); fires.O.mesh.position.y = tip('O').y - .03 + splints.O.position.y; fires.O.u.power.value = flare; fires.O.mesh.visible = flare > .01; fires.O.mesh.scale.setScalar(.7 + .3 * flare);
      const n = tip('N'), sm = smooth(.6, .9, A('N')) * (1 - .8 * smooth(4, 12, A('N'))); for (let i = 0; i < smoke.count; i++) { const u = (t * .28 + i / smoke.count) % 1; smoke.set(i, n.x + .07 * Math.sin(u * 7 + t * .7) * u, n.y + u * .75, n.z + .05 * Math.cos(u * 6) * u, .12 + u * .8, (1 - u) * smooth(0, .1, u) * .8 * sm, rnd(i)); } smoke.done();
      const o = tip('O'); own.position.set(o.x, o.y + .16, o.z); own.color.setRGB(1, .52, .18); own.intensity = (1.5 + .25 * Math.sin(t * 17) * Math.sin(t * 7.3)) * flare;
      const su = smooth(.25, .7, A('S')); fires.S.u.power.value = su; fires.S.mesh.visible = su > .01; crumb.visible = A('S') > 0;
      const c = things.Cl!.at, cl = smooth(.2, 1.5, A('Cl')); for (let i = 0; i < green.count; i++) { const u = (t * .10 + rnd(i)) % 1, r = rnd(i + 20) * 6.28, out = (.10 + u * .85) * (.3 + .7 * cl), high = i % 7 === 0 ? .15 + .28 * rnd(i + 2) : .07 + .05 * rnd(i); green.set(i, c.x + (i % 7 === 0 ? (rnd(i + 3) - .5) * .16 : Math.cos(r) * out * .9), high * (i % 7 === 0 ? 1 : 1 - u * .4), c.z + (i % 7 === 0 ? (rnd(i + 4) - .5) * .16 : Math.sin(r) * out * .55 + .1), i % 7 === 0 ? .55 : .8 + u, (i % 7 === 0 ? .9 : 1 - u) * smooth(0, .08, u) * (i % 7 === 0 ? smooth(-.1, .1, A('Cl')) : cl), rnd(i + 30)); } green.done();
      /* what a blow throws up: snow lying on the wool, and boron's own dust */
      const g = things[by]!, hard = near < 1.6 ? g.deep : 0; for (let i = 0; i < puff.count; i++) { const r = i / puff.count * 6.283 + rnd(i) * .3, out = g.r * .8 + (1 - Math.exp(-near * (2.2 + 2 * rnd(i + 2)))) * (.20 + .42 * rnd(i + 5)) * hard; puff.set(i, g.at.x + Math.cos(r) * out, .03 + .30 * rnd(i + 7) * hard * (1 - Math.exp(-near * 5)) - .10 * near * near, g.at.z + Math.sin(r) * out, .35 + near * .7, hard * .8 * Math.exp(-near * 2.6) * smooth(0, .06, near), rnd(i + 3)); } puff.done();
      const b = things.B!, ba = A('B'); for (let i = 0; i < brown.count; i++) { const r = rnd(i) * 6.283, k = Math.max(0, ba), out = (1 - Math.exp(-k * 2.4)) * (.12 + .30 * rnd(i + 5)); brown.set(i, b.at.x + Math.cos(r) * out, .06 + .22 * rnd(i + 7) * (1 - Math.exp(-k * 3)), b.at.z + Math.sin(r) * out, .5 + k * .5, ba < 0 ? 0 : .9 * Math.exp(-k * 1.3) * smooth(0, .08, k), rnd(i + 3)); } brown.done();
      return jolt;
    },
    dispose(): void { desk.dispose(); cloth.dispose(); scene.environment?.dispose(); pic.dispose(); scene.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); for (const x of [m.material ?? []].flat()) (x as T.Material).dispose(); }); },
  };
}
