/* BOARD L-65: a body of horse stands on the field as the kind of horse its record names — a cuirass is the heavy horse's alone. */
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { era1812 } from '../src/data/eras/1812';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import { cutOf, horseAndRider, P } from '../src/field3d/geometry';
import type { Ground } from '../src/field3d/ground';
import { cuirassed, horseKind, horseKinds, platesOfHorse } from '../src/field3d/shared/plates';

const ix = loadEra(era1812), plates = [...ix.uniforms.values()], D2R = Math.PI / 180, k = 6371008.8 * D2R;
const ids = (side: string, name: string): string[] => platesOfHorse({ side, name }, plates).map((d) => d.plate.id);

describe('the plate of a body of horse', () => {
  it('is of the kind its name speaks of, and of its own regiment where the album has it', () => {
    expect(horseKinds('Авангард: 8-й гусарский и 16-й конно-егерский полки')).toEqual(['hussar', 'chasseur']);
    expect(ids('russia', 'Сумский гусарский полк')).toEqual(['ru-hussar-sumy-1812']);
    expect(platesOfHorse({ side: 'russia', name: 'Сумский гусарский полк' }, plates)[0]!.own).toBe(true);
    expect(platesOfHorse({ side: 'russia', name: 'Гродненский гусарский полк' }, plates)[0]!.own).toBe(false);
    expect(ids('russia', 'Два эскадрона лейб-гусар')).toEqual(['ru-guard-hussar']);
    expect(ids('russia', 'Нежинский драгунский полк')).toEqual(['ru-dragoon-nizhny-novgorod-1812']);
    expect(ids('russia', '2-я кирасирская дивизия')).toEqual(['ru-cuirassier-his-majesty']);
    expect(platesOfHorse({ side: 'russia', name: '2-я кирасирская дивизия' }, plates)[0]!.own).toBe(false);
    expect(ids('russia', 'Новороссийский драгунский и Литовский уланский полки, 4 казачьих полка')).toEqual(['ru-dragoon-nizhny-novgorod-1812', 'ru-uhlan-polish-1812', 'ru-don-cossack-1812']);
    expect(ids('coalition', '9-й уланский полк')).toEqual(['fr-guard-polish-lancer']);
    expect(ids('coalition', 'Резервная кавалерия')).toEqual(['fr-carabinier']);
    expect(ids('coalition', 'Кирасирская дивизия')).not.toContain('fr-napoleon');
  });
  it('of every battle of the package: the kind of the plate is the kind of the name', () => {
    let seen = 0;
    for (const b of ix.battles.values()) for (const u of b.units ?? []) if (u.arm === 'cavalry') {
      const dress = platesOfHorse(u, plates), said = horseKind(u.name); expect(dress.length, u.name).toBeGreaterThan(0); seen++;
      for (const d of dress) expect(d.plate.side, u.name).toBe(u.side);
      if (said === 'dragoon' || said === 'uhlan' || said === 'cuirassier' || (said === 'hussar' && u.side === 'russia')) expect(horseKind(dress[0]!.plate.name), u.name).toBe(said);
      if (said && said !== 'cuirassier') expect(dress.some((d) => cuirassed(d.plate)), u.name).toBe(false);
    }
    expect(seen).toBeGreaterThan(25);
  });
});

describe('the squadrons on the ground', () => {
  const army = (id: string): Army => {
    const b = ix.battles.get(id)!, ground = { toLocal: (lat: number, lng: number) => ({ x: (lng - b.centre.lng) * k * Math.cos(b.centre.lat * D2R), z: (b.centre.lat - lat) * k }), heightAt: () => 0 } as unknown as Ground;
    return new Army(b, ground, new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16), ix, 1);
  };
  it('a detachment of three kinds stands in three kinds, the cuirassiers in cuirasses, the uhlans and the cossacks with lances', () => {
    const smolensk = army('smolensk'), mixed = smolensk.of('smol-ru-cav-left')!, hats = new Set(mixed.parts.map((p) => p.spec.headgear));
    expect([...hats].sort()).toEqual(['cossack', 'czapka', 'helmet']);
    for (const p of mixed.parts) { expect(!!p.spec.cuirass).toBe(false); expect(!!p.spec.lance, p.spec.headgear).toBe(p.spec.headgear !== 'helmet'); }
    expect(smolensk.of('smol-ru-2cuir')!.parts.every((p) => p.spec.cuirass)).toBe(true);
    expect(smolensk.of('smol-ru-skalon')!.parts.some((p) => p.spec.cuirass)).toBe(false);
    const borodino = army('borodino'); expect(new Set(borodino.of('ru-1-cav-corps')!.parts.map((p) => p.spec.headgear))).toEqual(new Set(['helmet', 'cossack']));
  });
  it('a lance does not make a cossack: a mixed detachment keeps its line, a unit of cossacks rides loose, and the card names the plate of the man looked at', () => {
    const smolensk = army('smolensk'), mixed = smolensk.of('smol-ru-cav-left')!, far = new THREE.Vector3(1e6, 0, 0); smolensk.update(900 * 60, far);
    const pose = (row: number) => (smolensk as unknown as { crowd: Crowd }).crowd.pose(row);
    for (const p of mixed.parts) expect(pose(p.row).form, p.spec.headgear).toBe('line');
    const b = ix.battles.get('borodino')!; expect(b.units.some((u) => u.arm === 'cossacks')).toBe(true); expect(army('borodino').of('ru-karpov-cossacks')!.parts.filter((p) => p.kind === 'horse').every((p) => p.loose)).toBe(true);
    const said = new Set(mixed.parts.map((p) => {
      const o = pose(p.row), eye = new THREE.Vector3(o.x + Math.sin(o.yaw) * 6, 1.6, o.z + Math.cos(o.yaw) * 6), w = smolensk.wearer('smol-ru-cav-left', 'horse', { x: o.x, z: o.z })!;
      return JSON.stringify(smolensk.inspect(eye, new THREE.Vector3(w.x - eye.x, 0.2, w.z - eye.z).normalize(), 900 * 60)?.lines.filter((l) => l.label === 'Мундир' || l.label === 'Кто').map((l) => l.text.slice(0, 26)));
    }));
    expect([...said].some((t) => t.includes('казак')) && [...said].some((t) => t.includes('всадник')), [...said].join(' ')).toBe(true); expect(said.size).toBeGreaterThanOrEqual(3);
  });
  it('a hussar has the cords of his dolman and every headdress sits on the head, for no more triangles than a trooper', () => {
    for (const hat of ['czapka', 'colpack', 'kiver', 'helmet'] as const) for (const [d, most] of [['hero', 5666], ['near', 3794], ['far', 630]] as const) {
      const g = horseAndRider(d, hat, { lance: hat === 'czapka', cut: cutOf(ix.uniforms.get('ru-hussar-sumy-1812')!.drawing) }), part = g.getAttribute('part'), pos = g.getAttribute('position');
      expect(g.index!.count / 3, `${hat} ${d}`).toBeLessThanOrEqual(most);
      if (d !== 'far') expect(Array.from({ length: part.count }, (_, i) => i).filter((i) => part.getX(i) === P.cords && pos.getY(i) > 1.8 && pos.getY(i) < 2.16).length, hat).toBeGreaterThan(20);
      const cap = Array.from({ length: part.count }, (_, i) => i).filter((i) => part.getX(i) === P.headgear).map((i) => pos.getY(i)); expect(Math.min(...cap)).toBeGreaterThan(2.285); expect(Math.max(...cap)).toBeLessThan(2.78);
    }
  });
});
