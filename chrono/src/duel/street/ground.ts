import type { Files } from './load';

/** how high the snow lies, out of the web itself, and where one may stand */
export function footing(f: Files): (x: number, z: number) => number {
  const S = .10, X0 = -9.3, Z0 = -45, NX = 200, NZ = 645, sum = new Float32Array(NX * NZ), n = new Uint16Array(NX * NZ);
  for (const p of f.parts) {
    if (p.name !== 'ground' && p.name !== 'land') continue;
    const a = p.geometry.getAttribute('position'), k = p.geometry.getAttribute('kind');
    for (let i = 0; i < a.count; i++) { if (k.getX(i) !== 0 || a.getY(i) < -.6) continue; const c = Math.floor((a.getX(i) - X0) / S), r = Math.floor((a.getZ(i) - Z0) / S); if (c < 0 || r < 0 || c >= NX || r >= NZ) continue; sum[r * NX + c]! += a.getY(i); n[r * NX + c]!++; }
  }
  const deck = (z: number): number => { const q = (-z - 21.5) / 21.5; return Math.abs(q) < 1 ? .62 * (1 - q * q) + .035 : .05; };
  const at = (c: number, r: number, z: number): number => { if (c < 0 || r < 0 || c >= NX || r >= NZ) return .05; const i = r * NX + c; return n[i] ? sum[i]! / n[i]! : deck(z); };
  return (x, z) => { const u = (x - X0) / S - .5, v = (z - Z0) / S - .5, c = Math.floor(u), r = Math.floor(v), s = u - c, t = v - r; return (at(c, r, z) * (1 - s) + at(c + 1, r, z) * s) * (1 - t) + (at(c, r + 1, z) * (1 - s) + at(c + 1, r + 1, z) * s) * t; };
}

const COLS = [-5.35, -3.96, 0, 3.96, 5.35] as const;
const ROUND: [number, number, number][] = [...[0, -43].flatMap((z) => COLS.flatMap((x): [number, number, number][] => { const s = z ? -1 : 1; return [[x, z, .48], [x, z + s * 1.0, .34], [x, z + s * 4.75, .42], [x - .36, z + s * 5.05, .38], [x + .36, z + s * 5.05, .38]]; })),
  [1.75, 8.5, .82], [1.72, 7.4, .72], [1.62, 6.2, .66], [1.55, 5.3, .66], [1.5, 4.4, .55], [1.45, 3.9, .5], [-8.6, 2.6, .36], [9.3, 2.2, .36]];
/** he goes round posts, the horse and the sleigh; chains, the rail and the quay hold him */
export function held(x: number, z: number, px: number, pz: number): [number, number] {
  for (const [a, b, r] of ROUND) { const dx = x - a, dz = z - b, d = Math.hypot(dx, dz) || 1e-3; if (d < r) { x = a + dx / d * r; z = b + dz / d * r; } }
  const wall = (at: number, r: number): void => { if (Math.abs(x - at) < r) x = at + (px >= at ? r : -r); };
  if (Math.abs(px) > 5.0 && Math.abs(x) > 5.0 && pz > -.35) z = Math.max(z, .25);
  if (Math.abs(px) > 5.0 && Math.abs(x) > 5.0 && pz < -42.5) z = Math.min(z, -43.25);
  if (z < -.3 && z > -42.7) { for (const c of COLS) wall(c, .32); if (Math.abs(x) > 5.03) x = Math.sign(x) * 5.03; }
  return [Math.max(-8.7, Math.min(9.6, x)), Math.max(-55.5, Math.min(18.4, z))];
}
