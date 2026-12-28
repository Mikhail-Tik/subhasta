/* ui/finds.ts — «Находки»: the marks, the card and the quiet count.

   A hair ring on the globe, on a battle's plan (a small mark of the page, laid over the picture where the place is) and on the
   ground at 1:1 (a ring in the ground's own scene, which the land can hide) marks a detail the cartridge holds for this place and
   this moment (core/finds.ts). A touch opens a narrow label: one phrase, the source, the evidence label, and one way on — the
   most telling tie of «Связи». What a viewer has opened is kept on his device (localStorage) and counted in «Что посмотреть»:
   «найдено N из M». No prize, no sound, no banner: the count is a bookmark. */
import './styles/finds.css';
import * as THREE from 'three';
import { formatDual } from '../core/calendar';
import type { EraIndex } from '../core/era';
import { SHELF_NAMES } from '../core/shelves';
import { type Find, type Moment, findsAt, nextOf } from '../core/finds';
import { type EntityRef, type Link, entityOf } from '../core/links';
import { llToVec } from '../core/math';
import { sourceButton } from './source';
import { type Mark, FindMarks, markUnder } from '../globe/findmarks';

/** The ground's own world, as field3d/view.ts hands it out: its scene and camera, and a place of the map in its metres. */
export interface GroundWorld { scene: THREE.Scene; camera: THREE.Camera; local(lat: number, lng: number): { x: number; y: number; z: number } | null;
  /** D-74: makes the programs of what is put on the ground, off the frame; settles when they can be drawn */
  warm?(o: THREE.Object3D): Promise<unknown> }
