/* core/load.ts — the door an era package comes in by.

   The full check (shapes, ranges, dates in two styles, a source behind every number) runs before a build: `npm run check:era`.
   At run time the page only makes sure it was handed a package of the version it understands. */
import type { HistoricalEraPackage } from '../types/chronoglobe';
import { type EraIndex, indexEra } from './era';

export function loadEra(input: unknown): EraIndex {
  const pkg = input as HistoricalEraPackage;
  if (!pkg || pkg.schemaVersion !== '1.0' || !Array.isArray(pkg.chapters) || !pkg.chapters.length) {
    throw new Error('Пакет эпохи не прочитан: ожидается схема 1.0 с главами.');
  }
  return indexEra(pkg);
}
