import { dice } from './air';
import { statureOf } from '../shared/stature';
import { fileBend, roadOffset } from './way';
export { roadOffset };
import type { Obstacle, Ride } from './ride';

const rnd = dice(2708);
export const order = Array.from({ length: 53 }, (_, i) => ({
  x: (i % 28) * 1.75 - 23 + rnd() * .65,
  z: (i < 28 ? 0 : 1.2) + rnd() * .4, h: statureOf(i, rnd() * 1747, {ranks: 3, columnFiles: 18}, true), turn: (rnd() - .5) * .35,
}));
export const loop = (p: number, eye = 0) => p - 52 * Math.floor((p - eye + 26) / 52);
// Distinguish the files leaving the bivouac from those already on the
// march. Cohorts move with the men, never with the observing camera.
export function present(i: number, x: number, t: number) {
  const cohort = Math.round((x - along(i) - step * t) / 52);
  if (cohort >= -1 && cohort <= 1) return true;
  const group = Math.abs(cohort * 7) % 11;
  if (i >= file) return (group + 2 * (i - file)) % 5 < (group < 3 ? 1 : 3);
  const slot = i % 28;
  if (group === 3 || group === 9) return slot === 8 || (i < 28 && slot === 5);
  return slot < 8 + group * 2 || slot === 24 || (i < 28 && slot === 21);
}

const file = order.length;
const step = .83;
const offsets = [-.63, .63, 1.96, 2.99];
// Keep moving footprints in packed numeric arrays. Mixing in a boolean
// boxes each new x and z at 120 Hz. One marks a tall obstacle, like true.
type Disc = [number, number, number, 1];
export type Motion = { lag: number; side: number; angle: number; pace: number; signal: number };
const straight = { lag: 0, side: 0, angle: 0, pace: 1, signal: 0 };
const index = (i: number) => i < file ? i : file + 4 * (i - file);
const along = (i: number) => i < file ? order[i].x : -.32 + (i - file) * 13;
const lane = (i: number) => i < file ? -3.24 + order[i].z : 0;
const ramp = (d: number) => {
  const t = Math.max(0, Math.min(1, d));
  return t * t * (3 - 2 * t);
};
const clamp = (v: number, max: number) => Math.min(max, Math.max(-max, v));

// The horse, the shafts and the wheels turn together. These two basis
// components apply to the collision discs and the drawn axles alike.
export const forwardX = (a: number) => Math.cos(a) - .19 * Math.sin(a);
export const forwardZ = (a: number) => -Math.sin(a) - .19 * Math.cos(a);
function place(items: Disc[], i: number, x: number, side: number, angle: number) {
  const z = -16.28 - .19 * x + lane(i) + side;
  if (i < file) {
    items[i][0] = x;
    items[i][1] = z + fileBend(x, lane(i));
  } else {
    const dx = forwardX(angle), dz = forwardZ(angle);
    for (let k = 0; k < 4; k++) {
      const d = items[index(i) + k];
      d[0] = x + offsets[k] * dx;
      d[1] = z + offsets[k] * dz;
    }
  }
}

export function column() {
  const items: Disc[] = [];
  for (const _ of order) items.push([0, 0, .34, 1]);
  for (let i = 0; i < 4; i++) for (const radius of [.86, .86, .54, .54]) items.push([0, 0, radius, 1]);
  return (seconds: number, eye = 0, motion?: Motion[]) => {
    for (let i = 0; i < file + 4; i++) {
      const m = motion?.[i] ?? straight;
      const x = marcherX(i,loop(along(i) + step * (seconds + m.lag), eye),seconds + m.lag);
      place(items, i, present(i, x, seconds + m.lag) ? x : -1e5, m.side, m.angle);
    }
    return items;
  };
}

function hits(x: number, z: number, radius: number, o: Obstacle) {
  const dx = x - o[0], r = radius + o[2];
  return Math.abs(dx) < r && dx * dx + (z - o[1]) ** 2 < r * r;
}

// A static obstacle belongs to every four-metre strip that the swept
// footprint could touch. Crossing a bin boundary never shortens a shaft.
export function byReach(items: readonly Obstacle[], clearance: number) {
  const strips = new Map<number, Obstacle[]>();
  for (const o of items) {
    const reach = clearance + o[2];
    const last = Math.floor((o[0] + reach) / 4);
    for (let i = Math.floor((o[0] - reach) / 4); i <= last; i++) {
      let list = strips.get(i);
      if (!list) { list = []; strips.set(i, list) }
      list.push(o);
    }
  }
  return (x: number): readonly Obstacle[] => strips.get(Math.floor(x / 4)) ?? empty;
}

