/* field3d/army.ts — the armies of the battle on the ground, man by man.

   Every unit the records put on the field at a minute stands there as battalions (squadrons, sotnias, batteries) in two lines,
   where its record puts it (core/battle.ts: the same rule as the plan, with the drill's pace between records). What is the
   source's and what is ours is said on the page:
     · where and when — the records (with their circles of error);
     · how many men — the strength of the unit's own record in `forces` at the battle (date within three days), with its
       source; where the package has none, a stated scheme by the unit's level (a corps 16 battalions of 500, a division 8…);
     · formation and fire — the drill as a reconstruction: battalion columns to attack, the first line deployed to defend; the
       first line fires by battalion every 24 s while the enemy is within a kilometre and the unit stands; the batteries fire
       every 40 s; every volley and shot leaves its smoke (field3d/smoke.ts);
     · the uniform — the cartridge's plate of the same side and arm, as a sample (the plate is named on the page).
   Everything here is a function of the battle's time in seconds: a frame at 07:42:10 is the same however it was reached. */
import * as THREE from 'three';
import { unitsAt, type UnitAt } from '../core/battle';
import type { EraIndex } from '../core/era';
import { isoToJdn } from '../core/calendar';
import type { BattleUnit, TacticalBattle, UniformPlate } from '../types/chronoglobe';
import { fromPlate, MATERIAL } from './common';
import { type Crowd, type Formation, type Gait, hash11, seedOf, type UnitSpec } from './crowd';
import { SHOT_LIFE, type Shot } from './fire';
import type { Headgear } from './geometry';
import type { Ground } from './ground';
import type { Emission } from './smoke';

type Kind = 'foot' | 'horse' | 'gun' | 'crew';
interface Part { row: number; kind: Kind; ox: number; oz: number; men: number; first: boolean; seed: number; front: number; spacing?: number }
export interface ArmyUnit {
  u: BattleUnit;
  men: number;
  /** the strength's source, or null when the figure is the scheme's */
  source: { what: string; men: number; cite: string } | null;
  plate: UniformPlate | null;
  parts: Part[];
  /** the batteries drawn with it (a scheme): guns and their crews, not counted in `men` */
  guns: number; gunners: number;
}

const SCHEME_BATTALIONS: Record<BattleUnit['level'], number> = { army: 24, corps: 16, division: 8, detachment: 4, brigade: 4, regiment: 2, battery: 0 };
const SCHEME_SQUADRONS: Record<BattleUnit['level'], number> = { army: 32, corps: 24, division: 16, detachment: 8, brigade: 8, regiment: 4, battery: 0 };
const VOLLEY = 24, SHOT = 40;
const HEADGEAR: Record<string, Headgear> = { shako: 'shako', kiver: 'kiver', bearskin: 'bearskin', 'helmet-crest': 'helmet', bicorne: 'bicorne' };

/** a work the batteries may stand in: its place, its front, and the outline its record carries */
export interface Seat { x: number; z: number; yaw: number; kind?: string; trace?: { x: number; z: number }[] }
/* the k-th battery in a work with an outline: along its longest faces in turn, the middle of the face, 6 m inside, turned square to it */
function faceOf(w: Seat, k: number): { x: number; z: number; yaw: number } | null {
  const T = w.trace;
  if (!T || T.length < 3) return null;
  const cx = T.reduce((q, p) => q + p.x, 0) / T.length, cz = T.reduce((q, p) => q + p.z, 0) / T.length;
  const segs = T.slice(1).map((b, i) => ({ a: T[i]!, b, len: Math.hypot(b.x - T[i]!.x, b.z - T[i]!.z) })).sort((p, q) => q.len - p.len).slice(0, 2);
  const s = segs[k % segs.length]!;
  const ux = (s.b.x - s.a.x) / (s.len || 1), uz = (s.b.z - s.a.z) / (s.len || 1);
  const mx = (s.a.x + s.b.x) / 2, mz = (s.a.z + s.b.z) / 2;
  let nx = -uz, nz = ux;
  if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
  return { x: mx - nx * 6, z: mz - nz * 6, yaw: Math.atan2(nx, -nz) };
}

