/* F-40: the viewer's ball meets a man — who it meets (field3d/hit.ts), what the army does with the hit (field3d/army.ts
   `strike`/`unstrike`), what the view says and shows (field3d/view.ts). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countBy } from '../src/field3d/losses';
import { FRIENDS_LINE, FRIENDS_NEAR, HIT_BASIS, hitLine, meets, outcomeOf, Stains, whereFallen, type Man } from '../src/field3d/hit';
import { FIREARMS, flight } from '../src/field3d/musket';

const src = (p: string): string => readFileSync(join(__dirname, '..', 'src', p), 'utf8');
const unit = { u: { name: '5-я пехотная дивизия (Компан)', side: 'coalition' } } as unknown as Man['unit'];
const man = (o: Partial<Man>): Man => ({ row: 3, man: 0, x: 0, y: 0, z: -100, r: 0.35, h: 1.85, yaw: Math.PI, rank: 0, unit, kind: 'foot', ...o });
const flat = (): number => 0;

describe('whom the ball meets (F-40)', () => {
  it('a step of its way passes through a man or passes him by: the first on the way is the one, where the step enters him', () => {
    const a = { x: 0, y: 1.2, z: -99 }, b = { x: 0, y: 1.2, z: -101 };
    const hit = meets(a, b, [man({})])!;
    expect(hit.man.row).toBe(3); expect(hit.height).toBeCloseTo(1.2, 6);
    /* it enters his body on the near side: 0,35 m before his axis */
    expect(hit.at.z).toBeCloseTo(-99.65, 6); expect(hit.k).toBeCloseTo(0.325, 6);
    /* beside him, over his head, short of him, or behind the muzzle: no hit */
    expect(meets({ ...a, x: 0.4 }, { ...b, x: 0.4 }, [man({})])).toBeNull();
    expect(meets({ ...a, y: 1.9 }, { ...b, y: 1.9 }, [man({})])).toBeNull();
    expect(meets({ x: 0, y: 1.2, z: -90 }, { x: 0, y: 1.2, z: -92 }, [man({})])).toBeNull();
    expect(meets({ x: 0, y: 1.2, z: -103 }, { x: 0, y: 1.2, z: -105 }, [man({})])).toBeNull();
    /* two on the way: the nearer */
    const two = meets({ x: 0, y: 1, z: -98 }, { x: 0, y: 1, z: -102 }, [man({ man: 7, z: -101 }), man({ man: 2, z: -99.5 })])!;
    expect(two.man.man).toBe(2);
    /* a horseman is broader and taller */
    expect(meets({ x: 0.6, y: 2.3, z: -99 }, { x: 0.6, y: 2.3, z: -101 }, [man({ kind: 'horse', r: 0.75, h: 2.6 })])!.height).toBeCloseTo(2.3, 6);
  });

  it('the musket\'s own flight is stopped by the man in its way — and falls to earth before one who stands too far', () => {
    const musket = FIREARMS['field-musket']!, from = { x: 0, y: 1.6, z: 0 }, north = { x: 0, y: 0, z: -1 };
    const at100 = [man({ z: -100 })];
    const fl = flight(musket, from, north, flat, 1500, (a, b) => meets(a, b, at100)?.at ?? null);
    expect(fl.met).toBe(true); expect(fl.struck).toBe(false); expect(fl.metres).toBeCloseTo(99.65, 1);
    /* level from the shoulder the ball has fallen about half a metre by 100 m: it strikes him below the chest */
    expect(fl.at.y).toBeGreaterThan(0.9); expect(fl.at.y).toBeLessThan(1.4);
    const far = [man({ z: -400 })];
    const short = flight(musket, from, north, flat, 1500, (a, b) => meets(a, b, far)?.at ?? null);
    expect(short.met).toBeUndefined(); expect(short.struck).toBe(true); expect(short.metres).toBeLessThan(260);
  });

  it('what the hit does to him is by where it strikes — ours, and said to be ours; in the lesson no wounds are named', () => {
    const foot = { h: 1.85, kind: 'foot' as const }, horse = { h: 2.6, kind: 'horse' as const };
    expect(outcomeOf(foot, 0.4)).toBe('leg'); expect(outcomeOf(foot, 1.1)).toBe('grave'); expect(outcomeOf(foot, 1.6)).toBe('killed');
    expect(outcomeOf(horse, 0.9)).toBe('horse'); expect(outcomeOf(horse, 1.6)).toBe('grave'); expect(outcomeOf(horse, 2.4)).toBe('killed');
    const m = man({});
    expect(hitLine(143.4, m, 'killed', false)).toBe('Попадание в 143 м: пехотинец — 5-я пехотная дивизия (Компан) — убит.');
    expect(hitLine(143.4, m, 'leg', false)).toMatch(/— ранен в ногу, выбыл из строя\.$/);
    expect(hitLine(143.4, man({ kind: 'horse' }), 'horse', false)).toMatch(/всадник — .* — под ним ранена лошадь, выбыл из строя\.$/);
    for (const o of ['killed', 'grave', 'leg', 'horse'] as const) expect(hitLine(80, m, o, true)).toBe('Попадание в 80 м: пехотинец — 5-я пехотная дивизия (Компан) — выбыл из строя.');
    expect(HIT_BASIS).toMatch(/потери стороны не растут/); expect(HIT_BASIS).toMatch(/перемотка времени возвращает ход событий/);
    expect(HIT_BASIS).toMatch(/По своим выстрел не делается/); expect(HIT_BASIS).toMatch(/допущение редакции/);
    expect(FRIENDS_NEAR).toBe(30); expect(FRIENDS_LINE.length).toBeLessThanOrEqual(140);
  });

  it('a man of the front rank falls a step before the line, one behind it where he stood', () => {
    /* a line facing south (yaw π): «before the line» is to the south, +z */
    const front = whereFallen(man({ yaw: Math.PI, rank: 0 }), 0.5), rear = whereFallen(man({ yaw: Math.PI, rank: 2 }), 0.5);
    expect(front.x).toBeCloseTo(0, 6); expect(front.z).toBeCloseTo(-98.9, 6); expect(front.yaw).toBeCloseTo(Math.PI, 6);
    expect(rear.z).toBeCloseTo(-100, 6);
    expect(whereFallen(man({}), 0.1).yaw).not.toBe(whereFallen(man({}), 0.9).yaw);
  });

  it('the stain spreads over the first half-minute and stays; it is one draw call and can be wiped', () => {
    expect(Stains.radius(-1)).toBe(0); expect(Stains.radius(0)).toBe(0);
    expect(Stains.radius(3)).toBeGreaterThan(0.1); expect(Stains.radius(30)).toBeLessThan(0.36); expect(Stains.radius(600)).toBeCloseTo(0.36, 2);
    const s = new Stains();
    expect(s.mesh.count).toBe(0);
    s.add(1, 0, 2, 100, 0.3); s.add(4, 0, 5, 200, 0.7);
    s.update(150); expect(s.mesh.count).toBe(1);
    s.update(260); expect(s.mesh.count).toBe(2);
    for (let i = 0; i < 40; i++) s.add(i, 0, 0, 0, 0.5);
    expect(s.count).toBe(24);
    s.clear(); expect(s.count).toBe(0); expect(s.mesh.count).toBe(0);
    s.dispose();
  });
});

