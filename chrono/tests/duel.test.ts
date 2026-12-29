import { existsSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { describe, expect, it } from 'vitest';
import { Ground, along, onWay } from '../src/duel/ground';
import { Walker, type Joints } from '../src/duel/gait';
import type { Files } from '../src/duel/load';
import { Man, MARK, FAR, joining, measuring, reached, type Stage } from '../src/duel/men';
import { Stride } from '../src/duel/walk';
import { bump } from '../src/duel/motion';
import { viewAt } from '../src/duel/living';
import { MOON, MOON_UP, SUN, moonAt } from '../src/duel/sky';

const at = (n: string): string => new URL(`../src/duel/${n}`, import.meta.url).pathname;
interface Shape { kind: string; name: string; min: number[]; size: number[]; n: number; position: number; index?: number; count: number; wide?: number; strip?: number }
const place = JSON.parse(readFileSync(at('place.json'), 'utf8')) as { parts: Shape[]; eye: number[]; people: Record<string, { neck: number[]; eyes: number[] }>; ground: { nx: number; ny: number; x: number; y: number; bare: number; way: number; laid: number; patch: [number, number, number, number]; lo: number; span: number }; own: { joints: Joints; buttons: number[][]; sole: number } };
const bytes = gunzipSync(readFileSync(at('place.bin')) as unknown as Uint8Array), buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length) as ArrayBuffer;