export class Army {
  readonly units: ArmyUnit[] = [];
  /** the guns' shots of the last update still followed in the air (field3d/fire.ts) */
  readonly shots: Shot[] = [];
  private readonly byId = new Map<string, ArmyUnit>();
  /** figures on the field (for the card) */
  readonly total: number;

  /** `works`: the earthworks' places — a defending unit within 600 m sets its batteries in the nearest */
  constructor(private readonly b: TacticalBattle, private readonly g: Ground, private readonly crowd: Crowd, ix: EraIndex, firstRow: number,
    private readonly works: Seat[] = []) {
    const plates = [...ix.uniforms.values()];
    const day0 = isoToJdn(b.date.start), day1 = isoToJdn(b.date.end ?? b.date.start);
    const rows = new Map<string, number>();
    let paletteRow = firstRow;
    const rowOf = (p: UniformPlate | null): number => {
      const k = p?.id ?? '-';
      if (!rows.has(k)) { crowd.palette(paletteRow, p ? fromPlate(p.drawing) : { ...MATERIAL }); rows.set(k, paletteRow++); }
      return rows.get(k)!;
    };
    let total = 0;
    for (const u of b.units) {
      /* the strength: the unit's own record, at the battle */
      let source: ArmyUnit['source'] = null;
      const f = u.unitId ? ix.forces.get(u.unitId) : undefined;
      const near = (f?.strength ?? []).filter((s) => s.men && s.date && isoToJdn(s.date) >= day0 - 3 && isoToJdn(s.date) <= day1)
        .sort((x, y) => (x.provenance.certainty === 'V' ? 0 : 1) - (y.provenance.certainty === 'V' ? 0 : 1));
      if (near[0]) source = { what: near[0].what, men: near[0].men!, cite: near[0].provenance.citationDetail };
      const horse = u.arm === 'cavalry' || u.arm === 'cossacks';
      const plate = this.plateFor(u, plates);
      const head: Headgear = plate ? HEADGEAR[plate.drawing.headgear] ?? 'none' : u.arm === 'militia' || u.arm === 'cossacks' ? 'none' : u.side === 'russia' ? 'kiver' : 'shako';
      const palette = rowOf(plate);
      const parts: Part[] = [];
      const a: ArmyUnit = { u, men: 0, source, plate, parts, guns: 0, gunners: 0 };
      if (u.arm === 'artillery') {
        /* a battery that stands in a work keeps its guns close behind the parapet (5.5 m a gun); in the open, 18 m */
        const inWork = u.positions.some((q) => q.state === 'defending' && this.works.some((w) => { const l = g.toLocal(q.coord.lat, q.coord.lng); return Math.hypot(w.x - l.x, w.z - l.z) < 600; }));
        this.battery(a, 12, 0, -60, palette, head, inWork ? 5.5 : 18);
      } else if (horse) {
        const per = u.arm === 'cossacks' ? 100 : 125;
        const n = source ? Math.max(2, Math.min(48, Math.round(source.men / per))) : SCHEME_SQUADRONS[u.level];
        const men = source ? Math.round(source.men / n) : per;
        this.lines(a, n, men, 'horse', u.arm === 'cossacks' ? 85 : 75, 160, palette, head, !!plate?.drawing.armour, u.arm === 'cossacks');
      } else {
        const n = source ? Math.max(1, Math.min(40, Math.round(source.men / 520))) : SCHEME_BATTALIONS[u.level];
        const men = source ? Math.round(source.men / n) : 500;
        this.lines(a, n, men, 'foot', 130, 230, palette, head, false, false);
        /* the unit's guns: a battery ahead of a division, two ahead of a corps (a scheme: the order of battle is not in the package) */
        const guns = u.level === 'corps' || u.level === 'army' ? 2 : u.level === 'division' ? 1 : 0;
        for (let k = 0; k < guns; k++) this.battery(a, 12, (k - (guns - 1) / 2) * 260, -110, rowOf(null), u.side === 'russia' ? 'kiver' : 'shako');
      }
      a.men = parts.reduce((n, p) => n + (p.kind === 'foot' || p.kind === 'horse' ? p.men : 0), 0);
      a.guns = parts.reduce((n, p) => n + (p.kind === 'gun' ? p.men : 0), 0);
      a.gunners = parts.reduce((n, p) => n + (p.kind === 'crew' ? p.men : 0), 0);
      total += a.men + a.gunners;
      this.units.push(a);
      this.byId.set(u.id, a);
    }
    this.total = total;
  }

