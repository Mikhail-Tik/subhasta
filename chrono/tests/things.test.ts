/* The things of a ground (field3d/things.ts; task F-4): which thing a look falls on, where a man stands to look at one, how the
   field view puts them on the land, opens their card and gives them to the hand. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { lookDown, standBy, thingAt, thingCode, thingFrom } from '../src/field3d/things';
import { controlsOf, meaning } from '../src/field3d/shared/keys';

const src = (file: string): string => readFileSync(join(__dirname, '..', 'src', file), 'utf8');
const unit = (x: number, y: number, z: number): { x: number; y: number; z: number } => { const l = Math.hypot(x, y, z); return { x: x / l, y: y / l, z: z / l }; };

describe('a look at the things of a ground', () => {
  const list = [{ x: 0, y: 10, z: 0, size: 0.75 }, { x: 4, y: 10, z: 0, size: 0.06 }, { x: 0, y: 10, z: -30, size: 0.75 }];
  it('falls on the thing looked at, and on the nearer of two in a line', () => {
    const eye = { x: 0, y: 11.7, z: 2 };
    expect(thingAt(list, eye, unit(0, -1.5, -2))).toBe(0);
    expect(thingAt(list, eye, unit(4, -1.6, -2))).toBe(1);
    /* over the first to the third behind it: the first is nearer the eye and is the one meant */
    expect(thingAt(list, { x: 0, y: 10.4, z: 6 }, unit(0, -0.01, -1))).toBe(0);
  });
  it('misses when the look goes elsewhere, behind the eye or beyond the reach', () => {
    const eye = { x: 0, y: 11.7, z: 2 };
    expect(thingAt(list, eye, unit(1, 0.2, 1))).toBe(-1);
    expect(thingAt(list, eye, unit(-3, -1.5, -2))).toBe(-1);
    expect(thingAt(list, { x: 0, y: 11.7, z: 80 }, unit(0, -0.02, -1), 45)).toBe(-1);
    expect(thingAt([], eye, unit(0, -1, 0))).toBe(-1);
  });
  it('a small thing some way off is still found by a finger: the target grows with the distance', () => {
    /* a shot 20 m off, the look a quarter of a metre beside it */
    expect(thingAt([{ x: 0, y: 0, z: -20, size: 0.06 }], { x: 0.25, y: 1.7, z: 0 }, unit(0, -1.67, -20))).toBe(0);
    /* the same miss at arm's length is a miss */
    expect(thingAt([{ x: 0, y: 0, z: -1, size: 0.06 }], { x: 0.6, y: 1.7, z: 0 }, unit(0, -1.67, -1))).toBe(-1);
  });
});

describe('standing by a thing', () => {
  it('a man stops two metres short of it, on the side he comes from, turned to it', () => {
    const s = standBy({ x: 100, z: 50 }, { x: 100, z: 90 });
    expect(s.x).toBeCloseTo(100, 6); expect(s.z).toBeCloseTo(52, 6);
    expect(s.bearing).toBeCloseTo(0, 6);                  // he came from the south: he looks north
    const e = standBy({ x: 100, z: 50 }, { x: 40, z: 50 }, 3);
    expect(e.x).toBeCloseTo(97, 6); expect(e.bearing).toBeCloseTo(90, 6);
    /* from straight over it he steps back to the south */
    const over = standBy({ x: 5, z: 5 }, { x: 5, z: 5 });
    expect(over.z).toBeCloseTo(7, 6); expect(over.bearing).toBeCloseTo(0, 6);
  });
  it('and looks down at it: steeper from a rampart, never straight down, never along the horizon', () => {
    expect(lookDown(1.7, 2)).toBeCloseTo(-40.4, 1);
    expect(lookDown(1.7, 2, 1.5)).toBeLessThan(lookDown(1.7, 2));
    expect(lookDown(1.7, 0.1)).toBe(-70);
    expect(lookDown(1.7, 200)).toBe(-8);
  });
});

