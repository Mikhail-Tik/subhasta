/* Полки «Рода войск», «Оружие», «Мундиры» (C-6): русских записей не меньше, чем записей Великой армии и её союзников. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ERA = join(__dirname, '..', 'src', 'data', 'eras', '1812');
const load = (f: string): Array<{ id: string; side?: string; sides?: string[] }> => JSON.parse(readFileSync(join(ERA, `${f}.generated.json`), 'utf8'));
const count = (f: string, side: string): number => load(f).filter((r) => r.side === side || (r.sides ?? []).includes(side)).length;

describe('полки показывают обе стороны', () => {
  for (const f of ['arms', 'equipment', 'uniforms']) {
    it(f, () => {
      expect(count(f, 'russia')).toBeGreaterThanOrEqual(count(f, 'coalition'));
    });
  }
});
