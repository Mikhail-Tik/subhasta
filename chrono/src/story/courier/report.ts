/* story/courier/report.ts — the rider's own report beside the real one (board F-45). At the end of the way he puts a few of
   the things he has seen into a short report, and sees beside it what Kutuzov's report of 27 August says — in the words the
   cartridge carries (the synchrony node `c10-severnaya-pochta-borodino`: Bogdanovich, vol. 2, pp. 229–230) — and what the
   newspaper left out when it printed it. Nothing is judged right or wrong: the two are laid side by side. */
import type { Provenance } from '../../types/chronoglobe';
import { FACTS } from './facts';

export const REAL = {
  /** the cartridge's own excerpt of the report */
  text: 'Сражение было общее и продолжалось до самой ночи; потеря с обеих сторон велика; урон неприятельский, судя по упорным его атакам на нашу укрепленную позицию, должен весьма наш превосходить. Войска Вашего Императорскаго Величества сражались с неимоверною храбростию: батареи переходили из рук в руки',
  by: 'М. И. Кутузов — Александру I, 27 августа (8 сентября) 1812 года',
  after: 'Рапорт прочитан в Невском монастыре 30 августа (11 сентября) и напечатан в «Северной почте» № 70 от 31 августа (12 сентября) 1812 г. — без строк об отступлении за Можайск.',
  provenance: { sourceId: 'c10-bogdanovich-t2-1859-doc', citationDetail: 'т. 2, с. 229–230 (рапорт от 27 августа 1812 г.; «Северная почта», 1812, № 70)', certainty: 'S' } as Provenance,
  node: 'c10-severnaya-pochta-borodino',
} as const;

/** how each thing the rider may say stands to the report: in its words; in the report but cut when it was printed; not in the
 *  part of the report the cartridge carries (nothing is said of what the rest of it holds); or the writer's own name */
export type Standing = 'in-report' | 'cut-in-print' | 'not-in-excerpt' | 'its-author';
export const STANDING: Readonly<Record<string, Standing>> = {
  commander: 'its-author', 'first-army': 'not-in-excerpt', 'left-wing': 'not-in-excerpt', 'all-day': 'in-report', losses: 'in-report', batteries: 'in-report',
  fleches: 'not-in-excerpt', retreat: 'cut-in-print', sealed: 'not-in-excerpt',
};
const WORD: Record<Standing, string> = {
  'in-report': 'есть в рапорте',
  'cut-in-print': 'было в рапорте — и выпущено при печати в «Северной почте»',
  'not-in-excerpt': 'в выдержке рапорта, которая есть в пакете, этого нет',
  'its-author': 'рапорт писан от его имени',
};

export interface Row { fact: string; yours: string; standing: Standing; word: string }
export interface Compared { rows: Row[]; /** what the report says that the rider's does not */ missing: Row[] }
/** The rider's report — the things he chose, in his order — beside the real one. */
export function compare(picked: readonly string[]): Compared {
  const row = (id: string): Row | null => { const f = FACTS.find((x) => x.id === id), s = STANDING[id]; return f && s ? { fact: id, yours: f.said, standing: s, word: WORD[s] } : null; };
  const rows = [...new Set(picked)].map(row).filter((r): r is Row => !!r);
  const missing = FACTS.filter((f) => (STANDING[f.id] === 'in-report' || STANDING[f.id] === 'cut-in-print') && !picked.includes(f.id)).map((f) => row(f.id)!);
  return { rows, missing };
}
