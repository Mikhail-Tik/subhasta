/* field3d/room/architecture.ts — a scene's buildings read as architecture, from the data alone (types/sandbox.ts 2.6: `Dressing`,
   `Order`, the kinds 'column' 'colonnade' 'arcade' 'stair' 'palisade'). A dressed box keeps its mass and gains a stepped plinth,
   string courses, a cornice, windows with their surrounds and heads, pilasters, merlons, a roof and a porch; a column gains a base,
   a shaft with entasis and a capital of its order. Everything is expanded into the primitives the fabric already draws (box, gable,
   cylinder, cone, dome, pyramid, mound), so the dressing merges into the per-material meshes: no draw is added per building.

   Pure and deterministic: the same parts give the same pieces on every run (a hash of the position, never Math.random). A child
   keeps its parent's material and wash, unless the style gives it its own (white trims on a washed façade, a stone plinth under
   logs); children are placed in the parent's frame and follow its turn. Tested in tests/architecture.test.ts. */

import type { Dressing, FabricPart, Material, Order } from '../../types/sandbox';

/** A primitive the fabric draws, with the few turns and tapers the dressing needs and a scene's data does not carry. */
export interface Piece extends FabricPart {
  /** cylinder: the top's diameter over the bottom's (a column's entasis, an echinus, a bell) */
  taper?: number;
  /** cylinder, cone: radial segments (the fabric's default is 20) */
  seg?: number;
  /** cylinder: no caps (a shaft's drums, hidden by their neighbours) */
  open?: boolean;
  /** cylinder: the half on one side of its axis; pitched 90° it stands as a half disc, flat side down (a lunette, a kokoshnik) */
  half?: boolean;
  /** degrees about the piece's own x, then `roll` about its own z, both about its centre, before the turn */
  pitch?: number;
  roll?: number;
  /** gable: hipped ends (a hip roof) */
  hip?: boolean;
  /** metres the texture's courses are shifted up (logs laid on the painted courses) */
  vOff?: number;
}

/** The kinds the fabric draws as they are. */
export const PRIMITIVES: ReadonlySet<FabricPart['kind']> = new Set(['box', 'gable', 'cylinder', 'cone', 'dome', 'pyramid', 'mound']);

/** A dressed window's pane: this glow lets the pane take the sky; at LIT the pane also shows a lamp behind it at night. */
export const PANE_GLOW = 0.24;
export const LIT_GLOW = 0.3;

type V3 = [number, number, number];
type Roof = NonNullable<Dressing['roof']>;
type Style = Dressing['style'];
const RAD = Math.PI / 180;
const clamp = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x);
/** a hash of a point: the same on every run and every device */
const hash = (x: number, y: number, z: number): number => {
  const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453;
  return s - Math.floor(s);
};
const r4 = (n: number) => Math.round(n * 1e4) / 1e4 + 0;

/** A local frame: an origin in the scene and a turn about y; x along, y up, z out. */
class Frame {
  constructor(readonly o: V3, readonly turn: number) {}
  to(x: number, y: number, z: number): V3 {
    const a = this.turn * RAD, c = Math.cos(a), s = Math.sin(a);
    return [r4(this.o[0] + x * c + z * s), r4(this.o[1] + y), r4(this.o[2] - x * s + z * c)];
  }
  sub(x: number, y: number, z: number, turn = 0): Frame { return new Frame(this.to(x, y, z), this.turn + turn); }
}

/** Collects the pieces of one part, in its frame, with its wash. */
class Kit {
  readonly out: Piece[] = [];
  constructor(readonly tint: number | undefined) {}
  /** a piece whose base centre is (x, y, z) in frame f; `wash` false — the material's own colour */
  put(f: Frame, kind: FabricPart['kind'], x: number, y: number, z: number, sx: number, sy: number, sz: number, material: Material,
    extra: Partial<Piece> & { wash?: boolean } = {}): void {
    const { wash = true, turn = 0, ...rest } = extra;
    const p: Piece = { kind, at: f.to(x, y, z), size: [r4(sx), r4(sy), r4(sz)], material, ...rest };
    const t = r4(f.turn + turn);
    if (t % 360 !== 0) p.turn = t;
    if (wash && this.tint !== undefined) p.tint = this.tint;
    this.out.push(p);
  }
  box(f: Frame, x: number, y: number, z: number, sx: number, sy: number, sz: number, m: Material, extra: Partial<Piece> & { wash?: boolean } = {}) {
    if (sx > 0.005 && sy > 0.005 && sz > 0.005) this.put(f, 'box', x, y, z, sx, sy, sz, m, extra);
  }
  /** a cylinder lying along the frame's x (axis 'x') or z, its centre at (x, y, z) */
  log(f: Frame, x: number, y: number, z: number, dia: number, len: number, m: Material, axis: 'x' | 'z', extra: Partial<Piece> & { wash?: boolean } = {}) {
    this.put(f, 'cylinder', x, y - len / 2, z, dia, len, dia, m, { ...extra, ...(axis === 'x' ? { roll: 90 } : { pitch: 90 }) });
  }
  /** a half disc standing in the frame's xy plane, flat side at height y, `thick` deep about z */
  lunette(f: Frame, x: number, y: number, z: number, dia: number, thick: number, m: Material, extra: Partial<Piece> & { wash?: boolean } = {}) {
    this.put(f, 'cylinder', x, y - thick / 2, z, dia, thick, dia, m, { seg: 10, ...extra, half: true, pitch: 90 });
  }
}

/* ———— the styles: the measures of each kind of building ———— */

