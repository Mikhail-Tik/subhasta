/* globe/spots.ts — the places the cartridge has something for, marked on the globe while the viewer flies free.

   The place of each chapter of the film, and each battle the sources let the plan draw by the hour: a small gold mark that
   answers a touch. The page opens its card there (what there is: the ground at 1:1, the plan by the hour, the moment's documents,
   the chapter) and the camera flies to it. A battle close to its chapter's place is one spot with it. Like the names, the marks
   are set anew for every frame and remember nothing; nothing is listed that the cartridge does not hold. */
import * as THREE from 'three';
import type { EraIndex } from '../core/era';
import { distanceKm, llToVec } from '../core/math';
import type { Box } from './labels';

export interface Spot {
  id: string;
  /** the mark's name: the chapter's title, or the battle's */
  name: string;
  lat: number; lng: number;
  battleId?: string;
  chapter?: number;
}

/** The spots of a cartridge: every chapter's place, with the battle of that chapter fought there; every other battle on its own. */
export function spotsOf(ix: EraIndex): Spot[] {
  const out: Spot[] = [], used = new Set<string>();
  ix.chapters.forEach((c, i) => {
    const at = { lat: c.place.coord.lat, lng: c.place.coord.lng };
    const b = [...ix.fields.values()].filter((x) => !used.has(x.id) && x.chapterId === c.id && distanceKm(at, x.centre) < 25)
      .sort((x, y) => distanceKm(at, x.centre) - distanceKm(at, y.centre))[0];
    if (b) used.add(b.id);
    out.push({ id: `c-${c.id}`, name: c.title, lat: b ? b.centre.lat : at.lat, lng: b ? b.centre.lng : at.lng, chapter: i, ...(b ? { battleId: b.id } : {}) });
  });
  for (const b of ix.fields.values()) if (!used.has(b.id)) out.push({ id: `b-${b.id}`, name: b.name, lat: b.centre.lat, lng: b.centre.lng, battleId: b.id });
  return out;
}

interface Mark { spot: Spot; el: HTMLButtonElement; v: THREE.Vector3; w: number; h: number; shown: boolean; x: number; y: number }

export class Spots {
  private readonly marks: Mark[];
  private readonly p = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  /** the spot whose card is open: its mark stays pressed */
  active: string | null = null;

  constructor(root: HTMLElement, spots: Spot[], pick: (s: Spot) => void) {
    this.marks = spots.map((spot) => {
      const el = document.createElement('button');
      el.type = 'button'; el.className = 'cg-spot';
      /* A-37: the descent dims what is not of its year (a chapter's index, a battle's id): the marks stay, a step back */
      if (spot.chapter !== undefined) el.dataset.chapter = String(spot.chapter);
      if (spot.battleId) el.dataset.battle = spot.battleId;
      el.setAttribute('aria-label', `${spot.name}: что здесь есть`);
      const name = document.createElement('span'); name.textContent = spot.name;
      el.append(document.createElement('i'), name);
      el.addEventListener('click', (e) => { e.stopPropagation(); pick(spot); });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      root.append(el);
      const u = llToVec(spot.lat, spot.lng);
      return { spot, el, v: new THREE.Vector3(u[0], u[1], u[2]).multiplyScalar(1.001), w: 0, h: 0, shown: false, x: 0, y: 0 };
    });
  }

  get list(): readonly Spot[] { return this.marks.map((m) => m.spot); }

  /** Places the marks for this frame (only while the viewer flies free) and says what room they take. */
  update(camera: THREE.PerspectiveCamera, width: number, height: number, on: boolean, keep: Box[] = []): Box[] {
    const taken: Box[] = [];
    for (const m of this.marks) {
      let show = on;
      if (show) {
        this.toCam.copy(camera.position).sub(m.v).normalize();
        show = this.toCam.dot(this.p.copy(m.v).normalize()) > 0.05;
      }
      if (show) {
        this.p.copy(m.v).project(camera);
        m.x = (this.p.x + 1) / 2 * width; m.y = (1 - this.p.y) / 2 * height;
        show = this.p.z < 1 && m.x > -20 && m.x < width + 20 && m.y > -20 && m.y < height + 20;
      }
      if (show) {
        if (!m.w) { const r = m.el.getBoundingClientRect(); m.w = r.width; m.h = r.height; }
        const box: Box = { x: m.x - 10, y: m.y - m.h / 2 - 4, w: m.w + 14, h: m.h + 8 };
        const hit = (k: Box): boolean => box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
        /* a mark under the strip or the titles, or on another mark, would be a mark no finger can find */
        if (keep.some(hit) || taken.some(hit)) show = m.spot.id === this.active;
        if (show) {
          m.el.style.transform = `translate3d(${m.x.toFixed(1)}px, ${m.y.toFixed(1)}px, 0)`;
          taken.push(box);
        }
      }
      if (show !== m.shown) { m.shown = show; m.el.classList.toggle('cg-spot-on', show); }
      m.el.classList.toggle('cg-spot-active', m.spot.id === this.active);
    }
    return taken;
  }
  /** Where a spot's mark is on the screen now, when it is shown. */
  anchor(id: string): { x: number; y: number } | null {
    const m = this.marks.find((x) => x.spot.id === id);
    return m && m.shown ? { x: m.x, y: m.y } : null;
  }
  measure(): void { for (const m of this.marks) m.w = 0; }
  dispose(): void { for (const m of this.marks) m.el.remove(); }
}
