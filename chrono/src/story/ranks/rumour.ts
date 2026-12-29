/* story/ranks/rumour.ts — BOARD F-44, a private's day: a rumour goes along the rank and comes to the viewer.

   A private knows what he has seen with his own eyes and what has come to him along the rank — nothing else. So: the man on
   his left tells him a thing; he may pass it on to the man on his right or keep it; then he is asked about it and may answer only
   with what he has (seen it himself — heard of it — nothing). What the others say after depends on what he did; what happened on
   the field does not: no word of his changes the battle.

   The words are the battle's data (data/stories/ranks-<battle>.ts) and are composed — the author's leave of 28 December 2026, for
   short everyday phrases marked «реконструкция». Here is only the reckoning, pure and tested (tests/rank-rumour.test.ts): what is
   said and what he may choose at a second of the scene, given what he remembers. */

/** What the viewer has: things seen with his own eyes, things heard along the rank, what he did with each rumour and what he
 *  answered when asked (by the rumour's id and its turn — a rumour may come round again). */
export interface Memory { seen: string[]; heard: string[]; passed: Record<string, boolean>; answered: Record<string, string> }
export const fresh = (): Memory => ({ seen: [], heard: [], passed: {}, answered: {} });

/** A line and whose it is (a figure of the scene). */
export interface Line { who: string; text: string }
export interface Rumour {
  id: string;
  /** the thing it tells of: what he has `heard` once it has come to him, and has `seen` once he has looked at it himself */
  fact: string;
  /** it comes round every so many seconds of the scene */
  round: number;
  /** the second (of the round) his neighbour has said it to him */
  heard: number;
  /** his turn: between these seconds he may say it on to `who` — `say` — or keep it — `keep`; let the time pass and it is kept */
  pass: { who: string; from: number; to: number; say: string; keep: string };
  /** what is said after, by whether he passed it on */
  after: { who: string; from: number; to: number; passed: string; kept: string }[];
  /** then `who` asks him. `answers`: what he may say, each needing that he has seen the thing or has heard of it; `silent`: saying
   *  nothing, and what he gets for it */
  ask: { who: string; from: number; to: number; line: string; answers: { id: string; needs: 'seen' | 'heard'; say: string; reply: string }[]; silent: { say: string; reply: string } };
  /** whom he must have looked at to have seen it: a figure near by, and how near the middle of his sight (degrees); `near`: when that one is
   *  within `reach` metres of him, a look so much wider is enough — he is before his eyes */
  sight: { who: string; within: number; near?: { reach: number; within: number } };
  /** then the thing itself comes by, whatever he did: between these seconds `who` says a word to him about it — by what he had answered when he
   *  was asked (`saw`, `heard`; `silent` if he said nothing or was not asked), or `missed` if even now he has not looked at it */
  met?: { who: string; from: number; to: number; saw: string; heard: string; silent: string; missed: string };
}

/** which turn of the rumour a second falls in, and the second within it */
export const turnOf = (r: Rumour, t: number): { turn: number; u: number } => { const turn = Math.floor(Math.max(0, t) / r.round); return { turn, u: Math.max(0, t) - turn * r.round }; };
const key = (r: Rumour, turn: number): string => `${r.id}#${turn}`;

/** He has heard it once his neighbour has said it to him. */
export function hears(r: Rumour, m: Memory, t: number): Memory {
  return t >= 0 && turnOf(r, t).u >= r.heard && !m.heard.includes(r.fact) ? { ...m, heard: [...m.heard, r.fact] } : m;
}
/** He has seen the thing itself. */
export const sees = (r: Rumour, m: Memory): Memory => (m.seen.includes(r.fact) ? m : { ...m, seen: [...m.seen, r.fact] });

export interface Choice { kind: 'pass' | 'ask'; who: string; options: { id: string; label: string }[] }
export interface Now { lines: Line[]; choice: Choice | null }

/** What is said at second `t` because of what he did, and what he may choose now. */
export function nowOf(r: Rumour, m: Memory, t: number): Now {
  if (t < 0) return { lines: [], choice: null };
  const { turn, u } = turnOf(r, t), k = key(r, turn), lines: Line[] = [];
  const did = m.passed[k], passed = did === true;
  let choice: Choice | null = null;
  if (u >= r.pass.from && u < r.pass.to && did === undefined && u >= r.heard) choice = { kind: 'pass', who: r.pass.who, options: [{ id: 'pass', label: r.pass.say }, { id: 'keep', label: r.pass.keep }] };
  for (const a of r.after) if (u >= a.from && u < a.to) lines.push({ who: a.who, text: passed ? a.passed : a.kept });
  const said = m.answered[k];
  if (u >= r.ask.from && u < r.ask.to + (said === undefined ? 0 : 5)) {
    if (said === undefined) {
      lines.push({ who: r.ask.who, text: r.ask.line });
      choice = { kind: 'ask', who: r.ask.who, options: [...answersOf(r, m).map((a) => ({ id: a.id, label: a.say })), { id: '', label: r.ask.silent.say }] };
    } else lines.push({ who: r.ask.who, text: said === '' ? r.ask.silent.reply : r.ask.answers.find((a) => a.id === said)?.reply ?? r.ask.silent.reply });
  }
  /* the thing itself has come by: what is said of it goes by what he answered before, and by whether he has looked */
  if (r.met && u >= r.met.from && u < r.met.to) lines.push({ who: r.met.who, text: !m.seen.includes(r.fact) ? r.met.missed : said === 'saw' ? r.met.saw : said === 'heard' ? r.met.heard : r.met.silent });
  return { lines, choice };
}
/** The answers that are his to give: only what he has seen or heard. */
export const answersOf = (r: Rumour, m: Memory): Rumour['ask']['answers'] => r.ask.answers.filter((a) => (a.needs === 'seen' ? m.seen.includes(r.fact) : m.heard.includes(r.fact)));

/** He makes his choice at second `t`: `pass`/`keep` in his turn, an answer's id (or '' for silence) when asked. Null where the
 *  choice is not his now — a thing he has neither seen nor heard cannot be said. */
export function choose(r: Rumour, m: Memory, t: number, id: string): Memory | null {
  const c = nowOf(r, m, t).choice;
  if (!c || !c.options.some((o) => o.id === id)) return null;
  const k = key(r, turnOf(r, t).turn);
  return c.kind === 'pass' ? { ...m, passed: { ...m.passed, [k]: id === 'pass' } } : { ...m, answered: { ...m.answered, [k]: id } };
}

/** The memory as a short string (the session keeps it) and back; what cannot be read is a fresh one. */
export const encode = (m: Memory): string => JSON.stringify([m.seen, m.heard, m.passed, m.answered]);
export function decode(s: string | null | undefined): Memory {
  try {
    const a = JSON.parse(s ?? '') as unknown;
    if (!Array.isArray(a) || a.length !== 4) return fresh();
    const [seen, heard, passed, answered] = a as [unknown, unknown, unknown, unknown];
    const words = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : []);
    const rec = <T>(v: unknown, ok: (x: unknown) => x is T): Record<string, T> => (v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v as Record<string, unknown>).filter((e): e is [string, T] => ok(e[1]))) : {});
    return { seen: words(seen), heard: words(heard), passed: rec(passed, (x): x is boolean => typeof x === 'boolean'), answered: rec(answered, (x): x is string => typeof x === 'string') };
  } catch { return fresh(); }
}
