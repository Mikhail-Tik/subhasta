/* field3d/gridfile.ts — a grid of a measured ground, one file a field and a level (tools/gridfile.py writes it).

   The file is a PNG — every host serves one — but the page never draws it as a picture: it reads it here. 8-bit grey, its rows the
   layers' byte planes one under another (each as wide as its grid, the rest of the row zeros), the header in an iTXt chunk named
   «chronoglobe»: every layer's name, type, rows and columns, and the file's own lines. A 16-bit layer (heights) is the difference
   from its planar prediction (left + up − up-left), zig-zagged, low bytes and then high ones; a byte layer (cover, water, classes)
   is as it is. The browser inflates the rows itself (DecompressionStream): nothing to fetch, no library. Integers all the way:
   the values read are the values written, so the land — and every frame drawn on it — is the same. */

export interface GridLayer { name: string; type: 'u16' | 'u8'; rows: number; cols: number; code?: 'planar-zigzag' }
export interface GridFile {
  /** the header's own lines: what the grid is, where it stands, on what source */
  meta: Record<string, unknown>;
  layers: Map<string, { rows: number; cols: number; data: Uint16Array | Uint8Array }>;
}

const SIGNATURE = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const KEY = 'chronoglobe';

export const isGridFile = (buf: ArrayBuffer): boolean => {
  const b = new Uint8Array(buf, 0, Math.min(8, buf.byteLength));
  return b.length === 8 && SIGNATURE.every((x, i) => b[i] === x);
};

/** A 16-bit layer back from its zig-zagged planar differences (a Uint16Array keeps every value modulo 2¹⁶). */
function restore(canvas: Uint8Array, loAt: number, hiAt: number, width: number, rows: number, cols: number): Uint16Array {
  const v = new Uint16Array(rows * cols);
  for (let r = 0, i = 0; r < rows; r++) {
    const lo = loAt + r * width, hi = hiAt + r * width;
    for (let c = 0; c < cols; c++, i++) {
      const z = canvas[lo + c]! | (canvas[hi + c]! << 8), d = (z >>> 1) ^ -(z & 1);
      const p = r === 0 ? (c === 0 ? 0 : v[i - 1]!) : c === 0 ? v[i - cols]! : v[i - 1]! + v[i - cols]! - v[i - cols - 1]!;
      v[i] = d + p;
    }
  }
  return v;
}

export async function readGridFile(buf: ArrayBuffer): Promise<GridFile> {
  if (!isGridFile(buf)) throw new Error('not a grid file of this product (field3d/gridfile.ts)');
  const bytes: Uint8Array<ArrayBuffer> = new Uint8Array(buf), dv = new DataView(buf), latin = (a: number, b: number): string => String.fromCharCode(...bytes.subarray(a, b));
  let at = 8, width = 0, height = 0, head: ({ layers: GridLayer[] } & Record<string, unknown>) | null = null;
  const idat: Uint8Array<ArrayBuffer>[] = [];
  while (at + 8 <= bytes.length) {
    const n = dv.getUint32(at), kind = latin(at + 4, at + 8), body = bytes.subarray(at + 8, at + 8 + n);
    if (kind === 'IHDR') {
      width = dv.getUint32(at + 8); height = dv.getUint32(at + 12);
      if (body[8] !== 8 || body[9] !== 0 || body[12] !== 0) throw new Error('grid file: not an 8-bit grey PNG without interlace');
    } else if (kind === 'iTXt' && latin(at + 8, at + 8 + KEY.length + 1) === `${KEY}\0`) {
      head = JSON.parse(new TextDecoder().decode(body.subarray(KEY.length + 5))) as { layers: GridLayer[] } & Record<string, unknown>;
    } else if (kind === 'IDAT') idat.push(body);
    else if (kind === 'IEND') break;
    at += 12 + n;
  }
  if (!head || !width) throw new Error('grid file without its header');
  const rows = new Uint8Array(await new Response(new Blob(idat).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
  if (rows.length !== height * (width + 1)) throw new Error('grid file: the rows do not match the picture');
  /* the rows without their filter bytes (none was used: each must be 0) */
  const canvas = new Uint8Array(height * width);
  for (let r = 0; r < height; r++) {
    if (rows[r * (width + 1)] !== 0) throw new Error('grid file: a row with a filter');
    canvas.set(rows.subarray(r * (width + 1) + 1, (r + 1) * (width + 1)), r * width);
  }
  const layers: GridFile['layers'] = new Map();
  let row = 0;
  for (const l of head.layers) {
    if (l.type === 'u16') {
      layers.set(l.name, { rows: l.rows, cols: l.cols, data: restore(canvas, row * width, (row + l.rows) * width, width, l.rows, l.cols) });
      row += 2 * l.rows;
    } else {
      const data = new Uint8Array(l.rows * l.cols);
      for (let r = 0; r < l.rows; r++) data.set(canvas.subarray((row + r) * width, (row + r) * width + l.cols), r * l.cols);
      layers.set(l.name, { rows: l.rows, cols: l.cols, data });
      row += l.rows;
    }
  }
  const { layers: _, ...meta } = head;
  void _;
  return { meta, layers };
}
