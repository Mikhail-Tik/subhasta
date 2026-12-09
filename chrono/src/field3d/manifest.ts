/* field3d/manifest.ts — the measured grounds a cartridge has, as the page first reads them: which files, what grid, made how.

   Light on purpose: the page reads the list on its first screen (the doors onto the ground, the navigator), and the engine of the
   ground (field3d/ground.ts and the rest) comes only when a ground is opened. */

export interface GroundManifest {
  battleId: string;
  name: string;
  /** `ground`: the grid file of the heights and the marks (field3d/gridfile.ts; an older JSON with both in base64 is read too);
      `life`: the streets' life by the date (field3d/life.ts), when the ground has one (tools/gen_life_1812.py names it) — no file is
      asked for otherwise */
  files: { ground: string; streams: string; life?: string };
  grid: { cols: number; rows: number; north: number; west: number; stepLat: number; stepLng: number; pixel: string; cellMetres: [number, number] };
  origin: { lat: number; lng: number };
  heights: { base: number; unit: number; min: number; max: number; datum: string; encoding: string };
  marks: Record<string, string>;
  stats: { coverShare: number; waterShare: number; stepMedian: number | null; stepIQR: [number, number] | null; stepSamples: number; streamKm2: number };
  source: { title: string; author: string; kind: string; url: string; licence: string; sha256: string; notice: string; disclaimer: string; what: string };
  method: string[];
  sha256: Record<string, string>;
  /** false: no narrator's recordings for this ground */
  voice?: boolean;
  /** false: the film's titles offer no door onto this ground (a city, not a battle); it opens from its plan and by its link */
  door?: boolean;
}

const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);
const str = (v: unknown): v is string => typeof v === 'string' && v.length > 0;
/** The grounds of a cartridge, those whose manifest is whole; a broken one is left out (and said so in the console). */
export function readGrounds(raw: unknown): GroundManifest[] {
  const list = (raw as { grounds?: unknown } | null)?.grounds;
  if (!Array.isArray(list)) return [];
  return list.filter((g): g is GroundManifest => {
    const m = g as Partial<GroundManifest>;
    const good = !!m && str(m.battleId) && !!m.files && str(m.files.ground) && str(m.files.streams)
      && !!m.grid && num(m.grid.cols) && num(m.grid.rows) && num(m.grid.north) && num(m.grid.west) && num(m.grid.stepLat) && num(m.grid.stepLng)
      && !!m.origin && num(m.origin.lat) && num(m.origin.lng) && !!m.heights && num(m.heights.base) && num(m.heights.unit)
      && !!m.source && str(m.source.notice) && str(m.source.url);
    if (!good) console.warn('ground manifest skipped', m?.battleId);
    return good;
  });
}
