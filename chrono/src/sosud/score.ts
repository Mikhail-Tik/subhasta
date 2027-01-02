import { Balance, ours, type Vessel } from './mass';

/* Ход опыта: что уже сделано рукой и что с сосудом. О странице и картинках не знает. */
export type Phase = 'self' | 'seal' | 'hang' | 'even' | 'carry' | 'burn' | 'guess' | 'back' | 'same' | 'crack' | 'enter' | 'end';
export type Cue = 'flame' | 'seal' | 'ring' | 'hook' | 'coal' | 'mark' | 'tick' | 'hiss';
export const ORDER: readonly Phase[] = ['self', 'seal', 'hang', 'even', 'carry', 'burn', 'guess', 'back', 'same', 'crack', 'enter', 'end'];
export const SECONDS = { self: 4.2, burn: 5.5, enter: 7 };
const clamp = (v: number, a = 0, b = 1): number => Math.max(a, Math.min(b, v));

export class Score {
  phase: Phase = 'self'; since = 0; time = 0; idle = 0; held = false;
  /** работа фазы, 0..1: насколько оттянут кончик, пройден путь, почернела медь, нажат пинцет */
  pull = 0; way = 0; burnt = 0; press = 0;
  /** что нарисовано: идёт за рукой с инерцией вещи */
  seen = { pull: 0, way: 0, press: 0 };
  /** огонь свечи, сдутый трубкой на кончик */
  blow = 0;
  /** сосуд на крючке у руки или на коромысле */
  hung = false; hand = 0; private handV = 0;
  /** метка ученика на шкале, в делениях; `set`: он её поставил */
  mark = 0; set = false;
  /** качание шара на крючке, радианы */
  swing = 0; swingV = 0; was = 0;
  vessel: Vessel; balance: Balance; cue: (c: Cue, loud?: number) => void = () => {};
  readonly start: number;
  constructor() { this.vessel = ours(); this.start = this.vessel.total; this.balance = new Balance(this.start); }

  go(p: Phase): void {
    this.phase = p; this.since = 0; this.idle = 0; this.held = false;
    if (p === 'hang') { this.way = this.seen.way = 0; this.cue('ring', .6); }
    if (p === 'carry') { this.way = this.seen.way = 0; this.hung = false; this.cue('ring', .7); }
    if (p === 'guess') this.way = .74;          // вон из углей: стекло остывает, взвешивать горячее нельзя
  }
  grab(): void { this.held = true; this.idle = 0; }
  release(): void { if (this.held && this.phase === 'guess' && this.touchedMark) this.put(); this.held = false; this.idle = 0; }
  private touchedMark = false;
  /** поставить метку и нести сосуд обратно */
  put(): void { if (this.phase !== 'guess') return; this.set = true; this.cue('mark'); this.go('back'); }
  /** рука двинулась: доля пути этой фазы */
  move(d: number): void {
    this.idle = 0; const p = this.phase;
    if (p === 'seal') this.pull = clamp(this.pull + d); else if (p === 'hang' || p === 'carry') this.way = clamp(this.way + d); else if (p === 'back') this.way = clamp(this.way - d);
    else if (p === 'crack') this.press = clamp(this.press + d); else if (p === 'guess') { this.mark = clamp(this.mark + d, -8, 8); this.touchedMark = true; }
  }
  /** насколько сцена ждёт руки */
  get waits(): boolean { return ['seal', 'hang', 'carry', 'guess', 'back', 'crack'].includes(this.phase); }

  step(dt: number): void {
    this.time += dt; this.since += dt; const p = this.phase; if (!this.held && this.waits) this.idle += dt;
    /* никто не трогает: рука делает сама, не торопясь */
    if (this.waits && this.idle > (p === 'guess' ? 5.5 : 4)) {
      if (p === 'guess') { if (this.idle > 7) { this.mark = 0; this.touchedMark = true; this.put(); } }
      else { const keep = this.idle; this.move(dt / (p === 'seal' ? 3.2 : p === 'crack' ? 1.1 : 3)); this.idle = keep; }
    }
    const s = this.seen, k = 1 - Math.exp(-dt * 9); s.pull += (this.pull - s.pull) * (1 - Math.exp(-dt * 6)); s.press += (this.press - s.press) * k; const w0 = s.way;
    /* стекло трогается, только когда рука его уже держит */
    s.way += (this.way - s.way) * (1 - Math.exp(-dt * 9 * clamp(this.hand * 1.3 - .25) ** 2));
    this.blow += ((p === 'seal' && this.since > .7 ? 1 : 0) - this.blow) * (1 - Math.exp(-dt * 5));
    /* шар на крючке отстаёт от руки и качается */
    const v = (s.way - w0) / Math.max(dt, 1e-4) * 1, a = clamp((v - this.was) / Math.max(dt, 1e-3), -12, 12); this.was = v; this.swingV += (-58 * this.swing - 2.1 * this.swingV + a * (p === 'hang' ? -.55 : .9)) * dt; this.swing = clamp(this.swing + this.swingV * dt, -.35, .35);
    const B = this.balance; if (this.hung) B.step(dt, this.vessel.total); else B.rest(dt);

    if (p === 'self' && this.since > SECONDS.self) { this.go('seal'); this.cue('flame'); }
    if (p === 'seal' && s.pull > .985) { this.vessel.seal(); this.cue('seal'); this.go('hang'); }
    const arrived = s.way > .992, home = s.way < .008 && this.hand > .9;
    if (p === 'hang' && arrived) { this.hung = true; B.speed = .085; this.cue('hook'); this.go('even'); }
    const calm = B.still && Math.abs(B.angle) < .0045; if (p === 'even' && (this.since > 1.6 && calm || this.since > 8)) this.go('carry');
    if (p === 'carry' && arrived) { this.cue('coal'); this.go('burn'); }
    if (p === 'burn') {
      const d = clamp((this.since - .5) / SECONDS.burn) - this.burnt; this.burnt += d; this.vessel.burn(this.burnt >= 1 ? this.vessel.metal : .2 * d);
      if (this.burnt >= 1 && this.since > SECONDS.burn + 1) this.go('guess');
    }
    if (p === 'back' && home) { this.hung = true; B.speed = .095; this.cue('hook'); this.go('same'); }
    if (p === 'same' && (this.since > 2.4 && calm || this.since > 8)) { this.go('crack'); }
    if (p === 'crack' && s.press > .97) { this.vessel.crack(); this.cue('tick'); this.cue('hiss'); this.go('enter'); }
    if (p === 'enter') { this.vessel.flow(1 - Math.exp(-dt / 1.5)); if (this.since > SECONDS.enter) { this.vessel.flow(1); this.go('end'); } }
    /* рука видна, пока держит крючок */
    const want = p === 'hang' || p === 'carry' || p === 'burn' || p === 'back' && this.since > .5 || p === 'guess' && this.since < .75 ? 1 : 0; /* сперва вынуть из углей, потом унести; назад: сперва взгляд, потом рука */
    const K = want ? 5.4 : 4.2; this.handV += ((want - this.hand) * K * K - 2 * K * this.handV) * dt; this.hand = clamp(this.hand + this.handV * dt);
  }
  /** сколько шипит в трещине, 0..1 */
  get hiss(): number { return this.phase === 'enter' ? clamp((1 - this.vessel.pressure) / .14) : 0; }
}