describe('the duel, ten minutes to five', () => {
  it('has the moon to the left of the glow, thin and a hand above the wood', () => {
    /* 27 January (8 February) 1837, 60.00° N 30.30° E: the sun set at azimuth 240° and is 1.6° down, the moon stands at 210°, 24.5° up */
    expect((SUN - MOON) * 180 / Math.PI).toBeCloseTo(33, 0);
    expect(MOON_UP * 180 / Math.PI).toBeCloseTo(24.5, 1);
    expect(moonAt.length()).toBeCloseTo(1, 5);
    expect(moonAt.z).toBeLessThan(0);
  });
  it('shows the coat, three men, the wood and the road, and no weapon', () => {
    const names = place.parts.map((p) => p.name);
    for (const n of ['greatcoat', 'second', 'pushkin', 'dantes', 'darchiac', 'road', 'pushkin-curls', 'pushkin-whiskers', 'pushkin-bear']) expect(names, n).toContain(n);
    expect(names.filter((n) => /pistol|gun|weapon|sabre|sword/.test(n))).toEqual([]);
    expect(names.filter((n) => n.startsWith('tree')).length).toBeGreaterThan(50);
  });
  it('keeps every shape whole and inside its file', () => {
    for (const p of place.parts) {
      if (p.strip) { expect(p.n % (p.strip * 2), p.name).toBe(0); expect(p.count, p.name).toBe(p.n / (p.strip * 2) * (p.strip - 1) * 6); continue; }
      expect(p.index! + p.count * p.wide!, p.name).toBeLessThanOrEqual(bytes.length);
      const ix = p.wide === 4 ? new Uint32Array(buffer, p.index!, p.count) : new Uint16Array(buffer, p.index!, p.count);
      let top = 0;
      for (const i of ix) if (i > top) top = i;
      expect(top, p.name).toBeLessThan(p.n);
    }
  });
  it('gives the men their own heights and stands them in the snow, not over it', () => {
    const { nx, ny, lo, span } = place.ground, x = new Float32Array(buffer, place.ground.x, nx), y = new Float32Array(buffer, place.ground.y, ny), z = new Uint16Array(buffer, place.ground.way, nx * ny);
    const near = (a: Float32Array, v: number): number => { let b = 0; for (let i = 1; i < a.length; i++) if (Math.abs(a[i]! - v) < Math.abs(a[b]! - v)) b = i; return b; };
    for (const who of ['pushkin', 'dantes', 'darchiac']) {
      const p = place.parts.find((q) => q.name === who)!, pos = new Uint16Array(buffer, p.position, p.n * 4);
      let foot = 1e9, fx = 0, fz = 0;
      for (let i = 0; i < p.n; i++) { const h = p.min[1]! + pos[i * 4 + 1]! / 65535 * p.size[1]!; if (h < foot) { foot = h; fx = p.min[0]! + pos[i * 4]! / 65535 * p.size[0]!; fz = p.min[2]! + pos[i * 4 + 2]! / 65535 * p.size[2]!; } }
      const ground = lo + z[near(y, -fz) * nx + near(x, fx)]! / 65535 * span;
      expect(foot, `${who}: ${foot.toFixed(3)} over ${ground.toFixed(3)}`).toBeLessThan(ground + .02);
      /* d'Archiac has stepped off the way and stands in whole snow to his shins */
      expect(foot, who).toBeGreaterThan(ground - (who === 'darchiac' ? .32 : .12));
    }
  });
  it('turns a head once in a while and always brings it back', () => {
    let most = 0;
    for (let t = 0; t < 60; t += .05) most = Math.max(most, bump(t, 13, 4.2, 2.6));
    expect(most).toBeGreaterThan(.99);
    expect(bump(4.2, 13, 4.2, 2.6)).toBe(0);
    expect(bump(9, 13, 4.2, 2.6)).toBe(0);
  });
  it('stays a light place to open', () => {
    let sum = 0;
    for (const n of ['place.bin', 'place.json', 'far.webp', 'needles.webp', ...['bare', 'way', 'laid', 'greatcoat', 'pushkin', 'dantes', 'darchiac', 'second'].map((w) => `light-${w}.webp`)]) { expect(existsSync(at(n)), n).toBe(true); sum += readFileSync(at(n)).length; }
    expect(sum / 1048576).toBeLessThan(32);
  });

  /* the snow, the walkers and their stories without the page */
  const heights = (at: number, n: number): Float32Array => Float32Array.from(new Uint16Array(buffer, at, n), (q) => place.ground.lo + q / 65535 * place.ground.span);
  const field = (): Ground => {
    const g = place.ground, n = g.nx * g.ny, x = new Float32Array(buffer, g.x, g.nx), z = new Float32Array(buffer, g.y, g.ny).map((q) => -q), way = heights(g.way, n);
    return new Ground({ place, snow: { x, z, bare: heights(g.bare, n), way, laid: way } } as unknown as Files);
  };
  it('keeps the snow whole until somebody steps on it, then holds the hole', () => {
    const g = field(), [x, z] = onWay(4, 0), before = g.height(x, z), bed = g.bed(x, z, 0);
    expect(bed.deep).toBeGreaterThan(.24); expect(bed.deep).toBeLessThan(.36);
    g.press(x, z, 0, bed.deep);
    expect(before - g.height(x, z)).toBeGreaterThan(.2);
    expect(g.height(x + .8, z)).toBeCloseTo(g.base(x + .8, z)[0], 1);
    for (let i = 0; i < 6; i++) g.press(x, z, 0, .05);
    expect(g.made(x, z)).toBeGreaterThan(.9);
    expect(g.bed(x, z, 0).deep).toBeLessThan(.08);
  });
  it('walks without sliding: a foot that stands does not move', () => {
    const g = field(), w = new Walker(place.own.joints, 0, place.own.sole), s = new Stride(w, g, 3), pose = (t: number) => { w.pose(t, [0, 0, 0], { chest: 0, head: 0, up: 0 }); return w.feet.map((f) => f.clone()); };
    const [x, z] = onWay(0, 0), foot = (k: number) => ({ x: x + k * .12, z, yaw: Math.PI, ...g.bed(x + k * .12, z, Math.PI) }); w.place(foot(-1), foot(1));
    let last = pose(0), slid = 0;
    for (let t = 0; t < 14; t += 1 / 60) { s.go(t, 0, -1, Math.PI); w.landed(t, (_, q) => g.press(q.to.x, q.to.z, q.to.yaw, q.to.deep)); const now = pose(t); now.forEach((f, i) => { if (f.w < .004 && last[i]!.w < .004) slid = Math.max(slid, Math.hypot(f.x - last[i]!.x, f.z - last[i]!.z)); }); last = now; }
    expect(s.here.z).toBeLessThan(z - 5); expect(slid).toBeLessThan(.012);
  });
  it('goes through whole snow at a man\'s pace: the foot is drawn out, carried over and sinks, never flung', () => {
    const g = field(), w = new Walker(place.own.joints, 0, place.own.sole), s = new Stride(w, g, 3), [x, z] = onWay(0, 0), foot = (k: number) => ({ x: x + k * .12, z, yaw: Math.PI, ...g.bed(x + k * .12, z, Math.PI) }); w.place(foot(-1), foot(1));
    let last: { x: number; y: number; z: number }[] | null = null, most = 0, down = 0;
    for (let i = 0; i < 60 * 10; i++) { const t = i / 60; s.go(t, 0, -1, Math.PI); w.landed(t, (_, q) => g.press(q.to.x, q.to.z, q.to.yaw, q.to.deep)); w.pose(t, [0, 0, 0], { chest: 0, head: 0, up: 0 }); const now = [2, 5].map((k) => w.legs[k]!.clone()); if (last) now.forEach((f, k) => { most = Math.max(most, Math.hypot(f.x - last![k]!.x, f.y - last![k]!.y, f.z - last![k]!.z) * 60); down = Math.max(down, (last![k]!.y - f.y) * 60); }); last = now; }
    expect(most).toBeLessThan(3); expect(down).toBeLessThan(2.4); expect((z - s.here.z) / 10).toBeGreaterThan(.38);        // metres a second; it was 5.5
  });
  it('draws a man no finer than his distance asks, and does not flicker at the border', () => {
    expect([1.8, 6, 13].map((d) => viewAt(d, 0))).toEqual([0, 1, 2]);
    let was: number = 0, turns = 0; for (let i = 0; i < 200; i++) { const now = viewAt(4 + .3 * Math.sin(i), was); if (now !== was) turns++; was = now; } expect(turns).toBeLessThanOrEqual(1);
  });
  it('carries his head evenly: from the first step to a stop and a turn the eyes never jump', () => {
    const g = field(), w = new Walker(place.own.joints, 0, place.own.sole), s = new Stride(w, g, 5), [x, z] = onWay(0, 0), foot = (k: number) => ({ x: x + k * .12, z, yaw: Math.PI, ...g.bed(x + k * .12, z, Math.PI) }); w.place(foot(-1), foot(1));
    const neck = [] as { x: number; y: number; z: number }[]; let worst = 0;
    for (let i = 0; i < 25 * 24; i++) {
      const t = i / 25; if (t % 8 < 4.4) s.go(t, 0, -1, Math.PI); else s.still(t, Math.PI + (t > 13 ? 1.4 : 0));
      w.landed(t, (_, q) => g.press(q.to.x, q.to.z, q.to.yaw, q.to.deep));
      neck.push(w.pose(t, [0, 0, 0], { chest: 0, head: 0, up: 0 }).neck.clone());
      if (i > 1) { const [a, b, c] = neck.slice(-3) as [typeof neck[0], typeof neck[0], typeof neck[0]]; worst = Math.max(worst, Math.hypot(a.x - 2 * b.x + c.x, a.y - 2 * b.y + c.y, a.z - 2 * b.z + c.z)); }
    }
    expect(worst).toBeLessThan(.03);                                 // metres, the change of pace from one frame to the next at 25 a second; it was .13
  });
  it('is trodden without the viewer: the paces are measured and the way is made', () => {
    const g = field(), people = place.people as unknown as Record<'dantes' | 'darchiac', { joints: Joints; way: number; sole: number }>, man = (who: 'dantes' | 'darchiac'): Walker => new Walker(people[who].joints, people[who].way, people[who].sole);
    const stage: Stage = { time: 0, ground: g, me: { x: .02, z: .28, steps: 0, off: false }, gust: .8, marked: false }, a = new Man(man('darchiac'), stage, 23), b = new Man(man('dantes'), stage, 11);
    const [px, pz] = onWay(12.1, .10), side = (k: number) => { const x = px + Math.cos(.35) * k * .115, z = pz - Math.sin(.35) * k * .115, yaw = .35 - b.w.way; return { x, z, yaw, ...g.bed(x, z, .35) }; };
    b.w.place(side(1), side(-1));                                    // they came by the road, to the far end
    a.other = b; b.other = a; a.play(measuring(a)); b.play(joining(b, reached(a)));
    let mark = 0, close = 9;
    for (let i = 0; i < 60 * 130; i++) { stage.time += 1 / 60; a.tick(1 / 60); b.tick(1 / 60); for (const m of [a, b]) m.w.landed(stage.time, (_, q) => g.press(q.to.x, q.to.z, q.to.yaw + m.w.way, q.to.deep)); if (stage.marked && !mark) { const h = a.stride.here; mark = along(h.x, h.z)[0]; } close = Math.min(close, Math.hypot(a.stride.here.x - b.stride.here.x, a.stride.here.z - b.stride.here.z)); }
    expect(close, 'they let each other by').toBeGreaterThan(1);
    expect(stage.marked).toBe(true); expect(Math.abs(mark - MARK)).toBeLessThan(.6);
    for (let s = 4.5; s < FAR - .5; s += .5) expect(g.made(...onWay(s, 0)), `at ${s} m`).toBeGreaterThan(.75);
    for (const m of [a, b]) for (const k of ['L', 'R'] as const) expect(Math.hypot(m.w.stand[k].x - m.home[k].x, m.w.stand[k].z - m.home[k].z), 'home').toBeLessThan(.75);
  }, 60000);
});
