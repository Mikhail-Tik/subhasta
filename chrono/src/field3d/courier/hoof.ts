import { dice } from './air';
import { loop, order, present } from './formation';
import type { Ride } from './ride';
import { roadOffset, ease, yardDistance } from './way';

export const sampleRate = 24000;

// These are inputs to the sound, not a second motion clock. In particular,
// two feet that land on a trot diagonal belong to the same sound block.
export function ear(r: Ride, glass: boolean) {
  const d = roadOffset(r.x, r.z);
  let cart = 36, file = 36;
  for (let i = 0; i<4; i++) {
    const t = r.columnTime+r.passage.motion[order.length+i].lag;
    const x = loop(.83*t-.32+i*13, r.x);
    if (present(order.length+i, x, t)) cart = Math.min(cart, Math.hypot(x-r.x, d));
  }
  for (let i = 0; i<order.length; i += 4) {
    const o = order[i], t = r.columnTime+r.passage.motion[i].lag;
    const x = loop(.83*t+o.x, r.x);
    if (present(i, x, t)) file = Math.min(file, Math.hypot(x-r.x, d+3.24-o.z));
  }
  const town=ease(952,1012,r.x), w=r.water;
  const splash=w.state==='dip'?ease(.74,1.12,w.age)*(1-ease(1.28,2.23,w.age)):0;
  cart=Math.min(cart,Math.hypot(r.x-367,d-4.46),Math.hypot(r.x-780,d-4.46));
  return {
    splash, yard:ease(29,5,yardDistance(r.x,r.z)), sip:w.contact,
    steps: r.impacts, speed: r.speed, wood: r.surface === 'wood', grass: r.surface === 'grass',
    air: r.exertion+.35*r.thirst, cart: town*.38+1/(1+.086*cart*cart), voices: .67*town+1/(1+.013*file*file),
    pan: Math.cos(r.yaw)+.1*Math.sin(r.yaw), glass,
  };
}

type Ear = ReturnType<typeof ear>;
type Strike = {
  age: number; pitch: number; heel: number; wood: boolean; grass: boolean;
  scale: number; pan: number; leather: number;
};

// The rim meets the ground before the frog bears the weight. A board
// rings, sod rustles and a wet print makes a short suction sound on lift.
// Friction in the leather comes and goes with the tension in the reins.
export class RoadSound {
  private noise = dice(87213);
  private now = 0;
  private air = 0;
  private rustle = 0;
  private slow = 0;
  private drift = 0;
  private prev = 0;
  private handling = 0;
  private glass = false;
  private hoof: Strike[] = [];
  private speed = 0;
  private wagon = 0;
  private crowd = 0;
  private harness = 0;
  private last = 0;
  constructor(private murmur: Float32Array) {}

