/* The doors of a ground (field3d/shared/doors.ts; task F-11): the 1:1 scenes that stand on a town's ground in its own year are
   marked on their places, and only those. */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { GROUND_ROUTES } from '../src/data/eras';
import { clipOf, doorAt, doorDistance, doorsOf, neighbourLine, neighboursOf, wayTo, windOf, type Land } from '../src/field3d/shared/doors';

/* the grounds as the cartridge measures them (tools write this file): origin and the north-west corner of each square */
const grounds = JSON.parse(readFileSync(join(__dirname, '..', 'src', 'data', 'eras', '1812', 'grounds.generated.json'), 'utf8')) as unknown;
function manifest(id: string): { origin: { lat: number; lng: number }; grid: { north: number; west: number } } {
  let found: { origin: { lat: number; lng: number }; grid: { north: number; west: number } } | undefined;
  const walk = (o: unknown): void => {
    if (found || !o || typeof o !== 'object') return;
    const r = o as Record<string, unknown>;
    if (r.battleId === id && r.origin && r.grid) { found = r as never; return; }
    for (const v of Object.values(r)) walk(v);
  };
  walk(grounds);
  if (!found) throw new Error('no ground ' + id);
  return found;
}
/* a ground's frame as field3d/ground.ts makes it: metres east and south of the origin, a square symmetric about it */
function land(id: string): Land {
  const m = manifest(id), kz = Math.PI / 180 * 6371008.8, kx = kz * Math.cos(m.origin.lat * Math.PI / 180);
  const x0 = (m.grid.west - m.origin.lng) * kx, z0 = (m.origin.lat - m.grid.north) * kz;
  return { toLocal: (lat, lng) => ({ x: (lng - m.origin.lng) * kx, z: (m.origin.lat - lat) * kz }), bounds: [x0, z0, -x0, -z0] };
}
const routes = GROUND_ROUTES['war-1812']!;

describe('the doors of a ground', () => {
  it('Moscow of 1812 has three: Fili, Poklonnaya and the Petrovsky palace, each on its place', () => {
    const doors = doorsOf(routes, land('moscow'), 1812);
    expect(doors.map((d) => d.id).sort()).toEqual(['fili-1812', 'petrovsky-1812', 'poklonnaya-1812']);
    const by = new Map(doors.map((d) => [d.id, d]));
    /* Fili and Poklonnaya lie west of the Kremlin, a little south; the Petrovsky palace north-west, on the Petersburg road */
    const fili = by.get('fili-1812')!, hill = by.get('poklonnaya-1812')!, palace = by.get('petrovsky-1812')!;
    expect(fili.x).toBeLessThan(-6000); expect(fili.x).toBeGreaterThan(-7200); expect(fili.z).toBeGreaterThan(900); expect(fili.z).toBeLessThan(1700);
    expect(hill.x).toBeLessThan(fili.x); expect(hill.z).toBeGreaterThan(fili.z);
    expect(palace.x).toBeLessThan(-4000); expect(palace.z).toBeLessThan(-4300);
    expect(fili.title).toBe('Совет в Филях');
  });

  it('a scene of another year on the same ground is not a door, nor a scene that stands elsewhere', () => {
    /* the apothecary of 1755 stands in Moscow, but in another time */
    expect(routes.some((r) => r.id === 'moscow-university-1755' && r.engine === 'room')).toBe(true);
    expect(doorsOf(routes, land('moscow'), 1812).some((d) => d.id === 'moscow-university-1755')).toBe(false);
    expect(doorsOf(routes, land('moscow'), 1755).map((d) => d.id)).toEqual(['moscow-university-1755']);
    /* Tarutino and Maloyaroslavets are no part of the field of Borodino */
    expect(doorsOf(routes, land('borodino'), 1812)).toEqual([]);
    expect(doorsOf(routes, land('smolensk'), 1812)).toEqual([]);
  });

  it('a door at the very edge of the square is left out', () => {
    const square: Land = { toLocal: (lat, lng) => ({ x: lng * 1000, z: -lat * 1000 }), bounds: [-1000, -1000, 1000, 1000] };
    const at = (lat: number, lng: number) => [{ id: 'a', title: 'A', year: 1812, engine: 'room' as const, at: [lat, lng] as [number, number] }];
    expect(doorsOf(at(0, 0), square, 1812)).toHaveLength(1);
    expect(doorsOf(at(0, 0.97), square, 1812)).toHaveLength(0);
    expect(doorsOf(at(0, 0.9), square, 1812)).toHaveLength(1);
    expect(doorsOf(at(1.2, 0), square, 1812)).toHaveLength(0);
    /* a field or the pilot is never a door, whatever its place */
    expect(doorsOf([{ id: 'f', title: 'F', year: 1812, engine: 'field', at: [0, 0] }], square, 1812)).toHaveLength(0);
  });
});

