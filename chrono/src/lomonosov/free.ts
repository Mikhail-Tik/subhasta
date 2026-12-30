import * as T from 'three';
import { blower, cast, falling, mound, PHIAL, TUMBLER, type Vessel } from './blown';
import { candle, metal, turned } from './candle';
import type { card } from './card';
import { equation } from './equation';
import { AIR, SHADE, type finishes } from './finish';
import { Grains } from './grains';
import { drawn, lines, Sheet, type Stroke } from './hand';
import { Arm, Way, type Aim } from './hands';
import type { Files, ForgeFiles } from './load';
import { CAUGHT, DRY, dry, gasProblem, Glass, lying, OF, problem, SAYS, SHEETS, STOCK, Trap, type Dry, type Equation, type Pair, type Stuff } from './pairs';
import type { sound } from './sound';
import { over, study } from './study';
import { Bench, fit, type Target } from './things';
import { HEARTH, type Walk } from './walk';

/* The free table: eight substances, one glass, a second one of lime water for the gas, one gesture. Whatever the viewer pours, the answer comes out of the checked table (pairs.ts)
   and out of nothing else. The table, its set and order are ours; the substances stood in this laboratory, but for the indicator, which has
   a bottle of its own time and says so. */
const TOP = .88, V = (x = 0, y = 0, z = 0): T.Vector3 => new T.Vector3(x, y, z), Y = V(0, 1, 0);
/** a place on the hearth from the viewer: `r` to his right, `up` over the stone, `far` from him */
const P = (r: number, up: number, far: number): T.Vector3 => V(2.33 + far, TOP + up, HEARTH.z + r);
const COALS = P(.40, .06, .65), CANDLE = P(-.345, 0, .90);
type Pour = Exclude<Stuff, Dry>;
const POURS = ['acid', 'potash', 'ammonia', 'vitriol', 'lime'] as const;
const FOOT: Record<Pour, T.Vector3> = { acid: P(-.465, 0, .555), potash: P(-.375, 0, .630), ammonia: P(-.280, 0, .695), vitriol: P(-.178, 0, .725), lime: P(-.088, 0, .660) };
const GLASS = P(-.045, 0, .475), PAN = P(.085, 0, .84), TURNED: Record<Pour, number> = { acid: .5, potash: 1.7, ammonia: 2.9, vitriol: .2, lime: 4.1 };
const NAILS = P(.130, 0, .335), DROPPER = P(-.118, 0, .398), SLOPS = P(-.505, 0, .395);
/** the glass of lime water the gas is poured over; the paper with its weighed potash; the lump of chalk */
const TRAP = P(.078, 0, .418), POTASH = P(.222, 0, .298), CHALK = P(.140, 0, .268), PAPER = { long: .080, wide: .062, grip: .037 };
/** the leaf by the left hand, the ink, the quill */
const LEAF = P(-.268, .0013, .392), LEAF_W = .150, LEAF_TURN = .07, INK = P(-.375, 0, .478), QUILL = { tip: P(-.168, .0030, .300), back: V(-.72, .055, -.52) }, NIB = .052, PEN_FIT = fit(V(0, 0, -1), V(-1, 0, 0), V(0, -1, 0), V(0, -NIB, 0));
const OLD = 'rgba(42,25,13,.93)', TODAY = 'rgba(28,74,134,.94)';
/** what the eye saw, in words of those days: ours, after the way of the journal of 1751 */
const WORDS: Record<number, readonly string[]> = {
  1: ['Купоросъ мѣдной и щолокъ', 'постоянной. Голубое, густо,', 'и сѣло на дно.'], 3: ['Купоросъ мѣдной и щолокъ', 'животной. Сперва мутно,', 'потомъ чисто и весьма сине.'],
  4: ['Гвоздь желѣзной въ купоросъ.', 'Сталъ красенъ отъ мѣди,', 'а вода поблѣднѣла.'], 17: ['Гвоздь желѣзной и соляной', 'спиртъ. Идутъ пузыри,', 'и вѣсу убыло.'],
  13: ['Соляной спиртъ на поташъ:', 'кипитъ, и вѣсу убыло.', 'Известная вода побѣлѣла.'], 16: ['Соляной спиртъ на мѣлъ:', 'шипитъ, и вѣсу убыло.', 'Известная вода побѣлѣла.'],
  14: ['Поташъ въ известную воду.', 'Была какъ слеза,', 'стала какъ молоко.'], 19: ['Соляной спиртъ и вода', 'известная. Глазу не видно', 'ничего, а щолока нѣтъ.'],
  18: ['Соляной спиртъ и щолокъ', 'постоянной. Глазу не видно', 'ничего, а щолока нѣтъ.'], 20: ['Соляной спиртъ и щолокъ', 'животной. Глазу не видно', 'ничего, а щолока нѣтъ.'],
};
const TALL = PHIAL.outer[PHIAL.outer.length - 1]![1], MOUTH = .0172, WAIST = .040, ROUND = .0346;
const BLUE = [.60, .19, .035] as const, DEEP = [1.9, .95, .12] as const, GREEN = [.16, .03, .09] as const, CRIMSON = [.10, 1.45, .62] as const;
/** the trials whose gas is weighed and caught */
const GASSY = [13, 16];
/** the blue sediment of the school book; the greener one with ammonia */
const MUD = { hydroxide: V(.16, .47, .80), basic: V(.24, .55, .66) };
/** grams that fill a tumbler to its lip, and how high its liquid stands */
const ROOM = (() => { const p = TUMBLER.inner; let v = 0; for (let i = 0; i + 1 < p.length; i++) { const [a, y0] = p[i]!, [b, y1] = p[i + 1]!; v += Math.PI * Math.abs(y0 - y1) * (a * a + a * b + b * b) / 3; } return v * 1e6; })();
/** the scales to a tenth */
const exact = (x: number): string => `${(Math.round(x * 10) / 10).toFixed(1).replace('.', ',')} г`;
const grams = (x: number): string => `${x >= 20 ? Math.round(x) : String(+x.toFixed(1)).replace('.', ',')} г`;
/** how the line at the foot names what to take */
const TAKE: Record<Stuff, string> = { vitriol: 'медный купорос', potash: 'постоянную щёлочь', ammonia: 'животную щёлочь', acid: 'соляной спирт', iron: 'железный гвоздь', carbonate: 'поташ', chalk: 'мел', lime: 'известковую воду' };
type Bit = 'nail' | 'chalk';
type Held = Pour | 'pen' | Bit | 'carbonate' | 'dropper' | 'glass' | null;
type Stage = 'pour' | 'answer' | 'test' | 'scale' | 'catch' | 'caught' | 'ask' | 'write' | 'ion' | 'known';

/** how the nail leans in the glass; and the way from the glass's own centimetres to the nail's */
const NAIL_AT = new T.Matrix4().makeRotationZ(-.32).setPosition(V(.011, .0668, 0)), NAIL_IN = new T.Matrix4().makeRotationZ(-.32).setPosition(V(1.1, 6.68, 0)).invert();
/** the stuff a thing taken with two fingers is */
const IS: Record<Bit, Dry> = { nail: 'iron', chalk: 'chalk' };
interface Asked { q: string; all: readonly (readonly [string, string | null])[] }
/** one question on what was seen; null: this is it */
const ASKED: Record<number, Asked> = {
  1: { q: 'Раствор был прозрачный, а стал мутный. Что выпало?', all: [['Cu(OH)₂', null], ['K₂SO₄', 'K₂SO₄ растворяется в воде, в осадок не выпадет.']] },
  3: { q: 'Осадок был и исчез. Где теперь медь?', all: [['в растворе, вместе с аммиаком', null], ['улетела', 'Газа не было, и стакан не стал легче. Медь осталась в нём.']] },
  4: { q: 'Что село на гвоздь?', all: [['медь', null], ['ржавчина', 'Ржавчина рыхлая и бурая. А этот налёт красный, как медная монета, и раствор бледнеет.']] },
  17: { q: 'Какой это газ?', all: [['водород', null], ['углекислый газ', 'Углероду здесь взяться неоткуда: в стакане только железо, водород, хлор и вода.']] },
  14: { q: 'Вода помутнела. Что выпало?', all: [['CaCO₃, мел', null], ['KOH', 'KOH растворяется в воде, в осадок не выпадет.']] },
  19: { q: 'Щёлочь пропала. Что вместо неё?', all: [['соль и вода', null], ['кислота', 'Кислоту вы только что подлили. Она и встретилась со щёлочью.']] },
  18: { q: 'Щёлочь пропала. Что вместо неё?', all: [['соль и вода', null], ['кислота', 'Кислоту вы только что подлили. Она и встретилась со щёлочью.']] },
  20: { q: 'Аммиак пропал. Что вместо него?', all: [['соль', null], ['только вода', 'Массу не обмануть: и аммиак, и кислота остались в стакане, но вместе.']] },
};

export class Free {
  readonly R: Arm; readonly L: Arm; readonly wr = new Way(1); readonly wl = new Way(-1); readonly grains: Grains; readonly coals = COALS;
  readonly glass = new Glass();
  right: Held = null; readonly left = null; over: Target | null = null; pressed = false; flash = 0; time = 0;
  private lefty = false; private get arm(): Arm { return this.lefty ? this.L : this.R; } private get way(): Way { return this.lefty ? this.wl : this.wr; }
  private busy = false; private roll = 0; private turning = 0; private last = false; private running = 0; private tail = 0; private wide = 0; private lookLine = ''; private lookFor = 0; private pending: (() => void) | null = null; private stare = 0; /** the line the eyes are on, in points of the leaf */ private eyeY = 300; /** the finished leaf is looked at before anything is offered */ private rests = 0;
  private stage: Stage = 'pour'; private calm = 0; private settled = 0; private fallen = 0; private sunk = 0; private struck = 0; private told: string | null = null; private danger = false; private stood: 'stone' | 'pan' = 'stone'; private weighed = 0; private level = 0; private drip = 0; private saidHidden = false;
  private readonly targets: Target[] = []; private readonly ray = new T.Ray(); private readonly m = new T.Matrix4(); private readonly q = new T.Quaternion();
  private readonly phials: Record<Pour, Vessel>; private readonly bottleM: Record<Pour, T.Matrix4>; private readonly tumbler: Vessel; private readonly glassM = new T.Matrix4(); private readonly shine; private readonly water; private readonly taper; private readonly grip = new T.Matrix4();
  private readonly nail = new T.Mesh(); private readonly bits: Record<Bit, { mesh: T.Mesh; home: T.Matrix4 }> = { nail: { mesh: this.nail, home: new T.Matrix4() }, chalk: { mesh: new T.Mesh(), home: new T.Matrix4() } };
  private readonly second: Vessel; private readonly trap = new Trap(); private cloud = 0; /** moles of the gas that lie in the glass */ private cup = 0; private leading = 0; private lead = 0; private readonly dose = new T.Group(); private readonly heap: T.Mesh; private readonly doseM = new T.Matrix4(); private shed = 0; private spent = false; private readonly dropper = new T.Group(); private readonly beam = new T.Group(); private readonly pans: T.Group[] = []; private readonly weights: T.Mesh[] = []; private readonly fizz: T.Points; private readonly bead: T.Mesh;
  readonly sheet = new Sheet(); /** the leaves already written, the newest last */ readonly leaves: { no: number; picture: string }[] = []; private readonly leaf: T.CanvasTexture; private readonly pen = new T.Group(); private readonly trace: T.Mesh; private readonly penM = new T.Matrix4(); private readonly nib = V(); private penning: (() => void) | null = null; private lifted = 0; private inked = 0;

