/* globe/pins.ts — the regions of the synchrony grid, marked on the globe.

   A pin stands where a region is in this chapter (an army moves, a capital does not) and says how many voices the grid holds
   from there. A touch opens the reading room at that region. Pins are the only things on the globe that answer a touch; like the
   names, they are set anew for every frame and remember nothing. */
import * as THREE from 'three';
import { llToVec } from '../core/math';
import { scenePlace, type Box } from './labels';

export interface PinSpec { id: string; name: string; count: number; lat: number; lng: number;
  /** a stop of the time machine (a 1:1 scene): its year in place of the count, a diamond in place of the dot */
  badge?: string;
  /** 'story': a picture of «Рассказ дня» (its number for a badge); 'path': where a real link of the story came from (C-32) */
  kind?: 'time' | 'story' | 'path' }

interface Pin { spec: PinSpec; el: HTMLButtonElement; v: THREE.Vector3; w: number; h: number; shown: boolean; lift: number }
/** A-32: doors of the time machine that stand close on the screen gather under one flag with their count («5 мест 1:1»); a touch
 *  opens the flag into the list of its doors, each a door as before, so every place is still there */
interface Group { key: string; el: HTMLButtonElement; count: HTMLElement; shown: boolean; w: number; h: number }
/** how close two doors' points may stand on the screen before they share a flag */
const NEAR = { x: 120, y: 70 } as const;

export class Pins {
  private pins: Pin[] = [];
  private readonly p = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private key = '';
  private readonly groups = new Map<string, Group>();
  /** the group whose list is open, by its key */
  private open = '';
  /** the pin the room or the story stands at: it is placed first, so that no other name hides it (C-32) */
  private active: string | null = null;

  constructor(private readonly root: HTMLElement, private readonly pick: (regionId: string) => void, private readonly redraw: () => void = () => {}) {}

  /** The regions that speak in this chapter. Rebuilt only when the list changes. */
  set(specs: PinSpec[], active: string | null): void {
    const key = specs.map((s) => `${s.id}:${s.badge ?? s.count}:${s.lat.toFixed(3)}:${s.lng.toFixed(3)}`).join('|');
    if (key !== this.key) {
      this.key = key;
      for (const pin of this.pins) pin.el.remove();
      for (const g of this.groups.values()) g.el.remove();
      this.groups.clear(); this.open = '';
      this.pins = specs.map((spec) => {
        const el = document.createElement('button');
        el.type = 'button'; el.className = spec.kind === 'time' ? 'cg-pin cg-pin-time' : spec.kind ? `cg-pin cg-pin-${spec.kind}` : 'cg-pin';
        if (spec.kind === 'time' && spec.badge) el.setAttribute?.('data-year', spec.badge);   /* A-37: the descent dims doors of other years */
        el.setAttribute('aria-label', spec.kind === 'time' ? `Машина времени: ${spec.name}, ${spec.badge}` : spec.kind === 'story' ? `Рассказ дня, ${spec.badge}: ${spec.name}`
          : spec.kind === 'path' ? spec.name : `${spec.name}: в это же время, записей — ${spec.count}`);
        const name = document.createElement('span'); name.textContent = spec.name;
        const count = document.createElement('b'); count.textContent = spec.badge ?? (spec.kind === 'path' ? '' : String(spec.count));
        el.append(document.createElement('i'), name, count);
        el.addEventListener('click', (e) => { e.stopPropagation(); this.pick(spec.id); });
        el.addEventListener('pointerdown', (e) => e.stopPropagation());
        const u = llToVec(spec.lat, spec.lng);
        return { spec, el, v: new THREE.Vector3(u[0], u[1], u[2]).multiplyScalar(1.002), w: 0, h: 0, shown: false, lift: -1 };
      });
      /* all in, then all measured: one layout of the page for the whole set, not one for each pin as it went in (D-43) */
      this.root.append(...this.pins.map((p) => p.el));
      for (const pin of this.pins) { const r = pin.el.getBoundingClientRect(); pin.w = r.width; pin.h = r.height; }
    }
    this.active = active;
    for (const pin of this.pins) pin.el.classList.toggle('cg-pin-active', pin.spec.id === active);
  }

