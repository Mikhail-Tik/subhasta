/* globe/ribbons.ts — every line on the map as a ribbon that grows with the clock.

   Where the source counts men, the ribbon's width is that count (Minard's device of 1869); where it does not, the line keeps a
   plain width and is dashed if it is a retreat or a flank march. Nothing here remembers the last frame: a ribbon is drawn up to
   the share of its path the frame names. */
import * as THREE from 'three';
import { type EraIndex, type Track, styleWidthKm } from '../core/era';
import type { Frame } from '../core/frame';
import { angleBetween, clamp, cross, lerp, normalize, smoothstep, type Vec3 } from '../core/math';
import { EMBER_FRAG, EMBER_VERT, RIBBON_FRAG, RIBBON_VERT } from './shaders';
import { EARTH_RADIUS_KM, PALETTE } from './tokens';

interface Line {
  track: Track;
  body: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  glow: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
  head: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>;
  ember: THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial> | null;   // only where the source counts men
  color: THREE.Color;
  cools: THREE.Color | null;   // the colour a side's retreat takes as the frost comes (the cartridge names it: Faction.frostColor)
  terminal: boolean;       // no other line takes over where this one ends: its head stays
  dashKm: number;          // 0 for a solid line
}

const KM = 1 / EARTH_RADIUS_KM;

/** How bright a line stays after its last day: whole on the day it ends, a quarter after a month, a tenth after a year — what
 *  moves in these days is what the eye should find; a march of August is still there in November, but behind. A function of the
 *  days alone, so a jump in time gives the frame that playing to it gives. */
export function ageFade(daysSinceEnd: number): number {
  if (!(daysSinceEnd > 0)) return 1;
  return lerp(1, 0.28, smoothstep(2, 30, daysSinceEnd)) * lerp(1, 0.36, smoothstep(60, 400, daysSinceEnd));
}
const HEAD_TINT = new THREE.Color(0xfff0d0);

export class Ribbons {
  readonly group = new THREE.Group();
  /** the descent's country: the counted ribbons forward, at their readable width (Minard's own device) */
  minard = false;
  private readonly lines: Line[] = [];
  private readonly tmp = new THREE.Color();

  private readonly columns: boolean;
  constructor(ix: EraIndex) {
    for (const track of ix.tracks) this.lines.push(this.build(track, ix.tracks));
    this.columns = ix.tracks.some((k) => k.operational);
  }

