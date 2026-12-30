import type { GroundBundle, GroundRoute } from '../data/eras';
import { epochsOf } from '../data/eras/timemachine';
import { tarutinoVisit } from './bivouac';
import './styles/groundSwitcher.css';

const yearOf = (y: number) => (y < 0 ? `${-y} до н. э.` : String(y));

/** Above both screens. The URL, menu selection and timing share one route id.
 * Changes of camera within Paris do not create a second city. The full list opens as the historical bundles (data/eras GROUND_BUNDLES):
 * one panel of themed groups, wrapped to the screen's width, never a second strip of cities. */
export function groundSwitcher(host: HTMLElement, routes: GroundRoute[], bundles: readonly GroundBundle[], choose: (route?: GroundRoute) => void,
  subjects: { list: readonly { id: string; title: string }[]; open(id: string): void } = { list: [], open: () => {} }) {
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
  others.setAttribute('role', 'group');
  others.setAttribute('aria-label', 'Исторические подборки');
  const home = button(others, 'К глобусу', 'К глобусу', () => { fold(false); choose(); });
  home.className = 'cg-switch-home';
  const entries: HTMLButtonElement[] = [];
  const entry = (to: HTMLElement, route: GroundRoute) => {
    const b = button(to, route.title, route.title + ' · ' + yearOf(route.year), () => { fold(false); choose(route); });
    const date = document.createElement('small');
    date.textContent = yearOf(route.year);
    b.append(date);
    b.dataset.ground = route.id;
    entries.push(b);
    return b;
  };
  /* the strip: the primary stops only */
  for (const route of routes) if (!route.secondary) entry(links, route);
  /* the panel: every stop under its bundle, the rest under «Другие места» */
  const shelf = (title: string, list: GroundRoute[]) => {
    if (!list.length) return;
    const group = document.createElement('section');
    const head = document.createElement('h3');
    head.textContent = title;
    const row = document.createElement('div');
    list.sort((a, b) => a.year - b.year).forEach((r) => entry(row, r));
    group.append(head, row);
    others.append(group);
  };
  const placed = new Set<string>();
  for (const b of bundles) {
    const list = b.routes.map((id) => routes.find((r) => r.id === id)).filter((r): r is GroundRoute => !!r && !placed.has(r.id));
    list.forEach((r) => placed.add(r.id));
    shelf(b.title, list);
  }
  shelf('Другие места', routes.filter((r) => !placed.has(r.id)));
  toggle.setAttribute('aria-expanded', 'false');
  if (others.querySelector('section')) {
    const more = button(links, '•••', 'Исторические подборки', () => fold(!rail.classList.contains('expanded')));
    more.className = 'cg-switch-more';
  }
  rail.append(links, others);
  /* the school subjects beside the cities, on the globe only (src/subjects, board SCI-2) */
  const school = document.createElement('div');
  school.className = 'cg-switch-subjects';
  school.setAttribute('role', 'group');
  school.setAttribute('aria-label', 'Предметы');
  school.dataset.keepout = '';
  for (const s of subjects.list) {
    const b = button(school, s.title, `${s.title}: опыты и сцены по времени и по классам`, () => { fold(false); subjects.open(s.id); });
    b.dataset.subject = s.id;
    b.setAttribute('aria-pressed', 'false');
  }
  school.hidden = !subjects.list.length;
  rail.append(school);
  const subject = (id: string) => { for (const b of school.querySelectorAll<HTMLElement>('button')) b.setAttribute('aria-pressed', String(b.dataset.subject === id)); };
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
  let leaveTarutino: (() => void) | undefined;
  function active(id: string) {
    if (id === 'tarutino-1812') leaveTarutino ??= tarutinoVisit(host, rail, fold, () => globe.click());
    else { leaveTarutino?.(); leaveTarutino = undefined; }
    rail.dataset.mode = routes.find(r => r.id === id)?.engine ?? (id ? 'field' : 'globe');
    for (const b of entries) b.setAttribute('aria-pressed', String(b.dataset.ground === id));
    const here = entries.find(b => b.dataset.ground === id);
    toggle.textContent = here && host.classList.contains('eu-city') ? here.title :
      here ? '1:1 · ' + here.title + '  ▾' : '1:1 · Города  ▾';
    const years = epochsOf(routes, id);
    epochs.replaceChildren();
    epochs.hidden = years.length < 2;
    if (years.length >= 2) {
      /* the city under each name its row has known, oldest first («Петербург · Петроград», board A-16) */
      const place = [...new Set(years.map(r => r.place!))].join(' · ');
      epochs.setAttribute('aria-label', `${place}: эпохи`);
      const name = document.createElement('span');
      name.textContent = place;
      epochs.append(name);
      for (const r of years) {
        const b = button(epochs, yearOf(r.year), `${r.place} · ${yearOf(r.year)} · ${r.title}`, () => { fold(false); choose(r); });
        b.setAttribute('aria-pressed', String(r.id === id));
        b.dataset.ground = r.id;
      }
      /* a row wider than the screen (a phone) opens on the year one stands in (board A-20) */
      requestAnimationFrame(() => {
        const on = epochs.querySelector<HTMLElement>('[aria-pressed=true]');
        const label = name.offsetWidth;
        if (on && epochs.scrollWidth > epochs.clientWidth) epochs.scrollLeft = on.offsetLeft - label - (epochs.clientWidth - label - on.offsetWidth) / 2;
      });
    }
  }
  active('');
  return { rail, active, subject };
}
