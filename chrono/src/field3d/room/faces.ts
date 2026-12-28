/* A detailed head for any face, out of traits (board P-12, P-13): one head of MakeHuman (CC0 1.0) at the middle of the ages and the
   weights, the change of age and of weight over all its points, and each target of the face — the nose, the mouth, the chin, the cheeks,
   the eyes, the brows, the head's shape — as the few points it moves (tools/gen_heads.py → faces.generated.json). A face of our own
   (figure.ts Face: the card's of a known person, or the traits a seed draws for one without a portrait) is turned into those targets'
   weights, the head mixed, smoothed and coloured; heads.ts lays it on the figure as it does the heads baked for the key people. */
import data from './faces.generated.json';
import heads from './heads.generated.json';
import type { Face } from './figure';

export interface HeadSource { q: Float32Array; tint: Float32Array; eyes: number[][]; eyeR: number; mouth: number }

const bytes = (b64: string): Uint8Array => { const t = atob(b64), out = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i); return out; };
interface Trait { i: Uint16Array; d: Int8Array; scale: number; eyes: number[] }
let made: { base: Float32Array; age: Float32Array; heavy: Float32Array; woman: Float32Array; traits: Map<string, Trait>; tris: Uint16Array; nb: Int32Array[] } | null = null;
/** the cage at rest (no trait, no age): one shape for every head, for what depends on the mesh's lay alone (heads.ts) */
export const faceBase = (): Float32Array => tables().base;
function tables(): NonNullable<typeof made> {
  if (made) return made;
  const p = bytes(data.pos), q = new Int16Array(p.buffer, p.byteOffset, p.byteLength / 2), base = Float32Array.from(q, (v) => v / 20000);
  const dense = (o: { scale: number; d: string }): Float32Array => { const b = bytes(o.d), s = new Int8Array(b.buffer, b.byteOffset, b.byteLength); return Float32Array.from(s, (v) => v * o.scale); };
  const traits = new Map<string, Trait>();
  for (const [name, t] of Object.entries(data.traits as Record<string, { i: string; d: string; scale: number; eyes: number[] }>)) {
    const bi = bytes(t.i), bd = bytes(t.d);
    traits.set(name, { i: new Uint16Array(bi.buffer, bi.byteOffset, bi.byteLength / 2), d: new Int8Array(bd.buffer, bd.byteOffset, bd.byteLength), scale: t.scale, eyes: t.eyes });
  }
  const tb = bytes(heads.tris), tris = new Uint16Array(tb.buffer, tb.byteOffset, tb.byteLength / 2), n = base.length / 3;
  /* each point's neighbours, once each, from the edges sorted; the rim of the neck (edges of one triangle only) is kept where it is when
     the head is smoothed (P-13: typed arrays, about ten times as quick as sets) */
  const keys = new Uint32Array(tris.length);
  for (let t = 0; t < tris.length; t += 3) for (let e = 0; e < 3; e++) { const a = tris[t + e]!, b = tris[t + ((e + 1) % 3)]!; keys[t + e] = a < b ? a * 65536 + b : b * 65536 + a; }
  keys.sort();
  const rim = new Uint8Array(n), deg = new Int32Array(n + 1), once: number[] = [];
  for (let i = 0; i < keys.length; ) {
    let j = i + 1; while (j < keys.length && keys[j] === keys[i]) j++;
    const a = Math.floor(keys[i]! / 65536), b = keys[i]! % 65536;
    if (j - i === 1) rim[a] = rim[b] = 1;
    once.push(a, b); deg[a + 1]!++; deg[b + 1]!++; i = j;
  }
  for (let i = 0; i < n; i++) deg[i + 1]! += deg[i]!;
  const flat = new Int32Array(deg[n]!), fill = deg.slice(0, n);
  for (let e = 0; e < once.length; e += 2) { const a = once[e]!, b = once[e + 1]!; flat[fill[a]!++] = b; flat[fill[b]!++] = a; }
  const none = new Int32Array(0), nb = Array.from({ length: n }, (_, i) => (rim[i] ? none : flat.subarray(deg[i]!, deg[i + 1]!)));
  made = { base, age: dense(data.age), heavy: dense(data.heavy), woman: dense(data.woman), traits, tris, nb };
  return made;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
/** how far each target goes for a face of ours: each trait of figure.ts's Face turned into the targets that make it (a reconstruction) */
function weightsOf(face: Face, seed: number, mood?: number): [string, number][] {
  const w: [string, number][] = [], two = (name: string, x: number): void => { if (x > 0) w.push([name + '-incr', clamp(x)]); else if (x < 0) w.push([name + '-decr', clamp(-x)]); };
  const own = (k: number): number => { const v = Math.sin((seed + k) * 12.9898) * 43758.5453; return v - Math.floor(v); };
  two('nose/nose-scale-vert', ((face.noseLen ?? 1) - 1) / 0.3);
  two('nose/nose-hump', (face.hook ?? 0) * 0.8);
  two('nose/nose-width1', ((face.noseW ?? 1) - 1) / 0.3);
  two('nose/nose-point-width', (face.bulb ?? 0) - 0.15);
  two('nose/nose-scale-depth', (face.nose - 1) / 0.35);
  two('mouth/mouth-scale-horiz', ((face.mouth ?? 1) - 1) / 0.2);
  two('mouth/mouth-upperlip-volume', ((face.lips ?? 1) - 1) / 0.45);
  two('mouth/mouth-lowerlip-volume', ((face.lips ?? 1) - 1) / 0.4);
  two('chin/chin-prominent', (face.chin ?? 0) * 0.8);
  two('chin/chin-width', (face.jaw - 1) / 0.15);
  two('chin/chin-height', ((face.long ?? 1) - 1) / 0.08);
  two('head/head-fat', ((face.full ?? 0) - 0.3) / 1.4);
  if ((face.wide ?? 1) > 1) w.push(['head/head-square', clamp(((face.wide ?? 1) - 1) / 0.15)]); else w.push(['head/head-oval', clamp((1 - (face.wide ?? 1)) / 0.1)]);
  w.push(['head/head-age-incr', clamp(face.old ?? 0)], ['neck/neck-double-incr', clamp((face.chin2 ?? 0) + 0.5 * (face.jowl ?? 0))]);
  if ((face.browH ?? 0) > 0) w.push(['eyebrows/eyebrows-trans-up', clamp(face.browH ?? 0)]); else w.push(['eyebrows/eyebrows-trans-down', clamp(-(face.browH ?? 0))]);
  if ((face.browSlant ?? 0) > 0) w.push(['eyebrows/eyebrows-angle-up', clamp(face.browSlant ?? 0)]); else w.push(['eyebrows/eyebrows-angle-down', clamp(-(face.browSlant ?? 0))]);
  /* P-15: a calm look of one's own, by the seed (MakeHuman's cage at rest has its brows low, and a crowd of it looks alike and sullen):
     at ease, kindly (the corners up, the cheeks lifted, the eyes a little narrowed), attentive (the brows up, the eyes open), thoughtful (the
     brows' inner ends up, the corners a little down), or as the cage is */
  if (mood !== undefined) {
    const M: Record<number, [string, number][]> = {
      0: [['eyebrows/eyebrows-trans-up', 0.2], ['mouth/mouth-angles-up', 0.18]],
      1: [['mouth/mouth-angles-up', 0.5], ['cheek/l-cheek-bones-incr', 0.18], ['cheek/r-cheek-bones-incr', 0.18], ['eyes/l-eye-height2-decr', 0.16], ['eyes/r-eye-height2-decr', 0.16], ['eyebrows/eyebrows-trans-up', 0.12]],
      2: [['eyebrows/eyebrows-trans-up', 0.4], ['eyebrows/eyebrows-angle-up', 0.12], ['eyes/l-eye-height2-incr', 0.06], ['eyes/r-eye-height2-incr', 0.06]],
      3: [['eyebrows/eyebrows-angle-up', 0.3], ['mouth/mouth-angles-down', 0.05], ['eyes/l-eye-height2-decr', 0.14], ['eyes/r-eye-height2-decr', 0.14]],
    };
    w.push(...(M[mood] ?? []));
  }
  /* the mouth's corners: a little up or down, by the seed; most mouths at rest are level */
  const corner = mood !== undefined ? (own(41) - 0.35) * 0.36 : (own(41) - 0.5) * 0.5;
  w.push([corner > 0 ? 'mouth/mouth-angles-up' : 'mouth/mouth-angles-down', Math.abs(corner)]);
  for (const [side, k] of [['r', 0], ['l', 1]] as const) {
    two(`cheek/${side}-cheek-bones`, (face.cheek ?? 0) - 0.2);
    two(`cheek/${side}-cheek-volume`, ((face.full ?? 0) - 0.3) * 0.6);
    w.push([`eyes/${side}-eye-bag-incr`, clamp(0.7 * (face.old ?? 0))], [`eyes/${side}-eye-eyefold-down`, clamp(0.8 * (face.lid ?? 0))]);
    /* P-16: at rest the upper lid covers the iris's top edge, each one's lid by its own measure and the two a little unlike: the cage's
       eyes open to the whites all round, and a crowd of them looked frightened */
    const lidDown = 0.24 + 0.3 * own(61) + 0.07 * (own(62 + k) - 0.5);
    w.push([`eyes/${side}-eye-height2-decr`, clamp(lidDown + 1.2 * (face.squint?.[k] ?? 0))], [`eyes/${side}-eye-eyefold-down`, clamp(0.25 * own(64))]);
    if ((face.eyeGap ?? 1) > 1) w.push([`eyes/${side}-eye-trans-out`, clamp(((face.eyeGap ?? 1) - 1) / 0.08)]); else w.push([`eyes/${side}-eye-trans-in`, clamp((1 - (face.eyeGap ?? 1)) / 0.08)]);
  }
  return w.filter(([n, x]) => x > 0.01 && n.length > 0);
}

/** The head of a face (in the frame of heads.generated.json: metres from the eyes' middle, facing −z), mixed from the traits. */
export function faceSource(face: Face, seed: number, old: number, heavy: number, woman = false, mood?: number): HeadSource {
  /* P-15: a woman's head is MakeHuman's female one at the same age and weight */
  const T = tables(), n = T.base.length / 3, q = T.base.slice(), wf = woman ? 1 : 0;
  for (let i = 0; i < q.length; i++) q[i]! += T.age[i]! * (old - 0.3) + T.heavy[i]! * (heavy - 0.3) + T.woman[i]! * wf;
  const eyes = data.eyes.map((e) => e.slice());
  for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) eyes[s]![k]! += data.age.eyes[3 * s + k]! * (old - 0.3) + data.heavy.eyes[3 * s + k]! * (heavy - 0.3) + data.woman.eyes[3 * s + k]! * wf;
  for (const [name, x] of weightsOf(face, seed, mood)) {
    const t = T.traits.get(name);
    if (!t) continue;
    for (let j = 0; j < t.i.length; j++) { const o = 3 * t.i[j]!; q[o] += x * t.d[3 * j]! * t.scale; q[o + 1] += x * t.d[3 * j + 1]! * t.scale; q[o + 2] += x * t.d[3 * j + 2]! * t.scale; }
    for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) eyes[s]![k]! += x * t.eyes[3 * s + k]!;
  }
  /* P-15: the points stay measured from the eyes' middle as it has moved (a woman's head of MakeHuman stands some ten centimetres lower) */
  const em = [0, 1, 2].map((k) => (eyes[0]![k]! + eyes[1]![k]!) / 2 - (data.eyes[0]![k]! + data.eyes[1]![k]!) / 2);
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) q[3 * i + k]! -= em[k]!;
  for (const e of eyes) for (let k = 0; k < 3; k++) e[k]! -= em[k]!;
  /* the face's length below the eyes (figure.ts: 0.93…1.06) */
  const long = face.long ?? 1;
  for (let i = 0; i < n; i++) if (q[3 * i + 1]! < 0) q[3 * i + 1]! *= long;
  /* Taubin's smoothing, as for the baked heads (the cage of MakeHuman is meant to be subdivided) */
  const tmp = new Float32Array(q.length);
  for (let round = 0; round < 4; round++) for (const lam of [0.5, -0.53]) {
    for (let i = 0; i < n; i++) {
      const nb = T.nb[i]!;
      if (!nb.length) { tmp[3 * i] = q[3 * i]!; tmp[3 * i + 1] = q[3 * i + 1]!; tmp[3 * i + 2] = q[3 * i + 2]!; continue; }
      let x = 0, y = 0, z = 0;
      for (const j of nb) { x += q[3 * j]!; y += q[3 * j + 1]!; z += q[3 * j + 2]!; }
      const m = 1 / nb.length;
      tmp[3 * i] = q[3 * i]! + lam * (x * m - q[3 * i]!); tmp[3 * i + 1] = q[3 * i + 1]! + lam * (y * m - q[3 * i + 1]!); tmp[3 * i + 2] = q[3 * i + 2]! + lam * (z * m - q[3 * i + 2]!);
    }
    q.set(tmp);
  }
  const mouth = mouthOf(q);
  return { q, tint: tintOf(q, T.tris, T.nb, mouth, old), eyes, eyeR: data.eyeR, mouth };
}

