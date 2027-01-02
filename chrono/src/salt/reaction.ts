/** Normalised amounts, no quantities or experimental recipe.
 * One alkali atom loses its outer electron. Each atom of X₂ accepts one.
 * The light curve and relaxation times are artistic reconstruction. */
export interface Metal {
  sign: string;
  shells: readonly number[];
  emission: [number, number, number];
  activity: number;
}
export interface Halogen {
  sign: string;
  shells: readonly number[];
  tint: [number, number, number];
  activity: number;
}
export const sodium: Metal = { sign: 'Na', shells: [2,8,1], emission: [1,.565,.0005], activity: 1 };
export const chlorine: Halogen = { sign: 'Cl', shells: [2,8,7], tint: [.56,.73,.041], activity: 1 };
export const clamp = (v: number) => Math.min(1, Math.max(0, v));
export function ramp(a: number, b: number, v: number) {
  const f = clamp((v-a)/(b-a));
  return f*f*(3-2*f);
}

export function reaction(m: Metal, x: Halogen) {
  const gives = m.shells.at(-1), takes = 8 - (x.shells.at(-1) ?? 0);
  if (gives !== 1 || takes !== 1 || !(m.activity*x.activity > 0)) {
    throw new RangeError('Здесь нужна пара из щелочного металла и галогена');
  }
  const product = m.sign+x.sign;
  const rate = Math.sqrt(m.activity*x.activity);
  const hue = m.emission.map(v => v * Math.min(1.3,rate)) as Metal['emission'];
  return {
    product, hue, tint: x.tint, equation: `2${m.sign} + ${x.sign}₂ = 2${product}`,
    at(seconds: number) {
      const t = Math.max(0, seconds)*rate;
      const extent = ramp(0, 4.8, t);
      const settling = ramp(3.3,8.9,t);
      const heat = ramp(0,.48,t)*(1-ramp(.62,4.8,t)) *
        (1-.17*ramp(.48,1.6,t)*Math.sin(t*10.9)**2);
      const dust = ramp(.03,.66,t)*.72 + .28*settling;
      return {
        t, heat, gas: 1-extent, metal: 1-extent, dust,
        mist: ramp(0,.6,t)*(1-settling), spread: ramp(.52,4.3,t),
        solid: extent*settling, suspended: extent*(1-settling),
        electrons: 2*extent*gives, zoom: ramp(7.65,14.35,t),
        withdrawal: ramp(4.8,7.36,t)
      };
    }
  };
}
export const salt = reaction(sodium,chlorine);

export type Focus = 'Na'|'Cl₂'|'NaCl';
export class Bench {
  shield = 0;
  spoon = 0;
  elapsed = 0;
  time = 0;
  private auto = false;
  private goal = 0;
  private back = false;
  get phase() {
    if (this.shield < 1) return 'guard';
    if (this.spoon < 1) return 'lower';
    return this.elapsed < 14.35 ? 'burn' : 'done';
  }
  /** A short stroke can be reversed, or the pupil can simply tap. */
  hold() {
    this.auto = this.back = false;
  }
  drag(delta: number, guard: boolean) {
    if (this.elapsed || this.spoon === 1) return;
    if (guard && this.spoon === 0) this.shield = clamp(this.shield + delta);
    else if (!guard) this.spoon = Math.min(this.shield === 1 ? 1 : .23, clamp(this.spoon + delta));
  }
  release(guard: boolean, tap: boolean) {
    if (this.spoon === 1) return;
    if (guard && this.shield===1) return;
    if (guard && !this.spoon) {
      this.goal = (tap || this.shield > .7) ? 1 : 0;
      this.auto = true;
    } else if (this.shield === 1) {
      this.goal = (tap || this.spoon > .78) ? 1 : 0;
      this.auto = true;
    } else {
      if (tap) this.spoon=.12;
      this.back = true;
    }
  }
  step(dt: number) {
    this.time += dt;
    if (this.spoon === 1) {
      this.elapsed += dt;
      return;
    }
    if (this.back) this.spoon = Math.max(0,this.spoon-dt);
    if (!this.auto) return;
    const guard = this.shield < 1 && !this.spoon;
    const key = guard ? 'shield' : 'spoon';
    const speed = guard ? 1.4 : .68;
    this[key] = clamp(this[key] + Math.sign(this.goal-this[key])*speed*dt);
    if (this[key] === this.goal) this.auto = false;
  }
}

export function pose(b: Bench, focus?: Focus, strength = 0) {
  const u = strength, v = 1-u;
  const s = b.spoon*v + (focus === 'Na' ? .46 : focus === 'NaCl' ? 1 : 0)*u;
  // Formula touches briefly isolate a substance without replaying the reaction.
  const r = salt.at(b.elapsed);
  if (u>0) {
    const other = salt.at(focus==='NaCl' ? 15 : 0);
    for (const key of Object.keys(r) as (keyof typeof r)[]) r[key]=v*r[key]+u*other[key];
  }
  const withdrawal = r.withdrawal;
  const travel = ramp(0,.45,s);
  const plunge = ramp(.45,1,s);
  const target = focus === 'Cl₂' ? u : 0;
  return {
    ...r, shield: b.shield, time: b.time, pulse: u, wave: target,
    x: -.057*(1-travel), z: .164+.023*travel-.112*plunge+.187*withdrawal,
    glint: focus === 'NaCl' ? u : 0, drop: focus === 'Na' ? u : 0
  };
}
export type Pose = ReturnType<typeof pose>;
