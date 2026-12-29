/* field3d/living/data.ts — H-52: the living body's two files, read once: the man with his clothes (tools/living/pack.mjs) and the
   movements of living people (tools/living/motion.mjs). */
import bodyUrl from './body.bin?url';
import motionUrl from './motion.bin?url';

type Span = [from: number, length: number];
interface PartHead { n: number; pos: Span; bone: Span; weight: Span; by: Span; scale: number[]; lods: Span[]; uv?: Span; face?: Span; weld?: Span; mark?: Span }
interface BodyHead { bones: [string, string | null][]; joints: number[][]; shapes: string[]; hang: number[][]; jointsBy: number[][][]; parts: Record<string, PartHead>; faces?: Record<string, { by: Span; scale: number; eyes: Eye[] }> }
interface MotionHead { fps: number; bones: string[]; parents: (string | null)[]; clips: Record<string, { n: number; q: number; p: number; feet: number; from: string; what: string }> }
export interface Part { n: number; pos: Int16Array; bone: Uint8Array; weight: Uint8Array; by: Int8Array; scale: number[]; lods: (Uint16Array | Uint32Array)[]; uv?: Uint16Array; face?: Uint16Array; weld?: Uint16Array; /** which points are the collar */ mark?: Uint8Array }
export interface Body { bones: [string, string | null][]; index: Record<string, number>; joints: number[][]; shapes: string[]; /** each bone's turn in the pose the clothes were hung in (body.mjs `stand`) */ hang: number[][]; jointsBy: number[][][]; parts: Record<string, Part>; faces: Record<string, OwnFace> }
export interface Eye { at: V3; r: number }
type V3 = [number, number, number];
/** a face of its own for the same skin: where each of its points goes, and the eyes */
export interface OwnFace { by: Int8Array; scale: number; eyes: Eye[] }
export interface Clip { n: number; q: Int16Array; p: Float32Array; feet: Float32Array }
export interface Motion { fps: number; bones: string[]; parents: number[]; clips: Record<string, Clip> }

function open<H>(b: ArrayBuffer): { head: H; at: number; b: ArrayBuffer } {
  const v = new DataView(b), n = v.getUint32(4, true);
  if (v.getUint32(0, true) !== 0x564c4731) throw new Error('living: not our file');
  return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))) as H, at: 8 + n, b };
}
export function readBody(file: ArrayBuffer): Body {
  const { head, at, b } = open<BodyHead>(file); return bodyOf(head, at, b);
}
function bodyOf(head: BodyHead, at: number, b: ArrayBuffer): Body {
  const parts: Record<string, Part> = {};
  for (const [k, p] of Object.entries(head.parts)) parts[k] = {
    n: p.n, pos: new Int16Array(b, at + p.pos[0], p.pos[1]), bone: new Uint8Array(b, at + p.bone[0], p.bone[1]), weight: new Uint8Array(b, at + p.weight[0], p.weight[1]), by: new Int8Array(b, at + p.by[0], p.by[1]), scale: p.scale,
    lods: p.lods.map((l) => (p.n > 65535 ? new Uint32Array(b, at + l[0], l[1]) : new Uint16Array(b, at + l[0], l[1]))),
    ...(p.uv ? { uv: new Uint16Array(b, at + p.uv[0], p.uv[1]) } : {}), ...(p.face ? { face: new Uint16Array(b, at + p.face[0], p.face[1]) } : {}), ...(p.weld ? { weld: new Uint16Array(b, at + p.weld[0], p.weld[1]) } : {}), ...(p.mark ? { mark: new Uint8Array(b, at + p.mark[0], p.mark[1]) } : {}),
  };
  return { bones: head.bones, index: Object.fromEntries(head.bones.map((x, i) => [x[0], i])), joints: head.joints, shapes: head.shapes, hang: head.hang, jointsBy: head.jointsBy, parts, faces: Object.fromEntries(Object.entries(head.faces ?? {}).map(([k, f]) => [k, { by: new Int8Array(b, at + f.by[0], f.by[1]), scale: f.scale, eyes: f.eyes }])) };
}
export function readMotion(file: ArrayBuffer): Motion {
  const { head, at, b } = open<MotionHead>(file); return motionOf(head, at, b);
}
function motionOf(head: MotionHead, at: number, b: ArrayBuffer): Motion {
  const N = head.bones.length;
  return { fps: head.fps, bones: head.bones, parents: head.parents.map((p) => (p === null ? -1 : head.bones.indexOf(p))), clips: Object.fromEntries(Object.entries(head.clips).map(([k, c]) => [k, { n: c.n, q: new Int16Array(b, at + c.q, c.n * N * 4), p: new Float32Array(b, at + c.p, c.n * 3), feet: new Float32Array(b, at + c.feet, c.n * 8) }])) };
}
import duelUrl from './duel1837.bin?url';
import officerUrl from './officer1837.bin?url';
/** a file of tools/living/crush.mjs laid back as it was: every column's differences summed, its bytes put together */
export async function unpack(file: ArrayBuffer): Promise<{ body: Body; motion: Motion | null }> {
  if (new DataView(file).getUint32(0, true) !== 0x5a564c47) throw new Error('living: not a packed file');
  const all = new Uint8Array(await new Response(new Blob([new Uint8Array(file, 8)]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()), n = new DataView(all.buffer).getUint32(0, true), { size, plan, head } = JSON.parse(new TextDecoder().decode(all.subarray(4, 4 + n))) as { size: number; plan: [at: number, bytes: number, size: number, row: number, diff: 0 | 1][]; head: BodyHead & { motion: MotionHead | null } };
  const data = new ArrayBuffer(size), out = new Uint8Array(data); let o = 4 + n;
  for (const [at, bytes, w, row, diff] of plan) {
    const N = bytes / w, rows = N / row; let k = o;
    for (let c = 0; c < row; c++) { let was = 0; for (let r = 0; r < rows; r++, k++) { const i = at + (r * row + c) * w; if (w === 4) { for (let q = 0; q < 4; q++) out[i + q] = all[k + q * N]!; continue; } const d = w === 2 ? all[k]! | (all[k + N]! << 8) : all[k]!, v = diff ? (d + was) & (w === 2 ? 0xffff : 0xff) : d; was = v; out[i] = v & 255; if (w === 2) out[i + 1] = v >> 8; } }
    o += bytes;
  }
  return { body: bodyOf(head, 0, data), motion: head.motion && motionOf(head.motion, 0, data) };
}
const once = (url: string): (() => Promise<{ body: Body; motion: Motion | null }>) => { let p: ReturnType<typeof unpack> | null = null; return () => (p ??= fetch(url).then(async (r) => unpack(await r.arrayBuffer()))); };
const duel = once(duelUrl), officer = once(officerUrl);
/** the two men of the duel with all they need, in one file; `whole`: with the officer's coat of the third, who is not seen in the scene */
export const load1837 = async (whole = false): Promise<{ body: Body; motion: Motion }> => { const d = await duel(); return { body: whole ? wardrobe(d.body, (await officer()).body) : d.body, motion: d.motion! }; };
let all: Promise<{ body: Body; motion: Motion }> | null = null;
export const loadLiving = (): Promise<{ body: Body; motion: Motion }> => (all ??= Promise.all([bodyUrl, motionUrl].map(async (u) => (await fetch(u)).arrayBuffer())).then(([a, b]) => ({ body: readBody(a!), motion: readMotion(b!) })));
/** the same man with another wardrobe: its parts hang on the same bones */
export const wardrobe = (body: Body, more: Body): Body => ({ ...body, parts: { ...body.parts, ...more.parts }, faces: { ...body.faces, ...more.faces } });
