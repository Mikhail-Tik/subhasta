/* field3d/room/farm.ts — the far and the plain of a crowd posed in a worker (D-56).

   The moments of those who stand beyond arm's reach (company.ts `write` without `close`) are a function of the scene and the second
   alone: no one of them looks at the viewer or makes way for him (that is the near ones', written on the page). So they are written in
   a worker from a copy of the scene's people, the same company built there from the same data, and come back to the page's book a
   frame or two later, into the very places the page would have written them. The page asks for a moment when it is due, as before;
   until it comes the pose holds the last moment (the shader leads only from the earlier moment to a later one). Without a worker (an
   old browser, the tests, a worker that failed) the book writes them itself, as before. */
import { CELL } from './company';
import type { Peopled } from './throng';

/** A worker that writes moments of a crowd: asked with the souls, their seconds and the places in the book, it answers with the moments. */
export interface Farm {
  /** the worker has built its company and takes asks */
  readonly ready: boolean;
  /** asks waiting for their answer */
  readonly waiting: number;
  ask(jobs: readonly number[]): void;
  /** the moments that have come back: each one's place in the book and its CELL numbers */
  take(put: (o: number, moment: Float32Array) => void): number;
  dispose(): void;
}

export function farmOf(data: Peopled): Farm | null {
  if (typeof Worker === 'undefined') return null;
  let worker: Worker;
  try { worker = new Worker(new URL('./farm.worker.ts', import.meta.url), { type: 'module' }); } catch { return null; }
  let ready = false, broken = false, waiting = 0;
  const back: { places: Float64Array; out: Float32Array }[] = [];
  worker.onmessage = (e: MessageEvent<{ ready?: true; places?: Float64Array; out?: Float32Array }>) => {
    if (e.data.ready) { ready = true; return; }
    if (e.data.places && e.data.out) { back.push({ places: e.data.places, out: e.data.out }); waiting -= e.data.places.length; }
  };
  worker.onerror = () => { broken = true; ready = false; };
  const { id, spaces, people, clutter, date, lat, lng } = data;
  worker.postMessage({ data: { id, spaces, people, clutter, date, lat, lng } });
  return {
    get ready() { return ready && !broken; },
    get waiting() { return waiting; },
    ask(jobs) {
      if (!jobs.length || broken) return;
      const n = jobs.length / 3, souls = new Float64Array(n), seconds = new Float64Array(n), places = new Float64Array(n);
      for (let k = 0; k < n; k++) { souls[k] = jobs[3 * k]!; seconds[k] = jobs[3 * k + 1]!; places[k] = jobs[3 * k + 2]!; }
      waiting += n;
      worker.postMessage({ souls, seconds, places }, [souls.buffer, seconds.buffer, places.buffer]);
    },
    take(put) {
      let n = 0;
      for (const { places, out } of back.splice(0)) for (let k = 0; k < places.length; k++, n++) put(places[k]!, out.subarray(k * CELL, (k + 1) * CELL));
      return n;
    },
    dispose() { worker.terminate(); back.length = 0; },
  };
}
