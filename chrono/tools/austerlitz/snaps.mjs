/* tools/austerlitz/snaps.mjs — at what seconds the silk of the colour beats: the page's own cloth (field/silk.ts) is run and its flying edge is watched. Prints [[second, how hard 0..1], …] for run_heard.py. */
import { Silk, N } from '../../src/austerlitz/field/silk.ts';
import { airAt, hoist } from '../../src/austerlitz/field/run.ts';
const to = Number(process.argv[2] ?? 16), s = new Silk(hoist(0)); s.t = -1.5; let was = s.at.slice(), v0 = new Float64Array(was.length); const row = [];
for (let t = -1.5; t < to; t += 1 / 60) {
  s.go(1 / 60, hoist, airAt); let a = 0, n = 0;
  for (let i = 0; i <= N; i += 2) for (let j = Math.floor(N * 0.6); j <= N; j += 2) { const e = 3 * (i * (N + 1) + j); let d = 0; for (let c = 0; c < 3; c++) { const v = (s.at[e + c] - was[e + c]) * 60; d += (v - v0[e + c]) ** 2; v0[e + c] = v; } a += Math.sqrt(d); n++; }
  was = s.at.slice(); row.push([t + 1 / 60, a / n]);
}
const live = row.filter((r) => r[0] > 0.3), out = []; for (let i = 6; i < live.length - 6; i++) { const m = Math.max(...live.slice(i - 6, i + 7).map((r) => r[1])); if (live[i][1] === m) out.push(live[i]); }
const top = Math.max(...out.map((r) => r[1])), mid = out.map((r) => r[1]).sort((a, b) => a - b)[Math.floor(out.length * 0.45)]; console.log(JSON.stringify(out.filter((r) => r[1] >= mid).map((r) => [Number(r[0].toFixed(3)), Number((r[1] / top).toFixed(2))])));
