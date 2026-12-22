/* L-1: one water in every engine — the ripples of the fields and the pilot in the 1:1 scenes too, the banks in it, and all of it a
   function of the clock. */
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { buildWater, mirrorShare, surfaced } from '../src/field3d/room/water';
import { SURFACE_GLSL } from '../src/field3d/shared/surfaces';
import type { Fabric, RoomScene, Water } from '../src/types/sandbox';

const source = (path: string): string => readFileSync(`src/${path}`, 'utf8');

const note = {} as Water['note'];
const river: Water = { id: 'r', kind: 'river', bounds: [-100, 100, 0, 40], level: -0.5, flow: [90, 0.6], shores: ['n', 's'], note };

/** a renderer that only writes down what it is asked to draw */
function recorder() {
  const looks: { camera: THREE.PerspectiveCamera; water: boolean; grass: boolean; target: unknown }[] = [];
  let target: unknown = null;
  const world = { water: null as THREE.Object3D | null, grass: null as THREE.Object3D | null };
  const r = {
    ratio: 1, getPixelRatio() { return this.ratio; }, getDrawingBufferSize: (v: THREE.Vector2) => v.set(1600, 900),
    getRenderTarget: () => target, setRenderTarget: (t: unknown) => { target = t; }, clear: () => undefined, state: { buffers: { depth: { setMask: () => undefined } } },
    render: (_: unknown, c: THREE.PerspectiveCamera) => { looks.push({ camera: c.clone(), water: world.water!.visible, grass: world.grass!.visible, target }); },
  };
  return { r, looks, world, get target() { return target; } };
}
function look(eye: [number, number, number], at: [number, number, number], on = true, ratio?: number, frames = 1) {
  const w = buildWater([river])!, rec = recorder(), grass = new THREE.Object3D(), camera = new THREE.PerspectiveCamera(50, 16 / 9, 0.1, 2000);
  rec.world.water = w.mesh; rec.world.grass = grass;
  w.mirror(on, [grass]);
  camera.position.set(...eye); camera.lookAt(...at); camera.updateMatrixWorld();
  const go = () => w.mesh.onBeforeRender(rec.r as unknown as THREE.WebGLRenderer, new THREE.Scene(), camera, w.mesh.geometry, w.mesh.material as THREE.Material, null as unknown as THREE.Group);
  go();
  if (ratio !== undefined) { rec.r.ratio = ratio; for (let i = 0; i < frames; i++) go(); }
  return { w, rec, camera, grass, uniforms: (w.mesh.material as THREE.ShaderMaterial).uniforms };
}

describe('one water in every engine', () => {
  it('the scenes take their ripples, their mirror by angle and their glint from the shared surfaces', () => {
    const w = buildWater([river])!, text = (w.mesh.material as THREE.ShaderMaterial).fragmentShader;
    expect(text).toContain(SURFACE_GLSL);
    for (const f of ['riverNormal(', 'waterFresnel(', 'waterGlint(']) expect(text.split(f).length, f).toBeGreaterThan(2);
    w.dispose();
  });
  it('the fields, the towns and the skyline call the same ripples', () => {
    for (const f of ['field3d/materials.ts', 'field3d/city.ts', 'field3d/horizon.ts']) expect(source(f), f).toMatch(/riverNormal|riverWater/);
  });
  it('the sea of the globe answers the sun of the frame and the eye, and no clock of its own', () => {
    const text = source('globe/shaders.ts');
    expect(text).toMatch(/normalize\(v \+ sun\)/);
    expect(text).not.toMatch(/Date\.now|performance\.now|Math\.random/);
  });
  it('the scene water moves by the time it is given and by nothing else', () => {
    const w = buildWater([river])!, u = (w.mesh.material as THREE.ShaderMaterial).uniforms;
    w.update(12.5); expect(u.uT!.value).toBe(12.5);
    w.update(3); expect(u.uT!.value).toBe(3);
    w.dispose();
  });
});