export interface FindsActions {
  /** the globe's camera and the canvas both views draw on */
  camera: THREE.Camera;
  canvas: HTMLElement;
  /** the globe's camera height above the ground, km, and whether a battle's plan is open */
  heightKm(): number;
  /** «Куда дальше»: the page opens «Связи» there */
  next(to: EntityRef, link: Link): void;
  /** a thing of a ground (a find of kind «thing»): the page goes onto that ground, to the thing, its card open */
  toThing?(battleId: string, thingId: string): void;
  /** something changed that the page must draw */
  dirty(): void;
  /** a touch that belongs to someone else now (a question waits for an answer on the map) */
  busy(): boolean;
}
export interface FindsLayer {
  readonly card: HTMLElement;
  /** «найдено N из M»: the page puts it into «Что посмотреть» */
  readonly counter: HTMLElement;
  readonly found: number; readonly total: number;
  readonly shown: Find[];
  /** after each drawn frame of the globe: the rings follow the camera */
  frame(): void;
  /** the film's moment: which finds can be met now */
  moment(m: Moment): void;
  /** the ground at 1:1 opened (its world) or closed (null) */
  ground(w: GroundWorld | null): void;
  /** a film plays on the ground: its frames carry no rings (they come back when it ends) */
  filming(on: boolean): void;
  open(id: string): void;
  close(): void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export function mountFinds(host: HTMLElement, ix: EraIndex, finds: Find[], act: FindsActions): FindsLayer {
  const KEY = `chrono.finds.${ix.pkg.eraId}`;
  const byId = new Map(finds.map((f) => [f.id, f]));
  const found = new Set<string>();
  try { for (const id of JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown[]) if (typeof id === 'string' && byId.has(id)) found.add(id); } catch { /* a page without storage counts from nought */ }
  const save = (): void => { try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch { /* the count lasts the session */ } };

  /* the globe and the plan: the rings are the page's own marks, placed each frame where their places are on the screen */
  const rings = el('div', 'cg-find-rings');
  host.append(rings);
  const ringOf = new Map<string, HTMLButtonElement>();
  const v = new THREE.Vector3(), eye = new THREE.Vector3();
  let world: GroundWorld | null = null, land: FindMarks | null = null, film = false, warming = false;
  let now: Moment = { chapterId: ix.chapters[0]?.id ?? '' }, shown: Find[] = [];

  const card = el('aside', 'cg-find'); card.hidden = true; card.setAttribute('aria-live', 'polite');
  const counter = el('p', 'cg-finds-count');
  host.append(card);
  let openId: string | null = null, primed = false;

  const count = (): void => {
    const here = now.battleId ? finds.filter((f) => f.battleId === now.battleId) : [];
    counter.textContent = `Находки: найдено ${found.size} из ${finds.length}${here.length ? ` · на этом поле ${here.filter((f) => found.has(f.id)).length} из ${here.length}` : ''}. Тонкое кольцо на карте и на земле — деталь из источника; оно видно вблизи.`;
  };
  const place = (): void => {
    const l: Mark[] = [];
    if (world) for (const f of shown) { const p = world.local(f.at.lat, f.at.lng); if (p) l.push({ id: f.id, x: p.x, y: p.y + 7, z: p.z, found: found.has(f.id) }); }
    const want = new Set(world ? [] : shown.map((f) => f.id));
    for (const [id, b] of ringOf) if (!want.has(id)) { b.remove(); ringOf.delete(id); }
    for (const f of shown) {
      if (world) break;
      let b = ringOf.get(f.id);
      if (!b) {
        b = el('button', 'cg-find-ring'); b.type = 'button'; b.setAttribute('aria-label', `Находка: ${f.label}`);
        b.addEventListener('click', (e) => { e.stopPropagation(); if (!act.busy()) open(f.id); });
        ringOf.set(f.id, b); rings.append(b);
      }
      b.classList.toggle('cg-find-ring-seen', found.has(f.id));
    }
    /* D-74: new rings on the ground are shown once their program is made (half a second of a frame without a GPU, the first time) */
    if (land && land.set(l) && world?.warm && !warming) {
      const at = land; warming = true; at.group.visible = false;
      void world.warm(at.group).catch(() => undefined).then(() => { warming = false; if (land === at) { at.group.visible = !film; act.dirty(); } });
    }
    frame(); act.dirty();
  };
  const refresh = (): void => { shown = findsAt(ix, finds, now); place(); };

  /** Where each ring is on the screen now; from far it is a speck, and it opens as the camera comes down. */
  function frame(): void {
    if (world || !ringOf.size) return;
    const rect = act.canvas.getBoundingClientRect(), km = act.heightKm();
    const near = 1 - Math.min(1, Math.max(0, (km - 300) / 1500));
    rings.style.setProperty('--find-size', `${(9 + 11 * near).toFixed(1)}px`);
    rings.style.setProperty('--find-ink', (0.22 + 0.73 * near).toFixed(2));
    act.camera.getWorldPosition(eye);
    /* rings that fall on one another on the screen stand as one: the first not yet opened leads, with a second hair ring for the
       others; opening it hands the lead to the next — a cluster never draws as a scribble of circles */
    const size = 9 + 11 * near, leaders: { x: number; y: number; b: HTMLButtonElement; n: number }[] = [];
    /* a ring never sits on the words: the chapter's title, the scene's caption, the strip and the line of time keep their room */
    const words: DOMRect[] = [];
    for (const w of host.querySelectorAll<HTMLElement>('.cg-title > *, .cg-film > *, .cg-top, .cg-tl')) {
      const r = w.getBoundingClientRect();
      if (r.width && r.height && getComputedStyle(w).visibility !== 'hidden') words.push(r);
    }
    const onWords = (x: number, y: number): boolean => words.some((r) => x > r.left - rect.left - size && x < r.right - rect.left + size && y > r.top - rect.top - size && y < r.bottom - rect.top + size);
    const order = [...shown].sort((a, b) => Number(found.has(a.id)) - Number(found.has(b.id)));
    for (const f of order) {
      const b = ringOf.get(f.id);
      if (!b) continue;
      const p = llToVec(f.at.lat, f.at.lng);
      const front = p[0] * eye.x + p[1] * eye.y + p[2] * eye.z > 1;
      v.set(p[0], p[1], p[2]).project(act.camera);
      const x = (v.x * 0.5 + 0.5) * rect.width, y = (-v.y * 0.5 + 0.5) * rect.height;
      const on = front && v.z > -1 && v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && !onWords(x, y);
      const lead = on ? leaders.find((l) => Math.hypot(l.x - x, l.y - y) < size + 6) : undefined;
      if (lead) lead.n++;
      b.hidden = !on || !!lead;
      if (on && !lead) { b.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; leaders.push({ x, y, b, n: 0 }); }
    }
    for (const l of leaders) l.b.classList.toggle('cg-find-ring-many', l.n > 0);
  }
  function close(): void { if (card.hidden) return; card.hidden = true; card.replaceChildren(); openId = null; host.classList.remove('cg-find-on'); }
  function open(id: string): void {
    const f = byId.get(id);
    if (!f) return;
    openId = id;
    if (!found.has(id)) { found.add(id); save(); count(); place(); }
    /* the card names the find's source and its next tie: the shelves they stand on are read first, the find's words meanwhile */
    if (!ix.has(...SHELF_NAMES)) {
      card.replaceChildren(el('p', 'cg-find-kick', `Находка · ${f.label}`), el('p', 'cg-find-text', f.text), el('p', 'cg-find-wait', 'Загружается…'));
      card.hidden = false; host.classList.add('cg-find-on');
      ix.need(...SHELF_NAMES).then(() => { if (openId === id) open(id); }, () => { if (openId === id) card.lastElementChild!.textContent = 'Источник не загрузился: проверьте соединение.'; });
      act.dirty();
      return;
    }
    const next = nextOf(ix, f);
    card.replaceChildren();
    const shut = el('button', 'cg-find-close', '×'); shut.type = 'button'; shut.setAttribute('aria-label', 'Закрыть находку');
    shut.addEventListener('click', close);
    const when = formatDual(f.day as `${number}-${number}-${number}`, f.dayEnd as `${number}-${number}-${number}` | undefined, ' г.', ix.dual);
    /* the find's day stays with its words; the edition, the page, the marks and how firm it is are its «Источник» */
    const line = el('p', 'cg-find-src', `${when} · `);
    line.append(sourceButton(ix, { about: f.label, provenance: [f.provenance], evidence: f.evidence }));
    card.append(el('p', 'cg-find-kick', `Находка · ${f.label}`), shut, el('p', 'cg-find-text', f.text), line);
    const foot = el('div', 'cg-find-foot');
    /* a thing lying on a ground: the one way on is onto the ground, to the thing itself */
    const thing = f.kind === 'thing' && f.battleId && act.toThing ? f.record.split('/')[1] : undefined;
    if (thing) {
      const b = el('button', 'cg-find-next', 'На землю, к вещи');
      b.type = 'button';
      b.addEventListener('click', () => { close(); act.toThing!(f.battleId!, thing); });
      foot.append(b);
    } else if (next) {
      const to = entityOf(ix, next.to), b = el('button', 'cg-find-next', `Куда дальше · ${next.label}: ${to?.title ?? ''}`);
      b.type = 'button';
      b.addEventListener('click', () => { close(); act.next(next.to, next); });
      foot.append(b);
    }
    foot.append(el('span', 'cg-find-n', `${found.size} из ${finds.length}`));
    card.append(foot);
    card.hidden = false; host.classList.add('cg-find-on');
    act.dirty();
  }

  /* a touch on the picture: a ring within reach opens its card; a drag is the camera's */
  let downX = 0, downY = 0;
  host.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; }, true);
  host.addEventListener('click', (e) => {
    const t = e.target as HTMLElement | null;
    if (!t || act.busy() || Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return;
    if (t !== act.canvas && !t.classList.contains('cg-g') && !t.classList.contains('cg-labels')) return;
    const rect = act.canvas.getBoundingClientRect();
    const hit = world && land ? markUnder(land.marks, world.camera, rect, e.clientX, e.clientY, 24) : null;
    if (hit) open(hit.id); else if (openId) close();
  });
  card.addEventListener('keydown', (e) => { if (e.key === 'Escape') { close(); e.stopPropagation(); } });
  card.addEventListener('wheel', (e) => e.stopPropagation(), { passive: true });
  count();

  return {
    card, counter,
    get found() { return found.size; },
    get total() { return finds.length; },
    get shown() { return shown; },
    frame,
    moment(m: Moment): void {
      /* the list changes with the chapter, the field and — on a field — every five minutes of its clock */
      if (primed && m.chapterId === now.chapterId && (m.battleId ?? null) === (now.battleId ?? null) && Math.floor((m.minute ?? 0) / 5) === Math.floor((now.minute ?? 0) / 5)) return;
      const field = (m.battleId ?? null) !== (now.battleId ?? null);
      now = { ...m }; primed = true;
      refresh();
      if (field) count();
      if (openId && !shown.some((f) => f.id === openId)) close();
    },
    ground(w: GroundWorld | null): void {
      land?.dispose(); land = null; world = w;
      if (w) { land = new FindMarks(46, 0.95); land.group.visible = !film; w.scene.add(land.group); }
      place();
    },
    filming(on: boolean): void { film = on; if (land && !warming) land.group.visible = !on; },
    open, close,
  };
}
