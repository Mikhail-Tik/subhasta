/* What the road and the fight leave on a man (BOARD L-90): dust, bleached cloth, powder, a lost shako, a bandage. Each has his own measure, the colours of his
   dress stay the plate's; powder comes with the minutes in the fire and never goes; the same in the figures' shader and here. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { Army, ARMY_NOTES } from '../src/field3d/army';
import { Crowd, seedOf } from '../src/field3d/crowd';
import { hash11 } from '../src/field3d/drill';
import type { Ground } from '../src/field3d/ground';
import { LOST, marksOf, powderAfter, ROAD, roadIn, WORN_GLSL } from '../src/field3d/shared/worn';

const men = Array.from({ length: 20000 }, (_, i) => hash11(i * 1.618 + 0.37));
const share = (of: (m: ReturnType<typeof marksOf>) => boolean, fought: number): number => men.filter((s) => of(marksOf(s, fought))).length / men.length;

describe('the marks on a man', () => {
  it('differ from man to man, and stay within their measure', () => {
    const all = men.map((s) => marksOf(s, 1));
    for (const k of ['dust', 'soot', 'faded'] as const) { const v = all.map((m) => m[k]); expect(Math.min(...v.slice(0, 5000))).toBeGreaterThanOrEqual(0); expect(Math.max(...v.slice(0, 5000))).toBeLessThanOrEqual(1); expect(new Set(v.map((x) => x.toFixed(2))).size).toBeGreaterThan(40); }
  });
  it('few have lost their headgear, fewer wear a bandage, more of them by the evening', () => {
    const [bare0, bare1] = [share((m) => m.hatless, 0), share((m) => m.hatless, 1)], [band0, band1] = [share((m) => m.band > 0, 0), share((m) => m.band > 0, 1)];
    expect(bare0).toBeGreaterThan(0.003); expect(bare0).toBeLessThan(0.015); expect(bare1).toBeGreaterThan(0.035); expect(bare1).toBeLessThan(0.07);
    expect(band0).toBeLessThan(0.015); expect(band1).toBeGreaterThan(0.02); expect(band1).toBeLessThan(0.07);
    /* a bandage about the head is not worn under a shako */
    for (const s of men) { const m = marksOf(s, 1); if (m.band === 1) expect(m.hatless).toBe(true); }
    /* who has lost it does not get it back while the day goes on */
    for (const s of men.slice(0, 4000)) for (let f = 0; f < 1; f += 0.25) if (marksOf(s, f).hatless) expect(marksOf(s, f + 0.25).hatless).toBe(true);
    expect(LOST.from + LOST.more).toBeLessThan(0.1);
  });
  it('nobody is black with powder who has not fired', () => { for (const s of men.slice(0, 2000)) expect(marksOf(s, 0).soot).toBe(0); expect(powderAfter(0)).toBe(0); expect(powderAfter(45)).toBeCloseTo(0.632, 2); expect(powderAfter(1000)).toBeLessThanOrEqual(1); });
  it('is dust in the dry months and mud in the cold ones', () => { expect(roadIn(8)).toBe(ROAD.dust); expect(roadIn(9)).toBe(ROAD.dust); expect(roadIn(12)).toBe(ROAD.mud); });
  it('is the same in the shader', () => {
    const js = WORN_GLSL.replace('vec4 marksOf(float seed, float fought)', 'function marksOf(seed, fought)').replace(/\b(?:float|bool) (?=\w+ =)/g, 'let ');
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    const g = new Function('hash11', 'vec4', `${js}; return marksOf;`)(hash11, (...q: number[]) => q) as (s: number, f: number) => number[];
    for (const s of men.slice(0, 3000)) for (const f of [0, 0.4, 1]) { const m = marksOf(s, f), v = g(s, f); expect([v[0], v[1], v[2]]).toEqual([m.dust, m.soot, m.faded]); expect(v[3]).toBe(m.band + (m.hatless ? 10 : 0)); }
  });
});

describe('on the field', () => {
  const ix = loadEra(era1812), field = (id: string): { army: Army; crowd: Crowd } => {
    const b = ix.battles.get(id)!, k = 6371008.8 * Math.PI / 180;
    const ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * Math.PI / 180), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
    return { army: new Army(b, ground, crowd, ix, 1), crowd };
  };
  it('the powder grows with the day and is the same second for second', { timeout: 90000 }, () => {
    const { army, crowd } = field('borodino'), eye = new THREE.Vector3(1e6, 0, 0), rows = army.units.flatMap((a) => a.parts.filter((p) => p.kind === 'foot').map((p) => p.row));
    const at = (h: number): number[] => { army.update(h * 3600, eye); return rows.map((r) => crowd.pose(r).fought ?? 0); };
    const dawn = at(5), noon = at(12), eve = at(17);
    expect(Math.max(...dawn)).toBeLessThan(0.2); expect(Math.max(...noon)).toBeGreaterThan(0.6);
    noon.forEach((v, i) => { expect(v).toBeGreaterThanOrEqual(dawn[i]!); expect(eve[i]!).toBeGreaterThanOrEqual(v - 1e-9); });
    expect(at(12)).toEqual(noon);
    expect(new Set(noon.map((v) => v.toFixed(2))).size).toBeGreaterThan(8);
    expect([...(crowd.uniforms.uRoad!.value as THREE.Vector4).toArray()]).toEqual([...ROAD.dust]);
  });
  it('a hatless man is not asked for his shako', { timeout: 60000 }, () => {
    const { army, crowd } = field('borodino'); army.update(15 * 3600, new THREE.Vector3(1e6, 0, 0));
    let asked = 0;
    for (const a of army.units) for (const part of a.parts) if (part.kind === 'foot') { const p = crowd.pose(part.row); for (let i = 0; i < 6; i++) { const w = army.wearer(a.u.id, 'foot', { x: p.x + i * 3 - 8, z: p.z }); if (!w) continue; asked++; expect(marksOf(seedOf(w.row, w.man), crowd.pose(w.row).fought ?? 0).hatless).toBe(false); } }
    expect(asked).toBeGreaterThan(100);
  });
  it('says on the page that it is a reconstruction', () => { expect(ARMY_NOTES.some((q) => q.startsWith('Следы похода и боя — реконструкция'))).toBe(true); });
});
