/* H-38 — the people of a battlefield seen from an arm's length (field3d/vignettes.ts, data/stories/<battle>.ts): their stories hold together as those of the
   1:1 scenes do, every doing says where it comes from, the words are in quotation marks and short enough to be read in passing, and none stands in another. */
import { describe, expect, it } from 'vitest';
import { withStories } from '../src/core/stories';
import { SOURCES, VIGNETTES } from '../src/data/stories/borodino-1812';
import { beatAt, placeAt } from '../src/field3d/room/gait';
import type { Figure, RoomScene } from '../src/types/sandbox';

const known = new Set(SOURCES.map((s) => s.id as string));
const cast = VIGNETTES.map((v) => ({ v, people: withStories({ id: v.id, people: v.people } as unknown as RoomScene, v.tales).people! as Figure[] }));

describe('people among the ranks (H-38)', () => {
  it('each is there in its hours, and no name stands in two places at once', () => {
    for (const { v } of cast) { expect(v.from, v.id).toBeLessThan(v.to); expect(new Set(v.people.map((p) => p.id)).size, v.id).toBe(v.people.length); }
    for (const a of cast) for (const b of cast) if (a !== b && a.v.from < b.v.to && b.v.from < a.v.to) expect(a.v.people.filter((p) => b.v.people.some((q) => q.id === p.id)), `${a.v.id} ${b.v.id}`).toEqual([]);
  });
  it('every person and doing names its source, and says what is ours', () => {
    for (const { v, people } of cast) for (const p of people) for (const n of [p.note, ...(p.does ?? []).map((d) => d.note)]) {
      expect(n?.text, `${v.id} ${p.id}`).toBeTruthy(); expect(n!.basis, n!.text).toBeTruthy(); expect(n!.provenance.length, n!.text).toBeGreaterThan(0);
      for (const q of n!.provenance) expect(known.has(q.sourceId), `${p.id}: ${q.sourceId}`).toBe(true);
    }
  });
  it('what is said is quoted, and can be read in passing', () => {
    let n = 0;
    for (const { people } of cast) for (const p of people) for (const d of p.does ?? []) if (d.says) { n++; expect(d.says, p.id).toMatch(/^«.+»\.?$/); expect(d.says.length, d.says).toBeLessThan(110); expect(d.note.evidence, d.says).not.toBe('reconstruction'); }
    expect(n).toBeGreaterThan(6);
  });
  it('all have a part, walk no faster than a man, and keep out of one another', () => {
    for (const { v, people } of cast) {
      for (const p of people) if (v.tales.stories.some((s) => s.cast[p.id])) expect([...Array(80).keys()].some((t) => beatAt(p, t)), `${v.id} ${p.id}`).toBe(true);
      for (let t = 0; t < 600; t += 0.5) {
        const at = people.map((p) => placeAt(p, t)), next = people.map((p) => placeAt(p, t + 0.5));
        at.forEach((a, i) => { expect(Math.hypot(a.x - next[i]!.x, a.z - next[i]!.z) / 0.5, `${people[i]!.id} at ${t}`).toBeLessThan(2.2);
          for (let j = i + 1; j < at.length; j++) expect(Math.hypot(a.x - at[j]!.x, a.z - at[j]!.z), `${v.id}: ${people[i]!.id}, ${people[j]!.id} at ${t}`).toBeGreaterThan(0.42); });
      }
    }
  });
});
