/* tests/pace.ts — a time budget measured against the machine itself, not against the wall clock.

   A test that says «paints a tile in under 2.5 s» passes on a fast laptop when the code got four times slower, and fails on a
   loaded build box when nothing changed. So a budget is written here in units of a fixed piece of reference work, timed in the
   same run on the same machine: a typed-array pass of float arithmetic and table lookups, the kind of work the painters and the
   builders do. `reference()` is that work's time (the fastest of five, warmed); `units(ms)` is a time in those units, the
   reference timed again beside the check. Each test's units are set at about twice its measured ratio, so it holds on any machine and a slowdown of four
   times fails it. */
let ref = 0;   // set once warmed
const N = 1 << 20;
const work = (): number => {
  const a = new Float32Array(N), t = new Uint8Array(256);
  for (let i = 0; i < 256; i++) t[i] = (i * 37) & 255;
  let s = 0;
  for (let pass = 0; pass < 6; pass++) {
    for (let i = 0; i < N; i++) {
      const v = Math.sin(i * 0.001 + pass) * 0.5 + 0.5;
      a[i] = (a[i]! * 0.7 + v * t[(i + pass) & 255]!) / 255;
      s += a[i]!;
    }
  }
  return s;
};
/** the reference work's time in ms on this machine, now (the fastest of `tries`, after a warm-up): timed beside the check, so
 *  the other test files running at the same time slow both alike */
export const reference = (tries = 3): number => {
  if (!ref) work();
  let best = Infinity;
  for (let k = 0; k < tries; k++) { const t0 = performance.now(); work(); best = Math.min(best, performance.now() - t0); }
  return (ref = best);
};
/** how many reference works `ms` is, the reference timed now */
export const units = (ms: number): number => ms / reference();
/** how long `fn` takes, the fastest of `tries` (a busy machine slows a single try, never the fastest of several) */
export const timed = (fn: () => unknown, tries = 1): number => {
  let best = Infinity;
  for (let k = 0; k < tries; k++) { const t0 = performance.now(); fn(); best = Math.min(best, performance.now() - t0); }
  return best;
};
/** `fn`'s time in reference works, the two timed in turn `tries` times and the lowest ratio taken: a burst of load from the other
 *  test files that slows one of a pair does not make a slow code of a fast one, and a fourfold slowdown still shows in every pair */
export const ratio = (fn: () => unknown, tries = 3): number => {
  if (!ref) reference(1);
  let best = Infinity;
  for (let k = 0; k < tries; k++) {
    let t0 = performance.now(); work(); const r = performance.now() - t0;
    t0 = performance.now(); fn(); const f = performance.now() - t0;
    best = Math.min(best, f / r);
  }
  return best;
};