interface Rule {
  plinth: number; steps: number; storey: number; bay: number;
  roof: Roof; roofMaterial: Material; pitch: number; overhang: number;
  head: 'pediment' | 'arch' | 'platband' | 'hood' | 'none';
  /** 0 — none; 1 — at the corners and between every bay; 2 — at the corners and every other bay */
  pilasters: 0 | 1 | 2;
  /** string courses and a cornice */
  courses: boolean;
  /** window width over the bay, height over the storey */
  win: [number, number];
  order: Order;
}
const RULES: Record<Style, Rule> = {
  classical: { plinth: 0.9, steps: 2, storey: 4.4, bay: 3.6, roof: 'gable', roofMaterial: 'tile', pitch: 0.2, overhang: 0.35, head: 'pediment', pilasters: 1, courses: true, win: [0.36, 0.52], order: 'ionic' },
  urartian: { plinth: 1.2, steps: 3, storey: 4, bay: 4.5, roof: 'flat', roofMaterial: 'earth', pitch: 0, overhang: 0, head: 'none', pilasters: 0, courses: false, win: [0.16, 0.32], order: 'urartian' },
  'rus-wood': { plinth: 0.35, steps: 1, storey: 3, bay: 2.6, roof: 'gable', roofMaterial: 'shingle', pitch: 0.55, overhang: 0.6, head: 'platband', pilasters: 0, courses: false, win: [0.3, 0.36], order: 'post' },
  'rus-stone': { plinth: 0.7, steps: 2, storey: 4, bay: 3.2, roof: 'hip', roofMaterial: 'shingle', pitch: 0.45, overhang: 0.4, head: 'arch', pilasters: 0, courses: true, win: [0.28, 0.42], order: 'post' },
  /* 2.22: a stone church of the 11th–13th centuries: see earlyChurch */
  'rus-early': { plinth: 0.7, steps: 2, storey: 4, bay: 3.2, roof: 'hip', roofMaterial: 'shingle', pitch: 0.45, overhang: 0.4, head: 'arch', pilasters: 0, courses: true, win: [0.28, 0.42], order: 'post' },
  baroque: { plinth: 0.8, steps: 2, storey: 4.6, bay: 3.4, roof: 'hip', roofMaterial: 'roof', pitch: 0.32, overhang: 0.4, head: 'pediment', pilasters: 1, courses: true, win: [0.38, 0.5], order: 'corinthian' },
  tenement: { plinth: 0.7, steps: 1, storey: 3.8, bay: 3, roof: 'hip', roofMaterial: 'roof', pitch: 0.14, overhang: 0.3, head: 'pediment', pilasters: 0, courses: true, win: [0.4, 0.5], order: 'tuscan' },
  manor: { plinth: 0.6, steps: 2, storey: 4, bay: 3.2, roof: 'hip', roofMaterial: 'roof', pitch: 0.3, overhang: 0.5, head: 'hood', pilasters: 2, courses: true, win: [0.38, 0.5], order: 'tuscan' },
  hanseatic: { plinth: 0.4, steps: 1, storey: 3.4, bay: 2.4, roof: 'gable', roofMaterial: 'tile', pitch: 0.9, overhang: 0.1, head: 'arch', pilasters: 0, courses: true, win: [0.34, 0.5], order: 'tuscan' },
  plain: { plinth: 0.3, steps: 1, storey: 3.2, bay: 3, roof: 'gable', roofMaterial: 'roof', pitch: 0.35, overhang: 0.4, head: 'hood', pilasters: 0, courses: false, win: [0.32, 0.45], order: 'tuscan' },
  /* A-30: a row of Roman shops (tabernae): a wide opening to each, a lintel over it, small windows without glass above */
  roman: { plinth: 0.15, steps: 1, storey: 3.8, bay: 3.6, roof: 'flat', roofMaterial: 'tile', pitch: 0.2, overhang: 0.3, head: 'none', pilasters: 0, courses: true, win: [0.2, 0.22], order: 'tuscan' },
};
const STONY: ReadonlySet<Material> = new Set(['stone', 'tuff', 'marble', 'travertine', 'limestone']);
const WOODY: ReadonlySet<Material> = new Set(['log', 'timber', 'board', 'oak']);
/** the details' material: white plaster on a washed plaster wall, white stone on brick, boards on logs, else the wall's own */
function trimOf(wall: Material, style: Style): Material {
  if (style === 'rus-wood' || WOODY.has(wall)) return 'board';
  if (style === 'roman') return 'travertine';
  if (wall === 'brick') return style === 'plain' ? 'brick' : 'limestone';
  if (wall === 'mudbrick') return 'mudbrick';
  return wall;
}
/** the details are washed with the wall's colour unless they are white on it */
const trimWashed = (wall: Material, trim: Material) => trim === wall && wall !== 'plaster';

/** Log courses of a log house: 6 a tile of the painted 'log' surface (textures.ts TILE.log = 1.56 m) */
const LOG = 0.26;

/* ———— a dressed box ———— */

