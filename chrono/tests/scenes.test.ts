/* Scenes after paintings (core/scenes.ts, field3d/scene.ts; the layer docs/img/relief/field/scenes-war-1812.json, written by
   tools/gen_scenes_1812.py from data/research/v60/scenes_1812.json): every painting is an archive sheet of the cartridge with its
   file beside the page; every person named is the package's; every line of «Что верно, а что — нет» has its reference; a stage
   is a function of its record alone (built twice — the same buffers), in three draw calls, with nobody inside a house; its people
   stand only near its minute. */
import * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GROUNDS } from '../src/data/eras';
import lessons from '../src/data/eras/1812/lessons.generated.json';
import people from '../src/data/eras/1812/people.generated.json';
import uniforms from '../src/data/eras/1812/uniforms.generated.json';
import { scenesOf, VERDICT, type SceneFile, type SceneRecord } from '../src/core/scenes';
import { City } from '../src/field3d/city';
import { Ground, readGrounds } from '../src/field3d/ground';
import { readPlan } from '../src/field3d/plan1812';
import { SceneStage } from '../src/field3d/scene';
import type { UniformDrawing } from '../src/types/chronoglobe';
import { groundOf, planOf, relief, RELIEF } from './relief';

const file = relief('field/scenes-war-1812.json') as SceneFile;
const sheets = new Map(lessons.archive.map((a) => [a.id, a]));
const who = new Set(people.map((p) => p.id));
const plates = new Map((uniforms as { id: string; drawing: UniformDrawing }[]).map((u) => [u.id, u.drawing]));
const grounds = readGrounds(GROUNDS['war-1812']);
const scene = (id: string): SceneRecord => file.scenes.find((s) => s.id === id)!;

const world = async (battleId: string): Promise<{ g: Ground; city: City | null }> => {
  const m = grounds.find((x) => x.battleId === battleId)!;
  const { heights, marks } = await groundOf(m);
  const g = new Ground(m, heights, marks);
  const plan = readPlan(relief(planOf(m.files.ground)), g);
  const city = plan?.city ? new City(g, plan.city, plan.masonry, new THREE.MeshBasicMaterial(), { uTime: { value: 0 } }) : null;
  return { g, city };
};
const stage = (g: Ground, city: City | null, rec: SceneRecord): SceneStage => new SceneStage({
  scene: new THREE.Scene(), relief: g, shared: { uTime: { value: 0 } },
  ...(city ? { street: (id: string) => city.streetEye(id), solid: (x: number, z: number) => city.solidAt(x, z) } : {}),
}, rec, plates);
const buffers = (s: SceneStage): string[] => s.group.children.map((o) => {
  const q = (o as THREE.Mesh).geometry;
  return Object.values(q.attributes).map((a) => Array.from((a as THREE.BufferAttribute).array).map((v) => v.toFixed(4)).join(',')).join('|');
});

