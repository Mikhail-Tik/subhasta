/* field3d/room/brush.ts — words written by hand with a brush: a flag, a placard, a shop's plank, a notice on a door (BOARD H-3).
   Every letter is a few strokes of the hand, drawn as a ribbon of paint: it swells where the brush is pressed and turns, thins where it is
   lifted, runs a little where there was too much paint. No two letters of one line are the same, as no hand makes them so; the same words
   in the same place come out the same (a hash of the letter's place). Russian capitals with the letters before the reform of 1918 (І, Ѣ, Ѳ, Ѵ),
   figures, points. The hand is ours; the words are the source's. */
import * as THREE from 'three';

/* a letter: its width in heights, its strokes as points «x y» of the unit height; «~» draws a smooth curve through them */
type Glyph = [number, ...string[]];
const O = '~.36 1 .13 .86 .06 .5 .14 .13 .36 0 .58 .13 .66 .5 .59 .86 .37 1', STEM = '.08 1 .08 0';
const GLYPHS: Record<string, Glyph> = {
  А: [0.72, '.04 0 .36 1 .68 0', '.16 .34 .57 .34'], Б: [0.62, '.56 1 .08 1 .08 0', '~.08 .56 .36 .57 .54 .44 .54 .14 .34 0 .08 0'], В: [0.62, STEM, '~.08 1 .38 1 .48 .8 .38 .56 .08 .54', '~.12 .54 .42 .54 .56 .3 .42 .02 .08 0'],
  Г: [0.55, '.08 0 .08 1 .52 1'], Ґ: [0.55, '.08 0 .08 1 .5 1 .5 1.14'], Д: [0.8, '.18 .1 .3 .5 .34 1 .62 1 .62 .1', '.05 -.12 .06 .1 .76 .1 .76 -.12'], Е: [0.58, '.54 1 .08 1 .08 0 .55 0', '.08 .52 .46 .53'], Ё: [0.58, '.54 1 .08 1 .08 0 .55 0', '.08 .52 .46 .53', '.2 1.17 .21 1.16', '.42 1.17 .43 1.16'],
  Ж: [0.98, '.49 1 .49 0', '~.08 1 .2 .62 .46 .52', '~.46 .52 .22 .42 .05 0', '~.9 1 .78 .62 .52 .52', '~.52 .52 .76 .42 .94 0'], З: [0.58, '~.08 .86 .28 1 .48 .86 .42 .6 .22 .53', '~.22 .53 .5 .46 .52 .16 .28 0 .05 .14'], И: [0.7, STEM, '.08 .04 .62 .96', '.62 1 .62 0'], Й: [0.7, STEM, '.08 .04 .62 .96', '.62 1 .62 0', '~.22 1.22 .35 1.12 .5 1.22'],
  І: [0.24, '.12 1 .12 0'], К: [0.64, STEM, '~.56 1 .4 .62 .1 .5', '~.14 .52 .38 .42 .6 0'], Л: [0.7, '~.04 .02 .16 .08 .24 .5 .28 1', '.28 1 .62 1 .62 0'], М: [0.86, '.07 0 .12 1 .43 .3 .74 1 .79 0'], Н: [0.68, STEM, '.6 1 .6 0', '.08 .5 .6 .52'], О: [0.72, O],
  П: [0.68, '.08 0 .08 1 .6 1 .6 0'], Р: [0.6, STEM, '~.08 1 .4 1 .54 .77 .4 .5 .08 .48'], С: [0.64, '~.58 .84 .36 1 .13 .84 .06 .5 .14 .14 .36 0 .6 .17'], Т: [0.66, '.03 1 .63 1', '.33 1 .33 0'], У: [0.66, '.06 1 .34 .42', '~.62 1 .4 .4 .26 .06 .06 .04'], Ф: [0.84, '.42 1.08 .42 -.06', '~.42 .86 .14 .8 .06 .5 .16 .2 .42 .15 .68 .2 .78 .5 .7 .8 .42 .86'],
  Х: [0.66, '.06 1 .6 0', '.6 1 .05 0'], Ц: [0.74, '.08 1 .08 .08 .62 .08 .7 .08 .7 -.16', '.58 1 .58 .08'], Ч: [0.62, '~.08 1 .1 .6 .28 .44 .54 .5', '.54 1 .54 0'], Ш: [0.92, '.08 1 .08 .02 .84 .02 .84 1', '.46 1 .46 .02'], Щ: [0.98, '.08 1 .08 .06 .92 .06 .92 -.14', '.44 1 .44 .06', '.8 1 .8 .06'],
  Ъ: [0.72, '.02 1 .22 1 .22 0', '~.22 .54 .5 .55 .64 .4 .62 .12 .46 0 .22 0'], Ы: [0.84, STEM, '~.08 .54 .34 .55 .46 .4 .45 .12 .32 0 .08 0', '.74 1 .74 0'], Ь: [0.6, STEM, '~.08 .54 .38 .55 .52 .4 .5 .12 .36 0 .08 0'], Ѣ: [0.74, '.24 1.16 .24 0', '.02 .84 .5 .86', '~.24 .54 .52 .55 .66 .4 .64 .12 .48 0 .24 0'],
  Э: [0.62, '~.06 .84 .28 1 .5 .84 .57 .5 .5 .14 .28 0 .05 .16', '.26 .52 .55 .52'], Ю: [0.94, STEM, '.08 .52 .34 .52', '~.6 1 .4 .84 .33 .5 .41 .13 .61 0 .8 .13 .87 .5 .8 .86 .61 1'], Я: [0.62, '.54 0 .54 1', '~.54 1 .22 1 .09 .76 .22 .5 .54 .48', '~.36 .48 .24 .3 .05 0'], Ѳ: [0.72, O, '.08 .5 .65 .52'], Ѵ: [0.66, '.05 1 .32 0 .5 .82', '~.5 .82 .57 .98 .64 .94'],
  0: [0.58, '~.29 1 .1 .84 .06 .5 .12 .14 .3 0 .48 .14 .53 .5 .48 .86 .3 1'], 1: [0.34, '.05 .78 .22 1 .22 0'], 2: [0.56, '~.07 .8 .27 1 .48 .84 .44 .56 .07 .02', '.07 .02 .52 .04'], 3: [0.56, '~.07 .88 .28 1 .46 .84 .4 .6 .22 .54', '~.22 .54 .48 .46 .5 .16 .28 0 .05 .13'], 4: [0.6, '.36 1 .06 .34 .56 .34', '.42 .6 .42 0'],
  5: [0.56, '.48 1 .13 1 .1 .58', '~.1 .58 .34 .62 .51 .42 .46 .1 .25 0 .05 .1'], 6: [0.58, '~.46 .95 .2 .74 .07 .3 .22 .02 .44 .1 .5 .34 .34 .52 .1 .4'], 7: [0.54, '.05 1 .5 1 .2 0'], 8: [0.58, '~.29 .54 .1 .72 .28 1 .48 .76 .29 .54 .07 .3 .28 0 .52 .27 .29 .54'], 9: [0.58, '~.5 .62 .3 .46 .1 .6 .12 .9 .34 1 .51 .74 .44 .24 .16 .03'],
  '!': [0.26, '.14 1 .13 .3', '.13 .06 .14 .04'], '.': [0.22, '.1 .05 .12 .03'], ',': [0.24, '.12 .06 .06 -.12'], ':': [0.22, '.1 .62 .12 .6', '.1 .08 .12 .06'], '-': [0.4, '.05 .46 .35 .48'], '—': [0.7, '.04 .46 .66 .48'], '?': [0.5, '~.06 .82 .24 1 .44 .84 .38 .58 .23 .44 .23 .28', '.23 .06 .24 .04'],
  '«': [0.5, '.24 .74 .08 .48 .24 .22', '.44 .74 .28 .48 .44 .22'], '»': [0.5, '.06 .74 .22 .48 .06 .22', '.26 .74 .42 .48 .26 .22'], '№': [0.98, '.07 0 .07 1 .55 .02 .55 1', '~.78 .82 .68 .7 .78 .54 .9 .68 .78 .82', '.68 .4 .9 .4'],
};
const SPACE = 0.36, GAP = 0.13;
export const WRITES: ReadonlySet<string> = new Set([...Object.keys(GLYPHS), ' ']);

