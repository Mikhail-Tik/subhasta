/* ui/here.ts — where the scene's gold place name leads (board A-9): into the 1:1 place of the same spot and the same years, where
   the time machine or a measured ground has one, else to the documents of the day. A function of the routes, the place and the year:
   nothing on the globe is taken away, the name only gains a way in. */

export interface HereRoute { id: string; title: string; year: number; engine: string; at?: [number, number] }

const R = 6371;
/** Great-circle distance in km. */
export function kmBetween(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const d2r = Math.PI / 180, dLat = (b.lat - a.lat) * d2r, dLng = (b.lng - a.lng) * d2r;
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * d2r) * Math.cos(b.lat * d2r) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(s)));
}

/** The 1:1 place nearest the scene's own (within `km` and `years`), nearest first, then nearest in years; null where none is. */
export function hereDoor(routes: readonly HereRoute[], at: { lat: number; lng: number } | null | undefined, year: number, km = 25, years = 5): HereRoute | null {
  if (!at || !Number.isFinite(year)) return null;
  let best: HereRoute | null = null, bestKm = Infinity, bestDy = Infinity;
  for (const r of routes) {
    if (!r.at || (r.engine !== 'room' && r.engine !== 'field')) continue;
    const dy = Math.abs(r.year - year);
    if (dy > years) continue;
    const d = kmBetween(at, { lat: r.at[0], lng: r.at[1] });
    if (d > km) continue;
    if (d < bestKm - 0.5 || (Math.abs(d - bestKm) <= 0.5 && dy < bestDy)) { best = r; bestKm = d; bestDy = dy; }
  }
  return best;
}

/** What the name says it does when the pointer rests on it. */
export function hereTitle(door: HereRoute | null): string {
  return door ? `Войти: ${door.title}, ${door.year} — на земле 1:1` : 'Документы этого дня';
}