// Distances beyond the nose or tail add .65 m of available room per
// metre. Once that alone exceeds the requested shift, the obstacle can
// no longer constrain this wagon. The bank itself does not move.
export function wagonClearance(items: readonly Obstacle[]) {
  const banks = new Map<number, { x: number; room: number }[]>();
  for (const o of items) {
    const bank = roadOffset(o[0], o[1]);
    if (bank <= 0 || bank > 6) continue;
    const k = Math.floor(o[0] / 4);
    let group = banks.get(k);
    if (!group) { group = []; banks.set(k, group) }
    group.push({ x: o[0], room: Math.max(0, bank - o[2] - 1.13) });
  }
  return (x: number, shift: number) => {
    const span = shift / .65;
    const last = Math.floor((x + 3.72 + span) / 4);
    for (let k = Math.floor((x - 1.12 - span) / 4); k <= last; k++) {
      const group = banks.get(k);
      if (!group) continue;
      for (let j = 0; j < group.length; j++) {
        const o = group[j];
        if (o.room >= shift) continue;
        const distance = Math.max(o.x - x - 3.72, x - o.x - 1.12);
        shift = Math.min(shift, o.room + .65 * Math.max(0, distance));
      }
    }
    return shift;
  };
}

// Each file makes room on its own side of the rider. The rear closes
// up until a clear step is available. No part of this depends on the
// frustum, frame rate or which direction the player is looking.
export class Passage {
  readonly motion = Array.from({ length: file + 4 }, () => ({ ...straight }));
  private readonly positions = column();
  private readonly roadside: ReturnType<typeof byReach>;
  private readonly room: ReturnType<typeof wagonClearance>;
  // Longitudinal broad phase. Keep the full 52 m cohort for drawing
  // and dismounts. Only the neighbouring bins can intersect a footprint.
  private heads=new Int16Array(32);
  private next=new Int16Array(file+16);
  private active = false;
  private sx = 0;
  private sz = 0;
  constructor(objects: readonly Obstacle[], trees: readonly Obstacle[]) {
    const near = (o: Obstacle) => Math.abs(roadOffset(o[0], o[1]) + 1.5) < (o[0] < 143 ? 14 : 8);
    const verge = objects.filter(near).concat(trees.filter(near));
    this.roadside = byReach(verge, .86);
    this.room = wagonClearance(verge);
  }

  private clear(r: Ride, items: Disc[], i: number) {
    const a = index(i), b = index(i + 1);
    for (let k = a; k < b; k++) {
      const d = items[k], x = d[0], z = d[1], radius = d[2];
      const dx = r.x - x, dz = r.z - z;
      const t = Math.max(-.685, Math.min(1.245, dx * this.sx + dz * this.sz));
      if ((dx - t * this.sx) ** 2 + (dz - t * this.sz) ** 2 < (.347 + radius) ** 2) return false;
      if (r.beside.side && (r.beside.x - x) ** 2 + (r.beside.z - z) ** 2 < (.335 + radius) ** 2) return false;
      const bin=Math.floor(x/4);
      for(let slot=bin-1;slot<=bin+1;slot++)
        for(let j=this.heads[slot&31];j>=0;j=this.next[j])
          if((j<a||j>=b)&&hits(x,z,radius,items[j]))return false;
      const verge = this.roadside(x);
      for (let j = 0; j < verge.length; j++) {
        if (hits(x, z, radius, verge[j])) return false;
      }
    }
    return true;
  }

