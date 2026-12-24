import type { Scene, ShaderMaterial, Vector4 } from 'three';
import type { City } from '../city';
import type { Masonry } from '../plan1812';
import type { Workshop } from './workshop';

const cream = 0xffefd1, granite = 0x94877d, yellow = 0xefbe69;
const iron = 0x292c33, gilt = 0xf8c359, glass = 0x354150, stone = 0xc3b39d;

// Oil lanterns share the existing batches. Glass warms as daylight fades.
function lantern(k: Workshop, x: number, h: number, z: number) {
  k.box(0xb8a887, x, h, z, .37, .57, .37, 0, 'lantern');
  for (const a of [-1, 1]) {
    k.box(iron, x, h + .3 * a, z, .51, .052, .51, 0, 'iron');
    for (const b of [-1, 1]) k.box(iron, x + a * .19, h, z + b * .19, .032, .6, .032, 0, 'iron');
    k.box(gilt, x, h - .24, z + a * .2, .38, .027, .025, 0, 'brass');
  }
  k.put('cone', iron, x, h + .47, z, .74, .34, .74, 0, 0, 'iron');
  k.put('ball', gilt, x, h + .65, z, .105, .125, .105, 0, 0, 'brass');
}

function lamp(k: Workshop, x: number, z: number, h = 3.55) {
  k.at(x, z);
  k.put('post', granite, 0, .19, 0, .51, .58, .51, 0, 0, 'limestone');
  k.put('coat', iron, 0, .61, 0, .29, .38, .29, 0, 0, 'iron');
  k.put('post', iron, 0, h * .5, 0, .101, h, .101, 0, 0, 'iron');
  for (const y of [.47, .81, h - .4]) k.put('post', gilt, 0, y, 0, y < .5 ? .39 : .17, .057, y < .5 ? .39 : .17, 0, 0, 'brass');
  lantern(k, 0, h, 0);
}

function bollard(k: Workshop, x: number, z: number) {
  k.at(x, z);
  k.put('post', granite, 0, .08, 0, .41, .29, .41, 0, 0, 'limestone');
  k.put('post', iron, 0, .44, 0, .23, .54, .23, 0, 0, 'iron');
  k.put('post', gilt, 0, .62, 0, .25, .037, .25, 0, 0, 'brass');
  k.put('ball', iron, 0, .73, 0, .32, .23, .32, 0, 0, 'iron');
}

// Both axes follow the local slope. The paving sits just above the
// measured relief, leaving its height field and the walking path intact.
function kerb(k: Workshop, x: number, z: number, yaw: number, w: number, d = .33, winter = false) {
  const g = k.ground, dx = Math.cos(yaw), dz = Math.sin(yaw);
  const at = (a: number, b: number) => g.heightAt(x + dx * a - dz * b, z + dz * a + dx * b);
  const rise = at(w / 2, 0) - at(-w / 2, 0), fall = at(0, d / 2) - at(0, -d / 2);
  const cap = d > 1 ? .057 : .132;
  k.at(x, z, yaw);
  k.put('box', winter ? 0xbcc3c4 : granite, 0, cap - .14, 0, Math.hypot(w, rise) - .018, .28, Math.hypot(d, fall),
    Math.atan2(rise, w), -Math.atan2(fall, d), d > 1 ? 'ashlar' : 'limestone');
}

/** Dark recessed reveal, keyed arch and voussoirs at the existing entrance. */
function entrance(k: Workshop, face: number, radius: number, spring: number) {
  k.box(0x221e1e, 0, spring / 2, face, radius * 2, spring + 1.4, .53);
  k.put('post', 0x221e1e, 0, spring, face, 2 * radius, .52, 2 * radius, 0, Math.PI / 2);
  for (let i = 0; i <= 24; i++) {
    const a = (i + .5) * Math.PI / 25;
    k.box(i % 2 ? cream : stone, (radius + .19) * Math.cos(a), spring + (radius + .19) * Math.sin(a),
      face + .25, i === 12 ? 1.21 : .69, radius * .142, 1.05, a);
  }
  for (const s of [-1, 1]) {
    const x = s * (radius + .21);
    k.box(cream, x, spring / 2, face + .24, .72, spring, 1.13, 0, 'limestone');
    for (const y of [.54, spring]) k.box(stone, x, y, face + .34, 1.13, .48, 1.31);
    k.box(0x48372f, s * radius * .77, spring * .45, face + .33, radius * .43, spring * 1.1, .16, 0, 'timber');
    for (const y of [.86, spring * .75]) {
      k.box(iron, s * radius * .81, y, face + .45, radius * .38, .14, .08, 0, 'iron');
      for (const u of [.65, .88]) k.put('ball', gilt, s * radius * u, y, face + .505, .09, .09, .055, 0, 0, 'brass');
    }
  }
}

