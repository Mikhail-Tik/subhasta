/* field3d/hit.ts — the viewer's ball meets a man (board F-40; the author's word of 24 Dec 2026: «…стрельнуть из ружья и попасть в
   человека, и он будет ранен или убит, кровь, раны»; of 25 Dec: only on fields of battle, and bloodless in the lesson).

   Who stands where is the army's own rule (field3d/army.ts `inspect`: the unit's pose, the formation's slots, the men still in
   the ranks) — read here for every man near the muzzle; the ball's way is the musket's reckoning (field3d/musket.ts), stepped,
   and the first man a step passes through is the man it meets. He falls where he stood — in place of one of the falls his
   battalion was still to have that day (`Army.strike`), so the day's losses do not grow; moving the clock undoes the viewer's
   hits (`Army.unstrike`). Men with names (lane H's scenes among the ranks) are not of the ranks and are never met.

   What is ours, and said so under «Источник»: that the first man on the ball's way is hit; what the hit does to him by where
   it strikes (HIT_BASIS); the stain on the ground. */
import * as THREE from 'three';
import type { Army, ArmyUnit } from './army';
import { type Crowd, seedOf } from './crowd';
import { onWay } from './crossing';
import { aside, mirror, slotOf } from './drill';
import type { V3 } from './musket';

/** A man of the ranks as the ball sees him: an upright body `r` wide and `h` high on the land at (x, z). */
export interface Man {
  row: number; man: number; x: number; y: number; z: number; r: number; h: number;
  /** the way his formation faces (radians clockwise from north) and his rank in it (0 — the front) */
  yaw: number; rank: number;
  unit: ArmyUnit;
  kind: 'foot' | 'horse' | 'crew' | 'skirm';
}

/** Every man of the ranks within `reach` of `near` — the men on foot, the horsemen, the crews of the guns (not the guns, not
 *  their teams). The places are the army's own: the same reckoning as the card of a figure. */
export function menNear(army: Army, crowd: Crowd, heightAt: (x: number, z: number) => number, near: { x: number; z: number }, reach = 330): Man[] {
  const out: Man[] = [];
  for (const unit of army.units) for (const part of unit.parts) {
    if (part.kind === 'gun' || part.kind === 'team') continue;
    const pose = crowd.pose(part.row), spec = part.spec;
    if (!pose || !(pose.alive > 0) || Math.hypot(pose.x - near.x, pose.z - near.z) > reach + part.front) continue;
    const alive = Math.max(1, Math.round(pose.alive * part.men)), late = (pose.blend ?? 0) > 0.5 && !!pose.formTo;
    const form = late ? pose.formTo! : pose.form, yaw = late && pose.yawTo !== undefined ? pose.yawTo : pose.yaw;
    const ox = late ? pose.toX ?? 0 : 0, oz = late ? pose.toZ ?? 0 : 0, c = Math.cos(yaw), sn = Math.sin(yaw);
    const horse = spec.kind === 'horse', r = horse ? 0.75 : 0.35, h = horse ? 2.6 : 1.85;
    const lines = { ...spec, crewPerGun: spec.crewPerGun ?? 8 }, road = army.onRoad(pose) ? army.ways.lines[pose.way!]! : null;
    for (let m = 0; m < alive; m++) {
      const sl = slotOf(form, m, seedOf(part.row, m), alive, lines);
      const sx = (late ? pose.flipTo : pose.flip) ? mirror(form, m, sl.x, lines) : sl.x, w = aside(pose.formTo ? undefined : pose.gate, form, alive, lines, sx, sl.z, seedOf(part.row, m), spec.kind === 'horse'), ax = sx + w.x, az = sl.z + w.z;
      const on = road ? onWay(road, pose.s!, spec, form, m, sl) : null, x = on ? on.x : pose.x + ox + c * ax - sn * az, z = on ? on.z : pose.z + oz + sn * ax + c * az;
      if (Math.hypot(x - near.x, z - near.z) > reach) continue;
      out.push({ row: part.row, man: m, x, y: Math.max(heightAt(x, z), on?.y ?? -Infinity), z, r, h, yaw: on ? on.yaw : yaw, rank: sl.rank, unit, kind: horse ? 'horse' : part.kind });
    }
  }
  return out;
}

export interface Met { man: Man; at: V3; /** how high on him, m */ height: number; /** how far along the step, 0…1 */ k: number }
/** The first man a straight step of the ball's way (from `a` to `b`) passes through; null when it passes through none. */
export function meets(a: V3, b: V3, men: readonly Man[]): Met | null {
  const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, d2 = dx * dx + dz * dz;
  if (d2 < 1e-12) return null;
  let best: Met | null = null;
  for (const m of men) {
    /* where the step comes nearest to his axis; then back along it to where it enters his body */
    const t = ((m.x - a.x) * dx + (m.z - a.z) * dz) / d2, px = a.x + dx * t, pz = a.z + dz * t, off2 = (px - m.x) ** 2 + (pz - m.z) ** 2;
    if (off2 >= m.r * m.r) continue;
    const k = t - Math.sqrt((m.r * m.r - off2) / d2);
    if (k < 0 || k > 1 || (best && k >= best.k)) continue;
    const y = a.y + dy * k;
    if (y < m.y - 0.02 || y > m.y + m.h) continue;
    best = { man: m, at: { x: a.x + dx * k, y, z: a.z + dz * k }, height: y - m.y, k };
  }
  return best;
}

