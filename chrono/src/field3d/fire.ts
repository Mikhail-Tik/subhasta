/* field3d/fire.ts — the shot in the air: roundshot on its arc, its grazes and ricochets, the earth it throws up, and canister
   at close range.

   Nothing is simulated from frame to frame. A shot is born at a known second at a known muzzle (field3d/army.ts: the battery's
   beat, each gun a little apart), and where its ball is, where it grazes and what the earth does there is a function of the shot
   alone. A frame at 10:14:07 is the same whether the film played up to it or jumped there.

   What is the source's and what is ours:
     · the beat and the reach: «La cadence de tir est de un à deux coups par minute», «la portée utile est de 1 000 m environ»
       (Musée de l'Armée, fiche objet «Artillerie Gribeauval», p. 2) — a battery fires every 40 s, at an enemy within a kilometre;
     · ricochet fire as a practice of the time: «Le tir à ricochet est codifié et perfectionné par Vauban» (the same sheet, p. 2);
     · the numbers of the flight — 400 m/s at the muzzle, the air's drag, the share of speed a graze takes, the first graze at
       about three fifths of the way to the target, canister closer than 350 m — are a reconstruction by the order of magnitude
       for a smoothbore field gun: the firing tables of the time are not yet in the package, and the ground's card says so. */
import * as THREE from 'three';
import { hash11 } from './crowd';
import type { Ground } from './ground';
import { Night, NIGHTS } from './night';
import { CLOSE, type Pass, PASSES, tellPasses } from './shared/startle';

export interface Shot {
  /** when the gun fired (battle seconds), its muzzle (local metres), the way it points (radians from north) */
  t: number; x: number; y: number; z: number; yaw: number;
  /** how far the enemy it fires at stands (m) */
  range: number;
  /** a number of its own for the scatter of earth and canister */
  seed: number;
}

const V0 = 400, K = 0.12, G = 9.81, BALL = 0.06;
const CANISTER = 350, V_CAN = 380, BALLS_CAN = 7;
/** how long a shot is followed: the flight and the earth falling back */
export const SHOT_LIFE = 7;
const MAX_LINES = 1400, MAX_POINTS = 9000;

interface Arc { t: number; s: number; y: number; vx: number; vy: number; end: number }
interface Graze { t: number; s: number; y: number; v: number }
/** a stretch of the way low over the ground (L-98): from and to, m from the gun and the seconds */
interface Low { s: number; t: number; to: number; end: number }
interface Path { dx: number; dz: number; arcs: Arc[]; grazes: Graze[]; lows: Low[] }

/** how many clods a strike throws up */
const CLODS = 24;

