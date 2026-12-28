/* field3d/planlaid.ts — the drawing of a plan of the time laid on the land itself (board F-42; the author's word of 24 Dec 2026:
   «…план будет экстраполировать на реальную землю»; of 25 Dec: «Да, ищем план 1812 года»).

   The plan is the French survey of the field of 1812 (Pressat, Chevrier, Regnault) as far as the package has it: the cells of
   the ground's own grid the sheet marks as wood, and the land the sheet covers (field3d/plan1812.ts `SurveyLayer`, written by
   tools/survey_1812.py from fig. 90 of the study of 2023; tie ±59 m). Spread on the ground, the sheet's woods show on the land
   in its own green ink, hatched, and a brown line runs along the edge of what it surveyed.

   One mesh on the ground's grid, built when the sheet is spread and thrown away when it is folded. It follows the land as the
   land is drawn — the canopy of a far wood is raised by the terrain's shader (field3d/ground.ts), and this layer is raised with
   it by the same rule and the same uniforms — and lies a hand's breadth over it. Nothing here is a fact of its own: the cells
   are the survey's. */
import * as THREE from 'three';
import type { Ground } from './ground';
import type { SurveyLayer } from './plan1812';

type Cells = Pick<SurveyLayer, 'covered' | 'wood'>;

/** the box of the ground's grid the sheet covers (cells, inclusive); null for a sheet that covers nothing */
export function sheetBox(sv: Cells, cols: number, rows: number): { i0: number; i1: number; j0: number; j1: number } | null {
  let i0 = cols, i1 = -1, j0 = rows, j1 = -1;
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) if (sv.covered[j * cols + i]) { if (i < i0) i0 = i; if (i > i1) i1 = i; if (j < j0) j0 = j; if (j > j1) j1 = j; }
  return i1 < 0 ? null : { i0, i1, j0, j1 };
}

/** The sheet as a mesh on the ground's own grid: a corner at every cell of its box (one cell of margin, so that the edge of the
 *  sheet falls inside the mesh), each with how much wood the sheet draws there and whether the sheet covers it; triangles only
 *  where a corner is on the sheet. */
export function laidGeometry(sv: Cells, g: Pick<Ground, 'cols' | 'rows' | 'x0' | 'z0' | 'dx' | 'dz' | 'heightAt'>): THREE.BufferGeometry | null {
  const b = sheetBox(sv, g.cols, g.rows);
  if (!b) return null;
  const i0 = Math.max(0, b.i0 - 1), i1 = Math.min(g.cols - 1, b.i1 + 1), j0 = Math.max(0, b.j0 - 1), j1 = Math.min(g.rows - 1, b.j1 + 1);
  const w = i1 - i0 + 1, h = j1 - j0 + 1, pos = new Float32Array(w * h * 3), wood = new Float32Array(w * h), on = new Float32Array(w * h);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const k = j * w + i, c = (j + j0) * g.cols + (i + i0), x = g.x0 + (i + i0) * g.dx, z = g.z0 + (j + j0) * g.dz;
    pos[k * 3] = x; pos[k * 3 + 1] = g.heightAt(x, z); pos[k * 3 + 2] = z;
    on[k] = sv.covered[c] ? 1 : 0; wood[k] = sv.covered[c] ? sv.wood[c]! : 0;
  }
  const index: number[] = [];
  for (let j = 0; j < h - 1; j++) for (let i = 0; i < w - 1; i++) {
    const a = j * w + i, r = a + 1, d = a + w, e = d + 1;
    if (on[a]! + on[r]! + on[d]! + on[e]! > 0) index.push(a, d, r, r, d, e);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aWood', new THREE.BufferAttribute(wood, 1));
  geo.setAttribute('aOn', new THREE.BufferAttribute(on, 1));
  geo.setIndex(index);
  return geo;
}

