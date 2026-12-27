import * as T from 'three';
import { headings, mountTime, pass, Ride, smooth, tick, type Gait, type Obstacle } from './ride';

export function isGait(name: string): name is Gait {
  return Object.hasOwn(headings, name);
}

// A replay enters through the same fixed-step simulation as the keyboard.
// The camera follows that simulation. It never advances or rewinds the horse.
export class Journey {
  ride: Ride;
  target = 0;
  progress = 0;
  back = 0;
  third = false;
  side = false;
  look = 0;
  tilt = 0;
  private accumulator = 0;
  private buttons = new Set<string>();
  private elapsed = 0;
  private cameraPoint = new T.Vector3();
  private focusPoint = new T.Vector3();
  private direction = new T.Vector3();
  private up = new T.Vector3(0, 1, 0);
  constructor(readonly obstacles: Obstacle[]) {
    this.ride = new Ride(obstacles);
  }
  reset() {
    this.target = this.progress = this.accumulator = this.elapsed = 0;
    this.back = this.look = this.tilt = 0;
    this.third = this.side = false;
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
  get time() { return this.elapsed }
  bind(canvas: HTMLCanvasElement, begin: () => void, reset: () => void) {
    addEventListener('keydown', e => {
      const k = e.code;
      if (k === 'KeyR') { this.reset(); reset(); return }
      if (k === 'KeyE' || k === 'KeyW' || k === 'ArrowUp') begin();
      if (!this.progress) return;
      if (k.startsWith('Arrow') || k === 'Space') e.preventDefault();
      this.buttons.add(k);
      if (e.repeat) return;
      if (k === 'KeyW' || k === 'ArrowUp') this.target = Math.min(3, this.target + 1);
      if (k === 'KeyS' || k === 'ArrowDown') this.target = Math.max(0, this.target - 1);
      if (k === 'Space') this.target = 0;
      if (/^Digit[123]$/.test(k)) this.target = Number(k.slice(-1));
      if (k === 'KeyV') this.third = !this.third;
      if (k === 'KeyC') { this.look = this.tilt = 0 }
    });
    addEventListener('keyup', e => this.buttons.delete(e.code));
    addEventListener('blur', () => { this.buttons.clear(); this.target = 0 });
    canvas.addEventListener('pointerdown', e => canvas.setPointerCapture(e.pointerId));
    canvas.addEventListener('pointermove', e => {
      if (this.inSaddle && canvas.hasPointerCapture(e.pointerId)) {
        this.look = T.MathUtils.clamp(this.look - e.movementX * .006, -2.95, 2.95);
        this.tilt = T.MathUtils.clamp(this.tilt + e.movementY * .004, -.83, .54);
      }
    });
    canvas.addEventListener('dblclick', () => { this.look = this.tilt = 0 });
  }
  advance(seconds: number) {
    this.accumulator += seconds;
    const left = this.buttons.has('KeyA') || this.buttons.has('ArrowLeft');
    const right = this.buttons.has('KeyD') || this.buttons.has('ArrowRight');
    while (this.accumulator >= tick) {
      this.accumulator -= tick;
      this.elapsed += tick;
      this.progress = Math.min(1, this.elapsed / mountTime);
      if (this.inSaddle) {
        this.ride.step(this.target, Number(left) - Number(right));
        if (this.ride.blocked) this.target = 0;
        this.back = T.MathUtils.clamp(this.back + (this.third ? 1 : -1) * tick / .81, 0, 1);
        if (this.buttons.has('KeyQ')) this.look = Math.min(2.84, this.look + tick * 3.5);
        if (this.buttons.has('KeyF')) this.look = Math.max(-2.84, this.look - tick * 3.5);
      }
    }
  }
  frame(camera: T.PerspectiveCamera, horse: T.Mesh) {
    const r = this.ride, t = this.progress;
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
    const pitch = .437 - .174 * turn + this.tilt + .15 * r.pitch;
    const gaze = this.direction.set(-Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
    const peek = Math.sin(this.look) * .22;
    point.set(-peek, 2.297 + r.seat - r.lean * .096 + high * .576 + retreat * .213,
      -.115 - .68 * r.lean - .21 * Math.sin(this.look) ** 2);
    point.applyAxisAngle(this.up, r.yaw).add(horse.position);
    point.x += 4.09 * retreat * Math.sin(yaw);
    point.z += 4.09 * retreat * Math.cos(yaw);
    target.copy(point).addScaledVector(gaze, 4.6);
    if (t < 1) {
      const approach = smooth(t / .71), settle = smooth((t - .56) / .44);
      const offset = 1 - settle;
      point.x += offset * (.87 - .48 * t);
      point.z += offset * (.81 - .3 * t);
      point.y += offset * .98;
      point.lerp(gaze.set(-.38, 1.43, 5.05), 1 - approach);
      target.lerp(gaze.set(-.92, 1.52, 0), 1 - smooth((t - .19) / .81));
      target.lerp(gaze.set(.12, 1.04, 0), 1 - smooth(t / .31));
    }
    camera.fov = 34 + smooth(t) * (36 - 15 * turn);
    camera.position.copy(point);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
    return 5.08 - smooth(t) * (3.81 - 3.46 * turn);
  }
}
