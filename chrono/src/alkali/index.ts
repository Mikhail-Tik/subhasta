import { rest, type Moment } from './pose';
import { stage } from './stage';

export async function alkali(host: HTMLElement): Promise<void> {
  const root = document.createElement('section'); root.className = 'al'; root.style.cssText = 'position:fixed;inset:0;background:#050406'; host.append(root);
  const events = new AbortController(), capture = new URLSearchParams(location.search).has('capture');
  const room = await stage(root, events.signal, capture ? Number(new URLSearchParams(location.search).get('capture')) || 1 : 0);
  Object.assign(window, { __alkali: { room, rest, draw: (m: Partial<Moment>) => room.draw({ ...rest(), ...m }, 1) } });
  root.dataset.ready = 'true';
}