  advance(r: Ride, dt: number): readonly Obstacle[] {
    const centre = roadOffset(r.x, r.z);
    const leaving = r.x < 149;
    if (!this.active && (centre > 4.5 || centre < (leaving ? -16 : -7.5))) return empty;
    this.sx = Math.sin(r.yaw); this.sz = Math.cos(r.yaw);
    const across = this.sz + .19 * this.sx;
    const companion = r.beside.side ? roadOffset(r.beside.x, r.beside.z) : centre;
    const low = Math.min(companion, centre - 1.245 * across, centre + .685 * across) - .38;
    const high = Math.max(companion, centre - 1.245 * across, centre + .685 * across) + .38;
    // No possible overlap with the traffic corridor. Include full nose
    // length and both dismount positions. The absolute clock still runs.
    if(!this.active && !r.beside.side && centre>2.73 && (r.x<422||r.x>491))return empty;
    const items = this.positions(r.columnTime, r.x, this.motion);
    const call=r.encounters.visits.bridge.time;
    const rail=ramp((call-3.14)/1.41)*ramp((10.18-call)/2.24);
    // A galloping horse is heard well before its nose reaches the file.
    // The outer rank moves first to leave a half-step for the second one.
    const rush = r.gait===3 && r.x>12 && low>.19 ? ramp((r.speed-4.12)/3.9) : 0;
    if (!rail && !rush && !this.active && (low > 1 || high < (leaving ? -14 : -3.91))) return items;
    // A tick is 1/120 s. Even a shaft tip moves less than 0.05 m,
    // well inside the 4 m margin minus two maximum radii (2 × 0.86).
    this.heads.fill(-1);
    for(let i=0;i<items.length;i++){
      const slot=Math.floor(items[i][0]/4)&31;
      this.next[i]=this.heads[slot];
      this.heads[slot]=i;
    }
    this.active = false;
    for (let i = 0; i < this.motion.length; i++) {
      const m = this.motion[i], cart = i >= file;
      // No earlier move changes this person's centre. Only a cart has
      // multiple discs with a separate centre between the wheels.
      const x = cart ? loop(along(i) + step * (r.columnTime + m.lag), r.x) : items[i][0];
      if (cart ? !present(i, x, r.columnTime + m.lag) : x === -1e5) {
        if(m.lag||m.side||m.angle||m.signal||m.pace!==1)Object.assign(m,straight);
        continue;
      }
      // The variation in a man's step belongs to his clock as well.
      // A halted marcher must not sway forward into a stopped horse.
      const clock=r.columnTime+m.lag;
      const base=cart ? x : loop(along(i)+step*clock,r.x);
      const ahead = r.x - x;
      // The outside file opens first and straightens last. A gradual
      // bend leaves the second file a corridor even between close ranks.
      const span = cart ? 10.5 : i < 28 ? 8.7 : 6.7;
      const near = ahead > -span && ahead < span;
      // An actual crossing still waits for the horse to brake. A warning
      // from behind is not permission to walk through a wheel or a tree.
      const bank = cart ? 0 : fileBend(x, lane(i));
      const conflict = r.speed < 4.12 && (cart ? low < .78 && high > -.98 : low < bank-1.14 && high > bank-3.75);
      // People outside the bend usually just take one ordinary step.
      // Still test the proposed footprint against the rider and traffic.
      // The call travels along the two files. Use the normal traffic
      // solver so turning a shoulder never puts a foot through the rail.
      const closeRanks=rail&&!cart?rail*ramp((x-444)/9)*ramp((477-x)/8):0;
      const warning = rush && !cart && !rail ? rush*ramp((ahead+(i<28?20:17))/12)*ramp((8-ahead)/7) : 0;
      if (!closeRanks && !warning && (!near || !conflict) && !m.lag && !m.side && !m.angle && !m.signal && m.pace === 1) {
        place(items, i, marcherX(i,base+step*dt,clock+dt), 0, 0);
        if (this.clear(r, items, i)) continue;
      }
      const blend = cart ? ramp((span - ahead) / 5.4) * ramp((6.9 + ahead) / 4.7)
        : ramp((span - Math.abs(ahead)) / (span - 2));
      let target = conflict ? blend * (cart ? high + 1.03 : Math.min(0, low - bank + 1.13)) : 0;
      if (closeRanks)target-=closeRanks*(i<28?1.61:1.82);
      if (warning) {
        // The inner file already skirts a trunk beside the battery.
        const room = 1 - ramp((x - 70) / 6) * ramp((85 - x) / 5);
        target -= warning * (i < 28 ? .59 : .71 * room);
      }
      if (cart && target > 0) target = this.room(x, target);
      const drift = clamp(target - m.side, (cart ? .45 : .97) * dt);
      const steering = cart ? .43 : .71;
      const turn = clamp(-Math.atan2(drift, step * dt), steering);
      const angle = m.angle + clamp(turn - m.angle, (cart ? .58 : 2.8) * dt);
      const speed = near && conflict && Math.abs(drift) > 0
        ? (cart ? .68 : .72 + .12 * Math.sin(i)) : 1 + Math.min(.24, -m.lag / dt);
      // Test the proposed whole footprint, including the far end of
      // the shafts. A pedestrian can sidestep even when unable to advance.
      let pace = Math.min(speed, 1 - m.lag/dt), side = m.side + drift, bearing = angle;
      place(items, i, marcherX(i,base+step*dt*pace,clock+dt*pace), side, bearing);
      if (!this.clear(r, items, i)) {
        // If a turn would clip the verge, straighten first. This allows
        // the wagon to roll past the last trunk before turning out.
        bearing = m.angle + clamp(-m.angle, .58 * dt);
        side = m.side;
        place(items, i, marcherX(i,base+step*dt*pace,clock+dt*pace), side, bearing);
        if (!this.clear(r, items, i)) {
          // The back axle can be the last point touching the horse's
          // clearance. Creep forward at full lock until it is past.
          pace = cart ? .42 : 0;
          bearing = m.angle;
          side += cart ? (conflict && Math.abs(ahead) < 2.2 ? 1 : -1) * .22 * dt : drift;
          place(items, i, marcherX(i,base+step*dt*pace,clock+dt*pace), side, bearing);
          if (!this.clear(r, items, i)) {
            pace = 0;
            side = m.side;
            place(items, i, x, side, bearing);
          }
        }
      }
      // Two men in the near file turn towards approaching hooves.
      const warn = !cart && i >= 28 && (
        conflict && ahead > 1.05 && ahead < 2.16 ||
        warning > .19 && (i === 37 || i === 51) && ahead < -1);
      m.signal += clamp((warn ? 1 : 0) - m.signal, dt * (warn ? 3.6 : 2.3));
      m.angle = bearing;
      m.side = side;
      m.lag = Math.min(0, m.lag + (pace - 1) * dt);
      if (m.lag > -1e-9) m.lag = 0;
      m.pace += clamp(pace - m.pace, 5 * dt);
      if (m.side || m.lag || m.angle || m.signal) this.active = true;
    }
    return items;
  }
}
const empty: readonly Obstacle[] = [];

