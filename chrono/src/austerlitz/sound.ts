/* austerlitz/sound.ts — BOARD AU-1: what he hears. A reconstruction, made here from noise and nothing else: no recording, no voice, no word.
   The fight does not break off: within three seconds it goes away as water comes into the ears, the high sounds first. Then there is nothing. At seven or eight seconds he
   hears his own breath; at twenty, one dry stem that frees itself from under his shoulder. The rest is silence, and the places where a living voice will one day speak (VOICE).

   Pure functions of a second, so that the page and the recording play the same: every sound is an array of samples. */
import { breath, clamp, shape, smooth, SPRINGS } from './look';

export const RATE = 48000;
/** the fight is gone by; the breath begins; where the two lines of the novel are to stand, for a living voice (no synthesis) */
export const FIGHT = 3.4, HEARS = 7, VOICE = [{ from: 15, to: 19.5 }, { from: 23, to: 29 }] as const;
const seeded = (s: number) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** a second-order filter that keeps a band (or what lies under a pitch) and may move */
const band = (rate: number) => { let a = 0, b = 0; return (x: number, hz: number, q: number, low = false): number => { const f = 2 * Math.sin(Math.PI * Math.min(hz / rate, 0.16)), h = x - a - b / q; b += f * h; a += f * b; return low ? a : b; }; };

export type Stereo = [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>];
const blank = (seconds: number): Stereo => [new Float32Array(Math.ceil(seconds * RATE)), new Float32Array(Math.ceil(seconds * RATE))];

