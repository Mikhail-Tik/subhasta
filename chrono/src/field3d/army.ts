/* field3d/army.ts — the armies of the battle on the ground, man by man.

   Every unit the records put on the field at a minute stands there as battalions (squadrons, sotnias, batteries) in two lines,
   where its record puts it (core/battle.ts: the same rule as the plan, with the drill's stages between records). What is the
   source's and what is ours is said on the page (ARMY_NOTES):
     · where and when — the records (with their circles of error); between them the drill's stages, which never move a record;
     · how many men — the strength of the unit's own record in `forces` at the battle (date within three days), with its
       source; where the package has none, a stated scheme by the unit's level (a corps 16 battalions of 500, a division 8…);
     · formations and pace — the regulations of the time where they give a figure (data/research/v52/drill_1812.json), ours
       where they do not; a change of formation is walked by every man (field3d/crowd.ts);
     · fire, skirmishers and losses — a reconstruction, the losses held under the documented ones (field3d/losses.ts);
     · the uniform — the cartridge's plate of the same side and arm, as a sample (the plate is named on the page).
   Everything here is a function of the battle's time in seconds: a frame at 07:42:10 is the same however it was reached. */
import * as THREE from 'three';
import { DRILL, legPlan, metres, type Stage, unitsAt, type UnitAt } from '../core/battle';
import type { EraIndex } from '../core/era';
import { isoToJdn } from '../core/calendar';
import type { BattleUnit, FactionId, TacticalBattle, Provenance, UniformPlate } from '../types/chronoglobe';
import { fromPlate, MATERIAL } from './common';
import { type Crowd, type Fallen, type Formation, type Gait, hash11, seedOf, type UnitPose, type UnitSpec } from './crowd';
import { BATTALION_INTERVAL, depthOf, slotOf } from './drill';
import { SHOT_LIFE, type Shot } from './fire';
import { type Cut, cutOf, type Headgear } from './geometry';
import type { Ground } from './ground';
import { ceilings, countBy, cumulate, type Exposure, fallTimes, type SideLedger } from './losses';
import type { Emission } from './smoke';

type Kind = 'foot' | 'horse' | 'gun' | 'crew' | 'skirm' | 'team';
type State = BattleUnit['positions'][number]['state'];
interface Part {
  row: number; kind: Kind; ox: number; oz: number; men: number; first: boolean; seed: number; front: number; spacing?: number;
  spec: UnitSpec;
  /** a company of skirmishers: the battalion it belongs to */
  bat?: Part;
  /** its share of the unit's losses (by its men and its place), and the seconds its men fall */
  weight: number; falls: number[];
}
export interface ArmyUnit {
  u: BattleUnit;
  men: number;
  /** the strength's source, or null when the figure is the scheme's */
  source: { what: string; men: number; provenance: Provenance } | null;
  plate: UniformPlate | null;
  parts: Part[];
  /** the batteries drawn with it (a scheme): guns and their crews, not counted in `men` */
  guns: number; gunners: number;
}
/* a unit's records in order, in the field's metres, the front it takes at each, and each leg's moving time */
interface Rec { m: number; x: number; z: number; state: State }
interface Leg { travel: number; D: number; attack: boolean; move0: number; move1: number }
interface Plan { recs: Rec[]; facing: number[]; legs: Leg[]; walked: number[] }
interface PartPose { pose: UnitPose; x: number; z: number; engaged: boolean; standYaw: number }

const SCHEME_BATTALIONS: Record<BattleUnit['level'], number> = { army: 24, corps: 16, division: 8, detachment: 4, brigade: 4, regiment: 2, battery: 0 };
const SCHEME_SQUADRONS: Record<BattleUnit['level'], number> = { army: 32, corps: 24, division: 16, detachment: 8, brigade: 8, regiment: 4, battery: 0 };
/* ours: a battalion's volley every 24 s with the enemy within 600 m; a battery's shot every 40 s within 1000 m (the Musée de
   l'Armée's «portée utile … 1 000 m environ»); skirmishers out with the enemy within 1200 m, 150 m ahead, a sixth of a
   first-line battalion, a shot every 35–50 s; a horse turns to a new direction in 20 s */
const VOLLEY = 24, SHOT = 40, VOLLEY_RANGE = 600, GUN_RANGE = 1000, SKIRMISH_RANGE = 1200, AHEAD = 150, SKIRMISH_SHARE = 1 / 6, TURN = 20;
/* a horse's whole stride at each gait, m (ours): the walk 1.7, the trot 2.6, the gallop 3.6, the charge 4.6 */
const HORSE_STRIDE = { walk: 1.7, trot: 2.6, gallop: 3.6, charge: 4.6 } as const;
const RUN_STEP = 1.05;
const HEADGEAR: Record<string, Headgear> = { shako: 'shako', kiver: 'kiver', bearskin: 'bearskin', 'helmet-crest': 'helmet', bicorne: 'bicorne' };

/** What the card «Что здесь точно, а что — нет» says of the armies (the engine's own account, kept with the engine). */
/* men to a company, for the count of officers drawn (three to a company): ours — a round figure between the establishments */
const COMPANY = 120;
/** a plate's name without its sheet numbers and album notes: «Кирасирский Его Величества полк (лист 12 …)» → «Кирасирский Его Величества полк» */
const workName = (n: string): string => n.replace(/\s*\([^()]*(?:\([^()]*\)[^()]*)*\)\s*$/, '').trim() || n;

/** What a touch on a figure shows: short lines for the screen, the sources and the editors' notes for «Источник». */
export interface FigureCard { title: string; lines: { label: string; text: string }[]; provenance: Provenance[]; note: string }

export const ARMY_NOTES: readonly string[] = [
  'Знаки частей стоят там, куда их ставят записи плана, между записями — по прямой, и к минуте записи часть всегда на месте. Шаг — по уставу, где устав называет число: шаг в два фута (0,65 м), походом по дороге 85–90 шагов в минуту, скорым шагом 100 (французский устав 1 августа 1791 г., с. 22, 65, 130, 189–190); конь шагом 50–55, рысью 100–110, галопом 160–170 туазов в минуту (французский устав конницы 1788 г., с. 120); в атаку — рысью, после 500–600 шагов галопом, за 80–100 шагов «марш! марш!» (русский устав кавалерии 1797 г., с. 40). Реконструкция: последние 120 м атаки бегом (3 м/с), колонна к атаке строится в 600 м от цели, перестроение — 2,5 минуты, рысь — с 600 м, карьер — 8 м/с; один устав для обеих армий (русский пехотный устав 1797 г. даёт шаг не более ¾ аршина и 75 шагов в минуту — для церемониального марша).',
  'Строй: три шеренги, фут от груди до спины переднего (1791, с. 7); в колонне к атаке — дивизии по три шеренги, три шага между ними (с. 169); в походной колонне шеренги разомкнуты до трёх футов (с. 129), и солдаты идут не в ногу; между развёрнутыми батальонами 8 туазов (с. 330). Реконструкция: ширина ряда 0,62 м, восемь человек в ряд на походе, вторая линия в 230 м за первой. Офицеры и унтер-офицеры — у своих рот: капитан на правом фланге у первой шеренги, поручики и трое сержантов — в двух шагах за третьей (с. 8–9); одна рота на 120 человек, шпага и шарф — реконструкция. Цвета, которых лист формы не называет (ранец, чепрак, этишкет), — нейтральный тон: реконструкция. Каждое перестроение проходит пешком: человек идёт со своего места на новое, поворачиваясь туда, куда идёт; нога ставится на землю и не скользит.',
  'Бой — реконструкция: батальон первой линии даёт залп каждые 24 с, пока противник ближе 600 м; орудие — выстрел каждые 40 с ближе 1000 м (дальность — по карточке Музея армии, с. 2); перед стоящей в бою пехотной частью — стрелки рассыпным строем, шестая часть батальонов первой линии, в 150 м впереди, каждый стреляет и заряжает в своём ритме и перебегает с места на место.',
  'Павшие — реконструкция под документом: лежат там, где упали, и остаются до конца дня; строй смыкается. Сколько — не больше нижней из документированных цифр потерь стороны за сражение, в доле нарисованных людей (цифры меньше 15 % численности — только убитые, только пленные, один день — не берутся). Когда и кто — наше допущение: потери идут, пока противник ближе 1,5 км, втрое чаще ближе 600 м, вшестеро — ближе 150 м; первая линия, стрелки и прислуга орудий теряют больше второй линии; часть не теряет больше 60 %.',
];

