import type { Portion } from './load';

/** Shift the leaves along their cleavage planes. Each section keeps its area
 * under shear. Widening the leaves compensates for the change in height. */
export function graphite(p: Portion): void {
  const geometry = p.geometry;
  const points = geometry.getAttribute('position'), tone = geometry.getAttribute('tone'), gloss = geometry.getAttribute('gloss');
  if (!points.count || gloss.getW(0) > .5) return;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i), y = points.getY(i), z = points.getZ(i);
    const layer = y + .008 * Math.sin(z * 27) + .011 * z;
    const edge = Math.tanh(4 * Math.sin(layer * 198 + Math.sin(layer * 92))) * Math.sin(layer * 84);
    const u = x + .21 * z + .018 * Math.sin(z * 33 + 2) + .052 * y + .014 * edge;
    const v = z - .18 * u + .018 * Math.sin(26 * u + 13 * y) - .018 * y + .012 * Math.sin(y * 142);
    points.setXYZ(i, u * 1.11, y / (1.11 * 1.12), v * 1.12);
    const shine = Math.max(0, edge) ** 4, light = .86 + .32 * shine;
    tone.setXYZ(i, tone.getX(i) * light, tone.getY(i) * light, tone.getZ(i) * light);
    gloss.setXYZW(i, .31 + .15 * edge, .55 + .18 * shine, 0, 1);
  }
  geometry.deleteAttribute('normal');
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}
