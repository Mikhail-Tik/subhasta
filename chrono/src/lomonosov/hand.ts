/* A quill's own writing. Every letter is a way of the nib, not a picture of a letter: x to the right, y up, 0 the line, 1 the height of a small
   letter. A point given twice is a sharp corner. No two letters come out alike, thick going down, thin going up, as a cut quill has it.
   The hand is ours; it does not copy Lomonosov's own. */
type Way = readonly (readonly [number, number])[];
interface Letter { w: number; s: readonly Way[] }
const L = (w: number, ...s: Way[]): Letter => ({ w, s });
const SOFT: Way = [[.2, 1], [.15, .2], [.35, 0], [.58, .2], [.52, .5], [.2, .45]];
export const LETTERS: Record<string, Letter> = {
  а: L(1.0, [[.75, .85], [.5, 1], [.15, .75], [.07, .35], [.25, .02], [.55, .22], [.76, .95], [.74, .3], [.86, .02], [1.05, .2]]),
  б: L(.86, [[.66, .55], [.42, .76], [.12, .55], [.09, .2], [.3, 0], [.62, .2], [.66, .55], [.42, .8], [.22, 1.25], [.38, 1.7], [.9, 1.95]]),
  в: L(.82, [[0, .1], [.32, .95], [.46, 1.7], [.3, 1.92], [.18, 1.5], [.14, .35], [.3, 0], [.58, .2], [.54, .6], [.28, .74], [.6, .64], [.84, .72]]),
  г: L(.66, [[.05, .75], [.22, 1], [.42, .85], [.3, .4], [.26, .1], [.42, 0], [.68, .2]]),
  д: L(.96, [[.72, .85], [.45, 1], [.12, .7], [.08, .3], [.28, .02], [.55, .25], [.75, .95], [.66, 0], [.5, -.75], [.28, -.85], [.26, -.55], [.7, -.1], [1.0, .2]]),
  е: L(.64, [[.05, .35], [.45, .55], [.52, .85], [.32, 1], [.1, .65], [.12, .2], [.35, 0], [.68, .22]]),
  ж: L(1.18, [[.05, .8], [.25, 1], [.42, .55], [.25, .06], [.05, .12]], [[.62, 1], [.57, 0]], [[1.12, .95], [.9, .95], [.68, .5], [.9, .05], [1.2, .2]]),
  з: L(.62, [[.1, .8], [.32, 1], [.5, .8], [.24, .52], [.24, .52], [.52, .3], [.4, .0], [.1, .08], [.3, .0], [.62, .2]]),
  и: L(1.02, [[.05, .7], [.2, 1], [.19, .3], [.35, 0], [.6, .3], [.75, 1], [.72, .3], [.85, 0], [1.06, .2]]),
  й: L(1.02, [[.05, .7], [.2, 1], [.19, .3], [.35, 0], [.6, .3], [.75, 1], [.72, .3], [.85, 0], [1.06, .2]], [[.32, 1.40], [.5, 1.24], [.72, 1.42]]),
  і: L(.46, [[.06, .7], [.18, 1], [.15, .2], [.28, 0], [.48, .2]], [[.24, 1.42], [.26, 1.36]]),
  к: L(.86, [[.2, 1], [.12, 0]], [[.7, .95], [.5, .9], [.2, .5], [.5, .15], [.65, 0], [.88, .2]]),
  л: L(.82, [[0, .06], [.14, .05], [.38, .6], [.5, 1], [.49, .3], [.62, 0], [.85, .2]]),
  м: L(1.04, [[0, .05], [.12, .1], [.3, 1], [.3, 1], [.42, .2], [.72, 1], [.72, 1], [.73, .25], [.85, 0], [1.08, .2]]),
  н: L(.94, [[.16, 1], [.1, 0]], [[.1, .48], [.62, .55]], [[.66, 1], [.6, .25], [.72, 0], [.98, .2]]),
  о: L(.78, [[.42, 1], [.13, .7], [.1, .25], [.35, 0], [.62, .3], [.6, .75], [.42, 1], [.56, .84], [.82, .8]]),
  п: L(.96, [[.05, .75], [.2, 1], [.15, 0]], [[.17, .6], [.45, 1], [.62, .9], [.58, .25], [.7, 0], [.98, .2]]),
  р: L(.84, [[.08, .8], [.24, 1], [.1, -.9]], [[.18, .55], [.45, 1], [.68, .75], [.6, .2], [.38, 0], [.84, .2]]),
  с: L(.64, [[.6, .8], [.4, 1], [.12, .65], [.12, .2], [.35, 0], [.68, .2]]),
  т: L(1.2, [[.05, .75], [.18, 1], [.15, 0]], [[.17, .6], [.4, 1], [.52, .85], [.48, 0]], [[.5, .6], [.75, 1], [.9, .85], [.86, .2], [.98, 0], [1.22, .2]]),
  у: L(.86, [[.08, .75], [.2, 1], [.22, .35], [.4, .1], [.62, .5], [.72, 1], [.6, -.3], [.35, -.9], [.15, -.7], [.5, -.15], [.9, .2]]),
  х: L(.78, [[.1, .85], [.25, 1], [.5, .1], [.8, .2]], [[.66, 1], [.1, 0]]),
  ц: L(1.04, [[.05, .7], [.2, 1], [.19, .3], [.35, 0], [.6, .3], [.75, 1], [.72, .2], [.86, 0], [.92, -.38]]),
  ч: L(.98, [[.05, .75], [.2, 1], [.2, .6], [.4, .45], [.65, .65], [.7, 1], [.66, .25], [.78, 0], [1.02, .2]]),
  ш: L(1.32, [[.05, .7], [.2, 1], [.19, .25], [.32, 0], [.5, .3], [.56, 1], [.54, .25], [.7, 0], [.9, .35], [.96, 1], [.92, .25], [1.06, 0], [1.34, .2]]),
  щ: L(1.34, [[.05, .7], [.2, 1], [.19, .25], [.32, 0], [.5, .3], [.56, 1], [.54, .25], [.7, 0], [.9, .35], [.96, 1], [.92, .2], [1.06, 0], [1.13, -.38]]),
  ъ: L(.80, [[.05, .8], [.24, 1], [.24, .2], [.4, 0], [.66, .2], [.6, .5], [.28, .45]]),
  ы: L(1.06, SOFT, [[.82, 1], [.78, .2], [.9, 0], [1.08, .2]]),
  ь: L(.72, SOFT),
  ѣ: L(.80, [[.38, 1.7], [.26, .2], [.42, 0], [.66, .2], [.58, .5], [.28, .45]], [[.05, 1.24], [.7, 1.3]]),
  ю: L(1.12, [[.14, 1], [.1, 0]], [[.1, .5], [.42, .5]], [[.7, 1], [.43, .7], [.45, .2], [.68, 0], [.92, .3], [.88, .8], [.7, 1]]),
  я: L(.92, [[0, .05], [.2, .1], [.45, .5], [.2, .6], [.18, .9], [.45, 1], [.65, .95], [.6, .2], [.72, 0], [.95, .2]]),
  К: L(1.25, [[.2, 1.6], [.4, 1.9], [.3, .5], [.05, .05]], [[1.05, 1.75], [.85, 1.85], [.35, 1.0], [.8, .3], [1.05, 0], [1.28, .2]]),
  Г: L(.98, [[.24, 1.86], [.16, .9], [.12, 0]], [[.06, 1.80], [.5, 1.88], [.96, 1.84], [.98, 1.55]]),
  И: L(1.3, [[.08, 1.55], [.28, 1.9], [.26, .6], [.42, .02], [.74, .5], [1.0, 1.9], [.95, .5], [1.08, 0], [1.32, .2]]),
  Ж: L(1.6, [[.1, 1.55], [.35, 1.85], [.6, 1.0], [.35, .05], [.1, .15]], [[.85, 1.9], [.76, 0]], [[1.5, 1.7], [1.25, 1.85], [.85, 1.0], [1.25, .05], [1.62, .2]]),
  С: L(1.0, [[.92, 1.55], [.7, 1.9], [.25, 1.5], [.1, .7], [.38, .02], [1.0, .3]]),
  Б: L(1.05, [[1.0, 1.85], [.35, 1.85]], [[.45, 1.85], [.3, .7], [.2, .1], [.55, 0], [.85, .4], [.62, .95], [.32, .92]]),
  '.': L(.38, [[.12, .06], [.16, 0]]), ',': L(.38, [[.14, .1], [.18, -.02], [.06, -.25]]), ':': L(.42, [[.14, .06], [.18, 0]], [[.2, .76], [.24, .7]]), ' ': L(.62), '-': L(.6, [[.1, .5], [.5, .55]]),
  C: L(.98, [[.88, 1.6], [.62, 1.9], [.2, 1.5], [.1, .7], [.36, .02], [.9, .25]]), u: L(.9, [[.1, 1], [.12, .3], [.32, 0], [.58, .3], [.66, 1], [.66, .2], [.84, .02]]),
  S: L(.92, [[.82, 1.65], [.55, 1.9], [.25, 1.6], [.4, 1.1], [.7, .7], [.56, .1], [.24, 0], [.05, .3]]), O: L(1.04, [[.52, 1.9], [.16, 1.45], [.14, .5], [.48, 0], [.86, .5], [.86, 1.4], [.52, 1.9]]),
  K: L(1.02, [[.18, 1.9], [.12, 0]], [[.86, 1.85], [.17, .9], [.17, .9], [.94, 0]]), H: L(1.04, [[.16, 1.9], [.1, 0]], [[.88, 1.9], [.82, 0]], [[.12, .95], [.86, 1]]),
  N: L(1.04, [[.08, 0], [.16, 1.9], [.16, 1.9], [.82, 0], [.82, 0], [.92, 1.9]]), F: L(.92, [[.2, 1.85], [.12, 0]], [[.12, 1.85], [.88, 1.9]], [[.17, 1], [.68, 1.05]]),
  e: L(.66, [[.08, .5], [.48, .6], [.5, .9], [.3, 1], [.1, .6], [.14, .15], [.36, 0], [.62, .2]]), l: L(.42, [[.16, 1.95], [.13, .2], [.26, 0], [.4, .1]]),
  '(': L(.46, [[.42, 2.1], [.14, 1.3], [.16, .4], [.42, -.25]]), ')': L(.46, [[.08, 2.1], [.34, 1.3], [.32, .4], [.04, -.25]]), '[': L(.46, [[.42, 2.1], [.14, 2.1], [.14, 2.1], [.12, -.25], [.12, -.25], [.4, -.25]]), ']': L(.46, [[.06, 2.1], [.34, 2.1], [.34, 2.1], [.32, -.25], [.32, -.25], [.04, -.25]]),
  '+': L(1.1, [[.2, .85], [.88, .9]], [[.56, 1.25], [.52, .5]]), '=': L(1.15, [[.18, 1.05], [.92, 1.1]], [[.18, .65], [.92, .7]]), '↓': L(.62, [[.32, 1.8], [.3, .05]], [[.08, .5], [.3, .02], [.3, .02], [.54, .52]]), '↑': L(.62, [[.3, .05], [.32, 1.8]], [[.08, 1.3], [.32, 1.84], [.32, 1.84], [.55, 1.32]]),
  1: L(.62, [[.1, 1.4], [.4, 1.9], [.4, 1.9], [.34, 0]]), 2: L(.88, [[.1, 1.5], [.4, 1.9], [.72, 1.5], [.45, .7], [.06, .04], [.06, .04], [.8, .1]]), 3: L(.82, [[.1, 1.65], [.45, 1.9], [.66, 1.45], [.3, 1.02], [.3, 1.02], [.72, .6], [.45, 0], [.05, .3]]),
  4: L(.94, [[.5, 1.9], [.05, .65], [.05, .65], [.85, .7]], [[.62, 1.2], [.55, 0]]), 5: L(.86, [[.78, 1.86], [.25, 1.8], [.25, 1.8], [.15, 1.1], [.15, 1.1], [.55, 1.15], [.7, .5], [.4, 0], [.05, .2]]), 6: L(.84, [[.7, 1.85], [.3, 1.3], [.1, .5], [.38, 0], [.7, .4], [.5, .9], [.15, .6]]),
  7: L(.80, [[.1, 1.8], [.75, 1.85], [.75, 1.85], [.3, 0]]), 8: L(.82, [[.6, 1.6], [.35, 1.9], [.15, 1.5], [.6, .7], [.4, 0], [.1, .4], [.55, 1.3], [.6, 1.6]]), 9: L(.82, [[.65, 1.4], [.4, 1.0], [.14, 1.4], [.4, 1.9], [.66, 1.5], [.6, .6], [.3, 0]]), 0: L(.84, [[.42, 1.9], [.14, 1.3], [.16, .5], [.42, 0], [.7, .5], [.7, 1.4], [.42, 1.9]]),
};
const LOW = '₀₁₂₃₄₅₆₇₈₉';
/** one drawing of the nib: where, how thick, and the ink's length up to there; `up`: the pen is in the air before it */
export interface Stroke { at: [number, number][]; wide: number[] }

