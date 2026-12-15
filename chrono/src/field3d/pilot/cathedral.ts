import * as THREE from 'three';
import { stoneMaterial, woodMaterial } from '../shared/surfaces';
import { Footings } from './footings';

/**
 * Western front, looking down the nave towards −Z. Metres.
 * https://www.notredamedeparis.fr/comprendre/architecture/plans/
 * https://www.notredamedeparis.fr/comprendre/architecture/la-facade-occidentale/
 * L. Roger, Vue de l'extérieur de l'église de Notre Dame de Paris,
 * aquatint, 1787–89, Musée Carnavalet G.3917, CC0 Paris Musées.
 * https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/vue-de-l-exterieur-de-l-eglise-de-notre-dame-de-paris
 * The cathedral gives 41 m on the façade page, 43.5 on the plans page. This
 * study uses 41. Mouldings, roof profiles and the light study are conjectural.
 * No Viollet-le-Duc spire, chimeras or replacement central jamb.
 */
type Point = [number, number, number];
type Instances = { geometry: THREE.BufferGeometry; material: THREE.Material; matrices: THREE.Matrix4[]; colours: number[] };

const TAU = 2 * Math.PI;
const sides = [-1, 1];
const limestone = 0xbead93, trim = 0xe4d3b0, buff = 0xd0bf9e, shade = 0x786956;
const reveal = 0x4d4339, slate = 0x575e67, oak = 0x563923, brass = 0xd7a760;
const glass = [0x466bcb, 0xc44842, 0x95bada, 0x273e90, 0xf5c475, 0x763a73];

/** Two circular arcs meeting at an apex. t runs from springing to crown. */
function pointedArc(t: number, r: number, rise: number): [number, number] {
  const radius = (r * r + rise * rise) / (2 * r);
  const angle = t * Math.acos(1 - r / radius);
  return [r - radius * (1 - Math.cos(angle)), radius * Math.sin(angle)];
}

