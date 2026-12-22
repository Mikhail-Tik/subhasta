/* A read that a dropped connection does not end (core/retry.ts), and the places that read through it: the globe's tiles and their
   list, the museum pictures, the cartridge's core. A failure is tried again after a pause, and a later success is taken. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Later, fetchRetry } from '../src/core/retry';

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });
afterEach(() => vi.unstubAllGlobals());

describe('fetchRetry', () => {
  it('takes the answer that comes after a broken connection and a 503', async () => {
    const answers: (() => Response)[] = [() => { throw new TypeError('Failed to fetch'); }, () => new Response('', { status: 503 }), () => ok({ a: 1 })];
    const f = vi.fn(async () => answers.shift()!());
    vi.stubGlobal('fetch', f);
    const waits: number[] = [];
    const r = await fetchRetry('x.json', { wait: async (ms) => { waits.push(ms); } });
    expect(await r.json()).toEqual({ a: 1 });
    expect(f).toHaveBeenCalledTimes(3);
    expect(waits).toEqual([1000, 2000]);
  });
  it('does not ask again for a file the server says it has not', async () => {
    const f = vi.fn(async () => new Response('', { status: 404 }));
    vi.stubGlobal('fetch', f);
    const r = await fetchRetry('x.json', { wait: async () => undefined });
    expect(r.status).toBe(404);
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('gives up after its tries, with the error', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(fetchRetry('x.json', { tries: 3, wait: async () => undefined })).rejects.toThrow('Failed to fetch');
  });
});

describe('Later', () => {
  it('waits longer after each failure, up to a minute, and starts over after a success', () => {
    const l = new Later();
    expect(l.ready(0)).toBe(true);
    l.failed(0); expect(l.ready(1999)).toBe(false); expect(l.ready(2000)).toBe(true);
    l.failed(2000); expect(l.ready(5999)).toBe(false); expect(l.ready(6000)).toBe(true);
    for (let k = 0; k < 10; k++) l.failed(10000);
    expect(l.ready(10000 + 60000)).toBe(true);
    l.done(); expect(l.ready(0)).toBe(true); expect(l.tries).toBe(0);
  });
});
