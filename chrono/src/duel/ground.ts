import * as T from 'three';
import type { Files } from './load';

/* The snow under everyone. Two states were reckoned in Blender: as they found it, and with the way trodden (tools/duel/ground.py). Between them
   lies what feet have done so far: this file keeps it as a small picture of the field, and answers how high the snow stands anywhere. */
export const FIELD = { x0: -5, z0: -16.4, dx: .025, nx: 512, nz: 800 } as const;            // 12.8 × 20 m
/** the way from the viewer's end to the far one: its first point, its direction, the direction to the right of it (page axes) */
export const WAY = { x: .62, z: .35, dx: -.15911, dz: -.98726, nx: .98726, nz: -.15911, long: 14.079 } as const;
const DEEP = .5, RIM = .1;                                             // how a depth lies in a byte: (d + .05) / .5
const clamp = (x: number): number => Math.min(1, Math.max(0, x));
const sm = (a: number, b: number, x: number): number => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export const along = (x: number, z: number): [number, number] => { const px = x - WAY.x, pz = z - WAY.z; return [px * WAY.dx + pz * WAY.dz, px * WAY.nx + pz * WAY.nz]; };
export const onWay = (s: number, l: number): [number, number] => [WAY.x + WAY.dx * s + WAY.nx * l, WAY.z + WAY.dz * s + WAY.nz * l];

export class Ground {
  /** r: how far the way is made here; g: how deep a foot has gone; b: fresh broken snow */
  readonly trace: T.DataTexture;
  private readonly d: Uint8Array;
  private stale = false;
  /** 0 before his coat lies in the snow, 1 after */
  laid = 0;
  constructor(private readonly f: Files) {
    this.d = new Uint8Array(FIELD.nx * FIELD.nz * 4);
    this.trace = new T.DataTexture(this.d, FIELD.nx, FIELD.nz, T.RGBAFormat, T.UnsignedByteType);
    this.trace.magFilter = this.trace.minFilter = T.LinearFilter; this.trace.generateMipmaps = false;
    this.clean(false);
  }
  /** made: the way as it lies when all is done */
  clean(made: boolean): void { for (let i = 0; i < this.d.length; i += 4) { this.d[i] = made ? 255 : 0; this.d[i + 1] = Math.round(RIM * 255); this.d[i + 2] = 0; this.d[i + 3] = 255; } this.stale = true; this.send(); }
  /** once a frame at most */
  send(): void { if (this.stale) { this.trace.needsUpdate = true; this.stale = false; } }

  /** where a place lies in the web: thread and share of the way to the next one */
  cell(x: number, z: number): [number, number, number, number] {
    const at = (l: Float32Array, v: number): [number, number] => { let a = 0, b = l.length - 1; const up = l[b]! > l[0]!; while (b - a > 1) { const c = (a + b) >> 1; if ((l[c]! < v) === up) a = c; else b = c; } return [a, clamp((v - l[a]!) / (l[a + 1]! - l[a]!))]; };
    return [...at(this.f.snow.x, x), ...at(this.f.snow.z, z)];
  }
  /** the snow as they found it and as it is when the way is made */
  base(x: number, z: number): [number, number] {
    const [i, a, j, b] = this.cell(x, z), n = this.f.snow.x.length, k = j * n + i, get = (h: Float32Array): number => (h[k]! * (1 - a) + h[k + 1]! * a) * (1 - b) + (h[k + n]! * (1 - a) + h[k + n + 1]! * a) * b, way = get(this.f.snow.way);
    return [get(this.f.snow.bare), this.laid > 0 ? way + (get(this.f.snow.laid) - way) * this.laid : way];
  }
  /** where the light of a place lies in the pictures */
  lit(x: number, z: number): [number, number] { const [i, a, j, b] = this.cell(x, z), g = this.f.place.ground; return [g.u[0]! + (i + a) * g.u[1]!, g.v[0]! + (j + b) * g.v[1]!]; }