export function buildCathedral(parent: THREE.Group): (hour: number) => void {
  const stone = stoneMaterial(0xffffff), timber = woodMaterial(0xffffff);
  // Each family is drawn once. Irregular masonry and the transparent shafts
  // are packed separately into indexed, vertex-coloured triangles.
  const batches: Instances[] = [];
  function batch(geometry: THREE.BufferGeometry, material: THREE.Material): Instances {
    const result = { geometry, material, matrices: [], colours: [] };
    batches.push(result);
    return result;
  }
  const cube = new THREE.BoxGeometry();
  const blocks = batch(cube, stone);
  // Only the major masses enter the shadow pass. Tracery and fine sculpture
  // would shimmer at a street-sized shadow texel.
  const shell = batch(cube, stone);
  const posts = batch(new THREE.CylinderGeometry(0.5, 0.5, 1, 8), stone);
  const cones = batch(new THREE.CylinderGeometry(0.29, 0.5, 1, 7), stone);
  const heads = batch(new THREE.IcosahedronGeometry(0.5), stone);
  const wooden = batch(cube, timber);
  const clearGlass = new THREE.MeshBasicMaterial(), stainedGlass = new THREE.MeshBasicMaterial();
  const shafts = new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const light = batch(cube, clearGlass);
  const up = new THREE.Vector3(0, 1, 0);
  const origin = new THREE.Vector3(), rotation = new THREE.Quaternion();
  function frame(x = 0, z = 0, angle = 0) {
    origin.set(x, 0, z);
    rotation.setFromAxisAngle(up, angle);
  }
  const world = (p: Point) => new THREE.Vector3(...p).applyQuaternion(rotation).add(origin);
  function add(group: Instances, p: THREE.Vector3, q: THREE.Quaternion, scale: Point, color: number) {
    group.matrices.push(new THREE.Matrix4().compose(p, q, new THREE.Vector3(...scale)));
    group.colours.push(color);
  }
  function box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, group = blocks) {
    add(group, world([x, y, z]), rotation, [w, h, d], color);
  }
  function beam(a: Point, b: Point, w: number, color: number, group = blocks) {
    const start = world(a), end = world(b);
    const vector = end.clone().sub(start);
    const len = vector.length();
    if (len < 1e-5) return;
    const q = new THREE.Quaternion().setFromUnitVectors(up, vector.normalize());
    add(group, start.lerp(end, .5), q, [w, len + w * .12, w], color);
  }
  function panels() {
    const xyz: number[] = [], rgba: number[] = [], indices: number[] = [];
    function quad(a: Point, b: Point, c: Point, d: Point, tint: number, near = 1, far = near) {
      const i = xyz.length / 3;
      const { r, g, b: blue } = new THREE.Color(tint);
      for (const p of [a, b, c, d]) {
        const v = world(p);
        xyz.push(v.x, v.y, v.z);
        rgba.push(r, g, blue, p === a || p === b ? near : far);
      }
      indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
    }
    function finish(material: THREE.Material, name: string) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
      geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgba, 4));
      geometry.setIndex(indices);
      geometry.computeVertexNormals();
      material.side = THREE.DoubleSide;
      material.forceSinglePass = true;
      material.vertexColors = true;
      const mesh = new THREE.Mesh(geometry, material);
      mesh.name = name;
      mesh.receiveShadow = mesh.castShadow = material instanceof THREE.MeshStandardMaterial;
      parent.add(mesh);
      return mesh;
    }
    return { quad, finish };
  }
  const masonry = panels(), panes = panels(), sun = panels();

  function arch(x: number, y: number, z: number, r: number, rise: number, width: number,
    tint: number, fill?: number, segments = 5, surface = masonry) {
    for (const sign of sides) {
      let p: Point = [x + sign * r, y, z];
      for (let j = 1; j <= segments; j++) {
        const [u, v] = pointedArc(j / segments, r, rise);
        const next: Point = [x + sign * u, y + v, z];
        beam(p, next, width, tint);
        if (fill !== undefined) surface.quad([x, p[1], z], p, next, [x, next[1], z], fill);
        p = next;
      }
    }
  }
  function column(x: number, bottom: number, top: number, z: number, width: number, color = buff) {
    box(x, (top + bottom) / 2, z, width, top - bottom, width, color, posts);
    for (const y of [bottom, top]) box(x, y, z, width * 1.6, width * .55, width * 1.6, trim, posts);
  }
  function effigy(x: number, y: number, z: number, h: number) {
    box(x, y + h * .37, z, h * .27, h * .73, h * .24, buff, cones);
    box(x, y + h * .64, z, h * .3, h * .22, h * .21, trim, heads);
    box(x, y + h * .81, z, h * .17, h * .23, h * .19, limestone, heads);
    box(x, y + h * .93, z, h * .19, h * .08, h * .19, trim, posts);
    const side = Math.sin(5 * x) > 0 ? 1 : -1;
    beam([x - .14 * h * side, y + .61 * h, z + .08 * h], [x + .06 * h * side, y + .49 * h, z + .13 * h], .08 * h, trim);
    if (h < 2.5) return;
    beam([x + .12 * h * side, y + .61 * h, z + .06 * h], [x + .09 * h * side, y + .39 * h, z + .15 * h], .075 * h, buff);
    for (const t of sides) {
      beam([x + t * .038 * h, y + .4 * h, z + .12 * h], [x + t * .082 * h, y + .04 * h, z + .11 * h], .035 * h, limestone);
    }
  }

  // Radial stone tracery and concentric fields of coloured panes. On the
  // smaller oculi use only the primary ribs; keep the foils on the big roses.
  function rose(x: number, y: number, z: number, r: number, inside = false) {
    const stonework = inside ? 0x473e3b : trim;
    const face = inside && z < 0 ? -1 : 1;
    const point = (a: number, f: number, lift = 0): Point =>
      [x + Math.sin(a) * f * r, y + Math.cos(a) * f * r, z + face * lift * r];
    for (let k = 0; k < 24; k++) {
      const a = k * TAU / 24, b = (k + 1) * TAU / 24, m = (a + b) * .5;
      for (const [ring, width] of [[.15,.032], [.49,.037], [.91,.027], [1,.064], [1.07,.05]]) {
        const lift = ring > .99 ? .047 : .018;
        beam(point(a, ring, lift), point(b, ring, lift), width * r, stonework);
      }
      const major = k % 2 === 0;
      beam(point(a, major ? .15 : .49, .018), point(a, 1, .018), r * (major ? .032 : .017), stonework);
      for (let j = 0; j < 5; j++) {
        const inner = [0, .15, .46, .62, .87][j], outer = [.15, .46, .62, .87, 1][j];
        const tint = glass[(j * 2 + k % 4) % glass.length];
        panes.quad(point(a, inner), point(b, inner), point(b, outer), point(a, outer),
          inside ? tint : new THREE.Color(tint).multiplyScalar(.37).getHex());
      }
      if (r < 2) continue;
      // A petal of stone over a jewel of glass, pinched at the cusp.
      const left = point(a, .7, .02), right = point(b, .7, .02);
      const top = point(m, .89, .02), bottom = point(m, .51, .02);
      for (const [p, t] of [[left, a], [right, b]] as const) {
        const cusp = point((t + m) / 2, .765, .02);
        beam(p, cusp, .016 * r, stonework);
        beam(cusp, top, .017 * r, stonework);
        beam(p, bottom, .018 * r, stonework);
      }
      beam(point(major ? a : b, .35, .02), point(major ? b : a, .48, .02), .017 * r, stonework);
      panes.quad(point(m, .585, .004), point((a + m) / 2, .7, .004),
        point(m, .8, .004), point((b + m) / 2, .7, .004), glass[(k % 3) * 2]);
      masonry.quad(point(a, .98), point(b, .98), point(b, 1.06, .045), point(a, 1.06, .045),
        inside ? reveal : buff);
    }
  }

  // Approaching the west front. Soufflot enlarged the middle doorway in 1771.
  // https://www.notredamedeparis.fr/en/understand/architecture/the-last-judgment-portal/
  for (let i = 0; i < 3; i++) box(0, .07 + i * .135, 1.85 - i * .55, 41, .14, 2.15, limestone);
  // Stop the full-depth wall at the kings' gallery. Below it, four piers,
  // spandrels and splayed reveals leave actual recesses for the oak leaves.
  const sill = 13.7;
  box(0, (45 + sill) / 2, -1.55, 41, 45 - sill, 2.5, limestone, shell);
  box(0, sill / 2, -2.4, 41, sill, .8, shade, shell);
  for (const side of sides) {
    box(19.25 * side, sill / 2, -1.55, 2.5, sill, 2.5, limestone, shell);
    box(6.9 * side, sill / 2, -1.55, 2.2, sill, 2.5, limestone, shell);
  }
  for (const x of [-13, 0, 13]) {
    const middle = x === 0, r = middle ? 5.8 : 5;
    box(x, .2, -1.15, 2 * r, .4, 1.81, limestone); // Return the top step to the recessed threshold.
    for (let i = 0; i < 6; i++) {
      const z = .94 - .47 * i, radius = r - .43 * i;
      const previous = i ? radius + .43 : r, front = i ? z + .47 : -.3;
      const tint = [buff, limestone, 0xb19d7b, 0xa28e72, 0x8a775e, shade][i];
      for (const sign of sides) {
        const px = x + radius * sign;
        const foot: Point = [px, .4, z], from: Point = [x + previous * sign, .4, front];
        let p: Point = [px, 6, z], q: Point = [from[0], 6, front];
        masonry.quad(foot, from, q, p, tint);
        for (let j = 1; j <= 12; j++) {
          const [u, v] = pointedArc(j / 12, 1, 1.23);
          const a: Point = [x + sign * radius * u, 6 + radius * v, z];
          const b: Point = [x + sign * previous * u, 6 + previous * v, front];
          masonry.quad(p, a, b, q, tint);
          if (!i) masonry.quad(q, b, [b[0], sill, front], [q[0], sill, front], limestone);
          if (i === 5) masonry.quad([x, p[1], z], p, a, [x, a[1], z], shade);
          beam(p, a, .25, i % 2 ? buff : trim);
          if (i % 2) {
            box((p[0] + b[0]) / 2, (p[1] + b[1]) / 2, z + .37, .3, .37, .39, buff, heads);
          }
          p = a; q = b;
        }
        column(px, .5, 6, z, .32);
        if (i % 2 === 0) {
          box(px, 1.36, z + .15, .72, 1.92, .8, buff);
          box(px, 2.32, z + .18, .81, .16, .87, trim);
          effigy(px, 2.43, z + .38, 3);
          box(px, 5.5, z + .27, .96, .21, .92, buff);
          box(px, 5.76, z + .27, .96, .48, .92, trim, cones);
        }
      }
    }
    frame(0, -1.59);
    box(x, 3.22, -.17, 2 * r, 5.77, .24, reveal);
    for (const sign of sides) {
      for (let k = 0; k < 5; k++) {
        const u = sign * (.5 + k) * .49;
        const h = middle ? 5.65 + Math.sqrt(6.3 - u * u) : 5.3;
        box(x + u, .41 + h / 2, .12, .475, h, .22, k % 2 ? oak : 0x67472f, wooden);
      }
      for (let i = 0; i < 4; i++) {
        const y = 1.2 + 1.32 * i;
        box(x + sign * 1.59, y, .27, 1.69, .095, .08, 0x312c28);
        for (const t of sides) beam([x + sign * 1.4, y, .28], [x + sign * .82, y + .28 * t, .28], .066, brass);
        for (const u of [.8, 1.7, 2.28]) box(x + sign * u, y, .32, .084, .084, .08, brass, heads);
      }
    }
    if (middle) arch(x, 5.95, .33, 2.57, 2.57, .29, buff, undefined, 9);
    else {
      column(x, .4, 5.87, .43, .5);
      effigy(x, 1.36, .8, 3.45);
      for (const y of [6, 7.12]) box(x, y, .26, 5.62, .21, .29, buff);
      for (let i = -3; i <= 3; i++) effigy(x + i * .58, 6.13, .27, .93);
    }
    effigy(x, middle ? 8.62 : 7.35, .2, 1.46);
    frame();
  }
  for (const x of [-19.57, -6.96, 6.96, 19.57]) {
    box(x, 21.6, .35, 1.79, 43.2, 1.58, buff);
    for (const side of sides) column(x + .65 * side, .4, 34, 1.1, .28);
    box(x, 1.4, .84, 2.04, 2.8, 1.5, limestone);
    box(x, 7.72, 1.23, 1.15, 4.27, .19, shade);
    effigy(x, 5.85, 1.63, 3.55);
    box(x, 10, 1.26, 1.9, .4, 1.17, trim);
  }

  // Fence visible in Roger's aquatint. Bay widths and ironwork are U.
  const iron = 0x403a31;
  for (const sign of sides) {
    const x = sign * 11.49;
    box(x, .39, 2.86, 18.04, .46, .53, limestone);
    for (const y of [.77, 2.17, 2.32]) box(x, y, 2.86, 18, .064, .08, iron);
    for (let k = 0; k <= 80; k++) {
      const px = sign * (2.49 + k * .225);
      if (k % 10 === 0) {
        box(px, 1.46, 2.86, .11, 2.21, .11, iron);
        box(px, 2.64, 2.86, .18, .22, .18, brass, heads);
      } else box(px, 1.54, 2.86, .038, 1.91, .045, iron);
    }
  }

  // Twenty-eight kings still in place in July 1789. Recessed arcades and
  // projecting cornices provide a shadow line even without a shadow map.
  for (const y of [13.73, 18.45, 33.36, 43.5, 44.66]) {
    box(0, y - .35, .33, 41.22, .27, 1.42, shade);
    box(0, y, .49, 41.52, .48, 1.84, trim);
  }
  box(0, 16.08, .55, 39.7, 4.18, .24, reveal);
  for (let i = 0; i < 28; i++) {
    const x = (i - 13.5) * 1.41;
    column(x - .7, 14.14, 17.08, 1.25, .21);
    arch(x, 17.08, 1.25, .71, .85, .19, buff, undefined, 3);
    effigy(x, 14.15, 1.16, 3.09);
  }
  rose(0, 26.5, .18, 4.8);
  for (const x of [-13, 13]) {
    box(x, 23.3, -.1, 9.1, 9.4, .52, reveal);
    arch(x, 28, .4, 4.57, 4.74, .39, trim, shade, 8);
    for (const sign of sides) {
      const px = x + sign * 2;
      box(px, 22.72, .3, 3.52, 7.51, .12, 0x2b3941);
      arch(px, 26.48, .6, 1.76, 2.14, .25, buff, 0x2b3941);
      for (let k = -2; k <= 2; k++) column(px + k * .86, 19, 26.5, .64, k % 2 === 0 ? .22 : .07);
      for (let k = 1; k < 7; k++) box(px, 19 + k, .48, 3.51, .05, .09, shade);
    }
    rose(x, 30.12, .66, 1.28);
  }
  for (let i = 0; i < 20; i++) {
    const x = (i - 9.5) * 2;
    box(x, 37.4, -.15, 1.97, 7.1, .37, reveal);
    column(x - 1, 33.7, 40.62, 1.12, .29);
    arch(x, 40.62, 1.12, 1, 1.86, .22, trim, reveal);
    arch(x, 39.89, 1.09, 1, 1.25, .16, limestone);
    for (const sign of sides) arch(x + sign * .5, 39.1, 1.05, .5, .8, .13, buff, undefined, 3);
    for (let j = 0; j < 4; j++) box(x - .75 + j * .5, 19.3, 1.25, .17, 1.34, .23, trim);
  }
  box(0, 19.99, 1.25, 41.1, .19, .48, trim);

  // Both open belfries, seen from four sides. The tower roof rail tops at 69 m.
  for (const x of [-13.5, 13.5]) {
    frame();
    box(x, 22.5, -9.18, 13.72, 45, 14, limestone, shell);
    box(x, 56, -8.8, 13, 22.2, 13, limestone, shell);
    for (let f = 0; f < 4; f++) {
      const angle = f * Math.PI / 2;
      frame(x + Math.sin(angle) * 6.5, -8.8 + Math.cos(angle) * 6.5, angle);
      if (f % 2) {
        // Blind arcading along the sides of the western towers.
        for (let j = -1; j <= 1; j++) {
          const u = j * 4.28;
          box(u, 6.99, .41, 3.58, 9.44, .17, reveal);
          arch(u, 11.71, .56, 1.8, 3.12, .25, trim, reveal);
          for (const t of [-1, 0, 1]) column(u + t * 1.78, 2.25, 11.71, .63, .28);
          box(u, 2.24, .54, 4.29, .37, .63, buff);
          box(u, 26.51, .43, 3.85, 10.67, .16, shade);
          arch(u, 31.86, .57, 1.93, 3.75, .32, buff, shade);
          for (const side of sides) {
            column(u + side * 1.95, 20.13, 31.86, .68, .26);
            box(u + side * .78, 25.71, .59, 1.2, 8.69, .11, reveal);
            arch(u + side * .78, 30.08, .69, .61, 1.26, .16, limestone, reveal);
          }
        }
        for (const y of [18.45, 19.76, 36.24, 43.87]) box(0, y, .32, 14.04, .41, 1.32, trim);
        for (let j = 0; j < 7; j++) {
          const u = j * 1.94 - 5.8;
          box(u, 38.96, .47, 1.96, 4.37, .08, shade);
          column(u - .97, 36.55, 41.11, .74, .22);
          arch(u, 41.11, .74, .97, 1.85, .19, trim, shade);
        }
      }
      for (const sign of sides) {
        const px = 2.64 * sign;
        box(px, 52.1, .06, 4.08, 13.8, .27, 0x201f21);
        arch(px, 59, .33, 2.04, 4.19, .32, buff, 0x201f21, 7);
        arch(px, 59, .58, 2.35, 4.88, .26, trim, undefined, 7);
        for (let i = 0; i < 21; i++) box(px, 45.73 + i * .61, .22, 3.92, .19, .16, 0x584b3d, wooden);
        for (const t of sides) column(px + t * 2.07, 44.95, 59, .55, .36);
        box(5.8 * sign, 55.26, 0, 1.9, 21, 1.59, buff);
        column(5.8 * sign, 45, 65.5, .9, .59, trim);
      }
      for (const y of [64.9, 66.22, 67.31, 68.86]) box(0, y, .22, 14.61, .28, 1.49, trim);
      for (let i = -10; i <= 10; i++) box(i * .68, 68.06, .71, .27, 1.38, .43, limestone);
    }
  }
  frame();

  // The nave has two aisles on each side and a 13 m central vessel. Plinths
  // lift the pavement clear of the host's street surface.
  box(0, .2, -54.5, 39.8, .4, 104, 0x675a4d);
  for (let k = 0; k < 65; k++) {
    for (let j = -4; j <= 4; j++) {
      box(j * 1.5, .421, -3.5 - k * 1.57, 1.49, .042, 1.56, (j + k) % 2 ? 0xa19480 : 0x897b6a);
    }
  }
  for (const sign of sides) {
    for (const edge of [2.8, 5.9]) box(edge * sign, .446, -54, .125, .02, 102, 0x4f453c);
    box(sign * 19.8, 7.55, -54, .52, 15.1, 103.8, shade, shell);
    box(sign * 13.35, 14.95, -54, 13.6, .44, 103.8, shade, shell);
    // Two pitches over the aisles, broken at the crossing. Use the same
    // gable profile for the roof seams, raised fascia and gutter.
    for (const [inner, top, edge, eave] of [[7.8, 20.7, 14.96, 18.1], [14.8, 17.65, 20.24, 15.18]]) {
      for (const [a, b] of [[-16, -59], [-73, -106]]) {
        masonry.quad([sign * inner, top, a], [sign * edge, eave, a],
          [sign * edge, eave, b], [sign * inner, top, b], slate);
        box(sign * edge, eave, (a + b) / 2, .38, .32, a - b, shade);
        for (let z = a; z > b; z -= 1.75) {
          beam([sign * inner, top, z], [sign * edge, eave, z], .088, 0x777c82);
        }
      }
    }
    box(sign * 14.62, 16.55, -54, .45, 3.21, 103.8, limestone);
    box(sign * 7.49, 26.71, -54, .72, 15.14, 103.7, limestone, shell);
    masonry.quad([sign * 8, 34, -2.6], [0, 44, -2.6], [0, 44, -106], [sign * 8, 34, -106], slate);
    for (let i = 0; i < 27; i++) beam([sign * 8, 34, -3 - i * 3.9], [0, 44, -3 - i * 3.9], .105, shade);
  }
  function lancet(base: number, height: number) {
    box(0, base + height / 2, 0, 4.07, height, .15, 0x384247);
    arch(0, base + height, .11, 2.05, 2.81, .22, buff, 0x384247);
    for (const t of sides) {
      box(t * 1.78, base + height / 2, .18, .21, height, .17, buff);
      arch(t * .9, base + height - .84, .23, .91, 1.4, .14, limestone);
    }
    box(0, base + height / 2, .19, .18, height, .15, buff);
    for (let j = 0; j < 5; j++) box(0, base + height * j / 5, .12, 4.1, .09, .1, shade);
  }

  // Crossing and side roses. Foreground columns frame a view towards the choir.
  for (const sign of sides) {
    frame(sign * 23.5, -66, sign * Math.PI / 2);
    box(0, 17.16, -7.75, 14, 34.3, 15.5, limestone, shell);
    rose(0, 22.5, .25, 5.76);
    for (const t of sides) {
      box(6.9 * t, 17, 0, 1.06, 34.3, 1.65, buff);
      masonry.quad([7 * t, 34, 0], [0, 43, 0], [0, 43, -16], [7 * t, 34, -16], slate);
      beam([7 * t, 34, .33], [0, 43, .33], .5, trim);
      column(6.9 * t, .5, 34, .86, .57);
      for (let i = 0; i < 3; i++) {
        const x = t * (3.17 + i * .46);
        column(x, .48, 8.3, .72 + .25 * i, .28);
        arch(0, 8.3, .72 + .25 * i, Math.abs(x), 4.64 + i * .58, .33, trim);
      }
    }
    for (const y of [14.8, 33.73]) box(0, y, .54, 14.48, .49, 1.34, buff);
    for (let j = -3; j <= 3; j++) {
      const h = 6.1 - Math.abs(j) * 1.43;
      box(j * 1.5, 34.57 + h / 2, .1, 1.13, h, .24, reveal);
      arch(j * 1.5, 34.57 + h, .35, .59, 1.07, .15, trim, reveal);
    }
    masonry.quad([-7, 34, 0], [7, 34, 0], [0, 43, 0], [0, 43, 0], buff);
    box(0, 4.2, .18, 5, 8.38, .39, oak, wooden);
    arch(0, 8.32, .5, 3.26, 4.64, .38, buff, shade);
    for (const side of sides) {
      const angle = side > 0 ? 0 : Math.PI;
      frame(sign * 15.75, -66 + 7 * side, angle);
      for (const y of [19.7, 33.71]) box(0, y, .14, 15.49, .52, .91, buff);
      for (const t of sides) box(t * 5.96, 26.57, .19, .76, 13.75, .78, buff);
      for (const t of sides) {
        frame(sign * 15.75 + t * 2.99, -66 + 7.04 * side, angle);
        lancet(21, 7.1);
      }
    }
    // The crossing opens onto a recessed, rather than contemporary, window.
    frame(sign * 7.05, -66, -sign * Math.PI / 2);
    box(0, 16.9, -.24, 14, 33.6, .4, shade);
    rose(0, 23.46, .14, 5.55, true);
    for (let j = -2; j <= 2; j++) {
      box(j * 2.45, 10, .12, 2.11, 10, .15, reveal);
      arch(j * 2.45, 15, .25, 1.06, 1.7, .19, limestone, reveal);
    }
  }
  frame();
  rose(0, 26.5, -2.95, 4.8, true);

  // The west gallery and the silhouette of the organ case. The pipe
  // arrangement is illustrative. Notre-Dame, The Classical Organ.
  box(0, 6.6, -3.01, 6.7, 12.35, .33, reveal);
  box(0, 4.25, -3.29, 5.14, 7.9, .31, oak, wooden);
  arch(0, 8.21, -3.51, 2.57, 2.57, .32, buff, oak);
  box(0, 12.7, -4.61, 14, .7, 3.82, limestone);
  box(0, 13.41, -6.31, 14, .98, .41, oak, wooden);
  for (const y of [12.89, 13.87]) box(0, y, -6.58, 14, .14, .16, brass);
  for (let k = -3; k <= 3; k++) {
    const x = k * 1.66, h = 4.85 + 1.22 * (Math.abs(k) % 2) + Math.abs(k) * .56;
    box(x, 13.9 + h / 2, -4.35, 1.71, h, 2.6, oak, wooden);
    for (let j = -3; j <= 3; j++) {
      const len = h - .2 - Math.abs(j) * .37;
      const u = x + j * .21, z = -6.18 + j * j * .045;
      box(u, 14.1 + len / 2, z, .19, len, .19, 0xd0c6ac, posts);
      box(u, 14.65 + len * .07, z - .095, .132, .089, .03, reveal);
      box(u, 13.42, -6.54, .088, .81, .12, j % 2 ? oak : brass);
    }
    for (const dz of sides) column(x + dz * .81, 14, 14 + h, -5.81, .15, brass);
    box(x, h + 14, -5.81, 1.82, .26, 1.27, brass);
    box(x, h + 14.21, -5.81, 1.91, .18, 1.39, oak, wooden);
  }

  // Transverse and diagonal ribs. A springing point at each pier and a
  // six-part web spanning two bays, up to the 33 m vault.
  const bay = 7, spring = 22.5, half = 7.05;
  function rib(sign: number, z: number, depth: number, width: number) {
    let previous: Point = [sign * half, spring, z];
    for (let j = 1; j <= 8; j++) {
      const [u, v] = pointedArc(j / 8, half, 10.5);
      const p: Point = [sign * u, spring + v, z + depth * (1 - u / half)];
      beam(previous, p, width, buff);
      previous = p;
    }
  }
  // A solid stone flyer. Its sloping coping is straight, the soffit springs
  // steeply from the abutment. Quad strips close both cheeks and the underside
  // with no extra draw calls at oblique angles.
  function flyer(sign: number, z: number) {
    const foot = sign * 20.49, head = sign * 7.8;
    box(foot, 9.78, z, 2.03, 19.56, 1.55, buff, shell);
    box(foot, 3.69, z, 2.62, 7.38, 1.84, limestone);
    box(foot, 13.96, z, 2.36, .38, 1.86, trim);
    box(foot, 19.79, z, 2.19, .57, 1.98, trim);
    box(foot, 21.36, z, 1.31, 2.85, 1.42, buff);
    box(foot, 22.95, z, 1.63, .35, 1.64, trim);
    box(foot, 24.3, z, 1.62, 2.42, 1.62, limestone, cones);
    box(foot, 25.83, z, .36, .86, .36, trim);
    box(head, 26.78, z, 1.47, 14.34, 1.42, buff);
    box(head, 33.9, z, 1.93, .4, 1.99, trim);
    beam([foot, 20.4, z], [head, 27.4, z], .95, trim);
    const point = (t: number, top: boolean, side: number): Point =>
      [foot + (head - foot) * t * t, top ? 20.4 + 7 * t * t : 15.9 + 10 * t, z + side * .39];
    for (let n = 0; n < 9; n++) {
      const a = n / 9, b = (n + 1) / 9;
      masonry.quad(point(a, false, -1), point(b, false, -1), point(b, false, 1), point(a, false, 1), shade);
      for (const side of sides) {
        const p = point(a, false, side), q = point(b, false, side);
        masonry.quad(p, q, point(b, true, side), point(a, true, side), n % 2 ? buff : limestone);
        beam(p, q, .24, trim);
      }
    }
  }
  for (let k = 0; k <= 14; k++) {
    const z = -10 - bay * k;
    for (const sign of sides) {
      const px = sign * 7.34;
      column(px, .49, 8.48, z, 1.68, limestone);
      column(sign * 13.7, .5, 8.5, z, 1.1, shade);
      box(px, 8.79, z, 2.31, .41, 2.28, shade);
      box(px, 8.32, z, 2.2, .87, 2.2, buff, cones);
      box(px, 8.96, z, 2.45, .19, 2.41, trim);
      for (let i = -2; i <= 2; i++) {
        const a = i * Math.PI / 5;
        box(px - sign * Math.cos(a) * .93, 8.34, z + Math.sin(a) * .93, .41, .65, .39, limestone, heads);
      }
      for (const dz of [-.35, 0, .35]) column(sign * 6.8, 9.08, spring, z + dz, dz === 0 ? .43 : .28);
      rib(sign, z, 0, .34);
      if (k % 2 === 0) {
        if (k !== 14) rib(sign, z, -bay, .21);
        if (k !== 0) rib(sign, z, bay, .21);
      }
      if (k === 14) continue;
      // Clerestory vault cells. Narrow dark strips between panels let the
      // stone ribs read from floor level even in diffuse light.
      for (let j = 0; j < 6; j++) {
        function vault(u: number, t: number): Point {
          const [a, b] = pointedArc(u / 6, half, 10.5);
          return [a * sign, spring + b + .26 + t * a * .89, z - bay * t * .5];
        }
        const p = vault(j, 0), q = vault(j + 1, 0), middle = vault(j, 1), middle2 = vault(j + 1, 1);
        masonry.quad(p, q, middle2, middle, 0x938778);
        masonry.quad(middle, middle2, [q[0], q[1], z - bay], [p[0], p[1], z - bay], 0x998c79);
      }
      const crossing = k === 7 || k === 8;
      if (crossing) continue;
      if (k > 0) flyer(sign, z);

      // Outer lancets between the buttresses.
      for (const [depth, base, height] of [[20.08, 3.3, 7.8], [7.93, 21, 7.1]]) {
        frame(sign * depth, z - bay / 2, sign * Math.PI / 2);
        lancet(base, height);
      }
      // Inward-facing wall. The XVIII c. high windows were pale, unlike
      // the medieval roses. See Notre-Dame, The stained glass windows.
      frame(px, z - bay / 2, -sign * Math.PI / 2);
      arch(0, 8.88, .21, 3.5, 4.34, .5, buff, undefined, 7);
      arch(0, 8.88, .43, 3.32, 4.03, .18, shade);
      box(0, 13.88, 0, 7, 1.37, .87, limestone);
      for (const y of [13.4, 14.56, 19.17, 20.23]) box(0, y, .24, 7, .18, .82, buff);
      box(0, 16.82, -.1, 7, 4.55, .31, 0x403933);
      for (let j = -1; j <= 1; j++) {
        column(j * 2.12 - 1.06, 14.68, 17.32, .4, .31);
        arch(j * 2.12, 17.32, .39, 1.06, 1.54, .18, buff, undefined, 4);
      }
      box(0, 25.21, .24, 5.38, 8.95, .22, reveal);
      arch(0, 29.6, .47, 2.7, 2.72, .25, buff, reveal);
      for (const t of sides) {
        const u = t * 1.25;
        box(u, 24.5, .39, 2.2, 6.97, .065, 0xffefca, light);
        arch(u, 27.98, .41, 1.12, 1.6, .13, shade, 0xffedcd, 5, panes);
        for (let j = 0; j < 9; j++) box(u, 21 + .79 * j, .49, 2.27, .054, .065, reveal);
        box(u, 24.75, .46, .058, 7.63, .063, shade);
        column(t * 2.56, 20.5, 29.58, .53, .28);
      }
      for (let j = 0; j < 12; j++) {
        const edge = (a: number): Point => [1.04 * Math.cos(a), 30.25 + 1.04 * Math.sin(a), .51];
        const p = edge(j * TAU / 12), q = edge((j + 1) * TAU / 12);
        beam(p, q, .13, shade);
        panes.quad([0, 30.25, .51], p, q, [0, 30.25, .51], 0xffedbd);
      }
      column(0, 20.67, 28.51, .51, .26);
      frame();
    }
    if (k % 2) box(0, 32.77, z, .83, .46, .83, brass, heads);
  }
  // Curved east end, ambulatory and radiating chapels.
  for (let i = 0; i <= 14; i++) {
    const a = Math.PI * (i / 14 - .5), c = Math.cos(a), s = Math.sin(a);
    frame(0, -107, -a);
    box(0, 7.62, -19, 4.57, 15.24, 1.29, limestone);
    box(0, 16.91, -8, 2.04, 33.8, 1.26, shade);
    for (let j = 0; j < 7; j++) box(0, 19.56 + j * 1.17, -7.08, 1.36, .1, .14, reveal);
    box(0, 23.4, -6.98, .13, 8.24, .09, reveal);
    box(0, 23.4, -7.19, 1.23, 8.02, .1, 0xffebc2, light);
    column(.88, .45, 29.5, -7.11, .5, buff);
    beam([0, 34, -8.2], [0, 44, 2], 1.97, slate);
    frame();
    if (i % 2) beam([0, 32.9, -107], [s * 7, 27, -107 - c * 7], .26, buff);
  }

  // Low choir steps, dark joinery and candlelight. These are scale cues,
  // not an inventory of the sanctuary or a conjectural congregation.
  for (let i = 0; i < 4; i++) box(0, .55 + i * .18, -83 - i * .44, 12.2 - i * .55, .2, 13, buff);
  box(0, 2, -81, 5.6, 1.64, 2.1, shade);
  box(0, 2.89, -81, 6.31, .31, 2.57, trim);
  box(0, 6.74, -82, .28, 7.39, .23, brass);
  box(0, 8.4, -82, 4.28, .26, .26, brass);
  for (const sign of sides) {
    for (let k = 0; k < 16; k++) {
      const z = -20 - k * 2.22;
      box(4.26 * sign, .96, z, 3.21, .14, .56, oak, wooden);
      box(4.26 * sign, 1.29, z + .22, 3.21, .46, .12, oak, wooden);
      for (const t of sides) box(sign * (4.26 + 1.43 * t), .94, z, .16, 1.05, .74, 0x67462f, wooden);
    }
    for (let k = 0; k < 5; k++) {
      const x = sign * (1.1 + k * .48);
      column(x, 3, 4.54, -80.7, .11, brass);
      box(x, 4.7, -80.7, .15, .32, .13, 0xffdb80, light);
    }
  }

  // Non-physical, transparent study of the pools cast by the rose and tall
  // windows. Vertex opacity falls away at the edges and across the floor.
  for (const z of [-20.5, -27.5, -34.5, -48.5, -90.5]) {
    for (let i = 0; i < 10; i++) {
      const a = z + i * .45 - 2.25;
      const strength = .135 * Math.sin(Math.PI * (i + .5) / 10);
      // A second, broad face of the light cone lets the shaft show from
      // within the axis of the nave as well as from the aisles.
      if (i === 5) {
        for (const t of sides) {
          sun.quad([-6.52, 25, a], [3.33, .5, a - 7], [3.33 + t * 2.35, .5, a - 7], [-6.52, 25 + t * 3.25, a], 0xffdf99, .108, 0);
        }
      }
      sun.quad([-6.57, 25, a], [-6.57, 25, a + .41], [4, .51, a - 6.59], [4, .51, a - 7], 0xffe3a1, strength * 2.7, strength * .87);
      for (const edge of sides) {
        sun.quad([3.33, .46, a - 7], [3.33, .46, a - 6.59], [3.33 + edge * 3.2, .46, a - 6.59], [3.33 + edge * 3.2, .46, a - 7], 0xffdb86, strength * 3.8, .01);
      }
    }
  }
  for (let k = 0; k < 24; k++) {
    const a = TAU * k / 24, b = a + .23;
    const proj = (theta: number, r: number): Point => [Math.sin(theta) * r * 4, .465, -27 + Math.cos(theta) * r * 6.7];
    for (let j = 0; j < 4; j++) {
      sun.quad(proj(a, j / 4), proj(b, j / 4), proj(b, (j + .94) / 4), proj(a, (j + .94) / 4),
        glass[(k + j * 2) % glass.length], .62, .35);
    }
    const x = Math.sin(a) * 4;
    sun.quad([x, 26.5 + 4 * Math.cos(a), -3], [x + .43, 26.5 + 4 * Math.cos(a), -3],
      proj(b, .93), proj(a, .93), glass[k % glass.length], .059, .021);
  }

  // Generic street edges leave the central approach and the quay clear.
  for (const side of sides) {
    for (let k = 0; k < 8; k++) {
      const z = 4 + k * 9.9, x = side * (32 + k * .675);
      const h = 10.4 + ((k * 11 + side) % 5) * 1.4;
      frame(x, z, -side * Math.PI / 2);
      box(0, h / 2, -4.45, 9.92, h, 9.1, [0xc4ac90, 0xbca991, 0xe4d4b3][k % 3], shell);
      box(0, h, -4.45, 10.14, .39, 9.68, buff);
      box(-2.4, 1.47, .22, 2.4, 2.95, .32, oak, wooden);
      box(-2.4, 3.02, .35, 2.88, .22, .46, trim);
      if (k % 3 === 1) {
        for (const u of [-4.8, -1.6, 1.6, 4.8]) box(u, h / 2, .22, .19, h, .19, oak, wooden);
        for (let j = 1; j < Math.floor(h / 3); j++) {
          const y = 3.1 * j;
          box(0, y, .28, 9.86, .26, .25, oak, wooden);
          for (const t of sides) {
            beam([t * 1.6, y, .24], [t * 2.35, y + 1.21, .24], .14, oak, wooden);
            beam([t * 4.8, y, .24], [t * 4.05, y + 1.21, .24], .14, oak, wooden);
          }
        }
      }
      for (const sign of sides) {
        masonry.quad([-5, h, -4.45 + sign * 4.8], [5, h, -4.45 + sign * 4.8],
          [5, h + 4, -4.45], [-5, h + 4, -4.45], slate);
      }
      box(3, h + 3.3, -3.2, 1.32, 3.63, .98, limestone);
      box(3, h + 5.17, -3.2, 1.54, .22, 1.18, shade);
      for (const end of sides) {
        const p: Point = [end * 5, h + 4, -4.45];
        masonry.quad([end * 5, h, -9.25], [end * 5, h, .35], p, p, limestone);
      }
      for (let j = 0; j < Math.floor(h / 3); j++) {
        for (const u of [-3.2, 0, 3.2]) {
          const y = 1.65 + 3.1 * j;
          if (j === 0 && u === -3.2) continue;
          if (j > 0 && (j + k) % 3) {
            for (const t of sides) box(u + t * 1.1, y, .13, .61, 2.12, .11, k % 2 ? 0x5a685c : 0x795a42, wooden);
          }
          box(u, y, .13, 1.47, 2.12, .12, 0x393737);
          box(u, y + .63, .196, 1.41, .76, .02, (j+k)%3 ? 0x626f77 : 0x766246);
          for (const s of sides) box(u + s * .728, y, .205, .1, 2.18, .21, limestone);
          box(u, y, .23, .088, 2.15, .11, buff);
          box(u, y + .23, .21, 1.45, .1, .1, buff);
          box(u, y - 1.11, .2, 1.79, .15, .28, trim);
        }
      }
    }
  }
  // Stone piers and worn timber mooring posts follow the near quay. The
  // passage between the posts and the cathedral stays open along its length.
  frame(0, 0);
  const feet = new Footings();
  for (const z of [-93, -72, -51, -31, -9, 13, 37, 58, 79]) {
    box(61.56, .46, z, 1.16, .96, .99, limestone, shell);
    box(61.56, .944, z, 1.22, .118, 1.06, buff);
    box(61.56, 1.034, z, 1.11, .084, .94, trim);
    box(60.72, .105, z - .11, .53, .236, .53, shade);
    box(60.72, .557, z - .11, .32, .76, .32, oak, wooden);
    for (const y of [.28, .814]) box(60.72, y, z - .11, .347, .076, .347, 0x3a3430);
    box(60.72, .698, z - .11, .137, .115, .757, 0x624633, wooden);
    feet.shade(60.85, z, 1.57, 1.68);
  }
  feet.add(parent);
  // Instanced colour is multiplied by the geometry's vertex colour. Only the
  // uninstanced masonry needs a vertex attribute of its own.
  for (const b of batches) {
    const mesh = new THREE.InstancedMesh(b.geometry, b.material, b.matrices.length);
    mesh.name = 'Notre-Dame · ' + b.geometry.type;
    const color = new THREE.Color();
    b.matrices.forEach((m, i) => {
      mesh.setMatrixAt(i, m);
      mesh.setColorAt(i, color.setHex(b.colours[i]));
    });
    mesh.receiveShadow = b !== light;
    mesh.castShadow = b === shell;
    parent.add(mesh);
  }
  masonry.finish(stoneMaterial(0xffffff), 'Notre-Dame · voûtes et toits');
  panes.finish(stainedGlass, 'Notre-Dame · vitraux');
  const rays = sun.finish(shafts, 'Notre-Dame · étude de lumière');
  rays.matrixAutoUpdate = false;

  // Follow the sun in daylight.ts without creating a second clock or loop.
  // Shaft direction is an artistic approximation of the afternoon light.
  return function setLight(hour: number) {
    const angle = (hour - 13) * Math.PI / 16;
    const high = Math.max(0, Math.cos(angle));
    const direct = Math.min(1, high * 1.2);
    // Shear around the clerestory. The bright ends stay on the windows
    // while shafts and their footprints sweep the pavement together.
    const dx = -.12 * Math.sin(angle), dz = .34 * (1 - high);
    rays.matrix.set(1, dx, 0, -25 * dx, 0, 1, 0, 0, 0, dz, 1, -25 * dz, 0, 0, 0, 1);
    rays.matrixWorldNeedsUpdate = true;
    rays.visible = direct > 0;
    shafts.color.setRGB(1, .6 + .4 * high, .36 + .64 * high);
    shafts.opacity = direct * direct;
    stainedGlass.color.setScalar(.07 + .93 * direct);
    clearGlass.color.setScalar(.1 + .9 * direct);
  };
}
