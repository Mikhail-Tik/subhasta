/* globe/field.ts — a battlefield at the tactical scale: the plan of the field over the globe, and the units on it by the hour.

   The plan is drawn the way an atlas of the campaign draws a battle — a sheet of paper laid on the ground, with the villages as
   clusters of houses, the rivers and roads, the woods and heights, the works dug for the battle; the units as blocks in their
   side's colour with the sign of their arm (a cross for the foot, a stroke for the horse, a dot for the guns, a double edge for the
   guard), the road each has come by, an arrow to where it goes next, the commanders' headquarters as flags. It is drawn as vector
   lines and type over the picture, projected through the camera point by point, so the plan stays sharp at any height and stays
   on its ground when the camera turns. Every position is the cartridge's, and the cartridge says how each was placed — most from
   the words of the sources, not from a survey: the plan says so in its key. A unit appears at the first hour a source puts it on
   the field; between two recorded hours it is drawn on the straight line between its two places. The plan is a function of the
   battle, the hour and the camera: it keeps no other state. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import { battleClock, goneLine, standsAt, unitsAt } from '../core/battle';
import { llToVec } from '../core/math';
import { readTactics, type Tactics } from '../core/tactics';
import type { BattleUnit, FieldFeature, GeoCoordinate, TacticalBattle } from '../types/chronoglobe';
import { planTactics } from './plantactics';
import { tacticsSvg } from './tactics';
import { PALETTE } from './tokens';

const KM_LAT = 110.57;
const hex = (n: number): string => `#${n.toString(16).padStart(6, '0')}`;
const PAPER = '#efe7d6', INK = '#2a241c', WATER = '#3f6f99', ROAD = '#8a6a4a', WOOD = '#6f8a5a';
/* a block's size on the ground, in kilometres: the bigger the formation, the bigger the block (and never smaller than a mark) */
const BLOCK: Record<BattleUnit['level'], [number, number]> = {
  army: [0.8, 0.28], corps: [0.6, 0.22], division: [0.46, 0.18], brigade: [0.36, 0.15], regiment: [0.28, 0.12], detachment: [0.32, 0.13], battery: [0.24, 0.11],
};
/* a place of the plan, named for its card (the same words as the 1:1 ground's card) */
const FEATURE_RU: Record<FieldFeature['kind'], string> = { village: 'Деревня', river: 'Река', stream: 'Ручей', road: 'Дорога', wood: 'Лес', height: 'Высота', redoubt: 'Укрепление', fleche: 'Флеши', battery: 'Батарея', bridge: 'Мост', ravine: 'Овраг', town: 'Город' };
const EVIDENCE_RU: Record<NonNullable<FieldFeature['evidence']>, string> = { documented: 'подтверждено', mentioned: 'упоминается', reconstruction: 'реконструкция' };
const RANK: Record<BattleUnit['level'], number> = { army: 0, corps: 1, division: 2, detachment: 3, brigade: 4, regiment: 5, battery: 6 };
const FOOT = new Set(['infantry', 'light-infantry', 'grenadiers', 'guard', 'militia']);
const HORSE = new Set(['cavalry', 'heavy-cavalry', 'light-cavalry', 'cossacks']);
const GUNS = new Set(['artillery', 'horse-artillery']);
const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = (n: number): string => n.toFixed(1);

type Pt = [number, number];
interface Rect { x: number; y: number; w: number; h: number }
const hits = (a: Rect, b: Rect): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
/* the sheet keeps its drawing inside its edge: a line or an outline of the ground is cut where it leaves the sheet (local km) */
const clipSeg = (a: Pt, b: Pt, e: number): [Pt, Pt] | null => {
  let t0 = 0, t1 = 1;
  const dx = b[0] - a[0], dy = b[1] - a[1], p = [-dx, dx, -dy, dy], q = [a[0] + e, e - a[0], a[1] + e, e - a[1]];
  for (let i = 0; i < 4; i++) {
    const pi = p[i]!, qi = q[i]!;
    if (pi === 0) { if (qi < 0) return null; continue; }
    const r = qi / pi;
    if (pi < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
};
const clipLine = (pts: Pt[], e: number): Pt[][] => {
  const out: Pt[][] = [];
  let cur: Pt[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const c = clipSeg(pts[i]!, pts[i + 1]!, e);
    if (!c) { if (cur.length > 1) out.push(cur); cur = []; continue; }
    const last = cur[cur.length - 1];
    if (last && Math.hypot(last[0] - c[0][0], last[1] - c[0][1]) < 1e-9) cur.push(c[1]);
    else { if (cur.length > 1) out.push(cur); cur = [c[0], c[1]]; }
  }
  if (cur.length > 1) out.push(cur);
  return out;
};
const clipPoly = (pts: Pt[], e: number): Pt[] => {
  let out = pts;
  const sides: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= -e, (a, b) => [-e, a[1] + ((-e - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]],
    [(p) => p[0] <= e, (a, b) => [e, a[1] + ((e - a[0]) / (b[0] - a[0])) * (b[1] - a[1])]],
    [(p) => p[1] >= -e, (a, b) => [a[0] + ((-e - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), -e]],
    [(p) => p[1] <= e, (a, b) => [a[0] + ((e - a[1]) / (b[1] - a[1])) * (b[0] - a[0]), e]],
  ];
  for (const [inside, cut] of sides) {
    const inp = out;
    out = [];
    for (let i = 0; i < inp.length; i++) {
      const cur = inp[i]!, prev = inp[(i + inp.length - 1) % inp.length]!;
      if (inside(cur)) { if (!inside(prev)) out.push(cut(prev, cur)); out.push(cur); } else if (inside(prev)) out.push(cut(prev, cur));
    }
  }
  return out;
};
/* a river is drawn as a hand on an engraved plan draws it: one smooth stroke through its points (Catmull-Rom as Béziers) */
const smooth = (p: Pt[]): string => {
  if (p.length < 3) return p.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join('');
  let d = `M${f1(p[0]![0])} ${f1(p[0]![1])}`;
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i - 1] ?? p[i]!, b = p[i]!, c = p[i + 1]!, n = p[i + 2] ?? c;
    d += `C${f1(b[0] + (c[0] - a[0]) / 6)} ${f1(b[1] + (c[1] - a[1]) / 6)} ${f1(c[0] - (n[0] - b[0]) / 6)} ${f1(c[1] - (n[1] - b[1]) / 6)} ${f1(c[0])} ${f1(c[1])}`;
  }
  return d;
};
const inPoly = (x: number, y: number, poly: Pt[]): boolean => {
  let on = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i]!, b = poly[j]!;
    if ((a[1] > y) !== (b[1] > y) && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) on = !on;
  }
  return on;
};
const hhmm = (m: number): string => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const pathOf = (p: Pt[], close = false): string => p.map((q, i) => `${i ? 'L' : 'M'}${f1(q[0])} ${f1(q[1])}`).join('') + (close ? 'Z' : '');

export class Field {
  readonly element = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  battle: TacticalBattle | null = null;
  private readonly v = new THREE.Vector3();
  private shown = '';
  private tactics: Tactics | null = null;
  private facing: Pt = [-1, 0];
  private faceAngle = Math.PI;
  /** the card of a place of the plan: what the source says it is and how it was put on the sheet */
  private card: HTMLDivElement | null = null;
  /* the frame being drawn: the sheet's half-side, the projection of a local point, the hour (set at the top of draw) */
  private half = 1;
  private S: (x: number, y: number) => Pt | null = () => null;
  private minutes = 0;
  /* the origin of the local kilometres: the battle's centre, or the place of a close view while it is drawn */
  private shift: Pt = [0, 0];

  /** `slot`: the place among the globe's titles the plan takes (the stage keeps it from the start, so the order of the layers holds). */
  constructor(slot: ChildNode, private readonly ix: EraIndex, private readonly pick: (u: BattleUnit, b: TacticalBattle) => void) {
    const e = this.element;
    e.setAttribute('class', 'cg-field');
    e.setAttribute('aria-hidden', 'true');
    e.addEventListener('click', (ev) => {
      const b = this.battle;
      const place = (ev.target as Element).closest('[data-feature]');
      if (place && b) {
        const f = b.features.find((x) => x.id === place.getAttribute('data-feature'));
        if (f) this.showCard(f, ev.clientX, ev.clientY);
        return;
      }
      const g = (ev.target as Element).closest('[data-unit]');
      if (!g || !b) return;
      const u = b.units.find((x) => x.id === g.getAttribute('data-unit'));
      if (u) this.pick(u, b);
    });
    slot.replaceWith(e);
  }