// The long queue in front of the first houses moves in short advances.
// A pair on the outer verge catches up to the ranks and passes them.
// Reuse these same positions for obstruction, sound and the wheel phase.
export class Queue {
  private clock=0;
  private active=false;
  readonly carts=Array.from({length:13},(_,i)=>({
    x:968+i*7.65, d:-5.19-.127*Math.sin(i*17),
    motion:{...straight},
  }));
  readonly fast=[{x:638,d:-5.06},{x:633,d:-5.28}];
  readonly discs:Disc[]=Array.from({length:54},()=>[0,0,.34,1]);
  step(r:Ride,dt:number) {
    if(r.x<507&&!this.active)return;
    this.active=true;
    const t=this.clock || r.columnTime;
    // Wait if the messenger or his dismounted body is in the narrow file.
    let blocked = false;
    for (let i = 0; i < this.discs.length; i++) {
      const d = this.discs[i], dx = d[0] - r.x;
      if (Math.abs(dx) >= 4) continue;
      if (Math.hypot(dx,d[1]-r.z)<d[2]+1.64 ||
          (r.beside.side && Math.hypot(d[0]-r.beside.x,d[1]-r.beside.z)<d[2]+.57)) {
        blocked = true;
        break;
      }
    }
    this.clock=t+(blocked?0:dt);
    let k=0;
    const put=(x:number,d:number,w:number)=>{
      const o=this.discs[k++];
      o[0]=x;o[1]=-16.28-.19*x+d;o[2]=w;
    };
    for(let i=0;i<this.carts.length;i++){
      const c=this.carts[i], u=(t-166-(12-i)*1.4)*.128;
      const part=Math.max(0,Math.min(12,u));
      const distance=1.38*(Math.floor(part)+ramp((part%1)*1.65));
      c.x=968+i*7.65+distance;
      c.motion.lag=distance/step-r.columnTime;
      const a=Math.min(1,(part%1)*1.65);
      c.motion.pace=blocked?0:2.11*a*(1-a);
      for(const offset of offsets)put(c.x+offset,c.d,offset>1?.54:.834);
    }
    for(let i=0;i<2;i++){
      const f=this.fast[i];
      f.x=635+Math.min(308,1.34*t)-i*4.7;
      put(f.x,f.d,.34);
    }
  }
}
export function marcherX(i:number, x:number, seconds:number) {
  if(i>=file||x<64)return x;
  const pace=.228*Math.sin(i*1.95+.23*seconds)+.082*Math.sin(i*13+.73*seconds);
  return x+pace*ramp((x-64)/10);
}
