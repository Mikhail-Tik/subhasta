/* field3d/landmarks.ts — the town's heroes in high detail: the buildings an eye goes to first on Red Square and Cathedral Square.

   Moscow: the Pokrovsky cathedral (nine churches on one raised base, the central tent, domes each of its own shape and pattern,
   the tented belfry), the Ivan the Great bell tower (eight-sided tiers, the arches of its belfries, the gilt head), the Spasskaya,
   Nikolskaya, Troitskaya, Borovitskaya and Vodovzvodnaya towers (their tiers and tents, the Spasskaya's clock), the Uspensky,
   Arkhangelsky and Annunciation cathedrals (zakomaras, drums, heads). Petersburg: the Peter and Paul cathedral's spire and the
   Admiralty's — models for the cities' agent to place by the plan (`PETERSBURG`).

   Where each stands, its name, its size where the plan's file gives one (`w`, `l`, `h`, a tower's `height` and `tent`) are the
   file's, with its sources. Everything else — the tiers, the proportions, the patterns, the colours — is a reconstruction after
   the buildings' general look of the 16th–17th centuries, without a number from a source, and the card says so (`landmarkNote`).
   What a source in the package says changed after 1812 is told on the card, and the look of September 1812 is the one drawn.

   The geometry is built by code (no data in the page): one BufferGeometry for all, smooth round its axes, in the works' own
   attributes (position, normal, colour, kind), drawn by the works' material — one draw call. field3d/works.ts leaves these
   buildings to this module (`isLandmark`). */
import * as THREE from 'three';
import type { Ground } from './ground';
import type { Masonry } from './plan1812';

type RGB = [number, number, number];
type Paint = RGB | ((i: number, q: number) => RGB);
/* the palette on stone: brick, white stone and limewash, leaf gold, green glaze, cinnabar, lazurite, the dark of an opening */
const BRICK: RGB = [0.6, 0.3, 0.22], BRICK2: RGB = [0.5, 0.24, 0.18], WHITE: RGB = [0.92, 0.89, 0.82], CREAM: RGB = [0.94, 0.9, 0.78];
const GOLD: RGB = [0.86, 0.68, 0.24], GREEN: RGB = [0.18, 0.4, 0.3], GREEN2: RGB = [0.28, 0.52, 0.36], RED: RGB = [0.74, 0.22, 0.16];
const BLUE: RGB = [0.36, 0.5, 0.7], YELLOW: RGB = [0.88, 0.74, 0.34], DARK: RGB = [0.07, 0.065, 0.07], SILVER: RGB = [0.68, 0.7, 0.72];
const CLOCK: RGB = [0.12, 0.17, 0.34], IRONROOF: RGB = [0.3, 0.4, 0.34];
/* the works' kinds (works.ts): 3 plaster and white stone, 4 metal and glaze, 5 brick, 6 brick under limewash */
const K_WHITE = 3, K_METAL = 4, K_BRICK = 5;
/* A-33: the Kremlin's towers stood limewashed with its walls in 1812 (works.ts, the walls' note): brick under an old wash */
const K_LIMED = 6;

