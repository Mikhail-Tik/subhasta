/* field3d/room/tailor.ts — how the clothes of the people of the 1:1 scenes are cut (BOARD H-1): the turned-down collar and the lapels over a
   shirt, the edge of a coat that laps over and its buttons, the slit of a peasant's shirt with its band, cuffs turned back, pocket flaps.
   The cut is each dress's own (types/sandbox.ts Dress, the table DRESSES of people.ts says what it stands for); what is drawn here is how
   such a garment is closed and hemmed, no more. Every form lies on the trunk or the skirt it is sewn to (figure.ts), in metres of a figure
   1.7 m tall. */
import * as THREE from 'three';
import type { Dress, Wears } from '../../types/sandbox';
import { limbOf, MAN, read, surface, WOMAN } from './figure';

type P2 = readonly [number, number];
/** the skirt a coat ends in: its waist and its hem, half the breadth at both, how deep it is to its breadth */
export interface Skirt { waist: number; hem: number; rTop: number; rBot: number; deep: number;
  /** open in front: what is under it shows there */
  open?: boolean }
export interface Cloth { g: THREE.BufferGeometry; color: number; on: 'trunk' | 'skirt' | 'left' | 'right'; metal?: boolean; fur?: boolean;
  /** how far it stands off the skirt it lies on (m) */
  off?: number }
const smooth = THREE.MathUtils.smoothstep, clamp = THREE.MathUtils.clamp;

/** where the front of the body stands at a point (x, y), `off` metres out: the trunk above the waist, the skirt below it */
function face(x: number, y: number, off: number, woman: boolean, sk: Skirt | null): number {
  if (sk && y < sk.waist) {
    const k = clamp((sk.waist - y) / (sk.waist - sk.hem), 0, 1), r = sk.rTop + (sk.rBot - sk.rTop) * k ** 0.85 + off, d = r * (0.6 + (sk.deep - 0.6) * k ** 0.6);
    return 0.005 - (d + 0.3 * off) * Math.max(0, 1 - Math.abs(x / r) ** 2.12) ** (1 / 2.12);
  }
  const t = woman ? WOMAN : MAN, w = read(t, y, 1) + off, d = read(t, y, 2) + off;
  return -d * Math.max(0.0001, 1 - Math.abs(x / w) ** 2.25) ** (1 / 2.25);
}

