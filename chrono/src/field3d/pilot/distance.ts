import * as THREE from 'three';

/** Contextual skyline (U). The blocks and parish steeples close sightlines only.
 * They are not identified addresses, surveyed heights or a second cadastral layer.
 * The near street, the fortress and the cathedral are built separately. */
export function buildQuarter(parent: THREE.Group, place: 'bastille' | 'cathedral'): void {
  let seed = place === 'bastille' ? 1789 : 1793;
  const random = () => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296;
  const pick = (list: number[]) => list[Math.floor(random() * list.length)];
  const walls = [0xc9aa92, 0xd4c5af, 0xead8b9, 0xb89579, 0xd1b997, 0xe6bf9f, 0xb9ae9f];
  const roofs = [0x414c57, 0x675b57, 0x7e5142, 0x485363, 0x575660, 0x815443];
  const glass = [0x454046, 0x40484a, 0x696460, 0x31343a, 0x52606a];
  const xyz: number[] = [], rgb: number[] = [], indices: number[] = [];
  const tint = new THREE.Color();
  let x = 0, z = 0, dx = 1, dz = 0;

  // A local frontage runs along (dx,dz). Positive v faces the street.
  type P = [number, number, number];
  function panel(a: P, b: P, c: P, d: P, color: number, low = 1) {
    const i = xyz.length / 3;
    tint.setHex(color);
    for (const [u, y, v] of [a, b, c, d]) xyz.push(x + u * dx - v * dz, y, z + u * dz + v * dx);
    for (const k of [low, low, 1, 1]) rgb.push(tint.r * k, tint.g * k, tint.b * k);
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  function front(u: number, y: number, v: number, w: number, h: number, color: number) {
    const l = u - w / 2, r = u + w / 2;
    panel([l,y,v], [r,y,v], [r,y+h,v], [l,y+h,v], color);
  }
  // Two courses form the steep lower and shallow upper slopes of each roof.
  function course(u: number, v: number, y: number, h: number, w: number, d: number,
                  color: number, W = w, D = d, low = .86, cap = false) {
    const ring = (a: number, b: number, height: number): P[] =>
      [[u-a,height,v+b], [u+a,height,v+b], [u+a,height,v-b], [u-a,height,v-b]];
    const a = ring(w, d, y), b = ring(W, D, y + h);
    for (let i = 0; i < 4; i++) {
      const j = (i+1)%4;
      panel(a[i], a[j], b[j], b[i], color, low);
    }
    if (cap) panel(b[0], b[1], b[2], b[3], color);
  }

  function house(width: number, distant: boolean) {
    const wall = pick(walls), slate = pick(roofs);
    const w = width / 2, d = 4.1 + random(), floors = 2 + Math.floor(random() * 3);
    const h = 3.4 + floors * (2.85 + .34 * random()) + (distant ? 3 : 0);
    const pitch = 2 + random() * 1.3;
    course(0, 0, -.1, h+.1, w, d, wall, w, d, .53);
    course(0, 0, h, pitch, w, d+.15, slate, w, d-1, .68);
    course(0, 0, h+pitch, 1.6, w, d-1, slate, w-.4, .09, .93, true);
    const chimney = (random() < .5 ? 1 : -1) * (w-.92);
    course(chimney, .85, h+pitch, 2.84, .73, .37, wall, .73, .37, .71, true);
    course(chimney, .85, h+pitch+2.77, .27, .86, .45, 0x915441, .86, .45, 1, true);
    if (distant) return;
    front(0, h-.46, d+.08, width, .2, 0x786455);
    front(0, h-.28, d+.12, width, .28, 0xe7d5bd);
    front(0, 3.12, d+.06, width, .22, 0xe3c6a5);
    const bays = Math.floor(width / 2.48);
    for (let j = 0; j < bays; j++) {
      const u = (j+.5) * width / bays - w;
      front(u, 0, d+.08, 1.62, 2.86, j === 0 ? 0x624535 : pick(glass));
      for (let k = 0; k < floors; k++) {
        const y = 3.87 + k * (h-3.4) / floors;
        front(u, y, d+.09, 1.14, 1.85, pick(glass));
        front(u, y-.14, d+.14, 1.56, .16, 0xf0dbbc);
        if (random() > .67) front(u, y, d+.13, .095, 1.85, 0xc7bca8);
      }
      if (j%2 === 0) {
        front(u, h+.17, d+.13, 1.47, 1.82, wall);
        front(u, h+.4, d+.18, 1.1, 1.32, 0x3a3736);
        front(u, h+1.95, d+.16, 1.72, .19, 0x343b40);
      }
    }
  }

  // Frontages in separate rows leave cross streets and staggered rooflines.
  function row(x0: number, z0: number, x1: number, z1: number, distant = false) {
    const length = Math.hypot(x1-x0, z1-z0);
    const n = Math.round(length / (distant ? 17 : 12));
    dx = (x1-x0)/length; dz = (z1-z0)/length;
    let offset = 0;
    for (let i = 0; i < n; i++) {
      const size = (length-offset) / (n-i) * (i === n-1 ? 1 : .86+.28*random());
      const setback = random() * 1.4;
      x = x0 + (offset+size/2)*dx + setback*dz;
      z = z0 + (offset+size/2)*dz - setback*dx;
      house(size-.04, distant);
      offset += size;
    }
  }

  function steeple(cx: number, cz: number, h: number, peak: number) {
    x = cx; z = cz; dx = 1; dz = 0;
    course(0, 0, 0, h, 4, 4, 0xd7c2a2);
    for (const y of [h-7,h-.65]) course(0, 0, y, .65, 4.35, 4.35, 0xe8d5b6, 4.35, 4.35, .42, true);
    for (let i = 0; i < 4; i++) {
      [dx,dz] = [-dz,dx];
      for (const s of [-1,1]) front(s*1.46, h-5.82, 4.08, 1.65, 4.63, 0x433f40);
    }
    course(0, 0, h, 2.2, 4.58, 4.58, 0x475062, 2.93, 2.93);
    course(0, 0, h+2.2, peak, 2.93, 2.93, 0x424859, .16, .16);
    course(0, 0, h+peak+2, 2.4, .12, .12, 0x73583e);
    course(0, 0, h+peak+3.6, .18, .76, .12, 0x73583e);
  }

  if (place === 'bastille') {
    row(-65, 107, -69, -147);
    row(-61, -153, 143, -148);
    row(151, -148, 149, 111);
    row(142, 121, -69, 123);
    row(-39, 85, -42, 18);
    row(44, 21, 40, 96);
    row(57, 24, 134, 27);
    row(119, 90, 51, 95);
    steeple(-93,-55,27,15);
    steeple(86,149,31,9);
    steeple(44,-182,29,18);
  } else {
    // The two banks are kept open along the Seine, x=62..137.
    row(-57, 104, -53, -152);
    row(-47, -160, 47, -159);
    row(49, -144, 50, -11);
    row(51, 114, -53, 114);
    row(158, -234, 155, 230);
    row(192, -245, 190, 248, true);
    steeple(-83, 42, 28, 11);
    steeple(174, -72, 32, 17);
    steeple(-14, 139, 27, 8);
  }
  const limit = place === 'bastille' ? 219 : 48;
  row(-195, 195, -206, -205, true);
  row(-194, -212, limit, -207, true);
  row(limit, 205, -195, 199, true);
  if (place === 'bastille') row(212, -198, 201, 191, true);

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(rgb, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const quarter = new THREE.Mesh(geometry, new THREE.MeshLambertMaterial({ vertexColors: true }));
  quarter.name = 'Paris · skyline (U)';
  parent.add(quarter);
}