/** a rounded line through the points, a corner where one is given twice */
function rounded(p: Way): [number, number][] {
  const out: [number, number][] = [], g = (i: number): readonly [number, number] => p[Math.max(0, Math.min(p.length - 1, i))]!;
  for (let i = 0; i + 1 < p.length; i++) {
    const a = g(i), b = g(i + 1); if (a[0] === b[0] && a[1] === b[1]) continue;
    const pa = i > 0 && !(g(i - 1)[0] === a[0] && g(i - 1)[1] === a[1]) ? g(i - 1) : a, pb = i + 2 < p.length && !(g(i + 2)[0] === b[0] && g(i + 2)[1] === b[1]) ? g(i + 2) : b, n = Math.max(3, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 9));
    for (let k = out.length ? 1 : 0; k <= n; k++) { const t = k / n, q = (j: 0 | 1): number => .5 * (2 * a[j] + (b[j] - pa[j]) * t + (2 * pa[j] - 5 * a[j] + 4 * b[j] - pb[j]) * t * t + (3 * a[j] - pa[j] - 3 * b[j] + pb[j]) * t * t * t); out.push([q(0), q(1)]); }
  }
  return out;
}
/** the letters stand open, as in a hand that was taught to be read */
const OPEN = 1.16;
/** how wide the words come out, in the height of a small letter */
export const long = (text: string): number => [...text].reduce((s, c) => { const low = LOW.indexOf(c); return s + (low >= 0 ? (LETTERS[low]!.w * OPEN + .20) * .58 : (LETTERS[c]?.w ?? .62) * OPEN + (/[а-яѣі ]/.test(c) ? 0 : .20)); }, 0);
/** the ways of the nib for a line of words: `x`, `y` where it begins (y down, as a page has it), `size` the height of a small letter */
export function script(text: string, x: number, y: number, size: number, seed = 1, slant = .24): Stroke[] {
  let r = seed * 7919 + 17; const chance = (): number => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 4294967296 - .5; };
  const out: Stroke[] = []; let at = x, tail: [number, number] | null = null;
  for (const c of text) {
    const low = LOW.indexOf(c), l = low >= 0 ? LETTERS[low]! : LETTERS[c]; if (!l) { at += .62 * size; tail = null; continue; }
    const k = (low >= 0 ? .58 : 1) * (1 + .07 * chance()), dy = (low >= 0 ? -.42 : 0) + .05 * chance(), lean = slant + .05 * chance(), wide = 1 + .08 * chance();
    l.s.forEach((s, i) => {
      const bent = s.map(([a, b]) => [a * wide + .035 * chance(), b + .035 * chance()] as const).map((q, j, all) => { const o = s[j - 1]; return o && o[0] === s[j]![0] && o[1] === s[j]![1] ? all[j - 1]! : q; });
      const pts = rounded(bent).map(([a, b]): [number, number] => [at + (a * k * OPEN + (b * k + dy) * lean) * size, y - (b * k + dy) * size]); if (!pts.length) return;
      /* small letters are joined where one ends low by the line and the next begins */
      if (i === 0 && tail && /[вгеийіклмнпртцчшщъыьяу]/.test(c)) { const a = tail, b = pts[0]!; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 1.0 * size && b[0] > a[0] - .1 * size) { const j: [number, number][] = []; for (let n = 1; n < 6; n++) { const t = n / 6; j.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * (t * t * (3 - 2 * t))]); } const last = out[out.length - 1]!; last.at.push(...j, ...pts); return; } }
      out.push({ at: pts, wide: [] });
    });
    tail = /[а-яі]/.test(c) && out.length ? out[out.length - 1]!.at.at(-1)! : null; at += (l.w * OPEN + (/[а-яѣі ]/.test(c) ? 0 : .20)) * k * size;
  }
  for (const s of out) thick(s, size, chance); return out;
}
/** a cut quill: thick down and to the right, thin upwards, lighter where it sets on and lifts off */
function thick(s: Stroke, size: number, chance: () => number): void {
  const n = s.at.length, press = 1 + .25 * chance(); s.wide = s.at.map((p, i) => { const a = s.at[Math.max(0, i - 1)]!, b = s.at[Math.min(n - 1, i + 1)]!, dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, down = Math.max(0, dy / l * .92 + dx / l * .30); void p; return size * press * (.046 + .062 * down ** 1.5) * (n < 6 ? 1 : Math.min(1, .62 + i * .15, .55 + (n - 1 - i) * .2)); });
}
/** several lines of one hand, as large as the leaf lets the longest of them be */
export function lines(all: readonly string[], x: number, y: number, step: number, size: number, seed: number, right = 965): Stroke[] {
  const made = (k: number): Stroke[] => all.flatMap((l, i) => script(l, x, y + i * step, k, seed + i)), first = made(size), far = Math.max(...first.flatMap((s) => s.at.map((p) => p[0])));
  return far <= right ? first : made(size * (right - x) / (far - x));
}
/** a line drawn, not written: the sketch of the glass beside the words */
export function drawn(points: Way, x: number, y: number, size: number, bold = 1): Stroke { const at = rounded(points).map(([a, b]): [number, number] => [x + a * size, y - b * size]); return { at, wide: at.map((_, i) => .0062 * size * bold * (.8 + .4 * Math.sin(i * .9 + x))) }; }