describe('a door in the picture', () => {
  const camera = new THREE.PerspectiveCamera(45, 1920 / 1080, 0.5, 40000);
  camera.position.set(0, 1.7, 0);
  camera.lookAt(0, 1.7, -100);          // looking north along −z
  camera.updateMatrixWorld(); camera.updateProjectionMatrix();
  const clip = (x: number, y: number, z: number) => clipOf({ x, y, z }, camera.matrixWorldInverse.elements, camera.projectionMatrix.elements);
  const keep = { top: 138, right: 140, bottom: 95, left: 34 };

  it('stands where three.js would draw the point', () => {
    for (const p of [[0, 14, -500], [300, 30, -2000], [-900, 5, -6500]] as const) {
      const mine = clip(p[0], p[1], p[2]), theirs = new THREE.Vector3(p[0], p[1], p[2]).project(camera);
      expect(mine.x).toBeCloseTo(theirs.x, 9); expect(mine.y).toBeCloseTo(theirs.y, 9); expect(mine.z).toBeCloseTo(theirs.z, 9);
    }
  });

  it('a door ahead is in the picture, to the right when it lies to the east', () => {
    const ahead = doorAt(clip(0, 14, -3000), 1920, 1080, keep), east = doorAt(clip(600, 14, -3000), 1920, 1080, keep);
    expect(ahead).not.toBeNull(); expect(east).not.toBeNull();
    expect(ahead!.x).toBe(960);
    expect(east!.x).toBeGreaterThan(ahead!.x + 100);
    /* a mark over the horizon line, just above the middle of the picture */
    expect(ahead!.y).toBeLessThan(540); expect(ahead!.y).toBeGreaterThan(520);
  });

  it('a door behind the eye, beside the picture or under the page\'s strips has no mark', () => {
    expect(doorAt(clip(0, 14, 3000), 1920, 1080, keep)).toBeNull();
    expect(doorAt(clip(9000, 14, -3000), 1920, 1080, keep)).toBeNull();
    expect(doorAt({ x: 0, y: 0.9, z: 0.5 }, 1920, 1080, keep)).toBeNull();      // under the top strip
    expect(doorAt({ x: 0.95, y: 0, z: 0.5 }, 1920, 1080, keep)).toBeNull();     // under the camera's chip at the right
    expect(doorAt({ x: 0, y: 0, z: 1.2 }, 1920, 1080, keep)).toBeNull();        // past the far plane
    expect(doorAt({ x: Number.NaN, y: 0, z: 0 }, 1920, 1080, keep)).toBeNull();
  });

  it('says how far it is as a signpost does', () => {
    expect(doorDistance(12)).toBe('');
    expect(doorDistance(346)).toBe('350\u00a0м');
    expect(doorDistance(994)).toBe('990\u00a0м');
    expect(doorDistance(1000)).toBe('1,0\u00a0км');
    expect(doorDistance(6449)).toBe('6,4\u00a0км');
    /* a day's ride and more: whole kilometres */
    expect(doorDistance(9940)).toBe('9,9\u00a0км');
    expect(doorDistance(36700)).toBe('37\u00a0км');
    expect(doorDistance(264600)).toBe('265\u00a0км');
  });
});

