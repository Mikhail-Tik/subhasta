import * as T from 'three';
import { Watch } from './watch';
import { bearing, ease } from './way';
import { roadOffset } from './formation';
import { headings, mountTime, pass, Ride, smooth, tick, type Gait, type Obstacle } from './ride';

export function isGait(name: string): name is Gait {
  return Object.hasOwn(headings, name);
}

// A replay enters through the same fixed-step simulation as the keyboard.
// The camera follows that simulation. It never advances or rewinds the horse.
export class Journey {
  ride: Ride;
  watch = new Watch();
  target = 0;
  progress = 0;
  back = 0;
  third = false;
  side = false;
  look = 0;
  tilt = 0;
  inspect = false;
  framing = 0;
  attention = 0;
  // 1 on a telephone held upright, 0 on any screen as wide as it is tall.
  wide = 0;
  private directionOfMount = 1;
  private stopping = false;
  noRoom = false;
  private accumulator = 0;
  private buttons = new Set<string>();
  private elapsed = 0;
  private cameraPoint = new T.Vector3();
  private focusPoint = new T.Vector3();
  private direction = new T.Vector3();
  private up = new T.Vector3(0, 1, 0);
  private right = new T.Vector3(1, 0, 0);
  constructor(readonly obstacles: Obstacle[]) {
    this.ride = new Ride(obstacles);
  }
  reset() {
    this.watch = new Watch();
    this.target = this.progress = this.accumulator = this.elapsed = 0;
    this.framing=0;this.inspect=false;this.attention=0;
    this.back = this.look = this.tilt = 0;
    this.third = this.side = this.stopping = this.noRoom = false;
    this.directionOfMount = 1;
    this.buttons.clear();
    this.ride = new Ride(this.obstacles);
  }
  start(gait: Gait, time: number, view = '') {
    this.reset();
    this.progress = 1;
    this.target = headings[gait];
    this.side = view === 'side';
    this.third = view === 'rear';
    this.back = this.third ? 1 : 0;
    this.ride = pass(gait, time, this.obstacles);
    this.elapsed = mountTime + this.ride.elapsed;
  }
  get inSaddle() { return this.progress >= 1 }
  get eyes() { return this.progress > .775 && this.back < .31 && !this.side }
  get standing() { return this.progress === 0 && this.ride.beside.side !== 0 }
  act() {
    const r=this.ride, w=this.watch;
    if (r.encounters.answer()) return;
    if (r.water.here && !r.water.holding && !this.standing) {this.changeSeat();return}
    if (r.water.here) {
      w.read=false;
      if(r.water.served&&!r.water.holding)this.changeSeat(); else r.water.take(this.standing);
      return;
    }
    if (w.holding && !w.observing && w.line(r)==='Смотреть') w.eye();
    else w.take(r);
  }
  changeSeat() {
    if(this.ride.water.holding || this.watch.holding) return;
    if (this.standing) {
      this.directionOfMount = 1;
    } else if (this.inSaddle) {
      this.stopping = true;
      this.target = 0;
    }
  }
  get time() { return this.elapsed }
  bind(canvas: HTMLCanvasElement, begin: () => void, reset: () => void) {
    addEventListener('keydown', e => {
      const k = e.code;
      if (k === 'KeyR') { this.reset(); reset(); return }
      const w = this.watch;
      if (k==='KeyZ'&&!e.repeat&&this.ride.encounters.answer(true))return;
      if (k === 'KeyX' && (this.standing || this.inSaddle) && !e.repeat) { if (this.ride.water.here || this.ride.encounters.asking) this.act();
        else w.take(this.ride);
        return }
      if (this.ride.water.holding) {
        if ((k==='Space' || k==='KeyE') && !e.repeat) {e.preventDefault();this.act()}
        return;
      }
      if (w.holding) {
        if(k==='Space') {e.preventDefault(); if(!e.repeat)w.eye()}
        if(k==='Escape'){e.stopImmediatePropagation();if(w.observing)w.eye();else w.take(this.ride)}
        return;
      }
      const go = k === 'KeyW' || k === 'ArrowUp';
      if ((k === 'KeyE' || go) && !e.repeat) {
        if (this.standing || (k === 'KeyE' && this.inSaddle)) this.changeSeat();
        else begin();
      }
      if (!this.progress && !this.standing) return;
      if (k.startsWith('Arrow') || k === 'Space') e.preventDefault();
      this.buttons.add(k);
      if (e.repeat) return;
      if (k === 'KeyC') { this.look = this.tilt = 0 }
      if (this.standing || this.stopping || this.directionOfMount < 0) return;
      if (k === 'KeyW' || k === 'ArrowUp') this.target = Math.min(3, this.target + 1);
      if (k === 'KeyS' || k === 'ArrowDown') this.target = Math.max(0, this.target - 1);
      if (k === 'Space') this.target = 0;
      if (/^Digit[123]$/.test(k)) this.target = Number(k.slice(-1));
      if (k === 'KeyV') this.third = !this.third;
    });
    addEventListener('keyup', e => {
      this.buttons.delete(e.code);
      // An attainable keyboard detent along either wheel track. Never
      // restore a lateral position or interfere with a held turn.
      if (['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)) {
        const r = this.ride, da = Math.sin(r.yaw - bearing);
        if (Math.abs(roadOffset(r.x, r.z)) < 4 && Math.abs(da) < .032)
          r.yaw -= Math.atan(Math.tan(r.yaw - bearing));
      }
    });
    addEventListener('blur', () => { this.buttons.clear(); this.target = 0 });
    canvas.addEventListener('pointerdown', e => canvas.setPointerCapture(e.pointerId));
    canvas.addEventListener('pointermove', e => {
      if ((this.inSaddle || this.standing) && canvas.hasPointerCapture(e.pointerId)) {
        const bucket=this.ride.water;
        if(bucket.holding){bucket.spin+=e.movementX*.009;bucket.nod=T.MathUtils.clamp(bucket.nod+e.movementY*.004,-.39,.39);return}
        if(this.watch.holding){this.watch.pan(e.movementX,e.movementY);return}
        this.look = T.MathUtils.clamp(this.look - e.movementX * .006, -2.95, 2.95);
        this.tilt = T.MathUtils.clamp(this.tilt + e.movementY * .004, -.83, .54);
      }
    });
    canvas.addEventListener('wheel', e => {
      if(this.watch.observing){e.preventDefault();this.watch.zoom(e.deltaY, e.shiftKey)}
    }, {passive:false});
    canvas.addEventListener('dblclick', () => { this.look = this.tilt = 0 });
  }
  advance(seconds: number, steering?: number) {
    this.accumulator += seconds;
    const left = this.buttons.has('KeyA') || this.buttons.has('ArrowLeft');
    const right = this.buttons.has('KeyD') || this.buttons.has('ArrowRight');
    while (this.accumulator >= tick) {
      this.accumulator -= tick;
      this.elapsed += tick;
      const r = this.ride;
      if (r.beside.side) {
        // The column keeps its own clock while the rider is on the ground.
        r.step(0, 0);
        this.progress = T.MathUtils.clamp(this.progress + this.directionOfMount * tick / mountTime, 0, 1);
        if (this.progress === 0) this.directionOfMount = 0;
        if (this.inSaddle) r.beside.side = 0;
      } else {
        this.progress = Math.min(1, this.elapsed / mountTime);
        if (this.inSaddle) {
          const steer = this.stopping ? 0 : steering ?? (Number(left) - Number(right));
          r.step(this.target, steer);
          if (r.blocked) this.target = 0;
          if (r.speed || steer) this.noRoom = false;
          this.back = T.MathUtils.clamp(this.back + (this.third ? 1 : -1) * tick / .81, 0, 1);
          if (this.stopping && !r.speed && !r.blend && r.feet.every(f => f.planted)) {
            this.stopping = false;
            this.noRoom = !r.landing();
            if (!this.noRoom) this.directionOfMount = -1;
          }
        }
      }
      const peer=this.inSaddle&&!this.third&&(this.inspect||this.buttons.has('ShiftLeft')||this.buttons.has('ShiftRight'));
      this.attention=T.MathUtils.clamp(this.attention+(peer?1:-1)*tick/.67,0,1);
      this.watch.step(r,tick);
      if (this.inSaddle || this.standing) {
        if (this.buttons.has('KeyQ')) this.look = Math.min(2.84, this.look + tick * 3.5);
        if (this.buttons.has('KeyF')) this.look = Math.max(-2.84, this.look - tick * 3.5);
      }
    }
  }
  frame(camera: T.PerspectiveCamera, horse: T.Mesh) {
    const r = this.ride, t = this.progress, wide = this.wide = ease(.95, .5, camera.aspect);
    const point = this.cameraPoint, target = this.focusPoint;
    if (this.side) {
      point.set(-4.95, 1.34, .81);
      target.set(0, 1.226, -.19);
      point.applyAxisAngle(this.up, r.yaw);
      target.applyAxisAngle(this.up, r.yaw);
      point.add(horse.position); target.add(horse.position);
      camera.position.copy(point);
      camera.fov = 35;
      camera.lookAt(target);
      camera.updateProjectionMatrix();
      return 5;
    }
    const turn = smooth(this.back);
    // Raise the eye above the cap before travelling back over the collar.
    const retreat = smooth((this.back - .25) / .75);
    const high = smooth(this.back * 2.5);
    const yaw = r.yaw + this.look;
    // The coat follows the saddle down the bank. Apply the same grade to
    // the eye socket, keeping the gait's nod damped and the horizon level.
    const grade = (horse.rotation.x - r.pitch) * (1 - turn) * smooth(t);
    // Look past the ears as the road drops below the marching column.
    // Let a deliberate look back, a dismount or the telescope override it.
    const valley=ease(3,17,r.x)*(1-ease(22,40,r.x))*smooth(t)*(1-turn)
      *(1-ease(.28,1.17,Math.abs(this.look)))*(1-this.watch.iris);
    const pitch = .437 - .238*valley - .174 * turn - ease(8, 50, r.x) * (.154 - .048 * turn) + this.tilt + .074 * r.pitch - grade * Math.cos(this.look);
    const gaze = this.direction.set(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    // Lean out over the right stirrup to keep both hands below the seal.
    const present=ease(.52,2.22,r.delivery)*(1-ease(4.63,6.47,r.delivery))*(1-turn);
    const peek = Math.sin(this.look) * .22 - .196*present;
    point.set(-peek, 2.297 + r.seat - r.lean * .096,
      -.115 - .68 * r.lean - .21 * Math.sin(this.look) ** 2);
    point.applyAxisAngle(this.right, grade).applyAxisAngle(this.up, r.yaw).add(horse.position);
    // Keep the eye above the seat, absorbing the sharpest part of the stride.
    point.y -= .45*(r.lift+r.seat-.048)*ease(3.8,5.8,r.speed)*(1-turn);
    point.y += high * .576 + retreat * .213;
    point.x += 4.09 * retreat * Math.sin(yaw);
    point.z += 4.09 * retreat * Math.cos(yaw);
    target.copy(point).addScaledVector(gaze, 4.6);
    if (t < 1 && r.beside.side) {
      // Arc over the cap, visiting a point outside the shoulder before
      // lowering the camera to the standing man's height. Never return
      // to the original camp mark during a dismount.
      const side = r.beside.side;
      const swing = smooth((1 - t) / .74);
      const orbit = r.yaw + side * 1.24 + this.look;
      const distance = 3.98;
      gaze.set(r.x + distance * Math.sin(orbit), horse.position.y + 1.49 + this.tilt * 2.2,
        r.z + distance * Math.cos(orbit));
      // If the dismount looks through the column, clear the load and
      // the driver. Use the whole lane so the camera does not bob with
      // every passing wagon. A free line of sight keeps the low orbit.
      const near = roadOffset(r.x, r.z), far = roadOffset(gaze.x, gaze.z);
      const start = near + .28 * (far - near);
      const lo = Math.min(start, far), hi = Math.max(start, far);
      const crosses = (a: number, b: number) => smooth((b - lo) / .78) * smooth((hi - a) / .78);
      const cover = Math.max(crosses(-1.37, 1.37), crosses(-4.05, -1.13));
      gaze.y += cover * (2.92 - Math.min(0, this.tilt * 2.2));
      point.lerp(gaze, swing);
      point.y += 1.4 * Math.sin(swing * Math.PI);
      target.lerp(gaze.set(r.x, horse.position.y + 1.22, r.z), swing);
    } else if (t < 1) {
      const approach = smooth(t / .71), settle = smooth((t - .56) / .44);
      const offset = 1 - settle;
      point.x += offset * (.87 - .48 * t);
      point.z += offset * (.81 - .3 * t);
      point.y += offset * .98;
      point.lerp(gaze.set(-.38, 1.43, 5.05), 1 - approach);
      target.lerp(gaze.set(-.92, 1.52, 0), 1 - smooth((t - .19) / .81));
      target.lerp(gaze.set(.12 - .47 * wide, 1.04, 0), 1 - smooth(t / .31));
    }
    camera.fov = 34 - 37*Math.max(smooth(this.attention),this.framing*(1-turn))*(1-.45*wide) + wide*(24-11*smooth(t)) + smooth(t) * (36 - 15 * turn) + (r.beside.side ? 9 * (1 - smooth(t)) : 0);
    // On a narrow upright screen keep both outstretched arms in the
    // frame, including the far corner of the dispatch at the exchange.
    const handover=wide*present;
    camera.fov+=4*handover;
    camera.position.copy(point);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    // Shift the lens down instead of tipping it all the way down. Keep
    // the two boundary rays, including the one through the rider's hands.
    // This keeps a standing person upright even near a wide frame edge.
    const shift = T.MathUtils.clamp(pitch * .8, -.29, .35) * smooth(t) * (1 - turn);
    if (shift) {
      camera.rotateX(shift);
      const half = T.MathUtils.degToRad(camera.fov * .5);
      const top = Math.tan(half - shift), bottom = Math.tan(half + shift);
      const e = camera.projectionMatrix.elements;
      e[5] = 2 / (top + bottom);
      e[0] = e[5] / camera.aspect;
      e[8] = .22*handover;
      e[9] = (top - bottom) / (top + bottom);
      camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
    }
    return 5.08 + .95*smooth(this.attention) - smooth(t) * (3.81 - 3.46 * turn);
  }
}
