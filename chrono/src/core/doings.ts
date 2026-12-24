/* core/doings.ts — what the people of a 1:1 scene are busy with, brought from the research records to the figures (BOARD R-13 → H-2).

   The records (data/research/v90/doings, tools/gen_doings.py) say who does what, with whom and by which page; the scenes' own files stay
   as their lanes wrote them. Here a row becomes a doing of its figure (schema 2.19, types/sandbox.ts): its act, the thing in the hand, its
   words with their source and its evidence — a guess from the surroundings is a reconstruction and says so. A scene that gives a figure
   doings of its own keeps them. Pure functions, no renderer (tests/doings.test.ts). */
import type { Act, Doing, Figure, Prop, RoomScene } from '../types/sandbox';
import type { Provenance } from '../types/chronoglobe';

export interface DoingRow { what: string; act: Act; who: string[]; with?: string[]; holds?: string; goal?: string; mind?: string; says?: string; source: Provenance; ours?: boolean; why?: string }

/** the words of the records for a thing in the hand, and the things the engine has (field3d/room/handthings.ts) */
const THINGS: [RegExp, Prop][] = [[/папирос|самокрут|сигар|papiros/i, 'cigarette'], [/трубк/i, 'pipe'], [/стакан|самовар|samovar/i, 'glass'], [/чашк/i, 'cup'], [/поднос/i, 'tray'], [/хлеб|chai|obed|булк/i, 'bread'], [/перо|pero|ручк|карандаш/i, 'pen'],
  [/гармон/i, 'accordion'], [/винтовк|ружь/i, 'rifle'], [/метл/i, 'broom'], [/кочерг/i, 'poker'], [/трубка телефон/i, 'receiver'], [/pyaltsy|пяльц|иголк|шить/i, 'needle'], [/marka|деньг|монет|рубл/i, 'coins'], [/башмак|сапог/i, 'hammer'], [/шапк|фуражк/i, 'cap'],
  [/книг|knigi|evangelie/i, 'book'], [/газет|extrablatt/i, 'newspaper'], [/листок|listok|бумаг|записк|zapiska|zayavlenie|protokol|\bakt\b/i, 'paper'], [/икон|ikona/i, 'icon'], [/флаг|flag/i, 'flag'], [/хоругв|khorugv/i, 'horugv']];
/** a record may name the thing as the engine does; `none` leaves the hands of an act empty */
const PLAIN: ReadonlySet<string> = new Set<Prop>(['none', 'charka', 'cap', 'paper', 'book', 'pipe', 'coins', 'cup', 'spoon', 'poker', 'watch']);
/** the acts in which the hands need the thing: without one they would be empty in the air */
const NEEDS = new Set<Act>(['hold', 'carry', 'carry-two']);
const SPOKEN = new Set<Act>(['talk', 'shout', 'argue', 'read-aloud', 'sell', 'sing']);

export function thingOf(row: Pick<DoingRow, 'act' | 'holds'>): Prop | undefined {
  if (!row.holds) return undefined;
  if (PLAIN.has(row.holds)) return row.holds as Prop;
  const hit = THINGS.find(([re]) => re.test(row.holds!));
  return hit?.[1];
}

/** The scene with its people at their doings; the same scene where there are none. */
export function withDoings(scene: RoomScene, rows: readonly DoingRow[] | undefined): RoomScene {
  if (!rows?.length || !scene.people) return scene;
  const given = new Map<string, Doing[]>(), by = new Map(scene.people.map((f) => [f.id, f])), sources = new Set(scene.sources.map((s) => s.id));
  for (const r of rows) {
    if (!sources.has(r.source.sourceId)) continue;
    for (const id of r.who) {
      const f = by.get(id);
      if (!f || f.does) continue;
      const near = (r.with ?? []).map((w) => by.get(w)).find((w): w is Figure => !!w && w.id !== id && w.space === f.space), thing = thingOf(r);
      /* what is said is his whose doing is a speaking one; a listener's row holds the words of the one listened to */
      const says = r.says && (SPOKEN.has(r.act) || !near) && r.who.length === 1 ? r.says : undefined;
      const act: Act = NEEDS.has(r.act) && !thing ? 'wait' : r.act;
      given.set(id, [...(given.get(id) ?? []), { act,
        note: { text: r.what.endsWith('.') ? r.what : r.what + '.', provenance: [r.source], evidence: r.ours ? 'reconstruction' : 'mentioned', ...(r.why ? { basis: r.why } : {}) },
        ...(near ? { with: near.id } : {}), ...(thing ? { holds: thing } : {}), ...(r.goal ? { goal: r.goal } : {}), ...(r.mind ? { mind: r.mind } : {}), ...(says ? { says } : {}) }]);
    }
  }
  return given.size ? { ...scene, people: scene.people.map((f) => (given.has(f.id) ? { ...f, does: given.get(f.id)! } : f)) } : scene;
}
