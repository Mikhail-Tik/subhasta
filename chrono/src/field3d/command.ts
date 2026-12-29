/* field3d/command.ts — BOARD F-44, a draft: the viewer commands as the count (data/stories/command-borodino-1812.ts; chrono/briefs/voroncov.md §2).

   The first order: hold the fire or give the volley. The battalion is a unit of the field's own crowd, set by the view each frame from `pose`; the
   order only sets the second of its volley, and the field's own drill does the rest (the muskets to the shoulder, the aim, the shot, the loading).
   The officers beside him are people of the 1:1 scenes: their story has three courses, and the order sets their clock to the course's first second.

   What is seen and heard is a function of the field's second, of the order and of the second it was given at; moving the clock back before the
   order takes the order back. Nothing aims at his own: there is no such order. */
import type { UnitPose } from './crowd';
import { RankSound, type Battery, type SoundEvent } from './ranksound';
import type { Emission } from './smoke';
import type * as THREE from 'three';

type Data = typeof import('../data/stories/command-borodino-1812');
export type Order = 'volley' | 'hold';
export interface CommandHost {
  layer: HTMLElement;
  /** the count's place on the field */
  at: { x: number; z: number };
  /** before the battalion's front (so wide, as far ahead as its fire is reckoned to tell): how far ahead the nearest of the enemy is, m (null: none),
   *  and how many of his own stand there */
  front(): { foe: number | null; own: number };
  /** so many of the enemy's nearest before the front fall (falls the day was to have anyway, brought forward); how many did */
  fell(n: number): number;
  heightAt(x: number, z: number): number;
  smoke(list: (Omit<Emission, 't'> & { after?: number })[]): void;
  /** sets the officers' clock to a second of their story */
  course(clock: number): void;
}
/** what he hears there besides the order's own sounds */
export interface CommandHeard { eye: THREE.Vector3; bearing: number; batteries: Battery[]; seedOf(row: number, man: number): number; walkers: { n: number; x: number; z: number }[]; audible: boolean }
const mk = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text = ''): HTMLElementTagNameMap[K] => { const el = document.createElement(tag); el.className = cls; if (text) el.textContent = text; return el; };
const own = (n: number, salt: number): number => { const x = Math.sin(n * 127.1 + salt * 311.7) * 43758.5453; return x - Math.floor(x); };
const sec1 = (s: number): string => s.toFixed(1).replace('.', ',');

/** Where the battalion stands: its left flank and its centre on the field, its front in files, its facing (radians clockwise from north). */
export function battalionOf(d: Pick<Data, 'BATTALION' | 'FRONT' | 'spot'>, at: { x: number; z: number }): { left: { x: number; z: number }; centre: { x: number; z: number }; files: number; width: number; yaw: number } {
  const B = d.BATTALION, files = Math.ceil(B.men / B.ranks), width = files * B.fileSpacing, l = d.spot(B.right, B.ahead), c = d.spot(B.right + width / 2, B.ahead);
  return { left: { x: at.x + l[0], z: at.z + l[1] }, centre: { x: at.x + c[0], z: at.z + c[1] }, files, width, yaw: (d.FRONT * Math.PI) / 180 };
}
/** The battalion's pose at the field's second: it stands at rest; an order for the volley sets the second its muskets are levelled at. */
export function poseOf(d: Pick<Data, 'BATTALION' | 'FRONT' | 'spot' | 'CHAIN'>, at: { x: number; z: number }, order: { kind: Order; at: number } | null, sec: number): UnitPose {
  const b = battalionOf(d, at);
  return { x: b.centre.x, z: b.centre.z, yaw: b.yaw, form: 'line', gait: 'fire', odometer: 0, alive: 1, volley: order?.kind === 'volley' ? order.at + d.CHAIN.present : sec + 1e5 };
}
/** The muskets of a volley as sounds: so many that the ear takes for all of them, along the front, each at its own instant. `fire`: the second of the first. */
export function volleySound(fire: number, front: { x: number; z: number }[], eye: { x: number; z: number }, bearing: number): SoundEvent[] {
  const yaw = (bearing * Math.PI) / 180, rx = Math.cos(yaw), rz = Math.sin(yaw), out: SoundEvent[] = [];
  for (let k = 0; k < 24; k++) {
    const p = front[Math.floor(own(k, 1) * front.length)]!, dx = p.x - eye.x, dz = p.z - eye.z, far = Math.hypot(dx, dz) || 1;
    out.push({ kind: 'musket', at: fire + 0.43 * own(k, 2), late: far / 340, far, pan: (dx * rx + dz * rz) / far, seed: k, level: 0.55 + 0.45 * own(k, 3) });
  }
  /* and the roll of the whole of it, once, from the middle of the front */
  const mid = front[Math.floor(front.length / 2)]!, mx = mid.x - eye.x, mz = mid.z - eye.z, far = Math.hypot(mx, mz) || 1;
  out.push({ kind: 'musket', at: fire + 0.04, late: far / 340, far, pan: (mx * rx + mz * rz) / far, seed: 1000, level: 2 });
  return out.sort((a, b) => a.at + a.late - (b.at + b.late));
}

