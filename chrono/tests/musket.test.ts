/* F-39: a musket of 1812 in the viewer's hands — what it is by its records, how it is loaded, when it misses fire, how its
   ball flies (field3d/musket.ts); the hand that levels it (shared/hand.ts); the view that fires it (field3d/view.ts). */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { shoulderPose } from '../src/field3d/shared/hand';
import {
  ballGrams, doStep, dropAt, EFFECTIVE, FIREARMS, firearmOf, flight, freshGun, GUN_BASIS, GUN_PROVENANCE, LINE_MM, lineMeets, LOAD, loaded, MISFIRE, MISFIRE_LINE,
  missesFire, pull, reachLine, REPRIME, shotLine, SPREAD, stepDone, stepNow, STEPS, STEPS_BASIS, stray, strayed, SURE, ZOLOTNIK_G, type Gun,
} from '../src/field3d/musket';
import { SHAPES_FIELD1812 } from '../src/field3d/room/shapes/field1812';
import type { SynchronyCartridge } from '../src/types/chronoglobe';

const src = (p: string): string => readFileSync(join(__dirname, '..', 'src', p), 'utf8');
const pkg = era1812 as unknown as SynchronyCartridge;
const flat = (): number => 0;
const musket = FIREARMS['field-musket']!, dragoon = FIREARMS['field-dragoon-musket']!;

describe('the musket by its records (F-39)', () => {
  it('the ball, the bore and the charge are the table\'s; each piece has its record on the weapons shelf', () => {
    expect(LINE_MM).toBe(2.54); expect(ZOLOTNIK_G).toBeCloseTo(4.2658, 4);
    expect(musket.ballMm).toBeCloseTo(15.875, 3); expect(musket.boreMm).toBeCloseTo(17.78, 2); expect(musket.chargeG).toBeCloseTo(9.953, 2);
    expect(dragoon.chargeG).toBeCloseTo(9.598, 2);
    expect(ballGrams(musket)).toBeCloseTo(23.76, 1);
    for (const f of Object.values(FIREARMS)) {
      const rec = pkg.equipment!.find((e) => e.id === f.equipmentId)!;
      expect(rec, f.equipmentId).toBeTruthy();
      const spec = (what: string): string => { const s = rec.specs.find((q) => q.what === what); return s ? `${s.value} ${s.unit ?? ''}`.trim() : ''; };
      expect(spec('калибр')).toBe('7 лин.'); expect(spec('диаметр свинцовой пули')).toBe('6¼ лин.');
      expect(spec('вес пороха в заряде')).toBe(f === musket ? '2⅓ зол.' : '2¼ зол.');
      for (const s of rec.specs) expect(s.provenance.certainty, `${rec.id}: ${s.what}`).toBe('V');
    }
  });

  it('the reach and the miss of fire are the museum sheet\'s own words, checked; what is ours is said to be ours', () => {
    const fr = pkg.equipment!.find((e) => e.id === 'fr-musket-1777')!;
    const cite = (what: string) => fr.specs.find((s) => s.what === what)!.provenance;
    expect(cite('дальность точного огня').citationDetail).toMatch(/le tir est juste jusqu'à 150 m, efficace jusqu'à 200 ou 250 m et très imprécis au-delà/);
    expect(cite('осечки замка').citationDetail).toMatch(/sujette aux ratés \(1 coup sur quinze en moyenne\)/);
    expect(cite('осечки замка').certainty).toBe('V');
    expect(SURE).toBe(150); expect(EFFECTIVE).toBe(250); expect(MISFIRE).toBeCloseTo(1 / 15, 6);
    expect(GUN_PROVENANCE[0].sourceId).toBe(cite('осечки замка').sourceId);
    expect(GUN_PROVENANCE[0].certainty).toBe('V');
    expect(GUN_PROVENANCE[0].citationDetail).toMatch(/Inv\. M 459/);
    expect(GUN_BASIS).toMatch(/французском ружье образца 1777 года/); expect(GUN_BASIS).toMatch(/приняты редакцией/); expect(GUN_BASIS).toMatch(/допущение редакции/);
    expect(STEPS_BASIS).toMatch(/по устройству ружья/); expect(STEPS_BASIS).toMatch(/устава 1811 года не приводятся/);
    /* the research record says the same, and keeps what is open */
    const rec = JSON.parse(readFileSync(join(__dirname, '..', '..', 'data', 'research', 'v96', 'musket_1812.json'), 'utf8')) as { facts: { flag: string; source: string }[]; ours: { basis: string }[]; open: string[] };
    for (const f of rec.facts) { expect(f.flag).toBe('V'); expect(pkg.sources.some((s) => s.id === f.source), f.source).toBe(true); }
    for (const o of rec.ours) expect(o.basis).toMatch(/реконструкция/);
    expect(rec.open.join(' ')).toMatch(/устав о пехотной службе/);
  });

  it('only the smooth muskets fire: the rifle, the pistol and every other thing do not', () => {
    const things = pkg.fieldThings ?? [];
    const arms = things.filter((t) => firearmOf(t));
    expect(arms.map((t) => t.id).sort()).toEqual(['borodino-musket-1808', 'smolensk-dragoon-musket-1809', 'smolensk-musket-1808']);
    /* and they lie on fields of battle only */
    expect([...new Set(arms.map((t) => t.battleId))].sort()).toEqual(['borodino', 'smolensk']);
    for (const t of things) if (firearmOf(t)) expect(t.equipmentId, t.id).toBe(firearmOf(t)!.equipmentId);
  });
});