class Builder {
  readonly pos: number[] = []; readonly nor: number[] = []; readonly col: number[] = []; readonly kind: number[] = [];
  private ox = 0; private oz = 0; private oy = 0; private c = 1; private s = 0;
  /** the frame of the next building: its place, its foot, its turn (radians; local a along the turn, b across) */
  at(x: number, z: number, y0: number, yaw = 0): this { this.ox = x; this.oz = z; this.oy = y0; this.c = Math.cos(yaw); this.s = Math.sin(yaw); return this; }
  P(a: number, b: number, h: number): THREE.Vector3 { return new THREE.Vector3(this.ox + this.c * a - this.s * b, this.oy + h, this.oz + this.s * a + this.c * b); }
  N(na: number, nb: number, ny: number): THREE.Vector3 { return new THREE.Vector3(this.c * na - this.s * nb, ny, this.s * na + this.c * nb).normalize(); }
  private v(p: THREE.Vector3, n: THREE.Vector3, rgb: RGB, k: number): void { this.pos.push(p.x, p.y, p.z); this.nor.push(n.x, n.y, n.z); this.col.push(rgb[0], rgb[1], rgb[2]); this.kind.push(k); }
  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, rgb: RGB, k: number, na?: THREE.Vector3, nb?: THREE.Vector3, nc?: THREE.Vector3): void {
    const n = new THREE.Vector3().subVectors(b, a).cross(new THREE.Vector3().subVectors(c, a)).normalize();
    this.v(a, na ?? n, rgb, k); this.v(b, nb ?? n, rgb, k); this.v(c, nc ?? n, rgb, k);
  }
  quad(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: RGB, k: number): void { this.tri(a, b, c, rgb, k); this.tri(a, c, d, rgb, k); }
  /** both faces (a thin plate: a gable, a clock's face) */
  plate(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3, rgb: RGB, k: number): void { this.quad(a, b, c, d, rgb, k); this.quad(d, c, b, a, rgb, k); }

  /** A body of revolution on `n` sides round (a, b): rings of [radius, height]; smooth round the axis, each band its own slope. */
  lathe(a: number, b: number, y: number, prof: [number, number][], n: number, paint: Paint, k: number, turn = Math.PI / n): void {
    const ang = (i: number): number => turn + (i / n) * Math.PI * 2;
    for (let q = 0; q < prof.length - 1; q++) {
      const [r0, h0] = prof[q]!, [r1, h1] = prof[q + 1]!;
      if (r0 < 1e-3 && r1 < 1e-3) continue;
      const dr = r1 - r0, dh = h1 - h0, L = Math.hypot(dr, dh) || 1, nr = dh / L, ny = -dr / L;
      for (let i = 0; i < n; i++) {
        const t0 = ang(i), t1 = ang(i + 1), rgb = typeof paint === 'function' ? paint(i, q) : paint;
        const p00 = this.P(a + Math.cos(t0) * r0, b + Math.sin(t0) * r0, y + h0), p01 = this.P(a + Math.cos(t1) * r0, b + Math.sin(t1) * r0, y + h0);
        const p10 = this.P(a + Math.cos(t0) * r1, b + Math.sin(t0) * r1, y + h1), p11 = this.P(a + Math.cos(t1) * r1, b + Math.sin(t1) * r1, y + h1);
        const n0 = this.N(Math.cos(t0) * nr, Math.sin(t0) * nr, ny), n1 = this.N(Math.cos(t1) * nr, Math.sin(t1) * nr, ny);
        if (r1 < 1e-3) this.tri(p01, p00, p10, rgb, k, n1, n0, this.N(0, 0, 1));
        else if (r0 < 1e-3) this.tri(p00, p11, p10, rgb, k, this.N(0, 0, -1), n1, n0);
        else { this.tri(p01, p00, p10, rgb, k, n1, n0, n0); this.tri(p01, p10, p11, rgb, k, n1, n0, n1); }
      }
    }
  }
  /** a box in the local frame */
  box(a0: number, a1: number, b0: number, b1: number, h0: number, h1: number, rgb: RGB, k: number, top: RGB | null = rgb): void {
    const q = [this.P(a0, b0, h0), this.P(a1, b0, h0), this.P(a1, b1, h0), this.P(a0, b1, h0)], Q = [this.P(a0, b0, h1), this.P(a1, b0, h1), this.P(a1, b1, h1), this.P(a0, b1, h1)];
    for (let i = 0; i < 4; i++) this.quad(q[(i + 1) % 4]!, q[i]!, Q[i]!, Q[(i + 1) % 4]!, rgb, k);
    if (top) this.quad(Q[0]!, Q[3]!, Q[2]!, Q[1]!, top, k);
  }

  /* ───────── the parts ───────── */
  /** an onion head on its drum, with its cross; `paint` its pattern */
  onion(a: number, b: number, y: number, r: number, drum: number, paint: Paint, drumPaint: RGB = WHITE, n = 16, withCross = true): number {
    this.lathe(a, b, y, [[r * 0.72, 0], [r * 0.72, drum], [r * 0.8, drum], [r * 0.8, drum + r * 0.12]], n, drumPaint, K_WHITE);
    /* the drum's slit windows */
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2 + 0.2, ca = Math.cos(t), sa = Math.sin(t), w = r * 0.09, rr = r * 0.73;
      const p = (u: number, h: number): THREE.Vector3 => this.P(a + ca * rr - sa * u, b + sa * rr + ca * u, y + h);
      if (drum > r * 0.8) this.plate(p(-w, drum * 0.3), p(w, drum * 0.3), p(w, drum * 0.75), p(-w, drum * 0.75), DARK, K_METAL);
    }
    const y1 = y + drum + r * 0.12;
    this.lathe(a, b, y1, [[r * 0.78, 0], [r * 0.98, r * 0.28], [r * 1.06, r * 0.58], [r * 0.98, r * 0.9], [r * 0.72, r * 1.24], [r * 0.38, r * 1.6], [r * 0.14, r * 1.95], [r * 0.05, r * 2.2], [0, r * 2.3]], n, paint, K_METAL);
    const top = y1 + r * 2.3;
    if (withCross) this.cross(a, b, top, Math.max(0.9, r * 0.55));
    return top;
  }
  /** a helmet head (the cathedrals of the Kremlin, the bell tower) */
  helm(a: number, b: number, y: number, r: number, drum: number, paint: Paint, n = 16): number {
    this.lathe(a, b, y, [[r * 0.86, 0], [r * 0.86, drum], [r * 0.95, drum], [r * 0.95, drum + r * 0.1]], n, WHITE, K_WHITE);
    /* the arcature belt round the drum */
    this.lathe(a, b, y + drum * 0.62, [[r * 0.9, 0], [r * 0.9, drum * 0.06]], n, CREAM, K_WHITE);
    for (let i = 0; i < 8; i++) {
      const t = (i / 8) * Math.PI * 2 + 0.2, ca = Math.cos(t), sa = Math.sin(t), w = r * 0.1, rr = r * 0.87;
      const p = (u: number, h: number): THREE.Vector3 => this.P(a + ca * rr - sa * u, b + sa * rr + ca * u, y + h);
      this.plate(p(-w, drum * 0.18), p(w, drum * 0.18), p(w, drum * 0.55), p(-w, drum * 0.55), DARK, K_METAL);
    }
    const y1 = y + drum + r * 0.1;
    this.lathe(a, b, y1, [[r * 0.92, 0], [r * 0.98, r * 0.3], [r * 0.9, r * 0.62], [r * 0.66, r * 0.95], [r * 0.32, r * 1.2], [r * 0.1, r * 1.38], [0, r * 1.45]], n, paint, K_METAL);
    const top = y1 + r * 1.45;
    this.cross(a, b, top, Math.max(1, r * 0.6));
    return top;
  }
  /** a tower's gilt finial: a ball and a spike (the figure on top in 1812 is not drawn: the package does not describe it) */
  finial(a: number, b: number, y: number, s: number): void {
    this.lathe(a, b, y, [[s * 0.08, 0], [s * 0.08, s * 0.6], [s * 0.32, s * 0.75], [s * 0.36, s * 1.0], [s * 0.3, s * 1.25], [s * 0.06, s * 1.4], [s * 0.04, s * 2.6], [0, s * 2.7]], 10, GOLD, K_METAL);
  }
  /** a gilt cross on a little stem, its foot at `y` over the building's foot (as every height of the frame) */
  cross(a: number, b: number, y: number, s: number): void {
    const w = s * 0.06;
    this.box(a - w, a + w, b - w, b + w, y, y + s * 1.5, GOLD, K_METAL);
    this.box(a - w, a + w, b - s * 0.42, b + s * 0.42, y + s * 1.0, y + s * 1.12, GOLD, K_METAL);
    this.box(a - s * 0.42, a + s * 0.42, b - w, b + w, y + s * 1.0, y + s * 1.12, GOLD, K_METAL);
  }
  /** a tent on `n` sides, tiled in bands, with its little head */
  tent(a: number, b: number, y: number, r: number, h: number, n: number, tile: RGB, rib: RGB, head: Paint | null = GOLD, turn = Math.PI / n, cross = true): number {
    this.lathe(a, b, y, [[r, 0], [r * 0.02, h], [0, h * 1.01]], n, (_i, q) => (q === 0 ? tile : rib), K_METAL, turn);
    /* the white ribs on the tent's edges: thin plates from the eaves to the top */
    for (let i = 0; i < n; i++) {
      const t = turn + (i / n) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t), w = r * 0.035;
      const p = (rr: number, hh: number, u: number): THREE.Vector3 => this.P(a + ca * rr - sa * u, b + sa * rr + ca * u, y + hh);
      this.quad(p(r * 1.01, 0, -w), p(r * 1.01, 0, w), p(r * 0.03, h * 0.99, w * 0.2), p(r * 0.03, h * 0.99, -w * 0.2), rib, K_WHITE);
    }
    /* the rows of little dormers («слухи») on the tent's faces */
    for (const f of [0.28, 0.55]) for (let i = 0; i < n; i++) {
      const t = turn + ((i + 0.5) / n) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t), rr = r * (1 - f) * Math.cos(Math.PI / n) + 0.05, w = r * (1 - f) * 0.12;
      const p = (u: number, hh: number, o = 0): THREE.Vector3 => this.P(a + ca * (rr + o) - sa * u, b + sa * (rr + o) + ca * u, y + h * f + hh);
      this.plate(p(-w, 0, 0.1), p(w, 0, 0.1), p(0, w * 2.2, 0.1), p(0, w * 2.2, 0.1), rib, K_WHITE);
      this.plate(p(-w * 0.5, w * 0.2, 0.15), p(w * 0.5, w * 0.2, 0.15), p(w * 0.5, w * 1.1, 0.15), p(-w * 0.5, w * 1.1, 0.15), DARK, K_METAL);
    }
    const top = y + h;
    if (head) this.onion(a, b, top - h * 0.02, Math.max(0.6, r * 0.14), r * 0.12, head, WHITE, 12, cross);
    return top;
  }
  /** dark arched openings on the faces of an `n`-sided tier (a belfry's, a gate's) */
  arches(a: number, b: number, y0: number, y1: number, r: number, n: number, frac = 0.55, turn = Math.PI / n): void {
    for (let i = 0; i < n; i++) {
      const t = turn + ((i + 0.5) / n) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t), rr = r * Math.cos(Math.PI / n) + 0.06;
      const half = r * Math.sin(Math.PI / n) * frac, top = y1 - half;
      const p = (u: number, h: number): THREE.Vector3 => this.P(a + ca * rr - sa * u, b + sa * rr + ca * u, h);
      this.plate(p(-half, y0), p(half, y0), p(half, top), p(-half, top), DARK, K_METAL);
      for (let q = 0; q < 6; q++) {
        const t0 = Math.PI - (q / 6) * Math.PI, t1 = Math.PI - ((q + 1) / 6) * Math.PI;
        const A = p(0, top), B = p(Math.cos(t0) * half, top + Math.sin(t0) * half), C = p(Math.cos(t1) * half, top + Math.sin(t1) * half);
        this.tri(A, B, C, DARK, K_METAL); this.tri(A, C, B, DARK, K_METAL);
      }
    }
  }
  /** a ring of keel-arched gables (kokoshniks) round an `n`-sided body at a height: white, each a little proud of the wall */
  kokoshniks(a: number, b: number, y: number, r: number, n: number, size: number, rgb: RGB = WHITE, turn = Math.PI / n): void {
    for (let i = 0; i < n; i++) {
      const t = turn + ((i + 0.5) / n) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t), rr = r * Math.cos(Math.PI / n) + 0.12;
      const half = Math.min(size, r * Math.sin(Math.PI / n) * 0.95);
      const p = (u: number, h: number): THREE.Vector3 => this.P(a + ca * rr - sa * u, b + sa * rr + ca * u, y + h);
      const rim: THREE.Vector3[] = [];
      for (let q = 0; q <= 8; q++) {
        const u = -half + (q / 8) * half * 2, x = Math.abs(u) / half;
        /* a keel: a round arch drawn up to a point */
        rim.push(p(u, half * (Math.sqrt(Math.max(0, 1 - x * x)) * 0.9 + (1 - x) * 0.55)));
      }
      for (let q = 0; q < 8; q++) { this.tri(p(0, 0), rim[q]!, rim[q + 1]!, rgb, K_WHITE); this.tri(p(0, 0), rim[q + 1]!, rim[q]!, rgb, K_WHITE); }
    }
  }
  /** zakomaras on the four façades of a box: `bays` half-discs a side over the wall's top, with lead roofs back to the middle */
  zakomaras(l: number, w: number, h: number, baysL: number, baysW: number, rgb: RGB, roof: RGB): void {
    for (const [along, span, off, bays] of [[true, l, w / 2, baysL], [true, l, -w / 2, baysL], [false, w, l / 2, baysW], [false, w, -l / 2, baysW]] as const) {
      const bay = span / bays;
      for (let i = 0; i < bays; i++) {
        const uc = -span / 2 + (i + 0.5) * bay, r = bay / 2;
        const F = (u: number, hh: number): THREE.Vector3 => (along ? this.P(u, off * 1.004, hh) : this.P(off * 1.004, u, hh));
        const ring: THREE.Vector3[] = [];
        for (let q = 0; q <= 10; q++) { const t = Math.PI - (q / 10) * Math.PI; ring.push(F(uc + Math.cos(t) * r, h + Math.sin(t) * r * 0.85)); }
        for (let q = 0; q < 10; q++) { this.tri(F(uc, h), ring[q]!, ring[q + 1]!, rgb, K_WHITE); this.tri(F(uc, h), ring[q + 1]!, ring[q]!, rgb, K_WHITE); }
        const back = along ? this.P(uc, 0, h + r * 0.5) : this.P(0, uc, h + r * 0.5);
        for (let q = 0; q < 10; q++) { this.tri(ring[q]!, ring[q + 1]!, back, roof, K_METAL); this.tri(ring[q + 1]!, ring[q]!, back, roof, K_METAL); }
      }
    }
  }
  /** pilaster strips on the façades of a box, between bays */
  pilasters(l: number, w: number, h: number, baysL: number, baysW: number, rgb: RGB): void {
    for (const [along, span, off, bays] of [[true, l, w / 2, baysL], [true, l, -w / 2, baysL], [false, w, l / 2, baysW], [false, w, -l / 2, baysW]] as const) {
      for (let i = 1; i < bays; i++) {
        const u = -span / 2 + (i * span) / bays, s = Math.sign(off), o = Math.abs(off) + 0.15;
        const F = (uu: number, hh: number): THREE.Vector3 => (along ? this.P(uu, s * o, hh) : this.P(s * o, uu, hh));
        this.plate(F(u - 0.5, 0), F(u + 0.5, 0), F(u + 0.5, h), F(u - 0.5, h), rgb, K_WHITE);
      }
    }
  }
  /** tall windows in a row on the façades of a box: one per bay, at a height */
  windows(l: number, w: number, baysL: number, baysW: number, h0: number, h1: number, ww: number): void {
    for (const [along, span, off, bays] of [[true, l, w / 2, baysL], [true, l, -w / 2, baysL], [false, w, l / 2, baysW], [false, w, -l / 2, baysW]] as const) {
      for (let i = 0; i < bays; i++) {
        const u = -span / 2 + (i + 0.5) * (span / bays), s = Math.sign(off), o = Math.abs(off) + 0.08;
        const F = (uu: number, hh: number): THREE.Vector3 => (along ? this.P(uu, s * o, hh) : this.P(s * o, uu, hh));
        this.plate(F(u - ww, h0), F(u + ww, h0), F(u + ww, h1 - ww), F(u - ww, h1 - ww), DARK, K_METAL);
        this.plate(F(u - ww * 0.7, h1 - ww), F(u + ww * 0.7, h1 - ww), F(u, h1), F(u, h1), DARK, K_METAL);
      }
    }
  }
  /** a clock's face on each of a square tier's four faces: lazurite dial, gilt ring and hands */
  clocks(half: number, y: number, r: number): void {
    for (let s = 0; s < 4; s++) {
      const t = (s / 4) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t);
      const p = (u: number, h: number, o = 0): THREE.Vector3 => this.P(ca * (half + 0.1 + o) - sa * u, sa * (half + 0.1 + o) + ca * u, y + h);
      for (let q = 0; q < 16; q++) {
        const a0 = (q / 16) * Math.PI * 2, a1 = ((q + 1) / 16) * Math.PI * 2;
        this.tri(p(0, 0), p(Math.cos(a0) * r, Math.sin(a0) * r), p(Math.cos(a1) * r, Math.sin(a1) * r), CLOCK, K_METAL);
        this.tri(p(0, 0), p(Math.cos(a1) * r, Math.sin(a1) * r), p(Math.cos(a0) * r, Math.sin(a0) * r), CLOCK, K_METAL);
        this.plate(p(Math.cos(a0) * r, Math.sin(a0) * r, 0.02), p(Math.cos(a1) * r, Math.sin(a1) * r, 0.02), p(Math.cos(a1) * r * 1.12, Math.sin(a1) * r * 1.12, 0.02), p(Math.cos(a0) * r * 1.12, Math.sin(a0) * r * 1.12, 0.02), GOLD, K_METAL);
      }
      /* the hands: the hour up and a little left, the minute down (a still clock: the hours of 1812 are not drawn on it) */
      this.plate(p(-0.08, 0, 0.05), p(0.08, 0, 0.05), p(0.08 - r * 0.3, r * 0.5, 0.05), p(-0.08 - r * 0.3, r * 0.5, 0.05), GOLD, K_METAL);
      this.plate(p(-0.06, 0, 0.06), p(0.06, 0, 0.06), p(0.06, -r * 0.82, 0.06), p(-0.06, -r * 0.82, 0.06), GOLD, K_METAL);
    }
  }

  geometry(): THREE.BufferGeometry {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.setAttribute('aKind', new THREE.Float32BufferAttribute(this.kind, 1));
    geo.computeBoundingSphere();
    return geo;
  }
}