interface Cut {
  /** a turned-down collar; the lapels: where they break and how broad they are; what shows between them */
  fall?: boolean; lapel?: { to: number; w: number; peak?: boolean }; shirt?: number; vest?: 'under' | 'accent' | number;
  /** the edge that laps over: where it runs at the neck, at the waist and at the hem (x, the figure's left is −x) */
  edge?: readonly [number, number, number];
  /** buttons: rows at ± x from y0 up to y1, n of them; their colour */
  buttons?: { x: number; y0: number; y1: number; n: number; color: number; r?: number; spread?: number };
  /** the slit of a shirt with its band: x, down to y; a band along the hem and the wrists */
  slit?: { x: number; to: number }; bands?: boolean;
  /** a band of another colour down the whole front, w broad */
  trim?: number;
  cuff?: 'turned' | 'broad' | 'shirt'; pockets?: number;
  /** a drawn seam at the waist, high under the breast for the gowns of the 1820s */
  high?: boolean; stripes?: boolean;
  /** two patch pockets on the breast, their flaps buttoned: the height of the flap's upper edge */
  breast?: number;
  /** a broad collar of fur or curled lamb, how far down it lies; the wool of a sheepskin along its edge, its hem and its cuffs */
  broad?: number; fleece?: boolean;
}
const DARK = 0x1b1917, HORN = 0x2a221c, LINEN = 0xe6e2d8, GILT = 0xb89a4c;
const CUTS: Partial<Record<Dress, Cut>> = {
  'frockcoat-19c': { fall: true, lapel: { to: 1.2, w: 0.058, peak: true }, shirt: LINEN, vest: 'under', edge: [-0.012, -0.05, -0.045], buttons: { x: 0.05, y0: 1.035, y1: 1.17, n: 3, color: HORN, spread: 0.02 }, cuff: 'shirt' },
  'suit-1917': { fall: true, lapel: { to: 1.13, w: 0.046 }, shirt: LINEN, vest: 'under', edge: [-0.008, -0.012, -0.03], buttons: { x: -0.004, y0: 0.99, y1: 1.12, n: 3, color: HORN }, cuff: 'shirt', pockets: 0.9 },
  'tailcoat-1820s': { fall: true, lapel: { to: 1.13, w: 0.06, peak: true }, shirt: LINEN, vest: 'under', buttons: { x: 0.045, y0: 1.03, y1: 1.14, n: 3, color: GILT, spread: 0.03 }, cuff: 'shirt' },
  'worker-1917': { fall: true, lapel: { to: 1.27, w: 0.04 }, shirt: 0x6a645a, edge: [-0.008, -0.012, -0.012], buttons: { x: -0.003, y0: 0.94, y1: 1.25, n: 5, color: DARK }, pockets: 0.9 },
  'worker-19c': { shirt: LINEN, lapel: { to: 1.24, w: 0 }, edge: [-0.008, -0.01, -0.01], buttons: { x: -0.002, y0: 1.23, y1: 1.24, n: 1, color: HORN } },
  'greatcoat-1917': { fall: true, edge: [-0.03, -0.075, -0.085], cuff: 'turned', pockets: 0.9 },
  'cherkeska-1917': { lapel: { to: 1.19, w: 0 }, vest: 'accent', shirt: 0x24221f, edge: [-0.004, -0.01, -0.05], cuff: 'turned' },
  'tunic-1914': { edge: [-0.012, -0.014, -0.016], buttons: { x: -0.002, y0: 0.93, y1: 1.4, n: 6, color: 0x7a5a34, r: 0.0075 }, breast: 1.312, cuff: 'turned' },
  'sailor-1917': { fall: true, lapel: { to: 1.27, w: 0.04 }, shirt: LINEN, stripes: true, edge: [-0.02, -0.055, -0.055], buttons: { x: 0.055, y0: 0.93, y1: 1.24, n: 5, color: GILT, spread: 0.015 } },
  'sailor-19c': { fall: true, lapel: { to: 1.26, w: 0.045 }, shirt: 0xb8a890, edge: [-0.01, -0.02, -0.02], buttons: { x: 0.05, y0: 0.96, y1: 1.24, n: 5, color: GILT, spread: 0.02 } },
  'navy-officer-19c': { edge: [-0.02, -0.05, -0.05], buttons: { x: 0.055, y0: 1.03, y1: 1.33, n: 7, color: GILT, spread: 0.02 }, cuff: 'turned' },
  'peasant-18c': { edge: [0.015, -0.085, -0.095], shirt: 0xd8ccb0, lapel: { to: 1.36, w: 0 }, cuff: 'turned' },
  'militia-1812': { edge: [0.012, -0.07, -0.08], cuff: 'turned' },
  'peasant-19c': { slit: { x: -0.042, to: 1.2 }, bands: true },
  'rus-man': { slit: { x: -0.012, to: 1.24 }, bands: true },
  'rus-woman': { slit: { x: 0, to: 1.22 }, bands: true },
  'blouse-1880s': { slit: { x: -0.004, to: 1.08 }, buttons: { x: -0.004, y0: 1.12, y1: 1.4, n: 5, color: 0xd8d0c0, r: 0.0055 }, fall: true, cuff: 'turned' },
  'kaftan-18c': { vest: 'under', lapel: { to: 0.9, w: 0 }, buttons: { x: 0.078, y0: 1.02, y1: 1.34, n: 8, color: 0xb8a878, r: 0.0065, spread: 0.0 }, cuff: 'broad', pockets: 0.88 },
  'student-18c': { vest: 'under', lapel: { to: 0.9, w: 0 }, buttons: { x: 0.078, y0: 1.02, y1: 1.34, n: 8, color: 0x9a917c, r: 0.0065, spread: 0.0 }, cuff: 'broad', pockets: 0.88 },
  'gown-19c': { buttons: { x: 0, y0: 1.03, y1: 1.4, n: 9, color: 0xd9cfc0, r: 0.0055 }, edge: [0, 0, 0], cuff: 'shirt' },
  'dress-1917': { slit: { x: 0, to: 1.03 }, buttons: { x: 0, y0: 1.08, y1: 1.39, n: 6, color: 0xb8b0a4, r: 0.005 }, cuff: 'shirt' },
  'gown-1820s': { high: true },
  'rus-prince': { trim: 0.045, bands: true, buttons: { x: 0, y0: 1.06, y1: 1.4, n: 7, color: GILT } },
  'novgorod-merchant': { edge: [0.01, -0.03, -0.035], bands: true, buttons: { x: -0.012, y0: 1.05, y1: 1.4, n: 8, color: GILT, r: 0.007 } },
  'hanse-merchant': { fall: true, edge: [0.005, -0.012, -0.014], buttons: { x: 0, y0: 1.04, y1: 1.4, n: 9, color: 0x8c8f94, r: 0.0065 }, cuff: 'turned' },
  'urartian-court': { trim: 0.05, bands: true },
  'grenadier-1812': { edge: [-0.012, -0.014, -0.02] },
};

