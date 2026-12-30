/* field3d/shared/colours.ts — BOARD L-99: the colours over the battalions. Whose colour it is, how many a battalion has, what is on the cloth, and where
   the men stand who carry it and keep it.
   The sources (data/research/v98/colours_1812.json, every page checked):
     · Russia — «Военная энциклопедия» (Sytin, 1911–1915), «Знамя»: two to a battalion from 1802, one from 1814; a square of silk two arshins wide on a pole
       of four and a half, a spearhead with the eagle cut through it, silver tassels. The pattern of 1797 (an orange round, a black eagle with raised wings and
       the arms of Moscow, a green laurel about it), which the old regiments kept, and that of Alexander's time (the laurel along the seam of the round, golden
       ciphers in the corners); the regiment's own colour white, the others coloured; the light infantry had none;
     · France — the decree in Bardin's Mémorial, 1809, p. 33 (one eagle to a regiment, two men beside it; every other battalion an ensign); Manuel
       d'infanterie, 1813, pp. 209–210 (the eagle with the first battalion, what is embroidered on its cloth; the ensigns: the 2nd battalion white, the 3rd
       red, the 4th blue); the three upright stripes of 1812 — «Знамя» again;
     · the place — Règlement of 1 August 1791, p. 10 (in the front rank, a corporal on either side), p. 245 (six paces ahead of a battalion that goes
       forward, the heel of the pole at the hip) and the firings (it goes back to the level of the third rank).
   Ours, a reconstruction: which regiment has which cloth and which dye, how a battalion of the scheme is counted into regiments, the Russians' places (after
   the French regulation), the size of the French cloth and poles, how the silk hangs. The allies of France, whose colours no source read here describes, have none.
   No three.js here: data and functions of the second. */
import { SQUARE } from './square';
import type { Formation } from '../crowd';

/** what is on the cloth: the pattern of 1797, that of Alexander I, the French eagle's three stripes, a battalion's plain ensign */
export const CLOTH = { paul: 0, alexander: 1, eagle: 2, ensign: 3 } as const;
export interface Banner { cloth: number; /** the dyes (DYES) of the cross and of the corners; an ensign's one dye is `cross` */ cross: number; corner: number }
/** the dyes of old silk, ours (the article says only that they were of every kind, almost to each regiment its own); 0 — white */
export const DYES = ['#e4dfd0', '#8f2b2a', '#2f5a3e', '#c79f3b', '#6f93b3', '#7a5a86', '#2f3f6b', '#b5653a', '#2b2a2c'] as const;
export const WHITE = 0, RED = 1, BLUE = 6;

const ARSHIN = 0.7112;
/** m: the side of the cloth, the pole, how far under its end the cloth is nailed. The Russian by the article (the space under the spear is ours); the French sizes are ours */
export const SIZE = { russia: { side: 2 * ARSHIN, pole: 4.5 * ARSHIN, under: 0.09 }, eagle: { side: 0.84, pole: 2.55, under: 0.1 }, ensign: { side: 0.62, pole: 2.15, under: 0.02 } } as const;

/** Allies of France: what their colours were no source read here says */
const FOREIGN = /польск|вестфал|вюртем|португ|саксон|баденс|итальян|голланд|баварс|прусс|австр|хорват|испан|швейцар|Клапаред|Жирар/i;
/** How many of the battalions of a unit so named have colours, 0…1: jaegers have none, nor battalions put together of others' companies (no source); a division is of four
 *  regiments of the line and two of jaegers (so the 26th and the 12th at Smolensk, by the records of the place), a division of grenadiers of grenadiers alone. */
