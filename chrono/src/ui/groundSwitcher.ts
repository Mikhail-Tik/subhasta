import type { GroundRoute } from '../data/eras';
import { epochsOf } from '../data/eras/timemachine';
import './styles/groundSwitcher.css';

const yearOf = (y: number) => (y < 0 ? `${-y} до н. э.` : String(y));

/** Above both screens. The URL, menu selection and timing share one route id.
 * Changes of camera within Paris do not create a second city. */
export function groundSwitcher(host: HTMLElement, routes: GroundRoute[], choose: (route?: GroundRoute) => void) {
  const rail = document.createElement('div');
  rail.className = 'cg-switch';
  rail.setAttribute('role', 'group');
  rail.setAttribute('aria-label', 'Земля 1:1 · города и годы');
  const button = (to: HTMLElement, text: string, label: string, action: () => void) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.title = label;
    b.setAttribute('aria-label', label);
    b.onclick = action;
    to.append(b);
    return b;
  };
  const fold = (open: boolean) => {
    rail.classList.toggle('expanded', open);
    toggle.setAttribute('aria-expanded', String(open));
  };
  const toggle = button(rail, '1:1   ▾', 'Города и годы · земля 1:1', () => fold(!rail.classList.contains('expanded')));
  toggle.className = 'cg-switch-toggle';
  const links = document.createElement('div');
  links.className = 'cg-switch-links';
  const globe = button(links, '', 'К глобусу', () => { fold(false); choose(); });
  globe.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18M5 6q7 4 14 0M5 18q7-4 14 0"/></svg>';
  globe.dataset.globe = '';
  const others = document.createElement('div');
  others.className = 'cg-switch-others';
  const entries = routes.map(route => {
    const b = button(route.secondary ? others : links, route.title, route.title + ' · ' + yearOf(route.year), () => {
      fold(false);
      choose(route);
    });
    const date = document.createElement('small');
    date.textContent = yearOf(route.year);
    b.append(date);
    b.dataset.ground = route.id;
    return b;
  });
  toggle.setAttribute('aria-expanded', 'false');
  if (others.children.length) {
    const more = button(links, '•••', 'Другие места', () => fold(!rail.classList.contains('expanded')));
    more.className = 'cg-switch-more';
    links.append(others);
  }
  rail.append(links);
  /* the time machine: the years of the city one stands in, side by side — one click from 1748 to 1812 to 1825 */
  const epochs = document.createElement('div');
  epochs.className = 'cg-switch-epochs';
  epochs.setAttribute('role', 'group');
  epochs.hidden = true;
  rail.append(epochs);
  rail.hidden = !entries.length;
  host.append(rail);
  document.addEventListener('pointerdown', e => { if (!rail.contains(e.target as Node)) fold(false); });
  rail.addEventListener('keydown', e => { if (e.key === 'Escape') { fold(false); toggle.focus(); } });
  function active(id: string) {
    rail.dataset.mode = routes.find(r => r.id === id)?.engine ?? (id ? 'field' : 'globe');
    for (const b of entries) b.setAttribute('aria-pressed', String(b.dataset.ground === id));
    const here = entries.find(b => b.dataset.ground === id);
    toggle.textContent = here && host.classList.contains('eu-city') ? here.title :
      here ? '1:1 · ' + here.title + '  ▾' : '1:1 · Города  ▾';
    const years = epochsOf(routes, id);
    epochs.replaceChildren();
    epochs.hidden = years.length < 2;
    if (years.length >= 2) {
      const place = routes.find(r => r.id === id)!.place!;
      epochs.setAttribute('aria-label', `${place}: эпохи`);
      const name = document.createElement('span');
      name.textContent = place;
      epochs.append(name);
      for (const r of years) {
        const b = button(epochs, yearOf(r.year), `${place} · ${yearOf(r.year)} · ${r.title}`, () => { fold(false); choose(r); });
        b.setAttribute('aria-pressed', String(r.id === id));
        b.dataset.ground = r.id;
      }
    }
  }
  active('');
  return { rail, active };
}
