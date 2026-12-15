/* globe/earth.ts — the earth itself: relief baked into the map's look, then lit by the sun of the scene.

   The relief comes as a pyramid of pictures beside the page (tools/globe_tiles.py → img/relief/globe/): level 0, the whole earth in
   one light picture, read before the first frame; level 1, the whole earth four times sharper in 32 tiles of 45°; level 2, the era's
   theatre sixteen times sharper in tiles of 22.5°. A tile of levels 1 and 2 is read when it is in the frame and the camera is near
   enough for its detail to tell; it is baked alone into its level's picture (its margins give the very pixels a bake of the whole
   would) and fades in. A tile no longer wanted fades out, and its place is cleared. Which tiles are shown is a function of the
   camera alone: once a frame's tiles are in, the frame is the same however the film came to it. */
import * as THREE from 'three';
import { llToVec, vecToLl } from '../core/math';
import { BAKE_FRAG, CLEAR_FRAG, EARTH_FRAG, EARTH_VERT, QUAD_VERT } from './shaders';

const TILE_DEG = 22.5;          // level 2: the atlas's close tiles, 16 columns by 8 rows, 1024 px each
const L1 = { cols: 8, rows: 4, px: 512 };   // level 1: 45° tiles of the 4096 × 2048 earth
const MARGIN = 16;              // px of a tile's own level round each tile of levels 1 and 2
const FADE_S = 0.45;
/** Under this distance of the camera (km) a level's detail tells on the screen. */
const NEAR_KM = { high: 20000, near: 7000 };

export interface Theatre { west: number; east: number; south: number; north: number }

/** Of the tiles `from`–`to` that a theatre's span `a`–`b` (degrees) touches, the run of at most two that covers most of it (the
    first such run on a tie). tools/globe_tiles.py cuts the same tiles. */
export function closeTiles(from: number, to: number, a: number, b: number, span: (k: number) => [number, number]): [number, number] {
  if (to - from <= 1) return [from, to];
  const cover = (k: number): number => { const [x0, x1] = span(k); return Math.max(0, Math.min(x1, b) - Math.max(x0, a)); };
  let best = from;
  for (let i = from + 1; i < to; i++) if (cover(i) + cover(i + 1) > cover(best) + cover(best + 1) + 1e-9) best = i;
  return [best, best + 1];
}

function load(url: string): Promise<THREE.Texture> {
  return new THREE.TextureLoader().loadAsync(url).then((t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; });
}

/** A rectangle in uv (u0, v0, u1, v1), v from the south. */
type Rect = [number, number, number, number];
interface Tile {
  key: string; level: 1 | 2; c: number; r: number;
  /** where it lies on the whole earth's uv, and in its level's picture (px, from the picture's lower left) */
  world: Rect; px: { x: number; y: number; w: number; h: number };
  /** its picture: not asked for, on its way, in (until baked, or kept as the hillshade of the theatre's tiles) */
  src: THREE.Texture | null; reading: boolean; failed: boolean;
  /** its place in its level's picture: empty, or baked from its picture */
  baked: boolean;
  want: boolean; fade: number;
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
  private near: THREE.WebGLRenderTarget | null = null;
  private nearBlock = { c0: 0, r0: 0, cols: 0, rows: 0 };
  private readonly fadeHigh = new THREE.DataTexture(new Uint8Array(L1.cols * L1.rows * 4), L1.cols, L1.rows);
  private fadeNear = new THREE.DataTexture(new Uint8Array(4), 1, 1);
  private readonly tiles = new Map<string, Tile>();
  private last = 0;
  private changed = false;
  private readonly v = new THREE.Vector3();
  private readonly d = new THREE.Vector3();