function dressBox(part: FabricPart, kit: Kit): void {
  const d0 = part.dress!, style = d0.style, R = RULES[style];
  const [w, H, d] = part.size;
  const B = new Frame(part.at, part.turn ?? 0);
  if (style === 'rus-early') return earlyChurch(part, kit, B);
  const wall = part.material, trim = trimOf(wall, style), tw = trimWashed(wall, trim);
  const wood = style === 'rus-wood';
  const skin = wood ? LOG / 2 : 0;                                 // the wall's face stands out of the box by half a log
  const W = w + 2 * skin, D = d + 2 * skin;
  const plinthMat: Material = STONY.has(wall) ? wall : style === 'urartian' && wall === 'tuff' ? 'tuff' : 'stone';
  const pb = Math.min(d0.plinth ?? R.plinth, H * 0.3);
  const floors = d0.floors ?? (style === 'urartian' ? 0 : Math.max(1, Math.round((H - pb) / R.storey)));
  const long = Math.max(w, d), bays = Math.max(1, d0.bays ?? Math.round(long / R.bay));
  const crenels = !!d0.crenels;
  const square = Math.abs(w - d) < 0.15 * long && H > 1.4 * long;
  const roof: Roof = d0.roof ?? (crenels && (style === 'rus-wood' || style === 'rus-stone') && square ? 'tent' : R.roof);
  const roofMat = d0.roofMaterial ?? R.roofMaterial;
  const cornice = R.courses;
  const band = cornice ? 0.45 : 0.15;                                // the cornice's zone at the top of the wall
  const fh = floors > 0 ? (H - pb - band) / floors : 0;
  const order = part.order ?? R.order;

  /* the plinth: tiers, the widest below */
  for (let k = 0; k < R.steps; k++) {
    const e = (style === 'urartian' ? 0.35 : 0.12) * (R.steps - k);
    kit.box(B, 0, 0, 0, W + 2 * e, pb * (k + 1) / R.steps, D + 2 * e, plinthMat, { wash: false });
  }

  /* the door when there is a porch: on the +z face, at the porch's floor */
  const porchFloor = !d0.porch ? pb : wood ? Math.max(pb, 0.9) : style === 'rus-stone' ? Math.max(pb, 0.6) : pb;
  const doorW = wood ? 1.0 : style === 'classical' || style === 'manor' || style === 'baroque' ? 1.8 : 1.4;
  const doorH = wood ? 1.9 : Math.min(3.6, Math.max(2.2, (fh || 3.4) * 0.78));
  /** the windows of face i (length L): [centre along the face, width, sill, height, storey] */
  const windowsOf = (L: number, i: number): [number, number, number, number, number][] => {
    const n = L === long ? bays : Math.max(L > 3.5 ? 1 : 0, Math.round((bays * L) / long));
    const s = n ? L / n : L, out: [number, number, number, number, number][] = [];
    if (n && floors) for (let j = 0; j < floors; j++) for (let b = 0; b < n; b++) {
      const cx = -L / 2 + s * (b + 0.5);
      const shop = style === 'tenement' && j === 0;
      if (style === 'roman' && j === 0) { out.push([cx, s * 0.68, pb, Math.min(3.1, fh * 0.8), j]); continue; }   // a shop's wide opening, from the threshold
      const ww = Math.min(R.win[0] * s * (shop ? 1.3 : 1), style === 'classical' ? 1.6 : 1.4);
      const wh = R.win[1] * fh * (shop ? 1.15 : 1);
      if (d0.porch && i === 0 && j === 0 && Math.abs(cx) < doorW / 2 + ww / 2 + 0.3) continue;
      out.push([cx, ww, pb + j * fh + (fh - wh) * 0.42, wh, j]);
    }
    return out;
  };

  /* a log house: courses of logs on each wall, the ends standing out past the corners, the cross walls half a log higher. B-55: a
     house one walks into (`open`) has its courses broken at the windows, so the panes look out of the room and not on to the logs
     (a course is broken where its middle falls within the window's height) */
  if (wood) {
    const run = H - pb, dl = run / LOG > 40 ? run / 40 : LOG, n = Math.floor(run / dl);
    const logMat: Material = wall === 'timber' || wall === 'oak' ? wall : 'log';
    faces(B, w, d, (F, L, i) => {
      const lift = i % 2 ? dl / 2 : 0, end = (L + 0.7) / 2;
      const holes = d0.open ? windowsOf(L, i) : [];
      for (let c = 0; c < n - (lift ? 1 : 0); c++) {
        const y = pb + lift + (c + 0.5) * dl;
        const cuts = holes.filter(([, , sill, wh]) => y > sill && y < sill + wh).map(([cx, ww]): [number, number] => [cx - ww / 2, cx + ww / 2]).sort((a, b) => a[0] - b[0]);
        let from = -end;
        for (const [a, b] of [...cuts, [end, end] as [number, number]]) {
          if (a - from > 0.02) kit.log(F, (from + a) / 2, y, 0, dl * 0.98, a - from, logMat, 'x', { seg: 8, vOff: -(part.at[1] + pb + lift) });
          from = Math.max(from, b);
        }
      }
    });
  }

  /* string courses between the storeys; the cornice: a frieze band and two stepped boxes */
  if (cornice) {
    for (let j = 1; j < floors; j++) kit.box(B, 0, pb + j * fh - 0.08, 0, W + 0.16, 0.16, D + 0.16, trim, { wash: tw });
    if (R.pilasters) kit.box(B, 0, H - 0.75, 0, W + 0.08, 0.45, D + 0.08, trim, { wash: tw });
    kit.box(B, 0, H - 0.3, 0, W + 0.26, 0.3, D + 0.26, trim, { wash: tw });
    kit.box(B, 0, H - 0.12, 0, W + 0.52, 0.18, D + 0.52, trim, { wash: tw });
  } else if (wood) kit.box(B, 0, H - 0.3, 0, W + 0.12, 0.3, D + 0.12, 'board', { wash: false });


  /* the windows, the pilasters and the merlons on each face */
  faces(B, w, d, (F0, L, i) => {
    const F = F0.sub(0, 0, skin);
    const n = L === long ? bays : Math.max(L > 3.5 ? 1 : 0, Math.round((bays * L) / long));
    const s = n ? L / n : L;
    for (const [cx, ww, sill, wh, j] of windowsOf(L, i)) {
      const head = R.head === 'pediment' && style === 'classical' ? (j === 1 || floors === 1 ? 'pediment' : 'hood')
        : R.head === 'pediment' && style === 'tenement' ? (j === 1 ? 'pediment' : j === 0 ? 'none' : 'hood')
        : R.head === 'pediment' && style === 'baroque' && j === floors - 1 && floors > 1 ? 'hood' : R.head;
      if (style === 'roman') taberna(kit, F, cx, sill, ww, wh, j);
      else pane(kit, F, cx, sill, ww, wh, style, trim, tw, head);
    }
    if (R.pilasters && n) {
      const pw = Math.min(0.62, 0.16 * s), top = H - (R.pilasters ? 0.75 : 0.3);
      for (let k = 0; k <= n; k++) {
        if (R.pilasters === 2 && k % 2 && k !== n) continue;
        const x = clamp(-L / 2 + k * s, -L / 2 + pw / 2, L / 2 - pw / 2);
        kit.box(F, x, pb, 0, pw, top - pb, 0.24, trim, { wash: tw });
        kit.box(F, x, pb, 0, pw + 0.12, 0.24, 0.36, trim, { wash: tw });
        kit.box(F, x, top - 0.22, 0, pw + 0.16, 0.22, 0.38, trim, { wash: tw });
      }
    }
    if (crenels && !wood) merlons(kit, F, L, H, style, wall, Math.min(0.7, 0.3 * Math.min(w, d)));
    if (crenels && style === 'urartian' && L >= 12) towers(kit, F, L, H, wall, i);
    if (style === 'rus-stone' && n && roof !== 'none' && roof !== 'flat' && !crenels)
      for (let b = 0; b < n; b++) kit.lunette(F, -L / 2 + s * (b + 0.5), H + 0.06, R.overhang + 0.1, s * 0.8, 0.14, trim, { wash: tw });
  });

  /* the top: a covered gallery on a log wall; the roof over it */
  let top = H + (cornice ? 0.06 : 0), RW = W, RD = D;
  if (crenels && wood) {
    const gW = W + 0.8, gD = D + 0.8;
    kit.box(B, 0, H, 0, gW, 1.1, gD, 'board', { wash: false });
    faces(B, gW - 0.2, gD - 0.2, (F, L) => {
      const k = Math.max(2, Math.round(L / 2.2));
      for (let p = 0; p < k; p++) kit.put(F, 'cylinder', -L / 2 + (p * L) / (k - 1), H + 1.1, 0, 0.2, 1.5, 0.2, 'timber', { seg: 8, wash: false });
    });
    top = H + 2.6; RW = gW; RD = gD;
  } else if (crenels && roof !== 'none' && roof !== 'flat') top = H + (style === 'urartian' ? 1.1 : 1.4);
  roofOf(kit, B, roof, roofMat, top, RW, RD, R, style, wall, trim, tw, crenels);

  /* the porch on the +z face */
  if (d0.porch) porch(kit, B.sub(0, 0, d / 2 + skin), part, style, order, trim, tw, plinthMat, pb, porchFloor, H, roofMat, doorW, doorH);
}

/** H-18: a stone church of old Rus, before the 14th century: flat pilasters (лопатки) divide the wall, each bay ends in a rounded gable (закомара) and the
 *  sheet roof lies straight on these vaults; narrow arched slits high in the wall, no surrounds, no panes in frames; a deep stepped portal in the west
 *  front (+z) in place of a porch. `bays` — of the long side; the short one has three. */