/** the cut of what is worn over a dress (types/sandbox.ts Wears) */
export const COATS: Record<NonNullable<Wears['coat']>, Cut> = {
  overcoat: { broad: 0.085, edge: [-0.01, -0.06, -0.06], buttons: { x: 0.062, y0: 1.0, y1: 1.24, n: 3, color: HORN, r: 0.011, spread: 0.012 }, cuff: 'turned', pockets: 0.9 },
  poddyovka: { edge: [0.03, 0.075, 0.085], cuff: 'turned' },
  tulup: { broad: 0.12, edge: [0.0, -0.075, -0.085], fleece: true },
  shuba: { broad: 0.15, edge: [-0.01, -0.05, -0.055], cuff: 'broad', pockets: 0.9 },
  salop: { broad: 0.07, edge: [0, 0, 0], buttons: { x: 0.0, y0: 1.0, y1: 1.32, n: 6, color: HORN, r: 0.009 }, cuff: 'turned' },
};

/** The parts of a dress's cut. `under`, `accent`, `coat` are its colours; `out` how far the wrists stand from the middle. */
export function cutOf(dress: Dress, c: { over?: NonNullable<Wears['coat']>; pad?: number; fur?: number; coat: number; under: number; accent: number; woman: boolean; skirt: Skirt | null; wrist: readonly [number, number, number]; seed: number }): Cloth[] {
  const cut = c.over ? COATS[c.over] : CUTS[dress], out: Cloth[] = [], pad = c.pad ?? 0;
  if (!cut) return out;
  const { coat, woman, skirt: sk } = c, z = (x: number, y: number, off: number): number => face(x, y, off + (y < (sk?.waist ?? 0) ? 0 : pad), woman, sk), low = new THREE.Color(coat).multiplyScalar(0.94).getHex();
  /* a flat band sewn on: its middle down a line, w broad, its edges let into the cloth under it */
  const ribbon = (line: (v: number) => P2, w: number, off: number, color: number, on: Cloth['on'], n = 14): void => {
    out.push({ g: surface(8, n, (u, v) => {
      const a = u * Math.PI * 2, [x, y] = line(v), dx = Math.cos(a) * w * 0.5, q = x + dx;
      return [q, y, z(q, y, off * (0.5 + 0.5 * Math.sin(a)) - 0.001)];
    }, (u) => 0.82 + 0.18 * Math.max(0, Math.sin(u * Math.PI * 2))), color, on, off: on === 'skirt' ? off : 0 });
  };
  /* a sheet between two lines, a little raised from edge to edge */
  const sheet = (left: (v: number) => P2, right: (v: number) => P2, off: number, color: number, on: Cloth['on'], nu = 6, nv = 9, tint: (u: number, v: number) => number | [number, number, number] = () => 1): void => {
    out.push({ g: surface(nu, nv, (u, v) => {
      const a = left(v), b = right(v), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
      return [x, y, z(x, y, off * (0.55 + 0.45 * Math.sin(Math.PI * u) ** 0.5))];
    }, tint, { open: true }), color, on, off: on === 'skirt' ? off : 0 });
  };
  const waist = sk?.waist ?? 0.8, hem = sk?.hem ?? 0.8;

  const lapel = cut.lapel;
  if (lapel) {
    /* what shows in the opening: the shirt, and a waistcoat over it from below */
    const top = 1.432, inner = (y: number): number => (lapel.w === 0 && cut.vest !== undefined ? 0.052 + 0.018 * smooth(y, 1.3, 1.0) : 0.05 * clamp((y - lapel.to) / (top - lapel.to), 0, 1) ** 0.9 + 0.003);
    const vest = cut.vest === 'under' ? c.under : cut.vest === 'accent' ? c.accent : cut.vest, shows = vest !== undefined ? Math.max(lapel.to, lapel.w ? 1.31 : 1.36) : lapel.to;
    const V = (y0: number, y1: number, color: number, off: number, tint?: (u: number, v: number) => number | [number, number, number]): void => sheet((v) => [-inner(y0 + (y1 - y0) * v), y0 + (y1 - y0) * v], (v) => [inner(y0 + (y1 - y0) * v), y0 + (y1 - y0) * v], off, color, 'trunk', 6, 9, tint);
    if (cut.shirt !== undefined || vest !== undefined) V(shows - 0.03, top, cut.shirt ?? LINEN, 0.003, cut.stripes ? (_u, v) => (Math.floor(v * 9) % 2 ? [0.16, 0.2, 0.34] : 1) : undefined);
    if (vest !== undefined) {
      /* the waistcoat, open at the throat in a V, with its own buttons */
      const y0 = Math.max(lapel.to, waist), y1 = shows + 0.04;
      sheet((v) => { const y = y0 + (y1 - y0) * v; return [-inner(y), y]; }, (v) => { const y = y0 + (y1 - y0) * v; return [Math.min(0, -0.62 * inner(y) * smooth(y, shows - 0.05, y1)) + 0.002, y]; }, 0.0055, vest, 'trunk', 4, 9);
      sheet((v) => { const y = y0 + (y1 - y0) * v; return [Math.max(0, 0.62 * inner(y) * smooth(y, shows - 0.05, y1)) - 0.002, y]; }, (v) => { const y = y0 + (y1 - y0) * v; return [inner(y), y]; }, 0.0055, vest, 'trunk', 4, 9);
      if (lapel.to < waist && sk && !sk.open) sheet((v) => { const y = lapel.to - 0.12 + (waist - lapel.to + 0.12) * v; return [-inner(y) - 0.01 * (1 - v), y]; }, (v) => { const y = lapel.to - 0.12 + (waist - lapel.to + 0.12) * v; return [inner(y) + 0.01 * (1 - v), y]; }, 0.008, vest, 'skirt', 6, 6);
      for (let y = Math.max(lapel.to + 0.03, waist + 0.02); y < shows - 0.02; y += 0.042) out.push(button(0, y, z(0, y, 0.006), 0.0055, new THREE.Color(vest).multiplyScalar(0.6).getHex()));
    }
    if (lapel.w > 0) for (const side of [-1, 1]) {
      /* the lapel turned over from the edge, its notch under the collar */
      const L = lapel.w, line = (v: number): number => lapel.to + (1.418 - lapel.to) * v;
      sheet((v) => [side * inner(line(v)), line(v)], (v) => { const n = smooth(v, 0, 0.75) * (1 - 0.35 * smooth(v, lapel.peak ? 0.93 : 0.86, 1)); return [side * (inner(line(v)) + L * n), line(v) + (lapel.peak ? 0.016 : -0.006) * smooth(v, 0.6, 0.93)]; }, 0.0095, low, 'trunk', 5, 11, (u) => 0.9 + 0.16 * u);
    }
  }
  if (cut.fall) {
    /* the collar: up from the neck, over, and down on the shoulders */
    const gap = cut.lapel ? 0.42 : 0.2, r = woman ? 0.054 : 0.06;
    out.push({ g: surface(26, 7, (u, v) => {
      const a = -Math.PI / 2 + gap + (Math.PI * 2 - 2 * gap) * u, co = Math.cos(a), si = Math.sin(a), up = Math.min(1, v / 0.42), down = clamp((v - 0.42) / 0.58, 0, 1), wide = 0.036 * down ** 0.8, front = Math.max(0, -si);
      return [co * (r + 0.003 * up + wide), 1.437 + 0.042 * up - 0.004 * front - (0.03 + 0.022 * Math.abs(si)) * down ** 1.3, 0.004 + si * (r * 0.95 + 0.003 * up + wide * 0.75)];
    }, (_u, v) => (v < 0.3 ? 0.55 : 0.95 + 0.1 * v), { open: true }), color: dress === 'sailor-1917' ? 0x2c4468 : low, on: 'trunk' });
  }
  if (cut.broad) {
    /* fur turned back on the shoulders: thick, soft, meeting on the breast */
    const w = cut.broad, r = woman ? 0.056 : 0.062;
    out.push({ g: surface(34, 10, (u, v) => {
      const a = -Math.PI / 2 + 0.16 + (Math.PI * 2 - 0.32) * u, co = Math.cos(a), si = Math.sin(a), up = Math.min(1, v / 0.35), down = clamp((v - 0.35) / 0.65, 0, 1), over = Math.sin(down * Math.PI) * 0.016, front = Math.max(0, -si) ** 2, curl = 0.0022 * Math.sin(u * 97 + v * 41 + c.seed);
      const wide = w * (0.72 + 0.28 * Math.abs(co)) * down, rad = r + 0.012 * up + wide;
      return [co * (rad + over * 0.4 + curl), 1.43 + 0.055 * up - (0.35 * w + 0.6 * w * front + 0.42 * w * Math.max(0, si) + 0.012) * down ** 1.25 + over, 0.004 + si * (r + 0.012 * up + wide * (0.5 + 0.14 * front) + over * 0.5 + curl) - 0.012 * front * down];
    }, (u, v) => (v < 0.25 ? 0.5 : 0.86 + 0.2 * Math.abs(Math.sin(u * 97 + v * 41 + c.seed))), { open: true }), color: c.fur ?? (cut.fleece ? 0x5a4632 : 0x1d1a18), on: 'trunk', fur: true });
  }
  if (cut.fleece) {
    const wool = 0xbfb090, [, b, d] = cut.edge ?? [0, 0, 0];
    ribbon((v) => [b * (1 - v) ** 0.7, waist + (1.4 - waist) * v], 0.022, 0.009, wool, 'trunk', 12); out.at(-1)!.fur = true;
    if (sk) {
      ribbon((v) => [d + (b - d) * v, hem + (waist - hem) * v], 0.026, 0.012, wool, 'skirt', 10); out.at(-1)!.fur = true;
      out.push({ g: surface(44, 4, (u, v) => {
        const a = u * Math.PI * 2, y = hem - 0.012 + 0.045 * v, k = clamp((sk.waist - y) / (sk.waist - hem), 0, 1), q = sk.rTop + (sk.rBot - sk.rTop) * k ** 0.85 + 0.005 + 0.011 * Math.sin(Math.PI * v) + 0.05 * Math.max(0, sk.rBot - 0.13), f = Math.abs(Math.cos(a)), e = Math.abs(Math.sin(a));
        return [q * Math.sign(Math.cos(a)) * f ** (2 / 2.12), y, q * sk.deep * Math.sign(Math.sin(a)) * e ** (2 / 2.12) + 0.005];
      }), color: wool, on: 'skirt', off: 0.008, fur: true });
    }
    for (const side of [-1, 1]) out.push({ g: limbOf([side * c.wrist[0], c.wrist[1] + 0.045, c.wrist[2]], [side * c.wrist[0], c.wrist[1] - 0.004, c.wrist[2]], [[0, 0.05, 0.053, 0], [0.5, 0.056, 0.059, 0], [1, 0.049, 0.052, 0]], { rings: 6 }), color: wool, on: side < 0 ? 'left' : 'right', fur: true });
  }
  if (cut.edge && !cut.fleece) {
    /* the edge of the coat that laps over the other: a shadow line from the neck to the hem */
    const [a, b, d] = cut.edge, top = lapel ? lapel.to : 1.43;
    ribbon((v) => { const y = waist - 0.004 + (top - waist + 0.004) * v, k = clamp((y - waist) / (1.43 - waist), 0, 1); return [b + (a - b) * k ** 1.4, y]; }, 0.013, 0.0055, low, 'trunk');
    if (sk) ribbon((v) => { const y = hem + 0.004 + (waist - hem) * v, k = (waist - y) / (waist - hem); return [b + (d - b) * k, y]; }, 0.014, 0.009, low, 'skirt', 10);
  }
  if (cut.slit) {
    const { x, to } = cut.slit, color = cut.bands ? c.accent : low;
    ribbon((v) => [x, to + (1.435 - to) * v], cut.bands ? 0.026 : 0.03, 0.004, color, 'trunk', 10);
    ribbon((v) => [x, to + 0.004 + (1.435 - to) * v], 0.0035, 0.0055, new THREE.Color(color).multiplyScalar(0.55).getHex(), 'trunk', 8);
  }
  if (cut.trim) {
    ribbon((v) => [0, waist + (1.42 - waist) * v], cut.trim, 0.005, c.accent, 'trunk', 12);
    if (sk) ribbon((v) => [0, hem + (waist - hem) * v], cut.trim, 0.009, c.accent, 'skirt', 10);
  }
  if (cut.bands && sk) out.push({ g: surface(40, 2, (u, v) => {
    const a = u * Math.PI * 2, k = clamp((sk.waist - (hem + 0.008 + 0.032 * v)) / (sk.waist - hem), 0, 1), r = sk.rTop + (sk.rBot - sk.rTop) * k ** 0.85 + 0.007 + 0.05 * Math.max(0, sk.rBot - 0.13), f = Math.abs(Math.cos(a)), e = Math.abs(Math.sin(a));
    return [r * Math.sign(Math.cos(a)) * f ** (2 / 2.12), hem + 0.008 + 0.032 * v, r * sk.deep * Math.sign(Math.sin(a)) * e ** (2 / 2.12) + 0.005];
  }), color: c.accent, on: 'skirt', off: 0.006 });
  if (cut.high) out.push({ g: surface(32, 4, (u, v) => {
    const a = u * Math.PI * 2, y = 1.165 + 0.03 * v, w = read(WOMAN, y, 1) + 0.005 + 0.003 * Math.sin(v * Math.PI), d = read(WOMAN, y, Math.sin(a) < 0 ? 2 : 3) + 0.006;
    return [w * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** (2 / 2.25), y, d * Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** (2 / 2.25)];
  }), color: c.accent, on: 'trunk' });
  if (cut.buttons) {
    const { x, y0, y1, n, color, r = 0.0078, spread = 0 } = cut.buttons, two = x > 0.03;
    for (let i = 0; i < n; i++) for (const side of two ? [-1, 1] : [1]) {
      const y = n > 1 ? y0 + ((y1 - y0) * i) / (n - 1) : y0, q = side * x + side * spread * (n > 1 ? i / (n - 1) : 0);
      out.push({ ...button(q, y, z(q, y, 0.007), r, color), ...(y < waist ? { on: 'skirt' as const, off: 0.01 } : {}) });
    }
  }
  if (cut.pockets) for (const side of [-1, 1]) sheet((v) => [side * 0.045, cut.pockets! - 0.012 - 0.042 * v], (v) => [side * 0.118, cut.pockets! - 0.042 * v], 0.008, low, sk && cut.pockets < waist ? 'skirt' : 'trunk', 5, 3, (_u, v) => 1 - 0.16 * v);
  if (cut.breast) for (const side of [-1, 1]) {
    const y = cut.breast, a = side * 0.043, b = side * 0.123, mid = (a + b) / 2;
    sheet((v) => [a, y - 0.108 + 0.104 * v], (v) => [b, y - 0.108 + 0.104 * v], 0.0055, low, 'trunk', 5, 5, (u, v) => (Math.abs(u - 0.5) < 0.09 ? 0.86 : 1) - 0.1 * (1 - v));
    sheet((v) => [a - side * 0.002, y - 0.036 + 0.036 * v], (v) => [b + side * 0.002, y - 0.036 + 0.036 * v], 0.0095, low, 'trunk', 6, 3, (_u, v) => 0.8 + 0.22 * v);
    out.push(button(mid, y - 0.026, z(mid, y - 0.026, 0.0105), 0.006, 0x7a5a34));
  }
  if (cut.cuff) {
    const [wx, wy, wz] = c.wrist, linen = cut.cuff === 'shirt', tall = cut.cuff === 'broad' ? 0.125 : 0.085, r = woman ? 0.88 : 1;
    for (const side of [-1, 1]) out.push({ g: linen
      ? limbOf([side * wx, wy + 0.02, wz], [side * wx, wy - 0.014, wz], [[0, 0.0335 * r, 0.0355 * r, 0], [1, 0.0345 * r, 0.0365 * r, 0]], { rings: 3 })
      : limbOf([side * (wx - 0.005 * (tall / 0.1)), wy + tall, wz + 0.004], [side * wx, wy + 0.004, wz], cut.cuff === 'broad' ? [[0, 0.056, 0.064, 0], [0.12, 0.0585, 0.0665, 0], [1, 0.0455, 0.0475, 0]] : [[0, 0.0465, 0.0485, 0], [0.1, 0.0475, 0.0495, 0], [1, 0.0425, 0.0445, 0]], { rings: 5 }),
      color: linen ? LINEN : low, on: side < 0 ? 'left' : 'right' });
  }
  if (cut.bands) for (const side of [-1, 1]) out.push({ g: limbOf([side * c.wrist[0], c.wrist[1] + 0.034, c.wrist[2]], [side * c.wrist[0], c.wrist[1] + 0.002, c.wrist[2]], [[0, 0.0432 * (woman ? 0.88 : 1), 0.0452 * (woman ? 0.88 : 1), 0], [1, 0.0425 * (woman ? 0.88 : 1), 0.0445 * (woman ? 0.88 : 1), 0]], { rings: 3 }), color: c.accent, on: side < 0 ? 'left' : 'right' });
  return out;
}
const button = (x: number, y: number, z: number, r: number, color: number): Cloth => ({ g: new THREE.SphereGeometry(r, 8, 5).scale(1, 1, 0.5).translate(x, y, z), color, on: 'trunk', metal: color === GILT || color === 0x8c8f94 });
