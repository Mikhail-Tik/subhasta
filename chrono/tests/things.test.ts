/* The things of a ground (field3d/things.ts; task F-4): which thing a look falls on, where a man stands to look at one, how the
   field view puts them on the land, opens their card and gives them to the hand. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { attachment, GLASS_FIELD, glassLine, glassOf, isMap, keeperKind, keptAt, laidOn, lookAtWorn, lookDown, MAP_SHAPES, standBefore, standBy, takenOf, thingAt, thingCode, thingFrom } from '../src/field3d/things';
import { SHAPES_FIELD1812 } from '../src/field3d/room/shapes/field1812';
import { TAKEN } from '../src/field3d/crowd';
import { frontMen } from '../src/field3d/army';
import { slotOf } from '../src/field3d/drill';
import { era1812 } from '../src/data/eras/1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';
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
    expect(things).toMatch(/p\.mesh\.visible = p\.mesh === held \|\| \(!p\.worn && Math\.hypot\([^)]*\) < SEEN\)/);
  });
  it('the eye comes to a thing by the commanded view\'s curve, and the thing rises when the eye has come', () => {
    expect(view).toMatch(/private goToThing\(p: Placed\): void \{[\s\S]{0,900}this\.lookFrom\(s\.x, s\.z, s\.bearing, p\.worn \? lookAtWorn\([^;]+ : lookDown\(/);
    expect(view).toMatch(/else if \(this\.nearThing\(p\)\) \{ things\.take\(p\.thing\.id\); this\.handAsk = ''/);
    expect(view).toMatch(/this\.walker\?\.freeze\(busy\)/);
  });
  it('a drag, a pinch and the wheel are the hand\'s while a thing is up; a touch is not a step', () => {
    /* …unless the thing is a glass at the eye (F-37): then the drag turns the eye */
    expect(view).toMatch(/if \(this\.things\?\.holding && !this\.glass && !this\.gun\) \{[\s\S]{0,420}this\.things\.turn\(e\.clientX - was\.x, e\.clientY - was\.y\)/);
    expect(view).toMatch(/if \(this\.things\?\.holding\) \{ this\.things\.zoom\(e\.deltaY > 0 \? 1\.08 : 0\.926\); return; \}/);
    expect(view).toMatch(/if \(this\.things\?\.holding\) return;\n\s+if \(this\.bat\.placing\)/);
  });
  it('the card keeps the first layer short and puts the editions one touch away', () => {
    expect(view).toMatch(/el\('p', 'cg-g-thing-cap', tie\(t\.caption\)\)/);
    /* (a firearm adds the sheet its reach and its misses stand on, and what of it is ours: F-39) */
    expect(view).toMatch(/sourceButton\(this\.o\.ix, \{ about: t\.name, provenance: \[\.\.\.t\.provenance, \.\.\.t\.placedBy, \.\.\.\(t\.kept\?\.provenance \?\? \[\]\), \.\.\.\(arm \? GUN_PROVENANCE : \[\]\)\], evidence: t\.evidence,\s+note: `\$\{t\.kept \? `\$\{t\.kept\.basis\} \$\{t\.placed\}` : t\.placed\}\$\{arm \? ` \$\{STEPS_BASIS\} \$\{GUN_BASIS\} \$\{HIT_BASIS\}` : ''\}` \}\)/);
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

describe('a thing where it really was: on a man, at a gun (F-33)', () => {
  const man = { x: 100, y: 12, z: 50, yaw: 0, mounted: false };          /* a man facing north (−z) */
  it('a kiver is on his head, a musket at his chest before him, a knapsack on his back, a pouch at his right hip, a sidearm at his left', () => {
    expect(keptAt(man, 'head')).toMatchObject({ x: 100, z: 50, y: 12, lift: 1.72, worn: true });
    const hands = keptAt(man, 'hands');
    expect(hands.z).toBeLessThan(50); expect(hands.lift).toBeCloseTo(1.25, 6);          /* before him: to the north */
    const back = keptAt(man, 'back');
    expect(back.z).toBeGreaterThan(50); expect(back.lift).toBeCloseTo(1.3, 6);          /* behind him */
    expect(keptAt(man, 'belt').x).toBeGreaterThan(100);                                   /* his right is east when he faces north */
    expect(keptAt(man, 'side').x).toBeLessThan(100);
    for (const how of ['head', 'hands', 'back', 'belt', 'side', 'saddle'] as const) expect(attachment(how, false).worn, how).toBe(true);
  });
  it('turns with him: facing east, what is before him is to the east', () => {
    const east = { ...man, yaw: Math.PI / 2 }, hands = keptAt(east, 'hands'), back = keptAt(east, 'back');
    expect(hands.x).toBeGreaterThan(100); expect(Math.abs(hands.z - 50)).toBeLessThan(0.1);
    expect(back.x).toBeLessThan(100);
  });
  it('a rider carries it half a man higher; his pistols are before the saddle; a dragoon on foot has his at the hip', () => {
    const rider = { ...man, mounted: true };
    expect(keptAt(rider, 'head').lift).toBeGreaterThan(2.3);
    expect(keptAt(rider, 'hands').lift).toBeCloseTo(1.9, 6);
    const saddle = keptAt(rider, 'saddle');
    expect(saddle.lift).toBeCloseTo(1.35, 6); expect(saddle.z).toBeLessThan(50);
    expect(keptAt(man, 'saddle').lift).toBeCloseTo(0.9, 6);
  });
  it('a shot lies on the ground by its gun, not on anyone; what lies on the ground has no keeper', () => {
    const gun = { ...man, y: 3 }, shot = keptAt(gun, 'gun');
    expect(shot.worn).toBe(false); expect(shot.lift).toBe(0);
    expect(Math.hypot(shot.x - gun.x, shot.z - gun.z)).toBeGreaterThan(1.2); expect(Math.hypot(shot.x - gun.x, shot.z - gun.z)).toBeLessThan(1.6);
    expect(keeperKind('gun')).toBe('gun'); expect(keeperKind('saddle')).toBe('horse'); expect(keeperKind('head')).toBe('foot'); expect(keeperKind('ground')).toBe('foot');
    expect(attachment('ground', false)).toEqual({ forward: 0, right: 0, up: 0, worn: false });
  });
  it('the eye looks level at a kiver on a head and a little down at a pouch on a belt', () => {
    expect(Math.abs(lookAtWorn(2, 0.02))).toBeLessThan(1);
    expect(lookAtWorn(2, -0.75)).toBeLessThan(-15); expect(lookAtWorn(2, -0.75)).toBeGreaterThan(-30);
    expect(lookAtWorn(2, 0.75)).toBeGreaterThan(15);          /* up at a rider's kiver */
    expect(lookAtWorn(0.1, 5)).toBe(20); expect(lookAtWorn(0.1, -5)).toBe(-70);
  });
  it('a look falls on a thing a man wears at its own height, not at his feet', () => {
    const worn = [{ x: 0, y: 10, z: 0, size: 0.2, lift: 1.72 }];
    expect(thingAt(worn, { x: 0, y: 11.7, z: 3 }, unit(0, 0.02, -3))).toBe(0);      /* level, at his head */
    expect(thingAt(worn, { x: 0, y: 11.7, z: 3 }, unit(0, -1.5, -3))).toBe(-1);     /* down at his feet: not the kiver */
  });
  it('the engines: the army gives the man nearest to the thing\'s place, the thing goes with him, and it comes back to where he is now', () => {
    const army = src('field3d/army.ts'), things = src('field3d/things.ts'), view = src('field3d/view.ts'), hand = src('field3d/shared/hand.ts');
    expect(army).toMatch(/wearer\(unitId: string, kind: 'foot' \| 'horse' \| 'gun', near\?: \{ x: number; z: number \}\): \{ x: number; y: number; z: number; yaw: number; mounted: boolean; row: number; man: number \} \| null \{/);
    /* of a battalion — men of its front rank by the place; of a battery — every gun is looked at; the nearest to the thing's place */
    expect(army).toMatch(/const men = want === 'gun' \? Array\.from\(\{ length: alive \}, \(_, k\) => k\) : near \? frontMen\(form, alive, lines, lx\) : \[0\];/);
    expect(army).toMatch(/const d: number = near \? Math\.hypot\(x - near\.x, z - near\.z\) : best \? Infinity : 0;/);
    expect(things).toMatch(/const kept = p\.thing\.kept, k = kept\?\.by && this\.o\.keeper \? this\.o\.keeper\(kept\.by, keeperKind\(kept\.how\), p\.spot\) : null;/);
    /* a unit that is not on the ground at this hour: the thing lies on its spot and the card says so */
    expect(things).toMatch(/p\.away = !!kept\?\.by && !!this\.o\.keeper && !k;/);
    expect(view).toMatch(/p\.away \? ' В этот час части здесь нет: вещь лежит на своём месте\.' : ''/);
    expect(things).toMatch(/if \(p\.mesh === held\) this\.hand\.rehome\(this\.tmp\); else p\.mesh\.position\.copy\(this\.tmp\);/);
    expect(hand).toMatch(/rehome\(position: THREE\.Vector3\): void \{ if \(held\) home\.copy\(position\); \}/);
    expect(view).toMatch(/const k = this\.army\?\.wearer\(unit, kind, near\) \?\? null;/);
    /* a unit that has marched off the ground keeps nothing on it */
    expect(view).toMatch(/return k\.x > w0 \+ 20 && k\.x < e0 - 20 && k\.z > n0 \+ 20 && k\.z < s0 - 20 \? k : null;/);
    expect(view).toMatch(/const s = project\(p\.x, p\.y \+ p\.lift, p\.z\);/);
    /* the card says where it was; a thing on a man is taken from him and given back */
    expect(view).toMatch(/if \(t\.kept\) nodes\.push\(el\('p', 'cg-g-thing-where', tie\(`Где: \$\{t\.kept\.where\}\.\$\{p\.away \?/);
    expect(view).toMatch(/\(up \? \(p\.worn \? 'Вернуть' : 'Положить'\) : \(p\.worn \? 'Взять' : 'В руки'\)\)/);
  });
});

describe('coming up to a man who wears a thing (F-33)', () => {
  it('one stands face to face with him, two paces before him; behind him for what is on his back', () => {
    const north = standBefore({ x: 10, z: 20 }, 0);            /* he faces north: one stands to the north of him, looking south */
    expect(north.x).toBeCloseTo(10, 6); expect(north.z).toBeCloseTo(17.8, 6); expect(north.bearing).toBeCloseTo(180, 6);
    const east = standBefore({ x: 10, z: 20 }, Math.PI / 2, 3);
    expect(east.x).toBeCloseTo(13, 6); expect(east.z).toBeCloseTo(20, 6); expect(east.bearing).toBeCloseTo(270, 6);
    const pack = standBefore({ x: 10, z: 20 }, 0, 2.2, true);
    expect(pack.z).toBeCloseTo(22.2, 6); expect(pack.bearing).toBeCloseTo(0, 6);     /* behind him, looking the way he looks */
  });
  it('the field view does so: face to face for a kiver or a musket, behind for a knapsack', () => {
    expect(src('field3d/view.ts')).toMatch(/p\.worn && p\.facing !== undefined \? standBefore\(p, p\.facing, back, p\.thing\.kept\?\.how === 'back'\) : standBy\(p, this\.camera\.position, back\)/);
  });
});

describe('a thing taken from a man is not on him while the viewer holds it (F-36)', () => {
  const kept = (how: string, shape = 'field-musket') => ({ shape, kept: { how, where: 'x', basis: 'y' } }) as never;
  it('his headgear, what his hand carries, his knapsack, the bayonet alone; what the figure does not show changes nothing of his', () => {
    expect(takenOf(kept('head', 'field-kiver'))).toBe('headgear');
    expect(takenOf(kept('hands', 'field-musket'))).toBe('carried');
    expect(takenOf(kept('hands', 'field-pike'))).toBe('carried');
    expect(takenOf(kept('hands', 'field-bayonet'))).toBe('bayonet');
    expect(takenOf(kept('back', 'field-ranets'))).toBe('pack');
    expect(takenOf(kept('belt', 'field-pouch'))).toBe('belt'); expect(takenOf(kept('side', 'field-tesak'))).toBe('side');
    for (const how of ['saddle', 'gun', 'ground']) expect(takenOf(kept(how)), how).toBeNull();
    expect(takenOf({ shape: 'field-kiver' } as never)).toBeNull();
  });

  it('the things of the cartridge: every kiver, bearskin, musket, pike and knapsack that a man keeps is taken from his figure', () => {
    const things = (era1812 as unknown as SynchronyCartridge).fieldThings ?? [], by = new Map(things.map((x) => [x.id, takenOf(x)]));
    expect(by.get('borodino-kiver-1812')).toBe('headgear'); expect(by.get('moscow-bearskin-guard')).toBe('headgear'); expect(by.get('smolensk-kiver-1812')).toBe('headgear');
    expect(by.get('borodino-musket-1808')).toBe('carried'); expect(by.get('borodino-fr-musket-1777')).toBe('carried'); expect(by.get('borodino-cossack-pike')).toBe('carried');
    expect(by.get('borodino-bayonet-1808')).toBe('bayonet'); expect(by.get('smolensk-bayonet-1808')).toBe('bayonet');
    expect(by.get('borodino-ranets-1808')).toBe('pack');
    expect(by.get('borodino-suma-1808')).toBe('belt'); expect(by.get('borodino-tesak-1807')).toBe('side'); expect(by.get('smolensk-palash')).toBe('side');
    /* pistols and a musket at the saddle are not drawn on a rider; a shot lies by its gun; what is on the ground is no one's */
    for (const id of ['borodino-pistol-1809', 'smolensk-dragoon-musket-1809', 'borodino-shot-12pdr', 'moscow-furs']) expect(by.get(id), id).toBeNull();
    expect(things.filter((x) => takenOf(x)).length).toBeGreaterThanOrEqual(17);
  });

  it('the crowd is told once when it changes, and the thing is the man\'s again when it is back on him or the ground is left', () => {
    const crowd = src('field3d/crowd.ts'), army = src('field3d/army.ts'), things = src('field3d/things.ts'), view = src('field3d/view.ts');
    /* the crowd's entry and its names are lane L's (L-54, tests/bare.test.ts): the same names here */
    expect(TAKEN).toEqual({ headgear: 1, carried: 2, pack: 3, bayonet: 4, belt: 5, side: 6 });
    expect(crowd).toMatch(/take\(from: \{ row: number; man: number; what: Taken \} \| null\): void/);
    expect(army).toMatch(/mounted: want === 'horse', row: best\.row, man: best\.man \}/);
    expect(things).toMatch(/const mine = held \? this\.list\.find\(\(p\) => p\.mesh === held\) : undefined, what = mine\?\.worn && mine\.on \? takenOf\(mine\.thing\) : null;/);
    expect(things).toMatch(/if \(key !== this\.takenKey\) \{ this\.takenKey = key; this\.o\.taken\?\.\(from\); \}/);
    expect(things).toMatch(/if \(this\.takenKey\) this\.o\.taken\?\.\(null\);/);
    expect(view).toMatch(/const k = this\.army\?\.wearer\(unit, kind, near\) \?\? null;/);
    expect(view).toMatch(/taken: \(from\) => this\.crowd\?\.take\(from\) \}\);/);
  });
});

describe('the man one can walk up to: of the front rank, by the thing\'s place, not at the flanks (F-36)', () => {
  const g = { ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 24, men: 417, files: 139, crewPerGun: 8 };
  it('in a line: the front-rank man of the file nearest to the place, six files and more from either end', () => {
    const F = Math.ceil(417 / 3);
    /* the middle of the line */
    expect(frontMen('line', 417, g, 0)).toEqual([69 * 3]);
    /* twelve metres to one side of the centre: that file, and its mirror for a line counted from the other flank */
    const [a, b] = frontMen('line', 417, g, 12);
    expect(a! % 3).toBe(0); expect(b! % 3).toBe(0);
    expect(slotOf('line', a!, 0.5, 417, g as never).x).toBeGreaterThan(11.5); expect(slotOf('line', a!, 0.5, 417, g as never).x).toBeLessThan(12.5);
    expect(slotOf('line', b!, 0.5, 417, g as never).x).toBeLessThan(-11.5);
    for (const n of [a!, b!]) expect(slotOf('line', n, 0.5, 417, g as never).rank).toBe(0);
    /* a place beyond the flank: not the flank man — the sixth file from the end */
    const far = frontMen('line', 417, g, 500);
    expect(far).toEqual([(F - 1 - 6) * 3, 6 * 3]);
    expect(far).not.toContain(0);
    /* a thin line keeps what it can */
    expect(frontMen('line', 9, g, 0)).toEqual([3]);
    expect(frontMen('line', 2, g, 0)).toEqual([0]);
  });
  it('in a column: a man of its first rank, two files from its edge; other formations: their first man', () => {
    const men = frontMen('column', 417, g, 0);
    expect(men.length).toBeGreaterThan(0);
    for (const n of men) { /* L-101: numbered file by file, three men to a file, as in the line */ expect(n / 3).toBeGreaterThanOrEqual(2); expect(n / 3).toBeLessThan(22); expect(slotOf('column', n, 0.5, 417, g as never).rank).toBe(0); expect(slotOf('column', n, 0.5, 417, g as never).z).toBeLessThan(0.2); }
    expect(frontMen('column', 417, g, 99)).toEqual([21 * 3, 2 * 3]);
    for (const form of ['open', 'march', 'team', 'crew', 'escort'] as const) expect(frontMen(form, 60, g, 3), form).toEqual([0]);
  });
});

describe('a glass to look through: the spyglass on the field (F-37)', () => {
  const things = (era1812 as unknown as SynchronyCartridge).fieldThings ?? [];
  it('a spyglass narrows the eye\'s forty-five degrees to four and a half; nothing else is a glass', () => {
    expect(GLASS_FIELD['pokl-spyglass']).toBe(4.5);
    expect(glassOf({ shape: 'pokl-spyglass' })).toBe(4.5);
    for (const shape of ['field-musket', 'fili-kiver', 'field-shot-12']) expect(glassOf({ shape }), shape).toBeNull();
    /* about ten times nearer than the eye's own lens on the field */
    expect(Math.tan((45 * Math.PI) / 360) / Math.tan((4.5 * Math.PI) / 360)).toBeGreaterThan(10); expect(Math.tan((45 * Math.PI) / 360) / Math.tan((4.5 * Math.PI) / 360)).toBeLessThan(11);
  });

  it('Borodino has two, each on a command post, each with its page; one looks through them from the hand', () => {
    const glasses = things.filter((x) => glassOf(x) !== null);
    expect(glasses.map((x) => x.id).sort()).toEqual(['borodino-spyglass-gorki', 'borodino-spyglass-shevardino']);
    for (const x of glasses) {
      expect(x.action?.label).toBe('Посмотреть в трубу'); expect(x.action?.undo).toBe('Опустить трубу');
      expect(x.provenance[0]!.certainty).toBe('V'); expect(x.provenance[0]!.sourceId).toBe('l-n-tolstoi-c728b8');
      expect(x.caption).toMatch(/Толстой/); expect(x.detail).toMatch(/литературный отклик/); expect(x.detail).toMatch(/допущение редакции/);
      /* in the novel it is in a named man\'s hands: the card says so, and why it lies here */
      expect(x.kept?.how).toBe('ground'); expect(x.kept?.basis).toMatch(/в руках (Кутузова|Наполеона)/);
    }
    expect(glasses.find((x) => x.id.endsWith('gorki'))!.provenance[0]!.citationDetail).toMatch(/с\. 227/);
    expect(glasses.find((x) => x.id.endsWith('shevardino'))!.provenance[0]!.citationDetail).toMatch(/с\. 239/);
  });

  it('what the glass is laid on: the mark nearest to the line of sight within its round, the nearer of two on one line', () => {
    const eye = { x: 0, z: 0 };
    const marks = [{ name: 'Флеши', x: 0, z: -1000 }, { name: 'Семёновское', x: 400, z: -1000 }, { name: 'Батарея', x: 0, z: -2000 }, { name: 'Позади', x: 0, z: 800 }];
    /* looking north: the flèches, a kilometre off — not the battery beyond them on the same line, not what is behind the eye */
    expect(laidOn(eye, 0, marks, 3.6)).toMatchObject({ name: 'Флеши', x: 0, z: -1000 }); expect(laidOn(eye, 0, marks, 3.6)!.metres).toBeCloseTo(1000, 6);
    /* turned to Semyonovskoye (atan(400/1000) ≈ 21,8° east of north) */
    expect(laidOn(eye, 21.8, marks, 3.6)!.name).toBe('Семёновское');
    /* between the two: open land in a narrow glass */
    expect(laidOn(eye, 10, marks, 3.6)).toBeNull();
    /* a battalion is met as far as its front reaches: 90 m of front a kilometre off is 2,6° to each side of its middle */
    expect(laidOn(eye, 4, [{ name: 'Батальон', x: 0, z: -1000, wide: 90 }], 3.6)!.name).toBe('Батальон');
    expect(laidOn(eye, 4, [{ name: 'Батальон', x: 0, z: -1000 }], 3.6)).toBeNull();
    /* what the land hides is not what the glass shows: the next one is taken */
    expect(laidOn(eye, 0, marks, 3.6, (m) => m.name !== 'Флеши')!.name).toBe('Батарея');
    /* nothing nearer than twenty metres: that is under one\'s feet */
    expect(laidOn(eye, 0, [{ name: 'Рядом', x: 0, z: -10 }], 3.6)).toBeNull();
  });

  it('the line under the round: what, how far, on what bearing', () => {
    expect(glassLine({ name: 'Шевардинский редут', metres: 2140 }, 248.4)).toBe('Шевардинский редут · 2,1 км · пеленг 248°');
    expect(glassLine({ name: 'Багратионовы флеши: редан', metres: 764 }, 55.2)).toBe('Багратионовы флеши: редан · 760 м · пеленг 55°');
    expect(glassLine({ name: 'Бородино', metres: 997 }, -10)).toBe('Бородино · 1,0 км · пеленг 350°');
    expect(glassLine(null, 359.7)).toBe('пеленг 0°');
  });

  it('the engines: the hand raises it to the eye, the eye\'s own spring narrows the lens, the turn is the eye\'s, the wheel leaves it be', () => {
    const hand = src('field3d/shared/hand.ts'), things2 = src('field3d/things.ts'), view = src('field3d/view.ts'), css = src('field3d/view.css');
    expect(hand).toMatch(/aside\(on: boolean\): void \{ atEye = on; \}/);
    expect(hand).toMatch(/\(veil\.material as THREE\.MeshBasicMaterial\)\.opacity = 0\.6 \* k \* \(1 - e\) \* \(1 - s\);\s+if \(e > 0\.6\) m\.visible = false;/);
    expect(things2).toMatch(/get looking\(\): string \{[\s\S]{0,160}p\.state === 1 && glassOf\(p\.thing\) !== null \? id : '';/);
    expect(things2).toMatch(/this\.hand\.aside\(!!this\.looking\);/);
    /* raised and lowered by the state of the thing alone, so a view put back from an address raises it too */
    expect(view).toMatch(/const looking = things\.looking;\s+if \(looking !== this\.glass\) this\.setGlass\(looking\);/);
    /* no jump of the camera: the shared eye\'s spring takes the lens there and back (CLAUDE.md, section 3) */
    expect(view).toMatch(/w\.peer\(ahead, field\);/); expect(view).toMatch(/w\.peer\(null, this\.glassWas\); w\.freeze\(this\.handHolds\);/);
    expect(view).not.toMatch(/setGlass[\s\S]{0,1600}camera\.fov = /);
    expect(view).toMatch(/if \(this\.glass \|\| this\.gun\) return;\s+\/\* a thing in the hand: the wheel brings it nearer or farther \*\//);
    expect(view).toMatch(/if \(e\.code === 'KeyE' \|\| k === 'escape'\) \{ this\.lowerGlass\(\); e\.stopPropagation\(\); e\.preventDefault\(\); return; \}/);
    /* asked for where it lies, it is drawn out and taken up first */
    expect(view).toMatch(/if \(glassOf\(t\) !== null && !p\.state && this\.things!\.holding !== t\.id\) \{ this\.things!\.use\(t\.id\); if \(!this\.handAsk\) this\.toHand\(\); return; \}/);
    /* laid first on troops in sight toward the middle of the field; the line under the round names only what is in sight */
    expect(view).toMatch(/laidOn\(eye, toCentre, this\.glassMarks\(true\), 70, this\.inSight\)/);
    /* in sight: the line to a man's knees clears the land by a pace all the way, and passes over the woods */
    expect(view).toMatch(/if \(eye\.y \+ \(ty - eye\.y\) \* k - land < 0\.8\) return false;/);
    expect(view).toMatch(/land \+= w \* w \* \(3 - 2 \* w\) \* 18;/);
    expect(view).toMatch(/const on = laidOn\(this\.camera\.position, bearing, this\.glassMarks\(false\), \(glassOf\(p\.thing\) \?\? 4\.5\) \* 0\.8, this\.inSight\), line = glassLine\(on, bearing\);/);
    /* what the glass is laid on is what it is focused on: those men are the ones drawn in detail */
    expect(view).toMatch(/far = this\.glassOn > 0 \? Math\.min\(land, this\.glassOn\) : land;/);
    expect(css).toMatch(/\.cg-g-glass\{--r:min\(35vh,36vw\);position:absolute;inset:0;pointer-events:none/);
    /* the men in the round are drawn as from as near as the glass brings them: the crowd counts its detail from that point,
       which moves out and back with the lens — light, air and the eye's own effects stay the eye's */
    const crowd = src('field3d/crowd.ts');
    expect(crowd).toMatch(/const d = this\.data, eye = this\.lodFrom \?\? camera\.position;\s+\(this\.uniforms\.uLod!\.value as THREE\.Vector3\)\.copy\(eye\);/);
    expect(crowd).toMatch(/vFade = smoothstep\(T - W, T \+ W, length\(at - uLod\)\);/);
    expect(crowd).toMatch(/float close = length\(at \+ vec3\(0\.0, 1\.0, 0\.0\) - uEye\);/);
    expect(view).toMatch(/const power = Math\.max\(1, Math\.tan\(\(this\.glassWas \* D2R\) \/ 2\) \/ Math\.tan\(\(this\.camera\.fov \* D2R\) \/ 2\)\);/);
    expect(view).toMatch(/if \(this\.glass \|\| \(crowd\.lodFrom && this\.camera\.fov < this\.glassWas - 0\.5\)\) this\.glassDetail\(dt, crowd\);\s+else if \(crowd\.lodFrom\) crowd\.lodFrom = null;/);
    expect(css).toMatch(/\.cg-g-glassing \.cg-g-marks,\.cg-g-glassing \.cg-g-tale\{opacity:0/);
  });
});

describe('a map in the hand, its plan on the land (F-38)', () => {
  const things = (era1812 as unknown as SynchronyCartridge).fieldThings ?? [];
  it('the plan of the field is a thing one takes up and spreads; nothing else is a map', () => {
    /* (F-42 added the plan of 1812 beside it: tests/planlaid.test.ts) */
    expect([...MAP_SHAPES]).toEqual(['field-map', 'field-map-1812']);
    const maps = things.filter((x) => x.shape === 'field-map');
    expect(maps.map((x) => x.id)).toEqual(['borodino-map-neelov']);
    expect(things.filter((x) => isMap(x)).map((x) => x.id)).toEqual(['borodino-map-neelov', 'borodino-plan-1812']);
    const m = maps[0]!;
    expect(m.action?.label).toBe('Разложить на земле'); expect(m.action?.undo).toBe('Свернуть карту');
    /* the sheet is the one the ground is tied to, cited as the cartridge cites it: by the leaf of its scan, checked */
    expect(m.provenance[0]).toMatchObject({ sourceId: 'n-d-neelov-ekzemplyar-biblio-605d82', certainty: 'V' });
    expect(m.provenance[0]!.citationDetail).toMatch(/лист 0143 скана/);
    /* a sheet of 1839 could not lie on the field of 1812: the card says so in plain words, and whose troops' signs they are */
    expect(m.caption).toMatch(/1839/); expect(m.caption).toMatch(/в день боя такого листа здесь не было/);
    expect(m.kept?.how).toBe('ground'); expect(m.kept?.basis).toMatch(/быть не могло/); expect(m.kept?.basis).toMatch(/допущение редакции/);
    expect(m.detail).toMatch(/не с этого листа/); expect(m.detail).toMatch(/схема, не факсимиле/);
    for (const x of things) if (!isMap(x)) expect(x.shape, x.id).not.toMatch(/^field-map/);
  });

  it('the sheet: folded it is a packet, spread it is Neelov\'s frame with its villages, works, river and road', () => {
    const folded = SHAPES_FIELD1812['field-map']!(0), open = SHAPES_FIELD1812['field-map']!(1);
    folded.computeBoundingBox(); open.computeBoundingBox();
    const f = folded.boundingBox!, o = open.boundingBox!;
    expect(f.max.x - f.min.x).toBeCloseTo(0.31, 2); expect(o.max.x - o.min.x).toBeCloseTo(0.62, 2); expect(o.max.z - o.min.z).toBeCloseTo(0.52, 2);
    /* the sheet's sides as the land's: 10,2 km by 8,6 km */
    expect((o.max.x - o.min.x) / (o.max.z - o.min.z)).toBeCloseTo(10.24 / 8.62, 1);
    expect(f.min.y).toBeGreaterThan(-1e-6); expect(o.min.y).toBeGreaterThan(-1e-6); expect(o.max.y).toBeLessThan(0.006);
    expect(open.getAttribute('position').count).toBeGreaterThan(folded.getAttribute('position').count * 4);
    folded.dispose(); open.dispose();
  });

  it('spread, its signs lie on the land and are seen by the viewer\'s own eye; folded, they are gone', () => {
    const things2 = src('field3d/things.ts'), view = src('field3d/view.ts'), tac = src('field3d/tactics.ts');
    expect(things2).toMatch(/get spread\(\): string \{ return this\.list\.find\(\(p\) => p\.state === 1 && isMap\(p\.thing\)\)\?\.thing\.id \?\? ''; \}/);
    /* the same signs as «Тактика сверху», without its mode: no camera held over the field, the marks not dimmed */
    expect(tac).toMatch(/private readonly over = true\) \{/);
    expect(tac).toMatch(/if \(over\) host\.classList\.add\('cg-g-tactics'\);/);
    expect(tac).toMatch(/dispose\(\): void \{ this\.element\.remove\(\); if \(this\.over\) this\.host\.classList\.remove\('cg-g-tactics'\); \}/);
    expect(view).toMatch(/const spread = !this\.tactics && !!this\.things\?\.spreadOf\('signs'\) && !!this\.ground;/);
    expect(view).toMatch(/this\.planLaid = new GroundTactics\(this\.layer, this\.o\.battle, this\.o\.ix, this\.ground!, \(side\) => this\.colourOf\(side\), false\);/);
    expect(view).toMatch(/else if \(!spread && this\.planLaid\) \{ this\.planLaid\.dispose\(\); this\.planLaid = null; \}/);
    /* whatever lies before the eye is on the sheet, however far; what lies behind it is not */
    expect(tac).toMatch(/if \(!this\.over\) \{[\s\S]{0,400}this\.v\.applyMatrix4\(camera\.matrixWorldInverse\);\s+if \(this\.v\.z > -1\) return null;\s+this\.v\.applyMatrix4\(camera\.projectionMatrix\);/);
    /* spread, the map is read over the field: the eye turns to its middle where it stands, by the commanded view's curve */
    expect(view).toMatch(/if \(isMap\(t\) && p\.state === 1\) this\.faceField\(\);/);
    expect(view).toMatch(/private faceField\(\): void \{[\s\S]{0,420}this\.lookFrom\(e\.x, e\.z, [^;]+, -2, 1\.7, 55\);/);
    /* by the battle's own clock: the signs of this minute */
    expect(view).toMatch(/this\.planLaid\?\.draw\(this\.camera, w, h, this\.sec \/ 60\)/);
  });
});
