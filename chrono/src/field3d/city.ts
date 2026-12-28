/* field3d/city.ts — a town of 1812 one can walk in: its houses along the red lines of the plan's quarters, the trading rows with
   their arcades, lanterns on the named streets, smooth water in the river; what one bumps into, and what a touch tells.

   What is the plan's and what is ours is kept apart, and each card says which:
     · the quarters and the edges of them that face a street — the plan of 1830, read off the scan (tools/blocks_moscow.py);
     · the houses — a reconstruction: along every street-facing edge, lot by lot, by a fixed seed (the quarter's number, the edge's,
       the lot's): a stone town house of two or three storeys (plinth, quoins, bands between the storeys, window surrounds, a cornice,
       a hipped iron roof), a manor with a portico set back behind its court and its fence, a log house with its gable to the street
       and carved window frames, its gate and plank fence. Their share, height and look are not counted from a source. In Paris
       (the file's `style: 'paris'`) every lot is a stone house wall to wall with its neighbours, two to five storeys under a mansard,
       and stone walls stand for the fences — a reconstruction too;
     · the rows — where the plan hatches the trading rows, lines of two-storey arcades;
     · the water — today's river, its level smoothed (the relief's water is stepped at 30 m).
   Within 1.15 km of the old centre (or as far as the file says round its own middle) each house is drawn whole; farther out it is a plainer body with the same roof (the detail is a function of
   the house's place, not of the eye's, so the frame never depends on how one came to it). One mesh for the town (one draw call),
   one for the water. */
import * as THREE from 'three';
import type { Evidence } from '../types/chronoglobe';
import { shopBays, SHOP_SILL, type Roof } from './blaze';
import { AIR_GLSL } from './common';
import { SURFACE_GLSL } from './materials';
import { SURFACE_GLSL as PILOT_SURFACES } from './shared/surfaces';
import { lampPosts, stand } from './shared/lampposts';
import { cityVisits } from './cityVisit';
import { landmarkFoot } from './landmarks';
import type { Ground } from './ground';
import { dnieperGate, portal } from './capitals/smolensk';
import type { BlazeSeat, CityLayer, Masonry } from './plan1812';
import { EDGE, LIFT, riverOf } from './river';

export interface CityCard { kick: string; title: string; lines: { head: string; text: string }[]; evidence: Evidence; evidenceText: string }
type RGB = [number, number, number];
type XZ = { x: number; z: number };

/* the project's palette on the town: parchment and ochre limewash, white trim, iron roofs painted green, red-brown and grey;
   logs, plank roofs, the dark of glass */
const WALLS: RGB[] = [[0.93, 0.89, 0.8], [0.9, 0.79, 0.55], [0.87, 0.73, 0.63], [0.8, 0.82, 0.77], [0.92, 0.86, 0.68], [0.83, 0.68, 0.53], [0.95, 0.93, 0.88]];
const ROOFS: RGB[] = [[0.25, 0.39, 0.31], [0.46, 0.25, 0.19], [0.4, 0.42, 0.42], [0.29, 0.33, 0.36], [0.33, 0.45, 0.38]];
const TRIM: RGB = [0.95, 0.94, 0.9], PLINTH: RGB = [0.6, 0.57, 0.52], GLASS: RGB = [0.1, 0.12, 0.15], DOOR: RGB = [0.32, 0.23, 0.16];
const LOG: RGB = [0.47, 0.37, 0.27], LOG_OLD: RGB = [0.53, 0.47, 0.39], TES: RGB = [0.43, 0.39, 0.34], FENCE: RGB = [0.5, 0.42, 0.33];
const BRICK: RGB = [0.62, 0.34, 0.25], IRON: RGB = [0.14, 0.14, 0.15], DARK: RGB = [0.09, 0.08, 0.08];
/* Paris (CityLayer.style 'paris'): limestone and its plaster, slate and old tile, the shops' woodwork, stone walls between yards */
const P_WALLS: RGB[] = [[0.82, 0.77, 0.67], [0.86, 0.81, 0.71], [0.76, 0.71, 0.62], [0.81, 0.74, 0.62], [0.71, 0.67, 0.6]];
const P_ROOFS: RGB[] = [[0.35, 0.35, 0.355], [0.41, 0.405, 0.4], [0.3, 0.3, 0.31], [0.47, 0.33, 0.26], [0.42, 0.31, 0.25]];
const P_STONE: RGB = [0.74, 0.71, 0.65], P_SHOP: RGB = [0.3, 0.22, 0.16], P_SHUT: RGB = [0.66, 0.67, 0.62];
/* A wall drawn whole with its windows (BOARD L-43): one quad a side, the windows found in the shader and thinned out to an even tone where
   they grow smaller than a pixel. The kind says whose wall it is; the quad's colour carries the place on it (red along, green up, 0..1)
   and in blue what it is made of: windows in a row, rows, the colour of the wall (wallCode). */
const FRONT = 7, TOWN = 8, PARTY = 9, LOGS = 10, BACK = 11, WING = 12, WING_P = 13, YARD = 14;
/** windows in a row 1..8, rows 1..4, the wall's colour 0..7 of its palette */
const wallCode = (n: number, rows: number, wall: number): number => (Math.max(0, Math.min(8, n) - 1) + 8 * (Math.min(4, rows) - 1) + 32 * wall) / 255;
/** a Paris house keeps shutters at its windows (reconstruction): the shader and the near detail say so alike */
/* A-33: the Kremlin's colour in 1812, on the cards of its wall and towers */
const LIMED = { head: 'Цвет', text: 'Белёная: в 1680 г. указано «город Кремль выбелить известью»; в 1782—1783 гг. выбелены прясла от Спасской до Беклемишевской башни, Петровские бастионы и стены у реки, в 1805 г. чинены западные прясла (С. П. Бартенев, «Московский Кремль в старину и теперь», ч. 1, 1912, с. 57, 107—108, 112, 115). Кирпич, проступивший там, где побелка за тридцать лет сошла, — реконструкция.' };
const shuttered = (n: number, wall: number): boolean => (Math.min(8, n) + wall) % 2 === 0;
/** a fixed hash in [0, 1): the same house on every load */
const rnd = (a: number, b: number, c = 0): number => { const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return h - Math.floor(h); };

/** A city can have two million vertices. Pack per-attribute pages as each face
 * is generated, avoiding simultaneous full-size JS number and GPU arrays.
 * Writes are whole tuples, so a page ends between vertices. */
class Column<T extends Float32Array | Uint32Array | Uint8Array | Int8Array> {
  private readonly pages: T[] = [];
  private top: T;
  private used = 0;
  length = 0;
  constructor(private readonly type: new (n: number) => T) {
    this.top = new type(12288); // divisible by 1, 3 and 4
  }
  push(a: number, b?: number, c?: number, d?: number): void {
    if (this.used === this.top.length) {
      this.pages.push(this.top);
      this.top = new this.type(this.top.length);
      this.used = 0;
    }
    this.top[this.used++] = a;
    if (b !== undefined) this.top[this.used++] = b;
    if (c !== undefined) this.top[this.used++] = c;
    if (d !== undefined) this.top[this.used++] = d;
    this.length = this.pages.length * this.top.length + this.used;
  }
  packed(): T {
    const array = new this.type(this.length);
    let offset = 0;
    for (const page of this.pages) { array.set(page, offset); offset += page.length; }
    array.set(this.top.subarray(0, this.used), offset);
    return array;
  }
}

/** One indexed mesh: positions, normals (bytes), colours (bytes), the material's kind of surface (works.ts: 1 logs, 3 plaster,
    4 metal and glass, 5 brick). Faces are turned away from a given point (the body's middle), so they show from outside. */
class Geo {
  pos = new Column(Float32Array); nor = new Column(Int8Array); col = new Column(Uint8Array);
  kind = new Column(Uint8Array); idx = new Column(Uint32Array); burn = new Column(Float32Array);
  /** the house being drawn: the minute it catches fire (1e9: never), its floor, its height, wood (1) or stone (0) */
  ctx: [number, number, number, number] = [1e9, 0, 10, 0];
  private readonly e1 = new THREE.Vector3(); private readonly e2 = new THREE.Vector3(); private readonly n = new THREE.Vector3();
  face(p: THREE.Vector3[], rgb: RGB, k: number, away: THREE.Vector3 | null, out?: THREE.Vector3): void {
    this.e1.subVectors(p[1]!, p[0]!); this.e2.subVectors(p[2]!, p[0]!); this.n.crossVectors(this.e1, this.e2);
    if (this.n.lengthSq() < 1e-10 && p.length > 3) { this.e2.subVectors(p[3]!, p[0]!); this.n.crossVectors(this.e1, this.e2); }
    let flip = false;
    if (out) flip = this.n.dot(out) < 0;
    else if (away) { const c = p.reduce((s, q) => s.add(q), new THREE.Vector3()).multiplyScalar(1 / p.length); flip = this.n.dot(c.sub(away)) < 0; }
    if (flip) this.n.negate();
    this.n.normalize();
    const base = this.pos.length / 3;
    const c = this.ctx, nx = Math.round(this.n.x * 127), ny = Math.round(this.n.y * 127), nz = Math.round(this.n.z * 127), r = Math.round(rgb[0] * 255), gr = Math.round(rgb[1] * 255), bl = Math.round(rgb[2] * 255);
    for (const q of p) { this.pos.push(q.x, q.y, q.z); this.nor.push(nx, ny, nz); this.col.push(r, gr, bl); this.kind.push(k); this.burn.push(c[0], c[1], c[2], c[3]); }
    for (let i = 1; i < p.length - 1; i++) { if (flip) this.idx.push(base, base + i + 1, base + i); else this.idx.push(base, base + i, base + i + 1); }
  }
  /** The glass of one window of the house being drawn: its red carries one of sixteen turns to be lit in the evening (cityMaterial, turnOf), the
      same for the window drawn by the shader far off and for the one built near the eye. */
  glass(x: number, y: number): RGB {
    const f = (v: number): number => v - Math.floor(v), t = Math.floor(f(f(x * 0.37 + y * 0.71 + f(Math.fround(this.ctx[1]) * 7.31)) * 43.7) * 16);
    return [(15 + t) / 255, GLASS[1], GLASS[2]];
  }
  /** A wall with its windows, a quad given by its four corners — along the foot, back along the top: see wallCode. */
  wall(p: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3], k: number, code: number, out: THREE.Vector3): void {
    const base = this.pos.length / 3, c = this.ctx, b = Math.round(code * 255);
    this.n.crossVectors(this.e1.subVectors(p[1], p[0]), this.e2.subVectors(p[3], p[0])).normalize();
    const flip = this.n.dot(out) < 0;
    if (flip) this.n.negate();
    const nx = Math.round(this.n.x * 127), ny = Math.round(this.n.y * 127), nz = Math.round(this.n.z * 127);
    p.forEach((q, i) => { this.pos.push(q.x, q.y, q.z); this.nor.push(nx, ny, nz); this.col.push(i === 1 || i === 2 ? 255 : 0, i > 1 ? 255 : 0, b); this.kind.push(k); this.burn.push(c[0], c[1], c[2], c[3]); });
    for (const [i, j] of [[1, 2], [2, 3]] as const) { if (flip) this.idx.push(base, base + j, base + i); else this.idx.push(base, base + i, base + j); }
  }
  get tris(): number { return this.idx.length / 3; }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos.packed(), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(this.nor.packed(), 3, true));
    g.setAttribute('color', new THREE.BufferAttribute(this.col.packed(), 3, true));
    g.setAttribute('aKind', new THREE.BufferAttribute(this.kind.packed(), 1, false));
    g.setAttribute('aBurn', new THREE.BufferAttribute(this.burn.packed(), 4));
    const indices = this.idx.packed();
    g.setIndex(new THREE.BufferAttribute(this.pos.length / 3 > 65535 ? indices : new Uint16Array(indices), 1));
    g.computeBoundingSphere();
    return g;
  }
}

/** A house's own frame: `a` along the street, `b` into the quarter, `h` up from its floor. */
class Frame {
  constructor(readonly ox: number, readonly oz: number, readonly ux: number, readonly uz: number, readonly nx: number, readonly nz: number, readonly y0: number) {}
  P(a: number, b: number, h: number): THREE.Vector3 { return new THREE.Vector3(this.ox + this.ux * a + this.nx * b, this.y0 + h, this.oz + this.uz * a + this.nz * b); }
  dir(a: number, b: number): THREE.Vector3 { return new THREE.Vector3(this.ux * a + this.nx * b, 0, this.uz * a + this.nz * b); }
  shift(a: number, b: number): Frame { return new Frame(this.ox + this.ux * a + this.nx * b, this.oz + this.uz * a + this.nz * b, this.ux, this.uz, this.nx, this.nz, this.y0); }
}

/* ───────── what one bumps into and what a touch finds ───────── */
interface Solid { x0: number; x1: number; z0: number; z1: number; poly: number[] | null; cx: number; cz: number; r: number; top: number; card: number; pad: number }
/** a lot along a red line, kept for its yard: the yards are laid after all the houses, so a yard never takes a house's place */
interface YardLot { A: XZ; ux: number; uz: number; nx: number; nz: number; t0: number; t1: number; D: number; kind: 'stone' | 'manor' | 'wood' | 'shop'; kg: boolean; bi: number; k: number; lot: number; near: boolean; contains: (x: number, z: number) => boolean; poly?: XZ[] }
const CELL = 24;
/* Paris: the band along the plan's frame where the houses thin into gardens (City.fringe), metres */
export const FRINGE = 420;
/* the same for the Russian towns, whose sheets cut them too (Moscow, Petersburg): narrower, so that no house of Smolensk, which stands
   whole on its sheet, is touched */
const FRINGE_RU = 200;
/* the near detail: tiles of 120 m, shown within 150 m of the eye */
const TILE = 120, NEAR = 150;
/** the blocks of a ring of the streets around built together, the lots whose yards are built together, and the milliseconds of a
 *  frame they may take (City.extend) */
const SLICE = 2, LOTS = 12, BUDGET_MS = 6;

/** the river's share a building may stand at: some eight metres from the water's edge */
const DRY = 0.38;

export class City {
  readonly group = new THREE.Group();
  /** what the card «Вид и слои» says of the town */
  readonly note: string;
  // On a compact device the first district is interactive before the
  // surrounding streets are filled. Block indices (the seeds) never change.
  private readonly rings: number[][] = [];
  private district: Set<number> | null = null;
  private firstDistrict = true;
  /* a ring of the streets around is built a few blocks a frame (SLICE at a time, for BUDGET_MS of the frame), its blocks laid into
     one geometry: a whole ring of 80 blocks in one frame stopped the walk for some 150 ms while the town filled in (D-46); the ring
     is still one mesh, one draw call */
  private ringGeo: Geo | null = null;
  private ringLeft: number[] = [];
  private ringAll: number[] = [];
  /** where the ring stands: −1 its quarters, 0 its lots' yards (from ringLot), 1 its courts, 2 its yard mask, 3 done */
  private ringStep = 3;
  private ringLot = 0;
  private quarterCards: Record<string, number> | undefined;
  private yardCards: Record<string, number> | undefined;
  private courtCard: number | undefined;
  /** `budget`: the milliseconds this call may take (BUDGET_MS when not given, never more) */
  extend(budget = BUDGET_MS): THREE.Mesh | undefined {
    budget = Math.min(budget, BUDGET_MS);
    if (!this.ringGeo) {
      const ring = this.rings.shift();
      if (!ring) return;
      this.ringGeo = new Geo();
      /* the ring's blocks in the order a whole ring was built in (the blocks' order), its quarters first and its yards after them,
         as before: the same houses stand, only over more frames */
      this.ringAll = [...ring].sort((a, b) => a - b);
      this.ringLeft = [...this.ringAll];
      this.ringStep = -1;
      this.ringLot = 0;
      this.yardLots.length = 0;
      this.gardens.length = 0;
    }
    /* a few blocks' quarters at a time, until this frame's few milliseconds are spent */
    const geo = this.ringGeo, t0 = performance.now();
    if (this.ringStep === -1) {
      do {
        this.district = new Set(this.ringLeft.splice(0, SLICE));
        this.buildQuarters(geo, { x: 0, z: 0 });
      } while (this.ringLeft.length && performance.now() - t0 < budget);
      if (this.ringLeft.length) return;
      this.ringStep = 0;
      if (performance.now() - t0 >= budget) return;
    }
    /* then the ring's yards, share by share in the order of a whole ring: its lots a few at a time, the courts of its quarters, the
       deep middles of its quarters in the yard mask */
    if (this.ringStep < 3) {
      do {
        if (this.ringStep === 0) {
          const k = this.ringLot;
          this.district = new Set(this.ringAll);
          this.buildYards(geo, { lots: [k, k + LOTS] });
          if ((this.ringLot = k + LOTS) >= this.yardLots.length) { this.ringStep = 1; this.ringLeft = [...this.ringAll]; }
        } else {
          this.district = new Set(this.ringLeft.splice(0, SLICE));
          this.buildYards(geo, this.ringStep === 1 ? { courts: true } : { mask: true });
          if (!this.ringLeft.length) { this.ringStep++; this.ringLeft = [...this.ringAll]; }
        }
      } while (this.ringStep < 3 && performance.now() - t0 < budget);
      if (this.ringStep < 3) return;
    }
    this.ringGeo = null;
    this.stats.tris += geo.tris;
    if (!geo.pos.length) return;
    const mesh = new THREE.Mesh(geo.build(), this.material);
    this.owned.push(mesh.geometry);
    this.group.add(mesh);
    return mesh;
  }
  readonly stats = { houses: 0, stone: 0, manors: 0, wooden: 0, rows: 0, lanterns: 0, tris: 0, yards: 0, gardens: 0, quays: 0 };
  /** the yards behind the houses, on the paving's rectangle, one RGBA texel ≈ 2–5 m: r a trodden yard, g a kitchen garden's beds,
   *  b an orchard (trees stand there, field3d/trees.ts), a the lot's direction along its street (0..π), for the beds' rows */
  yardMask: { data: Uint8Array; n: number; rect: [number, number, number, number] } | null = null;
  private readonly yardLots: YardLot[] = [];
  /** Paris's lots left open near the edge of the plan's sheet (City.fringe): gardens and kitchen gardens, painted with the yards */
  private readonly gardens: { A: XZ; ux: number; uz: number; nx: number; nz: number; t0: number; t1: number; beds: boolean }[] = [];
  /** where the manors stand (the court's middle and the way into it): for a look at one up close */
  readonly manors: { x: number; z: number; ux: number; uz: number; nx: number; nz: number }[] = [];
  /** the stone houses' chimneys: where the street's smoke rises (field3d/life.ts), and the minute the house burns */
  readonly chimneys: { x: number; z: number; y: number; burn: number }[] = [];
  /** the roofs that burn, each by its own minute (field3d/blaze.ts): the houses a seat of the records' fire reaches, and the plan's
   *  own building the seat stands in (the trading rows), which burns through the record's hours */
  readonly roofs: Roof[] = [];
  private readonly solids: Solid[] = [];
  /** the ground a landmark keeps to itself beyond its walls (a colonnade, its pavilions): no fence of a lot runs across it */
  private readonly clear: number[][] = [];
  private readonly grid = new Map<number, number[]>();
  private readonly cards: CityCard[] = [];
  private readonly owned: { dispose(): void }[] = [];

  /** the near detail (window frames and reveals, sills, drainpipes, quoins, rustication, shutters, yards' wells, woodpiles and
   *  carts, the shops' awnings): drawn per 120 m tile, only the tiles within 150 m of the eye (one draw call each) */
  private readonly jobs = new Map<number, { x0: number; z0: number; list: ((geo: Geo) => void)[]; mesh?: THREE.Mesh }>();
  private readonly detailEyes: XZ[] = [];
  private job(x: number, z: number, f: (geo: Geo) => void): void {
    const i = Math.floor(x / TILE), j = Math.floor(z / TILE), key = i * 100003 + j;
    let t = this.jobs.get(key);
    if (!t) { t = { x0: i * TILE, z0: j * TILE, list: [] }; this.jobs.set(key, t); }
    t.list.push(f);
  }
  /** The eye's place: the near tiles are built (once, kept) and shown, the others hidden — the frame is a function of the eye. */
  near3d(eye: THREE.Vector3, ahead?: readonly { x: number; y: number; z: number }[]): void {
    /* near the eye — and, in a film, near where the eye will stand in this shot and the next (Director.eyesAhead), so the detail
       is there before the shot and no house sharpens while it runs; a function of the film's minute, the same on a rewind */
    const eyes = this.detailEyes;
    eyes.length = 0;
    if (eye.y - this.g.heightAt(eye.x, eye.z) < 260) eyes.push(eye);
    if (ahead) for (const e of ahead) if (e.y - this.g.heightAt(e.x, e.z) < 260) eyes.push(e);
    for (const t of this.jobs.values()) {
      let want = false;
      for (let i = 0; i < eyes.length; i++) {
        const e = eyes[i]!;
        const dx = Math.max(t.x0 - e.x, 0, e.x - (t.x0 + TILE)), dz = Math.max(t.z0 - e.z, 0, e.z - (t.z0 + TILE));
        if (dx < NEAR && dz < NEAR && Math.hypot(dx, dz) < NEAR) { want = true; break; }
      }
      if (want && !t.mesh) {
        const geo = new Geo();
        for (const f of t.list) f(geo);
        if (!geo.pos.length) continue;
        t.list.length = 0;
        t.mesh = new THREE.Mesh(geo.build(), this.material);
        this.group.add(t.mesh); this.owned.push(t.mesh.geometry);
      }
      if (t.mesh) t.mesh.visible = want;
    }
  }
  /** The middle of a named street where houses stand on both hands: an eye on its axis and the way along it. */
  streetEye(id: string): { x: number; z: number; bearing: number } | null {
    const s = this.c.streets.find((q) => q.id === id);
    if (!s) return null;
    let best: { x: number; z: number; bearing: number } | null = null, top = -1;
    for (let k = 0; k < s.line.length - 1; k++) {
      const a = s.line[k]!, b = s.line[k + 1]!, L = Math.hypot(b.x - a.x, b.z - a.z), ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
      for (let t = 4; t < L - 4; t += 6) {
        const x = a.x + ux * t, z = a.z + uz * t;
        if (this.solidAt(x, z)) continue;
        /* how close the houses stand on either hand, and how long the free way ahead is */
        let sides = 0;
        for (const sg of [-1, 1]) for (let d = 2; d <= s.width / 2 + 9; d += 1.5) if (this.solidAt(x - uz * d * sg, z + ux * d * sg)) { sides += 1 + (s.width / 2 + 9 - d) * 0.05; break; }
        let run = 0;
        for (let d = 2; d < 120; d += 3) { if (this.solidAt(x + ux * d, z + uz * d)) break; run = d; }
        const score = sides * 10 + run * 0.1;
        if (score > top) { top = score; best = { x, z, bearing: (Math.atan2(ux, -uz) * 180) / Math.PI }; }
      }
    }
    return best;
  }
  /** a house, a church, a wall or a tower stands at a point */
  solidAt(x: number, z: number): boolean {
    for (const id of this.near(x, z)) {
      const q = this.solids[id]!;
      if (q.pad < 0) continue;
      if (q.poly ? insideArr(x, z, q.poly) : q.r > 0 && Math.hypot(x - q.cx, z - q.cz) < q.r) return true;
    }
    return false;
  }
  /** the town's own material: the works' light and surfaces, and the fire by the minute (uMinute) */
  readonly material: THREE.ShaderMaterial;
  private readonly seats: readonly BlazeSeat[];
  constructor(private readonly g: Ground, private readonly c: CityLayer, private readonly masonry: Masonry | null, _material: THREE.Material, waterShared: Record<string, THREE.IUniform>, seats: readonly BlazeSeat[] = [], compact = false, focus?: XZ) {
    const geo = new Geo();
    const visit = cityVisits.get(g.m);
    if (visit) {
      focus = visit.focus ?? focus;
      this.masonry = visit.masonry ?? masonry;
      visit.manors = this.manors;
    }
    this.seats = seats;
    const material = (this.material = cityMaterial(waterShared));
    const centre = c.heart ?? (c.paving ? { x: (c.paving.rect[0] + c.paving.rect[2]) / 2, z: (c.paving.rect[1] + c.paving.rect[3]) / 2 } : { x: 0, z: 0 });
    if (compact && focus && c.blocks.length > 150 && !c.lanes?.length) {
      const order = c.blocks.map((b, i) => ({
        i, d: Math.min(...b.p.map(p => Math.hypot(p.x - focus.x, p.z - focus.z))),
      })).sort((a, b) => a.d - b.d);
      this.district = new Set(order.filter(b => b.d < (this.paris ? 560 : 850)).map(b => b.i));
      const more = order.filter(b => !this.district!.has(b.i)).map(b => b.i);
      for (let k = 0; k < more.length; k += 80) this.rings.push(more.slice(k, k + 80));
    }
    this.collideMasonry(geo);
    this.buildRows(geo);
    this.buildQuays(geo);
    this.buildQuarters(geo, centre);
    this.buildYards(geo);
    this.buildLanterns(geo);
    this.firstDistrict = false;
    this.stats.tris = geo.tris;
    const bg = geo.build(), mesh = new THREE.Mesh(bg, material);
    this.owned.push(material);
    this.group.add(mesh);
    this.owned.push(bg);
    /* Keep all mapped samples. On small devices draw the interpolated river on its native
       grid, rather than tessellating each of its cells into twenty-five squares. */
    const water = buildWater(g, waterShared, compact ? 1 : 5);
    if (water) { this.group.add(water); this.owned.push(water.geometry, water.material as THREE.Material); }
    const st = this.stats;
    this.note = this.district
      ? `План ${c.planDate} г. · ${c.blocks.length} кварталов. Улицы и границы кварталов считаны с плана. Дома и дворы реконструированы. Ближние кварталы появляются первыми.`
      : this.paris
      ? `Город на земле. Кварталы — по плану ${c.planDate} г. (${c.blocks.length} кварталов прочитаны со скана; чего на плане ещё нет, он не показывает). `
        + `Дома вдоль улиц плана — реконструкция: ${st.houses.toLocaleString('ru-RU')} каменных домов в два–пять этажей стена к стене; их число, этажность и облик — допущение. `
        + `Дворы — реконструкция (${st.yards.toLocaleString('ru-RU')} построек): дворовые корпуса, службы и каменные стены участков, сады в глубине кварталов; план показывает квартал, но не двор. К краю листа плана дома редеют и ниже: ${st.gardens.toLocaleString('ru-RU')} участков — сады и огороды за каменными стенами, дальше поля (реконструкция: какие участки стояли открытыми, источники пакета не говорят; лист 1705 г. за своей рамкой ничего не показывает). ${c.paving?.note ?? ''} Вода — сегодняшняя река, уровень сглажен. `
        + 'Сквозь дома и стены не пройти; касание дома или улицы открывает карточку: что это, откуда известно, метка достоверности.'
      : `Город на земле. Кварталы — по плану ${c.planDate} г. (${c.blocks.length} кварталов прочитаны со скана; где квартал 1812 г. был иным, план этого не говорит). `
      + `Дома вдоль красных линий кварталов — реконструкция: ${st.houses.toLocaleString('ru-RU')} домов (каменных ${st.stone.toLocaleString('ru-RU')}, усадеб с портиком ${st.manors}, деревянных ${st.wooden.toLocaleString('ru-RU')}), их число, тип, этажность и облик — допущение; доля каменных условная. `
      + `Дворы — реконструкция (${st.yards.toLocaleString('ru-RU')} построек): флигели, службы, сараи и заборы участков, огороды и сады; план показывает квартал, но не двор. Торговые ряды — где план их штрихует (${st.rows} рядов); фонари на названных улицах (${st.lanterns}) — реконструкция. ${c.paving?.note ?? ''} Вода — сегодняшняя река, уровень сглажен. `
      + (st.gardens ? `К краю листа плана дома редеют: ${st.gardens.toLocaleString('ru-RU')} участков — сады и огороды за заборами, дальше выгон и поля (реконструкция: какие участки стояли открытыми, источники пакета не говорят). ` : '')
      + 'Сквозь дома и стены не пройти; касание дома, улицы или площади открывает карточку: что это, откуда известно, метка достоверности.';
  }
  /** Paris: its own houses and walls (CityLayer.style) */
  private get paris(): boolean { return this.c.style === 'paris'; }
  /** the band along the plan's frame where the town melts into the fields (metres; 0 where the plan is not cut by its frame) */
  get fringeMetres(): number { return !this.c.paving ? 0 : this.paris ? FRINGE : FRINGE_RU; }
  /** How far into the plan's sheet a point lies, 0 at the sheet's edge to 1 from `fringeMetres` in. The plan of Paris of 1705 stops
   *  at its frame, and a town drawn to the frame ends in a ruled line (seen from Montmartre): near the frame its houses thin out
   *  into gardens and kitchen gardens — the marais of the faubourgs — and the fields beyond. Reconstruction: which lots stood
   *  open, and where, no source of the package says; the thinning is ours, by a fixed seed of the place. */
  private fringe(x: number, z: number): number {
    const r = this.c.paving?.rect;
    if (!r) return 1;
    const d = Math.min(x - r[0], r[2] - x, z - r[1], r[3] - z);
    const t = Math.min(1, Math.max(0, (d - 30) / (this.fringeMetres - 30)));
    return t * t * (3 - 2 * t);
  }
  /** a wall's and a roof's colour by a seed: the town's own palette */
  private wallC(r: number): RGB { return this.paris ? P_WALLS[Math.floor(r * 5.3) % P_WALLS.length]! : WALLS[Math.floor(r * 7.3) % WALLS.length]!; }
  private roofC(r: number): RGB { return this.paris ? P_ROOFS[Math.floor(r * 9.1) % P_ROOFS.length]! : ROOFS[Math.floor(r * 9.1) % ROOFS.length]!; }

