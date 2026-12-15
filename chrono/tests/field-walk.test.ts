import { expect, it } from 'vitest';
import { InstancedBufferGeometry, Mesh, PerspectiveCamera, Scene } from 'three';
import { GROUND_ROUTES } from '../src/data/eras';
import type { Ground } from '../src/field3d/ground';
import { buildRoutine } from '../src/field3d/routine';

it.each(['moscow', 'petersburg'])('keeps the %s approach clear and drives footfalls by distance', id => {
  const eye = GROUND_ROUTES['war-1812'].find(route => route.id === id)!.eye!;
  const scene = new Scene(), camera = new PerspectiveCamera();
  camera.position.set(eye.x, 1.7, eye.z);
  const bearing = eye.bearing * Math.PI / 180;
  const plane: Pick<Ground, 'heightAt'> = { heightAt: () => 0 };
  const street = buildRoutine(scene, plane as Ground, id);
  const sample = (seconds: number) => {
    street.update(seconds, camera);
    return ['Горожане', 'В платках', 'С корзинами'].flatMap(name => {
      const geo = (scene.getObjectByName(name) as Mesh<InstancedBufferGeometry>).geometry;
      const place = geo.getAttribute('aPlace'), pose = geo.getAttribute('aPose');
      return Array.from({ length: geo.instanceCount }, (_, i) => ({
        x: place.getX(i), z: place.getZ(i), cycle: pose.getX(i), stride: pose.getY(i) * pose.getW(i),
      }));
    });
  };
  try {
    const first = sample(0), next = sample(.08);
    expect(first.some(a => a.stride > 0)).toBe(true);
    expect(first.some(a => !a.stride)).toBe(true);
    first.forEach((a, i) => {
      if (!a.stride) {
        const lateral = (a.x - eye.x) * Math.cos(bearing) + (a.z - eye.z) * Math.sin(bearing);
        expect(Math.abs(lateral)).toBeGreaterThan(1);
      } else {
        expect((next[i].cycle - a.cycle) * a.stride).toBeCloseTo(Math.hypot(next[i].x - a.x, next[i].z - a.z), 3);
      }
    });
    expect(sample(0)).toEqual(first);
  } finally {
    street.dispose();
  }
});
