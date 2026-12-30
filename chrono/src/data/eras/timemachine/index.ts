/* The time machine's 1:1 scenes beyond the cartridge (field3d/room, types/sandbox.ts). Small on purpose: the page's shell imports
   it; each scene's data is a part of the page fetched only when the scene is opened, so the first screen carries none of them.
   A scene is one file of data in this folder, one line in ROOM_SCENES and one route in data/eras/index.ts GROUND_ROUTES. */

import type { GroundRoute } from '../index';
import type { RoomScene } from '../../../types/sandbox';
import { withStories, type Tales } from '../../../core/stories';
import { withDoings, type DoingRow } from '../../../core/doings';

const FILES: Readonly<Record<string, () => Promise<RoomScene>>> = {
  'lomonosov-lab-1752': () => import('./lomonosov-1752').then((m) => m.lomonosov1752),
  'erebuni-782bc': () => import('./erebuni-782bc').then((m) => m.erebuni782),
  'rome-forum': () => import('./rome-forum').then((m) => m.romeForum),
  'moscow-university-1755': () => import('./moscow-1755').then((m) => m.moscow1755),
  'marx-london': () => import('./marx-london').then((m) => m.marxLondon),
  'mendeleev-1869': () => import('./mendeleev-1869').then((m) => m.mendeleev1869),
  'tauride-duma-1906': () => import('./tauride-duma-1906').then((m) => m.taurideDuma1906),
  'winter-palace-1914': () => import('./winter-palace-1914').then((m) => m.winterPalace1914),
  'petrograd-1917': () => import('./petrograd-1917').then((m) => m.petrograd1917),
  'bloody-sunday-1905': () => import('./bloody-sunday-1905').then((m) => m.bloodySunday1905),
  'portsmouth-1905': () => import('./portsmouth-1905').then((m) => m.portsmouth1905),
  'zurich-1917': () => import('./zurich-1917').then((m) => m.zurich1917),
  'sealed-train-1917': () => import('./sealed-train-1917').then((m) => m.sealedTrain1917),
  'pskov-1917': () => import('./pskov-1917').then((m) => m.pskov1917),
  'finland-station-1917': () => import('./finland-station-1917').then((m) => m.finlandStation1917),
  'khodynka-1896': () => import('./khodynka-1896').then((m) => m.khodynka1896),
  'vyborg-bread-1917': () => import('./vyborg-bread-1917').then((m) => m.vyborgBread1917),
  'tauride-february-1917': () => import('./tauride-february-1917').then((m) => m.tauride1917),
  'winter-palace-1917': () => import('./winter-palace-1917').then((m) => m.winterPalace1917),
  'constituent-1918': () => import('./constituent-1918').then((m) => m.constituent1918),
  'brest-1918': () => import('./brest-1918').then((m) => m.brest1918),
  'ipatiev-1918': () => import('./ipatiev-1918').then((m) => m.ipatiev1918),
  'sukharevka-1922': () => import('./sukharevka-1922').then((m) => m.sukharevka1922),
  'dostoevsky-1866': () => import('./dostoevsky-1866').then((m) => m.dostoevsky1866),
  'novgorod-1270': () => import('./novgorod').then((m) => m.novgorod),
  'kyiv-988': () => import('./kyiv-988').then((m) => m.kyiv988),
  'torzhok-1812': () => import('./torzhok-1812').then((m) => m.torzhok1812),
  'pushkin-mikhailovskoe-1825': () => import('./pushkin-1825').then((m) => m.pushkin1825),
  'yasnaya-polyana-1873': () => import('./yasnaya-polyana').then((m) => m.yasnayaPolyana),
  'kronstadt-1803': () => import('./kronstadt-1803').then((m) => m.kronstadt1803),
  'vienna-belvedere-1759': () => import('./vienna-belvedere-1759').then((m) => m.viennaBelvedere1759),
  'fili-1812': () => import('./fili-1812').then((m) => m.fili1812),
  'poklonnaya-1812': () => import('./poklonnaya-1812').then((m) => m.poklonnaya1812),
  'petrovsky-1812': () => import('./petrovsky-1812').then((m) => m.petrovsky1812),
  'tarutino-1812': () => import('./tarutino-1812').then((m) => m.tarutino1812),
  'nikolskoe-1885': () => import('./nikolskoe-1885').then((m) => m.nikolskoe1885),
  'nikolskoe-1885-01-11': () => import('./nikolskoe-1885').then((m) => m.nikolskoe1885strike),
  'mkht-1902': () => import('./mkht-1902').then((m) => m.mkht1902),
  'cherry-orchard-1904': () => import('./cherry-orchard-1904').then((m) => m.cherryOrchard1904),
  'prechistenka-1919': () => import('./prechistenka-1919').then((m) => m.prechistenka1919),
  'prechistenka-1919-06': () => import('./prechistenka-1919').then((m) => m.prechistenka1919june),
  'maloyaroslavets-1812': () => import('./maloyaroslavets-1812').then((m) => m.maloyaroslavets1812),
  'berezina-1812': () => import('./berezina-1812').then((m) => m.berezina1812),
};
/** The scenes whose people play small stories (H-25), and where these are written. */
export const TALES: Readonly<Record<string, () => Promise<{ STORIES: Readonly<Record<string, Tales>> }>>> = {
  ...Object.fromEntries(['tarutino-1812', 'fili-1812', 'poklonnaya-1812', 'petrovsky-1812', 'maloyaroslavets-1812'].map((id) => [id, () => import('../../stories/war-1812')])),
  'bloody-sunday-1905': () => import('../../stories/january-1905'),
  'sukharevka-1922': () => import('../../stories/sukharevka-1922'),
  'khodynka-1896': () => import('../../stories/khodynka-1896'),
  'winter-palace-1914': () => import('../../stories/war-1914'),
  'tauride-duma-1906': () => import('../../stories/duma-1906'),
  'petrograd-1917': () => import('../../stories/smolny-1917'),
  'cherry-orchard-1904': () => import('../../stories/orchard-1904'),
  'berezina-1812': () => import('../../stories/berezina-1812'),
  'finland-station-1917': () => import('../../stories/finland-1917'),
  'sealed-train-1917': () => import('../../stories/train-1917'),
  'vyborg-bread-1917': () => import('../../stories/february-1917'),
  'winter-palace-1917': () => import('../../stories/october-1917'),
  'constituent-1918': () => import('../../stories/october-1917'),
  'dostoevsky-1866': () => import('../../stories/crime-1866'),
  'pushkin-mikhailovskoe-1825': () => import('../../stories/pushkin-1825'),
  'yasnaya-polyana-1873': () => import('../../stories/yasnaya-1873'),
  'tauride-february-1917': () => import('../../stories/february-1917'),
};
/** The scenes with their people at the doings the research records give them (BOARD R-13, H-2): read with the scene, once. */
export const ROOM_SCENES: Readonly<Record<string, () => Promise<RoomScene>>> = Object.fromEntries(Object.entries(FILES).map(([id, load]) => [id, async () => {
  const [scene, rows, tales, { SEES }] = await Promise.all([load(), import('../../doings/people.generated.json'), TALES[id]?.(), import('./sees.generated')]);
  return busy(id, scene, (rows.default as unknown as Record<string, DoingRow[]>)[id], tales?.STORIES[id], SEES[id]);
}]));
const seen = new Map<string, RoomScene>();
/* H-25: and the small stories that some of them play (core/stories.ts) */
function busy(id: string, scene: RoomScene, rows: DoingRow[] | undefined, tales: Tales | undefined, sees?: Readonly<Record<string, readonly string[]>>): RoomScene {
  const had = seen.get(id);
  if (had) return had;
  const told = withStories(withDoings(scene, rows), tales);
  /* H-47: whoever is seen through an open door, over a footlight or a gallery's rail is drawn, though they stand in another space */
  const out = sees ? { ...told, spaces: told.spaces.map((s) => (sees[s.id] ? { ...s, sees: [...new Set([...(s.sees ?? []), ...sees[s.id]!])] } : s)) } : told;
  seen.set(id, out);
  return out;
}

/** One city under the names it has had (board A-16): the capital on the Neva was Петербург, Петроград from 1914, Ленинград from
 *  1924, and its scenes stand in one row of epochs whatever the scene calls it in its year. */
export function cityOf(place: string): string {
  return /^(Петроград|Ленинград)$/.test(place) ? 'Петербург' : place;
}

/** The stops of one city across the years, oldest first: the row of epochs under the switcher. One stop a year (the first). */
export function epochsOf(routes: GroundRoute[], id: string): GroundRoute[] {
  const place = routes.find((r) => r.id === id)?.place;
  if (!place) return [];
  const seen = new Set<number>(), city = cityOf(place);
  /* the scene one stands in keeps its own year's place in the row (four scenes of 1917 in Petrograd) */
  return routes.filter((r) => r.place && cityOf(r.place) === city)
    .sort((a, b) => a.year - b.year || Number(b.id === id) - Number(a.id === id) || Number(!!a.secondary) - Number(!!b.secondary))
    .filter((r) => (seen.has(r.year) ? false : (seen.add(r.year), true)));
}
