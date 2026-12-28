/* ui/descent.ts — «От большого к малому» (board A-37, a trial): one way down from the Earth of a year to a man in it, and back
   up the same way. The page does not change: the globe flies, the field comes up under it, the eyes become a man's. Four stops,
   like the marks of an altimeter; at each only what has a meaning at that height, in a few words:
   - the Earth of the year: who ruled where (the globe's own medallions of the sovereigns), and what else went on that day;
   - the country: the roads the armies walked, each ribbon as wide as its men (Minard's count, 1869);
   - the field: the battle on its own measured ground;
   - the man: the eyes of one who stood there.
   The chapters, the film and the buttons stay where they were, a step back (the shell's class `cg-spusk`): nothing is taken away. */

/** A stop's id: Borodino's four, or the rungs of another scene's ladder (ui/ladders.ts). */
export type Stop = string;
export interface StopMark { id: Stop; name: string }
export const STOPS: StopMark[] = [
  { id: 'earth', name: 'Земля' },
  { id: 'country', name: 'Россия' },
  { id: 'field', name: 'Поле' },
  { id: 'person', name: 'Человек' },
];

/** What a stop says: a big line (a year, a place) and up to three small ones; each small line may name its source. */
export interface StopText { big: string; small: { text: string; source?: string }[] }

export interface DescentActions {
  go(stop: Stop): void;
  /** back to the chapters and the film (the descent steps aside, nothing closes) */
  leave(): void;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

export class Descent {
  readonly element = el('nav', 'cg-ds');
  /** On the ground: a dusk from the left edge of the screen under the words (no patch under each line). */
  private readonly dusk = el('div', 'cg-ds-dusk');
  private readonly marks = new Map<Stop, HTMLButtonElement>();
  private readonly big = el('p', 'cg-ds-big');
  private readonly small = el('ul', 'cg-ds-small');
  private readonly hint = el('p', 'cg-ds-hint');
  private here: Stop;
  private busy = false;

  constructor(host: HTMLElement, private readonly act: DescentActions, private readonly stops: readonly StopMark[] = STOPS) {
    this.here = stops[0]!.id;
    this.element.setAttribute('aria-label', 'Спуск: от Земли к человеку');
    this.element.setAttribute('data-keepout', '');
    const rail = el('ol', 'cg-ds-rail');
    for (const s of this.stops) {
      const li = el('li'), b = el('button', 'cg-ds-stop');
      b.type = 'button';
      b.append(el('i', 'cg-ds-dot'), el('span', 'cg-ds-name', s.name));
      b.addEventListener('click', () => this.go(s.id));
      li.append(b); rail.append(li);
      this.marks.set(s.id, b);
    }
    const out = el('button', 'cg-ds-out', 'Главы и фильм');
    out.type = 'button';
    out.addEventListener('click', () => this.act.leave());
    const words = el('div', 'cg-ds-words');
    words.setAttribute('aria-live', 'polite');
    words.append(this.big, this.small);
    this.element.append(rail, words, this.hint, out);
    this.dusk.setAttribute('aria-hidden', 'true');
    host.append(this.dusk, this.element);
    addEventListener('keydown', this.keys);
    addEventListener('pointermove', this.edge, { passive: true });
    this.mark();
  }

  get stop(): Stop { return this.here; }
  /** the last stop (the man, the table): the one where the eyes are a person's */
  get last(): Stop { return this.stops[this.stops.length - 1]!.id; }

  /** Down or up one stop (PageDown, PageUp: the arrows walk on the ground) */
  step(dir: 1 | -1): void {
    const i = this.stops.findIndex((s) => s.id === this.here) + dir;
    const s = this.stops[i];
    if (s) this.go(s.id);
  }

  go(stop: Stop): void {
    if (this.busy && stop === this.here) return;
    this.here = stop;
    this.mark();
    this.act.go(stop);
  }

  /** the page says where the descent stands (a stop reached by itself, as on a page opened at an address) */
  at(stop: Stop): void { this.here = stop; this.mark(); }

  /** the words of the stop the page has reached */
  say(t: StopText): void {
    this.big.textContent = t.big;
    this.small.replaceChildren(...t.small.map((l) => {
      const li = el('li', '', l.text);
      if (l.source) { li.title = l.source; li.append(el('small', 'cg-ds-src', l.source)); }
      return li;
    }));
  }

  /** a stop on its way in (its ground loading): the mark breathes */
  wait(on: boolean): void { this.busy = on; this.element.classList.toggle('cg-ds-wait', on); }

  /** The pointer near the top or the bottom edge of the screen: the page's bars, hidden in the man's eyes, may come back. */
  private readonly edge = (e: PointerEvent): void => {
    const near = e.clientY < 120 || e.clientY > innerHeight - 120;
    document.documentElement.classList.toggle('cg-spusk-edge', near);
  };
  dispose(): void {
    removeEventListener('keydown', this.keys); removeEventListener('pointermove', this.edge);
    document.documentElement.classList.remove('cg-spusk-edge'); this.dusk.remove(); this.element.remove();
  }

  private mark(): void {
    const i = this.stops.findIndex((s) => s.id === this.here);
    this.stops.forEach((s, k) => {
      const b = this.marks.get(s.id)!;
      b.classList.toggle('cg-ds-on', k === i);
      b.classList.toggle('cg-ds-past', k < i);
      b.setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    const next = this.stops[i + 1], prev = this.stops[i - 1];
    this.hint.textContent = [next ? `ниже — ${next.name.toLowerCase()} (PgDn)` : '', prev ? `выше — ${prev.name.toLowerCase()} (PgUp)` : ''].filter(Boolean).join(' · ');
  }

  private readonly keys = (e: KeyboardEvent): void => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target as HTMLElement | null;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.key === 'PageDown') { e.preventDefault(); this.step(1); }
    else if (e.key === 'PageUp') { e.preventDefault(); this.step(-1); }
  };
}