/** What the order has come to: when the draft began, the order and its second, the second a volley was refused at (his own before the front), and
 *  how far the enemy was when the volley went and when the fire had been held a while. All of it follows from the field's second and what he chose. */
export interface Orders { from: number; order: { kind: Order; at: number } | null; refused: number; farAtFire: number | null; farHeld: number | null }
export const ordersFrom = (sec: number): Orders => ({ from: sec, order: null, refused: -1e9, farAtFire: null, farHeld: null });
/** He gives an order at the field's second `sec`, with so many of his own before the front. One volley to the draft: after it no word is asked; the
 *  fire held may still be followed by the volley. Nothing aims at his own: with any of them before the front the volley is not given. */
export function giveOrder(d: Pick<Data, 'ASKS'>, s: Orders, kind: Order, sec: number, own: number): 'given' | 'friends' | 'no' {
  if (sec - s.from < d.ASKS || s.order?.kind === 'volley' || s.order?.kind === kind) return 'no';
  if (kind === 'volley' && own > 0) { s.refused = sec; return 'friends'; }
  s.order = { kind, at: sec }; s.farAtFire = s.farHeld = null;
  return 'given';
}
/** which course the officers are on and the second of it, at the field's second */
export function courseAt(s: Orders, sec: number): { course: keyof Data['COURSE']; t: number } { return s.order && sec >= s.order.at ? { course: s.order.kind, t: sec - s.order.at } : { course: 'wait', t: sec - s.from }; }
/** The field's second has come to `sec`, the enemy's nearest before the front is `far` metres off: what has just happened (the clock moved back
 *  before the order takes the order back; the volley's second has come — so many fall), kept in `s`. */
export function reckon(d: Pick<Data, 'CHAIN' | 'fallsAt'>, s: Orders, sec: number, far: number | null): { back: boolean; fell: number } {
  let back = false, fell = 0;
  if (s.order && sec < s.order.at) { s.order = null; s.farAtFire = s.farHeld = null; back = true; }
  if (sec < s.refused) s.refused = -1e9;
  const o = s.order, since = o ? sec - o.at : -1;
  if (o?.kind === 'volley' && since >= d.CHAIN.fire && s.farAtFire === null) { s.farAtFire = far ?? 9999; if (far !== null) fell = d.fallsAt(far); }
  if (o?.kind === 'hold' && since >= 9 && s.farHeld === null) s.farHeld = far ?? 9999;
  return { back, fell };
}
/** What the screen shows at the field's second: how far the enemy is, what is said beside him, which words he may give, the order's way step by
 *  step (each with its second after the word, and whether it is reached), and the line at the screen's foot. */
