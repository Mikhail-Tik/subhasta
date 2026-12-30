/* austerlitz/lines.ts — BOARD AU-2: the author's own words in the sky. First seen, then read: a line comes only when the eyes have come to rest and the viewer has already felt
   the same himself; it goes when something stirs, with a blink, or behind a cloud. It stands in the sky at the height of the far clouds, and the near ones go over it.
   The words are Tolstoy's letter by letter, as printed: Л. Н. Толстой, Собрание сочинений в 20 томах, т. 4, М., 1961 (that edition prints «е» for «ё»); read on the scans of
   pages 380 and 394. A cut is marked with an ellipsis, nothing is retold. The author died in 1910: the text is free. */
import { FACE } from '../ui/bookface';
import { clamp, look, smooth, type Look, type V3 } from './look';

export interface Line {
  text: string; /** seconds of the scene; in the evening, seconds since the eyes were opened */ from: number; to: number; evening?: boolean;
  /** where it stands, from where the eyes rest: across and up, in halves of the view */ at: [number, number];
  /** the place in the book, and the whole of the passage for one who wants to read on */ place: string; page: number; passage: string;
}
export const BOOK = { author: 'Л. Н. Толстой', work: '«Война и мир»', kind: 'роман', edition: 'Собрание сочинений в 20 т., т. 4, М., 1961' } as const;
const XVI = 'том 1, часть 3, глава XVI', XIX = 'том 1, часть 3, глава XIX';
const SKY = 'Над ним не было ничего уже, кроме неба, — высокого неба, не ясного, но все-таки неизмеримо высокого, с тихо ползущими по нем серыми облаками. «Как тихо, спокойно и торжественно, совсем не так, как я бежал, — подумал князь Андрей, — не так, как мы бежали, кричали и дрались; совсем не так, как с озлобленными и испуганными лицами тащили друг у друга банник француз и артиллерист, — совсем не так ползут облака по этому высокому бесконечному небу. Как же я не видал прежде этого высокого неба? И как я счастлив, что узнал его наконец. Да! все пустое, все обман, кроме этого бесконечного неба. Ничего, ничего нет, кроме его. Но и того даже нет, ничего нет, кроме тишины, успокоения. И слава богу!..»';
const LATE = 'Но он слышал эти слова, как бы он слышал жужжание мухи. Он не только не интересовался ими, но он и не заметил, а тотчас же забыл их. Ему жгло голову; он чувствовал, что он исходит кровью, и он видел над собою далекое, высокое и вечное небо.';
export const LINES: readonly Line[] = [
  /* he has found the rift in the grey and stays there; it goes when the stem springs */
  { text: 'Над ним не было ничего уже, кроме неба…', from: 14.5, to: 20.2, at: [0, 0.2], place: XVI, page: 380, passage: SKY },
  /* he has been down to the grass and has come back */
  { text: 'Как же я не видал прежде этого высокого неба?', from: 27, to: 32.8, at: [0, 0.2], place: XVI, page: 380, passage: SKY },
  { text: 'Да! все пустое, все обман, кроме этого бесконечного неба.', from: 43.2, to: 49.2, at: [0, 0.2], place: XVI, page: 380, passage: SKY },
  { text: '…он видел над собою далекое, высокое и вечное небо.', from: 5, to: 11, evening: true, at: [0, -0.10], place: XIX, page: 394, passage: LATE },
];
/** the line that stands in the sky now, how far it has come and how far it has gone, 0..1 */
export function said(t: number, day: number, open: number, shut: number): { line: Line; come: number; gone: number } | null {
  if (shut > 0.9 && day > 0) return null;
  const eve = day > 0.5, s = eve ? open : t, line = LINES.find((l) => !!l.evening === eve && s > l.from && s < l.to + 1.3);
  return line ? { line, come: clamp((s - line.from) / 3.4), gone: Math.max(clamp((s - line.to) / 1.2), smooth(0.3, 0.9, shut)) } : null;
}

