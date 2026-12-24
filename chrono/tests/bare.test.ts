/* A man of the field without the thing the viewer has in hand (task L-54): which vertices are the thing, what is under a hat, whom the shader leaves without it. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { Crowd, TAKEN } from '../src/field3d/crowd';
import { B, CROWN, horseAndRider, infantryman, officer, P, WORN, type Worn } from '../src/field3d/geometry';

const marks = (g: THREE.BufferGeometry) => Array.from({ length: g.getAttribute('position').count }, (_, i) => ({ worn: g.getAttribute('worn').getX(i), bone: g.getAttribute('bone').getX(i), part: g.getAttribute('part').getX(i), y: g.getAttribute('position').getY(i), z: g.getAttribute('position').getZ(i) }));
const of = (all: ReturnType<typeof marks>, what: Worn) => all.filter((v) => v.worn === WORN[what]);

describe('a man without what the viewer has taken', () => {
  it('each thing is marked whole, and nothing of the man with it', () => {
    for (const d of ['hero', 'near', 'far'] as const) {
      const all = marks(infantryman(d, 'kiver'));
      expect(all.filter((v) => v.part === P.headgear || v.part === P.cords).every((v) => v.worn === WORN.headgear), d).toBe(true);
      expect(all.filter((v) => v.bone === B.musket).every((v) => v.worn === WORN.carried || v.worn === WORN.bayonet), d).toBe(true);
      expect(all.filter((v) => v.part === P.pack && v.bone === B.torso).every((v) => v.worn === WORN.pack), d).toBe(true);
      expect(of(all, 'carried').length).toBeGreaterThan(20); expect(of(all, 'pack').length).toBeGreaterThan(20);
      expect(all.some((v) => v.worn > 0 && (v.part === P.coat || v.part === P.trousers || (v.part === P.skin && v.worn !== WORN.headgear)))).toBe(false);
      if (d === 'far') continue;
      expect(of(all, 'bayonet').every((v) => v.y > 1.4)).toBe(true); expect(of(all, 'belt').some((v) => v.part === P.boots)).toBe(true); expect(of(all, 'belt').some((v) => v.part === P.belts)).toBe(true);
    }
    const horse = marks(horseAndRider('hero', 'helmet')), lancer = marks(horseAndRider('hero', 'cossack', { lance: true }));
    expect(horse.filter((v) => v.bone === B.musket).every((v) => v.worn === WORN.side)).toBe(true); expect(lancer.filter((v) => v.bone === B.musket).every((v) => v.worn === WORN.carried)).toBe(true);
    expect(horse.some((v) => v.bone >= B.body && v.bone <= B.tail && v.worn && v.worn !== WORN.side)).toBe(false);
  });
  it('under a hat there is a brow and hair; who wears none has them already', () => {
    for (const d of ['hero', 'near'] as const) for (const g of [infantryman(d, 'kiver'), infantryman(d, 'bearskin'), horseAndRider(d, 'helmet')]) {
      const top = marks(g).filter((v) => v.worn === CROWN);
      expect(top.some((v) => v.part === P.skin && v.z < 0.05)).toBe(true); expect(top.some((v) => v.part === P.hide)).toBe(true); expect(top.every((v) => v.bone === B.head)).toBe(true);
    }
    expect(marks(infantryman('hero', 'none')).some((v) => v.worn === CROWN)).toBe(false);
    /* an officer's things are not in the record: his figure is as it was */
    expect(officer('hero', 'kiver').getAttribute('worn')).toBeUndefined();
  });
  it('one man of one unit, one thing; put back — nobody', () => {
    const c = new Crowd(new THREE.DataTexture(), new THREE.Vector4(0, 0, 1, 1), 4, 2), u = c.uniforms.uBare!.value as THREE.Vector4;
    expect(u.toArray()).toEqual([0, 0, 0, 0]); c.take({ row: 3, man: 7, what: 'headgear' }); expect(u.toArray()).toEqual([3, 7, TAKEN.headgear, 1]);
    c.take({ row: 3, man: 7, what: 'pack' }); expect(u.toArray()).toEqual([3, 7, TAKEN.pack, 1]); c.take(null); expect(u.toArray()).toEqual([0, 0, 0, 0]);
    const src = readFileSync('src/field3d/crowd.ts', 'utf8'), army = readFileSync('src/field3d/army.ts', 'utf8');
    expect(army).toMatch(/man: best\.man/); expect(army).toMatch(/return this\.wearer\(unitId, kind, near\);/);
    /* the foot soldier, the rider, the fallen: each shader that draws these figures hides the crown under the hat */
    for (const name of ['FOOT_VS', 'HORSE_VS', 'FALLEN_VS']) { const at = src.indexOf(`const ${name}`); expect(src.slice(at, src.indexOf('\n}`;', at)), name).toMatch(/goneFrom\(|worn < -0\.5/); }
  });
});
