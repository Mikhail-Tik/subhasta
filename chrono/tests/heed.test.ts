/* The people of a 1:1 scene notice the one who walks among them (field3d/room/heed.ts; task F-34): who turns the head and who
   does not, each with a reach, a wait and a quickness of their own; a function of where the viewer stands and of the scene's clock. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import type { Figure, RoomScene } from '../src/types/sandbox';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { judgeHost, namesBannedSource } from '../src/core/whitelist';
import { placeAt } from '../src/field3d/room/gait';
import { NECK, regards, type Regard } from '../src/field3d/room/regard';
import { attending, blend, bowing, createHeed, doingAt, givesWay, heedIn, heedLine, heeds, mannerOf, stepAside, UNHEEDING, wayOf, type Viewer } from '../src/field3d/room/heed';
import { DRESSES, SEAT } from '../src/field3d/room/people';
import { likenessOf } from '../src/field3d/room/likeness';
import { busy } from '../src/field3d/room/acts';
import { personOf } from '../src/field3d/room/poses';
import { inScene as inSceneOf } from '../src/field3d/room/people';
const inScene = inSceneOf;

const src = (p: string): string => readFileSync(join(__dirname, '..', 'src', p), 'utf8');
const note = { text: 'Кто-то.', provenance: [], evidence: 'reconstruction' as const, basis: 'проба' };
const man = (id: string, x: number, z: number, more: Partial<Figure> = {}): Figure => ({ id, space: 'yard', dress: 'peasant-19c', pose: 'stand', at: [x, z], note, ...more });
const rules = { armed: (f: Figure): boolean => f.dress === 'grenadier-1812', named: (f: Figure): boolean => f.id === 'kutuzov', seat: 0.345 };
const FREE: Regard = { yaw: 0, pitch: 0, chest: 0, hold: 0 };
const at = (x: number, z: number, more: Partial<Viewer> = {}): Viewer => ({ x, z, space: 'yard', open: new Set(['yard', 'street']), afoot: true, ...more });
/** the scene's clock run from `from` to `to` in frames of 1/30 s; the look at the end */
const run = (h: ReturnType<typeof createHeed>, f: Figure, from: number, to: number, own: Regard = FREE): Regard => {
  let r = own;
  for (let t = from; t <= to + 1e-9; t += 1 / 30) r = h.look(f, own, t);
  return r;
};

afterEach(() => heedIn(null));

describe('who answers the viewer, and how', () => {
  it('by who one is and what one is at', () => {
    expect(mannerOf(man('sentry', 0, 0, { dress: 'grenadier-1812' }), rules)).toBe('ranks');
    expect(mannerOf(man('patrol', 0, 0, { dress: 'grenadier-1812', pose: 'walk', path: [[0, 0], [5, 0]] }), rules)).toBe('ranks');
    /* a soldier in a talk or at the fire is at ease: he answers as anyone would */
    expect(mannerOf(man('pair', 0, 0, { dress: 'grenadier-1812', pose: 'talk' }), rules)).toBe('ease');
    expect(mannerOf(man('cook', 0, 0, { dress: 'grenadier-1812', pose: 'work' }), rules)).toBe('busy');
    expect(mannerOf(man('monk', 0, 0, { pose: 'pray' }), rules)).toBe('devout');
    expect(mannerOf(man('kutuzov', 0, 0, { pose: 'sit' }), rules)).toBe('person');
    for (const pose of ['work', 'write', 'read', 'row', 'carry'] as const) expect(mannerOf(man('a', 0, 0, { pose }), rules), pose).toBe('busy');
    expect(mannerOf(man('a', 0, 0, { pose: 'sit' }), rules)).toBe('seated');
    expect(mannerOf(man('a', 0, 0, { pose: 'walk', path: [[0, 0], [4, 0]] }), rules)).toBe('passer');
    expect(mannerOf(man('host', 0, 0), rules)).toBe('idle');
  });

  it('each has measures of their own, the same on every visit', () => {
    const many = Array.from({ length: 24 }, (_, i) => wayOf(man(`fili-1812/guest-${i}`, 0, 0), rules));
    for (const w of many) {
      expect(w.reach).toBeGreaterThan(3.3); expect(w.reach).toBeLessThan(5.1);
      expect(w.wait).toBeGreaterThanOrEqual(0.2); expect(w.wait).toBeLessThanOrEqual(1.2);
      expect(w.rise).toBeGreaterThanOrEqual(0.45); expect(w.fall).toBeGreaterThanOrEqual(0.9);
      expect(w.first).toBeGreaterThanOrEqual(6); expect(w.first).toBeLessThanOrEqual(11);
    }
    /* never a crowd turning as one: the waits are spread over most of their second, and no two are alike */
    const waits = many.map((w) => w.wait);
    expect(Math.max(...waits) - Math.min(...waits)).toBeGreaterThan(0.6);
    expect(new Set(waits.map((w) => w.toFixed(3))).size).toBe(24);
    /* some bow the head and some do not */
    const nods = many.filter((w) => w.nods).length;
    expect(nods).toBeGreaterThan(8); expect(nods).toBeLessThan(24);
    expect(wayOf(man('fili-1812/guest-3', 0, 0), rules)).toEqual(many[3]);
    /* a man under arms never bows, a named person never bows: their manner does not let them */
    for (let i = 0; i < 12; i++) expect(wayOf(man(`s-${i}`, 0, 0, { dress: 'grenadier-1812' }), rules).nods).toBe(false);
  });

  it('the first look, then a glance now and then', () => {
    const w = { first: 2, glance: 1.5, again: 10 };
    expect(attending(w, -0.1)).toBe(0);
    expect(attending(w, 0)).toBe(1); expect(attending(w, 1.9)).toBe(1);
    expect(attending(w, 2.1)).toBe(0); expect(attending(w, 10)).toBe(0);
    expect(attending(w, 2 + 8.6)).toBe(1); expect(attending(w, 2 + 9.9)).toBe(1);          /* the last second and a half of each ten */
    expect(attending(w, 2 + 10.2)).toBe(0); expect(attending(w, 2 + 19)).toBe(1);
  });

  it('the bow of the head: once, down and up, after the head has come round', () => {
    const w = { nods: true, rise: 0.6 };
    expect(bowing(w, 0.5)).toBe(0);
    expect(bowing(w, 0.6 + 0.35 + 0.375)).toBeCloseTo(-0.2, 6);          /* the lowest in the middle */
    expect(bowing(w, 0.6 + 0.35 + 0.1)).toBeLessThan(0); expect(bowing(w, 0.6 + 0.35 + 0.1)).toBeGreaterThan(-0.2);
    expect(bowing(w, 0.6 + 0.35 + 0.8)).toBe(0); expect(bowing(w, 30)).toBe(0);
    expect(bowing({ nods: false, rise: 0.6 }, 1.3)).toBe(0);
  });

  it('two looks in one are exact for the stance that reads them', () => {
    const head = (r: Regard, wander: number): number => wander + (r.yaw - wander) * r.hold;          /* mix(wander, yaw, hold) */
    for (const own of [FREE, { yaw: 0.6, pitch: 0.1, chest: 0.15, hold: 0.7 }, { yaw: -0.9, pitch: -0.2, chest: -0.2, hold: 1 }])
      for (const k of [0.25, 0.5, 1]) for (const wander of [-0.3, 0, 0.4]) {
        const r = blend(own, { yaw: 1.1, pitch: 0.2, chest: 0.2 }, k);
        expect(head(r, wander)).toBeCloseTo((1 - k) * head(own, wander) + k * 1.1, 9);
        expect(r.chest * r.hold).toBeCloseTo((1 - k) * own.chest * own.hold + k * 0.2, 9);
        expect(r.hold).toBeGreaterThanOrEqual(own.hold); expect(r.hold).toBeLessThanOrEqual(1);
      }
    const own = { yaw: 0.6, pitch: 0.1, chest: 0.15, hold: 0.7 };
    expect(blend(own, { yaw: 1, pitch: 0, chest: 0 }, 0)).toBe(own);          /* no viewer: the figure's own look, the very object */
  });
});

