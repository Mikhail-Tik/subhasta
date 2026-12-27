import * as T from 'three';
import type { Figure } from '../../types/sandbox';
import { Kit } from '../room/props';
import { hearth } from '../room/hearth';
import { buildPeople } from '../room/people';
import { SHAPES_FIELD1812 } from '../room/shapes/field1812';
import { firesAt } from './flame';
import { rise } from './land';
import { dice, type Air } from './air';

const note: Figure['note'] = {
  text: 'У костра', evidence: 'reconstruction', provenance: [],
  basis: 'Люди и их расположение — допущение. Образцы формы из сцен проекта указаны в карточке.',
};
const fires = [[2.8, -2], [5.4, -14], [.5, -25], [-6, -12], [14, -28], [18, -27], [7, -40]];
export const courier: Figure = {
  id: 'courier', at: [-.58, .72], space: 'field', dress: 'guard-horse-officer-1812',
  pose: 'stand', turn: -55, height: 1.74, years: 22, wears: { hat: 'forage', hands: 'gloves' }, note,
};
const figures: Figure[] = [
  {
    id: 'sleep', at: [1.98, -2.76], space: 'field', dress: 'grenadier-1812', pose: 'sit', turn: -128, height: 1.67, years: 34,
    wears: { hat: 'forage', kit: 'off' }, does: [{ act: 'doze', note }], note
  },
  {
    id: 'belt', at: [3.85, -2.15], space: 'field', dress: 'grenadier-coat-1812', pose: 'work', turn: 75, height: 1.72, years: 25,
    wears: { hat: 'bare', kit: 'off' }, does: [{ act: 'warm', note }], note
  },
  { id: 'watch', at: [3.48, -4.66], space: 'field', dress: 'grenadier-1812', pose: 'stand', turn: 130, height: 1.81, years: 44, note },
];

export function camp(scene: T.Scene, u: Air) {
  const people = buildPeople(figures, { year: 1812 })!;
  scene.add(people.mesh);
  people.fineNow();
  const kit = new Kit();
  hearth(kit);
  const bed = new T.Mesh(kit.done(), new T.MeshStandardMaterial({ vertexColors: true }));
  scene.add(firesAt(u, fires));
  for (const [x, z] of fires) {
    const fire = bed.clone();
    fire.position.set(x, rise(x, z), z);
    scene.add(fire);
  }
  const light = new T.PointLight(0xff8126, 5, 6);
  light.position.set(2.8, .5, -2);
  scene.add(light);
  const seat = new Kit();
  seat.stick([1.68, .218, -2.55], [2.20, .218, -2.94], .23, .237, 0x503d30, 14);
  seat.stick([1.68, .218, -2.55], [1.669, .218, -2.543], .203, .203, 0x997555, 14);
  const rnd = dice(405);
  for (let i = 0; i < 27; i++) {
    const a = i * 2.4, y = .218 + Math.sin(a) * .22, d = Math.cos(a) * .13;
    seat.stick([1.68 + d, y, -2.55 + 1.34 * d], [2.2 + d, y, -2.94 + 1.34 * d], .017, .022, i % 2 ? 0x302920 : 0x453323, 5);
  }
  for (let i = 0; i < 156; i++) {
    const x = rnd() * 5 - 1.5, z = rnd() * 5 - 2.64, r = .011 + rnd() ** 3 * .049;
    if (Math.hypot(x - 2.8, z + 2) < 1.) continue;
    seat.put(new T.DodecahedronGeometry(r).scale(1, .37, .93), i % 2 ? 0x4c4437 : 0x302723, [x, .004, z], [.1, x, .23]);
  }
  for (let i = 0; i < 12; i++) {
    const z = -1.14 + .13 * (rnd() - .5), x = 2.99 + .26 * (rnd() - .5);
    seat.stick([x, .048, z], [x + .62 + rnd() * .34, .047, z + .31 * (rnd() - .5)], .015, .008, 0x4b3221, 6);
  }
  seat.painted(SHAPES_FIELD1812['field-musket'](0).rotateY(.91).translate(1.91, .009, .57));
  seat.painted(SHAPES_FIELD1812['field-pouch'](0).rotateY(-.72).translate(1.88, .002, .94));
  scene.add(new T.Mesh(seat.done(), bed.material));
  const visible = new Set(['field']);
  return (s: number) => {
    light.intensity = 5.4 + .62 * Math.sin(11 * s) + .32 * Math.sin(19.8 * s + .47);
    people.update(s, 'field', visible);
  };
}
