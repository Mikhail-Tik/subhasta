import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { B, GUN, gun, LIMBER } from '../src/field3d/geometry';
import { Crowd } from '../src/field3d/crowd';

describe('L-82 · the limber uphill from the gun', () => {
  it('uses the two wheel contacts in the mounted shader, with recoil on the gun alone', () => {
    const tex = new THREE.DataTexture(new Float32Array(4), 2, 2, THREE.RedFormat, THREE.FloatType);
    const crowd = new Crowd(tex, new THREE.Vector4(-50, -50, 100, 100), 1024, 16);
    const row = crowd.add({ id: 'gun', name: 'gun', kind: 'gun', men: 1, files: 1, ranks: 1, fileSpacing: 14,
      rankSpacing: 1, columnFiles: 1, palette: 0, headgear: 'kiver', stride: 1 });
    crowd.set(row, { x: 0, z: -8, yaw: 0, form: 'line', gait: 'halt', odometer: 0, alive: 1 });
    crowd.update(new THREE.PerspectiveCamera(), 0);
    const shaders = new Set<string>();
    crowd.group.traverse((o) => {
      if (o instanceof THREE.Mesh && o.material instanceof THREE.ShaderMaterial) shaders.add(o.material.vertexShader);
    });
    const source = [...shaders].find((s) => s.includes('p.z += back'));
    expect(source).toContain('ground(base - track * side)');
    expect(source).toContain('ground(base + track * side)');
    expect(source).toContain('at.y = (left + right) * 0.5');
    expect(source).toMatch(/if \(position.z < 4.5\)\s*\{\s*p.z \+= back;\s*\} else/);
    crowd.dispose();
    tex.dispose();
  });

  it.each([true, false])('keeps both rims on the slope through the axle, far = %s', (far) => {
    const g = gun('heavy', far);
    const across = new THREE.Vector3(1, -0.08, 0).normalize();
    const up = new THREE.Vector3(0.08, 1, -0.046).normalize();
    const frame = new THREE.Matrix4().makeBasis(across, up, new THREE.Vector3().crossVectors(across, up));
    const p = g.getAttribute('position'), bones = g.getAttribute('bone');
    for (const side of [-1, 1]) {
      let lowest = Infinity;
      for (let i = 0; i < p.count; i++) if (bones.getX(i) === B.lwheel && p.getX(i) * side > 0) {
        const q = new THREE.Vector3().fromBufferAttribute(p, i);
        q.z -= LIMBER;
        q.applyMatrix4(frame);
        lowest = Math.min(lowest, q.dot(up));
      }
      expect(lowest).toBeGreaterThan(-0.001);
      expect(lowest).toBeLessThan(GUN.low * 0.04);
    }
    g.dispose();
  });
});
