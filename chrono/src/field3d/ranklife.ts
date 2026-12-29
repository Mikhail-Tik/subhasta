/* field3d/ranklife.ts — BOARD F-44, a private's day: what is said in the ranks as it reaches the viewer, and what he does with it.

   A man in close ranks does not see who speaks at his elbow: he hears him. There is no sound yet, so a line said beside or behind
   him — out of his sight — is written at the edge of the picture it comes from, and he may turn his head to it. The lines that
   depend on what he did (story/ranks/rumour.ts: a rumour passed on or kept, a question answered) are written by the head of the
   one who says them. His own turn is two or three lines of speech beside the man he would say them to — no panel, no test.

   He remembers what he has seen with his own eyes (looking at the one the rumour is about) and what came to him along the rank;
   the session keeps it. Under every line stands one touch to its source: whose words these are — composed, or a novel's.

   The reckoning is story/ranks/rumour.ts; here is the screen. Nothing is drawn when there is nothing to say. */
import * as THREE from 'three';
import { choose, decode, encode, hears, type Memory, nowOf, type Rumour, sees } from '../story/ranks/rumour';

export interface Heard { who: string; text: string; x: number; y: number; z: number }
export interface Stood { id: string; x: number; y: number; z: number; tall: number }
export interface RankLifeOptions {
  layer: HTMLElement; host: HTMLElement; camera: THREE.PerspectiveCamera;
  life: { rumour: Rumour | null; novel: readonly string[]; composed: string; quoted: string };
  /** the words said near by at this second (those of the scene's own script), and the people who stand near, with their heads */
  said(): Heard[]; near(): Stood[];
  /** the men of his own ranks (their words are composed or a novel's; another scene's people speak their sources' words) */
  mine: ReadonlySet<string>;
  /** the card of one of them: who he is, what his words rest on */
  open(id: string): void;
}
const KEY = 'cg-ranks';
/** how near (m) a line said out of sight is still heard */
export const EARSHOT = 2.6;

export interface Placed { anchor: 'head-left' | 'head-right' | 'over' | 'left' | 'right' | 'behind'; left: number; top: number }
/** Where a line stands for a head drawn at (x, y) with radius `r` on a picture `w` by `h`: beside it, on the side of the picture's middle — its near
 *  edge clear of the face; over the picture's top where the head fills it. `head-right`: the line's left edge is given (it runs to the right of the
 *  head); `head-left`: its right edge. Pure. */
export function beside(head: { x: number; y: number; r: number }, w: number, h: number): Placed {
  const gap = 20, room = 300, top = Math.min(h - 240, Math.max(78, head.y - head.r * 0.5));
  if (head.r > w * 0.24) return { anchor: 'over', left: Math.min(w - 230, Math.max(230, head.x)), top: 74 };
  const right = head.x + head.r + gap, left = head.x - head.r - gap;
  const toRight = head.x < w / 2 ? right + room <= w : left - room < 0;
  return toRight ? { anchor: 'head-right', left: Math.min(right, w - room), top } : { anchor: 'head-left', left: Math.max(left, room), top };
}