describe('the look at the viewer', () => {
  it('with no one there, or no one near, a figure looks as it did', () => {
    const h = createHeed(rules), f = man('host', 0, 0), own = { yaw: 0.4, pitch: 0.05, chest: 0.1, hold: 0.8 };
    expect(h.look(f, own, 1)).toBe(own);
    h.see(at(0, -30));
    expect(run(h, f, 1, 6, own)).toBe(own);
    expect(h.attention('host')).toBe(0);
  });

  it('one who stands at leisure turns the head to the viewer after a wait of their own, the chest after it', () => {
    const h = createHeed(rules), f = man('host', 0, 0), w = h.way(f);
    h.see(at(2, -2));          /* before him and to his right (he faces −z) */
    /* still waiting */
    expect(run(h, f, 0, w.wait * 0.8)).toBe(FREE);
    const r = run(h, f, w.wait * 0.8, w.wait + w.rise + 0.3);
    expect(h.attention('host')).toBeCloseTo(1, 3);
    expect(r.hold).toBeCloseTo(1, 3);
    /* the same turn regard.ts gives to one who looks at a neighbour there: the body's heading to the direction of the other */
    expect(r.yaw).toBeCloseTo(Math.atan2(-2, 2), 6);
    expect(r.chest).toBeCloseTo(Math.max(-0.2, 0.28 * r.yaw), 6);
    /* and to the other side for one on the other side */
    const h2 = createHeed(rules);
    h2.see(at(-2, -2));
    expect(run(h2, f, 0, 4).yaw).toBeCloseTo(-r.yaw, 6);
    /* the neck turns no farther than a neck does */
    const h3 = createHeed(rules);
    h3.see(at(3, 0.5));
    expect(Math.abs(run(h3, f, 0, 4).yaw)).toBeLessThanOrEqual(NECK + 1e-9);
  });

  it('the same sign and measure as the look at a speaker in regard.ts', () => {
    /* a listener and a speaker to his right: regard.ts turns the listener's head by the angle to the speaker; the viewer at the
       speaker's place draws the same turn */
    const listener = man('listener', 0, 0), speaker = man('speaker', 1.5, -1.5, { pose: 'talk' });
    const own = regards([listener, speaker], 0.345)(0, 0.9);
    const h = createHeed(rules);
    h.see(at(1.5, -1.5));
    const mine = run(h, man('other', 0, 0), 0, 4);
    expect(Math.sign(mine.yaw)).toBe(Math.sign(own.yaw));
    expect(mine.yaw).toBeCloseTo(Math.atan2(-1.5, 1.5), 6);
  });

  it('a figure turned by its record is read by its heading, a walker where it walks now', () => {
    expect(placeAt(man('a', 0, 0, { turn: 90 }), 0).heading).toBeCloseTo(Math.PI / 2, 6);
    const h = createHeed(rules), f = man('turned', 0, 0, { turn: 90 });
    /* the direction regard.ts takes for «before him» at this heading: the viewer there is looked at straight */
    const dir = Math.PI / 2;
    h.see(at(-Math.sin(dir) * 2, -Math.cos(dir) * 2));
    expect(run(h, f, 0, 4).yaw).toBeCloseTo(0, 6);
    /* a walker is noticed from where she is at this second, not from where her path begins */
    const walker = man('woman', 0, 0, { pose: 'walk', path: [[0, 0], [30, 0]] });
    const there = placeAt(walker, 14);
    expect(Math.hypot(there.x, there.z)).toBeGreaterThan(6);
    const hw = createHeed(rules);
    hw.see(at(there.x, there.z - 2));
    run(hw, walker, 13.9, 14);
    expect(hw.attention('woman')).toBe(0);          /* her wait is not over */
    const hs = createHeed(rules);
    hs.see(at(0, -2));          /* at the start of her path, where she no longer is */
    for (let t = 14; t < 15; t += 1 / 30) { hs.see(at(placeAt(walker, t).x - 12, -2)); hs.look(walker, FREE, t); }
    expect(hs.attention('woman')).toBe(0);
  });

  it('a sentry keeps his head: the eyes go to the side for a moment and come back', () => {
    const h = createHeed(rules), f = man('sentry', 0, 0, { dress: 'grenadier-1812' }), w = h.way(f);
    expect(w.manner).toBe('ranks');
    h.see(at(1.2, -0.6));
    const r = run(h, f, 0, w.wait + w.rise + 0.2);
    expect(Math.abs(r.yaw)).toBeLessThanOrEqual(0.2 + 1e-9);          /* a dozen degrees, not a turn of the head */
    expect(r.chest).toBe(0);
    expect(r.hold).toBeLessThanOrEqual(0.9 + 1e-9);
    /* and after his moment he looks before him again, though the viewer still stands there */
    expect(run(h, f, w.wait + w.rise + 0.2, w.wait + w.first + w.fall + 0.5)).toBe(FREE);
  });

  it('one at prayer does not turn at all', () => {
    const h = createHeed(rules), f = man('monk', 0, 0, { pose: 'pray' });
    h.see(at(0.8, -0.8));
    expect(run(h, f, 0, 20)).toBe(FREE);
  });

  it('one busy with the hands looks up for a second or two, goes back to the work, and glances again later', () => {
    const h = createHeed(rules), f = man('smith', 0, 0, { pose: 'work' }), w = h.way(f);
    expect(w.manner).toBe('busy'); expect(w.first).toBeLessThanOrEqual(2.4);
    h.see(at(0.6, -1.6));
    run(h, f, 0, w.wait + w.rise + 0.1);
    expect(h.attention('smith')).toBeGreaterThan(0.85);
    expect(run(h, f, w.wait + w.rise + 0.1, w.wait + w.first + w.fall + 0.3)).toBe(FREE);
    /* the viewer has not gone: a glance comes round again */
    run(h, f, w.wait + w.first + w.fall + 0.3, w.wait + w.first + w.again - 0.2);
    expect(h.attention('smith')).toBeGreaterThan(0.5);
  });

  it('a named person at the act the document gives them only lifts the eyes', () => {
    const h = createHeed(rules), f = man('kutuzov', 0, 0, { pose: 'sit' }), w = h.way(f);
    expect(w.manner).toBe('person'); expect(w.nods).toBe(false); expect(w.chest).toBe(0); expect(w.first).toBeLessThanOrEqual(2.6);
    h.see(at(0.5, -1.8));
    const r = run(h, f, 0, w.wait + w.rise + 0.1);
    expect(r.hold).toBeGreaterThan(0.7); expect(r.hold).toBeLessThanOrEqual(0.85 + 1e-9);
    /* he sits, the viewer stands: he looks up */
    expect(r.pitch).toBeGreaterThan(0.1);
  });

  it('one who sits looks up at the viewer; one who stands, about level', () => {
    const up = createHeed(rules), level = createHeed(rules);
    up.see(at(0, -1.8)); level.see(at(0, -1.8));
    expect(run(up, man('sitter', 0, 0, { pose: 'sit' }), 0, 3.4).pitch).toBeGreaterThan(0.12);
    expect(Math.abs(run(level, man('stander', 0, 0, { height: 1.72 }), 0, 3.4).pitch)).toBeLessThan(0.21);
  });

  it('not all at once: a dozen at the same distance turn at a dozen different moments', () => {
    const h = createHeed(rules), crowd = Array.from({ length: 12 }, (_, i) => man(`fili-1812/guest-${i}`, 0, 0));
    h.see(at(0, -3));
    const turned = crowd.map(() => NaN);
    for (let t = 0; t <= 4; t += 1 / 30) crowd.forEach((f, i) => { h.look(f, FREE, t); if (Number.isNaN(turned[i]!) && h.attention(f.id) > 0.5) turned[i] = t; });
    expect(turned.every((t) => t > 0.2)).toBe(true);
    expect(Math.max(...turned) - Math.min(...turned)).toBeGreaterThan(0.5);
    expect(new Set(turned.map((t) => t.toFixed(2))).size).toBeGreaterThanOrEqual(8);
  });

  it('one right behind is heard only close by', () => {
    const f = man('host', 0, 0), w = wayOf(f, rules);
    const far = createHeed(rules), near = createHeed(rules);
    far.see(at(0, w.reach * 0.8));          /* behind him (he faces −z), within the reach of his eyes but not of his ears */
    run(far, f, 0, 4);
    expect(far.attention('host')).toBe(0);
    near.see(at(0.2, w.reach * 0.4));
    const r = run(near, f, 0, 4);
    expect(near.attention('host')).toBeGreaterThan(0.9);
    expect(Math.abs(r.yaw)).toBeCloseTo(NECK, 6);          /* over the shoulder, as far as the neck goes */
  });

  it('a viewer in flight, on the way in, in another room is not there; one in the next yard is', () => {
    const f = man('host', 0, 0);
    for (const v of [at(1, -1, { afoot: false }), at(1, -1, { space: 'izba', open: new Set<string>() })]) {
      const h = createHeed(rules);
      h.see(v);
      expect(run(h, f, 0, 5)).toBe(FREE);
    }
    const h = createHeed(rules);
    h.see(at(1, -1, { space: 'street' }));
    run(h, f, 0, 5);
    expect(h.attention('host')).toBeGreaterThan(0.9);
  });

  it('when the viewer goes the head comes back, and a new coming is noticed anew', () => {
    const h = createHeed(rules), f = man('host', 0, 0), w = h.way(f);
    h.see(at(1, -2));
    run(h, f, 0, 3);
    expect(h.attention('host')).toBeGreaterThan(0.9);
    h.see(at(1, -40));
    expect(run(h, f, 3, 3 + w.fall + 0.2)).toBe(FREE);
    h.see(at(1, -2));
    run(h, f, 3 + w.fall + 0.2, 3 + w.fall + 0.2 + w.wait * 0.7);
    expect(h.attention('host')).toBe(0);          /* the wait again */
    run(h, f, 3 + w.fall + 0.2 + w.wait * 0.7, 3 + w.fall + 0.4 + w.wait + w.rise);
    expect(h.attention('host')).toBeGreaterThan(0.9);
  });

  it('the scene\'s clock leads: a held scene holds the head, a leap of the clock is one long step', () => {
    const h = createHeed(rules), f = man('host', 0, 0), w = h.way(f);
    h.see(at(1, -2));
    run(h, f, 0, w.wait + w.rise * 0.5);
    h.look(f, FREE, w.wait + w.rise * 0.5);          /* the clock comes to its stop */
    const mid = h.attention('host');
    expect(mid).toBeGreaterThan(0.05); expect(mid).toBeLessThan(0.95);
    for (let i = 0; i < 90; i++) h.look(f, FREE, w.wait + w.rise * 0.5);          /* the clock stands: three seconds of frames */
    expect(h.attention('host')).toBeCloseTo(mid, 9);
    /* a leap back and a leap forward: no jump of the head by more than a quarter of a second of turning */
    const h2 = createHeed(rules);
    h2.see(at(1, -2));
    h2.look(f, FREE, 0);
    h2.look(f, FREE, 100);
    expect(h2.attention('host')).toBeLessThan(0.6);
    h2.look(f, FREE, 5);
    expect(Number.isFinite(h2.attention('host'))).toBe(true);
  });
});

