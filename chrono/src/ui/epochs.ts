/* ui/epochs.ts — the films of the page, each one a door from the others (board A-10). The page opens one film at a time
   (`?era=` in its address, read by the page before the script: tools/pack.mjs); this names each by its cartridge's own title and
   years, so a door can stand in «Что посмотреть» without reading the other film. tests/epoch-door.test.ts holds these lines to
   each cartridge's era.json. */

export interface EpochDoor { id: string; title: string; years: string }

export const EPOCH_DOORS: readonly EpochDoor[] = [
  { id: 'war-1812', title: 'Отечественная война 1812 года', years: '1789–1815' },
  { id: 'revolution-1917', title: 'Путь к революции и Великая российская революция', years: '1867–1924' },
];

/** The doors to the other films the page can open: those of the list the page holds, without the one on the screen. */
export function otherEpochs(current: string, open: readonly string[]): EpochDoor[] {
  return EPOCH_DOORS.filter((e) => e.id !== current && open.includes(e.id));
}

/** The address of a film: the default one without `era`, any other with it; the rest of the address stays, the place (#…) goes. */
export function epochHref(id: string, fallback: string, search: string): string {
  const q = new URLSearchParams(search);
  if (id === fallback) q.delete('era'); else q.set('era', id);
  const s = q.toString();
  return s ? `?${s}` : '?';
}
