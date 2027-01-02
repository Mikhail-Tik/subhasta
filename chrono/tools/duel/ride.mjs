/* tools/duel/ride.mjs — DP-4: the street of the duel made lighter for one who rides through it: fewer triangles, cut in pieces that can be left
   out when they are not looked at. meshoptimizer (MIT) is taken from a folder outside the project, it is no dependency of ours:
     cd <folder with node_modules/meshoptimizer> && node <repo>/chrono/tools/duel/ride.mjs <repo>  (copy the script there: imports are looked for beside it) */
import fs from 'fs'; import zlib from 'zlib'; import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready; const R = process.argv[2], D = R + '/chrono/src/duel/street/', O = R + '/chrono/src/duel/sleigh/';
const J = JSON.parse(fs.readFileSync(D + 'street.json')), B = zlib.gunzipSync(fs.readFileSync(D + 'street.bin')), ab = B.buffer.slice(B.byteOffset, B.byteOffset + B.length);
// share of triangles kept, greatest error, metres (or in what a point's colour and light are worth of it), size of a piece in metres (0: whole)
const WAY = { bridge: [.25, .012, 16], glass: [1, 0, 0], town: [.090, .12, 60], driver: [0, 0, 0], land: [.18, .03, 40], ground: [.22, .012, 12], horse: [.17, .008, 0], quay: [.2, .02, 60], pushkin: [.15, .012, 0], sleigh: [.7, .004, 0], trees: [.20, .06, 40], me: [0, 0, 0] };
const out = [], parts = []; let at = 0; const put = (b) => { const o = at; out.push(b); at += b.length; const p = (4 - at % 4) % 4; if (p) { out.push(Buffer.alloc(p)); at += p; } return o; };
let tris = 0;
for (const p of J.parts) {
  const [share, err, cell] = WAY[p.name] ?? (p.name === 'go-cab' ? [.16, .012, 0] : p.name.startsWith('go-') && p.count > 12000 ? [.45, .008, 0] : [1, 0, 0]); if (!share) continue;
  const q = new Uint16Array(ab, p.position, p.n * 4), f = new Uint8Array(ab, p.normal, p.n * 4), c = new Uint8Array(ab, p.colour, p.n * 4), l = new Uint8Array(ab, p.light, p.n * 4), ix = Uint32Array.from(p.wide ? new Uint32Array(ab, p.index, p.count) : new Uint16Array(ab, p.index, p.count));
  const pos = new Float32Array(p.n * 3), at2 = new Float32Array(p.n * 9), fs8 = new Int8Array(ab, p.normal, p.n * 4); for (let i = 0; i < p.n; i++) { for (let k = 0; k < 3; k++) { pos[i * 3 + k] = p.min[k] + q[i * 4 + k] / 65535 * p.size[k]; at2[i * 9 + k] = fs8[i * 4 + k] / 127; at2[i * 9 + 3 + k] = c[i * 4 + k] / 255; at2[i * 9 + 6 + k] = l[i * 4 + k] / 255; } }
  if (p.name === 'driver') for (let i = 0; i < p.n; i++) { /* the collar is turned up over his nape, and there is hair under the hat */
    const [r, gg, b] = [c[i * 4], c[i * 4 + 1], c[i * 4 + 2]], y = pos[i * 3 + 1], x = pos[i * 3], z = pos[i * 3 + 2];
    if (r > 98 && r < 146 && gg > 62 && b > 45 && b < 108 && y > .98 && y < 1.215 && Math.hypot(x - 1.70, z - 7.49) > .085) { const up = Math.max(0, y - 1.05), k = 1 + .06 * Math.min(1, up / .1); pos[i * 3 + 1] = 1.05 + up * 2.05; pos[i * 3] = 1.70 + (x - 1.70) * k; pos[i * 3 + 2] = 7.49 + (z - 7.49) * k; }
    else if (r > 135 && y > 1.14 && z > 7.455) { c[i * 4] = 62; c[i * 4 + 1] = 46; c[i * 4 + 2] = 34; } }
  let keepT = ix;
  if (p.name === 'pushkin') { /* he sees himself, not his face: whatever is above the breast goes */ const a = []; for (let i = 0; i < ix.length; i += 3) { const v = [ix[i], ix[i + 1], ix[i + 2]]; if (v.some((x) => q[x * 4 + 3] === 15 || pos[x * 3 + 1] > 1.235)) continue; a.push(...v); } keepT = Uint32Array.from(a); }
  if (p.name === 'horse') { /* the reins end in the hands of the new driver */ const a = []; for (let i = 0; i < ix.length; i += 3) if (![0, 1, 2].some((k) => pos[ix[i + k] * 3 + 2] > 7.04)) a.push(ix[i], ix[i + 1], ix[i + 2]); keepT = Uint32Array.from(a); }
  /* near by the rings and the leaves of the rail came out as nuts and splinters: along the way he rides they are left as they were made */
  const whole = new Map(); if (p.name === 'bridge') {
    const up = new Int32Array(p.n).map((_, i) => i), find = (a) => { while (up[a] !== a) a = up[a] = up[up[a]]; return a; }, spot = new Map(); for (let i = 0; i < p.n; i++) { const s = [0, 1, 2].map((k) => Math.round(pos[i * 3 + k] * 2000)).join(); const o = spot.get(s); if (o === undefined) spot.set(s, i); else up[find(i)] = find(o); }
    for (let i = 0; i < ix.length; i += 3) { up[find(ix[i + 1])] = find(ix[i]); up[find(ix[i + 2])] = find(ix[i]); }
    const box = new Map(); for (let i = 0; i < p.n; i++) { const a = find(i); let b = box.get(a); if (!b) box.set(a, b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]); for (let k = 0; k < 3; k++) { b[k] = Math.min(b[k], pos[i * 3 + k]); b[k + 3] = Math.max(b[k + 3], pos[i * 3 + k]); } }
    const fine = (a) => { const b = box.get(a), [x, y, z] = [0, 1, 2].map((k) => b[k + 3] - b[k]); return b[0] > 3 && b[2] > -15 && b[2] < 3 && x < .05 && ((Math.abs(y - .17) < .03 && Math.abs(z - .175) < .03) || (Math.abs(y - .72) < .04 && Math.abs(z - .38) < .05)); };
    const rest = []; for (let i = 0; i < keepT.length; i += 3) { const a = find(keepT[i]); if (fine(a)) { const c = keepT[i] * 3, k = Math.floor(pos[c] / (16 * 9)) + '_' + Math.floor(pos[c + 2] / 16); (whole.get(k) ?? whole.set(k, []).get(k)).push(keepT[i], keepT[i + 1], keepT[i + 2]); } else rest.push(keepT[i], keepT[i + 1], keepT[i + 2]); } keepT = Uint32Array.from(rest); console.log('left whole on the bridge', [...whole.values()].reduce((s, v) => s + v.length / 3, 0));
  }
  // pieces
  const cells = new Map(); if (cell) for (let i = 0; i < keepT.length; i += 3) { const a = keepT[i] * 3, k = Math.floor(pos[a] / (cell * (p.name === 'ground' || p.name === 'bridge' ? 9 : 1.5))) + '_' + Math.floor(pos[a + 2] / cell); let g = cells.get(k); if (!g) cells.set(k, g = []); g.push(keepT[i], keepT[i + 1], keepT[i + 2]); } else cells.set('', [...keepT]);
  let n0 = 0;
  for (const [name, g0] of cells) {
    let g = Uint32Array.from(g0);
    if (share < 1 && g.length > 600) { const mid = g[0] * 3, z = pos[mid + 2]; let s = share, e = err; if (p.name === 'land' || p.name === 'trees' || p.name === 'town') { const far = Math.max(0, -z - 60, z - 60); s *= far > 200 ? .25 : far > 60 ? .5 : 1; e *= far > 200 ? 4 : far > 60 ? 2 : 1; }
      const [r] = S.simplifyWithAttributes(g, pos, 3, at2, 9, [.03, .03, .03, .10, .10, .10, .10, .10, .10].map((w) => w * (p.name === 'town' || p.name === 'land' ? .6 : 1)), null, Math.floor(g.length / 3 * s) * 3, p.name === 'pushkin' || p.name === 'horse' ? 1 : e, [...(cell && p.name !== 'trees' && p.name !== 'town' ? ['LockBorder'] : []), 'ErrorAbsolute', ...(p.name === 'trees' || p.name === 'town' ? ['Prune'] : [])]); g = r; }
    if (whole.has(name)) g = Uint32Array.from([...g, ...whole.get(name)]);
    const map = new Map(), old = []; const ni = new Uint32Array(g.length); for (let i = 0; i < g.length; i++) { let k = map.get(g[i]); if (k === undefined) { map.set(g[i], k = old.length); old.push(g[i]); } ni[i] = k; }
    const n = old.length, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const v of old) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], pos[v * 3 + k]); hi[k] = Math.max(hi[k], pos[v * 3 + k]); }
    const size = lo.map((a, k) => Math.max(hi[k] - a, 1e-4)), Q = new Uint16Array(n * 4), pick = (src) => { const o = new Uint8Array(n * 4); old.forEach((v, i) => { for (let k = 0; k < 4; k++) o[i * 4 + k] = src[v * 4 + k]; }); return Buffer.from(o.buffer); };
    old.forEach((v, i) => { for (let k = 0; k < 3; k++) Q[i * 4 + k] = Math.round((pos[v * 3 + k] - lo[k]) / size[k] * 65535); Q[i * 4 + 3] = q[v * 4 + 3]; });
    const wide = n > 65535, I = wide ? ni : Uint16Array.from(ni); parts.push({ name: p.name, n, min: lo.map((x) => +x.toFixed(5)), size: size.map((x) => +x.toFixed(5)), position: put(Buffer.from(Q.buffer)), normal: put(pick(f)), colour: put(pick(c)), light: put(pick(l)), index: put(Buffer.from(I.buffer)), wide, count: g.length }); n0 += g.length / 3;
  }
  tris += n0; console.log(p.name.padEnd(14), (p.count / 3 | 0), '->', n0 | 0, 'pieces', cells.size);
}
const z = zlib.gzipSync(Buffer.concat(out), { level: 9 }); fs.writeFileSync(O + 'way.bin', z); fs.writeFileSync(O + 'way.json', JSON.stringify({ ...J, parts })); console.log('all', tris | 0, 'MB', (z.length / 1e6).toFixed(1), 'parts', parts.length);
