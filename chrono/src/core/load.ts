/* core/load.ts — the door a cartridge comes in by.

   The full check (shapes, ranges, dates in two styles, a provenance behind every node, the white list of sources, the rule of three)
   runs before a build: `npm run check:era`. At run time the page only makes sure it was handed a cartridge of the version it
   understands. */
import type { SynchronyCartridge } from '../types/chronoglobe';
import { type EraIndex, indexEra } from './era';

export function loadEra(input: unknown): EraIndex {
  const pkg = input as SynchronyCartridge;
  if (!pkg || (pkg.schemaVersion !== '2.0' && pkg.schemaVersion !== '2.1' && pkg.schemaVersion !== '2.2' && pkg.schemaVersion !== '2.3' && pkg.schemaVersion !== '2.4') || !Array.isArray(pkg.chapters) || !pkg.chapters.length || !Array.isArray(pkg.sources)) {
    throw new Error('Картридж не прочитан: ожидается схема 2.0–2.4 с главами и библиотекой источников.');
  }
  return indexEra(pkg);
}
