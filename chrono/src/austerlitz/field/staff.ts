/* austerlitz/field/staff.ts — BOARD AU-3: the staff of the colour, 4½ arshins (320 cm), black for the Apsheron regiment, its gilded head of 5½ vershoks (24 cm) with the eagle cut in it, the
   silver band with two tassels tied under the head (Viskovatov, part 9, pp. 42, 44; drawings 1224, 1225). The thickness, 3.5 cm, is ours. In its own axes: `along` metres from the head's
   point down, and two across; the shader lays them where his arms hold it. [across, along, off, normal ×3, u, v, what] — what: 0 paint and nails, 1 brass tube, 2 the leaf, 3 the band. */
export const STAFF = 3.2, HEAD = 0.244, LEAF = 0.140, THICK = 0.0175, STAFF_FLOATS = 9;
export function staff(): { data: Float32Array<ArrayBuffer>; count: number } {
  const o: number[] = [];
  const tube = (from: number, to: number, r0: number, r1: number, kind: number, rows: number, bulge = (_: number): number => 0): void => {
    const S = 20, at = (i: number, j: number): number[] => { const u = i / rows, a = (j / S) * 2 * Math.PI, y = from + (to - from) * u, r = r0 + (r1 - r0) * u + bulge(u); return [Math.cos(a) * r, y, Math.sin(a) * r, Math.cos(a), 0, Math.sin(a), j / S, y, kind]; };
    for (let i = 0; i < rows; i++) for (let j = 0; j < S; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) o.push(...at(i + a, j + b));
  };
  tube(HEAD - 0.004, HEAD + STAFF, THICK, THICK * 1.04, 0, 40);
  const rings = [0, 0.18, 0.48, 1]; tube(LEAF - 0.006, HEAD + 0.004, 0.0105, 0.0135, 1, 48, (u) => rings.reduce((s, r) => s + 0.0028 * Math.exp(-(((u - r) / 0.022) ** 2)), 0));
  /* the leaf: a plate a little swollen in the middle, two faces */
  const L = 14; for (const f of [1, -1]) for (let i = 0; i < L; i++) for (let j = 0; j < L; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] as const) {
    const x = ((i + a) / L) * 2 - 1, y = (j + b) / L, swell = 0.004 * (1 - x * x) * Math.sin(Math.PI * Math.min(1, y * 1.05)); o.push(x * 0.041, y * LEAF, f * (0.0006 + swell), 0.25 * x, 0, f, (x + 1) / 2, y, 2);
  }
  return { data: new Float32Array(o), count: o.length / STAFF_FLOATS };
}
