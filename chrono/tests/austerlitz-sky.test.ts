/* BOARD AU-1: the sky over the man who fell at Austerlitz: the numbers it stands on, his body, the quiet. */
import { describe, expect, it } from 'vitest';
import { breath, breathOf, eyes, EVENING, glance, lidsOf, look, loudness, MORNING, stem, sunAt, SPRINGS } from '../src/austerlitz/look';
import { FLOATS, near } from '../src/austerlitz/near';
import { AIR_CUT, BREATH_CUTS, FAR_CUT, FIGHT_CUT, STEM_CUT } from '../src/austerlitz/cuts';
import { FIGHT, HEARS, lead, pieces, RATE, tape, VOICE } from '../src/austerlitz/sound';

const dot = (a: readonly number[], b: readonly number[]): number => a.reduce((s, x, i) => s + x * b[i]!, 0);

describe('the sky of 2 December 1805', () => {
  it('has the sun of the hour: behind him on his left in the morning, before his feet in the evening, never in his eyes', () => {
    const m = sunAt(MORNING), e = sunAt(EVENING);
    expect(m.height).toBeGreaterThan(8); expect(m.height).toBeLessThan(12);
    /* x north is his right, z east is behind his brow */
    expect(m.way[0]).toBeLessThan(0); expect(m.way[2]).toBeGreaterThan(0);
    expect(e.height).toBeLessThan(4); expect(e.way[2]).toBeLessThan(0);
    for (const h of [MORNING, 12, EVENING]) expect(sunAt(h).height).toBeLessThan(20);
  });
  it('keeps the axes of the eye square and looks almost straight up', () => {
    for (let t = 0; t < 120; t += 0.37) {
      const l = look(t, 0, 0, 16 / 9);
      for (const v of [l.right, l.up, l.ahead]) expect(Math.hypot(...v)).toBeCloseTo(1, 6);
      expect(Math.abs(dot(l.right, l.up))).toBeLessThan(1e-3); expect(Math.abs(dot(l.right, l.ahead))).toBeLessThan(1e-3); expect(Math.abs(dot(l.up, l.ahead))).toBeLessThan(1e-3);
      expect(l.ahead[1]).toBeGreaterThan(0.91);
    }
  });
  it('moves without a jump: from frame to frame the look turns by less than a third of a degree', () => {
    for (let i = 1; i < 60 * 60; i++) { const a = look((i - 1) / 60, 0, 0, 1.78).ahead, b = look(i / 60, 0, 0, 1.78).ahead; expect(Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2])).toBeLessThan(0.34 * Math.PI / 180); }
  });
  it('is still for one whom moving pictures make ill', () => { const a = look(5, 0, 0, 1.78, undefined, 0), b = look(9, 0, 0, 1.78, undefined, 0); expect(a.ahead).toEqual(b.ahead); });
  it('goes to the evening only behind shut lids, and never back', () => {
    let day = 0;
    for (let t = 0; t < 20; t += 1 / 60) { const e = eyes(t, 2.5, 9.5); expect(e.day).toBeGreaterThanOrEqual(day); if (e.day !== day) expect(e.shut).toBeGreaterThan(0.99); day = e.day; }
    expect(day).toBe(1);
    const m = look(40, 0, 0, 1.78), v = look(40, 1, 0, 1.78);
    /* «с еще выше поднявшимися плывущими облаками» */
    expect(v.deck[0]).toBeGreaterThan(m.deck[0]);
  });
});