const hash = (x: number): number => { const s = Math.sin(x * 12.9898 + 4.1) * 43758.5453; return s - Math.floor(s); };
/** the points of a stroke: as given, or a smooth curve through them (Catmull–Rom) */
function along(s: string): [number, number][] {
  const smooth = s[0] === '~', v = (smooth ? s.slice(1) : s).split(' ').map(Number), p: [number, number][] = [];
  for (let i = 0; i < v.length; i += 2) p.push([v[i]!, v[i + 1]!]);
  if (!smooth) return p.flatMap((a, i): [number, number][] => { const b = p[i + 1]; return b ? [a, [a[0] + (b[0] - a[0]) * 0.33, a[1] + (b[1] - a[1]) * 0.33], [a[0] + (b[0] - a[0]) * 0.67, a[1] + (b[1] - a[1]) * 0.67]] : [a]; });
  const out: [number, number][] = [], q = (i: number): [number, number] => p[Math.max(0, Math.min(p.length - 1, i))]!;
  for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < 4; k++) {
    const t = k / 4, [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], f = (n: 0 | 1): number => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t);
    out.push([f(0), f(1)]);
  }
  out.push(p[p.length - 1]!);
  return out;
}

/** The width of a line in heights of its letters. */
export const lineWide = (words: string): number => [...words].reduce((a, c) => a + (c === ' ' ? SPACE : (GLYPHS[c]?.[0] ?? 0.5) + GAP), -GAP);