function earlyChurch(part: FabricPart, kit: Kit, B: Frame): void {
  const d0 = part.dress!, [w, H, d] = part.size, wall = part.material, long = Math.max(w, d);
  kit.box(B, 0, 0, 0, w + 0.4, 0.35, d + 0.4, wall);
  faces(B, w, d, (F, L, i) => {
    const deep = i % 2 ? w : d, n = L === long ? d0.bays ?? 4 : 3, s = L / n, pw = Math.min(0.9, 0.2 * s);
    for (let k = 0; k <= n; k++) kit.box(F, clamp(-L / 2 + k * s, -L / 2 + pw / 2 - 0.12, L / 2 - pw / 2 + 0.12), 0, 0, pw, H + 0.05, 0.5, wall);
    for (let b = 0; b < n; b++) {
      const cx = -L / 2 + s * (b + 0.5);
      /* the vault through the church and its gable: a stepped archivolt, the wall of the lunette sunk between, the roof's sheets set back from its edge */
      if (i < 2) kit.lunette(F, cx, H, -deep / 2, s, deep + 0.5, wall, { seg: 20 });
      if (i < 2) kit.lunette(F, cx, H + 0.02, -deep / 2, s + 0.22, deep - 0.1, d0.roofMaterial ?? 'roof', { seg: 20, wash: false });
      kit.lunette(F, cx, H, 0.29, s * 0.78, 0.04, wall, { seg: 18 });
      /* the slits: one high in every bay, one lower in the bays beside the door and on the long walls */
      const slit = (y: number, ww: number, wh: number): void => {
        kit.box(F, cx, y - 0.12, 0.02, ww + 0.5, wh + 0.12, 0.1, wall); kit.lunette(F, cx, y + wh, 0.02, ww + 0.5, 0.1, wall, { seg: 14 });
        kit.box(F, cx, y, 0.05, ww, wh, 0.1, 'iron', { tint: 0x14120f, wash: false }); kit.lunette(F, cx, y + wh, 0.05, ww, 0.1, 'iron', { seg: 12, tint: 0x14120f, wash: false });
      };
      slit(H * 0.64, 0.42, Math.min(2.2, H * 0.17));
      const mid = n % 2 ? b === (n - 1) / 2 : false;
      if (!(i === 0 && mid) && H > 8) slit(H * 0.3, 0.38, Math.min(1.8, H * 0.14));
      /* the portal: three steps inward, the leaf of oak on iron straps, a plain lunette over it */
      if (i === 0 && mid) {
        const dh = Math.min(3, H * 0.24), dw = dh * 0.56;
        for (let k = 2; k >= 0; k--) { const e = dw + 0.35 + k * 0.42; kit.box(F, cx, 0, 0, e, dh, 0.62 - k * 0.13, wall); kit.lunette(F, cx, dh, 0, e, 0.62 - k * 0.13, wall, { seg: 18 }); }
        kit.box(F, cx, 0.3, 0.3, dw, dh - 0.3, 0.05, 'oak', { wash: false }); for (const y of [0.32, 0.62]) kit.box(F, cx, 0.3 + (dh - 0.3) * y, 0.335, dw * 0.94, 0.07, 0.02, 'iron', { wash: false });
        kit.box(F, cx, 0, 0.75, dw + 1.6, 0.16, 1.5, 'stone', { wash: false }); kit.box(F, cx, 0.16, 0.45, dw + 0.9, 0.14, 0.9, 'stone', { wash: false });
      }
    }
  });
}

/** The four faces of a w × d box: front (+z), right (+x), back (−z), left (−x); each frame's z points out of its face. */
function faces(B: Frame, w: number, d: number, f: (F: Frame, L: number, i: number) => void) {
  f(B.sub(0, 0, d / 2, 0), w, 0);
  f(B.sub(w / 2, 0, 0, 90), d, 1);
  f(B.sub(0, 0, -d / 2, 180), w, 2);
  f(B.sub(-w / 2, 0, 0, 270), d, 3);
}

/** A-30: a Roman shop's front in face frame F (j 0) or a window of the rooms over the shops (j > 0). The shop: a dark opening with its
 *  travertine jambs, lintel and threshold, the wooden boards that close it at night standing in the threshold's groove at one side, a
 *  counter of masonry across part of it. A window above: a small dark opening, no glass and no frame of bars, a wooden shutter open
 *  beside it. Ours, after the common form of tabernae; the rhythm along the Via Sacra is in the scene's notes. */
function taberna(kit: Kit, F: Frame, cx: number, sill: number, ww: number, wh: number, j: number) {
  const DARK = { wash: false, tint: 0x1e1814 }, WOOD = { wash: false, tint: 0x5a4430 }, STONE = { wash: false };
  if (j > 0) {
    kit.box(F, cx, sill, 0.02, ww, wh, 0.04, 'board', DARK);
    kit.box(F, cx, sill - 0.08, 0.05, ww + 0.16, 0.08, 0.1, 'travertine', STONE);
    kit.box(F, cx + ww / 2 + ww * 0.28 + 0.04, sill, 0.04, ww * 0.55, wh, 0.04, 'board', WOOD);
    return;
  }
  kit.box(F, cx, sill + 0.03, 0.02, ww, wh - 0.03, 0.04, 'board', DARK);                         // the shop's dark depth
  kit.box(F, cx - ww / 2 - 0.15, sill, 0.08, 0.3, wh, 0.16, 'travertine', STONE);                 // the jambs
  kit.box(F, cx + ww / 2 + 0.15, sill, 0.08, 0.3, wh, 0.16, 'travertine', STONE);
  kit.box(F, cx, sill + wh, 0.1, ww + 0.7, 0.36, 0.2, 'travertine', STONE);                       // the lintel
  kit.box(F, cx, sill - 0.02, 0.2, ww + 0.6, 0.05, 0.4, 'travertine', STONE);                     // the threshold with its groove
  kit.box(F, cx, sill + 0.025, 0.22, ww, 0.012, 0.03, 'board', DARK);
  /* the boards that shut it, stacked in the groove at one side by day; the counter across the other part */
  const k = 4, bw = 0.24;
  for (let b = 0; b < k; b++) kit.box(F, cx - ww / 2 + 0.14 + b * (bw + 0.012), sill + 0.03, 0.08 + 0.025 * b, bw, wh - 0.1, 0.04, 'board', { wash: false, tint: b % 2 ? 0x5a4430 : 0x644c36 });
  kit.box(F, cx + ww * 0.12, sill, 0.35, ww * 0.62, 0.95, 0.5, 'stone', { wash: false, tint: 0xb8a88a });
  kit.box(F, cx + ww * 0.12, sill + 0.95, 0.36, ww * 0.66, 0.06, 0.56, 'marble', STONE);
}

