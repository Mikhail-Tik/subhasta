/* tools/living/crush.mjs — H-53: one small file for one scene: only the parts, the faces and the movements it uses, out of body.bin,
   dress1837.bin (tools/living/pack.mjs) and motion.bin. Numbers that lie beside each other differ little: each column is written as
   differences, high and low bytes apart, and then packed (deflate); data.ts `unpack` lays them back exactly as they were.
     node tools/living/crush.mjs <folder with dress1837.bin> <out name> <part,…> <face,…|-> <clip,…|-> */
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
const src = new URL('../../src/field3d/living/', import.meta.url), [folder, name, wantP, wantF, wantC] = process.argv.slice(2), list = (s) => (!s || s === '-' ? [] : s.split(','));
const open = (p) => { const b = readFileSync(p), n = b.readUInt32LE(4); return { head: JSON.parse(b.subarray(8, 8 + n)), data: b.subarray(8 + n) }; };
const body = open(new URL('body.bin', src)), dress = open(join(folder, 'dress1837.bin')), motion = open(new URL('motion.bin', src));
/* [bytes a number, numbers a row, differences?] by the kind of column */
const KIND = { pos: [2, 3, 1], bone: [1, 4, 0], weight: [1, 4, 1], by: [1, 3, 1], lods: [2, 3, 1], uv: [2, 2, 1], face: [2, 1, 1], weld: [2, 1, 1], mark: [1, 1, 0], q: [2, 4, 1], f: [4, 1, 0] };
const chunks = [], plan = []; let at = 0;
const put = (bytes, kind) => { const from = at; plan.push([from, bytes.length, ...KIND[kind]]); chunks.push(squeeze(bytes, ...KIND[kind])); at += bytes.length + ((4 - (bytes.length % 4)) % 4); return from; };
function squeeze(b, size, row, diff) {
  const n = b.length / size, rows = n / row, out = Buffer.alloc(b.length); let o = 0;
  for (let c = 0; c < row; c++) { let was = 0; for (let r = 0; r < rows; r++, o++) { const i = (r * row + c) * size; if (size === 4) { for (let k = 0; k < 4; k++) out[k * n + o] = b[i + k]; continue; } const v = size === 2 ? b.readUInt16LE(i) : b[i], d = diff ? (v - was) & (size === 2 ? 0xffff : 0xff) : v; was = v; if (size === 2) { out[o] = d & 255; out[n + o] = d >> 8; } else out[o] = d; } }
  return out;
}
const { parts: _p, faces: _f, ...bones } = body.head, head = { ...bones, about: 'tools/living/crush.mjs; MakeHuman, CC0 1.0; CMU mocap', parts: {}, faces: {}, motion: null };
for (const p of list(wantP)) {
  const from = dress.head.parts[p] ? dress : body, h = from.head.parts[p], big = h.n > 65535, take = (k, sp, size) => [put(from.data.subarray(sp[0], sp[0] + sp[1] * size), k), sp[1]]; if (big) throw new Error('32-bit nets are not packed here');
  head.parts[p] = { ...h, pos: take('pos', h.pos, 2), bone: take('bone', h.bone, 1), weight: take('weight', h.weight, 1), by: take('by', h.by, 1), lods: h.lods.map((l) => take('lods', l, 2)), ...Object.fromEntries(['uv', 'face', 'weld'].filter((k) => h[k]).map((k) => [k, take(k, h[k], 2)])), ...(h.mark ? { mark: take('mark', h.mark, 1) } : {}) };
}
for (const f of list(wantF)) { const h = dress.head.faces[f]; head.faces[f] = { ...h, by: [put(dress.data.subarray(h.by[0], h.by[0] + h.by[1]), 'by'), h.by[1]] }; }
if (list(wantC).length) { const m = motion.head, N = m.bones.length; KIND.q[1] = N * 4; head.motion = { ...m, clips: Object.fromEntries(list(wantC).map((c) => { const h = m.clips[c]; return [c, { ...h, q: put(motion.data.subarray(h.q, h.q + h.n * N * 8), 'q'), p: put(motion.data.subarray(h.p, h.p + h.n * 12), 'f'), feet: put(motion.data.subarray(h.feet, h.feet + h.n * 32), 'f') }]; })) }; }
const text = Buffer.from(JSON.stringify({ size: at, plan, head })), n = Buffer.alloc(4); n.writeUInt32LE(text.length); const zip = gzipSync(Buffer.concat([n, text, ...chunks]), { level: 9 }), mark = Buffer.alloc(8); mark.writeUInt32LE(0x5a564c47, 0); mark.writeUInt32LE(zip.length, 4);
writeFileSync(new URL(name, src), Buffer.concat([mark, zip])); console.log(name, (zip.length / 1024).toFixed(0), 'KB, was', (at / 1024).toFixed(0));
