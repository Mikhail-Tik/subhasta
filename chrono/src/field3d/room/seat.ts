/* field3d/room/seat.ts — a seat in a room (board LAB-6): a place where one sits down to a work that is lived with one's own hands, in the
   same page and out of the same picture. The room shows where it is from its first frame and from any point of it: words over the
   place, or at the edge of the picture on its side when one looks away; one touch brings the eye there, the work comes in where the
   eye sat down, and standing up gives the room back as it was left. What the work is stands in WORKS; the room knows only the seat. */
import type { RoomSpace } from '../../types/sandbox';

export type Seat = NonNullable<RoomSpace['seat']>;
/** a work that is open: put away for a while (its state kept), taken up again, or ended for good */
export interface Work { hide(): void; show(): void; leave(): void }
export interface WorkDoor {
  /** its files begin to come in before they are asked for */
  ahead(): void;
  /** opened over the room in `layer`, unseen until `when` (the eye has sat down); `up` is called when the viewer stands up */
  open(layer: HTMLElement, o: { when: Promise<void>; up: () => void; since: number }): Promise<Work>;
}
const WORKS: Record<string, () => Promise<WorkDoor>> = {
  lomonosov: () => import('../../lomonosov').then((m) => m.door),
};

/** where the words stand: over the place when it is in the picture, else at the edge on its side; x and y in 0..1 of the screen.
 *  `x`, `y`: the place projected (−1..1, y up), `front`: it is before the eye */
export function wordsAt(x: number, y: number, front: boolean): { x: number; y: number; aside: boolean } {
  const inside = front && Math.abs(x) < 0.86 && y > -0.62 && y < 0.7;
  if (inside) return { x: x / 2 + 0.5, y: 0.5 - y / 2, aside: false };
  const right = front ? x > 0 : x < 0;
  return { x: right ? 0.9 : 0.1, y: front ? Math.min(0.7, Math.max(0.3, 0.5 - y / 2)) : 0.5, aside: true };
}

export function seatIn(host: HTMLElement, seat: Seat, year: number, signal: AbortSignal, on: { sit(): void; seated(): void; up(): void }) {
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
    :root.rm-at-work .cg-switch{opacity:0!important;pointer-events:none!important;transition:opacity .5s}`;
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
  let door: Promise<WorkDoor> | null = null, work: Work | null = null, busy = false, came: (() => void) | null = null, title = '';
  const ask = (): Promise<WorkDoor> => (door ??= WORKS[seat.work]!().catch((e: unknown) => { door = null; throw e; }));
  const up = (): void => {
    work?.hide();
    host.classList.remove('rm-sitting'); document.documentElement.classList.remove('rm-at-work');
    document.title = title;
    on.up();
    const done = (): void => { layer.hidden = true; layer.close(); layer.style.opacity = ''; busy = false; };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) done();
    else layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 900, easing: 'ease-in-out', fill: 'forwards' }).finished.then((a) => { done(); a.cancel(); }, done);
  };
  const sit = (): void => {
    if (busy || signal.aborted) return;
    busy = true; title = document.title;
    const when = new Promise<void>((r) => { came = r; });
    on.sit();
    host.classList.add('rm-sitting'); document.documentElement.classList.add('rm-at-work');
    layer.hidden = false; layer.show();
    const opened = work ? when.then(() => { work!.show(); layer.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' }); }) : ask().then((d) => d.open(layer, { when, up, since: year })).then((w) => { if (signal.aborted) w.leave(); else work = w; });
    /* the room stands still only when both the work has come in and the eye has sat down: stopped sooner, the eye would never arrive (LAB-8) */
    Promise.all([opened, when]).then(() => { if (!signal.aborted) setTimeout(() => { if (busy) on.seated(); }, 1300); }, (e: unknown) => {
      console.error(e); layer.hidden = true; layer.close(); host.classList.remove('rm-sitting'); document.documentElement.classList.remove('rm-at-work'); busy = false; on.up();
    });
  };
  b.addEventListener('click', sit);
  signal.addEventListener('abort', () => { work?.leave(); work = null; document.documentElement.classList.remove('rm-at-work'); });
  return {
    sit,
    /** the eye has come to the seat */
    arrived(): void { came?.(); came = null; },
    /** the page takes the eye elsewhere: the viewer stands up first */
    rise(): void { if (busy) up(); },
    get sitting(): boolean { return busy; },
    ahead(): void { void ask().then((d) => d.ahead(), () => {}); },
    /** each frame: the place on the screen, −1..1 */
    place(x: number, y: number, front: boolean, shown: boolean): void {
      const p = wordsAt(x, y, front), w = host.clientWidth, h = host.clientHeight, half = b.offsetWidth / 2 + 8;
      b.style.opacity = shown && !busy ? '1' : '0'; b.style.pointerEvents = shown && !busy ? '' : 'none';
      b.dataset.aside = String(p.aside);
      b.style.transform = `translate(${Math.max(half, Math.min(w - half, p.x * w)).toFixed(1)}px,${(p.y * h).toFixed(1)}px) translate(-50%,-100%)`;
    },
  };
}