export function lineShare(name: string, level: string): number {
  if (/сводн|ополчен|дружин|казач|казак/i.test(name)) return 0;
  const big = level === 'division' || level === 'corps' || level === 'army';
  const m = /егерск/i.exec(name);
  if (m && !(big && /дивизи[яи]|корпус|армия/.test(name.slice(0, m.index)))) {
    /* the regiments named before the word: «Полтавский, 5-й и 42-й егерские» — one of the line and two of jaegers */
    const before = name.slice(0, m.index), jaegers = Math.max(1, (before.match(/\d+-й/g) ?? []).length), line = (before.match(/[А-ЯЁ][а-яё]+(?:ский|цкий)(?=[\s,])/g) ?? []).length;
    return line / (line + jaegers);
  }
  return big && !/гренадер/i.test(name) ? 2 / 3 : 1;
}
/** The colours of the k-th battalion of a unit in a year; none where the sources say there were none, or say nothing. `lot` — a number of the unit's own, 0…1 */
export function coloursOf(u: { side: string; arm: string; name: string; level: string }, year: number, k: number, lot: number): Banner[] {
  if (u.arm !== 'infantry' && u.arm !== 'guard' && u.arm !== 'grenadiers') return [];
  if (u.side === 'russia') {
    if (year < 1802 || year > 1825) return [];
    const share = lineShare(u.name, u.level), n = Math.floor((k + 1) * share + 1e-6) - 1;
    if (n < 0 || n < Math.floor(k * share + 1e-6)) return [];
    /* two battalions of the regiment in the field; the regiment's own white colour is with the first of them */
    const reg = Math.floor(n / 2), draw = (q: number): number => { const s = Math.sin((lot * 97 + reg * 3.7 + q) * 127.1) * 43758.5453; return s - Math.floor(s); };
    /* the old regiments under the cloths of Paul's time, the newer ones under those of Alexander's: whose is whose is ours */
    const old = year < 1803 || draw(1) < 0.6, dye = 1 + Math.floor(draw(2) * (DYES.length - 1)), other = 1 + ((dye + Math.floor(draw(3) * (DYES.length - 2))) % (DYES.length - 1));
    const own: Banner = old ? { cloth: CLOTH.paul, cross: WHITE, corner: other } : { cloth: CLOTH.alexander, cross: WHITE, corner: WHITE };
    const rest: Banner = old ? { cloth: CLOTH.paul, cross: dye, corner: other } : { cloth: CLOTH.alexander, cross: dye, corner: WHITE };
    const all = n % 2 === 0 ? [own, rest] : [rest, rest];
    return year < 1814 ? all : [rest];
  }
  if (u.side === 'coalition') {
    /* the cloth of 1812; what an eagle bore before, the sources read here do not say */
    if (year !== 1812 && year !== 1813 || FOREIGN.test(u.name)) return [];
    const n = k % 4;
    return [n === 0 ? { cloth: CLOTH.eagle, cross: WHITE, corner: WHITE } : { cloth: CLOTH.ensign, cross: [WHITE, RED, BLUE][n - 1]!, corner: WHITE }];
  }
  return [];
}
const FR_ENSIGN = ['белый', 'красный', 'синий'] as const;
/** What the card says of a battalion's colours, and its sources; null where there is nothing to say */
export function coloursTold(l: readonly Banner[] | undefined, u: { side: string; arm: string; name: string; level: string }, year: number): { text: string; note: string } | null {
  const place = 'Место знамени в строю — по французскому уставу 1 августа 1791 г., с. 10, 150, 157–158, 245; для русского батальона — реконструкция по нему.';
  if (l?.length && u.side === 'russia') {
    const white = l[0]!.cross === WHITE, old = l[0]!.cloth === CLOTH.paul;
    return { text: `${l.length === 2 ? white ? 'два при батальоне: белое полковое и цветное' : 'два при батальоне, оба цветные' : 'одно при батальоне'}; шёлк 1,42 × 1,42 м, древко 3,2 м`,
      note: `Знамёна: ${old ? 'образец 1797 года — оранжевый круг, чёрный двуглавый орёл с московским гербом, зелёный лавр' : 'по образцу 1800 года, с вензелями Александра I'}; два при батальоне с 1802 года, одно — с 1814-го («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Реконструкция: какой из образцов и какие цвета были у этого полка, источник не называет. ${place}` };
  }
  if (l?.length) {
    const eagle = l[0]!.cloth === CLOTH.eagle;
    return { text: eagle ? 'орёл полка — при его первом батальоне, полотнище в три полосы' : `значок батальона — ${FR_ENSIGN[[WHITE, RED, BLUE].indexOf(l[0]!.cross as 0)]}, без надписи`,
      note: `Знамёна: орёл один на полк, при первом батальоне; у прочих батальонов — значки: у второго белый, у третьего красный, у четвёртого синий (Manuel d’infanterie, Париж, 1813, с. 209–210; Mémorial de l’officier d’infanterie, т. 1, Париж, 1809, с. 33). Три вертикальные полосы — «Военная энциклопедия», статья «Знамя». Реконструкция: счёт батальонов части, размер полотнища и древка, синяя полоса у древка; номер полка на полотнище не написан — мы его не знаем. ${place}` };
  }
  /* an infantry division's third pair of battalions, and the regiments of jaegers */
  const light = u.side === 'russia' && year >= 1802 && year < 1826 && (u.arm === 'infantry' || u.arm === 'guard') && !/сводн|ополчен|дружин|казач|казак/i.test(u.name);
  return light ? { text: 'нет: этот батальон — егерский, лёгкой пехоте знамён не давали', note: 'Знамёна: лёгкая пехота их не имела («Военная энциклопедия», СПб., 1911–1915, статья «Знамя»). Какие батальоны части считать егерскими — условная схема: в пехотной дивизии два егерских полка из шести.' } : null;
}
/** one number for the shader: up to two colours */
export const packColours = (l: readonly Banner[]): number => l.reduce((n, b, i) => n + (1 + b.cloth * 100 + b.cross * 10 + b.corner) * (i ? 1000 : 1), 0);

