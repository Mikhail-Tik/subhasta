/* The battle's film (field3d/cut.ts): its shots cover the phases the sources name, in their order; the camera and the pace are
   functions of the minute; the camera keeps off the ground, over the works and the roofs, and never jumps. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { battleClock } from '../src/core/battle';
import { loadEra } from '../src/core/load';
import { GROUNDS } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { bodiesOf, Cut, damp, namePattern } from '../src/field3d/cut';
import { Ground, groundBytes, readGrounds } from '../src/field3d/ground';

const ix = loadEra(era1812);
const b = ix.battles.get('borodino')!;
const [m] = readGrounds(GROUNDS['war-1812']);
const raw = JSON.parse(new TextDecoder().decode(readFileSync(join(__dirname, '..', '..', 'docs', 'img', 'relief', m!.files.ground)))) as unknown;
const { heights, marks } = groundBytes(raw);
const g = new Ground(m!, heights, marks);
const crowd = new Crowd(g.heightTex, g.grid, 1024, 16);
const army = new Army(b, g, crowd, ix, 0, []);
const eye = new THREE.Vector3();
const bodies = (sec: number): ReturnType<typeof bodiesOf> => { army.update(sec, eye); return bodiesOf(crowd.units, (r) => crowd.pose(r)); };
const cut = new Cut({ ground: g, battle: b, ix, bodies, slots: (id) => (army.of(id)?.parts ?? []).filter((p) => p.first && (p.kind === 'foot' || p.kind === 'horse')).map((p) => p.ox) });
const at = battleClock(b);

describe('the cutting list of Borodino', () => {
  it('finds names in Russian prose in any case, and not in a word that only begins like them', () => {
    expect(namePattern('Утица')!.test('5-й корпус занимает Утицу')).toBe(true);
    expect(namePattern('Утица')!.test('вдоль Утицкого леса')).toBe(false);
    expect(namePattern('Ней', true)!.test('из корпуса Нея')).toBe(true);
    expect(namePattern('Батарея Раевского')!.test('атаки на батарею Раевского')).toBe(true);
  });
  it('gives every phase the sources name a scene, in the order of their hours, inside the battle\'s clock', () => {
    const seen = cut.scenes.filter((s) => s.phase >= 0).map((s) => s.phase);
    expect(new Set(seen).size).toBe(b.phases.length);
    expect(seen.length).toBe(b.phases.length);
    for (let i = 1; i < cut.scenes.length; i++) expect(cut.scenes[i]!.a).toBeGreaterThanOrEqual(cut.scenes[i - 1]!.a);
    const times = [...b.phases.map((p) => at(p.time, p.date)), ...b.units.flatMap((u) => u.positions.map((p) => at(p.time, p.date)))];
    expect(cut.start).toBeGreaterThanOrEqual(Math.min(...times));
    expect(cut.end).toBeLessThanOrEqual(Math.max(...times));
    /* the nights between the phases are crossed in the dark */
    expect(cut.scenes.filter((s) => s.phase < 0).length).toBe(2);
  });
  it('follows the attacks the records end in, slowed for the last run', () => {
    const tracks = cut.shots.filter((s) => s.kind === 'track');
    expect(tracks.map((s) => s.label)).toContain('За колонной · 3-й армейский корпус');
    expect(tracks.some((s) => s.label.startsWith('За конницей'))).toBe(true);
    for (const s of tracks) {
      const f = s.focus!;
      expect(cut.rate((f[0] + f[1]) / 2)).toBeLessThan(14);
    }
    /* the quiet hours pass fast, the night faster still */
    expect(cut.rate(at('12:30'))).toBeGreaterThan(60);
    expect(cut.rate(at('03:00'))).toBeGreaterThan(cut.rate(at('12:30')));
    expect(cut.rate(cut.end)).toBe(0);
  });
  it('makes the camera a function of the minute: the same pose however the minutes are visited', () => {
    const ms = Array.from({ length: 60 }, (_, i) => cut.start + ((i * 7919) % 997) / 997 * (cut.end - cut.start));
    const once = ms.map((x) => cut.pose(x, bodies(x * 60)));
    const again = [...ms].reverse().map((x) => cut.pose(x, bodies(x * 60))).reverse();
    expect(again).toEqual(once);
  });
  it('keeps the camera off the ground, over the ramparts and the men, and moves it without a jump', () => {
    const steps: { d: number; at: string }[] = [];
    let prev: THREE.Vector3 | null = null;
    for (let t = 0; t <= cut.seconds; t += 1 / 30) {
      const x = cut.minuteAt(t), p = cut.pose(x, null), e = new THREE.Vector3(p.eye.x, p.eye.y, p.eye.z);
      expect(Number.isFinite(e.x + e.y + e.z + p.at.x + p.at.y + p.at.z + p.fov)).toBe(true);
      expect(e.y).toBeGreaterThanOrEqual(g.heightAt(e.x, e.z) + cut.clearance(e.x, e.z, null) - 1e-6);
      if (prev) steps.push({ d: e.distanceTo(prev), at: `${x.toFixed(2)} ${cut.shotAt(x).shot.label}` });
      prev = e;
    }
    /* frame by frame at the film's pace: no step out of line with the steps around it (a jump), and even the longest flight
       across the field under 3 km a second at its fastest */
    for (let i = 2; i < steps.length - 2; i++) {
      const s = steps[i]!, around = Math.max(steps[i - 2]!.d, steps[i - 1]!.d, steps[i + 1]!.d, steps[i + 2]!.d);
      expect(s.d < 4 || s.d < 2.5 * around, `${s.at}: ${s.d.toFixed(1)} m after ${around.toFixed(1)}`).toBe(true);
    }
    const worst = steps.reduce((w, s) => (s.d > w.d ? s : w));
    expect(worst.d, worst.at).toBeLessThan(100);
    /* over a battalion the eye stands above the heads */
    const sec = at('07:56') * 60, men = bodies(sec), q = men.find((y) => y.kind === 'foot')!;
    expect(cut.clearance(q.x, q.z, men)).toBeGreaterThan(q.top + 1);
  });
  it('eases a flight on a damped curve: still at both ends, never past its end', () => {
    expect(damp(0)).toBe(0);
    expect(damp(1)).toBeCloseTo(1, 12);
    let last = 0;
    for (let u = 0.01; u <= 1; u += 0.01) { const v = damp(u); expect(v).toBeGreaterThanOrEqual(last); expect(v).toBeLessThanOrEqual(1 + 1e-12); last = v; }
    expect(damp(0.01)).toBeLessThan(0.01);
    /* at rest at both ends: the last hundredth moves it less than a ten-thousandth */
    expect(1 - damp(0.99)).toBeLessThan(1e-4);
  });
});