/* ───────── the Kazan cathedral (Petersburg, 1801–1811) ─────────
   The plan and the north elevation are A. B. Granville's («St. Petersburgh», vol. 2, London, 1828, the two plates at pp. 184 and
   186), measured off the scan; their scale is set by I. Pushkarev's length of the cross, 34 sazhens (72.5 m; «Описание
   Санкт-Петербурга…», ч. 1, 1839, с. 171), and the height with the cross, 33 sazhens 8 vershoks (70.8 m, с. 174). The heights of the
   lower order follow Granville's columns of 35 feet (p. 186) and his elevation; the drum, the dome, the lantern and the cross keep
   his elevation's proportions among themselves, stretched to Pushkarev's height (his plate draws them lower). The frame: `a` along the long arm,
   west (portico) to east (apse); `v` across it, to the side of the colonnade (the Nevsky); Builder's b is −v. */
interface KazanParts {
  /** boxes [a0, a1, v0, v1, top] of the body, its porticoes' blocks and the colonnade's end pavilions */
  body: [number, number, number, number, number][];
  /** the apse's half-round: its middle on the axis and its radius */
  apse: { a: number; r: number };
  /** the colonnade: the middle of its arcs on the axis, its stylobate's radii (street side, body side), the four rows' radii,
      the arc of each arm from the axis (radians: where the arm leaves the portico, where it meets the end pavilion) */
  arc: { v: number; r0: number; r1: number; rows: number[]; t0: number; t1: number };
  /** the pavilions at the arms' ends: [a0, a1] on each side, [v0, v1] */
  end: { a0: number; a1: number; v0: number; v1: number };
}
function kazanParts(l: number): KazanParts {
  const f = l / 72.5;
  const S = (x: number): number => x * f;
  return {
    body: [
      [S(-44.5), S(-35.8), S(-12.8), S(12.8), S(15)],   // the west portico (its order to the cornice)
      [S(-35.8), S(-13), S(-14), S(14), S(15)],         // the west arm
      [S(-13), S(13), S(-21.5), S(21.5), S(15)],        // the transverse arm
      [S(-13), S(13), S(21.5), S(33.75), S(15)],        // the north portico, to the colonnade
      [S(-13), S(13), S(-33.75), S(-21.5), S(15)],      // the south portico
      [S(13), S(19.6), S(-14), S(14), S(15)],           // the east arm
    ],
    apse: { a: S(19.6), r: S(8.6) },
    arc: { v: S(58.4), r0: S(34.5), r1: S(45.6), rows: [S(36.0), S(38.6), S(41.2), S(43.8)], t0: 0.33, t1: 1.117 },
    end: { a0: S(39.5), a1: S(49.5), v0: S(37.6), v1: S(63.3) },
  };
}
/** Where the Kazan cathedral and its colonnade stand, in the ground's frame: outlines the town keeps clear of houses. */
export function kazanFoot(b: { x: number; z: number; yaw: number; l: number }): { x: number; z: number }[][] {
  const K = kazanParts(b.l), c = Math.cos(b.yaw), s = Math.sin(b.yaw);
  /* Builder's frame: b = −v */
  const W = (a: number, v: number): { x: number; z: number } => ({ x: b.x + c * a + s * v, z: b.z + s * a - c * v });
  const out: { x: number; z: number }[][] = [];
  for (const [a0, a1, v0, v1] of K.body) out.push([W(a0, v0), W(a1, v0), W(a1, v1), W(a0, v1)]);
  out.push([W(K.apse.a, -K.apse.r), W(K.apse.a + K.apse.r, -K.apse.r), W(K.apse.a + K.apse.r, K.apse.r), W(K.apse.a, K.apse.r)]);
  for (const sd of [-1, 1]) {
    const ring: { x: number; z: number }[] = [], n = 12, A = K.arc;
    for (let i = 0; i <= n; i++) { const t = A.t0 + ((A.t1 - A.t0) * i) / n; ring.push(W(sd * A.r1 * Math.sin(t), A.v - A.r1 * Math.cos(t))); }
    for (let i = n; i >= 0; i--) { const t = A.t0 + ((A.t1 - A.t0) * i) / n; ring.push(W(sd * A.r0 * Math.sin(t), A.v - A.r0 * Math.cos(t))); }
    out.push(ring);
    const E = K.end;
    out.push([W(sd * E.a0, E.v0), W(sd * E.a1, E.v0), W(sd * E.a1, E.v1), W(sd * E.a0, E.v1)]);
  }
  return out;
}

/* ───────── the landmarks ───────── */
interface Size { w: number; l: number; h: number; height: number; tent: number;
  /** the plan's outline in the building's frame (a along its turn, b across), where the file gives one */
  poly?: { a: number; b: number }[] }
interface Hero { match: RegExp; note: string; build(B: Builder, s: Size): void }
const RECON = 'Облик — реконструкция по общему виду здания XVI–XVII вв.: ярусы, пропорции, узоры и цвета без числа из источника.';

/* dome patterns of the Pokrovsky cathedral: spiral bands, facets, scales, zigzags — each head its own */
const spiral = (c1: RGB, c2: RGB, k = 1): Paint => (i, q) => (((i + q * k) >> 1) % 2 ? c1 : c2);
const facets = (c1: RGB, c2: RGB): Paint => (i, q) => ((i + q) % 2 ? c1 : c2);
const bands = (c1: RGB, c2: RGB): Paint => (_i, q) => (q % 2 ? c1 : c2);
const ribs = (c1: RGB, c2: RGB): Paint => (i) => (i % 2 ? c1 : c2);