/** A window in face frame F: the pane a little behind its surround, the sill, the head by style, the glazing bars. */
function pane(kit: Kit, F: Frame, cx: number, sill: number, ww: number, wh: number, style: Style, trim: Material, tw: boolean,
  head: Rule['head']) {
  const lit = hash(...F.to(cx, sill, 0)) > 0.62;
  const glow = style === 'urartian' ? 0 : lit ? LIT_GLOW : PANE_GLOW;
  kit.box(F, cx, sill, 0.02, ww, wh, 0.04, 'glass', { glow, wash: false });
  if (style === 'urartian') {
    /* a deep slit: a stone lintel over it, no surround */
    kit.box(F, cx, sill + wh, 0.06, ww + 0.4, 0.22, 0.12, trim, { wash: tw });
    return;
  }
  const fw = style === 'rus-wood' ? 0.16 : 0.14, dp = style === 'rus-wood' ? 0.06 : 0.1, o = { wash: tw };
  const Wf = ww + 2 * fw;
  kit.box(F, cx - ww / 2 - fw / 2, sill, dp / 2, fw, wh, dp, trim, o);
  kit.box(F, cx + ww / 2 + fw / 2, sill, dp / 2, fw, wh, dp, trim, o);
  kit.box(F, cx, sill - 0.1, (dp + 0.06) / 2, Wf + 0.12, 0.1, dp + 0.06, trim, o);
  /* the glazing bars: a cross in the pane */
  const bar: Material = style === 'rus-wood' ? 'board' : trim === 'plaster' || trim === 'limestone' ? trim : 'timber';
  kit.box(F, cx, sill, 0.055, 0.05, wh, 0.03, bar, { wash: false });
  kit.box(F, cx, sill + wh * 0.64, 0.055, ww, 0.05, 0.03, bar, { wash: false });
  const lintel = sill + wh;
  if (head === 'arch') {
    /* a semicircular head: a lunette of glass in a ring of the trim, and for the Russian stone style a keel over it (кокошник) */
    kit.lunette(F, cx, lintel, 0.015, Wf + (style === 'rus-stone' ? 0.24 : 0), 0.03, trim, o);
    kit.lunette(F, cx, lintel, 0.04, ww, 0.02, 'glass', { glow: PANE_GLOW, wash: false });
    if (style === 'rus-stone') kit.put(F, 'pyramid', cx, lintel + Wf / 2 + 0.06, 0.015, 0.3, 0.34, 0.03, trim, o);
    return;
  }
  kit.box(F, cx, lintel, dp / 2, Wf, fw, dp, trim, o);
  if (head === 'platband') {
    /* a carved platband (наличник): an apron below, a wide board above and a little gable crowning it */
    kit.box(F, cx, sill - 0.38, 0.03, Wf + 0.06, 0.28, 0.05, trim, o);
    kit.box(F, cx, lintel + fw, 0.04, Wf + 0.16, 0.26, 0.07, trim, o);
    kit.put(F, 'gable', cx, lintel + fw + 0.26, 0.045, Wf + 0.26, 0.32, 0.08, trim, o);
  } else if (head === 'pediment') {
    kit.box(F, cx, lintel + fw, 0.11, Wf + 0.3, 0.1, 0.22, trim, o);
    kit.put(F, 'gable', cx, lintel + fw + 0.1, 0.1, Wf + 0.3, Math.min(0.5, 0.2 * (Wf + 0.3)), 0.2, trim, o);
    if (style === 'baroque') kit.box(F, cx, lintel - 0.06, dp / 2 + 0.02, 0.22, 0.3, dp + 0.04, trim, o);
  } else if (head === 'hood') {
    kit.box(F, cx, lintel + fw, 0.11, Wf + 0.24, 0.14, 0.22, trim, o);
    kit.box(F, cx, lintel + fw + 0.14, 0.13, Wf + 0.32, 0.06, 0.26, trim, o);
  }
}

/** Merlons along the top of a face: stepped for the Urartian walls, swallow-tailed for the Russian stone, plain else. */
function merlons(kit: Kit, F: Frame, L: number, H: number, style: Style, wall: Material, t: number) {
  const m = style === 'urartian' ? 1.7 : 1.3, k = Math.max(1, Math.floor(L / m)), mw = 0.55 * (L / k);
  const mh = style === 'urartian' ? 1.1 : style === 'rus-stone' ? 1.4 : 1;
  for (let i = 0; i < k; i++) {
    const x = -L / 2 + (i + 0.5) * (L / k);
    if (style === 'urartian') {
      kit.box(F, x, H, -t / 2, mw, 0.45 * mh, t, wall);
      kit.box(F, x, H + 0.45 * mh, -t / 2, mw * 0.66, 0.3 * mh, t, wall);
      kit.box(F, x, H + 0.75 * mh, -t / 2, mw * 0.33, 0.25 * mh, t, wall);
    } else if (style === 'rus-stone') {
      kit.box(F, x, H, -t / 2, mw, 0.72 * mh, t, wall);
      kit.box(F, x - mw * 0.32, H + 0.72 * mh, -t / 2, mw * 0.36, 0.28 * mh, t, wall);
      kit.box(F, x + mw * 0.32, H + 0.72 * mh, -t / 2, mw * 0.36, 0.28 * mh, t, wall);
    } else kit.box(F, x, H, -t / 2, mw, mh, t, wall);
  }
}

/** The rhythm of buttress towers on an Urartian wall: every ten metres or so, and a larger tower at the corners. */
function towers(kit: Kit, F: Frame, L: number, H: number, wall: Material, face: number) {
  const n = Math.max(2, Math.round(L / 10)), tw = 3.2, tp = 1.5, th = H + 1.0;
  const one = (x: number, wd: number, dp: number) => {
    kit.box(F, x, 0, dp / 2 - 0.05, wd, th, dp, wall);
    for (const dx of [-wd / 3, 0, wd / 3]) {
      kit.box(F, x + dx, th, dp - 0.4, wd * 0.2, 0.5, 0.5, wall);
      kit.box(F, x + dx, th + 0.5, dp - 0.4, wd * 0.12, 0.35, 0.5, wall);
    }
  };
  for (let k = 1; k < n; k++) one(-L / 2 + (k * L) / n, tw, tp);
  if (face % 2 === 0) { one(-L / 2, tw * 1.3, tp * 1.6); one(L / 2, tw * 1.3, tp * 1.6); }
}

