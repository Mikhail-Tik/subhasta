/* A detailed head for any face, out of traits (board P-12, P-13): one head of MakeHuman (CC0 1.0) at the middle of the ages and the
   weights, the change of age and of weight over all its points, and each target of the face — the nose, the mouth, the chin, the cheeks,
   the eyes, the brows, the head's shape — as the few points it moves (tools/gen_heads.py → faces.generated.json). A face of our own
   (figure.ts Face: the card's of a known person, or the traits a seed draws for one without a portrait) is turned into those targets'
   weights, the head mixed, smoothed and coloured; heads.ts lays it on the figure as it does the heads baked for the key people. */
import data from './faces.generated.json';
import heads from './heads.generated.json';
import type { Face, Feeling } from './figure';

export interface HeadSource { q: Float32Array; tint: Float32Array; eyes: number[][]; eyeR: number; mouth: number;
  /** P-17: the line of an old cut, if the face has one (`cutOf`) */
  cut?: [[number, number], [number, number]] }

const bytes = (b64: string): Uint8Array => { const t = atob(b64), out = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) out[i] = t.charCodeAt(i); return out; };
interface Trait { i: Uint16Array; d: Int8Array; scale: number; eyes: number[] }
let made: { base: Float32Array; age: Float32Array; heavy: Float32Array; woman: Float32Array; traits: Map<string, Trait>; tris: Uint16Array; nb: Int32Array[] } | null = null;
/** the cage at rest (no trait, no age): one shape for every head, for what depends on the mesh's lay alone (heads.ts) */
export const faceBase = (): Float32Array => tables().base;
/** P-17: the cage's triangles, for the bare-head stand (tools/stand/bare.ts) */
export const faceTris = (): Uint16Array => tables().tris;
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
  /* P-17: the file's text let go once it is read (its numbers stay): held by the module, the base64 of its traits, grown by half with the
     traits of the armies' faces, kept a megabyte of the heap to the end of a walk (tools/demo-walk.mjs, 41 MB against a budget of 40) */
  const loose = data as unknown as { pos: string; age: { d: string }; heavy: { d: string }; woman: { d: string }; traits: Record<string, { i: string; d: string }> };
  loose.pos = ''; loose.age.d = ''; loose.heavy.d = ''; loose.woman.d = ''; for (const t of Object.values(loose.traits)) { t.i = ''; t.d = ''; }
  return made;
}

