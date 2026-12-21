/* core/address.ts — what a link after «#» asks for, read without the page: the forms the page has written over time and still
   opens. main.ts decides what to do with each; here only the reading, so every form is held by a test (tests/hardening.test.ts).

     #read-<id>, #film-<id>           a place's reading or its film (a ground route, or one of the reading-only places)
     #links-<kind>-<id>               «Связи» of a thing of the cartridge
     #film, #film-<battle>            straight into a battle's film on its measured ground
     #ground, #ground-<battle>[-HHMM][-<eyes>]   the old form of a ground's link (the new one is core/groundAddress.ts)
     #plan-<battle>[-HHMM]            a battle's plan
     #scene-<id>                      a scene after a painting
   Letters, digits and hyphens only: the only fragment an artifact's link keeps. */

/** a battle's id: letters and digits, with the year of its season where two seasons share a name (paris-1812, senate-1825) */
const BATTLE = '[a-z][a-z0-9]*(?:-18(?:12|25))?';

export type Address =
  | { kind: 'place'; how: 'read' | 'film'; id: string }
  | { kind: 'links'; ref: { kind: string; id: string } }
  | { kind: 'film'; battle?: string }
  | { kind: 'ground'; battle?: string; time?: string; eyes: string }
  | { kind: 'plan'; battle: string; time?: string }
  | { kind: 'scene'; id: string };

/** The places, other than the forms below, that a link may name before the page has looked them up. */
export function readPlace(hash: string): Extract<Address, { kind: 'place' }> | null {
  const m = /^#(read|film)-([a-z][a-z0-9-]*)$/.exec(hash);
  return m ? { kind: 'place', how: m[1] === 'film' ? 'film' : 'read', id: m[2]! } : null;
}

/** Everything a link may ask for once the globe is up; several at once never (each form has its own head). */
export function readAddress(hash: string): Address | null {
  const links = /^#links-([a-z]+)-([a-z0-9-]+)$/.exec(hash);
  if (links) return { kind: 'links', ref: { kind: links[1]!, id: links[2]! } };
  const film = /^#film(?:-([a-z][a-z0-9]*))?$/.exec(hash);
  if (film) return film[1] ? { kind: 'film', battle: film[1] } : { kind: 'film' };
  const ground = new RegExp(`^#ground(?:-(${BATTLE}))?(?:-(\\d{4}))?(?:-([a-z]+))?$`).exec(hash);
  if (ground) {
    const out: Extract<Address, { kind: 'ground' }> = { kind: 'ground', eyes: ground[3] ?? '' };
    if (ground[1]) out.battle = ground[1];
    if (ground[2]) out.time = ground[2];
    return out;
  }
  const plan = new RegExp(`^#plan-(${BATTLE})(?:-(\\d{4}))?$`).exec(hash);
  if (plan) return plan[2] ? { kind: 'plan', battle: plan[1]!, time: plan[2] } : { kind: 'plan', battle: plan[1]! };
  const scene = /^#scene-([a-z0-9-]+)$/.exec(hash);
  if (scene) return { kind: 'scene', id: scene[1]! };
  return null;
}
