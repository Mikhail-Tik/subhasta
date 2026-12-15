/* ui/altimeter.ts — how near the ground, and whom to follow.

   Three heights, like the stops of an altimeter: the globe (the whole war, the film's own camera), the theatre of war (a front,
   some hundreds of kilometres), the ground (the road an army walks, looking ahead along it). A leader or a column can be followed
   at any height: the camera keeps him in view day by day as the film runs. The camera's height is read out in kilometres. */
import type { EraIndex } from '../core/era';
import type { FollowTarget, Level } from '../globe/stage';
import { foldable } from './fold';

const STEPS: [Level, string][] = [['globe', 'Глобус'], ['theatre', 'Театр войны'], ['ground', 'Земля']];

export interface AltimeterActions {
  level(l: Level): void;
  follow(t: FollowTarget | null): void;
  touched(): void;
  /** onto the measured battlefield at 1:1, when the cartridge has one */
  ground?(): void;
}

export class Altimeter {
  readonly element = document.createElement('div');
  private readonly buttons = new Map<Level, HTMLButtonElement>();
  private readonly km = document.createElement('p');
  private readonly select = document.createElement('select');
  private shownKm = -1;

  constructor(host: HTMLElement, ix: EraIndex, private readonly act: AltimeterActions) {
    this.element.className = 'cg-alt';
    this.element.setAttribute('role', 'group'); this.element.setAttribute('aria-label', 'Высота камеры');
    const scale = document.createElement('div');
    scale.className = 'cg-alt-scale';
    for (const [level, name] of STEPS) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cg-alt-step';
      const tick = document.createElement('i'), label = document.createElement('span');
      label.textContent = name;
      b.append(tick, label);
      b.addEventListener('click', () => { this.act.level(level); this.act.touched(); });
      this.buttons.set(level, b);
      scale.append(b);
    }
    this.km.className = 'cg-alt-km';
    /* the hand on the globe: the camera turns and comes nearer where it is drawn, and comes back to the film when let go */
    const tip = document.createElement('p');
    tip.className = 'cg-alt-tip';
    tip.textContent = matchMedia('(pointer: coarse)').matches ? 'облёт: пальцем вбок, щипок' : 'облёт: тяните глобус · Ctrl + колесо';
    const follow = document.createElement('label');
    follow.className = 'cg-alt-follow';
    const cap = document.createElement('span');
    cap.textContent = 'Следовать';
    this.select.setAttribute('aria-label', 'Следовать за');
    const none = new Option('камера свободна', '');
    this.select.append(none);
    const people = [...ix.roster.values()].filter((p) => p.stops && p.stops.length > 1);
    if (people.length) {
      const g = document.createElement('optgroup'); g.label = 'Люди';
      for (const p of people) g.append(new Option(p.short, `person:${p.id}`));
      this.select.append(g);
    }
    const lines = ix.tracks.filter((k) => k.strength || k.operational);
    if (lines.length) {
      const g = document.createElement('optgroup'); g.label = 'Колонны';
      for (const k of lines) g.append(new Option(k.label, `line:${k.id}`));
      this.select.append(g);
    }
    this.select.addEventListener('change', () => {
      const v = this.select.value;
      const [kind, id] = v.split(':') as ['person' | 'line', string];
      this.act.follow(v ? { kind, id } : null);
      this.act.touched();
    });
    follow.append(cap, this.select);
    /* the soldiers' engine on its test bench stays at its address (#bench) for the makers; it is not offered on the screen */
    /* the measured battlefield, at 1:1, where the cartridge has one */
    const field = document.createElement('a');
    field.className = 'cg-alt-bench'; field.href = '#ground'; field.textContent = 'Поле боя 1:1 — рельеф';
    field.hidden = !act.ground;
    field.addEventListener('click', (e) => { e.preventDefault(); act.ground?.(); });
    this.element.append(scale, this.km, tip, follow, field);
    host.append(this.element);
    foldable(this.element, { key: 'alt', label: 'Камера', host, edge: 'right', chipClass: 'cg-chip-alt', startFolded: true, onChange: () => act.touched() });
    this.set('globe', null);
  }

  /** Shows the level and the followed one the stage has now. */
  set(level: Level, followed: FollowTarget | null): void {
    for (const [l, b] of this.buttons) b.setAttribute('aria-pressed', String(l === level));
    const v = followed ? `${followed.kind}:${followed.id}` : '';
    if (this.select.value !== v && [...this.select.options].some((o) => o.value === v)) this.select.value = v;
  }
  /** The camera's height, rounded the way an instrument rounds it. */
  height(km: number): void {
    const r = km > 2000 ? Math.round(km / 100) * 100 : km > 200 ? Math.round(km / 10) * 10 : Math.round(km);
    if (r === this.shownKm) return;
    this.shownKm = r;
    this.km.textContent = `${r.toLocaleString('ru-RU')} км`;
  }
}
