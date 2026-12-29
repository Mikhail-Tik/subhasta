/* field3d/room/seat.ts — a seat in a room (board LAB-6): a place where one sits down to a work that is lived with one's own hands, in the
   same page and out of the same picture. The room shows where it is from its first frame and from any point of it: words over the
   place, or at the edge of the picture on its side when one looks away; one touch brings the eye there, the work comes in where the
   eye sat down, and standing up gives the room back as it was left. What the work is stands in WORKS; the room knows only the seat. */
import type * as THREE from 'three';
import type { Hall } from '../../lomonosov/hall';
import type { RoomSpace } from '../../types/sandbox';

export type Seat = Omit<NonNullable<RoomSpace['seat']>, 'light' | 'also'>;
/** a work that is open: put away for a while (its state kept), taken up again, or ended for good */
export interface Work { hide(): void; show(): void; leave(): void }
export interface WorkDoor {
  /** its files begin to come in before they are asked for */
  ahead(): void;
  /** opened over the room in `layer`, unseen until `when` (the eye has sat down); `up` is called when the viewer stands up */
  open(layer: HTMLElement, o: { when: Promise<void>; up: () => void; since: number; /** the viewer goes on from this work to the room's other one */ on?: () => void }): Promise<Work>;
  /** LAB-7: the room round the seat as the work itself has it, for the scene to draw in place of its own walls */
  room?(renderer: THREE.WebGLRenderer, gone: AbortSignal): Promise<Hall>;
}
/** milliseconds the first look holds the seat alone */
const FIRST = 14000;
const WORKS: Record<string, () => Promise<WorkDoor>> = {
  lomonosov: () => import('../../lomonosov').then((m) => m.door),
  'lomonosov-1752': () => import('../../lomonosov').then((m) => m.hearth),
};

/** where the words stand: over the place when it is in the picture, else at the edge on its side; x and y in 0..1 of the screen.
 *  `x`, `y`: the place projected (−1..1, y up), `front`: it is before the eye */
export function wordsAt(x: number, y: number, front: boolean): { x: number; y: number; aside: boolean } {
  const inside = front && Math.abs(x) < 0.86 && y > -0.62 && y < 0.7;
  if (inside) return { x: x / 2 + 0.5, y: 0.5 - y / 2, aside: false };
  const right = front ? x > 0 : x < 0;
  /* on the left the room's own title and its lines hang down to the middle: the words stand under them */
  const high = right ? 0.3 : 0.58;
  return { x: right ? 0.9 : 0.1, y: Math.min(0.7, Math.max(high, front ? 0.5 - y / 2 : 0.5)), aside: true };
}

