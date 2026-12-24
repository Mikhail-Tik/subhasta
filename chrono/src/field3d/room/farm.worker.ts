/* field3d/room/farm.worker.ts — the worker of farm.ts: the scene's company built from a copy of its people, and the moments asked of it. */
import { CELL, type Company } from './company';
import { companyOf, type Peopled } from './throng';

let company: Company | null = null;
self.onmessage = (e: MessageEvent<{ data?: Peopled; souls?: Float64Array; seconds?: Float64Array; places?: Float64Array }>) => {
  const m = e.data;
  if (m.data) { company = companyOf(m.data); self.postMessage({ ready: true }); return; }
  if (!company || !m.souls || !m.seconds || !m.places) return;
  const n = m.souls.length, out = new Float32Array(n * CELL);
  for (let k = 0; k < n; k++) company.write(m.souls[k]!, m.seconds[k]!, out, k * CELL);
  self.postMessage({ places: m.places, out }, { transfer: [m.places.buffer, out.buffer] });
};
