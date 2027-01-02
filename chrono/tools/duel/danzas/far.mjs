/* Danzas as he is drawn farther than a dozen metres off: the same points, fewer triangles, laid in danzas.bin after the whole ones. meshoptimizer
   (MIT) is taken from a folder outside the project, as in tools/duel/ride.mjs; run after man.py, from a copy laid beside it:
     cd <folder with node_modules/meshoptimizer> && node far.mjs <folder with danzas.bin and danzas.json> */
import fs from 'fs'; import zlib from 'zlib'; import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready; const D = process.argv[2], J = JSON.parse(fs.readFileSync(`${D}/danzas.json`)), B = zlib.gunzipSync(fs.readFileSync(`${D}/danzas.bin`)), ab = B.buffer.slice(B.byteOffset, B.byteOffset + B.length);
if (J.parts[0].far) throw new Error('already done: run man.py first');
const out = [B]; let at = B.length, full = 0, few = 0; const put = (b) => { const o = at, pad = (4 - b.length % 4) % 4; out.push(b, Buffer.alloc(pad)); at += b.length + pad; return o; };
for (const p of J.parts) {
  const q = new Uint16Array(ab, p.position, p.n * 4), pos = new Float32Array(p.n * 3), ix = Uint32Array.from(new Uint16Array(ab, p.index, p.count)); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.min[k] + q[i * 4 + k] / 65535 * p.size[k];
  const share = { eye: 0, button: .3, piping: .12, skin: .16, peak: .25, band: .2, crown: .15 }[p.stuff] ?? .15, [g] = share ? S.simplify(ix, pos, 3, Math.floor(ix.length / 3 * share) * 3, .03, ['ErrorAbsolute', 'Prune']) : [new Uint32Array(0)];
  const both = new Uint16Array(p.count + g.length); both.set(ix); both.set(g, p.count); B.fill(0, p.index, p.index + p.count * 2); /* (the old place is left empty: it packs to nothing) */ p.index = put(Buffer.from(both.buffer)); p.far = g.length; full += p.count / 3; few += g.length / 3;
}
fs.writeFileSync(`${D}/danzas.json`, JSON.stringify(J)); const z = zlib.gzipSync(Buffer.concat(out), { level: 9 }); fs.writeFileSync(`${D}/danzas.bin`, z); console.log('near', full, 'far', few, 'bytes', z.length);