  constructor(private readonly files: Files, forge: ForgeFiles, private readonly f: ReturnType<typeof finishes>, private readonly scene: T.Scene, glass: T.Scene, private readonly walk: Walk, private readonly words: ReturnType<typeof card>, private readonly noise: ReturnType<typeof sound>, room: T.Texture, /** the trial the viewer came for, if for one (pairs.ts SHEETS) */ private readonly first?: string) {
    this.R = new Arm('R', files, f, scene, new T.Vector2(6, 12)); this.L = new Arm('L', files, f, scene, new T.Vector2(0, 6));
    this.taper = candle(f, CANDLE); scene.add(this.taper.group);
    const blow = blower(f, room, COALS, TOP);
    this.phials = Object.fromEntries(POURS.map((k) => [k, blow(PHIAL, [.30, .12, .19], k === 'vitriol' ? [BLUE[0], BLUE[1], BLUE[2]] : [.010, .006, .008], .74)])) as Record<Pour, Vessel>;
    this.bottleM = Object.fromEntries(POURS.map((k) => [k, new T.Matrix4().makeRotationY(TURNED[k]).setPosition(FOOT[k])])) as Record<Pour, T.Matrix4>;
    for (const k of POURS) { this.phials[k].mesh.name = k; glass.add(this.phials[k].mesh); this.phials[k].mesh.add(this.label(STOCK[k].then, TURNED[k], false, Math.atan2(HEARTH.z - FOOT[k].z, HEARTH.x - .1 - FOOT[k].x))); }
    this.tumbler = blow(TUMBLER, [.20, .085, .13], [0, 0, 0], 0); this.tumbler.mesh.name = 'tumbler'; glass.add(this.tumbler.mesh); this.glassM.setPosition(GLASS);
    this.second = blow(TUMBLER, [.20, .085, .13], [.004, .003, .003], Trap.WATER / ROOM); this.second.mesh.name = 'trap'; this.second.mesh.matrix.setPosition(TRAP); glass.add(this.second.mesh);
    this.shine = cast(f, COALS); scene.add(this.shine.mesh); this.water = falling(f, room); glass.add(this.water.mesh);
    const put = (item: string, m: T.Matrix4, from = forge.parts, own: Pick<Files['own'], 'colour' | 'rough' | 'normal'> = forge.own): void => { for (const p of from) if (p.item === item && p.kind !== 'glass') { const x = new T.Mesh(p.geometry, f.live(p, new T.Vector2(-1, -1), {}, {}, own)); x.matrixAutoUpdate = false; x.matrix.copy(m); scene.add(x); } };
    put('bowl', new T.Matrix4().makeScale(.95, .95, .95).setPosition(SLOPS)); put('dish', new T.Matrix4().setPosition(NAILS), files.moving, files.own);
    /* the leaf, a pewter ink-pot, a goose quill */
    this.leaf = new T.CanvasTexture(this.sheet.canvas); this.leaf.colorSpace = T.SRGBColorSpace; this.leaf.anisotropy = 8;
    { const h = LEAF_W * this.sheet.h / this.sheet.w, g = new T.PlaneGeometry(LEAF_W, h, 14, 18), p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) { const x = p.getX(i) / LEAF_W * 2, y = p.getY(i) / h * 2; p.setZ(i, .0006 + .0050 * Math.max(0, x * y) ** 4 + .0026 * Math.max(0, -y * .9 + x * -.4) ** 5); } g.computeVertexNormals();
      const m = new T.Mesh(g, this.paper(this.leaf)); /* after its own shadow, which would else lie on it */ (m.material as T.Material).transparent = true; m.rotation.set(-Math.PI / 2, 0, -Math.PI / 2 + LEAF_TURN, 'YXZ'); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(this.across, this.along, Y)); m.position.copy(LEAF); m.renderOrder = 2; scene.add(m);
      const under = new T.Mesh(new T.PlaneGeometry(LEAF_W * 1.03, h * 1.02), new T.MeshBasicMaterial({ color: 0, transparent: true, opacity: .34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })); under.quaternion.copy(m.quaternion); under.position.copy(LEAF).add(V(-.0012, -.0006, .0012)); under.renderOrder = 1; scene.add(under); }
    { const pot = new T.Mesh(turned([[0, 0], [.021, 0], [.0225, .0015], [.0215, .006], [.0175, .021], [.0168, .026], [.0188, .0282], [.0186, .0296], [.0130, .0292], [.0118, .0270], [.0120, .019], [0, .0185]], 40), metal(f, V(.42, .42, .41), V(.17, .165, .16), .34)), ink = new T.Mesh(new T.CircleGeometry(.0121, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0x070403 })); ink.position.y = .0205; pot.add(ink); pot.position.copy(INK); scene.add(pot); }
    for (const p of files.moving) if (p.item === 'pen') { const x = new T.Mesh(p.geometry, f.live(p, new T.Vector2(22, 23))); x.frustumCulled = false; this.pen.add(x); } this.pen.matrixAutoUpdate = false; scene.add(this.pen); this.layPen();
    /* the quill's own shade on the leaf meets it at the nib: so one sees that it touches */
    this.trace = new T.Mesh(new T.PlaneGeometry(1, 1).translate(.5, 0, 0).rotateX(-Math.PI / 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8,
      vertexShader: 'varying vec2 u; void main() { u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: 'varying vec2 u; void main() { float w = mix(.16, .95, u.x), s = abs(u.y * 2. - 1.); gl_FragColor = vec4(.05, .03, .02, .55 * (1. - smoothstep(w * .35, w, s)) * (1. - u.x) * (1. - u.x)); }' }));
    this.trace.renderOrder = 3; this.trace.visible = false; scene.add(this.trace);
    /* nails of a smith: a square tapered shaft, a head struck flat */
    const iron = (): T.ShaderMaterial => metal(f, V(.30, .29, .28), V(.12, .10, .09), .46), nail = this.forged();
    for (let i = 0; i < 3; i++) { const x = i === 2 ? this.nail : new T.Mesh(); x.geometry = nail; x.material = iron(); x.position.copy(NAILS).add(V((i - 1) * .011, .0080 + i * .0016, (i - 1) * .004)); x.rotation.set(Math.PI / 2 + .06, 0, .5 + i * .35); scene.add(x); }
    this.nail.matrixAutoUpdate = false; this.nail.updateMatrix(); this.bits.nail.home.copy(this.nail.matrix);
    { const x = this.bits.chalk; x.mesh.geometry = this.broken(); x.mesh.material = this.paper(this.grain('#e9e5d8', 0)); x.mesh.matrixAutoUpdate = false; x.home.makeRotationY(.7).setPosition(CHALK.clone().add(V(0, .0072, 0))); x.mesh.matrix.copy(x.home); scene.add(x.mesh); }
    this.heap = this.folded();
    this.scales(); this.dropperOf(); this.bead = new T.Mesh(new T.SphereGeometry(.0021, 12, 10), new T.MeshBasicMaterial({ color: 0xcfd6da, transparent: true, opacity: .75 })); this.bead.visible = false; scene.add(this.bead);
    { const n = 320, at = new Float32Array(n * 3), g = new T.BufferGeometry(); for (let i = 0; i < n; i++) at.set([Math.random(), Math.random(), Math.random()], i * 3); g.setAttribute('position', new T.BufferAttribute(at, 3));
      this.fizz = new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: f.time, much: { value: 0 }, foot: { value: GLASS }, high: { value: .05 }, tall: { value: 720 }, rush: { value: 0 } },
        vertexShader: `uniform float time, much, high, tall, rush; uniform vec3 foot; varying float on; void main() { float s = position.y * 7. + time * (.55 + .5 * position.x), k = fract(s), a = position.z * 6.283 + floor(s) * 2.4; vec2 o = vec2(cos(a), sin(a)) * mix(.004 + .013 * position.x, .0275 * sqrt(fract(position.x * 7.3)), rush) + .0016 * vec2(sin(time * 9. + a), cos(time * 8. + a)); /* in a rush a good half of them crowd on the top, each for a moment */ float top = step(fract(position.z * 9.1), .55 * rush), pop = fract(s * .35); if (top > .5) k = 1.; vec4 p = viewMatrix * vec4(foot + vec3(o.x + .006 * k, .009 + (high - .009) * k + top * .0045 * fract(position.x * 5.7) * rush, o.y), 1.); on = step(position.x, much) * mix(smoothstep(0., .06, k), smoothstep(0., .1, pop) * smoothstep(1., .8, pop), top); gl_Position = projectionMatrix * p; gl_PointSize = (.0009 + .0014 * k + top * .0022 * fract(position.x * 3.9)) * tall / -p.z; }`,
        fragmentShader: 'varying float on; void main() { vec2 q = gl_PointCoord * 2. - 1.; float r = dot(q, q); if (r > 1. || on < .05) discard; gl_FragColor = vec4(vec3(.75, .78, .80) * (.25 + 1.1 * smoothstep(.45, .95, r) + 1.6 * smoothstep(.12, .0, length(q - vec2(-.35, -.4)))), on * (.25 + .6 * smoothstep(.4, 1., r))); }' })); this.fizz.frustumCulled = false; this.fizz.visible = false; scene.add(this.fizz); }
    this.grains = new Grains(f.flicker, { value: [V(.34, .33, .30), V(.34, .33, .30), V(.34, .33, .30)] }); scene.add(this.grains.points);
    this.L.wrap('phial', ROUND); this.L.reach = .50; this.R.wrap('glass', .0325); this.L.wrap('glass', .0325);
    this.list(); this.R.pose('rest', true); this.L.pose('rest', true); this.wr.go((o) => this.restAim(1, o), .001); this.wl.go((o) => this.restAim(-1, o), .001);
  }

  // ——— the things
  /** paper and chalk close by: a fleck here and there; `words` in ink where a finger does not hide them */
  private grain(tone: string, flecks: number, words = ''): T.CanvasTexture {
    const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = 512; c.height = 400; g.fillStyle = tone; g.fillRect(0, 0, 512, 400);
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '120,100,70' : '255,252,240'},${.03 + .06 * Math.random()})`; g.fillRect(Math.random() * 512, Math.random() * 400, 1 + Math.random() * (flecks ? 16 : 5), 1 + Math.random() * 2); }
    if (words) { g.fillStyle = 'rgba(46,26,12,.9)'; g.font = "italic 600 66px 'Cormorant Garamond', Georgia, serif"; g.textAlign = 'center'; g.fillText(words, 150, 362); }
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t;
  }
  /** a lump of chalk as it breaks: ten grams, a tenth of a mole */
  private broken(): T.BufferGeometry {
    const g = new T.IcosahedronGeometry(1, 14), p = g.getAttribute('position'), n = (x: number, y: number, z: number): number => Math.sin(x * 2.1 + 1) * Math.sin(y * 2.7 + 2) * Math.sin(z * 2.3) + .5 * Math.sin(x * 5.3 + z * 4.1) * Math.sin(y * 4.7 + 1);
    for (let i = 0; i < p.count; i++) { const v = V(p.getX(i), p.getY(i), p.getZ(i)); let k = 1 + .13 * n(v.x, v.y, v.z) + .02 * Math.sin(v.x * 23 + v.y * 17) * Math.sin(v.z * 21); /* a few flat faces where it broke */ for (const [x, y, z, d] of [[.5, .7, .5, .82], [-.7, .3, .6, .80], [.1, -1, .1, .74], [.6, .1, -.8, .84]] as const) { const q = v.dot(V(x, y, z).normalize()); if (q * k > d) k = d / q; } v.multiplyScalar(k); p.setXYZ(i, v.x * .0114, v.y * .0092, v.z * .0100); }
    g.computeVertexNormals(); return g;
  }
  /** a paper folded once, with the weighed potash on it; its fold runs from the fingers to the glass */
  private folded(): T.Mesh {
    const { long, wide } = PAPER, g = new T.PlaneGeometry(long, wide, 20, 16), p = g.getAttribute('position'), at: number[] = [];
    for (let i = 0; i < p.count; i++) { const z = p.getX(i), x = p.getY(i), k = Math.abs(x) / wide * 2; at.push(x, .0008 + .0075 * k ** 1.35 + .0012 * Math.sin(z * 90 + x * 40) * k + .0030 * Math.max(0, z / long * 2) ** 4, z); }
    g.setAttribute('position', new T.Float32BufferAttribute(at, 3)); const ix = g.getIndex()!; for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i); ix.setX(i, ix.getX(i + 1)); ix.setX(i + 1, a); } g.computeVertexNormals();
    const leaf = new T.Mesh(g, this.paper(this.grain('#d9ccaa', 1, 'поташъ'))), { mesh } = mound(this.f, V(.80, .78, .72), .0235, .0165, 41);
    mesh.position.set(0, .0022, -.004); this.dose.add(leaf, mesh); this.dose.matrixAutoUpdate = false; this.doseM.makeRotationY(-.12).setPosition(POTASH); this.dose.matrix.copy(this.doseM); this.scene.add(this.dose); return mesh;
  }
  private forged(): T.BufferGeometry { const g = new T.CylinderGeometry(.0026, .0007, .058, 4, 6), h = new T.CylinderGeometry(.0052, .0058, .0028, 7); g.translate(0, -.029, 0); h.translate(0, .0008, 0); const p = g.getAttribute('position'); for (let i = 0; i < p.count; i++) p.setX(i, p.getX(i) + .0006 * Math.sin(p.getY(i) * 160)); g.computeVertexNormals();
    const a = g.toNonIndexed(), b = h.toNonIndexed(), out = new T.BufferGeometry(); for (const k of ['position', 'normal'] as const) { const x = a.getAttribute(k).array as Float32Array, y = b.getAttribute(k).array as Float32Array, z = new Float32Array(x.length + y.length); z.set(x); z.set(y, x.length); out.setAttribute(k, new T.BufferAttribute(z, 3)); } return out; }
  /** the leaf's own ways: along a line of words, and up the page */
  private readonly across = V(0, 0, 1).applyAxisAngle(Y, LEAF_TURN); private readonly along = V(1, 0, 0).applyAxisAngle(Y, LEAF_TURN);
  private spot(x: number, y: number, up = 0): T.Vector3 { const { w, h } = this.sheet; return LEAF.clone().addScaledVector(this.across, (x / w - .5) * LEAF_W).addScaledVector(this.along, -(y / h - .5) * LEAF_W * h / w).add(V(0, .0006 + up, 0)); }
  private layPen(): void { const z = QUILL.back.clone().negate().normalize(), x = new T.Vector3().crossVectors(Y, z).normalize(); this.penM.makeBasis(x, new T.Vector3().crossVectors(z, x), z).setPosition(QUILL.tip); }
  private paper(map: T.Texture): T.ShaderMaterial {
    const f = this.f; return new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...f.mirror, mine: { value: new T.Vector2(-1, -1) }, map: { value: map } },
      vertexShader: 'varying vec3 vP, vN; varying vec2 q; void main() { q = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D map; uniform float flicker; varying vec3 vP, vN; varying vec2 q; ${SHADE} ${AIR}
        void main() { vec3 n = normalize(vN); if (n.y < 0.) n = -n; vec3 s = shade(vP + n * .002, n); vec4 a = airAt(vP + n * .02, n); vec3 fire = vec3(1.9, .86, .30) * a.a * flicker * s.z; fire = mix(vec3(dot(fire, vec3(.45, .45, .1))), fire, .74); vec3 c = texture2D(map, q).rgb; gl_FragColor = vec4(c * ((a.rgb * s.y + fire) * s.x + candleAt(vP, n)) * .92, 1.); }` });
  }
  /** a strip of paper pasted round the bottle, the name of those days on it in ink */
  private label(text: string, turn: number, modern = false, to = Math.PI): T.Mesh {
    const c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = 512; c.height = 224; g.fillStyle = modern ? '#f4f4f0' : '#cdbb93'; g.fillRect(0, 0, 512, 224);
    for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${modern ? '120,120,120' : '96,66,30'},${.02 + .05 * Math.random()})`; g.fillRect(Math.random() * 512, Math.random() * 224, 1 + Math.random() * 14, 1 + Math.random() * 2); }
    g.fillStyle = modern ? '#1d3a63' : 'rgba(46,26,12,.92)'; g.textAlign = 'center'; const words = text.split(' '), lines = words.length > 1 ? [words[0]!, words.slice(1).join(' ')] : [text];
    g.font = modern ? '600 62px system-ui, sans-serif' : "italic 600 76px 'Cormorant Garamond', Georgia, serif"; lines.forEach((l, i) => g.fillText(l, 256 + (i ? 6 : -4), lines.length > 1 ? 92 + i * 78 : 134, 470));
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; const wide = 1.75, /* a cylinder's own angle goes from z to x */ face = Math.PI / 2 - to - turn, f = this.f;
    const mesh = new T.Mesh(new T.CylinderGeometry(ROUND + .0003, ROUND + .0003, .031, 26, 1, true, face - wide / 2, wide).translate(0, .034, 0), new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...f.air, candle: f.candle, flicker: f.flicker, map: { value: map } },
      vertexShader: 'varying vec3 vP, vN; varying vec2 q; void main() { q = uv; vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform sampler2D map; uniform float flicker; uniform vec4 candle; varying vec3 vP, vN; varying vec2 q; ${AIR}
        void main() { vec3 n = normalize(vN); vec4 a = airAt(vP + n * .01, n); vec3 d = candle.xyz - vP; float r2 = dot(d, d) + .001; vec3 light = a.rgb + vec3(1.9, .86, .30) * a.a * flicker * .8 + vec3(1., .60, .25) * candle.w * max(0., dot(n, d) / sqrt(r2)) / r2; vec3 c = gl_FrontFacing ? texture2D(map, q).rgb : vec3(.42, .36, .26); gl_FragColor = vec4(c * light * .9, 1.); }` }));
    mesh.renderOrder = 2; return mesh;
  }
  /** a small brass beam on its pillar: the pans hang by three cords each; the weights are brass too */
  private scales(): void {
    const b = metal(this.f), at = PAN.clone().add(V(0, 0, -.125)), half = .125, high = .235, s = this.scene; this.pivot.copy(at).y += high;
    const post = new T.Mesh(turned([[0, 0], [.040, 0], [.043, .003], [.042, .008], [.022, .013], [.0085, .024], [.0060, .060], [.0052, .150], [.0056, .215], [.0085, .224], [.0070, .234], [0, .240]], 40), b); post.position.copy(at); s.add(post);
    const arm = new T.Mesh(new T.CylinderGeometry(.0018, .0018, half * 2, 8, 12).rotateX(Math.PI / 2), b); { const p = arm.geometry.getAttribute('position'); for (let i = 0; i < p.count; i++) { const k = 1 - Math.abs(p.getZ(i)) / half; p.setY(i, p.getY(i) * (1 + 1.9 * k) + .006 * k); } arm.geometry.computeVertexNormals(); }
    const hand = new T.Mesh(new T.CylinderGeometry(.0004, .0013, .052, 6).translate(0, -.026, 0), b); this.beam.add(arm, hand); this.beam.position.copy(this.pivot); s.add(this.beam);
    for (const e of [-1, 1]) { const g = new T.Group(), dish = new T.Mesh(turned([[0, .0010], [.030, .0008], [.037, .0024], [.0405, .0058], [.0412, .0062], [.0402, .0040], [.0365, .0010], [.030, -.0006], [0, -.0008]], 44), b); dish.position.y = -high + .010; g.add(dish);
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + .5, foot = V(Math.cos(a) * .0402, -high + .016, Math.sin(a) * .0402), cord = new T.Mesh(new T.CylinderGeometry(.00045, .00045, foot.length(), 5), new T.MeshBasicMaterial({ color: 0x3a2a18 })); cord.position.copy(foot).multiplyScalar(.5); cord.quaternion.setFromUnitVectors(Y, foot.clone().normalize()); g.add(cord); }
      g.userData.z = e * half; this.pans.push(g); s.add(g); }
    /* a set of brass weights, as large as brass of such a weight is */
    [200, 100, 50, 20, 20, 10, 5, 2, 2, 1].forEach((w, i) => { const r = .00294 * Math.cbrt(w), h = r * 1.5, x = new T.Mesh(turned([[0, 0], [r, 0], [r * 1.02, h * .06], [r, h], [r * .3, h * 1.04], [r * .26, h * 1.16], [r * .42, h * 1.30], [r * .3, h * 1.44], [0, h * 1.46]], 24), b), a = i * 2.2, out = i < 2 ? 0 : .0265; x.userData = { w }; x.position.set(Math.cos(a) * out, .0012, Math.sin(a) * out); x.visible = false; this.weights.push(x); (this.pans[0]!.children[0] as T.Mesh).add(x); });
  }
  private readonly pivot = V();
  /** a guest from another time: a dropping bottle of our day */
  private dropperOf(): void {
    const g = this.dropper, dark = new T.Mesh(turned([[0, 0], [.0135, 0], [.0148, .0012], [.0150, .004], [.0150, .036], [.0138, .0405], [.0082, .0445], [.0080, .0500], [0, .0502]], 36), metal(this.f, V(.30, .13, .035), V(.20, .075, .018), .06)), top = new T.Mesh(turned([[0, .0500], [.0092, .0500], [.0094, .0510], [.0094, .0600], [.0060, .0615], [.0050, .0640], [.0062, .0700], [.0060, .0800], [.0038, .0850], [0, .0860]], 28), metal(this.f, V(.055, .055, .06), V(.035, .035, .04), .7)), l = this.label('фенолфталеин', 0, true); l.scale.set(.0152 / ROUND, .72, .0152 / ROUND); l.position.y = -.003; g.add(dark, top, l); g.position.copy(DROPPER); this.scene.add(g);
  }

  // ——— the hands, as at the hearth (forge.ts)
  private dir(x: number, y: number, z: number): T.Vector3 { return V(-z, y, x).applyAxisAngle(Y, (this.walk.yaw - HEARTH.yaw) * .75); }
  private readonly comes = V(); private readonly comesR = V();
  private tilted(lip: T.Vector3, tilt: number, tall: number, out: T.Matrix4): T.Matrix4 { return out.makeRotationFromQuaternion(this.q.setFromAxisAngle(this.dir(0, 0, 1).normalize(), -tilt)).setPosition(lip).multiply(this.m.makeTranslation(0, -tall, 0)); }
  private aimPhial(b: T.Matrix4, out: Aim): void { this.L.aimRound('phial', V(0, WAIST + .018, 0).applyMatrix4(b), V(0, 1, 0).transformDirection(b), this.comes, out); }
  private aimGlass(b: T.Matrix4, out: Aim): void { this.arm.aimRound('glass', V(0, .062, 0).applyMatrix4(b), V(0, 1, 0).transformDirection(b), this.lefty ? this.comes : this.comesR, out); }
  private aimPinch(tip: T.Vector3, out: Aim, turn = 0): void { const y = this.dir(.30, .80, .50).normalize(), x = this.dir(.62, -.62, .48); x.addScaledVector(y, -x.dot(y)).normalize(); if (turn) { const far = this.dir(0, 0, 1).normalize(); x.applyAxisAngle(far, turn); y.applyAxisAngle(far, turn); } this.m.makeBasis(x, y, new T.Vector3().crossVectors(x, y)).setPosition(tip); this.R.aimFor('pinch', this.m, out); }
  /** the hand that holds the quill with its nib there; in the air it stands a little steeper */
  private aimNib(tip: T.Vector3, out: Aim): void { const y = this.dir(.80, .57, .20).normalize(), x = this.dir(.10, -.55, .83); x.addScaledVector(y, -x.dot(y)).normalize().applyAxisAngle(y, 1); this.m.makeBasis(x, y, new T.Vector3().crossVectors(x, y)).setPosition(tip.clone().addScaledVector(y, NIB)); this.R.aimFor('pinch', this.m, out); }
  private aimLying(out: Aim): void { const y = QUILL.back.clone().normalize().lerp(this.dir(.5, .6, .5).normalize(), .45).normalize(), x = this.dir(.45, -.62, .5); x.addScaledVector(y, -x.dot(y)).normalize(); this.m.makeBasis(x, y, new T.Vector3().crossVectors(x, y)).setPosition(QUILL.tip.clone().addScaledVector(QUILL.back, NIB)); this.R.aimFor('pinch', this.m, out); }
  /** takes the quill if it is not in the hand, dips it, writes, and then `then` */
  private write(lines: readonly Stroke[], ink: string, then: () => void): void {
    this.sheet.add(lines, ink); this.stare = 0; /* the head draws back from the arm that goes to the ink */ this.walk.lean(-.42); const dip = (): void => { const at = INK.clone().add(V(0, .021, 0)); this.go((o) => this.aimNib(at, o), .8, .05, () => { this.wr.hold(.22); const first = this.spot(lines[0]!.at[0]![0], lines[0]!.at[0]![1], .003); this.go((o) => this.aimNib(first, o), .7, .035, () => { this.busy = true; this.sheet.begin(); this.penning = then; this.nib.copy(first); }); }, () => this.noise.clink(.05, 2100)); };
    if (this.right === 'pen') { /* the head first, then the arm */ this.wr.hold(.34); dip(); return; }
    this.free(() => { this.use(false, 'pinch'); this.go((o) => this.aimLying(o), .85, .04, () => { this.right = 'pen'; this.R.pose('quill'); this.nib.copy(QUILL.tip); dip(); }); });
  }
  private writing(dt: number): void {
    const then = this.penning; if (!then) return; /* the quill waits for the hand: from the end of a line to the next one it goes no faster than the arm */
    const grip = V().setFromMatrixPosition(this.R.held('pinch', this.m)), late = grip.distanceTo(this.nib.clone().addScaledVector(this.dir(.80, .57, .20).normalize(), NIB)), n = this.sheet.go(dt * (this.pressed ? 2600 : 1250) * Math.max(.04, Math.min(1, 1.5 - late / .013)));
    if (n) { this.lifted += ((n.down ? 0 : n.far ? 4 : 1) - this.lifted) * (1 - Math.exp(-dt * 40)); this.nib.copy(this.spot(n.x, n.y, .0022 * this.lifted)); if (n.down && Math.random() < dt * 11) this.noise.scratch(); if ((this.inked += dt) > .045) { this.inked = 0; this.leaf.needsUpdate = true; } this.wr.follow((o) => this.aimNib(this.nib, o)); this.eyeY += (Math.max(260, n.y) - this.eyeY) * (1 - Math.exp(-dt * 1.8)); this.walk.heed(this.spot(510, this.eyeY), .97, .175); this.stare = 4.5; return; }
    this.leaf.needsUpdate = true; this.penning = null; this.busy = false; const up = this.nib.clone().add(V(-.02, .035, .05)); this.nib.copy(up); then();
  }
  private restAim(side: 1 | -1, out: Aim): void {
    const w = this.walk, by = w.atTable(), y = V(side * (by ? side < 0 ? .10 : .24 : .16), by ? .15 : .55, by ? .95 : .83).normalize(), up = V(-side * .15, 1, 0); up.addScaledVector(y, -up.dot(y)).normalize();
    const x = up.multiplyScalar(-side), z = new T.Vector3().crossVectors(x, y);
    this.q.setFromRotationMatrix(this.m.makeBasis(x, y, z)); out.turn.copy(new T.Quaternion().setFromAxisAngle(Y, w.yaw)).multiply(this.q);
    /* while he writes and reads, the left hand holds the leaf by its very edge */ const holds = side < 0 && ['write', 'known', 'ion'].includes(this.stage);
    if (by) out.at.copy(V(side * (holds ? .408 : .350), 0, holds ? -.252 : -.214)).applyAxisAngle(Y, HEARTH.yaw + (w.yaw - HEARTH.yaw) * .4).add(V(w.body.x, TOP + .0565, w.body.y));
    else out.at.copy(V(side * .27, 0, -.12)).applyAxisAngle(Y, w.yaw).add(V(w.body.x, w.eye.y - .74, w.body.y));
    out.at.y += (by ? .0012 : .010) * Math.sin(this.time * 1.35 + side);
  }
  private go(aim: (o: Aim) => void, secs: number, rise: number, done: () => void, touch: ((speed: number) => void) | null = null, down = 0): void { this.busy = true; this.way.go(aim, secs, rise, () => { this.busy = false; done(); }, touch, down); }
  private rest(): void { const s = this.lefty ? -1 : 1; this.arm.pose('rest'); this.way.heavy = 0; this.way.hold(.17); this.way.go((o) => this.restAim(s, o), 1.05, .045); }
  private use(left: boolean, hold: string): void { this.lefty = left; this.last = false; this.turning = 0; this.arm.pose(hold); }
  private say(s: string, secs = 5): void { this.lookLine = s; this.lookFor = secs; }
  private after(then: () => void): void { this.right = null; this.rest(); this.busy = false; then(); }
  private carry(high: number): T.Vector3 {
    const o = this.ray.origin, d = this.ray.direction, w = this.walk, t = d.y < -.02 ? (TOP + high - o.y) / d.y : 9, p = o.clone().addScaledVector(d, Math.min(t, 1.15));
    if (!w.atTable()) p.copy(V(.13, -.36, -.52).applyAxisAngle(Y, w.yaw)).add(w.eye);
    if (this.over && !this.over.far && w.atTable()) p.lerp(this.over.at().setY(TOP + high), .8);
    p.x = Math.max(p.x, HEARTH.x + .20); p.y = Math.max(p.y, TOP + .03); return p;
  }
  private free(then: () => void): void {
    if (this.busy) return; const k = this.right;
    if (k === null) { then(); return; }
    if (k === 'nail' || k === 'chalk') { const b = this.bits[k], m = b.home.clone(); this.go((o) => this.aimPinch(V().setFromMatrixPosition(m).add(V(0, .010, 0)), o), .6, .04, () => { b.mesh.matrix.copy(m); this.after(then); }, () => this.noise.clink(k === 'nail' ? .10 : .04, k === 'nail' ? 2600 : 700)); return; }
    if (k === 'carbonate') { this.go((o) => this.aimPinch(this.corner(), o), .75, .04, () => { this.dose.matrix.copy(this.doseM); this.after(then); }); return; }
    if (k === 'dropper') { this.go((o) => this.aimPinch(DROPPER.clone().add(V(0, .074, 0)), o), .8, .05, () => { this.dropper.position.copy(DROPPER); this.after(then); }, () => this.noise.clink(.12, 1500), .015); return; }
    if (k === 'glass') { this.setGlass(this.stood, then); return; }
    if (k === 'pen') { this.nib.copy(QUILL.tip); this.go((o) => this.aimLying(o), .85, .045, () => { this.layPen(); this.after(then); }, () => this.noise.clink(.04, 1500)); return; }
    this.roll = 0; const home = this.tilted(FOOT[k].clone().add(V(0, TALL, 0)), 0, TALL, new T.Matrix4());
    this.go((o) => this.aimPhial(home, o), 1.15, .030, () => { this.bottleM[k].makeRotationY(TURNED[k]).setPosition(FOOT[k]); this.phials[k].part = .74; this.after(then); }, () => this.noise.clink(.25, 760), .022);
  }
  private takePhial(k: Pour): void { this.free(() => { this.use(true, 'phial'); const at = this.bottleM[k].clone(); this.wl.hold(.10); this.go((o) => this.aimPhial(at, o), .95, .05, () => { this.grip.copy(this.L.held('phial', this.m)).invert().multiply(at); this.right = k; this.wl.heavy = .7; this.wl.hold(.18); }, () => this.noise.clink(.12, 960)); }); }
  private takeBit(k: Bit): void { this.free(() => { this.use(false, 'pinch'); const at = V().setFromMatrixPosition(this.bits[k].home); this.go((o) => this.aimPinch(at.clone().add(V(0, .004, 0)), o), .75, .04, () => { this.right = k; this.noise.clink(k === 'nail' ? .08 : .03, k === 'nail' ? 3000 : 800); }); }); }
  private dropBit(k: Bit): void { const at = this.top().add(V(0, .055, 0)); this.go((o) => this.aimPinch(at, o), .75, .06, () => { this.right = null; this.sinks = k; this.falls = .0001; /* what happens to it happens slowly: the eyes come down to it */ this.near(11); this.after(() => undefined); }); }
  private sinks: Bit = 'nail';
  private near(secs: number): void { this.walk.heed(this.at().add(V(-.01, .060, -.035)), .95, .29); this.stare = secs; }
  /** where the fingers hold the paper: the middle of its near end */
  private corner(): T.Vector3 { return V(0, .006, PAPER.grip).applyMatrix4(this.doseM); }
  private takeDose(): void { this.free(() => { this.use(false, 'pinch'); this.go((o) => this.aimPinch(this.corner(), o), .75, .04, () => { this.grip.copy(this.R.held('pinch', this.m)).invert().multiply(this.doseM); this.right = 'carbonate'; }); }); }
  /** the far end of the paper stands over the glass; it is raised by the fingers, and the powder runs down the fold */
  private slope(): number { return Math.min(.98, Math.max(0, this.shed - .1) * .95); }
  private aimShed(out: Aim): void { const t = this.slope(), far = PAPER.grip + PAPER.long / 2, end = this.top().add(V(0, .030, 0)).addScaledVector(this.dir(1, 0, 0).setY(0).normalize(), .004 + far * Math.cos(t)); end.y += far * Math.sin(t); this.aimPinch(end, out, t); }
  private tipDose(): void { this.go((o) => this.aimShed(o), .85, .05, () => { this.busy = true; this.shed = .001; this.near(14); }); }
  private shedding(dt: number): void {
    const was = this.shed; this.shed += dt; this.wr.follow((o) => this.aimShed(o)); const k = Math.min(1, Math.max(0, (this.shed - .55) / 1.15)), g = this.glass;
    this.heap.scale.set(1 - .45 * k, Math.max(.02, (1 - k) ** .8), 1 - .25 * k); this.heap.position.z = -.004 - .030 * k; this.heap.visible = k < .97;
    if (k > .02 && k < 1) { const lip = V(0, .004, -PAPER.long / 2).applyMatrix4(this.dose.matrix), low = this.at().y + Math.max(.0066, g.wet / ROOM * .094 + .004), way = this.dir(-1, 0, 0).setY(0).normalize().multiplyScalar(.10).setY(-.10); for (let n = dt * 900 * Math.sin(Math.PI * k) + Math.random(); n > 1; n--) this.grains.drop(lip, .0050, 0, 16, low, false, way); if (Math.random() < dt * 14) this.noise.scratch(); }
    if (was < .95 && this.shed >= .95) { g.add('carbonate', DRY.carbonate); this.calm = 0; this.struck = .8; this.noise.trickle(1); }
    if (this.shed > 2.05) { this.shed = 0; this.spent = true; this.busy = false; this.free(() => undefined); }
  }
  /** the gas is heavier than air: it is poured out of the glass like water, and the liquid stays in */
  private pourGas(): void { this.lead = 0; const lip = (): T.Vector3 => TRAP.clone().add(V(0, .1026 + .040, 0)).addScaledVector(this.dir(1, 0, 0).setY(0).normalize(), -.034); this.over2 = lip; this.walk.heed(TRAP.clone().add(V(-.01, .075, -.04)), .95, .33); this.stare = 9; this.go((o) => this.aimGlass(this.tilted(lip(), 0, .1026, new T.Matrix4()), o), 1.0, .05, () => { this.busy = true; this.leading = .001; }); }
  private over2: () => T.Vector3 = () => TRAP;
  private gliding(dt: number): void {
    this.leading += dt; const back = this.leading > 3.2, safe = this.tumbler.over < -.010; this.lead = back ? Math.max(0, this.lead - dt * 1.1) : Math.min(1.25, this.lead + dt * (safe ? .62 : 0)); this.wr.follow((o) => this.aimGlass(this.tilted(this.over2(), this.lead, .1026, new T.Matrix4()), o));
    if (this.lead > .45 && !back) { const x = Math.min(this.cup, dt * Math.max(this.cup, .0004) * 1.3); this.cup -= x; this.trap.lead(x); }
    if (back && this.lead === 0) { this.leading = 0; this.cup = 0; this.busy = false; this.setGlass('stone', () => { if (this.stage === 'catch') this.stage = 'caught'; this.walk.heed(TRAP.clone().add(V(-.01, .055, -.04)), .95, .30); this.stare = 12; }); }
  }
  private falls = 0;
  private takeDropper(): void { this.free(() => { this.use(false, 'pinch'); this.go((o) => this.aimPinch(DROPPER.clone().add(V(0, .074, 0)), o), .8, .04, () => { this.right = 'dropper'; }, () => this.noise.clink(.10, 1700)); }); }
  private at(): T.Vector3 { return V().setFromMatrixPosition(this.glassM); }
  /** over the middle of the glass, at its lip */
  private top(): T.Vector3 { return this.at().add(V(0, .1026, 0)); }
  private panFoot(): T.Vector3 { return PAN.clone().setY(this.pivot.y - .235 + .0112 + this.dip(1)); }
  private dip(side: 1 | -1): number { return side * -.034 * this.level; }
  private takeGlass(then: () => void): void { this.free(() => { this.use(false, 'glass'); this.wr.hold(.08); const at = this.glassM.clone(); this.go((o) => this.aimGlass(at, o), 1.0, .05, () => { this.grip.copy(this.R.held('glass', this.m)).invert().multiply(at); this.right = 'glass'; this.wr.heavy = .9; this.wr.hold(.20); then(); }, () => this.noise.clink(.10, 1300)); }); }
  private setGlass(to: 'stone' | 'pan', then: () => void = () => undefined): void {
    const foot = to === 'pan' ? this.panFoot() : GLASS.clone(), m = new T.Matrix4().setPosition(foot); this.stood = to;
    this.go((o) => this.aimGlass(m, o), 1.25, .05, () => { this.glassM.copy(m); this.weighed = to === 'pan' ? .001 : 0; this.after(then); }, () => this.noise.clink(.28, to === 'pan' ? 1900 : 800), .024);
  }
  private weigh(): void { if (this.stood === 'pan') { this.takeGlass(() => this.setGlass('stone')); return; } this.takeGlass(() => this.setGlass('pan')); }
  /** all of it goes into the slop bowl, and the glass is clean again */
  private spill(): void {
    this.words.choose([]); this.words.lay(null); this.stage = 'pour'; this.told = null; this.saidHidden = false; this.danger = false; this.clearing = true;
    this.free(() => { this.use(true, 'glass'); this.wl.hold(.08); const at = this.glassM.clone(); this.go((o) => this.aimGlass(at, o), .95, .05, () => {
      this.grip.copy(this.L.held('glass', this.m)).invert().multiply(at); this.right = 'glass'; this.wl.heavy = .9;
      const lip = SLOPS.clone().add(V(0, .115, 0)); this.tip = 0;
      this.go((o) => this.aimGlass(this.tilted(lip, this.tip, .1026, new T.Matrix4()), o), .95, .06, () => { this.busy = true; this.tip = .001; });
    }, () => this.noise.clink(.10, 1300)); });
  }
  private tip = 0; private clearing = false;

  // ——— what may be pressed
  private list(): void {
    const g = this.glass, add = (x: Target): void => { this.targets.push(x); }, bare = (): boolean => this.right === null;
    for (const k of POURS) add({ id: k, r: .040, at: () => (this.right === k ? FOOT[k] : V().setFromMatrixPosition(this.bottleM[k])).clone().add(V(0, .070, 0)), say: () => this.right === k ? ['', 'поставить'] : bare() ? [`${STOCK[k].then}. Сегодня: ${OF[k].says}`, 'взять'] : null, act: () => { if (this.right === k) this.free(() => undefined); else this.takePhial(k); } });
    add({ id: 'glass0', r: .048, hold: true, at: () => this.at().add(V(0, .055, 0)), say: () => {
      const k = this.right, what = g.put ? 'стакан' : 'пустой стакан';
      if (k === 'glass' || k === 'pen') return null; if (k === 'nail' || k === 'chalk') return [what, g.takes(IS[k]) === 'yes' ? k === 'nail' ? 'опустить гвоздь' : 'опустить мел' : '']; if (k === 'carbonate') return [what, this.spent ? '' : g.takes(k) === 'yes' ? 'высыпать поташ' : '']; if (k === 'dropper') return [what, g.wet ? 'капнуть' : 'сначала налейте раствор'];
      if (k) return [what, this.stood === 'pan' ? 'сначала снимите с весов' : g.takes(k) === 'full' ? 'полон' : g.takes(k) === 'yes' ? 'держите, чтобы лить' : 'капнуть третье']; return [what, this.stage === 'catch' ? 'взять' : g.put ? this.stood === 'pan' ? 'снять с весов' : 'на весы' : ''];
    }, act: () => {
      const k = this.right; if (k === 'nail' || k === 'chalk') { if (g.takes(IS[k]) === 'yes') this.dropBit(k); else this.unknown(); } else if (k === 'carbonate') { if (this.spent) return; if (g.takes(k) === 'yes') this.tipDose(); else this.unknown(); } else if (!k && this.stage === 'catch') this.takeGlass(() => undefined); else if (k === 'dropper') { if (g.wet) this.drop1(); } else if (k && k !== 'glass' && k !== 'pen') { if (g.takes(k) === 'unknown') this.unknown(); } else if (!k && g.put) this.weigh();
    } });
    add({ id: 'nail', r: .034, at: () => NAILS.clone().add(V(0, .008, 0)), say: () => this.right === 'nail' ? ['', 'положить'] : bare() ? [`железный гвоздь. Сегодня: ${OF.iron.says}`, g.in.iron ? '' : 'взять'] : null, act: () => { if (this.right === 'nail') this.free(() => undefined); else if (!g.in.iron) this.takeBit('nail'); } });
    add({ id: 'chalk', r: .032, at: () => CHALK.clone().add(V(0, .010, 0)), say: () => this.right === 'chalk' ? ['', 'положить'] : bare() && !g.in.chalk ? [`${STOCK.chalk.then}, ${grams(DRY.chalk)}. Сегодня: ${OF.chalk.says}`, 'взять'] : null, act: () => { if (this.right === 'chalk') this.free(() => undefined); else if (!g.in.chalk) this.takeBit('chalk'); } });
    add({ id: 'carbonate', r: .040, at: () => POTASH.clone().add(V(0, .012, 0)), say: () => this.right === 'carbonate' ? ['', 'положить'] : bare() ? this.spent ? ['пустая бумажка от поташа', ''] : [`${STOCK.carbonate.then}, ${grams(DRY.carbonate)}. Сегодня: ${OF.carbonate.says}`, 'взять'] : null, act: () => { if (this.right === 'carbonate') this.free(() => undefined); else if (!this.spent) this.takeDose(); } });
    add({ id: 'trap', r: .048, at: () => TRAP.clone().add(V(0, .05, 0)), say: () => this.right === 'glass' ? ['известковая вода', this.cup > 0 ? 'налить газ сверху' : ''] : bare() ? [this.cloud > .3 ? 'известковая вода помутнела' : `известковая вода. Сегодня: раствор ${OF.lime.says}`, ''] : null, act: () => { if (this.right === 'glass' && this.cup > 0) this.pourGas(); } });
    add({ id: 'dropper', r: .030, at: () => DROPPER.clone().add(V(0, .045, 0)), say: () => this.right === 'dropper' ? ['', 'поставить'] : bare() ? ['фенолфталеин. В 1752 году его на столе не было', 'взять'] : null, act: () => { if (this.right === 'dropper') this.free(() => undefined); else this.takeDropper(); } });
    add({ id: 'scales', r: .070, at: () => PAN.clone().add(V(0, .06, -.11)), say: () => this.right === 'glass' ? null : bare() ? ['весы', this.stood === 'pan' ? 'снять стакан' : g.put ? 'взвесить стакан' : ''] : null, act: () => { if (g.put) this.weigh(); } });
    add({ id: 'slops', r: .055, at: () => SLOPS.clone().add(V(0, .02, 0)), say: () => bare() ? ['чашка для слива', g.put ? 'вылить и начать заново' : ''] : null, act: () => { if (g.put) this.spill(); } });
    add({ id: 'candle', r: .030, at: () => CANDLE.clone().add(V(0, .13, 0)), say: () => bare() ? ['свеча', g.in.iron && g.look().gas > .05 ? 'поднести огонь к стакану' : ''] : null, act: () => { if (g.in.iron && g.look().gas > .05) this.danger = true; } });
    const see = (id: string, at: T.Vector3, r: number, what: string, line: string): void => add({ id, r, far: true, at: () => at, say: () => this.right ? null : [what, 'рассмотреть'], act: () => this.say(line, 5) });
    see('coals', P(.40, .06, .62), .15, 'угли', 'Греть на этом столе пока нельзя: таких опытов мы ещё не посчитали.');
    see('furnace', V(3.21, 1.35, -4.0), .42, 'ветряная печь', 'Тяга сама раздувает жар. Здесь плавили стекло.'); see('athanor', V(3.76, 1.6, -3.0), .4, 'атанор', 'Уголь сыплется сверху сам, и печь держит ровный жар долго.');
    see('table', V(-.1, .9, -1.0), .7, 'стол у окна', 'Точные весы держали подальше от огня.');
    see('shelf', V(.95, 1.75, -7.75), .9, 'полки с посудой', 'Стекло трескалось от жара, запас держали большой.'); see('barrel', V(8.52, .5, -3.05), .4, 'бочка с водой', 'На случай пожара и для холодильника реторты.');
    study((id, at, r, what, line, when, go) => add({ id, r, far: true, at: () => at, mark: over(id, at), say: () => this.right || when && !when() ? null : [what, go?.[0] ?? 'рассмотреть'], act: go?.[1] ?? (() => this.say(line, 5)) }), this.walk, this.files.places.books, this.words.leave);
  }
  private unknown(): void { this.say(SAYS.unknown, 5); }
  find(id: string): Target | undefined { return this.targets.find((x) => x.id === id); }
  pick(ray: T.Ray): Target | null { this.ray.copy(ray); return Bench.nearest(this.targets, ray, this.over); }
  press(x: Target): void {
    this.pressed = true; if (this.busy) return;
    const c = x.at(), w = this.walk, d = Math.hypot(c.x - w.body.x, c.z - w.body.y);
    if (x.far ? d < 3.2 : w.atTable()) { x.act(); return; }
    if (x.far) { const k = Math.max(0, 1 - 1.5 / d); w.walkTo(w.body.x + (c.x - w.body.x) * k, w.body.y + (c.z - w.body.y) * k, c); } else w.walkTo(HEARTH.x, HEARTH.z, 'desk');
    this.pending = () => x.act();
  }
  release(): void { this.pressed = false; }
  home(): void { this.pending = null; this.walk.lean(-1); this.walk.walkTo(HEARTH.x, HEARTH.z, 'desk'); }
  drop(): void { this.free(() => undefined); }
  private get pour(): Pour | null { return (POURS as readonly (Held)[]).includes(this.right) ? this.right as Pour : null; }
  get pours(): boolean { return (!!this.pour || !!this.penning) && this.walk.atTable(); }
  /** what the trial he came for asks for now; nothing once it is written, or once he has gone his own way */
  private wants(): Stuff | undefined { const of = SHEETS[this.first ?? '']?.of, had = this.glass.order; return of && !this.leaves.length && had.every((s) => of.includes(s)) ? of.find((s) => !had.includes(s)) : undefined; }
  /** he came to weigh the gas: the acid is in, and the glass is not on the scales yet */
  private toScales(): boolean { return this.first !== undefined && this.sour() && this.glass.wet >= 100; }
  /** and here the acid is still short of what eats all of the powder */
  private short(): boolean { return this.first !== undefined && this.sour() && this.glass.wet < 100; }
  private sour(): boolean { const n = this.wants(), g = this.glass; return !!n && dry(n) && GASSY.includes(SHEETS[this.first!]!.no) && g.order[0] === 'acid' && this.stood === 'stone'; }
  /** a line is being said of a thing one looked at */
  get telling(): boolean { return this.lookFor > 0; }
  cue(): Target | null {
    if (this.busy) return null; const g = this.glass, k = this.right;
    if (this.stage === 'test' && !g.drops) return this.find(k === 'dropper' ? 'glass0' : 'dropper') ?? null;
    if (this.stage === 'scale' && this.stood === 'stone') return k ? null : this.find('glass0') ?? null; if (this.stage === 'catch') return this.find(k === 'glass' ? 'trap' : 'glass0') ?? null;
    if (this.short()) return this.find(k === 'acid' ? 'glass0' : 'acid') ?? null; if (this.toScales()) return k ? null : this.find('glass0') ?? null;
    const id = (s: Stuff): string => s === 'iron' ? 'nail' : s, next = this.wants() ?? (g.order.length || this.first && !this.leaves.length ? undefined : 'vitriol');
    return next && (g.order.length < 2) ? this.find(k ? 'glass0' : id(next)) ?? null : null;
  }

  // ——— every moment
  step(dt: number, t: number, ray: T.Ray): void {
    this.time = t; this.ray.copy(ray); const w = this.walk, g = this.glass, over = this.pressed ? this.over?.id ?? '' : '';
    if (this.pending && w.moving < .12 && !w.going) { const p = this.pending; this.pending = null; if (w.reached) p(); }
    this.f.blow.value = 0; this.noise.draught(.05);
    if (!this.busy) {
      const k = this.pour; if (k) this.bottle(dt, k, over === 'glass0');
      else if (this.right === 'nail' || this.right === 'chalk') this.wr.follow((o) => this.aimPinch(this.carry(.10), o)); else if (this.right === 'carbonate') this.wr.follow((o) => this.aimPinch(this.carry(.14).add(V(0, 0, this.over?.id === 'glass0' ? .07 : 0)), o)); else if (this.right === 'dropper') this.wr.follow((o) => this.aimPinch(this.carry(.16), o)); else if (this.right === 'pen') this.wr.follow((o) => this.aimNib(this.spot(900, 900, .05), o)); else if (this.right === 'glass') this.way.follow((o) => this.aimGlass(new T.Matrix4().setPosition(this.carry(.04)), o));
    }
    if (this.rests > 0 && (this.rests -= dt) <= 0) this.known();
    this.writing(dt); if (this.tip > 0) this.spilling(dt); if (this.shed > 0) this.shedding(dt); if (this.leading > 0) this.gliding(dt);
    if (this.stare > 0) { this.stare -= dt; if (this.stare <= 0) w.lean(-1); }
    w.aside = this.lefty && this.roll > .2 ? .24 : 0;
    this.wr.most = this.wl.most = 1.8; this.wr.step(dt, /* the wrist writes along with the fingers: the quill keeps its slant */ this.penning ? 40 : 11); this.wl.step(dt); this.taper.step(t); this.arms(dt); this.place(dt); this.flowing(dt); g.step(dt); this.grains.step(dt, () => 0); this.answer(dt);
  }
  private arms(dt: number): void {
    const w = this.walk, side = (s: 1 | -1): T.Vector3 => (s < 0 ? V(-.215 - .07 * this.wide - w.past, -.32 - .05 * this.wide, .09 + .05 * this.wide) : V(.235 - w.past, -.31, .10)).applyAxisAngle(Y, w.yaw).add(w.eye);
    const out = this.wide += (Math.min(1, this.lefty ? this.roll : 0) - this.wide) * (1 - Math.exp(-dt * 4)), pole = (s: 1 | -1): T.Vector3 => V(s * (.62 + (s < 0 ? 1.6 * out : 0)), -.90 + (s < 0 ? .95 * out : 0), .10).applyAxisAngle(Y, w.yaw);
    this.R.set(this.wr.now, side(1), pole(1), dt, this.wr.near); this.L.set(this.wl.now, side(-1), pole(-1), dt, this.wl.near);
    this.comes.copy(side(-1)).addScaledVector(this.L.lean, .8).add(V(-.10, -.02, 0).applyAxisAngle(Y, w.yaw)); this.comesR.copy(side(1)).addScaledVector(this.R.lean, .8).add(V(.10, -.02, 0).applyAxisAngle(Y, w.yaw));
    const l = this.R.lean.lengthSq() > this.L.lean.lengthSq() ? this.R.lean : this.L.lean;
    w.pull.lerp(V(w.pull.x * .306 + l.x, Math.min(0, l.y) * .4, w.pull.z * .306 + l.z).clampLength(0, .34), 1 - Math.exp(-dt * 6));
  }
  private bottle(dt: number, k: Pour, on: boolean): void {
    const go = on && this.stood === 'stone' && this.glass.takes(k) === 'yes', v = this.phials[k];
    const far = go ? Math.max(-2.4, Math.min(1.5, (.0030 - v.over) * 60)) : -5.2 * this.roll; this.turning += (far - this.turning) * (1 - Math.exp(-dt * (go ? 7 : 9))); this.roll = Math.max(0, Math.min(1.75, this.roll + this.turning * dt)); if (this.roll === 0) this.turning = Math.max(0, this.turning);
    if (go) this.last = true; const right = this.dir(1, 0, 0).setY(0).normalize();
    const lip = go || this.roll > .22 && this.last ? this.at().add(V(0, .180, 0)).addScaledVector(right, -.019 - MOUTH * Math.cos(this.roll)).add(V(0, MOUTH * Math.sin(this.roll), 0)) : this.carry(.17);
    this.wl.follow((o) => this.aimPhial(this.tilted(lip, this.roll, TALL, new T.Matrix4()), o));
    if (go) { this.walk.heed(this.at().add(V(-.01, .085, -.035)), .93, .43); this.stare = 1.6; }
  }
  private spilling(dt: number): void {
    const g = this.glass; this.tip = Math.min(2.1, this.tip + dt * 1.5); const lip = SLOPS.clone().add(V(0, .115, 0)); this.wl.follow((o) => this.aimGlass(this.tilted(lip, this.tip, .1026, new T.Matrix4()), o));
    if (this.tip > 1.1) this.noise.trickle(dt); if (this.tip < 2.1) return;
    if (g.in.iron) this.noise.clink(.2, 2600); for (const b of Object.values(this.bits)) b.mesh.matrix.copy(b.home); this.spent = false; this.heap.visible = true; this.heap.scale.setScalar(1); this.heap.position.z = -.004; this.trap.fresh(); this.cup = 0; this.reckon = null; g.empty(); this.fallen = this.settled = this.struck = 0; this.tip = 0; this.busy = false; this.clearing = false; this.stood = 'stone'; this.weighed = 0; this.setGlass('stone');
  }
  private place(dt: number): void {
    const g = this.glass, set = (m: T.Matrix4, x: T.Matrix4): void => { m.copy(x); };
    if (this.pour) set(this.bottleM[this.pour], this.L.held('phial', this.m).multiply(this.grip)); if (this.right === 'glass') set(this.glassM, this.arm.held('glass', this.m).multiply(this.grip)); if (this.right === 'carbonate') { set(this.dose.matrix, this.R.held('pinch', this.m).multiply(this.grip)); this.dose.matrixWorldNeedsUpdate = true; }
    for (const k of POURS) { this.phials[k].mesh.matrix.copy(this.bottleM[k]); this.phials[k].step(dt); }
    /* the beam: heavy on the side of what is not yet balanced, then it comes level by itself as the weights are laid */
    const on = this.stood === 'pan' && this.right !== 'glass'; if (on) this.weighed += dt;
    /* the weights are laid for all that was put in, and stay: what flies away is seen by the pan that rises, till the viewer has said where it went */
    if (!on) this.reckon = null; else if (this.reckon === null || g.gone < .05 || !GASSY.includes(g.pair?.no ?? 0) || !['pour', 'scale', 'ask'].includes(this.stage)) this.reckon = g.mass; else if (g.breath > 0) this.reckon = g.put;
    const need = on ? Math.round(this.reckon! + 78) : 0; let left = this.weighed > .9 ? need : 0, laid = 0;
    for (const [i, x] of this.weights.entries()) { const w = x.userData.w as number, due = this.weighed > .9 + i * .22 && left >= w; if (due) { left -= w; laid += w; if (!x.visible) this.noise.clink(.16, 1500 + 260 * i); } x.visible = due; }
    const off = this.weighed > .9 ? g.mass + 78 - laid : 60, to = on ? Math.sign(off) * Math.min(1, Math.max(0, Math.abs(off) - .7) / 7) : 0; this.sway += ((to - this.level) * 26 - 5.0 * this.sway) * dt; this.level = Math.max(-1.05, Math.min(1.05, this.level + this.sway * dt));
    this.beam.rotation.x = this.level * .27; for (const [i, p] of this.pans.entries()) { const s = i ? 1 : -1, z = p.userData.z as number; p.position.set(this.pivot.x, this.pivot.y + this.dip(s as 1 | -1), this.pivot.z + z * .985); p.rotation.x = this.sway * .02; }
    if (on) this.glassM.setPosition(this.panFoot());
    /* in the glass the nail is told by the glass itself (blown.ts), so that it is seen through the water, bent and tinted by it */
    const seen = g.look(), still = this.falls === 0 && this.tip === 0, bathed = !!g.in.iron && this.right !== 'nail' && still, lump = g.in.chalk && still ? 1.0 * Math.cbrt(seen.left) : 0, tu = this.tumbler.u; this.nail.visible = !bathed; this.bits.chalk.mesh.visible = !g.in.chalk; tu.rods!.value = bathed || lump > .08 ? 1 : 0; tu.lump!.value = lump > .08 ? lump : 0; if (bathed) (tu.rod!.value as T.Matrix4).copy(NAIL_IN); else if (lump > .08) (tu.rod!.value as T.Matrix4).makeTranslation(-.35, -.66 - lump * .80, .2);
    this.second.mesh.matrix.setPosition(TRAP); this.second.step(dt); this.cloud += (this.trap.white - this.cloud) * (1 - Math.exp(-dt * .9)); this.second.u.milk!.value = this.cloud; if (g.breath > 0) this.cup = lying(g, ROOM - g.wet);
    /* the glass and what is in it */
    const at = this.at(), tm = this.tumbler; tm.mesh.matrix.copy(this.glassM); tm.part = Math.min(.98, g.wet * (this.tip > 1 ? Math.max(0, (2.1 - this.tip) / 1.1) : 1) / ROOM + (g.in.iron && g.wet ? .004 : 0)); tm.step(dt);
    if (this.right === 'nail' || this.right === 'chalk') { this.bits[this.right].mesh.matrix.copy(this.R.held('pinch', this.m)).multiply(new T.Matrix4().makeTranslation(0, -.004, 0)); }
    if (this.falls > 0) { this.falls += dt; const it = this.sinks, low = it === 'nail' ? .0668 : .0146, h = Math.max(low, .150 - 4.9 * this.falls ** 2 * (g.wet ? .7 : 1)), lean = it === 'nail' ? .32 * (1 - (h - low) / .083) : 0; this.bits[it].mesh.matrix.makeRotationZ(-lean).setPosition(at.clone().add(V(.011 * lean / .32, h, 0))); if (h <= low + .0001) { this.falls = 0; g.add(IS[it], DRY[IS[it]]); this.noise.clink(it === 'nail' ? .30 : .16, it === 'nail' ? 2300 : 1100); this.calm = 0; this.struck = .5; } }
    else if (g.in.iron && this.right !== 'nail') this.nail.matrix.copy(NAIL_AT).premultiply(this.glassM);
    if (this.right === 'pen') { const held = this.R.held('pinch', this.m).multiply(PEN_FIT); if (this.penning) { /* the fingers move the quill, the hand only goes along the line */ /* between the tips of thumb and forefinger, over the knuckle */ const grip = V(.0042, 0, .0035).applyMatrix4(this.R.held('pinch', new T.Matrix4())), z = this.nib.clone().sub(grip).normalize(), x = new T.Vector3().crossVectors(V().setFromMatrixColumn(held, 1), z).normalize(); this.penM.makeBasis(x, new T.Vector3().crossVectors(z, x), z).setPosition(this.nib);
      this.trace.visible = this.lifted < .5; this.trace.position.set(this.nib.x, this.spot(0, 0).y + .0004, this.nib.z); this.trace.rotation.y = Math.atan2(z.z, -z.x) + .30; this.trace.scale.set(.034, 1, .010); } else { this.penM.copy(held); this.trace.visible = false; } } else this.trace.visible = false;
    this.pen.matrix.copy(this.penM); this.pen.matrixWorldNeedsUpdate = true;
    for (const b of Object.values(this.bits)) b.mesh.matrixWorldNeedsUpdate = true;
    if (this.right === 'dropper') { const p = V().setFromMatrixPosition(this.R.held('pinch', this.m)); this.dropper.position.copy(p).y -= .074; this.dropper.quaternion.setFromAxisAngle(this.dir(0, 0, 1).normalize(), this.drip > 0 ? 2.6 * Math.min(1, this.drip * 3) : 0); if (this.drip > 0) this.dropper.position.copy(p).add(V(0, -.074, 0).applyQuaternion(this.dropper.quaternion)); } else this.dropper.quaternion.identity();
    this.f.balls.value.forEach((b, i) => { if (i < 6) b.copy(this.L.balls[i]!); else if (i < 12) b.copy(this.R.balls[i - 6]!); else b.set(0, 0, 0, 0); });
    const ball = (i: number, p: T.Vector3, r: number): void => { this.f.balls.value[i]!.set(p.x, p.y, p.z, r); };
    ball(12, at.clone().add(V(0, .035, 0)), .026); POURS.forEach((k, i) => ball(i < 4 ? 13 + i : 22, V(0, .04, 0).applyMatrix4(this.bottleM[k]), .034)); ball(23, TRAP.clone().add(V(0, .032, 0)), .026); ball(24, V(0, .010, 0).applyMatrix4(this.dose.matrix), .024); ball(25, V().setFromMatrixPosition(this.bits.chalk.mesh.matrix), this.bits.chalk.mesh.visible ? .010 : 0); ball(17, SLOPS.clone().add(V(0, .024, 0)), .050); ball(18, this.dropper.position.clone().add(V(0, .03, 0)), .016);
    ball(19, V(this.pivot.x, this.pivot.y - .222 + this.dip(1), this.pivot.z + .123), .036); ball(20, V(this.pivot.x, this.pivot.y - .222 + this.dip(-1), this.pivot.z - .123), .036); ball(21, V(this.pivot.x, TOP + .02, this.pivot.z), .030);
    this.f.time.value = this.time;
  }
  private sway = 0;
  private drop1(): void {
    if (this.glass.tint === 'unknown') { this.unknown(); return; }
    const at = this.top().add(V(0, .125, 0)); this.go((o) => this.aimPinch(at, o), .7, .05, () => { this.busy = true; this.drip = .001; });
  }
  private flowing(dt: number): void {
    const g = this.glass, k = this.pour, v = k ? this.phials[k] : null, w = this.water, u = w.u, runs = v ? Math.min(1.25, Math.pow(Math.max(0, v.over) / .0034, 1.5)) : 0; let into = false;
    this.running += (runs - this.running) * (1 - Math.exp(-dt * 16));
    if (v && k && runs > .02) {
      const way = V(0, 1, 0).transformDirection(this.bottleM[k]).setY(0).normalize(); u.a.value.copy(v.mouth); u.v0.value.copy(way.multiplyScalar(.10 + .09 * this.running)).add(V(0, -.05, 0)); u.wide.value = .0036 * Math.sqrt(Math.max(.12, this.running));
      (u.tint.value as T.Vector3).set(...(k === 'vitriol' ? [.42, .72, .95] : [1, 1, 1]) as [number, number, number]);
      if (!w.mesh.visible) { u.from.value = 0; u.to.value = .004; w.mesh.visible = true; } this.tail = 0; u.from.value = 0;
    } else if (w.mesh.visible) this.tail += dt;
    const at = this.at(), x = this.tumbler.u, high = this.tumbler.part > 0 ? Math.max(.0066, (x.level!.value as T.Vector4).w / 100) : .0066, look = g.look();
    if (w.mesh.visible) {
      const a = u.a.value, T0 = w.fall(a.y - at.y - high), hit = a.clone().addScaledVector(u.v0.value, T0); u.from.value = this.tail; u.to.value = Math.min(T0, u.to.value + dt); const down = u.to.value >= T0 - 1e-4 && Math.hypot(hit.x - at.x, hit.z - at.z) < .030;
      if (this.tail > T0) w.mesh.visible = false; else if (down) {
        into = true; const inv = this.tumbler.mesh.matrix.clone().invert(), p = hit.clone().applyMatrix4(inv).multiplyScalar(100), s = u.v0.value.clone().add(V(0, -9.81 * T0, 0)).negate().transformDirection(inv);
        (x.strike!.value as T.Vector2).set(p.x, p.z); (x.flow!.value as T.Vector4).set(p.x, high * 100, p.z, u.wide.value * 100 * .55); (x.falls!.value as T.Vector4).set(s.x, s.y, s.z, 0);
        if (k && g.takes(k) === 'yes') { g.add(k, 13 * dt * this.running); v!.part = Math.max(.24, v!.part - dt * this.running * .10); this.calm = 0; if (this.stage !== 'pour' && this.stage !== 'test') { this.stage = 'pour'; this.words.lay(null); this.words.choose([]); } }
        this.struck = Math.min(1, this.struck + dt * 6); this.noise.trickle(dt);
      }
    }
    if (!into) { this.struck *= Math.exp(-dt * 1.3); (x.flow!.value as T.Vector4).w = 0; this.calm += dt; }
    const ripe = x.ripple!.value as number; x.ripple!.value = ripe + ((into ? 1 : 0) - ripe) * (1 - Math.exp(-dt * (into ? 9 : 2.2)));
    const mud = Math.min(1, Math.pow(look.down / 5, .7)); this.fallen += (mud - this.fallen) * (1 - Math.exp(-dt * 1.6)); this.settled = into ? Math.max(0, this.settled - dt * .5) : Math.min(1, this.settled + dt * .075); if (look.down < .01) this.settled = Math.min(this.settled, .3);
    this.sunk += dt * (.34 * (1 - this.settled) + .02); x.sunk!.value = this.sunk; x.fresh!.value = this.struck; x.fallen!.value = this.fallen; x.settled!.value = this.settled; this.milky += (look.milk - this.milky) * (1 - Math.exp(-dt * 1.4)); x.milk!.value = this.milky; (x.sediment!.value as T.Vector3).copy(g.order.includes('ammonia') ? MUD.basic : MUD.hydroxide);
    const tk = x.takes!.value as T.Vector3; this.red += (look.crimson - this.red) * (1 - Math.exp(-dt * 1.8)); for (let i = 0; i < 3; i++) tk.setComponent(i, .004 + BLUE[i]! * look.blue + DEEP[i]! * look.deep * 1.6 + GREEN[i]! * look.green + CRIMSON[i]! * this.red);
    this.shine.mesh.position.copy(at).setY(TOP + .0006); this.shine.mesh.visible = this.stood === 'stone' && this.right !== 'glass' && g.wet > 8; this.shine.u.at.value.copy(at); this.shine.u.takes.value.copy(tk); this.shine.u.cloudy.value = this.fallen;
    const c = (this.nail.material as T.ShaderMaterial).uniforms.coat!.value as T.Vector4; c.set(.55, .20, .085, look.coat); (x.red!.value as T.Vector4).set(.60, .115, .035, look.coat);
    const fz = (this.fizz.material as T.ShaderMaterial).uniforms; this.fizz.visible = look.gas > .02 && g.wet > 5; x.fizz!.value = g.in.iron ? 0 : look.gas; fz.much!.value = look.gas * (g.in.iron ? .28 : 1); fz.rush!.value = g.in.iron ? 0 : g.in.chalk ? .45 : 1; fz.foot!.value = at; fz.high!.value = high; if (this.fizz.visible && Math.random() < dt * 9 * look.gas) this.noise.trickle(.02); if (!g.in.iron && look.gas > .1) x.ripple!.value = Math.max(x.ripple!.value as number, .5 * look.gas);
    if (this.drip > 0) { const was = this.drip; this.drip += dt; for (const s of [.45, .85, 1.25]) { const f0 = this.drip - s; if (f0 > 0 && f0 < .16) { this.bead.visible = true; this.bead.position.copy(this.top()).add(V(0, .055 - 4.9 * f0 * f0, 0)); } if (was < s + .16 && this.drip >= s + .16) { g.drops++; this.bead.visible = false; this.noise.trickle(1); this.struck = .6; this.calm = 0; } } if (this.drip > 1.7) { this.drip = 0; this.busy = false; } }
  }
  private red = 0; private milky = 0; private reckon: number | null = null;

  // ——— the answer: out of the table, one line at a time
  private answer(dt: number): void {
    const g = this.glass, w = this.words, p = g.pair, look = g.look(); this.lookFor -= dt;
    if (this.danger) { if (this.told !== 'danger') { this.told = 'danger'; w.lay(null); w.choose([['Понятно', () => { this.danger = false; this.told = null; }]]); } w.say(`${SAYS.danger} Где идёт газ, огня нет.`); return; }
    if (this.lookFor > 0) { w.say(this.lookLine); return; }
    if (this.clearing) { w.say(''); return; }
    if (!p) { const next = this.wants(), it = next && TAKE[next]; if (this.short()) { w.say(this.right === 'acid' ? 'Нужно 100 г кислоты.' : `Нужно 100 г кислоты, а налито ${Math.floor(g.wet)} г.`); return; } if (this.toScales()) { w.say(this.right ? 'Кислоты хватит. Поставьте склянку.' : 'Теперь поставьте стакан на весы.'); return; } w.say(!g.put ? this.pour ? 'Держите над стаканом, чтобы лить.' : it ? `Возьмите ${it}. Можно начать и с другого.` : 'Ваш стол. Возьмите любую склянку.' : this.right ? '' : it ? `Теперь ${it}. Или любое другое вещество.` : 'Теперь второе вещество. Любое.'); return; }
    /* the eye first: nothing is said while it pours, falls, bubbles */
    const ripe = g.slow ? g.in.iron ? g.done > .55 : g.done >= 1 : this.calm > 2.6;
    if (this.stage === 'pour') { w.say(''); if (this.calm > 1.4 && ripe && !this.right) this.open(); return; }
    if (this.stage === 'scale') { w.say(this.stood === 'pan' ? '' : 'Шипение стихло. Взвесьте стакан.'); if (this.stood === 'pan' && this.weighed > 3.6 && !this.right) this.lost(); return; }
    if (this.stage === 'catch') { w.say(this.leading ? 'Газа не видно. Смотрите на воду.' : this.right === 'glass' ? 'Наклоните над известковой водой: только газ, без жидкости.' : 'Какой газ? Он тяжелее воздуха и ещё лежит в стакане. Возьмите стакан.'); return; }
    if (this.stage === 'caught') { w.say(''); if (this.cloud > .62 && !this.right) this.question('Известковая вода помутнела. Какой это газ?', [['углекислый газ', null], ['водород', 'Водород легче воздуха, так его не перельёшь. И известковую воду он не мутит.'], ['кислород', 'В кислороде известковая вода останется прозрачной.']], () => this.record(), TRAP); return; }
    if (this.stage === 'test') { if (!g.drops) { w.say(SAYS.hidden); return; } const alkali = look.crimson > 0; w.say(alkali ? 'Малиновый: щёлочь ещё есть. Подлейте кислоты.' : this.saidHidden ? 'Был малиновый, стал бесцветный. Щёлочи больше нет.' : 'Бесцветный: щёлочи нет. Подлейте её и посмотрите.'); if (alkali) this.saidHidden = true; else if (this.saidHidden && this.calm > 2.2 && !this.right) this.ask(); }
  }
  private open(): void {
    const g = this.glass, p = g.pair!, w = this.words;
    if (p.answer === 'silent') { this.stage = 'answer'; w.say(SAYS.silent); w.choose([['Почему?', () => { w.say(p.why); w.choose([['Вылить и попробовать другое', () => this.spill()]]); }], ['Вылить и попробовать другое', () => this.spill()]]); return; }
    /* a pair without its two sources: said plainly, and the glass can be emptied */
    if (p.answer === 'unknown') { this.stage = 'answer'; w.say(SAYS.unknown); w.choose([['Вылить и попробовать другое', () => this.spill()]]); return; }
    if (p.answer === 'hidden') { this.stage = 'test'; return; }
    if (p.no === 3 && g.look().down > .01) { this.stage = 'answer'; w.say('Мутный осадок. А если аммиака больше?'); return; }
    if (p.no === 1 && g.look().blue > .02) { this.stage = 'answer'; w.say('Осадок есть, но раствор ещё голубой: меди в нём много. Долейте щёлочь.'); return; }
    this.ask();
  }
  private ask(): void {
    const p = this.glass.pair!; if (GASSY.includes(p.no)) { if (this.stood === 'pan') this.lost(); else this.stage = 'scale'; return; }
    const a = ASKED[p.no]!; this.question(a.q, a.all, () => this.record());
  }
  /** what the scales have shown: all that was put in, and less of it left */
  private lost(): void {
    this.question(`Куда делись ${exact(this.glass.gone)}?`, [['ушли газом', null], ['растворились', 'Что растворилось, то осталось в стакане, и весы его чувствуют.'], ['весы ошиблись', 'Весы те же, и гири те же. Легче стал стакан.']], () => { this.stage = 'catch'; });
  }
  private question(q: string, all: Asked['all'], then: () => void, at = this.at()): void {
    const w = this.words; this.stage = 'ask'; /* the eye is asked, so it is brought to the glass */ this.walk.heed(at.clone().add(V(-.01, .085, -.035)), .93, .43); this.stare = 12; w.say(q);
    w.choose(all.map(([text, no]) => [text, () => { if (no) { w.say(no); return; } w.choose([]); then(); }] as const));
  }
  /** first in the words of those days, then the equation of today, whose numbers are the viewer's; a caught gas has a second line */
  private record(): void {
    const p: Pair = this.glass.pair!, w = this.words, gas = GASSY.includes(p.no); this.stage = 'write'; w.say(p.why); const seed = 3 + this.leaves.length * 11 + p.no;
    if (this.sheet.part > 0 && this.leaves.length) { this.sheet.clear(); this.leaf.needsUpdate = true; }
    const done = (): void => { this.leaves.push({ no: p.no, picture: this.sheet.canvas.toDataURL('image/jpeg', .85) }); const id = Object.keys(SHEETS).find((s) => SHEETS[s]!.no === p.no); /* the notebook of the subject hears of it (board SCI-2) */ for (const x of gas ? [id, 'lime-water'] : [id]) if (x) dispatchEvent(new CustomEvent('chrono:trial', { detail: x })); this.rests = 1.9; this.free(() => undefined); };
    this.write([...lines(WORDS[p.no]!, 70, 130, 112, 41, seed), ...this.sketch(p.no)], OLD, () => { w.say('Так записали бы тогда. А сегодня? Поставьте числа.'); w.lay(equation(p.equation!, () => { w.lay(null); w.say(''); this.write(gas ? this.modern(p.equation!, seed, 905, 122, 54) : this.modern(p.equation!, seed), TODAY, () => { if (!gas) { done(); return; } w.say('А это сделала известковая вода.'); this.write(this.modern(CAUGHT, seed + 3, 1160, 110, 48), TODAY, () => { w.say(''); done(); }); }); })); });
  }
  /** the glass as it stood, drawn beside the words */
  private sketch(no: number): Stroke[] {
    const x = 640, y = 770, s = 300, out = [drawn([[.02, .92], [.12, .02], [.12, .02], [.50, 0], [.50, 0], [.62, .92]], x, y, s, 1.2), drawn([[.02, .92], [.32, .98], [.62, .92], [.32, .86], [.02, .92]], x, y, s), drawn([[.055, .58], [.32, .62], [.585, .58], [.32, .54], [.055, .58]], x, y, s, .8)];
    if (no === 1) { out.push(drawn([[.095, .26], [.2, .30], [.3, .25], [.42, .30], [.55, .26]], x, y, s)); for (let i = 0; i < 9; i++) out.push(drawn([[.13 + i * .042, .22 - .02 * (i % 3)], [.115 + i * .042, .05 + .02 * (i % 2)]], x, y, s, .7)); }
    if (no === 3) for (let i = 0; i < 7; i++) out.push(drawn([[.10 + .012 * i, .50 - i * .066], [.32, .515 - i * .066], [.55 - .012 * i, .50 - i * .066]], x, y, s, .7));
    if (GASSY.includes(no)) for (let i = 0; i < 14; i++) { const a = .12 + .40 * ((i * .618) % 1), b = .06 + .036 * i, q = .012 + .010 * ((i * .37) % 1); out.push(drawn([[a, b + q], [a - q, b], [a, b - q], [a + q, b], [a, b + q]], x, y, s, .7)); }
    if (no === 4 || no === 17) { out.push(drawn([[.20, .03], [.44, .80], [.44, .80], [.38, .83], [.52, .79]], x, y, s, 1.5)); for (let i = 0; i < 8; i++) { const a = .24 + .035 * i + .05 * (i % 2 ? 1 : -1), b = .12 + .055 * i; out.push(no === 17 ? drawn([[a, b + .02], [a - .015, b], [a, b - .02], [a + .015, b], [a, b + .02]], x, y, s, .7) : drawn([[a - .02 * (i % 2 ? 2 : 0), b], [a + .02, b + .012]], x, y, s, .8)); } }
    return out;
  }
  private modern(q: Equation, seed: number, y = 960, step = 165, size = 62): Stroke[] {
    const side = (all: Equation['left'] | Equation['right']): string => all.map((x) => `${x[1] > 1 ? x[1] : ''}${OF[x[0]].says}${(x as readonly unknown[])[2] ?? ''}`).join(' + ');
    return lines([`${side(q.left)} =`, `= ${side(q.right)}`], 70, y, step, size, seed + 5);
  }
  /** the line is whole: what is left of it for ions, and the exam's own problem out of this very glass */
  private known(): void {
    const g = this.glass, p = g.pair!, w = this.words, t = problem(g), gas = gasProblem(g); this.stage = 'known'; /* the leaf goes up in the picture, the words come under it */ this.walk.heed(this.spot(510, 1420), .97, .175); this.stare = 14; const again = ['Вылить и попробовать другое', () => this.spill()] as const;
    const more = (): void => w.choose([['Ионами', () => { const e = document.createElement('div'); e.className = 'lm-eq lm-done'; e.textContent = p.equation!.ion; w.lay(e); w.say('Остались те, кто и правда встретился.'); more(); }], ...(gas ? [['Задача по вашему стакану', () => { w.lay(null); w.say(gas.ask); w.choose([['Решение', () => { w.say(gas.told); w.choose([again]); }], again]); }] as const] : []), ...(t ? [['Задача по вашему стакану', () => { w.lay(null); w.say(t.ask); w.choose([['Что кончилось первым?', () => { w.say(`Первым кончился ${t.ends === 'vitriol' ? 'сульфат меди: раствор обесцветился' : 'гидроксид калия: раствор остался голубым'}.`); w.choose([['Решение', () => { w.say(t.told); w.choose([again]); }], again]); }], again]); }] as const] : []), again]);
    w.say('Ломоносов таких формул не знал. Он писал словами и старыми значками.'); more();
  }
  tags(on: (p: T.Vector3) => [number, number]): void {
    const g = this.glass, at = this.at(), near = this.walk.atTable();
    this.words.left(near && g.put > 0 && !['write', 'known', 'ion', 'catch', 'caught'].includes(this.stage) && this.stood === 'stone' && this.right !== 'glass' && this.tip === 0 ? on(at.clone().add(V(-.02, -.012, .0))) : null, '', g.order.map((k) => k === 'iron' ? 'гвоздь' : dry(k) ? `${STOCK[k].then}, ${grams(DRY[k])}` : `раствор ${OF[k].says}, ${grams(g.in[k]!)}`).join('<br>+ ') /* one under the other: short enough to stay off the coals */);
    const still = this.stood === 'pan' && this.weighed > 3.2; this.words.right(near && still ? on(g.gone > .05 ? this.at().add(V(0, .150, 0)) : this.pivot.clone().add(V(0, .05, 0))) : null, g.gone > .05 && GASSY.includes(g.pair?.no ?? 0) ? `было ${exact(g.put)}, стало` : 'в стакане', g.gone > .05 ? exact(g.mass) : grams(g.mass)); this.words.pot(null);
  }
  sums(): string[] {
    const p = this.glass.pair, t = problem(this.glass); return [
      'Стол наш. Вещества и цвета по источникам, набор и порядок придумали мы.', /* the numbers of the equation are his to find: nothing here gives them away before */ ...(p && p.why && this.stage === 'known' ? [p.why] : []), ...(t && this.stage === 'known' ? [t.told] : []),
      'Известковой воды в записях Ломоносова мы не нашли. В науке тех лет она была: ею Джозеф Блэк узнавал этот газ в 1750-х годах.',
      'В 1752 году на столе не было фенолфталеина, а формул не было ни у кого: буквенные знаки ввёл Берцелиус в 1813–1814 годах.', 'Это экранный опыт. Дома не повторять, в школе только с учителем.',
      'Растворы слабые, их доли выбрали мы: купорос 16 %, щёлочь 8,4 %, аммиак 3,4 %, кислота 7,3 %, известковая вода 0,16 %. Поташа 13,8 г, мела 10 г: и того и другого по одной десятой моля. Таблицу ещё не смотрел учитель химии.',
    ];
  }
}