const clamp = (x: number): number => Math.max(0, Math.min(1, x));
const ownOf = (seed: number, k: number): number => { const v = Math.sin((seed + k) * 12.9898) * 43758.5453; return v - Math.floor(v); };
/** P-17: how deep a face's eyes are set, by the seed: −1 standing out under a flat brow … 1 sunk under a heavy one; most between */
const depthOf = (seed: number): number => { const x = 2 * ownOf(seed, 131) - 1; return Math.sign(x) * Math.abs(x) ** 0.7; };
/** how far each target goes for a face of ours: each trait of figure.ts's Face turned into the targets that make it (a reconstruction) */
export function weightsOf(face: Face, seed: number, mood?: number): [string, number][] {
  const w: [string, number][] = [], two = (name: string, x: number): void => { if (x > 0) w.push([name + '-incr', clamp(x)]); else if (x < 0) w.push([name + '-decr', clamp(-x)]); };
  const own = (k: number): number => { const v = Math.sin((seed + k) * 12.9898) * 43758.5453; return v - Math.floor(v); };
  /* P-17: each face's traits go further from MakeHuman's one face than its numbers alone took them, and where a face's numbers leave a
     trait near the cage's, each person takes it a little their own way, by the seed: drawn at 1, the noses, jaws and skulls stayed near
     the cage, and the council at Fili (all with portraits) and six men of a crowd side by side read as brothers. A portrait's goes less
     far and varies less than one without (mood is drawn for them alone), and a trait its portrait gives strongly varies not at all, so
     that it stays the face of its portrait (a reconstruction: which way an unnamed trait goes is ours) */
  const far = mood !== undefined ? 1.8 : 1.6, give = mood !== undefined ? 0.8 : 0.55;
  const vary = (x: number, k: number): number => far * x + give * (1 - Math.min(1, 2 * Math.abs(x))) * 2 * (own(k) - 0.5);
  two('nose/nose-scale-vert', vary(((face.noseLen ?? 1) - 1) / 0.3, 81));
  two('nose/nose-hump', vary((face.hook ?? 0) * 0.8, 82));
  two('nose/nose-width1', vary(((face.noseW ?? 1) - 1) / 0.3, 83));
  two('nose/nose-point-width', vary((face.bulb ?? 0) - 0.15, 84));
  two('nose/nose-scale-depth', vary((face.nose - 1) / 0.35, 85));
  two('mouth/mouth-scale-horiz', vary(((face.mouth ?? 1) - 1) / 0.2, 86));
  const lips = vary(((face.lips ?? 1) - 1) / 0.42, 87);
  /* (P-17: and the cage's lower lip, full and pouting, thinner on most of those without a portrait: all with it, a crowd had one mouth) */
  const pout = mood !== undefined ? -0.95 + 0.75 * own(140) : 0;
  two('mouth/mouth-upperlip-volume', lips * (0.8 + 0.4 * own(88))); two('mouth/mouth-lowerlip-volume', Math.min(lips * (0.8 + 0.4 * own(89)) + pout, mood !== undefined ? -0.3 : 1));
  two('chin/chin-prominent', vary((face.chin ?? 0) * 0.8, 90));
  two('chin/chin-width', vary((face.jaw - 1) / 0.15, 91));
  two('chin/chin-height', vary(((face.long ?? 1) - 1) / 0.08, 92));
  two('head/head-fat', ((face.full ?? 0) - 0.3) / 1.4);
  const wide = vary(((face.wide ?? 1) - 1) / 0.12, 93);
  if (wide > 0) w.push(['head/head-square', clamp(wide)]); else w.push(['head/head-oval', clamp(-wide)]);
  /* (and some skulls round, high or short behind, as a street shows them) */
  if (own(71) > 0.55) w.push(['head/head-round', (mood !== undefined ? 0.25 + 0.5 * own(72) : 0.3 * own(72))]);
  /* P-17: the traits MakeHuman has and our faces did not take (data/research/heads/spec.json): the skull's outline (one of four, by the
     seed), its height and the back of it; the forehead's height and slope and the temples; the nose's line, nostrils, tip and bulk; the
     lips' bow and the lines beside the mouth; the jaw's angle and bones, the chin's thrust and a cleft; the ears' size and how they
     stand; the eyes' size and slant. Each from a face's number where it has one, else its own way by the seed */
  const shape = ['head/head-rectangular', 'head/head-triangular', 'head/head-invertedtriangular', 'head/head-diamond'][Math.floor(own(101) * 4)]!;
  w.push([shape, (mood !== undefined ? 0.2 : 0.12) + (mood !== undefined ? 0.35 : 0.2) * own(102)]);
  two('head/head-scale-vert', vary(0, 103) * 0.6); two('head/head-back-scale-depth', vary(0, 104));
  two('forehead/forehead-scale-vert', vary(2 * ((face.forehead ?? 0.35) - 0.35), 105));
  const slope = vary(0, 106); if (slope > 0) w.push(['forehead/forehead-trans-backward', clamp(slope)]); else w.push(['forehead/forehead-trans-forward', clamp(-slope)]);
  two('forehead/forehead-temple', vary(0, 107) * 0.7);
  const curve = vary(-(face.hook ?? 0) * 0.4, 108); if (curve > 0) w.push(['nose/nose-curve-concave', clamp(curve)]); else w.push(['nose/nose-curve-convex', clamp(-curve)]);
  two('nose/nose-nostrils-width', vary(((face.noseW ?? 1) - 1) / 0.35, 109));
  const tip = vary(0, 110) * 0.7; if (tip > 0) w.push(['nose/nose-point-up', clamp(tip)]); else w.push(['nose/nose-point-down', clamp(-tip)]);
  two('nose/nose-volume', vary((face.bulb ?? 0.15) - 0.15, 111));
  two('mouth/mouth-cupidsbow', vary(0, 112));
  const laugh = clamp(0.6 * (face.old ?? 0)) + 0.25 * own(113); w.push(['mouth/mouth-laugh-lines-in', laugh]);
  two('chin/chin-jaw-drop', vary(0, 114)); two('chin/chin-bones', vary((face.jaw - 1) / 0.2, 115)); two('chin/chin-prognathism', vary(0, 116) * 0.6);
  if (own(117) > 0.8) w.push(['chin/chin-cleft-incr', 0.3 + 0.5 * own(118)]);
  /* P-17 (seen from three metres): the eyes set deep under a heavy brow, or standing out under a flat one; and, for one without a portrait,
     a build of the face's own: lean with the cheeks fallen in under the cheekbones, or broad with the cheekbones high and wide, or between
     (a reconstruction, as the traits of the nameless are) */
  const deep = depthOf(seed) * (mood !== undefined ? 1 : 0.5);
  /* (the brow over deep eyes comes forward in `nudge`: MakeHuman's own target stood over the nose's root as a fold) */
  if (deep < 0) w.push(['eyebrows/eyebrows-trans-backward', clamp(-0.7 * deep)]);
  if (mood !== undefined) {
    const build = own(133), lean = face.lean ?? 1 - Math.min(1, build / 0.34), broad = lean > 0 ? 0 : Math.max(0, (build - 0.66) / 0.34);
    if (lean > 0) w.push(['head/head-fat-decr', clamp(0.25 + 0.3 * lean)]); else if (broad > 0) w.push(['head/head-fat-incr', clamp(0.2 + 0.3 * broad)]);
    for (const side of ['r', 'l'] as const) {
      if (lean > 0) w.push([`cheek/${side}-cheek-inner-decr`, clamp(0.3 + 0.35 * lean)], [`cheek/${side}-cheek-volume-decr`, clamp(0.25 + 0.3 * lean)]);
      if (broad > 0) w.push([`cheek/${side}-cheek-bones-incr`, clamp(0.35 + 0.4 * broad)], [`cheek/${side}-cheek-trans-up`, clamp(0.25 + 0.35 * broad)]);
    }
    if (broad > 0) w.push(['chin/chin-width-incr', clamp(0.3 * broad)]);
    /* (and one of eight builds of the whole face, over its own traits: two of six men side by side, each his own way, still read as
       brothers while the nose, the jaw and the face's length stayed near MakeHuman's one face; a reconstruction, no people's type) */
    for (const [name, x] of BUILDS[face.build ?? Math.floor(own(160) * BUILDS.length)]!) w.push([name, clamp(x * (0.75 + 0.5 * own(161)))]);
    /* (and the nose as the clerk wrote it, where he did: peoples.ts) */
    const kind = face.noseKind === 'other' ? ['small', 'big', 'hooked'][Math.floor(own(162) * 3)]! : face.noseKind;
    for (const [name, x] of NOSES[kind ?? ''] ?? []) w.push([name, clamp(x * (0.8 + 0.4 * own(163)))]);
    /* (and the nose not quite on the face's middle line: one's own, a millimetre or two to a side) */
    const off = 2 * own(134) - 1; w.push([off > 0 ? 'nose/nose-trans-in' : 'nose/nose-trans-out', clamp(0.25 + 0.4 * Math.abs(off))]);
  }
  for (const side of ['r', 'l'] as const) {
    two(`eyes/${side}-eye-scale`, vary(((face.eyeSize ?? 1) - 1) / 0.15, 125) * 0.8);
    const slant = vary(0, 126) * 0.6; if (slant > 0) w.push([`eyes/${side}-eye-corner1-up`, clamp(slant)]); else w.push([`eyes/${side}-eye-corner1-down`, clamp(-slant)]);
  }
  w.push(['head/head-age-incr', clamp(face.old ?? 0)], ['neck/neck-double-incr', clamp((face.chin2 ?? 0) + 0.5 * (face.jowl ?? 0))]);
  const browH = vary(face.browH ?? 0, 95), gap = vary(((face.eyeGap ?? 1) - 1) / 0.08, 94);
  if (browH > 0) w.push(['eyebrows/eyebrows-trans-up', clamp(browH)]); else w.push(['eyebrows/eyebrows-trans-down', clamp(-browH)]);
  if ((face.browSlant ?? 0) > 0) w.push(['eyebrows/eyebrows-angle-up', clamp(face.browSlant ?? 0)]); else w.push(['eyebrows/eyebrows-angle-down', clamp(-(face.browSlant ?? 0))]);
  /* P-15: a calm look of one's own, by the seed (MakeHuman's cage at rest has its brows low, and a crowd of it looks alike and sullen):
     at ease, kindly (the corners up, the cheeks lifted, the eyes a little narrowed), attentive (the brows up, the eyes open), thoughtful (the
     brows' inner ends up, the corners a little down), or as the cage is */
  if (mood !== undefined) {
    const M: Record<number, [string, number][]> = {
      0: [['eyebrows/eyebrows-trans-up', 0.2], ['mouth/mouth-angles-up', 0.18]],
      1: [['mouth/mouth-angles-up', 0.5], ['cheek/l-cheek-bones-incr', 0.18], ['cheek/r-cheek-bones-incr', 0.18], ['eyes/l-eye-height2-decr', 0.16], ['eyes/r-eye-height2-decr', 0.16], ['eyebrows/eyebrows-trans-up', 0.12]],
      2: [['eyebrows/eyebrows-trans-up', 0.4], ['eyebrows/eyebrows-angle-up', 0.12], ['eyes/l-eye-height2-incr', 0.06], ['eyes/r-eye-height2-incr', 0.06]],
      3: [['eyebrows/eyebrows-angle-up', 0.3], ['eyes/l-eye-height2-decr', 0.14], ['eyes/r-eye-height2-decr', 0.14]],
      /* P-17: and four more, seen at three metres: narrowed eyes against the light or the smoke (the brows drawn down, the cheeks up), a smile
         at one corner of the mouth (the corner itself: faceSource), teeth set (the lips pressed thin, the brows low, the jaw's muscle:
         faceSource), and a soldier bored with standing (the lids half down, the mouth's corners slack) */
      4: [['eyes/l-eye-height2-decr', 0.4], ['eyes/r-eye-height2-decr', 0.4], ['cheek/l-cheek-bones-incr', 0.15], ['cheek/r-cheek-bones-incr', 0.15], ['eyebrows/eyebrows-trans-down', 0.3], ['eyebrows/eyebrows-angle-down', 0.2]],
      5: [['mouth/mouth-angles-up', 0.1], ['eyes/l-eye-height2-decr', 0.08], ['eyes/r-eye-height2-decr', 0.08]],
      6: [['mouth/mouth-upperlip-volume-decr', 0.45], ['mouth/mouth-lowerlip-volume-decr', 0.4], ['eyebrows/eyebrows-trans-down', 0.12], ['eyebrows/eyebrows-angle-down', 0.15], ['chin/chin-bones-incr', 0.3]],
      7: [['eyes/l-eye-height2-decr', 0.2], ['eyes/r-eye-height2-decr', 0.2], ['eyes/l-eye-eyefold-down', 0.25], ['eyes/r-eye-eyefold-down', 0.25], ['eyebrows/eyebrows-trans-up', 0.08]],
    };
    /* (P-17: no mood at rest turns the mouth's corners down: six men each a little sad at the mouth read as one family, and as dolls; the
       corners go down only with a feeling, FEELINGS) */
    w.push(...(M[mood] ?? []));
  }
  /* P-17: the feeling of the minute, over one's own look: each face its own way (a fifth stronger or weaker, by the seed) and never the same
     on both sides (one side's brow, lid and cheek by a fifth to a third more) */
  if (face.feel && face.feel !== 'calm') {
    const amp = (mood !== undefined ? 1 : 0.55) * (0.8 + 0.4 * own(150)), lean = (own(151) < 0.5 ? -1 : 1) * (0.15 + 0.2 * own(152));
    for (const [name, x] of FEELINGS[face.feel]) {
      if (name.includes('{s}')) for (const [side, sg] of [['r', 1], ['l', -1]] as const) w.push([name.replace('{s}', side), clamp(x * amp * (1 + sg * lean))]);
      else w.push([name, clamp(x * amp)]);
    }
  }
  /* the mouth's corners: a little up or down, by the seed; most mouths at rest are level */
  /* (P-17: a portrait's too a little more often up than down: the cage's mouth falls at its corners, and a council of men all a little sad
     at their mouths read as one family) */
  /* (P-17: and for those without a portrait, the more the older: MakeHuman's age pulls the corners down, and the old men of a crowd all
     frowned alike) */
  const corner = mood !== undefined ? 0.28 + (own(41) - 0.4) * 0.7 + 0.55 * (face.old ?? 0) : (own(41) - 0.32) * 0.45;
  w.push([corner > 0 ? 'mouth/mouth-angles-up' : 'mouth/mouth-angles-down', Math.abs(corner)]);
  for (const [side, k] of [['r', 0], ['l', 1]] as const) {
    /* (P-16: no face quite the same on both sides: a cheekbone a little higher or fuller on one) */
    two(`cheek/${side}-cheek-bones`, far * ((face.cheek ?? 0) - 0.2) + (mood !== undefined ? 0.3 * (own(73 + k) - 0.5) : 0));
    two(`cheek/${side}-cheek-volume`, ((face.full ?? 0) - 0.3) * 0.6);
    w.push([`eyes/${side}-eye-bag-incr`, clamp(0.7 * (face.old ?? 0))], [`eyes/${side}-eye-eyefold-down`, clamp(0.8 * (face.lid ?? 0))]);
    /* P-16: at rest the upper lid covers the iris's top edge, each one's lid by its own measure and the two a little unlike: the cage's
       eyes open to the whites all round, and a crowd of them looked frightened */
    /* (P-17: from a lid just over the iris's edge to a heavy one: drawn heavy for nearly all, a crowd looked sleepy, one mould) */
    /* (and for one without a portrait, from wide open, the white showing over the iris, to heavy: P-17, all half-covered, a crowd's eyes
       looked painted and lifeless) */
    const lidDown = (mood !== undefined ? -0.25 + 0.7 * own(61) ** 1.2 : 0.24 + 0.3 * own(61)) + 0.07 * (own(62 + k) - 0.5) + 1.2 * (face.squint?.[k] ?? 0);
    w.push([`eyes/${side}-eye-height2-${lidDown >= 0 ? 'decr' : 'incr'}`, clamp(Math.abs(lidDown))], [`eyes/${side}-eye-eyefold-down`, clamp((mood !== undefined ? 0.15 : 0.25) * own(64))]);
    if (gap > 0) w.push([`eyes/${side}-eye-trans-out`, clamp(gap)]); else w.push([`eyes/${side}-eye-trans-in`, clamp(-gap)]);
  }
  return net(w, mood !== undefined ? NAMELESS_CAP : undefined).filter(([n, x]) => x > 0.01 && n.length > 0);
}
/** P-17: a trait asked for by several of the parts above (one's own numbers, the build, the mood, the feeling) is taken once, at their
 *  sum, and two opposite ones (incr and decr, up and down, in and out) at their difference; each at most 1, the chin's height at most
 *  0.6: summed apart, a face took its chin's height down twice over and its mouth came down onto its chin */
