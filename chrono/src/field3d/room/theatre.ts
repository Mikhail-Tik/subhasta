/* field3d/room/theatre.ts — the things of a theatre of the 1900s that stand in it or repeat (2.20): the portal with its round arch, the
   curtain with the gull drawn to the sides, the stalls' seats, the floodlights, the hall's square lamps. Built with the Kit of props.ts;
   streets.ts draws each as one instanced mesh.

   The portal, the curtain and the lamps follow the two photographs of the hall in «Московский Художественный театр. 1898—1938»
   (М., 1938), p. 23 and 25: a flat arch on short legs with stepped mouldings, a pelmet over the curtain with a sowing of small
   triangles, a gull on each half near the middle seam, waves woven below; lamps like cubes on the balconies' fronts and in a string
   round the ceiling. The photographs are later than 1902; the hall was not rebuilt between. Metres here are read off the photographs. */

import * as THREE from 'three';
import { Kit } from './props';

const H = Math.PI / 2, LIME = 0xe9e3d3, OAK = 0x5e432c, OAKD = 0x3f2c1c, IRON = 0x2a2c2c, CLOTH = 0x6a6a52;
/** the opening: half its width, the height of the arch's centre and of the stage over the stalls' floor */
export const ARCH = { r: 6.4, y: 5.2, stage: 1.0, wall: 11, top: 12.4 };

/** a soft hump: 1 in the middle, 0 with no edge at ±half */
const swell = (x: number, half: number): number => (Math.abs(x) >= half ? 0 : Math.cos((x / half) * H) ** 2);
/** a bent sheet: u to the right, v up, seen from +z */
function sheet(nu: number, nv: number, at: (u: number, v: number) => readonly [number, number, number]): THREE.BufferGeometry {
  const g = new THREE.PlaneGeometry(1, 1, nu, nv), p = g.getAttribute('position') as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...(at(p.getX(i) + 0.5, p.getY(i) + 0.5) as [number, number, number]));
  g.computeVertexNormals();
  return g;
}

/** The wall of the portal at z = 0, seen from the stalls (+z): its base on the stalls' floor. */
export function portalGeometry(): THREE.BufferGeometry {
  const k = new Kit(), { r, y, stage, wall, top } = ARCH;
  const s = new THREE.Shape();
  s.moveTo(-wall, 0); s.lineTo(wall, 0); s.lineTo(wall, top); s.lineTo(-wall, top); s.closePath();
  const hole = new THREE.Path();
  hole.moveTo(-r, stage); hole.lineTo(-r, y); hole.absarc(0, y, r, Math.PI, 0, true); hole.lineTo(r, stage); hole.closePath();
  s.holes.push(hole);
  k.put(new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 40 }), LIME, [0, 0, -0.5]);
  /* the stepped mouldings round it */
  for (const [d, t, c] of [[0.1, 0.13, 0xd8cfba], [0.42, 0.18, 0xe6decb], [0.74, 0.09, 0xb9ad94]] as const) {
    k.put(new THREE.TorusGeometry(r + d, t, 6, 48, Math.PI), c, [0, y, 0.03]);
    for (const m of [-1, 1]) k.cyl(t, t, y - stage, c, [m * (r + d), (y + stage) / 2, 0.03], undefined, 8);
  }
  /* the stage's front, white, running out in one soft curve in the middle, and there the prompter's hood: a low shell whose sides
     flow down into the edge, open towards the stage (the photograph on p. 23) */
  const w = r + 1.3, edge = (x: number): number => 0.5 + 0.62 * swell(x, 1.95), lip = (y: number): number => (y > stage - 0.07 ? 0.06 : 0) + 0.03 * Math.max(0, 1 - y / 0.12);
  k.put(sheet(72, 8, (u, v) => { const x = (2 * u - 1) * w, y = v < 0.7 ? v / 0.7 * (stage - 0.07) : v < 0.8 ? stage - 0.069 : stage; return [x, y, edge(x) + lip(y)]; }), LIME, [0, 0, 0]);
  k.put(sheet(72, 2, (u, v) => { const x = (2 * u - 1) * w; return [x, stage, (edge(x) + 0.06) * (1 - v)]; }), 0xcfc5ae, [0, 0, 0]);
  const hood = (u: number, v: number, off: number): [number, number, number] => {
    const x = (2 * u - 1) * 1.3, t = v * H, front = edge(x) - 0.02 - off;
    return [x * (1 - off * 0.2), stage + 0.004 + Math.max(0, 0.54 * swell(x, 1.3) - off) * Math.sin(t) ** 0.8, front + (0.14 - front) * (1 - Math.cos(t))];
  };
  k.put(sheet(44, 12, (u, v) => hood(u, v, 0)), 0x857a66, [0, 0, 0]);
  /* the ribs its sheets are nailed to */
  for (let i = -4; i <= 4; i++) k.put(sheet(1, 12, (u, v) => { const [x, y, z] = hood(0.5 + i * 0.075 + (u - 0.5) * 0.009, v, -0.006); return [x, y, z]; }), 0x5c5344, [0, 0, 0]);
  k.put(sheet(44, 8, (u, v) => hood(1 - u, v, 0.025)), 0x2c261e, [0, 0, 0]);
  /* the opening he stands in, his lamp's shaded glow on the shelf for the book */
  k.box(1.0, 0.012, 0.5, 0x16120e, [0, stage + 0.004, 0.4]).box(0.62, 0.02, 0.26, OAK, [0, stage + 0.03, 0.3]);
  /* the footlights' trough along the edge */
  for (const m of [-1, 1]) k.box(r - 1.6, 0.14, 0.2, 0x8a8472, [m * (r + 1.6) / 2, stage + 0.07, 0.3]);
  return k.done();
}

