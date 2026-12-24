/* B-61 and B-62 (24 Dec 2026): the grounds of Moscow and Borodino open, on foot, at an hour that shows what their cards and their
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

  it('shows no sparks before the first seat near the square is lit', async () => {
    const all = await seats(), sparks = embers();
    sparks.update(10, fireFrom(all, at) - 30, all, at, 0);
    expect(sparks.points.visible).toBe(false);
    sparks.dispose();
  });
});

describe('B-62: Borodino on foot in the battle’s hour', () => {
  const r = route('borodino'), b = battle('borodino');

  it('opens at eight in the morning, on a phase of the battle', () => {
    expect(r.arrival).toEqual({ date: '1812-09-07', time: '0800' });
    const at = minuteOf(b, r.arrival!.date, r.arrival!.time);
    const clock = battleClock(b), phases = b.phases.map((p) => clock(p.time, p.date));
    expect(phases).toContain(at);
  });

  it('looks west from the Semyonovsky ravine towards the flèches', () => {
    const e = r.eye!;
    /* the flèches stand at about x 509–631, z 213–473 in the ground's metres (the plan's works) */
    const toFleches = (Math.atan2(570 - e.x, -(340 - e.z)) * 180) / Math.PI;
    const off = Math.abs(((e.bearing - (toFleches + 360)) % 360 + 540) % 360 - 180);
    expect(off).toBeLessThan(25);
  });
});
