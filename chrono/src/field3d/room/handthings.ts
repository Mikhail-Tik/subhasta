/* field3d/room/handthings.ts — what the people of a 1:1 scene have in their hands while they are busy (acts.ts, BOARD H-2): a cigarette, a cup,
   a book, a broom, a needle and its cloth. Each is modelled in the hand of the figure at rest (the arm hanging, the palm to the thigh) or
   between the hands before the chest, and goes with the bone it is in; it is there only for as long as its doing lasts.
   Metres of a figure 1.7 m tall. Everyday things of no maker: their forms are ours. */
import * as THREE from 'three';
import type { Act, Prop } from '../../types/sandbox';
import { STUFF, type Stuff } from './cloth';
import { painted, TSAR, TSARINA } from './painted';

export interface HandThing { g: THREE.BufferGeometry; color: number; on: 'left' | 'right' | 'chest'; stuff: Stuff }
const H = Math.PI / 2;
type P3 = readonly [number, number, number];

/** what is in the hand where the scene does not say */
const USUAL: Partial<Record<Act, Prop>> = { 'raise-card': 'card', smoke: 'cigarette', drink: 'cup', eat: 'spoon', read: 'book', 'read-aloud': 'paper', write: 'pen', play: 'accordion', sweep: 'broom', sew: 'needle', mend: 'hammer', make: 'knife', count: 'coins', buy: 'coins', hand: 'paper', vote: 'paper', stoke: 'poker', ram: 'rammer', phone: 'receiver' };
export const propOf = (act: Act, holds?: Prop): Prop | undefined => holds ?? USUAL[act];

/** The thing, by its wrists at rest. In a hand: `p` out of the palm, `a` along the fingers, `z` towards the little finger (the thumb, and so
 *  «up» for a closed hand, is at −z). */
