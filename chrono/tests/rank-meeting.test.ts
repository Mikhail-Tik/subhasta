/* F-44: the rumour ends with a meeting. The author's word of 29 December 2026, through the coordinator: «графа так и не видно, о нём только
   говорят». At the post by the northern lunette the people of the field's small scene by the gorge are people of the company's own set
   (Post.covers), and the count — who was told of along the rank, and could be found between two shakos behind — comes round the left flank and along
   the front, stops before the viewer's file, and goes on. Who kept the rumour or did not look round sees him all the same; only the word after it
   is another. Where he was at that minute no source says: every card of it says «наша реконструкция». */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { withStories } from '../src/core/stories';
import { VIGNETTES as FIELD } from '../src/data/stories/borodino-1812';
import { company, POSTS } from '../src/data/stories/ranks-borodino-1812';
import { beatAt, placeAt } from '../src/field3d/room/gait';
import { FILE, mateAt, postPlace, RANK } from '../src/field3d/ranks';
import { choose, fresh, hears, nowOf, sees } from '../src/story/ranks/rumour';
import type { Figure, RoomScene } from '../src/types/sandbox';

const post = POSTS[0]!, place = postPlace(post, { x: 0, z: 0 }), shots = [0.33, 1.57];
const c = company(place, { unit: post.unit, files: post.files, ranks: post.ranks, shots, post: post.id }), plain = company(place, { unit: post.unit, files: post.files, ranks: post.ranks, shots });
const people = withStories({ id: c.v.id, people: c.v.people } as unknown as RoomScene, c.v.tales).people! as Figure[];
const yaw = place.me.yaw, cs = Math.cos(yaw), sn = Math.sin(yaw);
/** a spot of the set as metres to the viewer's right and behind him */
const rank = (q: { x: number; z: number }): { right: number; behind: number } => ({ right: q.x * cs + q.z * sn, behind: -q.x * sn + q.z * cs });
const who = (id: string): Figure => people.find((f) => f.id === id)!, count = who('vorontsov');
const man = (f: number, k: number): Figure => { const m = mateAt(place.mates, f * FILE, k * RANK)!; return who(`r${m.row}m${m.man}`); };
const doing = (f: Figure, t: number) => { const b = f.part ? beatAt(f, t) : null; return b ? f.does![b.does]! : null; };
const field = FIELD.find((v) => v.id === 'borodino-fleches')!;