  /* ───────── the plan's buildings: only their footprints, for walking and for the cards (works.ts draws them) ───────── */
  private collideMasonry(geo: Geo): void {
    const m = this.masonry;
    if (!m) return;
    const g = this.g, gates = m.towers.filter((t) => t.gate), passage = dnieperGate(m);
    /* the building a record of the fire names (its seat stands in the middle of it): it burns through the record's hours */
    for (const b of m.buildings) for (const seat of this.seats) {
      if ((b.kind !== 'rows' && b.kind !== 'hall') || Math.hypot(b.x - seat.x, b.z - seat.z) > 12) continue;
      const p = b.poly?.length === 4 ? b.poly : null, c = Math.cos(b.yaw), sn = Math.sin(b.yaw);
      const e = p ? { x: p[1]!.x - p[0]!.x, z: p[1]!.z - p[0]!.z } : { x: c * b.l, z: sn * b.l }, w = Math.hypot(e.x, e.z), d = p ? Math.hypot(p[2]!.x - p[1]!.x, p[2]!.z - p[1]!.z) : b.w;
      /* B-37: a town of rows burns line by line, each on its own roof: no flame stands over a lane or a passage */
      const town = b.arcade && p ? rowLines(p, b.h) : null;
      if (town) {
        for (const r of town.lines) {
          const cx = r.ox + r.ux * r.len / 2 + r.nx * ROW_DEPTH / 2, cz = r.oz + r.uz * r.len / 2 + r.nz * ROW_DEPTH / 2;
          const quad: XZ[] = [{ x: r.ox, z: r.oz }, { x: r.ox + r.ux * r.len, z: r.oz + r.uz * r.len },
            { x: r.ox + r.ux * r.len + r.nx * ROW_DEPTH, z: r.oz + r.uz * r.len + r.nz * ROW_DEPTH }, { x: r.ox + r.nx * ROW_DEPTH, z: r.oz + r.nz * ROW_DEPTH }];
          this.roofs.push({ x: cx, z: cz, y: this.floor(cx, cz, Math.max(r.len, ROW_DEPTH) / 2), top: town.H + 0.6, rise: ROW_DEPTH * 0.18, ux: r.ux, uz: r.uz,
            w: r.len * 0.92, d: ROW_DEPTH * 0.92, wood: false, burn: seat.from, seat, long: true, shops: true, quad });
        }
        continue;
      }
      // The narrow arcade along the Kremlin is a single block. Its windows
      // follow the longer edge and its floor is levelled exactly as in rowsOn.
      if (b.arcade && p) {
        const quad = w >= d ? p : [p[1]!, p[2]!, p[3]!, p[0]!];
        const [a, b1, , d1] = quad;
        const x = (b1!.x + d1!.x) / 2, z = (b1!.z + d1!.z) / 2;
        const length = Math.max(w, d), depth = Math.min(w, d);
        this.roofs.push({ x, z, y: this.floor(x, z, length / 2), top: Math.max(7, b.h) + .6,
          ux: (b1!.x - a!.x) / length, uz: (b1!.z - a!.z) / length, w: length*.92, d: depth*.92,
          wood: false, burn: seat.from, seat, long: true, shops: true, rise: depth*.18, quad });
        continue;
      }
      this.roofs.push({ x: b.x, z: b.z, y: g.heightAt(b.x, b.z), top: b.h + 0.6, rise: p && !(b.arcade && Math.min(w, d) > 30) ? b.h * 0.22 : 0, ux: e.x / w, uz: e.z / w, w: w * 0.92, d: d * 0.92, wood: false, burn: seat.from, seat, long: true, ...(p ? { quad: p } : {}) });
    }
    for (const w of m.walls) {
      const card = this.card({ kick: 'Стена по плану', title: w.name, lines: [{ head: 'Что это', text: `Крепостная стена: высота ${w.height} м, толщина ${w.thickness} м.` }, ...(w.id === 'kremlin' ? [LIMED] : []), { head: 'Откуда', text: 'След стены — по плану; высота и толщина — по файлу плана, где назван их источник.' }], evidence: 'documented', evidenceText: 'след стены — по плану; высота и толщина — по файлу плана, там же сказано, откуда они' });
      for (let k = 0; k < w.pts.length - 1; k++) {
        const a = w.pts[k]!, b = w.pts[k + 1]!, L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(1, Math.ceil(L / 8));
        for (let i = 0; i < n; i++) {
          const p0 = { x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }, p1 = { x: a.x + ((b.x - a.x) * (i + 1)) / n, z: a.z + ((b.z - a.z) * (i + 1)) / n };
          const mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2;
          /* the gates pass: no wall within 11 m of a gate tower */
          if (gates.some((t) => Math.hypot(t.x - mx, t.z - mz) < 11)) continue;
          this.add(thick(p0, p1, w.thickness / 2), mx, mz, 0, g.heightAt(mx, mz) + w.height + 1.6, card);
        }
      }
    }
    const ev = (e?: Evidence): Evidence => e ?? 'reconstruction';
    for (const t of m.towers) {
      const card = this.card({ kick: 'Башня по плану', title: t.name, lines: [
        { head: 'Где', text: t.placed ?? 'на трассе стены по плану' },
        { head: 'Облик', text: 'Высота, шатёр и форма — реконструкция: чисел в сверенных источниках пакета нет.' },
        ...(t === passage ? [{ head: 'Проезд', text: 'Ширина и высота арки, форма свода и вид кладки изнутри — допущение.' }] : []),
        ...(this.onKremlin(t.x, t.z) ? [LIMED] : []),
        ...(t.sources?.length ? [{ head: 'Источник', text: t.sources.join('; ') }] : [])], evidence: ev(t.evidence), evidenceText: 'место на плане' });
      const top = g.heightAt(t.x, t.z) + t.height + (t.tent ?? 8);
      if (t === passage) {
        // The tower and the wall meet at the jambs. Keep the card reachable in the passage.
        const { radius, half, front } = portal;
        for (const side of [-1, 1]) {
          const x = t.x + side * (half + radius) / 2;
          this.add(thick({ x, z: t.z - front }, { x, z: t.z + half }, (half - radius) / 2), x, t.z, 0, top, card);
        }
        this.addPickOnly(t.x, t.z, front * 1.3, top, card);
        continue;
      }
      if (t.gate) {
        /* the gate's passage: an arch on the two faces the road goes through (the tower's sides are square to north) */
        const w = this.nearestWall(t.x, t.z);
        const half = 8.5;
        const along = Math.abs(w.ux) > Math.abs(w.uz) ? { x: 0, z: 1 } : { x: 1, z: 0 };
        const y0 = g.heightAt(t.x, t.z);
        for (const s of [-1, 1]) {
          const f = new Frame(t.x + along.x * s * (half + 0.05), t.z + along.z * s * (half + 0.05), along.z, -along.x, -along.x * s, -along.z * s, y0);
          arch(geo, f, 0, 4.6, 6.6, DARK, -0.02);
        }
        /* a gate is touched for its card, not bumped into: one walks through it */
        this.addPickOnly(t.x, t.z, half * 1.3, top, card);
        continue;
      }
      this.add(null, t.x, t.z, t.shape === 'round' ? 6.6 : 7.4, top, card);
    }
    const KIND: Record<string, string> = { cathedral: 'Собор', belltower: 'Колокольня', hall: 'Здание', tentchurch: 'Собор', rows: 'Торговые ряды', bridge: 'Мост', rotunda: 'Постройка', spire: 'Башня со шпилем', domed: 'Церковь' };
    for (const b of m.buildings) {
      /* a bridge of the plan (B-38): its deck is a card to touch, not a wall (works.ts draws it) */
      if (b.kind === 'bridge') {
        if (!b.to) continue;
        const L = Math.hypot(b.to.x - b.x, b.to.z - b.z) || 1, ux = (b.to.x - b.x) / L, uz = (b.to.z - b.z) / L, hw = b.w / 2;
        const lines = [{ head: 'Что это', text: b.h > 0 ? 'Каменный мост через реку.' : 'Мост через реку с дощатым настилом.' }, { head: 'Где', text: b.placed ?? 'по знаку плана' }];
        if (b.note) lines.push({ head: 'Достоверность', text: b.note });
        if (b.sources?.length) lines.push({ head: 'Источник', text: b.sources.map((s) => this.cite(s)).join('; ') });
        const card = this.card({ kick: 'По плану и источнику', title: b.name, lines, evidence: ev(b.evidence), evidenceText: 'место и имя' });
        const P = [b.x - uz * hw, b.z + ux * hw, b.to.x - uz * hw, b.to.z + ux * hw, b.to.x + uz * hw, b.to.z - ux * hw, b.x + uz * hw, b.z - ux * hw];
        this.add(P, (b.x + b.to.x) / 2, (b.z + b.to.z) / 2, 0, this.g.heightAt((b.x + b.to.x) / 2, (b.z + b.to.z) / 2) + 12, card, -1);
        continue;
      }
      const lines = [{ head: 'Что это', text: b.what ?? `${KIND[b.kind] ?? 'Постройка'} по плану` }, { head: 'Где', text: b.placed ?? 'по знаку плана' }];
      if (b.story) lines.push({ head: 'История', text: b.story });
      if (b.note) lines.push({ head: 'Достоверность', text: b.note });
      else if (b.arcade && b.poly?.length === 4) lines.push({ head: 'Облик', text: 'Очертание — по листу плана. Линии двухэтажных лавок с аркадой, проходы между ними и высота — реконструкция: план не рисует, что внутри рядов.' });
      else if (b.poly && b.poly.length >= 3) lines.push({ head: 'Облик', text: `Контур — по листу плана. Корпуса, окна по этажам, кровля и высота — реконструкция: фасадов и чисел в сверенных источниках пакета нет.` });
      else lines.push({ head: 'Облик', text: 'Высота, кровля и детали — реконструкция: чисел в сверенных источниках пакета нет.' });
      if (b.sources?.length) lines.push({ head: 'Источник', text: b.sources.map((s) => this.cite(s)).join('; ') });
      const card = this.card({ kick: 'По плану и источнику', title: b.name, lines, evidence: ev(b.evidence), evidenceText: 'место и имя' });
      const top = this.g.heightAt(b.x, b.z) + b.h * 1.6 + 12;
      const town = !!b.arcade && b.poly?.length === 4 && this.rowsOn(geo, b.poly, b.h, card);
      const foot = landmarkFoot(b);
      if (town) { /* the rows' lines stand each in its own footprint, and one walks down the lanes between them */ }
      else if (foot) for (const q of foot) { const P: number[] = []; for (const p of q) P.push(p.x, p.z); this.add(P, b.x, b.z, 0, top, card); this.clear.push(P); }
      else if (b.poly && b.poly.length >= 3) { const P: number[] = []; for (const q of b.poly) P.push(q.x, q.z); this.add(P, b.x, b.z, 0, top, card); }
      else if (b.kind === 'belltower' || b.kind === 'rotunda' || b.kind === 'tentchurch') this.add(null, b.x, b.z, b.w / 2 + (b.kind === 'tentchurch' ? 2 : 0.5), top + (b.kind === 'belltower' ? b.h : 0), card);
      else {
        const cy = Math.cos(b.yaw), sy = Math.sin(b.yaw), P: number[] = [];
        for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) P.push(b.x + cy * (a * b.l / 2) - sy * (d * b.w / 2), b.z + sy * (a * b.l / 2) + cy * (d * b.w / 2));
        this.add(P, b.x, b.z, 0, top, card);
      }
    }
    /* a castle in its moat (works.ts draws it): no house on its moat or its bastion, and one does not walk into the moat */
    for (const c of m.castles ?? []) {
      const lines = [{ head: 'Где', text: c.placed ?? 'по плану' }];
      if (c.note) lines.push({ head: 'Достоверность', text: c.note });
      if (c.sources?.length) lines.push({ head: 'Источник', text: c.sources.map((s) => this.cite(s)).join('; ') });
      const card = this.card({ kick: 'По плану и источнику', title: c.name, lines, evidence: ev(c.evidence), evidenceText: 'место, башни, дворы и ров — по плану и тексту; высота — реконструкция' });
      for (const poly of [c.moat, c.bastion]) {
        if (poly.length < 3) continue;
        const P: number[] = [];
        let cx = 0, cz = 0;
        for (const q of poly) { P.push(q.x, q.z); cx += q.x / poly.length; cz += q.z / poly.length; }
        this.add(P, cx, cz, 0, this.g.heightAt(cx, cz) + c.height + 14, card);
      }
    }
  }
  /** Kitay-gorod's ground: its wall's trace closed along the Kremlin's wall between the two ends (the shorter way round), or null */
  private kitay(): XZ[] | null {
    const K = this.masonry?.walls.find((w) => w.id === 'kitay-gorod')?.pts, R = this.masonry?.walls.find((w) => w.id === 'kremlin')?.pts;
    if (!K || K.length < 3) return null;
    if (!R || R.length < 3) return K;
    const near = (p: XZ): number => { let b = 0, d = Infinity; R.forEach((q, i) => { const e = Math.hypot(q.x - p.x, q.z - p.z); if (e < d) { d = e; b = i; } }); return b; };
    const a = near(K[K.length - 1]!), b = near(K[0]!), n = R.length - (Math.hypot(R[0]!.x - R[R.length - 1]!.x, R[0]!.z - R[R.length - 1]!.z) < 1 ? 1 : 0);
    const fwd: XZ[] = [], back: XZ[] = [];
    for (let i = a; i !== b; i = (i + 1) % n) fwd.push(R[i]!);
    for (let i = a; i !== b; i = (i - 1 + n) % n) back.push(R[i]!);
    const len = (P: XZ[]): number => P.reduce((s, p, i) => s + (i ? Math.hypot(p.x - P[i - 1]!.x, p.z - P[i - 1]!.z) : 0), 0);
    return [...K, ...(len(fwd) <= len(back) ? fwd : back), R[b]!];
  }
  /** a tower on the Kremlin's wall (within 50 m of its trace: the river wall's towers stand up to 44 m off the drawn line): limewashed with it (A-33, works.ts) */
  private onKremlin(x: number, z: number): boolean {
    const P = this.masonry?.walls.find((w) => w.id === 'kremlin')?.pts ?? [];
    return P.some((a, k) => {
      const b = P[k + 1]; if (!b) return false;
      const vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2));
      return Math.hypot(a.x + vx * t - x, a.z + vz * t - z) < 50;
    });
  }
  private nearestWall(x: number, z: number): { ux: number; uz: number } {
    let best = Infinity, ux = 1, uz = 0;
    for (const w of this.masonry?.walls ?? []) for (let k = 0; k < w.pts.length - 1; k++) {
      const a = w.pts[k]!, b = w.pts[k + 1]!, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2)), d = Math.hypot(a.x + vx * t - x, a.z + vz * t - z);
      if (d < best) { best = d; const L = Math.sqrt(L2); ux = vx / L; uz = vz / L; }
    }
    return { ux, uz };
  }

  /* ───────── trading rows ───────── */
  /** The rows the plan hatches in Kitay-gorod: lines of two-storey arcades 12 m deep with 7 m lanes between, across the field. */
  private buildRows(geo: Geo): void {
    geo.ctx = [1e9, 0, 9, 0];
    const card = this.card({ kick: 'Ряды по плану', title: 'Торговые ряды Китай-города', lines: [
      { head: 'Где', text: `Поле, густо заштрихованное на плане ${this.c.planDate} г. внутри стены Китай-города: план так рисует ряды лавок.` },
      { head: 'Облик', text: 'Линии двухэтажных лавок с аркадой — реконструкция: число линий, проходы и облик источником не даны.' },
      { head: 'Проходы', text: 'Между линиями — утоптанная земля торговых проходов, без травы: здесь шла главная торговля города. Чем были вымощены проходы, план не говорит: реконструкция.' }], evidence: 'reconstruction', evidenceText: 'место — по штриховке плана; облик — допущение' });
    for (const r of this.c.rows) {
      const P = r.p;
      let best = 0, ux = 1, uz = 0;
      for (let k = 0; k < P.length; k++) { const a = P[k]!, b = P[(k + 1) % P.length]!, L = Math.hypot(b.x - a.x, b.z - a.z); if (L > best) { best = L; ux = (b.x - a.x) / L; uz = (b.z - a.z) / L; } }
      const nx = -uz, nz = ux;
      let lo = Infinity, hi = -Infinity, cx = 0, cz = 0;
      for (const q of P) { cx += q.x / P.length; cz += q.z / P.length; }
      for (const q of P) { const s = (q.x - cx) * nx + (q.z - cz) * nz; lo = Math.min(lo, s); hi = Math.max(hi, s); }
      for (let s = lo + 4; s + 12 < hi - 2; s += 19) {
        /* the line across the field at s, clipped to the polygon */
        const ox = cx + nx * (s + 6), oz = cz + nz * (s + 6), cuts: number[] = [];
        for (let k = 0; k < P.length; k++) {
          const a = P[k]!, b = P[(k + 1) % P.length]!;
          const da = (a.x - ox) * nx + (a.z - oz) * nz, db = (b.x - ox) * nx + (b.z - oz) * nz;
          if ((da > 0) === (db > 0)) continue;
          const t = da / (da - db), px = a.x + (b.x - a.x) * t, pz = a.z + (b.z - a.z) * t;
          cuts.push((px - ox) * ux + (pz - oz) * uz);
        }
        cuts.sort((p, q) => p - q);
        for (let i = 0; i + 1 < cuts.length; i += 2) for (const [t0, t1] of this.besideTown(ox - nx * 6, oz - nz * 6, ux, uz, nx, nz, cuts[i]! + 3, cuts[i + 1]! - 3)) {
          if (t1 - t0 < 10) continue;
          const f = new Frame(ox + ux * t0 - nx * 6, oz + uz * t0 - nz * 6, ux, uz, nx, nz, this.floor(ox + ux * (t0 + t1) / 2, oz + uz * (t0 + t1) / 2, 6));
          arcadeBlock(geo, f, t1 - t0, 12, 8.6, WALLS[Math.abs(i + Math.round(s)) % 3]!, ROOFS[2]!, true);
          this.addBox(f, t1 - t0, 12, 11, card);
          this.stats.rows++;
        }
      }
    }
  }
  /** The pieces of a line of shops 12 m deep (from o along u, t0 to t1, its depth along n) that stay clear of a register's rows drawn
   *  as a town of lines (rowsOn): the hatch and the register can name the same rows, and the town stands there in their place. */
  private besideTown(ox: number, oz: number, ux: number, uz: number, nx: number, nz: number, t0: number, t1: number): [number, number][] {
    let out: [number, number][] = [[t0, t1]];
    for (const b of this.masonry?.buildings ?? []) {
      const P = b.poly;
      if (!b.arcade || !P || P.length !== 4 || Math.min(Math.hypot(P[1]!.x - P[0]!.x, P[1]!.z - P[0]!.z), Math.hypot(P[2]!.x - P[1]!.x, P[2]!.z - P[1]!.z)) <= 30) continue;
      let area2 = 0;
      for (let k = 0; k < 4; k++) area2 += P[k]!.x * P[(k + 1) % 4]!.z - P[(k + 1) % 4]!.x * P[k]!.z;
      const sg = area2 >= 0 ? 1 : -1;
      /* where the line's 12 m strip overlaps the outline grown by 4 m: both of its edges (d = 0 and d = 12) clipped, the union kept */
      let lo = Infinity, hi = -Infinity;
      for (const d of [0, 6, 12]) {
        let a = -Infinity, z = Infinity;
        const px = ox + nx * d, pz = oz + nz * d;
        for (let k = 0; k < 4; k++) {
          const A = P[k]!, B = P[(k + 1) % 4]!, L = Math.hypot(B.x - A.x, B.z - A.z) || 1, qx = (-sg * (B.z - A.z)) / L, qz = (sg * (B.x - A.x)) / L;
          const c0 = (px - A.x) * qx + (pz - A.z) * qz + 4, c1 = ux * qx + uz * qz;
          if (Math.abs(c1) < 1e-9) { if (c0 < 0) { a = Infinity; z = -Infinity; } continue; }
          const r = -c0 / c1;
          if (c1 > 0) a = Math.max(a, r); else z = Math.min(z, r);
        }
        if (a < z) { lo = Math.min(lo, a); hi = Math.max(hi, z); }
      }
      if (lo >= hi) continue;
      out = out.flatMap(([s0, s1]): [number, number][] => (hi <= s0 || lo >= s1 ? [[s0, s1]] : [[s0, Math.min(s1, lo)], [Math.max(s0, hi), s1]]).filter(([u0, u1]) => u1 - u0 > 0) as [number, number][]);
    }
    return out;
  }

  /** A register's rows on its four corners (Торговые ряды, the shops along the wall). A narrow outline is one two-storey arcade
   *  along its long side. A deep one is a town of shops: lines of two-storey arcades 12 m deep along the long side, the outer two
   *  its façades, lanes between them, and two passages across every line, so that one sees and walks into the lanes (the lines,
   *  the lanes and the passages are reconstruction: the plan gives the rows' outline, not their inside). Returns whether it placed
   *  the lines' own footprints. */
  private rowsOn(geo: Geo, poly: XZ[], h: number, card: number): boolean {
    const [a, b, c, d] = poly as [XZ, XZ, XZ, XZ];
    const l1 = Math.hypot(b.x - a.x, b.z - a.z), l2 = Math.hypot(c.x - b.x, c.z - b.z);
    const [p0, p1, p3] = l1 >= l2 ? [a, b, d] : [b, c, a];
    const L = Math.hypot(p1.x - p0.x, p1.z - p0.z), ux = (p1.x - p0.x) / L, uz = (p1.z - p0.z) / L;
    let nx = p3.x - p0.x, nz = p3.z - p0.z;
    const D = Math.hypot(nx, nz); nx /= D; nz /= D;
    const town = rowLines(poly, h);
    /* B-61 (24 Dec): the rows' own walls take the fire of the records as the town's stone houses do — sooted, the roof gone, from
       the minute a seat reaches them (the shops along the Kremlin wall: Popov 1876, p. 32; «сгорели», Sytin 1972, pp. 325–326);
       before, only the flames over their roofs (blaze.ts) told it */
    const keep = geo.ctx;
    if (!town) {
      const H = Math.max(7, h);
      const f = new Frame(p0.x, p0.z, ux, uz, nx, nz, this.floor(p0.x + ux * L / 2 + nx * D / 2, p0.z + uz * L / 2 + nz * D / 2, Math.max(L, D) / 2));
      geo.ctx = [this.burnAt(p0.x + ux * L / 2 + nx * D / 2, p0.z + uz * L / 2 + nz * D / 2), f.y0, H, 0];
      arcadeBlock(geo, f, L, D, H, WALLS[6]!, ROOFS[0]!, true);
      geo.ctx = keep;
      return false;
    }
    for (const r of town.lines) {
      const f = new Frame(r.ox, r.oz, r.ux, r.uz, r.nx, r.nz, this.floor(r.ox + r.ux * r.len / 2 + r.nx * ROW_DEPTH / 2, r.oz + r.uz * r.len / 2 + r.nz * ROW_DEPTH / 2, Math.max(r.len, ROW_DEPTH) / 2));
      geo.ctx = [this.burnAt(r.ox + r.ux * r.len / 2 + r.nx * ROW_DEPTH / 2, r.oz + r.uz * r.len / 2 + r.nz * ROW_DEPTH / 2), f.y0, town.H, 0];
      arcadeBlock(geo, f, r.len, ROW_DEPTH, town.H, r.outer ? WALLS[6]! : WALLS[r.tone % 3]!, ROOFS[r.outer ? 0 : 2]!, true);
      this.addBox(f, r.len, ROW_DEPTH, town.H + 2, card);
      this.stats.rows++;
    }
    geo.ctx = keep;
    return true;
  }

  /* ───────── the quays of the Seine (B-11) ───────── */
  /** Paris from 1800 on: the river runs between stone quays. A guide of 1814 counts «quarante-neuf quais» along the Seine from the
   *  pont d'Austerlitz to the pont d'Iéna, «revêtus de pierres» and «garnis de trottoirs», and says that within the town only the
   *  stretch by the Hôtel-Dieu was still to be done (Marchant de Beaumont, «Le conducteur de l'étranger à Paris», 1814, pp. 113–115).
   *  So along the river's edge inside the plan's sheet (river.ts, the share at EDGE) stands a quay: a wall of ashlar from under the
   *  water up to the street, the quay's paving, a parapet with its coping. The wall's line, its height (the land a few metres back),
   *  the parapet and the paving are reconstruction; which bank was a port with a paved slope the guide names, not where it lay. The
   *  quay is one of the town's solids (no house stands on it, one does not walk onto it) and has its card. Before 1800 nothing is
   *  drawn: the guide counts the older quays by length, not by place. */
  private buildQuays(geo: Geo): void {
    const g = this.g, river = g.river, c = this.c;
    if (!this.paris || !river || !c.on || c.on < '1800' || !c.paving) return;
    const { cols, rows } = g, { share, level } = river, E = EDGE;
    const lines = quayLines(share, cols, rows, E).map((l) => l.map((p) => ({ x: g.x0 + p.gx * g.dx, z: g.z0 + p.gz * g.dz, gx: p.gx, gz: p.gz })));
    const card = this.card({ kick: 'Набережная — по источнику', title: 'Набережная Сены', lines: [
      { head: 'Что это', text: 'Каменная набережная: стена из тёсаного камня от воды до мостовой, тротуар и парапет над рекой.' },
      { head: 'Откуда', text: 'Путеводитель 1814 года насчитывает вдоль Сены, от моста Аустерлиц до Иенского, сорок девять набережных, «одетых камнем» и с тротуарами; в черте города недостроен лишь участок у больницы Отель-Дьё. Где берег оставался портом, он мощён пологим спуском к воде (F.-M. Marchant de Beaumont, «Le conducteur de l\'étranger à Paris», Париж, 1814, с. 113–115).' },
      { head: 'Облик', text: 'Линия стены идёт по краю воды съёмки рельефа; её высота, парапет и мостовая — реконструкция. Какой участок был портом со спуском, план не показывает: здесь везде стена.' },
    ], evidence: 'mentioned', evidenceText: 'набережные' });
    const STONE: RGB = [0.76, 0.72, 0.64], COPING: RGB = [0.83, 0.79, 0.71], PAVE: RGB = [0.55, 0.53, 0.49];
    /* a bridge's head is its own (works.ts: its abutment and the ramp up to its deck): the quay gives way within six metres of its
       sides, from forty metres before one end to forty past the other (B-38) */
    const bridges = (this.masonry?.buildings ?? []).filter((b) => b.kind === 'bridge' && b.to);
    const atBridge = (x: number, z: number): boolean => bridges.some((b) => {
      const L = Math.hypot(b.to!.x - b.x, b.to!.z - b.z) || 1, ux = (b.to!.x - b.x) / L, uz = (b.to!.z - b.z) / L;
      const along = (x - b.x) * ux + (z - b.z) * uz, across = Math.abs(-(x - b.x) * uz + (z - b.z) * ux);
      return along > -40 && along < L + 40 && across < b.w / 2 + 6;
    });
    for (const line of lines) {
      /* inside the town only, a stretch long enough to be a quay */
      const pts = line.filter((p) => this.fringe(p.x, p.z) > 0.6);
      if (pts.length < 3) continue;
      let length = 0;
      for (let i = 1; i < pts.length; i++) length += Math.hypot(pts[i]!.x - pts[i - 1]!.x, pts[i]!.z - pts[i - 1]!.z);
      if (length < 60) continue;
      /* the water's surface (as buildWater lays it) and the quay's height over it: the land 14 m back, smoothed along the bank */
      const water = pts.map((p) => { const L = bilerp(level, cols, rows, p.gx, p.gz); return (Number.isNaN(L) ? g.heightAt(p.x, p.z) - LIFT : L) + LIFT - g.curve * (p.x * p.x + p.z * p.z); });
      /* each vertex's normal to the land: across the line through its two neighbours (a mitre of its two lengths), turned away from
         the water; one turn for the whole line, so that it never flips between two vertices */
      let side = 0;
      const land = pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)]!, b = pts[Math.min(pts.length - 1, i + 1)]!, L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
        const nx = -(b.z - a.z) / L, nz = (b.x - a.x) / L;
        side += g.waterAt(p.x - nx * 8, p.z - nz * 8) - g.waterAt(p.x + nx * 8, p.z + nz * 8);
        return { nx, nz, h: 0 };
      });
      for (const [i, n] of land.entries()) {
        if (side < 0) { n.nx = -n.nx; n.nz = -n.nz; }
        n.h = g.heightAt(pts[i]!.x + n.nx * 14, pts[i]!.z + n.nz * 14) - water[i]!;
      }
      const Q = land.map((_, i) => {
        let s = 0, n = 0;
        for (let k = Math.max(0, i - 3); k <= Math.min(land.length - 1, i + 3); k++) { s += land[k]!.h; n++; }
        return Math.min(7.5, Math.max(2.6, s / n));
      });
      /* the quay is one strip along the bank: every vertex of the water's line has its own land-ward normal (the mean of its two
         lengths'), so the wall, the parapet and the paving of two lengths meet without a gap or a fold at a bend */
      const V = (x: number, y: number, z: number): THREE.Vector3 => new THREE.Vector3(x, y, z);
      const at = (i: number, b: number, h: number): THREE.Vector3 => { const p = pts[i]!, n = land[i]!; return V(p.x + n.nx * b, water[i]! + h, p.z + n.nz * b); };
      const ground = (i: number): number => { const p = pts[i]!, n = land[i]!; return g.heightAt(p.x + n.nx * QUAY_DEPTH, p.z + n.nz * QUAY_DEPTH) - water[i]! + 0.05; };
      const up = V(0, 1, 0);
      for (let i = 1; i < pts.length; i++) {
        const a = pts[i - 1]!, b = pts[i]!, L = Math.hypot(b.x - a.x, b.z - a.z);
        if (L < 0.5 || L > 80 || atBridge((a.x + b.x) / 2, (a.z + b.z) / 2)) continue;
        const j = i - 1, qa = Q[j]!, qb = Q[i]!, toWater = V(-(land[j]!.nx + land[i]!.nx), 0, -(land[j]!.nz + land[i]!.nz));
        /* the wall from under the water up to the quay, faced to the river */
        geo.face([at(j, 0, -2.2), at(i, 0, -2.2), at(i, 0, qb), at(j, 0, qa)], STONE, 3, null, toWater);
        /* the parapet: its face to the river, its top, its back to the quay; the coping a little broader over it */
        geo.face([at(j, 0, qa), at(i, 0, qb), at(i, 0, qb + 0.95), at(j, 0, qa + 0.95)], STONE, 3, null, toWater);
        geo.face([at(j, 0.55, qa), at(i, 0.55, qb), at(i, 0.55, qb + 0.95), at(j, 0.55, qa + 0.95)], STONE, 3, null, toWater.clone().negate());
        geo.face([at(j, -0.08, qa + 1.08), at(i, -0.08, qb + 1.08), at(i, 0.63, qb + 1.08), at(j, 0.63, qa + 1.08)], COPING, 3, null, up);
        geo.face([at(j, -0.08, qa + 0.95), at(i, -0.08, qb + 0.95), at(i, -0.08, qb + 1.08), at(j, -0.08, qa + 1.08)], COPING, 3, null, toWater);
        geo.face([at(j, 0.63, qa + 0.95), at(i, 0.63, qb + 0.95), at(i, 0.63, qb + 1.08), at(j, 0.63, qa + 1.08)], COPING, 3, null, toWater.clone().negate());
        /* the quay's paving, from the parapet's foot back to the street */
        geo.face([at(j, 0.55, qa), at(i, 0.55, qb), at(i, QUAY_DEPTH, ground(i)), at(j, QUAY_DEPTH, ground(j))], PAVE, 0, null, up);
        /* one solid a length: no house on the quay, and one does not walk onto it */
        const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
        let nx = -uz, nz = ux;
        if (nx * land[i]!.nx + nz * land[i]!.nz < 0) { nx = -nx; nz = -nz; }
        this.addBox(new Frame(a.x, a.z, ux, uz, nx, nz, (water[j]! + water[i]!) / 2), L, QUAY_DEPTH, (qa + qb) / 2 + 1.1, card);
        this.stats.quays++;
      }
    }
  }

  /* ───────── the quarters' houses ───────── */
  private buildQuarters(geo: Geo, centre: XZ): void {
    const [stoneOut, stoneIn] = this.c.stone ?? [0.3, 0.65];
    const plan = this.c.planName ?? `плану ${this.c.planDate} г. (LOC 2018759395, привязка ±50 м)`;
    const why = `Квартал или улица и красная линия — по ${plan}; дом на ней — реконструкция: тип, этажность, ширина и облик не взяты из источника.`;
    /* the cards once for the town, not again for each ring of its streets (D-46) */
    const cards = (this.quarterCards ??= {
      stone: this.card({ kick: 'Дом — реконструкция', title: 'Каменный городской дом', lines: [{ head: 'Что это', text: 'Оштукатуренный каменный дом в два-три этажа: цоколь, лопатки по углам, тяги между этажами, наличники, карниз, железная кровля.' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'облик и место дома — допущение' }),
      manor: this.card({ kick: 'Дом — реконструкция', title: 'Городская усадьба', lines: [{ head: 'Что это', text: 'Главный дом с колоннами в глубине парадного двора, два флигеля на красной линии, ограда с воротами.' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'облик и место дома — допущение' }),
      wood: this.card({ kick: 'Дом — реконструкция', title: 'Деревянный дом', lines: [{ head: 'Что это', text: 'Рубленый дом на кирпичном цоколе, фронтоном на улицу, тесовая кровля, резные наличники; рядом ворота и забор.' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'облик и место дома — допущение' }),
      shop: this.card({ kick: 'Дом — реконструкция', title: 'Лавки', lines: [{ head: 'Что это', text: 'Двухэтажный каменный корпус лавок с аркадой внизу.' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'облик и место — допущение' }),
      onStone: this.card({ kick: 'Дом — реконструкция', title: 'Деревянный дом на каменном этаже', lines: [{ head: 'Что это', text: 'Нижний этаж каменный, оштукатуренный, верх рубленый — по образцу альбома.' }, { head: 'Образец', text: '«Собрание фасадов, Его Императорским Величеством высочайше апробованных для частных строений в городах Российской Империи». Ч. III. [СПб.], 1812, с. 24 файла PDF (archive.org): «…деревянного дому на каменном этаже…»' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'образец — лист альбома; дом на этом месте — допущение' }),
      mezz: this.card({ kick: 'Дом — реконструкция', title: 'Каменный дом с мезонином', lines: [{ head: 'Что это', text: 'Каменный дом с мезонином над серединой — по образцу альбома.' }, { head: 'Образец', text: '«Собрание фасадов…». Ч. II. [СПб.], 1809, с. 26–28, 36–39 файла PDF (archive.org)' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'образец — лист альбома; дом на этом месте — допущение' }),
      fence: this.paris
        ? this.card({ kick: 'Стена — реконструкция', title: 'Каменная стена участка', lines: [{ head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'допущение' })
        : this.card({ kick: 'Забор — реконструкция', title: 'Забор и ворота', lines: [{ head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'допущение' }),
      paris: this.card({ kick: 'Дом — реконструкция', title: 'Парижский дом', lines: [{ head: 'Что это', text: 'Каменный дом в два–пять этажей стена к стене с соседями: лавки и ворота во двор внизу, высокие окна, мансарда под шифером или черепицей, трубы на общих стенах.' }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'облик и место дома — допущение' }),
    });
    /* The 1776 print outlines the Admiralty itself as urban blocks. Keep
       their indices and paving, but don't generate speculative tenements
       along the three wings or across their entrances. */
    const wings = this.masonry?.buildings.filter(b => b.name.startsWith('Адмиралтейство, '));
    const senate = wings?.length && this.masonry?.buildings.find(b => b.name === 'Сенат');
    this.c.blocks.forEach((blk, bi) => {
      if (this.district && !this.district.has(bi)) return;
      const P = blk.p, n = P.length;
      let area2 = 0;
      for (let k = 0; k < n; k++) { const a = P[k]!, b = P[(k + 1) % n]!; area2 += a.x * b.z - b.x * a.z; }
      const sgn = area2 > 0 ? 1 : -1;
      let cx = 0, cz = 0; for (const q of P) { cx += q.x / n; cz += q.z / n; }
      if (wings?.some(b => {
        const dx = cx - b.x, dz = cz - b.z, c = Math.cos(b.yaw), s = Math.sin(b.yaw);
        return Math.abs(dx * c + dz * s) < b.l / 2 + 18 && Math.abs(dz * c - dx * s) < b.w / 2 + 40;
      })) return;
      const near = Math.hypot(cx - centre.x, cz - centre.z) < (this.c.nearRadius ?? 1150);
      for (let k = 0; k < n; k++) {
        if (blk.f[k] !== '1') continue;
        const A = P[k]!, B = P[(k + 1) % n]!, L = Math.hypot(B.x - A.x, B.z - A.z);
        if (L < 9) continue;
        if (senate) {
          const dx = (A.x + B.x) * .5 - senate.x, dz = (A.z + B.z) * .5 - senate.z;
          const c = Math.cos(senate.yaw), s = Math.sin(senate.yaw);
          if (Math.abs(dx*c + dz*s) < senate.l / 2 + 12 && Math.abs(dz*c - dx*s) < senate.w / 2 + 26) continue;
        }
        const ux = (B.x - A.x) / L, uz = (B.z - A.z) / L;
        /* inward: with a counter-clockwise ring in x-z (area > 0), the inside is on the left of A→B */
        this.lots(geo, A, ux, uz, -uz * sgn, ux * sgn, L, bi, k, blk.kg, near, (x, z) => inside(x, z, P), cards, [stoneOut, stoneIn], P);
      }
    });
    /* streets read as lines (a plan too small to read its quarters whole): houses on both sides, inside the town's wall, not onto
       another street */
    if (!this.firstDistrict) return;
    const lanes = this.c.lanes ?? [], town = this.c.town;
    const offLanes = (x: number, z: number, skip: number): boolean => {
      for (let i = 0; i < lanes.length; i++) {
        if (i === skip) continue;
        const l = lanes[i]!;
        for (let k = 0; k < l.length - 1; k++) {
          const a = l[k]!, b = l[k + 1]!, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
          const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2));
          if (Math.hypot(a.x + vx * t - x, a.z + vz * t - z) < 5) return false;
        }
      }
      return true;
    };
    lanes.forEach((l, li) => {
      for (let k = 0; k < l.length - 1; k++) {
        const a = l[k]!, b = l[k + 1]!, L = Math.hypot(b.x - a.x, b.z - a.z);
        if (L < 10) continue;
        const ux = (b.x - a.x) / L, uz = (b.z - a.z) / L;
        for (const side of [-1, 1]) {
          const nx = -uz * side, nz = ux * side, half = 4.5;
          /* the red line: half a street off the axis; walked from the side's own start so both sides read along the street */
          const A = side > 0 ? { x: a.x + nx * half, z: a.z + nz * half } : { x: b.x + nx * half, z: b.z + nz * half };
          const dx = side > 0 ? ux : -ux, dz = side > 0 ? uz : -uz;
          this.lots(geo, A, dx, dz, nx, nz, L, 5000 + li, k * 2 + (side > 0 ? 1 : 0), false, true,
            (x, z) => (!town || inside(x, z, town)) && offLanes(x, z, li), cards, [stoneOut, stoneIn]);
        }
      }
    });
  }
  /** Lots along one red line from A (along u, into the quarter along n), lot by lot by a fixed seed: a house, its gate and fence. */
  private lots(geo: Geo, A: XZ, ux: number, uz: number, nx: number, nz: number, L: number, bi: number, k: number, kg: boolean, near: boolean,
    contains: (x: number, z: number) => boolean, cards: Record<'stone' | 'manor' | 'wood' | 'shop' | 'fence' | 'onStone' | 'mezz' | 'paris', number>, share: [number, number], poly?: XZ[]): void {
    const [stoneOut, stoneIn] = share;
    const blk = { kg }, paris = this.paris;
    let t = 1.2;
    let lot = 0;
    while (t < L - 4) {
      const r1 = rnd(bi, k, lot), r2 = rnd(bi, k, lot + 0.37), r3 = rnd(bi + 0.5, k, lot);
      lot++;
      const stoneShare = blk.kg ? stoneIn : stoneOut;
      let kind: 'stone' | 'manor' | 'wood' | 'shop' = r1 < stoneShare ? 'stone' : 'wood';
      if (blk.kg && r2 < 0.18) kind = 'shop';
      if (!blk.kg && kind === 'stone' && r2 < 0.22 && L - t > 48) kind = 'manor';
      /* Paris: a narrow stone house on every lot, its neighbours against it */
      if (paris) kind = 'stone';
      let w = paris ? 7.5 + r2 * 8.5 : kind === 'stone' ? 14 + r2 * 14 : kind === 'manor' ? 44 + r2 * 8 : kind === 'shop' ? 20 + r2 * 16 : 8.5 + r2 * 3.5;
      const left = L - 1.2 - t;
      if (w > left) { if (left < (paris ? 6 : 8)) { this.fence(geo, A, ux, uz, nx, nz, t, L - 1.2, bi, cards.fence, false, near); break; } w = left; if (kind === 'manor') kind = 'stone'; }
      let D = paris ? 10 + r3 * 4 : kind === 'stone' ? 11 + r3 * 5 : kind === 'manor' ? 32 : kind === 'shop' ? 11 : 7 + r3 * 2;
      /* the house must stand inside its quarter: shallower if the quarter is shallow, a fence if it is too shallow */
      const inQ = (a: number, d: number): boolean => contains(A.x + ux * a + nx * d, A.z + uz * a + nz * d);
      const fits = (d: number): boolean => inQ(t + 0.5, d) && inQ(t + w - 0.5, d) && inQ(t + w / 2, d * 0.5);
      if (!fits(D)) { if (kind === 'manor') { kind = 'stone'; w = Math.min(w, 24); D = 12; } while (D > 6 && !fits(D)) D -= 1.5; }
      if (D <= 6) { this.fence(geo, A, ux, uz, nx, nz, t, Math.min(L - 1.2, t + w), bi, cards.fence, false, near); t += w; continue; }
      const ox = A.x + ux * t, oz = A.z + uz * t;
      const mx = ox + ux * w / 2 + nx * D / 2, mz = oz + uz * w / 2 + nz * D / 2;
      /* not onto the plan's own buildings, the walls, or a house of the next edge */
      const foot = rect(ox, oz, ux, uz, nx, nz, w, kind === 'manor' ? 12 : D, 0.6);
      if (this.hits(foot, mx, mz)) { t += Math.min(w, 6); continue; }
      const y0 = this.floor(mx, mz, Math.max(w, D) / 2);
      const F = new Frame(ox, oz, ux, uz, nx, nz, y0);
      const seed = rnd(bi * 3.1, k * 1.7, lot);
      geo.ctx = [this.burnAt(mx, mz), y0, kind === 'wood' ? 8 : 14, kind === 'wood' ? 1 : 0];
      const caught = this.caught;
      if ((kind === 'wood' || kind === 'stone') && rnd(mx * 0.013, mz * 0.017, 9.1) > 0.12 + 0.88 * this.fringe(mx, mz)) {
        /* near the plan's frame: a garden behind a wall (a plank fence in a Russian town) instead of a house (reconstruction, City.fringe) */
        this.fence(geo, A, ux, uz, nx, nz, t, Math.min(L - 1.2, t + w), bi + lot, cards.fence, rnd(bi, k, lot + 0.9) < 0.3, near);
        this.gardens.push({ A, ux, uz, nx, nz, t0: t, t1: Math.min(L - 1.2, t + w), beds: rnd(bi, k, lot + 0.45) < 0.6 });
        this.stats.gardens++;
        t += w;
      } else if (kind === 'wood') {
        /* now and then a wooden house on a stone storey (the album, part III, 1812, p. 24 of the PDF) */
        const onStone = rnd(bi, k, lot + 0.77) < 0.18, Fw = onStone ? new Frame(ox, oz, ux, uz, nx, nz, y0 + 3.4) : F;
        if (onStone) {
          geo.ctx = [geo.ctx[0], y0, 14, 0];
          stoneStorey(geo, F, w, D, seed);
          geo.ctx = [geo.ctx[0], y0 + 3.4, 8, 1];
        }
        woodHouse(geo, Fw, w, D, seed, near);
        { const ctx = geo.ctx; this.job(mx, mz, (q) => { q.ctx = ctx; woodDetail(q, Fw, w, D, seed, near); }); }
        this.addBox(F, w, D, 8 + w * 0.42 + (onStone ? 3.4 : 0), onStone ? cards.onStone : cards.wood);
        this.alight(Fw, w, D, 3.6 + w * 0.3, true, geo.ctx[0], caught);
        this.stats.wooden++;
        /* its gate and fence on the rest of the lot */
        const gap = 3 + rnd(bi, k, lot + 0.9) * 6;
        const t1 = Math.min(L - 1.2, t + w + gap);
        this.fence(geo, A, ux, uz, nx, nz, t + w, t1, bi + lot, cards.fence, true, near);
        this.yardLots.push({ A, ux, uz, nx, nz, t0: t, t1, D, kind: 'wood', kg: blk.kg, bi, k, lot, near, contains, poly });
        t = t1;
      } else if (kind === 'manor') {
        const lm = Math.min(w - 16, 30), centre = F.shift((w - lm) / 2, 14);
        const fm = this.g.m.battleId === 'smolensk' ? manorFloor(centre, lm, this.g) : centre;
        manor(geo, F, fm, w, seed, near);
        { const ctx = geo.ctx; this.job(mx, mz, (q) => { q.ctx = ctx; manorDetail(q, F, fm, w, seed, near); }); }
        this.manors.push({ x: ox + ux * w / 2 + nx * 8, z: oz + uz * w / 2 + nz * 8, ux, uz, nx, nz });
        this.addBox(F, 10, 12, 12, cards.manor); this.addBox(F.shift(w - 10, 0), 10, 12, 12, cards.manor); this.addBox(fm, Math.min(w - 16, 30), 16, 16, cards.manor);
        this.addBox(F.shift(10, -0.2), w - 20, 0.6, 3, cards.manor);
        this.alight(fm, Math.min(w - 16, 30), 16, 10.5, false, geo.ctx[0], caught);
        this.stats.manors++;
        this.yardLots.push({ A, ux, uz, nx, nz, t0: t, t1: t + w, D: 31, kind: 'manor', kg: blk.kg, bi, k, lot, near, contains, poly });
        t += w + 1;
      } else if (kind === 'shop') {
        arcadeBlock(geo, F, w, D, 8.2, WALLS[Math.floor(seed * 3)]!, ROOFS[Math.floor(seed * 7) % ROOFS.length]!, near);
        if (near) { const ctx = geo.ctx; this.job(mx, mz, (q) => { q.ctx = ctx; awning(q, F, w, seed); }); }
        this.addBox(F, w, D, 11, cards.shop);
        this.alight(F, w, D, 9.4, false, geo.ctx[0], caught);
        this.stats.stone++;
        this.yardLots.push({ A, ux, uz, nx, nz, t0: t, t1: t + w, D, kind: 'shop', kg: blk.kg, bi, k, lot, near, contains, poly });
        t += w;
      } else if (paris) {
        /* close-built quarters four and five storeys, the quarters of gardens two to four (reconstruction); towards the plan's frame
           lower (City.fringe) */
        const f = this.fringe(mx, mz);
        const st0 = blk.kg ? (seed > 0.45 ? 5 : 4) : seed > 0.65 ? 4 : seed > 0.25 ? 3 : 2, st = Math.max(2, st0 - (f < 0.5 ? 2 : f < 0.85 ? 1 : 0)), H = parisH(st);
        geo.ctx = [geo.ctx[0], y0, H, 0];
        parisHouse(geo, F, w, D, st, seed, near);
        { const ctx = geo.ctx; this.job(mx, mz, (q) => { q.ctx = ctx; parisDetail(q, F, w, st, seed, near); }); }
        { const c = F.P(seed > 0.5 ? 0.25 : w - 0.25, D * 0.5, H + 4.4); this.chimneys.push({ x: c.x, z: c.z, y: c.y, burn: geo.ctx[0] }); }
        this.addBox(F, w, D, H + 3.4, cards.paris);
        this.alight(F, w, D, H + 2, false, geo.ctx[0], caught);
        this.stats.stone++;
        const adv = w + (blk.kg ? 0 : rnd(bi, k, lot + 0.2) < 0.6 ? 0 : 2 + rnd(bi, k, lot + 0.3) * 6);
        this.yardLots.push({ A, ux, uz, nx, nz, t0: t, t1: t + adv, D, kind: 'stone', kg: blk.kg, bi, k, lot, near, contains, poly });
        t += adv;
      } else {
        const storeys = blk.kg || seed > 0.6 ? 3 : 2;
        /* now and then one storey with a mezzanine over the middle (the album, part II, 1809, pp. 26–28, 36–39 of the PDF) */
        const mezz = !blk.kg && w >= 13 && w <= 22 && rnd(bi, k, lot + 0.61) < 0.25;
        const st = mezz ? 1 : Math.min(storeys, w < 16 ? 2 : 3);
        stoneHouse(geo, F, w, D, st, seed, near);
        if (mezz) mezzanine(geo, F, w, D, st, seed);
        { const c = F.P(w * (seed > 0.5 ? 0.3 : 0.7), D * 0.6, 0.9 + st * 3.7 + 1.5 + Math.min(w, D) * 0.3); this.chimneys.push({ x: c.x, z: c.z, y: c.y, burn: geo.ctx[0] }); }
        { const ctx = geo.ctx; this.job(mx, mz, (q) => { q.ctx = ctx; stoneDetail(q, F, w, D, st, seed, near); }); }
        this.addBox(F, w, D, 0.9 + storeys * 3.7 + 3, mezz ? cards.mezz : cards.stone);
        this.alight(F, w, D, 0.9 + st * 3.7 + 1.6, false, geo.ctx[0], caught);
        this.stats.stone++;
        const adv = w + (blk.kg ? 0 : rnd(bi, k, lot + 0.2) < 0.5 ? 0 : 2 + rnd(bi, k, lot + 0.3) * 5);
        this.yardLots.push({ A, ux, uz, nx, nz, t0: t, t1: t + adv, D, kind: 'stone', kg: blk.kg, bi, k, lot, near, contains, poly });
        t += adv;
      }
      this.stats.houses++;
    }
  }
  /** A plank fence on posts along the red line from t0 to t1 (a gate with its little roof in the middle when asked). */
  private fence(geo: Geo, A: XZ, ux: number, uz: number, nx: number, nz: number, t0: number, t1: number, seed: number, card: number, gate = false, near = true): void {
    const L = t1 - t0;
    if (L < 1.5) return;
    const ox = A.x + ux * t0 + nx * 0.4, oz = A.z + uz * t0 + nz * 0.4;
    if (this.wet([ox, oz, ox + ux * L, oz + uz * L], ox + ux * L / 2, oz + uz * L / 2)) return;
    if (this.clear.some((P) => insideArr(ox + ux * L / 2, oz + uz * L / 2, P) || insideArr(ox, oz, P) || insideArr(ox + ux * L, oz + uz * L, P))) return;
    const F = new Frame(ox, oz, ux, uz, nx, nz, this.floor(ox + ux * L / 2, oz + uz * L / 2, L / 2));
    const hgt = 2.1 + rnd(seed, t0) * 0.3;
    const keep = geo.ctx;
    if (this.paris) {
      /* Paris: a plastered stone wall with its coping, not a plank fence */
      geo.ctx = [1e9, F.y0, 3, 0];
      box(geo, F, 0, L, 0.05, 0.6, -0.3, 2.9, P_STONE, 3);
      box(geo, F, -0.05, L + 0.05, 0, 0.65, 2.9, 3.05, TRIM, 3);
      geo.ctx = keep;
      this.addBox(F, L, 0.6, 3.1, card);
      return;
    }
    geo.ctx = [this.burnAt(ox + ux * L / 2, oz + uz * L / 2), F.y0, 3, 1];
    const gw = gate && L > 5 ? 3.4 : 0, g0 = (L - gw) / 2;
    const run = (a0: number, a1: number): void => {
      if (a1 - a0 < 0.3) return;
      slab(geo, F, a0, a1, -0.04, 0.04, -0.3, hgt, FENCE, 1);
      if (near) for (let a = a0; a <= a1 + 0.01; a += 3.2) box(geo, F, a - 0.09, a + 0.09, -0.12, 0.12, -0.3, hgt + 0.15, FENCE, 1, false);
    };
    if (gw && near) {
      run(0, g0); run(g0 + gw, L);
      box(geo, F, g0 - 0.18, g0 + 0.18, -0.18, 0.18, -0.3, 3.1, LOG, 1); box(geo, F, g0 + gw - 0.18, g0 + gw + 0.18, -0.18, 0.18, -0.3, 3.1, LOG, 1);
      slab(geo, F, g0, g0 + gw, -0.05, 0.05, 0, 2.6, LOG_OLD, 1);
      /* the gate's little roof */
      const c = F.P(g0 + gw / 2, 0, 2.2);
      geo.face([F.P(g0 - 0.5, -0.6, 3.05), F.P(g0 + gw + 0.5, -0.6, 3.05), F.P(g0 + gw + 0.5, 0, 3.55), F.P(g0 - 0.5, 0, 3.55)], TES, 1, c);
      geo.face([F.P(g0 - 0.5, 0.6, 3.05), F.P(g0 + gw + 0.5, 0.6, 3.05), F.P(g0 + gw + 0.5, 0, 3.55), F.P(g0 - 0.5, 0, 3.55)], TES, 1, c);
    } else run(0, L);
    geo.ctx = keep;
    this.addBox(F.shift(0, -0.15), L, 0.3, hgt, card);
  }

  /* ───────── the yards behind the houses (reconstruction) ─────────
     A lot runs from its house on the red line into the quarter, to the quarter's middle (no deeper than 60 m; a manor's 90). In it,
     by the lot's kind and a fixed seed: behind a stone house a wing of two storeys along one side of the yard and the services (a
     stable, a coach house) across its back; behind a wooden house a log shed and, now and then, a bathhouse; behind the shops a
     stone storehouse; behind a manor its two service wings and its garden. Plank fences part the lots and close their backs. What
     is not built on is a trodden yard next to the house, then the kitchen garden's beds (a wooden lot) or an orchard (a stone lot,
     a manor, the quarter's deep middle) — painted on the ground (yardMask, field3d/ground.ts), the orchard's trees by the cover
     (field3d/trees.ts). The plan shows the quarter, not the yard: all of it is labelled a reconstruction. */
  /** The yards of the district's blocks; `part` builds one share of them — a run of the lots, then the quarters' courts, then the
   *  mask's deep middles — so that a ring of streets can be built over several frames in the same order as at once (D-46). */
  private buildYards(geo: Geo, part?: { lots?: [number, number]; courts?: boolean; mask?: boolean }): void {
    const plan = this.c.planName ?? `плану ${this.c.planDate} г.`;
    const why = `Квартал и красная линия — по ${plan}; двор за домом — реконструкция: план показывает квартал, но не двор. Флигели, службы, сараи, заборы, огороды и сады — по обычному устройству городского участка; место, число, размер и облик — допущение.`;
    const card = (title: string, what: string): number => this.card({ kick: 'Двор — реконструкция', title, lines: [{ head: 'Что это', text: what }, { head: 'Откуда', text: why }], evidence: 'reconstruction', evidenceText: 'место, размер и облик — допущение' });
    const pa = this.paris;
    /* the cards once for the town, not again for each ring of its streets (D-46) */
    const cards = (this.yardCards ??= {
      wing: card(pa ? 'Дворовый корпус' : 'Дворовый флигель', pa ? 'Каменный корпус в глубине двора: жильё, мастерские, кухня.' : 'Каменный флигель в глубине двора: жильё, кухня, людская.'),
      services: card('Службы', pa ? 'Службы в глубине двора: конюшня, каретный сарай, мастерская.' : 'Одноэтажные службы в глубине двора: конюшня, каретный сарай, погреб.'),
      shed: card('Сарай', 'Рубленый сарай или хлев под тесовой кровлей.'),
      bath: card('Баня', 'Рубленая баня в углу огорода.'),
      store: card('Амбар', 'Каменный амбар за лавками.'),
      fence: card(pa ? 'Стена между участками' : 'Забор между участками', pa ? 'Каменная стена по границе участка.' : 'Тесовый забор по границе участка.'),
    });
    /* the mask: on the paving's rectangle (the quarters' town), 1024 texels a side */
    const pv = this.c.paving, N = 1024;
    const mask = pv ? this.yardMask?.data ?? new Uint8Array(N * N * 4) : null;
    const rc = pv ? pv.rect : [0, 0, 1, 1];
    const tx = N / (rc[2]! - rc[0]!), tz = N / (rc[3]! - rc[1]!);
    const paint = (L: Pick<YardLot, 'A' | 'ux' | 'uz' | 'nx' | 'nz'>, a0: number, a1: number, b0: number, b1: number, ch: number): void => {
      if (!mask || a1 <= a0 || b1 <= b0) return;
      const P = (a: number, b: number): XZ => ({ x: L.A.x + L.ux * a + L.nx * b, z: L.A.z + L.uz * a + L.nz * b });
      const q = [P(a0, b0), P(a1, b0), P(a1, b1), P(a0, b1)];
      const i0 = Math.max(0, Math.floor((Math.min(...q.map((v) => v.x)) - rc[0]!) * tx)), i1 = Math.min(N - 1, Math.ceil((Math.max(...q.map((v) => v.x)) - rc[0]!) * tx));
      const j0 = Math.max(0, Math.floor((Math.min(...q.map((v) => v.z)) - rc[1]!) * tz)), j1 = Math.min(N - 1, Math.ceil((Math.max(...q.map((v) => v.z)) - rc[1]!) * tz));
      let th = Math.atan2(L.uz, L.ux); if (th < 0) th += Math.PI; if (th >= Math.PI) th -= Math.PI;
      const ang = Math.round((th / Math.PI) * 255);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const x = rc[0]! + (i + 0.5) / tx - L.A.x, z = rc[1]! + (j + 0.5) / tz - L.A.z;
        const a = x * L.ux + z * L.uz, b = x * L.nx + z * L.nz;
        if (a < a0 || a > a1 || b < b0 || b > b1) continue;
        const o = (j * N + i) * 4;
        if (mask[o]! + mask[o + 1]! + mask[o + 2]! > 0 && ch !== 0) continue;   /* the first lot to claim a texel keeps it */
        mask[o] = 0; mask[o + 1] = 0; mask[o + 2] = 0; mask[o + ch] = 255; mask[o + 3] = ang;
      }
    };
    /* A-33: the field of the trading rows in Kitay-gorod is the town's busiest market, not a meadow: its lanes between the lines of
       shops are trodden earth (r and g both set: the ground reads it as a lane of the rows, inside a quarter or not). How the lanes
       were laid (earth, planks or stone) the plan does not say: reconstruction, named on the rows' card */
    const lanes: XZ[][] = [...this.c.rows.map((r) => r.p),
      ...(this.masonry?.buildings ?? []).filter((b) => b.arcade && b.poly?.length === 4 && !!rowLines(b.poly, b.h)).map((b) => b.poly!)];
    if (mask && (!part || part.lots?.[0] === 0)) for (const Q of lanes) {
      if (Q.length < 3) continue;
      const xs = Q.map((v) => v.x), zs = Q.map((v) => v.z);
      const i0 = Math.max(0, Math.floor((Math.min(...xs) - rc[0]!) * tx)), i1 = Math.min(N - 1, Math.ceil((Math.max(...xs) - rc[0]!) * tx));
      const j0 = Math.max(0, Math.floor((Math.min(...zs) - rc[1]!) * tz)), j1 = Math.min(N - 1, Math.ceil((Math.max(...zs) - rc[1]!) * tz));
      for (let j = j0; j <= j1; j++) {
        const z = rc[1]! + (j + 0.5) / tz;
        for (let i = i0; i <= i1; i++) {
          const x = rc[0]! + (i + 0.5) / tx;
          let inside = false;
          for (let a = 0, b = Q.length - 1; a < Q.length; b = a++) {
            const A = Q[a]!, B = Q[b]!;
            if ((A.z > z) !== (B.z > z) && x < ((B.x - A.x) * (z - A.z)) / (B.z - A.z) + A.x) inside = !inside;
          }
          if (!inside) continue;
          const o = (j * N + i) * 4;
          mask[o] = 255; mask[o + 1] = 255; mask[o + 2] = 0; mask[o + 3] = 0;
        }
      }
    }
    /* the open lots near Paris's frame: a kitchen garden's beds or an orchard from the street wall 22 m into the quarter */
    if (!part || part.lots?.[0] === 0) for (const G of this.gardens) paint({ A: G.A, ux: G.ux, uz: G.uz, nx: G.nx, nz: G.nz }, G.t0 + 0.3, G.t1 - 0.3, 0.6, 22, G.beds ? 1 : 2);
    for (const L of !part ? this.yardLots : part.lots ? this.yardLots.slice(part.lots[0], part.lots[1]) : []) {
      const { A, ux, uz, nx, nz, t0, t1, D, kind, kg, bi, k, lot, near, contains, poly } = L;
      const W = t1 - t0;
      if (W < 5) continue;
      const P = (a: number, b: number): XZ => ({ x: A.x + ux * a + nx * b, z: A.z + uz * a + nz * b });
      const inQ = (a: number, b: number): boolean => { const p = P(a, b); return contains(p.x, p.z); };
      /* the quarter behind the lot: how deep it goes before the far side (sampled at both ends of the lot and in its middle) */
      const Ymax = kind === 'manor' ? 90 : 60;
      let qd = D;
      if (poly) {
        /* the quarter's far side: the nearest crossing of its outline straight in from three points behind the house */
        qd = 2 * Ymax;
        for (const a of [t0 + 0.8, (t0 + t1) / 2, t1 - 0.8]) {
          const o = P(a, D);
          for (let m = 0; m < poly.length; m++) {
            const p0 = poly[m]!, p1 = poly[(m + 1) % poly.length]!, ex = p1.x - p0.x, ez = p1.z - p0.z, den = nx * ez - nz * ex;
            if (Math.abs(den) < 1e-9) continue;
            const wx = p0.x - o.x, wz = p0.z - o.z, sAlong = (wx * ez - wz * ex) / den, tE = (wx * nz - wz * nx) / den;
            if (sAlong > 0.05 && tE >= 0 && tE <= 1) qd = Math.min(qd, D + sAlong);
          }
        }
      } else while (qd < 2 * Ymax && inQ((t0 + t1) / 2, qd + 2) && inQ(t0 + 0.8, qd + 2) && inQ(t1 - 0.8, qd + 2)) qd += 2;
      const Y = Math.min(Ymax, qd / 2 + 1);
      if (Y - D < 4) continue;
      const r = (s: number): number => rnd(bi * 1.93 + 3.1, k * 0.71 + s, lot);
      /* what a yard has: a trodden yard behind the house, the rest a kitchen garden or an orchard */
      const yardEnd = Math.min(Y, D + (kind === 'wood' ? 9 + r(1) * 5 : 14 + r(1) * 8));
      paint(L, t0 + 0.3, t1 - 0.3, D - 1, yardEnd, 0);
      paint(L, t0 + 0.3, t1 - 0.3, yardEnd, Y, kind === 'wood' && r(2) < 0.8 ? 1 : 2);
      /* fences: the lot's far side, and its back (one of two lots that meet back to back draws it) */
      const back = Y < qd / 2 + 0.5 ? (nx > 1e-6 || (Math.abs(nx) <= 1e-6 && nz > 0)) : true;
      this.yardFence(geo, P(t1, D + 0.3), nx, nz, -ux, -uz, Y - D - 0.3, bi * 7 + k + lot, cards.fence);
      if (back) this.yardFence(geo, P(t0, Y), ux, uz, -nx, -nz, W, bi * 5 + k * 3 + lot, cards.fence);
      /* the buildings */
      const put = (a0: number, a1: number, b0: number, b1: number, h: number, wood: boolean, draw: (F: Frame, Lw: number, Dw: number) => void, crd: number): boolean => {
        if (a1 - a0 < 3 || b1 - b0 < 3) return false;
        const foot = rect(P(a0, b0).x, P(a0, b0).z, ux, uz, nx, nz, a1 - a0, b1 - b0, 0.4);
        const mid = P((a0 + a1) / 2, (b0 + b1) / 2);
        if (!inQ(a0 + 0.5, b1 - 0.5) || !inQ(a1 - 0.5, b1 - 0.5) || this.hits(foot, mid.x, mid.z)) return false;
        const y0 = this.floor(mid.x, mid.z, Math.max(a1 - a0, b1 - b0) / 2);
        const F = new Frame(P(a0, b0).x, P(a0, b0).z, ux, uz, nx, nz, y0);
        geo.ctx = [this.burnAt(mid.x, mid.z), y0, h, wood ? 1 : 0];
        draw(F, a1 - a0, b1 - b0);
        this.add(foot, mid.x, mid.z, 0, y0 + h + 3, crd);
        this.stats.yards++;
        return true;
      };
      const room = Y - D - 2;
      if (kind === 'wood') {
        /* a log shed at the back, at the side away from the gate's half; a bathhouse in the other corner now and then */
        const sw = Math.min(W - 1.6, 5 + r(3) * 3), sd = Math.min(room - 1, 4 + r(4) * 2.5), left = r(5) < 0.5;
        const a0 = left ? t0 + 0.8 : t1 - 0.8 - sw;
        put(a0, a0 + sw, Y - 0.8 - sd, Y - 0.8, 3.2, true, (F, Lw, Dw) => outbuilding(geo, F, Lw, Dw, 2.9, r(6) > 0.5 ? LOG : LOG_OLD, 1, TES, 1), cards.shed);
        if (W > 12 && room > 9 && r(7) < 0.4) {
          const bw = 3.6 + r(8) * 1.2, b0 = left ? t1 - 0.8 - bw : t0 + 0.8;
          put(b0, b0 + bw, Y - 0.8 - bw, Y - 0.8, 2.6, true, (F, Lw, Dw) => outbuilding(geo, F, Lw, Dw, 2.4, LOG_OLD, 1, TES, 1), cards.bath);
        }
      } else if (kind === 'stone') {
        /* a wing along one side of the yard; the services across its back */
        const wall = this.wallC(r(9)), roof = this.roofC(r(10));
        const ww = 7 + r(11) * 2.5, wl = Math.min(room - (room > 24 ? 8 : 0), 11 + r(12) * 14);
        const st = pa ? (kg ? (r(13) < 0.5 ? 3 : 4) : (r(13) < 0.5 ? 2 : 3)) : kg ? (r(13) < 0.55 ? 2 : 3) : (r(13) < 0.5 ? 1 : 2);
        const side = r(14) < 0.5;
        let wing = false;
        if (W >= 10 && wl >= 8 && r(15) < (kg ? 0.9 : 0.75)) {
          const a0 = side ? t0 + 0.4 : t1 - 0.4 - ww;
          wing = put(a0, a0 + ww, D + 1.2, D + 1.2 + wl, 0.9 + st * 3.6 + 2, false, (F, Lw, Dw) => yardWing(geo, F, Lw, Dw, st, wall, roof), cards.wing);
          if (wing && near) {
            const m = P(a0 + ww / 2, D + 1.2 + wl / 2), Fw = new Frame(P(a0, D + 1.2).x, P(a0, D + 1.2).z, ux, uz, nx, nz, this.floor(m.x, m.z, Math.max(ww, wl) / 2)), ctx = geo.ctx;
            this.job(m.x, m.z, (q) => { q.ctx = ctx; wingWindows(q, Fw, ww, wl, st, side); });
          }
          /* a dense town's yard closed on both sides */
          if (kg && W >= 22 && r(16) < 0.45) {
            const b0 = side ? t1 - 0.4 - ww : t0 + 0.4;
            put(b0, b0 + ww, D + 1.2, D + 1.2 + wl, 0.9 + st * 3.6 + 2, false, (F, Lw, Dw) => yardWing(geo, F, Lw, Dw, st, wall, roof), cards.wing);
          }
        }
        if (W >= 12 && room > 18 && r(17) < 0.6) {
          const sd = 6 + r(18) * 1.5;
          put(t0 + 0.6, t1 - 0.6, Y - 0.8 - sd, Y - 0.8, 4.4, false, (F, Lw, Dw) => outbuilding(geo, F, Lw, Dw, 3.4, r(19) < 0.6 || pa ? this.wallC(r(20)) : BRICK, r(19) < 0.6 || pa ? 3 : 5, r(21) < 0.5 ? (pa ? P_ROOFS[3]! : TES) : roof, r(21) < 0.5 && !pa ? 1 : 4), cards.services);
        }
      } else if (kind === 'manor') {
        /* the services along both sides of the court behind the main house */
        const sl = Math.min(room - 30, 30 + r(22) * 12);
        if (sl > 10) for (const s of [0, 1]) {
          const a0 = s ? t1 - 0.6 - 8 : t0 + 0.6;
          put(a0, a0 + 8, 33, 33 + sl, 4.4, false, (F, Lw, Dw) => outbuilding(geo, F, Lw, Dw, 3.6, WALLS[Math.floor(r(23 + s) * 7.3) % WALLS.length]!, 3, ROOFS[Math.floor(r(25) * 9.1) % ROOFS.length]!, 4), cards.services);
        }
      } else if (room > 10 && r(26) < 0.7) {
        /* a storehouse behind the shops */
        put(t0 + 0.6, t1 - 0.6, D + 2.5, D + 2.5 + Math.min(room - 3, 8 + r(27) * 4), 5, false, (F, Lw, Dw) => outbuilding(geo, F, Lw, Dw, 4.2, WALLS[4]!, 3, ROOFS[2]!, 4), cards.store);
      }
    }
    /* a stone quarter's deep middle (the plan washes the quarter as stone, or it is Kitay-gorod): courtyard blocks in rows along its
       longest side, 14 m and more off its edges — the quarter built up in stone, its yards between them (reconstruction) */
    const court = (this.courtCard ??= card('Дворовый корпус', pa ? 'Каменный корпус в глубине квартала: квартал на плане застроен плотно, застройка его двора — допущение.' : 'Каменный корпус в глубине квартала: квартал на плане каменный, застройка его двора — допущение.'));
    if (!part || part.courts) this.c.blocks.forEach((blk, bi) => {
      if (this.district && !this.district.has(bi)) return;
      if (!blk.kg) return;
      const P = blk.p, n = P.length;
      let best = 0, ux = 1, uz = 0;
      for (let m = 0; m < n; m++) { const a = P[m]!, b = P[(m + 1) % n]!, L = Math.hypot(b.x - a.x, b.z - a.z); if (L > best) { best = L; ux = (b.x - a.x) / L; uz = (b.z - a.z) / L; } }
      const nx = -uz, nz = ux;
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const q of P) { const a = q.x * ux + q.z * uz, b = q.x * nx + q.z * nz; a0 = Math.min(a0, a); a1 = Math.max(a1, a); b0 = Math.min(b0, b); b1 = Math.max(b1, b); }
      if (a1 - a0 < 60 || b1 - b0 < 60) return;
      const edgeD = (x: number, z: number): number => {
        let d = Infinity;
        for (let m = 0; m < n; m++) {
          const a = P[m]!, b = P[(m + 1) % n]!, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
          const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2));
          d = Math.min(d, Math.hypot(a.x + vx * t - x, a.z + vz * t - z));
        }
        return d;
      };
      let row = 0;
      for (let b = b0 + 24; b < b1 - 24; b += 24 + rnd(bi, row, 0.5) * 9, row++) for (let a = a0 + 22 + rnd(bi, row, 0.9) * 16; a < a1 - 22; a += 30 + rnd(bi * 1.3, row, a) * 16) {
        const r = (s: number): number => rnd(bi * 2.7 + s, a * 0.013, b * 0.017);
        if (r(6) < 0.22) continue;   /* an open yard */
        const L = 16 + r(1) * 18, D = 9 + r(2) * 5, st = pa ? (r(3) < 0.5 ? 3 : 4) : r(3) < 0.6 ? 2 : 3, jb = (r(7) - 0.5) * 6;
        const ox = ux * (a - L / 2) + nx * (b + jb - D / 2), oz = uz * (a - L / 2) + nz * (b + jb - D / 2);
        const corners = [[0, 0], [L, 0], [L, D], [0, D]].map(([p, q]) => ({ x: ox + ux * p! + nx * q!, z: oz + uz * p! + nz * q! }));
        const mx = ox + ux * L / 2 + nx * D / 2, mz = oz + uz * L / 2 + nz * D / 2;
        if (!corners.every((c) => inside(c.x, c.z, P) && edgeD(c.x, c.z) > 12)) continue;
        const foot = rect(ox, oz, ux, uz, nx, nz, L, D, 0.4);
        if (this.hits(foot, mx, mz)) continue;
        const y0 = this.floor(mx, mz, L / 2), F = new Frame(ox, oz, ux, uz, nx, nz, y0);
        geo.ctx = [this.burnAt(mx, mz), y0, 0.9 + st * 3.6 + 2, 0];
        yardWing(geo, F, L, D, st, this.wallC(r(4)), this.roofC(r(5)));
        this.add(foot, mx, mz, 0, y0 + 0.9 + st * 3.6 + 4, court);
        this.stats.yards++;
      }
    });
    /* the quarters' deep middles no lot reaches: orchards (a quarter's own trees, field3d/trees.ts); a stone quarter's — yards */
    if (mask) {
      if (!part || part.mask) this.c.blocks.forEach((blk, bi) => {
        if (this.district && !this.district.has(bi)) return;
        const P = blk.p;
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (const q of P) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
        const i0 = Math.max(0, Math.floor((x0 - rc[0]!) * tx)), i1 = Math.min(N - 1, Math.ceil((x1 - rc[0]!) * tx));
        const j0 = Math.max(0, Math.floor((z0 - rc[1]!) * tz)), j1 = Math.min(N - 1, Math.ceil((z1 - rc[1]!) * tz));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const o = (j * N + i) * 4;
          if (mask[o]! + mask[o + 1]! + mask[o + 2]! > 0) continue;
          const x = rc[0]! + (i + 0.5) / tx, z = rc[1]! + (j + 0.5) / tz;
          if (!inside(x, z, P)) continue;
          /* not within 16 m of the quarter's edge: the red line's houses stand there */
          let near = false;
          for (let m = 0; m < P.length && !near; m++) {
            const a = P[m]!, b = P[(m + 1) % P.length]!, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
            const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2)), ex = a.x + vx * t - x, ez = a.z + vz * t - z;
            if (ex * ex + ez * ez < 256) near = true;
          }
          if (!near) mask[o + (blk.kg ? 0 : 2)] = 255;
        }
      });
      /* A-33: inside the wall of Kitay-gorod — Zaryadye and the trading quarter, the town's tightest ground of shops, yards and
         lanes — no open lot was a meadow: the ground left over between its houses and yards is trodden earth like the rows' lanes
         (r and g). A reconstruction: no plan draws the ground there; the yards, gardens and lanes already painted keep their own */
      const kg = this.kitay();
      if (kg) {
        let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity;
        for (const q of kg) { x0 = Math.min(x0, q.x); x1 = Math.max(x1, q.x); z0 = Math.min(z0, q.z); z1 = Math.max(z1, q.z); }
        const i0 = Math.max(0, Math.floor((x0 - rc[0]!) * tx)), i1 = Math.min(N - 1, Math.ceil((x1 - rc[0]!) * tx));
        const j0 = Math.max(0, Math.floor((z0 - rc[1]!) * tz)), j1 = Math.min(N - 1, Math.ceil((z1 - rc[1]!) * tz));
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const o = (j * N + i) * 4;
          if (mask[o]! + mask[o + 1]! + mask[o + 2]! > 0) continue;
          if (inside(rc[0]! + (i + 0.5) / tx, rc[1]! + (j + 0.5) / tz, kg)) { mask[o] = 255; mask[o + 1] = 255; mask[o + 3] = 0; }
        }
      }
      this.yardMask = { data: mask, n: N, rect: [rc[0]!, rc[1]!, rc[2]!, rc[3]!] };
    }
  }
  /** A plank fence from P along (dx, dz) for L metres, its inside towards (ix, iz): no posts (the street's fences have them). */
  private yardFence(geo: Geo, P: XZ, dx: number, dz: number, ix: number, iz: number, L: number, seed: number, card: number): void {
    if (L < 2) return;
    const mid = { x: P.x + dx * L / 2, z: P.z + dz * L / 2 };
    const foot = thick(P, { x: P.x + dx * L, z: P.z + dz * L }, 0.15);
    if (this.hits(foot, mid.x, mid.z)) {
      /* where it meets a building: its first half, or none */
      const l = L / 2;
      if (l < 2 || this.hits(thick(P, { x: P.x + dx * l, z: P.z + dz * l }, 0.15), P.x + dx * l / 2, P.z + dz * l / 2)) return;
      L = l;
    }
    const F = new Frame(P.x, P.z, dx, dz, ix, iz, this.floor(mid.x, mid.z, L / 2));
    const keep = geo.ctx;
    if (this.paris) {
      geo.ctx = [1e9, F.y0, 3, 0];
      box(geo, F, 0, L, -0.25, 0.25, -0.3, 2.7 + rnd(seed, L) * 0.4, P_STONE, 3);
    } else {
      geo.ctx = [this.burnAt(mid.x, mid.z), F.y0, 3, 1];
      slab(geo, F, 0, L, -0.04, 0.04, -0.3, 2 + rnd(seed, L) * 0.3, FENCE, 1);
    }
    geo.ctx = keep;
    this.addBox(F.shift(0, -0.15), L, 0.3, 2.3, card);
  }

  /* ───────── the named streets' lanterns: a post and a glazed box every ≈ 40 m, the two sides in turn (reconstruction) ───────── */
  private buildLanterns(geo: Geo): void {
    geo.ctx = [1e9, 0, 4, 0];
    const posts = lampPosts(this.c.streets, (x, z) => this.hits(rect(x - 0.5, z - 0.5, 1, 0, 0, 1, 1, 1, 0), x, z));
    stand(this.c, posts);
    for (const { x, z, ux, uz } of posts) {
      const F = new Frame(x, z, ux, uz, -uz, ux, this.g.heightAt(x, z));
      box(geo, F, -0.1, 0.1, -0.1, 0.1, -0.3, 3.3, IRON, 4);
      box(geo, F, -0.26, 0.26, -0.26, 0.26, 3.3, 3.95, GLASS, 4);
      box(geo, F, -0.3, 0.3, -0.3, 0.3, 3.95, 4.05, IRON, 4);
      const c = F.P(0, 0, 3.9);
      for (const [p, q] of [[[-0.3, -0.3], [0.3, -0.3]], [[0.3, -0.3], [0.3, 0.3]], [[0.3, 0.3], [-0.3, 0.3]], [[-0.3, 0.3], [-0.3, -0.3]]] as const) geo.face([F.P(p[0], p[1], 4.05), F.P(q[0], q[1], 4.05), F.P(0, 0, 4.4)], IRON, 4, c);
      this.stats.lanterns++;
    }
  }

  /* ───────── the ground under a house, the solids, the cards ───────── */
  /** the lowest ground under a footprint (so no wall hangs in the air on a slope; the plinth goes down to meet it) */
  private floor(x: number, z: number, r: number): number {
    let y = this.g.heightAt(x, z);
    for (const [dx, dz] of [[r, 0], [-r, 0], [0, r], [0, -r], [r * 0.7, r * 0.7], [-r * 0.7, -r * 0.7], [r * 0.7, -r * 0.7], [-r * 0.7, r * 0.7]] as const) y = Math.min(y, this.g.heightAt(x + dx, z + dz));
    return y - 0.15;
  }
  private card(c: CityCard): number { this.cards.push(c); return this.cards.length - 1; }
  /** The minute a house at a place catches fire: the earliest seat of the records' fire that reaches it, the flame spreading
   *  from the seat's middle to its edge over three quarters of an hour (an assumption; the seats are the records'). Never: 1e9. */
  private burnAt(x: number, z: number): number {
    let m = 1e9;
    this.caught = null;
    for (const q of this.seats) {
      const dx = x - q.x, dz = z - q.z;
      if (Math.abs(dx) >= q.r * 1.1 || Math.abs(dz) >= q.r * 1.1) continue;
      const d = Math.hypot(dx, dz);
      const at = q.from + (d / Math.max(1, q.r)) * 45 + rnd(x, z) * 20;
      if (d < q.r * 1.1 && at < m) { m = at; this.caught = q; }
    }
    return m;
  }
  /** the seat that sets the house last asked about on fire (burnAt) */
  private caught: BlazeSeat | null = null;
  /** a house `w` long and `D` deep on its lot burns: its roof, `top` over its floor */
  private alight(F: Frame, w: number, D: number, top: number, wood: boolean, burn: number, seat: BlazeSeat | null): void {
    if (seat && burn < 1e8) this.roofs.push({ x: F.ox + (F.ux * w + F.nx * D) / 2, z: F.oz + (F.uz * w + F.nz * D) / 2, y: F.y0, top, ux: F.ux, uz: F.uz, w, d: D, wood, burn, seat });
  }
  /** The town's minute: the houses burn by it. */
  setMinute(m: number): void {
    const u = this.material.uniforms, sun = u.uSun?.value as THREE.Vector3 | undefined, hr = (((m / 60) % 24) + 24) % 24;
    u.uMinute!.value = m;
    /* candles in the windows once it is dark: about every fourth window of a peaceful town till eleven, few afterwards; hardly any in a town the
       records set on fire (reconstruction). Where the street's life is on record it gives the share itself, after this (field3d/life.ts) */
    const dusk = Math.min(1, Math.max(0, (-0.04 - (sun?.y ?? 1)) / 0.06));   // from some two degrees under the horizon to six
    u.uWinLit!.value = (this.seats.length ? 0.03 : 0.27) * (hr >= 23 || hr < 5 ? 0.3 : 1) * dusk;
  }
  private cite(s: string): string {
    const [ed, ...rest] = s.split(', с. ');
    return this.c.editions[ed!] ? `${this.c.editions[ed!]}${rest.length ? `, с. ${rest.join(', с. ')}` : ''}` : s;
  }
  private add(poly: number[] | null, cx: number, cz: number, r: number, top: number, card: number, pad = 0.35): void {
    const id = this.solids.length;
    let x0 = cx - r, x1 = cx + r, z0 = cz - r, z1 = cz + r;
    if (poly) for (let i = 0; i < poly.length; i += 2) { x0 = Math.min(x0, poly[i]!); x1 = Math.max(x1, poly[i]!); z0 = Math.min(z0, poly[i + 1]!); z1 = Math.max(z1, poly[i + 1]!); }
    this.solids.push({ poly, cx, cz, r, top, card, pad, x0, x1, z0, z1 });
    for (let i = Math.floor((x0 - 1) / CELL); i <= Math.floor((x1 + 1) / CELL); i++) for (let j = Math.floor((z0 - 1) / CELL); j <= Math.floor((z1 + 1) / CELL); j++) {
      const key = i * 100003 + j, l = this.grid.get(key);
      if (l) l.push(id); else this.grid.set(key, [id]);
    }
  }
  private addPickOnly(x: number, z: number, r: number, top: number, card: number): void { this.add(null, x, z, r, top, card, -1); }
  private addBox(F: Frame, L: number, D: number, h: number, card: number): void {
    const P = rect(F.ox, F.oz, F.ux, F.uz, F.nx, F.nz, L, D, 0);
    this.add(P, F.ox + F.ux * L / 2 + F.nx * D / 2, F.oz + F.uz * L / 2 + F.nz * D / 2, 0, F.y0 + h, card);
  }
  private stamp = new Uint32Array(1024);
  private tick = 0;
  private near(x: number, z: number): number[] {
    const out: number[] = [], i0 = Math.floor(x / CELL), j0 = Math.floor(z / CELL);
    if (this.stamp.length < this.solids.length) { const s = new Uint32Array(this.solids.length * 2); s.set(this.stamp); this.stamp = s; }
    const t = ++this.tick;
    for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) {
      const l = this.grid.get(i * 100003 + j);
      if (l) for (const id of l) if (this.stamp[id] !== t) { this.stamp[id] = t; out.push(id); }
    }
    return out;
  }
  /** a footprint in the river or at its very edge: the plan's quarters and the survey's river do not agree to the metre, and no house
   *  of the reconstruction is built in the water (field3d/river.ts) */
  private wet(foot: number[], x: number, z: number): boolean {
    const g = this.g, b = g.brooks;
    if (!g.river && !b) return false;
    const at = (px: number, pz: number): boolean => g.waterAt(px, pz) > DRY || (b !== null && b !== undefined && b.near(px, pz) < 1);
    if (at(x, z)) return true;
    /* the corners, and halfway to the middle: a brook is narrower than a house */
    for (let i = 0; i < foot.length; i += 2) if (at(foot[i]!, foot[i + 1]!) || at((foot[i]! + x) / 2, (foot[i + 1]! + z) / 2)) return true;
    return false;
  }
  /** whether a footprint (x, z pairs) overlaps anything already standing, or the river */
  private hits(foot: number[], x: number, z: number): boolean {
    if (this.wet(foot, x, z)) return true;
    /* Most candidates on a block do not even share a bounding box. Reserve
       polygon tests for neighbours which could actually touch this footprint. */
    let x0 = x, x1 = x, z0 = z, z1 = z;
    for (let i = 0; i < foot.length; i += 2) {
      x0 = Math.min(x0, foot[i]!); x1 = Math.max(x1, foot[i]!);
      z0 = Math.min(z0, foot[i + 1]!); z1 = Math.max(z1, foot[i + 1]!);
    }
    for (const id of this.near(x, z)) {
      const s = this.solids[id]!;
      if (s.pad < 0 || x1 < s.x0 || x0 > s.x1 || z1 < s.z0 || z0 > s.z1) continue;
      if (s.poly) { if (polysTouch(foot, s.poly)) return true; }
      else if (s.r > 0) { for (let i = 0; i < foot.length; i += 2) if (Math.hypot(foot[i]! - s.cx, foot[i + 1]! - s.cz) < s.r) return true; if (insideArr(s.cx, s.cz, foot)) return true; }
    }
    return false;
  }

  /** Nothing stands within r of (x, z): a free place on a street or a square. */
  free(x: number, z: number, r: number): boolean { const q = this.collide(x, z, r); return Math.hypot(q.x - x, q.z - z) < 0.01; }
  /** A walker of radius r at (x, z): where he stands when he does not go through walls, houses and fences. */
  collide(x: number, z: number, r = 0.4): XZ {
    let px = x, pz = z;
    for (let pass = 0; pass < 3; pass++) {
      let moved = false;
      for (const id of this.near(px, pz)) {
        const s = this.solids[id]!;
        if (s.pad < 0) continue;
        if (!s.poly) {
          if (s.r <= 0) continue;
          const d = Math.hypot(px - s.cx, pz - s.cz), R = s.r + r;
          if (d < R) { const k = d > 1e-6 ? R / d : 0; px = s.cx + (px - s.cx) * k + (d > 1e-6 ? 0 : R); pz = s.cz + (pz - s.cz) * k; moved = true; }
          continue;
        }
        const P = s.poly, inP = insideArr(px, pz, P);
        let best = Infinity, bx = px, bz = pz;
        for (let i = 0; i < P.length; i += 2) {
          const ax = P[i]!, az = P[i + 1]!, cx = P[(i + 2) % P.length]!, cz = P[(i + 3) % P.length]!;
          const vx = cx - ax, vz = cz - az, L2 = vx * vx + vz * vz || 1, t = Math.max(0, Math.min(1, ((px - ax) * vx + (pz - az) * vz) / L2));
          const qx = ax + vx * t, qz = az + vz * t, d = Math.hypot(px - qx, pz - qz);
          if (d < best) { best = d; bx = qx; bz = qz; }
        }
        if (inP || best < r) {
          let dx = px - bx, dz = pz - bz;
          const L = Math.hypot(dx, dz) || 1;
          dx /= L; dz /= L;
          if (inP) { dx = -dx; dz = -dz; }
          px = bx + dx * r; pz = bz + dz * r;
          moved = true;
        }
      }
      if (!moved) break;
    }
    return { x: px, z: pz };
  }

  /** What a ray from the eye meets first in the town: a house, a building of the plan, a wall or a tower; else, where it meets the
      ground, the named street or square there. Null where the town has nothing to say. */
  pick(o: THREE.Vector3, d: THREE.Vector3, far = 700): CityCard | null {
    const p = new THREE.Vector3();
    for (let t = 0.5; t < far; t += 0.8) {
      p.copy(o).addScaledVector(d, t);
      const ground = this.g.heightAt(p.x, p.z);
      for (const id of this.near(p.x, p.z)) {
        const s = this.solids[id]!;
        if (p.y > s.top) continue;
        if (s.poly ? insideArr(p.x, p.z, s.poly) : Math.hypot(p.x - s.cx, p.z - s.cz) < Math.max(s.r, 0.01)) return this.cards[s.card] ?? null;
      }
      if (p.y < ground) return this.place(p.x, p.z);
    }
    return null;
  }
  /** The named street or square at a point of the ground. */
  place(x: number, z: number): CityCard | null {
    for (const q of this.c.squares) {
      const poly = q.poly ?? q.kremlin;
      if (!(poly && inside(x, z, poly)) && !(q.at && Math.hypot(q.at.x - x, q.at.z - z) < 70)) continue;
      return { kick: 'Площадь', title: q.name, lines: [{ head: 'Где', text: q.placed }, ...q.sources.map((s) => ({ head: 'В источнике', text: s.says })), ...q.sources.map((s) => ({ head: `Источник · ${s.flag}`, text: `${s.cite}: ${s.says}` })), ...(q.note ? [{ head: 'Достоверность', text: q.note }] : [])], evidence: q.evidence, evidenceText: 'мощение и место' };
    }
    let best = 40, st: CityLayer['streets'][number] | null = null;
    for (const s of this.c.streets) for (let k = 0; k < s.line.length - 1; k++) {
      const a = s.line[k]!, b = s.line[k + 1]!, vx = b.x - a.x, vz = b.z - a.z, L2 = vx * vx + vz * vz || 1;
      const t = Math.max(0, Math.min(1, ((x - a.x) * vx + (z - a.z) * vz) / L2)), dd = Math.hypot(a.x + vx * t - x, a.z + vz * t - z);
      if (dd < best) { best = dd; st = s; }
    }
    if (!st) return null;
    return { kick: `Улица на плане ${this.c.planDate} г.`, title: st.name, lines: [
      { head: 'Где', text: `Улица между кварталами на плане ${this.c.planDate} г.` },
      { head: 'Привязка', text: `Полоса между кварталами на плане ${this.c.planDate} г. (после пожара 1812 г. и восстановления); ось — путь по бумаге улицы между концами, прочитанными с листа; привязка плана ±50 м.` },
      { head: 'Почему это имя', text: `${st.named[0]!.toUpperCase()}${st.named.slice(1)}${st.label ? `; ${st.label}` : ''}. Имя у полосы на плане не подписано — это реконструкция с основанием.` },
      ...st.in1812.map((s) => ({ head: 'В рассказе о 1812 г.', text: s.says })),
      ...st.after.map((s) => ({ head: 'После 1812 г.', text: s.says })),
      ...[...st.in1812, ...st.after].map((s) => ({ head: `Источник · ${s.flag}`, text: `${s.cite}: ${s.says}` })),
      { head: 'Мостовая', text: this.c.paving?.note ?? 'реконструкция' }], evidence: 'reconstruction', evidenceText: 'место — по плану; имя и мостовая — реконструкция с основанием' };
  }

  dispose(): void {
    for (const o of this.owned) o.dispose();
    this.owned.length = this.detailEyes.length = 0;
    this.jobs.clear();
    this.group.clear();
  }
}

/* ───────── shapes ───────── */
/** a closed box from a0..a1 along, b0..b1 in, h0..h1 up (no bottom face) */
function box(geo: Geo, F: Frame, a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: RGB, k: number, top = true): void {
  const c = F.P((a0 + a1) / 2, (b0 + b1) / 2, (h0 + h1) / 2);
  const q = [F.P(a0, b0, h0), F.P(a1, b0, h0), F.P(a1, b1, h0), F.P(a0, b1, h0)], Q = [F.P(a0, b0, h1), F.P(a1, b0, h1), F.P(a1, b1, h1), F.P(a0, b1, h1)];
  for (let i = 0; i < 4; i++) geo.face([q[i]!, q[(i + 1) % 4]!, Q[(i + 1) % 4]!, Q[i]!], rgb, k, c);
  if (top) geo.face([Q[0]!, Q[1]!, Q[2]!, Q[3]!], rgb, k, c);
}
/** A house's four walls, a0..a1 along and b0..b1 in (0 the street, 1 the far end, 2 the yard, 3 the near end), from h0 to h1: a wall of a kind
    above nought is drawn with its windows by the shader (Geo.wall), the others are plain. */
function body(geo: Geo, F: Frame, a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: RGB, k: number, kinds: readonly number[], code: number, side = code): void {
  const q: [number, number][] = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], outs = [F.dir(0, -1), F.dir(1, 0), F.dir(0, 1), F.dir(-1, 0)];
  for (let i = 0; i < 4; i++) {
    const [a, b] = q[i]!, [c, d] = q[(i + 1) % 4]!, w: [THREE.Vector3, THREE.Vector3, THREE.Vector3, THREE.Vector3] = [F.P(a, b, h0), F.P(c, d, h0), F.P(c, d, h1), F.P(a, b, h1)];
    if (kinds[i]) geo.wall(w, kinds[i]!, i % 2 ? side : code, outs[i]!);
    else geo.face(w, rgb, k, null, outs[i]!);
  }
}
/** a thin slab seen from both sides (a fence's planks) */
function slab(geo: Geo, F: Frame, a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: RGB, k: number): void {
  const out = F.dir(0, -1), back = F.dir(0, 1);
  geo.face([F.P(a0, b0, h0), F.P(a1, b0, h0), F.P(a1, b0, h1), F.P(a0, b0, h1)], rgb, k, null, out);
  geo.face([F.P(a0, b1, h0), F.P(a1, b1, h0), F.P(a1, b1, h1), F.P(a0, b1, h1)], rgb, k, null, back);
  geo.face([F.P(a0, b0, h1), F.P(a1, b0, h1), F.P(a1, b1, h1), F.P(a0, b1, h1)], rgb, k, null, new THREE.Vector3(0, 1, 0));
}
/** a flat quad on a facade at depth b (facing -n, the street), from a0..a1 and h0..h1 */
function onFront(geo: Geo, F: Frame, a0: number, a1: number, h0: number, h1: number, b: number, rgb: RGB, k: number, out = F.dir(0, -1)): void {
  geo.face([F.P(a0, b, h0), F.P(a1, b, h0), F.P(a1, b, h1), F.P(a0, b, h1)], rgb, k, null, out);
}
/** a hipped roof over a0..a1 × b0..b1 from the eaves at h */
function hipRoof(geo: Geo, F: Frame, a0: number, a1: number, b0: number, b1: number, h: number, rgb: RGB, rise = 0.3): void {
  const L = a1 - a0, D = b1 - b0, along = L >= D, hw = Math.min(L, D) / 2, R = h + hw * 2 * rise;
  const c = F.P((a0 + a1) / 2, (b0 + b1) / 2, h - 2);
  const Q = [F.P(a0, b0, h), F.P(a1, b0, h), F.P(a1, b1, h), F.P(a0, b1, h)];
  const r0 = along ? F.P(a0 + hw, (b0 + b1) / 2, R) : F.P((a0 + a1) / 2, b0 + hw, R), r1 = along ? F.P(a1 - hw, (b0 + b1) / 2, R) : F.P((a0 + a1) / 2, b1 - hw, R);
  if (along) { geo.face([Q[0]!, Q[1]!, r1, r0], rgb, 4, c); geo.face([Q[2]!, Q[3]!, r0, r1], rgb, 4, c); geo.face([Q[1]!, Q[2]!, r1], rgb, 4, c); geo.face([Q[3]!, Q[0]!, r0], rgb, 4, c); }
  else { geo.face([Q[1]!, Q[2]!, r1, r0], rgb, 4, c); geo.face([Q[3]!, Q[0]!, r0, r1], rgb, 4, c); geo.face([Q[0]!, Q[1]!, r0], rgb, 4, c); geo.face([Q[2]!, Q[3]!, r1], rgb, 4, c); }
}
/** The walls of a building in a yard: plaster and brick with their windows (Geo.wall), logs plain. */
function wingWalls(geo: Geo, F: Frame, L: number, D: number, H: number, st: number, wall: RGB, k: number): void {
  const p = P_WALLS.indexOf(wall), w = wall === BRICK ? 7 : p >= 0 ? p : WALLS.indexOf(wall), kind = k === 1 || w < 0 ? 0 : p >= 0 ? WING_P : WING;
  body(geo, F, 0, L, 0, D, -1.2, H, wall, k, [kind, kind, kind, kind], wallCode(Math.floor(L / 3.1), st, Math.max(0, w)), wallCode(Math.floor(D / 3.1), st, Math.max(0, w)));
}
/** An outbuilding: walls (logs, plaster or brick) to the eaves at H and a gable roof along its longer side. */
function outbuilding(geo: Geo, F: Frame, L: number, D: number, H: number, wall: RGB, kWall: number, roof: RGB, kRoof: number): void {
  wingWalls(geo, F, L, D, H, 1, wall, kWall);
  const c = F.P(L / 2, D / 2, H - 1), along = L >= D, R = H + Math.min(L, D) * 0.34;
  if (along) {
    geo.face([F.P(-0.3, -0.35, H - 0.15), F.P(L + 0.3, -0.35, H - 0.15), F.P(L + 0.3, D / 2, R), F.P(-0.3, D / 2, R)], roof, kRoof, c);
    geo.face([F.P(-0.3, D + 0.35, H - 0.15), F.P(L + 0.3, D + 0.35, H - 0.15), F.P(L + 0.3, D / 2, R), F.P(-0.3, D / 2, R)], roof, kRoof, c);
    for (const a of [0, L]) geo.face([F.P(a, 0, H), F.P(a, D, H), F.P(a, D / 2, R)], wall, kWall, c);
  } else {
    geo.face([F.P(-0.35, -0.3, H - 0.15), F.P(-0.35, D + 0.3, H - 0.15), F.P(L / 2, D + 0.3, R), F.P(L / 2, -0.3, R)], roof, kRoof, c);
    geo.face([F.P(L + 0.35, -0.3, H - 0.15), F.P(L + 0.35, D + 0.3, H - 0.15), F.P(L / 2, D + 0.3, R), F.P(L / 2, -0.3, R)], roof, kRoof, c);
    for (const b of [0, D]) geo.face([F.P(0, b, H), F.P(L, b, H), F.P(L / 2, b, R)], wall, kWall, c);
  }
}
/** A yard wing: a plastered body of `st` storeys on a plinth under a hipped iron roof (its windows are near detail, wingWindows). */
function yardWing(geo: Geo, F: Frame, L: number, D: number, st: number, wall: RGB, roof: RGB): void {
  const H = 0.9 + st * 3.6;
  wingWalls(geo, F, L, D, H, st, wall, 3);
  hipRoof(geo, F, -0.25, L + 0.25, -0.25, D + 0.25, H, roof, 0.26);
}
/** The wing's windows on its long side facing the yard (near detail). */
function wingWindows(geo: Geo, F: Frame, L: number, D: number, st: number, onLeft: boolean): void {
  /* the long side runs along b (into the quarter); the yard is on the side away from the lot's edge */
  const a = onLeft ? L + 0.04 : -0.04, out = F.dir(onLeft ? 1 : -1, 0), n = Math.max(2, Math.floor((D - 1.5) / 2.9));
  for (let s = 0; s < st; s++) for (let i = 0; i < n; i++) {
    const bc = 0.75 + (i + 0.5) * ((D - 1.5) / n), h0 = 1.5 + s * 3.6;
    geo.face([F.P(a, bc - 0.5, h0), F.P(a, bc + 0.5, h0), F.P(a, bc + 0.5, h0 + 1.6), F.P(a, bc - 0.5, h0 + 1.6)], GLASS, 4, null, out);
  }
}
/** a window in a facade: its white surround, the dark glass, and (upper storeys) a little cornice over it */
function windowAt(geo: Geo, F: Frame, ac: number, hb: number, w: number, h: number, b: number, sandrik: boolean, out?: THREE.Vector3, cell: readonly [number, number] = [Math.round(ac * 10), Math.round(hb * 10)]): void {
  onFront(geo, F, ac - w / 2 - 0.17, ac + w / 2 + 0.17, hb - 0.17, hb + h + 0.17, b - 0.025, TRIM, 3, out);
  onFront(geo, F, ac - w / 2, ac + w / 2, hb, hb + h, b - 0.05, geo.glass(cell[0], cell[1]), 4, out);
  if (sandrik) {
    /* the little cornice over the window: its face and its top (its ends and underside are too small to see) */
    onFront(geo, F, ac - w / 2 - 0.32, ac + w / 2 + 0.32, hb + h + 0.22, hb + h + 0.38, b - 0.2, TRIM, 3, out);
    geo.face([F.P(ac - w / 2 - 0.32, b - 0.2, hb + h + 0.38), F.P(ac + w / 2 + 0.32, b - 0.2, hb + h + 0.38), F.P(ac + w / 2 + 0.32, b, hb + h + 0.38), F.P(ac - w / 2 - 0.32, b, hb + h + 0.38)], TRIM, 3, null, new THREE.Vector3(0, 1, 0));
  }
}
/** a dark arched opening on a facade at depth b: width w, springing at hs, the half-disc above it */
function arch(geo: Geo, F: Frame, ac: number, w: number, hs: number, rgb: RGB, b: number): void {
  const r = w / 2, out = F.dir(0, -1);
  onFront(geo, F, ac - r, ac + r, 0, hs, b, rgb, 4, out);
  const pts = [F.P(ac, b, hs)];
  for (let i = 0; i <= 8; i++) { const t = Math.PI - (i / 8) * Math.PI; pts.push(F.P(ac + Math.cos(t) * r, b, hs + Math.sin(t) * r)); }
  for (let i = 1; i < pts.length - 1; i++) geo.face([pts[0]!, pts[i]!, pts[i + 1]!], rgb, 4, null, out);
}

/** The layout of a stone house's front by the sheets of the «Собрание фасадов» (1809, part I; data/research/v58/moscow_houses.json):
    'long' — two storeys, risalits of three windows at the ends (sheet № 2); 'gate' — two storeys, an arched way into the yard in the
    middle of a rusticated ground floor (p. 15 of the file); 'small' — two storeys of five windows, rusticated corners, an arched
    door (sheet № 36); 'pediment' — one storey on a high plinth, seven windows, the middle three under a pediment (p. 29); else the
    plain town house. The choice by the lot's width and its seed is ours. */
function layout(L: number, st: number, seed: number): { v: 'long' | 'gate' | 'small' | 'pediment' | 'plain'; n: number; st: number; door: number } {
  if (L >= 30 && st >= 2) return { v: 'long', n: Math.max(9, Math.min(15, Math.floor((L - 1.4) / 2.6))), st: 2, door: -1 };
  if (L >= 22 && seed < 0.45) return { v: 'gate', n: Math.max(7, Math.floor((L - 1.4) / 2.6) | 1), st: 2, door: -2 };
  if (L < 17 && seed < 0.6) return { v: 'small', n: 5, st: 2, door: 2 };
  if (L >= 17 && L < 24 && seed > 0.72) return { v: 'pediment', n: 7, st: 1, door: 3 };
  const n = Math.max(2, Math.floor((L - 1.4) / 2.9));
  return { v: 'plain', n, st, door: Math.floor(seed * 97) % n };
}
/** The stone storey under a wooden house: plastered, its windows, a band at the top for the logs to stand on. */
function stoneStorey(geo: Geo, F: Frame, L: number, D: number, seed: number): void {
  box(geo, F, 0, L, 0, D, -1.6, 3.4, WALLS[Math.floor(seed * 7.3) % WALLS.length]!, 3, false);
  box(geo, F, -0.1, L + 0.1, -0.1, D + 0.1, 3.25, 3.4, TRIM, 3);
  const n = Math.max(2, Math.floor((L - 1) / 2.6));
  for (let i = 0; i < n; i++) { const c = (L * (i + 0.5)) / n; onFront(geo, F, c - 0.5, c + 0.5, 1.05, 2.55, -0.02, geo.glass(i, 7), 4); }
}
/** A mezzanine over the middle of a house's roof: its own walls, three windows and a hipped roof. */
function mezzanine(geo: Geo, F: Frame, L: number, D: number, st0: number, seed: number): void {
  const lay = layout(L, st0, seed), H = (lay.v === 'pediment' ? 1.7 : 0.9) + lay.st * 3.7 + 0.42, mw = Math.min(7.5, L * 0.42), a = L / 2 - mw / 2;
  const wall = WALLS[Math.floor(seed * WALLS.length)]!, roof = ROOFS[Math.floor(seed * 13) % ROOFS.length]!;
  box(geo, F, a, a + mw, 0.5, D * 0.55, H - 0.6, H + 3.0, wall, 3, false);
  for (let i = 0; i < 3; i++) { const c = a + (mw * (i + 0.5)) / 3; onFront(geo, F, c - 0.42, c + 0.42, H + 0.7, H + 2.2, 0.48, geo.glass(i, 9), 4); }
  hipRoof(geo, F, a - 0.3, a + mw + 0.3, 0.2, D * 0.55 + 0.3, H + 3.0, roof, 0.35);
}
/** A stone town house: plinth, plastered walls, quoins, bands, windows with surrounds, a cornice, a hipped iron roof, chimneys. */
function stoneHouse(geo: Geo, F: Frame, L: number, D: number, st0: number, seed: number, full: boolean): void {
  const lay = layout(L, st0, seed), st = lay.st;
  const wall = WALLS[Math.floor(seed * WALLS.length)]!, roof = ROOFS[Math.floor(seed * 13) % ROOFS.length]!;
  const brick = seed > 0.86;   /* now and then an older house of bare brick with white details (палаты) */
  const plinth = lay.v === 'pediment' ? 1.7 : 0.9, H = plinth + st * 3.7;
  if (!full) {
    /* farther out: the same body and roof, the windows drawn by the shader, on the street and on the yard */
    const code = wallCode(Math.floor((L - 1.4) / 2.9), st, brick ? 7 : Math.floor(seed * WALLS.length));
    body(geo, F, 0, L, 0, D, -1.6, H, brick ? BRICK : wall, brick ? 5 : 3, [TOWN, 0, TOWN, 0], code);
    hipRoof(geo, F, -0.35, L + 0.35, -0.3, D + 0.35, H, roof, 0.28);
    return;
  }
  box(geo, F, 0, L, 0, D, -1.6, plinth, PLINTH, 3, false);
  body(geo, F, 0.02, L - 0.02, 0.12, D + 0.02, plinth, H, brick ? BRICK : wall, brick ? 5 : 3, [0, 0, YARD, 0], wallCode(Math.floor((L - 1.4) / 2.9), st, brick ? 7 : Math.floor(seed * WALLS.length)));
  box(geo, F, -0.25, L + 0.25, -0.15, D + 0.25, H, H + 0.42, TRIM, 3);
  hipRoof(geo, F, -0.45, L + 0.45, -0.35, D + 0.45, H + 0.42, roof, 0.28);
  box(geo, F, 0, 0.6, 0.04, 0.75, plinth, H, TRIM, 3, false); box(geo, F, L - 0.6, L, 0.04, 0.75, plinth, H, TRIM, 3, false);
  for (let s = 1; s < st; s++) box(geo, F, 0.6, L - 0.6, 0.02, 0.2, plinth + s * 3.7 - 0.12, plinth + s * 3.7 + 0.12, TRIM, 3);
  const n = lay.n, door = lay.door, step = (L - 1.4) / n, mid = Math.floor(n / 2);
  /* the risalits of 'long' (three windows at each end) and the pediment of 'pediment' (the middle three) stand a little proud */
  if (lay.v === 'long') for (const [a0, a1] of [[0.4, 0.7 + 3 * step + 0.3], [L - 0.7 - 3 * step - 0.3, L - 0.4]] as const) box(geo, F, a0, a1, -0.22, 0.15, plinth, H, brick ? BRICK : wall, brick ? 5 : 3, false);
  if (lay.v === 'pediment') {
    const a0 = 0.7 + (mid - 1) * step - 0.2, a1 = 0.7 + (mid + 2) * step + 0.2;
    box(geo, F, a0, a1, -0.22, 0.15, plinth, H, wall, 3, false);
    const pc = F.P((a0 + a1) / 2, 0, H + 1);
    geo.face([F.P(a0 - 0.2, -0.3, H + 0.42), F.P(a1 + 0.2, -0.3, H + 0.42), F.P((a0 + a1) / 2, -0.3, H + 0.42 + (a1 - a0) * 0.22)], TRIM, 3, pc);
  }
  if (lay.v === 'gate') {
    /* the way into the yard: a deep arched opening in the middle of the ground floor */
    arch(geo, F, L / 2, 3.4, plinth + 1.8, DARK, -0.02);
  }
  for (let s = 0; s < st; s++) for (let i = 0; i < n; i++) {
    const ac = 0.7 + (i + 0.5) * step;
    const hb0 = plinth + s * 3.7;
    if (lay.v === 'gate' && s === 0 && Math.abs(ac - L / 2) < 2.4) continue;
    if (s === 0 && i === door && lay.v === 'small') { arch(geo, F, ac, 1.5, 2.3, DOOR, 0.06); continue; }
    if (lay.v === 'pediment' && s === 0) { windowAt(geo, F, ac, hb0 + 0.65, 1.05, 2.05, 0.12, true); continue; }
    void hb0;
    if (s === 0 && i === door) {
      onFront(geo, F, ac - 0.75, ac + 0.75, 0.3, 2.9, 0.1, TRIM, 3); onFront(geo, F, ac - 0.6, ac + 0.6, 0.3, 2.75, 0.07, DOOR, 1);
      box(geo, F, ac - 1.1, ac + 1.1, -0.9, 0.12, 3.05, 3.2, roof, 4);
      continue;
    }
    windowAt(geo, F, ac, 0.9 + s * 3.7 + (s === 0 ? 0.8 : 0.65), 1.02, s === 1 ? 2.0 : 1.7, 0.12, s >= 1);
  }
  /* the sides: a window or two a storey, seen where the next lot is open (the first storey only: the rest is seen from afar) */
  const m = Math.max(1, Math.floor((D - 1.5) / 3.4));
  for (const [a, out] of [[0, F.dir(-1, 0)], [L, F.dir(1, 0)]] as const) for (let s = 1; s < Math.min(st, 2); s++) for (let i = 0; i < m; i++) {
    const bc = 0.8 + (i + 0.5) * ((D - 1.6) / m), hb = 0.9 + s * 3.7 + 0.75;
    const sgn = a === 0 ? -1 : 1;
    geo.face([F.P(a + sgn * 0.03, bc - 0.68, hb - 0.17), F.P(a + sgn * 0.03, bc + 0.68, hb - 0.17), F.P(a + sgn * 0.03, bc + 0.68, hb + 1.92), F.P(a + sgn * 0.03, bc - 0.68, hb + 1.92)], TRIM, 3, null, out);
    geo.face([F.P(a + sgn * 0.05, bc - 0.5, hb), F.P(a + sgn * 0.05, bc + 0.5, hb), F.P(a + sgn * 0.05, bc + 0.5, hb + 1.75), F.P(a + sgn * 0.05, bc - 0.5, hb + 1.75)], geo.glass(i + 20 + sgn, s), 4, null, out);
  }
  /* chimneys */
  const f = seed > 0.5 ? 0.3 : 0.7;
  box(geo, F, L * f - 0.35, L * f + 0.35, D * 0.6 - 0.35, D * 0.6 + 0.35, H + 0.4, H + 0.42 + Math.min(L, D) * 0.3 + 1.1, brick ? BRICK : TRIM, 3);
}

/** a Paris house's height to its cornice: a plinth, a ground floor of shops 4 m high, upper storeys of 3.1 m */
function parisH(st: number): number { return 0.6 + 4 + (st - 1) * 3.1; }
/** A mansard: steep lower slopes rising 2.8 m from the cornice, set in 0.9 m, under a low hipped top. */
function mansard(geo: Geo, F: Frame, a0: number, a1: number, b0: number, b1: number, h: number, rgb: RGB): void {
  const k = 0.9, R = h + 2.8, c = F.P((a0 + a1) / 2, (b0 + b1) / 2, h - 2);
  const Q = [F.P(a0, b0, h), F.P(a1, b0, h), F.P(a1, b1, h), F.P(a0, b1, h)];
  const T = [F.P(a0 + k, b0 + k, R), F.P(a1 - k, b0 + k, R), F.P(a1 - k, b1 - k, R), F.P(a0 + k, b1 - k, R)];
  for (let i = 0; i < 4; i++) geo.face([Q[i]!, Q[(i + 1) % 4]!, T[(i + 1) % 4]!, T[i]!], rgb, 4, c);
  hipRoof(geo, F, a0 + k, a1 - k, b0 + k, b1 - k, R, rgb, 0.12);
}
/** A Paris house (reconstruction): limestone or its plaster, wall to wall with its neighbours; a ground floor of shops (now and then a
    carriage gate to the yard), rows of tall windows with a long iron balcony on the first storey of some, a cornice, a mansard of slate
    or old tile with dormers, a chimney stack on the party wall. Farther out: the same body and roof, the windows as dark bands. */
function parisHouse(geo: Geo, F: Frame, L: number, D: number, st: number, seed: number, full: boolean): void {
  const w = Math.floor(seed * 5.3) % P_WALLS.length, roof = P_ROOFS[Math.floor(seed * 11.7) % P_ROOFS.length]!;
  const H = parisH(st), n = Math.max(2, Math.floor((L - 0.6) / 2.6)), side = wallCode(Math.floor(D / 3.4), st - 1, w);
  body(geo, F, 0, L, 0, D, -1.6, H, P_WALLS[w]!, 3, [full ? 0 : FRONT, PARTY, BACK, PARTY], wallCode(n, st - 1, w), side);
  mansard(geo, F, -0.15, L + 0.15, -0.3, D + 0.2, H, roof);
  /* the stack on the party wall, above the mansard */
  const sa = seed > 0.5 ? 0 : L - 0.7;
  box(geo, F, sa, sa + 0.7, D * 0.3, D * 0.7, H + 0.6, H + 4.4, P_STONE, 3);
  if (full) parisFront(geo, F, L, st, seed);
}
/** The front of a Paris house in full: the shops behind their woodwork, the storeys' windows, a balcony, the dormers in the mansard. */
function parisFront(geo: Geo, F: Frame, L: number, st: number, seed: number): void {
  const H = parisH(st), g1 = 4.6, n = Math.max(2, Math.floor((L - 0.6) / 2.6)), step = (L - 0.6) / n;
  const roof = P_ROOFS[Math.floor(seed * 11.7) % P_ROOFS.length]!;
  /* the band over the shops and the cornice */
  box(geo, F, -0.02, L + 0.02, -0.14, 0.2, g1 - 0.3, g1, TRIM, 3);
  box(geo, F, -0.15, L + 0.15, -0.3, 0.3, H - 0.4, H, TRIM, 3);
  /* the ground floor: shops behind their woodwork, or a carriage gate in the middle */
  const gate = L >= 11 && seed < 0.35, m = Math.max(1, Math.floor((L - 0.6) / 3.4)), sw = (L - 0.6) / m;
  for (let i = 0; i < m; i++) {
    const c = 0.3 + (i + 0.5) * sw;
    if (gate && Math.abs(c - L / 2) < sw / 2) { arch(geo, F, L / 2, 3.1, 3.4, DARK, -0.02); continue; }
    onFront(geo, F, c - sw / 2 + 0.25, c + sw / 2 - 0.25, 0.6, 3.75, -0.05, P_SHOP, 1);
    onFront(geo, F, c - sw / 2 + 0.45, c + sw / 2 - 0.45, 1.0, 3.45, -0.07, geo.glass(i, -1), 4);
  }
  /* the storeys: tall windows; a long iron balcony on the first storey of some houses */
  for (let s = 1; s < st; s++) for (let i = 0; i < n; i++) {
    const ac = 0.3 + (i + 0.5) * step, hb = g1 + (s - 1) * 3.1 + 0.5, h = s === st - 1 ? 1.75 : 2.05;
    windowAt(geo, F, ac, hb, 1.05, h, 0, s === 1, undefined, [i, s - 1]);
  }
  if (seed > 0.55 && st >= 3) {
    box(geo, F, 0.4, L - 0.4, -0.75, 0, g1 + 0.35, g1 + 0.47, P_STONE, 3, true);
    onFront(geo, F, 0.4, L - 0.4, g1 + 0.47, g1 + 1.4, -0.74, IRON, 4);
  }
  /* dormers in the mansard over every other window */
  for (let i = 0; i < n; i += 2) {
    const ac = 0.3 + (i + 0.5) * step, b0 = 0.25;
    box(geo, F, ac - 0.55, ac + 0.55, b0, b0 + 1.0, H + 0.3, H + 2.0, TRIM, 3, false);
    onFront(geo, F, ac - 0.35, ac + 0.35, H + 0.55, H + 1.75, b0 - 0.02, geo.glass(i, 8), 4);
    const pc = F.P(ac, b0 + 0.5, H + 1.8);
    geo.face([F.P(ac - 0.65, b0 - 0.05, H + 2.0), F.P(ac + 0.65, b0 - 0.05, H + 2.0), F.P(ac, b0 - 0.05, H + 2.5)], TRIM, 3, pc);
    geo.face([F.P(ac - 0.65, b0 - 0.05, H + 2.0), F.P(ac, b0 - 0.05, H + 2.5), F.P(ac, b0 + 1.0, H + 2.5), F.P(ac - 0.65, b0 + 1.0, H + 2.0)], roof, 4, pc);
    geo.face([F.P(ac + 0.65, b0 - 0.05, H + 2.0), F.P(ac, b0 - 0.05, H + 2.5), F.P(ac, b0 + 1.0, H + 2.5), F.P(ac + 0.65, b0 + 1.0, H + 2.0)], roof, 4, pc);
  }
}

/** Smolensk. Keep the foot of the plinth down at the lot's low datum. Its level cap
    clears the uphill side of the main house by 30 cm. Wings keep their own doors. */
function manorFloor(f: Frame, width: number, g: Ground): Frame {
  let y = f.y0;
  const sample = (a: number, b: number) => {
    const p = f.P(a, b, 0);
    y = Math.max(y, g.heightAt(p.x, p.z) + 0.3 - 0.9);
  };
  for (let i = 0; i <= 8; i++) {
    const a = width * i / 8, b = 16 * i / 8;
    sample(a, 0); sample(a, 16); sample(0, b); sample(width, b);
  }
  return new Frame(f.ox, f.oz, f.ux, f.uz, f.nx, f.nz, y);
}

/** A town manor: two wings on the red line, a fence with a gate between them, and in the depth of the court the main house with a
    portico of columns under a pediment. */
function manor(geo: Geo, F: Frame, M: Frame, L: number, seed: number, full: boolean): void {
  stoneHouse(geo, F, 10, 12, 2, (seed * 7.3) % 1, full);
  stoneHouse(geo, F.shift(L - 10, 0), 10, 12, 2, (seed * 7.3) % 1, full);
  /* the fence: white posts, dark iron between, the gate's two pillars in the middle */
  const f0 = 10, f1 = L - 10, mid = L / 2;
  for (let a = f0 + 1.7; a < f1 - 0.5; a += 3.4) {
    if (Math.abs(a - mid) < 2.6) continue;
    box(geo, F, a - 0.25, a + 0.25, -0.05, 0.45, -0.3, 2.3, TRIM, 3);
  }
  slab(geo, F, f0, mid - 2.4, 0.15, 0.22, 0.3, 1.9, IRON, 4); slab(geo, F, mid + 2.4, f1, 0.15, 0.22, 0.3, 1.9, IRON, 4);
  for (const a of [mid - 2.4, mid + 2.4]) { box(geo, F, a - 0.45, a + 0.45, -0.3, 0.6, -0.3, 3.4, TRIM, 3); box(geo, F, a - 0.55, a + 0.55, -0.4, 0.7, 3.4, 3.7, TRIM, 3); }
  /* the main house */
  const Lm = Math.min(L - 16, 30), wall = WALLS[1 + (Math.floor(seed * 5) % 3)]!, roof = ROOFS[seed > 0.5 ? 0 : 4]!;
  const H = 0.9 + 2 * 3.9, drop = M.y0 - F.y0;
  box(geo, M, 0, Lm, 0, 16, -1.6 - drop, 0.9, PLINTH, 3);
  if (drop > 0) box(geo, M, -0.08, Lm + 0.08, -0.06, 16.1, 0.74, 0.9, TRIM, 3);
  body(geo, M, 0.02, Lm - 0.02, 0.1, 16.02, 0.9, H, wall, 3, [0, 0, YARD, 0], wallCode(Math.floor((Lm - 2) / 3), 2, WALLS.indexOf(wall)));
  box(geo, M, -0.3, Lm + 0.3, -0.2, 16.3, H, H + 0.5, TRIM, 3);
  hipRoof(geo, M, -0.5, Lm + 0.5, -0.4, 16.5, H + 0.5, roof, 0.24);
  const n = Math.max(4, Math.floor((Lm - 2) / 3));
  for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) {
    const ac = 1 + (i + 0.5) * ((Lm - 2) / n);
    if (Math.abs(ac - Lm / 2) < 6) continue;
    if (full) windowAt(geo, M, ac, 0.9 + s * 3.9 + 0.7, 1.1, s === 1 ? 2.1 : 1.8, 0.1, s === 1);
    else onFront(geo, M, ac - 0.55, ac + 0.55, 0.9 + s * 3.9 + 0.7, 0.9 + s * 3.9 + 2.6, 0.08, geo.glass(i, s), 4);
  }
  /* the portico: a platform, columns, the entablature, the pediment */
  const cols = Lm > 24 ? 6 : 4, span = (cols - 1) * 2.6, a0 = Lm / 2 - span / 2;
  box(geo, M, a0 - 1.2, a0 + span + 1.2, -3.6, 0.1, -0.6 - drop, 0.9, PLINTH, 3);
  for (let i = 0; i < cols; i++) {
    const c = M.P(a0 + i * 2.6, -2.6, 0);
    lathe(geo, c.x, c.z, M.y0 + 0.9, [[0.48, 0], [0.48, 0.35], [0.4, 0.45], [0.36, H - 1.4], [0.46, H - 1.0], [0.5, H - 0.92]], full ? 10 : 6, TRIM, 3);
  }
  box(geo, M, a0 - 0.9, a0 + span + 0.9, -3.3, 0.1, H - 0.92, H + 0.5, TRIM, 3);
  const pc = M.P(a0 + span / 2, -1.6, H + 1);
  const pA = M.P(a0 - 0.9, -3.3, H + 0.5), pB = M.P(a0 + span + 0.9, -3.3, H + 0.5), pT = M.P(a0 + span / 2, -3.3, H + 0.5 + 2.4);
  const qA = M.P(a0 - 0.9, 0.1, H + 0.5), qB = M.P(a0 + span + 0.9, 0.1, H + 0.5), qT = M.P(a0 + span / 2, 0.1, H + 0.5 + 2.4);
  geo.face([pA, pB, pT], TRIM, 3, pc); geo.face([pA, pT, qT, qA], roof, 4, pc); geo.face([pB, qB, qT, pT], roof, 4, pc);
  if (full) {
    onFront(geo, M, Lm / 2 - 0.9, Lm / 2 + 0.9, 0.9, 3.8, 0.07, DOOR, 1);
    windowAt(geo, M, Lm / 2, 0.9 + 3.9 + 0.7, 1.3, 2.3, 0.1, false);
    /* a belvedere on the roof, now and then */
    if (seed > 0.55) { const t = M.P(Lm / 2, 8, 0); lathe(geo, t.x, t.z, M.y0 + H + 0.5 + 2.6, [[2.1, 0], [2.1, 2.4], [2.3, 2.6], [1.6, 3.4], [0.2, 4.1], [0, 4.2]], 12, TRIM, 3); }
  }
}

/** A log house, its gable to the street: brick plinth, log walls with white corner boards, carved window frames, a plank roof. */
function woodHouse(geo: Geo, F: Frame, L: number, D: number, seed: number, full: boolean): void {
  const logs = seed > 0.5 ? LOG : LOG_OLD, Hw = 3.55, R = Hw + L * 0.45;
  if (L >= 10.5 && seed > 0.62) { mezzanineHouse(geo, F, L, D, seed, full); return; }
  if (full) { box(geo, F, 0, L, 0.3, D, -1.4, 0.7, seed > 0.3 ? BRICK : PLINTH, seed > 0.3 ? 5 : 3); box(geo, F, 0.05, L - 0.05, 0.35, D - 0.05, 0.7, Hw, logs, 1, false); }
  else body(geo, F, 0.05, L - 0.05, 0.35, D - 0.05, -1.4, Hw, logs, 1, [LOGS, 0, 0, 0], wallCode(Math.min(4, Math.floor(L / 2.4)), 1, logs === LOG ? 0 : 1));
  const c = F.P(L / 2, D / 2, Hw - 1);
  /* the gables, front and back */
  for (const b of [0.35, D - 0.05]) geo.face([F.P(0.05, b, Hw), F.P(L - 0.05, b, Hw), F.P(L / 2, b, R - 0.25)], logs, 1, c);
  /* the roof's two slopes, overhanging */
  geo.face([F.P(-0.5, -0.1, Hw - 0.3), F.P(L / 2, -0.1, R), F.P(L / 2, D + 0.5, R), F.P(-0.5, D + 0.5, Hw - 0.3)], TES, 1, c);
  geo.face([F.P(L + 0.5, -0.1, Hw - 0.3), F.P(L / 2, -0.1, R), F.P(L / 2, D + 0.5, R), F.P(L + 0.5, D + 0.5, Hw - 0.3)], TES, 1, c);
  if (!full) return;
  /* corner boards and the gable's planked face with its little window */
  onFront(geo, F, 0, 0.28, 0.7, Hw, 0.3, TRIM, 3); onFront(geo, F, L - 0.28, L, 0.7, Hw, 0.3, TRIM, 3);
  onFront(geo, F, -0.1, L + 0.1, Hw - 0.18, Hw + 0.05, 0.27, TRIM, 3);
  windowAt(geo, F, L / 2, Hw + 0.55, 0.6, 0.75, 0.33, false);
  const n = Math.max(2, Math.min(4, Math.floor(L / 2.4)));
  for (let i = 0; i < n; i++) {
    const ac = 0.6 + (i + 0.5) * ((L - 1.2) / n);
    windowAt(geo, F, ac, 1.55, 0.82, 1.2, 0.33, false);
    /* the carved crest over the frame */
    const out = F.dir(0, -1);
    geo.face([F.P(ac - 0.62, 0.29, 2.95), F.P(ac + 0.62, 0.29, 2.95), F.P(ac, 0.29, 3.32)], TRIM, 3, null, out);
  }
}

/** A wooden house on a stone plinth, its long side to the street, a mezzanine of three windows under a pediment in the middle of
    its roof (reconstruction: no sheet of a wooden house is read; data/research/v58/moscow_houses.json). */
function mezzanineHouse(geo: Geo, F: Frame, L: number, D: number, seed: number, full: boolean): void {
  const wall = seed > 0.8 ? WALLS[1]! : seed > 0.7 ? LOG_OLD : LOG, k = wall === LOG || wall === LOG_OLD ? 1 : 3, Hw = 4.1, roof = seed > 0.75 ? ROOFS[0]! : TES;
  box(geo, F, 0, L, 0.3, D, -1.4, 1.1, PLINTH, 3);
  body(geo, F, 0.05, L - 0.05, 0.35, D - 0.05, 1.1, Hw, wall, k, [full ? 0 : LOGS, 0, 0, 0], wallCode(Math.max(3, Math.floor((L - 1.2) / 2.1)), 2, wall === LOG ? 0 : wall === LOG_OLD ? 1 : 2));
  /* the roof: two slopes to the street and the yard, the gables at the ends */
  const R = Hw + D * 0.32, c = F.P(L / 2, D / 2, Hw - 1);
  geo.face([F.P(-0.45, -0.15, Hw - 0.2), F.P(L + 0.45, -0.15, Hw - 0.2), F.P(L + 0.45, D / 2, R), F.P(-0.45, D / 2, R)], roof, roof === TES ? 1 : 4, c);
  geo.face([F.P(-0.45, D + 0.45, Hw - 0.2), F.P(L + 0.45, D + 0.45, Hw - 0.2), F.P(L + 0.45, D / 2, R), F.P(-0.45, D / 2, R)], roof, roof === TES ? 1 : 4, c);
  for (const a of [0.05, L - 0.05]) geo.face([F.P(a, 0.35, Hw), F.P(a, D - 0.05, Hw), F.P(a, D / 2, R - 0.1)], wall, k, c);
  /* the mezzanine: a box over the middle, its pediment and little roof to the street */
  const m0 = L / 2 - 2.3, m1 = L / 2 + 2.3, mb = 0.6, Hm = Hw + 2.7;
  box(geo, F, m0, m1, mb, D * 0.55, Hw - 0.3, Hm, wall, k, false);
  const mc = F.P(L / 2, D * 0.3, Hm);
  geo.face([F.P(m0 - 0.2, mb - 0.1, Hm), F.P(m1 + 0.2, mb - 0.1, Hm), F.P(L / 2, mb - 0.1, Hm + 1.3)], TRIM, 3, mc);
  geo.face([F.P(m0 - 0.3, mb - 0.2, Hm), F.P(L / 2, mb - 0.2, Hm + 1.3), F.P(L / 2, D * 0.55 + 0.2, Hm + 1.3), F.P(m0 - 0.3, D * 0.55 + 0.2, Hm)], roof, roof === TES ? 1 : 4, mc);
  geo.face([F.P(m1 + 0.3, mb - 0.2, Hm), F.P(L / 2, mb - 0.2, Hm + 1.3), F.P(L / 2, D * 0.55 + 0.2, Hm + 1.3), F.P(m1 + 0.3, D * 0.55 + 0.2, Hm)], roof, roof === TES ? 1 : 4, mc);
  if (!full) return;
  onFront(geo, F, 0, 0.28, 1.1, Hw, 0.3, TRIM, 3); onFront(geo, F, L - 0.28, L, 1.1, Hw, 0.3, TRIM, 3);
  const n = Math.max(3, Math.floor((L - 1.2) / 2.1));
  for (let i = 0; i < n; i++) windowAt(geo, F, 0.6 + (i + 0.5) * ((L - 1.2) / n), 1.75, 0.85, 1.4, 0.33, true);
  for (let i = 0; i < 3; i++) windowAt(geo, F, m0 + 0.75 + i * 1.4, Hw + 0.6, 0.7, 1.2, mb - 0.02, false);
}

/* ───────── the near detail (drawn per tile within 150 m of the eye) ───────── */
const SHUTTER: RGB[] = [[0.24, 0.36, 0.3], [0.45, 0.24, 0.18], [0.3, 0.34, 0.42], [0.42, 0.36, 0.28]];
/** a window's depth: jambs and head proud of the wall (the reveal's shadow falls in), a sill, the frame's cross on the glass */
function frameAt(geo: Geo, F: Frame, ac: number, hb: number, w: number, h: number, b: number): void {
  box(geo, F, ac - w / 2 - 0.2, ac - w / 2 - 0.02, b - 0.16, b, hb - 0.15, hb + h + 0.15, TRIM, 3);
  box(geo, F, ac + w / 2 + 0.02, ac + w / 2 + 0.2, b - 0.16, b, hb - 0.15, hb + h + 0.15, TRIM, 3);
  box(geo, F, ac - w / 2 - 0.2, ac + w / 2 + 0.2, b - 0.16, b, hb + h + 0.02, hb + h + 0.2, TRIM, 3);
  box(geo, F, ac - w / 2 - 0.32, ac + w / 2 + 0.32, b - 0.26, b, hb - 0.24, hb - 0.08, TRIM, 3);
  /* the frame: the middle bar and the transom, thin and white, a hand's breadth inside */
  box(geo, F, ac - 0.035, ac + 0.035, b - 0.08, b - 0.04, hb, hb + h, TRIM, 3, false);
  box(geo, F, ac - w / 2, ac + w / 2, b - 0.08, b - 0.04, hb + h * 0.64 - 0.035, hb + h * 0.64 + 0.035, TRIM, 3, false);
}
/** a drainpipe from the eaves to the ground: its funnel, its pipe, its outlet */
function drainpipe(geo: Geo, F: Frame, a: number, H: number, b: number): void {
  box(geo, F, a - 0.22, a + 0.22, b - 0.4, b - 0.05, H - 0.45, H - 0.05, IRON, 4);
  box(geo, F, a - 0.07, a + 0.07, b - 0.3, b - 0.16, 0.25, H - 0.45, IRON, 4, false);
  box(geo, F, a - 0.1, a + 0.1, b - 0.55, b - 0.16, 0.05, 0.3, IRON, 4);
}
/** The near detail of a stone house: its windows' depth, rustication of the ground floor, rusticated corners, pediments over the
    risalits' windows, drainpipes, the cornice's blocks — on the same layout as the house itself. */
function stoneDetail(geo: Geo, F: Frame, L: number, D: number, st0: number, seed: number, full = true): void {
  void D;
  if (!full) {
    /* a house drawn plain (far from the old centre): near the eye its bands of windows give way to a front of windows */
    const wall = WALLS[Math.floor(seed * WALLS.length)]!, brick = seed > 0.86, H = 0.9 + st0 * 3.7, n = Math.max(2, Math.floor((L - 1.4) / 2.9));
    onFront(geo, F, 0.6, L - 0.6, 1.3, H - 0.5, -0.05, brick ? BRICK : wall, brick ? 5 : 3);
    for (let s = 1; s < st0; s++) onFront(geo, F, 0.6, L - 0.6, 0.9 + s * 3.7 - 0.12, 0.9 + s * 3.7 + 0.12, -0.08, TRIM, 3);
    for (let s = 0; s < st0; s++) for (let i = 0; i < n; i++) {
      const ac = 0.7 + (i + 0.5) * ((L - 1.4) / n), hb = 0.9 + s * 3.7 + (s === 0 ? 0.8 : 0.65), h = s === 1 ? 2.0 : 1.7;
      windowAt(geo, F, ac, hb, 1.02, h, -0.06, s >= 1, undefined, [i, s]); frameAt(geo, F, ac, hb, 1.02, h, -0.06);
    }
    drainpipe(geo, F, 0.32, H, -0.05); drainpipe(geo, F, L - 0.32, H, -0.05);
    return;
  }
  const lay = layout(L, st0, seed), st = lay.st, plinth = lay.v === 'pediment' ? 1.7 : 0.9, H = plinth + st * 3.7, n = lay.n, step = (L - 1.4) / n;
  for (let s = 0; s < st; s++) for (let i = 0; i < n; i++) {
    const ac = 0.7 + (i + 0.5) * step;
    if (lay.v === 'gate' && s === 0 && Math.abs(ac - L / 2) < 2.4) continue;
    if (s === 0 && i === lay.door) continue;
    const hb = lay.v === 'pediment' ? plinth + 0.65 : plinth + s * 3.7 + (s === 0 ? 0.8 : 0.65), w = lay.v === 'pediment' ? 1.05 : 1.02, h = lay.v === 'pediment' ? 2.05 : s === 1 ? 2.0 : 1.7;
    const risalit = lay.v === 'long' && (i < 3 || i >= n - 3);
    const b = risalit || (lay.v === 'pediment' && Math.abs(i - Math.floor(n / 2)) <= 1) ? -0.22 : 0.12;
    frameAt(geo, F, ac, hb, w, h, b);
    /* a triangular pediment over the upper windows of the risalits (sheet № 2) */
    if (risalit && s === 1) { const c = F.P(ac, b, hb + h); geo.face([F.P(ac - w / 2 - 0.35, b - 0.24, hb + h + 0.28), F.P(ac + w / 2 + 0.35, b - 0.24, hb + h + 0.28), F.P(ac, b - 0.24, hb + h + 0.85)], TRIM, 3, c); }
  }
  /* the rustication of the ground floor ('long', 'gate'): its joints every 0.55 m */
  if (lay.v === 'long' || lay.v === 'gate') for (let y = plinth + 0.55; y < plinth + 3.6; y += 0.55) onFront(geo, F, 0.6, L - 0.6, y - 0.035, y + 0.035, 0.115, [0.55, 0.52, 0.47], 3);
  /* rusticated corners ('small'): blocks long and short in turn */
  if (lay.v === 'small') for (const a of [0, L]) for (let y = plinth, k = 0; y < H - 0.3; y += 0.6, k++) { const wq = k % 2 ? 0.55 : 0.95, a0 = a === 0 ? 0 : L - wq; box(geo, F, a0, a0 + wq, -0.06, 0.2, y + 0.04, y + 0.56, TRIM, 3, false); }
  drainpipe(geo, F, 0.32, H, 0.12); drainpipe(geo, F, L - 0.32, H, 0.12);
  for (let a = 0.5; a < L - 0.4; a += 0.55) box(geo, F, a - 0.08, a + 0.08, -0.12, 0.12, H - 0.18, H, TRIM, 3, false);
}
/** The near detail of a Paris house: far from the old centre its drawn front gives way to the front in full; everywhere the windows get
    their sills, the cross of the frame, the shutters laid open on the wall, and the shops their signs' board, sill and glazing bars. */
function parisDetail(geo: Geo, F0: Frame, L: number, st: number, seed: number, full: boolean): void {
  const w = Math.floor(seed * 5.3) % P_WALLS.length, H = parisH(st), g1 = 4.6, n = Math.max(2, Math.floor((L - 0.6) / 2.6)), step = (L - 0.6) / n;
  const F = full ? F0 : F0.shift(0, -0.06), shut = shuttered(n, w);
  if (!full) { onFront(geo, F, 0, L, 0, H, 0, P_WALLS[w]!, 3); parisFront(geo, F, L, st, seed); }
  for (let s = 1; s < st; s++) for (let i = 0; i < n; i++) {
    const ac = 0.3 + (i + 0.5) * step, hb = g1 + (s - 1) * 3.1 + 0.5, h = s === st - 1 ? 1.75 : 2.05;
    box(geo, F, ac - 0.78, ac + 0.78, -0.2, 0, hb - 0.3, hb - 0.17, P_STONE, 3);
    onFront(geo, F, ac - 0.04, ac + 0.04, hb, hb + h, -0.07, TRIM, 3);
    for (const t of [0.34, 0.68]) onFront(geo, F, ac - 0.525, ac + 0.525, hb + h * t - 0.025, hb + h * t + 0.025, -0.065, TRIM, 3);
    if (shut && step > 2.55) for (const sg of [-1, 1]) {
      const a = ac + sg * 0.96;
      box(geo, F, a - 0.25, a + 0.25, -0.08, 0, hb - 0.05, hb + h + 0.05, P_SHUT, 1, false);
    }
  }
  const gate = L >= 11 && seed < 0.35, m = Math.max(1, Math.floor((L - 0.6) / 3.4)), sw = (L - 0.6) / m;
  for (let i = 0; i < m; i++) {
    const c = 0.3 + (i + 0.5) * sw;
    if (gate && Math.abs(c - L / 2) < sw / 2) continue;
    box(geo, F, c - sw / 2 + 0.2, c + sw / 2 - 0.2, -0.3, 0, 3.5, 4.05, P_SHOP, 1);
    box(geo, F, c - sw / 2 + 0.25, c + sw / 2 - 0.25, -0.22, 0, 0.6, 1.0, P_SHOP, 1);
    const g = Math.max(2, Math.round((sw - 0.9) / 0.6));
    for (let q = 1; q < g; q++) { const a = c - sw / 2 + 0.45 + (q * (sw - 0.9)) / g; onFront(geo, F, a - 0.03, a + 0.03, 1.0, 3.45, -0.085, P_SHOP, 1); }
  }
}
/** The near detail of a log house: shutters at its windows, and in some yards a woodpile against the side wall, a well with its
    roof, a cart (reconstruction). */
function woodDetail(geo: Geo, F: Frame, L: number, D: number, seed: number, full = true): void {
  const sh = SHUTTER[Math.floor(seed * 37) % SHUTTER.length]!;
  if (!full) {
    /* drawn plain far from the centre: near the eye the band of glass gives way to windows in their frames */
    const logs = seed > 0.5 ? LOG : LOG_OLD;
    if (L >= 10.5 && seed > 0.62) onFront(geo, F, 0.6, L - 0.6, 1.5, 3.3, 0.27, logs, 1);
    else onFront(geo, F, 0.6, L - 0.6, 1.4, 2.9, 0.27, logs, 1);
    const n = L >= 10.5 && seed > 0.62 ? Math.max(3, Math.floor((L - 1.2) / 2.1)) : Math.max(2, Math.min(4, Math.floor(L / 2.4)));
    for (let i = 0; i < n; i++) windowAt(geo, F, 0.6 + (i + 0.5) * ((L - 1.2) / n), L >= 10.5 && seed > 0.62 ? 1.75 : 1.55, 0.82, 1.2, 0.25, false, undefined, [i, 0]);
  }
  if (L >= 10.5 && seed > 0.62) {
    const n = Math.max(3, Math.floor((L - 1.2) / 2.1));
    for (let i = 0; i < n; i++) { const ac = 0.6 + (i + 0.5) * ((L - 1.2) / n); box(geo, F, ac - 0.95, ac - 0.6, 0.22, 0.3, 1.7, 3.2, sh, 1); box(geo, F, ac + 0.6, ac + 0.95, 0.22, 0.3, 1.7, 3.2, sh, 1); }
  } else {
    const n = Math.max(2, Math.min(4, Math.floor(L / 2.4)));
    for (let i = 0; i < n; i++) { const ac = 0.6 + (i + 0.5) * ((L - 1.2) / n); box(geo, F, ac - 0.95, ac - 0.58, 0.22, 0.3, 1.5, 2.8, sh, 1); box(geo, F, ac + 0.58, ac + 0.95, 0.22, 0.3, 1.5, 2.8, sh, 1); }
  }
  /* the woodpile: billets stacked along the side wall, their ends to the lane */
  if (seed > 0.25) { box(geo, F, L + 0.15, L + 1.0, 1.2, Math.max(2, D - 1.2), -0.2, 1.45, LOG_OLD, 1); box(geo, F, L + 0.1, L + 1.05, 1.1, Math.max(2.1, D - 1.1), 1.45, 1.6, TES, 1); }
  /* the well: a log frame, two posts, a little roof */
  if (seed < 0.35) {
    const W = F.shift(L / 2, D + 3);
    box(geo, W, -0.65, 0.65, -0.65, 0.65, -0.2, 0.85, LOG, 1);
    box(geo, W, -0.75, -0.6, -0.08, 0.08, 0.85, 2.3, LOG, 1); box(geo, W, 0.6, 0.75, -0.08, 0.08, 0.85, 2.3, LOG, 1);
    const c = W.P(0, 0, 2);
    geo.face([W.P(-0.95, -0.8, 2.25), W.P(0.95, -0.8, 2.25), W.P(0.95, 0, 2.75), W.P(-0.95, 0, 2.75)], TES, 1, c);
    geo.face([W.P(-0.95, 0.8, 2.25), W.P(0.95, 0.8, 2.25), W.P(0.95, 0, 2.75), W.P(-0.95, 0, 2.75)], TES, 1, c);
  }
  /* a cart in the yard, its shafts on the ground */
  if (seed > 0.8) {
    const C = F.shift(L + 2.2, D + 1.5);
    box(geo, C, -0.6, 0.6, -1.1, 1.1, 0.55, 0.95, FENCE, 1);
    for (const sx of [-0.68, 0.62]) for (const sz of [-0.7, 0.7]) box(geo, C, sx, sx + 0.06, sz - 0.42, sz + 0.42, 0.05, 0.89, LOG, 1);
    box(geo, C, -0.45, -0.38, -3.2, -1.1, 0.05, 0.55, LOG_OLD, 1); box(geo, C, 0.38, 0.45, -3.2, -1.1, 0.05, 0.55, LOG_OLD, 1);
  }
}
/** The near detail of a manor's main house: its windows' depth, drainpipes, the steps of its portico. */
function manorDetail(geo: Geo, F: Frame, M: Frame, L: number, seed: number, full = true): void {
  /* the two wings on the red line are stone houses of their own */
  const ws = (seed * 7.3) % 1;
  stoneDetail(geo, F, 10, 12, 2, ws, full); stoneDetail(geo, F.shift(L - 10, 0), 10, 12, 2, ws, full);
  const Lm = Math.min(L - 16, 30), H = 0.9 + 2 * 3.9, n = Math.max(4, Math.floor((Lm - 2) / 3));
  for (let s = 0; s < 2; s++) for (let i = 0; i < n; i++) {
    const ac = 1 + (i + 0.5) * ((Lm - 2) / n);
    if (Math.abs(ac - Lm / 2) < 6) continue;
    frameAt(geo, M, ac, 0.9 + s * 3.9 + 0.7, 1.1, s === 1 ? 2.1 : 1.8, 0.1);
  }
  drainpipe(geo, M, 0.35, H, 0.1); drainpipe(geo, M, Lm - 0.35, H, 0.1);
  const cols = Lm > 24 ? 6 : 4, span = (cols - 1) * 2.6, a0 = Lm / 2 - span / 2;
  for (let k = 0; k < 4; k++) box(geo, M, a0 - 0.6 + k * 0.1, a0 + span + 0.6 - k * 0.1, -4.6 + k * 0.32, -3.6, -0.6 - (M.y0 - F.y0), 0.9 - (3 - k) * 0.38, PLINTH, 3);
}
/** A shop's awning: a plank roof on posts over the way before its arcade (reconstruction). */
function awning(geo: Geo, F: Frame, L: number, seed: number): void {
  const c = F.P(L / 2, -1, 2), nb = Math.max(2, Math.floor(L / 3.8));
  for (let i = 0; i <= nb; i++) box(geo, F, i * (L / nb) - 0.08, i * (L / nb) + 0.08, -2.3, -2.14, 0, 2.95, LOG, 1, false);
  geo.face([F.P(-0.2, -2.6, 2.95), F.P(L + 0.2, -2.6, 2.95), F.P(L + 0.2, 0, 3.6), F.P(-0.2, 0, 3.6)], seed > 0.5 ? TES : ROOFS[0]!, 1, c);
}

/** the depth of a line of the rows' shops, metres (reconstruction, B-29) */
const ROW_DEPTH = 12;
/** One line of a rows town: its corner on the outline, its run along the long side and its depth across, the long side's and the
 *  depth's unit vectors; `outer` — a façade of the town; `tone` — the walls' turn inside it. */
export interface RowLine { ox: number; oz: number; len: number; ux: number; uz: number; nx: number; nz: number; outer: boolean; tone: number }
/** The lines of a deep rows outline (B-29): lines of shops ROW_DEPTH deep along the long side, lanes between them, and two passages
 *  7 m broad across every line; null for a narrow outline (30 m and under), which is one arcade. Shared by the drawing, the walls
 *  one walks along and the fire (B-37), so that the fire burns where the roofs are. */
export function rowLines(poly: readonly XZ[], h: number): { H: number; lines: RowLine[] } | null {
  const [a, b, c, d] = poly as [XZ, XZ, XZ, XZ];
  const l1 = Math.hypot(b.x - a.x, b.z - a.z), l2 = Math.hypot(c.x - b.x, c.z - b.z);
  const [p0, p1, p3] = l1 >= l2 ? [a, b, d] : [b, c, a];
  const L = Math.hypot(p1.x - p0.x, p1.z - p0.z), ux = (p1.x - p0.x) / L, uz = (p1.z - p0.z) / L;
  let nx = p3.x - p0.x, nz = p3.z - p0.z;
  const D = Math.hypot(nx, nz); nx /= D; nz /= D;
  if (D <= 30) return null;
  const k = Math.max(2, Math.round((D + 8) / 20)), lane = (D - k * ROW_DEPTH) / (k - 1), pass = 7;
  const cuts = [0, L / 3 - pass / 2, L / 3 + pass / 2, (2 * L) / 3 - pass / 2, (2 * L) / 3 + pass / 2, L], lines: RowLine[] = [];
  for (let i = 0; i < k; i++) {
    const s = i * (ROW_DEPTH + lane), outer = i === 0 || i === k - 1;
    for (let q = 0; q < cuts.length; q += 2) {
      const t0 = cuts[q]!, t1 = cuts[q + 1]!;
      lines.push({ ox: p0.x + ux * t0 + nx * s, oz: p0.z + uz * t0 + nz * s, len: t1 - t0, ux, uz, nx, nz, outer, tone: i + q });
    }
  }
  return { H: Math.max(7, h), lines };
}

/** how far back from the river's edge a quay's paving runs before the street, metres (B-11; reconstruction) */
const QUAY_DEPTH = 18;
/** a grid's value between its nodes (grid coordinates), the NaN nodes left out; NaN where all four are */
function bilerp(arr: Float32Array, cols: number, rows: number, gx: number, gz: number): number {
  const i = Math.min(cols - 2, Math.max(0, Math.floor(gx))), j = Math.min(rows - 2, Math.max(0, Math.floor(gz))), fx = gx - i, fz = gz - j;
  let s = 0, w = 0;
  for (const [di, dj, k] of [[0, 0, (1 - fx) * (1 - fz)], [1, 0, fx * (1 - fz)], [0, 1, (1 - fx) * fz], [1, 1, fx * fz]] as const) {
    const v = arr[(j + dj) * cols + i + di]!;
    if (!Number.isNaN(v)) { s += v * k; w += k; }
  }
  return w > 0 ? s / w : NaN;
}
/** The lines along which a grid's value crosses `E` (marching squares over the nodes), each a polyline of grid points, joined where
 *  two cells share a crossing. A saddle is split one fixed way. (B-11: the river's edge for the quays.) */
export function quayLines(v: Float32Array, cols: number, rows: number, E: number): { gx: number; gz: number }[][] {
  const pt = new Map<number, { gx: number; gz: number }>();
  /* a crossing on the edge from node (i, j) to the right (h) or down (v), by a key */
  const cross = (i: number, j: number, down: boolean): number => {
    const key = (j * cols + i) * 2 + (down ? 1 : 0);
    if (!pt.has(key)) {
      const a = v[j * cols + i]!, b = down ? v[(j + 1) * cols + i]! : v[j * cols + i + 1]!, t = Math.min(1, Math.max(0, (E - a) / (b - a || 1e-9)));
      pt.set(key, down ? { gx: i, gz: j + t } : { gx: i + t, gz: j });
    }
    return key;
  };
  const segs: [number, number][] = [];
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const c = (v[j * cols + i]! >= E ? 1 : 0) | (v[j * cols + i + 1]! >= E ? 2 : 0) | (v[(j + 1) * cols + i + 1]! >= E ? 4 : 0) | (v[(j + 1) * cols + i]! >= E ? 8 : 0);
    if (c === 0 || c === 15) continue;
    const e0 = (): number => cross(i, j, false), e1 = (): number => cross(i + 1, j, true), e2 = (): number => cross(i, j + 1, false), e3 = (): number => cross(i, j, true);
    const pairs: Record<number, [() => number, () => number][]> = {
      1: [[e3, e0]], 2: [[e0, e1]], 3: [[e3, e1]], 4: [[e1, e2]], 5: [[e3, e0], [e1, e2]], 6: [[e0, e2]], 7: [[e3, e2]],
      8: [[e2, e3]], 9: [[e0, e2]], 10: [[e0, e1], [e2, e3]], 11: [[e1, e2]], 12: [[e1, e3]], 13: [[e0, e1]], 14: [[e3, e0]],
    };
    for (const [p, q] of pairs[c]!) segs.push([p(), q()]);
  }
  /* join the segments into lines by their shared crossings */
  const by = new Map<number, number[]>();
  segs.forEach(([a, b], s) => { for (const k of [a, b]) { const l = by.get(k); if (l) l.push(s); else by.set(k, [s]); } });
  const used = new Uint8Array(segs.length), out: { gx: number; gz: number }[][] = [];
  const walk = (start: number, from: number): number[] => {
    const keys: number[] = [];
    let k = from, s = start;
    for (;;) {
      used[s] = 1;
      const [a, b] = segs[s]!, next = a === k ? b : a;
      keys.push(next);
      const more = (by.get(next) ?? []).find((t) => !used[t]);
      if (more === undefined) break;
      k = next; s = more;
    }
    return keys;
  };
  for (let s = 0; s < segs.length; s++) {
    if (used[s]) continue;
    const [a, b] = segs[s]!;
    used[s] = 1;
    const fwd = (by.get(b) ?? []).find((t) => !used[t]), ahead = fwd === undefined ? [] : walk(fwd, b);
    const bwd = (by.get(a) ?? []).find((t) => !used[t]), behind = bwd === undefined ? [] : walk(bwd, a);
    const keys = [...behind.reverse(), a, b, ...ahead];
    out.push(keys.map((k) => pt.get(k)!));
  }
  return out;
}

/** Two storeys of shops: an arcade below (arches on piers), windows above, a cornice and an iron roof; arcades on the back too. */
function arcadeBlock(geo: Geo, F: Frame, L: number, D: number, H: number, wall: RGB, roof: RGB, full: boolean): void {
  box(geo, F, 0, L, 0, D, -1.4, 0.3, PLINTH, 3);
  box(geo, F, 0, L, 0, D, 0.3, H, wall, 3, false);
  box(geo, F, -0.25, L + 0.25, -0.25, D + 0.25, H, H + 0.4, TRIM, 3);
  hipRoof(geo, F, -0.4, L + 0.4, -0.4, D + 0.4, H + 0.4, roof, 0.18);
  const nb = shopBays(L), bw = L / nb;
  for (const [B, back] of [[0, false], [D, true]] as const) {
    if (back && !full) continue;
    const G = back ? new Frame(F.ox + F.ux * L + F.nx * D, F.oz + F.uz * L + F.nz * D, -F.ux, -F.uz, -F.nx, -F.nz, F.y0) : F;
    void B;
    for (let i = 0; i < nb; i++) {
      const ac = (i + 0.5) * bw;
      if (full) {
        arch(geo, G, ac, bw - 1.0, 2.7, DARK, -0.03);
        /* the arch's white ring */
        const r0 = (bw - 1.0) / 2, out = G.dir(0, -1);
        for (let j = 0; j < 8; j++) {
          const t0 = Math.PI - (j / 8) * Math.PI, t1 = Math.PI - ((j + 1) / 8) * Math.PI;
          geo.face([G.P(ac + Math.cos(t0) * r0, -0.05, 2.7 + Math.sin(t0) * r0), G.P(ac + Math.cos(t1) * r0, -0.05, 2.7 + Math.sin(t1) * r0), G.P(ac + Math.cos(t1) * (r0 + 0.22), -0.05, 2.7 + Math.sin(t1) * (r0 + 0.22)), G.P(ac + Math.cos(t0) * (r0 + 0.22), -0.05, 2.7 + Math.sin(t0) * (r0 + 0.22))], TRIM, 3, null, out);
        }
        windowAt(geo, G, ac, H - SHOP_SILL, 0.95, 1.65, 0, true);
      } else onFront(geo, G, ac - (bw - 1) / 2, ac + (bw - 1) / 2, 0.3, 3.4, -0.03, DARK, 4);
    }
    box(geo, G, 0, L, -0.12, 0.05, 4.35, 4.6, TRIM, 3);
  }
}

/** a body of revolution at (x, z) from y0: rings of [radius, height]; the last may close to a point */
function lathe(geo: Geo, x: number, z: number, y0: number, prof: [number, number][], n: number, rgb: RGB, k: number): void {
  const ring = (r: number, h: number): THREE.Vector3[] => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return new THREE.Vector3(x + Math.cos(a) * r, y0 + h, z + Math.sin(a) * r); });
  let prev = ring(prof[0]![0], prof[0]![1]);
  for (let q = 1; q < prof.length; q++) {
    const cur = ring(prof[q]![0], prof[q]![1]);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n, mid = new THREE.Vector3(x, (prev[i]!.y + cur[i]!.y) / 2, z);
      if (prof[q]![0] < 0.01) geo.face([prev[i]!, prev[j]!, cur[0]!], rgb, k, mid);
      else geo.face([prev[i]!, prev[j]!, cur[j]!, cur[i]!], rgb, k, mid);
    }
    prev = cur;
  }
}