describe('loading, motion by motion', () => {
  it('six motions load an empty piece; the words are short and none of them is a word of command', () => {
    expect(LOAD).toEqual(['half', 'bite', 'prime', 'charge', 'ram', 'cock']);
    let g: Gun = freshGun();
    expect(loaded(g)).toBe(false); expect(stepDone(g)).toBeNull();
    for (const id of LOAD) { expect(stepNow(g)!.id).toBe(id); g = doStep(g); expect(stepDone(g)!.id).toBe(id); }
    expect(loaded(g)).toBe(true); expect(stepNow(g)).toBeNull(); expect(doStep(g)).toBe(g);
    for (const s of Object.values(STEPS)) {
      expect(s.label.length, s.id).toBeLessThanOrEqual(40); expect(s.text.length, s.id).toBeLessThanOrEqual(140);
      expect(s.label + s.text, s.id).not.toMatch(/!|«/);
    }
  });

  it('a pull on an unloaded piece does nothing; a shot empties it; a miss keeps the charge and asks for a new priming', () => {
    const empty = freshGun();
    expect(pull(empty, 'm')).toEqual({ gun: empty, fired: false, misfire: false, n: 0 });
    let g: Gun = freshGun(), shots = 0, misses = 0;
    for (let i = 0; i < 600; i++) {
      while (!loaded(g)) g = doStep(g);
      const was = g, r = pull(g, 'borodino-musket-1808');
      expect(r.n).toBe(was.pulls + 1); expect(r.fired).toBe(!r.misfire);
      if (r.fired) { shots++; expect(r.gun.queue).toBe(LOAD); expect(r.gun.shots).toBe(was.shots + 1); } else { misses++; expect(r.gun.queue).toBe(REPRIME); expect(r.gun.shots).toBe(was.shots); }
      expect(r.gun.done).toBe(0);
      g = r.gun;
    }
    expect(shots + misses).toBe(600);
    /* one in fifteen on the mean: 40 of 600, give or take */
    expect(misses).toBeGreaterThan(24); expect(misses).toBeLessThan(58);
    expect(REPRIME).toEqual(['half', 'prime', 'cock']);
    expect(MISFIRE_LINE).toMatch(/Заряд остался в стволе/);
  });

  it('the same pull, the same luck: nothing is drawn by chance', () => {
    for (let n = 1; n < 40; n++) { expect(missesFire('a', n)).toBe(missesFire('a', n)); expect(stray('a', n)).toEqual(stray('a', n)); }
    expect(Array.from({ length: 200 }, (_, n) => missesFire('a', n)).join()).not.toBe(Array.from({ length: 200 }, (_, n) => missesFire('b', n)).join());
  });
});