describe('the neighbours of a 1:1 scene (F-18): where one can go on from it', () => {
  /* where a stop stands: a scene's own point; a ground's centre, as the cartridge measures it */
  const centre = (id: string): [number, number] | undefined => { try { const m = manifest(id); return [m.origin.lat, m.origin.lng]; } catch { return undefined; } };
  const placeOf = (r: { id: string; at?: [number, number] }): [number, number] | undefined => r.at ?? centre(r.id);
  const scene = (id: string) => routes.find((r) => r.id === id)!;

  it('from Fili: Poklonnaya hill a kilometre to the south-west, the Petrovsky palace, and Moscow itself to the east', () => {
    const near = neighboursOf(scene('fili-1812'), routes, placeOf);
    expect(near.map((n) => n.id)).toEqual(['poklonnaya-1812', 'petrovsky-1812', 'moscow']);
    const [hill, palace, town] = near;
    expect(hill!.km).toBeGreaterThan(0.8); expect(hill!.km).toBeLessThan(1.2);
    expect(windOf(hill!.bearing)).toBe('к юго-западу');
    expect(hill!.kind).toBe('scene');
    expect(town!.kind).toBe('ground');
    expect(town!.km).toBeGreaterThan(6); expect(town!.km).toBeLessThan(7);
    expect(windOf(town!.bearing)).toBe('к востоку');
    /* six kilometres north and two east: north by the nearest of eight winds */
    expect(windOf(palace!.bearing)).toBe('к северу');
    expect(neighbourLine(hill!)).toBe('Поклонная гора · 970\u00a0м к юго-западу');
    expect(neighbourLine(town!)).toMatch(/^Москва · 6,[0-9]\u00a0км к востоку$/);
  });

  it('the way back: every scene that is a door of a ground has that ground among its neighbours', () => {
    for (const ground of ['moscow']) for (const door of doorsOf(routes, land(ground), 1812)) {
      expect(neighboursOf(scene(door.id), routes, placeOf).map((n) => n.id), door.id).toContain(ground);
    }
  });

  it('a place of another year or far away is no neighbour; a scene alone in its year has none', () => {
    const fili = neighboursOf(scene('fili-1812'), routes, placeOf).map((n) => n.id);
    /* the apothecary of 1755 stands in Moscow, eight kilometres off — in another year; Tarutino is eighty kilometres away */
    expect(fili).not.toContain('moscow-university-1755');
    expect(fili).not.toContain('tarutino-1812');
    expect(fili).not.toContain('fili-1812');
    expect(neighboursOf(scene('erebuni-782bc'), routes, placeOf)).toEqual([]);
    /* a wider reach brings Tarutino in; no more than `most` are given, the nearest first */
    expect(neighboursOf(scene('fili-1812'), routes, placeOf, 120).map((n) => n.id)).toContain('tarutino-1812');
    const two = neighboursOf(scene('fili-1812'), routes, placeOf, 30, 2);
    expect(two).toHaveLength(2);
    expect(two[0]!.km).toBeLessThanOrEqual(two[1]!.km);
    /* a stop that stands nowhere has no neighbours and is nobody's */
    expect(neighboursOf({ id: 'x', title: 'X', year: 1812, engine: 'room' }, routes, placeOf)).toEqual([]);
  });

  it('the way between two points of the Earth: Moscow to Petersburg is 634 km to the north-west', () => {
    const w = wayTo([55.751, 37.618], [59.9375, 30.3086]);
    expect(w.km).toBeGreaterThan(625); expect(w.km).toBeLessThan(640);
    expect(windOf(w.bearing)).toBe('к северо-западу');
    expect(wayTo([55, 37], [55, 37]).km).toBe(0);
    expect(['к северу', 'к востоку', 'к югу', 'к западу', 'к северу']).toEqual([0, 90, 180, 270, 359].map(windOf));
    expect(windOf(-45)).toBe('к северо-западу');
  });
});

