/* globe/figures.ts — who and what is on the ground on the film's day: the leaders where their routes put them, the heads of the
   columns near the ground, the fights of the campaign where and when they were fought.

   Like the names, the marks are set anew for every frame and remember nothing, so a frame is drawn the same way however it was
   reached. A mark answers a touch: a person opens his page, a column its unit, a fight its record. The set shown depends on how
   near the camera is — from far only the sovereigns and the commanders-in-chief, from the ground every commander and column.
   No mark is set under the titles, and none on top of another: the more important one stays. */
import * as THREE from 'three';
import type { EraIndex, Track } from '../core/era';
import { headAt } from '../core/era';
import { rulesOn } from '../core/shelves';
import type { Frame } from '../core/frame';
import { isoToJdn, jdnToGregorian } from '../core/calendar';
import { llToVec } from '../core/math';
import { scenePlace, type Box } from './labels';
import { cameo, PersonCard } from './personcard';
import { scenesRead, type SceneFile } from '../core/scenes';

export interface FigurePick { kind: 'person' | 'unit' | 'event' | 'scene' | 'moment' | 'here'; id: string }
/** `sized`: w and h are the mark's own, measured; until then they are a guess from its words (A-29) */
interface Mark { key: string; pick: FigurePick; el: HTMLButtonElement; rank: number; w: number; h: number; sized: boolean; shown: boolean; x: number; y: number; scale: number }

/* the leaders who are always marked, and those marked only from near */
const FIRST = new Set(['napoleon', 'alexander-i', 'kutuzov']);

/** The name a person's mark carries on the globe (board A-15): the surname of a short name («Н. С. Чхеидзе» → «Чхеидзе»,
 *  «Генерал Н. В. Рузский» → «Рузский»), but the whole short name where its last word is no surname — a monarch's number
 *  («Николай II»), a patronymic («Александра Фёдоровна», «Николай Николаевич») — or where it is one word. */
export function markName(short: string): string {
  const words = short.trim().split(/\s+/);
  const last = words[words.length - 1] ?? short;
  if (words.length < 2) return short.trim();
  if (/^[IVXLC]+$/.test(last)) return short.trim();
  if (/(?:ович|евич|ьич|ич|овна|евна|ична|инична)$/u.test(last)) return short.trim();
  return last;
}

export class Figures {
  private readonly marks = new Map<string, Mark>();
  private readonly v = new THREE.Vector3();
  private readonly toCam = new THREE.Vector3();
  private readonly lines: Track[];
  /** a person's card: who he is, where he is on the film's day, what the sources say of his look */
  private readonly card: PersonCard;
  private scenes: SceneFile | null = null;
  private day = 0;
  private size = { w: 0, h: 0 };

  constructor(private readonly root: HTMLElement, private readonly ix: EraIndex, private readonly pick: (p: FigurePick) => void) {
    this.lines = ix.tracks.filter((k) => k.operational);
    this.card = new PersonCard(root, ix, (id) => this.pick({ kind: 'person', id }), (id) => { this.card.hide(); this.pick({ kind: 'scene', id }); }, (id) => this.pick({ kind: 'moment', id }));
    /* scenes after paintings (core/scenes.ts): a mark at the scene's place on its day */
    void scenesRead(ix.pkg.eraId).then((f) => { this.scenes = f; });
    addEventListener('keydown', this.onKey);
  }

  private readonly onKey = (e: KeyboardEvent): void => { if (e.key === 'Escape') this.card.hide(); };

