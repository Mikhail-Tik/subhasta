/* field3d/room/pictures.ts — a picture on a wall (Item.picture, schema 2.20): its frame, built like any other thing (one geometry,
   vertex colours), and its canvas, a photograph of the real work that comes in after the first frame; until then the canvas has the
   photograph's mean tone. The thing's origin is the middle of the frame's lower edge on the wall, its face towards −z. A picture is
   hung only where a museum or an old edition gives an open photograph of that very work: nothing is painted here in its place. */

import * as THREE from 'three';
import type { WallPicture } from '../../types/sandbox';
import { Kit } from './props';

/** the frame's width on every side, metres */
export const FRAME: Record<WallPicture['frame'], number> = { gilt: 0.09, plain: 0.045, panel: 0.05 };
/** how far the canvas stands off the wall */
const OFF: Record<WallPicture['frame'], number> = { gilt: 0.035, plain: 0.025, panel: 0.006 };

/** A frame of four mitred lengths of moulding, lit from its steps; behind it the stretcher, so a picture taken in the hand has a back. */
export function pictureGeometry(p: WallPicture): THREE.BufferGeometry {
  const k = new Kit(), [w, h] = p.size, f = FRAME[p.frame], cy = f + h / 2;
  /* the moulding's section: [out from the canvas's edge, off the wall], from the sight edge to the back */
  const G = 0xb08a42, L = 0xcfa95a, D = 0x7e5f2c;
  const section: [number, number][] = p.frame === 'gilt' ? [[-0.004, 0.034], [0, 0.044], [0.018, 0.05], [0.03, 0.044], [0.055, 0.052], [0.072, 0.072], [0.086, 0.066], [0.09, 0.04], [0.09, 0.002]]
    : p.frame === 'plain' ? [[-0.003, 0.024], [0, 0.034], [0.03, 0.038], [0.045, 0.03], [0.045, 0.002]] : [[-0.002, 0.004], [0, 0.02], [0.02, 0.03], [0.04, 0.02], [0.05, 0.002]];
  const tone = p.frame === 'panel' ? () => 0xd9d3c2 : (i: number) => [D, L, G, D, G, L, G, D][i % 8]!;
  for (let side = 0; side < 4; side++) {
    const along = side % 2 ? h : w, out = side % 2 ? w : h, a = (side * Math.PI) / 2;
    for (let i = 0; i < section.length - 1; i++) {
      const [u0, z0] = section[i]!, [u1, z1] = section[i + 1]!;
      const g = new THREE.BufferGeometry(), y0 = out / 2 + u0, y1 = out / 2 + u1, x0 = along / 2 + u0, x1 = along / 2 + u1;
      /* wound to be seen from the room (−z): the other way round the renderer drops the moulding, and the wall shows between frame and canvas */
      const q = [[-x0, y0, -z0], [x1, y1, -z1], [x0, y0, -z0], [-x0, y0, -z0], [-x1, y1, -z1], [x1, y1, -z1]].flat();
      g.setAttribute('position', new THREE.Float32BufferAttribute(q, 3));
      g.computeVertexNormals();
      k.put(g, tone(i), [0, cy, 0], [0, 0, a]);
    }
  }
  k.box(w, h, 0.004, 0xb7a988, [0, cy, -0.004]);
  if (p.frame !== 'panel') for (const s of [-1, 1]) { k.box(w, 0.05, 0.018, 0x9a7c52, [0, cy + s * (h / 2 - 0.025), -0.012]); k.box(0.05, h, 0.018, 0x9a7c52, [s * (w / 2 - 0.025), cy, -0.012]); }
  return k.done();
}

/** The canvas: a child of the thing's mesh, so it goes where the frame goes. `ready` is called when the photograph is in. */
export function pictureCanvas(p: WallPicture, ready: () => void): { mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>; dispose(): void } {
  const [w, h] = p.size, material = new THREE.MeshStandardMaterial({ color: p.tone, roughness: 0.62, metalness: 0 });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h).rotateY(Math.PI), material);
  mesh.position.set(0, FRAME[p.frame] + h / 2, -OFF[p.frame] - 0.0005);
  mesh.receiveShadow = true;
  let gone = false, texture: THREE.Texture | null = null;
  const load = () => new THREE.TextureLoader().load(p.src, (t) => {
    if (gone) { t.dispose(); return; }
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; texture = t;
    material.map = t; material.color.set(0xffffff); material.needsUpdate = true;
    ready();
  }, undefined, () => { /* the canvas keeps its mean tone; the caption names the work all the same */ });
  if (typeof document !== 'undefined') setTimeout(load, 0);
  return { mesh, dispose() { gone = true; texture?.dispose(); mesh.geometry.dispose(); material.dispose(); } };
}
