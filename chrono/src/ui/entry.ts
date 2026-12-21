/* ui/entry.ts — the doors into the film, on the globe.

   The page is a film, and its first screen says so: «Смотреть фильм» plays the chapters from the beginning (the timeline's ▶
   plays them from wherever the film stands; the wheel goes scene by scene). In a chapter whose battle has its measured ground,
   a second door goes down onto it: the battle's own film at 1:1, shot by shot by the phases the sources name. One caption under
   the chapter's title, in the titles' own type; it stays out of the lesson, the battlefield and a sheet that covers the globe. */
import type { EraIndex } from '../core/era';
import type { Frame } from '../core/frame';
import './styles/entry.css';

export interface EntryActions {
  /** the film from its beginning */
  watch(): void;
  /** down onto a battle's measured ground, its film from the first phase */
  ground(battleId: string): void;
}

const plural = (n: number, one: string, few: string, many: string): string => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};

export class FilmEntry {
  readonly element = document.createElement('aside');
  private readonly kick = document.createElement('p');
  private readonly go = document.createElement('button');
  private readonly label = document.createElement('span');
  private readonly how = document.createElement('p');
  private mode: 'watch' | 'ground' | '' = '';
  private battle = '';
  private top = -1;

  constructor(private readonly host: HTMLElement, private readonly ix: EraIndex, private readonly grounds: ReadonlySet<string>, act: EntryActions) {
    const e = this.element;
    e.className = 'cg-entry';
    e.setAttribute('aria-label', 'Фильм');
    this.kick.className = 'cg-entry-kick';
    this.go.type = 'button'; this.go.className = 'cg-entry-go';
    const mark = document.createElement('i');
    mark.setAttribute('aria-hidden', 'true');
    this.go.append(mark, this.label);
    this.how.className = 'cg-entry-how';
    this.go.addEventListener('click', () => { if (this.mode === 'watch') act.watch(); else if (this.mode === 'ground') act.ground(this.battle); });
    e.append(this.kick, this.go, this.how);
    e.hidden = true;
    host.append(e);
    addEventListener('resize', () => { this.top = -1; });
  }

  /** Which door the moment shows: the film's own at its beginning (and at its end), a battle's ground in its chapter. */
  update(frame: Frame, playing: boolean): void {
    const ix = this.ix, chapter = ix.chapters[frame.chapterIndex]!;
    const second = ix.beats[1]?.t ?? 0.05;
    const field = [...ix.fields.values()].find((b) => b.chapterId === chapter.id && this.grounds.has(b.id));
    const mode: FilmEntry['mode'] = !playing && (frame.t < second || frame.t >= 0.999) ? 'watch' : field ? 'ground' : '';
    if (mode !== this.mode || (field && field.id !== this.battle)) {
      this.mode = mode;
      this.battle = field?.id ?? '';
      if (mode === 'watch') {
        const n = ix.chapters.length, min = Math.max(1, Math.round(ix.seconds / 60));
        this.kick.textContent = `Фильм · ${n} ${plural(n, 'глава', 'главы', 'глав')} · ${min} мин`;
        this.label.textContent = frame.t >= 0.999 ? 'Смотреть фильм сначала' : 'Смотреть фильм';
        this.how.textContent = 'Пробел — пауза, колесо — от сцены к сцене';
        this.go.title = 'Главы войны одна за другой: карта, люди, слова очевидцев';
      } else if (mode === 'ground' && field) {
        const n = field.phases;
        this.kick.textContent = `${field.name}\u00a0· ${n}\u00a0${plural(n, 'фаза', 'фазы', 'фаз')}\u00a0по\u00a0источникам`;
        this.label.textContent = 'На землю 1:1 — фильм боя';
        this.how.textContent = 'Общий план, глазами частей, за колонной, со ставки';
        this.go.title = 'Рельеф поля в натуральную величину; бой идёт по часам источников';
      }
      this.element.hidden = !mode;
      this.top = -1;
    }
    if (mode && this.top < 0) this.place();
  }

  /** Under the chapter's title, whatever its length. */
  private place(): void {
    const t = this.host.querySelector('.cg-title');
    if (!t) return;
    const r = t.getBoundingClientRect(), h = this.host.getBoundingClientRect();
    if (!r.height) return;
    this.top = Math.round(r.bottom - h.top);
    this.element.style.top = `calc(${this.top}px + 1.6rem)`;
  }
}
