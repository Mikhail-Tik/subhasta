/* ui/dock.ts — the main window.

   The scene — the globe, a battle's plan, the ground at 1:1 — keeps the whole screen. Everything else is a tab in one thin strip
   at the top, as the tabs of a window are: a tab opens one sheet over the scene (at the right on a wide screen; from the foot on
   a phone, with a handle to pull it down), × or Esc puts it away, and another tab takes its place — never two at once. The strip
   also says where the eye is (the globe, a battle, its ground: each a step back) and carries the switches that clear the screen.
   On a phone every tab fits the width: short names, and the rarer ones under «Ещё», a sheet of its own. The dock only frames what
   its owners give it; nothing opens by itself.

   A card that another part of the page puts up by itself — a figure looked at on the pause (`.cg-g-inspect`), a person
   (`.cg-person-card`) — is a sheet too: it takes the sheet's place and look (dock.css), gets a × when it has none, Esc puts it
   away, and it and the dock's own sheet are never open together. Putting it away clicks its own × when it has one, else hides
   it; either way it hears `cg-close`. */
const OUTSIDE = '.cg-g-inspect, .cg-person-card:not(.cg-sheet .cg-person-card)';
const OWN_X = '.cg-x:not(.cg-outside-x), .cg-g-x, .cg-pc-x, [data-close]';

export interface Sheet {
  id: string;
  /** the tab's name in the strip */
  label: string;
  /** the sheet's own name in its head and under «Ещё», when the tab's is a short one («О проекте» — «О проекте и источниках») */
  title?: string;
  /** its name on a phone, where the strip has room for short ones */
  short?: string;
  /** on a phone the tab waits under «Ещё» (asked again on every refresh) */
  more?(): boolean;
  /** a line under the pointer */
  hint?: string;
  /** what the sheet shows; a function when its owner is made later (the reading room) */
  panel: HTMLElement | (() => HTMLElement | null | undefined);
  /** offered now: asked again on every refresh */
  shown?(): boolean;
  /** the owner draws its content: called once the sheet is in the frame (and again when its tab is pressed while open) */
  open?(): void;
  /** the owner is told the sheet was put away */
  close?(): void;
  /** no tab of its own: it stands in the strip only while it is open (a record picked on the ground) */
  transient?: boolean;
  /** the reading room: a wider sheet that scrolls inside itself */
  room?: boolean;
  /** where its tab stands in the strip (smaller first), so the tabs keep their places as the views change */
  order?: number;
}

/** A switch the strip carries that a phone keeps under «Ещё»: its name and what it does. */
export interface Extra { label: string; run(): void; pressed?: boolean; href?: string }

export interface PathStep {
  label: string;
  /** a step back: absent on the step where the eye is */
  go?(): void;
  /** a switch between two views of the same place (План · Земля 1:1): pressed when it is the view shown */
  pressed?: boolean;
  /** kept on a phone, where the path shows only the way back */
  keep?: boolean;
  /** a view not made yet: shown, not pressable (Земля 1:1 — в работе) */
  wip?: string;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

export class Dock {
  /** the one sheet */
  readonly frame = el('section', 'cg-sheet cg-panel');
  private readonly body = el('div', 'cg-sheet-body');
  private readonly name = el('p', 'cg-sheet-name');
  private readonly x = el('button', 'cg-sheet-x', '×');
  private readonly grip = el('div', 'cg-sheet-grip');
  private readonly sheets = new Map<string, { s: Sheet; tab: HTMLButtonElement | null }>();
  private cur: string | null = null;
  /* «Ещё»: on a phone, the tabs that wait there and the strip's switches, as one list */
  private readonly moreList = el('nav', 'cg-more');
  /** the switches a phone keeps under «Ещё» (the page's: «Только поле», «Проектор», the way to Subhasta) */
  extras: () => Extra[] = () => [];
  /* while the dock itself opens or closes an owner's sheet, the owner's own news of it is not news */
  private quiet = false;
  private readonly narrow = matchMedia('(max-width:760px),(max-aspect-ratio:4/5)');
  /** told when the sheet opens, closes or changes size: the scene moves aside by half of it */
  onLayout: () => void = () => {};

