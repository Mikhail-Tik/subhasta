/* Lane L, L-58: after dark the lanterns and the chandeliers of the 1:1 scenes light what is about them; by day the frame is as it was. */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ROOM_SCENES } from '../src/data/eras/timemachine';
import { buildLamplight, lampsOf, roomNight, shownAt, SHOWN } from '../src/field3d/room/lamplight';
import { buildNooks } from '../src/field3d/room/nooks';
import type { RoomScene } from '../src/types/sandbox';

const all: RoomScene[] = await Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
const scene = (id: string): RoomScene => all.find((s) => s.id === id)!;

describe('the light of lanterns and chandeliers after dark', () => {
  it('knows every lantern and chandelier of every scene, each in its own room or under the sky', () => {
    let lanterns = 0, chandeliers = 0;
    for (const s of all) {
      const lamps = lampsOf(s), placed = (s.clutter ?? []).filter((c) => c.kind === 'lantern' || c.kind === 'chandelier').flatMap((c) => c.at);
      const told = s.spaces.filter((q) => q.lamps);
      if (!told.length) expect(lamps.length, s.id).toBeGreaterThanOrEqual(placed.length);
      for (const l of lamps) {
        expect(l.space?.lamps, s.id).toBeUndefined();
        if (l.kind.half[1]) { chandeliers++; expect(l.space, `${s.id}: a chandelier under the sky`).not.toBeNull(); expect(l.y, s.id).toBeLessThan((l.space!.floor ?? 0) + l.space!.ceiling); } else if (!l.space) lanterns++;
      }
    }
    expect(lanterns).toBeGreaterThan(80); expect(chandeliers).toBeGreaterThan(20);
  });

  it('lights the floor under a chandelier alike in a railway carriage and in the hall of a palace', () => {
    for (const s of all) {
      const light = buildLamplight(s), at = light.uniforms.uLampAt!.value as THREE.Vector4[], hue = light.uniforms.uLampHue!.value as THREE.Vector4[];
      for (const l of lampsOf(s)) if (l.kind.half[1]) {
        light.update(new THREE.Vector3(l.x, l.y - 1, l.z), true, 1);
        const i = at.findIndex((a) => Math.hypot(a.x - l.x, a.y - l.y, a.z - l.z) < 1e-6), floor = hue[i]!.x / (1 + hue[i]!.w * l.high * l.high);
        expect(floor, `${s.id} ${l.space?.id}`).toBeGreaterThan(0.12); expect(floor, `${s.id} ${l.space?.id}`).toBeLessThan(0.35);
      }
      light.dispose();
    }
  });

  it('never lets a lamp jump on or off as one walks', () => {
    const s = scene('finland-station-1917'), lamps = lampsOf(s);
    let before = new Map<unknown, number>();
    for (let i = 0; i <= 1200; i++) {
      const eye = { x: -34 + i * 0.05, y: 1.7, z: 38 - i * 0.08 }, now = new Map<unknown, number>(shownAt(lamps, eye, false).map((q) => [q.lamp, q.k]));
      expect(now.size).toBeLessThanOrEqual(SHOWN);
      if (i) for (const lamp of new Set([...before.keys(), ...now.keys()])) expect(Math.abs((now.get(lamp) ?? 0) - (before.get(lamp) ?? 0))).toBeLessThan(0.16);
      before = now;
    }
  });

  it('leaves the day as it was, and a room without a lamp of its own', () => {
    expect(roomNight(1, 5)).toEqual({ night: 0, ambient: 1, warm: 0, around: 1 });
    expect(roomNight(0, 0)).toEqual({ night: 0, ambient: 1, warm: 0, around: 1 });
    const dark = roomNight(0, 2); expect(dark.ambient).toBeLessThan(1); expect(dark.ambient).toBeGreaterThan(0.6);
    const l = buildLamplight(scene('brest-1918')), eye = new THREE.Vector3(5, 1.7, 10);
    l.update(eye, false, 0); expect(l.uniforms.uLampOn!.value).toBe(0); expect(l.halo!.visible).toBe(false);
    l.update(eye, false, 1); expect(l.uniforms.uLampOn!.value).toBe(1); expect(l.halo!.visible).toBe(true);
    /* a thing in the hand is lit by its studio, then the scene has its lamps again */
    l.on(false); expect(l.uniforms.uLampOn!.value).toBe(0); l.on(true); expect(l.uniforms.uLampOn!.value).toBe(1);
    l.dispose();
  });

  it('reaches every solid material of the scene, and costs one draw', () => {
    const l = buildLamplight(scene('brest-1918')), world = new THREE.Scene(), wall = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
    world.add(wall); const nooks = buildNooks(world, [wall], scene('brest-1918').spaces, [], undefined, l);
    const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.physical.vertexShader, fragmentShader: THREE.ShaderLib.physical.fragmentShader } as unknown as THREE.WebGLProgramParametersWithUniforms;
    wall.material.onBeforeCompile(shader, null as unknown as THREE.WebGLRenderer);
    expect(shader.fragmentShader).toContain('uLampHue[i].rgb'); expect(shader.uniforms.uLampOn).toBe(l.uniforms.uLampOn);
    expect(l.halo).toBeInstanceOf(THREE.Points); expect(buildLamplight(scene('kyiv-988')).halo).toBeNull();
    nooks.dispose(); l.dispose();
  });
});