/** The fight round him, from the blow on: running feet and a crowd without words, muskets at all distances, two guns; all of it sinking. */
export function fight(): Stereo {
  const out = blank(FIGHT + 0.6), n = out[0].length, r = seeded(1805);
  /* dry sound first, then the sinking over it */
  const shot = (at: number, far: number, side: number, gun = false): void => {
    const i0 = Math.round((at + far / 335) * RATE), long = gun ? 1.6 : 0.16 + far / 500, body = band(RATE), crack = band(RATE), loud = (gun ? 1.5 : 0.62) / (1 + far / 45);
    const l = 0.5 - 0.42 * side, m = 0.5 + 0.42 * side, roll = 0.03 + far / 900;
    for (let i = 0; i < long * RATE && i0 + i < n; i++) {
      const t = i / RATE, w = r() * 2 - 1, e = Math.exp(-t / (gun ? 0.30 : 0.028 + far / 2600)), late = Math.exp(-t / (gun ? 0.55 : 0.09 + far / 1400)) * (1 - Math.exp(-t / roll));
      const x = body(w, gun ? 62 + 90 * Math.exp(-t * 14) : 260 + 500 / (1 + far / 90), 0.9, true) * (gun ? 3.4 : 1.6) * (e + 0.35 * late) + crack(w, 5200 / (1 + far / 70), 0.8) * (0.9 * Math.exp(-t / 0.006) + 0.12 * late) * (gun ? 0.5 : 1);
      if (i0 + i >= 0) { out[0][i0 + i]! += x * loud * l; out[1][i0 + i]! += x * loud * m; }
    }
  };
  for (let k = 0; k < 46; k++) { const far = 14 + 260 * r() ** 1.6; shot(-0.7 + (FIGHT + 0.6) * r() ** 1.15, far, r() * 2 - 1); }
  shot(-0.12, 21, 0.35, true); shot(1.05, 150, -0.6, true); shot(2.3, 420, 0.5, true);
  /* the throats of a battalion: many voices, none of them heard for itself, no word in them */
  const men = Array.from({ length: 30 }, () => ({ f: 105 + 120 * r(), p: r(), side: r() * 2 - 1, v: 1 / (1 + 5 * r() ** 2), at: r() * 6, a: band(RATE), b: band(RATE), wide: 0.8 + 0.4 * r() }));
  /* feet in wet clay */
  const feet = Array.from({ length: 34 }, () => ({ at: r() * (FIGHT + 0.4), side: r() * 2 - 1, v: 0.10 + 0.5 * r() ** 3, a: band(RATE), hz: 120 + 260 * r() }));
  for (let i = 0; i < n; i++) {
    const t = i / RATE;
    for (const m of men) {
      const swell = 0.45 + 0.55 * Math.sin(1.9 * t + m.at) * Math.sin(0.83 * t + 2 * m.at); if (swell <= 0) continue;
      m.p += (m.f * (1 + 0.05 * Math.sin(5.2 * t + m.at) + 0.10 * swell)) / RATE; m.p -= Math.floor(m.p);
      const throat = (1 - 2 * m.p) * 0.7 + (r() - 0.5) * 0.7, x = (m.a(throat, 640 * m.wide, 5) + 0.6 * m.b(throat, 1130 * m.wide, 7)) * swell * m.v * 0.028;
      out[0][i]! += x * (0.5 - 0.4 * m.side); out[1][i]! += x * (0.5 + 0.4 * m.side);
    }
  }
  for (const f of feet) for (let i = 0, i0 = Math.round(f.at * RATE); i < 0.14 * RATE && i0 + i < n; i++) { const t = i / RATE, x = f.a(r() * 2 - 1, f.hz, 1.1, true) * Math.exp(-t / 0.028) * Math.min(1, t / 0.003) * f.v; out[0][i0 + i]! += x * (0.5 - 0.4 * f.side); out[1][i0 + i]! += x * (0.5 + 0.4 * f.side); }
  /* the sinking: what is let through falls from everything to a murmur, and that too is gone; for the first tenth his own body is struck */
  const thud = band(RATE);
  for (const [side, c] of out.entries()) {
    const a = band(RATE), b = band(RATE);
    for (let i = 0; i < n; i++) {
      const t = i / RATE, sunk = Math.max(0, t - 0.55), pass = 7400 * Math.exp(-sunk * 1.75) + 80, v = (1 - smooth(0.7, FIGHT, t)) ** 1.15;
      let x = b(a(c[i]!, pass, 0.75, true), pass * 1.3, 0.75, true) * v * 7.5;
      if (side === 0) { const w = thud(r() * 2 - 1, 74, 1.6, true) * 1.0 * Math.exp(-t / 0.09) * Math.min(1, t / 0.002); out[1][i]! += w / Math.max(0.05, v); x += w; }
      c[i] = 0.72 * Math.tanh(x);
    }
  }
  return out;
}

/** One breath as he hears it from inside: in through the nose, out by the open mouth. `k` tells one breath from another, `tired` 0 fresh from running … 1 quiet. */
export function sigh(seconds: number, k: number, tired: number): Stereo {
  const out = blank(seconds), n = out[0].length, r = seeded(77 + k * 131), f = [band(RATE), band(RATE), band(RATE), band(RATE)] as const, { turn: in_, gone: off, deep } = shape(k), sway = 0.92 + 0.16 * r(), even = 0.45 + 0.55 * deep; let soft = 0, dull = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, w = r() * 2 - 1; let x = 0;
    if (u < in_) { const e = Math.sin((Math.PI * u) / in_) ** 1.35; x = (f[0](w, 1750 * sway + 420 * e, 1.9) * 0.55 + f[1](w, 3900, 1.3) * 0.17) * e * 0.62; }
    else if (u < off) { const v = (u - in_) / (off - in_), e = v ** 0.35 * (1 - v) ** 1.25 * 2.1; x = (f[2](w, 560 * sway + 160 * e, 1.6) * 0.75 + f[3](w, 1480 * sway - 240 * v, 1.9) * 0.40) * e * 0.82; }
    /* a breath trembles a little */
    x *= (1 + 0.10 * Math.sin(i * 0.00071 + k) * Math.sin(i * 0.00039)) * (1.15 - 0.35 * tired) * 1.75 * even;
    /* no hiss above it: it comes to him through his own head */
    soft += 0.42 * (x - soft); dull += 0.42 * (soft - dull); const y = 0.42 * Math.tanh(dull / 0.42); out[0][i] = y; out[1][i] = y * 0.97;
  }
  return out;
}

