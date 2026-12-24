/* field3d/room/shapes/bulgakov.ts — things of the flat on the Bolshaya Sadovaya, 10 (data/eras/timemachine/bulgakov-1922.ts, BOARD H-21), built with the
   Kit of props.ts (vertex colour, one draw an item; base at y = 0, front towards −z). None is a relic: each is a thing of its kind.

   - bul-letter: a ruled sheet written close to its edges, folded in four once; (1) its back with the line of the address. Letters of 1921—1922: Собр. соч., т. 5.
   - bul-manuscript: a pile of sheets under a pen, struck through and written over; (1) one leaf turned.
   - bul-lamp: a brass foot and a green glass shade; (1) lit. «…в зеленой тени абажура» (т. 2, с. 378).
   - bul-boots: yellow lace-up boots; (1) one on its side, the sole of pressed card seen, a corner peeling. «…на картонной подошве» (т. 5, с. 412).
   - bul-note: half a sheet with a printed head, a few lines in red ink (the ink: т. 2, с. 382).
   - bul-primus: a Primus with its pump, spirit cup and burner; (1) burning blue.
   - bul-rooster: a cock on the corridor's floor, some of his tail gone (т. 2, с. 320—321).
   - bul-plate: an enamelled oval with the number of the flat. */
import * as THREE from 'three';
import { Kit, type Feel, type Shape } from '../props';