describe('the people by the gorge stand with the company at its post', () => {
  it('the post names the field\'s scene at the same point of the ground; elsewhere in the ranks nothing is changed', () => {
    expect(post.covers).toBe('borodino-fleches'); expect(field.at).toEqual(post.at);
    expect(c.covers).toEqual(['borodino-fleches']); expect(plain.covers).toBeUndefined();
    expect(plain.v.people.some((f) => f.id === 'vorontsov')).toBe(false); expect(plain.life.rumour!.met).toBeUndefined();
    expect(plain.v.tales.stories.map((s) => `${s.id}:${s.round}`)).toEqual(['rank:600', 'cross-too:58', 'rusk:66', 'duck:74', 'shot:40', 'yawn:150', 'unter:84']);
  });

  it('every one of them is there, where the field has them, with their own notes, things and stories; none is lost', () => {
    for (const f of field.people) {
      const mine = c.v.people.find((q) => q.id === f.id)!;
      expect(mine, f.id).toBeDefined(); expect(mine.note).toBe(f.note); expect(mine.dress).toBe(f.dress); expect(mine.height).toBe(f.height);
      /* the same point of the ground: the field counts from the gorge, the set from the viewer, who stands `east`, `south` of it */
      expect(mine.at[0] + post.east).toBeCloseTo(f.at[0], 9); expect(mine.at[1] + post.south).toBeCloseTo(f.at[1], 9);
      expect(f.does).toBeUndefined();
    }
    expect(c.v.things!.map((q) => q.kind)).toEqual(field.things!.map((q) => q.kind)); expect(c.v.borne).toBe(field.borne);
    const mine = c.v.tales.stories.map((s) => s.id);
    for (const s of field.tales.stories) expect(mine, s.id).toContain(s.id);
    /* the count's own words of his division stay the story's, with their page */
    const told = c.v.tales.stories.find((s) => s.id === 'count')!, was = field.tales.stories.find((s) => s.id === 'count')!;
    expect(told.tells.text).toBe(was.tells.text); expect(told.tells.provenance).toEqual(was.tells.provenance); expect(told.tells.evidence).toBe(was.tells.evidence);
    expect(told.tells.basis).toContain(was.tells.basis!); expect(told.tells.basis).toMatch(/что он прошёл перед этой шеренгой — наша реконструкция/);
    /* every doing of theirs is kept, to the word */
    for (const s of field.tales.stories) for (const [id, role] of Object.entries(s.cast)) {
      const kept = new Set(who(id).does!.map((d) => d.note.text));
      for (const b of role.steps) if (typeof b.does === 'object') expect(kept.has(b.does.note.text), `${s.id}/${id}: ${b.does.note.text}`).toBe(true);
    }
    /* the field does not draw them a second time while the set stands */
    const src = readFileSync(join(__dirname, '..', 'src', 'field3d', 'vignettes.ts'), 'utf8');
    expect(src).toContain('s.mesh.visible = here && far < SEEN && !this.own?.covers?.includes(v.id);');
    expect(readFileSync(join(__dirname, '..', 'src', 'field3d', 'view.ts'), 'utf8')).toContain('...(c.covers ? { covers: c.covers } : {}) });');
  });

  it('each has one part; the steps of every part come in the order of their seconds and begin at the first', () => {
    const seen = new Set<string>();
    for (const s of c.v.tales.stories) for (const [id, part] of Object.entries(s.cast)) {
      expect(seen.has(id), `${s.id}/${id}`).toBe(false); seen.add(id);
      expect(part.steps[0]!.t, `${s.id}/${id}`).toBe(0);
      for (let n = 1; n < part.steps.length; n++) expect(part.steps[n]!.t, `${s.id}/${id} step ${n}`).toBeGreaterThan(part.steps[n - 1]!.t);
      expect(part.steps[part.steps.length - 1]!.t).toBeLessThan(s.round);
    }
  });

  it('nobody walks faster than a man or into another, the whole ten minutes through', () => {
    for (let t = 0; t < 600; t += 0.25) {
      const at = people.map((p) => placeAt(p, t)), next = people.map((p) => placeAt(p, t + 0.25));
      at.forEach((a, i) => { expect(Math.hypot(a.x - next[i]!.x, a.z - next[i]!.z) / 0.25, `${people[i]!.id} at ${t}`).toBeLessThan(2.2);
        for (let j = i + 1; j < at.length; j++) expect(Math.hypot(a.x - at[j]!.x, a.z - at[j]!.z), `${people[i]!.id}, ${people[j]!.id} at ${t}`).toBeGreaterThan(0.5); });
    }
  });
});

