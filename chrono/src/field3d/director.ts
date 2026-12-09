/* field3d/director.ts — the director of the ground: the battle as a film.

   «Фильм» on the ground's bar of time hands the camera and the pace of the clock to the director, who plays the battle shot by
   shot by the phases of the package (field3d/cut.ts, the cutting list): the wide shot of the phase's place, a man's eye at a
   unit that attacks or holds, the camera behind a column or beside the cavalry in the last run of an attack, the view from the
   headquarters. Each shot carries one line of the story — the phase as the package words it, with its hour as the source says
   it and the source itself — and the battle's time on the clock.

   The camera and the pace are functions of the battle's minute: rewound to 08:01 the film shows the frame it showed when it
   played through 08:01. A jump of the clock (a phase's tick, the bar dragged, the presenter's remote) is eased in on a damped
   curve; once it settles the frame is the minute's own again. The viewer may take the camera at any moment (a drag, the
   wheel, the walking keys): the film waits, paused, and «▶» hands the camera back. Paused, the film offers the day's synchrony
   — what was happening elsewhere on that day (the room's «В это же время», opened on the battle's day).

   Everything the film puts on the screen is the package's: the phases' words and sources, the units' and the commanders'
   names. The choice of shots is the editors', and the card says so. */
import * as THREE from 'three';
import { formatDualDay, isoToJdn, jdnToIso } from '../core/calendar';
import { knownOf, monthText } from './when';
import type { EraIndex } from '../core/era';
import type { TacticalBattle } from '../types/chronoglobe';
import type { Army } from './army';
import type { Cover } from './cover';
import type { Crowd } from './crowd';
import { bodiesOf, Cut, damp, fly, type CutScene, type Pose, Reel, type ShotKind } from './cut';
import type { Ground } from './ground';
import type { Narrator } from './narrator';
import './director.css';

export interface DirectorOptions {
  /** the page's frame: it carries the film's class (the panels give the screen to the film) */
  host: HTMLElement;
  /** the ground's own layer: the film's titles go into it */
  layer: HTMLElement;
  ground: Ground;
  battle: TacticalBattle;
  ix: EraIndex;
  /** the ground's camera (the film places it; handed back, it eases in from wherever the viewer left it) */
  camera: THREE.PerspectiveCamera;
  army: Army;
  crowd: Crowd;
  villages?: { x: number; z: number; houses: number; church: boolean; yaw?: number }[];
  /** what grows on the ground (cover.ts): where the trees stand, for the camera's lines of sight */
  cover?: Cover | null;
  narrator: Narrator | null;
  /** the battle's clock: to a minute, held, running */
  seek(m: number): void;
  pause(): void;
  play(): void;
  /** the viewer took the camera: the ground's own hand from where it stands */
  free(): void;
  /** «Выйти из фильма» */
  exit(): void;
  /** paused: the synchrony of the minute's day */
  sameTime?(m: number): void;
  /** a cutting list made by the ground (a town's film, field3d/citycut.ts); without it the battle's own (cut.ts) */
  cut?: Reel;
  /** the film's name on the screen: «Фильм боя» unless told */
  title?: string;
}

const KIND_CLASS: Record<ShotKind, string> = { wide: 'cg-fm-wide', eye: 'cg-fm-eye', track: 'cg-fm-track', hq: 'cg-fm-hq', dark: 'cg-fm-dark-shot', street: 'cg-fm-eye', wall: 'cg-fm-hq', panorama: 'cg-fm-wide' };
const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string): HTMLElementTagNameMap[K] => {
  const e = document.createElement(tag);
  e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};
const two = (n: number): string => String(n).padStart(2, '0');
/** «×17», «×1 300»: the pace in two figures */
function pace(r: number): string {
  if (!(r > 0)) return '';
  const p = 10 ** Math.max(0, Math.floor(Math.log10(r)) - 1), v = Math.round(r / p) * p;
  return `×${v.toLocaleString('ru-RU')}`;
}

