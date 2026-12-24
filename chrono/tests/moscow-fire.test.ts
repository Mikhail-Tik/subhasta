/* B-61, B-62 and B-66 (24 Dec 2026): the grounds of Moscow and Borodino open, on foot, at an hour that shows what their cards and their
   sources say. Moscow: 4 (16) September at six in the evening, the town burning about Red Square, the smoke going «с севера на юг»
   (Labaume, p. 210: the plan's drift), and the sparks over the square going with it; the quiet day before the fire still on the line.
   Borodino: eight in the morning, on a phase of the battle, the eye facing the flèches. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import battles from '../src/data/eras/1812/battles.generated.json';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { GROUND_ROUTES } from '../src/data/eras';
import { seatAt } from '../src/field3d/blaze';
import { Ground, type GroundManifest } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { embers, fireFrom } from '../src/field3d/routine/embers';
import { battleClock } from '../src/core/battle';
import type { TacticalBattle } from '../src/types/chronoglobe';
import { groundOf, planOf, relief } from './relief';

const route = (id: string) => GROUND_ROUTES['war-1812']!.find((r) => r.id === id)!;
const battle = (id: string) => (battles as unknown as TacticalBattle[]).find((b) => b.id === id)!;
/** a route's arrival («0800») on the battle's own clock, as the field's strip counts its minutes */
const minuteOf = (b: TacticalBattle, date: string, hhmm: string) => battleClock(b)(`${hhmm.slice(0, 2)}:${hhmm.slice(-2)}`, date);
const seats = async () => {
  const m = (grounds.grounds as unknown as GroundManifest[]).find((q) => q.battleId === 'moscow')!;
  const { heights, marks } = await groundOf(m), g = new Ground(m, heights, marks);
  return readPlan(relief(planOf(m.files.ground)), g)!.blazes;
};

describe('B-61: the fire of Moscow seen from Red Square', () => {
  const r = route('moscow'), b = battle('moscow');
  const at = { x: r.eye!.x, z: r.eye!.z }, arrive = minuteOf(b, r.arrival!.date, r.arrival!.time);

  it('opens on the evening of 4 (16) September, the town burning about the square', async () => {
    expect(r.arrival).toEqual({ date: '1812-09-16', time: '1800' });
    const all = await seats();
    const burning = all.filter((q) => Math.hypot(q.x - at.x, q.z - at.z) < 600 && seatAt(q, arrive * 60) > 0.2);
    expect(burning.length).toBeGreaterThan(2);
    /* the smoke of those quarters goes with the wind of the record: from the north to the south (+z is south on a ground) */
    for (const q of burning) expect(q.drift[1]).toBeGreaterThan(0);
  });

  it('keeps the quiet hours before the fire on the line', async () => {
    const all = await seats(), first = fireFrom(all, at);
    expect(first).toBeGreaterThan(12 * 60);   // the line starts at noon of 2 (14) September, with the army's entry
    expect(first).toBeLessThan(arrive);
  });

  it('carries the sparks over the square with their seats’ own wind', async () => {
    const all = await seats(), sparks = embers();
    sparks.update(10, arrive, all, at, 0);
    const wind = ((sparks.points.material as THREE.ShaderMaterial).uniforms.uWind!.value as THREE.Vector2);
    expect(sparks.points.visible).toBe(true);
    expect(wind.y).toBeGreaterThan(0);
    expect(Math.abs(wind.x)).toBeLessThan(wind.y * 0.2);
    sparks.dispose();
  });

  it('burns the shops along the Kremlin wall and the Gostiny Dvor before the evening of the 16th, as the records say', async () => {
    const all = await seats();
    /* the two runs of shops along the wall (Popov 1876, p. 32): lit on the evening of the 14th, out before the arrival */
    const wall = all.filter((q) => q.from >= 19 * 60 && q.from <= 21 * 60 && q.r <= 70 && Math.hypot(q.x - at.x, q.z - at.z) < 250);
    expect(wall.length).toBe(2);
    for (const q of wall) expect(q.to).toBeLessThan(arrive);
    /* the great Gostiny Dvor «к утру весь объят был пламенем» on the 16th (p. 36), the north-east wind turning it on the Kremlin */
    const dawn = all.find((q) => q.from === 2 * 1440 && q.drift[0] < 0 && q.drift[1] > 0);
    expect(dawn).toBeDefined();
    expect(seatAt(dawn!, (2 * 1440 + 300) * 60)).toBeGreaterThan(0.2);
  });

  it('shows no sparks before the first seat near the square is lit', async () => {
    const all = await seats(), sparks = embers();
    sparks.update(10, fireFrom(all, at) - 30, all, at, 0);
    expect(sparks.points.visible).toBe(false);
    sparks.dispose();
  });
});

describe('B-66: Borodino on foot among one’s own, in the northern lunette', () => {
  const r = route('borodino'), b = battle('borodino');
  const grounds1812 = grounds.grounds as unknown as GroundManifest[];
  const ground = async () => { const m = grounds1812.find((q) => q.battleId === 'borodino')!; const { heights, marks } = await groundOf(m); return new Ground(m, heights, marks); };

  it('opens on the phase of half past seven, before Razout bursts into the northern lunette (the phase of 08:00)', () => {
    expect(r.arrival).toEqual({ date: '1812-09-07', time: '0730' });
    const at = minuteOf(b, r.arrival!.date, r.arrival!.time);
    const clock = battleClock(b), phases = b.phases.map((p) => clock(p.time, p.date));
    expect(phases).toContain(at);
    expect(phases.some((m) => m - at > 0 && m - at <= 30)).toBe(true);
  });

  it('stands inside the lunette, behind its guns, facing the attack', async () => {
    const g = await ground(), e = r.eye!;
    const lunette = (b as unknown as { features: { id: string; line: { lat: number; lng: number }[] }[] }).features.find((f) => f.id === 'fleches')!;
    const pts = lunette.line.map((q) => g.toLocal(q.lat, q.lng));
    const minX = Math.min(...pts.map((p) => p.x)), maxX = Math.max(...pts.map((p) => p.x)), minZ = Math.min(...pts.map((p) => p.z)), maxZ = Math.max(...pts.map((p) => p.z));
    expect(e.x).toBeGreaterThan(minX); expect(e.x).toBeLessThan(maxX + 2); expect(e.z).toBeGreaterThan(minZ); expect(e.z).toBeLessThan(maxZ);
    /* the battery of the records is in it until the flèches are lost, with the guns the lunette held */
    const art = b.units.find((u) => u.id === 'ru-art-fleche-north')!;
    expect(art.arm).toBe('artillery'); expect(art.guns).toBe(7);
    const clock = battleClock(b), hold = art.positions.filter((q) => q.state === 'defending').map((q) => clock(q.time, q.date));
    expect(Math.max(...hold)).toBeGreaterThan(minuteOf(b, '1812-09-07', '0800'));
    /* facing the French first corps' attack (its record at 07:00) within 25° */
    const fr = b.units.find((u) => u.id === 'fr-1-corps')!.positions[0]!.coord, f = g.toLocal(fr.lat, fr.lng);
    const to = (Math.atan2(f.x - e.x, -(f.z - e.z)) * 180) / Math.PI;
    expect(Math.abs(((e.bearing - to) % 360 + 540) % 360 - 180)).toBeLessThan(25);
  });

  it('keeps the views it had before', () => {
    expect((r.views ?? []).map((v) => v.title)).toEqual(['Перед флешами', 'У Утицы']);
  });
});
