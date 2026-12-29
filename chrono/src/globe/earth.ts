/* globe/earth.ts — the earth itself: relief baked into the map's look, then lit by the sun of the scene.

   The relief comes as a pyramid of pictures beside the page. Level 0 (tools/globe_tiles.py → img/relief/globe/0.jpg), the whole
   earth in one light picture, is read before the first frame; level 1, the whole earth four times sharper in 32 tiles of 45°, as
   the camera comes nearer. Levels 2 to 6 (tools/globe_fine.py → img/relief/globe/fine/<k>/<c>_<r>.jpg, listed in fine.json) are
   tiles of 45° / 2^k in 512 px, from ≈ 2.4 km a pixel over all the land down to ≈ 150 m round the places of the epoch: each
   frame asks, for points across the screen, how much ground a pixel of the screen covers there, and wants the finest tile that
   is not finer than that (or the finest the list has there). Wanted tiles are baked, one each, into the places of one picture
   (`fine`, 8 × 4 places of 512 px; 4 × 2 on a light device) and drawn over the coarser levels, coarse to fine, each fading in;
   a tile no longer wanted fades out and gives its place to the next. Which tiles are shown is a function of the camera alone:
   once a frame's tiles are in, the frame is the same however the film came to it. */
import * as THREE from 'three';
import { llToVec, vecToLl } from '../core/math';
import { BAKE_FRAG, CLEAR_FRAG, EARTH_FRAG, EARTH_VERT, QUAD_VERT } from './shaders';
import { Later, fetchRetry } from '../core/retry';

const L1 = { cols: 8, rows: 4, px: 512 };   // level 1: 45° tiles of the 4096 × 2048 earth
const MARGIN = 16;              // px of a tile's own level round each tile of levels 1 to 6
const FADE_S = 0.45;
// At most four decoded tiles (9 MiB) between globe frames, even while
// the 1:1 view borrows the WebGL context and stops drawing the globe.
const READ_AHEAD = 4;
/** Under this distance of the camera (km) level 1's detail tells on the screen. */
const NEAR_KM = { high: 20000 };
/** Levels 2–6: 45° / 2^k a tile, 512 px; the places for them in one picture (desktop, light device). */
/* level 7 (≈80 m a pixel) is in the list only over a few towns (tools/globe_water.py --deep: Petersburg's delta, board A-39), and
   asked for only on a ladder's town (`Earth.deep`); elsewhere the ray finds no tile of 7 and takes 6, as it takes 5 where 6 is missing */
const FINE = { px: 512, levels: [2, 3, 4, 5, 6, 7], slots: { cols: 8, rows: 4 }, lightSlots: { cols: 4, rows: 2 } };
export const MAX_SLOTS = 32;
/** km of ground a pixel of a level-k tile covers north–south */
export const kmPerPx = (k: number): number => ((k === 1 ? 45 : 45 / 2 ** k) / FINE.px) * 111.32;   /* level 1: 45° in 512 px */
/** The finest level not finer than the screen needs, where a pixel of the screen covers `footprintKm`: a tile may be drawn at up
 *  to 1.5 times its size before it is the blur it was meant to cure. */
export function levelFor(footprintKm: number): number {
  for (const k of [1, ...FINE.levels]) if (kmPerPx(k) <= footprintKm * 1.5) return k;
  return FINE.levels[FINE.levels.length - 1]!;
}
/** The tile of level k under a point: its column from 180° W and its row from the north pole. */
export function tileAt(k: number, lat: number, lng: number): { c: number; r: number } {
  const d = 45 / 2 ** k, n = Math.round(360 / d), m = Math.round(180 / d);
  return { c: Math.min(n - 1, Math.max(0, Math.floor((lng + 180) / d))), r: Math.min(m - 1, Math.max(0, Math.floor((90 - lat) / d))) };
}

export interface Theatre { west: number; east: number; south: number; north: number }


/** A picture of the relief as a texture. Decoded off the page's thread where the browser can (createImageBitmap, turned over as
 *  an image is for WebGL, so the texture keeps `flipY` off and reads the same): an <img> was decoded and turned over on the page's
 *  thread on the frame that sent it to the GPU, a stop of the globe each time a tile came in while it turned (D-42). */