export class Director {
  readonly cut: Reel;
  /** the director holds the camera (false: the viewer took it, the film waits) */
  directing = true;
  /** where the camera looks (the ground hands it on to its own hand) */
  readonly look = new THREE.Vector3();
  private readonly o: DirectorOptions;
  private readonly root = el('div', 'cg-fm');
  private readonly kick = el('span', '');
  private readonly time = el('p', 'cg-fm-time');
  private readonly date = el('p', 'cg-fm-date');
  private readonly line = el('figure', 'cg-fm-line');
  private readonly dark = el('div', 'cg-fm-dark');
  private readonly bar = el('nav', 'cg-fm-bar');
  private readonly play = el('button', 'cg-fm-play');
  private readonly track = el('div', 'cg-fm-run');
  private readonly done = el('i', 'cg-fm-done');
  private readonly head = el('i', 'cg-fm-at');
  private readonly left = el('span', 'cg-fm-left');
  private readonly sync = el('button', 'cg-fm-sync');
  private readonly exit = el('button', 'cg-fm-exit', 'Выйти из фильма');
  private readonly eye = new THREE.Vector3();
  private last: Pose | null = null;
  private lastM = Number.NaN;
  /** the minute on the clock at the last frame, whoever holds the camera */
  private now = Number.NaN;
  private settle: { from: Pose; w: number } | null = null;
  /** Where the eye will stand in this shot and at the start of the next: the town keeps its near detail ready there. */
  eyesAhead(): { x: number; y: number; z: number }[] {
    const cut = this.cut, { shot, index } = cut.shotAt(this.now), out: { x: number; y: number; z: number }[] = [];
    if (shot.kind !== 'dark') out.push(shot.pose(shot.a, 0).eye, shot.pose(shot.b, 1).eye);
    const next = cut.shots[index + 1];
    if (next && next.kind !== 'dark') out.push(next.pose(next.a, 0).eye);
    return out;
  }
  private shown = { scene: -2, shot: -1, day: '', hhmm: '', pace: '', left: '', paused: false, dark: '', kind: '' as ShotKind | '' };
  private paused = false;
  private down: { x: number; y: number } | null = null;
  private readonly day0: number;
  private readonly off: (() => void)[] = [];

  constructor(o: DirectorOptions) {
    this.o = o;
    const army = o.army, crowd = o.crowd, eye = this.eye;
    const g = o.ground, cover = o.cover;
    this.cut = o.cut ?? new Cut({
      ground: g, battle: o.battle, ix: o.ix, villages: o.villages,
      /* where the ground draws trees (trees.ts): a wood, the trees of a yard, a thicket of young growth */
      wood: cover ? (x, z) => {
        const i = Math.round((x - g.x0) / g.dx), j = Math.round((z - g.z0) / g.dz);
        if (i < 0 || j < 0 || i >= g.cols || j >= g.rows) return 0;
        const k = j * g.cols + i;
        return cover.wood[k]! > 0.3 ? 1 : cover.yard[k]! > 0.5 ? 0.8 : cover.shrub[k]! > 0.6 ? 0.6 : 0;
      } : null,
      /* while it chooses its places, the cut sees the men as they stand at that second (the army set for it) */
      bodies: (sec) => { army.update(sec, eye); return bodiesOf(crowd.units, (r) => crowd.pose(r)); },
      slots: (id) => { const xs = (army.of(id)?.parts ?? []).filter((p) => p.first && (p.kind === 'foot' || p.kind === 'horse')).map((p) => p.ox); return xs.length ? xs : [0]; },
    });
    this.day0 = isoToJdn(o.battle.date.start);
    this.build();
    o.host.classList.add('cg-filming');
    requestAnimationFrame(() => this.root.classList.add('cg-fm-on'));
  }

  /** The pace of the battle's clock at a minute: battle seconds a second of the screen. */
  rate(m: number): number { return this.cut.rate(m); }

  /** To a minute of the film (its first, from the beginning). */
  seek(m: number): void { this.o.seek(Math.min(this.cut.end, Math.max(this.cut.start, m))); }