  /** Places the pins for this frame and says what room they take, so that no name is set under one. */
  update(camera: THREE.PerspectiveCamera, width: number, height: number, opacity: number, keep: Box[]): Box[] {
    const taken: Box[] = [];
    /* the scene's own place has its room before any flag (globe/figures.ts); a door of the time machine far from the film's year
       (more than five years) is quiet: placed last, never stacked, a smaller flag */
    const here = scenePlace.box;
    const year = scenePlace.year;
    const far = (p: Pin): boolean => p.spec.kind === 'time' && Number.isFinite(year) && Math.abs(Number.parseInt(p.spec.badge ?? '', 10) - year) > 5;
    /* a door of the film's own years first (it is the way into the scene's place at 1:1), then the regions, then the far doors */
    const rank = (p: Pin): number => (p.spec.id === this.active ? -1 : p.spec.kind !== 'time' ? 1 : far(p) ? 2 : 0);
    const order = [...this.pins].sort((a, b) => rank(a) - rank(b));
    /* A-32: where on the screen each door's point is; doors whose points stand close gather (three or more) */
    const at = new Map<Pin, [number, number]>();
    for (const pin of order) {
      this.toCam.copy(camera.position).sub(pin.v).normalize();
      if (opacity <= 0.02 || this.toCam.dot(this.p.copy(pin.v).normalize()) <= 0.12) continue;
      this.p.copy(pin.v).project(camera);
      const x = (this.p.x + 1) / 2 * width, y = (1 - this.p.y) / 2 * height;
      if (this.p.z < 1 && x > 8 && x < width - 8 && y > 8 && y < height - 8) at.set(pin, [x, y]);
    }
    const bunches: Pin[][] = [];
    for (const pin of order) {
      const q = at.get(pin);
      if (!q || pin.spec.kind !== 'time' || far(pin)) continue;
      const b = bunches.find((g) => { const [x, y] = at.get(g[0]!)!; return Math.abs(x - q[0]) < NEAR.x && Math.abs(y - q[1]) < NEAR.y; });
      if (b) b.push(pin); else bunches.push([pin]);
    }
    const inGroup = new Map<Pin, string>(), used = new Set<string>();
    for (const b of bunches) {
      if (b.length < 3) continue;
      const key = b.map((p) => p.spec.id).sort().join('|');
      used.add(key);
      for (const p of b) inGroup.set(p, key);
      const g = this.group(key, b.length);
      const [x0, y0] = at.get(b[0]!)!;
      const cx = Math.min(width - 4 - g.w / 2, Math.max(4 + g.w / 2, x0));
      const box: Box = { x: cx - g.w / 2, y: y0 - g.h - 14, w: g.w, h: g.h + 6 };
      const hits = (k: Box): boolean => box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
      const show = !keep.some(hits);
      if (show) {
        taken.push(box);
        g.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${y0.toFixed(1)}px, 0)`;
        g.el.style.setProperty('--staff', `${(g.w / 2 + x0 - cx).toFixed(1)}px`);
      }
      g.el.style.opacity = show ? opacity.toFixed(3) : '0';
      g.el.setAttribute('aria-expanded', String(this.open === key));
      if (show !== g.shown) { g.shown = show; g.el.classList.toggle('cg-pin-on', show); }
      /* the open flag's doors hang under it in a column, each its own door */
      /* the column hangs down from the flag, or stands up over it where it would reach the line of time */
      const step = (b[0]!.h || 24) + 6;
      /* the column goes the way where it covers least: never the page's panels, and as few other flags as can be */
      const cost = (top: number, bot: number): number => {
        const over = (k: Box): boolean => cx + 70 > k.x && cx - 70 < k.x + k.w && bot > k.y && top < k.y + k.h;
        let c = keep.filter(over).length * 100;
        for (const [q, [qx, qy]] of at) if (!b.includes(q) && over({ x: qx - q.w / 2, y: qy - q.h - 14, w: q.w, h: q.h + 6 })) c++;
        return c;
      };
      const down = cost(y0, y0 + 12 + b.length * step) <= cost(box.y - b.length * step - 16, box.y);
      if (show && this.open === key) b.forEach((p, i) => {
        const y = down ? y0 + 12 + (i + 1) * step : box.y - 2 - i * step;
        p.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        p.el.style.setProperty('--lift', '0px'); p.lift = 0;
        p.el.classList.add('cg-pin-listed'); p.el.classList.remove('cg-pin-quiet');
        taken.push({ x: cx - p.w / 2, y: y - p.h - 14, w: p.w, h: p.h + 6 });
        p.el.style.opacity = opacity.toFixed(3);
        if (!p.shown) { p.shown = true; p.el.classList.add('cg-pin-on'); }
      });
    }
    for (const [k, g] of this.groups) if (!used.has(k) && g.shown) { g.shown = false; g.el.classList.remove('cg-pin-on'); g.el.style.opacity = '0'; }
    if (this.open && !used.has(this.open)) this.open = '';
    for (const pin of order) {
      if (inGroup.has(pin)) {
        if (this.open !== inGroup.get(pin)) { pin.el.classList.remove('cg-pin-listed'); pin.el.style.opacity = '0'; if (pin.shown) { pin.shown = false; pin.el.classList.remove('cg-pin-on'); } }
        continue;
      }
      pin.el.classList.remove('cg-pin-listed');
      const quiet = far(pin);
      pin.el.classList.toggle('cg-pin-quiet', quiet);
      this.toCam.copy(camera.position).sub(pin.v).normalize();
      let show = opacity > 0.02 && this.toCam.dot(this.p.copy(pin.v).normalize()) > 0.12;
      let x = 0, y = 0;
      if (show) {
        this.p.copy(pin.v).project(camera);
        x = (this.p.x + 1) / 2 * width; y = (1 - this.p.y) / 2 * height;
        show = this.p.z < 1 && x > 8 && x < width - 8 && y > 8 && y < height - 8;
      }
      if (show) {
        /* the flag stands above its point; two regions that stand close on a far view stack their flags, the later one higher,
           each on a longer staff; a pin under the titles would be a pin no finger can find */
        /* a flag near the screen's edge stays whole on the screen: it slides inward and its staff still meets the point */
        const half = pin.w / 2, cx = Math.min(width - 4 - half, Math.max(4 + half, x));
        const box: Box = { x: cx - half, y: y - pin.h - 14, w: pin.w, h: pin.h + 6 };
        const hits = (k: Box): boolean => box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
        let lift = 0;
        /* the active pin (the room's region, the story's picture on the screen) may climb higher and stand over the scene's own
           name: it is the one the viewer was sent to (C-32) */
        const lead = pin.spec.id === this.active;
        const most = lead ? 4 : quiet ? 0 : 2;
        const blocked = (): boolean => taken.some(hits) || (!lead && !!here && hits(here));
        while (lift < most && blocked()) { lift++; box.y -= pin.h + 5; }
        if (blocked() || keep.some(hits)) show = false;
        else {
          taken.push(box);
          pin.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          pin.el.style.setProperty('--staff', `${(half + x - cx).toFixed(1)}px`);
          /* a flag lifted over another stands behind it: the lower flag covers the higher one's staff (board A-15) */
          if (lift !== pin.lift) { pin.lift = lift; pin.el.style.setProperty('--lift', `${(lift * (pin.h + 5)).toFixed(0)}px`); pin.el.style.zIndex = String(3 - lift); }
        }
      }
      pin.el.style.opacity = show ? opacity.toFixed(3) : '0';
      if (show !== pin.shown) { pin.shown = show; pin.el.classList.toggle('cg-pin-on', show); }
    }
    return taken;
  }

  /** the flag of a group of doors, made once for its key */
  private group(key: string, n: number): Group {
    let g = this.groups.get(key);
    if (!g) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'cg-pin cg-pin-time cg-pin-group';
      const name = document.createElement('span'), count = document.createElement('b');
      el.append(document.createElement('i'), name, count);
      el.addEventListener('click', (e) => { e.stopPropagation(); this.open = this.open === key ? '' : key; this.redraw(); });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.root.append(el);
      g = { key, el, count, shown: false, w: 0, h: 0 };
      this.groups.set(key, g);
    }
    const label = `${n} ${n % 10 === 1 && n % 100 !== 11 ? 'место' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'места' : 'мест'} 1:1`;
    const span = g.el.querySelector('span')!;
    if (span.textContent !== label) { span.textContent = label; g.count.textContent = '▾'; g.el.setAttribute('aria-label', `Машина времени: ${label} рядом — открыть список`); g.w = 0; }
    if (!g.w) { const r = g.el.getBoundingClientRect(); g.w = r.width || 22 + label.length * 7.4; g.h = r.height || 24; }
    return g;
  }

  measure(): void {
    for (const pin of this.pins) { const r = pin.el.getBoundingClientRect(); if (r.width) { pin.w = r.width; pin.h = r.height; } }
    for (const g of this.groups.values()) { const r = g.el.getBoundingClientRect(); if (r.width) { g.w = r.width; g.h = r.height; } }
  }
  dispose(): void { for (const pin of this.pins) pin.el.remove(); this.pins = []; for (const g of this.groups.values()) g.el.remove(); this.groups.clear(); }
}
