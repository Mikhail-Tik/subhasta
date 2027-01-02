import { Pool } from '../alkali/pool';
import { Score, type World, type Cue } from '../alkali/score';
import { DISH } from '../alkali/plates';
import type { Metal } from '../alkali/metal';

// On the last step of a solid piece the radius is exactly zero.
// There is then no contact patch to normalise on the wave grid.
class TablePool extends Pool {
  override push(x:number,y:number,height:number,width:number) {
    if(width>0)super.push(x,y,height,width);
  }
  override mark(x:number,y:number,much:number,width:number) {
    if(width>0)super.mark(x,y,much,width);
  }
}

/** A place at the table. The clock starts with the cut already made and the
 * screen down. Chemistry, melting, buoyancy and propulsion belong to Score. */
export class Trial {
  score!: Score;
  world!: World;
  held = false;
  private active = false;
  constructor(readonly metal: Metal, private readonly feed: World['feed'], public cue: World['cue'] = () => {}) {
    this.reset();
  }
  reset() {
    const s = this.score = new Score(this.metal.temper);
    s.phase = 'over'; s.shield = 1;
    Object.assign(s.m, {cut:1, knife:1, tip:1, reach:1, carry:1, look:1});
    this.world = {pool:new TablePool(DISH.r - DISH.wall),feed:this.feed,cue:(...args)=>this.cue(...args)};
    this.held = this.active = false;
  }
  get ready() { return this.score.phase === 'over'; }
  get seen() { return this.score.phase === 'run' || this.score.phase === 'calm'; }
  get quiet() { return this.score.phase === 'calm' && this.score.since >= 4; }
  take() {
    if (!this.ready || this.held) return;
    this.held = this.active = true;
    this.score.grab();
  }
  move(dx:number, dy:number) {
    if (!this.held) return;
    this.score.move(dx,dy);
    this.score.m.carry = 1+this.score.lower;
    this.score.m.aim = this.score.across;
  }
  release(cancel=false) {
    if (!this.held) return;
    this.held = false;
    if (cancel || this.score.lower <= .72) this.score.lower = this.score.across = 0;
    this.score.release();
  }
  drop() {
    if (!this.ready) return;
    this.take();
    this.score.lower=1;
    this.release();
  }
  /** Idle tools never lower themselves. Finished reactions stay finished
   * until a pupil repeats the comparison. */
  advance(dt:number) {
    if (!this.active || this.quiet) return;
    const s=this.score;
    const n=Math.max(1,Math.ceil(dt*90));
    for(let j=0;j<n;j++){
      if(this.ready) { s.idle=0; s.m.bead=0; }
      s.step(dt/n,this.world);
    }
    this.world.pool.step(dt);
  }
}

export type Signal = { t:number; cue:Cue; loud:number; x:number };
export const canPredict = (trials:readonly Trial[]) => trials.every(t => t.seen &&
  (t.metal.temper.fire ? t.score.phase === 'calm' && t.score.since>.85 : t.score.since>1.5 || t.score.phase==='calm'));

/** An upward drag means a more vigorous reaction. A tap chooses no answer. */
export function prediction(rise:number) {
  return rise>.32 ? 'higher' : rise<-.32 ? 'lower' : 'undecided';
}
