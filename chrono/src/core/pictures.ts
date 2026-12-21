/* core/pictures.ts — the museum pictures of a cartridge's chapters and of its epoch's events (v70).

   They lie beside the page as one file, field/pictures-<eraId>.json under the textures folder, written by tools/wire_pics_1812.py
   from the harvest of tools/harvest_pics.py: each picture with the institution that holds it, the object's page there, the rights
   line as the institution gives it and the address of its full-resolution original. Nothing is shown that the file does not hold;
   a page without the file has no pictures, and nothing else changes. */

/** One picture, as the harvest recorded it. `src` and `th` are relative to the textures folder. */
export interface MuseumPicture {
  key: string;
  src: string;
  th?: string;
  page: string;                       // the object's page at the institution
  inst: { en?: string; ru?: string };
  lic: string;                        // the rights line, the institution's own words
  u?: string;                         // the full-resolution original at the institution
  author?: string;
  year?: number;
  date?: string;
  title?: string;                     // the title as the institution writes it
  cap?: { en?: string | null; ru?: string | null };
  medium?: string | null;
  id?: string | null;                 // call number or object number
  w?: number; h?: number;             // the web copy
  w0?: number; h0?: number;           // the original, where the harvest read it
  beat?: string; event?: string;      // in a chapter's list: the epoch's event the picture belongs to, and its name
}
export interface PictureFile {
  chapters: Record<string, MuseumPicture[]>;
  beats: Record<string, MuseumPicture[]>;
}

const asked = new Map<string, Promise<PictureFile | null>>();
/** The file, read once per cartridge; null where the page has none. */
export function loadPictures(textures: string, eraId: string): Promise<PictureFile | null> {
  let p = asked.get(eraId);
  if (!p) {
    p = fetch(`${textures}field/pictures-${eraId}.json`).then((r) => (r.ok ? (r.json() as Promise<unknown>) : null)).then(sane).catch(() => null);
    asked.set(eraId, p);
  }
  return p;
}

/** Only well-formed rows pass: a picture without its page, its rights line or its file is not shown. */
export function sane(raw: unknown): PictureFile | null {
  if (!raw || typeof raw !== 'object') return null;
  const r = raw as Partial<PictureFile>;
  const ok = (p: unknown): p is MuseumPicture => {
    const q = p as MuseumPicture;
    return !!q && typeof q.key === 'string' && typeof q.src === 'string' && /^https:\/\//.test(q.page ?? '') && typeof q.lic === 'string' && q.lic.length > 0
      && !/^(?:[a-z]+:|\/\/)/i.test(q.src) && (q.u === undefined || /^https:\/\//.test(q.u));
  };
  const clean = (m: unknown): Record<string, MuseumPicture[]> => {
    const out: Record<string, MuseumPicture[]> = {};
    if (!m || typeof m !== 'object') return out;
    for (const [k, v] of Object.entries(m as Record<string, unknown>)) {
      const list = Array.isArray(v) ? v.filter(ok) : [];
      if (list.length) out[k] = list;
    }
    return out;
  };
  const f = { chapters: clean(r.chapters), beats: clean(r.beats) };
  return Object.keys(f.chapters).length || Object.keys(f.beats).length ? f : null;
}

/** A chapter's pictures, then those of the events the chapter holds (no picture twice). */
export function picturesOf(file: PictureFile | null, chapterId: string, beatIds: readonly string[] = []): MuseumPicture[] {
  if (!file) return [];
  const seen = new Set<string>(), out: MuseumPicture[] = [];
  for (const p of [...(file.chapters[chapterId] ?? []), ...beatIds.flatMap((b) => file.beats[b] ?? [])]) {
    if (seen.has(p.key)) continue;
    seen.add(p.key); out.push(p);
  }
  return out;
}

/** The caption on the screen: the Russian title, else the institution's own. */
export const titleOf = (p: MuseumPicture): string => p.cap?.ru || p.title || p.cap?.en || '';
/** «Автор · дата» as the record gives them; the date line of the harvest wins over the bare year. */
export const makerOf = (p: MuseumPicture): string => [p.author?.split(';')[0]?.trim(), p.date || (p.year ? String(p.year) : '')].filter(Boolean).join(' · ');
export const instOf = (p: MuseumPicture): string => p.inst.ru || p.inst.en || '';