/** One line of words in the plane z = 0, its middle at x = 0, standing on y = 0, to be read from −z (the reader looks to +z); it is as tall
 *  as fits a box `w` × `h`. `bold` is the brush in heights of a letter. Positions and normals, no index. */
export function brushed(words: string, w: number, h: number, bold = 0.135, seed = 1): { pos: Float32Array; nor: Float32Array; tall: number } {
  const long = lineWide(words), tall = Math.min(h / 1.12, w / Math.max(0.2, long)), pos: number[] = [];
  let pen = -long / 2;
  [...words].forEach((c, n) => {
    if (c === ' ') { pen += SPACE; return; }
    const g = GLYPHS[c]; if (!g) throw new Error(`brush: no letter «${c}»`);
    const r = (k: number): number => hash(seed * 17.3 + n * 5.71 + k) - 0.5, [wide, ...strokes] = g, a = r(1) * 0.085, grow = 1 + r(2) * 0.09, rise = r(3) * 0.06, ca = Math.cos(a), sa = Math.sin(a);
    const at = (x: number, y: number): [number, number] => { const u = (x - wide / 2) * grow, v = (y - 0.5) * grow; return [pen + wide / 2 + u * ca - v * sa, 0.5 + rise + u * sa + v * ca]; };
    strokes.forEach((s, m) => {
      const line = along(s).map(([x, y], i) => at(x + (hash(n * 3.3 + m * 7.7 + i * 1.9 + seed) - 0.5) * 0.018, y + (hash(n * 4.9 + m * 2.3 + i * 5.1 + seed) - 0.5) * 0.018)), last = line.length - 1;
      const edge = line.map((p, i): [number, number, number, number] => {
        const b = line[Math.max(0, i - 1)]!, e = line[Math.min(last, i + 1)]!, dx = e[0] - b[0], dy = e[1] - b[1], L = Math.hypot(dx, dy) || 1;
        /* a flat brush held aslant: broad down, thin across; pressed at the start, lifted at the end */
        const across = Math.abs((dx * 0.35 + dy * 0.94) / L), press = 1.06 - 0.3 * (i / Math.max(1, last)) ** 2 + 0.12 * (hash(i * 2.7 + n + m * 9.1) - 0.5), half = (bold / 2) * (0.66 + 0.4 * across) * press;
        return [p[0] - (dy / L) * half, p[1] + (dx / L) * half, p[0] + (dy / L) * half, p[1] - (dx / L) * half];
      });
      const tri = (...q: [number, number][]): void => { const [A, B, C] = q as [[number, number], [number, number], [number, number]], cw = (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0]); for (const p of cw > 0 ? [A, B, C] : [A, C, B]) pos.push(-p[0] * tall, p[1] * tall, 0); };
      for (let i = 0; i < last; i++) { const p = edge[i]!, q = edge[i + 1]!; tri([p[0], p[1]], [p[2], p[3]], [q[0], q[1]]); tri([p[2], p[3]], [q[2], q[3]], [q[0], q[1]]); }
      /* the round ends of the brush */
      for (const [i, j] of [[0, 1], [last, last - 1]] as const) {
        const e = edge[i]!, p = line[i]!, o = line[j] ?? p, R = Math.hypot(e[0] - e[2], e[1] - e[3]) / 2, back = Math.atan2(p[1] - o[1], p[0] - o[0]);
        for (let k = 0; k < 5; k++) { const t = back - Math.PI / 2 + (k * Math.PI) / 5, u = t + Math.PI / 5, k0 = i ? 0.75 + 0.3 * hash(k + n) : 0.9; tri(p, [p[0] + Math.cos(t) * R * (k === 0 ? 1 : k0), p[1] + Math.sin(t) * R * (k === 0 ? 1 : k0)], [p[0] + Math.cos(u) * R * (k === 4 ? 1 : k0), p[1] + Math.sin(u) * R * (k === 4 ? 1 : k0)]); }
      }
      /* too much paint: it runs */
      if (r(20 + m) > 0.36) { const [x, y] = line[last]!, run = 0.06 + 0.16 * (r(40 + m) + 0.5), t = bold * 0.11; tri([x - t, y], [x + t, y], [x, y - bold / 2 - run]); }
    });
    pen += wide + GAP;
  });
  const nor = new Float32Array(pos.length); for (let i = 2; i < nor.length; i += 3) nor[i] = -1;
  return { pos: new Float32Array(pos), nor, tall };
}
/** The words as a geometry of their own, one colour: for a shape of the scene (props.ts). */
export function brushGeometry(words: string, w: number, h: number, colour: number, bold?: number, seed?: number): THREE.BufferGeometry {
  const { pos, nor } = brushed(words, w, h, bold, seed), g = new THREE.BufferGeometry(), c = new THREE.Color(colour), col = new Float32Array(pos.length);
  for (let i = 0; i < col.length; i += 3) { col[i] = c.r; col[i + 1] = c.g; col[i + 2] = c.b; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  return g;
}