const OPPOSITE: readonly [string, string][] = [['-incr', '-decr'], ['-up', '-down'], ['-in', '-out'], ['-forward', '-backward'], ['-concave', '-convex']];
const CAP: Record<string, number> = { 'chin/chin-height': 0.6, 'chin/chin-prominent': 0.8, 'nose/nose-hump': 0.85, 'nose/nose-scale-vert': 0.6, 'nose/nose-point': 0.5, 'chin/chin-width': 0.8, 'head/head-oval': 0.7,
  /* (the brows and the forehead most of all: drawn down at 1, the brow sank onto the nose's root as a crater; drawn up, it stood surprised) */
  'eyebrows/eyebrows-trans': 0.5, 'eyebrows/eyebrows-angle': 0.55, 'forehead/forehead-scale-vert': 0.6, 'forehead/forehead-trans': 0.5,
  'eyes/r-eye-trans': 0.5, 'eyes/l-eye-trans': 0.5, 'eyes/r-eye-scale': 0.5, 'eyes/l-eye-scale': 0.5, 'nose/nose-volume': 0.7, 'nose/nose-point-width': 0.6 };
/** P-17: and for a face without a portrait, the nose, the fat of the head and of the cheeks held nearer to the middle still: summed from
 *  the build, the clerk's word for the nose and the seed, a long hooked nose read as a caricature and a full face as swollen */
