/* subjects/hand.ts — the pupil's own hand. Not a font: every sign is a few strokes of a pen, bent a little anew each time it is
   written, so no two lines and no two letters in a line are the same; a line can be written stroke by stroke before the eyes. */

/** a sign: how wide it is, and its strokes in a box a hundred high (100 the line one writes on, 30 the top of a capital) */
const SIGNS: Record<string, [number, string[]]> = {
  A: [54, ['M6,102 C14,78 22,52 29,30 C35,54 42,80 49,102', 'M14,78 C24,75 34,75 44,77']],
  B: [48, ['M10,32 C9,56 9,80 9,101', 'M10,33 C30,26 42,38 36,52 C32,61 20,64 12,64 C34,62 46,74 40,90 C35,102 20,103 9,100']],
  C: [52, ['M46,40 C36,26 10,30 8,64 C6,98 34,106 50,88']],
  F: [42, ['M10,32 C9,56 9,80 9,102', 'M10,33 C20,31 32,31 41,30', 'M10,64 C18,62 26,62 34,62']],
  H: [54, ['M10,32 C9,56 8,80 8,102', 'M46,30 C45,56 44,78 45,102', 'M8,68 C20,64 34,66 46,65']],
  K: [50, ['M10,30 C9,55 9,80 8,102', 'M44,32 C32,48 20,60 10,66', 'M16,62 C26,76 34,92 48,100']],
  N: [54, ['M9,102 C10,78 10,54 10,32 C20,56 34,80 45,101 C45,78 46,54 47,31']],
  O: [56, ['M30,30 C8,30 4,66 8,82 C14,106 44,104 50,72 C54,42 42,28 26,31']],
  S: [44, ['M40,38 C30,26 10,32 13,48 C16,64 42,64 40,82 C38,102 14,104 6,88']],
  Z: [48, ['M8,34 C20,32 32,32 43,32 C32,56 18,80 6,100 C20,98 34,98 46,98']],
  a: [42, ['M34,66 C24,56 8,64 8,82 C8,102 28,104 34,82', 'M35,63 C34,78 34,94 43,99']],
  e: [38, ['M8,83 C18,82 28,80 32,76 C32,62 12,60 8,80 C6,100 24,104 35,92']],
  l: [20, ['M9,30 C8,56 6,92 12,99 C14,101 17,99 19,96']],
  n: [42, ['M8,64 C8,78 8,90 8,101', 'M9,76 C16,62 32,60 32,76 C32,86 31,94 38,100']],
  r: [30, ['M8,64 C8,78 8,90 8,101', 'M9,78 C13,67 20,62 28,66']],
  u: [44, ['M6,62 C5,84 6,100 18,100 C30,100 36,84 38,62', 'M38,62 C37,80 37,96 46,98']],
  1: [26, ['M6,46 C12,42 16,36 19,31 C19,54 18,80 18,102']],
  2: [40, ['M6,46 C10,28 36,28 34,48 C32,68 14,84 5,100 C16,95 28,97 40,99']],
  3: [38, ['M6,40 C14,28 34,30 30,46 C28,58 18,62 13,62 C28,60 40,72 34,88 C28,104 10,104 4,92']],
  4: [42, ['M28,32 C20,50 10,66 4,78 C16,77 28,77 42,76', 'M30,54 C29,72 28,88 28,104']],
  5: [40, ['M12,33 C11,44 10,54 9,62 C20,54 38,60 36,80 C34,102 12,106 5,92', 'M12,33 C20,33 28,32 36,30']],
  6: [40, ['M30,32 C16,42 6,64 8,84 C10,104 34,104 35,84 C36,66 16,64 9,80']],
  7: [38, ['M6,34 C16,33 26,33 35,32 C26,56 18,78 14,102']],
  8: [40, ['M30,40 C22,26 6,34 12,48 C18,60 34,68 33,84 C32,102 8,104 8,86 C8,70 32,58 31,42']],
  '+': [56, ['M10,70 C24,69 38,70 50,69', 'M30,50 C30,62 29,78 30,90']],
  '=': [56, ['M10,62 C24,60 38,61 50,60', 'M9,78 C24,77 38,78 51,76']],
  '(': [26, ['M22,22 C6,44 4,86 20,112']],
  ')': [26, ['M6,22 C24,44 24,88 6,112']],
  '[': [26, ['M21,24 C16,24 12,25 9,25 C8,54 8,84 9,110 C13,110 17,110 21,109']],
  ']': [26, ['M5,25 C10,24 14,24 18,24 C19,54 18,84 18,110 C14,110 10,110 6,110']],
  '↓': [34, ['M21,34 C20,56 20,78 20,100', 'M11,84 C14,91 17,97 20,101 C23,95 26,89 30,83']],
  '↑': [34, ['M20,102 C20,80 20,58 21,36', 'M11,53 C14,47 17,41 21,35 C24,41 27,47 30,53']],
  ' ': [22, []],
};
export const canWrite = (line: string): boolean => [...line].every((c) => c in SIGNS);