const VS = /* glsl */ `
attribute float aSize;
attribute vec4 aColour;
attribute float aSoft;
uniform float uPx;
varying vec4 vColour;
varying float vSoft;
varying vec3 vW;
void main() {
  vec4 mv = viewMatrix * vec4(position, 1.0);
  gl_PointSize = clamp(aSize * uPx / max(1.0, -mv.z), 1.5, 160.0);
  vColour = aColour; vSoft = aSoft; vW = position;
  gl_Position = projectionMatrix * mv;
}`;
const FS = /* glsl */ `
varying vec4 vColour;
varying float vSoft;
varying vec3 vW;
uniform vec3 uSunColour;
uniform vec3 uSky;
uniform vec3 uFog;
uniform float uFogDensity;
uniform vec3 uEye;
uniform vec3 uSun;
float grain(vec2 p) { return fract(sin(dot(floor(p), vec2(12.9898, 78.233))) * 43758.5453); }
float cloud(vec2 p) { vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(grain(p), grain(p + vec2(1.0, 0.0)), f.x), mix(grain(p + vec2(0.0, 1.0)), grain(p + vec2(1.0, 1.0)), f.x), f.y); }
void main() {
  vec2 q = (gl_PointCoord - 0.5) * vec2(2.0, -2.0);
  float r = length(q), a = vColour.a;
  vec3 light = uSunColour * 0.6 + uSky * 0.35 + vec3(0.12);
  if (vSoft > 0.5) a *= pow(1.0 - smoothstep(0.15, 1.0, r + 0.55 * (cloud(q * 2.6 + vSoft * 7.3) - 0.5) * smoothstep(0.1, 0.6, r)), 1.4);
  else {
    /* a clod: a lump of no shape that turns as it flies, lit from where the sun stands (vSoft: how far it has turned, below nought) */
    float w = atan(q.y, q.x) + vSoft, own = floor(-vSoft / 6.2831853) + 1.0;
    float edge = 0.7 + 0.13 * sin(2.0 * w + own) + 0.1 * sin(3.0 * w + own * 2.1) + 0.06 * sin(7.0 * w + own * 0.7);
    a *= 1.0 - smoothstep(edge - 0.08, edge, r);
    vec2 e = q / edge; vec3 n = normalize(vec3(e, sqrt(max(0.05, 1.0 - dot(e, e)))) + 0.5 * (vec3(cloud(q * 5.0 + own), cloud(q * 5.0 + own + 9.0), 0.5) - 0.5));
    light = uSunColour * 0.95 * max(0.0, dot(n, normalize((viewMatrix * vec4(uSun, 0.0)).xyz))) + uSky * (0.42 + 0.24 * n.y) + vec3(0.12);
  }
  if (a < 0.01) discard;
  vec3 col = vColour.rgb * light;
  float d = length(vW - uEye);
  col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0));
  gl_FragColor = vec4(col, a);
}`;

export class Fire {
  readonly group = new THREE.Group();
  private readonly lineGeo = new THREE.BufferGeometry();
  private readonly lines: THREE.LineSegments;
  private readonly pointGeo = new THREE.BufferGeometry();
  private readonly points: THREE.Points;
  private readonly lp = new Float32Array(MAX_LINES * 6);
  private readonly pp = new Float32Array(MAX_POINTS * 3);
  private readonly ps = new Float32Array(MAX_POINTS);
  private readonly pc = new Float32Array(MAX_POINTS * 4);
  private readonly pk = new Float32Array(MAX_POINTS);
  private readonly paths = new Map<string, Path>();
  readonly uniforms: Record<string, THREE.IUniform>;
  /** the night over the field: camp fires, stars, the moon (night.ts); null where no army stands */
  readonly night: Night | null;
  /** balls in the air and grazes throwing earth in the last frame (for the card and the tests) */
  stats = { balls: 0, grazes: 0, canister: 0 };
  /** L-98: the stretches where balls go low over the ground near the eye about this second, nearest first (the men there bend: shared/startle.ts) */
  passes: Pass[] = [];

