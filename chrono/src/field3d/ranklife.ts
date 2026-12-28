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

export class RankLife {
  private memory: Memory;
  private readonly box = document.createElement('div'); private readonly lines: HTMLParagraphElement[] = [];
  private readonly choice = document.createElement('div'); private readonly tag = document.createElement('button');
  private choiceKey = ''; private tagFor = ''; private looked = 0;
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
  /** where a point of the ground is on the picture: its pixel, or the edge it lies beyond. A point counts as on the picture by the rule the field's
   *  own said words are written by (view.ts: before the eye, and no farther than 40 px beyond either side), so that a line is written once. */
  private where(x: number, y: number, z: number): { on: true; x: number; y: number } | { on: false; side: 'left' | 'right' | 'behind' } {
    const cam = this.o.camera, w = this.o.host.clientWidth, h = this.o.host.clientHeight;
    this.v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
    const cx = this.v.x, cz = this.v.z;
    this.v.set(x, y, z).project(cam);
    const px = (this.v.x * 0.5 + 0.5) * w;
    if (this.v.z <= 1 && this.v.z >= -1 && px >= -40 && px <= w + 40) return { on: true, x: px, y: (-this.v.y * 0.5 + 0.5) * h };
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
        this.looked = this.v.dot(this.fwd) > Math.cos((r.sight.within * Math.PI) / 180) ? this.looked + dt : 0;
        if (this.looked > 0.5) this.keep(sees(r, this.memory));
      }
    }
    const now = r && t >= 0 ? nowOf(r, this.memory, t) : { lines: [], choice: null };
    /* what is written: the lines that are his doing, by the speaker's head or at the edge; and the scene's own lines said out of his sight */
    const out: { text: string; who: string; at: ReturnType<RankLife['where']> }[] = [];
    for (const l of now.lines) { const p = by.get(l.who); if (p) out.push({ text: l.text, who: l.who, at: this.where(p.x, p.y + p.tall + 0.36, p.z) }); }
    /* (the scene's own lines that the field writes by the speaker's head: his own men's among them are named by the tag too) */
    const seen: { text: string; who: string }[] = [];
    for (const s of this.o.said()) {
      const at = this.where(s.x, s.y, s.z);
      if (at.on) { if (this.o.mine.has(s.who)) seen.push(s); continue; }
      if (Math.hypot(s.x - eye.x, s.z - eye.z) <= EARSHOT) out.push({ text: s.text, who: s.who, at });
    }
    const w = this.o.host.clientWidth, h = this.o.host.clientHeight;
    this.lines.forEach((p, i) => {
      const l = out[i];
      p.hidden = !l;
      if (!l) return;
      if (p.textContent !== l.text) p.textContent = l.text;
      p.dataset.side = l.at.on ? 'on' : l.at.side;
      /* by the head (kept inside the picture) — or at the edge it comes from, one under another */
      p.style.right = '';
      if (l.at.on) { p.style.left = `${Math.round(Math.min(w - 200, Math.max(200, l.at.x)))}px`; p.style.top = `${Math.round(Math.min(h * 0.55, Math.max(96, l.at.y)))}px`; }
      else if (l.at.side === 'right') { p.style.left = 'auto'; p.style.right = '28px'; p.style.top = `${Math.round(h * 0.4 + 40 * i)}px`; }
      else { p.style.left = l.at.side === 'left' ? '28px' : `${Math.round(w / 2)}px`; p.style.top = l.at.side === 'behind' ? `${Math.round(h - 190 - 40 * i)}px` : `${Math.round(h * 0.4 + 40 * i)}px`; }
    });
    /* his turn */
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
      const p = by.get(c.who), at = p ? this.where(p.x, p.y + p.tall * 0.72, p.z) : null;
      this.choice.dataset.side = at && at.on ? 'on' : at ? at.side : 'right';
      if (at && at.on) { this.choice.style.left = `${Math.round(Math.min(w - 330, Math.max(24, at.x + 70)))}px`; this.choice.style.top = `${Math.round(Math.min(h - 220, Math.max(110, at.y)))}px`; }
      else { const side = at && !at.on ? at.side : 'right'; this.choice.style.left = side === 'left' ? '28px' : `${w - 348}px`; this.choice.style.top = `${Math.round(h * 0.5)}px`; }
    }
    /* whose words these are, one touch from the source: the first line on the screen names it */
    const words = [...out.filter((l) => this.o.mine.has(l.who)), ...seen.slice(0, 2)], novel = words.find((l) => this.o.life.novel.includes(l.text)), ours = words.find((l) => !this.o.life.novel.includes(l.text));
    const shown = novel ?? ours ?? (c ? { text: '', who: c.who } : null);
    this.tag.hidden = !shown;
    if (shown) {
      /* composed, the novel's, or both on the screen at once: the touch goes to the novel's line when there is one */
      const label = `${novel && ours ? `${this.o.life.composed}; ${this.o.life.quoted}` : novel ? this.o.life.quoted : this.o.life.composed} · источник`;
      if (this.tag.textContent !== label) this.tag.textContent = label;
      this.tagFor = shown.who;
    }
  }
  /** his choice by its place in the list (a key, a test) */
  pick(i: number): void { (this.choice.children[i] as HTMLButtonElement | undefined)?.click(); }
  dispose(): void { this.box.remove(); }
}