describe('through regard.ts and in the scenes', () => {
  it('with no viewer every look of every scene is what it was; with one near, a head turns', () => {
    const list = [man('listener', 0, 0), man('speaker', 1.5, -1.5, { pose: 'talk' }), man('loner', 12, 0)];
    const before = [0, 1, 2].map((i) => regards(list, 0.345)(i, 2.5));
    heedIn(createHeed(rules));
    const quiet = regards(list, 0.345);
    expect([0, 1, 2].map((i) => quiet(i, 2.5))).toEqual(before);
    const h = createHeed(rules);
    heedIn(h);
    h.see(at(13, -2));
    const look = regards(list, 0.345);
    let r = look(2, 0);
    for (let t = 0; t <= 4; t += 1 / 30) r = look(2, t);
    expect(before[2]!.hold).toBe(0);
    expect(r.hold).toBeGreaterThan(0.9);
    expect(src('field3d/room/regard.ts')).toMatch(/return \(i, t\) => heeded\(list\[i\]!, own\(i, t\), t\);/);
  });

  it('every figure of every scene has a way of answering, and its card says it is ours', async () => {
    const real = { armed: (f: Figure): boolean => /grenadier|guard-|militia|soldier|streltsy|musketeer/.test(f.dress), named: (): boolean => false };
    let people = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const scene: RoomScene = await load();
      for (const f of scene.people ?? []) {
        const w = wayOf(f, real), line = heedLine(w);
        people++;
        expect(line, `${scene.id}/${f.id}`).toMatch(/^Отклик на зрителя: .+ — реконструкция\.$/);
        expect(w.reach, `${scene.id}/${f.id}`).toBeGreaterThanOrEqual(0);
        if (f.pose === 'pray') expect(w.share).toBe(0);
      }
    }
    expect(people).toBeGreaterThan(400);
    expect(heedLine(wayOf(man('sentry', 0, 0, { dress: 'grenadier-1812' }), rules))).toBe('Отклик на зрителя: под ружьём головы не поворачивает, только косится — реконструкция.');
    expect(heedLine(wayOf(man('monk', 0, 0, { pose: 'pray' }), rules))).toBe('Отклик на зрителя: молится и не оборачивается — реконструкция.');
    expect(heedLine({ ...wayOf(man('host', 0, 0), rules), nods: true })).toBe('Отклик на зрителя: оборачивается и кивает — реконструкция.');
    expect(heedLine({ ...wayOf(man('host', 0, 0), rules), nods: false })).toBe('Отклик на зрителя: оборачивается — реконструкция.');
    expect(heedLine(wayOf(man('woman', 0, 0, { pose: 'walk', path: [[0, 0], [9, 0]] }), rules))).toMatch(/оглядывается на ходу/);
    expect(heedLine(wayOf(man('kutuzov', 0, 0, { pose: 'sit' }), rules))).toBe('Отклик на зрителя: поднимает взгляд и возвращается к своему — реконструкция.');
  });

  it('the council at Fili was walked first: all the manners are there; and every scene has its people notice', async () => {
    expect(heeds('fili-1812')).toBe(true);
    for (const id of Object.keys(ROOM_SCENES)) expect(heeds(id), id).toBe(true);
    const fili: RoomScene = await ROOM_SCENES['fili-1812']!();
    const named = new Set(['kutuzov', 'bennigsen', 'barclay', 'ermolov', 'toll', 'konovnitsyn', 'raevsky', 'ostermann', 'dokhturov', 'uvarov']);
    const real = { armed: (f: Figure): boolean => f.dress === 'grenadier-1812', named: (f: Figure): boolean => named.has(f.id) };
    const by = new Map((fili.people ?? []).map((f) => [f.id, mannerOf(f, real)]));
    expect(by.get('kutuzov')).toBe('person');
    expect(by.get('sentry')).toBe('ranks'); expect(by.get('patrol')).toBe('ranks');
    expect(by.get('pair-1')).toBe('ease');
    expect(by.get('host')).toBe('idle');
    expect(by.get('woman')).toBe('passer');
    for (const id of UNHEEDING) expect(ROOM_SCENES[id], id).toBeTruthy();
  });

  it('the engine tells its people where the viewer stands — on foot only — and takes the heed away with the scene', () => {
    const index = src('field3d/room/index.ts'), ui = src('field3d/room/ui.ts');
    expect(index).toMatch(/const heed = people && heeds\(data\.id\)\s+\? createHeed\(\{ armed: \(f\) => DRESSES\[f\.dress\]\.extras\.includes\('musket'\) \|\| \(f\.does\?\.\[0\]\?\.holds === 'rifle' && f\.pose !== 'sit'\), named: \(f\) => !!likenessOf\(f\.id\), seat: SEAT \}\) : null;\s+heedIn\(heed\);/);
    /* under arms by the engine's own rule (people.ts): a musket in the dress, or a rifle in the first doing of one who does not sit */
    expect(src('field3d/room/people.ts')).toMatch(/const hasRifle = \(f: Figure\): boolean => f\.does\?\.\[0\]\?\.holds === 'rifle' && f\.pose !== 'sit';/);
    expect(src('field3d/room/people.ts')).toMatch(/const armed = \(f: Figure\): boolean => DRESSES\[f\.dress\]\.extras\.includes\('musket'\) \|\| hasRifle\(f\)/);
    expect(index).toMatch(/const x = camera\.position\.x, z = camera\.position\.z, afoot = !eye\.flying && !eye\.arriving && !inHand;/);
    expect(index).toMatch(/heed\.see\(\{ x, z, space: state\.space, open: drawn, afoot, vx: went\.vx, vz: went\.vz \}\);\s+\}[\s\S]{0,3600}if \(people\) people\.update\(seconds, state\.space, drawn\);/);
    expect(index).toMatch(/function dispose\(\) \{[\s\S]{0,400}heedIn\(null\);/);
    /* and anyone may ask the scene how far a figure attends — or the most attentive of them — without touching its people */
    expect(index).toMatch(/attending: \(id\?: string\) => \{\s+if \(!heed\) return 0;/);
    /* the card: the answer is said to be ours where the sources are, by the figure's name in the scene (the name its habits come from) */
    /* (F-45: the card's third part is what the person asks the rider; one who asks is spoken with in the scene instead) */
    expect(index).toMatch(/const heedOf = \(who: Figure\): string \| undefined => \(heed \? heedLine\(heed\.way\(inScene\(data\.id, \[who\]\)\[0\]!, seconds\)\) : undefined\);/);
    expect(index).toMatch(/ui\.showFigure\(who, heedOf\(who\), null\);/);
    expect(ui).toMatch(/const src = more\(f\.note, [^;]+\);[\s\S]{0,160}if \(heed\) src\.append\(el\('p', 'rm-heed', heed\)\);/);
  });
});

