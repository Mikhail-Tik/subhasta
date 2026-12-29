/* F-44: three places of А. С. Норов's recollections set where he is to be believed — the Guard artillery in reserve on the morning of Borodino
   (data/stories/reserve-borodino-1812.ts; field3d/vignettes.ts `rolls`). The same rules as the other people among the ranks (tests/vignettes.test.ts),
   and its own: nothing is put into anyone's mouth, the one sentence of his that is quoted is the research base's, and the ball rolls as a ball does. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withStories } from '../src/core/stories';
import { VIGNETTES as FIELD } from '../src/data/stories/borodino-1812';
import { BALL, SOURCES, VIGNETTES } from '../src/data/stories/reserve-borodino-1812';
import { beatAt, placeAt } from '../src/field3d/room/gait';
import { rollAt } from '../src/field3d/vignettes';
import type { Figure, RoomScene } from '../src/types/sandbox';

const base = join(__dirname, '..', '..', 'data', 'research', 'armies-1812');
const table = JSON.parse(readFileSync(join(base, 'demography.json'), 'utf8')) as { sources: Record<string, { title: string; url?: string }>; emotions: { source: string; pages: string; witness_says: string; read: string }[] };
const readme = readFileSync(join(base, 'README.md'), 'utf8');
const v = VIGNETTES[0]!, people = withStories({ id: v.id, people: v.people } as unknown as RoomScene, v.tales).people! as Figure[];
const notes = [...people.flatMap((p) => [p.note, ...(p.does ?? []).map((d) => d.note)]), ...v.tales.stories.map((s) => s.tells)];

describe('the Guard artillery in reserve, after Норов', () => {
  it('it is there from before six till nine, by Князьково, and shares no name with the people at the flèches', () => {
    expect(v.from).toBe(345); expect(v.to).toBe(540);
    /* within some four hundred metres of the village's point of the roster (55.523763, 35.849713) */
    const north = (55.523763 - v.at.lat) * 111200, east = (35.849713 - v.at.lng) * 111200 * Math.cos((55.52 * Math.PI) / 180);
    expect(Math.hypot(north, east)).toBeLessThan(420);
    expect(new Set(v.people.map((p) => p.id)).size).toBe(v.people.length);
    for (const other of FIELD) { expect(other.id).not.toBe(v.id); if (other.from < v.to && v.from < other.to) expect(other.people.filter((p) => v.people.some((q) => q.id === p.id))).toEqual([]); }
  });

  it('every person, doing and story names Норов\'s page and says what is ours; the pages are those the research base read on the pictures', () => {
    const src = table.sources['norov-1903']!;
    expect(SOURCES[0]).toMatchObject({ id: 'norov-1903', title: src.title, url: src.url });
    const read = table.emotions.filter((e) => e.source === 'norov-1903');
    expect(read.every((e) => e.read === 'page_image')).toBe(true);
    expect(read.some((e) => e.pages === '45' && /водка в крышке манерки/.test(e.witness_says))).toBe(true);
    expect(read.some((e) => e.pages === '45' && /кланяются ядрам, старые бойцы велят не кланяться/.test(e.witness_says))).toBe(true);
    expect(readme).toMatch(/медленно катящееся ядро и рука капитана Полиньяка, с\. 45–46/);
    for (const n of notes) {
      expect(n.text).toBeTruthy(); expect(n.basis).toBeTruthy(); expect(n.provenance.length).toBeGreaterThan(0);
      for (const q of n.provenance) { expect(q.sourceId).toBe('norov-1903'); expect(q.citationDetail).toMatch(/^с\. (45|45—46|55)$/); }
      expect(['mentioned', 'reconstruction']).toContain(n.evidence);
    }
    /* each of the four stories says that the spot and the minutes are ours */
    for (const s of v.tales.stories) expect(s.tells.basis, s.id).toMatch(/место и минуты — наши/);
    expect(v.tales.stories.map((s) => s.id)).toEqual(['lid', 'bow', 'ball', 'idle']);
  });

  it('nothing is put into anyone\'s mouth; the one sentence quoted is the research base\'s, with his name', () => {
    for (const p of people) for (const d of p.does ?? []) expect(d.says, p.id).toBeUndefined();
    const said = table.emotions.find((e) => e.source === 'norov-1903' && e.pages === '55')!.witness_says;
    expect(said).toBe('«гораздо веселее под этим сильным огнём, чем в резерве»');
    const quoted = notes.flatMap((n) => [...`${n.text} ${n.basis ?? ''}`.matchAll(/«[^»]*»/g)].map((m) => m[0]));
    /* what stands in quotation marks: his sentence, and the names of a book and an article */
    for (const q of new Set(quoted)) expect(['«…гораздо веселее под этим сильным огнём, чем в резерве»', '«гораздо веселее под этим сильным огнём, чем в резерве»', '«Военной энциклопедии»', '«Бородино»']).toContain(q);
    const idle = v.tales.stories.find((s) => s.id === 'idle')!;
    expect(idle.tells.text).toContain(said.slice(1, -1)); expect(idle.tells.text).toMatch(/напишет Норов/);
    /* Captain Полиньяк is not named on the screen: his sentence is not read here word for word */
    for (const n of notes) expect(n.text).not.toMatch(/Полиньяк/);
    expect(v.tales.stories.find((s) => s.id === 'ball')!.tells.basis).toMatch(/фраза о капитане Полиньяке дословно здесь не сверена/);
  });

  it('each has one part, walks no faster than a man, and keeps out of the others', () => {
    for (const p of v.people) expect(v.tales.stories.filter((s) => s.cast[p.id]).length, p.id).toBe(1);
    for (const s of v.tales.stories) for (const [who, part] of Object.entries(s.cast)) { expect(part.steps[0]!.t, `${s.id}/${who}`).toBe(0); for (let n = 1; n < part.steps.length; n++) expect(part.steps[n]!.t, `${s.id}/${who}`).toBeGreaterThan(part.steps[n - 1]!.t); }
    for (const p of people) expect([...Array(80).keys()].some((t) => beatAt(p, t)), p.id).toBe(true);
    for (let t = 0; t < 600; t += 0.5) {
      const at = people.map((p) => placeAt(p, t)), next = people.map((p) => placeAt(p, t + 0.5));
      at.forEach((a, i) => { expect(Math.hypot(a.x - next[i]!.x, a.z - next[i]!.z) / 0.5, `${people[i]!.id} at ${t}`).toBeLessThan(2.2);
        for (let j = i + 1; j < at.length; j++) expect(Math.hypot(a.x - at[j]!.x, a.z - at[j]!.z), `${people[i]!.id}, ${people[j]!.id} at ${t}`).toBeGreaterThan(0.42); });
    }
  });

  it('the ball comes rolling, ever slower, passes a step before him as he is pulled back, and lies still; it runs nobody down', () => {
    expect(v.rolls).toEqual([BALL]);
    expect(rollAt(BALL, BALL.from - 0.1)).toBeNull(); expect(rollAt(BALL, BALL.to + 0.1)).toBeNull();
    const speed = (t: number): number => { const a = rollAt(BALL, t)!, b = rollAt(BALL, t + 0.1)!; return Math.hypot(b.x - a.x, b.z - a.z) / 0.1; };
    /* a spent ball: a brisk walk when it comes into sight, a slow step where the men are */
    expect(speed(BALL.from)).toBeGreaterThan(3); expect(speed(BALL.from)).toBeLessThan(5);
    for (let t = BALL.from; t < BALL.stops - 0.3; t += 0.5) expect(speed(t + 0.5), `at ${t}`).toBeLessThan(speed(t));
    expect(rollAt(BALL, BALL.stops + 1)!.still).toBe(true); expect(speed(BALL.stops + 1)).toBe(0);
    /* it has turned as far as it has rolled */
    const end = rollAt(BALL, BALL.stops)!; expect(end.far).toBeCloseTo(Math.hypot(BALL.path[1][0] - BALL.path[0][0], BALL.path[1][1] - BALL.path[0][1]), 6);
    /* Норов has stepped out to it when it goes by him: within two paces, slower than a walking man, and it touches no one at any moment */
    const norov = people.find((p) => p.id === 'norov')!;
    let nearest = 9, when = 0;
    for (let t = BALL.from; t < BALL.to; t += 0.1) {
      const b = rollAt(BALL, t)!;
      for (const p of people) { const q = placeAt(p, t), d = Math.hypot(q.x - b.x, q.z - b.z); expect(d, `${p.id} at ${t.toFixed(1)}`).toBeGreaterThan(0.55); if (p === norov && d < nearest) { nearest = d; when = t; } }
    }
    expect(nearest).toBeLessThan(1.6); expect(when).toBeGreaterThan(30.5); expect(when).toBeLessThan(34.5); expect(speed(when)).toBeLessThan(1.3);
    /* and at the end it settles into the ground, not vanishing at a stroke */
    expect(rollAt(BALL, BALL.to - 7)!.sunk).toBe(0); expect(rollAt(BALL, BALL.to - 3)!.sunk).toBeGreaterThan(0.3); expect(rollAt(BALL, BALL.to - 0.01)!.sunk).toBeGreaterThan(0.99);
  });

  it('the field reads this file beside the other', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'field3d', 'vignettes.ts'), 'utf8');
    expect(src).toContain("import('../data/stories/borodino-1812'), import('../data/stories/reserve-borodino-1812')");
    expect(src).toContain('VIGNETTES: [...a.VIGNETTES, ...b.VIGNETTES], SOURCES: [...a.SOURCES, ...b.SOURCES]');
  });
});
