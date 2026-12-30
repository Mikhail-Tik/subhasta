import * as T from 'three';

/** Tileable nap. R holds the clouds of dye, G the combed thread and BA its slope.
 * Generated once, with mipmaps so fine hairs disappear gradually into the distance. */
export function feltTexture(): T.DataTexture {
  const n = 256, count = n * n, rgba = new Uint8Array(count * 4), height = new Float32Array(count);
  let seed = 1834;
  const rand = (): number => (seed = seed * 16807 % 2147483647) / 2147483647;
  const field = Float32Array.from({ length: count }, rand);
  function sample(x: number, y: number, period: number): number {
    const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
    const tx = u * u * (3 - 2 * u), ty = v * v * (3 - 2 * v);
    const at = (r: number, s: number): number => field[(s & (period - 1)) * n + (r & (period - 1))]!;
    return ((1 - tx) * at(i, j) + tx * at(i + 1, j)) * (1 - ty) + ((1 - tx) * at(i, j + 1) + tx * at(i + 1, j + 1)) * ty;
  }
  const index = (x: number, y: number): number => (y & 255) * n + (x & 255);
  for (let i = 0; i < count; i++) {
    const x = (i % n) / n, y = Math.floor(i / n) / n;
    const a = .52 * sample(x * 8, y * 8, 8) + .27 * sample(x * 16, y * 16, 16) +
      .14 * sample(x * 32, y * 32, 32) + .07 * sample(x * 64, y * 64, 64);
    rgba[i * 4] = Math.round(255 * a);
    height[i] = .20 + a * .45 + rand() * .13;
  }
  for (let i = 0; i < count / 4; i++) {
    const x = rand() * n, y = rand() * n, theta = rgba[index(x, y) * 4]! * .019 + rand() * 1.4;
    const dx = Math.cos(theta), dy = Math.sin(theta), k = (rand() - .5) * .45;
    for (let j = 0; j < 8; j++) {
      const p = index(Math.round(x + j * dx), Math.round(y + j * dy));
      height[p] = T.MathUtils.clamp(height[p]! + k * (1 - .08 * j), 0, 1);
    }
  }
  for (let i = 0; i < count; i++) {
    const h = height[i]!, x = i % n, y = Math.floor(i / n);
    rgba[i * 4 + 1] = Math.round(h * 255);
    rgba[i * 4 + 2] = Math.round(127.5 + 127.5 * (h - height[index(x + 1, y)]!));
    rgba[i * 4 + 3] = Math.round(127.5 + 127.5 * (h - height[index(x, y + 1)]!));
  }
  const map = new T.DataTexture(rgba, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = map.needsUpdate = true;
  return map;
}
