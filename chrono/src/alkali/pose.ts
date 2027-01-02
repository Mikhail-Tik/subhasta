import * as T from 'three';
import { DISH, TILE, type Way } from './plates';
import { STICK } from './shapes';
import type { Hero } from './hero';

/* Where everything is at a given moment of the work. The score (score.ts) says how far each thing has gone; this puts it there. */
export const SEATS = {
  l: { cut: { eye: [-.016, -.272, .092], at: [-.007, -.158, .0215], fov: 26 }, dish: { eye: [-.012, -.212, .130], at: [.026, 0, .0885], fov: 34 }, hold: [-.15, -.12, .073] },
  p: { cut: { eye: [-.040, -.300, .112], at: [-.010, -.160, .0230], fov: 34 }, dish: { eye: [-.078, -.262, .146], at: [.010, -.020, .100], fov: 46 }, hold: [-.14, -.12, .086] },
} as const;
export interface Moment {
  /** how far the edge has gone down through the stick, 0..1; how the knife stands off before and after */
  cut: number; knife: number;
  /** the slice falls on its back, 0..1 */
  tip: number;
  /** the tweezers: from the stick to the slice, 0..1; how firmly they hold it, 0..1 */
  reach: number; hold: number; away: number;
  /** the slice's way: 0 on the tile, 1 before the eyes over the dish, 2 low over the water; let go: metres of fall */
  carry: number; fall: number;
  /** where over the water the tweezers are led, metres from the middle */
  aim: number;
  /** seconds the cut faces have been in the air */
  age: number; pieceAge: number;
  /** lying on the water, 0..1, and where */
  afloat: number; float: [number, number];
  /** the slice that stays a slice: how much of it is left, 1..0, how it has turned, its middle over the water */
  left: number; turn: number; rides: number; close: number;
  /** the bead of oil under the slice, 0..1, and its own fall in metres */
  bead: number; beadFall: number;
  /** the slice melts into a ball, 0..1; the ball */
  melt: number; ball: { x: number; y: number; r: number; heat: number } | null;
  /** the camera: 0 over the tile, 1 over the dish; nearer to the water; the viewer's own turn of the head */
  look: number; near: number; gaze: [number, number]; yaw: number; pitch: number; time: number;
}
export const rest = (): Moment => ({ cut: 0, knife: 0, tip: 0, reach: 0, hold: 1, away: 0, carry: 0, fall: 0, aim: 0, age: 0, pieceAge: 0, afloat: 0, float: [0, 0], left: 1, turn: 0, rides: .0006, close: 0, bead: 0, beadFall: 0, melt: 0, ball: null, look: 0, near: 0, gaze: [0, 0], yaw: 0, pitch: 0, time: 0 });

const V = (x = 0, y = 0, z = 0): T.Vector3 => new T.Vector3(x, y, z);
export const ease = (x: number): number => { const a = Math.min(1, Math.max(0, x)); return a * a * a * (a * (a * 6 - 15) + 10); };
const mix = (a: number, b: number, k: number): number => a + (b - a) * k;
const TURN = Math.atan2(.93, .36), CENTRE = V(TILE.x - .001, TILE.y - .002, TILE.top + STICK.high - .00012);
const Z = V(0, 0, 1), basis = (g: T.Vector3, t: T.Vector3): T.Quaternion => { const x = g.clone().normalize(), z = t.clone().addScaledVector(x, -t.dot(x)).normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z)); };