  constructor(private readonly g: Ground, private readonly shared: Record<string, THREE.IUniform>) {
    this.lineGeo.setAttribute('position', new THREE.BufferAttribute(this.lp, 3).setUsage(THREE.DynamicDrawUsage));
    this.lineGeo.setDrawRange(0, 0);
    /* the ball itself is 12 cm of dark iron: what an eye catches is the streak of its flight */
    this.lines = new THREE.LineSegments(this.lineGeo, new THREE.LineBasicMaterial({ color: new THREE.Color(0.045, 0.04, 0.035), transparent: true, opacity: 0.9, depthWrite: false }));
    this.lines.frustumCulled = false;
    this.lines.renderOrder = 4;
    const pg = this.pointGeo;
    pg.setAttribute('position', new THREE.BufferAttribute(this.pp, 3).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aSize', new THREE.BufferAttribute(this.ps, 1).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aColour', new THREE.BufferAttribute(this.pc, 4).setUsage(THREE.DynamicDrawUsage));
    pg.setAttribute('aSoft', new THREE.BufferAttribute(this.pk, 1).setUsage(THREE.DynamicDrawUsage));
    pg.setDrawRange(0, 0);
    this.uniforms = { uPx: { value: 600 }, uSunColour: shared.uSunColour!, uSky: shared.uSky!, uFog: shared.uFog!, uFogDensity: shared.uFogDensity!, uEye: shared.uEye!, uSun: shared.uSun! };
    this.points = new THREE.Points(pg, new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: FS, uniforms: this.uniforms, transparent: true, depthWrite: false }));
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    this.group.add(this.lines, this.points);
    const dark = NIGHTS.get(g);
    this.night = dark ? new Night(g, shared, dark.b, dark.men, dark.walls) : null;
    if (this.night) this.group.add(this.night.group);
  }

  /** The flight of one shot: arcs between grazes, each graze with the speed the ball still has. */
  path(s: Shot): Path {
    const dx = Math.sin(s.yaw), dz = -Math.cos(s.yaw), g = this.g;
    const at = (d: number): number => g.heightAt(s.x + dx * d, s.z + dz * d);
    const arcs: Arc[] = [], grazes: Graze[] = [], lows: Low[] = [];
    if (s.range < CANISTER) return { dx, dz, arcs, grazes, lows };
    /* laid so that the first graze falls short of the enemy and the ball goes on through on its ricochets */
    const r1 = Math.min(620, Math.max(160, s.range * 0.6));
    const t1 = -Math.log(1 - (r1 * K) / V0) / K;
    let vy = (G * t1 * t1 * 0.5 - (s.y - at(r1))) / t1;
    let vx = Math.sqrt(Math.max(1, V0 * V0 - vy * vy)), t = s.t, d = 0, y = s.y;
    for (let hop = 0; hop < 4; hop++) {
      const pos = (tau: number): [number, number] => [d + (vx / K) * (1 - Math.exp(-K * tau)), y + vy * tau - G * tau * tau * 0.5];
      let lo = 0, hi = -1, low: Low | null = null;
      for (let tau = 0.02; tau < 9; tau += 0.02) {
        const [ss, yy] = pos(tau), ground = at(ss);
        if (yy < ground + CLOSE.low && ss > CLOSE.off) { if (!low) lows.push((low = { s: ss, t: t + tau, to: ss, end: t + tau })); low.to = ss; low.end = t + tau; } else low = null;
        if (yy <= ground + BALL) { hi = tau; break; }
        lo = tau;
      }
      if (hi < 0) { arcs.push({ t, s: d, y, vx, vy, end: t + 9 }); break; }
      for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2, [ss, yy] = pos(m); if (yy <= at(ss) + BALL) hi = m; else lo = m; }
      arcs.push({ t, s: d, y, vx, vy, end: t + hi });
      const [sh] = pos(hi), vxh = vx * Math.exp(-K * hi), vyh = vy - G * hi;
      grazes.push({ t: t + hi, s: sh, y: at(sh), v: Math.hypot(vxh, vyh) });
      /* the ricochet: the ground takes a share of the speed and throws the ball up at a shallow angle */
      vx = vxh * 0.7; vy = Math.min(Math.abs(vyh) * 0.45, vx * 0.06);
      t += hi; d = sh; y = at(sh) + BALL;
      if (vx < 70) break;
    }
    return { dx, dz, arcs, grazes, lows };
  }

  /** The balls in the air and the earth in the air at `sec`, from the shots of the batteries. */
  update(sec: number, shots: Shot[], pxPerUnit: number): void {
    this.night?.update(sec, pxPerUnit);
    this.uniforms.uPx!.value = pxPerUnit;
    const keep = new Map<string, Path>();
    let nl = 0, np = 0, balls = 0, grazes = 0, canister = 0;
    const g = this.g, eye = this.uniforms.uEye!.value as THREE.Vector3, close: { p: Pass; d: number }[] = [];
    const line = (ax: number, ay: number, az: number, bx: number, by: number, bz: number): void => {
      if (nl >= MAX_LINES) return;
      this.lp.set([ax, ay, az, bx, by, bz], nl * 6); nl++;
    };
    const point = (x: number, y: number, z: number, size: number, r: number, gg: number, b: number, a: number, soft: number): void => {
      if (np >= MAX_POINTS || a < 0.01) return;
      this.pp.set([x, y, z], np * 3); this.ps[np] = size; this.pc.set([r, gg, b, a], np * 4); this.pk[np] = soft; np++;
    };
    /* the earth a strike throws up: clods on their own arcs, and a cloud of dust that spreads and settles */
    const earth = (x: number, y: number, z: number, dx: number, dz: number, v: number, age: number, seed: number, scale: number): void => {
      const force = Math.min(1.25, Math.max(0.35, v / 280)) * scale;
      /* clods: thrown up and forward on their own arcs, turning, gone where they fall back; a few big ones, many crumbs */
      for (let j = 0; j < CLODS; j++) {
        const h1 = hash11(seed * 3.1 + j * 7.7), h2 = hash11(seed * 5.3 + j * 3.9), h3 = hash11(seed * 9.7 + j * 1.3);
        const fwd = (1 + 6 * h1) * force, side = (h2 - 0.5) * 6 * force, up = (3.5 + 9 * h3) * force;
        const cx = x + (dx * fwd - dz * side) * age, cz = z + (dz * fwd + dx * side) * age, cy = y + 0.2 + up * age - G * age * age * 0.5;
        if (cy < g.heightAt(cx, cz) - 0.05) continue;
        const big = hash11(seed * 7.9 + j * 5.7), dry = 0.75 + 0.5 * hash11(seed * 2.7 + j * 9.1);
        point(cx, cy, cz, 0.07 + 0.36 * big * big * big, 0.21 * dry, 0.155 * dry, 0.1 * dry, 1, -(1 + Math.floor(12 * h1)) * 2 * Math.PI + 2 * Math.PI * (0.001 + 0.998 * ((age * (0.4 + 1.6 * h2)) % 1)));
      }
      /* the spray: a column of fine earth that rises fast, hangs and settles; then the dust that spreads */
      for (let j = 0; j < 4; j++) {
        const h1 = hash11(seed * 21.7 + j * 2.9), life = 1.4 + 0.6 * h1;
        if (age > life) continue;
        const up = (2.5 + 3.5 * h1) * scale * (1 - Math.exp(-3 * age));
        point(x + dx * 2 * age, y + up, z + dz * 2 * age, (1.2 + 1.6 * h1 + 2.4 * age) * scale, 0.36, 0.29, 0.21, 0.8 * Math.pow(1 - age / life, 1.3), 1 + h1);
      }
      for (let j = 0; j < 4; j++) {
        const h1 = hash11(seed * 13.3 + j * 5.1), life = 3 + 1.2 * h1;
        if (age > life) continue;
        const r = (1.6 + 5 * (1 - Math.exp(-1.2 * age))) * scale, rise = 0.9 + 1.2 * age;
        point(x + dx * (1.5 + 2.5 * h1) * age + (h1 - 0.5) * 2, y + rise * scale, z + dz * (1.5 + 2.5 * h1) * age, r * 2, 0.56, 0.49, 0.38, 0.6 * Math.pow(1 - age / life, 1.5), 2 + h1);
      }
    };
    for (const s of shots) {
      const age = sec - s.t;
      if (age < 0 || age > SHOT_LIFE) continue;
      const key = `${s.t.toFixed(3)}|${s.x.toFixed(1)}|${s.z.toFixed(1)}|${s.yaw.toFixed(3)}|${Math.round(s.range / 10)}`;
      if (s.range < CANISTER) {
        /* canister: a fan of balls over the last few hundred metres, a spray of earth where they come down */
        canister++;
        const dx = Math.sin(s.yaw), dz = -Math.cos(s.yaw);
        for (let j = 0; j < BALLS_CAN; j++) {
          const spread = (hash11(s.seed * 17.1 + j * 2.3) - 0.5) * 0.12, a = Math.atan2(dx, -dz) + spread;
          const bx = Math.sin(a), bz = -Math.cos(a), reach = s.range * (0.9 + 0.25 * hash11(s.seed * 4.7 + j));
          const tf = reach / V_CAN;
          if (age < tf) {
            const d1 = V_CAN * age, d0 = Math.max(0, d1 - 14);
            const y1 = s.y - 0.5 * G * age * age;
            line(s.x + bx * d0, s.y - 0.5 * G * Math.max(0, age - 0.035) ** 2, s.z + bz * d0, s.x + bx * d1, y1, s.z + bz * d1);
          } else {
            const gx = s.x + bx * reach, gz = s.z + bz * reach;
            earth(gx, g.heightAt(gx, gz), gz, bx, bz, 160, age - tf, s.seed * 31 + j, 0.55);
          }
        }
        continue;
      }
      const p = this.paths.get(key) ?? this.path(s);
      keep.set(key, p);
      /* the ball: the streak it draws in the last 50 ms of its flight */
      const arc = p.arcs.find((a) => sec >= a.t && sec < a.end);
      if (arc) {
        balls++;
        const at = (tau: number): [number, number, number] => {
          const d = arc.s + (arc.vx / K) * (1 - Math.exp(-K * tau)), y = arc.y + arc.vy * tau - G * tau * tau * 0.5;
          return [s.x + p.dx * d, y, s.z + p.dz * d];
        };
        const tau = sec - arc.t, b = at(tau), a = at(Math.max(0, tau - 0.05));
        line(a[0], a[1], a[2], b[0], b[1], b[2]);
      }
      for (const l of p.lows) {
        if (sec < l.t || sec > l.end + PASSES.after || l.to - l.s < 1) continue;
        const x = s.x + p.dx * l.s, z = s.z + p.dz * l.s, len = l.to - l.s, on = Math.min(len, Math.max(0, (eye.x - x) * p.dx + (eye.z - z) * p.dz));
        const d = Math.hypot(x + p.dx * on - eye.x, z + p.dz * on - eye.z);
        if (d < PASSES.reach) close.push({ p: { x, z, t: l.t, dx: p.dx, dz: p.dz, v: len / (l.end - l.t), l: len }, d });
      }
      p.grazes.forEach((q, k) => {
        const ga = sec - q.t;
        if (ga < 0 || ga > 3.6) return;
        grazes++;
        earth(s.x + p.dx * q.s, q.y, s.z + p.dz * q.s, p.dx, p.dz, q.v, ga, s.seed * 7 + k, k === 0 ? 1 : 0.75);
      });
    }
    this.paths.clear();
    for (const [k, v] of keep) this.paths.set(k, v);
    this.lineGeo.setDrawRange(0, nl * 2);
    (this.lineGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    this.pointGeo.setDrawRange(0, np);
    for (const n of ['position', 'aSize', 'aColour', 'aSoft']) (this.pointGeo.getAttribute(n) as THREE.BufferAttribute).needsUpdate = true;
    this.stats = { balls, grazes, canister };
    this.passes = close.sort((a, b) => a.d - b.d || a.p.t - b.p.t).slice(0, PASSES.count).map((q) => q.p);
    if (this.shared.uPass) tellPasses(this.shared.uPass.value as THREE.Vector4[], this.shared.uPassWay!.value as THREE.Vector3[], this.passes);
  }

  dispose(): void {
    this.night?.dispose();
    this.lineGeo.dispose(); (this.lines.material as THREE.Material).dispose();
    this.pointGeo.dispose(); (this.points.material as THREE.Material).dispose();
  }
}