  /** Lays the plan of a battle over the globe (or takes it away). */
  set(battle: TacticalBattle | null): void {
    if (this.battle?.id === battle?.id) return;
    this.hideCard();
    this.battle = battle;
    this.tactics = null;
    this.shown = '';
    this.element.replaceChildren();
    if (!battle) return;
    /* the works face the enemy: the way from the defender's first places to the attacker's */
    const first = (side: string): Pt | null => {
      const pts = battle.units.filter((u) => u.side === side && u.positions.length).map((u) => this.local(u.positions[0]!.coord.lat, u.positions[0]!.coord.lng));
      return pts.length ? [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length] : null;
    };
    const ru = first('russia'), co = first('coalition');
    if (ru && co) { const dx = co[0] - ru[0], dy = co[1] - ru[1], n = Math.hypot(dx, dy) || 1; this.facing = [dx / n, dy / n]; }
  }

  /** Local kilometres on the field: east and north of its centre. */
  private local(lat: number, lng: number): Pt {
    const b = this.battle!, c = Math.cos((b.centre.lat * Math.PI) / 180);
    return [(lng - b.centre.lng) * KM_LAT * c * 1.0068 - this.shift[0], (lat - b.centre.lat) * KM_LAT - this.shift[1]];
  }
  /** A point of the field (local kilometres) on the screen; null behind the camera. */
  private screen(x: number, y: number, camera: THREE.Camera, w: number, h: number): Pt | null {
    const b = this.battle!, c = Math.cos((b.centre.lat * Math.PI) / 180);
    const lat = b.centre.lat + y / KM_LAT, lng = b.centre.lng + x / (KM_LAT * c * 1.0068);
    const p = llToVec(lat, lng);
    this.v.set(p[0], p[1], p[2]).project(camera);
    if (this.v.z > 1) return null;
    return [((this.v.x + 1) / 2) * w, ((1 - this.v.y) / 2) * h];
  }