describe('on the minute: by what the figure is at now (the doings of schema 2.19)', () => {
  const doing = (act: string, more: Record<string, unknown> = {}) => ({ act, note, ...more }) as unknown as NonNullable<Figure['does']>[number];

  it('the round of a figure\'s doings is the one acts.ts keeps, on every scene that has doings', async () => {
    let figures = 0, looked = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const scene: RoomScene = await load(), list = inScene(scene.id, scene.people ?? []);
      if (!list.some((f) => f.does?.length)) continue;
      const theirs = busy(list, list.map((f) => personOf(f)), () => 1.5);
      list.forEach((f, i) => {
        if (!f.does?.length) { expect(doingAt(f, 3)).toBeNull(); return; }
        figures++;
        for (let t = -40; t <= 400; t += 0.37) { looked++; expect(doingAt(f, t), `${f.id} at ${t.toFixed(2)}`).toBe(theirs(i, t)?.doing ?? null); }
      });
    }
    expect(figures).toBeGreaterThan(20); expect(looked).toBeGreaterThan(20000);
  });

  it('on guard he keeps his head; crossing oneself, asleep — no turn; at the fire with nothing to do — as anyone', () => {
    expect(mannerOf(man('a', 0, 0), rules, doing('stand-guard'))).toBe('ranks');
    for (const act of ['pray', 'cross-self', 'bow', 'kneel']) expect(mannerOf(man('a', 0, 0), rules, doing(act)), act).toBe('devout');
    for (const act of ['sleep', 'doze']) expect(mannerOf(man('a', 0, 0, { pose: 'sit' }), rules, doing(act)), act).toBe('asleep');
    for (const act of ['wait', 'warm', 'look-out', 'smoke', 'listen', 'sit-idle']) {
      expect(mannerOf(man('a', 0, 0), rules, doing(act)), act).toBe('idle');
      expect(mannerOf(man('a', 0, 0, { pose: 'sit' }), rules, doing(act)), act).toBe('seated');
    }
    for (const act of ['hold', 'count', 'sweep', 'write', 'make']) expect(mannerOf(man('a', 0, 0), rules, doing(act)), act).toBe('busy');
    for (const act of ['talk', 'argue', 'shout', 'sing']) expect(mannerOf(man('a', 0, 0), rules, doing(act)), act).toBe('ease');
    /* a soldier under arms who talks is at ease; a named person stays a named person whatever the hands are at, but sleeps like anyone */
    expect(mannerOf(man('s', 0, 0, { dress: 'grenadier-1812' }), rules, doing('talk'))).toBe('ease');
    expect(mannerOf(man('s', 0, 0, { dress: 'grenadier-1812' }), rules, doing('wait'))).toBe('ranks');
    expect(mannerOf(man('kutuzov', 0, 0, { pose: 'sit' }), rules, doing('read'))).toBe('person');
    expect(mannerOf(man('kutuzov', 0, 0, { pose: 'sit' }), rules, doing('doze'))).toBe('asleep');
    expect(heedLine(wayOf(man('a', 0, 0, { pose: 'sit' }), rules, doing('doze')))).toBe('Отклик на зрителя: спит и не оборачивается — реконструкция.');
  });

  it('the same man answers differently at different minutes of his round', () => {
    /* sixteen seconds at the fire, a rest, a sign of the cross, a rest — and round again */
    const f = man('pilgrim', 0, 0, { does: [doing('warm'), doing('cross-self')] });
    const times = Array.from({ length: 400 }, (_, i) => i * 0.1);
    const warm = times.find((t) => doingAt(f, t)?.act === 'warm' && doingAt(f, t + 6)?.act === 'warm')!, cross = times.find((t) => doingAt(f, t)?.act === 'cross-self' && doingAt(f, t + 5)?.act === 'cross-self')!;
    expect(warm).toBeGreaterThanOrEqual(0); expect(cross).toBeGreaterThanOrEqual(0);
    const h = createHeed(rules);
    expect(h.way(f, warm).manner).toBe('idle'); expect(h.way(f, cross).manner).toBe('devout');
    h.see(at(0.5, -2));
    run(h, f, warm, warm + 4);
    expect(h.attention('pilgrim')).toBeGreaterThan(0.9);
    const h2 = createHeed(rules);
    h2.see(at(0.5, -2));
    expect(run(h2, f, cross, cross + 4)).toBe(FREE);
  });
});