const NAMELESS_CAP: Record<string, number> = { 'nose/nose-hump': 0.6, 'nose/nose-scale-vert': 0.45, 'nose/nose-scale-depth': 0.5, 'nose/nose-point': 0.4,
  'head/head-fat': 0.55, 'cheek/r-cheek-volume': 0.45, 'cheek/l-cheek-volume': 0.45, 'nose/nose-volume': 0.5,
  /* (and the mouth's width and the lower jaw drawn back: summed to the full, a wide thin mouth over a jaw drawn back read as a frown over
     no chin, on the grey heads as on the dressed) */
  'mouth/mouth-scale-horiz': 0.45, 'chin/chin-prognathism': 0.2, 'mouth/mouth-lowerlip-volume': 0.6,
  /* (and the chin's length, width, jut and the jaw's drop and bones: tuned while the chin was drawn into the collar, and summed to the full
     once it hung free, most men had a long square chin, P-17) */
  'chin/chin-prominent': 0.45, 'chin/chin-width': 0.5, 'chin/chin-height': 0.35, 'chin/chin-jaw-drop': 0.3, 'chin/chin-bones': 0.55, 'head/head-square': 0.6,
  /* (and the back of the head made shallower: at 0.7 its edge stood above the ear as a fold in the skull, P-17) */
  'head/head-back-scale-depth': 0.3 };