/** The curtain drawn to both sides under its pelmet; at the portal's own origin, a little behind it. */
export function curtainGeometry(): THREE.BufferGeometry {
  const k = new Kit(), { r, y, stage } = ARCH, PALE = 0xa79f80, DEEP = 0x5f5a42, GULL = 0xf1ecdc, RAIL = 8.3;
  for (const m of [-1, 1]) {
    /* pleats: strips of cloth standing in a zigzag, pale above, the darker woven water below; the hem a hand over the boards */
    const x0 = 3.5, x1 = r - 0.06, n = 22;
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n, b = x0 + ((x1 - x0) * (i + 1)) / n, x = (a + b) / 2, up = Math.min(RAIL, y + Math.sqrt(Math.max(0, r * r - x * x)) - 0.05);
      const za = i % 2 ? 0.1 : -0.1, w = Math.hypot(b - a, 0.2) + 0.004, turn = Math.atan2(za * 2, b - a) * m;
      for (const [y0, y1, c] of [[stage + 0.04, 3.05, DEEP], [3.05, up, PALE]] as const) k.box(w, y1 - y0, 0.012, c, [m * x, (y0 + y1) / 2, -0.75], [0, turn, 0]);
      /* the waves: three lines of lighter thread stepping along the pleats */
      for (let j = 0; j < 3; j++) k.box(w, 0.03, 0.016, 0x8f8a6c, [m * x, 1.55 + j * 0.46 + 0.07 * Math.sin(i * 0.9 + j), -0.747], [0, turn, 0]);
    }
    /* the gull on this half: a body and two long wings, spread along the cloth */
    for (const [w, h, x, gy, t] of [[0.52, 0.07, 3.92, 3.32, 0.1], [0.62, 0.055, 4.28, 3.52, 0.5], [0.5, 0.05, 3.62, 3.5, -0.45], [0.2, 0.05, 4.24, 3.3, -0.25]] as const) k.box(w, h, 0.02, GULL, [m * x, gy, -0.6], [0, 0, m * t]);
  }
  /* the pelmet: the arch above the rail, sown with small triangles */
  const half = Math.sqrt(r * r - (RAIL - y) ** 2), s = new THREE.Shape(), a = Math.asin((RAIL - y) / r);
  s.moveTo(-half, RAIL); s.absarc(0, y, r, Math.PI - a, a, true); s.closePath();
  k.put(new THREE.ShapeGeometry(s, 32), 0x9a9272, [0, 0, -0.56]).box(2 * half, 0.1, 0.08, OAKD, [0, RAIL, -0.58]);
  for (let i = 0; i < 17; i++) {
    const u = (i % 6) - 2.5 + (i % 12 > 5 ? 0.5 : 0), v = Math.floor(i / 6), x = u * 1.55, yy = RAIL + 0.5 + v * 0.85;
    if (Math.hypot(x, yy - y) < r - 0.4) k.put(new THREE.RingGeometry(0.1, 0.19, 3, 1, -H), 0x5a5440, [x, yy, -0.553]).put(new THREE.CircleGeometry(0.045, 3, -H), 0xc8bf9c, [x, yy, -0.552]);
  }
  return k.done();
}

