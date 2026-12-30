import * as THREE from 'three';
import { expect, it } from 'vitest';
import { loadEra } from '../src/core/load';
import { GROUND_ROUTES } from '../src/data/eras';
import { era1812 } from '../src/data/eras/1812';
import grounds from '../src/data/eras/1812/grounds.generated.json';
import { Army } from '../src/field3d/army';
import { Crowd } from '../src/field3d/crowd';
import type { Work } from '../src/field3d/works';
import { LIMBER } from '../src/field3d/geometry';
import { Ground, type GroundManifest } from '../src/field3d/ground';
import { groundOf } from './relief';

it('A-38: the first paces at 07:30 clear the limbers of the northern lunette', async () => {
  const eye = GROUND_ROUTES['war-1812']!.find(r => r.id === 'borodino')!.eye!;
  const ix = loadEra(era1812), battle = ix.battles.get('borodino')!;
  const manifest = (grounds.grounds as unknown as GroundManifest[]).find(q => q.battleId === battle.id)!;
  const { heights, marks } = await groundOf(manifest);
  const crowd = new Crowd(new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType), new THREE.Vector4(0, 0, 1, 1), 1024, 16);
  const g = new Ground(manifest, heights, marks);
  // The battery is assigned a face after allocating seats in *all* the works.
  // Its yaw comes from the trace (army.ts, faceOf), not the fallback yaw.
  const works: Work[] = battle.features.filter(f => f.point && ['fleche', 'battery', 'redoubt'].includes(f.kind)).map(f => ({
    ...g.toLocal(f.point!.lat, f.point!.lng), kind: f.kind === 'battery' ? 'lunette' : f.kind === 'fleche' ? 'fleche' : 'redoubt',
    yaw: -Math.PI / 2, trace: f.line?.map(point => g.toLocal(point.lat, point.lng)),
  }));
  const army = new Army(battle, g, crowd, ix, 1, works);
  const men = crowd as unknown as { alive: number[]; manAt(row: number, n: number, out: Float64Array): boolean };
  const bearing = THREE.MathUtils.degToRad(eye.bearing);
  const out = new Float64Array(2);
  try {
    army.update(450 * 60, new THREE.Vector3(eye.x, 1.7, eye.z));
    let distance = Infinity, crew = Infinity, guns = 0;
    for (const part of army.of('ru-art-fleche-north')!.parts) {
      const p = crowd.pose(part.row);
      const count = men.alive[part.row] = Math.round(p.alive * part.men);
      const sin = Math.sin(p.yaw), cos = Math.cos(p.yaw);
      for (let n = 0; n < count; n++) {
        if (!men.manAt(part.row, n, out)) continue;
        if (part.kind === 'gun') guns++;
        for (let i = 0; i <= 30; i++) {
          const d = i / 10;
          const dx = eye.x + d * Math.sin(bearing) - out[0]!, dz = eye.z - d * Math.cos(bearing) - out[1]!;
          if (part.kind === 'crew') crew = Math.min(crew, Math.hypot(dx, dz));
          if (part.kind !== 'gun') continue;
          // Wheels and chest, then the pole out to LIMBER + 3.9 (geometry.ts).
          const across = dx * cos + dz * sin, back = dz * cos - dx * sin - LIMBER;
          distance = Math.min(distance, Math.hypot(Math.max(0, Math.abs(across) - .9), Math.max(0, Math.abs(back) - 1)),
            Math.hypot(across, Math.max(0, Math.abs(back - 2) - 1.9)));
        }
      }
    }
    expect(guns).toBe(7);
    expect(distance).toBeGreaterThan(1.3);
    expect(crew).toBeGreaterThan(1);
  } finally {
    crowd.dispose();
  }
});
