import { dice } from './air';
import { loop, order, present } from './formation';
import type { Ride } from './ride';
import { roadOffset } from './way';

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
  return {
    steps : r.impacts, speed : r.speed, wood : r.surface==='wood',grass : r.surface==='grass',
    air : r.exertion, cart : 1/(1+.086*cart*cart), voices : 1/(1+.013*file*file),
    pan : Math.cos(r.yaw)+.1*Math.sin(r.yaw), glass,
  };
}

type Ear = ReturnType<typeof ear>;
const tau = Math.PI * 2;
type Strike = { age: number; depth: number; wood: boolean; grass: boolean; scale: number; pan: number };

// Damped transients, leather friction, wheel eccentricity, filtered air.
// Only a recorded crowd supplies human sounds. Both offline and live
// consumers pass through this exact mixer, including its random sequence.
export class RoadSound {
  private noise = dice(87213);
  private now = 0;
  private air = 0;
  private rustle = 0;
  private slow = 0;
  private prev = 0;
  private handling = 0;
  private glass = false;
  private hoof: Strike[] = [];
  private speed = 0;
  private wagon = 0;
  private crowd = 0;
  constructor(private murmur : Float32Array) {}
  fill(s : Ear, left : Float32Array, right : Float32Array) {
    const impacts = Math.min(4, Math.max(0, s.steps-this.prev));
    this.prev = s.steps;
    for (let i = 0; i<impacts; i++) this.hoof.push({
      age : -i*.018, depth:.91+this.noise()*.19, wood : s.wood, grass : s.grass,
      scale : (.61+.063*s.speed)*(.94+.12*this.noise()), pan : (this.noise()-.5)*.54,
    });
    if (s.glass !== this.glass) {this.handling = 1; this.glass = s.glass}
    for (let i = 0; i<left.length; i++) {
      const t = this.now++/sampleRate, n = this.noise()*2-1;
      this.air += .026*(n-this.air);
      this.rustle += .157*(n-this.rustle);
      this.slow += .009*(this.air-this.slow);
      this.speed += .00031*(s.speed-this.speed);
      this.wagon += .00027*(s.cart-this.wagon);
      this.crowd += .00012*(s.voices-this.crowd);
      this.handling *= .9995;
      const wind = (.117+this.speed*.03+.053*Math.sin(t*1.37)+.041*Math.cos(t*.62))*(this.air-.52*this.slow);
      const breath = s.air*.079*this.rustle*Math.max(0, Math.sin(t*3.53));
      const click = this.handling*(.103*n+.119*Math.sin(8560*t));
      const v = t*.83/.55;
      const axle = this.wagon*(.027*Math.sin(1335*t+12*Math.sin(v*7))*(.39+.59*Math.cos(v))
        +(.14*this.rustle+.27*this.slow)*(.63+.38*Math.sin(v*19)));
      const crowd = ((t+1.33)%12.59)*sampleRate|0;
      const voices = this.crowd*1.1*(this.murmur[crowd] ?? 0);
      const backdrop = axle+voices;
      let l = wind+breath+click+backdrop*(1-.59*s.pan), r = wind+breath+click+backdrop*(1+.59*s.pan);
      for (const hit of this.hoof) {
        const a = hit.age;
        hit.age += 1/sampleRate;
        if (a<0 || a>.37)continue;
        const u = a*hit.depth, weight = hit.grass ? .58 : 1;
        const sole = Math.sin(tau*u*((hit.wood ? 141 : 79)+34*Math.exp(-87*u)));
        const thud = .345*sole*Math.exp(-u*(hit.wood ? 26 : 43));
        const crack = (.21*n+.12*Math.sin(2844*u))*Math.exp(-u*151);
        const decay = hit.wood ? .176*Math.sin(2164*u)*Math.exp(-29*u):
          (hit.grass ? .21*n:.28*this.rustle)*Math.exp(-21*u);
        const strap = .045*(Math.sin(6812*u+14*Math.sin(56*u))+.41*n)*Math.exp(-31*Math.abs(u-.083));
        const stroke = (weight*(thud+crack)+decay+strap)*hit.scale;
        l += stroke*(1-hit.pan); r += stroke*(1+hit.pan);
      }
      left[i] = Math.tanh(1.25*l); right[i] = Math.tanh(1.25*r);
    }
    while (this.hoof.length && this.hoof[0].age>.37) this.hoof.shift();
  }
}
