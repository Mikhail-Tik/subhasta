/* BOARD F-44, a private's day: the viewer's place in the ranks, the men about him and the spot the crowd leaves for them (field3d/ranks.ts);
   who they are (data/stories/ranks-borodino-1812.ts); the seams in the field's view. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { AHEAD, CLEAR, COMPANIES, FILE, frameOf, type Mate, mateAt, own01, placeIn, postPlace, RANK, REACH } from '../src/field3d/ranks';
import { company, POSTS } from '../src/data/stories/ranks-borodino-1812';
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
  const place = postPlace(POSTS[0]!, { x: 0, z: 0 }), c = company(place, { unit: 'ru-2-comb-gren', files: 7, ranks: 3 });
  it('the post is the northern lunette from six to eight, the ranks facing the guns', () => {
    expect(POSTS[0]).toMatchObject({ id: 'north-lunette', from: 360, to: 480, bearing: 228, unit: 'ru-2-comb-gren', ranks: 3 });
    expect(Object.keys(COMPANIES)).toEqual(['borodino']);
  });

  it('every man is ours and says so; no two are alike; nobody speaks words no source has', () => {
    const { people } = c.v, ids = new Set(people.map((f) => f.id)), books = new Set<string>(SOURCES.map((s) => s.id));
    expect(ids.size).toBe(people.length); expect(people.length).toBe(place.mates.length + 1); expect(people.length).toBeLessThanOrEqual(MAX_PEOPLE);
    for (const f of people) {
      expect(f.dress).toBe('grenadier-coat-1812'); expect(f.note.evidence).toBe('reconstruction'); expect(f.note.basis, f.id).toMatch(/наш/);
      expect(f.note.provenance.length).toBeGreaterThan(0);
      for (const p of f.note.provenance) { expect(books.has(p.sourceId), p.sourceId).toBe(true); expect(p.certainty).toBe('V'); expect(p.citationDetail).toMatch(/с\. \d+/); }
      expect(f.height!).toBeGreaterThanOrEqual(1.7); expect(f.height!).toBeLessThanOrEqual(1.85);
      /* they face the way the ranks face (a figure's turn runs the other way from a compass bearing) */
      expect(f.turn).toBeCloseTo(-228, 6);
    }
    /* heights and years differ from man to man */
    expect(new Set(people.map((f) => f.height)).size).toBeGreaterThan(8); expect(new Set(people.map((f) => f.years)).size).toBeGreaterThan(8);
    const told = withStories({ id: c.v.id, people } as Parameters<typeof withStories>[0], c.v.tales).people!;
    expect(told.length).toBe(people.length);
    const doings = told.flatMap((f) => f.does ?? []);
    expect(doings.length).toBeGreaterThan(30);
    for (const d of doings) { expect(d.says, d.note.text).toBeUndefined(); expect(d.note.evidence).toBe('reconstruction'); expect(d.note.provenance.length).toBeGreaterThan(0); }
    /* each of the men who have no part in a story waits his own time and then does a thing of his own */
    const idle = told.filter((f) => !f.part);
    expect(new Set(idle.map((f) => f.does![0]!.for)).size).toBe(idle.length);
  });

  it('the neighbour on the left crosses himself, as Любенков saw soldiers do that day; a non-commissioned officer walks before the front', () => {
    const left = mateAt(place.mates, -FILE, 0)!, cross = c.v.tales.stories.find((s) => s.id === 'cross')!, role = cross.cast[`r${left.row}m${left.man}`]!;
    expect(role.steps.some((s) => typeof s.does === 'object' && s.does.act === 'cross-self')).toBe(true);
    expect(cross.tells.provenance[0]).toMatchObject({ sourceId: 'lyubenkov1837', citationDetail: 'с. 37' }); expect(cross.tells.basis).toContain('«солдаты перекрестились»');
    /* he looks at the viewer once */
    expect(role.steps.some((s) => Array.isArray(s.face) && s.face[0] === 0 && s.face[1] === 0)).toBe(true);
    const unter = c.v.people.find((f) => f.id === 'unter')!, walk = c.v.tales.stories.find((s) => s.id === 'unter')!.cast.unter!;
    expect(unter.note.basis).toMatch(/не записано/);
    /* his way lies before the front rank and behind nothing: between the rank and whatever stands before it */
    for (const s of walk.steps) for (const [x, z] of s.by ?? []) expect(frameOf({ x: 0, z: 0, yaw: place.me.yaw }, { x, z }).behind).toBeCloseTo(-RANK - 1.35, 5);
    expect(c.v.tales.stories.map((s) => s.id)).toEqual(['cross', 'cross-too', 'smoke', 'word', 'unter']);
  });

  it('his own: the infantry musket of 1808 and the coat\'s own cloth and cuff', () => {
    expect(FIREARMS[c.own.piece]).toBeDefined(); expect(c.own).toMatchObject({ piece: 'field-musket', cloth: 0x1f3a2a, cuff: 0xa3302a });
    expect(src('field3d', 'room', 'people.ts')).toMatch(/'grenadier-coat-1812': \{ palette: \[0x1f3a2a, 0xe6e0d2, 0xb89a4c\], facing: 0xa3302a/);
  });
});

describe('the seams', () => {
  const view = src('field3d', 'view.ts'), vignettes = src('field3d', 'vignettes.ts'), css = src('field3d', 'view.css'), crowd = src('field3d', 'crowd.ts');
  it('the spot is the crowd\'s own (no file of the ranks is changed): the people are put, and their room is the one the ranks leave', () => {
    expect(crowd).toMatch(/if \(close < 1\.6 && code < 0\.5\)/);
    expect(crowd).toMatch(/if \(uAway\.z > 0\.0 && slotKind\(aSlot\) < 0\.5 && distance\(xz, uAway\.xy\) < uAway\.z\) return false;/);
    expect(vignettes).toMatch(/this\.room\.set\(room\.x, room\.z, room\.r\); nearest = -1;/);
    expect(vignettes).toMatch(/put\(own: \{ v: Vignette; p: \{ x: number; z: number \}; room: \{ x: number; z: number; r: number \}; books:/);
    expect(view).toMatch(/this\.keepRanks\(\);\s+if \(this\.vignettes\) \{ this\.vignettes\.update\(this\.told, this\.sec \/ 60, this\.camera\.position\);/);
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
    expect(css).toMatch(/\.cg-ranks :is\(\.cg-path,\.cg-dtabs,\.cg-tools,\.cg-ts,\.cg-sheet,\.cg-chip,\.cg-switch,\.eu-bar,\.cg-fb,\.cg-g-verse,\.cg-g-caption,\.cg-g-credit\),\.cg-ranks \.cg-g-marks>:not\(\.cg-g-said\)\{opacity:0!important;pointer-events:none!important;/);
    expect(css).toMatch(/\.cg-ranks\.cg-ranks-edge :is\([^)]*\)\{opacity:1!important;pointer-events:auto!important;/);
    expect(css).not.toMatch(/\.cg-ranks[^{]*\{[^}]*display:none/);
    expect(view).toMatch(/document\.documentElement\.classList\.toggle\('cg-ranks-edge', y < 104 \|\| y > r\.height - 124 \|\| x < 72 \|\| x > r\.width - 24\);/);
  });
});
