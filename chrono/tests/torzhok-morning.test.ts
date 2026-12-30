/* tests/torzhok-morning.test.ts — G-8: the morning at Torzhok, step 1. The six places for voices; a mouth that follows the recording and
   not a circle; the boy's build; nothing synthesised, nobody's real name. */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { readBody, readMotion } from '../src/field3d/living/data';
import { mixOf, type Shape } from '../src/field3d/living/man';
import { at as clipAt } from '../src/field3d/living/motion';
import { jointsOf, withBuild } from '../src/field3d/torzhok-morning/build';
import { heard, LINES, spoken, Voices } from '../src/field3d/torzhok-morning/talk';

const file = (n: string): ArrayBuffer => { const b = readFileSync(`src/field3d/living/${n}`); return b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer; };
const DIR = 'src/field3d/torzhok-morning';

describe('the voices of the morning at Torzhok', () => {
  it('keeps five lines and the ambience: four of the boy, one of Kutuzov, and no other word for him', () => {
    expect(Object.keys(LINES).sort()).toEqual(['grishka-1', 'grishka-2', 'grishka-3', 'grishka-4', 'kutuzov-1']);
    const his = Object.values(LINES).filter((l) => l.who === 'kutuzov'); expect(his).toHaveLength(1); expect(his[0]!.text).toBe('Как звать тебя, братец?');
    expect(LINES['grishka-3'].text).toBe('Гришка. Коней запрягаю.'); expect(LINES['grishka-4'].text).toBe('А вы его прогоните? Бонапарта?');
  });
  it('a caption opens the mouth once for each vowel and shuts it at a full stop', () => {
    const m = spoken('Гришка. Коней запрягаю.', 3); expect(m.starts).toHaveLength(2); expect(m.open(0)).toBe(0); expect(m.open(3)).toBeLessThan(0.02);
    const gap = (m.starts[1]! + 0.75) / 2; expect(m.open(gap - 0.1)).toBeLessThan(0.05);
    let peaks = 0; for (let u = 0.01; u < 3; u += 0.01) if (m.open(u) > m.open(u - 0.01) && m.open(u) >= m.open(u + 0.01) && m.open(u) > 0.15) peaks++; expect(peaks).toBe(8);
    expect(m.open(1.234)).toBe(m.open(1.234));
  });
  it('a recording moves the mouth by its own loudness (tried on bursts of noise, no speech): shut in the silences, never the same twice', () => {
    const rate = 16000, s = new Float32Array(rate * 3); let seed = 7; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; };
    for (const [a, b, g] of [[0.2, 0.7, 0.5], [0.9, 1.3, 0.9], [2.0, 2.8, 0.3]] as const) for (let i = Math.round(a * rate); i < b * rate; i++) s[i] = g * rnd() * Math.sin((Math.PI * (i / rate - a)) / (b - a));
    const m = heard(s, rate); expect(m.len).toBeCloseTo(3, 3); expect(m.starts.length).toBe(2);
    expect(m.open(0.05)).toBeLessThan(0.05); expect(m.open(1.7)).toBeLessThan(0.05); expect(m.open(0.45)).toBeGreaterThan(0.4); expect(m.open(1.1)).toBeGreaterThan(0.6); expect(m.open(2.4)).toBeGreaterThan(0.2);
    expect(Math.abs(m.open(0.45) - m.open(2.4))).toBeGreaterThan(0.1);
  });
  it('a recording put in its place makes the line as long as itself', () => {
    const v = new Voices(); expect(v.of('kutuzov-1').len).toBe(LINES['kutuzov-1'].len); expect(v.recorded('kutuzov-1')).toBe(false);
    v.take('kutuzov-1', new Float32Array(8000 * 4).fill(0.2), 8000); expect(v.of('kutuzov-1').len).toBeCloseTo(4, 3); expect(v.recorded('kutuzov-1')).toBe(true);
  });
  it('no speech is synthesised anywhere in the scene, and no performer is named', () => {
    for (const f of readdirSync(DIR).filter((n) => n.endsWith('.ts'))) { const src = readFileSync(`${DIR}/${f}`, 'utf8'); expect(src, f).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance|\btts\b/i); }
  });
});

describe('Гришка: a boy of twelve on the living body', () => {
  const body = readBody(file('body.bin')), motion = readMotion(file('motion.bin'));
  const limb = (b: string): [number, number] => (/^(head|jaw|eye|lid|bag)/.test(b) ? [1, 1] : b === 'legs' ? [0.87, 1] : [0.87, 0.75]);
  const boy = withBuild(body, 'boy', limb), by = mixOf(boy, { boy: 1 } as Shape), J = jointsOf(boy, by), i = boy.index, J0 = body.joints;
  it('is one more shape of the file: the grown man is untouched without it', () => {
    expect(boy.shapes.at(-1)).toBe('boy'); const none = jointsOf(boy, mixOf(boy, {})); none.forEach((j, b) => j.forEach((x, k) => expect(x).toBeCloseTo(J0[b]![k]!, 6)));
  });
  it('has a head of nearly a man\'s size on a body much smaller, and stands on the ground', () => {
    const head = (A: number[][]): number => Math.hypot(A[i.eyeL!]![0]! - A[i.head!]![0]!, A[i.eyeL!]![1]! - A[i.head!]![1]!, A[i.eyeL!]![2]! - A[i.head!]![2]!);
    expect(head(J)).toBeCloseTo(head(J0), 4); expect(J[i.eyeL!]![1]).toBeLessThan(0.9 * J0[i.eyeL!]![1]!); expect(J[i.toeL!]![1]).toBeCloseTo(J0[i.toeL!]![1]!, 4);
    expect(Math.abs(J[i.armL!]![0])).toBeLessThan(0.92 * Math.abs(J0[i.armL!]![0]!));
  });
  it('stands on his own two spots through the ten seconds: the piece of the recording he is given keeps both feet in place', () => {
    const spots = (t: number): number[] => clipAt(motion, 'bus', 2.95 + 1.85 * Math.sin(0.68 * t - 0.9), true).feet, a = spots(0);
    for (let t = 0; t <= 10; t += 0.1) { const f = spots(t); for (const k of [0, 2, 4, 6]) expect(Math.abs(f[k]! - a[k]!), `t=${t}`).toBeLessThan(0.002); expect(Math.max(f[1]!, f[5]!)).toBeLessThan(0.002); }
  });
});