function portico(k: Workshop, x: number, z: number, h: number, n: number) {
  const run = (n - 1) * 3.84;
  k.box(granite, x, -.06, z + 2.1, run + 4.3, 1.8, 5, 0, 'ashlar');
  for (let i = 0; i < 4; i++) k.box(stone, x, .61 - .21 * i, z + 4.65 + .46 * i, run + 4.7, .44, .71, 0, 'ashlar');
  for (let i = 0; i < n; i++) {
    const u = x - run * .5 + i * 3.84;
    k.put('coat', cream, u, h * .5, z + 3, 1.68, h - 1.2, 1.68, 0, 0, 'limestone');
    for (const y of [1.05, h - .65]) {
      k.put('post', stone, u, y, z + 3, 1.86, .43, 1.86);
      k.box(cream, u, y > 2 ? y + .36 : y - .38, z + 3, 1.96, .39, 1.96);
    }
  }
  k.box(cream, x, h + .43, z + 2.07, run + 4.29, 1.1, 5.61);
  k.box(granite, x, h + 1.13, z + 2.07, run + 4.82, .28, 5.7);
  for (let j = 0; j < 16; j++) {
    const w = (run + 4) * (1 - j / 16);
    k.box(stone, x, h + 1.32 + j * .206, z + 2.05, w, .23, 5);
  }
  for (const s of [-1, 1]) {
    const half = run / 2 + 2.7;
    k.box(cream, x + half / 2 * s, h + 2.89, z + 2.28, Math.hypot(half, 3.55) + .27, .53, 5.85, -s * Math.atan2(3.55, half));
    k.put('bronze', cream, x + s * 2.62, h + 2.36, z + 4.52, 4.8, .83, .51, -s * .15);
  }
  k.put('post', gilt, x, h + 2.68, z + 4.58, 1.66, .27, 1.66, 0, Math.PI / 2, 'brass');
}