/** a work the batteries may stand in: its place, its front, and the outline its record carries */
export interface Seat { x: number; z: number; yaw: number; kind?: string; trace?: { x: number; z: number }[] }
/* the k-th battery in a work with an outline: on its faces in turn, longest first, the middle of the face, 6 m inside, turned
   square to it; a battery more than the faces stands beside the first on the same face. Each battery has its own k (Army.seats):
   two never stand on one place. */
function faceOf(w: Seat, k: number): { x: number; z: number; yaw: number } | null {
  const T = w.trace;
  if (!T || T.length < 3) return null;
  const cx = T.reduce((q, p) => q + p.x, 0) / T.length, cz = T.reduce((q, p) => q + p.z, 0) / T.length;
  const segs = T.slice(1).map((b, i) => ({ a: T[i]!, b, len: Math.hypot(b.x - T[i]!.x, b.z - T[i]!.z) })).filter((q) => q.len > 8).sort((p, q) => q.len - p.len);
  if (!segs.length) return null;
  const s = segs[k % segs.length]!, row = Math.floor(k / segs.length);
  const ux = (s.b.x - s.a.x) / (s.len || 1), uz = (s.b.z - s.a.z) / (s.len || 1);
  const along = row === 0 ? 0 : (row % 2 ? 1 : -1) * Math.ceil(row / 2) * 75;
  const mx = (s.a.x + s.b.x) / 2 + ux * along, mz = (s.a.z + s.b.z) / 2 + uz * along;
  let nx = -uz, nz = ux;
  if (nx * (mx - cx) + nz * (mz - cz) < 0) { nx = -nx; nz = -nz; }
  return { x: mx - nx * 6, z: mz - nz * 6, yaw: Math.atan2(nx, -nz) };
}

const wrap = (a: number): number => a - 2 * Math.PI * Math.floor((a + Math.PI) / (2 * Math.PI));
const mixAngle = (a: number, b: number, t: number): number => a + wrap(b - a) * t;
const smooth = (t: number): number => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x); };
const MOVING: ReadonlySet<Stage> = new Set(['route', 'approach', 'run', 'even']);

export class Army {
  readonly units: ArmyUnit[] = [];
  /** the guns' shots of the last update still followed in the air (field3d/fire.ts) */
  readonly shots: Shot[] = [];
  private readonly atFrame = new Map<string, UnitAt>();
  private readonly byId = new Map<string, ArmyUnit>();
  private readonly plans = new Map<string, Plan>();
  private readonly index = new Map<ArmyUnit, number>();
  private readonly skirmishing = new Set<ArmyUnit>();
  /** figures on the field (for the card) */
  readonly total: number;
  /** the losses, side by side: the documented figure, the ceiling for the men drawn, how many lie at nightfall */
  readonly ledger: SideLedger[] = [];
  /* minute by minute: whether a unit stands engaged (its skirmishers out); the field's minutes */
  private engagedGrid: Uint8Array[] = [];
  private gridFrom = 0;
  private gridTo = -1;
  private readonly clock: (time: string, date?: string) => number;
  /* the batteries seated in the works: `work index:unit:the unit's battery` → its own place k in that work. A battery goes into
     a work when it is an artillery unit's within 600 m of it, or when its unit stands within 150 m of the work (it holds it);
     a division's battery nearby stays before its division. */
  private readonly seats = new Map<string, number>();

