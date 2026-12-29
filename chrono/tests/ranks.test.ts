/* BOARD F-44, a private's day: the viewer's place in the ranks, the men about him and the spot the crowd leaves for them (field3d/ranks.ts);
   who they are (data/stories/ranks-borodino-1812.ts); the seams in the field's view. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AHEAD, CLEAR, COMPANIES, FILE, frameOf, type Mate, mateAt, own01, placeIn, postPlace, RANK, REACH } from '../src/field3d/ranks';
import { AGES, company, EVERY, HEIGHT, POSTS, RANKS, TABLE, TOLSTOY, UNDER_FIRE } from '../src/data/stories/ranks-borodino-1812';
import { VIGNETTES } from '../src/data/stories/borodino-1812';
import { SOURCES } from '../src/data/stories/borodino-1812';
import { withStories } from '../src/core/stories';
import { MAX_PEOPLE } from '../src/types/sandbox';
import { FIREARMS } from '../src/field3d/musket';

const src = (...p: string[]): string => readFileSync(join(__dirname, '..', 'src', ...p), 'utf8');
/* a battalion in line, three ranks deep, facing a compass bearing: the army's own measures */
const line = (files: number, ranks: number, bearing: number, row = 7): Mate[] => {
  const yaw = (bearing * Math.PI) / 180, c = Math.cos(yaw), s = Math.sin(yaw), out: Mate[] = [];
  for (let r = 0; r < ranks; r++) for (let f = 0; f < files; f++) { const right = (f - files / 2) * FILE, behind = r * RANK; out.push({ row, man: r * files + f, x: 100 + right * c - behind * s, z: -40 + right * s + behind * c, yaw, rank: r }); }
  return out;
};

describe('the place in the ranks', () => {
  it('a man is found by where he stands in the frame of one who faces a bearing', () => {
    /* facing the west (270°): the right hand is the north (−z), behind is the east (+x) */
    const me = { x: 0, z: 0, yaw: (270 * Math.PI) / 180 };
    expect(frameOf(me, { x: 0, z: -1 }).right).toBeCloseTo(1, 6); expect(frameOf(me, { x: 1, z: 0 }).behind).toBeCloseTo(1, 6);
    expect(frameOf(me, { x: -2, z: 0 }).behind).toBeCloseTo(-2, 6);
  });

  it('the viewer is a man of the second rank, a third of the way along; the spot covers all the crowd would thin at his elbow', () => {
    const men = line(60, 3, 263), p = placeIn(men, 7)!;
    expect(p.me.rank).toBe(1);
    const along = men.filter((m) => m.rank === 1).map((m) => frameOf(men[60]!, m).right).sort((a, b) => a - b), mine = frameOf(men[60]!, p.me).right;
    expect(along.indexOf(along.find((a) => Math.abs(a - mine) < 1e-6)!)).toBe(20);
    /* the spot: before him, wide enough for the crowd's own thinning wherever he turns his head */
    expect(REACH).toBeCloseTo(CLEAR + AHEAD, 6); expect(Math.hypot(p.room.x - p.me.x, p.room.z - p.me.z)).toBeCloseTo(AHEAD, 6);
    for (const m of men) if (m !== p.me && Math.hypot(m.x - p.me.x, m.z - p.me.z) < CLEAR) expect(p.mates.some((q) => q.man === m.man), `${m.man}`).toBe(true);
    /* and every man the spot takes from the ranks is one of the people: none is simply gone */
    for (const m of men) if (m !== p.me && Math.hypot(m.x - p.room.x, m.z - p.room.z) < p.room.r) expect(p.mates.some((q) => q.man === m.man), `${m.man}`).toBe(true);
    expect(p.mates.length).toBeGreaterThanOrEqual(14); expect(p.mates.length).toBeLessThanOrEqual(26);
    /* a man at either elbow, a back before him, a man behind */
    for (const [r, b] of [[-FILE, 0], [FILE, 0], [0, -RANK], [0, RANK]] as const) expect(mateAt(p.mates, r, b), `${r}/${b}`).not.toBeNull();
    expect(p.bearing).toBeCloseTo(263, 6); expect(p.turn).toBeCloseTo(-263, 6);
    /* a unit in one rank: he stands in it; a row that is not there: no place */
    expect(placeIn(line(30, 1, 90), 7)!.me.rank).toBe(0); expect(placeIn(men, 8)).toBeNull();
  });

  it('a post: files and ranks about the viewer, none quite on the line, none in another\'s place', () => {
    const post = POSTS[0]!, p = postPlace(post, { x: 50, z: 60 });
    expect(p.mates.length).toBe(post.files * post.ranks - 1); expect(p.me.x).toBeCloseTo(50, 6); expect(p.me.z).toBeCloseTo(60, 6); expect(p.me.rank).toBe(post.me[1]);
    for (const m of p.mates) { const f = Math.round(m.right / FILE), r = Math.round(m.behind / RANK); expect(Math.abs(m.right - f * FILE)).toBeLessThanOrEqual(0.0501); expect(Math.abs(m.behind - r * RANK)).toBeLessThanOrEqual(0.0501); }
    for (const a of p.mates) for (const b of p.mates) if (a !== b) expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThan(0.5);
    expect(postPlace(post, { x: 50, z: 60 })).toEqual(p);
    for (let i = 0; i < 50; i++) { const v = own01(3, i, 1); expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1); }
  });
});

