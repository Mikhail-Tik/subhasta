/** Close-range details for the plan-based cities. All additions are
 * editorial reconstructions (U). Keep the original masonry for picking,
 * sources, measurements and the city generator. */
import * as THREE from 'three';
import type { Ground } from '../ground';
import type { Masonry } from '../plan1812';
import type { City } from '../city';
import { Workshop } from './workshop';
import { petersburg, moscow, approach } from './streets';
import { winterSquare } from './winter';
import { smolensk } from './smolensk';

/** The plan indexes each spire separately. The high-detail models already
 * include it, and the two side wings aren't copies of the main tower. */
export function capitalFabric(m: Masonry | null): Masonry | null {
  if (!m) return m;
  const adm = m.buildings.find(b => b.name === 'Адмиралтейство, главный корпус');
  const cathedral = m.buildings.find(b => b.name === 'Петропавловский собор');
  if (!adm && !cathedral) return m;
  const bell = m.buildings.find(b => b.name === 'Колокольня Петропавловского собора');
  return { ...m, buildings: m.buildings
    .filter(b => !(adm && b.name === 'Башня Адмиралтейства') && !(cathedral && b === bell))
    .map(b => {
      if (adm && b !== adm && b.name.startsWith('Адмиралтейство, ')) {
        return { ...b, name: b.name.split(', ')[1] + ' Адмиралтейства' };
      }
      if (b === cathedral && bell) {
        // The tower centre in landmarks.ts is l/2 + w/4 west of the hall.
        const dx = Math.cos(b.yaw), dz = Math.sin(b.yaw);
        const length = (b.x - bell.x) * dx + (b.z - bell.z) * dz + b.l / 2 - b.w / 4;
        const shift = length / 2 + b.w / 4;
        return { ...b, l: length, h: bell.h / 5.6, x: bell.x + shift * dx, z: bell.z + shift * dz };
      }
      return b;
    }) };
}

export function buildCapitals(scene: THREE.Scene, g: Ground, id: string, m?: Masonry | null,
  manors: City['manors'] = [], light?: Record<string, THREE.IUniform>) {
  const winter = id === 'senate-1825';
  const kit = new Workshop(g);
  if (m && (winter || id === 'petersburg')) petersburg(kit, m, winter);
  if (m && id === 'moscow') moscow(kit, m, manors);
  const unpave = id === 'petersburg' ? approach(scene) :
    id === 'smolensk' && m ? smolensk(scene, kit, m) : null;
  const frost = winter ? winterSquare(g, scene, light) : null;
  const fabric = kit.addTo(scene, winter, light);
  return {
    /** the place is built in its winter and stays in it */
    winter,
    update(seconds: number, camera: THREE.Camera, minute?: number): boolean {
      return frost?.update(seconds, camera, minute) ?? false;
    },
    dispose(): void { frost?.dispose(); unpave?.(); fabric.dispose(); },
  };
}