export function seatIn(host: HTMLElement, seat: Seat, year: number, signal: AbortSignal, on: { sit(): void; seated(): void; up(): void; /** goes over to the room's other work */ over?(): void }) {
  const style = document.createElement('style');
  style.textContent = `
    .rm-seat{position:absolute;left:0;top:0;z-index:3;margin:0;padding:.5em 1em;border:0;background:none;cursor:pointer;color:#fff4dc;text-align:center;white-space:nowrap;
      font:600 clamp(24px,2.1vw,52px)/1.12 var(--serif);text-shadow:0 0 2px #0b0806,0 1px 4px #0b0806,0 0 14px #0b0806,0 0 30px #0b0806cc;will-change:transform;transition:opacity .4s}
    .rm-seat small{display:block;font-size:.66em;color:#f3d596}
    .rm-seat::before{content:'';position:absolute;z-index:-1;inset:-.4em -1.2em;background:radial-gradient(closest-side,#0b0806c2,#0b080680 55%,#0b080600)}
    .rm-seat:hover,.rm-seat:focus-visible{color:#fff}.rm-seat:focus-visible{outline:1px solid #e8c98a;outline-offset:2px}
    .rm-seated{position:fixed;inset:0;z-index:60;margin:0;padding:0;border:0;width:100%;height:100%;max-width:none;max-height:none;background:none;overflow:hidden}
    .rm-seated[hidden]{display:none}
    .rm-host.rm-sitting>:not(canvas):not(.rm-seated){opacity:0!important;pointer-events:none!important;transition:opacity .5s}
    :root.rm-at-work .cg-switch{opacity:0!important;pointer-events:none!important;transition:opacity .5s}
    .rm-host :is(.rm-head,.rm-quest,.rm-bar,.rm-coach,.rm-hint,.rm-marks){transition:opacity 1.2s ease,translate .9s ease}
    .rm-host.rm-first :is(.rm-head,.rm-quest,.rm-bar,.rm-coach,.rm-hint,.rm-marks):not(:focus-within),:root.rm-first .cg-switch:not(:focus-within){opacity:0!important;pointer-events:none!important}
    :root:has(.rm-seat) .cg-switch{transition:opacity 1.2s ease}
    /* the title and the search stand under the ribbon of years, not behind its ends */
    @media (min-width:900px) and (max-width:1560px){.rm-host:has(.rm-seat) :is(.rm-head,.rm-quest){top:max(122px,calc(env(safe-area-inset-top) + 114px))}}`;
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'rm-seat'; b.style.opacity = '0';
  const words = document.createElement('small');
  words.textContent = seat.note;
  b.append(seat.label, words);
  /* a dialog: the keys pressed in it belong to the work, and the room's own (shared/eye.ts, room/index.ts) let them be */
  const layer = document.createElement('dialog');
  layer.className = 'rm-seated'; layer.hidden = true;
  layer.addEventListener('cancel', (e) => e.preventDefault());
  for (const t of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'pointerup', 'wheel']) layer.addEventListener(t, (e) => { if (!(e instanceof KeyboardEvent && e.code.startsWith('Page'))) e.stopPropagation(); });
  host.append(style, b, layer);
  let door: Promise<WorkDoor> | null = null, work: Work | null = null, busy = false, turn = 0, came: (() => void) | null = null, title = '';
  const ask = (): Promise<WorkDoor> => (door ??= WORKS[seat.work]!().catch((e: unknown) => { door = null; throw e; }));
  const up = (): void => {
    turn++; work?.hide();
    host.classList.remove('rm-sitting'); document.documentElement.classList.remove('rm-at-work');
    document.title = title;
    on.up();
    const done = (): void => { layer.hidden = true; layer.close(); layer.style.opacity = ''; busy = false; };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.then((a) => { done(); a.cancel(); }, done);
  };
  /* LAB-7: the first look at the room holds the place to sit and nothing else; the title, the years and the search come in once the
     viewer has done something of their own, or has looked about for a while */
  const all = [host, document.documentElement];
  let clock = 0, first: 'not yet' | 'now' | 'over' = 'not yet';
  const rest = (): void => { first = 'over'; clearTimeout(clock); for (const e of all) e.classList.remove('rm-first'); };
  const quiet = (): void => {
    first = 'now'; for (const e of all) e.classList.add('rm-first');
    host.addEventListener('pointerdown', (e) => { if (!b.contains(e.target as Node)) rest(); }, { signal });
    /* on letting the key go: its press the walking eye keeps to itself (shared/eye.ts) */
    addEventListener('keyup', (e) => { if (!layer.contains(e.target as Node) && e.target !== b) rest(); }, { signal });
  };
  const sit = (): void => {
    if (busy || signal.aborted) return;
    busy = true; title = document.title; const mine = ++turn;
    const when = new Promise<void>((r) => { came = r; });
    on.sit();
    host.classList.add('rm-sitting'); document.documentElement.classList.add('rm-at-work');
    layer.hidden = false; layer.show();
    const opened = work ? when.then(() => { work!.show(); layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); }) : ask().then((d) => d.open(layer, { when, up, since: year, on: on.over })).then((w) => { if (signal.aborted) w.leave(); else work = w; });
    /* the room stands still only when both the work has come in and the eye has sat down: stopped sooner, the eye would never arrive (LAB-8);
       and only if the viewer has not stood up meanwhile: a slow machine is still fading the work out then (LAB-9) */
    Promise.all([opened, when]).then(() => { if (!signal.aborted) setTimeout(() => { if (mine === turn) on.seated(); }, 1300); }, (e: unknown) => {
      console.error(e); layer.hidden = true; layer.close(); host.classList.remove('rm-sitting'); document.documentElement.classList.remove('rm-at-work'); busy = false; on.up();
    });
  };
  b.addEventListener('click', sit);
  signal.addEventListener('abort', () => { work?.leave(); work = null; document.documentElement.classList.remove('rm-at-work', 'rm-first'); });
  return {
    sit,
    /** the eye opens on the seat's own room */
    quiet(): void { if (first === 'not yet') quiet(); },
    /** the viewer has done something of their own */
    rest(): void { if (first === 'now') rest(); },
    /** the eye has come to the seat */
    arrived(): void { came?.(); came = null; },
    /** the page takes the eye elsewhere: the viewer stands up first */
    rise(): void { if (busy) up(); },
    get sitting(): boolean { return busy; },
    /** the first look at the room is over */
    get looked(): boolean { return first !== 'now'; },
    room: (renderer: THREE.WebGLRenderer, gone: AbortSignal): Promise<Hall | null> => ask().then((d) => d.room?.(renderer, gone) ?? null),
    ahead(): void { void ask().then((d) => d.ahead(), () => {}); },
    /** each frame: the place on the screen, −1..1; `under`: the other work's words stand at the same edge already. Answers with the edge its own stand at */
    place(x: number, y: number, front: boolean, shown: boolean, under = 0): number {
      if (shown && first === 'now') clock ||= window.setTimeout(rest, FIRST);
      const p = wordsAt(x, y, front), w = host.clientWidth, h = host.clientHeight, half = b.offsetWidth / 2 + 8;
      b.style.opacity = shown && !busy ? '1' : '0'; b.style.pointerEvents = shown && !busy ? '' : 'none';
      b.dataset.aside = String(p.aside);
      b.style.transform = `translate(${Math.max(half, Math.min(w - half, p.x * w)).toFixed(1)}px,${((p.y + (p.aside && p.x === under ? 0.13 : 0)) * h).toFixed(1)}px) translate(-50%,-100%)`;
      return p.aside ? p.x : 0;
    },
  };
}