/** the line of the mouth: the foremost point of the face's middle between the nose and the chin */
function mouthOf(q: Float32Array): number {
  let nose = -1, nz = 1;
  for (let i = 0; i < q.length; i += 3) if (Math.abs(q[i]!) < 0.004 && q[i + 2]! < nz && q[i + 1]! > -0.07 && q[i + 1]! < -0.02) { nz = q[i + 2]!; nose = q[i + 1]!; }
  let best = nose - 0.035, bz = 1;
  for (let i = 0; i < q.length; i += 3) { const y = q[i + 1]!; if (Math.abs(q[i]!) < 0.004 && y < nose - 0.015 && y > nose - 0.06 && q[i + 2]! < bz) { bz = q[i + 2]!; best = y; } }
  return best;
}

/** the skin's colour at each point (as tools/gen_heads.py bakes it for the key people): folds darker, the lips, cheeks and nose warmer,
 *  the bags under the eyes, the inside of the mouth dark, a faint mottle, and with years brown spots */
function tintOf(q: Float32Array, tris: Uint16Array, nb: Int32Array[], mouthY: number, old: number): Float32Array {
  const n = q.length / 3, N = new Float32Array(q.length), out = new Float32Array(q.length);
  for (let t = 0; t < tris.length; t += 3) {
    const a = 3 * tris[t]!, b = 3 * tris[t + 1]!, c = 3 * tris[t + 2]!;
    const ux = q[b]! - q[a]!, uy = q[b + 1]! - q[a + 1]!, uz = q[b + 2]! - q[a + 2]!, vx = q[c]! - q[a]!, vy = q[c + 1]! - q[a + 1]!, vz = q[c + 2]! - q[a + 2]!;
    const cx = uy * vz - uz * vy, cy = uz * vx - ux * vz, cz = ux * vy - uy * vx;
    N[a] += cx; N[a + 1] += cy; N[a + 2] += cz; N[b] += cx; N[b + 1] += cy; N[b + 2] += cz; N[c] += cx; N[c + 1] += cy; N[c + 2] += cz;
  }
  /* the foremost point over each cell of 2 mm (a grid with a cell to spare round it) */
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < n; i++) { const ix = Math.round(q[3 * i]! / 0.002), iy = Math.round(q[3 * i + 1]! / 0.002); x0 = Math.min(x0, ix); x1 = Math.max(x1, ix); y0 = Math.min(y0, iy); y1 = Math.max(y1, iy); }
  const W = x1 - x0 + 3, front = new Float32Array(W * (y1 - y0 + 3)).fill(1), cell = (x: number, y: number): number => (Math.round(x / 0.002) - x0 + 1) + W * (Math.round(y / 0.002) - y0 + 1);
  for (let i = 0; i < n; i++) { const k = cell(q[3 * i]!, q[3 * i + 1]!); front[k] = Math.min(front[k]!, q[3 * i + 2]!); }
  const frontAt = (x: number, y: number): number => { const k = cell(x, y); let b = 1; for (let dy = -W; dy <= W; dy += W) for (let dx = -1; dx <= 1; dx++) b = Math.min(b, front[k + dy + dx]!); return b; };
  let noseY = mouthY + 0.035;
  { let nz = 1; for (let i = 0; i < n; i++) if (Math.abs(q[3 * i]!) < 0.004 && q[3 * i + 2]! < nz) { nz = q[3 * i + 2]!; noseY = q[3 * i + 1]!; } }
  for (let i = 0; i < n; i++) {
    const x = q[3 * i]!, y = q[3 * i + 1]!, z = q[3 * i + 2]!, nl = Math.sqrt(N[3 * i]! ** 2 + N[3 * i + 1]! ** 2 + N[3 * i + 2]! ** 2) || 1, nz = N[3 * i + 2]! / nl;
    let concave = 0;
    const list = nb[i]!;
    if (list.length) {
      let mx = 0, my = 0, mz = 0, el = 0;
      for (const j of list) { mx += q[3 * j]!; my += q[3 * j + 1]!; mz += q[3 * j + 2]!; const ex = q[3 * j]! - x, ey = q[3 * j + 1]! - y, ez = q[3 * j + 2]! - z; el += Math.sqrt(ex * ex + ey * ey + ez * ez); }
      const m = 1 / list.length;
      concave = ((mx * m - x) * N[3 * i]! + (my * m - y) * N[3 * i + 1]! + (mz * m - z) * N[3 * i + 2]!) / nl / Math.max(1e-4, el * m);
    }
    /* P-15: under the jaw the cage's own folds are not darkened as creases: there they read as a dark stubble, on a woman too */
    const under = Math.max(0, Math.min(1, (mouthY - 0.03 - y) / 0.02));
    const shade = Math.max(0.55, Math.min(1.06, 1 - 1.5 * concave * (1 - 0.8 * under)));
    let r = shade, g = shade, b = shade;
    if (z < -0.02) {
      const ax = Math.abs(x), lip = Math.exp(-((x / 0.026) ** 2 + ((y - mouthY) / 0.0072) ** 4)), cheek = Math.exp(-(((ax - 0.045) / 0.022) ** 2 + ((y + 0.03) / 0.02) ** 2));
      const nose = Math.exp(-((x / 0.012) ** 2 + ((y - noseY) / 0.012) ** 2)), bags = Math.exp(-(((ax - 0.032) / 0.014) ** 2 + ((y + 0.016) / 0.006) ** 2));
      r *= 1 + 0.08 * cheek + 0.09 * nose - 0.05 * bags; g *= 1 - 0.2 * lip - 0.1 * cheek - 0.08 * nose - 0.12 * bags; b *= 1 - 0.14 * lip - 0.08 * cheek - 0.06 * nose - 0.02 * bags;
    }
    const deep = z - frontAt(x, y);
    /* (only in the face's front half: behind it, at the mouth's height, lies the nape, which was darkened as a mouth's inside: a dark red
       notch with straight edges under the hair, P-15; and only at the lips' own height: above them the nostrils were darkened red too, and
       the red of the lips ran up over the skin under the nose, P-16) */
    if (Math.abs(x) < 0.03 && Math.abs(y - mouthY) < 0.009 && deep > 0.003 && z < 0.01) { const k = Math.min(1, (deep - 0.003) / 0.005); r *= 1 - 0.62 * k; g *= 1 - 0.74 * k; b *= 1 - 0.72 * k; }
    else if (Math.abs(y) < 0.016 && Math.abs(x) > 0.012 && Math.abs(x) < 0.05 && deep > 0.004 && nz > -0.2 && z < 0.01) { const k = Math.min(1, (deep - 0.004) / 0.006); r *= 1 - 0.25 * k; g *= 1 - 0.32 * k; b *= 1 - 0.3 * k; }
    const mot = Math.sin(x * 97 + 1.3) * Math.sin(y * 83 + 0.7) * Math.sin(z * 71 + 2.1) + 0.5 * Math.sin(x * 211 + y * 173 + z * 157);
    r *= 1 + 0.04 * mot; g *= 1 - 0.03 * mot; b *= 1 - 0.035 * mot;
    const spot = old * Math.max(0, Math.sin(x * 173 + 0.4) * Math.sin(y * 151 + 1.9) * Math.sin(z * 137 + 0.8)) ** 3 * (y > 0.02 || Math.abs(x) > 0.05 ? 1 : 0.3);
    r *= 1 - 0.1 * spot; g *= 1 - 0.2 * spot; b *= 1 - 0.28 * spot;
    out[3 * i] = r; out[3 * i + 1] = g; out[3 * i + 2] = b;
  }
  return out;
}