  private mark(key: string, pick: FigurePick, cls: string, label: string, rank: number, medal?: string): Mark {
    let m = this.marks.get(key);
    if (!m) {
      const el = document.createElement('button');
      el.type = 'button'; el.className = `cg-fig ${cls}`;
      const dot = document.createElement('i'), name = document.createElement('span');
      name.textContent = label;
      if (medal) el.insertAdjacentHTML('afterbegin', medal); else el.append(dot);
      el.append(name);
      el.setAttribute('aria-label', label);
      /* a person answers with his card (and the card opens his page); a column and a fight open their records */
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        const mk = this.marks.get(key);
        if (!pick.id) return;
        if (pick.kind === 'person' && mk) { if (this.card.open === pick.id) this.card.hide(); else this.card.show(pick.id, this.day, mk.x, mk.y, this.size.w, this.size.h); }
        else this.pick(pick);
      });
      el.addEventListener('pointerdown', (e) => e.stopPropagation());
      this.root.append(el);
      const r = el.getBoundingClientRect();
      /* A-29: a mark made while the globe's layer is not laid out measures 0 wide; it was taken as 80 px, so a long column's name
         («3-й армейский корпус · Ней», ~190 px) lay over the fight next to it («Смоленск»). Until it is measured, guess from its words */
      m = { key, pick, el, rank, w: r.width || 22 + label.length * 7.4, h: r.height || 20, sized: r.width > 0, shown: false, x: 0, y: 0, scale: 1 };
      this.marks.set(key, m);
    }
    return m;
  }

  /** Places the marks of this frame. `near` is 0 from far and 1 at the ground. Returns the room the marks take. */
  update(frame: Frame, camera: THREE.PerspectiveCamera, width: number, height: number, distanceKm: number, keep: Box[], hide: boolean, cap = Infinity): Box[] {
    const want: { m: Mark; lat: number; lng: number; dy?: number }[] = [];
    this.day = frame.day; this.size = { w: width, h: height };
    this.card.fill(frame.day);
    if (hide) this.card.hide();
    const near = distanceKm < 1600, ground = distanceKm < 700;
    if (!hide) {
      /* a head of state is marked from any height with his medallion, larger as the eye comes down: where his record puts him on
         this day, else at the seat of his court (a broken ring: the court's place, not his own) */
      const grow = 1 + 0.75 * Math.min(1, Math.max(0, (4200 - distanceKm) / 3400));
      for (const p of this.ix.roster.values()) {
        const head = rulesOn(p, Math.floor(frame.day), isoToJdn);   /* a head of state only in the years he ruled (C-15) */
        if (!near && !FIRST.has(p.id) && !head) continue;
        const fix = this.ix.personAt(p.id, frame.day);
        if (!fix && !head) continue;
        const side = this.ix.pkg.factions.find((f) => f.id === p.side);
        const m = this.mark(`p:${p.id}`, { kind: 'person', id: p.id }, `cg-fig-person cg-fig-${side?.color ?? 'parchment'}${head ? ' cg-fig-medal' : ''}`,
          head ? p.short : markName(p.short), FIRST.has(p.id) ? 0 : head ? 1 : 2, head ? cameo(p, p.id) : undefined);
        if (head) { m.el.classList.toggle('cg-fig-seat', !fix); if (m.scale !== grow) { m.scale = grow; m.el.style.setProperty('--m', grow.toFixed(2)); } }
        const at = fix ? fix.at : p.realm!.seat.coord;   // head ⇒ realm
        want.push({ m, lat: at.lat, lng: at.lng });
      }
      if (near) {
        for (const k of this.lines) {
          const h = headAt(k, frame.day);
          if (!h || !k.unitId) continue;
          const last = k.keys[k.keys.length - 1];
          if (last && frame.day > last.day + 2) continue;
          const m = this.mark(`u:${k.id}`, { kind: 'unit', id: k.unitId }, `cg-fig-unit cg-fig-${k.color}`, k.label, 3);
          want.push({ m, lat: h.at.lat, lng: h.at.lng });
        }
      }
      const day = Math.floor(frame.day + 0.5);
      /* a scene after a painting on its day (and the day after), where it stands — a little below the place, so the day's fight
         there keeps its own mark: a touch flies there and sets the scene up */
      for (const sc of this.scenes?.scenes ?? []) {
        /* a scene before the film's first day (the Bastille, 1789) is marked on the film's first days: its place is still its own */
        const d = Math.max(isoToJdn(sc.date), Math.floor(this.ix.dayOfT(0) + 0.5));
        if (day < d || day > d + 1) continue;
        const m = this.mark(`s:${sc.id}`, { kind: 'scene', id: sc.id }, 'cg-fig-scene', sc.title, 1);
        want.push({ m, lat: sc.place.lat, lng: sc.place.lng, dy: 24 });
      }
      for (const e of this.ix.events) {
        if (!e.place || (e.kind !== 'battle' && e.kind !== 'combat' && e.kind !== 'siege')) continue;
        const from = isoToJdn(e.date.start), to = isoToJdn(e.date.end ?? e.date.start);
        if (day < from) continue;
        /* a fight stays on the map once fought; from far, only while it is being fought */
        if (!ground && !(day <= to + 2)) continue;
        const m = this.mark(`e:${e.id}`, { kind: 'event', id: e.id }, `cg-fig-event${day <= to ? ' cg-fig-live' : ''}`, e.place.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/, ''), day <= to ? 1 : 4);
        m.el.classList.toggle('cg-fig-live', day <= to); m.rank = day <= to ? 1 : 4;
        want.push({ m, lat: e.place.coord.lat, lng: e.place.coord.lng });
      }
    }
    /* the scene's own place, named in gold before anything else takes the room — the fight fought there is that mark, else a mark of
       its own (Эрфурт in «Эрфурт. Финляндия» has no name of the map's) */
    scenePlace.name = ''; scenePlace.shown = false; scenePlace.box = null;
    scenePlace.year = jdnToGregorian(Math.floor(frame.day + 0.5)).y;
    let whereKey = '';
    if (!hide && frame.titles > 0.3 && frame.where?.name) {
      const name = frame.where.name.replace(/\s*\((?:ныне|сейчас)[^)]*(?:\)|$)/, '');
      const fight = want.find((w) => w.m.pick.kind === 'event' && w.m.el.textContent === name);
      if (fight) { fight.m.rank = -1; whereKey = fight.m.key; }
      else {
        /* the name leads on (board A-9): main.ts sends it into the 1:1 place of this spot, else to the day's documents */
        const m = this.mark(`w:${name}`, { kind: 'here', id: name }, 'cg-fig-where', name, -1);
        m.rank = -1; whereKey = m.key;
        want.push({ m, lat: frame.where.coord.lat, lng: frame.where.coord.lng });
      }
      scenePlace.name = name;
    }
    for (const m of this.marks.values()) m.el.classList.toggle('cg-fig-here', m.key === whereKey);
    want.sort((a, b) => a.m.rank - b.m.rank);
    const taken: Box[] = [], on = new Set<string>();
    for (const { m, lat, lng, dy } of want) {
      if (on.size >= cap) break;
      /* the lesson names only the commanders-in-chief: a town's skirmish and a column's name are read close up, not from the back row */
      if (cap < Infinity && m.rank > 0) continue;
      const u = llToVec(lat, lng);
      this.v.set(u[0], u[1], u[2]).multiplyScalar(1.0015);
      this.toCam.copy(camera.position).sub(this.v).normalize();
      if (this.toCam.dot(this.v.clone().normalize()) < 0.1) continue;
      const p = this.v.clone().project(camera);
      const x = (p.x + 1) / 2 * width, y = (1 - p.y) / 2 * height + (dy ?? 0);
      if (p.z > 1 || x < 8 || x > width - 8 || y < 8 || y > height - 8) continue;
      /* A-29: a mark not yet measured is measured once it can be (its layer laid out), before it claims its room */
      if (!m.sized) { const r = m.el.getBoundingClientRect(); if (r.width) { m.w = r.width; m.h = r.height; m.sized = true; } }
      const k = m.scale, box: Box = { x: x - 6, y: y - (m.h * k) / 2, w: m.w + 10 + (k - 1) * 26, h: m.h * k };
      /* where the scene's own place wants its room, whether or not it gets it: the flags of the next frame leave it free */
      if (m.key === whereKey) scenePlace.box = { x: box.x - 6, y: box.y - 6, w: box.w + 12, h: box.h + 12 };
      const hit = (k: Box): boolean => box.x < k.x + k.w && box.x + box.w > k.x && box.y < k.y + k.h && box.y + box.h > k.y;
      if (box.x < 16 || box.x + box.w > width - 16 || keep.some(hit) || taken.some(hit)) continue;
      taken.push(box); on.add(m.key); m.x = x; m.y = y;
      if (m.key === whereKey) scenePlace.shown = true;
      m.el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    }
    for (const m of this.marks.values()) {
      const show = on.has(m.key);
      if (show !== m.shown) { m.shown = show; m.el.classList.toggle('cg-fig-on', show); }
    }
    return taken;
  }

  measure(): void { for (const m of this.marks.values()) { const r = m.el.getBoundingClientRect(); if (r.width) { m.w = r.width; m.h = r.height; m.sized = true; } } }
  dispose(): void { for (const m of this.marks.values()) m.el.remove(); this.marks.clear(); this.card.dispose(); removeEventListener('keydown', this.onKey); }
}
