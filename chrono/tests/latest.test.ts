/* Two scenes asked for one after another before their parts arrive (board task F-2): only the last one may be built. */
import { describe, expect, it } from 'vitest';
import { Latest } from '../src/field3d/shared/latest';

/* The seat as main.ts keeps it: a request waits for its parts, then builds — unless a later request was made meanwhile. */
function seat() {
  const latest = new Latest(), built: string[] = [];
  let shown: string | null = null;
  const open = (id: string, parts: Promise<void>): Promise<void> => {
    const ticket = latest.ask();
    return parts.then(() => {
      if (!latest.holds(ticket)) return;
      if (shown) built.splice(built.indexOf(shown), 1);   /* never two on one seat: the one shown before goes first */
      built.push(id); shown = id;
    });
  };
  return { open, built, latest, get shown() { return shown; } };
}
const later = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

describe('only the last request takes the seat (field3d/shared/latest.ts)', () => {
  it('a second scene opened while the first is still loading leaves one scene, the second', async () => {
    const s = seat();
    await Promise.all([s.open('a', later(20)), s.open('b', later(5))]);
    expect(s.built).toEqual(['b']);
  });
  it('whichever part arrives first, the answer is the same', async () => {
    const s = seat();
    await Promise.all([s.open('a', later(5)), s.open('b', later(20))]);
    expect(s.built).toEqual(['b']);
  });
  it('the same scene asked twice — a double click on its mark — is built once', async () => {
    const s = seat();
    await Promise.all([s.open('a', later(10)), s.open('a', later(10))]);
    expect(s.built).toEqual(['a']);
  });
  it('a request made after the first has been built replaces it', async () => {
    const s = seat();
    await s.open('a', later(1));
    await s.open('b', later(1));
    expect(s.built).toEqual(['b']);
    expect(s.shown).toBe('b');
  });
  it('a cancelled seat builds nothing that was on its way', async () => {
    const s = seat();
    const a = s.open('a', later(10));
    s.latest.cancel();
    await a;
    expect(s.built).toEqual([]);
  });
});
