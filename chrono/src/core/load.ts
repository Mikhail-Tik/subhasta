/* core/load.ts — the door a cartridge comes in by.

   The full check (shapes, ranges, dates in two styles, a provenance behind every node, the white list of sources, the rule of three)
   runs before a build, on the whole cartridge: `npm run check:era`. At run time the page only makes sure it was handed a cartridge
   of the version it understands. The page opens a cartridge by its core and reads the shelves when they are asked for (openEra);
   the tests and the tools open it whole (loadEra). */
import type { SynchronyCartridge } from '../types/chronoglobe';
import { type EraIndex, indexEra } from './era';
import { type EraCore, type Shelf, type ShelfName, openLibrary } from './shelves';

const VERSIONS = new Set(['2.0', '2.1', '2.2', '2.3', '2.4', '2.5', '2.6', '2.7', '2.8', '2.9']);

function checked(input: unknown): SynchronyCartridge {
  const pkg = input as SynchronyCartridge;
  if (!pkg || !VERSIONS.has(pkg.schemaVersion) || !Array.isArray(pkg.chapters) || !pkg.chapters.length || !Array.isArray(pkg.sources)) {
    throw new Error('Картридж не прочитан: ожидается схема 2.0–2.9 с главами и библиотекой источников.');
  }
  return pkg;
}

/** A whole cartridge: every shelf in from the start; `epoch` — what lies beside it (core/epoch.ts), if the caller has it. */
export function loadEra(input: unknown, epoch?: unknown): EraIndex {
  return indexEra(checked(input), undefined, epoch);
}

/** A cartridge by its core; `read` brings a shelf (a file beside the page) when something first asks for it. */
export function openEra(core: EraCore, read: (name: ShelfName) => Promise<Shelf>): EraIndex {
  if (!core || typeof core !== 'object' || !core.cartridge || !core.inventory || !core.library) throw new Error('Ядро картриджа не прочитано.');
  /* the core's file holds its library as two lines (core/shelves.ts packLibrary); a core cut in memory, as a list */
  core.library = openLibrary(core.library as Parameters<typeof openLibrary>[0]);
  const pkg = checked(core.cartridge);
  /* the grid and its pictures stand on a shelf; until it is read they are empty lists, as the schema has them */
  pkg.synchrony ??= [];
  pkg.artworks ??= [];
  return indexEra(pkg, { core, read });
}