describe('the banks in the water', () => {
  it('are looked at only from near, and from above the water', () => {
    expect(mirrorShare(0, 1.6, 100)).toBe(1);
    expect(mirrorShare(400, 1.6, 100)).toBe(0);
    expect(mirrorShare(0, -0.5, 100)).toBe(0);
    /* a pond is let go sooner than a river */
    expect(mirrorShare(60, 1.6, 12)).toBeLessThan(mirrorShare(60, 1.6, 120));
    let last = 1;
    for (let d = 0; d < 300; d += 10) { const k = mirrorShare(d, 3, 60); expect(k).toBeLessThanOrEqual(last); last = k; }
  });
  it('are drawn once, without the water and the grass, and everything is put back', () => {
    const { rec, w, grass } = look([0, 1.6, -5], [0, 0, 30]);
    expect(rec.looks).toHaveLength(1);
    expect(rec.looks[0]!.water).toBe(false); expect(rec.looks[0]!.grass).toBe(false); expect(rec.looks[0]!.target).not.toBeNull();
    expect(w.mesh.visible).toBe(true); expect(grass.visible).toBe(true); expect(rec.target).toBeNull();
    w.dispose();
  });
  it('are not drawn on the low tier, from afar, or with the water behind the eye', () => {
    expect(look([0, 1.6, -5], [0, 0, 30], false).rec.looks).toHaveLength(0);
    expect(look([0, 1.6, -600], [0, 0, 30]).rec.looks).toHaveLength(0);
    expect(look([0, 1.6, -5], [0, 1.6, -30]).rec.looks).toHaveLength(0);
  });
  it('are given up on a machine that cannot hold its picture', () => {
    expect(look([0, 1.6, -5], [0, 0, 30], true, 0.6, 300).rec.looks.length).toBeLessThanOrEqual(120);
    expect(look([0, 1.6, -5], [0, 0, 30], true, 1, 300).rec.looks).toHaveLength(301);
  });
  it('stand where a mirror would show them', () => {
    const { rec, uniforms, w } = look([3, 2.2, -8], [6, 0, 30]), eye = new THREE.Vector3(3, 2.2, -8);
    for (const p of [[2, 9, 60], [-14, 4, 48], [20, 15, 90]] as const) {
      /* the point's image under the water, and where the look towards it meets the surface */
      const image = new THREE.Vector3(p[0], 2 * river.level - p[1], p[2]), k = (eye.y - river.level) / (eye.y - image.y);
      const on = new THREE.Vector4(...eye.clone().lerp(image, k).toArray(), 1).applyMatrix4(uniforms.uMirrorM!.value as THREE.Matrix4);
      const seen = new THREE.Vector3(...p).project(rec.looks[0]!.camera);
      expect(on.x / on.w).toBeCloseTo(seen.x / 2 + 0.5, 5); expect(on.y / on.w).toBeCloseTo(seen.y / 2 + 0.5, 5);
    }
    w.dispose();
  });
});

describe('water laid where it is seen', () => {
  const ground = (y: number): Fabric => ({ parts: [{ kind: 'box', at: [0, y - 0.05, 0], size: [400, 0.05, 400], material: 'grass' }] }) as unknown as Fabric;
  it('a pond a hand under the turf is brought to its face; a river in its own bed stays', () => {
    const pond: Water = { id: 'p', kind: 'pond', bounds: [0, 20, 0, 10], level: -0.03, note };
    const [up] = surfaced([pond], ground(-0.01));
    expect(up!.level).toBeCloseTo(0.02, 6); expect(up!.laid).toBe(true);
    expect(surfaced([{ ...pond, level: 0.1 }], ground(-0.01))[0]).toEqual({ ...pond, level: 0.1 });
    expect(surfaced([river], ground(-3))[0]).toBe(river);
  });
  it('no water of any scene is hidden under a flat block of land', async () => {
    let seen = 0;
    for (const load of Object.values(ROOM_SCENES)) {
      const data = (await load()) as RoomScene;
      for (const w of surfaced(data.water ?? [], data.fabric)) {
        const x = (w.bounds[0] + w.bounds[1]) / 2, z = (w.bounds[2] + w.bounds[3]) / 2; seen++;
        for (const p of data.fabric.parts) if (p.kind === 'box' && !p.turn && ['grass', 'earth', 'sand', 'gravel'].includes(p.material) && Math.abs(x - p.at[0]) < p.size[0] / 2 && Math.abs(z - p.at[2]) < p.size[2] / 2) {
          const top = p.at[1] + p.size[1];
          if (top < w.level + 0.25) expect(w.level, `${data.id} ${w.id}`).toBeGreaterThan(top);
        }
      }
    }
    expect(seen).toBeGreaterThan(12);
  }, 60000);
});