/** The roof over a W × D footprint from height y: its ridge along the longer side (a Hanseatic gable faces the street, +z). */
function roofOf(kit: Kit, B: Frame, roof: Roof, mat: Material, y: number, W: number, D: number, R: Rule, style: Style, wall: Material,
  trim: Material, tw: boolean, crenels: boolean) {
  if (roof === 'none') return;
  const ov = R.overhang;
  if (roof === 'flat') {
    kit.box(B, 0, y - 0.06, 0, W - 0.06, 0.12, D - 0.06, mat, { wash: false });
    if (!crenels) faces(B, W, D, (F, L) => {
      kit.box(F, 0, y - 0.06, -0.15, L, 0.8, 0.3, wall);
      kit.box(F, 0, y + 0.74, -0.15, L + 0.1, 0.08, 0.42, trim, { wash: tw });
    });
    return;
  }
  if (roof === 'tent') {
    const h = (style === 'rus-wood' || style === 'rus-stone' ? 1.1 : 0.6) * Math.max(W, D);
    kit.put(B, 'pyramid', 0, y, 0, W + 2 * ov, h, D + 2 * ov, mat, { wash: false });
    kit.put(B, 'cone', 0, y + h - 0.2, 0, 0.22, 1.2, 0.22, mat, { seg: 8, wash: false });
    return;
  }
  /* in the roof's frame the ridge runs along z */
  const across = style !== 'hanseatic' && W > D;
  const Rf = B.sub(0, y, 0, across ? 90 : 0), S = across ? D : W, Lr = across ? W : D;
  const h = R.pitch * S;
  if (roof === 'hip') {
    kit.put(Rf, 'gable', 0, 0, 0, S + 2 * ov, h, Lr + 2 * ov, mat, { hip: true, wash: false });
    if (Lr - S > 0.3) kit.box(Rf, 0, h - 0.08, 0, 0.2, 0.14, Lr - S, mat, { wash: false });
    return;
  }
  const ovE = style === 'hanseatic' ? 0.05 : style === 'classical' ? 0.35 : ov * 0.6;
  const SW = S + 2 * ov, LL = Lr + 2 * ovE;
  kit.put(Rf, 'gable', 0, 0, 0, SW, h, LL, mat, { wash: false });
  if (style === 'hanseatic') {
    /* stepped gables at the two ends, standing above the slopes */
    for (const z of [-1, 1]) for (let k = 0; k < 5; k++) {
      kit.box(Rf, 0, (k * h) / 5, z * (Lr / 2 - 0.2), S * (1 - k / 5) + 0.1, h / 5 + 0.35, 0.4, wall);
    }
  } else {
    /* the gable's end: a tympanum a little inside the slopes and a little proud of the roof's end (a pediment, a boarded gable) */
    const gm: Material = style === 'rus-wood' ? 'board' : style === 'classical' ? trim : wall;
    const sw = SW - 0.36, gw = gm === wall ? true : gm === trim ? tw : false;
    kit.put(Rf, 'gable', 0, 0, 0, sw, (h * sw) / SW, LL + 0.06, gm, { wash: gw });
    if (style === 'rus-wood') for (const z of [-1, 1]) kit.box(Rf, 0, h * 0.28, z * (LL / 2 + 0.04), 0.5, 0.45, 0.04, 'glass', { glow: PANE_GLOW, wash: false });
  }
  /* the ridge: a log (охлупень) on a wooden house, a beam of the roof's own on the others */
  if (style === 'rus-wood') kit.log(Rf, 0, h - 0.06, 0, 0.32, LL + 0.4, 'log', 'z', { seg: 8, wash: false });
  else kit.box(Rf, 0, h - 0.08, 0, 0.22, 0.14, LL + 0.02, mat, { wash: false });
}

/** The porch on the +z face (frame P, z out of the face): a classical portico, a Russian крыльцо, or a stair and a hood. */
function porch(kit: Kit, P: Frame, part: FabricPart, style: Style, order: Order, trim: Material, tw: boolean, plinthMat: Material,
  pb: number, floor: number, H: number, roofMat: Material, doorW: number, doorH: number) {
  const o = { wash: tw };
  /* the door */
  kit.box(P, 0, floor, 0.03, doorW, doorH, 0.06, 'oak', { wash: false });
  kit.box(P, -doorW / 2 - 0.09, floor, 0.05, 0.18, doorH + 0.18, 0.1, trim, o);
  kit.box(P, doorW / 2 + 0.09, floor, 0.05, 0.18, doorH + 0.18, 0.1, trim, o);
  kit.box(P, 0, floor + doorH + 0.18, 0.09, doorW + 0.56, 0.2, 0.18, trim, o);
  if (style === 'classical' || style === 'manor' || style === 'baroque') {
    const Wp = clamp(0.5 * part.size[0], 4.5, 16), cd = clamp(Wp / 8.5, 0.45, 1.6), zone = H - 0.3 - pb;
    const ent = 0.18 * zone, hc = zone - ent, Dp = Math.max(2.4, 2.8 * cd);
    kit.box(P, 0, 0, Dp / 2, Wp + 0.4, pb, Dp, plinthMat, { wash: false });
    if (pb >= 0.15) {
      const n = Math.max(2, Math.round(pb / 0.16)), run = n * 0.34;
      kit.put(P, 'stair', 0, 0, Dp + run / 2, Wp * 0.7, pb, run, plinthMat, { count: n, wash: false });
    }
    for (let k = 0; k < 4; k++) {
      const x = -Wp / 2 + cd * 0.8 + (k * (Wp - 1.6 * cd)) / 3;
      kit.put(P, 'column', x, pb, Dp - cd * 0.85, cd, hc, cd, trim, { order, ...o });
    }
    kit.box(P, 0, pb + hc, (Dp + 0.15) / 2, Wp + 0.3, ent, Dp + 0.15, trim, o);
    const pw = Wp + 0.6, ph = 0.22 * Wp, Dr = Dp + 0.2;
    kit.put(P, 'gable', 0, pb + hc + ent, Dr / 2 - 0.05, pw, ph, Dr, roofMat, { wash: false });
    kit.put(P, 'gable', 0, pb + hc + ent, Dr / 2 - 0.035, pw - 0.36, (ph * (pw - 0.36)) / pw, Dr + 0.03, trim, o);
    return;
  }
  if (style === 'rus-wood' || style === 'rus-stone') {
    const wood = style === 'rus-wood', m: Material = wood ? 'board' : plinthMat, post: Material = wood ? 'timber' : trim;
    kit.box(P, 0, 0, 1.1, 2.6, floor, 2.2, m, { wash: false });
    const n = Math.max(2, Math.round(floor / 0.18)), run = n * 0.3;
    kit.put(P, 'stair', 0, 0, 2.2 + run / 2, 1.5, floor, run, m, { count: n, wash: false });
    const ph = 2.5;
    for (const x of [-1.15, 1.15]) for (const z of [0.25, 2.0])
      kit.put(P, 'column', x, floor, z, wood ? 0.22 : 0.4, ph, wood ? 0.22 : 0.4, post, { order: 'post', wash: !wood && tw });
    kit.put(P, 'gable', 0, floor + ph, 1.15, 3.0, 1.3, 2.7, roofMat, { wash: false });
    kit.put(P, 'gable', 0, floor + ph, 1.165, 2.64, (1.3 * 2.64) / 3.0, 2.73, wood ? 'board' : trim, { wash: !wood && tw });
    return;
  }
  /* a stair to the door and a hood over it */
  if (pb >= 0.15) {
    const n = Math.max(2, Math.round(pb / 0.16)), run = n * 0.32;
    kit.put(P, 'stair', 0, 0, run / 2 + 0.1, doorW + 1, pb, run, plinthMat, { count: n, wash: false });
  }
  if (style !== 'urartian') kit.box(P, 0, floor + doorH + 0.38, 0.35, doorW + 0.9, 0.14, 0.7, style === 'tenement' ? 'iron' : trim, { wash: style !== 'tenement' && tw });
}

