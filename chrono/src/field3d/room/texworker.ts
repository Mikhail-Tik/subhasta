/* field3d/room/texworker.ts — paints a surface off the page's thread (textures.ts) and hands its buffers back without a copy. */
import { paintSurface } from './textures';
import type { Material } from '../../types/sandbox';

self.onmessage = (e: MessageEvent<{ kind: Material; size: number }>) => {
  const s = paintSurface(e.data.kind, e.data.size);
  if (!s) { self.postMessage({ kind: e.data.kind, size: e.data.size, none: true }); return; }
  (self as unknown as Worker).postMessage(s, [s.albedo.buffer, s.normal.buffer]);
};
