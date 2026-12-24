/* H-12: «Чем кончилось» — what became of the historical people of the 1:1 scenes. */
import { describe, expect, it } from 'vitest';
import { FATES, fateOf } from '../src/field3d/room/fates';
import { LIKENESSES, likenessOf } from '../src/field3d/room/likeness';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { judgeHost } from '../src/core/whitelist';

describe('the fates of the people one meets', () => {
  it('one line to a person, each a person whose likeness we have, short, and resting on a book', () => {
    expect(new Set(FATES.map((f) => f.id)).size).toBe(FATES.length);
    const known = new Set(LIKENESSES.map((l) => l.id));
    for (const f of FATES) {
      expect(known, f.id).toContain(f.id);
      expect(f.text.length, f.id).toBeLessThanOrEqual(190);
      expect(f.text, f.id).not.toMatch(/—.*—|\bнеизвестн/);
      expect(f.source, f.id).toMatch(/С\. \d+|Статья «/);
      expect(judgeHost(f.url), f.id).toBe('trusted');
    }
  });
  it('says the year of a death as the likeness has it', () => {
    for (const f of FATES) {
      const died = likenessOf(f.id)!.died, said = [...f.text.matchAll(/[Уу]мер(?:ла)?[^.]*?(1[789]\d\d)/g)].map((m) => Number(m[1]));
      if (died && said.length) expect(said.at(-1), f.id).toBe(died);
    }
  });
  it('is told in the scenes, and kept back where the scene itself leads to the end', async () => {
    const met = new Set<string>();
    for (const load of Object.values(ROOM_SCENES)) {
      const s = await load();
      for (const p of s.people ?? []) { const l = likenessOf(p.id); if (l && !p.fiction && fateOf(l.id, s.id)) met.add(l.id); }
    }
    expect(met.size).toBeGreaterThan(40);
    expect(fateOf('nicholas-ii', 'pskov-1917')).toBeDefined();
    expect(fateOf('nicholas-ii', 'ipatiev-1918')).toBeUndefined();
  }, 60000);
});