/** Who stands with the colours: the bearers side by side and a guard on either side of them */
export const partyOf = (l: readonly Banner[] | undefined): number => (l?.length ? l.length + 2 : 0);
/** where the party stands in the line, m behind the front: with the front rank; at the firings, level with the third rank; six paces ahead of a battalion that goes forward (1791) */
export const POST = { rank: 0, ahead: -6 * 0.65, shift: 10, room: 10, side: 1.1 } as const;
/** the front of the party, m to either side of its middle; the middle stands between two files */
export const partyMid = (form: Formation, alive: number, g: { ranks: number; fileSpacing: number; columnFiles: number }): number => (form === 'line' ? Math.ceil(alive / Math.max(g.ranks, 1)) : Math.min(Math.max(g.columnFiles, 1), Math.ceil(alive / Math.max(g.ranks, 1)))) % 2 ? -g.fileSpacing / 2 : 0;
const sstep = (a: number, b: number, v: number): number => { const k = Math.min(1, Math.max(0, (v - a) / (b - a))); return k * k * (3 - 2 * k); };
/** L-99: the files close up to either side and leave the party its place in the rank it stands in: a man's place across the front, m. `z` — how far behind the front he
 *  stands, `lead` — how far the party does. The front keeps its length. The figures' shader reckons the same (`madeWay`): keep the two in step. */
export function madeWay(form: Formation, x: number, z: number, alive: number, g: { ranks: number; fileSpacing: number; columnFiles: number }, party: number, lead: number): number {
  if (party < 1 || (form !== 'line' && form !== 'column')) return x;
  const c = partyMid(form, alive, g), u = x - c, at = form === 'line' ? lead : POST.rank;
  return x + (u < 0 ? -1 : 1) * party * 0.5 * g.fileSpacing * Math.max(0, 1 - Math.abs(u) / POST.room) * sstep(z - 0.55, z - 0.05, at);
}
/** The place of the j-th of the party (the bearers first, then the guard on the right and the one on the left); null where the formation shows none. On the road beside the
 *  column, about its middle; in a square, inside it (both ours). */