export function handThing(what: Prop, wrist: P3, cloth = 0x7c1f1c, lifted = false): HandThing[] {
  const out: HandThing[] = [], [wx, wy, wz] = wrist;
  const at = (side: 1 | -1, p: number, a: number, z: number): P3 => [side * (wx - p), wy - a, wz + z];
  const put = (on: 'left' | 'right' | 'chest', g: THREE.BufferGeometry, c: P3, color: number, stuff: Stuff = STUFF.plain): void => { out.push({ g: g.translate(c[0], c[1], c[2]), color, on, stuff }); };
  const rod = (on: 'left' | 'right', r: number, from: P3, to: P3, color: number, stuff: Stuff = STUFF.plain, r1 = r, seg = 7): void => {
    const s = on === 'right' ? 1 : -1, a = new THREE.Vector3(...at(s, ...(from as [number, number, number]))), b = new THREE.Vector3(...at(s, ...(to as [number, number, number]))), d = b.clone().sub(a), g = new THREE.CylinderGeometry(r1, r, d.length(), seg, 1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    out.push({ g: g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2), color, on, stuff });
  };
  /* a vessel that stands up from a closed hand, or on an open palm */
  const turned = (rows: readonly (readonly [number, number])[], open: boolean, side: 1 | -1): THREE.BufferGeometry => {
    const g = new THREE.LatheGeometry(rows.map(([r, y]) => new THREE.Vector2(r, y)), 14);
    return open ? g.rotateZ(side * Math.PI / 2) : g.rotateX(-Math.PI / 2);
  };
  const sheet = (w: number, h: number, bend: number, color: number, c: P3, tilt: number, t = 0.0015): void => {
    const g = new THREE.BoxGeometry(w, h, t, 8, 1, 1), q = g.getAttribute('position') as THREE.BufferAttribute;
    for (let i = 0; i < q.count; i++) { const u = (2 * q.getX(i)) / w; q.setZ(i, q.getZ(i) + bend * (Math.abs(u) - 0.5) * (bend > 0.03 ? 1 : u * u)); }
    g.computeVertexNormals(); put('chest', g.rotateX(tilt), c, color, STUFF.linen);
  };
  switch (what) {
    case 'cigarette': rod('right', 0.0042, [-0.022, 0.152, -0.008], [0.052, 0.156, -0.008], 0xe8e2d2); rod('right', 0.0045, [-0.028, 0.152, -0.008], [-0.021, 0.152, -0.008], 0xb8502a); break;
    case 'pipe': rod('right', 0.004, [0.03, 0.075, -0.02], [0.034, 0.2, -0.012], 0x2a1c14); rod('right', 0.0135, [0.03, 0.07, 0.012], [0.03, 0.072, -0.034], 0x4a2c1a, STUFF.leather, 0.0155, 10); break;
    case 'cup': put('right', turned([[0.0, 0], [0.024, 0], [0.034, 0.018], [0.039, 0.05], [0.036, 0.05], [0.03, 0.014], [0, 0.01]], false, 1), at(1, 0.046, 0.094, 0.02), 0xe9e4d8, STUFF.leather);
      put('left', turned([[0, 0], [0.03, 0.001], [0.066, 0.012], [0.063, 0.014], [0.0, 0.005]], true, -1), at(-1, 0.03, 0.085, -0.004), 0xe9e4d8, STUFF.leather); break;
    case 'glass': put('right', turned([[0, 0], [0.028, 0], [0.032, 0.095], [0.03, 0.095], [0.026, 0.006], [0, 0.006]], false, 1), at(1, 0.043, 0.09, 0.045), 0x8a5a2a, STUFF.eye);
      put('right', turned([[0.0305, 0.004], [0.0345, 0.052], [0.0325, 0.052]], false, 1), at(1, 0.043, 0.09, 0.045), 0xb9b4a8, STUFF.metal); break;
    /* a pewter dram cup; a gold watch on its open palm, the chain hanging; a pair of new felt boots held by their tops */
    case 'charka': put('right', turned([[0, 0], [0.02, 0], [0.026, 0.05], [0.0245, 0.05], [0.018, 0.005], [0, 0.005]], false, 1), at(1, 0.036, 0.094, 0.02), 0x8c8c88, STUFF.metal); break;
    case 'watch': put('right', new THREE.CylinderGeometry(0.025, 0.025, 0.009, 18).rotateZ(Math.PI / 2), at(1, 0.024, 0.105, -0.004), 0xc9a24a, STUFF.metal); put('right', new THREE.CylinderGeometry(0.0205, 0.0205, 0.0105, 18).rotateZ(Math.PI / 2), at(1, 0.0245, 0.105, -0.004), 0xf0ead8, STUFF.eye);
      rod('right', 0.0022, [0.026, 0.131, -0.004], [0.034, 0.165, 0.012], 0xb8923c, STUFF.metal); rod('right', 0.0022, [0.034, 0.165, 0.012], [0.07, 0.172, 0.014], 0xb8923c, STUFF.metal); break;
    case 'valenki': for (const k of [0, 1]) { const z = 0.05 - k * 0.1; rod('right', 0.052, [0.03, 0.06, z], [0.05, 0.36, z], 0x6e6a62, STUFF.wool, 0.046, 12); put('right', new THREE.SphereGeometry(0.052, 12, 8).scale(1.75, 0.85, 0.95), at(1, 0.09, 0.39, z), 0x6e6a62, STUFF.wool); } break;
    case 'spoon': rod('right', 0.0045, [0.018, 0.06, 0.0], [0.024, 0.19, -0.012], 0x9a6a3a); put('right', new THREE.SphereGeometry(0.021, 10, 6).scale(0.4, 1.2, 0.9), at(1, 0.026, 0.205, -0.014), 0x9a6a3a);
      put('left', turned([[0, 0], [0.04, 0.002], [0.075, 0.032], [0.08, 0.05], [0.076, 0.05], [0.066, 0.03], [0.0, 0.016]], true, -1), at(-1, 0.024, 0.085, -0.004), 0x7a4a28, STUFF.leather); break;
    case 'bread': put('right', new THREE.SphereGeometry(0.05, 10, 8).scale(0.7, 1.05, 0.55), at(1, 0.036, 0.115, -0.005), 0x6a4326); break;
    /* 2.36: a homespun kerchief drawn together by its corners over the things in it; the hand holds it by the knot, and it hangs: along a hanging arm, below a lifted fist */
    case 'gift': { const g = new THREE.LatheGeometry([[0.001, -0.074], [0.07, -0.072], [0.104, -0.05], [0.113, -0.012], [0.1, 0.028], [0.07, 0.062], [0.036, 0.088], [0.017, 0.108], [0.014, 0.12], [0.001, 0.126]].map(([x, y]) => new THREE.Vector2(x!, y!)), 36), q = g.getAttribute('position'), WEAVE = 0xb7a47c;
      for (let i = 0; i < q.count; i++) { const x = q.getX(i), y = q.getY(i), z = q.getZ(i), a = Math.atan2(z, x), up = Math.max(0, (y + 0.03) / 0.15), k = 1 + 0.05 * Math.sin(a * 3 + 1) - 0.34 * up * Math.abs(Math.sin(a * 4 + 0.4)); q.setXYZ(i, x * k * 0.84, y + 0.008 * Math.sin(a * 2), z * k * 1.06); }
      const ends = [0.5, 1.9, 3.4, 5.0].map((a, i) => new THREE.CylinderGeometry(0.003, 0.013, 0.07, 6).rotateZ(-1.15).rotateY(-a).translate(0.033 * Math.cos(a), 0.128 + 0.012 * (i % 2), 0.033 * Math.sin(a)));
      g.computeVertexNormals(); for (const m of [g, ...ends]) put('right', lifted ? m.rotateX(-H) : m, lifted ? at(1, 0.03, 0.092, 0.118) : at(1, 0.03, 0.212, -0.004), WEAVE, STUFF.linen); break; }
    case 'pen': rod('right', 0.0032, [0.012, 0.03, -0.075], [0.03, 0.162, 0.012], 0xe4dcc8, STUFF.plain, 0.0018); put('left', new THREE.BoxGeometry(0.004, 0.2, 0.15), at(-1, 0.026, 0.1, 0.01), 0xe9e2cf, STUFF.linen); break;
    case 'coins': put('right', new THREE.CylinderGeometry(0.012, 0.012, 0.0025, 12).rotateZ(Math.PI / 2), at(1, 0.018, 0.158, -0.012), 0xb89a4c, STUFF.metal);
      for (const [a, z] of [[0.07, -0.01], [0.09, 0.012], [0.082, -0.018]] as const) put('left', new THREE.CylinderGeometry(0.012, 0.012, 0.0025, 12).rotateZ(Math.PI / 2), at(-1, 0.023, a, z), 0x9c8038, STUFF.metal); break;
    case 'knife': rod('right', 0.008, [0.026, 0.085, 0.045], [0.026, 0.088, -0.045], 0x5a3a22); rod('right', 0.0065, [0.026, 0.088, -0.045], [0.026, 0.092, -0.14], 0x8c8f94, STUFF.metal, 0.001, 4);
      put('left', new THREE.CylinderGeometry(0.014, 0.02, 0.17, 8).rotateX(Math.PI / 2), at(-1, 0.035, 0.09, -0.03), 0xa9865a); break;
    case 'hammer': rod('right', 0.0085, [0.028, 0.088, 0.07], [0.028, 0.088, -0.17], 0x7a5a36); put('right', new THREE.CylinderGeometry(0.014, 0.017, 0.085, 10), at(1, 0.028, 0.088, -0.165), 0x4a4a4c, STUFF.metal);
      put('left', new THREE.CapsuleGeometry(0.036, 0.15, 4, 10).scale(0.8, 1, 1).rotateX(Math.PI / 2), at(-1, 0.05, 0.09, -0.02), 0x2a1f18, STUFF.leather); break;
    case 'broom': rod('right', 0.0125, [0.028, 0.088, 0.78], [0.028, 0.088, -0.42], 0x8a6a44); { const g = new THREE.CylinderGeometry(0.03, 0.115, 0.42, 12, 3).rotateX(-Math.PI / 2); put('right', g, at(1, 0.028, 0.088, 0.92), 0x6a4e2c, STUFF.fur); } break;
    case 'poker': rod('right', 0.007, [0.028, 0.088, 0.06], [0.028, 0.088, 0.62], 0x2a2826, STUFF.metal); break;
    case 'receiver': rod('right', 0.0105, [0.03, 0.088, 0.1], [0.03, 0.088, -0.1], 0x1c1a18, STUFF.leather); for (const z of [-0.1, 0.1]) put('right', new THREE.CylinderGeometry(0.026, 0.018, 0.035, 12).rotateZ(Math.PI / 2), at(1, 0.046, 0.088, z), 0x1c1a18, STUFF.leather); break;
    case 'cap': put('left', new THREE.SphereGeometry(0.115, 14, 7, 0, Math.PI * 2, 0, Math.PI * 0.5).scale(0.62, 1, 1).rotateZ(Math.PI / 2), at(-1, 0.035, 0.14, 0), 0x2b2725, STUFF.wool); break;
    case 'needle': rod('right', 0.0012, [0.014, 0.15, -0.012], [0.018, 0.195, -0.012], 0xcfd0cc, STUFF.metal);
      sheet(0.26, 0.3, 0.02, 0xcfc4a8, [0, 1.03, -0.3], 0.35, 0.004); break;
    case 'tray': put('left', turned([[0, 0], [0.16, 0.002], [0.175, 0.016], [0.171, 0.016], [0, 0.006]], true, -1), at(-1, 0.028, 0.11, 0), 0x8c6a34, STUFF.metal);
      for (const [a, z] of [[0.06, -0.06], [0.15, -0.04], [0.11, 0.07]] as const) put('left', turned([[0, 0], [0.024, 0], [0.028, 0.07], [0.025, 0.07], [0, 0.05]], true, -1), at(-1, 0.036, a, z), 0x9a5a2a, STUFF.eye); break;
    case 'book': {
      for (const side of [-1, 1]) { put('chest', new THREE.BoxGeometry(0.115, 0.17, 0.014).rotateY(side * 0.24).rotateX(-0.82).translate(side * 0.058, 0, 0), [0, 1.2, -0.36], 0xe8dfc8, STUFF.linen);
        put('chest', new THREE.BoxGeometry(0.12, 0.178, 0.004).rotateY(side * 0.24).rotateX(-0.82).translate(side * 0.06, -0.008, -0.009), [0, 1.2, -0.36], 0x4a2a22, STUFF.leather); }
      break; }
    case 'card': put('right', new THREE.BoxGeometry(0.004, 0.078, 0.112), at(1, 0.034, 0.128, -0.012), 0xd8c9a4, STUFF.plain); break;
    case 'paper': sheet(0.2, 0.28, 0.02, 0xe6dfca, [0, 1.24, -0.38], -0.75); break;
    case 'newspaper': sheet(0.56, 0.42, 0.07, 0xd9d2bf, [0, 1.27, -0.42], -0.42, 0.002); break;
    /* 2.30: a round of canister: a tin of shot on its wooden foot, tied to a linen bag of powder; held across the breast */
    case 'charge': put('chest', new THREE.CylinderGeometry(0.047, 0.047, 0.13, 16).rotateZ(H), [0.088, 1.155, -0.3], 0x8f9092, STUFF.metal); put('chest', new THREE.CylinderGeometry(0.0475, 0.0475, 0.018, 16).rotateZ(H), [0.014, 1.155, -0.3], 0x7a5a36);
      put('chest', new THREE.CapsuleGeometry(0.044, 0.09, 5, 14).rotateZ(H), [-0.075, 1.153, -0.3], 0xd6cdb8, STUFF.linen); put('chest', new THREE.TorusGeometry(0.042, 0.005, 6, 16).rotateY(H), [-0.002, 1.155, -0.3], 0x5a4632); break;
    /* 2.32: the sponge staff of a light gun: a pole as long as the bore and more, the sheepskin head up, the wooden rammer down */
    case 'sponge': { const Z = -0.185; put('chest', new THREE.CylinderGeometry(0.0165, 0.0165, 1.72, 10), [0, 0.95, Z], 0x7a6242); put('chest', new THREE.CylinderGeometry(0.044, 0.046, 0.13, 14), [0, 0.075, Z], 0x6a5234);
      put('chest', new THREE.CapsuleGeometry(0.05, 0.2, 5, 14), [0, 1.9, Z], 0x8d8474, STUFF.fur); put('chest', new THREE.CylinderGeometry(0.03, 0.022, 0.05, 12), [0, 1.74, Z], 0x9c7a3c, STUFF.metal); break; }
    case 'rammer': rod('right', 0.0165, [0.028, 0.088, 0.42], [0.028, 0.088, -1.4], 0x7a6242); put('right', new THREE.CapsuleGeometry(0.05, 0.2, 5, 14).rotateX(Math.PI / 2), at(1, 0.028, 0.088, -1.5), 0x8d8474, STUFF.fur); break;
    /* 2.33: a bunch in white paper: the cone of the sheet, leaves over its edge, round heads close together */
    case 'bouquet': { const O = [0.02, 1.16, -0.3] as const, lean = -0.42, own = (g: THREE.BufferGeometry, x: number, y: number, z: number): THREE.BufferGeometry => g.translate(x, y, z).rotateX(lean).rotateZ(-0.16);
      put('chest', own(new THREE.CylinderGeometry(0.122, 0.026, 0.38, 18, 3, true), 0, 0.04, 0), [...O], 0xe6e2d6, STUFF.linen); put('chest', own(new THREE.CylinderGeometry(0.115, 0.022, 0.37, 18, 1, true).scale(-1, 1, 1), 0, 0.04, 0), [...O], 0xc9c5b6, STUFF.linen);
      put('chest', own(new THREE.TorusGeometry(0.044, 0.006, 6, 18).rotateX(H), 0, -0.09, 0), [...O], 0x9a2420, STUFF.wool);
      put('chest', own(new THREE.SphereGeometry(0.108, 16, 8).scale(1, 0.55, 1), 0, 0.2, 0), [...O], 0x2c4228, STUFF.wool);
      for (let i = 0; i < 12; i++) { const a = i * 2.4 + 0.4, r = 0.075 + 0.035 * (i % 3); put('chest', own(new THREE.SphereGeometry(0.04, 7, 5).scale(0.55, 0.16, 1.25).rotateX(-0.7).rotateY(-a + H), r * Math.cos(a), 0.2, r * Math.sin(a)), [...O], [0x3c5a34, 0x4a6a3c, 0x2f4a2c][i % 3]!, STUFF.leather); }
      for (let i = 0; i < 17; i++) { const a = i * 2.4, r = 0.026 * Math.sqrt(i), y = 0.255 - 1.9 * r * r - 0.006 * (i % 3), c = [0x9c2226, 0xcfc4b4, 0x861a24, 0xa94a50, 0x9c2226][i % 5]!, x = r * Math.cos(a) * 1.05, z = r * Math.sin(a) * 1.05;
        put('chest', own(new THREE.SphereGeometry(0.027, 9, 7).scale(1, 0.82, 1), x, y, z), [...O], c, STUFF.wool); put('chest', own(new THREE.TorusGeometry(0.016, 0.0075, 5, 10).rotateX(H), x, y + 0.013, z), [...O], c, STUFF.wool); }
      break; }
    case 'icon': put('chest', new THREE.BoxGeometry(0.31, 0.38, 0.028).rotateX(0.12), [0, 1.265, -0.345], 0xb89a4c, STUFF.metal); put('chest', new THREE.BoxGeometry(0.22, 0.28, 0.008).rotateX(0.12), [0, 1.267, -0.362], 0x6a3a1e);
      put('chest', new THREE.SphereGeometry(0.042, 14, 8).scale(1, 1.25, 0.14), [0, 1.315, -0.361], 0xb07a4c); put('chest', new THREE.TorusGeometry(0.058, 0.007, 6, 20), [0, 1.32, -0.359], 0xc9a24a, STUFF.metal); put('chest', new THREE.SphereGeometry(0.08, 12, 8).scale(1, 0.95, 0.09), [0, 1.2, -0.369], 0x5a1f22); break;
    case 'portrait': case 'portrait-lady': {
      const lady = what === 'portrait-lady';
      /* a framed portrait held before one: the frame, the canvas, a head and shoulders on it */
      put('chest', new THREE.BoxGeometry(0.46, 0.58, 0.022), [0, 1.36, -0.33], 0x9a7a34, STUFF.metal); put('chest', new THREE.BoxGeometry(0.37, 0.49, 0.008), [0, 1.36, -0.343], 0x3a3f44, STUFF.leather);
      const bust = painted(lady ? TSARINA : TSAR, 1.2, 0.62, 0.5, 0.08); bust.setAttribute('tint', bust.getAttribute('color')); bust.deleteAttribute('color');
      /* R-20: 5 mm before the canvas (its face is at −0.347): at 1 mm the bust sank into it on a big square with a far horizon (Palace Square 1914) */
      put('chest', bust, [0, 1.135, -0.352], 0xffffff, STUFF.leather);
      break; }
    case 'fonar': {
      /* a church lantern on its staff: four panes between gilt posts, a candle, a little dome with a cross */
      const Z = -0.185, B = 2.06;
      put('chest', new THREE.CylinderGeometry(0.0145, 0.0155, 1.42, 10), [0, 1.36, Z], 0x4a3020); put('chest', new THREE.CylinderGeometry(0.1, 0.05, 0.05, 6), [0, B + 0.02, Z], 0xb08a3c, STUFF.metal);
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; put('chest', new THREE.CylinderGeometry(0.007, 0.007, 0.26, 6), [0.096 * Math.cos(a), B + 0.17, Z + 0.096 * Math.sin(a)], 0xc9a24a, STUFF.metal); }
      put('chest', new THREE.CylinderGeometry(0.084, 0.084, 0.24, 6, 1, true), [0, B + 0.17, Z], 0xcfd8d4, STUFF.eye); put('chest', new THREE.CylinderGeometry(0.011, 0.011, 0.12, 8), [0, B + 0.1, Z], 0xe6dcc0, STUFF.linen);
      put('chest', new THREE.SphereGeometry(0.105, 12, 7, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 0.85, 1), [0, B + 0.3, Z], 0xb08a3c, STUFF.metal);
      put('chest', new THREE.BoxGeometry(0.014, 0.12, 0.01), [0, B + 0.44, Z], 0xc9a24a, STUFF.metal); put('chest', new THREE.BoxGeometry(0.07, 0.013, 0.01), [0, B + 0.46, Z], 0xc9a24a, STUFF.metal); break; }
    case 'horugv': {
      /* a church banner on its pole, a hand over the other on it: the crossbar with its cords, the cloth in three tails, a gilt border, the icon in the middle */
      const Z = -0.185, F = Z - 0.03, W = 0.78, wave = (x: number, y: number): number => 0.016 * Math.sin(x * 9 + y * 3) + 0.01 * Math.sin(x * 21 - y * 5);
      put('chest', new THREE.CylinderGeometry(0.0165, 0.0175, 2.62, 10), [0, 2.05, Z], 0x4a3020); put('chest', new THREE.CylinderGeometry(0.012, 0.012, 0.86, 8).rotateZ(Math.PI / 2), [0, 3.14, Z - 0.012], 0xb08a3c, STUFF.metal);
      for (const m of [-1, 1]) put('chest', new THREE.SphereGeometry(0.024, 10, 8), [m * 0.44, 3.14, Z - 0.012], 0xc9a24a, STUFF.metal);
      put('chest', new THREE.SphereGeometry(0.042, 12, 9), [0, 3.38, Z], 0xc9a24a, STUFF.metal); put('chest', new THREE.BoxGeometry(0.022, 0.2, 0.014), [0, 3.5, Z], 0xc9a24a, STUFF.metal); put('chest', new THREE.BoxGeometry(0.12, 0.02, 0.014), [0, 3.535, Z], 0xc9a24a, STUFF.metal);
      const hung = (w: number, top: number, long: number, tails: number, z: number, color: number, stuff: Stuff): void => {
        const g = new THREE.PlaneGeometry(1, 1, 24, 14), q = g.getAttribute('position') as THREE.BufferAttribute;
        for (let i = 0; i < q.count; i++) { const u = q.getX(i), v = 0.5 - q.getY(i), low = long + tails * Math.abs(Math.cos(3 * Math.PI * (u + 0.5) - Math.PI / 2)); q.setXYZ(i, u * w, -v * low, wave(u * w, -v * low) * v); }
        g.computeVertexNormals(); put('chest', g.rotateY(Math.PI), [0, top, z], color, stuff);
      };
      hung(W, 3.125, 1.05, 0.2, F, 0xb08a3c, STUFF.wool); hung(W - 0.07, 3.115, 1.0, 0.19, F - 0.006, cloth, STUFF.wool); hung(W - 0.07, 3.115, 1.0, 0.19, F + 0.005, cloth, STUFF.wool);
      put('chest', new THREE.BoxGeometry(0.36, 0.5, 0.008), [0, 2.68, F - 0.02], 0xb89a4c, STUFF.metal); put('chest', new THREE.BoxGeometry(0.3, 0.44, 0.006), [0, 2.68, F - 0.026], 0xa88a50);
      put('chest', new THREE.SphereGeometry(0.05, 14, 8).scale(0.9, 1.2, 0.14), [0, 2.76, F - 0.03], 0xa8764a); put('chest', new THREE.TorusGeometry(0.075, 0.007, 6, 22), [0, 2.765, F - 0.03], 0xd8b45a, STUFF.metal); put('chest', new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.6, 0.08), [0, 2.47, F - 0.03], 0x3a2a4a); break; }
    case 'accordion': for (const side of [1, -1] as const) put(side > 0 ? 'right' : 'left', new THREE.BoxGeometry(0.075, 0.17, 0.2), at(side, 0.066, 0.07, 0.0), 0x5a2a1a, STUFF.leather);
      { const g = new THREE.BoxGeometry(0.21, 0.175, 0.155, 14, 1, 1), q = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) { const f = Math.round((q.getX(i) / 0.21 + 0.5) * 14) % 2 ? 1 : 0.88; q.setY(i, q.getY(i) * f); q.setZ(i, q.getZ(i) * f); } g.computeVertexNormals(); put('chest', g, [0, 1.09, -0.32], 0x8a2a22); } break;
    case 'flag': rod('right', 0.009, [0.028, 0.088, 0.1], [0.028, 0.088, -0.62], 0x6a4a2e); { const g = new THREE.PlaneGeometry(0.4, 0.28, 8, 3), q = g.getAttribute('position') as THREE.BufferAttribute; for (let i = 0; i < q.count; i++) q.setZ(i, 0.02 * Math.sin(q.getX(i) * 16)); g.computeVertexNormals(); put('right', g.rotateX(Math.PI / 2).rotateZ(Math.PI / 2), at(1, 0.028, 0.3, -0.47), 0xa82a22, STUFF.linen); } break;
    /* a banner, a cross or a frame on two poles stands in the scene by itself: the hands go to its staff */
    default: break;
  }
  return out;
}
