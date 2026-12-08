/* «Находки»: every find stands on a record of the cartridge; what is met is a function of the film's moment. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkFinds, findsAt, nextOf, readFinds, recordOf } from '../src/core/finds';
import { entityOf } from '../src/core/links';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';

const ix = loadEra(era1812);
const finds = readFinds(JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', 'eras', '1812', 'finds.generated.json'), 'utf8')));

describe('finds', () => {
  it('are forty and more, denser at Borodino, in Moscow and at Smolensk, each on a record with a known source', () => {
    expect(checkFinds(ix, finds)).toEqual([]);
    expect(finds.length).toBeGreaterThanOrEqual(40);
    const on = (id: string): number => finds.filter((f) => f.battleId === id).length;
    expect(on('borodino')).toBeGreaterThanOrEqual(10); expect(on('moscow')).toBeGreaterThanOrEqual(10); expect(on('smolensk')).toBeGreaterThanOrEqual(5);
  });
  it('quote their records and never reword them', () => {
    for (const f of finds) {
      const rec = recordOf(ix, f) as Record<string, unknown>;
      if (f.kind === 'words') {
        const ex = (rec.excerpt as { text: string; translation?: { text: string } });
        const said = /^«(.*?)…?»/s.exec(f.text)![1]!.replace(/„/g, '«').replace(/“/g, '»');
        expect((ex.translation?.text ?? ex.text).replace(/\s+/g, ' ').startsWith(said) || ex.text.replace(/\s+/g, ' ').startsWith(said), f.id).toBe(true);
      }
      if (f.kind === 'air') { expect(f.text.replace(/…$/, '')).toBe((rec.text as string).slice(0, f.text.replace(/…$/, '').length)); expect(f.evidence).toBe(rec.evidence); }
      if (f.kind === 'fire') expect(f.evidence).toBe(rec.evidence);
    }
  });
  it('are met by the moment: a chapter on the globe, a minute on a battle', () => {
    const globe = findsAt(ix, finds, { chapterId: 'borodino' });
    expect(globe.length).toBeGreaterThan(5);
    expect(globe.every((f) => f.chapterId === 'borodino')).toBe(true);
    const fog = finds.find((f) => f.id === 'a-fog-morning-26')!;
    expect(findsAt(ix, finds, { chapterId: 'borodino', battleId: 'borodino', minute: 5 * 60 }).includes(fog)).toBe(true);
    expect(findsAt(ix, finds, { chapterId: 'borodino', battleId: 'borodino', minute: 15 * 60 }).includes(fog)).toBe(false);
    expect(findsAt(ix, finds, { chapterId: 'borodino', battleId: 'borodino', minute: 5 * 60 })).toEqual(findsAt(ix, finds, { chapterId: 'borodino', battleId: 'borodino', minute: 5 * 60 }));
    expect(findsAt(ix, finds, { chapterId: 'moscow', battleId: 'borodino', minute: 300 }).every((f) => f.battleId === 'borodino')).toBe(true);
  });
  it('lead on by one tie of the graph', () => {
    let led = 0;
    for (const f of finds) { const l = nextOf(ix, f); if (l) { led++; expect(entityOf(ix, l.to)).toBeDefined(); expect(l.basis.provenance.length).toBeGreaterThan(0); } }
    expect(led).toBeGreaterThan(finds.length * 0.8);
  });
});
