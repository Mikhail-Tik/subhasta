// Millimetres along the axis, positive into the winding. The current and
// sensitivity are relative. Neither the field nor the load was measured.
export class Magnet {
  constructor(public tip = -17, public pole: 1 | -1 = 1,
    public strength = 1, public length = 215.9) {}
}

export class Coil {
  // Effective turns per branch of the bundle. The illustration has 87.
  constructor(public mouth = 0, public turns = 87,
    public resistance = 1, public length = 165.1, public fringe = 9.5) {}

  linkage(m: Magnet) {
    // Integrate a smoothed box field over a uniform winding. At the
    // far end the LEADING pole leaves before the trailing one arrives.
    const x = m.tip - this.mouth;
    const ramp = (z: number) => .5 * (z + Math.hypot(z, this.fringe));
    const through = (q: number) => ramp(q) - ramp(q - this.length);
    return this.turns * m.pole * m.strength * (through(x) - through(x - m.length)) / this.length;
  }

  current(previous: number, next: number, dt: number) {
    return dt > 0 ? (previous - next) / (this.resistance * dt) : 0;
  }
}

export class Needle {
  angle = 0;
  velocity = 0;
  constructor(public frequency = 44, public sensitivity = -.0075) {}

  // Exact solution over one frame for a light, critically damped needle.
  // x'' + 2w x' + w²(x - kI) = 0. Stops bound the physical swing.
  advance(current: number, dt: number) {
    const w = this.frequency, target = this.sensitivity * current;
    const x = this.angle - target, b = this.velocity + w * x;
    const decay = Math.exp(-w * dt);
    this.angle = target + (x + b * dt) * decay;
    this.velocity = (this.velocity - w * b * dt) * decay;
    if (Math.abs(this.angle) > 1.32) {
      this.angle = Math.sign(this.angle) * 1.32;
      this.velocity = 0;
    }
    if (!current && Math.abs(this.angle) + Math.abs(this.velocity) < 1e-5) {
      this.angle = this.velocity = 0;
    }
  }
}

export const inner = 148, outer = -19;
export const limit = (stroke: number) => Math.max(outer, Math.min(inner, stroke));

export class Experiment {
  private flux: number;
  current = 0;
  constructor(readonly coil = new Coil(), readonly magnet = new Magnet(), readonly needle = new Needle()) {
    this.flux = coil.linkage(magnet);
  }

  step(dt: number) {
    const next = this.coil.linkage(this.magnet);
    this.current = this.coil.current(this.flux, next, dt);
    this.flux = next;
    this.needle.advance(this.current, dt);
  }
}
