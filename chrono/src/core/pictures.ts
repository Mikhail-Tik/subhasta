/* core/pictures.ts — the museum pictures of a cartridge's chapters and of its epoch's events (v70).

   They lie beside the page as one file, field/pictures-<eraId>.json under the textures folder, written by tools/wire_pics_1812.py
   from the harvest of tools/harvest_pics.py: each picture with the institution that holds it, the object's page there, the rights
   line as the institution gives it and the address of its full-resolution original. Nothing is shown that the file does not hold;
   a page without the file has no pictures, and nothing else changes. */

import { fetchRetry } from './retry';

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
    /* a broken read is tried again (core/retry.ts), and one that still fails is not remembered: the next ask reads again */
    const ask: Promise<PictureFile | null> = fetchRetry(`${textures}field/pictures-${eraId}.json`).then((r) => (r.ok ? (r.json() as Promise<unknown>) : null)).then(sane)
      .catch(() => { if (asked.get(eraId) === ask) asked.delete(eraId); return null; });
    p = ask;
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

/** The caption on the screen: the Russian title, else the institution's own; a catalogue's «…» for a cut title stays with the record. */
export const titleOf = (p: MuseumPicture): string => (p.cap?.ru || p.title || p.cap?.en || '').replace(/\s*(?:…|\.\.\.)$/, '');
/* Roles a catalogue writes beside a name, in the languages of the nine collections; the hand that made the picture ranks first. */
const MAKERS = /^(?:artist|painter|draughtsman|drawer|caricaturist|engraver|lithographer|etcher|printmaker|prentmaker|tekenaar|schilder|creator|cartographer|photographer|sculptor|medallist|author)$/i;
const AGENTS = /^(?:publisher|uitgever|printer|drukker|vendor|verkoper|opgedragen aan|opgedragen door|dedicated to|dedicated by)$/i;

/** One name of a catalogue record as a museum label writes it: «Campe, Friedrich, 1777-1846 (artist)» → «Friedrich Campe, 1777–1846»;
 *  roles, «(vermeld op object)», places after the name and markup are left with the record. */
export function labelName(raw: string): { name: string; role: string } {
  let s = raw.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  let role = '';
  const lead = /^([a-zà-ÿ ]+):\s*/i.exec(s);
  if (lead) { role = lead[1].trim(); s = s.slice(lead[0].length); }
  s = s.replace(/\s*\((?:vermeld op object|mentioned on object)\)/gi, '');
  const paren = /\s*\(([A-Za-z ]+)\)\s*$/.exec(s);
  if (paren && (MAKERS.test(paren[1].trim()) || AGENTS.test(paren[1].trim()))) { role ||= paren[1].trim(); s = s.slice(0, paren.index); }
  const tail = /[,.]?\s+(Artist|Author)\.?$|,\s*(creator|cartographer|photographer|engraver|publisher)$/i.exec(s);
  if (tail) { role ||= (tail[1] || tail[2]); s = s.slice(0, tail.index); }
  s = s.replace(/\s*,\s*(?:Parijs|Paris|London|Amsterdam|Turnhout|Harlingen|Engeland|Nederland|Russia)$/i, '');
  s = s.replace(/^(\S+) \(([^()]*\1[^()]*)\)$/, '$2').replace(/^Francisco de Goya y Lucientes$/, 'Francisco de Goya');   // «Goya (Francisco de Goya y Lucientes)»
  s = s.replace(/\s*\((?:[A-Z][a-z]+)\)\s*(?=,)/, '').replace(/\s+,/g, ',');                                               // «Williams, Charles (Ansell) , active»
  s = s.replace(/\s*\(b\. (\d{4})\)$/, ', b. $1').replace(/^(.+), (Jr|Sr)\.$/, '$1 $2.');
  /* «Last, First[, Sir], dates» → «First Last, dates» */
  const m = /^([^,()]+),\s*([^,()0-9]+?)(?:,\s*(Sir))?(?:\s*,\s*((?:active |act\.\s?c?\.?\s?|b\. )?\d{3,4}[^,]*))?$/.exec(s);
  if (m && !/\d/.test(m[2])) {
    const first = m[2].trim(), last = m[1].trim();
    s = `${m[3] ? m[3] + ' ' : ''}${first} ${last}${m[4] ? ', ' + m[4].trim() : ''}`;
  }
  s = s.replace(/(\d{4})\s*-\s*(\d{4}|after)/g, '$1–$2').replace(/, active /, ', работал ').replace(/, b\. (\d{4})$/, ', р. $1').replace(/ and /, ' и ');
  s = s.replace(/\s*\((?:[A-Za-z]+,\s*)?(\d{4})[–-](\d{4})\)$/, ', $1–$2').replace(/\s+\(I\)$/, '');
  return { name: s.trim(), role: role.toLowerCase() };
}

/** «Автор · дата» for the label: the maker's hand before the publisher's, the name in the order a reader says it; the date line of
 *  the harvest wins over the bare year. An unnamed hand («anoniem», «Russian») gives no name. */
export const makerOf = (p: MuseumPicture): string => {
  const names = (p.author ?? '').split(';').map(labelName).filter((n) => n.name && !/^(?:anoniem|anonymous|onbekend|unknown|russian)$/i.test(n.name.split(',')[0]));
  const hand = names.find((n) => !AGENTS.test(n.role)), house = names.find((n) => /^(?:publisher|uitgever|printer|drukker)$/i.test(n.role));
  return [hand?.name ?? (house ? `изд. ${house.name}` : ''), p.date || (p.year ? String(p.year) : '')].filter(Boolean).join(' · ');
};
export const instOf = (p: MuseumPicture): string => p.inst.ru || p.inst.en || '';