describe('the rumour ends with a meeting', () => {
  it('while he is asked «А сам-то видал его?» the count stands where he can be found between two shakos of the third rank', () => {
    const ask = c.life.rumour!.ask, left1 = rank(placeAt(man(-1, 1), 75)), left2 = rank(placeAt(man(-2, 1), 75));
    const angle = (q: { right: number; behind: number }): number => (Math.atan2(q.right, -q.behind) * 180) / Math.PI;
    for (let t = ask.from; t <= ask.to; t += 0.5) {
      const q = rank(placeAt(count, t));
      expect(Math.hypot(q.right, q.behind)).toBeGreaterThan(11); expect(Math.hypot(q.right, q.behind)).toBeLessThan(14);
      /* between the two heads, some four degrees clear of each */
      expect(angle(q)).toBeGreaterThan(angle(left1) + 4); expect(angle(q)).toBeLessThan(angle(left2) - 4);
    }
  });

  it('then he comes: round the left flank, along the front a pace and a half before it, and stops in the gap before the viewer\'s file', () => {
    const lane = -RANK - 1.35;
    /* he leaves when the question is over */
    expect(rank(placeAt(count, 84.9)).behind).toBeGreaterThan(8); expect(Math.hypot(placeAt(count, 87).x - placeAt(count, 84.9).x, placeAt(count, 87).z - placeAt(count, 84.9).z)).toBeGreaterThan(1);
    /* wide of the company's left file all the way round */
    for (let t = 85; t < 100; t += 0.2) { const q = rank(placeAt(count, t)); if (q.behind < 3) expect(q.right, `at ${t}`).toBeLessThan(q.behind > lane + 0.3 ? -3.6 : 1.1); }
    /* along the front, from the left to the right, never nearer the front rank than a pace and a half */
    let was = -9;
    for (let t = 98.5; t < 103; t += 0.2) { const q = rank(placeAt(count, t)); expect(q.behind).toBeCloseTo(lane, 1); expect(q.right).toBeGreaterThan(was); was = q.right; }
    /* he stands six seconds in the gap between the man before the viewer and the next to the right, his eyes on the viewer */
    const front = rank(placeAt(man(0, -1), 105)), next = rank(placeAt(man(1, -1), 105)), dir = (q: { right: number; behind: number }): number => (Math.atan2(q.right, -q.behind) * 180) / Math.PI;
    for (let t = 104.2; t <= 110.4; t += 0.4) {
      const q = rank(placeAt(count, t));
      expect(q.right).toBeCloseTo(1, 1); expect(q.behind).toBeCloseTo(lane, 1);
      expect(dir(q)).toBeGreaterThan(dir(front) + 9); expect(dir(q)).toBeLessThan(dir(next) - 9);
      const d = doing(count, t)!; expect(d.act).toBe('look-out'); expect(d.note.text).toMatch(/Взгляд задержался на вас/);
      /* he looks along the line that goes through the viewer's place, level: at his face, not at the ground before him */
      const far = rank({ x: d.at![0], z: d.at![1] }), to = { right: far.right - q.right, behind: far.behind - q.behind }, me = { right: -q.right, behind: -q.behind };
      expect(Math.hypot(to.right, to.behind)).toBeGreaterThan(15); expect((to.right * me.behind - to.behind * me.right) / Math.hypot(to.right, to.behind)).toBeCloseTo(0, 1);
    }
    /* and he is within the nearer sight the rumour allows: a look within thirty-two degrees, at under five metres */
    const sight = c.life.rumour!.sight; expect(sight).toEqual({ who: 'vorontsov', within: 10, near: { reach: 5, within: 32 } });
    const q = rank(placeAt(count, 105)); expect(Math.hypot(q.right, q.behind)).toBeLessThan(sight.near!.reach); expect(Math.abs(dir(q))).toBeLessThan(sight.near!.within);
    /* then on past the right flank, behind the ranks and back to the gorge, where his own round goes on */
    expect(rank(placeAt(count, 116)).right).toBeGreaterThan(4); expect(rank(placeAt(count, 128)).behind).toBeGreaterThan(2.2);
    const home = rank(placeAt(count, 0)), back = rank(placeAt(count, 143));
    expect(back.right).toBeCloseTo(home.right, 1); expect(back.behind).toBeCloseTo(home.behind, 1);
    expect(doing(count, 200)!.note.text).toBe('Слушает канонаду.');
  });

  it('the rank draws itself up as he passes, one or two only look out of the corner of the eye, the non-commissioned officer stands fast', () => {
    const at = 104, drawn = [man(-1, 0), man(1, 0), man(2, 0), man(-3, 0), man(0, -1), man(1, -1), man(2, -1), man(3, -1), man(-3, -1), who('unter')];
    for (const f of drawn) { const d = doing(f, at)!; expect(d.act, f.id).toBe('draw-up'); expect(d.with).toBe('vorontsov'); expect(d.note.evidence).toBe('reconstruction'); expect(d.note.basis).toMatch(/наша реконструкция/); }
    for (const f of [man(-2, 0), man(-1, -1), man(-2, -1)]) { const d = doing(f, at)!; expect(d.act, f.id).toBe('wait'); expect(d.with).toBe('vorontsov'); expect(d.note.text).toMatch(/[Кк]осится|Скосил/); }
    /* before he comes and after he has gone they are at what they were at */
    for (const f of drawn) { expect(doing(f, 84)?.act, f.id).not.toBe('draw-up'); expect(doing(f, 124)?.act, f.id).not.toBe('draw-up'); }
    /* the non-commissioned officer: at the left flank from before the count sets out till he has gone by, not a step */
    const unter = who('unter');
    for (let t = 86; t <= 131; t += 1) { const q = rank(placeAt(unter, t)); expect(q.right).toBeCloseTo(-7.5, 1); }
    expect(rank(placeAt(unter, 140)).right).toBeGreaterThan(-6);
    /* his words to the rank are said as before, in the first minute */
    expect(doing(unter, 15)!.says).toBe('«Третий, не выпирай. Ровней.»'); expect(doing(unter, 21)!.says).toBe('«Своё дело гляди.»');
  });

  it('what was said and chosen before is all there; the word after the meeting goes by what he answered and by whether he looked', () => {
    const r = c.life.rumour!, was = plain.life.rumour!;
    expect(r.pass).toEqual(was.pass); expect(r.after).toEqual(was.after); expect(r.ask).toEqual(was.ask); expect(r.heard).toBe(was.heard);
    expect(r.met).toEqual({ who: r.ask.who, from: 116.5, to: 122.5, saw: '«Он самый. Верно ты говорил.»', heard: '«Вот. Теперь и видал.»', silent: '«Видал? Сам граф.»', missed: '«Проглядел? Граф прошёл.»' });
    const told = (m: ReturnType<typeof fresh>): string[] => nowOf(r, m, 118).lines.map((l) => l.text);
    const heard = hears(r, fresh(), 50);
    /* he passed it on, looked round, saw him and said so */
    let m = choose(r, heard, 52, 'pass')!; m = sees(r, m); m = choose(r, m, 75, 'saw')!;
    expect(told(m)).toEqual(['«Он самый. Верно ты говорил.»']);
    /* he had only heard, and said so: the count has come before his eyes since */
    m = choose(r, heard, 75, 'heard')!; expect(told(sees(r, m))).toEqual(['«Вот. Теперь и видал.»']);
    /* he kept the rumour and kept silent, and has seen him now all the same */
    m = choose(r, heard, 52, 'keep')!; m = choose(r, m, 75, '')!; expect(told(sees(r, m))).toEqual(['«Видал? Сам граф.»']);
    /* he was not asked to the end and did not answer */
    expect(told(sees(r, heard))).toEqual(['«Видал? Сам граф.»']);
    /* he looked away the whole time */
    expect(told(heard)).toEqual(['«Проглядел? Граф прошёл.»']);
    /* nothing of it before he has gone by, nothing after */
    expect(nowOf(r, sees(r, heard), 116).lines).toEqual([]); expect(nowOf(r, sees(r, heard), 123).lines).toEqual([]);
    /* and the neighbour turns to the viewer to say it */
    const right = man(1, 0), d = doing(right, 118)!; expect(d.act).toBe('talk'); expect(d.says).toBeUndefined(); expect(d.note.basis).toMatch(/Слова сочинены нами/);
    /* the round comes again: the same in ten minutes */
    expect(nowOf(r, sees(r, heard), 718).lines.map((l) => l.text)).toEqual(['«Видал? Сам граф.»']);
  });
});