/* ———— columns, colonnades, arcades, stairs, palisades ———— */

/** the shaft's radius along its height, bottom to top, by order: entasis, a Russian post's swelling (кувшин) */
const SHAFT: Record<Order, { r: number[]; h: number[] }> = {
  tuscan: { r: [1, 0.99, 0.94, 0.8], h: [1 / 3, 1 / 3, 1 / 3] },
  doric: { r: [1, 0.96, 0.89, 0.76], h: [1 / 3, 1 / 3, 1 / 3] },
  ionic: { r: [1, 0.99, 0.95, 0.85], h: [1 / 3, 1 / 3, 1 / 3] },
  corinthian: { r: [1, 0.99, 0.95, 0.86], h: [1 / 3, 1 / 3, 1 / 3] },
  urartian: { r: [1, 1, 0.97, 0.94], h: [0.5, 0.25, 0.25] },
  post: { r: [0.9, 1.12, 0.88, 0.84], h: [0.28, 0.24, 0.48] },
};

function column(part: FabricPart, kit: Kit): void {
  const [D, H] = part.size, m = part.material;
  const order: Order = part.order ?? (WOODY.has(m) ? 'post' : 'tuscan');
  const C = new Frame(part.at, part.turn ?? 0);
  const baseMat: Material = (order === 'urartian' || order === 'post') && WOODY.has(m) ? 'stone' : m;
  const bw = baseMat === m;
  const seg = D < 0.6 ? 8 : D < 1.2 ? 10 : 12;
  const cyl = (y: number, dia: number, h: number, taper = 1, mat: Material = m, wash = true, open = false) =>
    kit.put(C, 'cylinder', 0, y, 0, dia, h, dia, mat, { seg, ...(taper !== 1 ? { taper } : {}), ...(open ? { open } : {}), wash });
  /* the base */
  let y = 0;
  if (order === 'tuscan') { kit.box(C, 0, 0, 0, 1.3 * D, 0.2 * D, 1.3 * D, m); cyl(0.2 * D, 1.2 * D, 0.18 * D, 0.9); y = 0.38 * D; }
  else if (order === 'ionic' || order === 'corinthian') {
    kit.box(C, 0, 0, 0, 1.35 * D, 0.14 * D, 1.35 * D, m);
    cyl(0.14 * D, 1.25 * D, 0.12 * D, 0.94); cyl(0.26 * D, 1.04 * D, 0.1 * D, 1.06); cyl(0.36 * D, 1.13 * D, 0.1 * D, 0.92);
    y = 0.46 * D;
  } else if (order === 'urartian') { cyl(0, 1.6 * D, 0.3 * D, 0.82, baseMat, bw); cyl(0.3 * D, 1.15 * D, 0.1 * D, 1, baseMat, bw); y = 0.4 * D; }
  else if (order === 'post') { kit.box(C, 0, 0, 0, 1.25 * D, 0.25 * D, 1.25 * D, baseMat, { wash: bw }); y = 0.25 * D; }
  /* the capital's height */
  const cap = { tuscan: 0.46, doric: 0.42, ionic: 0.5, corinthian: 1.05, urartian: 0.34, post: 0.32 }[order] * D;
  const shaft = Math.max(0.1, H - y - cap), prof = SHAFT[order];
  for (let k = 0; k < prof.h.length; k++) {
    const h = shaft * prof.h[k]!, rb = prof.r[k]!, rt = prof.r[k + 1]!;
    cyl(y, D * rb, h, rt / rb, m, true, k > 0);
    y += h;
  }
  /* the capital */
  const top = prof.r[prof.r.length - 1]! * D;
  if (order === 'tuscan') {
    cyl(y, top * 1.08, 0.06 * D); cyl(y + 0.06 * D, top * 1.02, 0.2 * D, 1.4); kit.box(C, 0, y + 0.26 * D, 0, 1.3 * D, 0.2 * D, 1.3 * D, m);
  } else if (order === 'doric') {
    cyl(y, top, 0.25 * D, 1.55); kit.box(C, 0, y + 0.25 * D, 0, 1.25 * D, 0.17 * D, 1.25 * D, m);
  } else if (order === 'ionic') {
    cyl(y, top * 1.1, 0.14 * D);
    kit.box(C, 0, y + 0.14 * D, 0, 1.3 * D, 0.26 * D, 0.78 * D, m);
    for (const x of [-0.62 * D, 0.62 * D]) kit.log(C, x, y + 0.3 * D, 0, 0.42 * D, 0.84 * D, m, 'z', { seg });
    kit.box(C, 0, y + 0.4 * D, 0, 1.2 * D, 0.1 * D, 1.2 * D, m);
  } else if (order === 'corinthian') {
    cyl(y, top, 0.86 * D, 1.4);
    cyl(y, 1.08 * D, 0.3 * D, 1.05); cyl(y + 0.3 * D, 1.18 * D, 0.28 * D, 1.08);
    kit.box(C, 0, y + 0.86 * D, 0, 1.45 * D, 0.17 * D, 1.45 * D, m);
  } else if (order === 'urartian') {
    cyl(y, 1.05 * D, 0.12 * D); kit.box(C, 0, y + 0.12 * D, 0, 1.7 * D, 0.22 * D, 0.95 * D, m);
  } else {
    kit.box(C, 0, y, 0, 1.3 * D, 0.14 * D, 1.3 * D, m); kit.box(C, 0, y + 0.14 * D, 0, 2.0 * D, 0.18 * D, 0.7 * D, m);
  }
}