  /** the cartridge's plate of the unit's side and arm: a sample of the uniform, never a claim about this unit's own */
  private plateFor(u: BattleUnit, plates: UniformPlate[]): UniformPlate | null {
    const mine = plates.filter((p) => p.side === u.side);
    if (u.arm === 'infantry') return mine.find((p) => (p.arm === 'infantry' || p.arm === 'grenadiers') && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'guard') return mine.find((p) => p.arm === 'guard' && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'cavalry') return mine.find((p) => p.arm === 'heavy-cavalry') ?? mine.find((p) => p.arm === 'light-cavalry') ?? null;
    return null;
  }

  private add(spec: Omit<UnitSpec, 'id' | 'name'>, a: ArmyUnit, k: number): number {
    return this.crowd.add({ ...spec, id: `${a.u.id}:${k}`, name: a.u.name });
  }

  /** n battalions (squadrons) of `men` in two lines, `gap` metres a slot along the front, `depth` between the lines */
  private lines(a: ArmyUnit, n: number, men: number, kind: 'foot' | 'horse', gap: number, depth: number, palette: number, head: Headgear, cuirass: boolean, lance: boolean): void {
    const n1 = Math.ceil(n / 2);
    for (let k = 0; k < n; k++) {
      const first = k < n1, inLine = first ? n1 : n - n1, at = first ? k : k - n1;
      const ox = (at - (inLine - 1) / 2) * gap, oz = first ? 0 : depth;
      const spec: Omit<UnitSpec, 'id' | 'name'> = kind === 'foot'
        ? { kind: 'foot', men, files: Math.ceil(men / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 36, headgear: head, palette, stride: 0.71 }
        : { kind: 'horse', men, files: Math.ceil(men / 2), ranks: 2, fileSpacing: 1.0, rankSpacing: 3.2, columnFiles: 12, headgear: head, palette, stride: 1.75, cuirass, lance };
      const row = this.add(spec, a, a.parts.length);
      a.parts.push({ row, kind, ox, oz, men, first, seed: hash11(row * 7.31 + 0.5), front: kind === 'foot' ? Math.ceil(men / 3) * 0.62 : Math.ceil(men / 2) });
    }
  }

  private battery(a: ArmyUnit, guns: number, ox: number, oz: number, palette: number, head: Headgear, spacing = 18): void {
    const k = a.parts.length;
    const gunRow = this.add({ kind: 'gun', men: guns, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 2, headgear: 'none', palette, stride: 1, calibre: 'light' }, a, k);
    const crewRow = this.add({ kind: 'foot', men: guns * 8, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 4, crewPerGun: 8, headgear: head, palette, stride: 0.7 }, a, k + 1);
    const seed = hash11(gunRow * 3.7 + 0.25);
    a.parts.push({ row: gunRow, kind: 'gun', ox, oz, men: guns, first: true, seed, front: guns * spacing, spacing });
    a.parts.push({ row: crewRow, kind: 'crew', ox, oz, men: guns * 8, first: true, seed, front: guns * spacing });
  }

  /** Sets every part's pose for the battle's second `sec`; returns the smoke of the volleys and shots still in the air near
   *  the eye (within `reach` metres). */
  update(sec: number, eye: THREE.Vector3, reach = 3200): Emission[] {
    const g = this.g, min = sec / 60;
    const now = unitsAt(this.b, min);
    const here = new Map(now.map((x) => [x.u.id, x]));
    const pts = now.map((x) => ({ x, p: g.toLocal(x.lat, x.lng) }));
    const out: Emission[] = [];
    this.shots.length = 0;
    for (const a of this.units) {
      const at = here.get(a.u.id);
      if (!at) { for (const p of a.parts) this.crowd.set(p.row, { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 0 }); continue; }
      const c = g.toLocal(at.lat, at.lng);
      /* facing: along the road while it goes; else towards the nearest enemy (or the enemy's middle) */
      let yaw: number;
      let enemy = Infinity;
      let ex = 0, ez = 0;
      for (const q of pts) {
        if (q.x.u.side === a.u.side) continue;
        const d = Math.hypot(q.p.x - c.x, q.p.z - c.z);
        if (d < enemy) { enemy = d; ex = q.p.x; ez = q.p.z; }
      }
      if (at.next && at.pace !== 'stand') { const n = g.toLocal(at.next.lat, at.next.lng); yaw = Math.atan2(n.x - c.x, -(n.z - c.z)); }
      else if (enemy < Infinity) yaw = Math.atan2(ex - c.x, -(ez - c.z));
      else yaw = 0;
      const odometer = this.odometer(at);
      const engaged = at.pace === 'stand' && (at.state === 'attacking' || at.state === 'defending') && enemy < 1000 && !at.stale;
      const fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = Math.sin(yaw);
      const near = Math.hypot(c.x - eye.x, c.z - eye.z) < reach + 1500;
      let work: Seat | null = null;
      if (at.state === 'defending' && at.pace === 'stand') {
        let best = 600;
        for (const w of this.works) { const d = Math.hypot(w.x - c.x, w.z - c.z); if (d < best) { best = d; work = w; } }
      }
      /* a unit whose place is the work itself stands behind the parapet, not across it: its foot 140 m back, its horse 260 m
         (a scheme: the sources name the work, not the ground behind it) */
      const behind = work && Math.hypot(work.x - c.x, work.z - c.z) < 150;
      let gunAt = 0;
      for (const p of a.parts) {
        let x = c.x + rx * p.ox - fx * p.oz, z = c.z + rz * p.ox - fz * p.oz;
        if (behind && (p.kind === 'foot' || p.kind === 'horse')) { const s = p.kind === 'foot' ? 140 : 260; x -= fx * s; z -= fz * s; }
        if (work && (p.kind === 'gun' || p.kind === 'crew')) {
          /* behind the work's parapet, the batteries side by side along it */
          const k = p.kind === 'gun' ? gunAt++ : gunAt - 1, wr = [Math.cos(work.yaw), Math.sin(work.yaw)], wf = [Math.sin(work.yaw), -Math.cos(work.yaw)];
          const face = faceOf(work, k);
          if (face) { x = face.x; z = face.z; }
          else { x = work.x + wr[0]! * (k - 0.5) * 120 - wf[0]! * 6; z = work.z + wr[1]! * (k - 0.5) * 120 - wf[1]! * 6; }
        }
        const pose = this.pose(a, at, p, sec, engaged);
        const gunYaw = work && (p.kind === 'gun' || p.kind === 'crew') ? faceOf(work, gunAt - 1)?.yaw ?? work.yaw : null;
        this.crowd.set(p.row, { x, z, yaw: gunYaw ?? yaw, odometer: odometer + p.seed * 0.37, alive: at.stale ? 0.85 : 1, ...pose });
        /* the smoke of this part's volleys and shots that are still in the air */
        if (!near || pose.volley === undefined || !(pose.gait === 'fire')) continue;
        if (Math.hypot(x - eye.x, z - eye.z) > reach) continue;
        if (p.kind === 'gun') { this.guns(p, x, z, gunYaw ?? yaw, pose.volley, sec, Math.max(120, enemy - Math.abs(p.oz)), out); continue; }
        /* the battalion's volley: one cloud along its front */
        const life = 48, y = g.heightAt(x, z) + 1.5;
        for (let t = pose.volley; t > sec - life && t > pose.volley - life - VOLLEY; t -= VOLLEY)
          out.push({ t, x: x + fx * 1.5, y, z: z + fz * 1.5, yaw, width: p.front, count: 14, size: 4.5, life, push: 2.5 });
      }
    }
    return out;
  }

  /** A battery's guns one by one: each fires on the battery's beat and 0–3 s after it (the very offset its flash takes in the
   *  crowd's shader), from its own muzzle, with its own cloud of smoke; the shots still in the air go to field3d/fire.ts. */
  private guns(p: Part, x: number, z: number, yaw: number, volley: number, sec: number, range: number, out: Emission[]): void {
    const g = this.g, n = p.men, sp = p.spacing ?? 18, c = Math.cos(yaw), s = Math.sin(yaw), life = 85;
    for (let m = 0; m < n; m++) {
      /* the slot's own numbers, as the GPU reads them (a 32-bit float) */
      const sd = Math.fround(seedOf(p.row, m));
      const off = hash11(sd * 2.3) * 3.0, j1 = hash11(sd * 91.7) - 0.5, j2 = hash11(sd * 37.3) - 0.5;
      const ox = (m - (n - 1) / 2) * sp + j1 * 0.12, oz = j2 * 0.1;
      const gx = x + c * ox - s * oz, gz = z + s * ox + c * oz;
      const yw = yaw + (hash11(sd * 13.1) - 0.5) * 0.05;
      const mx = gx + Math.sin(yw) * 1.55, mz = gz - Math.cos(yw) * 1.55, my = g.heightAt(gx, gz) + 1.05;
      let t = volley + off;
      if (t > sec) t -= SHOT;
      for (; t > sec - life; t -= SHOT) {
        out.push({ t, x: mx, y: my, z: mz, yaw: yw, width: 1.5, count: 2, size: 8, life, push: 22 });
        if (sec - t <= SHOT_LIFE) this.shots.push({ t, x: mx, y: my, z: mz, yaw: yw, range, seed: sd + t * 0.001 });
      }
    }
  }

  private pose(a: ArmyUnit, at: UnitAt, p: Part, sec: number, engaged: boolean): { form: Formation; gait: Gait; volley?: number; stride?: number } {
    const horse = p.kind === 'horse';
    const fires = engaged && p.first && (p.kind === 'gun' || p.kind === 'crew' || p.kind === 'foot');
    const every = p.kind === 'gun' || p.kind === 'crew' ? SHOT : VOLLEY;
    /* the last volley: on this part's own beat, from the moment the unit stood engaged (whole beats since the battle's midnight) */
    const volley = fires ? Math.floor((sec - p.seed * every) / every) * every + p.seed * every : undefined;
    if (p.kind === 'gun') return { form: 'line', gait: fires ? 'fire' : 'halt', volley };
    if (p.kind === 'crew') return { form: 'crew', gait: fires ? 'crew' : 'order', volley };
    if (at.pace !== 'stand') {
      /* a charge goes through its gaits (core/battle.ts): the legs and the stride follow them — trot, gallop, the charge */
      if (horse && at.gait) return at.gait === 'walk' ? { form: 'line', gait: 'march', stride: 1.75 } : at.gait === 'trot' ? { form: 'line', gait: 'quick', stride: 2.9 }
        : { form: 'line', gait: 'charge', stride: at.gait === 'gallop' ? 5.2 : 6.6 };
      if (horse) return { form: 'line', gait: at.pace === 'run' ? 'charge' : 'march', stride: at.pace === 'run' ? 5.2 : 1.75 };
      return { form: 'column', gait: at.pace === 'run' ? 'charge' : 'march' };
    }
    if (a.u.arm === 'cossacks') return { form: 'open', gait: 'halt' };
    if (horse) return { form: 'line', gait: 'halt' };
    if (fires) return { form: 'line', gait: 'fire', volley };
    if (p.first && at.state === 'defending') return { form: 'line', gait: 'order' };
    return { form: 'column', gait: 'order' };
  }

  /** metres walked since the unit's first record (the legs keep step with it) */
  private odometer(at: UnitAt): number {
    const g = this.g;
    let d = 0;
    const path = [...at.trail, { lat: at.lat, lng: at.lng }].map((q) => g.toLocal(q.lat, q.lng));
    for (let k = 1; k < path.length; k++) d += Math.hypot(path[k]!.x - path[k - 1]!.x, path[k]!.z - path[k - 1]!.z);
    return d;
  }

  of(id: string): ArmyUnit | undefined { return this.byId.get(id); }
}
