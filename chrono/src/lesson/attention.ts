/* lesson/attention.ts — the teacher's hand over the picture: a pointer with a short trail, a spotlight that darkens all but a circle,
   and a blank screen for when the class should look at the teacher. One layer over the whole page — the globe, a field, a town,
   a 1:1 scene, any place to come — that takes no touch (but the blank one, which a touch lifts), asks for nothing outside and draws
   only while the hand moves. */

const SPOT_MIN = 60, SPOT_MAX = 520;
const TRAIL = 14;

export type Tool = 'pointer' | 'spotlight' | 'blank';

export class Attention {
  readonly element = document.createElement('div');
  private readonly trail = document.createElement('canvas');
  private readonly dot = document.createElement('i');
  private readonly spot = document.createElement('div');
  private readonly blank = document.createElement('div');
  private on: Record<Tool, boolean> = { pointer: false, spotlight: false, blank: false };
  private x = innerWidth / 2; private y = innerHeight / 2; private r = 170;
  private readonly path: { x: number; y: number; t: number }[] = [];
  private raf = 0;
  /** told when a tool is put away from inside (a touch on the blank screen) */
  onChange: () => void = () => {};

  constructor(parent: HTMLElement) {
    this.element.className = 'cg-att';
    this.element.setAttribute('aria-hidden', 'true');
    this.trail.className = 'cg-att-trail';
    this.dot.className = 'cg-att-dot';
    this.spot.className = 'cg-att-spot';
    this.blank.className = 'cg-att-blank';
    const word = document.createElement('p');
    word.textContent = 'Экран затемнён · любая клавиша или касание — вернуть картину';
    this.blank.append(word);
    this.blank.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); this.set('blank', false); this.onChange(); });
    this.element.append(this.spot, this.trail, this.dot);
    /* the blank screen covers the lesson's band too; the pointer and the spotlight leave the band clear */
    parent.append(this.element, this.blank);
    addEventListener('pointermove', this.move, { passive: true, capture: true });
    addEventListener('pointerdown', this.move, { passive: true, capture: true });
    addEventListener('wheel', this.wheel, { passive: false, capture: true });
    addEventListener('pointerup', this.lift, { passive: true, capture: true });
    addEventListener('pointercancel', this.lift, { passive: true, capture: true });
    addEventListener('resize', this.size);
    this.size();
    this.paint();
  }

  get active(): boolean { return this.on.pointer || this.on.spotlight || this.on.blank; }
  is(t: Tool): boolean { return this.on[t]; }
  set(t: Tool, v: boolean): void {
    this.on[t] = v;
    /* the blank screen is alone: the hand's tools wait under it */
    this.element.classList.toggle('cg-att-pointer', this.on.pointer);
    this.element.classList.toggle('cg-att-spotlight', this.on.spotlight);
    this.element.classList.toggle('cg-att-blanked', this.on.blank);
    this.blank.classList.toggle('cg-att-blank-on', this.on.blank);
    if (!this.on.pointer) { this.path.length = 0; this.clear(); }
    this.paint();
  }
  toggle(t: Tool): boolean { this.set(t, !this.on[t]); return this.on[t]; }
  /** Esc: the blank screen first, then the hand's tools. */
  back(): boolean {
    if (this.on.blank) { this.set('blank', false); return true; }
    if (this.on.pointer || this.on.spotlight) { this.set('pointer', false); this.set('spotlight', false); return true; }
    return false;
  }
  off(): void { for (const t of ['pointer', 'spotlight', 'blank'] as const) this.on[t] = false; this.set('pointer', false); }
  dispose(): void {
    cancelAnimationFrame(this.raf);
    removeEventListener('pointermove', this.move, { capture: true });
    removeEventListener('pointerdown', this.move, { capture: true });
    removeEventListener('wheel', this.wheel, { capture: true });
    removeEventListener('pointerup', this.lift, { capture: true });
    removeEventListener('pointercancel', this.lift, { capture: true });
    removeEventListener('resize', this.size);
    this.element.remove(); this.blank.remove();
  }

  /* two fingers on the spotlight's layer: their spread widens or narrows the circle, as the wheel with Shift does (U-6) */
  private readonly touches = new Map<number, { x: number; y: number }>();
  private spread = 0;
  private pinch(e: PointerEvent): boolean {
    if (!this.on.spotlight || e.pointerType !== 'touch' || e.target !== this.element) return false;
    if (e.type === 'pointerup' || e.type === 'pointercancel') { this.touches.delete(e.pointerId); this.spread = 0; return false; }
    this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.touches.size !== 2) { this.spread = 0; return false; }
    const [a, b] = [...this.touches.values()] as [{ x: number; y: number }, { x: number; y: number }];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (this.spread > 0 && d > 0) this.r = Math.max(SPOT_MIN, Math.min(SPOT_MAX, this.r * (d / this.spread)));
    this.spread = d;
    this.x = (a.x + b.x) / 2; this.y = (a.y + b.y) / 2;
    this.paint();
    return true;
  }
  private readonly lift = (e: PointerEvent): void => { this.pinch(e); };
  private readonly move = (e: PointerEvent): void => {
    if (this.pinch(e)) return;
    this.x = e.clientX; this.y = e.clientY;
    if (this.on.pointer) { this.path.push({ x: this.x, y: this.y, t: performance.now() }); if (this.path.length > TRAIL * 4) this.path.shift(); this.kick(); }
    if (this.on.pointer || this.on.spotlight) this.paint();
  };
  /** Shift + the wheel: the spotlight's circle wider or narrower (the page keeps the wheel otherwise). */
  private readonly wheel = (e: WheelEvent): void => {
    if (!this.on.spotlight || !e.shiftKey) return;
    e.preventDefault(); e.stopImmediatePropagation();
    const d = e.deltaY || e.deltaX;
    this.r = Math.max(SPOT_MIN, Math.min(SPOT_MAX, this.r * Math.exp(-d * 0.0015)));
    this.paint();
  };
  private readonly size = (): void => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    this.trail.width = Math.round(innerWidth * dpr); this.trail.height = Math.round(innerHeight * dpr);
    this.trail.style.width = innerWidth + 'px'; this.trail.style.height = innerHeight + 'px';
  };
  private paint(): void {
    this.dot.style.transform = `translate3d(${this.x}px,${this.y}px,0)`;
    this.spot.style.setProperty('--x', `${this.x}px`);
    this.spot.style.setProperty('--y', `${this.y}px`);
    this.spot.style.setProperty('--r', `${Math.round(this.r)}px`);
  }
  private kick(): void { if (!this.raf) this.raf = requestAnimationFrame(this.frame); }
  private clear(): void { const c = this.trail.getContext('2d'); c?.clearRect(0, 0, this.trail.width, this.trail.height); }
  /** The trail: the last fraction of a second of the hand, thinning and fading; nothing is drawn once the hand is still. */
  private readonly frame = (now: number): void => {
    this.raf = 0;
    const c = this.trail.getContext('2d');
    if (!c) return;
    const dpr = this.trail.width / Math.max(1, innerWidth);
    while (this.path.length && now - this.path[0]!.t > 420) this.path.shift();
    c.clearRect(0, 0, this.trail.width, this.trail.height);
    if (this.path.length > 1) {
      c.lineCap = 'round'; c.lineJoin = 'round';
      for (let i = 1; i < this.path.length; i++) {
        const a = this.path[i - 1]!, b = this.path[i]!, k = 1 - (now - b.t) / 420;
        c.strokeStyle = `rgba(255,92,64,${(0.55 * k).toFixed(3)})`;
        c.lineWidth = (2 + 7 * k) * dpr;
        c.beginPath(); c.moveTo(a.x * dpr, a.y * dpr); c.lineTo(b.x * dpr, b.y * dpr); c.stroke();
      }
      this.kick();
    }
  };
}
