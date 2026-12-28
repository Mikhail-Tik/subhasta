import { diveStep, SLOW_FRAME } from '../../globe/flight';

// The globe and camp overlap. Advance their dissolve on the parent clock,
// using the same slow-frame rule as the descent to ground level (D-71).
function dissolve(node: HTMLElement, entering: boolean) {
  const duration = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : .72;
  let last = performance.now(), slow = 0, elapsed = 0;
  return new Promise<void>(done => {
    function frame(now: number) {
      const real = Math.max(0, (now - last) / 1000);
      last = now;
      slow = real > SLOW_FRAME ? slow + 1 : 0;
      elapsed += diveStep(real, real, slow);
      const u = duration ? Math.min(1, elapsed / duration) : 1;
      const mix = u * u * (3 - 2 * u);
      node.style.opacity = String(entering ? mix : 1 - mix);
      if (u < 1 && node.isConnected) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  });
}

// The field and the film keep their actual clocks, camera and focus under
// the dialog. The riding scene owns a separate input and WebGL lifetime.
export function courierDoor(host: HTMLElement, entry: HTMLElement) {
  const open = document.createElement('button');
  open.className = 'cg-entry-go';
  open.dataset.courier = '';
  open.innerHTML = '<span>Стать гонцом</span><small style="color:var(--gold)">27 августа</small>';
  const dialog = document.createElement('dialog');
  dialog.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;color:#f6e9ce';
  dialog.setAttribute('aria-label', 'Рассвет гонца');
  dialog.className = 'cg-courier';
  const backdrop = document.createElement('style');
  backdrop.textContent = 'dialog.cg-courier::backdrop{background:transparent}';
  let plan = false, closing = false, origin = '';
  function enter(forward = false) {
    if (dialog.open) return;
    const frame = document.createElement('iframe');
    frame.title = 'Рассвет гонца';
    frame.dataset.home = plan ? 'к плану' : 'к глобусу';
    frame.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;opacity:0';
    const waiting = document.createElement('button');
    waiting.style.cssText = 'position:absolute;bottom:5%;left:50%;transform:translateX(-50%);border:0;border-radius:3px;padding:.55em 1em;background:#14202ee0;color:inherit;font:clamp(.73rem,2vw,1rem) Georgia,serif;white-space:nowrap;cursor:pointer';
    waiting.textContent = 'Рассвет гонца  ·  27 августа 1812 года  ·  Esc — вернуться';
    const exit = async () => {
      if (closing) return;
      closing = true;
      await dissolve(dialog, false);
      frame.dispatchEvent(new Event('release'));
      dialog.close();
      dialog.replaceChildren();
      dialog.remove();
      dialog.style.opacity = '1';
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
      void dissolve(frame, true);
    }, { once: true });
    frame.addEventListener('failed', () => {
      waiting.textContent = 'Не удалось открыть сцену. Вернуться';
    });
    frame.style.pointerEvents = 'none';
    frame.src = location.pathname + '#courier';
    dialog.replaceChildren(backdrop, waiting, frame);
    host.append(dialog);
    dialog.showModal();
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