function admiralty(k: Workshop, b: Masonry['buildings'][number], winter: boolean) {
  k.at(b.x, b.z, b.yaw, k.ground.heightAt(b.x, b.z) - .6);
  // landmarks.ts leaves the principal wing shallow; extend its front to
  // the plan's width while retaining the existing tower and gilt needle.
  const z = b.w / 2, H = b.h, L = b.l;
  k.box(yellow, 0, H / 2 - .55, (8 + z) / 2, L, H + 1.04, z - 7.9, 0, 'plaster');
  k.put('box', winter ? 0xcbd6d9 : 0x485650, 0, H + 2.33, 7.4, L + .66, .51, 16.26, 0, .305);
  for (const y of [1.26, 5.53, 6.05, 12.83, 15.51, 16.04]) {
    k.box(y < 2 ? granite : cream, 0, y, z + .23, L + .78, y < 2 ? 1.24 : .38, y > 15 ? 1.18 : .56);
  }
  // A pair of order wings, two registers of sash windows and a low attic.
  for (const s of [-1, 1]) {
    for (let i = 0; i < 36; i++) {
      const x = s * (16 + i * 4.73);
      for (const y of [3.64, 9.38, 14.06]) {
        const h = y === 3.64 ? 2.6 : y < 13 ? 4.26 : 1.28;
        // Recess the glazing behind the outer moulding and a projecting sill.
        k.box(0xb08858, x, y - .1, z + .08, 2.63, h + .62, .14);
        k.box(cream, x, y, z + .09, 2.32, h + .39, .2, 0, 'limestone');
        for (const side of [-1, 1]) k.box(cream, x + side * 1.06, y, z + .28, .2, h + .32, .34, 0, 'limestone');
        k.box(stone, x, y - h * .5 - .17, z + .22, 2.59, .21, .74, 0, 'limestone');
        const shutter = (i * 3 + Math.floor(y)) % 8 === 0;
        k.box(shutter ? 0x754f39 : glass, x, y, z + .19, 1.92, h, .09, 0, shutter ? 'timber' : 'glass');
        k.box(stone, x, y, z + .26, .09, h, .12, 0, 'timber');
        if (!shutter && h > 3) k.box(stone, x, y - h * .17, z + .27, 1.92, .065, .11, 0, 'timber');
        k.box(stone, x, y + h * .16, z + .27, 1.92, .11, .13, 0, 'timber');
        if (y < 13) k.box(cream, x, y + h / 2 + .24, z + .15, 2.64, .29, .88);
      }
      if (i % 5 === 1) k.box(cream, x + s * 2.36, 10.8, z + .18, .94, 9.26, .72);
    }
    portico(k, s * 77, z, H - 1.78, 10);
    portico(k, s * 168, z, H - 1.78, 8);
  }
  k.box(yellow, 0, 10.1, z + .83, 26.43, 21.35, 3.7, 0, 'plaster');
  for (let i = 0; i < 18; i++) k.box(0xd9ac6e, 0, 1.23 + i * .79, z + 2.74, 26.4, .083, .12);
  for (const y of [14.44, 18.8, 20.34]) k.box(cream, 0, y, z + .92, 27.53, .79, 4.62);
  for (let i = -12; i <= 12; i++) {
    k.put('ball', cream, i, 16.27 + .24 * Math.sin(i), z + 2.76, 1.47, 1.7, .71, Math.sin(i) * .5);
    k.put('ball', stone, i, 17.14 + .24 * Math.sin(i), z + 2.76, .54, .58, .52);
  }
  entrance(k, z + 2.93, 4.93, 7.28);
  // Gilt ship silhouette, static like the monument and the sculpted frieze.
  k.box(gilt, 0, 70.08, 0, 3.64, .47, .63, 0, 'brass');
  for (let i = -1; i < 2; i++) {
    k.box(gilt, i * 1.14, 71, 0, .12, 2.27, .1, 0, 'brass');
    k.box(gilt, i * 1.14, 71 + .09 * i, 0, .86, .78, .15, .13, 'brass');
  }
}

/** Static sculptural silhouette on a rock. The upper planes face the Neva.
 * No animated likeness or historical measurements are implied. */
function monument(k: Workshop, winter: boolean) {
  const p = k.ground.toLocal(59.936959, 30.303042);
  k.at(p.x, p.z, -1.79);
  k.box(granite, 0, .14, 0, 12.6, .62, 6.77);
  k.box(winter ? 0xd5dde5 : stone, 0, .47, 0, 12.32, .17, 6.53);
  k.put('graniteWave', 0x99877b, 0, 0, 0, 1, 1, 1, 0, 0, 'granite');
  k.put('horseman', 0x496158, 0, 0, 0, 1, 1, 1, 0, 0, 'patina');
}

function embankment(k: Workshop, winter: boolean) {
  const g = k.ground;
  // Follow the southern edge of the same Neva mask used by buildWater.
  // The stone coping, lamp spacing and mooring bollards are U.
  const trace: {x: number; z: number}[] = [];
  for (let i = 0; i < g.cols; i++) {
    const x = g.x0 + i * g.dx;
    if (x < -460 || x > 480) continue;
    for (let j = g.rows - 1; j > 1; j--) {
      const z = g.z0 + j * g.dz;
      if (z > 142 || z < -670 || !(g.marks[j * g.cols + i]! & 4)) continue;
      trace.push({ x, z: z + g.dz * .64 }); break;
    }
  }
  const bank = trace.map((p,i) => ({x:p.x, z:(trace[i-1]?.z ?? p.z) * .22 + p.z * .56 + (trace[i+1]?.z ?? p.z) * .22}));
  for (let i = 1; i < bank.length; i++) {
    const a = bank[i - 1]!, b = bank[i]!, dx = b.x - a.x, dz = b.z - a.z;
    const length = Math.hypot(dx, dz);
    if (length > 87) continue;
    const n = Math.ceil(length / 3.8), yaw = Math.atan2(dz, dx);
    for (let j = 0; j < n; j++) {
      const t = (j + .5) / n, x = a.x + t * dx, z = a.z + t * dz;
      k.at(x, z, yaw);
      k.box(j % 2 ? granite : 0x88786e, 0, -1.67, 0, length / n + .025, 4.73, 1.38, 0, 'ashlar');
      k.box(stone, 0, .71, 0, length / n - .03, .28, 1.65, 0, 'limestone');
      if (j % 4 === 0) {
        k.put('post', iron, 0, 1.02, 0, .31, .5, .31, 0, 0, 'iron');
        k.put('post', 0x454044, 0, 1.26, 0, .49, .11, .49, 0, 0, 'iron');
        k.put('post', 0x50474a, 0, .91, 0, .49, .12, .49, 0, 0, 'iron');
      }
      kerb(k, x - dz / length * 2.19, z + dx / length * 2.19, yaw, length / n, 3.03, winter);
      kerb(k, x - dz / length * 3.86, z + dx / length * 3.86, yaw, length / n, .34, winter);
    }
    lamp(k, a.x - dz / length * 2.4, a.z + dx / length * 2.4, 4.1);
  }
}