export function partyPlace(form: Formation, j: number, party: number, companies: number, alive: number, g: { ranks: number; fileSpacing: number; rankSpacing: number; columnFiles: number }, lead: number): { x: number; z: number } | null {
  const nb = party - 2, sf = g.fileSpacing, across = (j < nb ? (nb - 1) / 2 - j : j === nb ? (nb + 1) / 2 : -(nb + 1) / 2) * sf;
  if (form === 'line' || form === 'column') return { x: partyMid(form, alive, g) + across, z: form === 'line' ? lead : POST.rank };
  if (form === 'square') return { x: across * 1.3, z: SQUARE.colours };
  if (form === 'march') {
    const len = (Math.ceil(alive / 8) * Math.max(g.rankSpacing * 2, 1.3)) / companies, o = j < nb ? j + 1 : j === nb ? 0 : nb + 1;
    return { x: 3.5 * Math.max(sf, 0.7) + 1.1, z: (Math.floor(companies / 2) + 0.25) * len + o * POST.side };
  }
  return null;
}

const f = (x: number): string => (Number.isInteger(x) ? x.toFixed(1) : String(+x.toFixed(5)));
/** The same two in the shader. g, h: the unit's texels 1 and 4 (files, ranks, their spacing; the column's files); `C`: its companies */
export const PARTY_GLSL = /* glsl */ `
float partyMid(float form, float alive, vec4 g, vec4 h) { return mod(form < 0.5 ? ceil(alive / max(g.y, 1.0)) : min(max(h.x, 1.0), ceil(alive / max(g.y, 1.0))), 2.0) > 0.5 ? -0.5 * g.z : 0.0; }
float madeWay(float form, vec2 a, float alive, vec4 g, vec4 h, float party, float lead) {
  if (party < 0.5 || form > 1.5) return a.x;
  float u = a.x - partyMid(form, alive, g, h), at = form < 0.5 ? lead : ${f(POST.rank)};
  return a.x + (u < 0.0 ? -1.0 : 1.0) * party * 0.5 * g.z * max(0.0, 1.0 - abs(u) / ${f(POST.room)}) * smoothstep(a.y - 0.55, a.y - 0.05, at);
}
vec4 partyPlace(float form, float j, float party, float C, float alive, vec4 g, vec4 h, float lead) {
  float nb = party - 2.0, across = (j < nb - 0.5 ? (nb - 1.0) * 0.5 - j : j < nb + 0.5 ? (nb + 1.0) * 0.5 : -(nb + 1.0) * 0.5) * g.z, R = max(g.y, 1.0);
  if (form < 1.5) return vec4(partyMid(form, alive, g, h) + across, form < 0.5 ? lead : ${f(POST.rank)}, 0.0, R);
  if (form < 2.5) return vec4(across * 1.3, ${f(SQUARE.colours)}, 0.0, R);
  if (form > 3.5 && form < 4.5) {
    float len = ceil(alive / 8.0) * max(g.w * 2.0, 1.3) / C, o = j < nb - 0.5 ? j + 1.0 : j < nb + 0.5 ? 0.0 : nb + 1.0;
    return vec4(3.5 * max(g.z, 0.7) + 1.1, (floor(C * 0.5 + 0.01) + 0.25) * len + o * ${f(POST.side)}, 0.0, R);
  }
  return vec4(0.0, 0.0, 0.0, -1.0);
}
`;

/** How the bearer holds the pole: its heel at the right hip (before the joints of the trunk turn), how it leans, where the hands are on it, m from the heel */
export const HOLDS = { heel: [0.165, 0.955, -0.165], lean: -0.05, onward: -0.1, aside: -0.03, right: 0.47, left: 0.13 } as const;