function net(w: [string, number][], more?: Record<string, number>): [string, number][] {
  const sum = new Map<string, number>(), order: string[] = [];
  for (const [n, x] of w) {
    let key = n, sign = 1;
    for (const [a, b] of OPPOSITE) { if (n.endsWith(a)) { key = n.slice(0, -a.length) + '|' + a + '|' + b; break; } if (n.endsWith(b)) { key = n.slice(0, -b.length) + '|' + a + '|' + b; sign = -1; break; } }
    if (!sum.has(key)) order.push(key);
    sum.set(key, (sum.get(key) ?? 0) + sign * x);
  }
  return order.map((key): [string, number] => {
    const [base, a, b] = key.split('|') as [string, string | undefined, string | undefined], x = sum.get(key)!, cap = Math.min(CAP[base] ?? 1, more?.[base] ?? 1);
    return a === undefined ? [base, Math.min(cap, x)] : [base + (x >= 0 ? a : b), Math.min(cap, Math.abs(x))];
  });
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
  nudge(q, eyes, face, seed, mood);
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
  return { q, tint: tintOf(q, T.tris, T.nb, mouth, old, mood !== undefined ? 0.85 + 0.5 * ownOf(seed, 141) : 0.8, mood !== undefined ? 0.5 + 0.5 * ownOf(seed, 145) : 0), eyes, eyeR: data.eyeR, mouth, ...(face.nick ? { cut: cutOf(face.nick, cutSide(seed)) } : {}) };
}

/** P-17: the feelings as MakeHuman's targets ({s}: each side, a little unlike): waiting (the brows a little up, the eyes open, the lips
 *  pressed), fear (the brows' inner ends up, the eyes wide, the mouth drawn out and down), weariness (the lids heavy, the bags under them,
 *  the corners and the cheeks fallen), anger (the brows down and together, the eyes narrowed, the nostrils wide, the lips pressed, the
 *  jaw set: `nudge`), a laugh (the corners and the cheeks up, the eyes narrowed by them, the lines beside the mouth, one corner the more:
 *  `nudge`), pain (the brows knit and their inner ends up, the eyes squeezed, the corners down), prayer (the eyes lowered under the lids,
 *  the brows a little up), boredom (the lids half down, the corners slack). Each a reconstruction: how a face shows it is ours. */
export const FEELINGS: Record<Exclude<Feeling, 'calm'>, readonly (readonly [string, number])[]> = {
  wait: [['eyebrows/eyebrows-trans-up', 0.15], ['eyes/{s}-eye-height2-incr', 0.15], ['mouth/mouth-upperlip-volume-decr', 0.15], ['mouth/mouth-lowerlip-volume-decr', 0.15], ['mouth/mouth-angles-down', 0.05]],
  fear: [['eyebrows/eyebrows-angle-up', 0.6], ['eyebrows/eyebrows-trans-up', 0.3], ['eyes/{s}-eye-height2-incr', 0.4], ['mouth/mouth-angles-down', 0.25], ['mouth/mouth-scale-horiz-incr', 0.15]],
  tired: [['eyes/{s}-eye-height2-decr', 0.45], ['eyes/{s}-eye-eyefold-down', 0.5], ['eyes/{s}-eye-bag-incr', 0.4], ['mouth/mouth-angles-down', 0.25], ['cheek/{s}-cheek-volume-decr', 0.2], ['eyebrows/eyebrows-angle-up', 0.15]],
  anger: [['eyebrows/eyebrows-trans-down', 0.45], ['eyebrows/eyebrows-angle-down', 0.55], ['eyes/{s}-eye-height2-decr', 0.25], ['nose/nose-nostrils-width-incr', 0.3], ['mouth/mouth-upperlip-volume-decr', 0.35], ['mouth/mouth-lowerlip-volume-decr', 0.3], ['mouth/mouth-angles-down', 0.2], ['chin/chin-bones-incr', 0.25]],
  laugh: [['mouth/mouth-angles-up', 0.55], ['cheek/{s}-cheek-bones-incr', 0.25], ['eyes/{s}-eye-height2-decr', 0.3], ['mouth/mouth-laugh-lines-in', 0.4], ['eyebrows/eyebrows-trans-up', 0.1]],
  pain: [['eyebrows/eyebrows-angle-up', 0.7], ['eyebrows/eyebrows-trans-down', 0.2], ['eyes/{s}-eye-height2-decr', 0.5], ['cheek/{s}-cheek-bones-incr', 0.2], ['mouth/mouth-angles-down', 0.4], ['nose/nose-nostrils-width-incr', 0.3]],
  prayer: [['eyes/{s}-eye-height2-decr', 0.55], ['eyes/{s}-eye-eyefold-down', 0.3], ['eyebrows/eyebrows-angle-up', 0.25], ['mouth/mouth-angles-down', 0.05]],
  bored: [['eyes/{s}-eye-height2-decr', 0.35], ['eyes/{s}-eye-eyefold-down', 0.4], ['mouth/mouth-angles-down', 0.18], ['eyebrows/eyebrows-trans-up', 0.05]],
};
/** P-17: eight builds of a face for those without a portrait: long and lean; square-jawed; round and soft with a short nose; hawk-nosed;
 *  snub-nosed with high cheeks; heavy-jawed with a broad nose; narrow with a small mouth; broad with high flat cheekbones and a low nose.
 *  Seen from three metres, the build tells two faces apart before their traits do. A reconstruction, no people's type. */
