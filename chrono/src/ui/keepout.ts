/* ui/keepout.ts — the page's own panels and buttons, as boxes on the screen that no name on the ground may lie under (A-32).

   A name of the ground (a suburb, a gate, a village) is set where its sign is, but it gives way to the strip of tabs at the top, the
   line of time at the foot, the cities' switch, a city's menu and the buttons of the ground's own places: a name under a panel is
   a name no one can read, and a name under a button reads as the button's. The boxes are read off the page at most every 400 ms
   (one layout read for the set), so a frame pays nothing for them. */
export interface Rect { x: number; y: number; w: number; h: number }

/** what keeps its room: the strip of tabs, the line of time, the switch, a city's menu and bar, the door to the links, and anything
 *  that asks for it with `data-keepout`; the ground's own place buttons are added for the names (not for the buttons themselves) */
const PANELS = '.cg-top, .cg-ts, .cg-switch, .eu-bar, .cg-links-open, [data-keepout]';
const SPOTS = '[data-eu=spot], .cg-spot-on[data-door]';
const cache = new Map<string, { at: number; boxes: Rect[] }>();

function read(sel: string, now: number): Rect[] {
  const c = cache.get(sel);
  if (c && now - c.at < 400) return c.boxes;
  const out: Rect[] = [];
  for (const el of document.querySelectorAll<HTMLElement>(sel)) {
    if (el.hidden || el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) < 0.05) continue;
    out.push({ x: r.left - 6, y: r.top - 4, w: r.width + 12, h: r.height + 8 });
  }
  cache.set(sel, { at: now, boxes: out });
  return out;
}

/** the panels alone: what a place button of the ground keeps clear of */
export function panels(now = performance.now()): readonly Rect[] { return read(PANELS, now); }

/** the panels and the ground's place buttons: what a name of the ground keeps clear of */
export function keepout(now = performance.now()): readonly Rect[] { return [...read(PANELS, now), ...read(SPOTS, now)]; }