/** How a line is set for a window of this shape: its rows, and an em as a part of the window's height. A phone held upright gets short rows and larger letters. */
/** the marks that hang outside the row, before it and after it, so that the words themselves stand in the middle */
export const hang = (row: string): [string, string] => [/^…/.exec(row)?.[0] ?? '', /[,.…!?]$/.exec(row)?.[0] ?? ''];
/** ems: from row to row, the air round the words, what is let in between the letters: a white letter on the light needs more room than a black one on paper */
export const LEADING = FACE.leading, AIR = 1.5, TRACK = FACE.track;
export function set(text: string, aspect: number): { rows: string[]; em: number } {
  const tall = aspect < 1, em = FACE.size * (tall ? 0.108 * aspect : Math.min(0.081, 0.072 * aspect)), most = tall ? 17 : 27;
  const words = text.split(' '), n = Math.ceil(text.length / most); let best: string[] = [text], cost = Infinity;
  /* the rows as even as can be, better cut at a comma; a little word does not stay alone at the end of a row */
  const cut = (i: number, left: number, rows: string[]): void => {
    if (left === 1) { const all = [...rows, words.slice(i).join(' ')], c = all.reduce((s, r, k) => s + Math.max(0, r.length - most) ** 2 * 9 + (r.length - text.length / n) ** 2 + (k < all.length - 1 ? (/[,.!?]$/.test(r) ? -140 : 0) + (/(^| )(не|и|в|по|я|ни|с)$/i.test(r) ? 40 : 0) : 0), 0); if (c < cost) { cost = c; best = all; } return; }
    for (let j = i + 1; j <= words.length - left + 1; j++) cut(j, left - 1, [...rows, words.slice(i, j).join(' ')]);
  };
  /* a row that could not be made shorter: all the letters a little smaller, so that nothing comes to the edge */
  cut(0, n, []); return { rows: best, em: em * Math.min(1, most / Math.max(...best.map((r) => r.length))) };
}

/** where in the world the line stands: what the sky's shader is told. `size` the picture of the words in ems, across and up. */
export interface Told { wordRight: V3; wordUp: V3; wordAhead: V3; word: [number, number]; /** how far come, how far gone, light 0 … dark 1 */ told: [number, number, number, number] }
export const NOTHING: Told = { wordRight: [1, 0, 0], wordUp: [0, 0, 1], wordAhead: [0, 1, 0], word: [1, 1], told: [0, 1, 0, 0] };
export function told(s: { line: Line; come: number; gone: number }, t: number, day: number, aspect: number, size: [number, number], calm = 1, ink = 0): Told {
  /* the place is where his own eyes rest while it stands, not where they are at this moment: it is a thing in the sky */
  const { line } = s, rest: Look = look(line.evening ? 53 : line.from + 1.5, day > 0.5 ? 1 : 0, 0, aspect, { x: 0, y: 0 }, calm), v = rest.wide[1], em = set(line.text, aspect).em * 2 * v;
  const go = calm * 0.0016 * (line.evening ? 0 : t - line.from), a = [0, 1, 2].map((k) => rest.ahead[k]! + rest.right[k]! * line.at[0] * rest.wide[0] + rest.up[k]! * line.at[1] * v + [-0.6, 0, -0.8][k]! * go) as V3, l = Math.hypot(...a);
  const ahead: V3 = [a[0] / l, a[1] / l, a[2] / l], d = rest.right[0] * ahead[0] + rest.right[1] * ahead[1] + rest.right[2] * ahead[2], r = [0, 1, 2].map((k) => rest.right[k]! - ahead[k]! * d) as V3, m = Math.hypot(...r), right: V3 = [r[0] / m, r[1] / m, r[2] / m];
  const up: V3 = [right[1] * ahead[2] - right[2] * ahead[1], right[2] * ahead[0] - right[0] * ahead[2], right[0] * ahead[1] - right[1] * ahead[0]];
  return { wordRight: right, wordUp: up, wordAhead: ahead, word: [size[0] * em / 2, size[1] * em / 2], told: [s.come, s.gone, ink, 0] };
}
