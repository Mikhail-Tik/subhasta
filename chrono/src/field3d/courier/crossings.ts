import type { Ride } from './ride';
import { Dialogue } from './dialogue';
import { centre, ease, roadOffset, yardDistance, well } from './way';

// x is the site on the road. Bodies, words and the traffic solver all
// consult the same events, counted in seconds on the horse's clock.
export const meetings = [
  {id:'aside',   x:63,  d:15.8, duration:7},
  {id:'prayer',  x:211, d:3.84, duration:9},
  {id:'friends', x:281, d:3.68, duration:11},
  {id:'drummer', x:367, d:4.71, duration:8},
  {id:'bridge',  x:455, d:3.78, duration:10},
  {id:'hail',    x:550, d:3.58, duration:8},
  {id:'push',    x:780, d:4.46, duration:10},
  {id:'shoe',    x:924, d:3.85, duration:8},
] as const;
export type Meeting = typeof meetings[number]['id'];
export const question = 'Ты откуда?';
export const reply = 'От Бородина.';
export const urgent = 'С пакетом. Пусти!';
export const choices = 'X  '+reply;
export const witness = '«Ты откуда?» · И. Т. Радожицкий, ч. 1, 1835, с. 121 · перенос из рассказа о Лубине — реконструкция';

class Visit {
  count = 0;
  age = -1;
  waiting = true;
  delay = 0;
  advance(r: Ride, dt: number, m: typeof meetings[number]) {
    const dx = m.x-r.x;
    if (this.age>=0) this.age += dt;
    if (Math.abs(dx)>47) {this.waiting = true; return}
    const reach = Math.max(9, Math.min(32, 5.2*r.speed+3));
    // The first man is now on the far bank of the verge. He can still
    // hear hoofbeats from the road, but never stands in the wheel track.
    const across=m.id==='aside'?19:11;
    if (this.waiting && Math.abs(dx)<reach && Math.abs(roadOffset(r.x,r.z)-m.d)<across) {
      this.age = 0;
      this.count++;
      this.delay = this.count===1 ? 0 : .44+.51*Math.cos(this.count*2.1+m.x);
      this.waiting = false;
    }
  }
  get time() {return Math.max(0,this.age-this.delay)}
}

export class Crossings {
  readonly dialogue = new Dialogue();
  readonly visits = Object.fromEntries(meetings.map(m=>[m.id,new Visit()])) as Record<Meeting,Visit>;
  answered = false;
  urgent = false;
  replyAt = -1;
  silent = false;
  private questionCount = 0;
  private last = 0;
  advance(r: Ride, dt: number) {
    this.last=r.elapsed;
    this.dialogue.advance(r,dt);
    for (const m of meetings) this.visits[m.id].advance(r,dt,m);
    const h=this.visits.hail;
    if (this.questionCount!==h.count) {
      this.questionCount=h.count;
      this.replyAt=-1;
      this.silent=false;
    }
    if (h.time>7.6 && !this.answered) this.silent=true;
  }
  get asking() {
    const h=this.visits.hail;
    return !this.answered && h.age>=0 && h.time>=1.35 && h.time<7.6;
  }
  answer(urgent=false) {
    if (!this.asking) return false;
    this.replyAt=this.last; this.urgent=urgent; this.answered=true;
    return true;
  }
  get nearQuestion() {return this.visits.hail.age>=0 && this.visits.hail.time<12}
  line() {
    const v=this.visits, h=v.hail;
    if (this.replyAt>=0 && this.last-this.replyAt<3.4) return '«'+(this.urgent?urgent:reply)+'»';
    if (this.asking) return h.time<3.18?(h.count>1?'«Эй, ты откуда?»':'«'+question+'»'):choices;
    if (h.count>1 && this.answered && h.time>2 && h.time<5) return '«С дороги, братцы!»';
    if (v.bridge.time>3.04 && v.bridge.time<5.96) return v.bridge.count>1 ? '«Прижмись к краю!»':'«Дорогу гонцу!»';
    return '';
  }
}

// The time spent at the trough belongs to the player. Fetch, inspect,
// offer and return are separate inputs. Water enters the bucket only
// below the rim and fatigue falls only once the muzzle meets the water.
export class Water {
  here=false;
  arrived=0;
  visits=0;
  state: 'rest'|'dip'|'full'|'offer'|'return'='rest';
  age=0;
  filled=0;
  drink=0;
  contact=0;
  lift=0;
  spin=0;
  nod=0;
  served=false
  returned=-1
  get reaching() {return this.holding ? this.state==='dip' ? ease(0,.74,this.age) : this.state==='return' ? 1-ease(2.95,3.65,this.age) : 1 : 0};
  get holding() {return this.state!=='rest'}
  get offered() {return this.state==='offer'}
  take(standing: boolean) {
    if (!standing || !this.here) return;
    if (this.state==='rest') this.state='dip';
    else if (this.state==='full') this.state='offer';
    else if (this.offered && this.age>=6) this.state='return';
    else return;
    this.age=0;
  }
  step(r: Ride, dt: number) {
    const here=yardDistance(r.x,r.z)<well.site.reach;
    if (here && !this.here) {this.arrived=r.elapsed; this.visits++}
    this.here=here;
    if (!this.holding) return;
    this.age+=dt;
    const t=this.age;
    if (this.state==='dip') {
      this.lift=ease(1.54,3.14,t);
      this.filled=ease(.85,1.52,t);
      if (t>=3.14) {this.state='full'; this.age=0}
    } else if (this.offered) {
      this.drink=ease(0,2.7,t);
      this.contact=ease(2.45,3.15,t)*(1-ease(6.2,7.15,t));
      this.filled=1-.89*ease(2.7,6.55,t);
      r.exertion=Math.max(0,r.exertion-dt*.182*this.contact);
      if (t>=6.0) this.served=true;
    } else if (this.state==='return') {
      this.contact=Math.max(0,this.contact-2*dt);
      this.drink=1-ease(0,1.75,t);
      this.lift=1-ease(1.75,3.15,t);
      this.filled=.11*(1-ease(1.8,3.1,t));
      if (t>=3.65) {this.returned=r.elapsed;this.state='rest';this.spin=this.nod=0}
    }
  }
  line(r:Ride, standing:boolean) {
    if (!this.here) return '';
    if (this.state==='dip') return '';
    if (this.state==='full') return this.age<1.35 ? well.find.name : 'Напоить';
    if (this.offered) return this.age>=6 ? 'Вернуть' : '';
    if (this.state==='return') return '';
    if (this.served) {
      const since=r.elapsed-this.returned;
      if(since<1.14)return '';
      if(since>4.72)return standing?'В седло':'';
      // Choose once, when the bucket comes to rest. Crossing the memory
      // threshold halfway through a line must not change the utterance.
      const late=this.returned-this.arrived>well.memory.after;
      const phrase=this.visits>1?well.person.returning:late?well.person.late:well.person.first;
      return '«'+phrase+'»';
    }
    if (standing) return 'Зачерпнуть';
    if (r.speed>.1) return 'Вода';
    return 'Спешиться';
  }
}

export const atSide=(x:number,d:number):[number,number]=>[x,centre(x)+d];


// The same displacement drives both helpers, the cart and the four hubs.
// A second attempt rocks the frame back before the wheel clears the rut.
export function wheelTravel(t:number) {
  return .069*ease(.94,2.13,t)-.057*ease(2.19,3.02,t)
    +.094*ease(3.21,4.39,t)-.066*ease(4.43,4.98,t)
    +.628*ease(5.15,6.98,t)+.143*ease(6.98,8.12,t);
}