const BUILDS: readonly (readonly (readonly [string, number])[])[] = [
  [['chin/chin-height-incr', 0.45], ['head/head-oval', 0.35], ['nose/nose-scale-vert-incr', 0.5], ['chin/chin-width-decr', 0.35], ['head/head-fat-decr', 0.2]],
  [['chin/chin-width-incr', 0.55], ['chin/chin-bones-incr', 0.45], ['head/head-square', 0.45], ['chin/chin-height-decr', 0.2], ['nose/nose-width1-incr', 0.4]],
  [['head/head-fat-incr', 0.3], ['head/head-round', 0.45], ['chin/chin-height-decr', 0.35], ['nose/nose-scale-vert-decr', 0.45], ['nose/nose-point-up', 0.45], ['cheek/r-cheek-volume-incr', 0.35], ['cheek/l-cheek-volume-incr', 0.35]],
  [['nose/nose-hump-incr', 0.8], ['nose/nose-scale-depth-incr', 0.45], ['nose/nose-point-down', 0.2], ['chin/chin-prominent-incr', 0.35], ['head/head-oval', 0.25], ['nose/nose-width1-decr', 0.4]],
  [['nose/nose-point-up', 0.85], ['nose/nose-scale-vert-decr', 0.55], ['nose/nose-volume-incr', 0.35], ['nose/nose-nostrils-width-incr', 0.5], ['cheek/r-cheek-bones-incr', 0.35], ['cheek/l-cheek-bones-incr', 0.35]],
  [['chin/chin-prognathism-incr', 0.45], ['chin/chin-bones-incr', 0.5], ['nose/nose-volume-incr', 0.55], ['nose/nose-width1-incr', 0.6], ['mouth/mouth-upperlip-volume-incr', 0.3], ['mouth/mouth-scale-horiz-incr', 0.35]],
  [['head/head-invertedtriangular', 0.45], ['chin/chin-width-decr', 0.55], ['nose/nose-width1-decr', 0.55], ['mouth/mouth-scale-horiz-decr', 0.45], ['nose/nose-scale-vert-incr', 0.3]],
  [['cheek/r-cheek-bones-incr', 0.55], ['cheek/l-cheek-bones-incr', 0.55], ['cheek/r-cheek-trans-up', 0.35], ['cheek/l-cheek-trans-up', 0.35], ['nose/nose-scale-depth-decr', 0.5], ['nose/nose-width1-incr', 0.5], ['chin/chin-width-incr', 0.25]],
];
/** P-17 (Z-8): the noses of the service lists of 1812: medium (as the face's own traits have it), sharp, straight, long, wide, and the
 *  rest small, big or hooked */
const NOSES: Record<string, readonly (readonly [string, number])[]> = {
  sharp: [['nose/nose-point-width-decr', 0.55], ['nose/nose-width1-decr', 0.35], ['nose/nose-scale-depth-incr', 0.3]],
  straight: [['nose/nose-hump-decr', 0.6], ['nose/nose-curve-concave', 0.1]],
  long: [['nose/nose-scale-vert-incr', 0.4], ['nose/nose-point-down', 0.06]],
  wide: [['nose/nose-width1-incr', 0.7], ['nose/nose-nostrils-width-incr', 0.6], ['nose/nose-scale-depth-decr', 0.25]],
  small: [['nose/nose-scale-vert-decr', 0.5], ['nose/nose-volume-decr', 0.5]],
  big: [['nose/nose-volume-incr', 0.6], ['nose/nose-scale-vert-incr', 0.3]],
  hooked: [['nose/nose-hump-incr', 0.8], ['nose/nose-point-down', 0.2]],
};
/** P-17: what MakeHuman's targets do not move, laid on before the smoothing (which softens it into the skin): the eyes standing out
 *  or sunk, with their lids (the brow over them: weightsOf); one corner of the mouth a little higher than the other, as no face is the
 *  same on both sides; for one without a portrait the smile at one corner of its mood 5 and the jaw's muscle of its teeth set, mood 6;
 *  and the groove of an old cut (`nick`: across a cheek, or through a brow), whose paler skin heads.ts paints. In the frame of the
 *  head: metres from the eyes' middle, facing −z (the mouth's front some 3 cm before the eyes, the jaw's sides 4 cm behind them). */