  private build(track: Track, all: Track[]): Line {
    const n = track.points.length;
    const position = new Float32Array(n * 6), side = new Float32Array(n * 6), halfW = new Float32Array(n * 2), along = new Float32Array(n * 2), edge = new Float32Array(n * 2);
    const index: number[] = [];
    const plain = styleWidthKm(track.style);
    for (let i = 0; i < n; i++) {
      const p = track.points[i]!, a = track.points[Math.max(0, i - 1)]!, b = track.points[Math.min(n - 1, i + 1)]!;
      const s = normalize(cross(p, normalize([b[0] - a[0], b[1] - a[1], b[2] - a[2]])));
      const w = ((track.widthKm ? track.widthKm[i]! : plain) / 2) * KM;
      for (let k = 0; k < 2; k++) {
        position.set(p, (i * 2 + k) * 3); side.set(s, (i * 2 + k) * 3);
        halfW[i * 2 + k] = w; along[i * 2 + k] = track.along[i]!; edge[i * 2 + k] = k ? -1 : 1;
      }
      if (i < n - 1) { const q = i * 2; index.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(position, 3));
    geometry.setAttribute('side', new THREE.BufferAttribute(side, 3));
    geometry.setAttribute('halfW', new THREE.BufferAttribute(halfW, 1));
    geometry.setAttribute('along', new THREE.BufferAttribute(along, 1));
    geometry.setAttribute('edge', new THREE.BufferAttribute(edge, 1));
    geometry.setIndex(index);

    const color = new THREE.Color(PALETTE[track.color]);
    const dashed = !track.strength && (track.style === 'retreat-dashed' || track.style === 'flank-maneuver' || track.style === 'partisan-raid' || track.style === 'character-path');
    const material = (glow: boolean): THREE.ShaderMaterial => new THREE.ShaderMaterial({
      vertexShader: RIBBON_VERT, fragmentShader: RIBBON_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: {
        uColor: { value: color.clone() }, uProgress: { value: 0 }, uScale: { value: 1 }, uLengthKm: { value: track.lengthKm },
        uOpacity: { value: glow ? 0.14 : 0.95 }, uSoft: { value: glow ? 0 : track.strength ? 0.62 : 0.5 }, uHead: { value: glow ? 0 : 1 },
        uDash: { value: !glow && dashed ? 34 : 0 }, uWiden: { value: glow ? 2.7 : 1 }, uPad: { value: glow ? 13 * KM : 0 }, uRadius: { value: glow ? 1.0012 : track.strength ? 1.0016 : 1.002 },
      },
    });
    const body = new THREE.Mesh(geometry, material(false)), glow = new THREE.Mesh(geometry, material(true));
    body.frustumCulled = glow.frustumCulled = false;
    glow.renderOrder = 1; body.renderOrder = track.strength ? 3 : 4;

    const headGeometry = new THREE.BufferGeometry();
    headGeometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
    const head = new THREE.Mesh(headGeometry, new THREE.MeshBasicMaterial({ color: color.clone().lerp(HEAD_TINT, 0.28), transparent: true, opacity: 0.96, side: THREE.DoubleSide, depthWrite: false }));
    head.frustumCulled = false; head.renderOrder = 6;
    this.group.add(glow, body, head);
    /* a ribbon with a count ends in a pool of light: the army is on the map from the day it stands at its first point, before
       the ribbon has any length */
    let ember: Line['ember'] = null;
    if (track.strength) {
      const quad = new THREE.BufferGeometry();
      quad.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
      quad.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]), 2));
      quad.setIndex([0, 1, 2, 0, 2, 3]);
      ember = new THREE.Mesh(quad, new THREE.ShaderMaterial({
        vertexShader: EMBER_VERT, fragmentShader: EMBER_FRAG, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
        uniforms: { uColor: { value: color.clone() }, uOpacity: { value: 0.8 } },
      }));
      ember.frustumCulled = false; ember.renderOrder = 5;
      this.group.add(ember);
    }

    const end = track.points[n - 1]!, done = track.keys.length ? track.keys[track.keys.length - 1]!.day : Number.POSITIVE_INFINITY;
    const terminal = !all.some((o) => o !== track && o.faction === track.faction && o.keys.length > 0 && o.keys[0]!.day >= done - 1e-6 && angleBetween(end, o.points[0]!) * EARTH_RADIUS_KM < 60);
    return { track, body, glow, head, ember, color, cools: track.faction?.frostColor && track.style === 'retreat-dashed' ? new THREE.Color(PALETTE[track.faction.frostColor]) : null, terminal, dashKm: dashed ? 46 : 0 };
  }

  /** Draws every line up to the share of its path the frame names. `distanceKm` is the camera's, so a ribbon keeps a readable
      width from far and from near; the proportion between ribbons is never touched. */
  update(frame: Frame, distanceKm: number): void {
    /* from near the ribbons go on thinning with the camera's height, and under ~700 km they narrow further to hair lines (at
       200 km and nearer a line of a pixel or two, never gone: `pad` keeps under a pixel of width); the proportion between
       ribbons stays. The dashes keep the length of the height alone. */
    const dashScale = clamp(distanceKm / 1500, 0.006, 1.4);
    /* the descent's country (ui/descent.ts): Minard's ribbons stand forward at their full readable width, the single units'
       columns stay back — the width is still the count of men, scaled alike for every ribbon */
    const hair = this.minard ? 1 : 1 - 0.95 * smoothstep(700, 120, distanceKm);
    const scale = clamp(distanceKm / 1500, 0.0004, 1.4) * hair;
    const px = ((distanceKm / 6371) * 0.00091) * 0.8;
    /* near the ground the columns of single units come up and the whole army's ribbon steps back behind them */
    const near = this.minard ? 0 : clamp((1800 - distanceKm) / 900);
    this.lines.forEach((line, i) => {
      const progress = frame.lines[i]?.progress ?? -1;
      /* a single unit's column is drawn only while it is on its road: once it has arrived it gives the picture back */
      const op = line.track.operational, done = progress >= 0.9995 && !line.terminal;
      const fade = op ? (done ? 0 : near) : this.columns ? 1 - 0.6 * near : 1;
      const on = progress >= 0 && fade > 0.02;
      line.body.visible = on;
      /* a column is a thin line: it needs no glow of its own (and the frame keeps its budget of draw calls) */
      line.glow.visible = on && !op;
      /* a plain line ends in an arrowhead; a ribbon that carries a count ends in its own bright front and needs none */
      /* the days since the line's last day: a line long done steps back — dimmer, never gone (nothing on the map is taken away) */
      const last = line.track.keys[line.track.keys.length - 1], age = last && progress >= 0.9995 ? frame.day - last.day : 0;
      const aged = ageFade(age);
      const live = on && (progress < 0.9995 || line.terminal);
      line.head.visible = live && !line.track.strength && progress * line.track.lengthKm > 10;
      if (line.ember) line.ember.visible = live;
      if (!on) return;
      const color = line.cools ? this.tmp.copy(line.color).lerp(line.cools, clamp(frame.air.snow * 1.05)) : line.color;
      for (const m of [line.body, line.glow]) {
        const u = m.material.uniforms;
        u.uProgress!.value = progress; u.uScale!.value = scale; (u.uColor!.value as THREE.Color).copy(color);
      }
      if (line.dashKm) line.body.material.uniforms.uDash!.value = line.dashKm * dashScale;
      line.body.material.uniforms.uPad!.value = hair < 0.999 ? px : 0;
      line.glow.material.uniforms.uPad!.value = 16 * KM * scale;
      /* a line that has handed its body on to the next one steps back: the eye goes to what is moving now */
      const past = progress >= 0.9995 && !line.terminal;
      line.body.material.uniforms.uOpacity!.value = (past ? 0.5 : 0.95) * fade * aged;
      line.glow.material.uniforms.uOpacity!.value = (past ? 0.05 : 0.14) * fade * aged;
      line.head.material.opacity = 0.96 * aged;
      if (line.ember) line.ember.material.uniforms.uOpacity!.value = 0.8 * aged;
      if (line.head.visible) this.placeHead(line, progress, scale, color);
      if (line.ember?.visible) this.placeEmber(line, progress, scale, color);
    });
  }

  private widthAt(track: Track, progress: number): number {
    if (!track.widthKm) return styleWidthKm(track.style);
    const { i, f } = this.locate(track, progress);
    return lerp(track.widthKm[i]!, track.widthKm[Math.min(track.widthKm.length - 1, i + 1)]!, f);
  }
  private locate(track: Track, progress: number): { i: number; f: number } {
    const a = track.along;
    let lo = 0, hi = a.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (a[mid]! <= progress) lo = mid; else hi = mid; }
    const d = a[hi]! - a[lo]!;
    return { i: lo, f: d > 0 ? clamp((progress - a[lo]!) / d) : 0 };
  }
  /** The head of a line on the ground: where it stands, which way it goes, and the direction across. */
  private headAt(track: Track, progress: number): { p: Vec3; t: Vec3; s: Vec3 } {
    const { i, f } = this.locate(track, progress);
    const a = track.points[i]!, b = track.points[Math.min(track.points.length - 1, i + 1)]!;
    const p: Vec3 = normalize([lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)]);
    const back = track.points[Math.max(0, i - 2)]!;
    const fwd = i + 1 < track.points.length ? b : a;
    const t = normalize([fwd[0] - back[0], fwd[1] - back[1], fwd[2] - back[2]]);
    return { p, t, s: normalize(cross(p, t)) };
  }
  private placeEmber(line: Line, progress: number, scale: number, color: THREE.Color): void {
    const { p, t, s } = this.headAt(line.track, progress);
    const half = (this.widthAt(line.track, progress) / 2) * KM * scale * 1.9 + 7 * KM * scale, r = 1.0026;
    const out = line.ember!.geometry.getAttribute('position') as THREE.BufferAttribute;
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([u, v], k) => {
      const q = normalize([p[0] + (t[0] * u! + s[0] * v!) * half, p[1] + (t[1] * u! + s[1] * v!) * half, p[2] + (t[2] * u! + s[2] * v!) * half]);
      out.setXYZ(k, q[0] * r, q[1] * r, q[2] * r);
    });
    out.needsUpdate = true;
    (line.ember!.material.uniforms.uColor!.value as THREE.Color).copy(color);
  }
  private placeHead(line: Line, progress: number, scale: number, color: THREE.Color): void {
    const { track } = line, { p, t, s } = this.headAt(track, progress);
    const w = (this.widthAt(track, progress) / 2) * KM * scale, hw = w * 1.2 + 4.5 * KM * scale, hl = w * 1.6 + 17 * KM * scale, r = 1.0024;
    const out = line.head.geometry.getAttribute('position') as THREE.BufferAttribute;
    const put = (k: number, v: Vec3): void => { const q = normalize(v); out.setXYZ(k, q[0] * r, q[1] * r, q[2] * r); };
    put(0, [p[0] + s[0] * hw, p[1] + s[1] * hw, p[2] + s[2] * hw]);
    put(1, [p[0] - s[0] * hw, p[1] - s[1] * hw, p[2] - s[2] * hw]);
    put(2, [p[0] + t[0] * hl, p[1] + t[1] * hl, p[2] + t[2] * hl]);
    out.needsUpdate = true;
    line.head.material.color.copy(color).lerp(HEAD_TINT, 0.28);
  }

  dispose(): void {
    for (const l of this.lines) { l.body.geometry.dispose(); l.body.material.dispose(); l.glow.material.dispose(); l.head.geometry.dispose(); l.head.material.dispose(); l.ember?.geometry.dispose(); l.ember?.material.dispose(); }
    this.lines.length = 0;
  }
}
