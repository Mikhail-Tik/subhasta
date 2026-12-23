/* globe/pins.ts — the regions of the synchrony grid, marked on the globe.

   A pin stands where a region is in this chapter (an army moves, a capital does not) and says how many voices the grid holds
   from there. A touch opens the reading room at that region. Pins are the only things on the globe that answer a touch; like the
   names, they are set anew for every frame and remember nothing. */
import * as THREE from 'three';
import { llToVec } from '../core/math';
import { scenePlace, type Box } from './labels';

export interface PinSpec { id: string; name: string; count: number; lat: number; lng: number;
  /** a stop of the time machine (a 1:1 scene): its year in place of the count, a diamond in place of the dot */
  badge?: string; kind?: 'time' }

interface Pin { spec: PinSpec; el: HTMLButtonElement; v: THREE.Vector3; w: number; h: number; shown: boolean; lift: number }

export class Pins {
  private pins: Pin[] = [];
  private readonly p = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private key = '';

  constructor(private readonly root: HTMLElement, private readonly pick: (regionId: string) => void) {}

  /** The regions that speak in this chapter. Rebuilt only when the list changes. */
  set(specs: PinSpec[], active: string | null): void {
    const key = specs.map((s) => `${s.id}:${s.badge ?? s.count}:${s.lat.toFixed(3)}:${s.lng.toFixed(3)}`).join('|');
    if (key !== this.key) {
      this.key = key;
      for (const pin of this.pins) pin.el.remove();
      this.pins = specs.map((spec) => {
        const el = document.createElement('button');
        el.type = 'button'; el.className = spec.kind === 'time' ? 'cg-pin cg-pin-time' : 'cg-pin';
        el.setAttribute('aria-label', spec.kind === 'time' ? `Машина времени: ${spec.name}, ${spec.badge}` : `${spec.name}: в это же время, записей — ${spec.count}`);
        const name = document.createElement('span'); name.textContent = spec.name;
        const count = document.createElement('b'); count.textContent = spec.badge ?? String(spec.count);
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
    const rank = (p: Pin): number => (p.spec.kind !== 'time' ? 1 : far(p) ? 2 : 0);
    const order = [...this.pins].sort((a, b) => rank(a) - rank(b));
    for (const pin of order) {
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
        const most = quiet ? 0 : 2;
        const blocked = (): boolean => taken.some(hits) || (!!here && hits(here));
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

  measure(): void { for (const pin of this.pins) { const r = pin.el.getBoundingClientRect(); if (r.width) { pin.w = r.width; pin.h = r.height; } } }
  dispose(): void { for (const pin of this.pins) pin.el.remove(); this.pins = []; }
}