/* ───────── footprints ───────── */
function rect(ox: number, oz: number, ux: number, uz: number, nx: number, nz: number, L: number, D: number, shrink: number): number[] {
  const a0 = shrink, a1 = L - shrink, b0 = shrink, b1 = D - shrink;
  return [ox + ux * a0 + nx * b0, oz + uz * a0 + nz * b0, ox + ux * a1 + nx * b0, oz + uz * a1 + nz * b0, ox + ux * a1 + nx * b1, oz + uz * a1 + nz * b1, ox + ux * a0 + nx * b1, oz + uz * a0 + nz * b1];
}
function thick(a: XZ, b: XZ, r: number): number[] {
  const L = Math.hypot(b.x - a.x, b.z - a.z) || 1, nx = (-(b.z - a.z) / L) * r, nz = ((b.x - a.x) / L) * r;
  return [a.x + nx, a.z + nz, b.x + nx, b.z + nz, b.x - nx, b.z - nz, a.x - nx, a.z - nz];
}
function inside(x: number, z: number, P: XZ[]): boolean {
  let on = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i]!, b = P[j]!; if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) on = !on; }
  return on;
}
function insideArr(x: number, z: number, P: number[]): boolean {
  let on = false;
  const n = P.length / 2;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = P[i * 2]!, az = P[i * 2 + 1]!, bx = P[j * 2]!, bz = P[j * 2 + 1]!;
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) on = !on;
  }
  return on;
}
/** two footprints overlap: a corner of one inside the other, or two edges cross */
function polysTouch(A: number[], B: number[]): boolean {
  for (let i = 0; i < A.length; i += 2) if (insideArr(A[i]!, A[i + 1]!, B)) return true;
  for (let i = 0; i < B.length; i += 2) if (insideArr(B[i]!, B[i + 1]!, A)) return true;
  const cross = (ax: number, az: number, bx: number, bz: number, cx: number, cz: number, dx: number, dz: number): boolean => {
    const d1 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d2 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    const d3 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d4 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    return d1 * d2 < 0 && d3 * d4 < 0;
  };
  for (let i = 0; i < A.length; i += 2) for (let j = 0; j < B.length; j += 2) {
    if (cross(A[i]!, A[i + 1]!, A[(i + 2) % A.length]!, A[(i + 3) % A.length]!, B[j]!, B[j + 1]!, B[(j + 2) % B.length]!, B[(j + 3) % B.length]!)) return true;
  }
  return false;
}

