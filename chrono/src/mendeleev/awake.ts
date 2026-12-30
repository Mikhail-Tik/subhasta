import * as T from 'three';
import { FIRST, LATER } from './elements';
import { NIGHT, ease } from './hours';
import { facing, hands, holds, pushes, type Key, type Way } from './hand';
import { strokes } from './signs';

/* awake.ts — the desk before the sleep: cards laid like kin in rows, the last one in his hand. By its weight arsenic comes after zinc, into
   aluminium's row, and there it does not belong. That there were cards he told himself (The Principles of Chemistry, 1905, II, p. 30, note 15a);
   how they looked, and that this one was the last, is ours. */
const W = .62, D = .86;
export async function awake(scene: T.Scene, placeOf: (column: number, row: number) => T.Vector3, laid: readonly { sign: string; column: number; row: number }[]) {
  const group = new T.Group(); scene.add(group);
  const shape = new T.BoxGeometry(W, .010, D, 10, 1, 12), a = shape.attributes.position as T.BufferAttribute;
  for (let i = 0; i < a.count; i++) a.setY(i, a.getY(i) + .012 * (a.getX(i) / W * 2) ** 2 + .006 * Math.sin(a.getZ(i) * 5)); shape.computeVertexNormals();
  const rnd = (n: number): number => { const s = Math.sin(n * 91.7 + 12.3) * 43758.5453; return s - Math.floor(s); };
  const maps: T.Texture[] = [], stock = new T.MeshStandardMaterial({ color: 0xd9ccb0, roughness: .85 });
  const card = (sign: string, weight: number, n: number): T.Mesh => {
    const c = document.createElement('canvas'); c.width = 372; c.height = 516; const g = c.getContext('2d')!; g.fillStyle = '#ddd1b6'; g.fillRect(0, 0, 372, 516);
    for (let i = 0; i < 1300; i++) { g.fillStyle = `rgba(${rnd(i + n) < .5 ? '96,70,38' : '250,244,226'},${(.06 * rnd(i + n * 3)).toFixed(3)})`; g.fillRect(rnd(i + n * 5) * 372, rnd(i + n * 7) * 516, 1 + 26 * rnd(i + 2), 1 + rnd(i + 6)); }
    const e = g.createLinearGradient(0, 0, 372, 516); e.addColorStop(0, 'rgba(120,86,44,.16)'); e.addColorStop(.3, 'rgba(120,86,44,0)'); e.addColorStop(1, 'rgba(120,86,44,.10)'); g.fillStyle = e; g.fillRect(0, 0, 372, 516);
    /* iron ink: thick where the pen pressed */
    const write = (text: string, x: number, y: number, high: number, seed: number): void => { const { lines, wide } = strokes(text, seed); g.lineCap = g.lineJoin = 'round'; for (const l of lines) for (let i = 1; i < l.length; i++) { const p = l[i - 1]!, q = l[i]!, down = Math.max(0, q[1] - p[1]) / (Math.hypot(q[0] - p[0], q[1] - p[1]) + 1e-4); g.strokeStyle = `rgba(${34 + 20 * rnd(i)},${24 + 12 * rnd(i)},${26},.93)`; g.lineWidth = high * (.028 + .048 * down); g.beginPath(); g.moveTo(x + (p[0] - wide / 2) * high, y + p[1] * high); g.lineTo(x + (q[0] - wide / 2) * high, y + q[1] * high); g.stroke(); } };
    write(sign, 186, 200, 176, n + 2); write(String(weight).replace('.', ','), 186, 402, 96, n + 40);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; maps.push(t);
    const face = new T.MeshStandardMaterial({ map: t, roughness: .82 }), m = new T.Mesh(shape, [stock, stock, face, stock, stock, stock]); m.castShadow = m.receiveShadow = true; group.add(m); return m;
  };
  const all = [...FIRST, ...LATER];
  laid.forEach((p, i) => { const e = all.find((q) => q.sign === p.sign)!, at = placeOf(p.column, p.row), m = card(e.sign, e.weight, i); m.position.set(at.x + (rnd(i) - .5) * .06, .022, at.z + (rnd(i + 9) - .5) * .06); m.rotation.y = (rnd(i + 20) - .5) * .09; });

  /* the last one */
  const last = card('As', 75, 31); { const m = (last.material as T.MeshStandardMaterial[])[2]!; m.emissiveMap = m.map; m.emissive.setRGB(.17, .105, .052); }      // the lamp comes through the paper
  const goal = placeOf(2, 2).clone().setY(.024), hand = await hands(scene);
  const v = (x: number, y: number, z: number): T.Vector3 => new T.Vector3(x, y, z), UP = v(0, 1, 0);
  /** the card held by its near right edge: where its middle is, how it is tipped */
  const held = (t: number, mid: T.Vector3, tip: number, side: number, spin: number, away = 0): Key & { card: T.Matrix4 } => {
    const q = new T.Quaternion().setFromEuler(new T.Euler(tip, spin, side, 'YXZ')), card = new T.Matrix4().compose(mid, q, v(1, 1, 1));
    const back = v(.80, 0, .60).applyQuaternion(q), edge = v(W * .42, 0, D * .20).applyQuaternion(q).add(mid).addScaledVector(back, away), at = v(0, 0, 0), turn = new T.Quaternion();
    holds(edge, UP.clone().applyQuaternion(q), back, at, turn); return { t, at, turn, way: 'hold', card };
  };
  const push = facing(v(-.32, -.90, -.10), v(-.72, -.14, -.80)), corner = goal.clone().add(v(W * .36, .03, D * .20));
  const pushed = (t: number, dx: number, dy: number, dz: number, way: Way = 'push'): Key => ({ t, at: pushes(corner.clone().add(v(dx, dy, dz)), push, v(0, 0, 0)), turn: push.clone(), way });
  const ease_ = facing(v(-.25, -.95, .05), v(-.62, -.16, -.76));
  const L = NIGHT.laid, H = held(0, v(1.30, .92, .35), .62, .10, -.10), H2 = held(.9, v(1.36, .96, .25), .58, .08, -.12), A = held(L - .55, goal.clone().add(v(.04, .42, .06)), .20, .02, .03), B = held(L, goal.clone().add(v(0, .05, 0)), .05, .06, .03), C = held(L + .38, goal.clone().add(v(0, .04, 0)), .03, .05, .03, .30);
  const keys: Key[] = [H, H2, A, B, { ...C, way: 'loose' }, { ...pushed(NIGHT.nudge - .24, .06, .20, .10), arc: .06 }, pushed(NIGHT.nudge, 0, 0, 0), pushed(NIGHT.nudge + .34, -.055, -.004, -.050), /* he looks, touches it once more, and lets it be */
    pushed(NIGHT.nudge + .66, -.05, .11, -.02), pushed(NIGHT.nudge + .98, -.055, -.002, -.05), pushed(NIGHT.nudge + 1.18, -.050, 0, -.046), pushed(NIGHT.gives - .02, .0, .17, .02, 'loose'), { t: NIGHT.gives + 1.15, at: v(2.02, .34, 1.35), turn: ease_, way: 'rest', arc: .16 }, { t: 99, at: v(2.02, .33, 1.35), turn: ease_, way: 'rest' }];
  const cards = [H.card, H2.card, A.card, B.card], at = v(0, 0, 0), turn = new T.Quaternion(), p0 = v(0, 0, 0), s0 = v(0, 0, 0), qa = new T.Quaternion(), qb = new T.Quaternion(), pb = v(0, 0, 0), from = new T.Matrix4(), rel = new T.Matrix4();
  const out = v(.85, -.62, .25), R = v(2.05, 1.95, 4.9);
  /* the left arm lies on the desk all the while: on it the head will come to rest. Told for a right hand, mirrored */
  const lying = facing(v(-.12, -.99, 0), v(-.86, -.10, -.50)), lies = v(.70, .33, 1.42), shoulderL = v(2.0, 1.7, 5.2);
  return {
    group, hand,
    step(t: number): void {
      const on = t < NIGHT.shut + .28; group.visible = on; hand.right.whole.visible = hand.left.whole.visible = on; if (!on) return;
      let i = 0; while (i < keys.length - 2 && t >= keys[i + 1]!.t) i++;
      const a = keys[i]!, b = keys[i + 1]!, u = ease(a.t, b.t, t), w = ease(a.t, a.t + (b.t - a.t) * .92, t);
      at.lerpVectors(a.at, b.at, u); at.y += (b.arc ?? .0) * 4 * u * (1 - u) + (i === 1 ? .22 * Math.sin(u * Math.PI) : 0) + .012 * Math.sin(t * 1.3); turn.slerpQuaternions(a.turn, b.turn, w);
      /* the shoulder goes after a far hand: a man leans */
      const far = Math.max(0, R.distanceTo(at) - 5.2); s0.copy(R).addScaledVector(p0.copy(at).sub(R).normalize(), far);
      hand.right.set(at, turn, a.way, b.way, Math.min(1, Math.max(0, (t - a.t) / Math.min(b.t - a.t, .55))), s0, out, t);
      const br = Math.sin(t * 1.5) * .010; hand.left.set(p0.copy(lies).setY(lies.y + br), lying, 'rest', 'rest', 1, shoulderL, out, t + 7);
      /* the card goes with the fingers until it lies; then only the push moves it */
      if (t < L) { cards[Math.min(3, i)]!.decompose(p0, qa, pb); cards[Math.min(3, i + 1)]!.decompose(pb, qb, s0); from.compose(a.at, a.turn, s0.set(1, 1, 1)); rel.copy(from).invert().multiply(cards[Math.min(3, i)]!); from.compose(at, turn, s0); rel.premultiply(from); rel.decompose(last.position, last.quaternion, s0); from.compose(b.at, b.turn, s0.set(1, 1, 1)); rel.copy(from).invert().multiply(cards[Math.min(3, i + 1)]!); from.compose(at, turn, s0); rel.premultiply(from).decompose(p0, qa, s0); last.position.lerp(p0, u); last.quaternion.slerp(qa, u); }
      else { const f = Math.min(1, ((t - L - .10) / .16)), drop = f <= 0 ? 0 : f * f, n = ease(NIGHT.nudge + .02, NIGHT.nudge + .34, t); last.position.set(goal.x - .055 * n, goal.y + .026 * (1 - drop), goal.z - .050 * n); last.quaternion.setFromEuler(new T.Euler(.05 * (1 - drop), .03 + .07 * n, .06 * (1 - drop), 'YXZ')); }
    },
    dispose(): void { hand.dispose(); maps.forEach((m) => m.dispose()); shape.dispose(); stock.dispose(); group.removeFromParent(); },
  };
}
