/* core/retry.ts — a read that a dropped connection does not end.

   On the show's Wi-Fi a read can break (no connection, a cut response, a server's 5xx or 429). Such a read is tried again after
   a pause that doubles (by default 1, 2, 4 s, four tries in all); a file the server says it does not have (404 and the other 4xx)
   is an answer and is not asked again. `Later` keeps the same rule for things read again and again (the globe's tiles): after a
   failure the next try waits, the wait doubling up to a minute, and a success forgets the failures. */

/** whether a status is worth asking again: the server or the way to it failed, not the request */
export const passing = (status: number): boolean => status >= 500 || status === 429 || status === 408;

/** fetch, tried again on a broken connection or a passing failure; a 4xx comes back as it is */
export async function fetchRetry(url: string, opts: { tries?: number; pause?: number; init?: RequestInit; wait?: (ms: number) => Promise<void> } = {}): Promise<Response> {
  const tries = opts.tries ?? 4, pause = opts.pause ?? 1000, wait = opts.wait ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)));
  let last: unknown = null;
  for (let k = 0; k < tries; k++) {
    if (k) await wait(pause * 2 ** (k - 1));
    try {
      const r = await fetch(url, opts.init);
      if (!passing(r.status) || k === tries - 1) return r;
      last = new Error(`HTTP ${r.status}: ${url}`);
    } catch (e) { last = e; }
  }
  throw last instanceof Error ? last : new Error(`no answer: ${url}`);
}

/** When a thing that failed may be tried again: after 2 s, then 4, 8 … up to 60 s; a success starts it over. */
export class Later {
  private fails = 0; private at = 0;
  constructor(private readonly first = 2000, private readonly most = 60000) {}
  /** may it be tried now (ms since the page opened, or any clock) */
  ready(now: number): boolean { return now >= this.at; }
  failed(now: number): void { this.at = now + Math.min(this.most, this.first * 2 ** this.fails++); }
  done(): void { this.fails = 0; this.at = 0; }
  get tries(): number { return this.fails; }
}