/** A seat of the stalls: an oak frame, the seat tipped up, a low back; it looks to −z. */
export function seatGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  for (const s of [-1, 1]) k.box(0.045, 0.6, 0.06, OAK, [s * 0.255, 0.3, 0.1]).box(0.05, 0.035, 0.4, OAK, [s * 0.255, 0.615, -0.03]).box(0.04, 0.26, 0.05, OAK, [s * 0.255, 0.75, 0.2]).box(0.06, 0.03, 0.34, OAKD, [s * 0.255, 0.015, 0.02]);
  k.box(0.48, 0.42, 0.035, OAK, [0, 0.72, 0.2], [0.14, 0, 0]).box(0.4, 0.3, 0.02, CLOTH, [0, 0.73, 0.175], [0.14, 0, 0]);
  k.box(0.45, 0.42, 0.05, OAK, [0, 0.5, 0.1], [0.1, 0, 0]).box(0.4, 0.36, 0.04, CLOTH, [0, 0.5, 0.068], [0.1, 0, 0]);
  return k.done();
}

/** A floodlight hung from a rail: a tin hood, the bulb in it; it looks to −z and down. The rail's level is y = 0. */
export function floodlightGeometry(): THREE.BufferGeometry {
  const k = new Kit(), TIN = 0x4a4c48;
  k.stick([0, 0.1, 0], [0, -0.16, 0], 0.012, 0.012, IRON, 6).arc(0.17, 0.01, IRON, [0, -0.3, 0], [0, 0, 0], Math.PI, 4, 10);
  k.group((g) => {
    g.lathe([[0.001, 0], [0.07, 0.01], [0.09, 0.06], [0.15, 0.24], [0.16, 0.25]], TIN, [0, 0, 0], 0, 14).lathe([[0.001, 0.02], [0.066, 0.03], [0.142, 0.235]], 0xd9d4c4, [0, 0.002, 0], 0.25, 14);
    g.put(new THREE.SphereGeometry(0.045, 10, 8), 0xfff0cc, [0, 0.15, 0], undefined, 1);
  }, [0, -0.3, 0.06], [-H - 0.55, 0, 0]);
  return k.done();
}

/** The hall's lamp: a cube of milky glass in a thin frame on a short chain, as on the balconies' fronts. The chain's hook is y = 0. */
export function hallLampGeometry(): THREE.BufferGeometry {
  const k = new Kit();
  k.stick([0, 0, 0], [0, -0.22, 0], 0.006, 0.006, 0x6a5a3a, 4).box(0.15, 0.02, 0.15, 0x6a5a3a, [0, -0.225, 0]);
  k.box(0.13, 0.14, 0.13, 0xfff2d6, [0, -0.305, 0], undefined, 1).box(0.15, 0.015, 0.15, 0x6a5a3a, [0, -0.382, 0]);
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.box(0.012, 0.15, 0.012, 0x6a5a3a, [a * 0.07, -0.305, b * 0.07]);
  return k.done();
}