describe('the ball\'s flight', () => {
  const from = { x: 0, y: 1.6, z: 0 }, north = { x: 0, y: 0, z: -1 };
  it('fired level from a man\'s shoulder it comes to earth within the sheet\'s effective reach, and falls about a metre in 150', () => {
    const fl = flight(musket, from, north, flat);
    expect(fl.struck).toBe(true); expect(fl.at.y).toBe(0); expect(fl.at.x).toBeCloseTo(0, 6);
    expect(fl.metres).toBeGreaterThan(150); expect(fl.metres).toBeLessThan(260);
    expect(fl.speed).toBeLessThan(musket.speed); expect(fl.seconds).toBeGreaterThan(0.4); expect(fl.seconds).toBeLessThan(0.75);
    const d = dropAt(musket, SURE);
    expect(d).toBeGreaterThan(0.8); expect(d).toBeLessThan(1.6);
    expect(dropAt(dragoon, SURE)).toBeGreaterThan(d);
    expect(dropAt(musket, 50)).toBeLessThan(0.12);
  });

  it('laid higher it carries farther, loses its speed, and is lost to sight beyond the reckoning', () => {
    const high = Math.sin(0.1), fl = flight(musket, from, { x: 0, y: high, z: -Math.cos(0.1) }, flat);
    expect(fl.struck).toBe(true); expect(fl.metres).toBeGreaterThan(600); expect(fl.metres).toBeLessThan(1300); expect(fl.speed).toBeLessThan(160);
    const lost = flight(musket, from, { x: 0, y: Math.sin(0.5), z: -Math.cos(0.5) }, flat, 400);
    expect(lost.struck).toBe(false);
    /* a rise of the land stops it short */
    const hill = flight(musket, from, north, (_x, z) => (z < -60 ? 5 : 0));
    expect(hill.metres).toBeGreaterThan(59); expect(hill.metres).toBeLessThan(61);
  });

  it('the scatter keeps the sheet\'s words: sure at 150 m, a matter of luck beyond 250', () => {
    expect(SPREAD).toBe(0.003);
    const within = (metres: number, half: number): number => {
      let n = 0;
      for (let i = 1; i <= 2000; i++) { const s = stray('borodino-musket-1808', i); if (Math.abs(s.right * metres) < half && Math.abs(s.up * metres) < 0.85) n++; }
      return n / 2000;
    };
    /* a man's breadth (half of it: 0,25 m) and height (half: 0,85 m), the fall of the ball allowed for by the aim */
    expect(within(100, 0.25)).toBeGreaterThan(0.5);
    expect(within(150, 0.25)).toBeGreaterThan(0.33); expect(within(150, 0.25)).toBeLessThan(0.5);
    expect(within(250, 0.25)).toBeLessThan(0.26);
    expect(within(400, 0.25)).toBeLessThan(0.14);
    /* the stray turns the barrel's line, and the line stays a unit */
    const d = strayed(north, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { right: 0.003, up: -0.002 });
    expect(Math.hypot(d.x, d.y, d.z)).toBeCloseTo(1, 9); expect(d.x).toBeCloseTo(0.003, 5); expect(d.y).toBeCloseTo(-0.002, 5);
  });

  it('the point aimed at and the shot\'s line: how far the ball lay from it, in plain words', () => {
    const down = { x: 0, y: -0.02, z: -Math.sqrt(1 - 0.0004) }, aim = lineMeets(from, down, flat)!;
    expect(aim.z).toBeCloseTo(-80, 0); expect(aim.y).toBe(0);
    expect(lineMeets(from, north, flat)).toBeNull();
    const fl = flight(musket, from, down, flat);
    expect(fl.metres).toBeLessThan(80);
    expect(shotLine(fl, from, aim)).toMatch(/^Выстрел\. Пуля легла в \d+ м: на \d+ м ближе точки прицела\.$/);
    expect(shotLine({ ...fl, at: { x: 1.2, y: 0, z: aim.z } }, from, aim)).toMatch(/на 1,2 м правее\.$/);
    expect(shotLine({ ...fl, at: { x: -0.6, y: 0, z: aim.z - 3 } }, from, aim)).toMatch(/на 3 м дальше точки прицела, на 0,6 м левее\.$/);
    expect(shotLine({ ...fl, at: { ...aim } }, from, aim)).toMatch(/— в точку прицела\.$/);
    expect(shotLine(fl, from, null)).toMatch(/^Выстрел\. Пуля легла в \d+ м\.$/);
    expect(shotLine({ ...fl, struck: false, metres: 1504 }, from, null)).toBe('Выстрел. Пуля ушла за 1500 м и потерялась из виду.');
    expect(reachLine(musket)).toMatch(/^Точный огонь — до 150 м, действительный — до 250 м; дальше пуля ложится как придётся\. На 150 м она падает на \d,\d м ниже линии ствола: цельтесь выше\.$/);
    expect(reachLine(musket).length).toBeLessThanOrEqual(160);
  });
});

