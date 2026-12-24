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
import { battleClock, unitsAt } from '../core/battle';
import { llToVec } from '../core/math';
import { readTactics, type Tactics } from '../core/tactics';
import type { BattleUnit, FieldFeature, TacticalBattle } from '../types/chronoglobe';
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
    return [(lng - b.centre.lng) * KM_LAT * c * 1.0068, (lat - b.centre.lat) * KM_LAT];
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
    /* «Тактика сверху» takes its room before the names of the ground: while it is on, its texts come first */
    const colourOf = (side: string): string => hex(PALETTE[this.ix.pkg.factions.find((s) => s.id === side)?.color ?? 'parchment']);
    const tac = planTactics.on ? tacticsSvg(this.tactics ??= readTactics(b, this.ix), { project: ll, colour: colourOf, minutes, focus: planTactics.focus }, taken) : null;
    if (tac) taken.push(...tac.boxes);
    const names: string[] = [];
    for (const f of features) out.push(this.place(f, ll, km));
    for (const f of features) {
      const at = f.point ?? (f.line ? f.line[Math.floor(f.line.length / 2)] : undefined);
      const p = at ? ll(at.lat, at.lng) : null;
      if (!p) continue;
      const water = f.kind === 'river' || f.kind === 'stream', work = f.kind === 'redoubt' || f.kind === 'fleche' || f.kind === 'battery';
      const size = f.kind === 'town' ? 16 : work ? 10 : 13.5;
      const tw = f.name.length * size * (work ? 0.62 : 0.46), dx = work ? km * 0.13 + 4 : km * 0.2 + 5;
      /* a name that would run off the right edge stands to the left of its place; one that fits neither way is not written */
      const left = p[0] + dx + tw > w - 4;
      const box = { x: left ? p[0] - dx - tw : p[0] + dx, y: p[1] - size * 0.6, w: tw, h: size * 1.2 };
      if (box.x < 4 || box.x + box.w > w - 4 || taken.some((r) => hits(r, box))) continue;
      taken.push(box);
      names.push(`<text class="cg-f-name cg-f-pick ${water ? 'cg-f-water' : work ? 'cg-f-work' : ''}" data-feature="${esc(f.id)}"${left ? ' text-anchor="end"' : ''} x="${f1(left ? p[0] - dx : p[0] + dx)}" y="${f1(p[1])}" style="font-size:${size}px">${esc(f.name)}</text>`);
    }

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
    /* the names of the units: beside the block where there is room, the biggest first; a name with no room is left to the touch */
    const labels: string[] = [];
    const room = [...taken, ...busy, ...blocks];
    /* under «Тактика сверху» the names step back (a touch still names a block): the sheet says one thing at a time */
    for (const [i, x] of planTactics.on ? [] : units.entries()) {
      const r = blocks[i]!, text = x.u.name.length > 42 ? `${x.u.name.slice(0, 41)}…` : x.u.name, tw = text.length * 6.45 + 6, th = 13;
      const my = r.y + r.h / 2, mx = r.x + r.w / 2;
      const tries: [number, number, 'start' | 'end' | 'middle'][] = [[r.x + r.w + 5, my, 'start'], [r.x - 5, my, 'end'], [mx, r.y + r.h + 9, 'middle'], [mx, r.y - 8, 'middle']];
      for (const [tx, ty, anchor] of tries) {
        const box = { x: anchor === 'start' ? tx : anchor === 'end' ? tx - tw : tx - tw / 2, y: ty - th / 2, w: tw, h: th };
        if (box.x < 4 || box.x + box.w > w - 4 || box.y < 4 || box.y + box.h > h - 4) continue;
        if (room.some((q) => q !== r && hits(q, box))) continue;
        room.push(box);
        labels.push(`<text class="cg-f-label${x.stale ? ' cg-f-stale' : ''}" x="${f1(tx)}" y="${f1(ty)}" text-anchor="${anchor}">${esc(text)}</text>`);
        break;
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
    const svg = out.join('') + marks.join('') + (tac?.svg ?? '') + names.join('') + labels.join('') + flags.join('');
    if (svg !== this.shown) { this.element.innerHTML = svg; this.shown = svg; }
    this.element.style.opacity = opacity.toFixed(3);
  }

  /** A feature with the room a finger needs round it: a touch on it, or on its name, opens its card. */
  private place(f: FieldFeature, ll: (lat: number, lng: number) => Pt | null, km: number): string {
    const drawn = this.feature(f, ll, km);
    if (!drawn) return '';
    const at = f.point ? ll(f.point.lat, f.point.lng) : null;
    const line = f.line ? f.line.map((c) => ll(c.lat, c.lng)).filter((p): p is Pt => !!p) : [];
    const hit = line.length > 1 && f.kind !== 'wood'
      ? `<path class="cg-f-hit" d="${line.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('')}" fill="none" stroke-width="14"/>`
      : at ? `<circle class="cg-f-hit" cx="${f1(at[0])}" cy="${f1(at[1])}" r="${f1(Math.max(12, km * (f.kind === 'town' ? 0.22 : 0.12)))}"/>` : '';
    return `<g class="cg-f-feat" data-feature="${esc(f.id)}"><title>${esc(`${FEATURE_RU[f.kind]}: ${f.name}`)}</title>${drawn}${hit}</g>`;
  }

  /** The card of a place: its kind and name, how the plan put it there, the source and how firm it is. */
  private showCard(f: FieldFeature, x: number, y: number): void {
    const host = this.element.parentElement;
    if (!host) return;
    const c = this.card ?? (this.card = document.createElement('div'));
    c.className = 'cg-f-card';
    c.setAttribute('role', 'dialog');
    c.setAttribute('aria-label', f.name);
    const src = this.ix.provenance(f.provenance);
    const t = (tag: string, cls: string, text: string): HTMLElement => { const n = document.createElement(tag); n.className = cls; n.textContent = text; return n; };
    const close = t('button', 'cg-f-card-x', '×');
    close.setAttribute('type', 'button');
    close.setAttribute('aria-label', 'Закрыть');
    close.addEventListener('click', (ev) => { ev.stopPropagation(); this.hideCard(); });
    const parts: HTMLElement[] = [close, t('p', 'cg-f-card-kind', FEATURE_RU[f.kind]), t('h3', 'cg-f-card-name', f.name)];
    parts.push(t('p', 'cg-f-card-text', `Как поставлено: ${f.placed}`));
    if (f.evidence) parts.push(t('p', `cg-f-card-ev cg-f-card-ev-${f.evidence}`, `Достоверность: ${EVIDENCE_RU[f.evidence]}`));
    const from = t('p', 'cg-f-card-src', '');
    from.append(document.createTextNode('Источник: '));
    const title = `${src.author_or_institution ? `${src.author_or_institution}. ` : ''}${src.title}`;
    if (src.url) { const a = document.createElement('a'); a.href = src.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = title; from.append(a); }
    else from.append(document.createTextNode(title));
    if (src.citation_detail) from.append(document.createTextNode(`, ${src.citation_detail}`));
    parts.push(from);
    c.replaceChildren(...parts);
    if (c.parentElement !== host) host.append(c);
    const r = host.getBoundingClientRect();
    const w = Math.min(352, r.width - 24);
    c.style.width = `${w}px`;
    c.style.left = `${Math.max(12, Math.min(r.width - w - 12, x - r.left + 16))}px`;
    c.style.top = `${Math.max(12, Math.min(r.height - 240, y - r.top - 24))}px`;
  }

  private hideCard(): void { this.card?.remove(); }

  /** A feature of the ground, drawn at its size on the ground. */
  private feature(f: FieldFeature, ll: (lat: number, lng: number) => Pt | null, km: number): string {
    const at = f.point ? ll(f.point.lat, f.point.lng) : null;
    const line = f.line ? f.line.map((c) => ll(c.lat, c.lng)).filter((p): p is Pt => !!p) : [];
    const d = line.map((p, i) => `${i ? 'L' : 'M'}${f1(p[0])} ${f1(p[1])}`).join('');
    switch (f.kind) {
      case 'river': case 'stream':
        return d ? `<path d="${d}" fill="none" stroke="${WATER}" stroke-width="${f1(Math.max(1.4, km * (f.kind === 'river' ? 0.05 : 0.028)))}" stroke-linecap="round" stroke-linejoin="round"/>` : '';
      case 'road':
        return d ? `<path d="${d}" fill="none" stroke="${ROAD}" stroke-width="${f1(Math.max(2.4, km * 0.035))}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${f1(Math.max(1, km * 0.016))}" stroke-linecap="round"/>` : '';
      case 'ravine':
        return d ? `<path d="${d}" fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.1" stroke-dasharray="5 3"/>` : '';
      case 'wood': {
        const out: string[] = [];
        if (line.length > 2) out.push(`<path d="${d}Z" fill="${WOOD}" fill-opacity=".22" stroke="${WOOD}" stroke-opacity=".5"/>`);
        const c = at ?? line[0];
        if (!c) return out.join('');
        let seed = 7;
        const rnd = (): number => (seed = (seed * 16807) % 2147483647) / 2147483647;
        for (let i = 0; i < 40; i++) {
          const a = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * km * 0.5;
          out.push(`<circle cx="${f1(c[0] + Math.cos(a) * r)}" cy="${f1(c[1] + Math.sin(a) * r * 0.7)}" r="${f1(Math.max(1.6, km * 0.032))}" fill="${WOOD}" fill-opacity=".55"/>`);
        }
        return out.join('');
      }
      case 'height': {
        if (!at) return '';
        const t: string[] = [];
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2, r0 = Math.max(6, km * 0.12), r1 = Math.max(10, km * 0.2);
          t.push(`M${f1(at[0] + Math.cos(a) * r0)} ${f1(at[1] + Math.sin(a) * r0 * 0.75)}L${f1(at[0] + Math.cos(a) * r1)} ${f1(at[1] + Math.sin(a) * r1 * 0.75)}`);
        }
        return `<path d="${t.join('')}" stroke="${INK}" stroke-opacity=".45" stroke-width="1"/>`;
      }
      case 'village': case 'town': {
        /* a town drawn by its outline is its wall (Smolensk, 1595–1602): a dark rampart line with the teeth of its crenellation */
        if (f.kind === 'town' && line.length >= 3) {
          const wd = Math.max(2.2, km * 0.022);
          return `<path d="${d}" fill="${INK}" fill-opacity=".06" stroke="${INK}" stroke-width="${f1(wd * 1.7)}" stroke-linejoin="round"/>`
            + `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${f1(wd * 0.6)}" stroke-dasharray="${f1(wd * 0.9)} ${f1(wd * 0.9)}" stroke-linejoin="round"/>`;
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