function nudge(q: Float32Array, eyes: number[][], face: Face, seed: number, mood?: number): void {
  const n = q.length / 3, own = (k: number): number => ownOf(seed, k), nameless = mood !== undefined, m0 = mouthOf(q);
  const push = (cx: number, cy: number, r: number, zMax: number, dx: number, dy: number, dz: number, side = 0): void => {
    for (let i = 0; i < n; i++) {
      const x = q[3 * i]!, y = q[3 * i + 1]!, z = q[3 * i + 2]!;
      if (z > zMax || (side && x * side < 0)) continue;
      const d2 = ((x - cx) ** 2 + (y - cy) ** 2) / (r * r);
      if (d2 > 5) continue;
      const k = Math.exp(-d2);
      q[3 * i] += dx * k; q[3 * i + 1] += dy * k; q[3 * i + 2] += dz * k;
    }
  };
  /* the eyes: forward or back by up to 1.6 mm (a portrait's by half as much), the ball and the lids together */
  const out = -depthOf(seed) * (nameless ? 0.0016 : 0.0008);
  for (const e of eyes) { push(e[0]!, e[1]!, 0.014, e[2]! + 0.008, 0, 0, -out, Math.sign(e[0]!)); e[2]! -= out; }
  /* (and over deep eyes the brow's ridge a little forward, softly, by up to 2 mm) */
  const ridge = Math.max(0, depthOf(seed) - 0.2) / 0.8 * (nameless ? 0.002 : 0.001);
  if (ridge > 0) for (const e of eyes) push(e[0]! * 0.9, e[1]! + 0.02, 0.011, e[2]! + 0.006, 0, 0.0003 * ridge / 0.002, -ridge, Math.sign(e[0]!));
  /* the mouth's corners: one a little higher (up to 1.6 mm, a portrait's up to 0.6), and the smile at one corner, up and out */
  const side = own(135) < 0.5 ? -1 : 1, lift = nameless ? 0.0006 + 0.001 * own(136) : 0.0006 * own(136);
  const smile = mood === 5 ? 1 : face.feel === 'laugh' ? (nameless ? 0.8 : 0.4) : 0;
  push(side * 0.025, m0, 0.007, 0.02, side * 0.0012 * smile, lift + 0.0026 * smile, -0.0006 * smile, side);
  /* the lower lip of those without a portrait: flatter than the cage's, which pouts (MakeHuman's own target moves it 2 mm at the most):
     its front drawn back, its middle the most */
  /* (P-17: by 2 to 4.5 mm, and both corners lifted a little: drawn back less, the six read as one family by their pouting lower lip) */
  if (nameless) {
    const flat = 0.002 + 0.0025 * own(142); push(0, m0 - 0.0055, 0.0115, 0.02, 0, 0.0005, flat);
    for (const s of [-1, 1]) push(s * 0.023, m0 - 0.001, 0.0085, 0.02, 0, 0.0026 + 0.0012 * own(143), 0, s);
    /* (and the lips closed at rest: the lower one's top up to the upper's, the middle most; drawn back and its corners lifted, it hung a
       little open, a slack mouth, on many) */
    push(0, m0 - 0.002, 0.012, 0.02, 0, 0.0008, 0);
    /* (and the fold under the lip, which the cage cuts deep, half filled: its shadow under a lit lip read as a pout too) */
    push(0, m0 - 0.0165, 0.0085, 0.02, 0, 0.0004, -(0.0012 + 0.001 * own(144)));
  }
  /* the jaw's muscle under the cheekbone, stood out by the teeth set */
  if (mood === 6 || face.feel === 'anger') for (const s of [-1, 1]) push(s * 0.057, m0 - 0.006, 0.012, 0.075, s * 0.0024, 0.0004, -0.0006, s);
  /* the ears: each one's own size and how far they stand out from the head (both alike), turned about their root and scaled from it;
     the root itself does not move, so the ear stays joined to the head (MakeHuman's ear targets broke it open there) */
  if (nameless) {
    /* (no larger than the cage's: grown, the lobe came down out of what heads.ts takes for the ear, went in under the hair, and was cut off
       straight with a dark notch) */
    /* (P-17: and of three forms: as the cage's; long and narrow, its lobe hanging free; short and round, the lobe grown to the cheek. With
       one form for all, the same ear stood in the same place on six heads) */
    const form = Math.floor(own(172) * 3), tall = form === 1 ? 1.1 : form === 2 ? 0.88 : 1, broad = form === 1 ? 0.9 : form === 2 ? 1.06 : 1;
    const size = 0.88 + 0.13 * own(170), stick = 0.26 * own(171), ca = Math.cos(stick), sa = Math.sin(stick);
    const sm = (x: number, a: number, b: number): number => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    for (let i = 0; i < n; i++) {
      const x = q[3 * i]!, y = q[3 * i + 1]!, z = q[3 * i + 2]!, ax = Math.abs(x), sd = x < 0 ? -1 : 1;
      const m = sm(ax, 0.068, 0.076) * (1 - sm(Math.abs(y - 0.002), 0.036, 0.05)) * sm(z, 0.06, 0.07) * (1 - sm(z, 0.118, 0.128));
      if (m <= 0) continue;
      const dx = (ax - 0.068) * size, dy = (y - 0.002) * size * (y < 0.002 ? tall * (form === 2 ? 0.9 : 1) : tall), dz = (z - 0.09) * size * broad;
      const nx = 0.068 + dx * ca + dz * sa, nz = 0.09 - dx * sa + dz * ca;
      q[3 * i] = x + m * (sd * nx - x); q[3 * i + 1] = y + m * (0.002 + dy - y); q[3 * i + 2] = z + m * (nz - z);
    }
  }
  /* an old cut: a groove of half a millimetre, 3 mm wide, along a line */
  if (face.nick) {
    const s = own(137) < 0.5 ? -1 : 1, [a, b] = cutOf(face.nick, s);
    for (let i = 0; i < n; i++) {
      const x = q[3 * i]!, y = q[3 * i + 1]!, z = q[3 * i + 2]!;
      if (z > 0.03 || x * s < 0) continue;
      const d = fromLine(x, y, a, b);
      if (d < 0.004) q[3 * i + 2] += 0.0005 * Math.exp(-((d / 0.0015) ** 2));
    }
  }
}
/** the line of an old cut on a face (`nick`, figure.ts), on its side `s` (±1): across the cheek below the eye, or through the brow */
export function cutOf(nick: number, s: number): [[number, number], [number, number]] {
  return nick >= 2 ? [[s * 0.022, 0.006], [s * 0.035, 0.042]] : [[s * 0.041, -0.021], [s * 0.064, -0.05]];
}
/** a point's distance from a line between two points */
export function fromLine(x: number, y: number, a: [number, number], b: [number, number]): number {
  const ux = b[0] - a[0], uy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * ux + (y - a[1]) * uy) / (ux * ux + uy * uy)));
  return Math.hypot(x - a[0] - t * ux, y - a[1] - t * uy);
}
/** the side of a face's old cut, by its seed (−1 the head's right, as `cutOf` takes it) */
export const cutSide = (seed: number): number => (ownOf(seed, 137) < 0.5 ? -1 : 1);

/** the line of the mouth: where the lips meet on the face's middle. P-17: one point of the cage, found once on the cage itself and then
 *  followed wherever a face's traits take it. Till then the foremost point between the nose and the chin was taken, and that is the upper
 *  lip on one face, the lower on the next and the chin on a third: up to 27 mm apart, so that the lips' red, the mouth's dark inside, the
 *  moustache's foot and the pushes of `nudge` fell on the wrong part of many faces (a lower lip drawn back fell on the chin) */
