// The field and the film keep their actual clocks, camera and focus under
// the dialog. The riding scene owns a separate input and WebGL lifetime.
export function courierDoor(host: HTMLElement, entry: HTMLElement) {
  const open = document.createElement('button');
  open.className = 'cg-entry-go';
  open.dataset.courier = '';
  open.innerHTML = '<span>Стать гонцом</span><small style="color:var(--gold)">27 августа</small>';
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#111928;overflow:hidden;color:#f6e9ce';
  dialog.setAttribute('aria-label', 'Рассвет гонца');
  const fade = (node: HTMLElement, from: number, to: number) =>
    node.animate([{ opacity: from }, { opacity: to }], {
      duration: matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : 720, easing: 'ease-in-out', fill: 'both',
    }).finished;
  let plan = false, closing = false, origin = '';
  function enter(forward = false) {
    if (dialog.open) return;
    const frame = document.createElement('iframe');
    frame.title = 'Рассвет гонца';
    frame.dataset.home = plan ? 'к плану' : 'к глобусу';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0';
    const waiting = document.createElement('button');
    waiting.style.cssText = 'position:absolute;inset:0;border:0;background:none;color:inherit;font:1.25rem Georgia,serif;cursor:pointer';
    waiting.textContent = 'Бородино  ·  27 августа 1812 года     ·     Esc — вернуться';
    const exit = async () => {
      if (closing) return;
      closing = true;
      await fade(dialog, 1, 0);
      frame.dispatchEvent(new Event('release'));
      dialog.close();
      dialog.replaceChildren();
      dialog.remove();
      dialog.getAnimations().forEach(a => a.cancel());
      closing = false;
    };
    const back = () => { if (!closing) history.back() };
    dialog.oncancel = e => { e.preventDefault(); back(); };
    waiting.onclick = back;
    const pop = () => {
      removeEventListener('popstate', pop);
      void exit();
    };
    if (!forward) {
      origin = location.href;
      // A lesson has a separate hash listener. Returning to its link
      // would restart the route. Keep that address on both entries.
      history.pushState({ courier: true }, '', location.hash.startsWith('#lesson-') ? origin : '#courier');
    }
    addEventListener('popstate', pop);
    frame.addEventListener('return', back);
    frame.addEventListener('ready', () => {
      if (closing) return;
      frame.style.pointerEvents = 'auto';
      waiting.remove();
      frame.focus();
      void fade(frame, 0, 1);
    }, { once: true });
    frame.addEventListener('failed', () => {
      waiting.textContent = 'Не удалось открыть сцену. Вернуться';
    });
    frame.style.pointerEvents = 'none';
    frame.src = location.pathname + '#courier';
    dialog.replaceChildren(waiting, frame);
    host.append(dialog);
    dialog.showModal();
    void fade(dialog, 0, 1).catch(() => { /* returned during the fade */ });
  }
  open.onclick = () => enter();
  addEventListener('popstate', e => {
    if (e.state?.courier && (location.hash === '#courier' || location.href === origin)) enter(true);
  });
  return {
    // Window dispatches hashchange to the router before a later capture
    // listener. The plan is already open at its exact minute and camera.
    restored(event: HashChangeEvent) {
      return event.oldURL.endsWith('#courier') && event.newURL === origin;
    },
    get active() { return dialog.open },
    place(show: boolean, onPlan: boolean) {
      if (!show) { if (open.isConnected) open.remove(); return }
      if (open.isConnected && plan === onPlan) return;
      plan = onPlan;
      open.style.cssText = 'padding:.7rem 1rem;background:#17212ce0;border-color:var(--gold);' +
        (plan ? 'position:absolute;top:calc(var(--top) + 4.7rem);left:var(--side);z-index:3' : 'margin-top:.35rem');
      (plan ? host : entry).append(open);
    },
  };
}
