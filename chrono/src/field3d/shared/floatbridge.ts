/* field3d/shared/floatbridge.ts — BOARD L-119: a bridge of boats, there from one hour of the battle to another. G. de Chambray (Histoire de l'expédition de
   Russie. 2e éd. T. 1. Paris, 1825, p. 307, 318): in the night of 16 to 17 August 1812 Barclay had «deux ponts de bateaux» built at Smolensk; the night after,
   when the garrison had gone over, «on reploya les ponts de bateaux, et l'on brûla celui sur pilotis». Bernhardi (Denkwürdigkeiten … Toll. Bd. 1. Leipzig,
   1856, S. 373—374) has the divisions go back over three bridges at once.
   Where the two lay, the number of the boats and their shape are ours (a reconstruction): open flat boats across the stream, five long beams from boat to
   boat, planks over them, a beam along either edge to hold the planks, a cable from every other boat upstream to its anchor. */
import * as THREE from 'three';
import type { Deck, Land, XZ } from '../crossing';
import type { Footing } from '../footing';
import { EDGE } from '../river';

/** A bridge of boats of a plan's file: its two ends, its width, m, and the minutes of the battle between which it is there. */
export interface FloatBridge extends XZ { name: string; to: XZ; w: number; from: number; until: number }
/** (ours) the deck over the water, m; from boat to boat; a boat's length and width */
const FREE = 0.85, APART = 5, BOAT = { long: 8.4, wide: 1.9, up: 0.62 } as const;

/** The deck of a bridge of boats: from bank to bank, a little over the water; its ends lie on the banks where they come up to it. */
export function floatDeck(g: Land, b: FloatBridge): Deck {
  const L0 = Math.hypot(b.to.x - b.x, b.to.z - b.z) || 1, ux = (b.to.x - b.x) / L0, uz = (b.to.z - b.z) / L0, mx = (b.x + b.to.x) / 2, mz = (b.z + b.to.z) / 2;
  /* the banks are fitted to cross the water's surface at its edge (field3d/river.ts) */
  const edge = (s: number): number => { let t = 0; while (t < 90 && (g.waterAt?.(mx + ux * s * t, mz + uz * s * t) ?? 0) > EDGE) t += 0.5; return t < 0.5 ? g.heightAt(mx, mz) : g.heightAt(mx + ux * s * t, mz + uz * s * t); };
  const top = (edge(-1) + edge(1)) / 2 + FREE;
  const end = (s: number): XZ => {
    let d = 0;
    while (d < 90 && ((g.waterAt?.(mx + ux * s * d, mz + uz * s * d) ?? 0) > 0.36 || (d < 60 && g.heightAt(mx + ux * s * d, mz + uz * s * d) < top - 0.6))) d += 1;
    return { x: mx + ux * s * d, z: mz + uz * s * d };
  };
  const a = end(-1), e = end(1), len = Math.hypot(e.x - a.x, e.z - a.z);
  const foot = (p: XZ, s: number): XZ => { const run = Math.min(20, Math.max(5, Math.abs(top - g.heightAt(p.x, p.z)) * 7)); return { x: p.x + ux * s * run, z: p.z + uz * s * run }; };
  return { a, b: e, fa: foot(a, -1), fb: foot(e, 1), top, half: b.w / 2, len, ux, uz, from: b.from, until: b.until };
}

const PLANK = [0.4, 0.34, 0.27] as const, BEAM = [0.36, 0.29, 0.21] as const, HULL = [0.17, 0.145, 0.12] as const, INSIDE = [0.3, 0.25, 0.19] as const, ROPE = [0.42, 0.37, 0.28] as const;
type RGB = readonly [number, number, number];