const glslRGB = (c: RGB): string => `vec3(${c.map((v) => v.toFixed(3)).join(',')})`;
/** A wall drawn whole with its windows (Geo.wall): every edge is a box as wide as the pixel laid over the pattern (`pulses`, `band`), so near by
    the windows stand sharp, and far off they thin out to the wall's own even tone instead of running together into a dark strip. */
const FACADE_GLSL = /* glsl */ `
      const vec3 PARIS_WALLS[8] = vec3[8](${[...P_WALLS, P_WALLS[0]!, P_WALLS[1]!, P_WALLS[2]!].map(glslRGB).join(',')});
      const vec3 TOWN_WALLS[8] = vec3[8](${[...WALLS, BRICK].map(glslRGB).join(',')});
      const vec3 LOG_WALLS[3] = vec3[3](${[LOG, LOG_OLD, WALLS[1]!].map(glslRGB).join(',')});
      const vec3 cTrim = ${glslRGB(TRIM)}, cGlass = ${glslRGB(GLASS)};
      /* a window's turn to be lit, one of sixteen (Geo.glass reckons the same) */
      float turnOf(vec2 cell, float house) { return (floor(fract(fract(cell.x*.37 + cell.y*.71 + fract(house*7.31))*43.7)*16.) + .5)/16.; }
      float hash1(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      /* the share of a stretch w wide round x that lies in [a,b] of every unit */
      float pulses(float x, float w, float a, float b) {
        w = max(w, 1e-4); vec2 e = vec2(x - .5*w, x + .5*w), s = floor(e)*(b-a) + clamp(fract(e)-a, 0., b-a);
        return clamp((s.y-s.x)/w, 0., 1.);
      }
      float band(float x, float w, float a, float b) { return clamp((min(b,x+.5*w)-max(a,x-.5*w))/max(w,1e-4), 0., 1.); }
      vec3 wallTone(float k, float code, out float kind) {
        int w = int(floor(floor(code*255.+.5)/32.));
        kind = 3.;
        if (k > 9.5 && k < 10.5) { w = min(w,2); kind = w == 2 ? 3. : 1.; return LOG_WALLS[w]; }
        if ((k > 7.5 && k < 8.5) || (k > 11.5 && k < 12.5) || k > 13.5) { if (w == 7) kind = 5.; return TOWN_WALLS[w]; }
        return PARIS_WALLS[w];
      }
      /* p: the place on the wall, wp: the pixel's width there; panes: the share of glass in the pixel, cell: which window */
      vec3 windows(vec3 c, vec2 p, vec2 wp, float k, float code8, out float panes, out vec2 cell) {
        float code = floor(code8*255.+.5), n = mod(code,8.)+1., rows = mod(floor(code/8.),4.)+1., tone = floor(code/32.);
        bool front = k < 7.5, party = k > 8.5 && k < 9.5, logs = k > 9.5 && k < 10.5, yard = k > 13.5, wing = k > 11.5, plain = party || k > 10.5, paris = front || party || (k > 10.5 && !wing);
        /* the wall in metres up (h), in windows along (x) and storeys up (y) */
        float H = paris ? 4.6+3.1*rows : logs ? (rows < 1.5 ? 3.55 : 4.1) : .9+(wing ? 3.6 : 3.7)*rows;
        float foot = logs ? (rows < 1.5 ? -1.4 : 1.1) : yard ? .9 : wing ? -1.2 : -1.6, h = foot + p.y*(H-foot), wh = wp.y*(H-foot);
        float over = paris ? .23 : .48, x = p.x*(n+over) - .5*over, wx = wp.x*(n+over);
        float storey = paris ? 3.1 : logs ? 20. : wing ? 3.6 : 3.7, base = paris ? 4.6 : logs ? 0. : .9, y = (h-base)/storey, wy = wh/storey;
        float a = paris ? .185 : logs ? .19 : .176, b0 = paris ? .16 : logs ? (rows < 1.5 ? .0775 : .0875) : .19, b1 = paris ? .79 : logs ? (rows < 1.5 ? .1375 : .1575) : .676;
        cell = vec2(floor(x), floor(y));
        float blur = smoothstep(.35, 1., max(wx,wy)), id = hash1(vec2(vHouse*1.37, code)), one = hash1(cell + vHouse + code*.31);
        float up = band(h, wh, base, H), along = band(x, wx, 0., n);
        float there = 1., frame = .065;
        if (party) there = id > .62 ? 1. : mix(step(.8,one), .2, blur);           // a party wall: blind but for a window here and there
        else if (plain) there = mix(step(.12,one), .88, blur);
        float inX = pulses(x,wx,.5-a,.5+a), inY = pulses(y,wy,b0,b1)*up*along*there;
        float set = pulses(x,wx,.5-a-frame,.5+a+frame) * pulses(y,wy,b0-(logs ? .008 : .05),b1+(logs ? .008 : .05))*up*along*there;
        float glass = inX*inY;
        vec3 trim = plain ? c*.88 : cTrim;
        if (!paris && !logs && !wing) {
          c = mix(c, ${glslRGB(PLINTH)}, band(h,wh,-2.,.9));
          c = mix(c, cTrim, max(pulses(y,wy,0.,.05)*step(1.,cell.y)*up, band(h,wh,H-.4,H+1.)));
          c = mix(c, cTrim, pulses(x,wx,.5-a-.11,.5+a+.11)*pulses(y,wy,.74,.79)*up*step(1.,cell.y));
        }
        if (logs) c = mix(c, cTrim, max(band(p.x,wp.x,-1.,.03), band(p.x,wp.x,.97,2.)));
        if (front) {
          c = mix(c, cTrim, .8*max(band(h,wh,4.3,4.6), pulses(y,wy,0.,.045)*up));
          c *= 1. - .3*band(h,wh,H-.9,H-.4);
          c = mix(c, cTrim, band(h,wh,H-.4,H+1.));
          if (mod(n+tone,2.) < .5) c = mix(c, ${glslRGB(P_SHUT)}*(.86+.14*pulses(y*28.,wy*28.,.3,1.)), (pulses(x,wx,.5-a-.19,.5-a-.02)+pulses(x,wx,.5+a+.02,.5+a+.19))*pulses(y,wy,b0,b1)*up*along);
        }
        if (party) c *= 1. - .16*pulses(p.x*3.+id,wp.x*3.,.42,.58)*step(id,.62);     // the flues' soot down a blind wall
        c = mix(c, trim, set);
        /* the glass: darker under the head of the opening, a blind or a curtain here and there; the bars of the frame */
        float lx = (fract(x)-.5+a)/(2.*a), ly = (fract(y)-b0)/(b1-b0);
        vec3 g = cGlass * mix(1.35 - .7*smoothstep(.55,1.,ly), 1., blur);
        g = mix(g, vec3(.5,.47,.4), mix(step(.72,one)*step(1.-fract(one*17.)*.8,ly), .1, blur));
        float bars = max(pulses(lx,wx/(2.*a),.46,.54), pulses(ly*3.,3.*wy/(b1-b0),.0,.06))*(1.-.6*blur);
        c = mix(c, g, glass);
        c = mix(c, cTrim*.86, glass*bars*(1.-smoothstep(.3,.8,wx*3.)));
        panes = glass*(1.-.5*bars);
        if (front) {
          /* the ground floor: shops behind their woodwork, a carriage gate in some houses */
          float m = max(1., floor(n*.76+.1)), s = p.x*m, ws = wp.x*m, wood = pulses(s,ws,.07,.93)*band(h,wh,.55,3.95), open = pulses(s,ws,.14,.86)*band(h,wh,1.,3.4);
          float shop = hash1(vec2(floor(s)+.5, vHouse + code)), gate = step(4.,n)*step(.65,id)*step(abs(floor(s)-floor(m*.5)),.1)*(1.-smoothstep(.3,.8,ws));
          vec3 paint = shop < .3 ? ${glslRGB(P_SHOP)} : shop < .55 ? vec3(.2,.27,.22) : shop < .75 ? vec3(.36,.2,.15) : vec3(.42,.38,.3);
          paint = mix(paint, vec3(.29,.25,.2), smoothstep(.3,.9,ws));
          c = mix(c, paint, wood);
          float bar = pulses(s*6.,ws*6.,.0,.1);
          c = mix(c, mix(cGlass*1.25, paint, bar), open*(1.-gate));
          c = mix(c, ${glslRGB(DARK)}, open*gate);
          panes += open*(1.-gate)*(1.-bar);
          if (h < 4.) cell = vec2(floor(s), -1.);
        }
        return c;
      }`;