describe('a scene that stands alone is given the way on (F-26)', () => {
  const at = (r: { at?: [number, number] } | undefined): readonly [number, number] | undefined => r?.at;
  const of = (era: string, id: string) => { const list = GROUND_ROUTES[era]!; return neighboursOf(list.find((r) => r.id === id)!, list, at); };
  it('the carriage at Pskov: no place of 1917 within 30 km — the two nearest of its year, marked far, with their distance', () => {
    const near = of('revolution-1917', 'pskov-1917');
    expect(near.length).toBe(2);
    expect(near.every((n) => n.far === true)).toBe(true);
    for (const n of near) { expect(n.km).toBeGreaterThan(250); expect(n.km).toBeLessThan(280); expect(windOf(n.bearing)).toBe('к северо-востоку'); }
    expect(neighbourLine(near[0]!)).toMatch(/ · 26\d\u00a0км к северо-востоку$/);
  });
  it('Tarutino and Maloyaroslavets lead to one another: the next step of the same autumn', () => {
    expect(of('war-1812', 'tarutino-1812')[0]).toMatchObject({ id: 'maloyaroslavets-1812', far: true });
    expect(of('war-1812', 'maloyaroslavets-1812')[0]).toMatchObject({ id: 'tarutino-1812', far: true });
    expect(neighbourLine(of('war-1812', 'tarutino-1812')[0]!)).toMatch(/^Малоярославец · 3\d\u00a0км к /);
  });
  it('a scene in a town keeps its neighbours as they were: none of them far, the far ones not added', () => {
    const town = ['finland-station-1917', 'vyborg-bread-1917', 'winter-palace-1917', 'petrograd-1917', 'tauride-february-1917'];
    for (const id of town) {
      const near = of('revolution-1917', id);
      /* the five places of Petrograd in 1917 (the Tauride Palace in February added, R-9): each leads to the four others */
      expect(near.length, id).toBe(4);
      expect(near.map((n) => n.id).sort(), id).toEqual(town.filter((t) => t !== id).sort());
      expect(near.some((n) => n.far), id).toBe(false);
      expect(near.map((n) => n.id), id).not.toContain('pskov-1917');
    }
  });
  it('a scene with no other place of its year has no way on: the way through time is the switcher\'s', () => {
    expect(of('revolution-1917', 'tauride-duma-1906')).toEqual([]);
    expect(of('revolution-1917', 'khodynka-1896')).toEqual([]);
    expect(of('revolution-1917', 'sukharevka-1922')).toEqual([]);   // the only place of 1922 (R-9)
    expect(of('war-1812', 'kyiv-988')).toEqual([]);
  });
  it('the three places of 1918 (the Tauride Palace, Brest-Litovsk, Yekaterinburg) lead to one another, far (R-9)', () => {
    const ids = (id: string) => of('revolution-1917', id).map((n) => n.id).sort();
    expect(ids('ipatiev-1918')).toEqual(['brest-1918', 'constituent-1918']);
    expect(ids('brest-1918')).toEqual(['constituent-1918', 'ipatiev-1918']);
    expect(ids('constituent-1918')).toEqual(['brest-1918', 'ipatiev-1918']);
    for (const id of ['ipatiev-1918', 'brest-1918', 'constituent-1918']) expect(of('revolution-1917', id).every((n) => n.far)).toBe(true);
  });
  it('the two places of 1905 (the Narva Gate, the Navy Yard at Portsmouth) lead to one another, far, over the Atlantic (R-9)', () => {
    const one = of('revolution-1917', 'bloody-sunday-1905'), two = of('revolution-1917', 'portsmouth-1905');
    expect(one.map((n) => n.id)).toEqual(['portsmouth-1905']);
    expect(two.map((n) => n.id)).toEqual(['bloody-sunday-1905']);
    for (const n of [...one, ...two]) { expect(n.far).toBe(true); expect(n.km).toBeGreaterThan(6450); expect(n.km).toBeLessThan(6580); }
    expect(neighbourLine(one[0]!)).toMatch(/^Портсмут: мир с Японией · 65\d\d\u00a0км к северо-западу$/);
    expect(neighbourLine(two[0]!)).toMatch(/^Кровавое воскресенье · 65\d\d\u00a0км к северо-востоку$/);
  });
  it('the list says «Куда идти дальше» when nothing is near', () => {
    expect(readFileSync(join(__dirname, '..', 'src', 'field3d', 'room', 'ui.ts'), 'utf8')).toMatch(/near\.every\(\(n\) => n\.far\) \? 'Куда идти дальше' : 'Рядом · куда идти дальше'/);
  });
});
