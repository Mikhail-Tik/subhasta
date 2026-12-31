/* klass/drag.ts — перетащить строку урока: мышью за всю строку, пальцем за ручку. Отпустил на строке — урок встал рядом, на кнопке
   четверти — в её конец. Esc и отпускание мимо ничего не меняют. То же самое без перетаскивания делает кнопка «Перенести». */
export interface Drop { after: string }
export function dragRows(list: HTMLElement, quarters: HTMLElement, onRow: (id: string, d: Drop) => void, onQuarter: (id: string, q: number) => void): void {
  const rows = (): HTMLElement[] => [...list.querySelectorAll<HTMLElement>('[data-row]')];
  list.addEventListener('pointerdown', (e) => {
    const target = e.target as HTMLElement, row = target.closest<HTMLElement>('[data-row]');
    if (!row || e.button || target.closest('button,select,a') || (e.pointerType !== 'mouse' && !target.closest('.kl-grip'))) return;
    const id = row.dataset.row!, y0 = e.clientY, x0 = e.clientX, top0 = scrollY;
    let on = false, x = x0, y = y0, after: string | undefined, quarter: HTMLElement | null = null, tick = 0;
    e.preventDefault();
    const clear = (): void => { for (const r of rows()) delete r.dataset.mark; quarter?.removeAttribute('data-over'); };
    const show = (): void => {
      row.style.transform = `translate(${x - x0}px,${y - y0 + scrollY - top0}px)`;
      clear();
      after = undefined;
      row.toggleAttribute('data-away', y < quarters.getBoundingClientRect().bottom + row.offsetHeight / 2);
      quarter = [...quarters.querySelectorAll<HTMLElement>('[data-q]')].find((b) => { const r = b.getBoundingClientRect(); return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom; }) ?? null;
      if (quarter) { quarter.dataset.over = ''; return; }
      const others = rows().filter((r) => r !== row), box = list.getBoundingClientRect();
      if (x < box.left - 40 || x > box.right + 40 || !others.length) return;
      const below = others.findIndex((r) => { const b = r.getBoundingClientRect(); return y < b.top + b.height / 2; });
      if (below === 0) { others[0]!.dataset.mark = 'top'; after = ''; return; }
      const prev = others[(below < 0 ? others.length : below) - 1]!;
      prev.dataset.mark = 'bottom';
      after = prev.dataset.row!;
    };
    /* у края окна страница подъезжает сама */
    const creep = (): void => {
      const d = y < 70 ? y - 70 : y > innerHeight - 70 ? y - innerHeight + 70 : 0;
      if (d) { scrollBy(0, d / 5); show(); }
      tick = requestAnimationFrame(creep);
    };
    const move = (m: PointerEvent): void => {
      if (m.pointerId !== e.pointerId) return;
      x = m.clientX; y = m.clientY;
      if (!on && Math.hypot(x - x0, y - y0) < 5) return;
      if (!on) { on = true; row.dataset.drag = ''; tick = requestAnimationFrame(creep); }
      show();
    };
    const end = (keep: boolean): void => {
      cancelAnimationFrame(tick);
      removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', off); removeEventListener('keydown', key);
      const q = quarter, a = after;
      clear();
      delete row.dataset.drag;
      row.removeAttribute('data-away');
      row.style.transform = '';
      if (!on || !keep) return;
      if (q) onQuarter(id, +q.dataset.q!); else if (a !== undefined) onRow(id, { after: a });
    };
    const up = (m: PointerEvent): void => { if (m.pointerId === e.pointerId) end(true); };
    const off = (m: PointerEvent): void => { if (m.pointerId === e.pointerId) end(false); };
    const key = (k: KeyboardEvent): void => { if (k.key === 'Escape') end(false); };
    addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', off); addEventListener('keydown', key);
  });
}