describe('his body', () => {
  it('breathes the breaths of the recording: the chest rises while the breath goes in and falls as it is heard to leave him', () => {
    for (let n = 0; n < 24; n++) {
      const b = breathOf(n), c = BREATH_CUTS[b.cut]!;
      expect(breath(b.at + 0.001).full).toBeLessThan(0.01); expect(breath(b.at + c.turn).full).toBeGreaterThan(0.6); expect(breath(b.at + c.long).full).toBeLessThan(0.01);
      expect(breath(b.at + c.turn / 2).out).toBe(-1); expect(breath(b.at + (c.out + c.long) / 2).out).toBeGreaterThan(0);
      if (n) expect(b.cut).not.toBe(breathOf(n - 1).cut);
    }
    /* no jump where one breath ends and the next begins */
    for (let t = 1 / 60; t < 60; t += 1 / 60) expect(Math.abs(breath(t).full - breath(t - 1 / 60).full)).toBeLessThan(0.06);
  });
  it('grows quiet: the rests between breaths are longer than at first', () => { const rest = (a: number, b: number): number => { let s = 0; for (let n = a; n < b; n++) s += breathOf(n).rest; return s / (b - a); }; expect(rest(4, 10)).toBeGreaterThan(rest(0, 4) + 0.5); });
  it('his eyes rest, go over to another thing and rest again; to the stem only after it has stirred, and then the eye takes hold of it', () => {
    expect(glance(7)).toEqual(glance(11)); expect(glance(14.5)).toEqual(glance(SPRINGS)); expect(glance(22).x).toBeLessThan(glance(SPRINGS).x - 0.08);
    expect(look(SPRINGS, 0, 0, 1.78).focus).toBe(0); expect(look(22.5, 0, 0, 1.78).focus).toBeGreaterThan(2); expect(look(28, 0, 0, 1.78).focus).toBeLessThan(0.01);
  });
  it('the stem lies pressed until it frees itself and comes to rest', () => { expect(stem(SPRINGS - 0.01)).toBeGreaterThan(0.95); expect(Math.abs(stem(SPRINGS + 6))).toBeLessThan(0.01); });
  it('opens the eyes in two seconds and a half and blinks as he looks away', () => { expect(lidsOf(0)).toBe(1); expect(lidsOf(2.7)).toBe(0); let n = 0; for (let t = 3; t < 30; t += 1 / 60) if (lidsOf(t) > 0.5 && lidsOf(t - 1 / 60) <= 0.5) n++; expect(n).toBe(2); });
  it('the things at the edge of sight are whole numbers and few', () => { const n = near(); expect(n.data.length).toBe(n.count * FLOATS); expect(n.data.every(Number.isFinite)).toBe(true); expect(n.count).toBeLessThan(26000); });
  it('the silk is there in the morning and gone in the evening, and it goes behind shut lids', () => { expect(look(20, 0, 0, 1.78).stir[3]).toBe(0); expect(look(60, 1, 0, 1.78).stir[3]).toBe(1); for (let t = 0; t < 20; t += 1 / 60) { const e = eyes(t, 2.5, 9.5), s = look(t, e.day, e.shut, 1.78).stir[3]; if (s > 0 && s < 1) expect(e.shut).toBeGreaterThan(0.99); } });
});

describe('what he hears', () => {
  const all = pieces(0, 30);
  it('the fight at the blow, his breath under it, and the stem at the second it springs', () => {
    expect(all[0]).toMatchObject({ at: 0, cut: FIGHT_CUT.at }); expect(all[1]!.at).toBe(HEARS); expect(HEARS).toBeLessThan(FIGHT);
    expect(all.filter((p) => p.cut === STEM_CUT.at).map((p) => p.at)).toEqual([SPRINGS]);
  });
  it('a breath is heard at the second the chest begins it', () => { const b = all.filter((p) => BREATH_CUTS.some((c) => c.at === p.cut)); b.forEach((p, i) => expect(p.at).toBe(breathOf(i).at)); expect(b.length).toBeGreaterThan(4); });
  it('from the torn breath after the fall to one that is hardly there: each longer than the last, rarer, and quieter', () => {
    const b = Array.from({ length: 11 }, (_, i) => breathOf(i)), every = b.map((x) => x.long + x.rest), loud = b.map((x) => loudness(x.at));
    for (let i = 1; i < 11; i++) { expect(every[i]!).toBeGreaterThan(every[i - 1]!); expect(b[i]!.long).toBeGreaterThan(b[i - 1]!.long); expect(loud[i]!).toBeLessThan(loud[i - 1]!); }
    expect(loudness(15) / loud[0]!).toBeLessThan(0.15); expect(every[10]! / every[0]!).toBeGreaterThan(5);
    for (let i = 11; i < 40; i++) expect(breathOf(i).long + breathOf(i).rest).toBeGreaterThan(4.9);
  });
  it('is never without a sound: the wind goes on from the third second as long as he lies there', () => { const w = pieces(0, 400).filter((p) => p.cut === AIR_CUT.at); expect(w[0]!.at).toBeLessThan(3); for (let i = 1; i < w.length; i++) expect(w[i]!.at).toBeLessThan(w[i - 1]!.at + w[i - 1]!.long); expect(w[w.length - 1]!.at + AIR_CUT.long).toBeGreaterThan(400); });
  it('nothing is laid down twice when the page asks for it by parts', () => { const parts = [0, 12, 24, 36].flatMap((a) => pieces(a, a + 12)); expect(parts).toEqual(pieces(0, 48)); });
  it('puts a piece where it belongs on the tape, whatever the decoder has put before the file', () => {
    for (const gap of [0, 1105]) {
      const file = new Float32Array(RATE * 140); file[gap] = 0.8; for (const c of [FIGHT_CUT, STEM_CUT, AIR_CUT, FAR_CUT, ...BREATH_CUTS]) file[gap + Math.round(c.at * RATE)] = 0.5;
      expect(lead(file, RATE)).toBeCloseTo(gap / RATE, 6);
      const [l] = tape([file, file], 0, 30); for (const p of all) expect(Math.max(...l.slice(Math.max(0, Math.round(p.at * RATE) - 2), Math.round(p.at * RATE) + 3))).toBeGreaterThan(0.4 * Math.min(1, p.loud));
    }
  });
  it('leaves room for the two lines of the novel', () => { for (const v of VOICE) expect(v.to - v.from).toBeGreaterThan(4); });
});
