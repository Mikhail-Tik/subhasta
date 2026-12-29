/* subjects/kept.ts — the notebook: the sheets the viewer has earned, in the order he earned them, kept on his own device; and what in
   the laboratory says that a trial is done. A sheet comes only after the trial, never before. */
const KEY = 'chrono.notebook';
let here: string[] | null = null;
export function kept(): string[] {
  if (here) return here;
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]') as unknown; here = Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []; } catch { here = []; /* a page without storage keeps them for the visit */ }
  return here;
}
/** true when the sheet is new */
export function keep(sheet: string): boolean {
  const all = kept();
  if (all.includes(sheet)) return false;
  all.push(sheet);
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* the visit keeps it */ }
  return true;
}

/** What the table knows of itself (src/lomonosov: `window.__lab`), as far as this asks: the weighings written in the journal. */
interface Journal { bench?: { trial?: { first(): unknown; after(): unknown; of1756(what: 'sealed' | 'fired' | 'open'): unknown }; melt?: { done: boolean } } }
/** the trials that are done on the table now: copper weighed before the fire and cool after it; the vessel weighed sealed and again after the fire; three glasses in the mosaic */
export function doneNow(lab: Journal | undefined): string[] {
  const b = lab?.bench, out: string[] = [];
  if (b?.trial) { if (b.trial.first() && b.trial.after()) out.push('copper'); if (b.trial.of1756('sealed') && b.trial.of1756('fired')) out.push('vessel'); }
  if (b?.melt?.done) out.push('glass');
  return out;
}
/** Calls once for each trial that comes to its end while the place is open. The place may also say so itself: `chrono:trial`, the trial's id in `detail`. */
export function watch(done: (trial: string) => void): () => void {
  const said = new Set<string>(), off = new AbortController();
  const tell = (id: string): void => { if (!said.has(id)) { said.add(id); done(id); } };
  const timer = setInterval(() => { for (const id of doneNow((window as { __lab?: Journal }).__lab)) tell(id); }, 700);
  /* said by the place itself: each time it is done, for the viewer may do it twice */
  addEventListener('chrono:trial', (e) => { const id = (e as CustomEvent<unknown>).detail; if (typeof id === 'string') { said.add(id); done(id); } }, { signal: off.signal });
  return () => { clearInterval(timer); off.abort(); };
}
