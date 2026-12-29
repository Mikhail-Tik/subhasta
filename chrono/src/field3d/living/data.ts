/* field3d/living/data.ts — H-52: the living body's two files, read once: the man with his clothes (tools/living/pack.mjs) and the
   movements of living people (tools/living/motion.mjs). */
import bodyUrl from './body.bin?url';
import motionUrl from './motion.bin?url';

type Span = [from: number, length: number];
interface PartHead { n: number; pos: Span; bone: Span; weight: Span; by: Span; scale: number[]; lods: Span[]; uv?: Span; face?: Span; weld?: Span }
interface BodyHead { bones: [string, string | null][]; joints: number[][]; shapes: string[]; hang: number[][]; jointsBy: number[][][]; parts: Record<string, PartHead> }
interface MotionHead { fps: number; bones: string[]; parents: (string | null)[]; clips: Record<string, { n: number; q: number; p: number; feet: number; from: string; what: string }> }
export interface Part { n: number; pos: Int16Array; bone: Uint8Array; weight: Uint8Array; by: Int8Array; scale: number[]; lods: (Uint16Array | Uint32Array)[]; uv?: Uint16Array; face?: Uint16Array; weld?: Uint16Array }
export interface Body { bones: [string, string | null][]; index: Record<string, number>; joints: number[][]; shapes: string[]; /** each bone's turn in the pose the clothes were hung in (body.mjs `stand`) */ hang: number[][]; jointsBy: number[][][]; parts: Record<string, Part> }
export interface Clip { n: number; q: Int16Array; p: Float32Array; feet: Float32Array }
export interface Motion { fps: number; bones: string[]; parents: number[]; clips: Record<string, Clip> }

function open<H>(b: ArrayBuffer): { head: H; at: number; b: ArrayBuffer } {
  const v = new DataView(b), n = v.getUint32(4, true);
  if (v.getUint32(0, true) !== 0x564c4731) throw new Error('living: not our file');
  return { head: JSON.parse(new TextDecoder().decode(new Uint8Array(b, 8, n))) as H, at: 8 + n, b };
}
export function readBody(file: ArrayBuffer): Body {
  const { head, at, b } = open<BodyHead>(file), parts: Record<string, Part> = {};
  for (const [k, p] of Object.entries(head.parts)) parts[k] = {
    n: p.n, pos: new Int16Array(b, at + p.pos[0], p.pos[1]), bone: new Uint8Array(b, at + p.bone[0], p.bone[1]), weight: new Uint8Array(b, at + p.weight[0], p.weight[1]), by: new Int8Array(b, at + p.by[0], p.by[1]), scale: p.scale,
    lods: p.lods.map((l) => (p.n > 65535 ? new Uint32Array(b, at + l[0], l[1]) : new Uint16Array(b, at + l[0], l[1]))),
    ...(p.uv ? { uv: new Uint16Array(b, at + p.uv[0], p.uv[1]) } : {}), ...(p.face ? { face: new Uint16Array(b, at + p.face[0], p.face[1]) } : {}), ...(p.weld ? { weld: new Uint16Array(b, at + p.weld[0], p.weld[1]) } : {}),
  };
  return { bones: head.bones, index: Object.fromEntries(head.bones.map((x, i) => [x[0], i])), joints: head.joints, shapes: head.shapes, hang: head.hang, jointsBy: head.jointsBy, parts };
}
export function readMotion(file: ArrayBuffer): Motion {
  const { head, at, b } = open<MotionHead>(file), N = head.bones.length;
  return { fps: head.fps, bones: head.bones, parents: head.parents.map((p) => (p === null ? -1 : head.bones.indexOf(p))), clips: Object.fromEntries(Object.entries(head.clips).map(([k, c]) => [k, { n: c.n, q: new Int16Array(b, at + c.q, c.n * N * 4), p: new Float32Array(b, at + c.p, c.n * 3), feet: new Float32Array(b, at + c.feet, c.n * 8) }])) };
}
let all: Promise<{ body: Body; motion: Motion }> | null = null;
export const loadLiving = (): Promise<{ body: Body; motion: Motion }> => (all ??= Promise.all([bodyUrl, motionUrl].map(async (u) => (await fetch(u)).arrayBuffer())).then(([a, b]) => ({ body: readBody(a!), motion: readMotion(b!) })));