  fill(s: Ear, left: Float32Array, right: Float32Array) {
    const impacts = Math.min(4, Math.max(0, s.steps - this.prev));
    this.prev = s.steps;
    for (let i = 0; i < impacts; i++) {
      this.hoof.push({
        age: -i * .018, pitch: .78 + this.noise() * .39, wood: s.wood, grass: s.grass,
        scale: (.59 + .067 * s.speed) * (.56 + .56 * this.noise()),
        pan: (this.noise() - .5) * .67, heel: .011 + this.noise() * .025,
        leather: Math.max(0, this.noise() * 2.3 - 1.54),
      });
    }
    if (s.glass !== this.glass) { this.handling = 1; this.glass = s.glass }
    for (let i = 0; i < left.length; i++) {
      const t = this.now++ / sampleRate, n = this.noise() * 2 - 1;
      this.air += .031 * (n - this.air);
      this.rustle += .174 * (n - this.rustle);
      this.slow += .009 * (this.air - this.slow);
      this.drift += .003 * (this.slow - this.drift);
      this.speed += .00031 * (s.speed - this.speed);
      this.wagon += .00027 * (s.cart - this.wagon);
      this.crowd += .00012 * (s.voices - this.crowd);
      this.handling *= .9995;
      const flow = this.slow - this.drift, breeze = this.air - .82 * this.slow;
      const wind = (.122 + this.speed * .018 + .051 * Math.sin(t * 1.37) + .057 * Math.cos(t * .62)) * breeze;
      const breath = s.air * (.244 * flow + .076 * this.air) * Math.max(0, Math.sin(t * 3.53 + .41 * Math.sin(t)));
      const click = this.handling * (.218 * this.rustle + .053 * Math.sin(8560 * t));
      const v = t * .83 / .55;
      const bump = Math.pow(.5 + .5 * Math.cos(v * 14 + Math.sin(v)), 6);
      const axle = this.wagon * (
        (.067 * this.rustle + .42 * flow) * (.34 + 1.31 * bump)
        + .019 * Math.sin(1265 * t + 29 * Math.sin(v * 3)) * Math.pow(.5 + .5 * Math.sin(v), 7)
      );
      // The only human sounds are recorded. The pauses are longer than
      // the fragment and do not track footsteps, wheels or the reins.
      const crowd = Math.floor(((t + 1.33) % 12.59) * sampleRate);
      const voices = this.crowd * 1.46 * (this.murmur[crowd] ?? 0);
      // A hollow bucket entering the trough, then small groups of laps.
      // Only air and water, no attempt to synthesize human speech.
      const lap=s.sip*Math.pow(.5+.5*Math.sin(t*11.2+.47*Math.cos(t*6.6)),4);
      const foam=.26*this.rustle+.29*flow+.32*breeze;
      const droplets=.014*Math.sin(5174*t+2.1*Math.cos(523*t))*(.5+.5*Math.sin(182*t));
      const water=(lap*.8+s.splash)*(foam+droplets)+.58*s.sip*flow+
        s.yard*(.059*this.rustle+.035*Math.sin(490*t+6*Math.sin(2.14*t))*Math.pow(.5+.5*Math.sin(2.74*t),12));
      const backdrop = axle + voices+water;
      let l = wind + breath + click + backdrop * (1 - .59 * s.pan);
      let r = wind + breath + click + backdrop * (1 + .59 * s.pan);
      const scratch = .8 * this.harness - .67 * this.last + this.rustle;
      this.last = this.harness;
      this.harness = scratch;
      for (const hit of this.hoof) {
        const a = hit.age;
        hit.age += 1 / sampleRate;
        if (a < 0 || a > .33) continue;
        const u = a * hit.pitch, weight = hit.grass ? .61 : 1;
        const landing = u - hit.heel;
        const initial = Math.exp(-u * 141);
        const sole = Math.exp(-Math.abs(landing) * (landing < 0 ? 411 : 43));
        const thud = sole * (.138 * Math.sin(405 * landing) + .066 * Math.sin(720 * landing) + .48 * this.air);
        const wall = Math.sin(2165 * u) + .62 * Math.sin(3158 * u) + .48 * Math.sin(4278 * u);
        const strike = initial * (.163 * wall + .156 * this.rustle + .042 * n);
        const board = hit.wood ? (.114 * wall + .168 * Math.sin(1163 * u)) * Math.exp(-33 * u) : 0;
        const turf = hit.grass ? .096 * this.rustle : .058 * this.rustle + .008 * n;
        const lift = (hit.wood ? .05 * this.air : turf) * Math.exp(-31 * Math.abs(u - hit.heel - .077));
        const strap = hit.leather * (.154 * scratch + .17 * this.air) * Math.exp(-33 * Math.abs(a - .115));
        const stroke = (weight * (strike + thud) + board + lift + strap) * hit.scale;
        l += stroke * (1 - hit.pan);
        r += stroke * (1 + hit.pan);
      }
      left[i] = Math.tanh(1.29 * l);
      right[i] = Math.tanh(1.29 * r);
    }
    while (this.hoof.length && this.hoof[0].age > .33) this.hoof.shift();
  }
}
