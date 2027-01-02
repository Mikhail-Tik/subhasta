import { witness } from './crossings';
import { ease, hillDistance, lookout, town, well } from './way';
import type { Ride } from './ride';

// The field is measured across the short side in either orientation.
// It is a viewing aid. No power is attributed to Potemkin’s actual glass.
const bearing=1.076, pitch=.169, field=12, focus=59;
export const verticalField = (degrees:number, aspect:number) =>
  360/Math.PI*Math.atan(Math.tan(degrees*Math.PI/360)/clamp(.01,1,aspect));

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
  yaw = bearing;
  tilt = pitch;
  field = field;
  focus = focus;
  idle = 0;
  subject: 'riders'|'battery'|'' = '';
  private ridersSeen = false;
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
    this.idle = this.holding ? this.idle+dt : 0;
    // Always finish lifting the tube before looking into it, even on a
    // double tap. On the way back, clear the eye before lowering the hand.
    this.raised = clamp(0, 1, this.raised+(this.holding ? 1 : this.lens>0 ? 0 : -1)*dt*1.53);
    this.lens = clamp(0, 1, this.lens+(this.observing && this.raised===1 ? 1 : -1)*dt*1.88);
    if (this.observing) {
      this.through += dt;
      if (this.subject==='riders' && this.idle>.38) this.ridersSeen=true;
    }
    else this.subject = '';
    if (this.through>4) this.seen = true;
  }
  take(r: Ride) {
    if (this.holding) {this.holding = this.observing = this.read = false; return}
    if (!this.here || r.speed || r.turn) return;
    this.taken++;
    this.holding = true;
    this.read = false;
    this.through = 0;
    this.idle = 0;
  }
  eye() { if (this.holding) {this.observing = !this.observing; this.idle = 0; this.read = false} }
  get source() { return this.here || this.nearTown || this.wayside }
  centre() {
    this.yaw=bearing;this.tilt=pitch;this.field=field;this.focus=focus;
    this.nod=this.spin=this.idle=0;
  }
  pan(x: number, y: number, shortSide=typeof window==='undefined'?720:Math.min(innerWidth,innerHeight)) {
    if (!x && !y) return;
    this.idle=0;
    if (this.observing) {
      // One screen pixel at image centre subtends a smaller angle as
      // the field narrows. The same point follows a finger at each power.
      const radians=2*Math.tan(this.field*Math.PI/360)/Math.max(1,shortSide);
      this.yaw = clamp(.24, 2.49, this.yaw-x*radians/Math.cos(this.tilt));
      this.tilt = clamp(-.3, .71, this.tilt+y*radians);
    } else {
      this.spin = clamp(-1.45, 1.45, this.spin + x*.008);
      this.nod = clamp(-.82, .82, this.nod+y*.006);
    }
  }
  pinch(ratio: number) {
    if (!Number.isFinite(ratio) || ratio<=0 || ratio===1) return;
    this.idle=0;
    this.field=clamp(6,26,360/Math.PI*Math.atan(Math.tan(this.field*Math.PI/360)/ratio));
  }
  zoom(delta: number, zoomOnly=false) {
    if (!delta) return;
    if (zoomOnly) { this.pinch(Math.exp(clamp(-2,2,-delta*.0024))); return }
    this.idle=0;
    this.focus=clamp(22,205,this.focus*Math.exp(delta*.0017));
    this.adjusted=true;
  }
  prompt(touch:boolean) {
    if (this.iris<.99) return '';
    if (this.through<4 && !this.adjusted)
      return touch ? 'Разведи пальцы, чтобы приблизить.' : 'Колесо — резкость. Shift и колесо — ближе.';
    if (this.subject==='riders' && this.idle>.38) return 'Всадники прикрывают отход · реконструкция';
    if (!this.ridersSeen && this.through<10 && this.idle>1) return 'Найди всадников левее дороги.';
    if (this.subject==='battery' && this.idle>.38) return 'Лафеты без орудий · реконструкция';
    return '';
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