describe('the men about him at Borodino', () => {
  const place = postPlace(POSTS[0]!, { x: 0, z: 0 }), SHOTS = [0.4, 1.1, 1.9, 2.6], c = company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots: SHOTS });
  it('the post is the northern lunette from six to eight, the ranks facing the guns', () => {
    expect(POSTS[0]).toMatchObject({ id: 'north-lunette', from: 360, to: 480, bearing: 228, unit: 'ru-2-comb-gren', ranks: 3 });
    expect(Object.keys(COMPANIES)).toEqual(['borodino']);
  });

  it('every man is ours and says so; no two are alike; every word is either composed and called so, or the novel\'s and called so', () => {
    const { people } = c.v, ids = new Set(people.map((f) => f.id)), books = new Set<string>(c.books.map((s) => s.id));
    expect(c.books).toEqual([...SOURCES, TOLSTOY, ...TABLE]);
    expect(ids.size).toBe(people.length); expect(people.length).toBe(place.mates.length + 1); expect(people.length).toBeLessThanOrEqual(MAX_PEOPLE);
    for (const f of people) {
      expect(f.dress).toBe('grenadier-coat-1812'); expect(f.note.evidence).toBe('reconstruction'); expect(f.note.basis, f.id).toMatch(/наш/);
      expect(f.note.provenance.length).toBeGreaterThan(0);
      for (const p of f.note.provenance) { expect(books.has(p.sourceId), p.sourceId).toBe(true); expect(p.certainty).toBe('V'); expect(p.citationDetail).toMatch(/с\. \d+/); }
      expect(f.height!).toBeGreaterThanOrEqual(1.58); expect(f.height!).toBeLessThanOrEqual(1.82);
      /* they face the way the ranks face (a figure's turn runs the other way from a compass bearing) */
      expect(f.turn).toBeCloseTo(-228, 6);
    }
    /* heights and years differ from man to man */
    expect(new Set(people.map((f) => f.height)).size).toBeGreaterThan(8); expect(new Set(people.map((f) => f.years)).size).toBeGreaterThan(8);
    const told = withStories({ id: c.v.id, people } as Parameters<typeof withStories>[0], c.v.tales).people!;
    expect(told.length).toBe(people.length);
    const doings = told.flatMap((f) => f.does ?? []);
    expect(doings.length).toBeGreaterThan(30);
    const spoken = doings.filter((d) => d.says);
    expect(spoken.length).toBeGreaterThanOrEqual(9);
    for (const d of doings) {
      expect(d.note.provenance.length).toBeGreaterThan(0);
      if (!d.says) { if (d.note.evidence !== 'reconstruction') expect(d.note.basis).toMatch(/Слова из романа|Норов, с\. 45/); continue; }
      /* short and plain: a phrase, no figure, in «ёлочки» */
      expect(d.says, d.says).toMatch(/^«[^»]{3,40}»$/); expect(d.says).not.toMatch(/\d/);
      if (c.life.novel.includes(d.says)) {
        expect(d.note.evidence).toBe('mentioned'); expect(d.note.basis).toMatch(/Слова из романа: [^.]*Л\. Н\. Толстого \(«Война и мир», т\. 3, ч\. 2, гл\. XXXI; ПСС, т\. 11, с\. 234\)\. Роман, не свидетельство; сюда перенесено нами\./);
        expect(d.note.provenance[0]).toMatchObject({ sourceId: 'tolstoy-pss-11', citationDetail: 'с. 234', certainty: 'V' });
      } else { expect(d.note.evidence).toBe('reconstruction'); expect(d.note.basis, d.says).toMatch(/Слова сочинены нами: что говорили в этой шеренге, никто не записал\./); }
    }
    /* both of the novel's lines are said, and nothing else is called the novel's */
    expect(spoken.filter((d) => c.life.novel.includes(d.says!)).map((d) => d.says).sort()).toEqual([...c.life.novel].sort());
    expect(c.life.novel).toEqual(['«Что, знакомая?»', '«Своё дело гляди.»']);
    expect(TOLSTOY.url).toMatch(/^https:\/\/tolstoy\.ru\//);
    /* each of the men who have no part in a story waits his own time and then does a thing of his own */
    const idle = told.filter((f) => !f.part);
    expect(new Set(idle.map((f) => f.does![0]!.for)).size).toBe(idle.length);
  });

  it('the neighbour on the left crosses himself, as Любенков saw soldiers do that day; a non-commissioned officer walks before the front', () => {
    const left = mateAt(place.mates, -FILE, 0)!, cross = c.v.tales.stories.find((s) => s.id === 'rank')!, role = cross.cast[`r${left.row}m${left.man}`]!;
    expect(role.steps.some((s) => typeof s.does === 'object' && s.does.act === 'cross-self')).toBe(true);
    expect(cross.tells.provenance[0]).toMatchObject({ sourceId: 'lyubenkov1837', citationDetail: 'с. 37' }); expect(cross.tells.basis).toContain('«солдаты перекрестились»');
    /* he looks at the viewer once */
    expect(role.steps.some((s) => Array.isArray(s.face) && s.face[0] === 0 && s.face[1] === 0)).toBe(true);
    const unter = c.v.people.find((f) => f.id === 'unter')!, walk = c.v.tales.stories.find((s) => s.id === 'unter')!.cast.unter!;
    expect(unter.note.basis).toMatch(/не записано/);
    /* his way lies before the front rank and behind nothing: between the rank and whatever stands before it */
    for (const s of walk.steps) for (const [x, z] of s.by ?? []) expect(frameOf({ x: 0, z: 0, yaw: place.me.yaw }, { x, z }).behind).toBeCloseTo(-RANK - 1.35, 5);
    expect(c.v.tales.stories.map((s) => s.id)).toEqual(['rank', 'cross-too', 'rusk', 'duck', 'shot', 'yawn', 'unter']);
    /* nobody has two parts: a figure is in one small story */
    const cast = c.v.tales.stories.flatMap((s) => Object.keys(s.cast));
    expect(new Set(cast).size).toBe(cast.length);
  });

  it('a rumour comes along the rank from the left, is said to the viewer, and he is asked about it: only what he has seen or heard is his to say', () => {
    const r = c.life.rumour!, ids = new Set(c.v.people.map((f) => f.id)), M = (f: number, k: number): string => { const m = mateAt(place.mates, f * FILE, k * RANK)!; return `r${m.row}m${m.man}`; };
    expect(r).toMatchObject({ id: 'count', fact: 'count', round: 600 });
    expect(r.pass.who).toBe(M(1, 0)); expect(r.ask.who).toBe(M(1, 0)); expect(r.after.map((a) => a.who)).toEqual([M(1, 0), M(2, 0)]);
    for (const who of [r.pass.who, r.ask.who, ...r.after.map((a) => a.who)]) expect(ids.has(who)).toBe(true);
    /* the scene's own script says it along the rank before it is his: third from him, second, the neighbour — to him */
    const rank = c.v.tales.stories.find((s) => s.id === 'rank')!, at = (who: string, text: string): number => rank.cast[who]!.steps.find((s) => typeof s.does === 'object' && s.does.says === text)!.t;
    expect(at(M(-3, 0), '«Слышь, граф по рядам идёт.»')).toBe(40); expect(at(M(-2, 0), '«Граф идёт. Передай.»')).toBe(44); expect(at(M(-1, 0), '«Граф обходит. Передай дальше.»')).toBe(48);
    expect(r.heard).toBeGreaterThan(48); expect(r.pass.from).toBeGreaterThan(r.heard); expect(r.pass.to).toBeLessThanOrEqual(r.after[0]!.from);
    expect(r.after[0]!.from).toBeLessThan(r.after[1]!.from); expect(r.after[1]!.to).toBeLessThan(r.ask.from); expect(r.ask.to).toBeLessThan(96);
    /* the men on his right turn their heads the same way whatever he did: only their words are his doing */
    const right = rank.cast[M(1, 0)]!.steps, turns = (t: number) => right.find((s) => s.t === t)!;
    expect(turns(50).face).toEqual([0, 0]); expect(turns(60).face).toBe(M(2, 0)); expect(turns(70).face).toEqual([0, 0]);
    for (const t of [60, 70]) expect((turns(t).does as { says?: string }).says).toBeUndefined();
    /* the lines that are his doing: short, plain, no figure */
    const lines = [r.pass.say, ...r.after.flatMap((a) => [a.passed, a.kept]), r.ask.line, ...r.ask.answers.flatMap((a) => [a.say, a.reply]), r.ask.silent.reply];
    for (const l of lines) { expect(l.length, l).toBeLessThanOrEqual(48); expect(l).not.toMatch(/\d/); }
    expect(r.ask.answers.map((a) => a.needs)).toEqual(['seen', 'heard']);
    /* the one he must have looked at stands in the small scene at the flèches, in the same hours */
    const scene = VIGNETTES.find((v) => v.id === 'borodino-fleches')!;
    expect(scene.people.some((f) => f.id === r.sight.who)).toBe(true); expect(scene.from).toBeLessThanOrEqual(POSTS[0]!.from); expect(scene.to).toBeGreaterThanOrEqual(POSTS[0]!.to);
    /* a place with no room for the rumour has none, and the men still stand */
    const few = company({ ...place, mates: place.mates.filter((m) => Math.abs(m.right) < 0.3) }, { unit: 'u', files: 1, ranks: 3, shots: [] });
    expect(few.life.rumour).toBeNull(); expect(few.v.people.length).toBeGreaterThan(1);
  });

  it('his own: the infantry musket of 1808 and the coat\'s own cloth and cuff', () => {
    expect(FIREARMS[c.own.piece]).toBeDefined(); expect(c.own).toMatchObject({ piece: 'field-musket', cloth: 0x1f3a2a, cuff: 0xa3302a });
    expect(src('field3d', 'room', 'people.ts')).toMatch(/'grenadier-coat-1812': \{ palette: \[0x1f3a2a, 0xe6e0d2, 0xb89a4c\], facing: 0xa3302a/);
  });
});

