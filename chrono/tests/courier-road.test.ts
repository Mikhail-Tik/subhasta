import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { Journey } from '../src/field3d/courier/journey';
import { course } from '../src/field3d/courier/course';
import { Ride, tick } from '../src/field3d/courier/ride';
import { bridge, centre, daylight, fileBend, hillDistance, lookout, spur, town } from '../src/field3d/courier/way';
import { ear, RoadSound, sampleRate } from '../src/field3d/courier/hoof';

function road(hill: boolean) {
  const j = new Journey(course());
  const go = (n: number, pace: number, turn = 0) => {
    j.target = pace;
    for (let i = 0; i<n; i++) j.advance(tick, turn);
  };
  go(260, 0); go(130, 0, 1); go(574, 2); go(99, 0); go(100, 0, -1);
  const r = j.ride;
  const terrain = new Set<string>();
  let visited = false, blocked = 0;
  for (let i = 0; i<29000 && r.x<town-.04; i++) {
    const next = r.x+3.65;
    const a = -Math.atan2(3.65, r.z-centre(next)-(hill ? spur(next) : 2.03));
    const steer = Math.max(-1, Math.min(1, 15*(a-r.yaw)));
    if (hill && !visited && r.x+r.speed*r.speed/15.6>130.39) {
      go(150, 0);
      expect(hillDistance(r.x, r.z)).toBeLessThan(lookout.site.reach);
      const early = j.watch.line(r), before = daylight(j.time), then = r.columnTime, work = r.exertion;
      j.watch.take(r); go(120, 0); j.watch.eye(); go(1200, 0);
      expect(j.watch.iris).toBe(1);
      expect(j.watch.seen).toBe(true);
      expect(j.watch.source).toBe(true);
      j.watch.read = true;
      expect(j.watch.line(r)).toContain('268');
      j.watch.take(r); go(5730, 0);
      expect(j.watch.line(r)).not.toBe(early);
      expect(daylight(j.time)).toBeGreaterThan(before);
      expect(r.columnTime-then).toBeCloseTo(58.75, 4);
      expect(r.exertion).toBeLessThan(work);
      visited = true;
    }
    go(1, r.x<9 || hill && r.x>112 && r.x<153 ? 2 : 3, steer);
    terrain.add(r.surface);
    if (r.blocked && ++blocked>3)break;
  }
  expect(blocked).toBe(0);
  expect(r.x).toBeGreaterThan(town-.05);
  expect(terrain.has('wood')).toBe(true);
  expect(terrain.has('mud')).toBe(true);
  expect(r.exertion).toBeGreaterThan(.93);
  expect(j.watch.line(r)).toContain('Можайск');
  return j.time;
}
describe('G-7. From the camp to the first houses',() => {
  it('takes three to four minutes and admits a full minute off the road',() => {
    const fast = road(false), slow = road(true);
    expect(fast).toBeGreaterThan(180);
    expect(fast).toBeLessThan(240);
    expect(slow-fast).toBeGreaterThan(60);
    expect(slow-fast).toBeLessThan(120);
  });
  it('makes way at a trunk and cannot ride through a rail',() => {
    expect(fileBend(211, -3.24)).toBeGreaterThan(0);
    expect(fileBend(218, -3.24)).toBe(0);
    const r = new Ride([]);
    r.x = bridge; r.z = centre(bridge)+2; r.yaw = -Math.PI;
    for (let i = 0; i<600; i++) r.step(2, 0);
    expect(r.z-centre(r.x)).toBeLessThan(4.38);
    expect(r.blocked).toBe(true);
  });
  it('replays the same hoof contact on the same surface and distinguishes three grounds',() => {
    function sample(wood: boolean, grass: boolean) {
      const a = new Float32Array(sampleRate/30), b = new Float32Array(a.length);
      const sound = new RoadSound(new Float32Array());
      sound.fill({...ear(new Ride([]), false), steps : 1, wood, grass}, a, b);
      return a;
    }
    const mud = sample(false, false);
    expect(mud).toEqual(sample(false, false));
    expect(mud).not.toEqual(sample(true, false));
    expect(mud).not.toEqual(sample(false, true));
  });
});

// Repack from the courier directory with
// cat bay.glb camp.glb march.glb | gzip -n -7 > cavalry.gz
it('keeps all three original GLBs intact in the one fetch on entering the scene', async () => {
  const asset = (name: string) => readFileSync('src/field3d/courier/' + name);
  const response = new Response(new Uint8Array(asset('cavalry.gz')));
  const models = new Uint8Array(await new Response(response.body!.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
  let at = 0;
  for (const name of ['bay.glb', 'camp.glb', 'march.glb']) {
    const size = new DataView(models.buffer).getUint32(at + 8, true);
    const original = asset(name);
    expect(size).toBe(original.length);
    expect(models.subarray(at, at + size).every((v, i) => v === original[i])).toBe(true);
    at += size;
  }
  expect(at).toBe(models.length);
});