/** The bridges as one mesh in the works' own material (field3d/works.ts): position, normal, color, aKind. `floor` — what a visitor walks on. */
export function buildFloats(g: Land, all: readonly FloatBridge[], floor?: Footing): THREE.BufferGeometry {
  const pos: number[] = [], nor: number[] = [], col: number[] = [], kind: number[] = [];
  for (const b of all) float(g, b, pos, nor, col, kind, floor);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setAttribute('aKind', new THREE.Float32BufferAttribute(kind, 1));
  geo.computeBoundingSphere();
  return geo;
}
function float(g: Land, b: FloatBridge, pos: number[], nor: number[], col: number[], kind: number[], floor?: Footing): void {
  const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
  const d = floatDeck(g, b), { ux, uz, top, len, half } = d, level = top - FREE, yaw = Math.atan2(uz, ux), boards = 10 + yaw;
  /* along the bridge, to its right, up */
  const P = (s: number, r: number, y: number): THREE.Vector3 => V(d.a.x + ux * s - uz * r, y, d.a.z + uz * s + ux * r);
  const tri = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, rgb: RGB, k: number): void => { const n = V(0, 0, 0).subVectors(q, p).cross(V(0, 0, 0).subVectors(r, p)).normalize(); for (const v of [p, q, r]) { pos.push(v.x, v.y, v.z); nor.push(n.x, n.y, n.z); col.push(...rgb); kind.push(k); } };
  const quad = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, t: THREE.Vector3, rgb: RGB, k: number): void => { tri(p, q, r, rgb, k); tri(p, r, t, rgb, k); };
  /* a face looking away from `from` */
  const face = (p: THREE.Vector3, q: THREE.Vector3, r: THREE.Vector3, t: THREE.Vector3, from: THREE.Vector3, rgb: RGB, k: number): void => {
    const n = V(0, 0, 0).subVectors(q, p).cross(V(0, 0, 0).subVectors(r, p));
    if (n.dot(V((p.x + r.x) / 2 - from.x, (p.y + r.y) / 2 - from.y, (p.z + r.z) / 2 - from.z)) < 0) quad(t, r, q, p, rgb, k); else quad(p, q, r, t, rgb, k);
  };
  const beam = (s0: number, s1: number, r0: number, r1: number, y0: number, y1: number, rgb: RGB, top_ = 1): void => {
    const m = P((s0 + s1) / 2, (r0 + r1) / 2, (y0 + y1) / 2), c = (s: number, r: number, y: number): THREE.Vector3 => P(s, r, y);
    face(c(s0, r0, y1), c(s1, r0, y1), c(s1, r1, y1), c(s0, r1, y1), m, rgb, top_); face(c(s0, r0, y0), c(s1, r0, y0), c(s1, r1, y0), c(s0, r1, y0), m, rgb, 1);
    for (const r of [r0, r1]) face(c(s0, r, y0), c(s1, r, y0), c(s1, r, y1), c(s0, r, y1), m, rgb, 1);
    for (const s of [s0, s1]) face(c(s, r0, y0), c(s, r1, y0), c(s, r1, y1), c(s, r0, y1), m, rgb, 1);
  };
  const hash = (i: number): number => { const q = Math.sin(i * 127.1 + 3.7) * 43758.5453; return q - Math.floor(q); };
  /* the planks in lengths of a boat's bay, each bay a finger's breadth higher or lower than the next */
  const bays = Math.max(2, Math.round(len / APART)), bay = len / bays;
  for (let i = 0; i < bays; i++) beam(i * bay, (i + 1) * bay - 0.02, -half, half, top - 0.06, top + 0.015 * (hash(i) - 0.5), PLANK, boards);
  for (let j = 0; j < 5; j++) { const r = -half + 0.5 + ((2 * half - 1) * j) / 4; beam(-0.6, len + 0.6, r - 0.09, r + 0.09, top - 0.24, top - 0.06, BEAM); }
  for (const s of [-1, 1]) beam(0, len, s * half - 0.09, s * half + 0.09, top, top + 0.14, BEAM);
  /* the boats: a flat bottom, sides that lean out, both ends drawn up; a third of a boat under the water */
  const wet = (s: number): boolean => { const q = P(s, 0, 0); return (g.waterAt?.(q.x, q.z) ?? 1) > 0.4; };
  for (let i = 0; i <= bays; i++) {
    const s = Math.min(len - 0.8, Math.max(0.8, i * bay));
    if (!wet(s)) { beam(s - 0.12, s + 0.12, -half, half, top - 0.42, top - 0.24, BEAM); continue; }
    const slip = (hash(i + 40) - 0.5) * 0.9, keel = level - 0.32, rim = level + BOAT.up - 0.02, R = [-1, -0.62, 0.62, 1].map((q) => q * BOAT.long / 2 + slip);
    const low = [0.12, 0.62, 0.62, 0.12].map((q) => q * BOAT.wide / 2 * 1.1), high = [0.3, 1, 1, 0.3].map((q) => (q * BOAT.wide) / 2), yb = [level + 0.12, keel, keel, level + 0.12], yt = [rim + 0.2, rim, rim, rim + 0.2], mid = P(s, slip, rim);
    for (let k = 0; k < 3; k++) {
      for (const e of [-1, 1]) {
        face(P(s + e * low[k]!, R[k]!, yb[k]!), P(s + e * low[k + 1]!, R[k + 1]!, yb[k + 1]!), P(s + e * high[k + 1]!, R[k + 1]!, yt[k + 1]!), P(s + e * high[k]!, R[k]!, yt[k]!), mid, HULL, 1);
        /* its inner side, and the rail along the top */
        const t = 0.07, a0 = P(s + e * (low[k]! - t), R[k]!, yb[k]! + t), a1 = P(s + e * (low[k + 1]! - t), R[k + 1]!, yb[k + 1]! + t), b1 = P(s + e * (high[k + 1]! - t), R[k + 1]!, yt[k + 1]!), b0 = P(s + e * (high[k]! - t), R[k]!, yt[k]!), out = P(s + e * 4, slip, rim);
        face(a0, a1, b1, b0, out, INSIDE, 1);
        face(b0, b1, P(s + e * high[k + 1]!, R[k + 1]!, yt[k + 1]!), P(s + e * high[k]!, R[k]!, yt[k]!), P(s, slip, rim - 5), BEAM, 1);
      }
      face(P(s - low[k]!, R[k]!, yb[k]! + 0.05), P(s + low[k]!, R[k]!, yb[k]! + 0.05), P(s + low[k + 1]!, R[k + 1]!, yb[k + 1]! + 0.05), P(s - low[k + 1]!, R[k + 1]!, yb[k + 1]! + 0.05), P(s, slip, keel - 5), INSIDE, 1);
    }
    for (const k of [0, 3]) face(P(s - low[k]!, R[k]!, yb[k]!), P(s + low[k]!, R[k]!, yb[k]!), P(s + high[k]!, R[k]!, yt[k]!), P(s - high[k]!, R[k]!, yt[k]!), mid, HULL, 1);
    /* the cable of every other boat */
    if (i % 2 === 1) { const e = 1, r0 = e * BOAT.long / 2 + slip; quad(P(s - 0.02, r0, rim + 0.15), P(s + 0.02, r0, rim + 0.15), P(s + 0.02, r0 + 7, level - 0.1), P(s - 0.02, r0 + 7, level - 0.1), ROPE, 1); quad(P(s - 0.02, r0 + 7, level - 0.1), P(s + 0.02, r0 + 7, level - 0.1), P(s + 0.02, r0, rim + 0.15), P(s - 0.02, r0, rim + 0.15), ROPE, 1); }
  }
  /* from the planks down to the bank, or up to it */
  for (const [e, f, sg] of [[0, Math.hypot(d.fa.x - d.a.x, d.fa.z - d.a.z), -1], [len, Math.hypot(d.fb.x - d.b.x, d.fb.z - d.b.z), 1]] as const) {
    const low = (r: number): THREE.Vector3 => { const q = P(e + sg * f, r, 0); return V(q.x, g.heightAt(q.x, q.z) + 0.04, q.z); }, a = P(e, -half, top), c = P(e, half, top), p = low(-half), q = low(half);
    face(a, c, q, p, P(e, 0, top - 9), PLANK, boards);
    for (const [u, v] of [[a, p], [c, q]] as const) face(u, v, V(v.x, v.y - 0.5, v.z), V(u.x, u.y - 0.9, u.z), P(e + (sg * f) / 2, 0, top), BEAM, 1);
    floor?.quad(a, c, q, p, b.until, b.from);
  }
  floor?.quad(P(0, -half, top), P(0, half, top), P(len, half, top), P(len, -half, top), b.until, b.from);
}