describe('no two alike, and not by chance', () => {
  const place = postPlace(POSTS[0]!, { x: 0, z: 0 }), c = company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots: [0.4, 1.1, 1.9, 2.6] });
  const man = (f: number, k: number) => { const m = mateAt(place.mates, f * FILE, k * RANK)!; return c.v.people.find((p) => p.id === `r${m.row}m${m.man}`)!; };
  it('they are ranked by height: the tallest in the front rank, the next in the rear, the shortest between; in a rank they fall from the right to the left', () => {
    const mean = (k: number): number => { const hs = [-3, -2, -1, 1, 2, 3].map((f) => man(f, k).height!); return hs.reduce((a, b) => a + b, 0) / hs.length; };
    expect(mean(-1)).toBeGreaterThan(mean(1) + 0.03); expect(mean(1)).toBeGreaterThan(mean(0) + 0.03);
    for (const k of [-1, 1]) expect(man(3, k).height!).toBeGreaterThan(man(-3, k).height! + 0.02);
    /* each a little off the rule, his own every time; and it is called what it is: an assumption, until the regulations and the measures are read */
    expect(new Set(c.v.people.map((f) => f.height)).size).toBeGreaterThanOrEqual(c.v.people.length - 2);
    expect(company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots: [] }).v.people.map((f) => f.height)).toEqual(c.v.people.map((f) => f.height));
    /* by the table: grenadiers 170 cm in the mean with 5 cm of spread (its reconstruction: no measure of grenadiers was found), nobody a giant */
    const all = c.v.people.filter((f) => f.id !== 'unter').map((f) => f.height!), avg = all.reduce((a, b) => a + b, 0) / all.length;
    expect(avg).toBeGreaterThan(1.69); expect(avg).toBeLessThan(1.715); expect(Math.max(...all)).toBeLessThan(1.815); expect(Math.min(...all)).toBeGreaterThan(1.585);
    /* the viewer is one of the second rank, the shortest: his eye is his own height's */
    expect(c.own.eye).toBeGreaterThan(1.5); expect(c.own.eye).toBeLessThan(1.6);
    expect(c.own.eye + 0.11).toBeLessThan(Math.min(...[-3, -2, -1, 1, 2, 3].map((f) => man(f, -1).height!)));
  });

  it('a shot of the battery before them: the young start at it a moment after, the old soldier does not; the men\'s clock goes with the battery\'s volleys', () => {
    const shot = c.v.tales.stories.find((s) => s.id === 'shot')!, young = [man(2, -1), man(-2, 1)], old = man(3, -1);
    expect(shot.round).toBe(EVERY); expect(c.every).toBe(EVERY);
    /* (the battery's round is kept with the gunners now: shared/gunners.ts) */
    expect(src('field3d', 'army.ts')).toMatch(/const VOLLEY = 24, SHOT = ROUND,/); expect(src('field3d', 'shared', 'gunners.ts')).toMatch(/export const ROUND = 40,/); expect(EVERY).toBe(40);
    for (const [i, f] of young.entries()) {
      expect(f.years!).toBeLessThanOrEqual(22);
      const nods = shot.cast[f.id]!.steps.filter((s) => typeof s.does === 'object' && s.does.act === 'flinch');
      expect(nods.length).toBe(i === 0 ? 2 : 1);
      /* a moment after the first gun, each his own moment */
      expect(nods[0]!.t).toBeGreaterThan(0.4 + 0.1); expect(nods[0]!.t).toBeLessThan(0.4 + 0.4);
    }
    expect(shot.cast[young[0]!.id]!.steps[1]!.t).not.toBe(shot.cast[young[1]!.id]!.steps[1]!.t);
    expect(old.years).toBeGreaterThanOrEqual(40); expect(shot.cast[old.id]!.steps.some((s) => typeof s.does === 'object' && s.does.act === 'flinch')).toBe(false);
    /* no battery near: nobody starts at a shot that is not fired */
    expect(company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots: [] }).v.tales.stories.some((s) => s.id === 'shot')).toBe(false);
    const view = src('field3d', 'view.ts'), vignettes = src('field3d', 'vignettes.ts');
    expect(view).toMatch(/const lead = \(\): number => \{ const b = near && this\.batteries\(\)\.find\(\(q\) => q\.row === near\.row\); return b && b\.volley !== undefined \? \(\(\(this\.sec - b\.volley\) % c\.every\) \+ c\.every\) % c\.every : 0; \};/);
    expect(vignettes).toMatch(/this\.ownFrom \?\?= t - \(this\.own\.lead\?\.\(\) \?\? 0\);/);
  });

  it('the neighbour on the left whispers a prayer after he has crossed himself: his lips move, no word is put in his mouth', () => {
    const left = man(-1, 0), rank = c.v.tales.stories.find((s) => s.id === 'rank')!, steps = rank.cast[left.id]!.steps;
    const whisper = steps.find((s) => s.t === 15)!.does as { act: string; says?: string; note: { text: string } };
    expect(whisper.act).toBe('talk'); expect(whisper.says).toBeUndefined(); expect(whisper.note.text).toBe('Шепчет молитву. Слов не слышно.');
  });
});