/** A colonnade: a stylobate of three steps, `count` columns along x, an architrave, a frieze (triglyphs on the Doric) and a cornice. */
function colonnade(part: FabricPart, kit: Kit): void {
  const [L, H, D] = part.size, m = part.material, order = part.order ?? 'doric';
  const n = Math.max(2, part.count ?? Math.round((L - D) / (3 * D)) + 1);
  const C = new Frame(part.at, part.turn ?? 0);
  const sh = clamp(0.2 * D, 0.12, 0.35), hs = 3 * sh, he = 0.22 * (H - hs), hc = H - hs - he, Ds = 2.2 * D;
  for (let k = 0; k < 3; k++) {
    const e = (2 - k) * Math.max(0.25, 0.3 * D);
    kit.box(C, 0, 0, 0, L + 2 * e, sh * (k + 1), Ds + 2 * e, m);
  }
  const xs: number[] = [];
  for (let i = 0; i < n; i++) xs.push(-L / 2 + D * 0.75 + (i * (L - 1.5 * D)) / (n - 1));
  for (const x of xs) kit.put(C, 'column', x, hs, 0, D, hc, D, m, { order });
  const y = hs + hc;
  kit.box(C, 0, y, 0, L, 0.38 * he, 1.2 * D, m);
  kit.box(C, 0, y + 0.38 * he, 0, L, 0.32 * he, 1.12 * D, m);
  if (order === 'doric') for (let i = 0; i < n; i++) for (const mid of i < n - 1 ? [0, 0.5] : [0]) {
    const x = i < n - 1 ? xs[i]! + mid * (xs[i + 1]! - xs[i]!) : xs[i]!;
    kit.box(C, x, y + 0.39 * he, 0, 0.5 * D, 0.3 * he, 1.12 * D + 0.08, m);
  }
  kit.box(C, 0, y + 0.7 * he, 0, L + 0.3 * D, 0.16 * he, 1.45 * D, m);
  kit.box(C, 0, y + 0.86 * he, 0, L + 0.6 * D, 0.14 * he, 1.7 * D, m);
}

/** An arcade: `count` arches on piers, imposts at the springing, voussoirs round each arch, the spandrels walled in, a band on top;
 *  with an `order`, engaged columns before the piers on the +z face (the theatre motif). */
function arcade(part: FabricPart, kit: Kit): void {
  const [L, H, T] = part.size, m = part.material;
  const n = Math.max(1, part.count ?? Math.round(L / Math.max(1, H * 0.6)));
  const C = new Frame(part.at, part.turn ?? 0);
  const p = clamp((0.25 * L) / n, 0.4, 3), sp = (L - p) / n, o = sp - p, r = o / 2;
  const t = Math.max(0.15 * r, 0.25), ha = clamp(0.12 * H, 0.3, 1.2);
  const hi = Math.max(0.25 * H, H - r - t - ha), crown = hi + r + t, top = Math.max(H, crown + ha);
  for (let i = 0; i <= n; i++) {
    const px = -L / 2 + p / 2 + i * sp;
    kit.box(C, px, 0, 0, p, hi, T, m);
    kit.box(C, px, hi - 0.2, 0, p + 0.16, 0.2, T + 0.16, m);
    kit.box(C, px, hi, 0, p, crown - hi, T, m);
    if (part.order) {
      const cd = Math.min(0.7 * p, 0.9);
      kit.put(C, 'column', px, 0, T / 2, cd, top - ha, cd, m, { order: part.order });
    }
  }
  const k = 9, rm = r + t / 2;
  for (let i = 0; i < n; i++) {
    const cx = -L / 2 + p / 2 + (i + 0.5) * sp;
    for (let j = 0; j < k; j++) {
      const a = (Math.PI * (j + 0.5)) / k, len = ((Math.PI * rm) / k) * 1.06;
      kit.put(C, 'box', cx + rm * Math.cos(a), hi + rm * Math.sin(a) - t / 2, 0, len, t, T + 0.06, m, { roll: r4(a / RAD - 90) });
    }
    /* the spandrels in strips, each clear of the opening below it */
    const strips = 5;
    for (let j = 1; j < strips; j++) {
      const y0 = hi + (j * (r + t)) / strips, y1 = hi + ((j + 1) * (r + t)) / strips;
      const half = Math.sqrt(Math.max(0, r * r - (y0 - hi) * (y0 - hi))), wd = o / 2 - half;
      if (wd > 0.02) for (const sgn of [-1, 1]) kit.box(C, cx + sgn * (half + wd / 2), y0, 0, wd, y1 - y0, T, m);
    }
  }
  kit.box(C, 0, crown, 0, L, top - crown, T + 0.1, m);
  kit.box(C, 0, top - 0.12, 0, L + 0.2, 0.12, T + 0.3, m);
}

/** A stair: `count` steps across x, rising towards −z (its foot at +z, its head at −z). */
function stair(part: FabricPart, kit: Kit): void {
  const [W, rise, run] = part.size, n = Math.max(1, part.count ?? Math.max(2, Math.round(rise / 0.17)));
  const C = new Frame(part.at, part.turn ?? 0);
  for (let k = 0; k < n; k++) kit.box(C, 0, 0, run / 2 - ((k + 0.5) * run) / n, W, ((k + 1) * rise) / n, run / n, part.material);
}

/** A palisade: sharpened logs side by side along x, a little uneven, bound by a beam on each side. */
function palisade(part: FabricPart, kit: Kit): void {
  const [L, H, T] = part.size, m = part.material;
  let dl = clamp(T, 0.18, 0.45), n = Math.max(2, Math.round(L / dl));
  if (n > 500) n = 500;
  dl = L / n;
  const C = new Frame(part.at, part.turn ?? 0);
  for (let i = 0; i < n; i++) {
    const x = -L / 2 + (i + 0.5) * dl, h = H * (0.94 + 0.08 * hash(...C.to(x, 0, 0))), tip = dl * 1.3;
    kit.put(C, 'cylinder', x, 0, 0, dl * 0.96, h - tip, dl * 0.96, m, { seg: 7 });
    kit.put(C, 'cone', x, h - tip, 0, dl * 0.96, tip, dl * 0.96, m, { seg: 7 });
  }
  for (const z of [-1, 1]) kit.box(C, 0, 0.72 * H, z * (dl / 2 + 0.07), L, 0.16, 0.14, m);
}

/* ———— the expansion ———— */

const needs = (p: FabricPart) => (p.kind === 'box' ? !!p.dress : !PRIMITIVES.has(p.kind));

function expandOne(part: FabricPart, out: Piece[], depth: number): void {
  if (!needs(part) || depth > 4) {
    if (PRIMITIVES.has(part.kind)) out.push(part.kind === 'box' && part.dress ? strip(part) : part);
    return;
  }
  const kit = new Kit(part.tint);
  switch (part.kind) {
    case 'box': out.push(strip(part)); dressBox(part, kit); break;
    case 'column': column(part, kit); break;
    case 'colonnade': colonnade(part, kit); break;
    case 'arcade': arcade(part, kit); break;
    case 'stair': stair(part, kit); break;
    case 'palisade': palisade(part, kit); break;
    default: out.push(part);
  }
  for (const p of kit.out) expandOne(p, out, depth + 1);
}
/** the box's own mass, without its dress */
function strip(part: FabricPart): Piece {
  const { dress: _dress, ...rest } = part;
  void _dress;
  return rest;
}

/** Every part that needs it replaced by the primitives the fabric draws: a dressed box by its mass and its dressing, a column by its
 *  base, shaft and capital, a colonnade, an arcade, a stair, a palisade by their members. Pure: the same parts, the same pieces. */
export function expandArchitecture(parts: FabricPart[]): Piece[] {
  const out: Piece[] = [];
  for (const part of parts) expandOne(part, out, 0);
  return out;
}
