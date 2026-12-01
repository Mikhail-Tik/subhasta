/* field3d/bench.ts — the test bench of the soldiers' engine: a drill ground at 1:1, not a battlefield.

   Until the relief of the Borodino field is in the package, the engine is shown on flat ground with a ten-metre grid, so the
   scale can be checked by eye: a battalion in line firing volleys, a battalion marching in column, forming square and charging,
   a squadron of cuirassiers at the walk, the trot and the gallop, a battery of twelve-pounders with its crews, and two divisions
   standing behind for the mass — some ten thousand figures, each one man. What is drilled here is not history: it is the
   machinery the battle will run on. The colours of the figures are those the cartridge's uniform plates take from their sources;
   a colour no source names is left uncoloured (hatched), as on the plates. The light is the sun of 7 September 1812 at
   Borodino at seven in the morning, local solar time. */
import * as THREE from 'three';
import './styles.css';
import { loadEra } from '../core/load';
import { D2R } from '../core/math';
import { sunDirection } from '../core/sun';
import { CARTRIDGES, DEFAULT_CARTRIDGE } from '../data/eras';
import type { UniformDrawing } from '../types/chronoglobe';
import { Crowd, type Formation, type Gait, type UnitPose, type UnitSpec, hash11, seedOf } from './crowd';
import type { P } from './geometry';
import { type Emission, Smoke } from './smoke';

const LENGTH = 180;
const LAT = 55.52, LNG = 35.82, DAY = 251, HOUR = 7;

/* ───────── colours from the plates ───────── */
type Palette = Partial<Record<keyof typeof P, string | null>>;
const MATERIAL: Palette = { skin: '#c79f82', boots: '#1d1b19', wood: '#6b4a2e', steel: '#8b9096', flash: '#ffd27a' };
const first = (c?: string): string | null => (!c || c === 'unknown' ? null : c.split('/')[0] ?? null);
function fromPlate(d: UniformDrawing | undefined): Palette {
  if (!d) return { ...MATERIAL };
  return {
    ...MATERIAL,
    coat: first(d.coat), collar: first(d.collar ?? d.facing), cuffs: first(d.cuffs ?? d.facing), lapels: first(d.lapels),
    trousers: first(d.trousers), headgear: first(d.headgearColour), plume: first(d.plume), belts: first(d.belts),
    metal: d.metal === 'silver' ? '#c9ccd0' : '#c9a227',
    armour: d.armour === 'cuirass-black' ? '#1f1f22' : d.armour === 'cuirass-brass' ? '#b8923a' : d.armour === 'cuirass-steel' ? '#9ea4aa' : null,
  };
}

/* ───────── the sun of the day, in the field's own frame (x east, y up, z south) ───────── */
function localSun(): THREE.Vector3 {
  const s = sunDirection(DAY, HOUR, LNG), la = LAT * D2R, lo = LNG * D2R;
  const east = [-Math.sin(lo), 0, -Math.cos(lo)], north = [-Math.sin(la) * Math.cos(lo), Math.cos(la), Math.sin(la) * Math.sin(lo)];
  const up = [Math.cos(la) * Math.cos(lo), Math.sin(la), -Math.cos(la) * Math.sin(lo)];
  const d = (a: number[]): number => s[0] * a[0]! + s[1] * a[1]! + s[2] * a[2]!;
  return new THREE.Vector3(d(east), d(up), -d(north)).normalize();
}