export class RankLife {
  private memory: Memory;
  private readonly box = document.createElement('div'); private readonly lines: HTMLParagraphElement[] = [];
  private readonly choice = document.createElement('div'); private readonly tag = document.createElement('button');
  private choiceKey = ''; private tagFor = ''; private tagOver = ''; private looked = 0;
  private readonly v = new THREE.Vector3(); private readonly fwd = new THREE.Vector3();
  private clock = -1;
  constructor(private readonly o: RankLifeOptions) {
    let kept: string | null = null;
    try { kept = sessionStorage.getItem(KEY); } catch { /* a page without storage: he remembers until it is closed */ }
    this.memory = decode(kept);
    this.box.className = 'cg-g-rank'; this.choice.className = 'cg-g-rank-choice'; this.choice.hidden = true;
    this.tag.type = 'button'; this.tag.className = 'cg-g-rank-tag'; this.tag.hidden = true;
    this.tag.addEventListener('click', () => { if (this.tagFor) this.o.open(this.tagFor); });
    for (let i = 0; i < 4; i++) { const p = document.createElement('p'); p.className = 'cg-g-rank-line'; p.hidden = true; p.lang = 'ru'; this.lines.push(p); this.box.append(p); }
    this.box.append(this.choice, this.tag);
    o.layer.append(this.box);
  }
  get remembers(): Memory { return this.memory; }
  private keep(m: Memory | null): void {
    if (!m || m === this.memory) return;
    this.memory = m;
    try { sessionStorage.setItem(KEY, encode(m)); } catch { /* as above */ }
  }
  /** where a head is on the picture: its pixel and how wide it is drawn there, or the edge it lies beyond */
  private where(x: number, y: number, z: number): { on: true; x: number; y: number; r: number } | { on: false; side: 'left' | 'right' | 'behind' } {
    const cam = this.o.camera, w = this.o.host.clientWidth, h = this.o.host.clientHeight;
    this.v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
    const cx = this.v.x, cz = this.v.z;
    this.v.set(x, y, z).project(cam);
    const px = (this.v.x * 0.5 + 0.5) * w, py = (-this.v.y * 0.5 + 0.5) * h;
    if (cz < -0.12 && this.v.z <= 1 && px >= 0 && px <= w && py > -h * 0.25 && py < h) {
      /* a head is a quarter of a metre across: so many pixels at that depth */
      const r = (0.125 / -cz) * (h / 2) / Math.tan((cam.fov * Math.PI) / 360);
      return { on: true, x: px, y: py, r };
    }
    return { on: false, side: cz > 0 && Math.abs(cx) < Math.abs(cz) * 0.45 ? 'behind' : cx < 0 ? 'left' : 'right' };
  }
  private last = 0;
  /** `t`: the seconds of the men about him (−1: they are not there yet). */
  update(t: number): void {
    const stamp = performance.now(), dt = Math.min(0.1, Math.max(0, (stamp - this.last) / 1000)); this.last = stamp;
    this.clock = t;
    const r = this.o.life.rumour, cam = this.o.camera, eye = cam.position, near = this.o.near(), by = new Map(near.map((n) => [n.id, n]));
    if (r && t >= 0) {
      this.keep(hears(r, this.memory, t));
      /* he has seen the thing when he has looked straight at the one it is about for half a second */
      const whom = by.get(r.sight.who);
      if (whom && !this.memory.seen.includes(r.fact)) {
        cam.getWorldDirection(this.fwd);
        this.v.set(whom.x - eye.x, whom.y + whom.tall * 0.8 - eye.y, whom.z - eye.z).normalize();
        const within = r.sight.near && Math.hypot(whom.x - eye.x, whom.z - eye.z) < r.sight.near.reach ? r.sight.near.within : r.sight.within;
        this.looked = this.v.dot(this.fwd) > Math.cos((within * Math.PI) / 180) ? this.looked + dt : 0;
        if (this.looked > 0.5) this.keep(sees(r, this.memory));
      }
    }
    const now = r && t >= 0 ? nowOf(r, this.memory, t) : { lines: [], choice: null };
    const w = this.o.host.clientWidth, h = this.o.host.clientHeight;
    /* what is written: every line of his own men — the scene's and those that are his doing — beside the speaker's head, never over the face; a
       line said out of his sight, within earshot, at the edge it comes from. (Another scene's people keep the field's own writing.) */
    const out: { text: string; who: string; at: Placed }[] = [];
    const lay = (text: string, who: string, x: number, y: number, z: number, tall: number): void => {
      const at = this.where(x, y + tall - 0.11, z);
      if (at.on) out.push({ text, who, at: beside({ x: at.x, y: at.y, r: at.r }, w, h) });
      else if (Math.hypot(x - eye.x, z - eye.z) <= EARSHOT || now.lines.some((l) => l.who === who)) out.push({ text, who, at: { anchor: at.side, left: 0, top: 0 } });
    };
    for (const l of now.lines) { const p = by.get(l.who); if (p) lay(l.text, l.who, p.x, p.y, p.z, p.tall); }
    for (const s of this.o.said()) if (this.o.mine.has(s.who)) { const p = by.get(s.who); if (p) lay(s.text, s.who, p.x, p.y, p.z, p.tall); }
    /* no two on one another */
    out.forEach((l, i) => { for (const m of out.slice(0, i)) if (l.at.anchor === m.at.anchor && Math.abs(l.at.top - m.at.top) < 52 && Math.abs(l.at.left - m.at.left) < 300) l.at.top = m.at.top + 56; });
    let edge = 0;
    this.lines.forEach((p, i) => {
      const l = out[i];
      p.hidden = !l;
      if (!l) return;
      if (p.textContent !== l.text) p.textContent = l.text;
      p.dataset.side = l.at.anchor; p.style.right = '';
      const a = l.at.anchor;
      if (a === 'right') { p.style.left = 'auto'; p.style.right = '28px'; p.style.top = `${Math.round(h * 0.4 + 52 * edge++)}px`; }
      else if (a === 'left' || a === 'behind') { p.style.left = a === 'left' ? '28px' : `${Math.round(w / 2)}px`; p.style.top = a === 'behind' ? `${Math.round(h - 200 - 52 * edge++)}px` : `${Math.round(h * 0.4 + 52 * edge++)}px`; }
      else { p.style.left = `${Math.round(l.at.left)}px`; p.style.top = `${Math.round(l.at.top)}px`; }
    });
    /* his turn: lines of speech under the words of the one he would say them to */
    const c = now.choice, key = c ? `${c.kind}:${c.options.map((o) => o.id).join('|')}` : '';
    if (key !== this.choiceKey) {
      this.choiceKey = key; this.choice.hidden = !c;
      this.choice.replaceChildren(...(c ? c.options.map((o) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'cg-g-rank-say'; b.textContent = o.label;
        b.addEventListener('click', () => { if (this.o.life.rumour) this.keep(choose(this.o.life.rumour, this.memory, this.clock, o.id)); });
        return b;
      }) : []));
    }
    if (c) {
      const p = by.get(c.who), at = p ? this.where(p.x, p.y + p.tall - 0.11, p.z) : null;
      if (at && at.on) {
        const b = beside({ x: at.x, y: at.y, r: at.r }, w, h), said = out.some((l) => l.who === c.who);
        this.choice.dataset.side = b.anchor;
        this.choice.style.left = `${Math.round(b.left)}px`; this.choice.style.top = `${Math.round(b.top + (said ? 58 : 0))}px`;
      } else { const side = at && !at.on && at.side === 'left' ? 'left' : 'right'; this.choice.dataset.side = side; this.choice.style.left = side === 'left' ? '28px' : `${w - 28}px`; this.choice.style.top = `${Math.round(h * 0.5 + 52 * edge)}px`; }
    }
    /* whose words these are, one touch from the source: the first line on the screen names it */
    const words = out.filter((l) => this.o.mine.has(l.who)), novel = words.find((l) => this.o.life.novel.includes(l.text)), ours = words.find((l) => !this.o.life.novel.includes(l.text));
    const shown = novel ?? ours ?? (c ? { text: '', who: c.who } : null);
    this.tag.hidden = !shown;
    if (shown) {
      /* composed, the novel's, or both on the screen at once: the touch goes to the novel's line when there is one */
      const label = `${novel && ours ? `${this.o.life.composed}; ${this.o.life.quoted}` : novel ? this.o.life.quoted : this.o.life.composed} · источник`;
      if (this.tag.textContent !== label) this.tag.textContent = label;
      this.tagFor = shown.who;
      /* over what the scene's caption says at the foot of the screen, however many lines that takes; measured when the caption changes */
      const tale = this.o.host.querySelector<HTMLElement>('.cg-g-tale.cg-on'), key = tale ? `${tale.textContent}|${w}|${h}` : '';
      if (key !== this.tagOver) {
        this.tagOver = key;
        this.tag.style.bottom = tale ? `${Math.round(this.o.host.getBoundingClientRect().bottom - tale.getBoundingClientRect().top + 6)}px` : '';
      }
    }
  }
  /** his choice by its place in the list (a key, a test) */
  pick(i: number): void { (this.choice.children[i] as HTMLButtonElement | undefined)?.click(); }
  /** his own men's words are written here, not by the field's own hand */
  owns(who: string): boolean { return this.o.mine.has(who); }
  dispose(): void { this.box.remove(); }
}
