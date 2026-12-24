/* field3d/room/painted.ts — a painted likeness: a half-length of a figure of the scenes in the relief of a canvas (BOARD H-3), for a portrait
   on a wall, in a frame borne on poles, in someone's hands. It is made from the same likeness record as the living person (likeness.ts), so
   the tsar on the canvas and the tsar in his palace are one man; it copies no picture. */
import * as THREE from 'three';
import type { Dress, Figure } from '../../types/sandbox';
import { atDetail } from './figure';
import { buildFigure } from './people';

export interface Sitter { id: string; dress: Dress; palette: [number, number, number]; wears?: Figure['wears'] }
/** Cut `cut` metres above the soles, `scale` times life, `deep` of its depth left; the foot of the picture at y = 0, looking to −z. The
 *  colours are its own, a varnish over them. Positions, normals and `color`. */
export function painted(who: Sitter, cut: number, scale: number, share = 0.8, deep = 0.07): THREE.BufferGeometry {
  const g = atDetail(share, () => buildFigure({ ...who, pose: 'stand', height: 1.7, space: '', at: [0, 0], note: { text: '', evidence: 'reconstruction', provenance: [] } } as Figure, 0, 0, null, 1905));
  const P = g.getAttribute('position'), N = g.getAttribute('normal'), C = g.getAttribute('color'), idx = g.index!, pos: number[] = [], nor: number[] = [], col: number[] = [], n = new THREE.Vector3();
  for (let i = 0; i < idx.count; i += 3) {
    const t = [idx.getX(i), idx.getX(i + 1), idx.getX(i + 2)];
    /* what is behind the canvas is not painted, nor what is under the cut */
    if (t.some((v) => P.getY(v) < cut || P.getZ(v) > 0.06)) continue;
    for (const v of t) {
      pos.push(P.getX(v) * scale, (P.getY(v) - cut) * scale, Math.min(0, P.getZ(v)) * scale * deep);
      n.set(N.getX(v), N.getY(v), N.getZ(v) * 1.6).normalize(); nor.push(n.x, n.y, n.z);
      col.push(C.getX(v) * 0.9, C.getY(v) * 0.86, C.getZ(v) * 0.8);
    }
  }
  g.dispose();
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return out;
}
/** Nicholas II and Alexandra as a studio would paint them; the uniform and the dress are ours. */
export const TSAR: Sitter = { id: 'nicholas-ii', dress: 'greatcoat-1917', palette: [0x26322c, 0x26322c, 0x26322c], wears: { hat: 'bare' } };
export const TSARINA: Sitter = { id: 'alexandra', dress: 'gown-19c', palette: [0xcfc8bc, 0xb8b0a2, 0xd8d0c0] };