export function screenAt(d: Pick<Data, 'ASKS' | 'CHAIN' | 'SAID' | 'FRIENDS' | 'LINES' | 'RUNS' | 'volleyLine'>, s: Orders, sec: number, far: number | null):
{ far: string; lines: { who: string; text: string; kind: string }[]; ask: Order[]; steps: { name: string; at: number; on: boolean }[]; foot: string } {
  const C = d.CHAIN, o = s.order, since = o ? sec - o.at : -1, run = sec - s.from, { course, t } = courseAt(s, sec), no = sec >= s.refused && sec < s.refused + d.FRIENDS.for;
  const lines = no ? [{ who: 'kombat', text: d.FRIENDS.text as string, kind: 'ours' }] : d.SAID.filter((q) => q.course === course && t >= q.t && t < q.t + q.for);
  const ask: Order[] = run < d.ASKS + 0.8 || o?.kind === 'volley' ? [] : o?.kind === 'hold' ? ['volley'] : ['volley', 'hold'];
  const way: [string, number][] = !o ? [] : o.kind === 'volley' ? [['слово графа', 0], ['батальонный', C.word], ['ружья к плечу', C.ready], ['кладьсь', C.present], ['пли', C.fire], ['заряжено', C.loaded]] : [['слово графа', 0], ['батальонный', C.word], ['батальон ждёт', C.word + 3.6]];
  /* the draft's last line waits for what a volley has to say: its distance, and the smoke after */
  const ends = o?.kind === 'volley' ? Math.max(d.RUNS, o.at - s.from + C.fire + 16) : d.RUNS;
  let foot = '';
  if (no) foot = d.LINES.friends;
  else if (run >= ends && run < ends + 12) foot = d.LINES.ends;
  else if (o?.kind === 'volley' && s.farAtFire !== null) foot = since < C.fire + 8.5 ? d.volleyLine(s.farAtFire) : since < C.fire + 16 ? d.LINES.smoke : '';
  else if (o?.kind === 'hold' && s.farHeld !== null) foot = since < 18 ? d.LINES.holds(s.farHeld) : '';
  else if (!o && run >= 0.8 && run < d.ASKS) foot = d.LINES.sees;
  return { far: far === null ? '' : `до неприятеля ${Math.round(far)} м`, lines, ask, steps: way.map(([name, at]) => ({ name, at, on: since >= at })), foot };
}

export class Command {
  private readonly s: Orders;
  private readonly root = mk('div', 'cg-g-cmd'); private readonly far = mk('p', 'cg-g-cmd-far'); private readonly said = mk('div', 'cg-g-cmd-said'); private readonly ask = mk('div', 'cg-g-cmd-ask');
  private readonly chain = mk('ol', 'cg-g-cmd-chain'); private readonly foot = mk('p', 'cg-g-cmd-foot'); private readonly sound = new RankSound(); private soundOn = false;
  private shown = { said: '', ask: '', chain: '', foot: '' }; private now = 0; private volleyDue: number | null = null;
  constructor(private readonly d: Data, private readonly h: CommandHost, sec: number) {
    this.s = ordersFrom(sec); this.now = sec;
    this.root.lang = 'ru';
    const src = mk('details', 'cg-g-cmd-src'); src.append(mk('summary', '', 'Источник и допущения'), ...d.BASIS.map((b) => mk('p', '', b)));
    this.root.append(this.far, this.said, this.ask, this.chain, this.foot, src);
    this.ask.addEventListener('click', (e) => { const k = (e.target as HTMLElement).closest<HTMLElement>('[data-order]')?.dataset.order; if (k === 'volley' || k === 'hold') this.give(k); });
    h.layer.append(this.root);
  }
  /** the field's second the draft began at; the order given and its second */
  get from(): number { return this.s.from; }
  get order(): Orders['order'] { return this.s.order; }
  /** He gives the order at the field's second `sec` (now, if none). */
  give(kind: Order, sec = this.now): boolean {
    if (giveOrder(this.d, this.s, kind, sec, kind === 'volley' ? this.h.front().own : 0) !== 'given') return false;
    if (kind === 'volley') {
      const b = battalionOf(this.d, this.h.at), fx = Math.sin(b.yaw), fz = -Math.cos(b.yaw);
      this.h.smoke([{ x: b.centre.x + fx * 1.5, y: this.h.heightAt(b.centre.x, b.centre.z) + 1.5, z: b.centre.z + fz * 1.5, yaw: b.yaw, width: b.width, count: 14, size: 4.5, life: 48, push: 2.5, after: this.d.CHAIN.fire }]);
      this.volleyDue = sec + this.d.CHAIN.fire;
    }
    return true;
  }
  pose(sec: number): UnitPose { return poseOf(this.d, this.h.at, this.s.order, sec); }