const rnd = (n: number): number => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
const PAPER = 0xdcd0b0, INK = 0x2a2c44, BRASS = 0xa8893e, IRON = 0x34302c, RED = 0xa02a20;
/** lines of a small quick hand lying face up; a word here and there struck out */
function hand(k: Kit, x0: number, z0: number, w: number, rows: number, step: number, y: number, seed: number, color = INK, struck = 0): void {
  for (let r = 0; r < rows; r++) {
    let u = 0.004 * rnd(seed + r * 5);
    const len = w * (rnd(seed + r) > 0.86 ? 0.55 : 0.97);
    while (u < len) {
      const word = Math.min(len - u, 0.005 + 0.013 * rnd(seed * 31 + r * 13 + Math.floor(u * 2000)));
      k.flat(word, 0.0013, color, [x0 + u + word / 2, y, z0 + r * step], [0, -0.05, 0]);
      if (rnd(seed + r * 17 + u * 900) < struck) k.flat(word + 0.002, 0.0026, color, [x0 + u + word / 2, y + 0.0003, z0 + r * step], [0, 0.08, 0]);
      u += word + 0.0035;
    }
  }
}
/** a sheet that does not lie quite flat: its corners lifted a little */
function sheet(k: Kit, w: number, d: number, at: [number, number, number], turn: number, color: number, lift = 0.004): void {
  const g = new THREE.PlaneGeometry(w, d, 8, 10).rotateX(-Math.PI / 2), p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) { const u = (2 * p.getX(i)) / w, v = (2 * p.getZ(i)) / d; p.setY(i, lift * u * u * v * v + 0.0006 * Math.sin(u * 5 + v * 4)); }
  g.computeVertexNormals(); k.put(g, color, at, [0, turn, 0]);
}
/** one laced boot, its toe towards −z: the leather in slices from the sole up — the whole foot, the instep drawing back, the shaft — and so in one piece */
function shoe(k: Kit, x: number, z: number, side: 1 | -1): void {
  const TAN = 0x8e6228, EDGE = 0x4a3018, SOLE = 0x8a7048, HOLE = 0x1e1712, smooth = (a: number, b: number, v: number): number => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  /** where the slice at the height y begins (the toe's side) and ends (the heel), and half its breadth at v: 0 the toe, 1 the heel */
  const front = (y: number): number => (y < 0.042 ? -0.142 + 0.03 * (y / 0.042) ** 3 : -0.112 + 0.142 * smooth(0.03, 0.115, y) + 0.004 * smooth(0.115, 0.17, y)), back = (y: number): number => 0.138 - 0.01 * smooth(0.02, 0.07, y) + 0.008 * smooth(0.09, 0.17, y);
  const broad = (v: number, y: number): number => { const foot = 0.043 * (0.97 + 0.03 * smooth(0, 0.3, v)) - 0.013 * Math.exp(-(((v - 0.55) / 0.16) ** 2)) - 0.006 * smooth(0.6, 1, v); return foot * (1 - smooth(0.05, 0.115, y)) + (0.036 - 0.004 * smooth(0.08, 0.11, y) + 0.005 * smooth(0.12, 0.17, y)) * smooth(0.05, 0.115, y); };
  k.group((b) => {
    const N = 20, M = 34, pos: number[] = [], idx: number[] = [];
    for (let j = 0; j <= N; j++) for (let i = 0; i < M; i++) {
      const y = 0.006 + 0.164 * (j / N), a = (i / M) * Math.PI * 2, v = 0.5 - 0.5 * Math.cos(a), f = front(y), l = back(y) - f, w = broad(v, y) * Math.abs(Math.sin(a)) ** 0.75 * (j < 2 ? 0.94 + 0.03 * j : 1);
      const crease = 0.0016 * Math.sin(v * 46) * smooth(0.18, 0.3, v) * (1 - smooth(0.34, 0.46, v)) * smooth(0.02, 0.05, y);
      pos.push(Math.sign(Math.sin(a)) * w + side * 0.007 * Math.sin(v * 3) * (1 - smooth(0.05, 0.11, y)), y + crease, f + l * v);
    }
    for (let j = 0; j < N; j++) for (let i = 0; i < M; i++) { const p = j * M + i, q = j * M + ((i + 1) % M); idx.push(p, p + M, q, q, p + M, q + M); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); b.put(g, TAN, [0, 0, 0]);
    /* the sole and the welt after the foot's own line, the heel of the same line cut short; the dark inside */
    const plan = (grow: number, from: number): THREE.Shape => { const o = new THREE.Shape(); for (let i = 0; i <= 44; i++) { const a = (i / 44) * Math.PI * 2, v = Math.max(from, 0.5 - 0.5 * Math.cos(a)), X = Math.sign(Math.sin(a)) * (broad(v, 0.006) + grow) * Math.abs(Math.sin(a)) ** 0.6 + side * 0.007 * Math.sin(v * 3), Z = -0.142 - grow + (0.28 + 2 * grow) * v; if (i) o.lineTo(X, -Z); else o.moveTo(X, -Z); } return o; };
    const slab = (o: THREE.Shape, d: number): THREE.BufferGeometry => new THREE.ExtrudeGeometry(o, { depth: d, bevelEnabled: false }).rotateX(-Math.PI / 2);
    b.put(slab(plan(0.0035, 0), 0.006), SOLE, [0, 0, 0]).put(slab(plan(0.001, 0.72), 0.016), EDGE, [0, -0.0155, 0]);
    b.put(new THREE.CircleGeometry(1, 24).rotateX(-Math.PI / 2).scale(0.033, 1, 0.05), HOLE, [0, 0.158, 0.09]);
    /* the seam of the toe-cap, the edges of the opening, hooks and laces over the tongue */
    for (let i = 0; i < 8; i++) { const y = 0.062 + i * 0.0135, zz = front(y) - 0.003, w = 0.011 + 0.0012 * i; b.stick([-w, y, zz + 0.004], [w, y + 0.0095, front(y + 0.0095) - 0.002], 0.0013, 0.0013, 0x33241a, 5).stick([w, y, zz + 0.004], [-w, y + 0.0095, front(y + 0.0095) - 0.002], 0.0013, 0.0013, 0x33241a, 5); for (const m of [-1, 1]) b.put(new THREE.SphereGeometry(0.0024, 6, 4), 0xb09a5a, [m * (w + 0.002), y, zz + 0.0055]); }
    for (const m of [-1, 1]) b.stick([m * 0.004, 0.168, front(0.168) - 0.002], [m * 0.022, 0.118, front(0.118) - 0.008], 0.0013, 0.0011, 0x33241a, 5);
    /* on the leather itself: where the slice at each height crosses the plane of the seam */
    const c = (m: number, y: number): [number, number, number] => { const f = front(y), v = Math.max(0, (-0.093 - f) / (back(y) - f)), r = Math.abs(2 * Math.sqrt(v * (1 - v))) ** 0.75; return [m * (broad(v, y) * r + 0.0006), y + 0.0005, -0.093]; };
    for (const m of [-1, 1]) for (let i = 0; i < 6; i++) { const y = (t: number): number => 0.012 + 0.0375 * Math.sin((t / 6) * 1.5708); b.stick(c(m, y(i)), c(m, y(i + 1)), 0.0008, 0.0008, 0x4a3018, 4); }
    /* the pressed card: its layers parting at the toe */
    b.put(new THREE.BoxGeometry(0.034, 0.0016, 0.03).rotateX(0.35), 0xb49a6a, [0.004, -0.004, -0.137]).put(new THREE.BoxGeometry(0.03, 0.0014, 0.026).rotateX(0.6), 0xc2aa7c, [-0.002, -0.008, -0.134]);
  }, [x, 0.0165, z]);
}