let seam = -1;
function seamOf(q: Float32Array, nb: Int32Array[]): number {
  let nose = -1, nz = 1;
  for (let i = 0; i < q.length; i += 3) if (Math.abs(q[i]!) < 0.004 && q[i + 2]! < nz && q[i + 1]! > -0.07 && q[i + 1]! < -0.02) { nz = q[i + 2]!; nose = q[i + 1]!; }
  /* the point on the face's middle, 20 to 34 mm under the nose's tip and on its front, whose neighbours reach furthest in behind it: the
     lip's edge, where the skin turns in to the mouth (on the cage 28 mm under the tip, its neighbour 3.7 mm behind it; over it the corner
     under the nose turns out, not in, and under it the fold over the chin lies under 34 mm) */
  let best = -1, most = 0;
  for (let i = 0; i < q.length / 3; i++) {
    const x = q[3 * i]!, y = q[3 * i + 1]!, z = q[3 * i + 2]!;
    if (Math.abs(x) >= 0.004 || z > -0.022 || y > nose - 0.02 || y < nose - 0.034) continue;
    let back = 0; for (const j of nb[i]!) back = Math.max(back, q[3 * j + 2]! - z);
    if (back > most) { most = back; best = i; }
  }
  return best;
}
function mouthOf(q: Float32Array): number {
  if (seam < 0) { const T = tables(); seam = seamOf(T.base, T.nb); }
  return q[3 * seam + 1]!;
}

/** the skin's colour at each point (as tools/gen_heads.py bakes it for the key people): folds darker, the lips, cheeks and nose warmer,
 *  the bags under the eyes, the inside of the mouth dark, a faint mottle, and with years brown spots */
/* (P-17: `red`, how red the lips are, 1 as they were: all as red, they read as painted; an older or weathered man's paler) */
function tintOf(q: Float32Array, tris: Uint16Array, nb: Int32Array[], mouthY: number, old: number, red = 1, sun = 0): Float32Array {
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
      /* (P-17: the lips a little darker than the skin round them as well as redder: in the skin's own colour a lit lower lip read as a
         swollen roll, a pout) */
      /* (P-17: a march's sun on those who stand under it, browner where it falls, on the nose, the cheekbones and the forehead under the
         hat's foot, and the lids and the throat paler: the same flush all over, a weathered face read as red plastic) */
      if (sun > 0) {
        const tan = sun * Math.min(1, 0.9 * nose + 0.8 * cheek + 0.55 * Math.exp(-((x / 0.05) ** 2 + ((y - 0.03) / 0.012) ** 2)) + 0.3 * Math.exp(-((x / 0.02) ** 2 + ((y - mouthY + 0.03) / 0.01) ** 2)));
        const pale = sun * Math.min(1, Math.exp(-(((ax - 0.034) / 0.012) ** 2 + ((y - 0.004) / 0.005) ** 2)));
        r *= 1 - 0.03 * tan + 0.04 * pale; g *= 1 - 0.07 * tan + 0.05 * pale; b *= 1 - 0.12 * tan + 0.06 * pale;
      }
      r *= 1 + 0.08 * cheek + 0.09 * nose - 0.05 * bags - 0.05 * red * lip; g *= 1 - 0.2 * red * (1 - 0.4 * old) * lip - 0.1 * cheek - 0.08 * nose - 0.12 * bags; b *= 1 - 0.14 * red * (1 - 0.4 * old) * lip - 0.08 * cheek - 0.06 * nose - 0.02 * bags;
    }
    const deep = z - frontAt(x, y);
    /* (only in the face's front half: behind it, at the mouth's height, lies the nape, which was darkened as a mouth's inside: a dark red
       notch with straight edges under the hair, P-15; and only at the lips' own height: above them the nostrils were darkened red too, and
       the red of the lips ran up over the skin under the nose, P-16) */
    /* (P-17: from 1.5 mm behind the front, the lips' wet inside too: when the mouth opens in a laugh or a shout that inside is drawn out
       between the lips, and in the skin's colour it read as pale streaks across the mouth) */
    if (Math.abs(x) < 0.03 && Math.abs(y - mouthY) < 0.009 && deep > 0.0015 && z < 0.01) { const k = Math.min(1, (deep - 0.0015) / 0.004); r *= 1 - 0.62 * k; g *= 1 - 0.74 * k; b *= 1 - 0.72 * k; }
    else if (Math.abs(y) < 0.016 && Math.abs(x) > 0.012 && Math.abs(x) < 0.05 && deep > 0.004 && nz > -0.2 && z < 0.01) { const k = Math.min(1, (deep - 0.004) / 0.006); r *= 1 - 0.25 * k; g *= 1 - 0.32 * k; b *= 1 - 0.3 * k; }
    const mot = Math.sin(x * 97 + 1.3) * Math.sin(y * 83 + 0.7) * Math.sin(z * 71 + 2.1) + 0.5 * Math.sin(x * 211 + y * 173 + z * 157);
    r *= 1 + 0.04 * mot; g *= 1 - 0.03 * mot; b *= 1 - 0.035 * mot;
    const spot = old * Math.max(0, Math.sin(x * 173 + 0.4) * Math.sin(y * 151 + 1.9) * Math.sin(z * 137 + 0.8)) ** 3 * (y > 0.02 || Math.abs(x) > 0.05 ? 1 : 0.3);
    r *= 1 - 0.1 * spot; g *= 1 - 0.2 * spot; b *= 1 - 0.28 * spot;
    out[3 * i] = r; out[3 * i + 1] = g; out[3 * i + 2] = b;
  }
  return out;
}