describe('at the shoulder', () => {
  it('the piece lies along the line of sight: the butt at the right shoulder, the muzzle just under the middle of the picture, the lock up and to the right', () => {
    for (const f of [musket, dragoon]) {
      const at = shoulderPose(f), q = at.quaternion, place = (p: readonly [number, number, number]): THREE.Vector3 => new THREE.Vector3(...p).applyQuaternion(q).add(at.position);
      const butt = place(f.butt), muzzle = place(f.muzzle);
      expect(butt.x).toBeCloseTo(0.19, 5); expect(butt.y).toBeCloseTo(-0.3, 5); expect(butt.z).toBeCloseTo(0.1, 5);
      /* where the eye's near plane (0,34 m on foot) would cut the piece, it is already under the picture's lower edge (a 55° lens) */
      { const k = (0.34 + butt.z) / (butt.z - muzzle.z), y = butt.y + (muzzle.y - butt.y) * k; expect(-y / 0.34).toBeGreaterThan(Math.tan((27.5 * Math.PI) / 180) + 0.06); }
      expect(Math.abs(muzzle.x - 0.012)).toBeLessThan(0.01); expect(Math.abs(muzzle.y + 0.05)).toBeLessThan(0.01); expect(muzzle.z).toBeLessThan(-1);
      /* the muzzle stands within three degrees of the middle of the picture: the barrel points where the eye looks */
      expect(Math.hypot(muzzle.x, muzzle.y) / -muzzle.z).toBeLessThan(Math.tan((3 * Math.PI) / 180));
      /* what is up on the piece is up before the eye; its right side (the lock's) is to the right */
      expect(new THREE.Vector3(...f.up).applyQuaternion(q).y).toBeGreaterThan(0.97);
      expect(new THREE.Vector3(0, 1, 0).applyQuaternion(q).x).toBeGreaterThan(0.97);
      /* the recoil drives it back and throws the muzzle up */
      const kicked = shoulderPose(f, 1), kb = new THREE.Vector3(...f.butt).applyQuaternion(kicked.quaternion).add(kicked.position), km = new THREE.Vector3(...f.muzzle).applyQuaternion(kicked.quaternion).add(kicked.position);
      expect(kb.z).toBeGreaterThan(butt.z); expect(km.y).toBeGreaterThan(muzzle.y);
    }
    /* the frame the pose is given in is the shape's own: the muzzle and the butt are where the shape has them */
    for (const f of [musket, dragoon]) {
      const g = SHAPES_FIELD1812[f.shape]!(0); g.computeBoundingBox();
      const b = g.boundingBox!;
      expect(b.max.x).toBeCloseTo(f.muzzle[0], 1); expect(b.min.x).toBeCloseTo(f.butt[0], 1);
      /* the barrel runs along the low side (z ≈ 0), the butt's toe stands out to +z: up at the shoulder is −z */
      expect(b.max.z).toBeGreaterThan(0.1); expect(f.up).toEqual([0, 0, -1]);
      g.dispose();
    }
  });

  it('the hand levels it on a spring and takes the recoil; the eye takes a kick on its own spring — nothing jumps', () => {
    const hand = src('field3d/shared/hand.ts'), eye = src('field3d/shared/eye.ts');
    expect(hand).toMatch(/shoulder\(p: Shoulder \| null\): void \{ levelled = p; \}/);
    expect(hand).toMatch(/kick\(\): void \{ recoil\.v \+= 14; \}/);
    expect(hand).toMatch(/springTo\(sh, levelled && want === 1 \? 1 : 0, dt, 9\);\s+springTo\(recoil, 0, dt, 9\);/);
    expect(hand).toMatch(/\.opacity = 0\.6 \* k \* \(1 - e\) \* \(1 - s\);/);
    expect(eye).toMatch(/kick\(up: number\) \{ vPitch\.v \+= up; \}/);
    expect(hand + eye).not.toMatch(/camera\.position\.set\(/);
  });
});

describe('in the field view', () => {
  const view = src('field3d/view.ts'), things = src('field3d/things.ts'), css = src('field3d/view.css');
  it('a firearm in the hand is loaded on its card, motion by motion, then brought to the shoulder', () => {
    expect(view).toMatch(/const arm = firearmOf\(t\), gun = arm && this\.things!\.holding === t\.id \? this\.things!\.gun\(t\.id\) : null;/);
    expect(view).toMatch(/now \? `\$\{now\.label\} · \$\{gun\.done \+ 1\}\/\$\{gun\.queue\.length\}` : 'К плечу'/);
    expect(view).toMatch(/if \(now\) \{ this\.gunSaid = ''; this\.things!\.load\(t\.id\); this\.drawThing\(\); \} else this\.things!\.level\(t\.id, true\);/);
    /* only a loaded piece in the hand goes to the shoulder; it comes down with the hand */
    expect(things).toMatch(/if \(!p \|\| !f \|\| !g \|\| this\.holding !== id \|\| !loaded\(g\)\) return false;/);
    expect(things).toMatch(/if \(this\.levelled && this\.holding !== this\.levelled\) this\.level\('', false\);/);
    expect(things).toMatch(/put\(\): void \{ this\.level\('', false\); this\.hand\.put\(\); \}/);
    expect(things).toMatch(/if \(!p \|\| !g \|\| this\.aiming !== id\) return null;/);
  });

  it('at the shoulder the eye turns freely; a touch, Space or Enter fires; E, Esc or the button bring it down', () => {
    expect(view).toMatch(/if \(aiming !== this\.gun\) this\.setGun\(aiming\);/);
    expect(view).toMatch(/if \(e\.code === 'Space' \|\| e\.code === 'Enter'\) \{ if \(!e\.repeat\) this\.fireGun\(\);/);
    expect(view).toMatch(/if \(e\.code === 'KeyE' \|\| k === 'escape'\) \{ this\.lowerGun\(\);/);
    expect(view).toMatch(/if \(this\.gun\) \{ this\.fireGun\(\); return; \}/);
    expect(view).toMatch(/\(!this\.things\?\.holding \|\| this\.glass \|\| this\.gun\)\) this\.tell\('pad:pointerdown', e\);/);
    expect(view).toMatch(/if \(this\.things\?\.holding && !this\.glass && !this\.gun\) \{/);
    expect(view).toMatch(/\.cg-g-then,\.cg-g-gun'\)\) return;/);
    expect(view).toMatch(/w\.peer\(null, w\.lens\); w\.freeze\(this\.handHolds\);/);
  });

  it('a shot: the ball by the reckoning, smoke at the muzzle and the pan, earth where it struck, the recoil, then the piece comes down', () => {
    expect(view).toMatch(/const dir = strayed\(fwd, right, up, stray\(id, r\.n\)\), hit: \{ met: Met \| null \} = \{ met: null \};/);
    expect(view).toMatch(/if \(!hit\.met\) this\.gunSaid = shotLine\(fl, from, lineMeets\(from, fwd, ground\)\);/);
    expect(view).toMatch(/this\.smoke!\.update\(this\.sec, this\.ownSmoke\.length \? smokeNow\.concat\(this\.ownSmoke\) : smokeNow\);/);
    expect(view).toMatch(/if \(fl\.struck\) this\.ownSmoke\.push\(\{ t: this\.sec \+ fl\.seconds \* Math\.min\(1, this\.rate\)/);
    /* the cloud at the muzzle is the army's own cloud of one musket shot (field3d/army.ts), born at the muzzle's height */
    expect(view).toMatch(/\{ t: this\.sec, x: from\.x, y: from\.y - PUFF_RISE, z: from\.z, yaw, width: 0\.4, count: 2, size: 2\.2, life: 22, push: 3 \}/);
    expect(view).toMatch(/this\.walker\?\.kick\(1\.1\);/);
    expect(view).toMatch(/if \(this\.gun && this\.gunDown > 0 && \(this\.gunDown -= dt\) <= 0\) this\.lowerGun\(\);/);
    /* a miss of fire: a word, no smoke, no recoil */
    expect(view).toMatch(/if \(r\.misfire\) \{\s+this\.gunSaid = MISFIRE_LINE;/);
    /* the flash is not shown to one who asked for less motion; the sound is lane V's: the layer only says that a shot was fired */
    expect(view).toMatch(/if \(!matchMedia\('\(prefers-reduced-motion: reduce\)'\)\.matches\) \{ this\.gunFlash\.classList\.remove\('is-on'\);/);
    expect(view).toMatch(/new CustomEvent\('cg:shot', \{ bubbles: true, detail: \{ thing: id, misfire: r\.misfire/);
    /* the men the ball may meet are F-40's (tests/hit.test.ts); the day's losses are never touched from here but through `strike` */
    expect(view.slice(view.indexOf('private fireGun(): void {'), view.indexOf('private lowerGlass(): void {'))).not.toMatch(/\.falls\b|\.ledger\b|setFallen/);
  });

  it('what is the sheet\'s and what is ours stands one touch away, under «Источник»', () => {
    expect(view).toMatch(/\.\.\.\(arm \? GUN_PROVENANCE : \[\]\)\], evidence: t\.evidence,/);
    expect(view).toMatch(/\$\{arm \? ` \$\{STEPS_BASIS\} \$\{GUN_BASIS\} \$\{HIT_BASIS\}` : ''\}/);
    expect(css).toMatch(/\.cg-g-gun\{position:absolute;left:50%;bottom:clamp\(5\.4rem,13vh,7\.6rem\)/);
    expect(css).toMatch(/\.cg-g-gun-fire\{border-color:rgba\(200,62,43,\.7\)\}/);
    expect(css).toMatch(/border:1px solid rgba\(255,255,255,\.14\)/);
  });
});