/** Match the bays of the hall in works.ts instead of painting a second
 * grid of windows. The detailing is a period study, not a survey. */
function wing(k: Workshop, b: Masonry['buildings'][number], senate: boolean) {
  const y = k.ground.heightAt(b.x, b.z) - .6;
  const floors = Math.floor(b.h / 5), n = Math.floor((b.l - 4) / 4.2);
  const pitch = (b.l - 4) / n, z = b.w / 2;
  k.at(b.x, b.z, b.yaw + Math.PI, y);
  for (const h of [1, b.h - 1.08, b.h - .25]) k.box(h < 2 ? granite : cream, 0, h, z, b.l + .42, h < 2 ? 1.55 : .58, 1.2);
  for (let j = 0; j < n; j++) {
    const x = -b.l / 2 + 2 + (j + .5) * pitch;
    for (let i = 0; i < floors; i++) {
      const h = 2.9 + i * 5 + (b.h - floors * 5) * .5;
      k.box(glass, x, h, z + .112, 1.19, 2.59, .036, 0, 'glass');
      k.box(stone, x, h, z + .155, .087, 2.67, .16, 0, 'timber');
      k.box(stone, x, h + .39, z + .11, 1.26, .096, .24);
      k.box(cream, x, h - 1.58, z + .12, 2.19, .29, .69);
    }
    if (j % 4 === 0) k.box(cream, x - pitch * .5, b.h / 2, z + .11, 1.04, b.h - 1.14, .59);
  }
  portico(k, 0, z, b.h - 1.32, 8);
  if (senate) {
    k.at(b.x, b.z, b.yaw - Math.PI / 2, y);
    portico(k, 0, b.l / 2, b.h - 1.32, 6);
  }
}

export function petersburg(k: Workshop, m: Masonry, winter: boolean): void {
  for (const b of m.buildings) {
    if (b.name === 'Адмиралтейство, главный корпус') admiralty(k, b, winter);
    // Retain the earlier Senate block. No later Senate/Synod linking arch.
    if (b.name === 'Сенат') wing(k, b, true);
    if (b.name === 'Адмиралтейство, западный корпус') wing(k, b, false);
    if (b.name === 'Колокольня Петропавловского собора') {
      k.at(b.x, b.z, b.yaw);
      k.put('ball', gilt, 0, b.h - 1.1, 0, 1.89, 1.95, 1.89, 0, 0, 'brass');
      k.box(gilt, 0, b.h + 1.4, 0, .29, 4.31, .27, 0, 'brass');
      k.box(gilt, 0, b.h + 2.31, 0, 2.41, .28, .27, 0, 'brass');
    }
  }
  monument(k, winter);
  embankment(k, winter);
  for (const s of [-1, 1]) {
    for (let i = 0; i < 56; i++) kerb(k, 52 + s * 6.06, 35 + i * 1.86, Math.PI / 2, 1.86, .32, winter);
    for (let i = 0; i < 7; i++) bollard(k, 52 + s * 6.42, 94 - i * 8);
  }
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) lamp(k, 52 + s * 7.98, 101 - i * 20);
  for (let i = 0; i < 5; i++) lamp(k, -334 + 17 * i, 55 - 4 * i);
}

