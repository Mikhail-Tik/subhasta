/* globe/figures.ts — who and what is on the ground on the film's day: the leaders where their routes put them, the heads of the
   columns near the ground, the fights of the campaign where and when they were fought.

   Like the names, the marks are set anew for every frame and remember nothing, so a frame is drawn the same way however it was
   reached. A mark answers a touch: a person opens his page, a column its unit, a fight its record. The set shown depends on how
   near the camera is — from far only the sovereigns and the commanders-in-chief, from the ground every commander and column.
   No mark is set under the titles, and none on top of another: the more important one stays. */
import * as THREE from 'three';
import type { EraIndex, Track } from '../core/era';
import { headAt } from '../core/era';
import type { Frame } from '../core/frame';
import { isoToJdn } from '../core/calendar';
import { llToVec } from '../core/math';
import type { Box } from './labels';

export interface FigurePick { kind: 'person' | 'unit' | 'event'; id: string }
interface Mark { key: string; pick: FigurePick; el: HTMLButtonElement; rank: number; w: number; h: number; shown: boolean }

/* the leaders who are always marked, and those marked only from near */
const FIRST = new Set(['napoleon', 'alexander-i', 'kutuzov']);

export class Figures {
  private readonly marks = new Map<string, Mark>();
  private readonly v = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private readonly lines: Track[];

  constructor(private readonly root: HTMLElement, private readonly ix: EraIndex, private readonly pick: (p: FigurePick) => void) {
    this.lines = ix.tracks.filter((k) => k.operational);
  }

  private mark(key: string, pick: FigurePick, cls: string, label: string, rank: number): Mark {
    let m = this.marks.get(key);
    if (!m) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = `cg-fig ${cls}`;
      const dot = document.createElement('i'), name = document.createElement('span');
      name.textContent = label;
      el.append(dot, name);
      el.setAttribute('aria-label', label);
      el.addEventListener('click', (e) => { e.stopPropagation(); this.pick(pick); });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.root.append(el);
      const r = el.getBoundingClientRect();
      m = { key, pick, el, rank, w: r.width || 80, h: r.height || 20, shown: false };
      this.marks.set(key, m);
    }
    return m;
  }

  /** Places the marks of this frame. `near` is 0 from far and 1 at the ground. Returns the room the marks take. */
  update(frame: Frame, camera: THREE.PerspectiveCamera, width: number, height: number, distanceKm: number, keep: Box[], hide: boolean, cap = Infinity): Box[] {
    const want: { m: Mark; lat: number; lng: number }[] = [];
    const near = distanceKm < 1600, ground = distanceKm < 700;
    if (!hide) {
      for (const p of this.ix.people.values()) {
        if (!near && !FIRST.has(p.id)) continue;
        const fix = this.ix.personAt(p.id, frame.day);
        if (!fix) continue;
        const side = this.ix.pkg.factions.find((f) => f.id === p.side);
        const m = this.mark(`p:${p.id}`, { kind: 'person', id: p.id }, `cg-fig-person cg-fig-${side?.color ?? 'parchment'}`, p.short.split(' ').pop() ?? p.short, FIRST.has(p.id) ? 0 : 2);
        want.push({ m, lat: fix.at.lat, lng: fix.at.lng });
      }
      if (near) {
        for (const k of this.lines) {
          const h = headAt(k, frame.day);
          if (!h || !k.unitId) continue;
          const last = k.keys[k.keys.length - 1];
          if (last && frame.day > last.day + 2) continue;
          const unit = this.ix.forces.get(k.unitId);
          const m = this.mark(`u:${k.id}`, { kind: 'unit', id: k.unitId }, `cg-fig-unit cg-fig-${k.color}`, k.label, 3);
          void unit;
          want.push({ m, lat: h.at.lat, lng: h.at.lng });
        }
      }
      const day = Math.floor(frame.day + 0.5);
      for (const e of this.ix.chronicle) {
        if (!e.place || (e.kind !== 'battle' && e.kind !== 'combat' && e.kind !== 'siege')) continue;
        const from = isoToJdn(e.date.start), to = isoToJdn(e.date.end ?? e.date.start);
        if (day < from) continue;
        /* a fight stays on the map once fought; from far, only while it is being fought */
        if (!ground && !(day <= to + 2)) continue;
        const m = this.mark(`e:${e.id}`, { kind: 'event', id: e.id }, `cg-fig-event${day <= to ? ' cg-fig-live' : ''}`, e.place.name, day <= to ? 1 : 4);
        m.el.classList.toggle('cg-fig-live', day <= to);
        want.push({ m, lat: e.place.coord.lat, lng: e.place.coord.lng });
      }
    }
    want.sort((a, b) => a.m.rank - b.m.rank);
    const taken: Box[] = [], on = new Set<string>();
    for (const { m, lat, lng } of want) {
      if (on.size >= cap) break;
      /* the lesson names only the commanders-in-chief: a town's skirmish and a column's name are read close up, not from the back row */
      if (cap < Infinity && m.rank > 0) continue;
      const u = llToVec(lat, lng);
      this.v.set(u[0], u[1], u[2]).multiplyScalar(1.0015);
      this.toCam.copy(camera.position).sub(this.v).normalize();
      if (this.toCam.dot(this.v.clone().normalize()) < 0.1) continue;
      const p = this.v.clone().project(camera);
      const x = (p.x + 1) / 2 * width, y = (1 - p.y) / 2 * height;
      if (p.z > 1 || x < 8 || x > width - 8 || y < 8 || y > height - 8) continue;
      const box: Box = { x: x - 6, y: y - m.h / 2, w: m.w + 10, h: m.h };
      const hit = (k: Box): boolean => box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
      if (keep.some(hit) || taken.some(hit)) continue;
      taken.push(box); on.add(m.key);
      m.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    for (const m of this.marks.values()) {
      const show = on.has(m.key);
      if (show !== m.shown) { m.shown = show; m.el.classList.toggle('cg-fig-on', show); }
    }
    return taken;
  }

  measure(): void { for (const m of this.marks.values()) { const r = m.el.getBoundingClientRect(); if (r.width) { m.w = r.width; m.h = r.height; } } }
  dispose(): void { for (const m of this.marks.values()) m.el.remove(); this.marks.clear(); }
}
