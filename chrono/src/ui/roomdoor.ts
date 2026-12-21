/* ui/roomdoor.ts — the door of the reading room: the addresses of its pages, and what the strip and the globe show of it before it
   is opened (the count of the moment's documents, the regions' pins). The room itself (ui/room.ts) is a part of the page read when it
   is first opened; this file is in the first screen. */
import type { EraIndex } from '../core/era';
import type { PinSpec } from '../globe/pins';
import type { Lens } from '../types/chronoglobe';

export const INDEX_KINDS = ['home', 'people', 'forces', 'weapons', 'uniforms', 'docs', 'battles', 'chronicle', 'sources', 'textbook', 'articles', 'archive', 'lessons', 'epoch'] as const;
export type IndexKind = typeof INDEX_KINDS[number];
export type Route =
  | { kind: 'day'; region?: string; lens?: Lens | 'all' } | { kind: 'doc'; id: string } | { kind: 'person'; id: string } | { kind: 'unit'; id: string }
  | { kind: 'weapon'; id: string; with?: string } | { kind: 'uniform'; id: string; with?: string } | { kind: 'battle'; id: string }
  | { kind: 'event'; id: string } | { kind: 'index'; what: IndexKind } | { kind: 'exam' };

/* a page's address: one letter and the id, the only kind of fragment an artifact keeps */
export function hashOf(r: Route): string {
  switch (r.kind) {
    case 'day': return 'v'; case 'exam': return 'x'; case 'doc': return `n-${r.id}`; case 'person': return `p-${r.id}`; case 'unit': return `u-${r.id}`;
    /* two things side by side: the second after a double hyphen (no id of the cartridges holds one) */
    case 'weapon': return `w-${r.id}${r.with ? `--${r.with}` : ''}`; case 'uniform': return `f-${r.id}${r.with ? `--${r.with}` : ''}`; case 'battle': return `b-${r.id}`; case 'event': return `e-${r.id}`;
    case 'index': return `i-${r.what}`;
  }
}
export function routeOfHash(hash: string): Route | null {
  const h = hash.replace(/^#/, '');
  if (h === 'v') return { kind: 'day' };
  if (h === 'x') return { kind: 'exam' };
  const m = /^([nupwfbei])-(.+)$/.exec(h);
  if (!m) return null;
  let id = m[2]!;
  try { id = decodeURIComponent(id); } catch { return null; }   /* a link pasted from a messenger may come encoded, or cut */
  const pair = (kind: 'weapon' | 'uniform'): Route => {
    const [one, other] = id.split('--');
    return other ? { kind, id: one!, with: other } : { kind, id };
  };
  switch (m[1]) {
    case 'n': return { kind: 'doc', id }; case 'p': return { kind: 'person', id }; case 'u': return { kind: 'unit', id }; case 'w': return pair('weapon');
    case 'f': return pair('uniform'); case 'b': return { kind: 'battle', id }; case 'e': return { kind: 'event', id };
    case 'i': return (INDEX_KINDS as readonly string[]).includes(id) ? { kind: 'index', what: id as IndexKind } : { kind: 'index', what: 'home' };
  }
  return null;
}


/** The regions that speak in a chapter, with the count of their documents, at their places in it: the pins on the globe. */
export function pinsOf(ix: EraIndex, chapterIndex: number): PinSpec[] {
  const by = new Map<string, number>();
  for (const n of ix.gridOf(chapterIndex)) by.set(n.regionId, (by.get(n.regionId) ?? 0) + 1);
  const specs: PinSpec[] = [];
  for (const r of ix.regions) {
    const count = by.get(r.id), place = ix.regionPlace(r.id, chapterIndex);
    if (count && place) specs.push({ id: r.id, name: r.name, count, lat: place.coord.lat, lng: place.coord.lng });
  }
  return specs;
}
