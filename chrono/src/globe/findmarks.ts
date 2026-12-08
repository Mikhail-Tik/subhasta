/* globe/findmarks.ts — the marks of «Находки»: a hair ring where a small true detail waits.

   One set of points, one draw call. A ring has a size in the world (kilometres on the globe, metres on the ground), so from far
   it is a speck that is hardly there and it opens as the camera comes near — nothing blinks or calls. Gold until it has been
   opened, parchment after. The same class serves the globe's scene and the ground's: it only knows positions. */
import * as THREE from 'three';
import { PALETTE } from './tokens';

export interface Mark { id: string; x: number; y: number; z: number; found: boolean }

let ring: THREE.CanvasTexture | null = null;
function ringTexture(): THREE.CanvasTexture {
  if (ring) return ring;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.strokeStyle = '#fff'; g.lineWidth = 2.2;
  g.beginPath(); g.arc(32, 32, 24, 0, Math.PI * 2); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.arc(32, 32, 2.6, 0, Math.PI * 2); g.fill();
  ring = new THREE.CanvasTexture(c);
  return ring;
}

export class FindMarks {
  readonly group = new THREE.Group();
  private points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial> | null = null;
  private key = '';
  marks: Mark[] = [];

  /** `size`: the ring's diameter in the scene's own units; `depth`: whether the land may hide it (the ground) or not (the globe's
      far side is hidden by the pick and by the earth's own depth). */
  constructor(private readonly size: number, private readonly opacity = 0.85) { this.group.renderOrder = 10; }

  set(marks: Mark[]): boolean {
    const key = marks.map((m) => `${m.id}${m.found ? '+' : '-'}`).join('|');
    if (key === this.key) return false;
    this.key = key; this.marks = marks;
    this.clear();
    if (!marks.length) return true;
    const pos = new Float32Array(marks.length * 3), col = new Float32Array(marks.length * 3), c = new THREE.Color();
    marks.forEach((m, i) => {
      pos.set([m.x, m.y, m.z], i * 3);
      c.setHex(m.found ? PALETTE.parchment : PALETTE.gold).multiplyScalar(m.found ? 0.55 : 1);
      col.set([c.r, c.g, c.b], i * 3);
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    this.points = new THREE.Points(g, new THREE.PointsMaterial({ map: ringTexture(), size: this.size, sizeAttenuation: true, vertexColors: true, transparent: true, opacity: this.opacity, depthWrite: false, alphaTest: 0.02 }));
    /* from far a speck, near at hand still a hair ring: the size on the screen is kept between 4 and 26 pixels */
    this.points.material.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <logdepthbuf_vertex>', 'gl_PointSize = clamp( gl_PointSize, 4.0, 26.0 );\n#include <logdepthbuf_vertex>'); };
    this.points.frustumCulled = false; this.points.renderOrder = 10;
    this.group.add(this.points);
    return true;
  }

  private clear(): void {
    if (!this.points) return;
    this.group.remove(this.points); this.points.geometry.dispose(); this.points.material.dispose(); this.points = null;
  }
  dispose(): void { this.clear(); this.key = ''; this.marks = []; this.group.removeFromParent(); }
}

/** The mark under a point of the screen, if one is within `reach` pixels: the nearest. `hidden` says a mark cannot be seen from
    the camera (the globe's far side). */
export function markUnder(marks: Mark[], camera: THREE.Camera, rect: { left: number; top: number; width: number; height: number }, clientX: number, clientY: number, reach = 22,
  hidden: (m: Mark, eye: THREE.Vector3) => boolean = () => false): Mark | null {
  const eye = camera.getWorldPosition(new THREE.Vector3()), v = new THREE.Vector3();
  let best: Mark | null = null, bestD = reach;
  for (const m of marks) {
    if (hidden(m, eye)) continue;
    v.set(m.x, m.y, m.z).project(camera);
    if (v.z < -1 || v.z > 1) continue;
    const d = Math.hypot(rect.left + (v.x * 0.5 + 0.5) * rect.width - clientX, rect.top + (-v.y * 0.5 + 0.5) * rect.height - clientY);
    if (d <= bestD) { best = m; bestD = d; }
  }
  return best;
}
