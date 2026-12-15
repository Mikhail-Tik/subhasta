/* ui/fold.ts — every panel can be put away.

   A × in the panel's corner folds it into a small tab at the edge of the screen; the tab brings it back. The picture takes the
   room the panel leaves. The choice is kept for this viewer in this browser — and where the browser keeps nothing (a private
   window, a preview), the panel simply starts open. A teacher closes what the back rows cannot read and the class sees the field. */

export interface Fold {
  readonly folded: boolean;
  set(folded: boolean): void;
  readonly chip: HTMLButtonElement;
}

const KEY = (k: string): string => `cg-fold-${k}`;
const read = (k: string, dflt = false): boolean => { try { const v = localStorage.getItem(KEY(k)); return v === null ? dflt : v === '1'; } catch { return dflt; } };
const write = (k: string, on: boolean): void => {
  try { localStorage.setItem(KEY(k), on ? '1' : '0'); } catch { /* nothing is kept: it lasts this visit */ }
};

export interface FoldOptions {
  /** the name the choice is kept under */
  key: string;
  /** what the tab says: «Часы боя», «Вид и слои» */
  label: string;
  /** where the tab waits */
  host: HTMLElement;
  edge: 'left' | 'right';
  /** extra class for the tab, so a mode can hide it with its panel */
  chipClass?: string;
  onChange?: (folded: boolean) => void;
  /** put away until asked for, where the viewer has made no choice yet (the scene first) */
  startFolded?: boolean;
}

export function foldable(panel: HTMLElement, o: FoldOptions): Fold {
  const x = document.createElement('button');
  x.type = 'button'; x.className = 'cg-x'; x.textContent = '×';
  x.setAttribute('aria-label', `Убрать панель «${o.label}»`); x.title = 'Убрать панель';
  const chip = document.createElement('button');
  chip.type = 'button'; chip.className = `cg-chip cg-chip-${o.edge}${o.chipClass ? ` ${o.chipClass}` : ''}`;
  chip.textContent = o.label;
  chip.setAttribute('aria-label', `Вернуть панель «${o.label}»`);
  chip.hidden = true;
  panel.classList.add('cg-foldable');
  panel.append(x);
  o.host.append(chip);
  let folded = false;
  const set = (on: boolean): void => {
    if (on === folded) return;
    folded = on;
    panel.classList.toggle('cg-folded-away', on);
    chip.hidden = !on;
    write(o.key, on);
    o.onChange?.(on);
  };
  x.addEventListener('click', (e) => { e.stopPropagation(); set(true); chip.focus({ preventScroll: true }); });
  chip.addEventListener('click', (e) => { e.stopPropagation(); set(false); x.focus({ preventScroll: true }); });
  chip.addEventListener('pointerdown', (e) => e.stopPropagation());
  if (read(o.key, !!o.startFolded)) { folded = true; panel.classList.add('cg-folded-away'); chip.hidden = false; }
  return { get folded() { return folded; }, set, chip };
}