const HEROES: Hero[] = [
  {
    match: /^Покровский собор/,
    note: `${RECON} Девять храмов на общем подклете: в середине шатровый, вокруг четыре больших столпа по сторонам света и четыре малых между ними, у юго-восточного угла — шатровая колокольня; главы разной формы и узора, кирпичные стены с белым камнем. Поперечник и высота — по файлу плана, это тоже допущение.`,
    build(B, s) {
      const R = s.w / 2, H = s.h, base = H * 0.1;
      /* the raised base with its arcade and the gallery over it */
      B.lathe(0, 0, 0, [[R * 0.86, 0], [R * 0.86, base], [R * 0.9, base], [R * 0.9, base + 0.6], [0, base + 0.6]], 8, BRICK, K_BRICK, Math.PI / 8);
      B.arches(0, 0, 0.6, base - 0.6, R * 0.86, 16, 0.5, 0);
      B.lathe(0, 0, base + 0.6, [[R * 0.9, 0], [R * 0.9, 1.1], [R * 0.88, 1.1]], 16, WHITE, K_WHITE);
      const y = base + 0.6;
      /* the central church of the Intercession: an octagon, kokoshniks in tiers, the tent, a small head */
      const rc = R * 0.3;
      B.lathe(0, 0, y, [[rc, 0], [rc, H * 0.36], [rc * 1.05, H * 0.36], [rc * 1.05, H * 0.37], [rc * 0.95, H * 0.37], [rc * 0.95, H * 0.44]], 8, (i) => (i % 2 ? BRICK : BRICK2), K_BRICK);
      B.windows(rc * 1.2, rc * 1.2, 1, 1, H * 0.16, H * 0.28, rc * 0.12);
      B.kokoshniks(0, 0, y + H * 0.37, rc * 1.02, 8, rc * 0.38);
      B.kokoshniks(0, 0, y + H * 0.405, rc * 0.92, 8, rc * 0.3, CREAM, 0);
      B.tent(0, 0, y + H * 0.44, rc * 0.95, H * 0.36, 8, GREEN2, WHITE, GOLD);
      /* the four great pillars on the axes and the four small between them, each under its own head */
      const heads: Paint[] = [spiral(RED, GREEN), facets(GOLD, GREEN2), spiral(YELLOW, GREEN, 2), bands(RED, WHITE), ribs(BLUE, WHITE), spiral(GREEN2, YELLOW), facets(RED, YELLOW), bands(GREEN, GOLD)];
      for (let k = 0; k < 8; k++) {
        const big = k % 2 === 0, t = (k / 8) * Math.PI * 2, d = big ? R * 0.6 : R * 0.56, a = Math.cos(t) * d, b = Math.sin(t) * d;
        const r = big ? R * 0.17 : R * 0.12, hh = big ? H * 0.42 : H * 0.3;
        B.lathe(a, b, y, [[r, 0], [r, hh * 0.78], [r * 1.06, hh * 0.78], [r * 1.06, hh * 0.8], [r * 0.9, hh * 0.8], [r * 0.9, hh]], big ? 8 : 12, (i) => (i % 2 ? BRICK : BRICK2), K_BRICK);
        B.windows(r * 1.5, r * 1.5, 1, 1, hh * 0.35, hh * 0.6, r * 0.14);
        B.kokoshniks(a, b, y + hh * 0.8, r * 0.92, big ? 8 : 6, r * 0.42);
        B.onion(a, b, y + hh, r * (big ? 0.95 : 1.0), r * (big ? 1.5 : 1.3), heads[k]!, WHITE);
      }
      /* the tented belfry at the south-east corner: a square base, an open eight-sided belfry, a tent */
      const bx = R * 0.74, bz = R * 0.74, rb = R * 0.11, hb = H * 0.2;
      B.box(bx - rb, bx + rb, bz - rb, bz + rb, 0, hb, BRICK, K_BRICK, null);
      B.lathe(bx, bz, hb, [[rb * 1.15, 0], [rb * 1.15, H * 0.09], [rb * 1.25, H * 0.09], [rb * 1.25, H * 0.1]], 8, WHITE, K_WHITE);
      B.arches(bx, bz, hb + 0.4, hb + H * 0.085, rb * 1.15, 8, 0.6);
      B.tent(bx, bz, hb + H * 0.1, rb * 1.05, H * 0.16, 8, GREEN, WHITE, GOLD);
    },
  },
  {
    match: /^Колокольня Ивана Великого/,
    note: `${RECON} Столп из восьмериков, сужающихся кверху; два яруса звонов с арками на все восемь сторон; барабан с кокошниками и золочёная глава. Высота — по файлу плана (допущение). Пристройки у столпа не нарисованы: их облика и места в источниках пакета нет.`,
    build(B, s) {
      const r = s.w / 2, H = s.h;
      B.lathe(0, 0, 0, [[r, 0], [r, H * 0.37], [r * 1.06, H * 0.37], [r * 1.06, H * 0.385], [r * 0.95, H * 0.385]], 8, WHITE, K_WHITE);
      B.arches(0, 0, H * 0.17, H * 0.29, r, 8, 0.3);
      B.lathe(0, 0, H * 0.385, [[r * 0.95, 0], [r * 0.95, H * 0.09], [r * 1.0, H * 0.09], [r * 1.0, H * 0.1], [r * 0.8, H * 0.1]], 8, CREAM, K_WHITE);
      B.arches(0, 0, H * 0.39, H * 0.47, r * 0.95, 8, 0.62);
      B.lathe(0, 0, H * 0.485, [[r * 0.8, 0], [r * 0.8, H * 0.11], [r * 0.85, H * 0.11], [r * 0.85, H * 0.12], [r * 0.76, H * 0.12]], 8, WHITE, K_WHITE);
      B.arches(0, 0, H * 0.53, H * 0.59, r * 0.8, 8, 0.3);
      B.lathe(0, 0, H * 0.605, [[r * 0.76, 0], [r * 0.76, H * 0.08], [r * 0.8, H * 0.08], [r * 0.8, H * 0.09], [r * 0.64, H * 0.09]], 8, CREAM, K_WHITE);
      B.arches(0, 0, H * 0.61, H * 0.68, r * 0.76, 8, 0.62);
      B.lathe(0, 0, H * 0.695, [[r * 0.62, 0], [r * 0.62, H * 0.1], [r * 0.66, H * 0.1], [r * 0.66, H * 0.108]], 16, WHITE, K_WHITE);
      B.kokoshniks(0, 0, H * 0.79, r * 0.64, 12, r * 0.16, CREAM, 0);
      B.helm(0, 0, H * 0.8, r * 0.52, H * 0.055, GOLD);
    },
  },
  {
    match: /^Спасская башня/,
    note: `${RECON} Проездная башня под надстройкой XVII в.: белокаменное кружево углов, ярус часов с циферблатом на каждую сторону, восьмерик звона с арками, шатёр. Высота четверика и шатра — по файлу плана (допущение). Бартенев (1912, с. 131) называет её «самой высокой и красивейшей башней Московского Кремля». Четверик белёный, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); надстройка кирпично-красная со светлыми деталями — по описанию картины Ф. Алексеева «Красная площадь в Москве» (1801), с изображением не сверено; кирпич в местах, где побелка сошла, — реконструкция.`,
    build(B, s) {
      const h = s.w / 2, H = s.height, T = s.tent;
      B.box(-h, h, -h, h, 0, H, BRICK, K_LIMED, null);
      B.box(-h - 0.15, h + 0.15, -h - 0.15, h + 0.15, H * 0.46, H * 0.48, WHITE, K_WHITE);
      B.box(-h - 0.4, h + 0.4, -h - 0.4, h + 0.4, H - 1.2, H, WHITE, K_WHITE);
      const h1 = h * 0.8, h2 = h * 0.68;
      B.box(-h1, h1, -h1, h1, H, H + T * 0.17, BRICK, K_BRICK, null);
      B.arches(0, 0, H + T * 0.03, H + T * 0.15, h1 * 1.414, 4, 0.36, Math.PI / 4);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.tent(a * h1 * 0.9, b * h1 * 0.9, H + T * 0.17, 0.9, T * 0.14, 4, WHITE, WHITE, GOLD, Math.PI / 4, false);
      B.box(-h2, h2, -h2, h2, H + T * 0.17, H + T * 0.35, BRICK, K_BRICK, null);
      B.box(-h2 - 0.3, h2 + 0.3, -h2 - 0.3, h2 + 0.3, H + T * 0.33, H + T * 0.35, WHITE, K_WHITE);
      B.clocks(h2, H + T * 0.26, h2 * 0.62);
      B.lathe(0, 0, H + T * 0.35, [[h2 * 0.98, 0], [h2 * 0.98, T * 0.15], [h2 * 1.05, T * 0.15], [h2 * 1.05, T * 0.165]], 8, BRICK, K_BRICK);
      B.arches(0, 0, H + T * 0.36, H + T * 0.48, h2 * 0.98, 8, 0.55);
      B.tent(0, 0, H + T * 0.515, h2 * 0.95, T * 0.43, 8, GREEN2, WHITE, null);
      B.finial(0, 0, H + T * 0.94, 1.6);
    },
  },
  {
    match: /^Никольская башня/,
    note: `${RECON} Бартенев (1912, с. 173): высокая надстройка — XIX в.; верх взорван в 1812 г. Какой верх стоял в сентябре 1812 г., пакет не говорит: восьмерик и шатёр здесь — реконструкция. Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,
    build(B, s) {
      const h = s.w / 2, H = s.height, T = s.tent;
      B.box(-h, h, -h, h, 0, H, BRICK, K_LIMED, null);
      B.box(-h - 0.4, h + 0.4, -h - 0.4, h + 0.4, H - 1.2, H, WHITE, K_WHITE);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.tent(a * h * 0.9, b * h * 0.9, H, 0.8, T * 0.22, 8, WHITE, WHITE, null, 0, false);
      B.lathe(0, 0, H, [[h * 0.78, 0], [h * 0.78, T * 0.2], [h * 0.84, T * 0.2], [h * 0.84, T * 0.22]], 8, BRICK, K_LIMED);
      B.arches(0, 0, H + T * 0.03, H + T * 0.18, h * 0.78, 8, 0.5);
      B.tent(0, 0, H + T * 0.22, h * 0.72, T * 0.72, 8, GREEN, WHITE, null);
      B.finial(0, 0, H + T * 0.93, 1.4);
    },
  },
  {
    match: /^Троицкая башня/,
    note: `${RECON} Проездная башня: четверик, над ним уступами ярусы с белокаменными башенками по углам, восьмерик звона и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,
    build(B, s) {
      const h = s.w / 2, H = s.height, T = s.tent;
      B.box(-h, h, -h, h, 0, H, BRICK, K_LIMED, null);
      B.box(-h - 0.4, h + 0.4, -h - 0.4, h + 0.4, H - 1.2, H, WHITE, K_WHITE);
      const h1 = h * 0.82, h2 = h * 0.66;
      B.box(-h1, h1, -h1, h1, H, H + T * 0.14, BRICK, K_LIMED, null);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.tent(a * h1 * 0.9, b * h1 * 0.9, H + T * 0.14, 0.9, T * 0.13, 4, WHITE, WHITE, GOLD, Math.PI / 4, false);
      B.box(-h2, h2, -h2, h2, H + T * 0.14, H + T * 0.3, BRICK, K_LIMED, null);
      B.arches(0, 0, H + T * 0.17, H + T * 0.27, h2 * 1.414, 4, 0.34, Math.PI / 4);
      B.lathe(0, 0, H + T * 0.3, [[h2 * 0.95, 0], [h2 * 0.95, T * 0.14], [h2 * 1.02, T * 0.14], [h2 * 1.02, T * 0.155]], 8, BRICK, K_LIMED);
      B.arches(0, 0, H + T * 0.31, H + T * 0.42, h2 * 0.95, 8, 0.55);
      B.tent(0, 0, H + T * 0.455, h2 * 0.92, T * 0.48, 8, GREEN2, WHITE, null);
      B.finial(0, 0, H + T * 0.93, 1.5);
    },
  },
  {
    match: /^Боровицкая башня/,
    note: `${RECON} Башня уступами: три четверика, уменьшающиеся кверху, восьмерик и шатёр. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,
    build(B, s) {
      const h = s.w / 2, H = s.height, T = s.tent;
      B.box(-h, h, -h, h, 0, H * 0.62, BRICK, K_LIMED, null);
      B.box(-h - 0.3, h + 0.3, -h - 0.3, h + 0.3, H * 0.6, H * 0.62, WHITE, K_WHITE);
      B.box(-h * 0.8, h * 0.8, -h * 0.8, h * 0.8, H * 0.62, H * 0.84, BRICK, K_LIMED, null);
      B.box(-h * 0.8 - 0.3, h * 0.8 + 0.3, -h * 0.8 - 0.3, h * 0.8 + 0.3, H * 0.82, H * 0.84, WHITE, K_WHITE);
      B.box(-h * 0.62, h * 0.62, -h * 0.62, h * 0.62, H * 0.84, H * 1.04, BRICK, K_LIMED, null);
      B.box(-h * 0.62 - 0.3, h * 0.62 + 0.3, -h * 0.62 - 0.3, h * 0.62 + 0.3, H * 1.02, H * 1.04, WHITE, K_WHITE);
      B.lathe(0, 0, H * 1.04, [[h * 0.5, 0], [h * 0.5, T * 0.16], [h * 0.55, T * 0.16], [h * 0.55, T * 0.17]], 8, BRICK, K_LIMED);
      B.arches(0, 0, H * 1.04 + T * 0.02, H * 1.04 + T * 0.14, h * 0.5, 8, 0.5);
      B.tent(0, 0, H * 1.04 + T * 0.17, h * 0.48, T * 0.6, 8, GREEN, WHITE, null);
      B.finial(0, 0, H * 1.04 + T * 0.75, 1.2);
    },
  },
  {
    match: /^Водовзводная башня/,
    note: `${RECON} Круглая угловая башня у реки: цилиндр с белокаменным поясом, над машикулями — ярус с арками, шатёр и дозорная вышка. Высоты — по файлу плана (допущение). Белёная, как и стены Кремля в 1812 г. (С. П. Бартенев, 1912, с. 57, 107—108); кирпич в местах, где побелка сошла, — реконструкция.`,
    build(B, s) {
      const r = 6, H = s.height, T = s.tent;
      B.lathe(0, 0, 0, [[r * 1.08, 0], [r, H * 0.25], [r, H * 0.88], [r * 1.12, H * 0.94], [r * 1.12, H], [r * 0.82, H]], 24, (_i, q) => (q === 3 || q === 4 ? WHITE : BRICK), K_LIMED);
      B.lathe(0, 0, H * 0.48, [[r * 1.01, 0], [r * 1.01, 0.5]], 24, WHITE, K_WHITE);
      B.lathe(0, 0, H, [[r * 0.8, 0], [r * 0.8, T * 0.2], [r * 0.86, T * 0.2], [r * 0.86, T * 0.22]], 16, BRICK, K_LIMED);
      B.arches(0, 0, H + T * 0.03, H + T * 0.18, r * 0.8, 12, 0.5);
      B.tent(0, 0, H + T * 0.22, r * 0.78, T * 0.52, 16, GREEN, WHITE, null);
      const y = H + T * 0.72;
      B.lathe(0, 0, y, [[r * 0.2, 0], [r * 0.2, T * 0.1], [r * 0.26, T * 0.1], [r * 0.02, T * 0.2], [0, T * 0.2]], 8, (_i, q) => (q === 0 ? BRICK : GREEN), K_LIMED);
      B.arches(0, 0, y + 0.3, y + T * 0.09, r * 0.2, 8, 0.6);
      B.finial(0, 0, y + T * 0.19, 1.1);
    },
  },
  {
    match: /^Успенский собор/,
    note: `${RECON} Белокаменный куб, фасады разделены лопатками на прясла, поверху — закомары; пояс аркатуры, узкие окна, апсиды с востока; пять золочёных шлемовидных глав на высоких барабанах. Бартенев (1912, с. 173): собор возобновлён и освящён 30 августа 1813 г. — здесь вид до разорения 1812 г.`,
    build(B, s) {
      const l = s.l, w = s.w, h = s.h;
      B.box(-l / 2, l / 2, -w / 2, w / 2, 0, h, WHITE, K_WHITE, [0.5, 0.55, 0.52]);
      B.pilasters(l, w, h, 4, 3, CREAM);
      B.box(-l / 2 - 0.2, l / 2 + 0.2, -w / 2 - 0.2, w / 2 + 0.2, h * 0.48, h * 0.52, CREAM, K_WHITE);
      B.windows(l, w, 4, 3, h * 0.56, h * 0.8, 0.45);
      B.zakomaras(l, w, h, 4, 3, WHITE, [0.55, 0.6, 0.56]);
      for (let i = 0; i < 5; i++) { const b = (i - 2) * w * 0.17; B.lathe(l / 2, b, 0, [[w * 0.075, 0], [w * 0.075, h * 0.5], [w * 0.05, h * 0.55], [0, h * 0.58]], 12, WHITE, K_WHITE, 0); }
      B.helm(0, 0, h + w * 0.08, w * 0.15, h * 0.5, GOLD);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.helm(a * l * 0.26, b * w * 0.27, h + w * 0.05, w * 0.115, h * 0.42, GOLD);
    },
  },
  {
    match: /^Архангельский собор/,
    note: `${RECON} Собор в два яруса с карнизом посредине, лопатки-пилястры, закомары-раковины поверху; пять глав: средняя золочёная, угловые серебристые (цвета — реконструкция). Лабом (1814, с. 207): «церковь Святого Михаила, назначенная для погребения государей».`,
    build(B, s) {
      const l = s.l, w = s.w, h = s.h;
      B.box(-l / 2, l / 2, -w / 2, w / 2, 0, h, WHITE, K_WHITE, [0.5, 0.55, 0.52]);
      B.pilasters(l, w, h, 5, 3, CREAM);
      B.box(-l / 2 - 0.45, l / 2 + 0.45, -w / 2 - 0.45, w / 2 + 0.45, h * 0.5, h * 0.56, CREAM, K_WHITE);
      B.windows(l, w, 5, 3, h * 0.18, h * 0.4, 0.55);
      B.windows(l, w, 5, 3, h * 0.64, h * 0.84, 0.45);
      B.zakomaras(l, w, h, 5, 3, CREAM, [0.55, 0.58, 0.55]);
      B.lathe(l / 2, 0, 0, [[w * 0.2, 0], [w * 0.2, h * 0.7], [w * 0.14, h * 0.8], [0, h * 0.84]], 14, WHITE, K_WHITE, 0);
      B.helm(0, 0, h + w * 0.08, w * 0.16, h * 0.55, GOLD);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.helm(a * l * 0.27, b * w * 0.28, h + w * 0.05, w * 0.11, h * 0.45, SILVER);
    },
  },
  {
    match: /^Храм у дворца/,
    note: `${RECON} Знак у дворца на плане не подписан. Облик дан как у Благовещенского собора, стоявшего у дворца, — по положению знака, это допущение редакции: галереи вокруг, ярусы кокошников, девять золочёных глав.`,
    build(B, s) {
      const l = s.l, w = s.w, h = s.h;
      /* the galleries round the church, arcaded */
      B.box(-l / 2 - 2.6, l / 2 + 2.6, -w / 2 - 2.6, w / 2 + 2.6, 0, h * 0.36, WHITE, K_WHITE, [0.5, 0.55, 0.52]);
      B.windows(l + 5.2, w + 5.2, 5, 4, h * 0.12, h * 0.3, 0.6);
      B.box(-l / 2, l / 2, -w / 2, w / 2, 0, h * 0.82, WHITE, K_WHITE, [0.5, 0.55, 0.52]);
      B.windows(l, w, 3, 3, h * 0.46, h * 0.7, 0.35);
      B.zakomaras(l, w, h * 0.82, 3, 3, CREAM, [0.62, 0.55, 0.32]);
      B.kokoshniks(0, 0, h * 0.95, w * 0.3, 8, w * 0.1, WHITE, 0);
      B.helm(0, 0, h, w * 0.14, h * 0.4, GOLD);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.helm(a * l * 0.25, b * w * 0.25, h * 0.9, w * 0.09, h * 0.34, GOLD);
      for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) B.onion(a * (l / 2 + 1.6), b * (w / 2 + 1.6), h * 0.36, w * 0.06, h * 0.18, GOLD);
    },
  },
  {
    match: /^Петропавловский собор/,
    note: `${RECON.replace('XVI–XVII', 'XVIII')} Модель для Петербурга: зал с лопатками и окнами, купол на барабане над восточной частью, с запада — колокольня ярусами под золочёным шпилем. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,
    build(B, s) {
      const l = s.l > 30 ? s.l : 60, w = s.w > 20 ? s.w : 27, h = s.h > 12 ? s.h : 20, OCHRE: RGB = [0.9, 0.78, 0.56];
      B.box(-l / 2, l / 2, -w / 2, w / 2, 0, h, OCHRE, K_WHITE, GREEN);
      B.pilasters(l, w, h, 7, 3, WHITE);
      B.windows(l, w, 7, 3, h * 0.25, h * 0.8, 0.9);
      B.box(-l / 2 - 0.4, l / 2 + 0.4, -w / 2 - 0.4, w / 2 + 0.4, h - 1.2, h, WHITE, K_WHITE, GREEN);
      /* the cupola over the east part */
      B.lathe(l * 0.22, 0, h, [[w * 0.2, 0], [w * 0.2, h * 0.5], [w * 0.22, h * 0.5], [w * 0.22, h * 0.55]], 16, OCHRE, K_WHITE);
      B.lathe(l * 0.22, 0, h * 1.55, [[w * 0.21, 0], [w * 0.2, w * 0.1], [w * 0.13, w * 0.2], [w * 0.04, w * 0.26], [0, w * 0.27]], 16, GREEN, K_METAL);
      B.lathe(l * 0.22, 0, h * 1.55 + w * 0.26, [[w * 0.05, 0], [w * 0.05, w * 0.12], [w * 0.08, w * 0.18], [0, w * 0.32]], 12, GOLD, K_METAL);
      /* the bell tower in tiers at the west end, the gilt spire over it */
      const t = -l / 2 - w * 0.25, q = w * 0.42;
      B.box(t - q, t + q, -q, q, 0, h * 1.5, OCHRE, K_WHITE, null);
      B.pilasters(q * 2, q * 2, h * 1.5, 3, 3, WHITE);
      B.box(t - q * 0.8, t + q * 0.8, -q * 0.8, q * 0.8, h * 1.5, h * 2.2, OCHRE, K_WHITE, null);
      B.arches(t, 0, h * 1.6, h * 2.1, q * 0.8 * 1.414, 4, 0.4, Math.PI / 4);
      B.box(t - q * 0.62, t + q * 0.62, -q * 0.62, q * 0.62, h * 2.2, h * 2.8, OCHRE, K_WHITE, null);
      B.arches(t, 0, h * 2.28, h * 2.72, q * 0.62 * 1.414, 4, 0.4, Math.PI / 4);
      B.lathe(t, 0, h * 2.8, [[q * 0.56, 0], [q * 0.56, h * 0.25], [q * 0.4, h * 0.45], [q * 0.18, h * 0.55]], 8, GOLD, K_METAL);
      B.lathe(t, 0, h * 3.35, [[q * 0.18, 0], [q * 0.06, h * 1.6], [q * 0.02, h * 2.2], [0, h * 2.25]], 8, GOLD, K_METAL);
      B.finial(t, 0, h * 5.55, 1.3);
    },
  },
  {
    match: /^Адмиралтейство/,
    note: `${RECON.replace('XVI–XVII', 'XVIII — начала XIX')} Модель для Петербурга: башня над аркой проезда, ярус колоннады, купол и золочёный шпиль; по сторонам — корпуса. Место и размеры — по плану, который кладёт агент городов; без них — пропорции редакции.`,
    build(B, s) {
      const L = s.l > 30 ? s.l : 0, hw = s.h > 12 ? s.h : 16, YEL: RGB = [0.93, 0.83, 0.55];
      /* the wings along the façade, when the plan gives their length */
      if (L > 0) { B.box(-L / 2, L / 2, -8, 8, 0, hw, YEL, K_WHITE, IRONROOF); B.windows(L, 16, Math.max(3, Math.round(L / 9)), 2, hw * 0.2, hw * 0.75, 0.8); }
      const q = 12.5, H = hw * 1.35;
      B.box(-q, q, -q, q, 0, H, YEL, K_WHITE, null);
      B.box(-q - 0.4, q + 0.4, -q - 0.4, q + 0.4, H - 1.4, H, WHITE, K_WHITE);
      B.arches(0, 0, 0.2, H * 0.62, q * 1.414, 4, 0.55, Math.PI / 4);
      /* the colonnade tier: columns round a square core, an attic over them */
      const c = q * 0.78;
      B.box(-c * 0.8, c * 0.8, -c * 0.8, c * 0.8, H, H + 9, YEL, K_WHITE, null);
      for (let i = 0; i < 28; i++) {
        const side = Math.floor(i / 7), u = -c + ((i % 7) + 0.5) * ((2 * c) / 7), a = side === 0 ? u : side === 1 ? c : side === 2 ? -u : -c, b = side === 0 ? -c : side === 1 ? u : side === 2 ? c : -u;
        B.lathe(a, b, H, [[0.45, 0], [0.42, 8.2], [0.6, 8.4], [0.6, 9]], 8, WHITE, K_WHITE);
      }
      B.box(-c - 0.6, c + 0.6, -c - 0.6, c + 0.6, H + 9, H + 11, WHITE, K_WHITE);
      B.lathe(0, 0, H + 11, [[c * 0.62, 0], [c * 0.6, 2.2], [c * 0.4, 4.6], [c * 0.16, 6]], 16, GOLD, K_METAL);
      B.lathe(0, 0, H + 17, [[c * 0.16, 0], [c * 0.05, 22], [c * 0.015, 30], [0, 31]], 8, GOLD, K_METAL);
      B.finial(0, 0, H + 47, 1.2);
    },
  },
  {
    match: /^Казанский собор/,
    note: 'План собора, четыре ряда колонн полукруглой колоннады к Невскому с павильонами на концах, портики и их фронтоны — по плану и северному фасаду в книге A. B. Granville (1828); длина креста 34 сажени и высота с крестом 33 сажени 8 вершков — по И. Пушкарёву (1839, с. 171, 174), колонны в 35 футов — по Гранвиллу (с. 186). Стены и колонны из пудожского камня, жёлто-серого, — по Пушкарёву. Барабан, купол, фонарь и крест — в пропорциях гравюры Гранвилла, вытянутых до высоты Пушкарёва (на гравюре они ниже); окна, балюстрада и цвет кровли — реконструкция.',
    build(B, s) {
      const K = kazanParts(s.l > 30 ? s.l : 72.5), f = (s.l > 30 ? s.l : 72.5) / 72.5;
      const STONE: RGB = [0.8, 0.75, 0.62], STONE2: RGB = [0.86, 0.82, 0.7], ROOF: RGB = [0.44, 0.47, 0.48], TIN: RGB = [0.66, 0.69, 0.71], TIN2: RGB = [0.58, 0.61, 0.64];
      const Pv = (a: number, v: number, h: number): THREE.Vector3 => B.P(a, -v, h);
      const H0 = 1.3 * f, COL = 10.67 * f, H1 = H0 + COL, H2 = 15 * f, ATT = 17.5 * f;
      /* a Corinthian column from the stylobate: base, a shaft narrowing upward, the capital's bell */
      const column = (a: number, v: number): void => {
        const r = 0.6 * f;
        B.lathe(a, -v, H0, [[r * 1.2, 0], [r * 1.2, 0.45 * f], [r, 0.6 * f], [r * 0.86, COL - 1.2 * f], [r * 0.95, COL - 1.1 * f], [r * 1.3, COL], [0, COL]], 8, STONE2, K_WHITE);
      };
      /* the stylobate under the body, the walls to the cornice, the attic over them under a flat roof */
      for (const [a0, a1, v0, v1] of K.body) {
        B.box(a0 - 0.8 * f, a1 + 0.8 * f, -(v1 + 0.8 * f), -(v0 - 0.8 * f), 0, H0, STONE, K_WHITE);
      }
      const walls: [number, number, number, number][] = [K.body[1]!, K.body[2]!, K.body[5]!].map(([a0, a1, v0, v1]) => [a0, a1, v0, v1]);
      for (const [a0, a1, v0, v1] of walls) {
        B.box(a0, a1, -v1, -v0, H0, H2, STONE, K_WHITE, null);
        B.box(a0 - 0.35 * f, a1 + 0.35 * f, -(v1 + 0.35 * f), -(v0 - 0.35 * f), H2 - 1.1 * f, H2, STONE2, K_WHITE, null);
        B.box(a0 + 0.3 * f, a1 - 0.3 * f, -(v1 - 0.3 * f), -(v0 + 0.3 * f), H2, ATT, STONE, K_WHITE, ROOF);
      }
      /* the arms' tall windows, one to each ≈ 6 m of the walls that face out (a scheme: the plates give no windows) */
      for (const [a0, a1, v0, v1] of walls) for (const [x0, x1, y, out] of [[a0, a1, v1, 1], [a0, a1, v0, -1]] as const) {
        const L = x1 - x0, k = Math.max(1, Math.floor(L / (6 * f)));
        for (let i = 0; i < k; i++) {
          const u = x0 + ((i + 0.5) * L) / k, yy = y + out * 0.08 * f, w = 0.9 * f;
          B.plate(Pv(u - w, yy, 4.2 * f), Pv(u + w, yy, 4.2 * f), Pv(u + w, yy, 10.4 * f), Pv(u - w, yy, 10.4 * f), DARK, K_METAL);
        }
      }
      /* the apse: a half-round wall and its half-dome of the roof */
      B.lathe(K.apse.a, 0, H0, [[K.apse.r, 0], [K.apse.r, H2 - H0], [K.apse.r * 0.96, H2 - H0], [K.apse.r * 0.8, H2 - H0 + 1.6 * f], [K.apse.r * 0.45, H2 - H0 + 3 * f], [0, H2 - H0 + 3.4 * f]], 16, STONE, K_WHITE);
      /* the porticoes: two rows of six columns, the entablature on them, the pediment and its roof */
      const portico = (u0: number, u1: number, w0: number, w1: number, along: boolean): void => {
        /* along: the portico's front runs along v at a = u0 (the west), else along a at v = w1 (north or south, w1 the outer face) */
        const P2 = (x: number, y: number, h: number): THREE.Vector3 => (along ? Pv(x, y, h) : Pv(y, x, h));
        const box2 = (x0: number, x1: number, y0: number, y1: number, h0: number, h1: number, rgb: RGB, top: RGB | null): void => {
          if (along) B.box(x0, x1, -y1, -y0, h0, h1, rgb, K_WHITE, top); else B.box(y0, y1, -x1, -x0, h0, h1, rgb, K_WHITE, top);
        };
        const front = u0, back = u1, sgn = Math.sign(back - front), span = w1 - w0;
        for (const row of [0.9 * f, 3.6 * f]) for (let i = 0; i < 6; i++) {
          const w = w0 + span * (0.07 + (0.86 * i) / 5), u = front + sgn * row;
          if (along) column(u, w); else column(w, u);
        }
        box2(Math.min(front, back), Math.max(front, back), w0, w1, H1, H2, STONE2, null);
        /* the pediment: a gable over the front, its roof back to the wall */
        const apex = H2 + 4.5 * f, mid = (w0 + w1) / 2;
        const g0 = P2(front, w0, H2), g1 = P2(front, w1, H2), g2 = P2(front, mid, apex), h0 = P2(back, w0, H2), h1 = P2(back, w1, H2), h2 = P2(back, mid, apex);
        B.plate(g0, g1, g2, g2, STONE2, K_WHITE); B.plate(h0, h1, h2, h2, STONE2, K_WHITE);
        B.plate(g0, g2, h2, h0, ROOF, K_METAL); B.plate(g2, g1, h1, h2, ROOF, K_METAL);
      };
      portico(K.body[0]![0], K.body[0]![1], K.body[0]![2], K.body[0]![3], true);
      portico(K.body[3]![3], K.body[3]![2], K.body[3]![0], K.body[3]![1], false);
      portico(K.body[4]![2], K.body[4]![3], K.body[4]![0], K.body[4]![1], false);
      /* the crossing rises to an attic under the drum's steps */
      B.box(-13 * f, 13 * f, -14 * f, 14 * f, H0, 20.5 * f, STONE, K_WHITE, ROOF);
      B.lathe(0, 0, 20.5 * f, [[11.6 * f, 0], [11.6 * f, 1.5 * f], [10.4 * f, 1.5 * f], [10.4 * f, 2.8 * f], [9.4 * f, 2.8 * f], [9.4 * f, 4.1 * f]], 32, STONE, K_WHITE);
      /* the drum: sixteen faces between sixteen pilasters, a window in each (Pushkarev, с. 171), its entablature, two steps of an
         attic; then the dome, the lantern, the ball and the cross, in the elevation's proportions up to 70.8 m */
      const D0 = 24.6 * f, D1 = 36.1 * f, R = 8.3 * f;
      B.lathe(0, 0, D0, [[R, 0], [R, D1 - D0]], 16, STONE, K_WHITE, 0);
      for (let i = 0; i < 16; i++) {
        const t = (i / 16) * Math.PI * 2, ca = Math.cos(t), sa = Math.sin(t), tm = ((i + 0.5) / 16) * Math.PI * 2, cm = Math.cos(tm), sm = Math.sin(tm);
        const rr = R + 0.12 * f, rf = R * Math.cos(Math.PI / 16) + 0.06 * f, w = 0.42 * f, ww = 0.75 * f;
        const pl = (u: number, h: number): THREE.Vector3 => B.P(ca * rr - sa * u, sa * rr + ca * u, D0 + h);
        B.plate(pl(-w, 0), pl(w, 0), pl(w, D1 - D0), pl(-w, D1 - D0), STONE2, K_WHITE);
        const wn = (u: number, h: number): THREE.Vector3 => B.P(cm * rf - sm * u, sm * rf + cm * u, D0 + h);
        B.plate(wn(-ww, 2.4 * f), wn(ww, 2.4 * f), wn(ww, 8.4 * f), wn(-ww, 8.4 * f), DARK, K_METAL);
      }
      B.lathe(0, 0, D1, [[R * 1.07, 0], [R * 1.07, 1.5 * f], [R * 1.03, 1.5 * f], [R * 1.03, 5.1 * f], [R * 0.99, 5.1 * f], [R * 0.99, 7.6 * f]], 32, STONE2, K_WHITE);
      /* the dome: an oval vault of tin (Granville, p. 185; Pushkarev, с. 174), ribbed, then the lantern, the gilt ball and cross */
      const Y = D1 + 7.6 * f, r = R * 0.99;
      B.lathe(0, 0, Y, [[r, 0], [r * 0.99, 1.9 * f], [r * 0.94, 3.8 * f], [r * 0.85, 5.6 * f], [r * 0.7, 7.3 * f], [r * 0.5, 8.8 * f], [r * 0.3, 9.9 * f], [1.6 * f, 10.4 * f], [1.6 * f, 10.5 * f]], 32, (i) => (i % 2 ? TIN : TIN2), K_METAL);
      const L0 = Y + 10.5 * f;
      B.lathe(0, 0, L0, [[1.6 * f, 0], [1.6 * f, 4.9 * f], [1.85 * f, 4.9 * f], [1.3 * f, 6.2 * f], [0.32 * f, 7.7 * f], [0, 7.8 * f]], 12, TIN, K_METAL);
      B.arches(0, 0, L0 + 0.6 * f, L0 + 4.4 * f, 1.62 * f, 8, 0.5);
      B.lathe(0, 0, L0 + 7.7 * f, [[0.2 * f, 0], [0.7 * f, 0.4 * f], [0.82 * f, 0.85 * f], [0.62 * f, 1.35 * f], [0.18 * f, 1.6 * f], [0, 1.62 * f]], 12, GOLD, K_METAL);
      B.cross(0, 0, L0 + 9.3 * f, (70.8 * f - (L0 + 9.3 * f)) / 1.5);
      /* the colonnade: two arms of four rows of columns on a stylobate, the entablature over them and a balustrade along both
         edges; each arm ends in a pavilion at the street */
      const A = K.arc, n = 12, SEG = 16;
      const at = (sd: number, rr: number, t: number, h: number): THREE.Vector3 => Pv(sd * rr * Math.sin(t), A.v - rr * Math.cos(t), h);
      const band = (sd: number, r0: number, r1: number, h0: number, h1: number, rgb: RGB, top: boolean): void => {
        for (let i = 0; i < SEG; i++) {
          const t0 = A.t0 + ((A.t1 - A.t0) * i) / SEG, t1 = A.t0 + ((A.t1 - A.t0) * (i + 1)) / SEG;
          for (const rr of [r0, r1]) B.plate(at(sd, rr, t0, h0), at(sd, rr, t1, h0), at(sd, rr, t1, h1), at(sd, rr, t0, h1), rgb, K_WHITE);
          if (top) { B.plate(at(sd, r0, t0, h1), at(sd, r1, t0, h1), at(sd, r1, t1, h1), at(sd, r0, t1, h1), rgb, K_WHITE); B.plate(at(sd, r0, t0, h0), at(sd, r1, t0, h0), at(sd, r1, t1, h0), at(sd, r0, t1, h0), rgb, K_WHITE); }
        }
        for (const t of [A.t0, A.t1]) B.plate(at(sd, r0, t, h0), at(sd, r1, t, h0), at(sd, r1, t, h1), at(sd, r0, t, h1), rgb, K_WHITE);
      };
      for (const sd of [-1, 1]) {
        band(sd, A.r0, A.r1, 0, H0, STONE, true);
        for (const rr of A.rows) for (let i = 0; i < n; i++) {
          const t = A.t0 + 0.035 + ((A.t1 - A.t0 - 0.07) * i) / (n - 1);
          column(sd * rr * Math.sin(t), A.v - rr * Math.cos(t));
        }
        band(sd, A.r0 + 0.6 * f, A.r1 - 0.6 * f, H1, H2, STONE2, true);
        band(sd, A.r0 + 0.6 * f, A.r0 + 1.1 * f, H2, H2 + 1.6 * f, STONE2, true);
        band(sd, A.r1 - 1.1 * f, A.r1 - 0.6 * f, H2, H2 + 1.6 * f, STONE2, true);
        /* the pavilion at the arm's end, and the short way from the arm into it */
        const E = K.end, a0 = sd > 0 ? E.a0 : -E.a1, a1 = sd > 0 ? E.a1 : -E.a0;
        B.box(a0 - 0.6 * f, a1 + 0.6 * f, -(E.v1 + 0.6 * f), -(E.v0 - 0.6 * f), 0, H0, STONE, K_WHITE);
        B.box(a0, a1, -E.v1, -E.v0, H0, H2, STONE, K_WHITE, null);
        B.box(a0 + 0.4 * f, a1 - 0.4 * f, -(E.v1 - 0.4 * f), -(E.v0 + 0.4 * f), H2, 19.5 * f, STONE2, K_WHITE, ROOF);
        const ea = sd * A.r0 * Math.sin(A.t1), eb = sd * A.r1 * Math.sin(A.t1), ev = A.v - A.r0 * Math.cos(A.t1);
        B.box(Math.min(ea, eb, sd * E.a0), Math.max(ea, eb, sd * E.a0), -(ev + 4 * f), -(E.v0 - 0.5 * f), H0, H2, STONE, K_WHITE, ROOF);
        /* on the street front: four columns and the passage between them */
        for (const u of [0.12, 0.3, 0.7, 0.88]) column(a0 + (a1 - a0) * u, E.v1 + 1.1 * f);
        B.box(a0, a1, -(E.v1 + 1.7 * f), -E.v1, H1, H2, STONE2, K_WHITE, ROOF);
        B.plate(Pv(a0 + (a1 - a0) * 0.4, E.v1 + 0.05 * f, H0), Pv(a0 + (a1 - a0) * 0.6, E.v1 + 0.05 * f, H0), Pv(a0 + (a1 - a0) * 0.6, E.v1 + 0.05 * f, H1 - 1 * f), Pv(a0 + (a1 - a0) * 0.4, E.v1 + 0.05 * f, H1 - 1 * f), DARK, K_METAL);
      }
    },
  },
  {
    match: /^Стройка Исаакиевского собора/,
    note: 'Забор вокруг работ, «почти доходивший до угла позднейшего здания синода», и дрова за ним — по А. Е. Преснякову (1926, с. 117–118) и М. А. Корфу (1857, с. 208); очертание забора — по плану 1776 г. и этим словам. Высота забора, кладка фундамента над землёй, подъёмные мачты, груды камня и сараи мастеров — реконструкция: как выглядели работы в декабре 1825 г., источники пакета не говорят.',
    build(B, s) {
      const P = s.poly ?? [];
      if (P.length < 3) return;
      const PLANK: RGB = [0.36, 0.3, 0.23], PLANK2: RGB = [0.42, 0.35, 0.27], POST: RGB = [0.27, 0.22, 0.17], GRANITE: RGB = [0.5, 0.42, 0.4], GRANITE2: RGB = [0.58, 0.5, 0.47], LOGS: RGB = [0.46, 0.34, 0.22], CUT: RGB = [0.72, 0.6, 0.44];
      const Q = (a: number, b: number, h: number): THREE.Vector3 => B.P(a, b, h);
      const H = 3.2;
      /* the hoarding: planks in 1.5 m panels of two shades, a post every 3 m, a rail along the top */
      for (let i = 0; i < P.length; i++) {
        const p = P[i]!, q = P[(i + 1) % P.length]!, L = Math.hypot(q.a - p.a, q.b - p.b), ua = (q.a - p.a) / L, ub = (q.b - p.b) / L, n = Math.max(1, Math.round(L / 1.5));
        for (let k = 0; k < n; k++) {
          const t0 = (k / n) * L, t1 = ((k + 1) / n) * L, top = H - 0.25 * Math.abs(Math.sin(i * 7.1 + k * 1.37));
          B.plate(Q(p.a + ua * t0, p.b + ub * t0, -0.2), Q(p.a + ua * t1, p.b + ub * t1, -0.2), Q(p.a + ua * t1, p.b + ub * t1, top), Q(p.a + ua * t0, p.b + ub * t0, top), k % 3 ? PLANK : PLANK2, K_WHITE);
          if (k % 2 === 0) { const a = p.a + ua * t0, b = p.b + ub * t0; B.box(a - 0.12, a + 0.12, b - 0.12, b + 0.12, -0.2, H + 0.3, POST, K_WHITE); }
        }
      }
      /* the frame of the works: along the hoarding's longest side (the square's), inward */
      let best = 0, ia = 0;
      for (let i = 0; i < P.length; i++) { const p = P[i]!, q = P[(i + 1) % P.length]!, L = Math.hypot(q.a - p.a, q.b - p.b); if (L > best) { best = L; ia = i; } }
      const A0 = P[ia]!, A1 = P[(ia + 1) % P.length]!, ua = (A1.a - A0.a) / best, ub = (A1.b - A0.b) / best;
      let cx = 0, cz = 0;
      for (const p of P) { cx += p.a; cz += p.b; }
      cx /= P.length; cz /= P.length;
      /* inward: the side of the long edge the middle lies on */
      const side = Math.sign((cx - A0.a) * -ub + (cz - A0.b) * ua) || 1, na = -ub * side, nb = ua * side;
      const at = (u: number, w: number): [number, number] => [A0.a + ua * u + na * w, A0.b + ub * u + nb * w];
      const blk = (u0: number, u1: number, w0: number, w1: number, h0: number, h1: number, rgb: RGB): void => {
        const c = [at(u0, w0), at(u1, w0), at(u1, w1), at(u0, w1)];
        const lo = c.map(([a, b]) => Q(a, b, h0)), hi = c.map(([a, b]) => Q(a, b, h1));
        for (let k = 0; k < 4; k++) B.plate(lo[k]!, lo[(k + 1) % 4]!, hi[(k + 1) % 4]!, hi[k]!, rgb, K_WHITE);
        B.plate(hi[0]!, hi[1]!, hi[2]!, hi[3]!, rgb, K_WHITE);
      };
      /* firewood stacked inside the hoarding along the square's side (Presnyakov, с. 117) */
      for (let k = 0; k < 7; k++) {
        const u = best * (0.12 + k * 0.11);
        blk(u, u + 9, 3.5, 5.2, -0.1, 1.9 + 0.3 * Math.sin(k * 2.3), LOGS);
        blk(u + 0.1, u + 8.9, 3.45, 3.5, 0, 1.8, CUT);
      }
      /* the works (a reconstruction): the new cathedral's foundation risen above ground in courses of granite — the walls of a
         square body with a portico stub on each face and the crossing walls inside, the interior still open — two timber
         hoists, heaps of blocks on the ground between the works and the hoarding, two sheds of the masters at the far side */
      const far = Math.max(...P.map((p) => (p.a - A0.a) * na + (p.b - A0.b) * nb)), mid = best / 2;
      const wc = Math.max(34, far / 2 + 4), R = Math.min(30, wc - 12, best / 2 - 14), T = 4.5;
      const course = (u0: number, u1: number, v0: number, v1: number, h: number): void => {
        /* two courses, the upper set back half a metre, so the masonry reads as laid, not cast */
        blk(mid + u0, mid + u1, wc + v0, wc + v1, -0.1, h * 0.55, GRANITE);
        blk(mid + u0 + 0.5, mid + u1 - 0.5, wc + v0 + 0.5, wc + v1 - 0.5, h * 0.55, h, GRANITE2);
      };
      course(-R, R, -R, -R + T, 2.6);
      course(-R, R, R - T, R, 2.2);
      course(-R, -R + T, -R + T, R - T, 2.4);
      course(R - T, R, -R + T, R - T, 2.0);
      course(-2.2, 2.2, -R + T, R - T, 1.4);
      course(-R + T, R - T, -2.2, 2.2, 1.2);
      for (const [u0, u1, v0, v1, h] of [[-12, 12, -R - 14, -R, 1.6], [-12, 12, R, R + 12, 1.1], [-R - 12, -R, -12, 12, 1.3], [R, R + 12, -12, 12, 1.0]] as const) {
        course(u0, u0 + 3.5, v0, v1, h);
        course(u1 - 3.5, u1, v0, v1, h);
      }
      /* the hoists: a mast of squared timber with a jib at the top, on the body's near corners */
      for (const [u, v] of [[-R + 2, -R - 3], [R - 2, -R - 3]] as const) {
        blk(mid + u - 0.25, mid + u + 0.25, wc + v - 0.25, wc + v + 0.25, -0.1, 12.5, POST);
        blk(mid + u - 0.15, mid + u + 0.15, wc + v - 6, wc + v + 0.6, 11.6, 12.1, POST);
        blk(mid + u - 1.4, mid + u + 1.4, wc + v - 1.4, wc + v + 1.4, -0.1, 0.5, PLANK2);
      }
      /* heaps of granite blocks on a 7 m lattice between the works and the hoarding, two to four blocks high */
      const inside = (a: number, b: number): boolean => {
        let on = false;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i]!.b > b) !== (P[j]!.b > b) && a < ((P[j]!.a - P[i]!.a) * (b - P[i]!.b)) / (P[j]!.b - P[i]!.b) + P[i]!.a) on = !on;
        return on;
      };
      let k = 0;
      for (let u = 6; u < best - 6; u += 7) for (let w = 8; w < far - 6; w += 7) {
        k++;
        const r1 = Math.abs(Math.sin(k * 12.9898) * 43758.5453) % 1, r2 = Math.abs(Math.sin(k * 78.233) * 12345.678) % 1;
        const du = u - mid, dw = w - wc;
        if (r1 < 0.45 || Math.max(Math.abs(du), Math.abs(dw)) < R + 16 || w < 7) continue;
        const [a, b] = at(u, w);
        if (!inside(a, b)) continue;
        const layers = 2 + Math.floor(r2 * 3);
        for (let l = 0; l < layers; l++) for (let m = 0; m < 3 - (l >> 1); m++) {
          const s0 = (m - 1) * 1.3;
          blk(u + s0 - 1.1, u + s0 + 1.1, w - 0.6 + l * 0.2, w + 0.6 + l * 0.2, l * 1.1 - 0.1, l * 1.1 + 1.0, (l + m + k) % 3 ? GRANITE : GRANITE2);
        }
      }
      /* two plank sheds of the masters at the far side */
      const w1 = Math.max(wc + R + 14, far - 16);
      for (const u of [best * 0.2, best * 0.62]) {
        blk(u, u + 18, w1 + 1, w1 + 8, -0.1, 3.6, PLANK2);
        const ra = at(u, w1 + 1), rb = at(u + 18, w1 + 1), rc = at(u + 18, w1 + 8), rd = at(u, w1 + 8), m0 = at(u, w1 + 4.5), m1 = at(u + 18, w1 + 4.5);
        B.plate(Q(ra[0], ra[1], 3.6), Q(rb[0], rb[1], 3.6), Q(m1[0], m1[1], 5.4), Q(m0[0], m0[1], 5.4), POST, K_WHITE);
        B.plate(Q(rd[0], rd[1], 3.6), Q(rc[0], rc[1], 3.6), Q(m1[0], m1[1], 5.4), Q(m0[0], m0[1], 5.4), POST, K_WHITE);
      }
    },
  },
  {
    match: /^Склад камня для стройки собора/,
    note: 'Склад камня «на углу Адмиралтейского бульвара и Невы», до которого от памятника Петру I было «шагов пятьдесят», — по А. Е. Преснякову (1926, с. 118) и М. А. Корфу (1857, с. 208). Очертание склада, высота груд и вид блоков — реконструкция.',
    build(B, s) {
      const P = s.poly ?? [];
      if (P.length < 3) return;
      const GRANITE: RGB = [0.52, 0.44, 0.42], GRANITE2: RGB = [0.6, 0.53, 0.5], GREY: RGB = [0.55, 0.55, 0.53];
      const inside = (a: number, b: number): boolean => {
        let on = false;
        for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i]!.b > b) !== (P[j]!.b > b) && a < ((P[j]!.a - P[i]!.a) * (b - P[i]!.b)) / (P[j]!.b - P[i]!.b) + P[i]!.a) on = !on;
        return on;
      };
      let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
      for (const p of P) { a0 = Math.min(a0, p.a); a1 = Math.max(a1, p.a); b0 = Math.min(b0, p.b); b1 = Math.max(b1, p.b); }
      /* heaps on a 6 m lattice, each of blocks 2.2 × 1.1 × 1.1 m stacked two to four high, turned a little */
      let k = 0;
      for (let a = a0 + 3; a < a1 - 2; a += 6) for (let b = b0 + 3; b < b1 - 2; b += 6) {
        k++;
        const r1 = Math.abs(Math.sin(k * 12.9898 + a) * 43758.5453) % 1, r2 = Math.abs(Math.sin(k * 78.233 + b) * 12345.678) % 1;
        if (!inside(a, b) || r1 < 0.18) continue;
        const layers = 2 + Math.floor(r2 * 3);
        for (let l = 0; l < layers; l++) for (let m = 0; m < 3 - (l >> 1); m++) {
          const t = (r1 - 0.5) * 0.6 + l * 0.4, ct = Math.cos(t), st = Math.sin(t), x = a + (m - 1) * 1.25 * ct, z = b + (m - 1) * 1.25 * st;
          const c = [[-1.1, -0.55], [1.1, -0.55], [1.1, 0.55], [-1.1, 0.55]].map(([u, v]) => [x + u! * ct - v! * st, z + u! * st + v! * ct] as const);
          const lo = c.map(([p, q]) => B.P(p, q, l * 1.1 - 0.1)), hi = c.map(([p, q]) => B.P(p, q, l * 1.1 + 1.05));
          const rgb = (l + m + k) % 3 === 0 ? GRANITE2 : (l + m) % 4 === 1 ? GREY : GRANITE;
          for (let i = 0; i < 4; i++) B.plate(lo[i]!, lo[(i + 1) % 4]!, hi[(i + 1) % 4]!, hi[i]!, rgb, K_WHITE);
          B.plate(hi[0]!, hi[1]!, hi[2]!, hi[3]!, rgb, K_WHITE);
        }
      }
    },
  },
];

