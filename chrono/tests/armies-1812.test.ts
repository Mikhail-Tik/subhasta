/* Z-8: the men of 1812 as the lists and the regulations have them (data/research/armies-1812): officers of the Russian infantry without
   moustaches (allowed them only in 1832), soldiers under arms without beards, nobody taller than the Guard's own rule, 12 vershoks over
   two arshins (195.6 cm). The militia, the peasants and the workmen keep their beards. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { likenessOf } from '../src/field3d/room/likeness';
import { DRESSES } from '../src/field3d/room/people';

type Band = { from_cm: number; to_cm: number; pct: number };
const table = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'armies-1812', 'demography.json'), 'utf8')) as {
  sources: Record<string, unknown>;
  russia: { height: { privates: { value: Band[] }; recruits: { value: Band[] }; guard_rule: { value: { max_cm: number } } } };
};
const SOLDIERS = ['grenadier-1812', 'grenadier-coat-1812', 'guard-horse-gunner-1812', 'fr-guard-grenadier'] as const;
const OFFICERS = ['general-1812', 'guard-horse-officer-1812'] as const;
/** the generals of the Russian infantry with a likeness record (Wittgenstein wore the hussars' moustache: light cavalry had it by right) */
const INFANTRY = ['kutuzov', 'barclay', 'bagration', 'raevsky', 'dokhturov', 'konovnitsyn', 'vorontsov', 'baggovut', 'ostermann', 'ermolov', 'toll'];

describe('the armies of 1812', () => {
  it('no moustache on an officer of the Russian infantry', () => {
    for (const d of OFFICERS) { expect(DRESSES[d].extras, d).not.toContain('moustache'); expect(!!DRESSES[d].beard, d).toBe(false); }
    for (const id of INFANTRY) { const l = likenessOf(id); expect(l, id).toBeDefined(); expect(!!l!.moustache || !!l!.beard, id).toBe(false); }
  });

  it('no beard on a soldier under arms', () => {
    for (const d of SOLDIERS) expect(!!DRESSES[d].beard, d).toBe(false);
  });

  it('no soldier of the scenes of 1812 taller than the Guard took, nor shorter than the lists know', async () => {
    const max = table.russia.height.guard_rule.value.max_cm / 100, min = table.russia.height.privates.value.find((b) => b.pct > 0)!.from_cm / 100;
    const men = new Set<string>([...SOLDIERS, ...OFFICERS, 'militia-1812', 'fr-guard-chasseur', 'fr-general']), off: string[] = [];
    let seen = 0;
    for (const [id, read] of Object.entries(ROOM_SCENES)) {
      if (!id.includes('1812')) continue;
      for (const f of (await read()).people ?? []) {
        if (!men.has(f.dress) || f.height === undefined) continue;
        seen++;
        if (f.height > max || f.height < min) off.push(`${id}/${f.id}: ${f.height}`);
      }
    }
    expect(off).toEqual([]);
    expect(seen).toBeGreaterThan(80);
  }, 60000);

  it('the shares of the table add up to a hundred', () => {
    for (const k of ['privates', 'recruits'] as const) expect(table.russia.height[k].value.reduce((s, b) => s + b.pct, 0), k).toBeCloseTo(100, 0);
  });
});