describe('by the table of who served in the armies of 1812 (data/research/armies-1812)', () => {
  const table = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'armies-1812', 'demography.json'), 'utf8')) as {
    sources: Record<string, { title: string; url?: string }>;
    russia: { height: { generator: { grenadiers: { mean: number; sd: number } } }; age: { privates_pct: number[] } };
    line_order: { ranks_by_height: { value: string[] } }; line_under_fire_share: { still: number; follow_ball: number; whisper_or_cross: number; look_at_neighbour_or_officer: number }; do_not_draw: string[];
  };
  const place = postPlace(POSTS[0]!, { x: 0, z: 0 }), c = company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots: [0.4, 1.1] });
  it('the numbers here are the table\'s own', () => {
    expect(HEIGHT).toEqual({ mean: table.russia.height.generator.grenadiers.mean / 100, sd: table.russia.height.generator.grenadiers.sd / 100 });
    expect([...RANKS]).toEqual(table.line_order.ranks_by_height.value);
    expect(AGES.map((a) => a[2])).toEqual(table.russia.age.privates_pct);
    expect(UNDER_FIRE).toEqual({ still: table.line_under_fire_share.still, follow: table.line_under_fire_share.follow_ball, whisper: table.line_under_fire_share.whisper_or_cross, look: table.line_under_fire_share.look_at_neighbour_or_officer });
    for (const b of TABLE) { expect(table.sources[b.id]!.title).toBe(b.title); expect(table.sources[b.id]!.url).toBe(b.url); }
    expect(table.do_not_draw).toContain('всех рослых и одинаковых');
  });

  it('their years are the lists\': most between twenty-one and thirty, few boys, few old men; the young who start at a shot are young', () => {
    const years = c.v.people.filter((f) => f.id !== 'unter').map((f) => f.years!).sort((a, b) => a - b), n = years.length;
    expect(n).toBe(20);
    /* in each band of the table as many men as its share of twenty, to within one */
    let sum = 0; const total = AGES.reduce((a, b) => a + b[2], 0);
    for (const [from, to, pct] of AGES) { const here = years.filter((y) => y >= from && y <= to).length; expect(Math.abs(here - (pct / total) * n), `${from}–${to}`).toBeLessThanOrEqual(1); sum += here; }
    expect(sum).toBe(n);
    const mean = years.reduce((a, b) => a + b, 0) / n;
    expect(mean).toBeGreaterThan(27.5); expect(mean).toBeLessThan(30.5);   // the lists: 29
    /* those who start at a shot and the one who bows to a ball are the youngest; the old soldier and the one who checks the young are the oldest */
    const of = (id: string): number => c.v.people.find((f) => f.id === id)!.years!;
    const shot = c.v.tales.stories.find((s) => s.id === 'shot')!, duck = c.v.tales.stories.find((s) => s.id === 'duck')!;
    const starts = Object.entries(shot.cast).filter(([, p]) => p.steps.some((k) => typeof k.does === 'object' && k.does.act === 'flinch')).map(([id]) => id);
    expect(starts.length).toBe(2);
    for (const id of starts) expect(of(id)).toBeLessThanOrEqual(21);
    const [bows, checks] = Object.keys(duck.cast) as [string, string];
    expect(of(bows)).toBeLessThanOrEqual(21); expect(of(checks)).toBeGreaterThanOrEqual(40);
  });

  it('each stands his own way: one shoulder a centimetre or two lower, the back and the head by how tired he is — and the card says it is our guess', () => {
    const men = c.v.people.filter((f) => f.id !== 'unter'), seen = new Set<string>();
    for (const f of men) {
      const b = f.bearing!;
      /* the table of the armies, §3: one to two centimetres between the shoulders (0.4 m apart), small shifts, nothing misshapen */
      expect(0.4 * Math.sin(Math.abs(b.roll!))).toBeGreaterThan(0.008); expect(0.4 * Math.sin(Math.abs(b.roll!))).toBeLessThan(0.02);
      expect(Math.abs(b.cock!)).toBeLessThan(0.05); expect(b.stoop!).toBeGreaterThan(0); expect(b.stoop!).toBeLessThan(0.11);
      expect(b.nod!).toBeGreaterThan(-0.09); expect(b.nod!).toBeLessThan(0.02); expect(Math.abs(b.shoulders!)).toBeLessThan(0.015);
      expect(b.ease!).toBeGreaterThan(0.15); expect(b.ease!).toBeLessThan(0.8);
      seen.add(JSON.stringify(b));
      expect(f.note.basis).toMatch(/Осанка у каждого своя — тоже наше допущение/);
    }
    expect(seen.size).toBe(men.length);
    /* both shoulders are found lower, not one side for all */
    expect(men.some((f) => f.bearing!.roll! > 0)).toBe(true); expect(men.some((f) => f.bearing!.roll! < 0)).toBe(true);
    /* the front rank, under the non-commissioned officer's eye, keeps squarer than those behind it */
    const ease = (k: number): number => { const of = [-3, -2, -1, 0, 1, 2, 3].map((f) => mateAt(place.mates, f * FILE, k * RANK)).filter((m) => !!m).map((m) => c.v.people.find((p) => p.id === `r${m!.row}m${m!.man}`)!.bearing!.ease!); return of.reduce((a, b) => a + b, 0) / of.length; };
    expect(ease(-1)).toBeLessThan(ease(0)); expect(ease(-1)).toBeLessThan(ease(1));
    /* the non-commissioned officer is on his feet and at his work: as drilled */
    expect(c.v.people.find((f) => f.id === 'unter')!.bearing).toBeUndefined();
  });

  it('the steps of every part come in the order of their seconds, whatever the battery\'s shots are', () => {
    for (const shots of [[0.4, 1.1], [0.33, 1.57, 2.2], [0.2], [0.1, 0.9, 1.0, 2.9]]) {
      const k = company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3, shots });
      for (const s of k.v.tales.stories) for (const [who, part] of Object.entries(s.cast)) for (let n = 1; n < part.steps.length; n++) expect(part.steps[n]!.t, `${s.id}/${who}`).toBeGreaterThan(part.steps[n - 1]!.t);
    }
  });

  it('one yawns, and the card says no witness wrote of it', () => {
    const yawn = c.v.tales.stories.find((s) => s.id === 'yawn')!;
    expect(yawn.tells.evidence).toBe('reconstruction'); expect(yawn.tells.basis).toMatch(/Зевок перед делом — наше допущение: свидетели этого утра о нём не пишут/);
    const steps = Object.values(yawn.cast)[0]!.steps, does = steps.map((k) => (typeof k.does === 'object' ? k.does.act : k.does));
    expect(does).toEqual(['wait', 'yawn', 0, 1, 0]);
    expect((steps[1]!.does as { for?: number }).for).toBeCloseTo(4.6, 6);
  });

  it('each man\'s cloth has had its own summer: the coat stays green and the trousers light, no two alike, and the card says it is our guess', () => {
    const men = c.v.people.filter((f) => f.id !== 'unter');
    const seen = new Set<string>();
    for (const f of men) {
      const [coat, linen, brass] = f.palette!;
      const r = (coat >> 16) & 255, g = (coat >> 8) & 255, b = coat & 255;
      expect(g).toBeGreaterThan(r); expect(g).toBeGreaterThan(b); expect(g).toBeLessThan(80);
      for (const sh of [16, 8, 0]) expect((linen >> sh) & 255).toBeGreaterThan(160);
      expect(brass).toBe(0xb89a4c);
      seen.add(`${coat}/${linen}`);
      expect(f.note.basis).toMatch(/Сукно у каждого выгорело и запылилось по-своему: это наше допущение; о пыли похода пишет Радожицкий \(с\. 125\)\./);
      expect(f.note.provenance.map((p) => `${p.sourceId} ${p.citationDetail}`)).toContain('radozhitsky-1835 с. 125');
    }
    expect(seen.size).toBe(men.length);
  });

  it('a rank under fire: most stand still; nobody laughs or smiles in a rank that waits', () => {
    const acts = c.v.people.flatMap((f) => (f.does ?? []).map((d) => d.act)), told = withStories({ id: c.v.id, people: c.v.people } as Parameters<typeof withStories>[0], c.v.tales).people!.flatMap((f) => (f.does ?? []).map((d) => d.act));
    for (const a of [...acts, ...told]) expect(['laugh', 'applaud', 'sing', 'stifle']).not.toContain(a);
    const duck = c.v.tales.stories.find((s) => s.id === 'duck')!;
    expect(duck.tells.provenance.map((p) => p.sourceId)).toEqual(['norov-1903', 'tolstoy-pss-11']);
    expect(duck.tells.basis).toMatch(/Норов, с\. 45: новички кланяются ядрам, старые бойцы велят не кланяться/);
    /* one who follows a ball with his eyes does so after Радожицкий */
    const follow = c.v.people.flatMap((f) => f.does ?? []).find((d) => d.note.text === 'Провожает глазами ядро.');
    if (follow) expect(follow.note.provenance[0]).toMatchObject({ sourceId: 'radozhitsky-1835', citationDetail: 'с. 153' });
  });
});