export function seat(camera: T.PerspectiveCamera, way: Way, forward: number, aspect: number, m: Moment): void {
  const { cut, dish } = SEATS[way], L = (a: readonly number[], b: readonly number[]): T.Vector3 => V(...(a as [number, number, number])).lerp(V(...(b as [number, number, number])), forward);
  const eye = L(cut.eye, dish.eye), at = L(cut.at, dish.at); eye.z += .012 * Math.sin(Math.PI * forward);
  /* the water comes nearer while the ball runs, and the eyes go after the ball */
  const wide = way === 'l' ? .046 : .030, follow = .8 + .2 * m.close, gx = Math.max(-wide, Math.min(wide, m.gaze[0] * follow)), gy = Math.max(-.004 - .018 * m.close, Math.min(.050, m.gaze[1] * follow));
  at.lerp(V(.004 * (1 - m.close) + gx, .012 * (1 - m.close) - .003 * m.close + gy, DISH.water + .015 - .0095 * m.close), .92 * m.near); eye.lerp(V(eye.x * .8 + gx * .25, eye.y + .040 + gy * .25, eye.z + .002), m.near);
  /* and nearer to the fresh cut, to see it shine and go dull */
  const close = ease(m.tip) * (1 - ease(forward * 2.2)); at.lerp(V(-.005, -.170, .0130), .75 * close); eye.lerp(at, .08 * close);
  const from = eye.clone().sub(at), breath = .0016;
  from.applyAxisAngle(Z, m.yaw + breath * Math.sin(m.time * .61)); const side = V().crossVectors(from, Z).normalize(); from.applyAxisAngle(side, m.pitch + breath * .7 * Math.sin(m.time * .83 + 1));
  camera.up.copy(Z); camera.position.copy(at).add(from); camera.lookAt(at);
  let half = Math.tan(T.MathUtils.degToRad(mix(cut.fov, dish.fov, forward) / 2)) * (1 - (way === 'l' ? .36 : .22) * m.near) * (1 - (way === 'l' ? .50 : .56) * m.near * m.close) * (1 - .20 * close);
  if (way === 'p') half = Math.min(half, .345 / aspect);
  camera.fov = T.MathUtils.radToDeg(2 * Math.atan(half)); camera.aspect = aspect; camera.near = .008; camera.far = 6; camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}

const hands = {} as Record<Way, T.Vector3>;
function holding(way: Way): T.Vector3 {
  if (hands[way]) return hands[way];
  const { dish, hold } = SEATS[way], c = new T.PerspectiveCamera(dish.fov, way === 'l' ? 16 / 9 : .462, .01, 5);
  c.up.copy(Z); c.position.set(dish.eye[0], dish.eye[1], dish.eye[2]); c.lookAt(dish.at[0], dish.at[1], dish.at[2]); c.updateMatrixWorld(); c.updateProjectionMatrix();
  return hands[way] = V(hold[0], hold[1], .5).unproject(c).sub(c.position).normalize().multiplyScalar(hold[2]).add(c.position);
}
/** the cut looks at the windows behind the left shoulder, and the jaws come from the upper left */
const FACE = V(-.33, -.925, .17).normalize(), BACK = V(-.62, .30, .72), DOWN = V(-.80, .52, .20), OVER = V(-.012, -.018, DISH.water + .0125), LIE = 1.44;