// Detail the same gate tower and four static clock faces as landmarks.ts.
function spasskaya(k: Workshop, t: Masonry['towers'][number]) {
  const H = t.height, T = t.tent ?? 0;
  for (let side = 0; side < 4; side++) {
    k.at(t.x, t.z, side * Math.PI / 2, k.ground.heightAt(t.x, t.z) - 1.5);
    if (side % 2 === 0) entrance(k, 8.74, 3.29, 7.35);
    for (const s of [-1, 1]) {
      k.box(0xa65335, s * 7.75, H / 2, 8.59, 1.2, H - .72, .59, 0, 'ashlar');
      k.box(cream, s * 7.75, H - 1.61, 8.77, 1.42, .58, .78);
      for (let i = 0; i < 4; i++) {
        const x = s * (i * 1.77 + .88);
        k.box(0x442928, x, H - 4.37, 8.62, 1.09, 2.22, .34);
        k.put('post', 0x442928, x, H - 3.26, 8.62, 1.09, .34, 1.09, 0, Math.PI / 2);
        k.box(cream, x + s * .78, H - 4, 8.79, .26, 3.3, .5);
      }
    }
    for (const y of [H - 2.2, H - 5.95, H - 6.57]) k.box(stone, 0, y, 8.73, 17.5, .4, .84);
    const h = H + T * .26;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      k.box(gilt, -3.18 * Math.sin(a), h + 3.18 * Math.cos(a), 5.99, .146, .56, .11, a, 'brass');
    }
    k.put('post', gilt, 0, h, 6.03, .42, .17, .42, 0, Math.PI / 2, 'brass');
  }
}

/** Wooden shutters, awnings and counters follow the surveyed perimeter
 * of the shops, including the number of bays inferred in city.arcadeBlock. */
function shutters(k: Workshop, p: NonNullable<Masonry['buildings'][number]['poly']>) {
  const [a, b, c, d] = p;
  if (!a || !b || !c || !d) return;
  const length = Math.hypot(b.x - a.x, b.z - a.z), width = Math.hypot(d.x - a.x, d.z - a.z);
  const nb = Math.floor(length / 3.8), stride = length / nb, cx = (a.x + c.x) / 2, cz = (a.z + c.z) / 2;
  // Lowest point sampled by the arcade's own plinth (city.floor).
  const g = k.ground, r = length / 2;
  let y = g.heightAt(cx, cz);
  for (let i = 0; i < 8; i++) y = Math.min(y, g.heightAt(cx + r * Math.cos(i * Math.PI / 4), cz + r * Math.sin(i * Math.PI / 4)));
  const yaw = Math.atan2(a.z - b.z, a.x - b.x);
  k.at(cx, cz, yaw, y - .15);
  const z = width / 2;
  k.box(stone, 0, 4.58, z + .23, length, .26, .63);
  for (let i = 0; i < nb; i++) {
    const x = (i + .5) * stride - length / 2;
    k.box(stone, x - stride / 2, 2.2, z + .17, .72, 4.4, .62);
    k.box(cream, x - stride / 2, 2.76, z + .17, 1.08, .31, .83);
    k.box(granite, x - stride / 2, .36, z + .17, .99, .56, .77);
    for (const s of [-1, 1]) k.box(0x805438, x + 1.21 * s, 1.43, z + .26, .44, 2.75, .13, 0, 'timber');
    if (i % 6 === 1) {
      k.box(iron, x, 4.7, z + .63, .068, .085, 1.32, 0, 'iron');
      k.box(iron, x, 4.54, z + 1.18, .049, .36, .049, 0, 'iron');
      lantern(k, x, 3.74, z + 1.18);
    }
    if (i % 4 === 0) {
      for (let j = 0; j < 7; j++) k.put('box', j % 2 ? 0xb44e2e : 0xd7be92,
        x + (j - 3) * .54, 3.35, z + 1.45, .54, .089, 2.97, 0, .33);
      for (const s of [-1, 1]) k.box(0x59311e, x + s * 1.73, 1.48, z + 2.71, .11, 3.06, .11, 0, 'timber');
      k.box(0x86523c, x, .65, z + 1.63, 2.69, 1.24, .84, 0, 'timber');
      for (let j = 0; j < 4; j++) k.put('post', j % 2 ? 0xc99760 : 0xb26139, x + j * .56 - .84, 1.46, z + 1.62, .51, .41, .51);
    }
  }
  // Uninterrupted access to the arcade from the open side of the square.
  const ux = Math.cos(yaw), uz = Math.sin(yaw);
  for (let i = 0; i < nb * 2; i++) {
    const u = (i + .5) * stride * .5 - length * .5;
    const x = cx + ux * u - uz * (z + 3.45), pz = cz + uz * u + ux * (z + 3.45);
    kerb(k, x, pz, yaw, stride * .5);
    if (i % 8 === 3) bollard(k, x - uz * .49, pz + ux * .49);
  }
}