let bitmaps = typeof createImageBitmap === 'function';
function load(url: string): Promise<THREE.Texture> {
  const done = (t: THREE.Texture): THREE.Texture => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  const img = (): Promise<THREE.Texture> => new THREE.TextureLoader().loadAsync(url).then(done);
  if (!bitmaps) return img();
  return fetchRetry(url).then((r) => { if (!r.ok) throw new Error(`${r.status} ${url}`); return r.blob(); })
    .then((blob) => createImageBitmap(blob, { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).then((bmp) => {
      const t = new THREE.Texture(bmp);
      t.flipY = false;
      t.needsUpdate = true;
      return done(t);
    }, () => { bitmaps = false; return img(); }));   /* a browser without these options: the <img> way, from then on */
}
/** A texture let go, and its decoded picture with it (a bitmap holds its pixels until closed). */
function free(t: THREE.Texture): void {
  t.dispose();
  const bmp = t.image as { close?: () => void } | null;
  if (bmp && typeof bmp.close === 'function') bmp.close();
}

/** A rectangle in uv (u0, v0, u1, v1), v from the south. */
type Rect = [number, number, number, number];
interface Tile {
  key: string; level: number; c: number; r: number;
  /** where it lies on the whole earth's uv, and in its level's picture (px, from the picture's lower left) */
  world: Rect; px: { x: number; y: number; w: number; h: number };
  /** its picture: not asked for, on its way, in (until baked, or kept as the hillshade of the theatre's tiles) */
  src: THREE.Texture | null; reading: boolean; failed: boolean;
  /** after a failed read, when it may be tried again (core/retry.ts: 2 s, doubling to a minute) */
  later?: Later;
  /** its place in its level's picture: empty, or baked from its picture */
  baked: boolean;
  want: boolean; fade: number;
  /** levels 2–6: its place in the fine picture, and how much the frame wants it (the more points of the screen, the more) */
  slot?: number; weight?: number;
}

export class Earth {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private readonly bakeMat: THREE.ShaderMaterial;
  private readonly clearMat: THREE.ShaderMaterial;
  private readonly quad: THREE.Mesh;
  private readonly quadScene = new THREE.Scene();
  private targets: THREE.WebGLRenderTarget[] = [];
  private renderer: THREE.WebGLRenderer | null = null;
  private base = '';
  private high: THREE.WebGLRenderTarget | null = null;
  private fine: THREE.WebGLRenderTarget | null = null;
  private fineGrid = FINE.slots;
  private slots: (Tile | null)[] = [];
  /** the tiles of levels 2–6 the list has: `k:c_r` → present; null until the list is read */
  private fineList: Set<string> | null = null;
  private fineAsked = false;
  /** level 7 is asked for only while a ladder stands over its town (Stage.riversQuiet): the globe's own flights pass over Petersburg
   *  at heights where 7 would be wanted, and baking its tiles on the way costs frames the flight needs (smooth.mjs, 29 Dec) */
  deep = false;
  private looks = 0;
  private readonly listLater = new Later();
  /** may a tile be read: never failed, or its pause after a failure is over */
  private open(t: Tile): boolean { return !t.failed || !!t.later?.ready(performance.now()); }
  private readonly fadeHigh = new THREE.DataTexture(new Uint8Array(L1.cols * L1.rows * 4), L1.cols, L1.rows);
  private readonly buffer = new THREE.Vector2();
  private readonly tiles = new Map<string, Tile>();
  private last = 0;
  private changed = false;
  private reading = 0;
  private readonly v = new THREE.Vector3();
  private readonly d = new THREE.Vector3();

  constructor() {
    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.needsUpdate = true;
    for (const t of [this.fadeHigh]) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true; }
    this.material = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERT, fragmentShader: EARTH_FRAG,
      uniforms: {
        baked: { value: null }, bakedHigh: { value: blank }, fadeHigh: { value: this.fadeHigh }, highOn: { value: 0 },
        fineAtlas: { value: blank }, fineOn: { value: 0 },
        fineRect: { value: Array.from({ length: MAX_SLOTS }, () => new THREE.Vector4(0, 0, 0, 0)) },
        fineAt: { value: Array.from({ length: MAX_SLOTS }, () => new THREE.Vector4(0, 0, 0, 0)) },
        fineFade: { value: new Array<number>(MAX_SLOTS).fill(0) },
        fineEdge: { value: Array.from({ length: MAX_SLOTS }, () => new THREE.Vector4(0, 0, 0, 0)) },
        sun: { value: new THREE.Vector3(1, 0, 0) }, camP: { value: new THREE.Vector3() },
        haze: { value: new THREE.Vector3(0.7, 0.6, 0.5) }, tint: { value: new THREE.Vector3(0.56, 0.52, 0.42) },
        snowLine: { value: 90 }, saturation: { value: 1 }, exposure: { value: 1 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 128), this.material);
    const v4 = (): { value: THREE.Vector4 } => ({ value: new THREE.Vector4(0, 0, 1, 1) });
    this.bakeMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT, fragmentShader: BAKE_FRAG, depthTest: false, depthWrite: false,
      uniforms: { map: { value: null }, shade: { value: null }, texel: { value: new THREE.Vector2() }, spread: { value: 2.2 }, coastK: { value: 1 }, rect: v4(), mapRect: v4(), shadeWorld: v4(), shadeTex: v4(),
        shadeStep: { value: new THREE.Vector2(1 / 4096, 1 / 2048) } },
    });
    this.clearMat = new THREE.ShaderMaterial({ vertexShader: QUAD_VERT, fragmentShader: CLEAR_FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bakeMat);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  get uniforms(): THREE.ShaderMaterial['uniforms'] { return this.material.uniforms; }
  /** A tile the frame wants is still on its way, or one is fading: the page keeps drawing (or, a test, keeps waiting). */
  get pending(): boolean {
    for (const t of this.tiles.values()) if (t.want && !t.baked && !t.failed && (t.level === 1 ? t.px.w > 0 : t.slot !== undefined)) return true;
    return !!this.fine && this.fineAsked && !this.fineList;
  }
  get fading(): boolean {
    for (const t of this.tiles.values()) {
      if (t.level === 1) { if (t.px.w && (t.fade !== (t.want && t.baked ? 1 : 0) || (t.fade === 0 && t.baked && !t.want))) return true; }
      else if (t.slot !== undefined && t.fade !== (t.want && t.baked ? 1 : 0)) return true;
    }
    return false;
  }
  /** Something came in since the last frame: draw again. */
  get refining(): boolean { return this.changed || this.fading; }

  /** Reads level 0 and bakes the whole earth from it; makes ready the pictures of levels 1 and 2, empty until their tiles come. */
  async build(renderer: THREE.WebGLRenderer, base: string, theatre: Theatre | null, light: boolean, onStep: (done: number) => void): Promise<void> {
    this.renderer = renderer; this.base = base;
    const pic = await load(`${base}globe/0.jpg`);
    onStep(0.7);
    /* level 0: the relief 2048 × 1024 over the hillshade 1024 × 512 (its left half) in one picture of 2048 × 1536 */
    const whole = this.target(2048, 1024, true);
    /* the look-round of the water and the rivers covers the same ground as at 4096 px: half the pixels at 2048 */
    this.bake(whole, { x: 0, y: 0, w: 2048, h: 1024 }, pic, pic, [0, 1 / 3, 1, 1], [0, 0, 1, 1], [0, 0, 1, 1], [0, 0, 0.5, 1 / 3], [1 / 2048, 1 / 1536], 1.1);
    free(pic);
    this.material.uniforms.baked!.value = whole.texture;
    const max = renderer.capabilities.maxTextureSize;
    /* level 1 where the device has the room for a 4096 × 2048 picture */
    if (!light && max >= 4096) {
      this.high = this.target(4096, 2048, true);
      this.material.uniforms.bakedHigh!.value = this.high.texture;
      this.material.uniforms.highOn!.value = 1;
      for (let c = 0; c < L1.cols; c++) for (let r = 0; r < L1.rows; r++) {
        this.tiles.set(`1:${c}_${r}`, { key: `1:${c}_${r}`, level: 1, c, r, world: [c / 8, 1 - (r + 1) / 4, (c + 1) / 8, 1 - r / 4],
          px: { x: c * L1.px, y: (L1.rows - 1 - r) * L1.px, w: L1.px, h: L1.px }, src: null, reading: false, failed: false, baked: false, want: false, fade: 0 });
      }
    }
    /* levels 2–6: one picture of places for the tiles the camera wants, empty until they come */
    if (max >= 2048) {
      this.fineGrid = !light && max >= 4096 ? FINE.slots : FINE.lightSlots;
      this.fine = this.target(this.fineGrid.cols * FINE.px, this.fineGrid.rows * FINE.px, false, false);
      this.slots = new Array<Tile | null>(this.fineGrid.cols * this.fineGrid.rows).fill(null);
      this.material.uniforms.fineAtlas!.value = this.fine.texture;
      this.material.uniforms.fineOn!.value = 1;
    }
    void theatre;
    this.last = performance.now() / 1000;
    onStep(1);
  }

  /** Each frame: which tiles the camera wants, their reading, their fading, the clearing of those no longer wanted. */
  update(camera: THREE.PerspectiveCamera, distanceKm: number): void {
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - this.last));
    this.last = now;
    this.changed = false;
    if (!this.tiles.size && !this.fine) return;
    const { seen, fine } = this.inView(camera, distanceKm);
    let high = false, slotsMoved = false;
    for (const t of this.tiles.values()) {
      if (t.level !== 1 || t.px.w === 0) continue;   /* the fine tiles below; a hillshade-only tile is never drawn */
      t.want = seen.has(t.key) && distanceKm < NEAR_KM.high;
      if (!t.want && t.src) this.drop(t);
      if (t.want && !t.baked && this.open(t)) this.read(t);
      const goal = t.want && t.baked ? 1 : 0;
      if (t.fade !== goal) {
        t.fade = goal > t.fade ? Math.min(goal, t.fade + dt / FADE_S) : Math.max(goal, t.fade - dt / FADE_S);
        high = true;
      } else if (goal === 0 && t.baked && !t.want) this.clear(t);
    }
    if (this.fine) slotsMoved = this.updateFine(fine, dt);
    if (high) this.writeFades();
    if (slotsMoved) this.writeSlots();
  }

  /** Levels 2–6: the wanted tiles get places (the most wanted first), are read and baked, fade in; the others fade out and give
   *  their places back. True when a place's tile or fading changed (the uniforms are written again). */
  private updateFine(want: Map<string, number>, dt: number): boolean {
    let moved = false;
    for (const t of this.tiles.values()) if (t.level >= 2) { t.want = want.has(t.key); t.weight = want.get(t.key) ?? 0; }
    /* a new wanted tile is known by its key; the list says whether it exists at all */
    for (const [key, weight] of want) {
      if (this.tiles.has(key)) continue;
      const [k, cr] = key.split(':'), [c, r] = cr!.split('_').map(Number) as [number, number], level = Number(k), d = 45 / 2 ** level;
      const u0 = (c * d) / 360, u1 = ((c + 1) * d) / 360, v1 = 1 - (r * d) / 180, v0 = 1 - ((r + 1) * d) / 180;
      this.tiles.set(key, { key, level, c, r, world: [u0, v0, u1, v1], px: { x: 0, y: 0, w: FINE.px, h: FINE.px }, src: null, reading: false, failed: false, baked: false, want: true, fade: 0, weight });
    }
    /* places: the tiles already in one keep it; the most wanted of the rest take the free ones, or those of tiles faded out */
    const wanted = [...this.tiles.values()].filter((t) => t.level >= 2 && t.want && this.open(t)).sort((p, q) => (q.weight ?? 0) - (p.weight ?? 0) || p.level - q.level);
    for (const t of wanted.slice(0, this.slots.length)) {
      if (t.slot !== undefined) continue;
      let free = this.slots.findIndex((x) => x === null);
      if (free < 0) free = this.slots.findIndex((x) => !!x && !x.want && x.fade === 0);
      if (free < 0) break;
      const old = this.slots[free];
      if (old) { old.slot = undefined; old.baked = false; this.drop(old); }
      this.slots[free] = t; t.slot = free;
      const sc = free % this.fineGrid.cols, sr = Math.floor(free / this.fineGrid.cols);
      t.px = { x: sc * FINE.px, y: sr * FINE.px, w: FINE.px, h: FINE.px };
      moved = true;
    }
    for (const t of this.slots) {
      if (!t) continue;
      if (!t.want && t.src) this.drop(t);
      if (t.want && !t.baked && this.open(t)) this.read(t);
      const goal = t.want && t.baked ? 1 : 0;
      if (t.fade !== goal) {
        t.fade = goal > t.fade ? Math.min(goal, t.fade + dt / FADE_S) : Math.max(goal, t.fade - dt / FADE_S);
        moved = true;
      }
    }
    /* tiles neither wanted nor placed are forgotten (their pictures were let go once baked) */
    for (const t of [...this.tiles.values()]) if (t.level >= 2 && !t.want && t.slot === undefined && !t.reading) { this.drop(t); this.tiles.delete(t.key); }
    return moved;
  }
  private drop(t: Tile): void { if (t.src) free(t.src); t.src = null; }

  /** The uniforms of the fine places, coarse to fine, so that a finer tile is drawn over a coarser one. */
  private writeSlots(): void {
    const u = this.material.uniforms, rect = u.fineRect!.value as THREE.Vector4[], at = u.fineAt!.value as THREE.Vector4[], fade = u.fineFade!.value as number[];
    const edge = u.fineEdge!.value as THREE.Vector4[];
    /* coarse to fine, and within a level always in the same order (by row, then column), never by place in the picture: where two
       tiles of a level meet, the pixel on the seam is the later one's, and which place a tile took depends on how the film came */
    const placed = this.slots.filter((t): t is Tile => !!t && t.baked).sort((p, q) => p.level - q.level || p.r - q.r || p.c - q.c);
    const W = this.fineGrid.cols * FINE.px, H = this.fineGrid.rows * FINE.px;
    /* a side with no tile of the same level beside it fades into the level under it, so the finer tile has no hard edge */
    const shown = new Set(placed.filter((t) => t.fade > 0).map((t) => t.key));
    const open = (t: Tile, dc: number, dr: number): number => {
      const n = Math.round(360 / (45 / 2 ** t.level));
      return shown.has(`${t.level}:${(t.c + dc + n) % n}_${t.r + dr}`) ? 0 : 1;
    };
    for (let i = 0; i < MAX_SLOTS; i++) {
      const t = placed[i];
      if (!t) { fade[i] = 0; continue; }
      rect[i]!.set(...t.world);
      at[i]!.set(t.px.x / W, t.px.y / H, FINE.px / W, FINE.px / H);
      edge[i]!.set(open(t, -1, 0), open(t, 0, 1), open(t, 1, 0), open(t, 0, -1));   /* west, south, east, north */
      fade[i] = t.fade;
    }
    this.changed = true;
  }

  /** The tiles a camera sees: level 1's, those its rays through a grid of the screen meet, and those with a point in the frame;
   *  levels 2–6, for each ray, the tile the ground there needs, weighted by the rays that want it (the middle of the screen more). */
  private inView(camera: THREE.PerspectiveCamera, distanceKm: number): { seen: Set<string>; fine: Map<string, number> } {
    const seen = new Set<string>(), fine = new Map<string, number>();
    const o = camera.position;
    const rows = this.renderer ? this.renderer.getDrawingBufferSize(this.buffer).y : 1080;
    const perPx = (2 * Math.tan((camera.fov * Math.PI) / 360)) / Math.max(1, rows) / camera.zoom;
    const list = this.fineList;
    /* the list is asked for after the first frames (the first screen does not carry it: the close levels are never wanted that soon) */
    if (this.fine && !this.fineAsked && distanceKm < 9000 && ++this.looks > 3 && this.listLater.ready(performance.now())) this.askList();
    const GX = 16, GY = 10;
    for (let i = 0; i <= GX; i++) for (let j = 0; j <= GY; j++) {
      this.v.set((2 * i) / GX - 1, (2 * j) / GY - 1, 0.5).unproject(camera);
      this.d.copy(this.v).sub(o).normalize();
      const b = o.dot(this.d), disc = b * b - (o.lengthSq() - 1);
      if (disc < 0) continue;
      const t = -b - Math.sqrt(disc);
      if (t <= 0) continue;
      this.v.copy(o).addScaledVector(this.d, t);
      const at = vecToLl([this.v.x, this.v.y, this.v.z]);
      const c1 = Math.min(L1.cols - 1, Math.max(0, Math.floor((at.lng + 180) / 45))), r1 = Math.min(L1.rows - 1, Math.max(0, Math.floor((90 - at.lat) / 45)));
      seen.add(`1:${c1}_${r1}`);
      if (!list) continue;
      /* the ground a pixel covers here: the distance along the ray, times a pixel's angle, widened by the slant of the ground */
      const slant = Math.max(0.2, -this.d.dot(this.v));
      const km = (t * 6371 * perPx) / Math.sqrt(slant);
      for (let k = Math.min(levelFor(km), this.deep ? 7 : 6); k >= 2; k--) {
        const { c, r } = tileAt(k, at.lat, at.lng), key = `${k}:${c}_${r}`;
        if (!list.has(key)) continue;
        const middle = 1 + 2 * (1 - Math.hypot((2 * i) / GX - 1, (2 * j) / GY - 1) / Math.SQRT2);
        fine.set(key, (fine.get(key) ?? 0) + middle);
        break;
      }
    }
    /* a level-1 tile smaller than the grid's step, or seen only at the limb: a point of it on the near side inside the frame */
    for (const t of this.tiles.values()) {
      if (t.level !== 1 || t.px.w === 0 || seen.has(t.key)) continue;
      const [u0, v0, u1, v1] = t.world;
      for (let i = 0; i <= 4 && !seen.has(t.key); i++) for (let j = 0; j <= 4; j++) {
        const p = llToVec((v0 + (v1 - v0) * j / 4) * 180 - 90, (u0 + (u1 - u0) * i / 4) * 360 - 180);
        this.v.set(p[0], p[1], p[2]);
        if (this.v.dot(o) <= 1) continue;
        this.v.project(camera);
        if (Math.abs(this.v.x) <= 1.02 && Math.abs(this.v.y) <= 1.02 && this.v.z < 1) { seen.add(t.key); break; }
      }
    }
    return { seen, fine };
  }
  /** The list of the fine tiles, read once the camera first comes near enough to want one; a page without it has levels 0–1. */
  private askList(): void {
    this.fineAsked = true;
    void fetchRetry(`${this.base}globe/fine.json`).then((r) => (r.ok ? r.json() : null)).then((m: { tiles?: Record<string, string[]> } | null) => {
      const set = new Set<string>();
      for (const [k, list] of Object.entries(m?.tiles ?? {})) for (const cr of list) set.add(`${k}:${cr}`);
      this.fineList = set;
      this.changed = true;
    }, () => { this.fineAsked = false; this.listLater.failed(performance.now()); });   /* asked again later, not left at levels 0–1 */
  }

  /** Network completions never touch GL. Only a globe frame can bake a decoded
   *  tile, after revisiting the camera's demand and the tile's atlas slot. */
  private read(t: Tile): void {
    if (t.src) { this.tryBake(t); return; }
    if (t.reading || this.reading >= READ_AHEAD || !this.open(t)) return;
    this.reading++;
    t.failed = false;
    t.reading = true;
    const url = t.level === 1 ? `${this.base}globe/1/${t.c}_${t.r}.jpg` : `${this.base}globe/fine/${t.level}/${t.c}_${t.r}.jpg`;
    void Promise.resolve().then(() => load(url)).then((tex) => {
      this.reading--;
      t.reading = false;
      if (this.tiles.get(t.key) !== t) { free(tex); return; }
      if (t.want && !t.baked) t.src = tex;
      else free(tex);
      this.changed = true;
      t.later?.done();
    }, (e: unknown) => {
      this.reading--;
      t.reading = false;
      if (this.tiles.get(t.key) !== t) return;
      this.changed = true;
      t.failed = true;
      (t.later ??= new Later()).failed(performance.now());   /* a dropped connection: tried again later, never given up for the session */
      if (t.later.tries === 1) console.warn(`Плитка рельефа ${t.key} не загрузилась, пробую ещё раз.`, e);
    });
  }
  private tryBake(t: Tile): void {
    const target = t.level === 1 ? this.high : this.fine;
    if (!this.renderer || !target || !t.src || t.baked || t.px.w === 0 || (t.level >= 2 && t.slot === undefined)) return;
    const cols = t.level === 1 ? 4096 : 360 / (45 / 2 ** t.level) * FINE.px, rows = cols / 2;
    const ext = (w: Rect): Rect => [w[0] - MARGIN / cols, w[1] - MARGIN / rows, w[2] + MARGIN / cols, w[3] + MARGIN / rows];
    /* the relief's 512 px and its margins over its hillshade's: 544 × 1088 */
    const w = FINE.px + 2 * MARGIN, h = 2 * w, m = MARGIN / w, mh = MARGIN / h;
    const step: [number, number] = t.level === 1 ? [1 / 4096, 1 / 2048] : [1 / cols, 1 / rows];
    /* the deep level (7, a town's delta at some 80 m a pixel, its water already laid from the land cover by tools/globe_water.py): a
       look-round of 2.2 pixels made the shores a wide pale rim stepped by the picture's own pixels; there the look-round is tight and
       the coast a hint (board A-39) */
    const deep = t.level >= 7;
    this.bakeMat.uniforms.coastK!.value = deep ? 0.3 : 1;
    this.bake(target, t.px, t.src, t.src, [m, 0.5 + mh, 1 - m, 1 - mh], t.world, ext(t.world), [0, 0, 1, 0.5], [1 / w, 1 / h], deep ? 1.1 : 2.2, step);
    this.bakeMat.uniforms.coastK!.value = 1;
    t.baked = true;
    this.drop(t);
    this.changed = true;
    if (t.level >= 2) this.writeSlots();
  }
  private clear(t: Tile): void {
    if (this.high) this.draw(this.high, t.px, this.clearMat);
    t.baked = false;
    this.changed = true;
  }
  private writeFades(): void {
    const tex = this.fadeHigh, data = tex.image.data as Uint8Array;
    for (const t of this.tiles.values()) {
      if (t.level !== 1 || t.px.w === 0) continue;
      const k = ((L1.rows - 1 - t.r) * tex.image.width + t.c) * 4;
      data[k] = data[k + 1] = data[k + 2] = data[k + 3] = Math.round(t.fade * 255);
    }
    tex.needsUpdate = true;
  }

  private target(w: number, h: number, wrap: boolean, mips = true): THREE.WebGLRenderTarget {
    const target = new THREE.WebGLRenderTarget(w, h, {
      /* the fine picture has no mipmaps: its places are separate tiles (a mip would mix neighbours), each drawn near its own size */
      minFilter: mips ? THREE.LinearMipmapLinearFilter : THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: mips, depthBuffer: false,
      wrapS: wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    });
    target.texture.anisotropy = Math.min(8, this.renderer?.capabilities.getMaxAnisotropy() ?? 1);
    this.targets.push(target);
    return target;
  }
  /** One bake: `mapRect` of the relief's picture onto `px` of the target, which is `rect` of the earth; the hillshade is `shadeTex` of
   *  its picture and covers `shadeWorld` of the earth; `texel` is a pixel of the relief's picture in its uv. */
  private bake(target: THREE.WebGLRenderTarget, px: Tile['px'], map: THREE.Texture, shade: THREE.Texture, mapRect: Rect, rect: Rect, shadeWorld: Rect, shadeTex: Rect, texel: [number, number], spread = 2.2, shadeStep: [number, number] = [1 / 4096, 1 / 2048]): void {
    const u = this.bakeMat.uniforms;
    (u.shadeStep!.value as THREE.Vector2).set(shadeStep[0], shadeStep[1]);
    u.map!.value = map; u.shade!.value = shade;
    (u.texel!.value as THREE.Vector2).set(texel[0], texel[1]);
    u.spread!.value = spread;
    (u.mapRect!.value as THREE.Vector4).set(...mapRect);
    (u.rect!.value as THREE.Vector4).set(...rect);
    (u.shadeWorld!.value as THREE.Vector4).set(...shadeWorld);
    (u.shadeTex!.value as THREE.Vector4).set(...shadeTex);
    this.draw(target, px, this.bakeMat);
    u.map!.value = null; u.shade!.value = null;
  }
  private draw(target: THREE.WebGLRenderTarget, px: Tile['px'], material: THREE.ShaderMaterial): void {
    const r = this.renderer!;
    this.quad.material = material;
    target.viewport.set(px.x, px.y, px.w, px.h);
    target.scissor.set(px.x, px.y, px.w, px.h);
    target.scissorTest = true;
    const before = r.getRenderTarget(), clear = r.autoClear;
    r.autoClear = false;
    r.setRenderTarget(target);
    r.render(this.quadScene, new THREE.Camera());
    r.setRenderTarget(before);
    r.autoClear = clear;
    target.scissorTest = false;
    target.viewport.set(0, 0, target.width, target.height);
    target.scissor.set(0, 0, target.width, target.height);
  }

  dispose(): void {
    for (const t of this.targets) t.dispose();
    this.targets = [];
    for (const t of this.tiles.values()) this.drop(t);
    this.tiles.clear();
    this.fadeHigh.dispose();
    this.slots = [];
    this.bakeMat.dispose(); this.clearMat.dispose(); this.quad.geometry.dispose();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