export function place(h: Hero, way: Way, m: Moment, shared: Record<string, T.IUniform>): void {
  const at = V(), q = new T.Quaternion(), stickTurn = new T.Quaternion().setFromAxisAngle(Z, TURN);
  h.rod.position.copy(CENTRE); h.rod.quaternion.copy(stickTurn);
  h.cut.age.value = Math.min(1.3, m.age); h.pieceAge.value = Math.min(1.3, m.pieceAge);
  const top = STICK.high * 1.03, edge = mix(top + .0002, -top, m.cut);
  h.cut.bite.value = m.cut >= 1 ? -top : edge; h.cut.dent.value = Math.min(1, m.cut * 3.2);
  h.lean.value = m.cut >= 1 ? 0 : .30 * m.cut;

  /* the slice: with the stick, then over on its back, then between the jaws */
  const phi = m.cut >= 1 ? mix(.30, LIE, m.tip) : 0, tip = new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -phi);
  const foot = V(-STICK.slice, 0, -STICK.high * .97), lying = V().sub(foot).applyQuaternion(tip).add(foot);
  lying.x -= .0016 * ease(m.tip * 1.4);
  const on = lying.applyQuaternion(stickTurn).add(CENTRE), onTurn = stickTurn.clone().multiply(tip);
  const down = stickTurn.clone().multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -LIE));
  const flatFoot = foot.clone().negate().applyQuaternion(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), -LIE)).add(foot); flatFoot.x -= .0016;
  const flat = flatFoot.applyQuaternion(stickTurn).add(CENTRE), core = V(-STICK.slice / 2, 0, 0);
  const centre0 = core.clone().applyQuaternion(down).add(flat);

  const k1 = ease(m.carry), k2 = ease(m.carry - 1), hand = holding(way);
  /* one grip for the whole way: a tip on the mirror, a tip behind it. Axes: x out of the cut, z along the tweezers */
  const lies0 = basis(V(1, 0, 0).applyQuaternion(down), DOWN), hold1 = basis(FACE, BACK), hold2 = basis(V(-.30, -.62, .72).normalize(), V(-.66, .02, .75));
  const jawTurn = lies0.clone().slerp(hold1, k1).slerp(hold2, k2);
  const centre = centre0.clone().lerp(hand, k1); centre.z += .020 * Math.sin(Math.PI * k1) * (1 - k1 * .5); centre.lerp(V(OVER.x + m.aim, OVER.y, OVER.z), k2); centre.x += m.aim * .35 * (1 - k2) * k1; centre.z += .012 * Math.sin(Math.PI * k2);
  const held = jawTurn.clone().multiply(lies0.clone().invert()).multiply(down), along = V(0, 0, 1).applyQuaternion(jawTurn);
  if (m.carry > 0 || m.fall > 0) { at.copy(core).applyQuaternion(held).negate().add(centre); at.z -= m.fall; q.copy(held);
    if (m.afloat > 0) { const flat2 = V(1, 0, 0).applyQuaternion(held), up = new T.Quaternion().setFromUnitVectors(flat2, V(...(m.close > 0 ? [.20 + .13 * Math.sin(m.time * 2.1) + .05 * Math.sin(m.time * 5.3), .02 + .12 * Math.sin(m.time * 1.5 + 1), 1] as const : [.08 * Math.sin(m.time * 9), .10, 1] as const)).normalize()).multiply(held); q.slerp(up, ease(m.afloat)); if (m.turn) q.premultiply(new T.Quaternion().setFromAxisAngle(Z, m.turn)); at.copy(core).multiplyScalar(m.left).applyQuaternion(q).negate().add(V(m.float[0], m.float[1], DISH.water + mix(m.rides, .0024, m.melt))); } } else { at.copy(on); q.copy(onTurn); }
  h.piece.position.copy(at); h.piece.quaternion.copy(q); h.piece.visible = m.melt < 1 && m.left > .03; h.eaten.value = 1 - m.left; h.wade.value = m.close > 0 ? m.afloat : 0; h.washed.value = Math.min(1, (1 - m.left) / .07);
  h.piece.scale.setScalar(Math.max(.03, m.left)); h.pieceGround.value = m.carry > .02 ? -1 : TILE.top;

  /* the tweezers: first they keep the stick from rolling, then they come for the slice, then they carry it */
  const r = ease(m.reach), stickGrip = V(.0165, 0, .0004).applyQuaternion(stickTurn).add(CENTRE), b = V(0, -1, 0).applyQuaternion(stickTurn), first = basis(b, V(-.36, .42, .83));
  const jaw = m.carry > 0 || m.fall > 0 ? centre.clone() : stickGrip.clone().lerp(centre0, r); if (m.carry <= 0) jaw.z += .012 * Math.sin(Math.PI * r) ** 1.2;
  jaw.addScaledVector(along, STICK.wide * .56 * (m.carry > 0 ? 1 : r));
  h.jaws.position.copy(jaw).addScaledVector(along, m.away * .20);
  h.jaws.quaternion.copy(first.slerp(jawTurn, m.carry > 0 ? 1 : r));
  h.jaws.visible = m.away < 1;
  const wide = mix(2 * STICK.wide * .985, STICK.slice, m.carry > 0 ? 1 : r); h.grip(wide + (1 - m.hold) * .0042);

  /* the knife comes down across the stick, drawing a little as it goes */
  const lift = m.knife, haft = -.115;
  h.knife.visible = lift < 1;
  const kq = new T.Quaternion().setFromAxisAngle(Z, TURN - Math.PI / 2).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), haft));
  const kp = V(-.0003, .0145 + .006 * (1 - m.cut), edge - .0016 * (1 - m.cut)).applyQuaternion(stickTurn).add(CENTRE);
  kp.z += .0035 * (m.cut <= 0 ? 1 : 0) * (1 + .12 * Math.sin(m.time * 1.7)) + .05 * ease(lift) + .0009; kp.add(V(.13, -.03, .02).multiplyScalar(ease(lift)));
  h.knife.position.copy(kp); h.knife.quaternion.copy(kq);

  /* a bead of oil gathers at the lowest place of the slice */
  h.bead.visible = m.bead > .02 && m.afloat <= 0;
  if (h.bead.visible) {
    let lowest = V(0, 0, 9); for (let i = 0; i < 48; i++) { const a = i / 48 * 2 * Math.PI, p = V(-STICK.slice * .5, Math.cos(a) * STICK.wide, Math.sin(a) * STICK.high).applyQuaternion(q).add(at); if (p.z < lowest.z) lowest = p; }
    const s0 = .00125 * m.bead ** .4, long = 1 + .45 * m.bead * (m.beadFall > 0 ? .2 : 1);
    h.bead.position.copy(lowest); h.bead.position.z -= s0 * long * .72 + m.beadFall; h.bead.scale.set(s0 * .86, s0 * .86, s0 * long);
  }
  h.melt.value = m.melt; for (const b2 of h.beads) b2.visible = m.afloat <= 0;
  h.ball.visible = !!m.ball;
  if (m.ball) { const { x, y, r: R, heat } = m.ball; h.ball.position.set(x, y, DISH.water + R * .615); h.ball.scale.set(R * 1.04, R * 1.04, R * .92); h.heat.value = heat; }
  h.level.value = m.carry > .5 || m.fall > 0 ? DISH.water : TILE.top;

  /* what throws a shade on the tile */
  const A = shared.rodA!.value as T.Vector4[], B = shared.rodB!.value as T.Vector4[];
  const rod = (i: number, on: boolean, a: T.Vector3, b2: T.Vector3, ra: number, rb = ra): void => { A[i]!.set(a.x, a.y, a.z, on ? ra : 0); B[i]!.set(b2.x, b2.y, b2.z, rb); };
  const R = STICK.high * .98, stickAt = (x: number): T.Vector3 => V(x, 0, 0).applyQuaternion(stickTurn).add(CENTRE);
  rod(0, true, stickAt(R * .55), stickAt(STICK.long - R * .6), R);
  h.own.updateMatrixWorld(true);
  h.legs.forEach(({ a }, i) => rod(1 + i, h.jaws.visible, a.localToWorld(V(.0004, 0, -.0016)), a.localToWorld(V(.0032, 0, .070)), .0007, .0028));
  rod(3, h.knife.visible, h.knife.localToWorld(V(.003, 0, .0045)), h.knife.localToWorld(V(.060, 0, .0055)), .0036, .0050);
  const c = core.clone().applyQuaternion(q).add(at), lies = m.cut >= 1 ? m.tip : 0, low2 = m.melt > 0 || m.carry > 1;
  (shared.disc!.value as T.Vector4).set(c.x, c.y, c.z, low2 ? 0 : 1); (shared.discFlat!.value as T.Vector4).set(mix(.0036, STICK.wide * 1.02, lies), mix(.0040, STICK.wide * 1.02, lies), mix(STICK.high * 1.04, .0030, lies), 0);
}