export type Outcome = 'killed' | 'grave' | 'leg' | 'horse';
/** What the hit does to him, by how high it strikes — OURS (HIT_BASIS): the legs — a wound that takes him out of the ranks; the
 *  trunk — a grave wound; the chest and the head — death. Under a horseman, low — his horse. */
export function outcomeOf(m: Pick<Man, 'h' | 'kind'>, height: number): Outcome {
  if (m.kind === 'horse' && height < 1.45) return 'horse';
  const k = m.kind === 'horse' ? (height - 1.45) / (m.h - 1.45) * 0.5 + 0.5 : height / m.h;
  return k < 0.5 ? 'leg' : k < 0.72 ? 'grave' : 'killed';
}

/** Where he lies and how he is turned: a man of the front rank falls a step before the line, one behind it — where he stood. */
export function whereFallen(m: Man, seed: number): { x: number; z: number; yaw: number } {
  const ahead = m.rank === 0 ? 1.1 : 0, fx = Math.sin(m.yaw), fz = -Math.cos(m.yaw);
  return { x: m.x + fx * ahead, z: m.z + fz * ahead, yaw: m.yaw + (seed - 0.5) * 1.4 };
}

const WHO: Record<Man['kind'], string> = { foot: 'пехотинец', horse: 'всадник', crew: 'артиллерист', skirm: 'стрелок' };
const ru = (n: number): string => String(Math.round(n));
/** What is said after a hit. In the lesson — without wounds and blood: he has left the ranks, no more. */
export function hitLine(metres: number, m: Pick<Man, 'kind'> & { unit: { u: { name: string } } }, out: Outcome, bloodless: boolean): string {
  const head = `Попадание в ${ru(metres)} м: ${WHO[m.kind]} — ${m.unit.u.name}`;
  if (bloodless) return `${head} — выбыл из строя.`;
  return `${head} — ${out === 'killed' ? 'убит' : out === 'grave' ? 'тяжело ранен' : out === 'leg' ? 'ранен в ногу, выбыл из строя' : 'под ним ранена лошадь, выбыл из строя'}.`;
}
/** said when comrades stand before the muzzle */
export const FRIENDS_LINE = 'Свои на линии огня: пока перед стволом товарищи, курок не спускают. Повернитесь к неприятелю.';
/** how near a comrade on the line of the barrel stops the shot, m */
export const FRIENDS_NEAR = 30;
export const HIT_BASIS = 'Попадание: пуля задевает первого человека неприятельского строя на своём пути. Он падает вместо одного из тех, кому по реконструкции потерь предстояло выбыть в этот день, — потери стороны не растут; перемотка времени возвращает ход событий. По своим выстрел не делается. Исход по месту попадания и пятно на земле — допущение редакции.';

/* ─── the stain on the ground where a man fell ─── */

const MAX_STAINS = 24;
/** A dark stain under each man the viewer's ball has brought down: it spreads over the first half-minute and stays. One draw
 *  call; nothing in the lesson (the view does not add any there). */
export class Stains {
  readonly mesh: THREE.InstancedMesh;
  private readonly list: { x: number; y: number; z: number; t: number; seed: number }[] = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly s = new THREE.Vector3();
  private readonly p = new THREE.Vector3();
  private shown = '';
  constructor() {
    const g = new THREE.CircleGeometry(1, 16).rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({ color: 0x5c0f0b, transparent: true, opacity: 0.74, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    this.mesh = new THREE.InstancedMesh(g, material, MAX_STAINS);
    this.mesh.name = 'Пятна на земле'; this.mesh.count = 0; this.mesh.frustumCulled = false; this.mesh.renderOrder = 1;
  }
  get count(): number { return this.list.length; }
  add(x: number, y: number, z: number, t: number, seed: number): void {
    if (this.list.length >= MAX_STAINS) this.list.shift();
    this.list.push({ x, y, z, t, seed }); this.shown = '';
  }
  /** how wide a stain is `age` seconds after the fall, m (half its width) */
  static radius(age: number): number { return age <= 0 ? 0 : 0.1 + 0.26 * (1 - Math.exp(-age / 12)); }
  update(sec: number): void {
    const key = `${this.list.length}:${Math.floor(sec * 2)}`;
    if (key === this.shown) return;
    this.shown = key;
    let n = 0;
    for (const st of this.list) {
      const r = Stains.radius(sec - st.t);
      if (r <= 0) continue;
      this.q.setFromAxisAngle(THREE.Object3D.DEFAULT_UP, st.seed * Math.PI * 2);
      this.m.compose(this.p.set(st.x, st.y + 0.03, st.z), this.q, this.s.set(r * (1.15 + 0.5 * st.seed), 1, r * (0.75 + 0.3 * (1 - st.seed))));
      this.mesh.setMatrixAt(n++, this.m);
    }
    this.mesh.count = n; this.mesh.instanceMatrix.needsUpdate = true;
  }
  clear(): void { this.list.length = 0; this.mesh.count = 0; this.shown = ''; }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