describe('every figure of every scene, with the viewer two paces before it', () => {
  it('answers within what a neck does, by its manner, and never with a look that is not a number', async () => {
    const real = { armed: (f: Figure): boolean => DRESSES[f.dress].extras.includes('musket') || (f.does?.[0]?.holds === 'rifle' && f.pose !== 'sit'), named: (f: Figure): boolean => !!likenessOf(f.id), seat: SEAT };
    const seen: Record<string, number> = {};
    let turned = 0, kept = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const scene: RoomScene = await load(), list = inScene(scene.id, (scene.people ?? []).slice(0, 32)), own = regards(list, SEAT, real.armed);
      heedIn(null);
      list.forEach((f, i) => {
        const h = createHeed(real), open = new Set(scene.spaces.map((s) => s.id));
        let top = 0, most = 0;
        /* a whole round of doings for those who have them: one who kneels now will stand at the fire in a minute */
        for (let t = 0, end = f.does?.length ? 70 : 14; t <= end; t += 1 / 15) {
          /* two paces before the figure and a little to its right, wherever it is and however it is turned at this second */
          const p = placeAt(f, t), fx = -Math.sin(p.heading), fz = -Math.cos(p.heading);
          h.see({ x: p.x + fx * 1.2 + fz * -0.3, z: p.z + fz * 1.2 + fx * 0.3, space: f.space, open, afoot: true });
          const w = h.way(f, t), r = h.look(f, own(i, t), t), a = h.attention(f.id);
          for (const v of [r.yaw, r.pitch, r.chest, r.hold]) expect(Number.isFinite(v), `${f.id} at ${t.toFixed(1)}`).toBe(true);
          expect(Math.abs(r.yaw), `${f.id}: the neck`).toBeLessThanOrEqual(NECK + 1e-6);
          expect(r.hold).toBeGreaterThanOrEqual(0); expect(r.hold).toBeLessThanOrEqual(1 + 1e-9);
          expect(Math.abs(r.pitch), `${f.id}: the lift`).toBeLessThanOrEqual(0.53);
          expect(a, `${f.id}: no more than its manner gives`).toBeLessThanOrEqual(1);
          if (w.manner === 'devout' || w.manner === 'asleep') expect(r, `${f.id}: ${w.manner} at ${t.toFixed(1)}`).toEqual(own(i, t));
          top = Math.max(top, a); most = Math.max(most, w.share);
        }
        seen[h.way(f, 0).manner] = (seen[h.way(f, 0).manner] ?? 0) + 1;
        if (top > 0.5) turned++; else kept++;
        /* whoever may answer at all does so in that time, the viewer standing right before them */
        if (most > 0 && list.length) expect(top, `${f.id} (${h.way(f, 0).manner}) answers`).toBeGreaterThan(0.5);
      });
    }
    /* all the manners are met in the scenes, and most people answer */
    for (const m of ['ranks', 'devout', 'person', 'busy', 'ease', 'passer', 'seated', 'idle']) expect(seen[m] ?? 0, m).toBeGreaterThan(0);
    expect(turned).toBeGreaterThan(350);
    expect(turned).toBeGreaterThan(kept * 4);
    /* every figure of every scene, a minute and more of its round at fifteen steps a second: about a minute on a four-core machine
       (D-49: over the 30 s that the config gives a test), more as the scenes fill; the same checks, the time it needs */
  }, 180_000);
});

