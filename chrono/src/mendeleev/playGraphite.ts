import type { Portion } from './load';
import { grains, softMetal } from './nightArtMetal';

/** Shape the samples before their bounds and hinged cuts are prepared. */
export function graphite(p: Portion): void {
  if (p.item === 'Li' || p.item === 'Na') return softMetal(p);
  if (p.item === 'Be') return grains(p);
  if (p.item !== 'C') return;
  // A shallow shear along each cleavage plane, with a broad polished face.
  // The two stretches are compensated vertically to preserve volume.
  const geometry = p.geometry;
  const points = geometry.getAttribute('position'), tone = geometry.getAttribute('tone'), gloss = geometry.getAttribute('gloss');
  if (!points.count || gloss.getW(0) > .5) return;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const u = x + .24*z + .39*(y-.072);
    const v = z - .14*u - .14*(y-.072);
    points.setXYZ(i, u * 1.09, y / (1.09 * .94), v * .94);
    const graphiteGray=.275+.22*tone.getY(i);
    tone.setXYZ(i,graphiteGray*.91,graphiteGray*.965,graphiteGray*1.04);
    gloss.setXYZW(i, .245+.035*Math.sin(y*92), .83, 0, 1);
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