  /** The frame's titles and the film's state: called every frame, the camera the director's or the viewer's. */
  frame(sec: number, rate: number): void {
    const m = sec / 60, cut = this.cut;
    this.now = m;
    this.paused = rate === 0;
    const scene = cut.sceneAt(m), { shot, index } = cut.shotAt(m);
    if (this.o.narrator) this.o.narrator.film = this.directing || rate > 0 ? scene.phase : -1;
    const sh = this.shown;
    /* the screen's darkness: the film's own fades and the night crossed between two phases */
    const d = cut.dark(m).toFixed(3);
    if (d !== sh.dark) { sh.dark = d; this.dark.style.opacity = d; }
    if (shot.kind !== sh.kind) {
      if (sh.kind) this.o.host.classList.remove(KIND_CLASS[sh.kind]);
      this.o.host.classList.add(KIND_CLASS[shot.kind]);
      sh.kind = shot.kind;
    }
    if (index !== sh.shot) { sh.shot = index; this.kick.textContent = shot.label; }
    if (cut.scenes.indexOf(scene) !== sh.scene) { sh.scene = cut.scenes.indexOf(scene); this.caption(scene); }
    /* the battle's clock and its day in both styles; the pace of the film beside it */
    /* only what the record knows (field3d/when.ts): a scene whose source names no day shows its month and year, one that names
       no hour shows no clock */
    const ph = scene.phase >= 0 ? this.o.battle.phases[scene.phase] : undefined, known = ph ? knownOf(ph) : 'hour';
    const t = ((Math.floor(sec) % 86400) + 86400) % 86400, hhmm = known === 'hour' ? `${two(Math.floor(t / 3600))}:${two(Math.floor((t % 3600) / 60))}` : '';
    if (hhmm !== sh.hhmm) { sh.hhmm = hhmm; this.time.textContent = hhmm; }
    const iso = jdnToIso(this.day0 + Math.floor(m / 1440)), p = this.paused ? 'пауза' : this.directing ? `время ${pace(cut.rate(m))}` : `время ×${rate}`;
    const dayText = known === 'month' && ph ? monthText(ph, `${['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'][Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)} г.`) : formatDualDay(iso, ' г.', this.o.ix.dual);
    if (dayText !== sh.day || p !== sh.pace) {
      sh.pace = p;
      if (dayText !== sh.day) { sh.day = dayText; this.sync.textContent = `В это же время · ${dayText}`; }
      this.date.textContent = `${dayText} · ${p}`;
    }
    /* the run of the film: done, where, and how long is left */
    const done = cut.timeAt(m), f = done / Math.max(1e-6, cut.seconds);
    this.done.style.transform = `scaleX(${f.toFixed(4)})`;
    this.head.style.left = `${(f * 100).toFixed(3)}%`;
    const rest = Math.max(0, Math.round(cut.seconds - done)), l = `−${Math.floor(rest / 60)}:${two(rest % 60)}`;
    if (l !== sh.left) { sh.left = l; this.left.textContent = l; }
    const end = m >= cut.end - 1e-3;
    const state = `${this.paused}|${this.directing}|${end}`;
    if (state !== `${sh.paused}|${this.play.dataset.d}|${this.play.dataset.e}`) {
      sh.paused = this.paused; this.play.dataset.d = String(this.directing); this.play.dataset.e = String(end);
      const playing = !this.paused && this.directing;
      this.play.classList.toggle('cg-fm-playing', playing);
      this.play.setAttribute('aria-label', end ? 'Смотреть фильм сначала' : playing ? 'Пауза' : this.directing ? 'Пустить фильм' : 'Вернуть камеру фильму и пустить');
      this.play.title = this.play.getAttribute('aria-label')!;
      this.sync.hidden = !this.paused || !this.o.sameTime;
      this.root.classList.toggle('cg-fm-free', !this.directing);
    }
  }

  /** The camera at the battle's second: the cut's pose for the minute, kept clear of the men standing at that second, eased in
   *  after a jump of the clock. */
  place(camera: THREE.PerspectiveCamera, sec: number, dt: number): void {
    const m = sec / 60, cut = this.cut;
    /* the men as they stand at this second (the frame sets them again after the camera, the same way) */
    this.o.army.update(sec, camera.position);
    const bodies = bodiesOf(this.o.crowd.units, (r) => this.o.crowd.pose(r));
    let p = cut.pose(m, bodies);
    /* a jump: more minutes than the pace could have carried the clock in one frame */
    if (this.last && !Number.isNaN(this.lastM)) {
      const carried = (Math.max(cut.rate(this.lastM), cut.rate(m)) * Math.max(dt, 1 / 30)) / 60;
      if (Math.abs(m - this.lastM) > Math.max(0.05, carried * 3)) this.settle = { from: this.last, w: 0 };
    }
    if (this.settle) {
      this.settle.w += dt / 0.9;
      if (this.settle.w >= 1) this.settle = null;
      else p = cut.keep(fly(this.settle.from, p, damp(this.settle.w)), bodies);
    }
    camera.position.copy(this.eye.set(p.eye.x, p.eye.y, p.eye.z));
    this.look.set(p.at.x, p.at.y, p.at.z);
    camera.lookAt(this.look);
    /* the cut's lens is for a landscape screen: an upright one (a phone held up) keeps the same width of the scene */
    camera.fov = camera.aspect < 1 ? Math.min(75, p.fov * Math.min(1.9, 1 / camera.aspect) ** 0.65) : p.fov;
    this.last = p; this.lastM = m;
  }

