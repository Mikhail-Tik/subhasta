import { witness } from './crossings';
import { ease, hillDistance, lookout, town, well } from './way';
import type { Ride } from './ride';

const clamp = (a: number, b: number, x: number) => Math.min(b, Math.max(a, x));

// An encounter advances on the ride's clock. Neither reading a source nor
// raising the instrument suspends the march, the wind or the horse's rest.
export class Watch {
  holding = false;
  observing = false;
  read = false;
  taken = 0;
  seen = false;
  visits = 0;
  raised = 0;
  lens = 0;
  yaw = 1.09;
  tilt = .147;
  field = 12;
  focus = 68;
  adjusted = false;
  private wayside = false;
  spin = 0;
  nod = 0;
  private here = false;
  private since = 0;
  private through = 0;
  private nearTown = false;
  step(r: Ride, dt: number) {
    this.nearTown = r.x>town-25;
    const near = hillDistance(r.x, r.z)<lookout.site.reach;
    if (near && !this.here) { this.since = r.elapsed; this.visits++ }
    this.here = near;
    if (!near || r.speed>0 || r.turn !== 0) this.holding = this.observing = false;
    if (!this.holding) this.observing = false;
    this.wayside=r.water.here || r.encounters.nearQuestion;
    if (!near && !this.nearTown && !this.wayside) this.read = false;
    this.raised = clamp(0, 1, this.raised+(this.holding ? 1 : -1)*dt*1.53);
    this.lens = clamp(0, 1, this.lens+(this.observing ? 1 : -1)*dt*2.15);
    if (this.observing) this.through += dt;
    if (this.through>4) this.seen = true;
  }
  take(r: Ride) {
    if (this.holding) {this.holding = this.observing = this.read = false; return}
    if (!this.here || r.speed || r.turn) return;
    this.taken++;
    this.holding = true;
    this.read = false;
    this.through = 0;
  }
  eye() { if (this.holding) {this.observing = !this.observing; this.read = false} }
  get source() { return this.here || this.nearTown || this.wayside }
  pan(x: number, y: number) {
    if (this.observing) {
      this.yaw = clamp(.24, 2.49, this.yaw-x*.000104*this.field);
      this.tilt = clamp(-.3, .71, this.tilt+y*.000078*this.field);
    } else {
      this.spin += x*.008;
      this.nod = clamp(-.82, .82, this.nod+y*.006);
    }
  }
  zoom(delta: number, zoomOnly=false) {
    // A drawtube focuses through a much larger distance at the far end.
    if (!zoomOnly) {this.focus=clamp(22,205,this.focus*Math.exp(delta*.0017));this.adjusted=true}
    this.field=clamp(6,26,this.field+delta*(zoomOnly?.023:.003));
  }
  get lift() {return ease(0, 1, this.raised)}
  get iris() {return ease(0, 1, this.lens)}
  line(r: Ride) {
    if (r.water.here) return this.read ? well.find.source+' · колодец — реконструкция' : r.water.line(r, !!r.beside.side);
    if (this.read && r.encounters.nearQuestion) return witness;
    const words=r.encounters.line();
    if (words) return words;
    if (this.nearTown) return this.read ? '«При самом городе неудобный при крутизне спуск» · А. П. Ермолов, Записки, с. 196–197'
      : 'Можайск · 27 августа 1812 года';
    if (!this.here) return '';
    if (this.read) return lookout.find.source+' · эта встреча — реконструкция';
    if (this.observing) return !this.adjusted && this.through<4 ? 'Резкость · колесо' : '';
    if (this.holding) return this.through>0 ? 'Вернуть' : 'Смотреть';
    if (r.speed) return 'Придержать';
    const late = r.elapsed>lookout.memory.after;
    const speech = this.visits>1 || this.taken ? lookout.person.returning : late ? lookout.person.late : lookout.person.first;
    const message = this.seen && this.taken ? lookout.memory.onReturn: '«'+speech+'»';
    return r.elapsed-this.since<2.2 || this.taken ? message : 'Взять';
  }
}