/** The landmark of a name in the plan's file, or none. */
function heroOf(name: string): Hero | null { return HEROES.find((h) => h.match.test(name)) ?? null; }
/** works.ts asks: is this building or tower drawn here instead (then it draws nothing of its own for it)? */
export function isLandmark(name: string): boolean { return heroOf(name) !== null; }
/** The card's words on a landmark's look (what is reconstruction, what a source says changed after 1812). */
export function landmarkNote(name: string): string | null { return heroOf(name)?.note ?? null; }

/** What ground a landmark of the plan's file covers beyond its length and width (the Kazan cathedral's colonnade and pavilions), as
 *  outlines in the ground's frame; none for the rest. */
export function landmarkFoot(b: { name: string; x: number; z: number; yaw: number; l: number; poly?: { x: number; z: number }[] }): { x: number; z: number }[][] | null {
  if (/^Казанский собор/.test(b.name)) return kazanFoot(b);
  /* a yard of works, a heap of stone: the outline the file gives */
  if (b.poly && b.poly.length >= 3 && heroOf(b.name)) return [b.poly];
  return null;
}

/** Petersburg's two landmarks by their names in a plan's file: a building named so in its masonry is drawn here (works.ts leaves
 *  it), at the file's place, turn and size. */
export const PETERSBURG = ['Петропавловский собор', 'Адмиралтейство'] as const;

/** Every landmark of a town's masonry in one geometry (the works' material draws it). */
export function buildLandmarks(g: Ground, m: Masonry): { geometry: THREE.BufferGeometry; names: string[] } | null {
  const B = new Builder(), names: string[] = [];
  for (const b of m.buildings) {
    const h = heroOf(b.name);
    if (!h) continue;
    B.at(b.x, b.z, g.heightAt(b.x, b.z) - 0.6, b.yaw);
    const c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    const poly = b.poly?.map((p) => ({ a: c * (p.x - b.x) + s * (p.z - b.z), b: -s * (p.x - b.x) + c * (p.z - b.z) }));
    h.build(B, { w: b.w, l: b.l, h: b.h, height: 0, tent: 0, ...(poly ? { poly } : {}) });
    names.push(b.name);
  }
  for (const t of m.towers) {
    const h = heroOf(t.name);
    if (!h) continue;
    B.at(t.x, t.z, g.heightAt(t.x, t.z) - 1.5, 0);
    h.build(B, { w: t.gate ? 17 : t.shape === 'round' ? 12 : 12, l: 0, h: 0, height: t.height, tent: t.tent ?? 0 });
    names.push(t.name);
  }
  if (!names.length) return null;
  return { geometry: B.geometry(), names };
}
