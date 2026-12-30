/* Z-10. Only the camp beyond Tarutino. The room owns its camera, marks,
   sheet, shortcuts and controls. Keep their live nodes (and their state). */
import style from './styles/bivouac.css?inline';

type Visit = { invited: boolean; pinned: boolean };
const idle = 3000;

function node<K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, label = '') {
  const e = document.createElement(tag);
  e.className = cls;
  e.textContent = label;
  return e;
}

function button(cls: string, label: string, action: () => void) {
  const b = node('button', cls, label);
  b.type = 'button';
  b.onclick = action;
  return b;
}

/** A route can mount after selection. Observe only mounting and this door,
 * never the moving marks or the room's frame counter throughout a visit. */
export function tarutinoVisit(host: HTMLElement, rail: HTMLElement, fold: (open: boolean) => void, home: () => void) {
  const visit: Visit = { invited: false, pinned: false };
  let room: HTMLElement | null = null, leave: (() => void) | undefined;
  const update = () => {
    const here = room?.querySelector('.rm-doors [data-space="bivouac"][aria-pressed="true"]');
    if (room && here) leave ??= camp(room, rail, fold, home, visit);
    else { leave?.(); leave = undefined; }
  };
  const door = new MutationObserver(update);
  const mount = () => {
    const next = host.querySelector<HTMLElement>('.rm-host .rm');
    if (next === room) return;
    door.disconnect();
    leave?.(); leave = undefined;
    room = next;
    const b = room?.querySelector('.rm-doors [data-space="bivouac"]');
    if (b) door.observe(b, { attributes: true, attributeFilter: ['aria-pressed'] });
    update();
  };
  const arrival = new MutationObserver(mount);
  arrival.observe(host, { childList: true });
  mount();
  return () => { arrival.disconnect(); door.disconnect(); leave?.(); };
}

