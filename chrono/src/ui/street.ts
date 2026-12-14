import type { Street } from '../data/eras/europe/streets';

/** Native disclosure keeps the evidence accessible with keyboard and touch. */
export function sourceDrawer(parent: HTMLElement): HTMLDetailsElement {
  const drawer = document.createElement('details');
  drawer.className = 'eu-source';
  const summary = document.createElement('summary');
  summary.textContent = 'Источник';
  drawer.append(summary);
  parent.append(drawer);
  return drawer;
}

export function streetCard(parent: HTMLElement, story: Street, actions: [string, () => void][]) {
  const card = document.createElement('aside');
  card.className = 'eu-card';
  card.setAttribute('aria-label', story[0]);
  const body = document.createElement('details');
  body.open = true;
  const heading = document.createElement('summary');
  heading.textContent = story[0];
  body.append(heading);
  for (const line of [story[1], story[2]]) {
    const p = document.createElement('p');
    p.textContent = line;
    body.append(p);
  }
  const links = document.createElement('div');
  links.className = 'eu-links';
  for (const [label, go] of actions) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.onclick = go;
    links.append(b);
  }
  body.append(links);
  const source = sourceDrawer(body);
  card.append(body);
  parent.replaceChildren(card);
  return source;
}