export const SHAPES_BULGAKOV: Record<string, Shape> = {
  'bul-letter': (s) => {
    const k = new Kit();
    sheet(k, 0.176, 0.222, [0, 0.0012, 0], 0, PAPER);
    if (s) { hand(k, -0.078, -0.09, 0.15, 5, 0.0085, 0.0032, 7); hand(k, -0.06, -0.018, 0.1, 1, 0.01, 0.0032, 3); k.flat(0.1, 0.001, INK, [-0.01, 0.0033, -0.012]); }
    else hand(k, -0.08, -0.102, 0.16, 25, 0.0082, 0.0032, 11);
    for (const [w, d] of [[0.17, 0.0007], [0.0007, 0.215]] as const) k.flat(w, d, 0xa89c7e, [0, 0.0031, 0]);
    return k.done();
  },
  'bul-manuscript': (s) => {
    const k = new Kit(), W = 0.21, D = 0.3;
    for (let i = 0; i < 9; i++) sheet(k, W, D, [0.004 * (rnd(i) - 0.5), 0.001 + i * 0.0011, 0.004 * (rnd(i + 20) - 0.5)], 0.05 * (rnd(i + 40) - 0.5), i % 3 ? PAPER : 0xcfc2a0, 0.002);
    const y = 0.0135;
    if (s) { sheet(k, W, D, [-W - 0.012, 0.0012, 0.006], 0.04, 0xcfc2a0); hand(k, -W * 0.44, -D * 0.42, W * 0.86, 21, 0.0122, y, 47, INK, 0.22); }
    else hand(k, -W * 0.44, -D * 0.42, W * 0.86, 15, 0.0122, y, 23, INK, 0.12);
    /* a note in the margin, a blot, the steel pen across the sheet */
    for (let i = 0; i < 3; i++) k.flat(0.022, 0.0012, INK, [W * 0.42, y, -0.05 + i * 0.006], [0, 0.5, 0]);
    k.put(new THREE.CircleGeometry(0.0055, 12).rotateX(-Math.PI / 2), 0x14162a, [0.06, y + 0.0004, 0.055]);
    k.stick([-0.02, 0.0185, 0.118], [0.115, 0.0195, 0.07], 0.0036, 0.0044, 0x5a2a1a, 10).stick([-0.045, 0.0165, 0.127], [-0.02, 0.0185, 0.118], 0.0009, 0.003, 0x8a8a88, 8);
    return k.done();
  },
  'bul-lamp': (s) => {
    const k = new Kit(), G = s ? 0x4a9a62 : 0x1f5238;
    k.lathe([[0, 0], [0.085, 0], [0.086, 0.008], [0.07, 0.018], [0.03, 0.026], [0.014, 0.04], [0.011, 0.09], [0.016, 0.1], [0.011, 0.11], [0.009, 0.27], [0, 0.27]], BRASS, [0, 0, 0], 0, 30);
    k.cyl(0.017, 0.017, 0.045, 0x8a7034, [0, 0.29, 0], undefined, 16).ball(0.027, s ? 0xfff0c8 : 0xcfcabc, [0, 0.335, 0], 1.15, s ? 1 : 0);
    /* the shade: white within, green without, a brass ring at its neck */
    k.lathe([[0.135, 0], [0.132, 0.03], [0.105, 0.075], [0.055, 0.105], [0.03, 0.115]], G, [0, 0.285, 0], s ? 0.22 : 0, 34); k.lathe([[0.029, 0.112], [0.053, 0.102], [0.102, 0.073], [0.129, 0.029], [0.1325, 0]], s ? 0xfff2d0 : 0xd4d2c4, [0, 0.285, 0], s ? 0.75 : 0, 34);
    k.arc(0.134, 0.0022, BRASS, [0, 0.285, 0], [Math.PI / 2, 0, 0], Math.PI * 2, 6, 40).cyl(0.031, 0.026, 0.02, BRASS, [0, 0.405, 0], undefined, 18).ball(0.009, BRASS, [0, 0.42, 0]);
    k.stick([0, 0.27, 0.017], [0, 0.27, 0.045], 0.003, 0.003, BRASS, 8).ball(0.006, BRASS, [0, 0.27, 0.047]);
    for (let i = 0; i < 12; i++) { const p = (t: number): [number, number, number] => [0.08 * t + 0.01 * Math.sin(t * 5), 0.004, 0.07 + 0.16 * t]; k.stick(p(i / 12), p((i + 1) / 12), 0.0028, 0.0028, 0x2a2420, 6); }
    return k.done();
  },
  'bul-boots': (s) => {
    const k = new Kit();
    shoe(k, -0.062, 0, -1);
    if (s) k.group((b) => { const q = new Kit(); shoe(q, 0, 0, 1); for (const g of q.parts) b.parts.push(g); }, [0.15, 0.056, 0.02], [0, 0.35, 1.72]);
    else shoe(k, 0.066, 0.02, 1);
    return k.done();
  },
  'bul-note': () => {
    const k = new Kit();
    sheet(k, 0.21, 0.145, [0, 0.0012, 0], 0, 0xd2c8ac);
    for (let i = 0; i < 4; i++) k.flat(0.07 - 0.014 * (i % 2), i === 1 ? 0.003 : 0.0016, 0x34302c, [-0.055, 0.0034, -0.055 + i * 0.006]);
    hand(k, -0.05, -0.012, 0.13, 3, 0.012, 0.0034, 5, RED); hand(k, 0.03, 0.04, 0.05, 1, 0.01, 0.0034, 9, RED); k.flat(0.052, 0.0009, RED, [0.056, 0.0035, 0.046], [0, 0.06, 0]);
    k.put(new THREE.RingGeometry(0.013, 0.0142, 26).rotateX(-Math.PI / 2), 0x4a4a7a, [-0.06, 0.0034, 0.04]); k.flat(0.018, 0.0013, 0x4a4a7a, [-0.06, 0.0034, 0.038], [0, 0.2, 0]).flat(0.016, 0.0013, 0x4a4a7a, [-0.06, 0.0034, 0.043], [0, 0.2, 0]);
    return k.done();
  },
  'bul-primus': (s) => {
    const k = new Kit(), T = Math.PI * 2;
    k.lathe([[0, 0.03], [0.06, 0.03], [0.083, 0.045], [0.088, 0.065], [0.08, 0.085], [0.045, 0.102], [0.014, 0.108], [0.013, 0.112]], BRASS, [0, 0, 0], 0, 34); k.arc(0.0875, 0.002, 0x8a7034, [0, 0.0625, 0], [Math.PI / 2, 0, 0], T, 6, 40);
    k.cyl(0.0085, 0.0085, 0.055, 0x967a38, [0, 0.135, 0], undefined, 14).lathe([[0.008, 0], [0.028, 0.004], [0.031, 0.013], [0.028, 0.013], [0.012, 0.007]], BRASS, [0, 0.142, 0], 0, 24);
    k.lathe([[0.007, 0], [0.012, 0.008], [0.024, 0.014], [0.03, 0.026], [0.027, 0.034], [0.012, 0.036], [0, 0.036]], 0x6a5630, [0, 0.163, 0], 0, 24);
    /* the pump at the side, its knob; the filler's cap; the screw that lets the air out */
    k.stick([0.045, 0.07, 0], [0.108, 0.084, 0], 0.0095, 0.0095, BRASS, 16).stick([0.108, 0.084, 0], [s ? 0.14 : 0.122, s ? 0.0912 : 0.087, 0], 0.003, 0.003, 0x9a9a94, 8).ball(0.0085, 0x4a2a1a, [s ? 0.144 : 0.126, s ? 0.092 : 0.088, 0]);
    k.cyl(0.013, 0.012, 0.012, 0x8a7034, [-0.045, 0.104, 0.03], undefined, 16).cyl(0.004, 0.004, 0.012, 0x8a7034, [-0.045, 0.114, 0.03], undefined, 8);
    for (let i = 0; i < 3; i++) { const a = (i / 3) * T + 0.5, c = Math.cos(a), n = Math.sin(a); k.stick([c * 0.098, 0, n * 0.098], [c * 0.09, 0.215, n * 0.09], 0.0034, 0.0034, IRON, 8).stick([c * 0.09, 0.215, n * 0.09], [c * 0.03, 0.223, n * 0.03], 0.0034, 0.003, IRON, 8); }
    k.arc(0.092, 0.0032, IRON, [0, 0.205, 0], [Math.PI / 2, 0, 0], T, 6, 40);
    if (s) { for (let i = 0; i < 16; i++) { const a = (i / 16) * T, c = Math.cos(a), n = Math.sin(a), h = 0.02 + 0.006 * rnd(i); k.stick([c * 0.029, 0.189, n * 0.029], [c * 0.044, 0.189 + h, n * 0.044], 0.0045, 0.0006, i % 4 ? 0x3a78ff : 0x8ab8ff, 7, 0.55); } }
    return k.done();
  },
  'bul-rooster': () => {
    const k = new Kit(), RUST = 0x8a3a16, GOLD = 0xc07a28, BLACK = 0x14201c, COMB = 0xb8201a, LEG = 0xb89a3a;
    /* the body as two eggs, the neck's hackle in overlapping feathers, wings folded */
    k.put(new THREE.SphereGeometry(1, 22, 14).scale(0.085, 0.092, 0.14).rotateX(0.25), RUST, [0, 0.235, 0.02]).put(new THREE.SphereGeometry(1, 18, 12).scale(0.07, 0.085, 0.08), BLACK, [0, 0.235, -0.07]);
    k.put(new THREE.SphereGeometry(1, 16, 10).scale(0.03, 0.036, 0.036), COMB, [0, 0.424, -0.122]);
    for (let r = 0; r < 7; r++) for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 + r * 0.31, t = r / 6, y = 0.4 - 0.13 * t, w = 0.026 + 0.045 * t, z = -0.112 + 0.052 * t; k.put(new THREE.SphereGeometry(1, 6, 4).scale(0.0128, 0.031, 0.0048).rotateX(-0.35).rotateY(-a + Math.PI / 2), r % 2 ? GOLD : 0xa85a1c, [Math.cos(a) * w, y, z + Math.sin(a) * w]); }
    for (const m of [-1, 1]) for (let r = 0; r < 4; r++) for (let i = 0; i < 5; i++) k.put(new THREE.SphereGeometry(1, 6, 4).scale(0.006, 0.016, 0.034).rotateX(0.25), r < 2 ? RUST : r === 2 ? 0x2a4a3a : 0x5a2a12, [m * (0.082 - 0.003 * r), 0.275 - 0.022 * r - 0.004 * i, -0.04 + i * 0.03 + r * 0.008]);
    /* the comb, the wattles, the beak, an eye that has seen it all */
    for (let i = 0; i < 5; i++) k.put(new THREE.ConeGeometry(0.0085, 0.026 + 0.006 * (i % 2), 6).scale(0.45, 1, 1), COMB, [0, 0.466 - 0.004 * Math.abs(i - 2), -0.15 + i * 0.0125]);
    const bead = (r: number, c: number, x: number, y: number, z: number, sy = 1): void => { k.put(new THREE.SphereGeometry(r, 10, 7).scale(1, sy, 1), c, [x, y, z]); };
    for (const m of [-1, 1]) { bead(0.011, COMB, m * 0.011, 0.39, -0.143, 1.7); bead(0.0066, 0xe0b040, m * 0.027, 0.432, -0.135); bead(0.0038, 0x0a0806, m * 0.0318, 0.4325, -0.137); }
    k.put(new THREE.ConeGeometry(0.0095, 0.034, 10).rotateX(-Math.PI / 2 - 0.2), LEG, [0, 0.42, -0.17]);
    /* the tail: long sickles in an arch, and the stubs where some were pulled */
    for (let i = 0; i < 9; i++) { const m = ((i % 3) - 1) * 0.02, l = i < 6 ? 0.2 + 0.05 * rnd(i) : 0.045; let p: [number, number, number] = [m, 0.27, 0.14]; for (let j = 1; j <= 6; j++) { const t = j / 6, a = 1.25 - 2.2 * t * (l > 0.1 ? 1 : 0.2), q: [number, number, number] = [m * (1 + 2.2 * t), p[1] + (l / 6) * 1.35 * Math.sin(a), p[2] + (l / 6) * 1.2 * Math.cos(a)]; k.stick(p, q, 0.0095 * (1 - 0.45 * t), 0.0095 * (1 - 0.45 * (t + 0.1)), i % 2 ? BLACK : 0x1f4a3c, 5); p = q; } }
    for (const m of [-1, 1]) { k.put(new THREE.SphereGeometry(1, 12, 10).scale(0.026, 0.05, 0.034), RUST, [m * 0.04, 0.165, 0.015]).stick([m * 0.042, 0.135, 0.015], [m * 0.044, 0.018, -0.002], 0.0085, 0.0065, LEG, 9).stick([m * 0.044, 0.045, 0.004], [m * 0.044, 0.05, 0.026], 0.004, 0.001, LEG, 6); for (const t of [-0.5, 0, 0.5, Math.PI]) k.stick([m * 0.044, 0.012, -0.002], [m * 0.044 + 0.045 * Math.sin(t) * (t === Math.PI ? 0 : 1), 0.004, -0.002 - 0.048 * Math.cos(t) * (t === Math.PI ? 0.5 : 1)], 0.006, 0.0028, LEG, 7); }
    for (let i = 0; i < 5; i++) k.stick([0.14 * rnd(i) + 0.05, 0.003, 0.12 * rnd(i + 9)], [0.14 * rnd(i) + 0.09, 0.006, 0.12 * rnd(i + 9) + 0.05], 0.006, 0.001, i % 2 ? BLACK : GOLD, 6);
    return k.done();
  },
  'bul-plate': () => {
    const k = new Kit(), D: Record<string, [number, number, number, number][]> = { 5: [[-0.004, 0.017, 0.017, 0.004], [-0.0105, 0.0095, 0.004, 0.017], [-0.002, 0.002, 0.014, 0.004]], 0: [] };
    k.put(new THREE.CylinderGeometry(1, 1, 0.003, 44).rotateX(Math.PI / 2).scale(0.062, 0.042, 1), 0x1f3a66, [0, 0.042, 0]).put(new THREE.CylinderGeometry(1, 1, 0.0034, 44).rotateX(Math.PI / 2).scale(0.057, 0.0375, 1), 0xe4e2d8, [0, 0.042, -0.0004]);
    for (const [x, y, w, h] of D[5]!) k.box(w, h, 0.0012, 0x1c2438, [-(x - 0.016), 0.042 + y, -0.0026]);
    k.put(new THREE.TorusGeometry(0.0085, 0.0021, 8, 18, Math.PI * 1.35).rotateZ(-Math.PI * 0.72).scale(-1, 1, 0.4), 0x1c2438, [0.0155, 0.035, -0.0036]);
    k.put(new THREE.TorusGeometry(0.0125, 0.0024, 8, 28).scale(0.78, 1.42, 0.35), 0x1c2438, [-0.0165, 0.042, -0.0032]);
    for (const m of [-1, 1]) k.ball(0.0034, 0x9a9484, [m * 0.049, 0.042, -0.0026]);
    /* a chip in the enamel, rust under it */
    k.put(new THREE.CircleGeometry(0.0055, 7).rotateY(Math.PI), 0x4a2a1a, [0.034, 0.062, -0.0023]);
    return k.done();
  },
};
export const FEEL_BULGAKOV: Record<string, Feel> = { 'bul-letter': 'paper', 'bul-manuscript': 'paper', 'bul-lamp': 'glass', 'bul-boots': 'cloth', 'bul-note': 'paper', 'bul-primus': 'metal', 'bul-rooster': 'cloth', 'bul-plate': 'metal' };
