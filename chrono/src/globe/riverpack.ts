/* globe/riverpack.ts — the rivers as a file beside the page: for each river its rank, its count of numbers and its numbers (the
   first point in units, then the steps), as zig-zag varints in base64 — a third of the list's weight as JSON. vite.config.ts packs
   them from tools/build-geo.mjs's list; globe/linework.ts draws them. No three.js here: the build reads this file too. */

export interface RiverData { unit: number; rivers: { r: number; c: number[] }[] }
export interface RiverFile { format: string; source: string; unit: number; count: number; data: string }

export function packRivers(list: RiverData & { source?: string }): RiverFile {
  const bytes: number[] = [];
  const put = (v: number): void => { let z = v < 0 ? -2 * v - 1 : 2 * v; while (z >= 0x80) { bytes.push((z % 0x80) | 0x80); z = Math.floor(z / 0x80); } bytes.push(z); };
  for (const r of list.rivers) { put(r.r); put(r.c.length); for (const v of r.c) put(v); }
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.slice(i, i + 0x8000));
  return {
    format: 'chronoglobe rivers v1: base64 of zig-zag varints; a river is its rank, its count of numbers and its numbers (the first point in units, then the steps)',
    source: list.source ?? '', unit: list.unit, count: list.rivers.length, data: btoa(s),
  };
}

/** The rivers back from their file; the plain list (tools/build-geo.mjs) is taken as it is. */
export function riversOf(raw: unknown): RiverData {
  const r = raw as { unit?: unknown; data?: unknown; rivers?: unknown } | null;
  if (r && typeof r.unit === 'number' && Array.isArray(r.rivers)) return r as RiverData;
  if (!r || typeof r.unit !== 'number' || typeof r.data !== 'string') throw new Error('rivers: no data');
  const s = atob(r.data), rivers: RiverData['rivers'] = [];
  let i = 0;
  const next = (): number => {
    let z = 0, scale = 1, b = 0;
    do { b = s.charCodeAt(i++); z += (b & 0x7f) * scale; scale *= 0x80; } while (b & 0x80);
    return z % 2 ? -(z + 1) / 2 : z / 2;
  };
  while (i < s.length) {
    const rank = next(), n = next(), c = new Array<number>(n);
    for (let k = 0; k < n; k++) c[k] = next();
    rivers.push({ r: rank, c });
  }
  return { unit: r.unit, rivers };
}