describe('the layer of scenes after paintings', () => {
  it('holds every painting as an archive sheet of the cartridge, its file beside the page and light', () => {
    expect(file.scenes.length).toBeGreaterThanOrEqual(4);
    for (const s of file.scenes) {
      const a = sheets.get(s.painting.id);
      expect(a, s.id).toBeDefined();
      expect(s.painting.file).toBe(a!.file);
      expect(s.painting.creator && s.painting.institution && s.painting.rights && s.painting.itemUrl, s.id).toBeTruthy();
      expect(readFileSync(join(RELIEF, s.painting.file)).byteLength, s.painting.file).toBeLessThanOrEqual(300 * 1024);
      expect(s.painting.itemUrl).not.toMatch(/wiki/i);
    }
  });
  it('names only the package\'s people, and finds a person\'s scenes for his card', () => {
    for (const s of file.scenes) for (const p of s.people) expect(who.has(p.id), `${s.id}: ${p.id}`).toBe(true);
    expect(scenesOf(file, 'napoleon').length).toBeGreaterThanOrEqual(3);
    expect(scenesOf(file, 'nobody')).toEqual([]);
  });
  it('gives every line of «Что верно, а что — нет» its verdict and a reference with a place in the work', () => {
    for (const s of file.scenes) {
      expect(s.claims.length, s.id).toBeGreaterThanOrEqual(2);
      for (const c of s.claims) {
        expect(Object.keys(VERDICT)).toContain(c.verdict);
        expect(c.refs.length, `${s.id}: ${c.text.slice(0, 40)}`).toBeGreaterThan(0);
        for (const r of c.refs) expect(r.who && r.work && r.place, `${s.id}: ${c.text.slice(0, 40)}`).toBeTruthy();
      }
    }
  });
  it('sets a scene on a ground only where the cartridge has that ground, and says which ground it waits for otherwise', () => {
    for (const s of file.scenes) {
      if (s.ground) { expect(grounds.some((m) => m.battleId === s.ground), s.id).toBe(true); expect(s.artist && s.anchor && s.groups?.length, s.id).toBeTruthy(); }
    }
    expect(scene('bastille-1789').ground === null ? scene('bastille-1789').groundWanted : 'built').toBeTruthy();
  });
});

/* Borodino on a flat stand-in of its ground (the stage asks the relief only for heights and the local frame): the test is about
   the stage, and the measured grid is weighed by the ground's own tests */
const flat = (): { g: Ground; city: null } => {
  const m = grounds.find((x) => x.battleId === 'borodino')!, k = 6371008.8 * Math.PI / 180;
  const [lat0, lng0] = [55.51, 35.82];
  const g = { heightAt: () => 0, toLocal: (lat: number, lng: number) => ({ x: (lng - lng0) * k * Math.cos(lat0 * Math.PI / 180), z: -(lat - lat0) * k }), m } as unknown as Ground;
  return { g, city: null };
};
describe('a scene set up on its ground', async () => {
  const boro = flat(), mos = await world('moscow');
  it('is a function of its record alone: built twice, the same buffers', () => {
    for (const [w, id] of [[boro, 'borodino-semenovskoye'], [mos, 'moscow-after-fire']] as const) {
      const a = stage(w.g, w.city, scene(id)), b = stage(w.g, w.city, scene(id));
      expect(buffers(a)).toEqual(buffers(b));
      expect(a.eye).toEqual(b.eye);
      a.dispose(); b.dispose();
    }
  });
  it('draws in three calls: shadows, figures, smoke', () => {
    const s = stage(boro.g, boro.city, scene('borodino-semenovskoye'));
    expect(s.group.children.length).toBeLessThanOrEqual(3);
    const verts = (s.group.children[1] as THREE.Mesh).geometry.getAttribute('position').count;
    expect(verts).toBeGreaterThan(5000);
    s.dispose();
  });
  it('keeps the townsfolk and the soldiers of Moscow out of the houses', () => {
    const s = stage(mos.g, mos.city, scene('moscow-after-fire'));
    const pos = (s.group.children[1] as THREE.Mesh).geometry.getAttribute('position');
    let inside = 0;
    for (let i = 0; i < pos.count; i += 97) if (mos.city!.solidAt(pos.getX(i), pos.getZ(i))) inside++;
    expect(inside / Math.ceil(pos.count / 97)).toBeLessThan(0.08);
    s.dispose();
  });
  it('shows its people only within half an hour of its minute', () => {
    const rec = scene('borodino-semenovskoye'), s = stage(boro.g, boro.city, rec);
    s.at(rec.minute!); expect(s.group.visible).toBe(true);
    s.at(rec.minute! + 25); expect(s.group.visible).toBe(true);
    s.at(rec.minute! + 45); expect(s.group.visible).toBe(false);
    s.at(rec.minute!); expect(s.group.visible).toBe(true);
    s.dispose();
  });
});
