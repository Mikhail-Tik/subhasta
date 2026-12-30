/* The centre and the right at Borodino (BOARD L-93): the 6th and the 4th corps, Korf's, Kreutz's, Dorokhov's and Sievers's horse, the cuirassiers. Each stands
   where the disposition and the Military Encyclopaedia put it, and comes to the battery and to Semyonovskoye by their hours. And a general rule: the horse
   waits and goes by the road in columns, twelve abreast, and forms line only for the charge. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { era1812 } from '../src/data/eras/1812';
import { loadEra } from '../src/core/load';
import { metres, unitsAt } from '../src/core/battle';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { Ground } from '../src/field3d/ground';
import type { GroundManifest } from '../src/field3d/manifest';
import { groundOf } from './relief';

const ix = loadEra(era1812), b = ix.battles.get('borodino')!, NEW = ['ru-6-corps', 'ru-4-corps', 'ru-2-cav-corps', 'ru-3-cav-kreutz', 'ru-3-cav-dorokhov', 'ru-4-cav-corps', 'ru-1-cuir-div'];
const place = (id: string): { lat: number; lng: number } => b.features.find((f) => f.id === id)!.point!;
const of = (minutes: number, id: string): { lat: number; lng: number } => unitsAt(b, minutes).find((x) => x.u.id === id)!;

describe('the Russian centre at Borodino', () => {
  it('stands from the dawn, every record with its printed source', () => {
    for (const id of NEW) {
      const u = b.units.find((q) => q.id === id)!; expect(u, id).toBeTruthy(); expect(u.positions[0]!.time, id).toBe('05:30');
      for (const p of u.positions) { expect(p.provenance.citationDetail, id).toContain('с. 19–31'); expect(p.provenance.citationDetail, id).toMatch(/«[^»]{20,}/); expect(['V', 'S'], id).toContain(p.provenance.certainty); }
    }
    /* between Gorki and the battery somebody stands all day */
    for (let m = 6 * 60; m <= 18 * 60; m += 20) expect(unitsAt(b, m).some((x) => x.u.side === 'russia' && !x.stale && x.lat > place('kurgan-battery').lat && metres(x, place('kurgan-battery')) < 2000), `${m}`).toBe(true);
    /* what the source does not say is said to be ours */
    for (const id of NEW) for (const q of b.units.find((u) => u.id === id)!.positions) expect(q.evidence === 'reconstruction', id).toBe(q.provenance.citationDetail!.includes('наше допущение'));
  });
  it('comes to the battery and to Semyonovskoye by the hours of the source', () => {
    const battery = place('kurgan-battery'), sem = place('semenovskoye');
    expect(metres(of(14 * 60 + 5, 'ru-4-corps'), battery)).toBeLessThan(800); expect(of(14 * 60 + 5, 'ru-4-corps').lat).toBeLessThan(battery.lat);      // left of the battery
    expect(metres(of(14 * 60 + 5, 'ru-6-corps'), battery)).toBeLessThan(600);
    expect(metres(of(11 * 60, 'ru-3-cav-kreutz'), battery)).toBeLessThan(600);
    /* (L-132: Borozdin's cuirassiers strike the Saxons in the fight for the village, after the dragoons of the 4th corps: the plan in Roth, p. 164, T. T.) */
    expect(metres(of(11 * 60 + 50, 'ru-1-cuir-div'), sem)).toBeLessThan(800); expect(metres(of(10 * 60 + 45, 'ru-4-cav-corps'), sem)).toBeLessThan(800);
    /* the 4th corps has gone before the 4th hour to the battery's left, and behind the ravine after it */
    expect(metres(of(16 * 60 + 5, 'ru-4-corps'), battery)).toBeGreaterThan(800);
    expect(metres(of(7 * 60, 'ru-4-corps'), battery)).toBeGreaterThan(1500);
  });
});

describe('the horse', () => {
  it('waits and goes in columns, and forms line for the charge', { timeout: 120000 }, async () => {
    const m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'borodino')!, { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
    const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), army = new Army(b, g, crowd, ix, 1), eye = new THREE.Vector3(1e6, 0, 0);
    const rows = army.units.find((a) => a.u.id === 'ru-2-cav-corps')!.parts.map((p) => p.row), forms = (t: number): Set<string> => { army.update(t, eye); return new Set(rows.map((r) => { const p = crowd.pose(r); return p.formTo ? `${p.form}>${p.formTo}` : p.form; })); };
    expect(forms(6 * 3600)).toEqual(new Set(['column']));
    const seen: string[] = []; /* (turning or coming to a stand is the same form still) */ for (let t = 15.9 * 3600; t < 16.4 * 3600; t += 10) for (const f of forms(t)) { const [x, y] = f.split('>'), k = x === y ? x! : f; if (!seen.includes(k)) seen.push(k); }
    expect(seen).toEqual(['column', 'column>line', 'line']);
    /* on every squadron the same second is the same frame, and none of the enemy's or ours charges in column */
    for (const a of army.units) if (a.u.arm === 'cavalry') for (let t = 5.5 * 3600; t < 18 * 3600; t += 600) { army.update(t, eye); for (const p of a.parts) if (p.kind === 'horse' && !p.loose) { const q = crowd.pose(p.row); if (q.gait === 'charge' && !q.formTo) expect(q.form, `${a.u.id} ${t}`).toBe('line'); } }
  });
});