describe('what the army does with the hit', () => {
  const army = src('field3d/army.ts');
  it('a fall the battalion was still to have is brought forward: its second and its place change, its number does not', () => {
    expect(army).toMatch(/const j = countBy\(part\.falls, sec\);\s+if \(j >= part\.falls\.length\) return false;/);
    expect(army).toMatch(/part\.falls\[j\] = sec;/);
    expect(army).toMatch(/if \(found\) Object\.assign\(found, \{ x: at\.x, z: at\.z, yaw: at\.yaw, t: sec \}\);\s+else this\.fallen\.push\(rec\);/);
    /* the same rule on a list of seconds: the count by nightfall is what it was, the count now is one more */
    const falls = [100, 400, 900, 1500], sec = 500, j = countBy(falls, sec), before = countBy(falls, sec);
    expect(j).toBe(2);
    const was = falls[j]!; falls[j] = sec;
    expect(countBy(falls, sec)).toBe(before + 1); expect(countBy(falls, 1e9)).toBe(4);
    expect([...falls].sort((x, y) => x - y)).toEqual(falls);
    falls[j] = was;
    expect(falls).toEqual([100, 400, 900, 1500]);
  });

  it('the hits are undone, the last first, and the crowd is told; nothing of lane L\'s own lines is changed', () => {
    expect(army).toMatch(/for \(let b = this\.brought\.pop\(\); b; b = this\.brought\.pop\(\)\) \{\s+b\.part\.falls\[b\.j\] = b\.t;\s+if \(b\.was\) Object\.assign\(b\.rec, b\.was\);/);
    expect(army.match(/this\.crowd\.setFallen\(this\.fallen\);/g)!.length).toBe(2);
    expect(army).toMatch(/this\.crowd\.setFallen\(fallen\);\s+this\.fallen = fallen;/);
    /* the addition stands at the end of the class, under its own heading */
    expect(army.indexOf('board F-40 (lane F\'s addition')).toBeGreaterThan(army.indexOf('inspect(origin: THREE.Vector3'));
  });
});

describe('in the field view', () => {
  const view = src('field3d/view.ts');
  const fire = view.slice(view.indexOf('private fireGun(): void {'), view.indexOf('private lowerGlass(): void {'));
  it('only where two sides stand; only a man of the other side; with comrades before the muzzle the trigger is not pulled', () => {
    expect(fire).toMatch(/field = new Set\(this\.o\.battle\.units\.map\(\(u\) => u\.side\)\)\.size > 1;/);
    expect(fire).toMatch(/const men = field && this\.army && this\.crowd \? menNear\(this\.army, this\.crowd, ground, from\) : \[\];/);
    expect(fire).toMatch(/const foes = men\.filter\(\(m\) => !own\.includes\(m\.unit\.u\.side\)\);/);
    /* the friends are looked for before the pull: no shot is counted, no priming burnt */
    expect(fire.indexOf('this.gunLabel.textContent = tie(FRIENDS_LINE);')).toBeGreaterThan(0);
    expect(fire.indexOf('this.gunLabel.textContent = tie(FRIENDS_LINE);')).toBeLessThan(fire.indexOf('const r = things.fire(id);'));
    expect(fire).toMatch(/\(a, b\) => \(hit\.met = meets\(a, b, foes\)\)\?\.at \?\? null\)/);
  });

  it('he falls in place of a fall his battalion was to have; a battalion with none left loses no man and the ball passes on', () => {
    expect(fire).toMatch(/if \(this\.army!\.strike\(m\.row, lay, when\)\) \{/);
    expect(fire).toMatch(/\} else \{ hit\.met = null; fl = flight\(arm, from, dir, ground\); \}/);
    expect(fire).toMatch(/this\.gunSaid = hitLine\(fl\.metres, m, outcomeOf\(m, hit\.met\.height\), bloodless\);/);
  });

  it('in the lesson there is no blood: no stain is added, those there are wiped, the line names no wound', () => {
    expect(fire).toMatch(/const bloodless = this\.o\.host\.classList\.contains\('cg-lesson'\);/);
    expect(fire).toMatch(/if \(!bloodless\) \{ if \(!this\.stains\) \{ this\.stains = new Stains\(\); this\.scene\.add\(this\.stains\.mesh\); \} this\.stains\.add\(/);
    expect(view).toMatch(/if \(this\.stains\?\.count\) \{ if \(this\.o\.host\.classList\.contains\('cg-lesson'\)\) this\.stains\.clear\(\); else this\.stains\.update\(this\.sec\); \}/);
  });

  it('moving the clock undoes the viewer\'s hits: the bar, the film\'s seek', () => {
    expect(view).toMatch(/private undoShots\(\): void \{\s+this\.army\?\.unstrike\(\); this\.stains\?\.clear\(\);/);
    expect(view).toMatch(/if \(Math\.floor\(this\.sec \/ 60\) !== Math\.floor\(m\)\) \{ this\.sec = m \* 60; this\.undoShots\(\); \}/);
    expect(view).toMatch(/seek: \(m\) => \{ this\.sec = m \* 60; this\.undoShots\(\);/);
    expect(view).toMatch(/if \(this\.stains\) \{ this\.scene\.remove\(this\.stains\.mesh\); this\.stains\.dispose\(\); this\.stains = null; \}/);
  });
});