function camp(room: HTMLElement, rail: HTMLElement, fold: (open: boolean) => void, home: () => void, visit: Visit) {
  const get = (selector: string) => room.querySelector<HTMLElement>(selector)!;
  const head = get('.rm-head'), quest = get('.rm-quest'), bar = get('.rm-bar'), doors = get('.rm-doors');
  const sheet = get('.rm-sheet'), pack = get('.rm-mark[data-item="ranets"]'), chair = get('.rm-mark[data-item="chair"]');
  const canvas = room.parentElement!.querySelector('canvas')!;
  const scope = new AbortController(), { signal } = scope;
  const css = node('style', '', style), place = node('div', 'bv-place');
  place.append(node('strong', '', 'Тарутино'), node('span', '', 'Бивак · 5 октября 1812'));
  const invite = node('span', 'bv-invite');
  invite.append(node('strong', '', 'Что в ранце?'), node('span', '', 'Нажмите на золотую точку'));
  const edge = node('div', 'bv-edge'), panel = node('nav', 'bv-panel');
  panel.id = 'bv-panel';
  panel.setAttribute('aria-label', 'Бивак за деревней');
  panel.hidden = true;
  const pin = button('bv-pin', 'Закрепить', () => setPinned(!visit.pinned));
  const more = button('bv-more', 'Ещё', () => showPanel(!!panel.hidden));
  more.setAttribute('aria-controls', panel.id);
  more.setAttribute('aria-expanded', 'false');
  edge.append(button('bv-home', 'К глобусу', home), pin, more);
  room.prepend(css, place, edge, panel);
  room.classList.add('bv');
  const section = (label: string) => {
    const section = node('details', 'bv-section');
    section.name = 'bv-pages';
    section.append(node('summary', '', label));
    panel.append(section);
    return section;
  };
  const where = section('Где я'), what = section('Что сделать'), near = section('Что рядом');
  where.append(node('p', 'bv-guest', 'Вы в гостях у солдат за деревней.'));
  const items = node('div', 'bv-items');
  for (const item of [pack, chair]) items.append(button('', item.textContent!, () => { showPanel(false); item.click(); }));
  const trail = node('details', 'bv-trail');
  trail.append(node('summary', '', 'Расследование на улице'));
  const continueCase = button('', 'На улицу Тарутина', () => doors.querySelector<HTMLElement>('[data-space=street]')!.click());
  what.append(node('p', 'bv-guest', 'Вещь можно взять в руки.'), items, trail);
  const places = node('div', 'bv-places');
  near.append(places, button('', 'Города и годы', () => { showPanel(false); fold(true); }));
  panel.append(button('bv-back', 'Назад к костру', () => { showPanel(false); more.focus(); }));

  // Only move controls while the index is open. A placeholder records the
  // exact sibling, including that of the doors inside the original bar.
  const restore: (() => void)[] = [];
  function put(part: HTMLElement, to: HTMLElement) {
    const slot = document.createComment('bivouac');
    part.replaceWith(slot);
    to.append(part);
    restore.unshift(() => slot.replaceWith(part));
  }
  function showPanel(open: boolean) {
    if (panel.hidden === !open) return;
    if (open) {
      dismiss(); fold(false);
      put(head, where);
      put(quest, trail);
      trail.append(continueCase);
      put(bar, what);
      put(doors, places);
    } else {
      for (const back of restore.splice(0)) back();
    }
    panel.hidden = !open;
    more.setAttribute('aria-expanded', String(open));
    more.textContent = open ? 'Свернуть' : 'Ещё';
  }
  function setPinned(on: boolean) {
    showPanel(false);
    if (on) dismiss();
    visit.pinned = on;
    room.classList.toggle('bv-pinned', on);
    rail.classList.toggle('bv-folded', !on);
    pin.setAttribute('aria-pressed', String(on));
    pin.textContent = on ? 'Открепить' : 'Закрепить';
    more.hidden = on;
  }
  setPinned(visit.pinned);

  let timer = 0, dragging = false;
  function dismiss() {
    room.classList.remove('bv-intro');
    invite.remove();
  }
  function rest() {
    if (dragging || visit.pinned) return;
    if (panel.contains(document.activeElement) || edge.contains(document.activeElement)) canvas.focus({ preventScroll: true });
    dismiss();
    showPanel(false);
    fold(false);
    room.classList.remove('bv-awake');
  }
  function arm() {
    window.clearTimeout(timer);
    timer = window.setTimeout(rest, idle);
  }
  function wake() {
    if (!room.classList.contains('bv-awake')) room.classList.add('bv-awake');
    arm();
  }
  // Wait for the camera and the actual projected mark. Travel time on a
  // slow renderer must not consume the one invitation.
  const landing = new MutationObserver(welcome);
  function welcome() {
    if (visit.invited || !sheet.hidden || visit.pinned) { landing.disconnect(); return; }
    if (canvas.dataset.view !== 'bivouac' || canvas.dataset.moving !== 'false' || canvas.dataset.arriving !== 'false') return;
    landing.disconnect();
    visit.invited = true;
    if (pack.hidden) return;
    pack.append(invite);
    room.classList.add('bv-intro');
    arm();
  }
  landing.observe(canvas, { attributes: true, attributeFilter: ['data-view', 'data-moving', 'data-arriving'] });
  welcome();
  // A narrow screen needs the middle of the picture for the thing in hand.
  // Reuse the native sheet and its scrolling area, even when an action redraws it.
  function card() {
    if (sheet.hidden) return;
    dismiss(); showPanel(false);
    const close = sheet.querySelector('.rm-sheet-head .rm-x');
    if (!close || !sheet.querySelector('.rm-steps') || sheet.querySelector('.bv-read')) return;
    const read = button('bv-read', '', () => size(!sheet.classList.contains('bv-short')));
    function size(short: boolean) {
      sheet.classList.toggle('bv-short', short);
      read.textContent = short ? 'Читать' : 'Свернуть';
      read.setAttribute('aria-expanded', String(!short));
      sheet.scrollTop = 0;
    }
    close.before(read);
    const open = !!sheet.querySelector('.rm-act[aria-pressed=true]');
    if (open && room.dataset.hand !== 'true' && matchMedia('(pointer:coarse)').matches) {
      sheet.querySelector('.rm-steps')!.before(node('p', 'bv-fit', 'Сведите пальцы, чтобы увидеть всю укладку.'));
    }
    size(room.dataset.hand === 'true' || open);
  }
  const sheetChange = new MutationObserver(card);
  sheetChange.observe(sheet, { childList: true, attributes: true, attributeFilter: ['hidden'] });
  card();
  const events = { capture: true, signal };
  window.addEventListener('pointerdown', e => {
    dragging = true;
    if (!panel.contains(e.target as Node) && !edge.contains(e.target as Node)) showPanel(false);
    wake();
  }, events);
  for (const event of ['pointerup', 'pointercancel']) window.addEventListener(event, () => { dragging = false; arm(); }, events);
  window.addEventListener('pointermove', wake, events);
  window.addEventListener('wheel', wake, events);
  window.addEventListener('keydown', e => {
    wake();
    if (e.key === 'Escape' && !panel.hidden) {
      showPanel(false); more.focus(); e.stopPropagation(); e.preventDefault();
    } else if (e.key === 'Tab' && (e.target === canvas || e.target === document.body)) {
      e.preventDefault(); (visit.pinned ? pin : more).focus();
    }
  }, events);
  panel.addEventListener('focusout', arm, { signal });
  return () => {
    scope.abort();
    landing.disconnect(); sheetChange.disconnect();
    window.clearTimeout(timer);
    dismiss(); showPanel(false); fold(false);
    sheet.classList.remove('bv-short'); sheet.querySelector('.bv-read')?.remove(); sheet.querySelector('.bv-fit')?.remove();
    rail.classList.remove('bv-folded');
    room.classList.remove('bv', 'bv-awake', 'bv-pinned');
    panel.remove(); place.remove(); edge.remove(); css.remove();
  };
}