/** a way through the air as long as this is a new line: the hand goes round below what is written, so that it can be read */
const FAR = 300;
/** the sheet: what is written on it so far, and where the nib is */
export class Sheet {
  readonly canvas = document.createElement('canvas'); private readonly g: CanvasRenderingContext2D;
  private readonly all: { s: Stroke; ink: string; from: number; to: number }[] = []; private done = 0; private total = 0; private made = 0;
  constructor(readonly w = 1024, readonly h = 1320) { this.canvas.width = w; this.canvas.height = h; this.g = this.canvas.getContext('2d')!; this.clear(); }
  /** old laid paper: the wires of its mould, a few fibres, the edges browner */
  clear(): void {
    const { g, w, h } = this; this.all.length = 0; this.done = this.total = this.made = 0; g.fillStyle = '#d9cbab'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 7) { g.fillStyle = `rgba(120,96,58,${.030 + .020 * Math.random()})`; g.fillRect(0, y, w, 1.4); } for (let x = 60; x < w; x += 148) { g.fillStyle = 'rgba(120,96,58,.07)'; g.fillRect(x, 0, 2, h); }
    for (let i = 0; i < 700; i++) { g.strokeStyle = `rgba(${90 + 60 * Math.random()},${70 + 40 * Math.random()},40,${.03 + .07 * Math.random()})`; g.lineWidth = .7 + Math.random(); const x = Math.random() * w, y = Math.random() * h, a = Math.random() * 6.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8 * Math.cos(a), y + 8 * Math.sin(a), x + 14 * Math.cos(a + .6), y + 14 * Math.sin(a + .6)); g.stroke(); }
    const e = g.createRadialGradient(w / 2, h / 2, h * .34, w / 2, h / 2, h * .74); e.addColorStop(0, 'rgba(96,66,28,0)'); e.addColorStop(1, 'rgba(96,66,28,.30)'); g.fillStyle = e; g.fillRect(0, 0, w, h);
  }
  add(strokes: readonly Stroke[], ink: string): void { for (const s of strokes) { let l = 0; for (let i = 1; i < s.at.length; i++) l += Math.hypot(s.at[i]![0] - s.at[i - 1]![0], s.at[i]![1] - s.at[i - 1]![1]); /* the pen's way through the air is a part of the time too */ const last = this.all.at(-1)?.s.at.at(-1), far = last ? Math.hypot(s.at[0]![0] - last[0], s.at[0]![1] - last[1]) : 0, gap = far - .2 * Math.min(140, far) + (far > FAR ? 520 : 0); this.all.push({ s, ink, from: this.total + gap, to: this.total + gap + l }); this.total += gap + l; } }
  get writing(): boolean { return this.done < this.total; }
  /** the pen has been brought to the next stroke through the air already, by the hand itself */
  begin(): void { const a = this.all[this.made]; if (a) this.done = Math.max(this.done, a.from); }
  /** how much of it is written, 0 to 1 */
  get part(): number { return this.total ? this.done / this.total : 1; }
  /** goes on by `d` points of the page; the nib: where, and whether it is on the paper */
  go(d: number): { x: number; y: number; down: boolean; far?: boolean } | null {
    if (!this.writing) return null; this.done = Math.min(this.total, this.done + d); const { g } = this; let nib: { x: number; y: number; down: boolean; far?: boolean } | null = null;
    for (let n = this.made; n < this.all.length; n++) {
      const a = this.all[n]!, s = a.s; if (this.done < a.from) { const b = this.all[n - 1]?.s.at.at(-1) ?? s.at[0]!, t = 1 - (a.from - this.done) / Math.max(1, a.from - (this.all[n - 1]?.to ?? 0)); const e = s.at[0]!, far = Math.hypot(e[0] - b[0], e[1] - b[1]) > FAR, u = far ? t * t * (3 - 2 * t) : t; nib = { x: b[0] + (e[0] - b[0]) * u + (far ? 90 * Math.sin(Math.PI * Math.min(1, t * 1.6)) : 0), y: b[1] + (e[1] - b[1]) * u + (far ? 330 * Math.sin(Math.PI * u) : 0), down: false, far }; break; }
      let l = a.from; g.fillStyle = g.strokeStyle = a.ink; g.lineCap = 'round'; let i = Math.max(1, (a as { i?: number }).i ?? 1); for (let j = 1; j < i; j++) l += Math.hypot(s.at[j]![0] - s.at[j - 1]![0], s.at[j]![1] - s.at[j - 1]![1]);
      for (; i < s.at.length; i++) { const p = s.at[i - 1]!, q = s.at[i]!; l += Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > this.done) break; g.lineWidth = (s.wide[i]! + s.wide[i - 1]!) * .5 * 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      (a as { i?: number }).i = i; const e = s.at[Math.min(i, s.at.length - 1)]!; nib = { x: e[0], y: e[1], down: true }; if (this.done >= a.to) this.made = n + 1; else break;
    }
    return nib;
  }
}