describe('giving way to the viewer (F-35): who, where and when — the steps are the gait\'s', () => {
  it('one who walks by and one who stands at leisure give way; a rank, a sentry, one who sits, works, prays, talks or is named do not', () => {
    expect(givesWay('passer')).toBe(true); expect(givesWay('idle')).toBe(true);
    for (const m of ['ranks', 'devout', 'asleep', 'person', 'busy', 'ease', 'seated'] as const) expect(givesWay(m), m).toBe(false);
  });

  it('a step across the viewer\'s way, to the side one is already on, far enough to leave the way free and no farther than a step', () => {
    /* the viewer walks north (−z) at a pace; one stands two metres before them, a hand to the right of their line */
    const going = { x: 0, z: 0, vx: 0, vz: -1.2 };
    const right = stepAside({ x: 0.15, z: -2 }, going)!;
    expect(right.dz).toBeCloseTo(0, 9);          /* straight across the way */
    expect(right.dx).toBeCloseTo(0.6, 9);          /* to the right, where he already is: the whole step, the line is 0,75 m off */
    const left = stepAside({ x: -0.4, z: -2 }, going)!;
    expect(left.dx).toBeCloseTo(-0.35, 9);          /* to the left, just to 0,75 m from the line */
    /* whichever way the viewer goes: east at a pace, one before them a little to the north */
    const east = stepAside({ x: 1.5, z: -0.2 }, { x: 0, z: 0, vx: 1, vz: 0 })!;
    expect(east.dx).toBeCloseTo(0, 9); expect(east.dz).toBeCloseTo(-0.55, 9);
    for (const s of [right, left, east]) expect(Math.hypot(s.dx, s.dz)).toBeLessThanOrEqual(0.6 + 1e-9);
  });

  it('no step when the viewer stands, goes another way, is not near yet or has passed, or when one is clear of the way already', () => {
    expect(stepAside({ x: 0, z: -2 }, { x: 0, z: 0 })).toBeNull();
    expect(stepAside({ x: 0, z: -2 }, { x: 0, z: 0, vx: 0, vz: -0.1 })).toBeNull();          /* barely moving */
    expect(stepAside({ x: 0, z: -2 }, { x: 0, z: 0, vx: 0, vz: 1.2 })).toBeNull();           /* walking away */
    expect(stepAside({ x: 0, z: -3 }, { x: 0, z: 0, vx: 0, vz: -1.2 })).toBeNull();          /* three metres off: not yet */
    expect(stepAside({ x: 0.7, z: -2 }, { x: 0, z: 0, vx: 0, vz: -1.2 })).toBeNull();        /* beside the way, not in it */
    expect(stepAside({ x: 0, z: 0.5 }, { x: 0, z: 0, vx: 0, vz: -1.2 })).toBeNull();         /* behind the viewer */
  });

  it('the host steps aside when walked at, stays there while the viewer passes, and the way back begins when they have gone by', () => {
    const h = createHeed(rules), f = man('host', 0, -3);
    expect(h.aside('host')).toBeNull();
    /* the viewer walks north at 1,2 m/s, from three metres south of him, right at him */
    let t = 0, z = 0;
    const walk = (to: number): void => { for (; z > to; z -= 1.2 / 30, t += 1 / 30) { h.see(at(0.1, z, { vx: 0, vz: -1.2 })); h.look(f, FREE, t); } };
    walk(-0.5);
    expect(h.aside('host')).toBeNull();          /* two and a half metres off: not in the way yet */
    walk(-1.2);
    const a = h.aside('host')!;
    expect(a).toBeTruthy(); expect(a.back).toBeNull();
    expect(a.dx).toBeLessThan(-0.5); expect(a.dz).toBeCloseTo(0, 9);          /* to his side of the line (the viewer goes a hand to the east of him) */
    expect(a.out).toBeGreaterThan(0.4); expect(a.out).toBeLessThan(1.1);
    walk(-3.2);
    expect(h.aside('host')).toBe(a); expect(a.back).toBeNull();          /* abreast of him: still aside, the same step */
    walk(-3.6);
    expect(a.back).not.toBeNull();          /* gone by: back to his place */
    const back = a.back!;
    walk(-3.6 - 1.2 * 1.3);
    expect(back).toBeGreaterThan(a.out);
    expect(h.aside('host')).toBeNull();          /* and there he is again */
  });

  it('a sentry and one who sits stay where they are; a viewer who stops before someone moves no one', () => {
    for (const f of [man('sentry', 0, -3, { dress: 'grenadier-1812' }), man('sitter', 0, -3, { pose: 'sit' }), man('smith', 0, -3, { pose: 'work' })]) {
      const h = createHeed(rules);
      for (let t = 0, z = 0; z > -2.5; z -= 1.2 / 30, t += 1 / 30) { h.see(at(0, z, { vx: 0, vz: -1.2 })); h.look(f, FREE, t); }
      expect(h.aside(f.id), f.id).toBeNull();
    }
    const h = createHeed(rules), f = man('host', 0, -3);
    for (let t = 0; t < 5; t += 1 / 30) { h.see(at(0, -1.6)); h.look(f, FREE, t); }
    expect(h.aside('host')).toBeNull();
    /* and one who has stepped aside comes back when the viewer takes to the air */
    const h2 = createHeed(rules);
    let t = 0;
    for (let z = 0; z > -1.5; z -= 1.2 / 30, t += 1 / 30) { h2.see(at(0, z, { vx: 0, vz: -1.2 })); h2.look(f, FREE, t); }
    expect(h2.aside('host')?.back).toBeNull();
    h2.see(at(0, -1.5, { afoot: false })); h2.look(f, FREE, t + 0.1);
    expect(h2.aside('host')?.back).toBeCloseTo(t + 0.1, 6);
  });

  it('the engine gives the heed the viewer\'s own motion and tells anyone where a figure has stepped', () => {
    const index = src('field3d/room/index.ts');
    expect(index).toMatch(/went\.vx \+= \(\(x - went\.x\) \/ dt - went\.vx\) \* k; went\.vz \+= \(\(z - went\.z\) \/ dt - went\.vz\) \* k;/);
    expect(index).toMatch(/aside: \(id: string\) => \{ const f = \(data\.people \?\? \[\]\)\.find\(\(p\) => p\.id === id\); return heed && f \? heed\.aside\(inScene\(data\.id, \[f\]\)\[0\]!\.id\) : null; \},/);
  });
});