  /** The plan at a moment (minutes since midnight of the battle's first day), seen through the camera. */
  draw(camera: THREE.Camera, w: number, h: number, minutes: number, opacity: number): void {
    const b = this.battle;
    if (!b || opacity < 0.02) { if (this.shown) { this.element.replaceChildren(); this.shown = ''; } this.element.style.opacity = '0'; return; }
    const S = (x: number, y: number): Pt | null => this.screen(x, y, camera, w, h);
    const ll = (lat: number, lng: number): Pt | null => { const [x, y] = this.local(lat, lng); return S(x, y); };
    const c0 = S(0, 0), c1 = S(1, 0), c2 = S(0, 1);
    if (!c0 || !c1 || !c2) return;
    const kmX = Math.hypot(c1[0] - c0[0], c1[1] - c0[1]), kmY = Math.hypot(c2[0] - c0[0], c2[1] - c0[1]);
    const fp = S(this.facing[0], this.facing[1]);
    this.faceAngle = fp ? Math.atan2(fp[1] - c0[1], fp[0] - c0[0]) : Math.PI;
    const km = (kmX + kmY) / 2;
    const e = b.extentKm / 2, out: string[] = [];
    this.half = e; this.S = S; this.minutes = minutes;
    const path = (pts: (Pt | null)[]): string => { const ok = pts.filter((p): p is Pt => !!p); return ok.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join(''); };
    const edge = (n: number): Pt[] => {
      const pts: Pt[] = [];
      for (const [ax, ay, bx, by] of [[-e, -e, e, -e], [e, -e, e, e], [e, e, -e, e], [-e, e, -e, -e]] as const) for (let i = 0; i < n; i++) {
        const t = i / n, p = S(ax + (bx - ax) * t, ay + (by - ay) * t);
        if (p) pts.push(p);
      }
      return pts;
    };

    /* the sheet, its grid of kilometres, the scale and the north */
    out.push(`<path class="cg-f-sheet" d="${path(edge(6))}Z"/>`);
    const grid: string[] = [];
    for (let v = Math.ceil(-e); v <= Math.floor(e); v++) {
      grid.push(path([S(v, -e), S(v, e)]), path([S(-e, v), S(e, v)]));
    }
    out.push(`<path class="cg-f-grid" d="${grid.join('')}"/>`);

    /* the ground: woods and heights first, then water and roads, then villages and the works */
    const order: FieldFeature['kind'][] = ['wood', 'height', 'ravine', 'river', 'stream', 'road', 'bridge', 'village', 'town', 'redoubt', 'fleche', 'battery'];
    const features = [...b.features].sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind));
    /* the scale and the north take their corners of the sheet first: no name is set over them */
    const s0 = S(-e + 0.5, e - 0.8), s1 = S(-e + 1.5, e - 0.8), s2 = S(-e + 2.5, e - 0.8);
    const n0 = S(e - 0.6, e - 1.1), n1 = S(e - 0.6, e - 0.5);
    const taken: Rect[] = [];
    if (s0 && s2) taken.push({ x: Math.min(s0[0], s2[0]) - 6, y: Math.min(s0[1], s2[1]) - 20, w: Math.abs(s2[0] - s0[0]) + 40, h: 26 });
    if (n0) taken.push({ x: n0[0] - 16, y: n0[1] - 44, w: 32, h: 52 });
    const insetAt = this.insetBox(b, e, w, h);
    if (insetAt) taken.push(insetAt);
    /* «Тактика сверху» takes its room before the names of the ground: while it is on, its texts come first */
    const colourOf = (side: string): string => hex(PALETTE[this.ix.pkg.factions.find((s) => s.id === side)?.color ?? 'parchment']);
    const tac = planTactics.on ? tacticsSvg(this.tactics ??= readTactics(b, this.ix), { project: ll, colour: colourOf, minutes, focus: planTactics.focus }, taken) : null;
    if (tac) taken.push(...tac.boxes);
    for (const f of features) out.push(this.place(f, ll, km));
    /* the units at this hour: where the sources put them, the road they came by, an arrow to the next place */
    const at = battleClock(b);
    const units: { u: BattleUnit; p: Pt; trail: Pt[]; next: Pt | null; back: boolean; state: string; stale: boolean }[] = [];
    for (const x of unitsAt(b, minutes)) {
      const p = ll(x.lat, x.lng);
      if (!p) continue;
      const trail = x.trail.map((q) => ll(q.lat, q.lng)).filter((q): q is Pt => !!q);
      /* a unit no source has placed for half a day stands where it was last seen, pale */
      units.push({ u: x.u, p, trail, next: x.next ? ll(x.next.lat, x.next.lng) : null, back: x.back, state: x.state, stale: x.stale });
    }
    units.sort((x, y) => RANK[x.u.level] - RANK[y.u.level]);
    for (const x of units) {
      const col = colourOf(x.u.side);
      /* under «Тактика сверху» the layer's own numbered arrows stand in for the road and the next step of each unit */
      if (planTactics.on) continue;
      if (x.trail.length) out.push(`<path class="cg-f-trail" d="${path([...x.trail, x.p])}" stroke="${col}"/>`);
      if (x.next && Math.hypot(x.next[0] - x.p[0], x.next[1] - x.p[1]) > 14) out.push(this.arrow(x.p, x.next, col, x.back));
    }
    /* blocks that the sources put on one spot are moved apart just enough to be read, each tied to its spot by a hair */
    const blocks: Rect[] = units.map((x) => {
      const [bw, bh] = BLOCK[x.u.level];
      const W = Math.max(16, Math.min(64, bw * km)), H = Math.max(10, Math.min(22, bh * km));
      return { x: x.p[0] - W / 2, y: x.p[1] - H / 2, w: W, h: H };
    });
    for (let it = 0; it < 24; it++) {
      let moved = false;
      for (let i = 0; i < blocks.length; i++) for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i]!, c = blocks[j]!;
        const ox = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x) + 2, oy = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y) + 2;
        if (ox <= 0 || oy <= 0) continue;
        moved = true;
        if (oy < ox) { const s = (a.y + a.h / 2 <= c.y + c.h / 2 ? -1 : 1) * oy / 2; a.y += s; c.y -= s; }
        else { const s = (a.x + a.w / 2 <= c.x + c.w / 2 ? -1 : 1) * ox / 2; a.x += s; c.x -= s; }
      }
      if (!moved) break;
    }
    const marks: string[] = [];
    for (const [i, x] of units.entries()) {
      const r = blocks[i]!, W = r.w, H = r.h;
      const cx = r.x + W / 2, cy = r.y + H / 2;
      if (Math.hypot(cx - x.p[0], cy - x.p[1]) > 5) marks.push(`<path class="cg-f-hair" d="M${f1(x.p[0])} ${f1(x.p[1])}L${f1(cx)} ${f1(cy)}"/><circle class="cg-f-spot" cx="${f1(x.p[0])}" cy="${f1(x.p[1])}" r="1.8"/>`);
      const col = colourOf(x.u.side), arm = x.u.arm;
      const sign: string[] = [];
      if (FOOT.has(arm)) sign.push(`M${f1(r.x)} ${f1(r.y)}L${f1(r.x + W)} ${f1(r.y + H)}M${f1(r.x + W)} ${f1(r.y)}L${f1(r.x)} ${f1(r.y + H)}`);
      if (HORSE.has(arm)) sign.push(`M${f1(r.x)} ${f1(r.y + H)}L${f1(r.x + W)} ${f1(r.y)}`);
      const dot = GUNS.has(arm) ? `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(Math.max(2.2, H * 0.2))}" fill="${INK}"/>` : '';
      const guard = arm === 'guard' ? `<rect x="${f1(r.x + 2.5)}" y="${f1(r.y + 2.5)}" width="${f1(W - 5)}" height="${f1(H - 5)}" fill="none" stroke="${INK}" stroke-width=".9"/>` : '';
      const name = x.u.commander ? `${x.u.name} — ${x.u.commander}` : x.u.name;
      marks.push(`<g class="cg-f-unit${x.state === 'reserve' ? ' cg-f-reserve' : ''}${x.stale ? ' cg-f-stale' : ''}" data-unit="${esc(x.u.id)}"><title>${esc(name)}</title>`
        + `<rect x="${f1(r.x)}" y="${f1(r.y)}" width="${f1(W)}" height="${f1(H)}" fill="${col}"/>${guard}`
        + (sign.length ? `<path d="${sign.join('')}" class="cg-f-sign"/>` : '') + `${dot}</g>`);
    }
    /* the headquarters: the last place each commander is recorded at, up to this hour (set before the units' names, which keep off them) */
    const flags: string[] = [], busy: Rect[] = [];
    const last = new Map<string, (typeof b.hq)[number]>();
    for (const q of [...b.hq].sort((p, r) => at(p.time, p.date) - at(r.time, r.date))) if (at(q.time, q.date) <= minutes) last.set(q.who, q);
    for (const q of last.values()) {
      const p = ll(q.coord.lat, q.coord.lng);
      if (!p) continue;
      const person = q.personId ? this.ix.people.get(q.personId) : undefined;
      const col = colourOf(person?.side ?? 'russia');
      flags.push(`<g class="cg-f-hq"><path d="M${f1(p[0])} ${f1(p[1])}V${f1(p[1] - 26)}" stroke="${INK}" stroke-width="1.6"/>`
        + `<path d="M${f1(p[0])} ${f1(p[1] - 26)}l15 4l-15 5z" fill="${col}" stroke="${INK}" stroke-width=".9"/>`
        + `<text class="cg-f-who" x="${f1(p[0] + 18)}" y="${f1(p[1] - 18)}">${esc(person?.short ?? q.who)}</text></g>`);
      busy.push({ x: p[0] - 2, y: p[1] - 30, w: 22 + (person?.short ?? q.who).length * 7.4, h: 32 });
    }
    /* A-34: the names of the ground, one rule for every sheet. A name keeps off the other names, the headquarters' flags, the units'
       blocks and the marks of the other places (a bridge, a church, a village's houses, a work): it tries the right of its place, then
       the left, under and over it; a name with no room anywhere is not written, and a touch on its place still names it */
    const names: string[] = [];
    const marksOf = new Map<string, Rect>();
    for (const f of features) {
      if (f.kind === 'wood' || f.kind === 'river' || f.kind === 'stream' || f.kind === 'road' || f.kind === 'height' || f.kind === 'ravine') continue;
      const pts: Pt[] = [];
      const at0 = this.spot(f.point);
      if (at0) pts.push(at0);
      for (const q of this.pieces(f.line)) pts.push(...q);
      if (!pts.length) continue;
      const xs = pts.map((q) => q[0]), ys = pts.map((q) => q[1]);
      let r: Rect = { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
      /* a big outline (a town by its quarters) is ground a name may lie on; a small one is a mark */
      if (r.w > km * 0.8 || r.h > km * 0.8) continue;
      const pad = Math.max(5, km * (f.kind === 'town' ? 0.22 : 0.1));
      r = { x: r.x - pad, y: r.y - pad, w: r.w + 2 * pad, h: r.h + 2 * pad };
      marksOf.set(f.id, r);
    }
    const others = (id: string): Rect[] => [...marksOf].filter(([k]) => k !== id).map(([, r]) => r);
    /* a name stays on the paper: all four corners of its box inside the sheet's edge (on the globe past the edge it reads as a stray) */
    const rim = edge(6);
    const onPaper = (x: number, y: number): boolean => {
      let on = false;
      for (let i = 0, j = rim.length - 1; i < rim.length; j = i++) { const a = rim[i]!, c = rim[j]!; if ((a[1] > y) !== (c[1] > y) && x < ((c[0] - a[0]) * (y - a[1])) / (c[1] - a[1]) + a[0]) on = !on; }
      return on;
    };
    const paper = (r: Rect): boolean => rim.length < 3 || (onPaper(r.x, r.y) && onPaper(r.x + r.w, r.y) && onPaper(r.x, r.y + r.h) && onPaper(r.x + r.w, r.y + r.h));
    const keep = [...busy, ...blocks];
    /* the battle's own places (the names its course is told by: in the phases' words, with a story, or held by a side) are written
       always and first: Semyonovskoye and Utitsa stay on Borodino's sheet when its blocks crowd round them; the units' names give way */
    const told = b.phases.map((q) => `${q.title} ${q.text}`).join(' ').toLowerCase().replace(/ё/g, 'е');
    /* a name is the battle's own when one of its words (five letters and more, its ending cut) is in the phases' words */
    const COMMON = new Set(['левого', 'правый', 'берег', 'берега', 'дорога', 'через', 'между', 'высот', 'южный', 'северный']);
    const words = (n: string): string[] => n.toLowerCase().replace(/ё/g, 'е').split(/[^а-яa-z-]+/).filter((x) => x.length >= 5 && !COMMON.has(x));
    const key = (f: FieldFeature): boolean => !!f.told || !!f.held?.length
      || (f.kind !== 'wood' && f.kind !== 'road' && words(f.name).some((x) => told.includes(x.slice(0, Math.max(5, x.length - 3)))));
    /* the places a battle is named by — a village, a town, a work — are written even with no room left: on their right */
    const core = (f: FieldFeature): boolean => key(f) && (f.kind === 'village' || f.kind === 'town' || f.kind === 'redoubt' || f.kind === 'fleche' || f.kind === 'battery');
    const byKey = [...features.filter(key), ...features.filter((f) => !key(f))];
    for (const f of byKey) {
      const p = this.nameAt(f);
      if (!p) continue;
      const water = f.kind === 'river' || f.kind === 'stream', work = f.kind === 'redoubt' || f.kind === 'fleche' || f.kind === 'battery';
      const size = f.kind === 'town' ? 16 : work ? 10 : 13.5;
      const tw = f.name.length * size * (work ? 0.62 : 0.46), dx = work ? km * 0.13 + 4 : km * 0.2 + 5;
      const own = marksOf.get(f.id), below = own ? own.y + own.h - p[1] : size * 0.6, above = own ? p[1] - own.y : size * 0.6;
      const tries: [number, number, 'start' | 'end' | 'middle'][] = [
        [p[0] + dx, p[1], 'start'], [p[0] - dx, p[1], 'end'], [p[0], p[1] + below + size * 0.9, 'middle'], [p[0], p[1] - above - size * 0.5, 'middle']];
      const avoid = [...taken, ...keep, ...others(f.id)];
      const main = key(f);
      /* a battle's own place that finds no clear room may lie over a block (its name carries its paper halo), never over a name
         or a flag; and with no room even so it is still written, on its right */
      const passes: Rect[][] = core(f) ? [avoid, [...taken, ...busy], []] : main ? [avoid, [...taken, ...busy]] : [avoid];
      let done = false;
      /* past the first pass a name may also step a line or two up or down beside its place, on a hair's breadth of a staff */
      const step = size * 1.25;
      const wider: typeof tries = [...tries, ...[1, -1, 2, -2].flatMap((m): typeof tries => [[p[0] + dx, p[1] + m * step, 'start'], [p[0] - dx, p[1] + m * step, 'end']])];
      for (const [k, against] of passes.entries()) for (const [tx, ty, anchor] of k === 2 ? tries.slice(0, 1) : k === 1 ? wider : tries) {
        if (done) break;
        const box = { x: anchor === 'start' ? tx : anchor === 'end' ? tx - tw : tx - tw / 2, y: ty - size * 0.6, w: tw, h: size * 1.2 };
        if (k < 2 && (box.x < 4 || box.x + box.w > w - 4 || box.y < 4 || box.y + box.h > h - 4 || !paper(box) || against.some((r) => hits(r, box)))) continue;
        done = true;
        taken.push(box);
        names.push(`<text class="cg-f-name cg-f-pick ${water ? 'cg-f-water' : work ? 'cg-f-work' : ''}${main ? ' cg-f-key' : ''}" data-feature="${esc(f.id)}"${anchor === 'start' ? '' : ` text-anchor="${anchor}"`} x="${f1(tx)}" y="${f1(ty)}" style="font-size:${size}px">${esc(f.name)}</text>`);
      }
    }
    /* the names of the units: beside the block where there is room, the biggest first; a name with no room is left to the touch */
    const labels: string[] = [];
    /* the units' names keep off the places' marks too (A-34) */
    const room = [...taken, ...busy, ...blocks, ...marksOf.values()];
    /* under «Тактика сверху» the names step back (a touch still names a block): the sheet says one thing at a time */
    for (const [i, x] of planTactics.on ? [] : units.entries()) {
      const r = blocks[i]!, full = x.u.name.length > 42 ? `${x.u.name.slice(0, 41)}…` : x.u.name, th = 13;
      /* A-34: a long name that finds no room whole tries its head (before the bracket or the colon), «Резервная кавалерия Мурата» */
      const head = x.u.name.split(/\s[(:—]|:\s/)[0]!.trim();
      const texts = head && head.length < full.length - 3 ? [full, head] : [full];
      const my = r.y + r.h / 2, mx = r.x + r.w / 2;
      let placed = false;
      for (const text of texts) {
      if (placed) break;
      const tw = text.length * 6.45 + 6;
      const tries: [number, number, 'start' | 'end' | 'middle'][] = [[r.x + r.w + 5, my, 'start'], [r.x - 5, my, 'end'], [mx, r.y + r.h + 9, 'middle'], [mx, r.y - 8, 'middle']];
      for (const [tx, ty, anchor] of tries) {
        const box = { x: anchor === 'start' ? tx : anchor === 'end' ? tx - tw : tx - tw / 2, y: ty - th / 2, w: tw, h: th };
        if (box.x < 4 || box.x + box.w > w - 4 || box.y < 4 || box.y + box.h > h - 4) continue;
        if (!paper(box) || room.some((q) => q !== r && hits(q, box))) continue;
        room.push(box);
        labels.push(`<text class="cg-f-label${x.stale ? ' cg-f-stale' : ''}" x="${f1(tx)}" y="${f1(ty)}" text-anchor="${anchor}">${esc(text)}</text>`);
        placed = true;
        break;
      }
      }
    }
    /* the scale along the sheet's upper edge, and the north */
    if (s0 && s1 && s2) {
      out.push(`<path class="cg-f-scale" d="${path([s0, s2])}M${f1(s0[0])} ${f1(s0[1] - 5)}V${f1(s0[1])}M${f1(s1[0])} ${f1(s1[1] - 5)}V${f1(s1[1])}M${f1(s2[0])} ${f1(s2[1] - 5)}V${f1(s2[1])}"/>`
        + `<text class="cg-f-km" x="${f1(s0[0])}" y="${f1(s0[1] - 9)}">0</text><text class="cg-f-km" x="${f1(s1[0])}" y="${f1(s1[1] - 9)}">1</text><text class="cg-f-km" x="${f1(s2[0])}" y="${f1(s2[1] - 9)}">2 км</text>`);
    }
    if (n0 && n1) {
      const a = Math.atan2(n1[1] - n0[1], n1[0] - n0[0]);
      const tip: Pt = [n0[0] + Math.cos(a) * 22, n0[1] + Math.sin(a) * 22];
      out.push(`<path class="cg-f-north" d="M${f1(n0[0] - Math.sin(a) * 5)} ${f1(n0[1] + Math.cos(a) * 5)}L${f1(tip[0])} ${f1(tip[1])}L${f1(n0[0] + Math.sin(a) * 5)} ${f1(n0[1] - Math.cos(a) * 5)}Z"/>`
        + `<text class="cg-f-km" x="${f1(tip[0] + Math.cos(a) * 9)}" y="${f1(tip[1] + Math.sin(a) * 9 + 4)}" text-anchor="middle">С</text>`);
    }
    const inset = !insetAt ? '' : b.features.some((f) => f.quarters?.length && f.held?.length) ? this.inset(b, insetAt, colourOf) : this.closeView(b, insetAt, colourOf, minutes);
    const svg = this.defs(colourOf) + out.join('') + marks.join('') + (tac?.svg ?? '') + names.join('') + labels.join('') + flags.join('') + inset;
    if (svg !== this.shown) { this.element.innerHTML = svg; this.shown = svg; }
    this.element.style.opacity = opacity.toFixed(3);
  }

  /** A feature with the room a finger needs round it: a touch on it, or on its name, opens its card. */
  private place(f: FieldFeature, ll: (lat: number, lng: number) => Pt | null, km: number): string {
    const drawn = this.feature(f, ll, km);
    if (!drawn) return '';
    const at = this.spot(f.point);
    const parts = f.kind === 'wood' || (f.kind === 'town' && (f.quarters?.length || (f.line?.length ?? 0) >= 3)) ? [] : this.pieces(f.line);
    const hit = parts.length
      ? `<path class="cg-f-hit" d="${parts.map((q) => pathOf(q)).join('')}" fill="none" stroke-width="14"/>`
      : at ? `<circle class="cg-f-hit" cx="${f1(at[0])}" cy="${f1(at[1])}" r="${f1(Math.max(12, km * (f.kind === 'town' ? 0.22 : 0.12)))}"/>` : '';
    return `<g class="cg-f-feat" data-feature="${esc(f.id)}"><title>${esc(`${f.what ?? FEATURE_RU[f.kind]}: ${f.name}`)}</title>${drawn}${hit}</g>`;
  }

  private sideColour(side: string): string { return hex(PALETTE[this.ix.pkg.factions.find((x) => x.id === side)?.color ?? 'parchment']); }
  private sideName(side: string): string { return side === 'contested' ? 'бой в городе, обе стороны' : this.ix.pkg.factions.find((x) => x.id === side)?.label ?? side; }

  /** Where the town's close view goes: beside the sheet where the screen has room, else in the corner of the sheet that has the
      least of the ground under it (when the battle has a town drawn by its quarters). */
  private insetBox(b: TacticalBattle, e: number, w: number, h: number): Rect | null {
    const town = b.features.some((f) => f.quarters?.length && f.held?.length), close = !town && b.features.some((f) => f.closeKm && f.point);
    if (!town && !close) return null;
    const corners = [this.S(-e, -e), this.S(e, -e), this.S(e, e), this.S(-e, e)].filter((p): p is Pt => !!p);
    if (corners.length < 4) return null;
    /* a place's close view is square under its two lines of heading; a town's is a little wider than tall */
    const W = close ? Math.min(400, w * 0.24) : Math.min(300, w * 0.2), H = close ? W + 34 : W * 0.78, gap = 18;
    const minX = Math.min(...corners.map((p) => p[0])), maxX = Math.max(...corners.map((p) => p[0]));
    const maxY = Math.max(...corners.map((p) => p[1]));
    const fits = (r: Rect): boolean => r.x >= 8 && r.y >= 60 && r.x + r.w <= w - 8 && r.y + r.h <= h - 110;
    const y = Math.min(maxY - H, h - 110 - H);
    for (const r of [{ x: maxX + gap, y, w: W, h: H }, { x: minX - gap - W, y, w: W, h: H }]) if (fits(r)) return r;
    /* inside the sheet: the corner over the fewest drawn places */
    const marks: Pt[] = [];
    for (const f of b.features) {
      const p = this.spot(f.point);
      if (p) marks.push(p);
      for (const q of this.pieces(f.line)) marks.push(...q);
    }
    const inside: Rect[] = [[e - 0.15, -e + 0.15, -1, -1], [-e + 0.15, -e + 0.15, 0, -1], [e - 0.15, e - 0.15, -1, 0], [-e + 0.15, e - 0.15, 0, 0]]
      .map(([x, yy, sx, sy]) => { const c = this.S(x!, yy!); return c ? { x: c[0] + sx! * W, y: c[1] + sy! * H, w: W, h: H } : null; })
      .filter((r): r is Rect => !!r && fits(r));
    let best: Rect | null = null, least = Infinity;
    for (const r of inside) {
      const n = marks.filter((p) => p[0] >= r.x && p[0] <= r.x + r.w && p[1] >= r.y && p[1] <= r.y + r.h).length;
      if (n < least) { least = n; best = r; }
    }
    return best;
  }

  /** A place's close view: the ground within `closeKm` of it, north up, at a scale the sheet cannot give it, with the units and
      the headquarters there at this hour. The same drawing as the sheet's, with its own origin, scale and edge. */
  private closeView(b: TacticalBattle, box: Rect, colourOf: (side: string) => string, minutes: number): string {
    const f = b.features.find((x) => x.closeKm && x.point);
    if (!f || !f.point) return '';
    const r = f.closeKm!, pad = 10, top = 34;
    const k = (box.w - pad * 2) / (2 * r), ox = box.x + pad, oy = box.y + top;
    const S0 = this.S, half0 = this.half, shift0 = this.shift;
    const c = this.local(f.point.lat, f.point.lng);
    const out: string[] = [`<g class="cg-f-inset cg-f-close cg-f-pick" data-feature="${esc(f.id)}"><title>${esc(`${f.name}: крупный план`)}</title>`,
      `<rect class="cg-f-inset-box" x="${f1(box.x)}" y="${f1(box.y)}" width="${f1(box.w)}" height="${f1(box.h)}" rx="3"/>`,
      `<text class="cg-f-inset-head" x="${f1(box.x + 10)}" y="${f1(box.y + 15)}">${esc(f.name)} крупно</text>`,
      `<text class="cg-f-inset-who" x="${f1(box.x + 10)}" y="${f1(box.y + 27)}">${esc(`${String(Math.round(r * 20) / 10).replace('.', ',')} км по стороне, север вверху`)}</text>`,
      `<rect x="${f1(ox)}" y="${f1(oy)}" width="${f1(2 * r * k)}" height="${f1(2 * r * k)}" fill="#efe6d2" stroke="${INK}" stroke-opacity=".35" stroke-width=".8"/>`];
    this.shift = c; this.half = r;
    this.S = (x: number, y: number): Pt => [ox + (x + r) * k, oy + (r - y) * k];
    try {
      const order: FieldFeature['kind'][] = ['wood', 'height', 'ravine', 'river', 'stream', 'road', 'bridge', 'village', 'town', 'redoubt', 'fleche', 'battery'];
      const feats = [...b.features].sort((x, y) => order.indexOf(x.kind) - order.indexOf(y.kind));
      for (const g of feats) out.push(this.feature(g, () => null, k));
      const taken: Rect[] = [], words: string[] = [];
      /* a word to the right of its spot, else to the left, under or over it; one that finds no room is left to the touch */
      const word = (x: number, y: number, text: string, cls: string): void => {
        const tw = text.length * 5.1 + 4;
        const tries: [number, number, 'start' | 'end' | 'middle'][] = [[x + 5, y, 'start'], [x - 5, y, 'end'], [x, y + 12, 'middle'], [x, y - 10, 'middle']];
        for (const [tx, ty, anchor] of tries) {
          const bx = { x: anchor === 'start' ? tx : anchor === 'end' ? tx - tw : tx - tw / 2, y: ty - 6, w: tw, h: 11 };
          if (bx.x < box.x + 4 || bx.x + bx.w > box.x + box.w - 4 || bx.y < oy || bx.y + bx.h > oy + 2 * r * k || taken.some((q) => hits(q, bx))) continue;
          taken.push(bx);
          words.push(`<text class="${cls}" x="${f1(tx)}" y="${f1(ty + 3)}" text-anchor="${anchor}">${esc(text)}</text>`);
          return;
        }
      };
      /* the places' own words first, so the ground can be read; then the headquarters, then the units where room is left */
      /* the place itself first, then the villages, the crossings and the guns, the water last: it has the most room to give */
      const said: FieldFeature['kind'][] = ['town', 'village', 'bridge', 'battery', 'redoubt', 'fleche', 'river', 'stream'];
      const byWord = feats.filter((g) => said.includes(g.kind)).sort((x, y) => (x.id === f.id ? -1 : y.id === f.id ? 1 : said.indexOf(x.kind) - said.indexOf(y.kind)));
      for (const g of byWord) {
        const p = this.nameAt(g);
        if (p) word(p[0], p[1], g.what && g.kind !== 'village' ? `${g.what} ${g.name}` : g.name, 'cg-f-inset-mark cg-f-close-place');
      }
      const at = battleClock(b), last = new Map<string, (typeof b.hq)[number]>();
      for (const q of [...b.hq].sort((p, z) => at(p.time, p.date) - at(z.time, z.date))) if (at(q.time, q.date) <= minutes) last.set(q.who, q);
      for (const q of last.values()) {
        const p = this.spot(q.coord);
        if (!p) continue;
        const person = q.personId ? this.ix.people.get(q.personId) : undefined, who = person?.short ?? q.who;
        out.push(`<path d="M${f1(p[0])} ${f1(p[1])}V${f1(p[1] - 16)}" stroke="${INK}" stroke-width="1.3"/><path d="M${f1(p[0])} ${f1(p[1] - 16)}l10 3l-10 3.5z" fill="${colourOf(person?.side ?? 'russia')}" stroke="${INK}" stroke-width=".7"/>`);
        taken.push({ x: p[0] - 2, y: p[1] - 18, w: 12, h: 18 });
        word(p[0] + 7, p[1] - 11, who, 'cg-f-inset-mark');
      }
      for (const x of unitsAt(b, minutes)) {
        const p = this.spot({ lat: x.lat, lng: x.lng });
        if (!p) continue;
        const W = 16, H = 10, bx = { x: p[0] - W / 2, y: p[1] - H / 2, w: W, h: H };
        for (let i = 0; i < 8 && taken.some((q) => hits(q, bx)); i++) bx.y += H + 1;
        taken.push(bx);
        const arm = x.u.arm, sign: string[] = [];
        if (FOOT.has(arm)) sign.push(`M${f1(bx.x)} ${f1(bx.y)}L${f1(bx.x + W)} ${f1(bx.y + H)}M${f1(bx.x + W)} ${f1(bx.y)}L${f1(bx.x)} ${f1(bx.y + H)}`);
        if (HORSE.has(arm)) sign.push(`M${f1(bx.x)} ${f1(bx.y + H)}L${f1(bx.x + W)} ${f1(bx.y)}`);
        out.push(`<g class="cg-f-unit${x.stale ? ' cg-f-stale' : ''}"><title>${esc(x.u.commander ? `${x.u.name} — ${x.u.commander}` : x.u.name)}</title><rect x="${f1(bx.x)}" y="${f1(bx.y)}" width="${W}" height="${H}" fill="${colourOf(x.u.side)}"/>`
          + (sign.length ? `<path d="${sign.join('')}" class="cg-f-sign"/>` : '') + (GUNS.has(arm) ? `<circle cx="${f1(bx.x + W / 2)}" cy="${f1(bx.y + H / 2)}" r="2" fill="${INK}"/>` : '') + '</g>');
        /* a unit by its commander's surname where it has one (Виктор, Эбле), else by its name cut short */
        const sur = x.u.commander?.split(/[;,]/)[0]?.trim().split(/\s+/).pop();
        const short = sur && sur.length > 2 ? sur : x.u.name.length > 20 ? `${x.u.name.slice(0, 19)}…` : x.u.name;
        word(bx.x + W - 2, bx.y + H / 2, short, 'cg-f-inset-mark');
      }
      out.push(words.join(''));
    } finally { this.S = S0; this.half = half0; this.shift = shift0; }
    out.push('</g>');
    return out.join('');
  }

  /** The town close up, in the colour of the side that holds it at this hour, with the hours it changed hands under it. */
  private inset(b: TacticalBattle, box: Rect, colourOf: (side: string) => string): string {
    const f = b.features.find((x) => x.quarters?.length && x.held?.length);
    if (!f) return '';
    const who = this.holder(f), at = battleClock(b);
    const fill = !who ? INK : who.side === 'contested' ? 'url(#cg-f-both)' : colourOf(who.side);
    /* the quarters and streets in local km, fitted to the box above its strip of hours */
    const loc = (c: GeoCoordinate): Pt => this.local(c.lat, c.lng);
    const qs = f.quarters!.map((q) => q.map(loc)), st = (f.streets ?? []).map((q) => q.map(loc));
    const all = qs.flat();
    const x0 = Math.min(...all.map((p) => p[0])), x1 = Math.max(...all.map((p) => p[0])), y0 = Math.min(...all.map((p) => p[1])), y1 = Math.max(...all.map((p) => p[1]));
    const pad = 12, top = 30, strip = 34;
    const k = Math.min((box.w - pad * 2) / Math.max(1e-6, x1 - x0), (box.h - top - strip - pad) / Math.max(1e-6, y1 - y0));
    const ox = box.x + (box.w - (x1 - x0) * k) / 2, oy = box.y + top + (box.h - top - strip - pad - (y1 - y0) * k) / 2;
    const P = (p: Pt): Pt => [ox + (p[0] - x0) * k, oy + (y1 - p[1]) * k];
    const out: string[] = [`<g class="cg-f-inset cg-f-pick" data-feature="${esc(f.id)}"><title>${esc(`${f.name}: кто держит город`)}</title>`,
      `<rect class="cg-f-inset-box" x="${f1(box.x)}" y="${f1(box.y)}" width="${f1(box.w)}" height="${f1(box.h)}" rx="3"/>`,
      `<text class="cg-f-inset-head" x="${f1(box.x + 10)}" y="${f1(box.y + 15)}">${esc(f.name)} крупно</text>`,
      `<text class="cg-f-inset-who" x="${f1(box.x + 10)}" y="${f1(box.y + 26)}">${esc(who ? `Город держит: ${this.sideName(who.side)}` : 'Город ещё не занят в источнике')}</text>`];
    for (const q of qs) out.push(`<path d="${pathOf(q.map(P), true)}" fill="${fill}" fill-opacity="${who ? 0.62 : 0.3}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`);
    /* the houses, as the engraved plan draws them: small dark blocks along the quarters, kept off the streets */
    const houses: string[] = [], streetPts = st.map((q) => q.map(P));
    const nearStreet = (x: number, y: number): boolean => streetPts.some((ln) => ln.some((p, i) => {
      const q = ln[i + 1]; if (!q) return false;
      const dx = q[0] - p[0], dy = q[1] - p[1], L2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((x - p[0]) * dx + (y - p[1]) * dy) / L2));
      return Math.hypot(x - (p[0] + t * dx), y - (p[1] + t * dy)) < 4.5;
    }));
    let seed = 17;
    const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (const q of qs) {
      const ring = q.map(P), xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]);
      for (let y = Math.min(...ys) + 4; y < Math.max(...ys) - 3; y += 8) for (let x = Math.min(...xs) + 4; x < Math.max(...xs) - 3; x += 9) {
        const hx = x + (rnd() - 0.5) * 3, hy = y + (rnd() - 0.5) * 3;
        if (!inPoly(hx, hy, ring) || nearStreet(hx, hy) || rnd() < 0.35) continue;
        houses.push(`<rect x="${f1(hx - 2.2)}" y="${f1(hy - 1.6)}" width="4.4" height="3.2"/>`);
      }
    }
    if (houses.length) out.push(`<g fill="${INK}" fill-opacity=".55">${houses.join('')}</g>`);
    if (st.length) out.push(`<path d="${st.map((q) => pathOf(q.map(P))).join('')}" fill="none" stroke="${PAPER}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`);
    for (const g of b.features) {
      if (g.id === f.id) continue;
      /* a walled place by the town (a monastery) by its wall; a bridge, a work, a battery by a dot and its word */
      if (g.kind === 'town' && !g.quarters && g.line && g.line.length >= 3) {
        const ring = g.line.map((c) => P(loc(c)));
        if (ring.some((p) => p[0] < box.x + 2 || p[0] > box.x + box.w - 2 || p[1] < box.y + top - 6 || p[1] > box.y + box.h - strip)) continue;
        const cx = ring.reduce((a, p) => a + p[0], 0) / ring.length, cy = ring.reduce((a, p) => a + p[1], 0) / ring.length;
        out.push(`<path d="${pathOf(ring, true)}" fill="${PAPER}" fill-opacity=".7" stroke="${INK}" stroke-width="2" stroke-dasharray="2.5 1.5"/><text class="cg-f-inset-mark" x="${f1(cx + 9)}" y="${f1(cy + 3)}">${esc(g.what ?? FEATURE_RU[g.kind])}</text>`);
        continue;
      }
      if (!g.point || !['bridge', 'redoubt', 'battery'].includes(g.kind)) continue;
      const p = P(loc(g.point));
      if (p[0] < box.x + 4 || p[0] > box.x + box.w - 4 || p[1] < box.y + top || p[1] > box.y + box.h - strip) continue;
      out.push(`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.6" fill="${INK}"/><text class="cg-f-inset-mark" x="${f1(p[0] + 5)}" y="${f1(p[1] + 3)}">${esc(g.what ?? FEATURE_RU[g.kind])}</text>`);
    }
    /* the strip of hours: one band for each holder, from its hour to the next; the hour of the plan as a hair across it */
    const h0 = at(f.held![0]!.time), h1 = Math.max(at(f.held![f.held!.length - 1]!.time) + 60, h0 + 60);
    const sx = (m: number): number => box.x + 10 + ((m - h0) / (h1 - h0)) * (box.w - 20), sy = box.y + box.h - strip + 8;
    f.held!.forEach((q, i) => {
      const a = at(q.time), z = i + 1 < f.held!.length ? at(f.held![i + 1]!.time) : h1;
      const c = q.side === 'contested' ? 'url(#cg-f-both)' : colourOf(q.side);
      out.push(`<rect x="${f1(sx(a))}" y="${f1(sy)}" width="${f1(Math.max(1, sx(z) - sx(a)))}" height="9" fill="${c}" stroke="${INK}" stroke-width=".6"><title>${esc(`${q.timeLabel ?? q.time}: ${this.sideName(q.side)}`)}</title></rect>`);
      if (i === 0 || i % 2 === 0) out.push(`<text class="cg-f-inset-hour" x="${f1(sx(a))}" y="${f1(sy + 20)}">${esc(q.time)}</text>`);
    });
    const now = Math.min(h1, Math.max(h0, this.minutes));
    out.push(`<path d="M${f1(sx(now))} ${f1(sy - 3)}V${f1(sy + 12)}" stroke="${INK}" stroke-width="2"/></g>`);
    return out.join('');
  }

  /** The card of a place: its kind and name, how the plan put it there, the source and how firm it is. */
  private showCard(f: FieldFeature, x: number, y: number): void {
    const host = this.element.parentElement;
    if (!host) return;
    const c = this.card ?? (this.card = document.createElement('div'));
    c.className = 'cg-f-card';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', f.name);
    const t = (tag: string, cls: string, text: string): HTMLElement => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
    const close = t('button', 'cg-f-card-x', '×');
    close.setAttribute('type', 'button');
    close.setAttribute('aria-label', 'Закрыть');
    close.addEventListener('click', (ev) => { ev.stopPropagation(); this.hideCard(); });
    const parts: HTMLElement[] = [close, t('p', 'cg-f-card-kind', f.what ?? FEATURE_RU[f.kind]), t('h3', 'cg-f-card-name', f.name)];
    if (f.told) parts.push(t('p', 'cg-f-card-story', f.told.text));
    const who = this.holder(f);
    if (who && this.battle) parts.push(t('p', 'cg-f-card-now', `${hhmm(this.minutes)}: город держит ${this.sideName(who.side).toLowerCase()}${who.label ? ` (${who.label})` : ''}`));
    if (f.gone && this.battle) parts.push(t('p', 'cg-f-card-now', goneLine(this.battle, f, this.minutes)));
    /* the second layer: how the plan put it there, how firm that is, the source of the place and of its story */
    const more = document.createElement('details');
    more.className = 'cg-f-card-more';
    more.append(t('summary', '', 'Откуда это известно'));
    more.append(t('p', 'cg-f-card-text', `Как поставлено: ${f.placed}`));
    if (f.evidence) more.append(t('p', `cg-f-card-ev cg-f-card-ev-${f.evidence}`, `Достоверность: ${EVIDENCE_RU[f.evidence]}`));
    const cite = (label: string, pr: typeof f.provenance): HTMLElement => {
      const src = this.ix.provenance(pr), from = t('p', 'cg-f-card-src', '');
      from.append(document.createTextNode(`${label}: `));
      const title = `${src.author_or_institution ? `${src.author_or_institution}. ` : ''}${src.title}`;
      if (src.url) { const a = document.createElement('a'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = title; from.append(a); }
      else from.append(document.createTextNode(title));
      if (src.citation_detail) from.append(document.createTextNode(`, ${src.citation_detail}`));
      return from;
    };
    more.append(cite('Источник места', f.provenance));
    if (f.told) more.append(cite('Источник рассказа', f.told.provenance));
    if (f.gone) more.append(cite('Источник часа', f.gone.provenance), t('p', 'cg-f-card-text', `Час (${f.gone.time}): ${f.gone.timeLabel ?? 'по источнику'}`));
    if (!f.told) more.open = true;
    parts.push(more);
    c.replaceChildren(...parts);
    if (c.parentElement !== host) host.append(c);
    const r = host.getBoundingClientRect();
    const w = Math.min(352, r.width - 24);
    c.style.width = `${w}px`;
    c.style.left = `${Math.max(12, Math.min(r.width - w - 12, x - r.left + 16))}px`;
    c.style.top = `${Math.max(12, Math.min(r.height - 240, y - r.top - 24))}px`;
  }

  private hideCard(): void { this.card?.remove(); }

  /** A line of the ground in local kilometres, cut at the sheet's edge, on the screen: one or more pieces. */
  private pieces(line: GeoCoordinate[] | undefined): Pt[][] {
    if (!line || line.length < 2) return [];
    const loc = line.map((c) => this.local(c.lat, c.lng));
    return clipLine(loc, this.half).map((q) => q.map((p) => this.S(p[0], p[1])).filter((p): p is Pt => !!p)).filter((q) => q.length > 1);
  }
  /** An outline of the ground (a wood, a quarter) cut at the sheet's edge, on the screen. */
  private outline(poly: GeoCoordinate[]): Pt[] {
    const loc = clipPoly(poly.map((c) => this.local(c.lat, c.lng)), this.half);
    return loc.map((p) => this.S(p[0], p[1])).filter((p): p is Pt => !!p);
  }
  /** A point of the ground on the screen, or null when it lies off the sheet. */
  private spot(c: GeoCoordinate | undefined): Pt | null {
    if (!c) return null;
    const [x, y] = this.local(c.lat, c.lng), e = this.half;
    return Math.abs(x) > e || Math.abs(y) > e ? null : this.S(x, y);
  }
  /** Where a place's name goes: beside its point, or at the middle of the part of its line that is on the sheet. */
  private nameAt(f: FieldFeature): Pt | null {
    if (f.point) return this.spot(f.point);
    const ps = this.pieces(f.line);
    const longest = ps.sort((a, b) => b.length - a.length)[0];
    return longest ? longest[Math.floor(longest.length / 2)]! : null;
  }
  /** Who holds a place at this hour: the last recorded holder up to it, or null before the first record. */
  private holder(f: FieldFeature): { side: string; time: string; label?: string } | null {
    if (!f.held?.length || !this.battle) return null;
    const at = battleClock(this.battle);
    let last: { side: string; time: string; label?: string } | null = null;
    for (const q of f.held) if (at(q.time) <= this.minutes) last = { side: q.side, time: q.time, label: q.timeLabel };
    return last;
  }
  /** The patterns the sheet needs: a town fought over is hatched in both sides' colours. */
  private defs(colourOf: (side: string) => string): string {
    return `<defs><pattern id="cg-f-both" patternUnits="userSpaceOnUse" width="7" height="7" patternTransform="rotate(45)"><rect width="3.5" height="7" fill="${colourOf('russia')}"/><rect x="3.5" width="3.5" height="7" fill="${colourOf('coalition')}"/></pattern></defs>`;
  }

  /** A feature of the ground, drawn at its size on the ground, in the manner of the engraved plans of the time. */
  private feature(f: FieldFeature, _ll: (lat: number, lng: number) => Pt | null, km: number): string {
    const at = this.spot(f.point);
    const parts = this.pieces(f.line);
    const d = parts.map((q) => pathOf(q)).join('');
    switch (f.kind) {
      case 'river': {
        /* a river by its two banks: a dark edge and the paler water between */
        const wd = Math.max(1.8, km * 0.05);
        return parts.map((q) => { const sd = smooth(q); return `<path d="${sd}" fill="none" stroke="${WATER}" stroke-width="${f1(wd + 2.4)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${sd}" fill="none" stroke="#a9c7de" stroke-width="${f1(wd)}" stroke-linecap="round" stroke-linejoin="round"/>`; }).join('');
      }
      case 'stream':
        return parts.map((q) => `<path d="${smooth(q)}" fill="none" stroke="${WATER}" stroke-width="${f1(Math.max(1.4, km * 0.028))}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
      case 'road':
        return d ? `<path d="${d}" fill="none" stroke="${ROAD}" stroke-width="${f1(Math.max(2.4, km * 0.035))}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${f1(Math.max(1, km * 0.016))}" stroke-linecap="round"/>` : '';
      case 'ravine':
        return d ? `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="5 3"/>` : '';
      case 'wood': {
        const out: string[] = [];
        const poly = f.line && f.line.length > 2 ? this.outline(f.line) : [];
        if (poly.length > 2) out.push(`<path d="${pathOf(poly, true)}" fill="${WOOD}" fill-opacity=".2" stroke="${WOOD}" stroke-opacity=".45"/>`);
        let seed = 7;
        const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const r = Math.max(1.6, km * 0.032);
        if (poly.length > 2) {
          /* the trees stand inside the wood's outline, as the plan's little crowns do */
          const xs = poly.map((p) => p[0]), ys = poly.map((p) => p[1]);
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          const n = Math.min(90, Math.max(12, Math.round(((x1 - x0) * (y1 - y0)) / (r * r * 14))));
          for (let i = 0, k = 0; i < n * 3 && k < n; i++) {
            const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
            if (!inPoly(x, y, poly)) continue;
            k++;
            out.push(`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${WOOD}" fill-opacity=".55"/>`);
          }
          return out.join('');
        }
        const c = at;
        if (!c) return out.join('');
        for (let i = 0; i < 40; i++) {
          const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * km * 0.5;
          out.push(`<circle cx="${f1(c[0] + Math.cos(a) * rr)}" cy="${f1(c[1] + Math.sin(a) * rr * 0.7)}" r="${f1(r)}" fill="${WOOD}" fill-opacity=".55"/>`);
        }
        return out.join('');
      }
      case 'height': {
        if (parts.length) {
          /* a slope by its hachures: short strokes from its brow down the fall, on the left of the line's way */
          const t: string[] = [], step = Math.max(4, km * 0.045), len = Math.max(6, km * 0.14);
          for (const q of parts) {
            for (let i = 0; i + 1 < q.length; i++) {
              const a = q[i]!, b = q[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]);
              if (L < 0.5) continue;
              const ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, nx = uy, ny = -ux;
              for (let s = 0; s < L; s += step) {
                const x = a[0] + ux * s, y = a[1] + uy * s, k = len * (0.7 + 0.3 * Math.sin(s * 0.9 + i));
                t.push(`M${f1(x)} ${f1(y)}L${f1(x + nx * k)} ${f1(y + ny * k)}`);
              }
            }
          }
          return `<path d="${t.join('')}" stroke="${INK}" stroke-opacity=".5" stroke-width="1.05" stroke-linecap="round"/>`;
        }
        if (!at) return '';
        const t: string[] = [];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2, r0 = Math.max(6, km * 0.12), r1 = Math.max(10, km * 0.2);
          t.push(`M${f1(at[0] + Math.cos(a) * r0)} ${f1(at[1] + Math.sin(a) * r0 * 0.75)}L${f1(at[0] + Math.cos(a) * r1)} ${f1(at[1] + Math.sin(a) * r1 * 0.75)}`);
        }
        return `<path d="${t.join('')}" stroke="${INK}" stroke-opacity=".45" stroke-width="1"/>`;
      }
      case 'village': case 'town': {
        /* a town drawn as its plan draws it: the quarters in the colour of the side that holds it at this hour, the streets between */
        if (f.kind === 'town' && f.quarters?.length) {
          const who = this.holder(f);
          const fill = !who ? INK : who.side === 'contested' ? 'url(#cg-f-both)' : this.sideColour(who.side);
          /* a whole city's quarters (Moscow's 665) in a lighter ink than a village's few, so its walls and streets read over them */
          const op = !who ? (f.quarters.length > 60 ? 0.22 : 0.32) : who.side === 'contested' ? 0.7 : 0.55;
          const qs = f.quarters.map((poly) => this.outline(poly)).filter((q) => q.length > 2);
          const st = (f.streets ?? []).flatMap((ln) => this.pieces(ln));
          const sw = Math.max(1.3, km * 0.022);
          /* B-68: one path for all the quarters (they do not overlap): Moscow's 665 outlines are one element of the sheet, not 665 */
          return (qs.length ? `<path d="${qs.map((q) => pathOf(q, true)).join('')}" fill="${fill}" fill-opacity="${op}" stroke="${INK}" stroke-width="${qs.length > 60 ? '0.7' : '1.2'}" stroke-linejoin="round"/>` : '')
            + (st.length ? `<path d="${st.map((q) => pathOf(q)).join('')}" fill="none" stroke="${PAPER}" stroke-width="${f1(sw)}" stroke-linecap="round" stroke-linejoin="round"/>` : '');
        }
        /* a town drawn by its outline is its wall (Smolensk, 1595–1602; a monastery's fence): a dark rampart line with the teeth of its crenellation */
        if (f.kind === 'town' && f.line && f.line.length >= 3) {
          const ring = this.outline(f.line);
          if (ring.length < 3) return '';
          const rd = pathOf(ring, true);
          const wd = Math.max(2.2, km * 0.022);
          return `<path d="${rd}" fill="${INK}" fill-opacity=".06" stroke="${INK}" stroke-width="${f1(wd * 1.7)}" stroke-linejoin="round"/>`
            + `<path d="${rd}" fill="none" stroke="${PAPER}" stroke-width="${f1(wd * 0.6)}" stroke-dasharray="${f1(wd * 0.9)} ${f1(wd * 0.9)}" stroke-linejoin="round"/>`;
        }
        if (!at) return '';
        let seed = [...f.name].reduce((s, ch) => (s * 31 + ch.charCodeAt(0)) % 2147483647, 11) || 3;
        const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const n = f.kind === 'town' ? 24 : 9, hw = Math.max(2.6, km * 0.032), hh = Math.max(1.8, km * 0.022), spread = Math.max(14, km * 0.32);
        const houses: string[] = [];
        for (let i = 0; i < n; i++) houses.push(`<rect x="${f1(at[0] + (rnd() - 0.5) * spread)}" y="${f1(at[1] + (rnd() - 0.5) * spread * 0.45)}" width="${f1(hw)}" height="${f1(hh)}"/>`);
        return `<g fill="${INK}">${houses.join('')}</g>`;
      }
      case 'bridge':
        if (!at) return '';
        /* one that is taken up by this hour (L-74): the same two lines, broken in the middle */
        if (this.battle && !standsAt(this.battle, f, this.minutes)) return `<path d="${[-3, 3].map((d) => `M${f1(at[0] - 7)} ${f1(at[1] + d)}h4M${f1(at[0] + 3)} ${f1(at[1] + d)}h4`).join('')}" stroke="${INK}" stroke-width="1.4"/>`;
        return `<path d="M${f1(at[0] - 6)} ${f1(at[1] - 3)}h12M${f1(at[0] - 6)} ${f1(at[1] + 3)}h12" stroke="${INK}" stroke-width="1.4"/>`;
      case 'redoubt': case 'fleche': case 'battery': {
        if (!at) return '';
        /* a work faces the enemy: its point turns along the way from the defenders to the attackers */
        const s = Math.max(6, km * (f.kind === 'battery' ? 0.09 : 0.07));
        const a = this.faceAngle;
        const rot = (px: number, py: number): string => `${f1(at[0] + px * Math.cos(a) - py * Math.sin(a))} ${f1(at[1] + px * Math.sin(a) + py * Math.cos(a))}`;
        const shape = f.kind === 'fleche' ? `M${rot(-s * 0.8, -s)}L${rot(s, 0)}L${rot(-s * 0.8, s)}`
          : f.kind === 'redoubt' ? `M${rot(-s, -s)}L${rot(s, -s)}L${rot(s, s)}L${rot(-s, s)}Z`
          : `M${rot(-s * 0.5, -s * 1.4)}L${rot(s * 0.6, -s * 0.9)}L${rot(s * 0.6, s * 0.9)}L${rot(-s * 0.5, s * 1.4)}`;
        return `<path d="${shape}" fill="${INK}" fill-opacity=".14" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`;
      }
    }
    return '';
  }

  private arrow(from: Pt, to: Pt, colour: string, back: boolean): string {
    const a = Math.atan2(to[1] - from[1], to[0] - from[0]), len = Math.hypot(to[0] - from[0], to[1] - from[1]), head = Math.min(14, len * 0.35);
    const ex = to[0] - Math.cos(a) * head, ey = to[1] - Math.sin(a) * head;
    return `<g class="cg-f-arrow" fill="${colour}" stroke="${colour}"><path d="M${f1(from[0])} ${f1(from[1])}L${f1(ex)} ${f1(ey)}" fill="none" stroke-width="3.2"${back ? ' stroke-dasharray="7 5"' : ''}/>`
      + `<path d="M${f1(to[0])} ${f1(to[1])}L${f1(to[0] - Math.cos(a - 0.45) * head)} ${f1(to[1] - Math.sin(a - 0.45) * head)}L${f1(to[0] - Math.cos(a + 0.45) * head)} ${f1(to[1] - Math.sin(a + 0.45) * head)}Z" stroke="none"/></g>`;
  }

  dispose(): void { this.set(null); this.hideCard(); this.element.remove(); }
}