/** The town's material: the works' surfaces and light (field3d/materials.ts), and the fire of the records by the minute — a wooden
    house chars and sags as it burns and glows at night while it burns; a stone house keeps its walls, sooted, and loses its roof.
    Everything is a function of the minute (uMinute) and of the house's own minute of catching (aBurn.x). */
function cityMaterial(shared: Record<string, THREE.IUniform>): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    uniforms: { ...shared, uMinute: { value: 0 }, uWinLit: { value: 0 } },
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute vec3 color; attribute float aKind; attribute vec4 aBurn; uniform float uMinute;
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK; varying float vB; varying float vWood; varying float vRoof; varying float vUp; flat varying float vHouse;
      void main() {
        vHouse = aBurn.y;
        vC = color; vN = normal; vK = aKind;
        float b = clamp((uMinute - aBurn.x) / 90.0, 0.0, 1.0);
        vec3 p = position;
        float up = max(0.0, p.y - aBurn.y);
        /* a wooden house sags as it burns down to a heap of logs a third of its height */
        if (aBurn.w > 0.5) p.y = aBurn.y + up * (1.0 - 0.66 * smoothstep(0.3, 1.0, b));
        vB = b; vWood = aBurn.w; vUp = up / max(1.0, aBurn.z);
        vRoof = (aKind > 3.5 && aKind < 4.5 && normal.y > 0.25) || (aBurn.w > 0.5 && normal.y > 0.3) ? 1.0 : 0.0;
        vec4 w = modelMatrix * vec4(p, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye;
      uniform sampler2D uShade; uniform float uShadeOn; uniform vec4 uHRect; uniform float uMinute; uniform float uWinLit;
      ${AIR_GLSL}
      ${SURFACE_GLSL}
      varying vec3 vC; varying vec3 vN; varying vec3 vW; varying float vK; varying float vB; varying float vWood; varying float vRoof; varying float vUp; flat varying float vHouse;
      ${FACADE_GLSL}
      /* the age of a town's surfaces, procedurally (no texture in the page): the limewash uneven in tone, stained down from the
         sills and from under the cornice, the plinth knocked to the brick and splashed with the street's mud; boards and logs
         with their grain, gone silver-grey on the side of the weather, moss on the north slopes of plank roofs; the seams of
         plank and iron roofs, rust on the iron. Which of these a source names is in data/research/v58 (the album's sheets);
         the rest is reconstruction, as the house's card says. */
      vec3 aged(vec3 c, vec3 n, vec3 w, float kind, float wood, float d, float hUp) {
        float near = 1.0 - smoothstep(30.0, 450.0, d), up = w.y - groundUnder(w.xz);
        float wall = 1.0 - smoothstep(0.5, 0.8, abs(n.y));
        vec2 t = normalize(vec2(-n.z, n.x) + 1e-5); float u = dot(w.xz, t);
        if (kind > 2.5 && kind < 3.5 && wall > 0.5) {
          c *= 0.94 + 0.1 * mn2(vec2(u * 0.3, w.y * 0.25) + 7.0) + 0.05 * (mn2(vec2(u, w.y) * 4.0) - 0.5) * near;
          float s = fract((up - 2.0) / 3.7) * 3.7, row = floor((up - 2.0) / 3.7);
          float under = smoothstep(0.55, 0.8, mn2(vec2(u * 0.75, row * 3.1))) * exp(-(3.7 - s) / 0.9);
          float eave = smoothstep(2.8, 3.55, s) * 0.6 + smoothstep(0.86, 0.98, hUp) * 0.2;
          float streak = 0.45 + 0.55 * mn2(vec2(u * 5.0, up * 0.35));
          c *= 1.0 - (0.24 * under + 0.14 * eave) * streak;
          float pl = 1.0 - smoothstep(0.5, 0.72, up);
          c = mix(c, c * vec3(0.84, 0.82, 0.8), pl * 0.6);
          c = mix(c, vec3(0.52, 0.36, 0.29), smoothstep(0.7, 0.84, mn2(vec2(u * 1.1, up * 1.6) + 11.0)) * pl * 0.5);
          c = mix(c, vec3(0.27, 0.23, 0.18), (1.0 - smoothstep(0.0, 0.42, up)) * 0.45);
        }
        if (kind > 0.5 && kind < 1.5) {
          if (wall > 0.5) {
            c *= 0.9 + 0.16 * mn2(vec2(u * 0.45, w.y * 24.0)) * near;
            float age = (0.35 + 0.45 * mn2(vec2(u * 0.1, w.y * 0.08) + 3.0)) * (0.6 + 0.4 * clamp(n.z * 0.7 - n.x * 0.5, 0.0, 1.0));
            c = mix(c, vec3(dot(c, vec3(0.34))) * vec3(0.97, 1.0, 1.05) + 0.07, age * 0.75);
            c = mix(c, vec3(0.2, 0.18, 0.14), (1.0 - smoothstep(0.0, 0.5, up)) * 0.5);
          } else if (n.y > 0.3) {
            vec2 e = normalize(vec2(-n.z, n.x) + 1e-5); float ue = dot(w.xz, e);
            c *= 1.0 - 0.2 * smoothstep(0.8, 0.97, fract(ue / 0.24)) * near;
            c = mix(c, vec3(dot(c, vec3(0.34))) * vec3(0.95, 0.98, 1.02) + 0.05, 0.45);
            c = mix(c, vec3(0.21, 0.26, 0.13), smoothstep(0.1, 0.6, -n.z) * smoothstep(0.42, 0.72, mn2(w.xz * 0.55 + 5.0)) * 0.6);
          }
        }
        if (kind > 3.5 && kind < 4.5 && n.y > 0.25 && dot(c, vec3(1.0)) > 0.5) {
          vec2 e = normalize(vec2(-n.z, n.x) + 1e-5); float ue = dot(w.xz, e);
          c = mix(c, c * 1.2, smoothstep(0.9, 0.99, fract(ue / 0.68)) * near);
          c = mix(c, vec3(0.4, 0.24, 0.15), smoothstep(0.62, 0.86, mn2(w.xz * 0.35 + 9.0)) * 0.3);
        }
        return c;
      }
      void main() {
        /* a stone house's roof falls in; a burnt wooden roof is gone */
        if (vRoof > 0.5 && vB > (vWood > 0.5 ? 0.45 : 0.55) + 0.1 * mn2(vW.xz * 0.3)) discard;
        vec3 n = normalize(vN), c = vC;
        if (!gl_FrontFacing) n = -n;
        float d = length(vW - uEye);
        // Project wall courses using the geometric normal, before adding relief.
        float kind = vK, panes = 0.; vec2 cell = vec2(0.), place = fwidth(vC.xy);
        bool drawn = vK > 6.5;
        if (drawn) c = wallTone(vK, vC.b, kind);
        c = aged(c, n, vW, kind, vWood, d, vUp);
        /* the wall's own normal: soot, panes and what they mirror go by it, not by the relief the weather gives the light */
        vec3 flat0 = n;
        c = weathered(c, n, vW, kind, d);
        if (drawn) c = windows(c, vC.xy, place, vK, vC.b, panes, cell);
        /* soot and char: the wood goes black, the stone sooted from the windows up */
        float charK = vWood > 0.5 ? smoothstep(0.08, 0.6, vB) : 0.7 * smoothstep(0.15, 0.8, vB) * (0.45 + 0.55 * smoothstep(0.2, 0.9, vUp));
        /* a burnt stone house: soot in plumes up the face from the windows the fire came out of */
        if (vWood < 0.5 && vB > 0.2) {
          vec2 t3 = normalize(vec2(-flat0.z, flat0.x) + 1e-5); float u3 = dot(vW.xz, t3), up3 = vW.y - groundUnder(vW.xz), s3 = fract((up3 - 2.0) / 3.7) * 3.7;
          float plume = smoothstep(0.5, 0.75, mn2(vec2(u3 * 0.75, floor((up3 - 2.0) / 3.7) * 3.1 + 1.0))) * smoothstep(1.5, 2.4, s3) * (1.0 - smoothstep(2.7, 3.7, s3)) * (0.55 + 0.45 * mn2(vec2(u3 * 4.0, up3 * 0.6)));
          charK = max(charK, plume * smoothstep(0.2, 0.6, vB) * 0.9);
        }
        c = mix(c, vec3(0.05, 0.045, 0.04) * (0.8 + 0.4 * mn2(vW.xz * 2.1 + vW.y)), charK);
        float lit = 1.0;
        if (uShadeOn > 0.5) { vec2 s = vec2(textureSize(uShade, 0)); lit = texture(uShade, ((vW.xz - uHRect.xy) / uHRect.zw + 0.5) / s).r; }
        vec3 col = matt(c, n, vW, lit);
        /* the embers while it burns: flickering by the minute, strongest low down; brighter at night (the print lifts it) */
        float burning = smoothstep(0.05, 0.25, vB) * (1.0 - smoothstep(0.75, 1.0, vB));
        if (burning > 0.0) {
          float fl = 0.6 + 0.4 * mn2(vec2(vW.x + vW.z, vW.y) * 0.8 + uMinute * 0.9);
          col += vec3(1.0, 0.36, 0.08) * burning * fl * (vWood > 0.5 ? 0.9 : 0.35) * (1.0 - 0.6 * vUp);
        }
        // The panes pick up a narrow band of horizon even in the shade.
        // Keep the candle mask independent of the view and the glass response.
        bool pane = vK > 3.5 && vK < 4.5 && abs(flat0.y) < .3 && vC.b > vC.r + .025 && dot(vC,vec3(1.)) < .45 && vB < .05;
        if (pane) panes = 1.;
        if (panes > 0. && vB < .05 && d < 300.) {
          vec3 ray = reflect((vW-uEye)/max(.001,d),flat0);
          float reflected = smoothstep(-.12,.24,ray.y) * (1.-smoothstep(110.,300.,d));
          vec2 face = vec2(dot(vW.xz,normalize(vec2(-flat0.z,flat0.x))), vW.y);
          vec2 paneUV = abs(fract(face*vec2(2.25,1.72))-.5);
          float frame = smoothstep(.40,.49,max(paneUV.x,paneUV.y)) * (1.-smoothstep(24.,68.,d));
          float gleam = pow(max(dot(ray,uSun),0.),104.)*lit;
          col = mix(col,mix(uFog,uSky,.62),.43*reflected*panes);
          col += uSunColour*.55*gleam*panes;
          if (pane) col = mix(col, uSky*.62, .68*frame);
        }
        /* a candle in a window at night: the share of them by the street's record (field3d/life.ts, windows), else by the hour (City.setMinute) */
        if (panes > 0. && uWinLit > .001 && vB < .05) {
          float turn = drawn ? turnOf(cell, vHouse) : (floor(vC.r*255.+.5) - 14.5)/16., far = drawn ? smoothstep(.4,1.2,max(place.x*8.,place.y*4.)) : 0.;
          float flame = (.3 + .2*fract(turn*9.9)) * (1. + .1*sin(uMinute*3. + turn*50.));
          col += vec3(1., .64, .28) * panes * mix(step(turn,uWinLit)*flame, .4*uWinLit, far);
        }
        gl_FragColor = vec4(inAir(col, vW, d), 1.0);
      }`,
  });
}

/* ───────── the river: one smooth sheet over the measured water ───────── */
/** The sheet over a town's river as field3d/river.ts reads it: a mesh (S × S per cell of the grid) where the water's share is about
    a third and more, at the river's level, lifted a little; its edge fades by the share, and the banks rise through it there. */
export function buildWater(g: Ground, shared: Record<string, THREE.IUniform>, S = 5): THREE.Mesh | null {
  const { cols, rows } = g, river = g.river ?? riverOf(g);
  if (!river) return null;
  const { share, level: lev } = river;
  const at = (arr: Float32Array, gx: number, gz: number): number => {
    const i = Math.min(cols - 2, Math.max(0, Math.floor(gx))), j = Math.min(rows - 2, Math.max(0, Math.floor(gz))), fx = gx - i, fz = gz - j;
    /* the four corners in a fixed order, without an array a call (this runs for every vertex of the water) */
    let s = 0, w = 0;
    const o = j * cols + i, v00 = arr[o]!, v10 = arr[o + 1]!, v01 = arr[o + cols]!, v11 = arr[o + cols + 1]!;
    const w00 = (1 - fx) * (1 - fz), w10 = fx * (1 - fz), w01 = (1 - fx) * fz, w11 = fx * fz;
    if (!Number.isNaN(v00)) { s += v00 * w00; w += w00; }
    if (!Number.isNaN(v10)) { s += v10 * w10; w += w10; }
    if (!Number.isNaN(v01)) { s += v01 * w01; w += w01; }
    if (!Number.isNaN(v11)) { s += v11 * w11; w += w11; }
    return w > 0 ? s / w : NaN;
  };
  const pos: number[] = [], shr: number[] = [], idx: number[] = [];
  const vid = new Map<number, number>();
  const vert = (gx: number, gz: number): number => {
    const key = Math.round(gx * S) * 100000 + Math.round(gz * S);
    const had = vid.get(key);
    if (had !== undefined) return had;
    const x = g.x0 + gx * g.dx, z = g.z0 + gz * g.dz, L = at(lev, gx, gz);
    const y = (Number.isNaN(L) ? g.heightAt(x, z) - LIFT : L) + LIFT - g.curve * (x * x + z * z);
    const id = pos.length / 3;
    pos.push(x, y, z); shr.push(at(share, gx, gz));
    vid.set(key, id);
    return id;
  };
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < cols - 1; i++) {
    const k = j * cols + i;
    if (Math.max(share[k]!, share[k + 1]!, share[k + cols]!, share[k + cols + 1]!) < 0.2) continue;
    for (let b = 0; b < S; b++) for (let a = 0; a < S; a++) {
      const gx0 = i + a / S, gz0 = j + b / S, gx1 = i + (a + 1) / S, gz1 = j + (b + 1) / S;
      if (Math.max(at(share, gx0, gz0), at(share, gx1, gz0), at(share, gx0, gz1), at(share, gx1, gz1)) < 0.3) continue;
      const v0 = vert(gx0, gz0), v1 = vert(gx1, gz0), v2 = vert(gx0, gz1), v3 = vert(gx1, gz1);
      idx.push(v0, v2, v1, v1, v2, v3);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('aShare', new THREE.Float32BufferAttribute(shr, 1));
  geo.setIndex(pos.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
  geo.computeBoundingSphere();
  const mat = new THREE.ShaderMaterial({
    uniforms: shared, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `attribute float aShare; varying float vS; varying vec3 vW;
      void main() { vS = aShare; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform vec3 uSunColour; uniform vec3 uSky; uniform vec3 uGround; uniform vec3 uFog; uniform float uFogDensity; uniform vec3 uEye; uniform float uTime;
      ${AIR_GLSL}
      ${PILOT_SURFACES}
      varying float vS; varying vec3 vW;
      void main() {
        float d = length(vW - uEye);
        /* small slow ripples: a function of the clock (uTime is the battle's own seconds), so a frame is the same however it was reached */
        vec2 p = vW.xz;
      #ifdef WINTER_SQUARE
        /* the river under the ice (field3d/capitals/winter.ts asks for it; reconstruction): snow laid along the wind, swept off in places to the dark
           ice with its cracks, broken ice heaved up by the banks and in a few ridges across; still, whatever the water's clock says */
        float span = length(fwidth(p));
        vec2 lee = vec2(dot(p,vec2(.92,.39)), dot(p,vec2(-.39,.92)));
        float broad = surfNoise(p*.013+4.)*.6 + surfNoise(p*.047+9.)*.4;
        /* drifts: low waves a dozen metres long across the wind's way, broken into short crests by a second set; next is their height a step
           towards the sun, so the slope away from it is shaded */
        vec2 q1 = lee*vec2(.105,.21) + 2.6*vec2(surfNoise(p*.031+17.), broad), q2 = lee*vec2(.27,.62) + 1.8*surfNoise(p*.09+5.);
        vec2 to = 1.5*vec2(dot(uSun.xz,vec2(.92,.39)), dot(uSun.xz,vec2(-.39,.92)));
        float small = 1.-smoothstep(.7,2.6,span);
        float drift = surfNoise(q1)*.68 + .32*mix(.5,surfNoise(q2),small);
        float next = surfNoise(q1+to*vec2(.105,.21))*.68 + .32*mix(.5,surfNoise(q2+to*vec2(.27,.62)),small);
        float fine = mix(.5, surfNoise(lee*vec2(.4,2.3)), 1.-smoothstep(.2,.9,span));
        float cover = smoothstep(.355,.475, broad*.6 + drift*.3 + .1*fine);
        float rate = length(vec2(dFdx(vS), dFdy(vS))) / max(0.001, span);
        float bank = max(0., vS - ${EDGE.toFixed(2)}) / max(rate, 0.002);
        float heave = max(smoothstep(1.,4.,bank)*(1.-smoothstep(8.,18.,bank))*smoothstep(.4,.6,surfNoise(p*.052+21.)),
                          (1.-smoothstep(.006,.02,abs(surfNoise(p*.0085+31.)-.5)))*smoothstep(.36,.5,surfNoise(p*.021+3.)));
        vec2 slab = p*.62 + 1.4*vec2(surfNoise(p*.4), surfNoise(p*.4+8.));
        float tilt = mix(.5, surfHash(floor(slab)), 1.-smoothstep(.5,2.2,span));
        float crack = (1.-smoothstep(.004,.016+.02*span,abs(surfNoise(p*.075+13.)-.5)))*(1.-smoothstep(.6,2.5,span));
        vec3 snowC = vec3(.77,.837,.90) * (.95 + .1*(broad-.5) + .34*(drift-next) + .05*(fine-.5));
        vec3 iceC = mix(vec3(.27,.35,.40), vec3(.43,.53,.58), surfNoise(p*.17+2.)) + .2*crack;
        vec3 base = mix(iceC, snowC, cover);
        base = mix(base, mix(vec3(.45,.58,.66), vec3(.87,.93,.98), tilt), heave*.85);
        float lit = sunShadow(vW + vec3(0.,.3,0.));
        vec3 col = base * (uSky*.85 + uSunColour*lit*min(uSun.y/max(uSun.y,.08),2.2)*.55*step(0.,uSun.y));
        vec3 v = normalize(uEye - vW), ray = reflect(-v, normalize(vec3(.03*(fine-.5), 1., .03*(tilt-.5))));
        vec3 sky = mix(mix(uFarAir,uFog,clamp(.5+.5*dot(ray.xz,uSun.xz),0.,1.)), uSky*vec3(.67,.84,1.), smoothstep(0.,.62,abs(ray.y)));
        col = mix(col, sky, (1.-cover)*(1.-heave)*(.12+.6*waterFresnel(max(0.,v.y))));
        float a = smoothstep(0.3, 0.55, vS);
      #else
        vec2 grad = riverNormal(p, uTime) * (1.0 - smoothstep(40.0, 700.0, d));
        // Broad swells remain visible beyond the fine, filtered capillary waves.
        vec2 q = p + 11. * vec2(surfNoise(p * .037 + 3.), surfNoise(p * .037 + 17.));   // no lattice of the noise seen from above
        float swell = .6 * surfNoise(vec2(q.x*.94 + q.y*.34, q.y*.94 - q.x*.34) * vec2(.094,.32) - vec2(.06,.18)*uTime)
                    + .4 * surfNoise(vec2(q.x*.64 - q.y*.77, q.y*.64 + q.x*.77) * vec2(.13,.41) + vec2(.11,.07)*uTime) - .5;
        grad += vec2(.037,.081)*swell*(1.-smoothstep(1.,22.,length(fwidth(p))));
        vec3 n = normalize(vec3(grad.x, 1.0, grad.y));
        vec3 v = normalize(uEye - vW);
        // The sky is lighter at the horizon, darkening towards the
        // zenith. A ripple moves both its reflection and the sun streak.
        vec3 ray = reflect(-v,n);
        float fres = waterFresnel(dot(n,v));
        float facing = clamp(.5+.5*dot(ray.xz,uSun.xz),0.,1.);
        vec3 horizon = mix(uFarAir,uFog,facing);
        vec3 sky = mix(horizon,uSky*vec3(.67,.84,1.),smoothstep(.0,.62,abs(ray.y)));
        // Approximate the opposite bank at grazing angles without a reflection pass.
        float bankLine = surfNoise(ray.xz*72.);
        float skyline = 1.-smoothstep(.004, .025+.025*bankLine,abs(ray.y));
        sky = mix(sky, mix(uGround,uFarAir,.32+.23*bankLine), skyline*.72);
        float shelter = 1.-smoothstep(.38,.82,vS);
        vec3 deep = vec3(.14,.25,.26) * uSky;
        float shine = clamp(dot(ray,uSun),0.,1.);
        float glitter = waterGlint(shine);
        vec3 col = mix(deep,sky,fres) * (1.-.32*shelter);
        col += uSunColour * glitter * sunShadow(vW+n*.2) * smoothstep(-.01,.05,uSun.y);
        /* Shoreline inferred from the blurred river mask. Approximate its width in
           metres from the local coverage gradient; no extra geometry or surveyed edge. */
        float rate = length(vec2(dFdx(vS), dFdy(vS))) / max(0.001, length(fwidth(p)));
        float bank = max(0., vS - ${EDGE.toFixed(2)}) / max(rate, 0.002);   // from the bank's own line (field3d/river.ts)
        float lap = surfNoise(p * .31 + 5.) * .6 + surfNoise(p * 1.15 - vec2(uTime * 0.1, 0.0)) * .4;
        float foam = foamEdge(bank, lap) * smoothstep(.42, .7, surfNoise(p * .11 + 2.));   // here and there, not a seam all along
        col *= .69 + .31*smoothstep(.1,2.9,bank);
        col = mix(col, sky * 0.90 + uSunColour * 0.24, .42 * foam * (1.0 - smoothstep(25.0, 170.0, d)));
        float a = smoothstep(0.3, 0.55, vS);
      #endif
        gl_FragColor = vec4(inAir(col, vW, d), a * 0.96);
      }`,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.renderOrder = 1;
  return mesh;
}