describe('the gestures of the time come with their pages (data/research/v95/greetings.json)', () => {
  interface Gesture { id: string; era: string; kind: 'greeting' | 'prayer'; who: string; gesture: string; quote: string; more?: string[]; source: string; at: string; mark: string; evidence: string; limits: string; use: string }
  const record = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'v95', 'greetings.json'), 'utf8')) as { sources: { id: string; url: string; pdf: string; host: string; checked: string; imprint: string }[]; gestures: Gesture[]; open: string[] };

  it('every gesture is a phrase of an edition with its page, checked, from a house on the white list', () => {
    const sources = new Map(record.sources.map((s) => [s.id, s]));
    expect(record.gestures.length).toBeGreaterThanOrEqual(4);
    for (const g of record.gestures) {
      const s = sources.get(g.source);
      expect(s, g.id).toBeTruthy();
      expect(judgeHost(s!.url), g.id).toBe('trusted'); expect(judgeHost(s!.pdf), g.id).toBe('trusted');
      expect(g.quote.length, g.id).toBeGreaterThan(20);
      expect(g.at, g.id).toMatch(/с\. \d+/);
      expect(g.mark, g.id).toBe('V');
      expect(s!.checked, g.id).toMatch(/факсимиле/);
      /* a novel of the 1860s about 1812 is a mention, not a document of the time */
      expect(g.evidence, g.id).toBe(s!.id === 'zertsalo-1767' ? 'documented' : 'mentioned');
      expect(g.limits.length, g.id).toBeGreaterThan(20);
      for (const text of [g.quote, g.who, g.limits, g.use, s!.imprint]) expect(namesBannedSource(text), g.id).toBe(false);
    }
  });

  it('a greeting is kept apart from a prayer, and what no source gives is said to be open', () => {
    const greetings = record.gestures.filter((g) => g.kind === 'greeting'), prayers = record.gestures.filter((g) => g.kind === 'prayer');
    expect(greetings.map((g) => g.id).sort()).toEqual(['cap-off-bow-town-1879', 'cap-off-peasants-1812', 'caps-off-servants-1812', 'hand-to-peak-officer-1812', 'hat-off-bend-gentleman-1812', 'hat-off-head-high-1812', 'hat-off-young-noble-1717', 'hat-raised-town-1879']);
    for (const g of prayers) expect(g.use, g.id).toMatch(/^Не для отклика на зрителя/);
    /* the soldier's greeting of 1812 has no source yet: the sentry only glances, and the record says why */
    expect(record.open.join(' ')).toMatch(/нижний чин 1812 г\./);
    expect(record.open.join(' ')).toMatch(/кивок с пометкой «реконструкция»/);
  });
});