  update(sec: number, heard: CommandHeard): void {
    const d = this.d, far = this.h.front().foe;
    this.now = sec;
    const { back, fell } = reckon(d, this.s, sec, far);
    if (back) this.volleyDue = null;
    if (fell) this.h.fell(fell);
    /* the officers go by the field's second: the course they are on and the second of it */
    const c = courseAt(this.s, sec); this.h.course(d.COURSE[c.course] + c.t);
    const v = screenAt(d, this.s, sec, far);
    if (this.far.textContent !== v.far) this.far.textContent = v.far;
    const said = v.lines.map((q) => `${q.who}|${q.text}`).join('\n');
    if (said !== this.shown.said) { this.shown.said = said; this.said.replaceChildren(...v.lines.map((q) => { const p = mk('p', 'cg-g-cmd-line', q.text); p.dataset.who = q.who; p.dataset.kind = q.kind; return p; }), ...(v.lines.length ? [mk('p', 'cg-g-cmd-tag', 'слова — реконструкция')] : [])); }
    const ask = v.ask.join(',');
    if (ask !== this.shown.ask) { this.shown.ask = ask; this.ask.replaceChildren(...v.ask.map((k) => { const bt = mk('button', 'cg-g-cmd-word', k === 'volley' ? 'Залп' : 'Ждать'); bt.type = 'button'; bt.dataset.order = k; return bt; })); }
    const chain = v.steps.map((q) => `${q.name}:${q.on ? 1 : 0}`).join('|');
    if (chain !== this.shown.chain) { this.shown.chain = chain; this.chain.replaceChildren(...v.steps.map((q) => { const li = mk('li', q.on ? 'cg-on' : '', q.name); li.append(mk('span', '', q.at ? `+${sec1(q.at)} с` : '0')); return li; })); }
    if (v.foot !== this.shown.foot) { this.shown.foot = v.foot; if (v.foot) this.foot.textContent = v.foot; this.foot.classList.toggle('cg-on', !!v.foot); }
    /* what he hears: the field about him, and the volley when its second comes */
    if (heard.audible !== this.soundOn) { this.soundOn = heard.audible; this.sound.setOn(heard.audible); }
    if (this.volleyDue !== null && sec >= this.volleyDue - 0.5) {
      const b = battalionOf(d, this.h.at), n = 9, front = Array.from({ length: n }, (_, k) => { const a = (k + 0.5) / n * b.width; return { x: b.left.x + Math.cos(b.yaw) * a, z: b.left.z + Math.sin(b.yaw) * a }; });
      this.sound.also(volleySound(this.volleyDue, front, heard.eye, heard.bearing)); this.volleyDue = null;
    }
    this.sound.update(sec, { eye: heard.eye, bearing: heard.bearing, batteries: heard.batteries, seedOf: heard.seedOf, sec, walker: null, scene: { spots: [], walkers: heard.walkers, rolls: [] } });
  }
  /** the sounds reckoned so far, for a recording (kept only while asked for) */
  get heard(): RankSound { return this.sound; }
  dispose(): void { this.root.remove(); this.sound.dispose(); }
}