  constructor(private readonly root: HTMLElement, private readonly path: HTMLElement, private readonly tabs: HTMLElement) {
    this.frame.id = 'cg-sheet';
    this.frame.setAttribute('role', 'region');
    this.frame.classList.add('cg-sheet-shut');
    this.frame.setAttribute('aria-hidden', 'true');
    this.x.type = 'button'; this.x.setAttribute('aria-label', 'Закрыть лист (Esc)'); this.x.title = 'Закрыть (Esc)';
    this.x.addEventListener('click', () => this.close());
    this.grip.setAttribute('aria-hidden', 'true');
    this.grip.append(el('i'));
    /* the sheet's head: its tab's name and × */
    const head = el('header', 'cg-sheet-head');
    head.append(this.name, this.x);
    this.frame.append(this.grip, head, this.body);
    root.append(this.frame);
    this.tabs.setAttribute('role', 'group'); this.tabs.setAttribute('aria-label', 'Вкладки');
    this.pull();
    this.moreList.setAttribute('aria-label', 'Ещё');
    this.add({ id: 'more', label: 'Ещё', order: 95, panel: this.moreList, hint: 'Остальные вкладки и переключатели',
      shown: () => this.narrow.matches && this.moreItems().length > 0, open: () => this.drawMore() });
    /* Esc puts the sheet away before anything else hears it (the ground's own Esc brings back the panels it cleared); a card put
       up from outside goes first, being the newer */
    addEventListener('keydown', (e) => {
      if (e.key !== 'Escape' || e.metaKey || e.ctrlKey || e.altKey) return;
      const out = this.outsideShown();
      if (!out.length && !this.cur) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (out.length) this.closeOutside(out[out.length - 1]!); else this.close();
    }, true);
    /* the cards from outside: watched as they come and go (the ground's marks, redrawn every frame, are not looked into) */
    new MutationObserver((ms) => {
      for (const m of ms) {
        const t = m.target as Element;
        const hit = m.type === 'attributes' ? !!t.matches?.(OUTSIDE)
          : !t.closest?.('.cg-g-marks') && (!!t.closest?.(OUTSIDE) || [...m.addedNodes, ...m.removedNodes].some((n) => n instanceof Element && (n.matches(OUTSIDE) || !!n.querySelector(OUTSIDE))));
        if (hit) { this.outsideChanged(); return; }
      }
    }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    addEventListener('resize', () => this.layout());
    this.narrow.addEventListener?.('change', () => { this.refresh(); this.layout(); });
  }

  /** The sheet open now, or null. */
  get current(): string | null { return this.cur; }
  /** The box the sheet takes, or null. */
  get rect(): DOMRect | null { return this.cur ? this.frame.getBoundingClientRect() : null; }
  /** The sheet's size as laid out (not where its slide has it this instant) — the dock's own or a card from outside — or null. */
  get size(): { w: number; h: number; side: boolean } | null {
    const e = this.cur ? this.frame : this.outsideShown()[0];
    return e ? { w: e.offsetWidth, h: e.offsetHeight, side: !this.narrow.matches } : null;
  }
  /** A tab's own button (the reading room writes its count into it). */
  button(id: string): HTMLButtonElement | null { return this.sheets.get(id)?.tab ?? null; }

  add(s: Sheet): void {
    this.remove(s.id);
    const tab = el('button', `cg-dt${s.transient ? ' cg-dt-transient' : ''}`);
    tab.type = 'button'; tab.dataset.sheet = s.id; tab.dataset.order = String(s.order ?? 100);
    tab.append(el('span', 'cg-dt-l', s.label), el('span', 'cg-dt-s', s.short ?? s.label));
    if (s.hint) tab.title = s.hint;
    tab.setAttribute('aria-controls', 'cg-sheet'); tab.setAttribute('aria-expanded', 'false');
    tab.addEventListener('click', () => { if (this.cur === s.id) this.close(); else this.open(s.id); });
    const after = [...this.tabs.children].find((t) => Number((t as HTMLElement).dataset.order ?? 100) > (s.order ?? 100));
    this.tabs.insertBefore(tab, after ?? null);
    this.sheets.set(s.id, { s, tab });
    this.refresh();
  }
  /** Takes a sheet and its tab away (its owner is gone: the ground was left). */
  remove(id: string): void {
    const e = this.sheets.get(id);
    if (!e) return;
    if (this.cur === id) this.close();
    e.tab?.remove();
    const p = typeof e.s.panel === 'function' ? null : e.s.panel;
    /* a panel shared by other sheets (the reading room) stays; one of its own goes with it */
    if (p && ![...this.sheets.values()].some((o) => o !== e && o.s.panel === p)) p.remove();
    this.sheets.delete(id);
  }

  open(id: string): void {
    const e = this.sheets.get(id);
    if (!e) return;
    if (this.cur === id) { this.calm(() => e.s.open?.()); return; }
    const panel = this.panelOf(e.s);
    if (!panel) return;
    const prev = this.cur ? this.sheets.get(this.cur) : null;
    /* one sheet at a time: a card put up from outside gives way */
    for (const o of this.outsideShown()) this.closeOutside(o);
    this.calm(() => {
      /* the reading room keeps itself open when only its tab changes; any other sheet is put away */
      if (prev && this.panelOf(prev.s) !== panel) prev.s.close?.();
      this.cur = id;
      this.show(panel, e.s);
      e.s.open?.();
    });
    this.after();
    if (!this.frame.contains(document.activeElement)) this.x.focus({ preventScroll: true });
  }
  close(): void {
    const id = this.cur;
    if (!id) return;
    const e = this.sheets.get(id);
    const had = this.frame.contains(document.activeElement);
    this.cur = null;
    this.calm(() => e?.s.close?.());
    this.hide();
    this.after();
    if (had && e?.tab && !e.tab.hidden) e.tab.focus({ preventScroll: true });
  }
  toggle(id: string): void { if (this.cur === id) this.close(); else this.open(id); }
  /** A sheet's panel came in after the sheet was opened (its part of the page was read): the open sheet shows it in place of its
   *  waiting line. */
  renew(id: string): void {
    const e = this.sheets.get(id), panel = e ? this.panelOf(e.s) : null;
    if (!e || !panel || this.cur !== id) return;
    this.show(panel, e.s);
    this.after();
  }

  /** The owner opened (or put away) its sheet by itself — the reading room from a pin on the globe, its own Esc or a link inside
   *  it: the strip follows. */
  mark(id: string | null): void {
    if (this.quiet) return;
    if (id === null) {
      const e = this.cur ? this.sheets.get(this.cur) : null;
      if (e?.s.room) { this.cur = null; this.hide(); this.after(); }
      return;
    }
    if (this.cur === id) return;
    const e = this.sheets.get(id);
    const panel = e ? this.panelOf(e.s) : null;
    if (!e || !panel) return;
    const prev = this.cur ? this.sheets.get(this.cur) : null;
    this.calm(() => { if (prev && this.panelOf(prev.s) !== panel) prev.s.close?.(); });
    this.cur = id;
    this.show(panel, e.s);
    this.after();
  }

  /** Asks every tab whether it is offered now; a sheet no longer offered is put away. */
  refresh(): void {
    for (const [id, { s, tab }] of this.sheets) {
      if (id === 'more') continue;
      const on = s.transient ? this.cur === id : (s.shown?.() ?? true);
      if (tab) { tab.hidden = !on; tab.dataset.more = s.more?.() ? '1' : ''; }
      if (!on && this.cur === id && !s.transient) this.close();
    }
    /* «Ещё» last: it is offered while something waits under it */
    const more = this.sheets.get('more');
    if (more?.tab) { const on = more.s.shown?.() ?? false; more.tab.hidden = !on; if (!on && this.cur === 'more') this.close(); }
    if (this.cur === 'more') this.drawMore();
    this.sync();
  }
  /** What waits under «Ещё» on a phone: the tabs that go there now, then the page's switches. */
  private moreItems(): { label: string; run(): void; on?: boolean; href?: string }[] {
    const out: { label: string; run(): void; on?: boolean; href?: string }[] = [];
    for (const [id, { s }] of this.sheets) {
      if (id === 'more' || s.transient || !(s.shown?.() ?? true) || !s.more?.()) continue;
      out.push({ label: s.title ?? s.label, run: () => this.open(id), on: this.cur === id });
    }
    for (const x of this.extras()) out.push({ label: x.label, run: () => { this.close(); x.run(); }, on: !!x.pressed, ...(x.href ? { href: x.href } : {}) });
    return out;
  }
  private drawMore(): void {
    this.moreList.replaceChildren();
    for (const it of this.moreItems()) {
      const b = it.href ? el('a', 'cg-more-it', it.label) as HTMLAnchorElement : el('button', 'cg-more-it', it.label);
      if (b instanceof HTMLAnchorElement) b.href = it.href!; else { b.type = 'button'; b.addEventListener('click', () => it.run()); }
      if (it.on) b.setAttribute('aria-pressed', 'true');
      this.moreList.append(b);
    }
  }

  /** Where the eye is, as steps back: Subhasta · Глобус › Бородинское сражение › План | Земля 1:1. */
  setPath(steps: PathStep[], home?: HTMLElement): void {
    this.path.replaceChildren();
    if (home) { home.classList.add('cg-keep'); this.path.append(home); }
    let switchBox: HTMLElement | null = null;
    for (const s of steps) {
      if (s.pressed !== undefined) {
        /* two views of one place stand side by side as one switch, kept on a phone */
        if (!switchBox) {
          switchBox = el('span', 'cg-crumb-switch cg-keep'); switchBox.setAttribute('role', 'group'); switchBox.setAttribute('aria-label', 'Вид поля');
          if (this.path.childElementCount) this.path.append(el('i', 'cg-crumb-sep', '›'));
          this.path.append(switchBox);
        }
        const b = el('button', `cg-crumb${s.wip ? ' cg-crumb-wip' : ''}`, s.label);
        b.type = 'button'; b.setAttribute('aria-pressed', String(s.pressed));
        if (s.wip) { b.disabled = true; b.title = s.wip; b.append(el('small', '', ' — в работе')); }
        else if (s.go && !s.pressed) b.addEventListener('click', () => s.go!());
        switchBox.append(b);
        continue;
      }
      switchBox = null;
      if (this.path.childElementCount) this.path.append(el('i', `cg-crumb-sep${s.keep ? ' cg-keep' : ''}`, '›'));
      if (s.go) {
        const b = el('button', `cg-crumb${s.keep ? ' cg-keep' : ''}`, s.label);
        b.type = 'button'; b.title = `Назад: ${s.label}`;
        b.addEventListener('click', () => s.go!());
        this.path.append(b);
      } else this.path.append(el('span', `cg-crumb cg-crumb-here${s.keep ? ' cg-keep' : ''}`, s.label));
    }
    this.path.hidden = !this.path.childElementCount;
  }

  /* ───────── inside ───────── */
  private panelOf(s: Sheet): HTMLElement | null { return (typeof s.panel === 'function' ? s.panel() : s.panel) ?? null; }
  private calm(fn: () => void): void { const was = this.quiet; this.quiet = true; try { fn(); } finally { this.quiet = was; } }
  private show(panel: HTMLElement, s: Sheet): void {
    if (panel.parentElement !== this.body) this.body.append(panel);
    for (const c of this.body.children) c.classList.toggle('cg-sheet-on', c === panel);
    this.frame.classList.toggle('cg-sheet-room', !!s.room);
    this.frame.classList.remove('cg-sheet-shut');
    this.frame.setAttribute('aria-hidden', 'false');
    this.frame.setAttribute('aria-label', s.title ?? s.label);
    this.name.textContent = s.title ?? s.label;
    if (!s.room) this.body.scrollTop = 0;
  }
  private hide(): void {
    this.frame.classList.add('cg-sheet-shut');
    this.frame.setAttribute('aria-hidden', 'true');
    this.frame.style.removeProperty('transform');
  }
  private after(): void { this.refresh(); this.layout(); }
  private sync(): void {
    /* a tab that waits under «Ещё» on a phone lights «Ещё» while its sheet is open */
    const under = !!this.cur && this.cur !== 'more' && !!this.sheets.get(this.cur)?.s.more?.();
    for (const [id, { tab }] of this.sheets) {
      if (!tab) continue;
      const on = this.cur === id || (id === 'more' && under && this.narrow.matches);
      tab.setAttribute('aria-expanded', String(this.cur === id));
      tab.classList.toggle('cg-dt-on', on);
    }
  }
  /** The room the sheet takes — the dock's own or a card from outside — told to the page (the scene moves aside) and to the
   *  styles (the time strip makes way). */
  private layout(): void {
    const r = this.root, e = this.cur ? this.frame : this.outsideShown()[0], narrow = this.narrow.matches;
    r.classList.toggle('cg-open-panel', !!e && !narrow);
    r.classList.toggle('cg-open-sheet', !!e && narrow);
    if (!e) { r.style.removeProperty('--panel'); r.style.removeProperty('--sheet-h'); this.onLayout(); return; }
    r.style.setProperty('--panel', narrow ? '0px' : `${e.offsetWidth}px`);
    r.style.setProperty('--sheet-h', narrow ? `${e.offsetHeight}px` : '0px');
    this.onLayout();
  }
  /* ───────── cards from outside ───────── */
  private outsideShown(): HTMLElement[] {
    return [...this.root.querySelectorAll<HTMLElement>(OUTSIDE)].filter((e) => !e.hidden && !e.closest('[hidden]') && getComputedStyle(e).display !== 'none');
  }
  private outsideChanged(): void {
    const shown = this.outsideShown();
    for (const e of shown) {
      if (e.querySelector(`.cg-sheet-x, ${OWN_X}`)) continue;
      const x = el('button', 'cg-sheet-x cg-outside-x', '×');
      x.type = 'button'; x.setAttribute('aria-label', 'Закрыть (Esc)'); x.title = 'Закрыть (Esc)';
      x.addEventListener('click', () => this.closeOutside(e));
      e.prepend(x);
    }
    /* one sheet at a time: the dock's own gives way to a card that has just come up */
    if (shown.length && this.cur) this.close();
    this.layout();
  }
  /** Puts a card from outside away: its own × when it has one, else hidden; it hears `cg-close` either way. */
  private closeOutside(e: HTMLElement): void {
    const own = e.querySelector<HTMLElement>(OWN_X);
    if (own) own.click();
    if (this.outsideShown().includes(e)) e.hidden = true;
    e.dispatchEvent(new CustomEvent('cg-close', { bubbles: true }));
    this.layout();
  }
  /** On a phone the sheet is pulled down by its handle (or its top edge) and goes away past a quarter of its height. */
  private pull(): void {
    let start: { y: number; t: number; id: number } | null = null, dy = 0;
    const down = (e: PointerEvent): void => {
      if (!this.narrow.matches || !this.cur) return;
      start = { y: e.clientY, t: e.timeStamp, id: e.pointerId }; dy = 0;
      this.grip.setPointerCapture(e.pointerId);
      this.frame.classList.add('cg-sheet-drag');
    };
    this.grip.addEventListener('pointerdown', down);
    this.grip.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id) return;
      dy = Math.max(0, e.clientY - start.y);
      this.frame.style.transform = `translateY(${dy}px)`;
    });
    const up = (e: PointerEvent): void => {
      if (!start || e.pointerId !== start.id) return;
      const fast = dy / Math.max(1, e.timeStamp - start.t) > 0.6, h = this.frame.getBoundingClientRect().height;
      start = null;
      this.frame.classList.remove('cg-sheet-drag');
      if (dy > h * 0.25 || (fast && dy > 24)) this.close();
      else this.frame.style.removeProperty('transform');
    };
    this.grip.addEventListener('pointerup', up); this.grip.addEventListener('pointercancel', up);
  }
}