/* the lift is the terrain's own (TERRAIN_VS): a far wood's canopy, 18 m, from the same texture by the same distances */
const VS = /* glsl */ `
uniform sampler2D uLand; uniform vec4 uGrid; uniform vec3 uEye; uniform float uTreeR;
attribute float aWood; attribute float aOn;
varying float vWood; varying float vOn; varying vec3 vW;
void main() {
  vec4 w = modelMatrix * vec4(position, 1.0);
  vec2 size = vec2(textureSize(uLand, 0));
  float wood = textureLod(uLand, ((w.xz - uGrid.xy) / uGrid.zw + 0.5) / size, 0.0).r;
  float d = length(w.xyz - uEye);
  w.y += smoothstep(0.4, 0.85, wood) * 18.0 * smoothstep(uTreeR * 0.78, uTreeR * 1.02, d) + 0.45 + d * 0.0015;
  vWood = aWood; vOn = aOn; vW = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const FS = /* glsl */ `
uniform vec3 uEye; uniform vec3 uFog; uniform float uFogDensity; uniform float uK;
varying float vWood; varying float vOn; varying vec3 vW;
void main() {
  if (vOn < 0.02) discard;
  float d = length(vW - uEye);
  float far = smoothstep(350.0, 1300.0, d);
  /* the land the sheet covers takes the tone of its paper: the sheet is seen to lie there */
  vec3 col = vec3(0.93, 0.88, 0.76);
  float a = 0.36;
  /* the sheet's wood: a wash of its green, hatched in dark ink nine metres apart (far off the hatch runs together), and an
     inked line round each wood — the land's own woods are green on green, a drawn sign is not */
  float w = smoothstep(0.3, 0.58, vWood);
  float hatch = 1.0 - smoothstep(0.2, 0.34, abs(fract((vW.x + vW.z) / 9.0) - 0.5));
  col = mix(col, vec3(0.5, 0.63, 0.4), w * 0.9);
  col = mix(col, vec3(0.07, 0.15, 0.07), w * mix(hatch, 0.42, far));
  a = max(a, w * mix(0.5 + 0.4 * hatch, 0.74, far));
  float rim = (1.0 - smoothstep(0.0, 0.14, abs(vWood - 0.44))) * step(0.04, vWood);
  col = mix(col, vec3(0.06, 0.12, 0.06), rim * 0.85); a = max(a, rim * 0.85);
  /* the edge of the land the sheet surveyed: a broad line of red-brown ink */
  float edge = smoothstep(0.02, 0.16, vOn) * (1.0 - smoothstep(0.42, 0.66, vOn));
  col = mix(col, vec3(0.46, 0.16, 0.08), edge); a = max(a, edge * 0.92);
  col = mix(col, uFog, clamp(1.0 - exp(-uFogDensity * uFogDensity * d * d), 0.0, 1.0) * 0.8);
  gl_FragColor = vec4(col, a * uK);
}`;

/** The sheet laid on the land. `update` once a frame: it comes up as it is spread and fades as it is folded; false when it has
 *  faded out and may be thrown away. */
export class PlanLaid {
  readonly mesh: THREE.Mesh;
  private readonly k = { value: 0 };
  /** `land`: the terrain material's own uniforms (uLand, uGrid, uEye, uTreeR, uFog, uFogDensity are read, none is written) */
  constructor(geometry: THREE.BufferGeometry, land: Record<string, THREE.IUniform>) {
    const material = new THREE.ShaderMaterial({
      uniforms: { uLand: land.uLand!, uGrid: land.uGrid!, uEye: land.uEye!, uTreeR: land.uTreeR!, uFog: land.uFog!, uFogDensity: land.uFogDensity!, uK: this.k },
      vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.name = 'План 1812 года на земле'; this.mesh.frustumCulled = false; this.mesh.renderOrder = 2;
  }
  /** how far it has come up, 0…1 */
  get shown(): number { return this.k.value; }
  update(dt: number, on: boolean): boolean {
    this.k.value = Math.min(1, Math.max(0, this.k.value + (on ? dt / 0.9 : -dt / 0.5)));
    this.mesh.visible = this.k.value > 0;
    return on || this.k.value > 0;
  }
  dispose(): void { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}