  private read(x: number, z: number, c: 0 | 1): number {
    const u = (x - FIELD.x0) / FIELD.dx - .5, v = (z - FIELD.z0) / FIELD.dx - .5, i = Math.floor(u), j = Math.floor(v);
    if (i < 0 || j < 0 || i >= FIELD.nx - 1 || j >= FIELD.nz - 1) return c ? RIM : 0;
    const a = u - i, b = v - j, k = (j * FIELD.nx + i) * 4 + c, w = FIELD.nx * 4, d = this.d;
    return ((d[k]! * (1 - a) + d[k + 4]! * a) * (1 - b) + (d[k + w]! * (1 - a) + d[k + w + 4]! * a) * b) / 255;
  }
  /** how far the way is made at a place, 0…1 */
  made(x: number, z: number): number { return this.read(x, z, 0); }
  height(x: number, z: number): number {
    const [a, b] = this.base(x, z), t = this.made(x, z);
    return a + (b - a) * t - (this.read(x, z, 1) - RIM) * DEEP * (1 - t * .85);
  }
  /** where a sole comes to rest here, and how deep it had to go: on whole snow to the shin and more, in the way a finger's breadth */
  bed(x: number, z: number, yaw: number): { y: number; deep: number } {
    let h = 0, top = -9; const fx = Math.sin(yaw), fz = Math.cos(yaw);
    for (const [a, b] of [[0, 0], [.10, 0], [-.07, 0], [.03, .045], [.03, -.045]] as const) { const y = this.height(x + fx * a + fz * b, z + fz * a - fx * b); h += y / 5; top = Math.max(top, y); }
    const [s, l] = along(x, z), floor = Math.abs(l) < .33 && s > 0 && s < WAY.long ? this.made(x, z) : 0, [bare] = this.base(x, z), worn = clamp((bare - h) / .22);
    const deep = Math.max(.034, (.30 + .035 * Math.sin(x * 9.1) * Math.sin(z * 7.3)) * (1 - floor) * (1 - worn));
    return { y: h - deep, deep };
  }

  /** a sole comes down: whole snow keeps the hole it goes through; along the way every tread brings the way itself nearer */
  press(x: number, z: number, yaw: number, deep: number, tread = .35): void {
    const { x0, z0, dx, nx, nz } = FIELD, d = this.d, fx = Math.sin(yaw), fz = Math.cos(yaw), R = deep > .08 ? .52 : .24;
    const wob = Math.sin(x * 31 + z * 17);
    const each = (r: number, fn: (px: number, pz: number, k: number) => void): void => {
      for (let j = Math.max(0, Math.floor((z - r - z0) / dx)); j <= Math.min(nz - 1, (z + r - z0) / dx); j++) for (let i = Math.max(0, Math.floor((x - r - x0) / dx)); i <= Math.min(nx - 1, (x + r - x0) / dx); i++) fn(x0 + (i + .5) * dx, z0 + (j + .5) * dx, (j * nx + i) * 4);
    };
    each(R, (px, pz, k) => {
      const ex = px - x, ez = pz - z, u = (ex * fx + ez * fz) / .152, v = (ex * fz - ez * fx) / (.066 * (deep > .08 ? 1.35 : 1));
      const a = Math.atan2(v, u), jag = 1 + .10 * Math.sin(a * 3 + wob * 5) + .07 * Math.sin(a * 5 + wob * 9) + .02 * Math.sin(a * 11 + wob * 4) + .06 * Math.sin(px * 83 + wob) * Math.sin(pz * 71);
      const r = Math.pow(Math.pow(Math.abs(u < 0 ? u * .82 : u), 2.6) + Math.pow(Math.abs(v), 2.4), 1 / 2.5) * jag;
      const old = d[k + 1]! / 255 - RIM, cut = deep * sm(deep > .08 ? 1.70 : 1.4, deep > .08 ? .78 : .7, r) / DEEP, rim = deep > .08 ? .050 * Math.exp(-(((r - 1.95) / .34) ** 2)) * (1 + .5 * Math.sin(a * 4 + wob * 3)) / DEEP : .010 * Math.exp(-(((r - 1.45) / .22) ** 2)) / DEEP;
      const now = Math.max(old, cut) - rim * (old < .03 ? 1 : 0);
      d[k + 1] = Math.round(clamp(now + RIM) * 255); d[k + 2] = Math.max(d[k + 2]!, Math.round(255 * sm(2.6, .4, r)));
    });
    const [s, l] = along(x, z);
    if (tread > 0 && Math.abs(l) < .62 && s > -.4 && s < WAY.long + .3) each(1.35, (px, pz, k) => {
      const [q, w] = along(px, pz); if (Math.abs(w) > 1.25) return;
      const t = tread * Math.exp(-(((q - s) / .30) ** 2)) * sm(1.25, .8, Math.abs(w));
      d[k] = Math.min(255, d[k]! + Math.round(255 * t));
    });
    this.stale = true;
  }
  /** a stretch of the way made at once, as found or as left by others: from s0 to s1 */
  lay(s0: number, s1: number): void {
    const { x0, z0, dx, nx, nz } = FIELD;
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const [q, w] = along(x0 + (i + .5) * dx, z0 + (j + .5) * dx); if (Math.abs(w) > 1.3) continue; const t = sm(s0 - .35, s0 + .35, q) * sm(s1 + .35, s1 - .35, q), k = (j * nx + i) * 4; this.d[k] = Math.max(this.d[k]!, Math.round(255 * t)); }
    this.stale = true;
  }
}