describe('the field view and its things', () => {
  const view = src('field3d/view.ts'), things = src('field3d/things.ts');
  it('lays on the land the things the cartridge gives this ground, and no others', () => {
    expect(view).toMatch(/\(this\.o\.ix\.pkg\.fieldThings \?\? \[\]\)\.filter\(\(t\) => t\.battleId === this\.o\.battle\.id\)/);
    expect(things).toMatch(/await import\('\.\/room\/props'\)/);       // the shapes are read only by a ground that has things
    /* the engine knows no thing and no ground by name: all of it comes from the record */
    expect(things.replace(/\/\*[\s\S]*?\*\//g, '')).not.toMatch(/borodino|бородин|musket-1808|tesak/i);
    expect(things).toMatch(/mesh\.position\.set\(q\.x, y \+ 0\.012, q\.z\)/);
  });
  it('a thing far off costs no draw call; the one in the hand is always drawn', () => {
    expect(things).toMatch(/p\.mesh\.visible = p\.mesh === held \|\| Math\.hypot\([^)]*\) < SEEN/);
  });
  it('the eye comes to a thing by the commanded view\'s curve, and the thing rises when the eye has come', () => {
    expect(view).toMatch(/private goToThing\(p: Placed\): void \{[\s\S]{0,260}this\.lookFrom\(s\.x, s\.z, s\.bearing, lookDown\(/);
    expect(view).toMatch(/else if \(this\.nearThing\(p\)\) \{ things\.take\(p\.thing\.id\); this\.handAsk = ''/);
    expect(view).toMatch(/this\.walker\?\.freeze\(busy\)/);
  });
  it('a drag, a pinch and the wheel are the hand\'s while a thing is up; a touch is not a step', () => {
    expect(view).toMatch(/if \(this\.things\?\.holding\) \{[\s\S]{0,420}this\.things\.turn\(e\.clientX - was\.x, e\.clientY - was\.y\)/);
    expect(view).toMatch(/if \(this\.things\?\.holding\) \{ this\.things\.zoom\(e\.deltaY > 0 \? 1\.08 : 0\.926\); return; \}/);
    expect(view).toMatch(/if \(this\.things\?\.holding\) return;\n\s+if \(this\.bat\.placing\)/);
  });
  it('the card keeps the first layer short and puts the editions one touch away', () => {
    expect(view).toMatch(/el\('p', 'cg-g-thing-cap', tie\(t\.caption\)\)/);
    expect(view).toMatch(/sourceButton\(this\.o\.ix, \{ about: t\.name, provenance: \[\.\.\.t\.provenance, \.\.\.t\.placedBy\], evidence: t\.evidence, note: t\.placed \}\)/);
    expect(view).toMatch(/el\('summary', '', 'Подробнее'\)/);
  });
  it('E is the hand on a field as in a scene, and the table says so', () => {
    expect(meaning('KeyE', 'field', 'foot')).toEqual(['hand']);
    expect(controlsOf('field', false).map(([what]) => what)).toContain('Взять в руки');
    expect(controlsOf('field', true).map(([what]) => what)).toContain('Взять в руки');
    expect(view).toMatch(/if \(e\.code === 'KeyE'\) \{ this\.toHand\(\);/);
  });
});

describe('a thing\'s state for a lesson\'s stop and a link (F-25)', () => {
  it('goes into a short string and comes back the same', () => {
    for (const s of [{ id: 'borodino-musket-1808', hand: false, used: false }, { id: 'borodino-musket-1808', hand: true, used: false }, { id: 'borodino-canister', hand: false, used: true }, { id: 'moscow-sabre-klingenthal', hand: true, used: true }]) {
      expect(thingFrom(thingCode(s))).toEqual(s);
    }
    expect(thingCode({ id: 'borodino-musket-1808', hand: true, used: true })).toBe('borodino-musket-1808,h,u');
    expect(thingFrom('borodino-canister,u,h')).toEqual({ id: 'borodino-canister', hand: true, used: true });
  });
  it('what is not a state is not read as one', () => {
    for (const bad of ['', ',h', 'Musket', 'a b', 'borodino-musket-1808,x', 'borodino-musket-1808,h,h', 'borodino-musket-1808,h,u,h', '<script>']) expect(thingFrom(bad), bad).toBeNull();
  });
  it('the ground gives the open thing\'s state and goes to a recorded one — also when asked before the things are laid', () => {
    const view = src('field3d/view.ts');
    expect(view).toMatch(/get thing\(\): ThingState \| null \{/);
    expect(view).toMatch(/showThing\(s: ThingState \| null\): boolean \{[\s\S]{0,700}this\.openThing\(s\.id\);[\s\S]{0,200}this\.things!\.use\(s\.id\);[\s\S]{0,200}this\.toHand\(\);/);
    expect(view).toMatch(/if \(known\) this\.thingWant = \{ \.\.\.s \};/);
    expect(view).toMatch(/const want = this\.thingWant; this\.thingWant = null; if \(want\) this\.showThing\(want\);/);
    /* another flight may take the eye first (the ground's opening): the eye is sent again when it stands, three times at most,
       and never against the viewer's own hand */
    expect(view).toMatch(/else if \(this\.stoodFor > 0\.7\) \{ this\.thingTries\+\+; this\.goToThing\(p\); \}/);
    expect(view).toMatch(/this\.thingTries >= 3\) this\.thingGo = '';/);
    expect(view).toMatch(/this\.thingGo = '';\s+\/\* the viewer's own hand on the picture/);
  });
});