/* ───────── a route: where a unit is after walking `dist` metres along a polyline ───────── */
function along(path: [number, number][], dist: number): { x: number; z: number; yaw: number } {
  let left = Math.max(0, dist);
  for (let i = 0; i < path.length - 1; i++) {
    const [ax, az] = path[i]!, [bx, bz] = path[i + 1]!, len = Math.hypot(bx - ax, bz - az);
    if (left <= len || i === path.length - 2) {
      const f = Math.min(1, left / len);
      return { x: ax + (bx - ax) * f, z: az + (bz - az) * f, yaw: Math.atan2(bx - ax, -(bz - az)) };
    }
    left -= len;
  }
  const [x, z] = path[0]!;
  return { x, z, yaw: 0 };
}
/** Distance covered by time t over legs of constant speed. */
const covered = (legs: [number, number, number][], t: number): number => legs.reduce((d, [a, b, v]) => d + Math.max(0, Math.min(t, b) - a) * v, 0);
const smooth = (a: number, b: number, t: number): number => { const x = Math.min(1, Math.max(0, (t - a) / (b - a))); return x * x * (3 - 2 * x); };

interface BenchUnit { row: number; spec: UnitSpec; note: string; pose: (t: number) => UnitPose; volleys?: (t: number) => number[] }

export function startBench(host: HTMLElement): void {
  const ix = loadEra(CARTRIDGES[DEFAULT_CARTRIDGE]!);
  host.classList.add('fb-host');
  const canvas = document.createElement('canvas');
  canvas.className = 'fb-canvas';
  host.append(canvas);
  let renderer: THREE.WebGLRenderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch { host.textContent = 'Браузер не дал трёхмерную графику (WebGL).'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.25, 40000);

  /* light and air of the morning */
  const sun = localSun();
  const sky = new THREE.Color('#9fb3c8'), horizon = new THREE.Color('#d9d6cc'), groundBounce = new THREE.Color('#6b5f47');
  const fog = horizon.clone();
  scene.background = horizon;

  /* the ground: a flat drill ground, a stubble field after the harvest, with a ten-metre grid to read the scale by */
  const heights = new THREE.DataTexture(new Float32Array([0, 0, 0, 0]), 2, 2, THREE.RedFormat, THREE.FloatType);
  heights.needsUpdate = true;
  const crowd = new Crowd(heights, new THREE.Vector4(-5000, -5000, 10000, 10000));
  crowd.light(sun, sky, groundBounce, fog, 0.00017);
  const groundMat = new THREE.ShaderMaterial({
    uniforms: { uSun: crowd.uniforms.uSun!, uFog: crowd.uniforms.uFog!, uFogDensity: crowd.uniforms.uFogDensity!, uEye: crowd.uniforms.uEye! },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `varying vec3 vW; uniform vec3 uSun; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
      float grid(float v, float step_, float w){ float d = abs(fract(v / step_ + 0.5) - 0.5) * step_; float fw = fwidth(v); return 1.0 - smoothstep(w, w + fw * 1.5, d); }
      void main(){
        vec2 p = vW.xz;
        float patches = n(p * 0.012) * 0.6 + n(p * 0.05) * 0.3 + n(p * 0.4) * 0.1;
        float rows = 0.5 + 0.5 * sin(p.x * 3.4 + n(p * 0.02) * 6.0);
        float fwr = fwidth(p.x * 3.4);
        rows = mix(rows, 0.5, smoothstep(0.6, 2.5, fwr));
        vec3 straw = mix(vec3(0.70, 0.62, 0.42), vec3(0.58, 0.52, 0.36), patches);
        vec3 col = mix(straw, straw * 0.82, rows * 0.55);
        col = mix(col, vec3(0.45, 0.47, 0.33), smoothstep(0.62, 0.8, n(p * 0.008 + 7.0)) * 0.5);
        float g10 = grid(p.x, 10.0, 0.05) + grid(p.y, 10.0, 0.05), g100 = grid(p.x, 100.0, 0.14) + grid(p.y, 100.0, 0.14);
        col = mix(col, vec3(0.32, 0.29, 0.22), clamp(g10, 0.0, 1.0) * 0.14 + clamp(g100, 0.0, 1.0) * 0.28);
        col *= 0.78 + 0.32 * max(uSun.y, 0.0) * 1.6;
        float d = length(vW - uEye);
        col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(20000, 20000).rotateX(-Math.PI / 2), groundMat);
  scene.add(ground);
  /* the sky: deeper overhead, pale at the horizon, a glow round the low sun */
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: sun }, uTop: { value: sky }, uHor: { value: horizon } },
    vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position.z = gl_Position.w; }',
    fragmentShader: 'varying vec3 vD; uniform vec3 uSun; uniform vec3 uTop; uniform vec3 uHor; void main(){ float k = pow(max(vD.y, 0.0), 0.55); vec3 c = mix(uHor, uTop, k); float g = max(dot(normalize(vD), uSun), 0.0); c += vec3(1.0, 0.86, 0.62) * (pow(g, 12.0) * 0.35 + pow(g, 900.0) * 1.2); gl_FragColor = vec4(c, 1.0); }',
    side: THREE.BackSide, depthWrite: false,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(30000, 32, 16), skyMat);
  scene.add(skyDome);
  scene.add(crowd.group);
  const smoke = new Smoke(crowd.uniforms);
  scene.add(smoke.mesh);

  /* ───────── the units on the bench ───────── */
  const plate = (id: string): UniformDrawing | undefined => ix.uniforms.get(id)?.drawing;
  const palettes = { frFus: 0, frGren: 1, ruUnknown: 2, ruCuir: 3, frGuns: 4, frCrew: 5 };
  crowd.palette(palettes.frFus, fromPlate(plate('fr-fusilier')));
  crowd.palette(palettes.frGren, fromPlate(plate('fr-guard-grenadier')));
  crowd.palette(palettes.ruUnknown, { ...MATERIAL });
  crowd.palette(palettes.ruCuir, { ...fromPlate(plate('ru-cuirassier-his-majesty')), pack: '#4a3322' });
  crowd.palette(palettes.frGuns, { ...MATERIAL, metal: '#8c6a3b', wood: '#6b4a2e', steel: '#4e5154' });
  crowd.palette(palettes.frCrew, { ...MATERIAL });
  const foot = (o: Partial<UnitSpec> & Pick<UnitSpec, 'id' | 'name' | 'men' | 'palette'>): UnitSpec => ({
    kind: 'foot', files: Math.ceil(o.men / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 32, headgear: 'shako', stride: 0.65, ...o,
  });
  const units: BenchUnit[] = [];
  const add = (spec: UnitSpec, note: string, pose: (t: number) => UnitPose, volleys?: (t: number) => number[]): BenchUnit => {
    const u = { row: crowd.add(spec), spec, note, pose, volleys };
    units.push(u);
    return u;
  };
  const volleysEvery = (start: number, every: number) => (t: number): number[] => { const out: number[] = []; for (let v = start; v <= t; v += every) out.push(v); return out; };

  /* 1. a line battalion in line, firing volleys */
  const lineVolleys = volleysEvery(20, 20);
  add(foot({ id: 'fr-line', name: 'Линейная пехота, батальон в линию', men: 420, palette: palettes.frFus }),
    'Мундир синий (bleu national) и белая амуниция — по описанию музейного предмета (Musée de l’Armée); цвета воротника, обшлагов, рейтуз и кивера в нём не названы.',
    (t) => { const v = lineVolleys(t); return { x: 0, z: -120, yaw: Math.PI, form: 'line', gait: t < 20 ? 'order' : 'fire', odometer: 0, alive: 1, volley: v.at(-1) }; }, lineVolleys);
  /* 2. the Guard's grenadiers in column, standing */
  add(foot({ id: 'fr-guard', name: 'Гренадеры гвардии, батальон в колонне', men: 420, palette: palettes.frGren, headgear: 'bearskin', columnFiles: 35 }),
    'Синий мундир с белыми лацканами, красные эполеты и султан — по описанию музейного предмета; мех шапки не назван.',
    () => ({ x: -170, z: -190, yaw: Math.PI, form: 'column', gait: 'order', odometer: 0, alive: 1 }));
  /* 3. an infantry battalion: march in column, form square, back to column, quick step, charge */
  const ruPath: [number, number][] = [[-300, 60], [600, 60]];
  const ruLegs: [number, number, number][] = [[0, 60, 0.85], [140, 170, 1.35], [170, 180, 3.4]];
  add(foot({ id: 'ru-inf', name: 'Пехотный батальон: колонна, каре, атака', men: 504, palette: palettes.ruUnknown, headgear: 'kiver', columnFiles: 36 }),
    'Цвета сукна русской пехоты в собранных источниках пока не найдены — фигуры не раскрашены. Это пробел исследования, а не замысел.',
    (t) => {
      const d = covered(ruLegs, t), at = along(ruPath, d);
      const toSquare = smooth(60, 84, t), toColumn = smooth(120, 140, t);
      const inSquare = t >= 60 && t < 140;
      const form: Formation = inSquare ? (t < 120 ? 'column' : 'square') : 'column';
      const formTo: Formation = inSquare ? (t < 120 ? 'square' : 'column') : 'column';
      const blend = inSquare ? (t < 120 ? toSquare : toColumn) : 0;
      const gait: Gait = t < 60 ? 'march' : t < 140 ? 'halt' : t < 170 ? 'quick' : 'charge';
      return { ...at, form, formTo, blend, gait, odometer: d, alive: 1 };
    });
  /* 4. a squadron of cuirassiers round the field: walk, trot, gallop (in line), trot, walk */
  const cavPath: [number, number][] = [[330, -60], [330, 330], [150, 420], [-40, 330], [-40, 180], [150, 120], [330, -60]];
  const cavLegs: [number, number, number][] = [[0, 30, 1.8], [30, 70, 4.2], [70, 92, 8.5], [92, 120, 4.2], [120, 180, 1.8]];
  add({ id: 'ru-cuir', name: 'Кирасирский эскадрон: шаг, рысь, галоп', kind: 'horse', men: 128, files: 64, ranks: 2, fileSpacing: 1.05, rankSpacing: 3.3, columnFiles: 8, headgear: 'helmet', cuirass: true, palette: palettes.ruCuir, stride: 1.7 },
    'Чёрные железные кирасы, введённые в 1812 году, — по альбому Самарского музея; цвета колета и каски в нём не названы, масть коней не названа (кони условно гнедые).',
    (t) => {
      const d = covered(cavLegs, t), at = along(cavPath, d);
      const gallop = t >= 70 && t < 92, trot = (t >= 30 && t < 70) || (t >= 92 && t < 120);
      const toLine = smooth(62, 70, t) * (1 - smooth(92, 100, t));
      return { ...at, form: 'march', formTo: 'line', blend: toLine, gait: gallop ? 'charge' : trot ? 'quick' : 'march', stride: gallop ? 5.2 : trot ? 2.8 : 1.75, odometer: d, alive: 1 };
    });
  /* 5. a battery of twelve-pounders firing, with its crews */
  const gunVolleys = volleysEvery(8, 30);
  const guns = add({ id: 'fr-guns', name: 'Батарея 12-фунтовых пушек', kind: 'gun', men: 6, files: 6, ranks: 1, fileSpacing: 16, rankSpacing: 1, columnFiles: 6, headgear: 'none', calibre: 'heavy', palette: palettes.frGuns, stride: 1 },
    'Бронзовые стволы — по описанию 12-фунтовой пушки (Musée de l’Armée: «Bronze, wood, iron»); окраска лафетов не названа, дерево показано некрашеным.',
    (t) => { const v = gunVolleys(t); return { x: 165, z: -150, yaw: Math.PI, form: 'line', gait: t < 8 ? 'halt' : 'fire', odometer: 0, alive: 1, volley: v.at(-1) }; }, gunVolleys);
  add(foot({ id: 'fr-crew', name: 'Орудийная прислуга, по 8 человек', men: 48, files: 6, fileSpacing: 16, crewPerGun: 8, palette: palettes.frCrew }),
    'Мундир артиллеристов в собранных источниках не описан — фигуры не раскрашены.',
    (t) => { const v = gunVolleys(t); return { x: 165, z: -150, yaw: Math.PI, form: 'crew', gait: 'crew', odometer: 0, alive: 1, volley: v.at(-1) }; });
  /* 6. the mass behind: a division in two lines, and a division in columns opposite */
  for (let i = 0; i < 12; i++) {
    const x = -600 + (i % 6) * 235, z = i < 6 ? -320 : -430;
    add(foot({ id: `fr-div-${i}`, name: `Дивизия в двух линиях: батальон ${i + 1}`, men: 420, palette: palettes.frFus }), 'Для массы: сколько людей занимает дивизия на местности.',
      () => ({ x, z, yaw: Math.PI, form: 'line', gait: 'order', odometer: 0, alive: 1 }));
  }
  for (let i = 0; i < 8; i++) {
    const x = -620 + i * 175;
    add(foot({ id: `ru-div-${i}`, name: `Дивизия в колоннах: батальон ${i + 1}`, men: 504, palette: palettes.ruUnknown, headgear: 'kiver', columnFiles: 36 }), 'Для массы.',
      () => ({ x, z: 560, yaw: 0, form: 'column', gait: 'order', odometer: 0, alive: 1 }));
  }
  const total = units.reduce((n, u) => n + u.spec.men, 0);

  /* the smoke of every volley and every shot, from the same schedule the figures fire by */
  const emissions = (t: number): Emission[] => {
    const out: Emission[] = [];
    for (const u of units) {
      if (!u.volleys) continue;
      const p = u.pose(t);
      for (const v of u.volleys(t)) {
        if (t - v > 75) continue;
        if (u.spec.kind === 'gun') {
          for (let g = 0; g < u.spec.files; g++) {
            const off = hash11(seedOf(u.row, g) * 2.3) * 3.0;
            const gx = p.x + Math.cos(p.yaw) * (g - (u.spec.files - 1) / 2) * u.spec.fileSpacing, gz = p.z + Math.sin(p.yaw) * (g - (u.spec.files - 1) / 2) * u.spec.fileSpacing;
            out.push({ t: v + off, x: gx + Math.sin(p.yaw) * 1.6, y: 1.05, z: gz - Math.cos(p.yaw) * 1.6, yaw: p.yaw, width: 0, count: 8, size: 4.2, life: 75, push: 16 });
          }
        } else {
          out.push({ t: v + 1.25, x: p.x, y: 1.45, z: p.z, yaw: p.yaw, width: u.spec.files * u.spec.fileSpacing, count: 36, size: 2.4, life: 45, push: 5 });
        }
      }
    }
    return out;
  };

  /* ───────── the camera: orbit, pan, zoom, keys — on damped springs; or in the ranks ───────── */
  const rig = { tx: -10, tz: -118, dist: 95, pitch: 6, bearing: 300 };
  const cur = { ...rig };
  let ranks: BenchUnit | null = null;
  let follow: BenchUnit | null = null;
  const place = (dt: number, t: number): void => {
    if (follow) { const p = follow.pose(t); rig.tx = p.x; rig.tz = p.z; }
    const k = 1 - Math.exp(-dt / 0.22);
    let db = rig.bearing - cur.bearing; db = ((db + 540) % 360) - 180;
    cur.bearing += db * k; cur.pitch += (rig.pitch - cur.pitch) * k; cur.tx += (rig.tx - cur.tx) * k; cur.tz += (rig.tz - cur.tz) * k;
    cur.dist = Math.exp(Math.log(cur.dist) + (Math.log(rig.dist) - Math.log(cur.dist)) * k);
    if (ranks) {
      const p = ranks.pose(t), fx = Math.sin(p.yaw), fz = -Math.cos(p.yaw), rx = Math.cos(p.yaw), rz = Math.sin(p.yaw);
      /* walking beside the men: a pace outside the right flank, level with the head of the column, looking ahead and a little in */
      const half = ((p.form === 'line' ? ranks.spec.files : p.form === 'march' ? 4 : ranks.spec.columnFiles) * ranks.spec.fileSpacing) / 2;
      const ahead = p.form === 'line' ? 0 : (Math.ceil(ranks.spec.men / (p.form === 'march' ? 4 : ranks.spec.columnFiles)) * ranks.spec.rankSpacing) / 2;
      const side = half + (ranks.spec.kind === 'horse' ? 3 : 1.6), eye = ranks.spec.kind === 'horse' ? 2.55 : 1.66;
      camera.position.set(p.x + rx * side + fx * (ahead - 6), eye, p.z + rz * side + fz * (ahead - 6));
      camera.lookAt(p.x + fx * (ahead + 45) + rx * (half * 0.3), 1.3, p.z + fz * (ahead + 45) + rz * (half * 0.3));
      return;
    }
    const b = cur.bearing * D2R, e = cur.pitch * D2R;
    const fx = Math.sin(b), fz = -Math.cos(b);
    camera.position.set(cur.tx - fx * cur.dist * Math.cos(e), Math.max(1.2, cur.dist * Math.sin(e)), cur.tz - fz * cur.dist * Math.cos(e));
    camera.lookAt(cur.tx, 0, cur.tz);
  };
  let drag: { x: number; y: number; pan: boolean } | null = null;
  const pinch = new Map<number, { x: number; y: number }>();
  canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); pinch.set(e.pointerId, { x: e.clientX, y: e.clientY }); drag = { x: e.clientX, y: e.clientY, pan: e.button === 2 || e.shiftKey }; leaveRanks(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const was = pinch.get(e.pointerId);
    if (pinch.size === 2 && was) {
      const other = [...pinch.entries()].find(([id]) => id !== e.pointerId)![1];
      const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      rig.dist = Math.min(9000, Math.max(3, rig.dist * (before / Math.max(1, after))));
      pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
      return;
    }
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    drag.x = e.clientX; drag.y = e.clientY;
    pinch.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (drag.pan) {
      const b = rig.bearing * D2R, s = rig.dist / 700;
      rig.tx += (-Math.cos(b) * dx - Math.sin(b) * dy) * s; rig.tz += (-Math.sin(b) * dx + Math.cos(b) * dy) * s;
      follow = null;
    } else { rig.bearing -= dx * 0.25; rig.pitch = Math.min(85, Math.max(2, rig.pitch + dy * 0.2)); }
  });
  const end = (e: PointerEvent): void => { pinch.delete(e.pointerId); if (!pinch.size) drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('wheel', (e) => { e.preventDefault(); leaveRanks(); rig.dist = Math.min(9000, Math.max(3, rig.dist * Math.exp(e.deltaY * 0.0012))); }, { passive: false });
  addEventListener('keydown', (e) => {
    const b = rig.bearing * D2R, s = rig.dist * 0.06, k = e.key.toLowerCase();
    if (k === 'w' || k === 'arrowup') { rig.tx += Math.sin(b) * s; rig.tz -= Math.cos(b) * s; follow = null; }
    else if (k === 's' || k === 'arrowdown') { rig.tx -= Math.sin(b) * s; rig.tz += Math.cos(b) * s; follow = null; }
    else if (k === 'a' || k === 'arrowleft') { rig.tx -= Math.cos(b) * s; rig.tz -= Math.sin(b) * s; follow = null; }
    else if (k === 'd' || k === 'arrowright') { rig.tx += Math.cos(b) * s; rig.tz += Math.sin(b) * s; follow = null; }
    else if (k === 'q') rig.bearing -= 10; else if (k === 'e') rig.bearing += 10;
    else if (k === ' ') { e.preventDefault(); toggle(); }
    else return;
    leaveRanks();
  });

  /* ───────── the panel: what this is, the clock, the units ───────── */
  const ui = document.createElement('div');
  ui.className = 'fb-ui';
  ui.innerHTML = `
    <header class="fb-head">
      <p class="fb-kick">Стенд движка · масштаб 1:1 · сетка 10 м</p>
      <h1>Солдаты на учебном плацу</h1>
      <p class="fb-note">Это не Бородинское поле, а проверка движка: строи, шаг в ногу, каре, залпы, конница, орудия. Рельеф поля встанет сюда из данных Copernicus DEM, как только они будут скачаны. Каждая фигура — один человек. Цвета — только названные источниками; серые со штриховкой части — цвет не установлен. Свет — солнце над Бородином 7 сентября 1812 года в 7 часов утра по местному солнечному времени.</p>
    </header>
    <p class="fb-stats" aria-live="polite"></p>
    <section class="fb-units" aria-label="Части на стенде"><h2><button type="button" class="fb-units-toggle" aria-expanded="true">Части на стенде</button></h2><ol></ol></section>
    <footer class="fb-bar">
      <button type="button" class="fb-play" aria-label="Пуск"><i></i></button>
      <span class="fb-time">0:00</span>
      <input class="fb-range" type="range" min="0" max="${LENGTH}" step="0.1" value="0" aria-label="Время на стенде">
      <span class="fb-speeds" role="group" aria-label="Скорость"><button type="button" data-k="0.25">×¼</button><button type="button" data-k="1" aria-pressed="true">×1</button><button type="button" data-k="4">×4</button></span>
      <button type="button" class="fb-up">Вид сверху</button>
      <button type="button" class="fb-back">К фильму</button>
    </footer>`;
  host.append(ui);
  const stats = ui.querySelector('.fb-stats') as HTMLElement, list = ui.querySelector('.fb-units ol') as HTMLElement;
  /* the list of units folds away; on a phone it starts folded, so the picture comes first */
  const unitsPanel = ui.querySelector('.fb-units') as HTMLElement, unitsToggle = ui.querySelector('.fb-units-toggle') as HTMLButtonElement;
  const fold = (open: boolean): void => { unitsPanel.classList.toggle('fb-folded', !open); unitsToggle.setAttribute('aria-expanded', String(open)); };
  unitsToggle.addEventListener('click', () => fold(unitsPanel.classList.contains('fb-folded')));
  fold(!matchMedia('(max-width:760px)').matches);
  const range = ui.querySelector('.fb-range') as HTMLInputElement, timeEl = ui.querySelector('.fb-time') as HTMLElement, play = ui.querySelector('.fb-play') as HTMLButtonElement;
  const shown = units.filter((u) => !u.spec.id.includes('-div-'));
  for (const u of [...shown, units.find((u) => u.spec.id === 'fr-div-0')!, units.find((u) => u.spec.id === 'ru-div-0')!]) {
    const li = document.createElement('li');
    const name = u.spec.id.includes('-div-') ? (u.spec.id.startsWith('fr') ? 'Дивизия в две линии (12 батальонов)' : 'Дивизия в колоннах (8 батальонов)') : u.spec.name;
    const men = u.spec.id.includes('-div-') ? (u.spec.id.startsWith('fr') ? 12 * 420 : 8 * 504) : u.spec.men;
    /* the name and the count at a glance; where the colours come from, on opening */
    li.innerHTML = `<details><summary><b></b><span class="fb-men"></span></summary><span class="fb-src"></span></details><span class="fb-acts"><button type="button" data-a="go">К части</button>${u.spec.kind === 'gun' ? '' : '<button type="button" data-a="ranks">Рядом со строем</button>'}</span>`;
    (li.querySelector('b') as HTMLElement).textContent = name;
    (li.querySelector('.fb-men') as HTMLElement).textContent = `${men.toLocaleString('ru-RU')} ${u.spec.kind === 'horse' ? 'всадников' : u.spec.kind === 'gun' ? 'орудий' : 'человек'}`;
    (li.querySelector('.fb-src') as HTMLElement).textContent = u.note;
    li.querySelector('[data-a="go"]')!.addEventListener('click', () => { leaveRanks(); follow = u; rig.dist = u.spec.kind === 'gun' ? 90 : 140; rig.pitch = 18; });
    li.querySelector('[data-a="ranks"]')?.addEventListener('click', () => { ranks = u; follow = null; ui.classList.add('fb-in-ranks'); });
    list.append(li);
  }
  const leaveRanks = (): void => { if (ranks) { const p = ranks.pose(t); rig.tx = p.x; rig.tz = p.z; rig.dist = 60; rig.pitch = 12; cur.tx = p.x; cur.tz = p.z; } ranks = null; ui.classList.remove('fb-in-ranks'); };
  (ui.querySelector('.fb-up') as HTMLButtonElement).addEventListener('click', () => { leaveRanks(); follow = null; rig.tx = 0; rig.tz = 0; rig.dist = 2200; rig.pitch = 62; });
  (ui.querySelector('.fb-back') as HTMLButtonElement).addEventListener('click', () => { location.hash = ''; location.reload(); });

  let t = 0, speed = 1, playing = true, last = performance.now(), fps = 60;
  const toggle = (): void => { playing = !playing; if (playing && t >= LENGTH) t = 0; play.classList.toggle('fb-playing', playing); play.setAttribute('aria-label', playing ? 'Пауза' : 'Пуск'); };
  play.classList.add('fb-playing');
  play.addEventListener('click', toggle);
  range.addEventListener('input', () => { t = Number(range.value); });
  for (const b of ui.querySelectorAll<HTMLButtonElement>('.fb-speeds button')) b.addEventListener('click', () => {
    speed = Number(b.dataset.k); for (const o of ui.querySelectorAll('.fb-speeds button')) o.setAttribute('aria-pressed', String(o === b));
  });
  const resize = (): void => { const w = host.clientWidth, h = host.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / Math.max(1, h); camera.updateProjectionMatrix(); };
  addEventListener('resize', resize);
  resize();

  const frame = (now: number): void => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    fps = fps * 0.95 + (1 / Math.max(dt, 1e-3)) * 0.05;
    if (playing) { t = Math.min(LENGTH, t + dt * speed); if (t >= LENGTH) { playing = false; play.classList.remove('fb-playing'); } }
    for (const u of units) crowd.set(u.row, u.pose(t));
    place(dt, t);
    crowd.update(camera, t);
    smoke.update(t, emissions(t));
    skyDome.position.copy(camera.position);
    renderer.render(scene, camera);
    range.value = String(t);
    timeEl.textContent = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
    stats.textContent = `${total.toLocaleString('ru-RU')} фигур · вблизи ${crowd.drawn.near.toLocaleString('ru-RU')}, упрощённо ${crowd.drawn.mid.toLocaleString('ru-RU')}, блоками ${crowd.drawn.blocks.toLocaleString('ru-RU')} · ${Math.round(fps)} кадр/с`;
  };
  requestAnimationFrame(frame);
  (window as unknown as { __bench: unknown }).__bench = { crowd, units, camera, rig, set: (v: number) => { t = v; }, pause: () => { playing = false; }, ranks: (id: string) => { ranks = units.find((u) => u.spec.id === id) ?? null; }, go: (id: string, dist: number, pitch: number, bearing: number) => { follow = units.find((u) => u.spec.id === id) ?? null; Object.assign(rig, { dist, pitch, bearing }); }, guns };
}