/** B-61 (24 Dec): the shops along the Kremlin wall — their shutters, awnings, counters, wares and lanterns — in a kit of their own,
 *  so that they go when the shops burn (Popov 1876, p. 32; Sytin 1972, pp. 325–326; capitals/index.ts) */
export function moscowShops(k: Workshop, m: Masonry): { x: number; z: number }[] {
  const at: { x: number; z: number }[] = [];
  for (const b of m.buildings) if (b.arcade && b.poly && b.name.startsWith('Лавки вдоль')) { shutters(k, b.poly); at.push({ x: b.x, z: b.z }); }
  return at;
}

export function moscow(k: Workshop, m: Masonry, manors: City['manors']): void {
  for (const t of m.towers) if (t.name === 'Спасская башня') spasskaya(k, t);
  // Re-use generated courtyards. Gate urns, narrow iron bars and bollards
  // sit inside each original lot. No second set of speculative houses.
  for (const p of manors) {
    if (Math.hypot(p.x, p.z) > 1300) continue;
    const x = p.x - p.nx * 8, z = p.z - p.nz * 8;
    k.at(x, z, Math.atan2(-p.nx, p.nz));
    for (const s of [-1, 1]) {
      k.put('post', granite, s * 1.94, .21, -.78, .4, 1.02, .4);
      k.put('ball', iron, s * 1.94, .73, -.78, .41, .19, .41, 0, 0, 'iron');
      k.box(stone, s * 2.39, 1.69, -.35, .62, 4.13, .56, 0, 'ashlar');
      k.box(cream, s * 2.39, 3.63, -.35, .95, .22, .94);
      k.put('post', granite, s * 2.39, 3.86, -.35, .5, .36, .5);
      k.put('bronze', stone, s * 2.39, 4.13, -.35, .71, .76, .71);
      for (let i = 0; i < 19; i++) {
        const u = s * (3 + .26 * i);
        k.box(iron, u, .99, -.25, .044, 2.23, .07, 0, 'iron');
        k.put('cone', gilt, u, 2.17, -.25, .09, .17, .09, 0, 0, 'brass');
      }
      for (const y of [.58, 1.87]) k.box(iron, s * 5.36, y, -.25, 4.97, .074, .063, 0, 'iron');
    }
  }
}

/** U: a trodden access across the meadow to the Admiralty gate. Stay on
 * the DEM and use the same cobble response as the surrounding streets. */
export function approach(scene: Scene) {
  const surfaces = new Map<ShaderMaterial, string>();
  scene.traverse(o => {
    if (!('material' in o)) return;
    const m = o.material as ShaderMaterial;
    if (!m?.uniforms?.uCityOn || surfaces.has(m)) return;
    surfaces.set(m, m.fragmentShader);
    (m.uniforms.uLane?.value as Vector4 | undefined)?.set(52, 12, 172, 6.6);   // no grass on the way to the Admiralty
    m.fragmentShader = m.fragmentShader.replace('vec3 m = texture(uCity, cuv).rgb;', /* glsl */ `
      vec3 m = texture(uCity, cuv).rgb;
      float path = abs(p.x - 52.0 + n2(p * .11) - .5);
      float lane = (1.0 - smoothstep(5.45,7.2,path)) * smoothstep(9.,22.,p.y)
                 * (1.0 - smoothstep(151.,185.,p.y));
      m.rb = mix(m.rb, vec2(.88,0.),lane);`);
    m.needsUpdate = true;
  });
  return () => surfaces.forEach((s, m) => { m.fragmentShader = s; m.needsUpdate = true; });
}
