/* The colours over the battalions (board L-99): who has them, where the men stand who carry them, and that nobody stands in their place. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army } from '../src/field3d/army';
import { Crowd, seedOf, type UnitSpec } from '../src/field3d/crowd';
import { oslotOf, slotOf } from '../src/field3d/drill';
import { B, P } from '../src/field3d/geometry';
import type { Ground } from '../src/field3d/ground';
import { bearer } from '../src/field3d/shared/banner';
import { CLOTH, coloursOf, lineShare, madeWay, packColours, PARTY_GLSL, partyOf, partyPlace, POST, WHITE } from '../src/field3d/shared/colours';

const ix = loadEra(era1812), D2R = Math.PI / 180, K = 6371008.8 * D2R;
const field = (id: string): { army: Army; crowd: Crowd } => {
  const b = ix.battles.get(id)!, crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * K * Math.cos(b.centre.lat * D2R), z: (b.centre.lat - lat) * K }), heightAt: () => 0 } as unknown as Ground;
  return { army: new Army(b, ground, crowd, ix, 1), crowd };
};
const unit = (name: string, o: Partial<{ side: string; arm: string; level: string }> = {}) => ({ side: 'russia', arm: 'infantry', level: 'division', name, ...o });
const all = (u: ReturnType<typeof unit>, year: number, n = 12): number[] => Array.from({ length: n }, (_, k) => coloursOf(u, year, k, 0.37).length);

describe('who has colours', () => {
  it('gives a battalion of the line two from 1802, one from 1814, and the regiment\'s white one to its first battalion', () => {
    const grenadiers = unit('2-я гренадерская дивизия', { arm: 'grenadiers' });
    expect(all(grenadiers, 1812)).toEqual(Array(12).fill(2));
    expect(all(grenadiers, 1814)).toEqual(Array(12).fill(1));
    for (let k = 0; k < 12; k++) {
      const [a, b] = coloursOf(grenadiers, 1812, k, 0.37);
      expect(a!.cross === WHITE).toBe(k % 2 === 0); expect(b!.cross).not.toBe(WHITE);
    }
  });
  it('gives none to jaegers, militia, Cossacks and battalions put together: two regiments of a division\'s six are jaegers', () => {
    expect(all(unit('26-я пехотная дивизия'), 1812).filter((n) => !n)).toHaveLength(4);
    for (const name of ['Лейб-гвардии Егерский полк', 'Московское ополчение', 'Сводно-гренадерская дивизия']) expect(lineShare(name, 'regiment'), name).toBe(0);
    expect(all(unit('Черноморская сотня', { arm: 'cossacks' }), 1812).some(Boolean)).toBe(false);
    expect(lineShare('Полтавский, 5-й и 42-й егерские', 'brigade')).toBeCloseTo(1 / 3);
  });
  it('gives the French of 1812 one eagle to four battalions, and shows no colour that no source describes', () => {
    const fr = (name: string): ReturnType<typeof unit> => unit(name, { side: 'coalition' }), kinds = Array.from({ length: 8 }, (_, k) => coloursOf(fr('Дивизия Морана'), 1812, k, 0.2)[0]!.cloth);
    expect(kinds).toEqual([CLOTH.eagle, CLOTH.ensign, CLOTH.ensign, CLOTH.ensign, CLOTH.eagle, CLOTH.ensign, CLOTH.ensign, CLOTH.ensign]);
    expect(all(fr('5-й (польский) корпус'), 1812).some(Boolean)).toBe(false);
    expect(all(fr('Дивизия Сент-Илера'), 1805).some(Boolean)).toBe(false);
    expect(coloursOf(unit('Инсургенты', { side: 'civil' }), 1825, 0, 0)).toEqual([]);
  });
  it('gives them to foot alone, in every battle of the package', () => {
    let seen = 0;
    for (const id of ix.battles.keys()) {
      const { army } = field(id);
      for (const a of army.units) for (const p of a.parts) if (p.spec.colours) {
        seen++; expect(p.kind).toBe('foot'); expect(['infantry', 'guard', 'grenadiers']).toContain(a.u.arm);
        expect(a.u.name).not.toMatch(/ополчен|казач|^\S*\s?егерск/i);
        expect(packColours(p.spec.colours)).toBeLessThan(2 ** 24);
      }
    }
    expect(seen).toBeGreaterThan(200);
  }, 120000);
});

describe('where the men of the colours stand', () => {
  const g = { files: 167, ranks: 3, fileSpacing: 0.62, rankSpacing: 0.66, columnFiles: 56, crewPerGun: 8, men: 500 }, C = 6;
  it('leaves nobody in their place: in the front rank, level with the third, six paces ahead, at the head of a column', () => {
    for (const party of [3, 4]) for (const alive of [500, 497, 431, 180]) for (const [form, leads] of [['line', [0, 1.32, POST.ahead]], ['column', [0]]] as const) for (const lead of leads) {
      const own = Array.from({ length: party }, (_, j) => partyPlace(form, j, party, C, alive, g, lead)!);
      for (let j = 1; j < party; j++) for (let i = 0; i < j; i++) expect(Math.hypot(own[i]!.x - own[j]!.x, own[i]!.z - own[j]!.z)).toBeGreaterThan(0.6);
      let least = Infinity;
      for (let n = 0; n < alive; n++) { const s = slotOf(form, n, seedOf(3, n), alive, g), x = madeWay(form, s.x, s.z, alive, g, party, lead); for (const q of own) least = Math.min(least, Math.hypot(q.x - x, q.z - s.z)); }
      expect(least, `${form} ${party} ${alive} ${lead}`).toBeGreaterThan(0.42);
    }
  });
  it('keeps the front as long as it was, and every man on his own side of the colours', () => {
    for (const lead of [0, 1.32, -3.9]) for (let x = -52; x <= 52; x += 0.31) for (const z of [0, 0.66, 1.32]) {
      const y = madeWay('line', x, z, 500, g, 4, lead);
      if (Math.abs(x) > POST.room + 0.4) expect(y).toBe(x);
      expect(Math.abs(y - x)).toBeLessThanOrEqual(2 * 0.62 + 1e-9);
      expect(madeWay('line', x + 0.62, z, 500, g, 4, lead) - y).toBeGreaterThan(0.45);
    }
    expect(madeWay('line', 1, 0, 500, g, 0, 0)).toBe(1); expect(madeWay('march', 1, 0, 500, g, 4, 0)).toBe(1);
  });
  it('counts them after the officers, whose places do not change', () => {
    for (const form of ['line', 'column', 'march', 'square'] as const) for (let k = 0; k < 36; k++) expect(oslotOf(form, k, 40, 500, g, 1.32)).toEqual(oslotOf(form, k, 36, 500, g));
    expect(oslotOf('line', 36, 40, 500, g, -3.9)!.z).toBe(-3.9); expect(oslotOf('open', 36, 40, 500, g)).toBeNull();
    expect(partyOf(undefined)).toBe(0); expect(partyOf([{ cloth: 0, cross: 0, corner: 0 }])).toBe(3);
  });
  it('reckons them in the shader by the same numbers', () => {
    expect(PARTY_GLSL).toContain(`abs(u) / ${POST.room}.0`); expect(PARTY_GLSL).toContain('smoothstep(a.y - 0.55, a.y - 0.05, at)');
    const crowd = readFileSync(join(__dirname, '..', 'src', 'field3d/crowd.ts'), 'utf8');
    expect(crowd.match(/partyPlace\(form, k - 6\.0 \* C, K - 6\.0 \* C, C, alive, g, h, lead\)/g)).toHaveLength(1);
    expect(crowd.match(/madeWay\(u0\.w, a\.xy|madeWay\(u3\.x, b\.xy/g)).toHaveLength(2);
  });
});

describe('the colours in the battle', () => {
  it('go six paces ahead of a battalion that goes at the enemy, back to the third rank under fire, and never jump', () => {
    const { army } = field('borodino'), post = (army as unknown as { post(a: unknown, p: unknown, sec: number): number }).post.bind(army);
    const waves = (army as unknown as { waves: Map<unknown, { at: number; to: number; steps: { do: string; t: number }[] }[]> }).waves;
    let ahead = 0, back = 0, n = 0;
    for (const a of army.units) for (const p of a.parts) {
      const list = waves.get(p) ?? [];
      if (!p.spec.colours || !list.length || n > 40) continue;
      n++;
      const spans = [[6 * 3600, 6 * 3600 + 600], ...list.slice(0, 2).map((w) => [w.at - 20, w.to + 20])] as [number, number][];
      for (const [from, to] of spans) {
        let was = post(a, p, from);
        for (let t = from + 1; t < to; t++) {
          const z = post(a, p, t);
          expect(Math.abs(z - was)).toBeLessThan(1.4);
          expect(z).toBeGreaterThanOrEqual(POST.ahead - 1e-6); expect(z).toBeLessThanOrEqual(1.32 + 1e-6);
          if (z < -3.8) ahead++; if (z > 1.31) back++;
          was = z;
        }
      }
    }
    expect(ahead).toBeGreaterThan(100); expect(back).toBeGreaterThan(100);
  }, 60000);
  it('are the same at a second however the clock came to it', () => {
    const { army, crowd } = field('borodino'), eye = new THREE.Vector3(900, 2, 0), at = (): string => JSON.stringify(army.units.flatMap((a) => a.parts.filter((p) => p.spec.colours).map((p) => crowd.pose(p.row).colours)));
    army.update(30370, eye); const one = at(); army.update(41000, eye); army.update(30370, eye);
    expect(at()).toBe(one); expect(one).toContain('"z":-3.9');
  }, 60000);
});

describe('the man with the colour', () => {
  it('has a pole and a cloth where the others have a musket, and is no heavier than a man may be', () => {
    /* over the plain man (dress.test.ts): three poles with their cloths, two of which the shader drops */
    for (const [detail, most] of [['hero', 5700], ['near', 2650], ['far', 420], ['mark', 122]] as const) {
      const g = bearer(detail, 'kiver'), ix = g.getIndex()!, kit = g.getAttribute('kit'), bone = g.getAttribute('bone'), part = g.getAttribute('part');
      expect(ix.count / 3, detail).toBeLessThanOrEqual(most);
      const kinds = new Set<number>();
      for (let i = 0; i < ix.count; i++) {
        const v = ix.getX(i), k = kit.getX(v); kinds.add(k);
        if (bone.getX(v) === B.musket) expect(k).toBeGreaterThan(0);
        if (k > 10) expect(part.getX(v)).toBe(P.cloth);
      }
      expect([...kinds].sort((a, b) => a - b)).toEqual([...(detail === 'mark' ? [] : [0]), 1, 2, 3, 11, 12, 13]);
    }
  });
  it('is drawn once each: a battalion\'s extras are its officers, its guards and, apart, its bearers', () => {
    const { crowd } = field('borodino'), s = crowd.units.find((u: UnitSpec) => u.colours?.length === 2)!;
    expect(s.officers! % 6).toBe(0); expect(partyOf(s.colours)).toBe(4);
  });
});
