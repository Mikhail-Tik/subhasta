/* lesson/pack.ts — a route in a link: the whole route packed into the address after «#lesson-», so a teacher passes it on with no
   server (a messenger, a letter, the school's page). The fragment is only lower-case letters, digits and hyphens: the only kind an
   artifact's link keeps whole (core/address.ts), and one that a messenger does not break.

     #lesson-<id>        a route that comes with the page (lesson/routes/), by its id
     #lesson-x-z<code>   a route packed: its JSON, deflated, in base32 (a–z, 2–7)
     #lesson-x-r<code>   the same not deflated, from a browser without a compressor (Safari before 16.4): longer, read everywhere

   The packed text is read by `readRoute` like a file, so a link cut in a messenger opens what is left of it or says why not. */
import type { LessonRoute } from './route';

export const LESSON_HASH = '#lesson-';
const ALPHABET = 'abcdefghijklmnopqrstuvwxyz234567';
/** Past this a link is too long to pass on comfortably: the builder offers the file. */
export const LINK_MAX = 12000;

export function toBase32(bytes: Uint8Array): string {
  let out = '', buf = 0, bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b; bits += 8;
    while (bits >= 5) { out += ALPHABET[(buf >>> (bits - 5)) & 31]; bits -= 5; }
    buf &= (1 << bits) - 1;
  }
  if (bits > 0) out += ALPHABET[(buf << (5 - bits)) & 31];
  return out;
}
export function fromBase32(s: string): Uint8Array {
  const out: number[] = [];
  let buf = 0, bits = 0;
  for (const ch of s) {
    const v = ALPHABET.indexOf(ch);
    if (v < 0) throw new Error('not base32');
    buf = (buf << 5) | v; bits += 5;
    if (bits >= 8) { out.push((buf >>> (bits - 8)) & 255); bits -= 8; buf &= (1 << bits) - 1; }
  }
  return new Uint8Array(out);
}

const hasStreams = (): boolean => typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';
async function through(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Response(new Blob([bytes as BlobPart]).stream().pipeThrough(stream));
  return new Uint8Array(await out.arrayBuffer());
}

/** The route's code for a link (without «#lesson-x-»): its JSON deflated where the browser can, in base32. */
export async function packRoute(route: LessonRoute): Promise<string> {
  const json = new TextEncoder().encode(JSON.stringify(route));
  if (hasStreams()) {
    try { return 'z' + toBase32(await through(json, new CompressionStream('deflate-raw'))); } catch { /* fall through to the long form */ }
  }
  return 'r' + toBase32(json);
}
/** The JSON value a code carries (to be read by `readRoute`); throws when the code is cut or is not a route's. */
export async function unpackRoute(code: string): Promise<unknown> {
  const kind = code[0], body = fromBase32(code.slice(1));
  let bytes: Uint8Array;
  if (kind === 'r') bytes = body;
  else if (kind === 'z') {
    if (!hasStreams()) throw new Error('no decompressor');
    bytes = await through(body, new DecompressionStream('deflate-raw'));
  } else throw new Error('unknown code');
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) as unknown;
}

export type LessonAddress = { id: string } | { code: string };
/** What a link after «#» asks for, if it is a lesson's: a route of the page by its id, or a packed one. */
export function readLessonAddress(hash: string): LessonAddress | null {
  const packed = /^#lesson-x-([zr][a-z2-7]+)$/.exec(hash);
  if (packed) return { code: packed[1]! };
  const own = /^#lesson-([a-z0-9][a-z0-9-]*)$/.exec(hash);
  return own && !own[1]!.startsWith('x-') ? { id: own[1]! } : null;
}
export const ownAddress = (id: string): string => LESSON_HASH + id;
export const packedAddress = (code: string): string => LESSON_HASH + 'x-' + code;