/** The stem that frees itself: a tick where it lets go, the brush of its dry leaf along the cloth, then its ear against its neighbours at each swing, less and less. */
export function rustle(): Stereo {
  const out = blank(2.6), n = out[0].length, r = seeded(20), a = band(RATE), b = band(RATE), c = band(RATE), grain = new Float32Array(n);
  /* a dry leaf sounds as many small cracks, thick where the stem goes fast */
  for (let k = 0; k < 520; k++) { const t = 0.012 + 2.4 * r() ** 2.2, fast = Math.abs(Math.sin(t * 7.3)) * Math.exp(-t * 1.5) + (t < 0.16 ? 1.2 : 0); if (r() < fast) { const i0 = Math.floor(t * RATE), v = (0.25 + 0.75 * r() ** 2) * Math.min(1, fast + 0.15), l = 18 + 90 * r(); for (let i = 0; i < l * 5 && i0 + i < n; i++) grain[i0 + i]! += (r() * 2 - 1) * v * Math.exp(-i / l); } }
  for (let i = 0; i < n; i++) {
    const t = i / RATE, tick = (r() * 2 - 1) * Math.exp(-t / 0.0016) * 0.9, brush = (r() * 2 - 1) * Math.abs(Math.sin(t * 7.3)) * Math.exp(-t * 2.4) * 0.16;
    const x = (a(tick, 2700, 3) * 0.9 + b(grain[i]! + brush, 5400, 0.9) * 0.75 + c(grain[i]!, 2300, 1.4) * 0.40) * 1.75 * clamp((2.6 - t) / 0.4);
    /* it is by his left cheek */
    const y = 0.42 * Math.tanh(x / 0.42); out[0][i] = y; out[1][Math.min(n - 1, i + 17)] = y * 0.55;
  }
  return out;
}

/** when each breath begins, from the blow to `until`, how long it is and how loud he hears it */
export function breaths(until: number): { at: number; long: number; k: number; loud: number; tired: number }[] {
  const out: ReturnType<typeof breaths> = [];
  for (let t = 0, last = -1, from = 0; t < until + 6; t += 1 / 240) {
    const n = breath(t).n;
    if (n !== last) { if (last >= 0 && from < until) out.push({ at: from, long: t - from, k: last, loud: smooth(HEARS - 1.2, HEARS + 3.5, from), tired: smooth(0, 22, from) }); from = t; last = n; }
  }
  return out.filter((b) => b.loud > 0.02);
}

const lay = (out: Stereo, s: Stereo, at: number, v = 1): void => { const i0 = Math.round(at * RATE); for (const c of [0, 1] as const) for (let i = Math.max(0, -i0); i < s[c].length && i0 + i < out[c].length; i++) out[c][i0 + i]! += s[c][i]! * v; };
/** Everything of the first `seconds`, mixed: what the recording carries. The page plays the same pieces at the same seconds (index.ts). */
export function morning(seconds: number): Stereo {
  const out = blank(seconds);
  lay(out, fight(), 0); lay(out, rustle(), SPRINGS);
  for (const b of breaths(seconds)) lay(out, sigh(b.long, b.k, b.tired), b.at, b.loud);
  return out;
}
/** …and of the second recording, which begins `from` seconds after the blow: his breath and nothing else */
export function evening(seconds: number, from = 40): Stereo {
  const out = blank(seconds);
  for (const b of breaths(from + seconds)) if (b.at + b.long > from) lay(out, sigh(b.long, b.k, b.tired), b.at - from, 1);
  for (let i = 0; i < RATE * 0.4; i++) { const v = i / (RATE * 0.4); out[0][i]! *= v; out[1][i]! *= v; }
  return out;
}
