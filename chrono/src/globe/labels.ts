/* globe/labels.ts — the names on the globe. Each takes its room from one list and gives way if there is none: the place of the
   chapter first, then the great towns, then the lesser ones as the camera comes down. Nothing is ever drawn under the titles. */
import * as THREE from 'three';
import type { PlaceLabel } from '../types/chronoglobe';
import { llToVec } from '../core/math';

export interface Box { x: number; y: number; w: number; h: number }

/** The scene's own place as the marks set it this frame (globe/figures.ts): a gold mark that takes its room before any name.
 *  The names leave that place to the mark, and none other is gold while it stands. */
export const scenePlace: { name: string; shown: boolean; box: Box | null; year: number } = { name: '', shown: false, box: null, year: Number.NaN };

interface Item {
  place: PlaceLabel;
  el: HTMLElement;
  v: THREE.Vector3;
  w: number; h: number;
  shown: boolean;
  left: boolean;
  since: number;           // the chapter that first names the place
}

const hit = (a: Box, b: Box): boolean => a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

export class Labels {
  private readonly items: Item[] = [];
  private readonly p = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private keyId = '';
  private order: Item[] = [];

  constructor(root: HTMLElement, places: PlaceLabel[], placeChapter: Map<string, number>) {
    for (const place of places) {
      const el = document.createElement('div');
      el.className = `cg-lab cg-lab-${place.kind === 'river' ? 'river' : 'place'}`;
      const name = document.createElement('span');
      name.className = 'cg-lab-name'; name.textContent = place.name;
      el.append(name);
      if (place.modernName) { const now = document.createElement('small'); now.textContent = `ныне ${place.modernName}`; el.append(now); }
      root.append(el);
      const u = llToVec(place.coord.lat, place.coord.lng);
      this.items.push({ place, el, v: new THREE.Vector3(u[0], u[1], u[2]).multiplyScalar(1.002), w: 0, h: 0, shown: false, left: false, since: placeChapter.get(place.id) ?? 0 });
    }
    this.rank();
  }

  /** Who is given room first: the scene's own place, then by rank; of equals a town before a field or a village, a river last;
      then as the package lists them. The order knows nothing of what was on the screen a moment ago: the same frame always
      carries the same names. */
  private rank(): void {
    const weight = (it: Item): number => (it.place.id === this.keyId ? 0 : it.place.rank * 100) + (it.place.kind === 'city' ? 0 : it.place.kind === 'river' ? 30 : 10);
    this.order = this.items.map((it, n) => ({ it, n })).sort((a, b) => weight(a.it) - weight(b.it) || a.n - b.n).map((o) => o.it);
  }

  /** After the fonts are in: how much room each name needs. */
  measure(): void {
    for (const it of this.items) { const r = it.el.getBoundingClientRect(); it.w = r.width; it.h = r.height; }
  }

  update(camera: THREE.PerspectiveCamera, width: number, height: number, distanceKm: number, chapter: number, keyPlaceId: string, keep: Box[], cap = Infinity): void {
    if (keyPlaceId !== this.keyId) {
      this.keyId = keyPlaceId;
      this.measure();
      this.rank();
    }
    const taken: Box[] = keep.slice();
    let named = 0;
    const marked = scenePlace.shown ? scenePlace.name : '';
    for (const it of this.items) it.el.classList.toggle('cg-lab-key', !marked && it.place.id === keyPlaceId);
    for (const it of this.order) {
      const isKey = !marked && it.place.id === keyPlaceId;
      if (marked && it.place.name === marked) { if (it.shown) { it.shown = false; it.el.classList.remove('cg-lab-on'); } continue; }
      /* a great town is on the map from the first frame; any other place waits for the chapter that names it, and the place a
         chapter was played at stays on the map from then on */
      const known = it.since <= chapter || (it.place.rank === 1 && it.place.kind === 'city');
      let show = named < cap && known && (isKey || it.place.rank === 1 || it.place.emphasis === true || (it.place.rank === 2 && distanceKm < 2500) || (it.place.rank === 3 && distanceKm < 1050));
      let x = 0, y = 0;
      if (show) {
        this.toCam.copy(camera.position).sub(it.v).normalize();
        show = this.toCam.dot(this.p.copy(it.v).normalize()) > 0.12;
      }
      if (show) {
        this.p.copy(it.v).project(camera);
        x = (this.p.x + 1) / 2 * width; y = (1 - this.p.y) / 2 * height;
        show = this.p.z < 1 && x > -20 && x < width + 20 && y > -20 && y < height + 20;
      }
      if (show) {
        const pad = 3;
        const river = it.place.kind === 'river';
        const right: Box = river ? { x: x - it.w / 2, y: y - it.h / 2, w: it.w, h: it.h } : { x: x - 6, y: y - it.h / 2 - pad, w: it.w + 6, h: it.h + pad * 2 };
        const left: Box = { x: x - it.w + 6, y: y - it.h / 2 - pad, w: it.w, h: it.h + pad * 2 };
        /* a name is set whole or not at all: never cut by the screen's edge */
        const free = (b: Box): boolean => b.x >= 16 && b.x + b.w <= width - 16 && b.y >= 8 && b.y + b.h <= height - 8 && !taken.some((t) => hit(b, t));
        const box = free(right) ? right : !river && free(left) ? left : null;
        if (box) {
          it.left = box === left;
          taken.push(box);
          it.el.classList.toggle('cg-lab-left', it.left);
          it.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
          named++;
        } else show = false;
      }
      if (show !== it.shown) { it.shown = show; it.el.classList.toggle('cg-lab-on', show); }
    }
  }

  dispose(): void { for (const it of this.items) it.el.remove(); this.items.length = 0; }
}