  constructor() {
    const blank = new THREE.DataTexture(new Uint8Array(4), 1, 1);
    blank.needsUpdate = true;
    for (const t of [this.fadeHigh, this.fadeNear]) { t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.needsUpdate = true; }
    this.material = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERT, fragmentShader: EARTH_FRAG,
      uniforms: {
        baked: { value: null }, bakedHigh: { value: blank }, fadeHigh: { value: this.fadeHigh }, highOn: { value: 0 },
        bakedNear: { value: blank }, fadeNear: { value: this.fadeNear }, nearRect: { value: new THREE.Vector4(0, 0, 1, 1) }, nearOn: { value: 0 },
        sun: { value: new THREE.Vector3(1, 0, 0) }, camP: { value: new THREE.Vector3() },
        haze: { value: new THREE.Vector3(0.7, 0.6, 0.5) }, tint: { value: new THREE.Vector3(0.56, 0.52, 0.42) },
        snow: { value: 0 }, saturation: { value: 1 }, exposure: { value: 1 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 128), this.material);
    const v4 = (): { value: THREE.Vector4 } => ({ value: new THREE.Vector4(0, 0, 1, 1) });
    this.bakeMat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT, fragmentShader: BAKE_FRAG, depthTest: false, depthWrite: false,
      uniforms: { map: { value: null }, shade: { value: null }, texel: { value: new THREE.Vector2() }, spread: { value: 2.2 }, rect: v4(), mapRect: v4(), shadeWorld: v4(), shadeTex: v4() },
    });
    this.clearMat = new THREE.ShaderMaterial({ vertexShader: QUAD_VERT, fragmentShader: CLEAR_FRAG, depthTest: false, depthWrite: false });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.bakeMat);
    this.quad.frustumCulled = false;
    this.quadScene.add(this.quad);
  }

  get uniforms(): THREE.ShaderMaterial['uniforms'] { return this.material.uniforms; }
  /** A tile the frame wants is still on its way, or one is fading: the page keeps drawing (or, a test, keeps waiting). */
  get pending(): boolean { for (const t of this.tiles.values()) if (t.want && !t.baked && !t.failed) return true; return false; }
  get fading(): boolean { for (const t of this.tiles.values()) if (t.px.w && (t.fade !== (t.want && t.baked ? 1 : 0) || (t.fade === 0 && t.baked && !t.want))) return true; return false; }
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
    pic.dispose();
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
    /* level 2: the theatre's tiles, at most two by two, in one picture over it */
    if (theatre && max >= 2048) {
      const col = (lng: number): number => Math.min(15, Math.max(0, Math.floor((lng + 180) / TILE_DEG)));
      const row = (lat: number): number => Math.min(7, Math.max(0, Math.floor((90 - lat) / TILE_DEG)));
      const [c0, c1] = closeTiles(col(theatre.west), col(theatre.east), theatre.west, theatre.east, (k) => [k * TILE_DEG - 180, (k + 1) * TILE_DEG - 180]);
      const [r0, r1] = closeTiles(row(theatre.north), row(theatre.south), theatre.south, theatre.north, (k) => [90 - (k + 1) * TILE_DEG, 90 - k * TILE_DEG]);
      const cols = c1 - c0 + 1, rows = r1 - r0 + 1;
      this.nearBlock = { c0, r0, cols, rows };
      this.near = this.target(cols * 1024, rows * 1024, false);
      this.fadeNear.dispose();
      this.fadeNear = new THREE.DataTexture(new Uint8Array(cols * rows * 4), cols, rows);
      this.fadeNear.magFilter = THREE.NearestFilter; this.fadeNear.minFilter = THREE.NearestFilter; this.fadeNear.needsUpdate = true;
      this.material.uniforms.fadeNear!.value = this.fadeNear;
      this.material.uniforms.bakedNear!.value = this.near.texture;
      (this.material.uniforms.nearRect!.value as THREE.Vector4).set((c0 * TILE_DEG) / 360, 1 - (r1 + 1) / 8, ((c1 + 1) * TILE_DEG) / 360, 1 - r0 / 8);
      this.material.uniforms.nearOn!.value = 1;
      for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) {
        this.tiles.set(`2:${c}_${r}`, { key: `2:${c}_${r}`, level: 2, c, r, world: [c / 16, 1 - (r + 1) / 8, (c + 1) / 16, 1 - r / 8],
          px: { x: (c - c0) * 1024, y: (r1 - r) * 1024, w: 1024, h: 1024 }, src: null, reading: false, failed: false, baked: false, want: false, fade: 0 });
      }
      /* the level-1 tiles the theatre lies on carry its hillshade */
      for (const t of [...this.tiles.values()]) if (t.level === 2) this.parentOf(t);
    }
    this.last = performance.now() / 1000;
    onStep(1);
  }

  /** Each frame: which tiles the camera wants, their reading, their fading, the clearing of those no longer wanted. */
  update(camera: THREE.PerspectiveCamera, distanceKm: number): void {
    const now = performance.now() / 1000, dt = Math.min(0.1, Math.max(0, now - this.last));
    this.last = now;
    this.changed = false;
    if (!this.tiles.size) return;
    const seen = this.inView(camera);
    let high = false, near = false;
    for (const t of this.tiles.values()) {
      if (t.px.w === 0) continue;                 /* a hillshade only (a device without level 1) */
      t.want = seen.has(t.key) && (t.level === 1 ? distanceKm < NEAR_KM.high : distanceKm < NEAR_KM.near);
      if (t.want && !t.baked && !t.failed) this.read(t);
      const goal = t.want && t.baked ? 1 : 0;
      if (t.fade !== goal) {
        t.fade = goal > t.fade ? Math.min(goal, t.fade + dt / FADE_S) : Math.max(goal, t.fade - dt / FADE_S);
        if (t.level === 1) high = true; else near = true;
      } else if (goal === 0 && t.baked && !t.want) {
        /* faded out: its place goes back to empty, so that the picture holds only what a frame wants */
        this.clear(t);
      }
    }
    if (high) this.writeFades(1);
    if (near) this.writeFades(2);
  }

  /** The tiles a camera sees: those its rays through a grid of the screen meet, and those with a point in the frame. */
  private inView(camera: THREE.PerspectiveCamera): Set<string> {
    const seen = new Set<string>();
    const add = (lat: number, lng: number): void => {
      const c1 = Math.min(L1.cols - 1, Math.max(0, Math.floor((lng + 180) / 45))), r1 = Math.min(L1.rows - 1, Math.max(0, Math.floor((90 - lat) / 45)));
      seen.add(`1:${c1}_${r1}`);
      const c2 = Math.min(15, Math.max(0, Math.floor((lng + 180) / TILE_DEG))), r2 = Math.min(7, Math.max(0, Math.floor((90 - lat) / TILE_DEG)));
      seen.add(`2:${c2}_${r2}`);
    };
    const o = camera.position;
    for (let i = 0; i <= 12; i++) for (let j = 0; j <= 8; j++) {
      this.v.set(i / 6 - 1, j / 4 - 1, 0.5).unproject(camera);
      this.d.copy(this.v).sub(o).normalize();
      const b = o.dot(this.d), disc = b * b - (o.lengthSq() - 1);
      if (disc < 0) continue;
      const t = -b - Math.sqrt(disc);
      if (t <= 0) continue;
      this.v.copy(o).addScaledVector(this.d, t);
      const at = vecToLl([this.v.x, this.v.y, this.v.z]);
      add(at.lat, at.lng);
    }
    /* a tile smaller than the grid's step, or seen only at the limb: a point of it on the near side (p · eye > 1) inside the frame */
    for (const t of this.tiles.values()) {
      if (t.px.w === 0 || seen.has(t.key)) continue;
      const [u0, v0, u1, v1] = t.world;
      for (let i = 0; i <= 4 && !seen.has(t.key); i++) for (let j = 0; j <= 4; j++) {
        const p = llToVec((v0 + (v1 - v0) * j / 4) * 180 - 90, (u0 + (u1 - u0) * i / 4) * 360 - 180);
        this.v.set(p[0], p[1], p[2]);
        if (this.v.dot(o) <= 1) continue;
        this.v.project(camera);
        if (Math.abs(this.v.x) <= 1.02 && Math.abs(this.v.y) <= 1.02 && this.v.z < 1) { seen.add(t.key); break; }
      }
    }
    return seen;
  }

  /** A wanted tile's picture is asked for (and, for level 2, the level-1 tile under it, whose hillshade it is baked with), after the
   *  frame that wanted it is drawn (the first screen is weighed up to its first frame); it is baked when all of it is in. */
  private read(t: Tile): void {
    const parent = t.level === 2 ? this.parentOf(t) : null;
    if (t.src && (!parent || parent.src)) { this.tryBake(t); return; }
    for (const k of [t, parent]) {
      if (!k || k.src || k.reading || k.failed) continue;
      k.reading = true;
      void Promise.resolve().then(() => load(`${this.base}globe/${k.level}/${k.c}_${k.r}.jpg`)).then((tex) => {
        k.reading = false; k.src = tex;
        /* the tiles waiting for this picture: itself, and the theatre's tiles on it */
        for (const w of this.tiles.values()) if (w.want && !w.baked && (w === k || (w.level === 2 && this.parentOf(w) === k))) this.tryBake(w);
        if (!k.baked) this.release(k);
        this.changed = true;
      }, (e: unknown) => { k.reading = false; k.failed = true; console.warn(`Плитка рельефа ${k.key} не загрузилась.`, e); });
    }
  }
  /** The level-1 tile a level-2 tile lies on: its hillshade. */
  private parentOf(t: Tile): Tile | null {
    if (t.level === 1) return null;
    const c = Math.floor(t.c / 2), r = Math.floor(t.r / 2);
    let p = this.tiles.get(`1:${c}_${r}`) ?? this.tiles.get(`h:${c}_${r}`);
    if (!p) {
      /* a device without level 1 still reads the theatre's hillshade from level 1's tiles */
      p = { key: `h:${c}_${r}`, level: 1, c, r, world: [c / 8, 1 - (r + 1) / 4, (c + 1) / 8, 1 - r / 4], px: { x: 0, y: 0, w: 0, h: 0 },
        src: null, reading: false, failed: false, baked: false, want: false, fade: 0 };
      this.tiles.set(p.key, p);
    }
    return p;
  }
  /** A level-1 tile under the theatre keeps its picture once read: its hillshade is the theatre tiles'. */
  private keeps(t: Tile): boolean {
    if (t.level !== 1) return false;
    for (const k of this.tiles.values()) if (k.level === 2 && this.parentOf(k) === t) return true;
    return false;
  }
  private tryBake(t: Tile): void {
    const target = t.level === 1 ? this.high : this.near;
    if (!this.renderer || !target || !t.src || t.baked || t.px.w === 0) return;
    const ext = (w: Rect): Rect => [w[0] - MARGIN / 4096, w[1] - MARGIN / 2048, w[2] + MARGIN / 4096, w[3] + MARGIN / 2048];
    if (t.level === 1) {
      /* the relief's 512 px and its margins over its hillshade's: 544 × 1088 */
      const w = L1.px + 2 * MARGIN, h = 2 * w, m = MARGIN / w, mh = MARGIN / h;
      this.bake(target, t.px, t.src, t.src, [m, 0.5 + mh, 1 - m, 1 - mh], t.world, ext(t.world), [0, 0, 1, 0.5], [1 / w, 1 / h]);
    } else {
      const p = this.parentOf(t)!;
      if (!p.src) return;                        /* its hillshade is still on its way: baked when that comes */
      const w = 1024 + 2 * MARGIN, m = MARGIN / w;
      this.bake(target, t.px, t.src, p.src, [m, m, 1 - m, 1 - m], t.world, ext(p.world), [0, 0, 1, 0.5], [1 / w, 1 / w]);
    }
    t.baked = true;
    this.release(t);
    this.changed = true;
  }
  private release(t: Tile): void {
    if (t.src && !this.keeps(t)) { t.src.dispose(); t.src = null; }
  }
  private clear(t: Tile): void {
    const target = t.level === 1 ? this.high : this.near;
    if (target) this.draw(target, t.px, this.clearMat);
    t.baked = false;
    this.changed = true;
  }
  private writeFades(level: 1 | 2): void {
    const tex = level === 1 ? this.fadeHigh : this.fadeNear, data = tex.image.data as Uint8Array;
    for (const t of this.tiles.values()) {
      if (t.level !== level || t.px.w === 0) continue;
      const x = level === 1 ? t.c : t.c - this.nearBlock.c0;
      const y = level === 1 ? L1.rows - 1 - t.r : this.nearBlock.rows - 1 - (t.r - this.nearBlock.r0);
      const k = (y * tex.image.width + x) * 4;
      data[k] = data[k + 1] = data[k + 2] = data[k + 3] = Math.round(t.fade * 255);
    }
    tex.needsUpdate = true;
  }

  private target(w: number, h: number, wrap: boolean): THREE.WebGLRenderTarget {
    const target = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false,
      wrapS: wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    });
    target.texture.anisotropy = Math.min(8, this.renderer?.capabilities.getMaxAnisotropy() ?? 1);
    this.targets.push(target);
    return target;
  }
  /** One bake: `mapRect` of the relief's picture onto `px` of the target, which is `rect` of the earth; the hillshade is `shadeTex` of
   *  its picture and covers `shadeWorld` of the earth; `texel` is a pixel of the relief's picture in its uv. */
  private bake(target: THREE.WebGLRenderTarget, px: Tile['px'], map: THREE.Texture, shade: THREE.Texture, mapRect: Rect, rect: Rect, shadeWorld: Rect, shadeTex: Rect, texel: [number, number], spread = 2.2): void {
    const u = this.bakeMat.uniforms;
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
    for (const t of this.tiles.values()) t.src?.dispose();
    this.tiles.clear();
    this.fadeHigh.dispose(); this.fadeNear.dispose();
    this.bakeMat.dispose(); this.clearMat.dispose(); this.quad.geometry.dispose();
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
