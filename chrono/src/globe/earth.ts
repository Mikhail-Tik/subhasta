/* globe/earth.ts — the earth itself: relief baked once into the map's look, then lit by the sun of the scene. */
import * as THREE from 'three';
import { BAKE_FRAG, EARTH_FRAG, EARTH_VERT, QUAD_VERT } from './shaders';

const TILE_DEG = 22.5;          // the close tiles of the atlas: 16 columns by 8 rows, 1024 px each

export interface Theatre { west: number; east: number; south: number; north: number }

/** Of the tiles `from`–`to` that a theatre's span `a`–`b` (degrees) touches, the run of at most two that covers most of it (the
    first such run on a tie). tools/pack.mjs ships the same tiles beside the artifact's page. */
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
function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => { const i = new Image(); i.onload = () => resolve(i); i.onerror = () => reject(new Error(`не загрузилось: ${url}`)); i.src = url; });
}

export class Earth {
  readonly mesh: THREE.Mesh;
  private readonly material: THREE.ShaderMaterial;
  private targets: THREE.WebGLRenderTarget[] = [];

  constructor() {
    this.material = new THREE.ShaderMaterial({
      vertexShader: EARTH_VERT, fragmentShader: EARTH_FRAG,
      uniforms: {
        baked: { value: null }, bakedNear: { value: null }, nearRect: { value: new THREE.Vector4(0, 0, 1, 1) }, nearOn: { value: 0 },
        sun: { value: new THREE.Vector3(1, 0, 0) }, camP: { value: new THREE.Vector3() },
        haze: { value: new THREE.Vector3(0.7, 0.6, 0.5) }, tint: { value: new THREE.Vector3(0.56, 0.52, 0.42) },
        snow: { value: 0 }, saturation: { value: 1 }, exposure: { value: 1 },
      },
    });
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 256, 128), this.material);
  }

  get uniforms(): THREE.ShaderMaterial['uniforms'] { return this.material.uniforms; }

  /** Reads the relief, bakes the whole earth and, sharper, the theatre of the era; then lets the sources go. */
  async build(renderer: THREE.WebGLRenderer, base: string, theatre: Theatre | null, light: boolean, onStep: (done: number) => void): Promise<void> {
    const [relief, ink] = await Promise.all([load(`${base}relief-4k.jpg`), load(`${base}ink-4k.jpg`)]);
    onStep(0.6);
    const max = renderer.capabilities.maxTextureSize;
    const w = !light && max >= 4096 ? 4096 : 2048;
    const whole = this.bake(renderer, relief, ink, w, w / 2, new THREE.Vector4(0, 0, 1, 1), true);
    this.material.uniforms.baked!.value = whole.texture;
    onStep(0.75);
    if (theatre && max >= 2048) {
      try {
        const near = await this.bakeTheatre(renderer, base, ink, theatre);
        this.material.uniforms.bakedNear!.value = near.target.texture;
        this.material.uniforms.nearRect!.value.copy(near.rect);
        this.material.uniforms.nearOn!.value = 1;
      } catch (e) {
        console.warn('Плитки близкого рельефа не загрузились; остаётся общий рельеф.', e);
      }
    }
    relief.dispose(); ink.dispose();
    onStep(1);
  }

  private bake(renderer: THREE.WebGLRenderer, map: THREE.Texture, shade: THREE.Texture, w: number, h: number, rect: THREE.Vector4, wrap: boolean): THREE.WebGLRenderTarget {
    const target = new THREE.WebGLRenderTarget(w, h, {
      minFilter: THREE.LinearMipmapLinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: true, depthBuffer: false,
      wrapS: wrap ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping, wrapT: THREE.ClampToEdgeWrapping,
    });
    target.texture.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
    const material = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT, fragmentShader: BAKE_FRAG, depthTest: false, depthWrite: false,
      uniforms: { map: { value: map }, shade: { value: shade }, texel: { value: new THREE.Vector2(1 / w, 1 / h) }, rect: { value: rect } },
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const scene = new THREE.Scene().add(quad);
    const before = renderer.getRenderTarget();
    renderer.setRenderTarget(target);
    renderer.render(scene, new THREE.Camera());
    renderer.setRenderTarget(before);
    quad.geometry.dispose(); material.dispose();
    this.targets.push(target);
    return target;
  }

  /** The close tiles that cover the era's theatre, at most two by two, joined and baked in the same look. A theatre wider than two
      tiles (a cartridge whose frame runs from Paris to Moscow) gets the two columns and the two rows that cover most of it. */
  private async bakeTheatre(renderer: THREE.WebGLRenderer, base: string, ink: THREE.Texture, t: Theatre): Promise<{ target: THREE.WebGLRenderTarget; rect: THREE.Vector4 }> {
    const col = (lng: number): number => Math.min(15, Math.max(0, Math.floor((lng + 180) / TILE_DEG)));
    const row = (lat: number): number => Math.min(7, Math.max(0, Math.floor((90 - lat) / TILE_DEG)));
    const [c0, c1] = closeTiles(col(t.west), col(t.east), t.west, t.east, (k) => [k * TILE_DEG - 180, (k + 1) * TILE_DEG - 180]);
    const [r0, r1] = closeTiles(row(t.north), row(t.south), t.south, t.north, (k) => [90 - (k + 1) * TILE_DEG, 90 - k * TILE_DEG]);
    const cols = c1 - c0 + 1, rows = r1 - r0 + 1;
    const jobs: Promise<{ img: HTMLImageElement; x: number; y: number }>[] = [];
    for (let c = c0; c <= c1; c++) for (let r = r0; r <= r1; r++) jobs.push(loadImage(`${base}hd/${c}_${r}.jpg`).then((img) => ({ img, x: (c - c0) * 1024, y: (r - r0) * 1024 })));
    const tiles = await Promise.all(jobs);
    const canvas = document.createElement('canvas');
    canvas.width = cols * 1024; canvas.height = rows * 1024;
    const ctx = canvas.getContext('2d')!;
    for (const tile of tiles) ctx.drawImage(tile.img, tile.x, tile.y);
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    const rect = new THREE.Vector4((c0 * TILE_DEG) / 360, 1 - (r1 + 1) / 8, ((c1 + 1) * TILE_DEG) / 360, 1 - r0 / 8);
    const target = this.bake(renderer, map, ink, canvas.width, canvas.height, rect, false);
    map.dispose();
    return { target, rect };
  }

  dispose(): void {
    for (const t of this.targets) t.dispose();
    this.targets = [];
    this.mesh.geometry.dispose();
    this.material.dispose();
  }
}