/** a number that follows a letter or a closed bracket stands low, the one before a formula does not */
export function signs(line: string): { sign: string; low: boolean }[] {
  let low = false;
  return [...line].map((sign, i, all) => { const was = all[i - 1] ?? ' '; low = /\d/.test(sign) && (/[A-Za-z)\]]/.test(was) || (low && /\d/.test(was))); return { sign, low }; });
}
export const seedOf = (s: string): number => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 1) % 2147483646 + 1; };

/** The line as a drawing. `seed`: whose turn it is to write (the same seed, the same line); `slow`: seconds in which it is written before the eyes. */
export function hand(line: string, seed: number, slow = 0): SVGSVGElement {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  let r = seed;
  const by = (): number => (r = (r * 16807) % 2147483647) / 2147483647 - .5;
  by(); by();
  /* the whole of a hand on a day: its slope, how it climbs, how wide it goes */
  const lean = 5 + by() * 7, climb = by() * .035, wide = 1 + by() * .1;
  const strokes: SVGPathElement[] = [];
  let x = 0;
  for (const { sign, low } of signs(line)) {
    const g = SIGNS[sign];
    if (!g) throw new Error(`the hand has no «${sign}»`);
    const k = (low ? .56 : 1) * (1 + by() * .13), y = (low ? 56 : 0) + by() * 8 - x * climb, turn = by() * 4;
    for (const d of g[1]) {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', d.replace(/-?\d+(\.\d+)?/g, (n) => (Number(n) + by() * 3).toFixed(1)));
      p.setAttribute('transform', `translate(${x.toFixed(1)},${y.toFixed(1)}) rotate(${turn.toFixed(2)}) skewX(${(-lean).toFixed(2)}) scale(${(k * wide).toFixed(3)},${k.toFixed(3)})`);
      p.setAttribute('stroke-width', ((5.6 + by() * 1.9) / Math.sqrt(k)).toFixed(2));
      strokes.push(p); svg.append(p);
    }
    x += g[0] * k * wide + (sign === ' ' ? 0 : low ? 5 : 9) + by() * 4;
  }
  const rise = Math.max(0, x * climb), fall = Math.max(0, -x * climb);
  svg.setAttribute('viewBox', `-8 ${(8 - rise).toFixed(1)} ${(x + 14).toFixed(1)} ${(138 + rise + fall).toFixed(1)}`);
  svg.setAttribute('class', 'sj-hand');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', line);
  if (slow > 0) {
    const each = slow * 1000 / strokes.length;
    strokes.forEach((p, i) => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1 2'; p.animate([{ strokeDashoffset: 1.02, opacity: 0 }, { opacity: 1, offset: .05 }, { strokeDashoffset: 0, opacity: 1 }], { duration: each * .86, delay: i * each, easing: 'ease-in-out', fill: 'both' }); });
  }
  return svg;
}