  /** The viewer gives the camera back: the film goes on from the minute it waited at, eased in from where the camera stands. */
  resume(): void {
    if (this.directing) return;
    const c = this.o.camera, at = c.getWorldDirection(new THREE.Vector3()).multiplyScalar(200).add(c.position);
    this.directing = true;
    this.last = { eye: { x: c.position.x, y: c.position.y, z: c.position.z }, at: { x: at.x, y: at.y, z: at.z }, fov: c.fov };
    this.settle = { from: this.last, w: 0 };
    this.lastM = Number.NaN;
  }

  dispose(): void {
    for (const f of this.off) f();
    if (this.o.narrator) this.o.narrator.film = null;
    for (const c of ['cg-filming', ...Object.values(KIND_CLASS)]) this.o.host.classList.remove(c);
    this.root.remove();
  }

  /* ───────── the titles ───────── */
  private caption(scene: CutScene): void {
    const b = this.o.battle, k = scene.phase, p = k >= 0 ? b.phases[k] : undefined, air = scene.air;
    this.line.replaceChildren();
    this.line.hidden = !p && !air;
    if (air && !p) {
      /* a scene of the air: the span's own words, how its hours were read, its first source */
      const text = el('p', '');
      text.append(el('b', '', air.text), el('span', '', air.timing ?? ''));
      const src = this.o.ix.provenance(air.provenance[0]!);
      const cap = el('figcaption', '');
      const who = src.author_or_institution && src.author_or_institution.length <= 60 ? `${src.author_or_institution}. ` : '';
      cap.append(el('span', 'cg-fm-when', air.evidence === 'documented' ? 'подтверждено' : air.evidence === 'mentioned' ? 'упоминается' : 'реконструкция'),
        document.createTextNode(` · ${who}${src.title.split(' — ')[0]!.replace(/\s*[(;].*$/, '')} · ${air.provenance[0]!.citationDetail}`));
      cap.title = `${src.title}. ${src.citation_detail}`;
      this.line.append(text, cap);
      this.line.lang = 'ru';
      return;
    }
    if (!p) return;
    const text = el('p', '');
    const head = el('b', '', p.title);
    text.append(head, el('span', '', p.text));
    const src = this.o.ix.provenance(p.provenance);
    const cap = el('figcaption', '');
    const who = src.author_or_institution && src.author_or_institution.length <= 60 ? `${src.author_or_institution}. ` : '';
    /* the source by its author and its title up to the notes in brackets; the place in it under the pointer */
    const title = src.title.split(' — ')[0]!.replace(/\s*[(;].*$/, '');
    cap.append(el('span', 'cg-fm-when', p.timeLabel ?? p.time), document.createTextNode(` · ${who}${title} · ${src.certainty}`));
    cap.title = `${src.title}. ${src.citation_detail}`;
    this.line.append(text, cap);
    this.line.lang = 'ru';
  }

  private build(): void {
    const o = this.o, r = this.root, cut = this.cut;
    const name = o.title ?? 'Фильм боя';
    r.setAttribute('aria-label', name);
    const bars = el('div', 'cg-fm-bars');
    bars.setAttribute('aria-hidden', 'true');
    bars.append(el('i', ''), el('i', ''));
    this.dark.setAttribute('aria-hidden', 'true');
    const head = el('header', 'cg-fm-head');
    const kick = el('p', 'cg-fm-kick');
    kick.append(el('span', 'cg-fm-name', name), this.kick);
    const note = el('p', 'cg-fm-note', 'Планы выбраны редакцией по фазам пакета; текст и источник — пакета. Камеру можно взять мышью — фильм подождёт.');
    head.append(kick, this.time, this.date, note);
    this.line.setAttribute('aria-live', 'polite');
    /* the bar: play, the run of the film with a tick a phase, the time left, the day's synchrony when paused, the way out */
    this.play.type = 'button'; this.play.append(el('i', ''));
    this.play.addEventListener('click', () => {
      const m = this.now;
      if (!Number.isNaN(m) && m >= cut.end - 1e-3) { this.seek(cut.start); o.play(); return; }
      if (!this.directing) { this.resume(); o.play(); return; }
      if (this.paused) o.play(); else o.pause();
    });
    const line = el('div', 'cg-fm-rail');
    line.append(this.done);
    for (const s of cut.scenes) {
      if (s.phase < 0 && !s.air) continue;
      const p = s.phase >= 0 ? o.battle.phases[s.phase]! : null, tick = el('button', 'cg-fm-tick');
      tick.type = 'button';
      tick.style.left = `${((cut.timeAt(s.a) / cut.seconds) * 100).toFixed(3)}%`;
      tick.title = p ? `${p.timeLabel ?? p.time} — ${p.title}` : s.air!.text; tick.setAttribute('aria-label', tick.title);
      tick.addEventListener('click', (e) => { e.stopPropagation(); this.seek(s.a); });
      line.append(tick);
    }
    line.append(this.head);
    this.track.append(line);
    this.track.setAttribute('role', 'slider'); this.track.setAttribute('aria-label', 'Ход фильма'); this.track.tabIndex = 0;
    const toMinute = (x: number): number => { const b = line.getBoundingClientRect(); return cut.minuteAt(Math.min(1, Math.max(0, (x - b.left) / b.width)) * cut.seconds); };
    let dragging = false;
    this.track.addEventListener('pointerdown', (e) => { dragging = true; this.track.setPointerCapture(e.pointerId); this.seek(toMinute(e.clientX)); });
    this.track.addEventListener('pointermove', (e) => { if (dragging) this.seek(toMinute(e.clientX)); });
    const up = (): void => { dragging = false; };
    this.track.addEventListener('pointerup', up); this.track.addEventListener('pointercancel', up);
    this.track.addEventListener('keydown', (e) => {
      const k = e.key, m = this.now;
      if (k !== 'ArrowLeft' && k !== 'ArrowRight') return;
      e.preventDefault(); e.stopPropagation();
      this.seek(cut.minuteAt(cut.timeAt(Number.isNaN(m) ? cut.start : m) + (k === 'ArrowRight' ? 10 : -10)));
    });
    this.sync.type = 'button'; this.sync.hidden = true;
    this.sync.title = 'Что в этот день происходило в других местах: страница «В это же время» на день боя';
    this.sync.addEventListener('click', () => { if (!Number.isNaN(this.now)) o.sameTime?.(this.now); });
    this.exit.type = 'button';
    this.exit.addEventListener('click', () => o.exit());
    this.bar.setAttribute('aria-label', name);
    this.bar.append(this.play, this.track, this.left, this.sync, this.exit);
    r.append(bars, this.dark, head, this.line, this.bar);
    /* the film's controls keep the hand to themselves: the ground under them does not start a drag */
    for (const c of [this.bar, this.line]) for (const ev of ['pointerdown', 'wheel', 'dblclick'] as const) c.addEventListener(ev, (e) => e.stopPropagation());
    o.layer.append(r);
    /* the viewer takes the camera: a drag over the ground, the wheel, the walking keys */
    const L = o.layer;
    const down = (e: PointerEvent): void => { if (this.directing && !(e.target as Element).closest('.cg-fm-bar,.cg-fm-line')) this.down = { x: e.clientX, y: e.clientY }; };
    const move = (e: PointerEvent): void => { const d = this.down; if (d && Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) { this.down = null; this.take(); } };
    const lift = (): void => { this.down = null; };
    const wheel = (): void => { if (this.directing) this.take(); };
    const key = (e: KeyboardEvent): void => {
      if (!this.directing || e.metaKey || e.ctrlKey || e.altKey || (e.target as HTMLElement)?.closest?.('input,textarea,select')) return;
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'ц', 'ф', 'ы', 'в'].includes(e.key.toLowerCase())) this.take();
    };
    L.addEventListener('pointerdown', down, true); L.addEventListener('pointermove', move, true);
    L.addEventListener('pointerup', lift, true); L.addEventListener('pointercancel', lift, true);
    L.addEventListener('wheel', wheel, true); L.addEventListener('dblclick', wheel, true);
    addEventListener('keydown', key, true);
    this.off.push(() => {
      L.removeEventListener('pointerdown', down, true); L.removeEventListener('pointermove', move, true);
      L.removeEventListener('pointerup', lift, true); L.removeEventListener('pointercancel', lift, true);
      L.removeEventListener('wheel', wheel, true); L.removeEventListener('dblclick', wheel, true);
      removeEventListener('keydown', key, true);
    });
  }
  /** the viewer took the camera: the film waits */
  private take(): void {
    if (!this.directing) return;
    this.directing = false;
    this.settle = null;
    this.o.pause();
    this.o.free();
  }
}