describe('the seams', () => {
  const view = src('field3d', 'view.ts'), vignettes = src('field3d', 'vignettes.ts'), css = src('field3d', 'view.css'), crowd = src('field3d', 'crowd.ts');
  it('the spot is the crowd\'s own (no file of the ranks is changed): the people are put, and their room is the one the ranks leave', () => {
    expect(crowd).toMatch(/if \(close < 1\.6 && code < 0\.5\)/);
    expect(crowd).toMatch(/if \(uAway\.z > 0\.0 && slotKind\(aSlot\) < 0\.5 && distance\(xz, uAway\.xy\) < uAway\.z\) return false;/);
    expect(vignettes).toMatch(/this\.room\.set\(room\.x, room\.z, room\.r\); nearest = -1;/);
    expect(vignettes).toMatch(/put\(own: \{ v: Vignette; p: \{ x: number; z: number \}; room: \{ x: number; z: number; r: number \}; books:/);
    expect(view).toMatch(/this\.keepRanks\(\);\s+this\.keepCommand\(\);\s+if \(this\.vignettes\) \{ this\.vignettes\.update\(this\.told, this\.sec \/ 60, this\.camera\.position\);/);
  });

  it('he is in the ranks while he stands in his place and the battalion in its own; out of them the men are the army\'s again', () => {
    expect(view).toMatch(/if \(gone \|\| this\.rig\.mode !== 'walk' \|\| \(r\.there && far > 0\.9\)\) \{ this\.leaveRanks\(\); return; \}/);
    expect(view).toMatch(/this\.ranks = null; this\.vignettes\?\.put\(null\);\s+this\.self\?\.dispose\(\); this\.self = null;/);
    expect(view).toMatch(/this\.o\.host\.classList\.remove\('cg-clean'\); this\.leaveRanks\(\);/);
    /* men at the elbow and his own hands are not cut by the eye's near plane */
    expect(view).toMatch(/const RANKS_EYE = 1\.64, RANKS_NEAR = 0\.12;/);
    expect(view).toMatch(/if \(this\.ranks\?\.there\) this\.camera\.near = RANKS_NEAR;/);
  });

  it('a private has no menu, no list and no flags: they step aside and come back at the picture\'s edge; the words said at his elbow stay', () => {
    expect(css).toMatch(/\.cg-ranks :is\(\.cg-path,\.cg-dtabs,\.cg-tools,\.cg-ts,\.cg-chip,\.cg-switch,\.eu-bar,\.cg-fb,\.cg-g-verse,\.cg-g-caption,\.cg-g-credit\),\.cg-ranks \.cg-g-marks>:not\(\.cg-g-said\)\{opacity:0!important;pointer-events:none!important;/);
    expect(css).toMatch(/\.cg-ranks\.cg-ranks-edge :is\([^)]*\)\{opacity:1!important;pointer-events:auto!important;/);
    expect(css).not.toMatch(/\.cg-ranks[^{]*\{[^}]*display:none/);
    expect(view).toMatch(/document\.documentElement\.classList\.toggle\('cg-ranks-edge', y < 104 \|\| y > r\.height - 124 \|\| x < 72 \|\| x > r\.width - 24\);/);
  });
});