  /** `works`: the earthworks' places — a defending unit within 600 m sets its batteries in the nearest */
  constructor(private readonly b: TacticalBattle, private readonly g: Ground, private readonly crowd: Crowd, private readonly ix: EraIndex, firstRow: number,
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
    this.clock = (time, date) => (date ? isoToJdn(date) - day0 : 0) * 1440 + Number(time.slice(0, 2)) * 60 + Number(time.slice(3, 5));
    let total = 0;
    for (const u of b.units) {
      /* the strength: the unit's own record, at the battle */
      let source: ArmyUnit['source'] = null;
      const f = u.unitId ? ix.forces.get(u.unitId) : undefined;
      const near = (f?.strength ?? []).filter((s) => s.men && s.date && isoToJdn(s.date) >= day0 - 3 && isoToJdn(s.date) <= day1)
        .sort((x, y) => (x.provenance.certainty === 'V' ? 0 : 1) - (y.provenance.certainty === 'V' ? 0 : 1));
      if (near[0]) source = { what: near[0].what, men: near[0].men!, provenance: near[0].provenance };
      const horse = u.arm === 'cavalry' || u.arm === 'cossacks';
      const plate = this.plateFor(u, plates);
      const head: Headgear = plate ? HEADGEAR[plate.drawing.headgear] ?? 'none' : u.arm === 'militia' || u.arm === 'cossacks' ? 'none' : u.side === 'russia' ? 'kiver' : 'shako';
      const palette = rowOf(plate);
      const cut = cutOf(plate?.drawing);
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
        this.lines(a, n, men, 'horse', 160, palette, head, !!plate?.drawing.armour, u.arm === 'cossacks', false, cut);
      } else {
        const n = source ? Math.max(1, Math.min(40, Math.round(source.men / 520))) : SCHEME_BATTALIONS[u.level];
        const men = source ? Math.round(source.men / n) : 500;
        this.lines(a, n, men, 'foot', 230, palette, head, false, false, u.arm === 'infantry' || u.arm === 'guard', cut);
        /* the unit's guns: a battery ahead of a division, two ahead of a corps (a scheme: the order of battle is not in the package) */
        const guns = u.level === 'corps' || u.level === 'army' ? 2 : u.level === 'division' ? 1 : 0;
        for (let k = 0; k < guns; k++) this.battery(a, 12, (k - (guns - 1) / 2) * 260, -110, rowOf(null), u.side === 'russia' ? 'kiver' : 'shako');
      }
      a.men = parts.reduce((n, p) => n + (p.kind === 'foot' || p.kind === 'horse' || p.kind === 'skirm' ? p.men : 0), 0);
      a.guns = parts.reduce((n, p) => n + (p.kind === 'gun' ? p.men : 0), 0);
      a.gunners = parts.reduce((n, p) => n + (p.kind === 'crew' ? p.men : 0), 0);
      total += a.men + a.gunners;
      this.index.set(a, this.units.length);
      if (parts.some((p) => p.kind === 'skirm')) this.skirmishing.add(a);
      this.units.push(a);
      this.byId.set(u.id, a);
      this.plans.set(u.id, this.plan(u));
    }
    this.total = total;
    const taken = this.works.map(() => 0);
    for (const a of this.units) {
      const guns = a.parts.filter((p) => p.kind === 'gun').length;
      if (!guns) continue;
      for (const q of a.u.positions) {
        if (q.state !== 'defending') continue;
        const l = g.toLocal(q.coord.lat, q.coord.lng);
        let wi = -1, best = 600;
        this.works.forEach((w, k) => { const d = Math.hypot(w.x - l.x, w.z - l.z); if (d < best) { best = d; wi = k; } });
        if (wi < 0 || !(a.u.arm === 'artillery' || best < 150)) continue;
        for (let j = 0; j < guns; j++) { const key = `${wi}:${a.u.id}:${j}`; if (!this.seats.has(key)) this.seats.set(key, taken[wi]!++); }
      }
    }
    this.losses();
  }

  /** the cartridge's plate of the unit's side and arm: a sample of the uniform, never a claim about this unit's own */
  private plateFor(u: BattleUnit, plates: UniformPlate[]): UniformPlate | null {
    const mine = plates.filter((p) => p.side === u.side);
    if (u.arm === 'infantry') return mine.find((p) => (p.arm === 'infantry' || p.arm === 'grenadiers') && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'guard') return mine.find((p) => p.arm === 'guard' && p.drawing.weapon === 'musket') ?? null;
    if (u.arm === 'cavalry') return mine.find((p) => p.arm === 'heavy-cavalry') ?? mine.find((p) => p.arm === 'light-cavalry') ?? null;
    return null;
  }

  private add(spec: Omit<UnitSpec, 'id' | 'name'>, a: ArmyUnit, k: number): { row: number; spec: UnitSpec } {
    const full = { ...spec, id: `${a.u.id}:${k}`, name: a.u.name } as UnitSpec;
    return { row: this.crowd.add(full), spec: full };
  }

  /** n battalions (squadrons) of `men` in two lines, eight toises apart along the front, `depth` between the lines; a company
   *  of skirmishers from each first-line battalion where `skirmish` */
  private lines(a: ArmyUnit, n: number, men: number, kind: 'foot' | 'horse', depth: number, palette: number, head: Headgear, cuirass: boolean, lance: boolean, skirmish = false, cut?: Cut): void {
    const n1 = Math.ceil(n / 2);
    const ranks = kind === 'foot' ? 3 : 2, fs = kind === 'foot' ? 0.62 : 1.0;
    for (let k = 0; k < n; k++) {
      const first = k < n1, inLine = first ? n1 : n - n1, at = first ? k : k - n1;
      const sk = skirmish && first ? Math.round(men * SKIRMISH_SHARE) : 0, own = men - sk;
      const front = Math.ceil(own / ranks) * fs;
      const gap = kind === 'foot' ? front + BATTALION_INTERVAL : a.u.arm === 'cossacks' ? 85 : 75;
      const ox = (at - (inLine - 1) / 2) * gap, oz = first ? 0 : depth;
      const spec: Omit<UnitSpec, 'id' | 'name'> = kind === 'foot'
        ? { kind: 'foot', men: own, files: Math.ceil(own / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: Math.max(12, Math.ceil(own / 9)), headgear: head, palette, stride: DRILL.pace, officers: 6 * Math.max(1, Math.min(6, Math.round(own / COMPANY))), ...(cut ? { cut } : {}) }
        : { kind: 'horse', men: own, files: Math.ceil(own / 2), ranks: 2, fileSpacing: 1.0, rankSpacing: 3.2, columnFiles: 12, headgear: head, palette, stride: HORSE_STRIDE.walk, cuirass, lance, ...(cut ? { cut } : {}) };
      const { row, spec: full } = this.add(spec, a, a.parts.length);
      const part: Part = { row, kind, ox, oz, men: own, first, seed: hash11(row * 7.31 + 0.5), front, spec: full, weight: own * (first ? 1.4 : 0.6), falls: [] };
      a.parts.push(part);
      if (sk > 0) {
        const s = this.add({ kind: 'foot', men: sk, files: Math.ceil(sk / 3), ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 8, headgear: head, palette, stride: DRILL.pace, ...(cut ? { cut } : {}) }, a, a.parts.length);
        a.parts.push({ row: s.row, kind: 'skirm', ox, oz, men: sk, first: true, seed: hash11(s.row * 7.31 + 0.5), front: 8 * 0.62, spec: s.spec, bat: part, weight: sk * 1.8, falls: [] });
      }
    }
  }

  private battery(a: ArmyUnit, guns: number, ox: number, oz: number, palette: number, head: Headgear, spacing = 18): void {
    const k = a.parts.length;
    const g = this.add({ kind: 'gun', men: guns, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 2, headgear: 'none', palette, stride: 1, calibre: 'light' }, a, k);
    const c = this.add({ kind: 'foot', men: guns * 8, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 4, crewPerGun: 8, headgear: head, palette, stride: DRILL.pace }, a, k + 1);
    const seed = hash11(g.row * 3.7 + 0.25);
    a.parts.push({ row: g.row, kind: 'gun', ox, oz, men: guns, first: true, seed, front: guns * spacing, spacing, spec: g.spec, weight: 0, falls: [] });
    a.parts.push({ row: c.row, kind: 'crew', ox, oz, men: guns * 8, first: true, seed, front: guns * spacing, spec: c.spec, weight: guns * 8 * 1.2, falls: [] });
    /* the teams: four horses to a gun behind its limber, a driver on each near horse (a scheme: the package does not describe them) */
    const t = this.add({ kind: 'horse', team: true, men: guns * 4, files: guns, ranks: 1, fileSpacing: spacing, rankSpacing: 1, columnFiles: 2, headgear: head, palette, stride: HORSE_STRIDE.walk }, a, k + 2);
    a.parts.push({ row: t.row, kind: 'team', ox, oz, men: guns * 4, first: true, seed, front: guns * spacing, spec: t.spec, weight: 0, falls: [] });
  }

  /* ───────── the unit's records, its fronts and its legs ───────── */
  private plan(u: BattleUnit): Plan {
    const g = this.g, horse = u.arm === 'cavalry' || u.arm === 'cossacks';
    const recs: (Rec & { lat: number; lng: number })[] = u.positions.map((q) => ({ m: this.clock(q.time, q.date), ...g.toLocal(q.coord.lat, q.coord.lng), state: q.state, lat: q.coord.lat, lng: q.coord.lng })).sort((x, y) => x.m - y.m);
    const legs: Leg[] = [];
    const walked = [0];
    for (let i = 0; i + 1 < recs.length; i++) {
      /* the leg's timing by the same measure as core/battle.ts; its length on this ground for the odometer */
      const a = recs[i]!, c = recs[i + 1]!, D = Math.hypot(c.x - a.x, c.z - a.z), T = Math.max(1, c.m - a.m) * 60, attack = c.state === 'attacking';
      const st = legPlan(metres(a, c), T, attack, horse);
      let t = a.m * 60, move0 = Infinity, move1 = a.m * 60;
      for (const l of st) {
        if (l.stage !== 'wait' && l.stage !== 'halt' && move0 === Infinity) move0 = t;
        t += l.t;
        if (l.stage !== 'wait' && l.stage !== 'halt') move1 = t;
      }
      legs.push({ travel: D > 1 ? Math.atan2(c.x - a.x, -(c.z - a.z)) : NaN, D, attack, move0: move0 === Infinity ? c.m * 60 : move0, move1 });
      walked.push(walked[walked.length - 1]! + D);
    }
    /* the front at each record: towards the enemy near it over the next two and a half hours (nearer enemies count more);
       with no enemy on the field yet, towards where the enemy is first placed */
    const enemyFirst = this.b.units.filter((e) => e.side !== u.side && e.positions.length).map((e) => { const q = [...e.positions].sort((x, y) => this.clock(x.time, x.date) - this.clock(y.time, y.date))[0]!; return g.toLocal(q.coord.lat, q.coord.lng); });
    const facing = recs.map((r, i) => {
      let vx = 0, vz = 0;
      for (const dm of [30, 90, 150]) for (const e of unitsAt(this.b, r.m + dm)) {
        if (e.u.side === u.side) continue;
        const p = g.toLocal(e.lat, e.lng), dx = p.x - r.x, dz = p.z - r.z, d2 = dx * dx + dz * dz, w = 1 / (d2 + 400 * 400), l = Math.sqrt(d2) || 1;
        vx += (dx / l) * w; vz += (dz / l) * w;
      }
      if (vx === 0 && vz === 0) for (const p of enemyFirst) { const dx = p.x - r.x, dz = p.z - r.z, d2 = dx * dx + dz * dz, l = Math.sqrt(d2) || 1, w = 1 / (d2 + 400 * 400); vx += (dx / l) * w; vz += (dz / l) * w; }
      if (vx === 0 && vz === 0) { const lg = legs[i] ?? legs[i - 1]; return lg && !Number.isNaN(lg.travel) ? lg.travel : 0; }
      /* a place reached by an attack: the front is the attack's own direction (the enemy may stand on the very spot) */
      const into = legs[i - 1];
      if (into?.attack && !Number.isNaN(into.travel)) return into.travel;
      return Math.atan2(vx, -vz);
    });
    return { recs, facing, legs, walked };
  }

  /* the front of the unit's layout at a second: the record's front while it stands, turning to the next one while it moves */
  private layoutYaw(p: Plan, i: number, sec: number): number {
    const leg = p.legs[i];
    if (!leg) return p.facing[i]!;
    if (sec <= leg.move0) return p.facing[i]!;
    if (sec >= leg.move1) return p.facing[i + 1]!;
    return mixAngle(p.facing[i]!, p.facing[i + 1]!, smooth((sec - leg.move0) / Math.max(1, leg.move1 - leg.move0)));
  }

  /* ───────── a unit's parts at a second: where, in what formation, at what gait ───────── */
  private posesOf(a: ArmyUnit, at: UnitAt, sec: number, enemy: number): PartPose[] {
    const p = this.plans.get(a.u.id)!, g = this.g;
    const min = sec / 60;
    let i = 0;
    while (i < p.recs.length - 1 && p.recs[i + 1]!.m <= min) i++;
    const c = g.toLocal(at.lat, at.lng);
    const ylay = this.layoutYaw(p, i, sec);
    const leg = p.legs[i], prev = p.legs[i - 1];
    const travel = leg && !Number.isNaN(leg.travel) ? leg.travel : ylay;
    const stage = at.stage, sAt = at.stageAt, sLen = at.stageLength;
    /* the state it stands in: the record it has reached (after a move that is not an attack, the record it went to) */
    const standing = stage === 'halt' && at.to && leg ? at.toState! : at.state;
    const since = sec - p.recs[i]!.m * 60;
    const arrived = i > 0 && p.recs[i]!.state === 'attacking' && !!prev && prev.attack && since < DRILL.form && (stage === 'wait' || (stage === 'halt' && !at.to));
    const arrivedYaw = prev && !Number.isNaN(prev.travel) ? prev.travel : ylay;
    const odometer = (p.walked[i] ?? 0) + (at.legLength > 0 ? (at.walked / at.legLength) * (leg?.D ?? 0) : 0);
    const moving = MOVING.has(stage) && at.pace !== 'stand';
    const settled = (stage === 'wait' || stage === 'halt') && !arrived;
    const hot = settled && (standing === 'attacking' || standing === 'defending' || standing === 'deployed') && !at.stale;
    const fx = Math.sin(ylay), fz = -Math.cos(ylay), rx = Math.cos(ylay), rz = Math.sin(ylay);
    /* a work it holds: its batteries stand in it, its battalions behind the parapet (a scheme: the sources name the work, not
       the ground behind it) */
    let work: Seat | null = null, workAt = -1;
    if (standing === 'defending' && !moving) {
      let best = 600;
      for (let k = 0; k < this.works.length; k++) { const w = this.works[k]!, d = Math.hypot(w.x - c.x, w.z - c.z); if (d < best) { best = d; work = w; workAt = k; } }
    }
    const behind = work && Math.hypot(work.x - c.x, work.z - c.z) < 150;
    /* a horse or a gun that has just arrived turns from the road to its front */
    const tArr = stage === 'halt' && at.to && leg ? sec - leg.move1 : prev ? sec - prev.move1 : Infinity;
    const fromYaw = stage === 'halt' && at.to && leg ? leg.travel : prev?.travel;
    const turnIn = !moving && tArr >= 0 && tArr < TURN && fromYaw !== undefined && !Number.isNaN(fromYaw) ? { from: fromYaw, k: tArr / TURN } : null;
    const out: PartPose[] = [];
    let gunAt = 0;
    const skirm = this.skirmishOut(a, sec);
    for (const part of a.parts) {
      let x = c.x + rx * part.ox - fx * part.oz, z = c.z + rz * part.ox - fz * part.oz;
      if (behind && (part.kind === 'foot' || part.kind === 'horse' || part.kind === 'skirm')) { const s = part.kind === 'horse' ? 260 : 140; x -= fx * s; z -= fz * s; }
      let gunYaw: number | null = null;
      const seat = part.kind === 'gun' || part.kind === 'crew' || part.kind === 'team' ? this.seats.get(`${workAt}:${a.u.id}:${part.kind === 'gun' ? gunAt++ : gunAt - 1}`) : undefined;
      if (work && seat !== undefined) {
        const w: Seat = work, k = seat, wr = [Math.cos(w.yaw), Math.sin(w.yaw)], wf = [Math.sin(w.yaw), -Math.cos(w.yaw)];
        const face = faceOf(w, k);
        if (face) { x = face.x; z = face.z; gunYaw = face.yaw; }
        else { x = w.x + wr[0]! * (k - 0.5) * 120 - wf[0]! * 6; z = w.z + wr[1]! * (k - 0.5) * 120 - wf[1]! * 6; gunYaw = w.yaw; }
      }
      const fallen = countBy(part.falls, sec);
      const alive = part.men > 0 ? (part.men - fallen) / part.men : 0;
      const base = { x, z, odometer: odometer + part.seed * 0.37, alive: at.stale ? alive * 0.85 : alive };
      const halted = this.halted(a, part, standing);
      const settledYaw = gunYaw ?? ylay;
      let pose: UnitPose;
      let engaged = false;
      if (part.kind === 'foot' || part.kind === 'crew' || part.kind === 'skirm') {
        const crew = part.kind === 'crew';
        const movingForm: Formation = crew ? 'escort' : stage === 'route' || (stage === 'even' && !(leg?.attack)) ? 'march' : 'column';
        const nextMove: Formation = crew ? 'escort' : (leg && leg.D > DRILL.formAt + DRILL.runLast && leg.attack) || (leg && !leg.attack) ? 'march' : 'column';
        const startForm: Formation = arrived || (i > 0 && p.recs[i]!.state === 'attacking' && since < DRILL.form) ? (crew ? 'crew' : 'column') : halted;
        const startYaw = arrived || (i > 0 && p.recs[i]!.state === 'attacking' && since < DRILL.form) ? arrivedYaw : p.facing[i]!;
        const toForm = at.toState ? this.halted(a, part, at.toState) : halted;
        if (stage === 'form') pose = { ...base, yaw: startYaw, form: startForm, formTo: nextMove, blend: sAt / Math.max(1, sLen), yawTo: travel, span: sLen, gait: 'halt' };
        else if (stage === 'regroup') pose = { ...base, yaw: travel, form: crew ? 'escort' : 'march', formTo: crew ? 'escort' : 'column', blend: sAt / Math.max(1, sLen), span: sLen, gait: 'halt' };
        else if (stage === 'deploy') pose = { ...base, yaw: travel, form: crew ? 'escort' : 'march', formTo: toForm, blend: sAt / Math.max(1, sLen), yawTo: gunYaw ?? (p.facing[i + 1] ?? ylay), span: sLen, gait: 'halt' };
        else if (moving) {
          const gait: Gait = at.pace === 'run' ? 'charge' : stage === 'approach' ? 'quick' : 'march';
          pose = { ...base, yaw: travel, form: movingForm, gait, free: stage === 'route' || (stage === 'even' && gait === 'march' && !(leg?.attack)), stride: gait === 'charge' ? RUN_STEP : DRILL.pace };
          /* a leg without time to form its columns: the men turn as they set off */
          if (stage === 'even' && sAt < TURN) Object.assign(pose, { yaw: p.facing[i]!, formTo: movingForm, blend: sAt / TURN, yawTo: travel, span: TURN });
        } else if (arrived) pose = { ...base, yaw: arrivedYaw, form: crew ? 'crew' : 'column', formTo: halted, blend: since / DRILL.form, yawTo: settledYaw, span: DRILL.form, gait: 'halt' };
        else {
          engaged = hot && part.first && (crew ? enemy < GUN_RANGE : enemy < VOLLEY_RANGE) && part.kind !== 'skirm';
          pose = { ...base, yaw: settledYaw, form: halted, gait: engaged ? (crew ? 'crew' : 'fire') : crew ? 'order' : 'order' };
        }
        if (part.kind === 'skirm' && part.bat) pose = this.skirmisher(part, pose, skirm, ylay, x, z);
      } else if (part.kind === 'horse' || part.kind === 'gun' || part.kind === 'team') {
        const form: Formation = halted;
        /* a gun goes limbered, trail first: the team leads, then the limber, then the gun (its yaw turned about) */
        const limbered = part.kind === 'gun' || part.kind === 'team' ? Math.PI : 0;
        if (moving) {
          const gait: Gait = part.kind === 'gun' || part.kind === 'team' ? 'march' : at.gait === 'walk' || !at.gait ? 'march' : at.gait === 'trot' ? 'quick' : 'charge';
          const stride = part.kind === 'gun' ? 1 : part.kind === 'team' ? HORSE_STRIDE.walk : HORSE_STRIDE[at.gait ?? 'walk'];
          const t0 = leg ? sec - leg.move0 : 99;
          pose = { ...base, yaw: travel + limbered, form: part.kind === 'gun' ? 'line' : form, gait, stride, free: part.kind === 'gun' };
          if (t0 < TURN) Object.assign(pose, { yaw: p.facing[i]!, formTo: pose.form, blend: t0 / TURN, yawTo: travel + limbered, span: TURN });
        } else if (turnIn !== null) {
          pose = { ...base, yaw: turnIn.from + limbered, form, formTo: form, blend: turnIn.k, yawTo: settledYaw, span: TURN, gait: 'halt' };
        } else {
          engaged = part.kind === 'gun' && hot && enemy < GUN_RANGE;
          pose = { ...base, yaw: settledYaw, form, gait: engaged ? 'fire' : 'halt' };
        }
      } else pose = { ...base, yaw: ylay, form: halted, gait: 'halt' };
      out.push({ pose, x, z, engaged, standYaw: settledYaw });
    }
    return out;
  }

  /* the formation a part takes when it stands in a state */
  private halted(a: ArmyUnit, part: Part, state: State): Formation {
    if (part.kind === 'gun') return 'line';
    if (part.kind === 'crew') return 'crew';
    if (part.kind === 'team') return 'team';
    if (part.kind === 'horse') return a.u.arm === 'cossacks' ? 'open' : 'line';
    if (state === 'reserve' || state === 'withdrawing') return 'column';
    return part.first ? 'line' : 'column';
  }

  /* a company of skirmishers: with its battalion, at the left of the line (or behind its column), until the unit stands
     engaged; then out in open order 150 m ahead, each man on his own round */
  private skirmisher(part: Part, bat: UnitPose, out: number, ylay: number, bx: number, bz: number): UnitPose {
    const B = part.bat!;
    const form: Formation = bat.form === 'line' || bat.formTo === 'line' ? 'line' : bat.form;
    const left = (B.front / 2 + 4 + part.front / 2) * (form === 'line' ? 1 : 0), back = form === 'line' ? 0 : 0;
    const yaw = bat.yaw;
    const fx = Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = Math.sin(yaw);
    const hx = bx - rx * left - fx * back, hz = bz - rz * left - fz * back;
    if (out <= 0) return { ...bat, x: hx, z: hz, form: bat.form === 'line' ? 'line' : bat.form, formTo: bat.formTo, cycle: 0 };
    const ax = bx + Math.sin(ylay) * AHEAD, az = bz - Math.cos(ylay) * AHEAD;
    const cycle = 35 + 15 * part.seed;
    if (out >= 1) return { ...bat, x: ax, z: az, yaw: ylay, form: 'open', formTo: undefined, blend: 0, gait: 'skirmish', cycle };
    return { ...bat, x: hx, z: hz, yaw, form: 'line', formTo: 'open', blend: out, yawTo: ylay, toX: ax - hx, toZ: az - hz, span: 120, gait: 'halt', cycle: 0 };
  }

  /* how far out a unit's skirmishers are at a second: 0 with the battalion, 1 out; two minutes to go out or come back */
  private skirmishOut(a: ArmyUnit, sec: number): number {
    const k = this.index.get(a) ?? -1, grid = this.engagedGrid[k];
    if (!grid || !this.skirmishing.has(a)) return 0;
    const M = Math.floor(sec / 60), at = (m: number): number => (m < this.gridFrom || m > this.gridTo ? 0 : grid[m - this.gridFrom]!);
    const now = at(M);
    let m0 = M;
    while (m0 > M - 3 && at(m0 - 1) === now) m0--;
    const run = (sec - m0 * 60) / 120;
    if (now) return m0 === M - 3 ? 1 : Math.min(1, run);
    if (m0 === M - 3) return 0;
    return at(m0 - 1) ? Math.max(0, 1 - run) : 0;
  }

  /* ───────── the losses of the day, fixed when the field is built ───────── */
  private losses(): void {
    const b = this.b, n = this.units.length;
    const first = Math.min(...this.units.flatMap((a) => this.plans.get(a.u.id)!.recs.map((r) => r.m)));
    const last = Math.max(...this.units.flatMap((a) => this.plans.get(a.u.id)!.recs.map((r) => r.m))) + 150;
    const minutes = last - first + 1;
    const exposure: Exposure = { from: first, to: last, of: this.units.map(() => new Float32Array(minutes)) };
    this.engagedGrid = this.units.map(() => new Uint8Array(minutes));
    this.gridFrom = first; this.gridTo = last;
    const idx = new Map(this.units.map((a, k) => [a.u.id, k]));
    for (let m = first; m <= last; m++) {
      const now = unitsAt(b, m);
      const pts = now.map((x) => ({ x, p: this.g.toLocal(x.lat, x.lng) }));
      for (const q of pts) {
        const k = idx.get(q.x.u.id)!;
        if (q.x.stale) continue;
        let d = Infinity;
        for (const e of pts) if (e.x.u.side !== q.x.u.side) d = Math.min(d, Math.hypot(e.p.x - q.p.x, e.p.z - q.p.z));
        const st = q.x.stage === 'halt' && q.x.to ? q.x.toState! : q.x.state;
        const zone = d < 150 ? 6 : d < 600 ? 3 : d < 1500 ? 1 : 0;
        const move = q.x.stage === 'approach' || q.x.stage === 'run' || q.x.stage === 'even' ? 1.5 : 1;
        exposure.of[k]![m - first] = zone * move * (st === 'reserve' ? 0.4 : 1);
        const standing = (q.x.stage === 'wait' || q.x.stage === 'halt') && q.x.stageAt >= DRILL.form;
        this.engagedGrid[k]![m - first] = standing && d < SKIRMISH_RANGE && st !== 'reserve' && st !== 'withdrawing' ? 1 : 0;
      }
    }
    /* the ceilings, and each unit's curve under them */
    const drawn = new Map<FactionId, number>();
    for (const a of this.units) drawn.set(a.u.side, (drawn.get(a.u.side) ?? 0) + a.men + a.gunners);
    this.ledger.push(...ceilings(b, drawn));
    const men = this.units.map((a) => a.men + a.gunners);
    const curves = cumulate(exposure, men, this.units.map((a) => a.u.side), this.ledger);
    /* each part's share, the seconds its men fall, and where each one lies */
    const fallen: Fallen[] = [];
    for (let k = 0; k < n; k++) {
      const a = this.units[k]!, wsum = a.parts.reduce((s, p) => s + p.weight, 0);
      if (!wsum) continue;
      for (const part of a.parts) {
        if (!part.weight) continue;
        const share = part.weight / wsum;
        part.falls = fallTimes(curves[k]!, first, share, Math.floor(part.men * 0.6), (j) => hash11(part.row * 3.17 + j * 0.731));
      }
    }
    /* where they lie: the unit's poses at each second a man falls (in front of the front rank or behind the rear one; beside
       a column), computed from the same rule as the frame */
    const one = (a: ArmyUnit, sec: number): UnitAt | undefined => unitsAt({ ...b, units: [a.u] }, sec / 60)[0];
    for (const a of this.units) {
      const cache = new Map<number, PartPose[]>();
      /* the poses at the second of a fall, by steps of 10 s while the unit moves or changes formation, of 2 min while it stands */
      const plan = this.plans.get(a.u.id)!;
      const busy = (t: number): boolean => plan.legs.some((l) => t >= l.move0 - DRILL.form - 10 && t <= l.move1 + DRILL.form + 10)
        || plan.recs.some((r) => t >= r.m * 60 && t <= r.m * 60 + DRILL.form + 10);
      const poseAt = (t: number): PartPose[] | null => {
        const step = busy(t) ? 10 : 120, key = Math.round(t / step) * step;
        if (cache.has(key)) return cache.get(key)!;
        const at = one(a, key);
        const r = at ? this.posesOf(a, at, key, 9999) : null;
        if (r) cache.set(key, r);
        return r;
      };
      a.parts.forEach((part, pi) => {
        part.falls.forEach((t, j) => {
          const ps = poseAt(t)?.[pi];
          if (!ps) return;
          const h = (q: number): number => hash11(part.row * 1.37 + j * 0.917 + q);
          const pose = ps.pose, alive = Math.max(1, Math.round(pose.alive * part.men));
          const form = (pose.blend ?? 0) > 0.5 && pose.formTo ? pose.formTo : pose.form;
          const yaw = (pose.blend ?? 0) > 0.5 && pose.yawTo !== undefined ? pose.yawTo : pose.yaw;
          const ox = (pose.blend ?? 0) > 0.5 ? pose.toX ?? 0 : 0, oz = (pose.blend ?? 0) > 0.5 ? pose.toZ ?? 0 : 0;
          const s = slotOf(form, Math.floor(h(0.1) * alive), seedOf(part.row, j), alive, { ...part.spec, crewPerGun: part.spec.crewPerGun ?? 8 });
          const deep = depthOf(form, alive, { ...part.spec, crewPerGun: part.spec.crewPerGun ?? 8 });
          const ahead = h(0.2) < 0.5;
          let lx = s.x, lz = s.z;
          if (form === 'line' || form === 'open' || form === 'crew') lz = ahead ? -1.3 - h(0.3) * 1.5 : deep + 0.9 + h(0.3) * 1.5;
          else lx = (s.x >= 0 ? 1 : -1) * ((part.spec.columnFiles * part.spec.fileSpacing) / 2 + 0.8 + h(0.4) * 1.2);
          const c = Math.cos(yaw), sn = Math.sin(yaw);
          fallen.push({
            x: pose.x + ox + c * lx - sn * lz, z: pose.z + oz + sn * lx + c * lz, yaw: yaw + (h(0.5) - 0.5) * 1.6 + (ahead ? 0 : Math.PI * (h(0.6) < 0.3 ? 1 : 0)),
            t, row: part.row, variant: ahead ? 1 : 0, seed: h(0.7),
          });
        });
      });
    }
    for (const l of this.ledger) l.fallen = this.units.filter((a) => a.u.side === l.side).reduce((s, a) => s + a.parts.reduce((q, p) => q + p.falls.length, 0), 0);
    this.crowd.setFallen(fallen);
  }

  /** Sets every part's pose for the battle's second `sec`; returns the smoke of the volleys and shots still in the air near
   *  the eye (within `reach` metres). */
  update(sec: number, eye: THREE.Vector3, reach = 3200, now = unitsAt(this.b, sec / 60)): Emission[] {
    const g = this.g, here = this.atFrame;
    here.clear();
    for (const x of now) here.set(x.u.id, x);
    const pts = now.map((x) => ({ x, p: g.toLocal(x.lat, x.lng) }));
    const out: Emission[] = [];
    this.shots.length = 0;
    for (const a of this.units) {
      const at = here.get(a.u.id);
      if (!at) { for (const p of a.parts) this.crowd.set(p.row, { x: 0, z: 0, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 0 }); continue; }
      const c = g.toLocal(at.lat, at.lng);
      let enemy = Infinity;
      for (const q of pts) if (q.x.u.side !== a.u.side) enemy = Math.min(enemy, Math.hypot(q.p.x - c.x, q.p.z - c.z));
      const near = Math.hypot(c.x - eye.x, c.z - eye.z) < reach + 1500;
      const poses = this.posesOf(a, at, sec, enemy);
      a.parts.forEach((p, k) => {
        const { pose, engaged } = poses[k]!;
        const volley = engaged ? this.beat(p, sec) : undefined;
        if (volley !== undefined) pose.volley = volley;
        this.crowd.set(p.row, pose);
        if (!near) return;
        const x = pose.x, z = pose.z;
        if (Math.hypot(x - eye.x, z - eye.z) > reach) return;
        if (p.kind === 'skirm' && pose.gait === 'skirmish' && Math.hypot(x - eye.x, z - eye.z) < 900) { this.skirmSmoke(p, pose, sec, out); return; }
        if (volley === undefined || pose.gait !== 'fire') return;
        if (p.kind === 'gun') { this.guns(p, x, z, pose.yaw, volley, sec, Math.max(120, enemy - Math.abs(p.oz)), out); return; }
        if (p.kind !== 'foot') return;
        /* the battalion's volley: one cloud along its front */
        const life = 48, y = g.heightAt(x, z) + 1.5, fx = Math.sin(pose.yaw), fz = -Math.cos(pose.yaw);
        for (let t = volley; t > sec - life && t > volley - life - VOLLEY; t -= VOLLEY)
          out.push({ t, x: x + fx * 1.5, y, z: z + fz * 1.5, yaw: pose.yaw, width: p.front, count: 14, size: 4.5, life, push: 2.5 });
      });
    }
    return out;
  }

  /* the last volley or shot: on this part's own beat (whole beats since the battle's midnight) */
  private beat(p: Part, sec: number): number {
    const every = p.kind === 'gun' || p.kind === 'crew' ? SHOT : VOLLEY;
    return Math.floor((sec - p.seed * every) / every) * every + p.seed * every;
  }

  /* each skirmisher's last shot, as the shader times it: a small cloud at his musket */
  private skirmSmoke(p: Part, pose: UnitPose, sec: number, out: Emission[]): void {
    const P = pose.cycle ?? 40, alive = Math.round(pose.alive * p.men), c = Math.cos(pose.yaw), s = Math.sin(pose.yaw), y0 = this.g.heightAt(pose.x, pose.z) + 1.45;
    for (let m = 0; m < alive; m++) {
      const sd = Math.fround(seedOf(p.row, m));
      const t = sec + hash11(sd * 4.7) * P, k = Math.floor(t / P), shot = sec - (t - k * P) + 1.2;
      const when = shot <= sec ? shot : shot - P;
      if (sec - when > 22) continue;
      const sl = slotOf('open', m, sd, alive, { ...p.spec, crewPerGun: 8 });
      const sp = [hash11(sd * 13.7 + k * 7.31) - 0.5, hash11(sd * 5.9 + k * 3.17) - 0.5];
      const lx = sl.x + sp[0]! * 7, lz = sl.z + sp[1]! * 6;
      const x = pose.x + c * lx - s * lz, z = pose.z + s * lx + c * lz;
      out.push({ t: when, x: x + Math.sin(pose.yaw) * 1.2, y: y0, z: z - Math.cos(pose.yaw) * 1.2, yaw: pose.yaw, width: 0.8, count: 1, size: 2.2, life: 22, push: 3 });
    }
  }

  /** A battery's guns one by one: each fires on the battery's beat and 0–3 s after it (the very offset its flash takes in the
   *  crowd's shader), from its own muzzle, with its own cloud of smoke; the shots still in the air go to field3d/fire.ts. */
  private guns(p: Part, x: number, z: number, yaw: number, volley: number, sec: number, range: number, out: Emission[]): void {
    const g = this.g, n = p.men, sp = p.spacing ?? 18, c = Math.cos(yaw), s = Math.sin(yaw), life = 85;
    for (let m = 0; m < n; m++) {
      /* the slot's own numbers, as the GPU reads them (a 32-bit float) */
      const sd = Math.fround(seedOf(p.row, m));
      const off = hash11(sd * 2.3) * 3.0, j1 = hash11(sd * 91.7) - 0.5, j2 = hash11(sd * 37.3) - 0.5;
      const F = n, ox = (m - (F - 1) / 2) * sp + j1 * 0.1, oz = j2 * 0.08;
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

  /** The men of a unit fallen by a second (for its card and the tests). */
  fallenBy(id: string, sec: number): number {
    const a = this.byId.get(id);
    return a ? a.parts.reduce((n, p) => n + countBy(p.falls, sec), 0) : 0;
  }

  /** The card's lines on the losses drawn: per side, the figure, its ceiling for the men drawn, and how many lie at nightfall. */
  ledgerNotes(): string[] {
    const name = (s: FactionId): string => (s === 'russia' ? 'русских' : s === 'coalition' ? 'войск Наполеона' : s);
    return this.ledger.map((l) => `Павших ${name(l.side)} к ночи на земле ${l.fallen.toLocaleString('ru-RU')}: потолок ${l.ceiling.toLocaleString('ru-RU')} — ${l.figure.toLocaleString('ru-RU')} («${l.what}») в доле нарисованных ${l.drawn.toLocaleString('ru-RU')} из ${l.strength.toLocaleString('ru-RU')} по наибольшей записи численности.`);
  }

  of(id: string): ArmyUnit | undefined { return this.byId.get(id); }

  /** The figure a ray from the eye meets first (men within 250 m of the eye), and what the paused field's card says of it: the
   *  unit, its strength and the source, the plate its dress is drawn from (a sample of its arm, not the unit's own) with the
   *  edition, the weapon's record, the men it has lost by this second (a reconstruction under the documented losses). */
  inspect(origin: THREE.Vector3, dir: THREE.Vector3, sec: number): FigureCard | null {
    const d2 = dir.x * dir.x + dir.z * dir.z;
    if (d2 < 1e-9) return null;
    let best: { t: number; a: ArmyUnit; part: Part; man: number } | null = null;
    for (const a of this.units) for (const part of a.parts) {
      const pose = this.crowd.pose(part.row), spec = part.spec;
      if (!(pose.alive > 0) || Math.hypot(pose.x - origin.x, pose.z - origin.z) > 250 + part.front) continue;
      const alive = Math.max(1, Math.round(pose.alive * part.men)), late = (pose.blend ?? 0) > 0.5 && !!pose.formTo;
      const form = late ? pose.formTo! : pose.form, yaw = late && pose.yawTo !== undefined ? pose.yawTo : pose.yaw;
      const ox = late ? pose.toX ?? 0 : 0, oz = late ? pose.toZ ?? 0 : 0, c = Math.cos(yaw), sn = Math.sin(yaw);
      const r = spec.kind === 'horse' ? 0.75 : spec.kind === 'gun' ? 1.2 : 0.35, h = spec.kind === 'horse' ? 2.6 : spec.kind === 'gun' ? 1.6 : 1.85;
      const lines = { ...spec, crewPerGun: spec.crewPerGun ?? 8 };
      for (let m = 0; m < alive; m++) {
        const sl = form === 'line' && spec.kind === 'gun' ? { x: (m - (alive - 1) / 2) * spec.fileSpacing, z: 0 } : slotOf(form, m, seedOf(part.row, m), alive, lines);
        const x = pose.x + ox + c * sl.x - sn * sl.z, z = pose.z + oz + sn * sl.x + c * sl.z;
        const t = ((x - origin.x) * dir.x + (z - origin.z) * dir.z) / d2;
        if (t <= 0 || (best && t >= best.t)) continue;
        const px = origin.x + dir.x * t, pz = origin.z + dir.z * t, py = origin.y + dir.y * t, y = this.g.heightAt(x, z);
        if (Math.hypot(px - x, pz - z) < r && py > y - 0.1 && py < y + h) best = { t, a, part, man: m };
      }
    }
    if (!best) return null;
    const { a, part } = best, u = a.u, ix = this.ix;
    /* the card says the story in short lines; the editions, pages and marks, and what of it is ours, are behind «Источник»
       (решение автора проекта 8 декабря 2026 г.) */
    const what = part.kind === 'gun' ? 'орудие батареи' : part.kind === 'crew' ? 'прислуга батареи' : part.kind === 'team' ? 'упряжка орудия' : part.kind === 'skirm' ? 'стрелок' : part.kind === 'horse' ? (u.arm === 'cossacks' ? 'казак' : 'всадник') : 'пехотинец';
    const lines: { label: string; text: string }[] = [], provenance: Provenance[] = [], notes: string[] = [];
    lines.push({ label: 'Кто', text: `${what} · ${a.parts.indexOf(part) + 1}-я из ${a.parts.length} частей на земле` });
    if (part.kind === 'team') notes.push('Упряжка: четыре лошади, ездовой на левой лошади каждой пары — реконструкция.');
    if (a.source) { lines.push({ label: 'Численность', text: `${a.source.men.toLocaleString('ru-RU')} — ${a.source.what}` }); provenance.push(a.source.provenance); }
    else { lines.push({ label: 'Численность', text: `около ${a.men.toLocaleString('ru-RU')} — по уровню части` }); notes.push('Численность: записи этой части в пакете нет — условная схема по уровню части (корпус — 16 батальонов по 500, дивизия — 8…).'); }
    if (part.kind === 'foot' && part.spec.officers) {
      lines.push({ label: 'Офицеры', text: `по ${part.spec.officers / 6 * 3} офицеров и унтер-офицеров при батальоне: капитан — на правом фланге роты, поручики и сержанты — за третьей шеренгой` });
      notes.push(`Офицеры и унтер-офицеры: места в строю — по французскому уставу 1 августа 1791 г., с. 8–9 (поручик и подпоручик — в двух шагах за третьей шеренгой, фельдфебель — за правым флангом второго отделения, сержанты держат ружьё в правой руке). Реконструкция: одна рота на ${COMPANY} человек; шпага, шарф и эполеты офицера; цвет шарфа таблицы мундиров не называют — он дан нейтральным тоном.`);
    }
    const plate = a.plate;
    if (plate && part.kind !== 'gun' && part.kind !== 'crew' && part.kind !== 'team') {
      const dress = plate.parts.filter((x) => ['coat', 'collar', 'cuffs', 'lapels', 'trousers', 'headgear'].includes(x.part)).map((x) => x.text).slice(0, 4).join('; ');
      /* on the card the plate's name and the first of what it says, in one breath; the whole reading under «Источник» */
      const short = dress.length > 110 ? `${dress.slice(0, dress.lastIndexOf(' ', 108))}…` : dress;
      lines.push({ label: 'Мундир', text: `по листу «${workName(plate.name)}»${short ? `: ${short}` : ''}` });
      if (dress.length > 110) notes.push(`Мундир по листу: ${dress}.`);
      provenance.push(plate.provenance);
      notes.push(`Мундир: лист «${plate.name}» (${plate.army}, ${plate.year}) — образец рода войск, не форма именно этой части. Чего лист не называет (ранец, чепрак, этишкет, шарф офицера), — нейтральный тон: реконструкция.`);
    } else notes.push('Мундир: образца для этой части в альбоме пакета нет — сукно, кожа и металл даны нейтральными тонами (реконструкция).');
    const kinds = part.kind === 'gun' || part.kind === 'crew' || part.kind === 'team' ? ['cannon', 'unicorn'] : part.kind === 'horse' ? (plate?.drawing.weapon === 'lance' ? ['lance'] : ['sword', 'sabre']) : ['musket'];
    const arm = [...ix.equipment.values()].find((e) => kinds.includes(e.kind) && e.sides.includes(u.side));
    if (arm) { lines.push({ label: 'Оружие', text: `«${arm.name}»${arm.year ? `, ${arm.year}` : ''}` }); provenance.push(arm.provenance); }
    lines.push({ label: 'Выбыло к этой минуте', text: `${this.fallenBy(u.id, sec).toLocaleString('ru-RU')} из ${(a.men + a.gunners).toLocaleString('ru-RU')}` });
    notes.push('Выбывшие — реконструкция под документированными потерями стороны: не больше нижней из цифр потерь за сражение.');
    return { title: u.name, lines, provenance, note: notes.join(' ') };
  }
}
