/* BOARD L-51: the breath of the living in frost, and the snow a waiting horse digs (field3d/room/breath.ts, horse.ts). */
import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { ageOf, buildBreath, inSun, mouthsOf, PUFFS, wallsOf } from '../src/field3d/room/breath';
import { alive, horseGeometry, horseMaterial, muzzleAt, PART, PAW, pawing, pawPhase, pawSide } from '../src/field3d/room/horse';
import { frostShade, weatherOf } from '../src/field3d/room/weather';
import { placeAt } from '../src/field3d/room/gait';
import { inScene } from '../src/field3d/room/people';
import { bloodySunday1905 as narva } from '../src/data/eras/timemachine/bloody-sunday-1905';
import { petrovsky1812 } from '../src/data/eras/timemachine/petrovsky-1812';
import { ROOM_SCENES } from '../src/data/eras/timemachine';

const scenes = await Promise.all(Object.values(ROOM_SCENES).map((load) => load()));
const day = weatherOf(narva), light = { top: new THREE.Color(0.1, 0.25, 0.6), horizon: new THREE.Color(0.7, 0.6, 0.5), sun: new THREE.Vector3(0.44, 0.17, 0.88).normalize(), sunK: 1, day: 1 };
const at = (b: { mesh: THREE.Mesh }): Float32Array => (b.mesh.geometry.getAttribute('aAt') as THREE.InstancedBufferAttribute).array as Float32Array;

describe('the breath in frost', () => {
  it('is drawn over snow only, and once', () => {
    const b = buildBreath(narva, day)!;
    expect(b).not.toBeNull(); expect(b.mesh.children.length).toBe(0); expect(pawing.value).toBe(1);
    b.dispose(); expect(pawing.value).toBe(0);
    expect(buildBreath(petrovsky1812, weatherOf(petrovsky1812))).toBeNull();
  });
  it('leaves the mouth of everyone under the open sky, and of nobody in a room', () => {
    const mouths = mouthsOf(narva), standers = narva.clutter!.filter((c) => c.kind === 'stander').reduce((n, c) => n + c.at.length, 0);
    expect(mouths.filter((m) => m.kind === 'figure').length).toBe(narva.people!.filter((f) => narva.spaces.find((q) => q.id === f.space)!.kind !== 'interior').length);
    expect(narva.people!.some((f) => f.space === 'otdel')).toBe(true);
    expect(mouths.filter((m) => m.kind === 'crowd').length).toBe(standers);
    for (const s of scenes) for (const m of mouthsOf(s)) {
      const p = m.at(3);
      for (const r of s.spaces.filter((q) => q.kind === 'interior')) if (m.kind !== 'figure')
        expect(p.x > r.bounds[0] + 0.3 && p.x < r.bounds[1] - 0.3 && p.z > r.bounds[2] + 0.3 && p.z < r.bounds[3] - 0.3 && p.y > (r.floor ?? 0) && p.y < r.ceiling, `${s.id} ${r.id}`).toBe(false);
      /* some stand on lower ground: a quay, a cutting */ expect(p.y, `${s.id}`).toBeGreaterThan(-8); expect(Math.hypot(p.dx, p.dz)).toBeCloseTo(1, 5);
    }
  });
  it('does not leave a horse of bronze: the six on the gate stand on their plinth and are still', () => {
    const gate = narva.clutter!.filter((c) => c.kind === 'horse').flatMap((c) => c.at).filter((p) => !alive(p[3] ?? 0));
    expect(gate.length).toBe(6);
    /* the plinth: 3.6 m to each side, z −64.8 … −59.2 (gate()) */
    for (const [x, z] of gate) { expect(Math.abs(x)).toBeLessThan(3.4); expect(z - 0.87).toBeGreaterThan(-64.8); expect(z + 0.76).toBeLessThan(-59.2); }
    expect(mouthsOf(narva).filter((m) => m.kind === 'horse').length).toBe(2);
  });
  it('is a function of the clock: the same second, the same puffs, whatever was shown before', () => {
    const a = buildBreath(narva, day)!, b = buildBreath(narva, day)!;
    a.light(light); b.light(light);
    a.update(3, true); a.update(91.3, true); a.update(20.25, true); b.update(20.25, true);
    expect([...at(a)]).toEqual([...at(b)]);
    a.update(20.25, false); expect(a.mesh.visible).toBe(false);
    a.dispose(); b.dispose();
  });
  it('stays where a walker breathed it out', () => {
    const walker = inScene(narva.id, narva.people!).find((f) => f.path)!, m = mouthsOf(narva)[narva.people!.findIndex((f) => walker.id.endsWith(f.id))]!;
    expect(m.goes).toBe(true);
    let far = 0;
    for (let t = 5; t < 60; t += 0.5) { const p = m.at(t), q = placeAt(walker, t); expect(Math.hypot(p.x - q.x, p.z - q.z)).toBeLessThan(0.2); far = Math.max(far, Math.hypot(p.x - m.at(5).x, p.z - m.at(5).z)); }
    expect(far).toBeGreaterThan(1);
    /* the age runs with the clock and starts over with the next breath */
    expect(ageOf(10.5, 4, 0.2, 0.3) - ageOf(10, 4, 0.2, 0.3)).toBeCloseTo(0.5, 9);
    expect(ageOf(14, 4, 0.2, 0.3)).toBeCloseTo(ageOf(10, 4, 0.2, 0.3), 9);
  });
  it('knows the sun from the shade of a house, as the picture draws it', () => {
    const walls = wallsOf([{ kind: 'box', at: [10, 0, 0], size: [4, 12, 20], material: 'plaster' }, { kind: 'box', at: [0, -1, 0], size: [200, 1, 200], material: 'snow' }]), east = { x: Math.cos(0.17), y: Math.sin(0.17), z: 0 };
    expect(walls.length).toBe(1);
    expect(inSun(walls, 0, 1.6, 0, east)).toBe(false); expect(inSun(walls, 0, 1.6, 30, east)).toBe(true); expect(inSun(walls, 20, 1.6, 0, east)).toBe(true);
    expect(inSun(walls, 0, 1.6, 0, { x: 0, y: 1, z: 0 })).toBe(true); expect(inSun(walls, 20, 1.6, 0, { x: 1, y: -0.1, z: 0 })).toBe(false);
    /* turned a quarter about y the wall lies along x */
    const turned = wallsOf([{ kind: 'box', at: [10, 0, 0], size: [4, 12, 20], turn: 90, material: 'plaster' }]);
    expect(inSun(turned, 0, 1.6, 6, east)).toBe(true); expect(inSun(turned, -2, 1.6, 0, east)).toBe(false);
    /* beyond the shadow map's box the picture is sunlit, and a wall behind its light throws nothing */
    const centre = new THREE.Vector3();
    expect(inSun(walls, 0, 1.6, 0, east, { centre, reach: 40, from: 120 })).toBe(false);
    expect(inSun(walls, 0, 1.6, 0, east, { centre, reach: 40, from: 5 })).toBe(true);
    expect(inSun(wallsOf([{ kind: 'box', at: [10, 0, 60], size: [4, 12, 20], material: 'plaster' }]), 0, 1.6, 60, east, { centre, reach: 40, from: 120 })).toBe(true);
  });
  it('keeps within a crowd a screen can carry', () => {
    for (const s of scenes) { const b = buildBreath(s, weatherOf(s)); if (!b) continue; expect((b.mesh.geometry as THREE.InstancedBufferGeometry).instanceCount, s.id).toBeLessThan(5000); b.dispose(); }
    expect(PUFFS.crowd).toBeLessThan(PUFFS.figure);
  });
});

describe('a horse kept waiting', () => {
  it('breathes from its nostrils, wherever it is turned', () => {
    const g = horseGeometry(), pos = g.getAttribute('position'), part = g.getAttribute('aHorse'), nose: THREE.Vector3[] = [];
    for (let i = 0; i < pos.count; i++) if (part.getX(i) === PART.leather && pos.getZ(i) < -1.42) nose.push(new THREE.Vector3().fromBufferAttribute(pos, i));
    const mid = nose.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(nose.length);
    for (const turn of [0, 90, 200]) for (const t of [0, 4, 9.5]) {
      const p = muzzleAt(3, -2, turn, 1, 0, t), q = mid.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), (turn * Math.PI) / 180).add(new THREE.Vector3(3, 0, -2));
      expect(Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z)).toBeLessThan(0.16);
    }
  });
  it('strikes the snow when the dust flies: the shader and the puffs count by the same numbers', () => {
    const uT = { value: 0 }, m = horseMaterial(uT), std = THREE.ShaderLib.standard, shader = { uniforms: {} as Record<string, unknown>, vertexShader: std.vertexShader, fragmentShader: std.fragmentShader };
    m.onBeforeCompile(shader as never, undefined as never);
    expect(shader.uniforms.uPaw).toBe(pawing);
    expect(shader.vertexShader).toContain(`fract(uT / ${PAW.cycle.toFixed(1)} + fract(ph * .13)) * ${PAW.cycle.toFixed(1)} / ${PAW.beat.toFixed(2)}`);
    expect(shader.vertexShader).toContain('fract(ph * .37) < .5 ? -1. : 1.');
    m.dispose();
    for (const [x, z] of [[14.6, 17.8], [-17.2, 3], [-40, 7]] as const) { const p = pawPhase(x, z); expect(p).toBeGreaterThanOrEqual(0); expect(p).toBeLessThan(1); expect(Math.abs(pawSide(x, z))).toBe(1); }
    /* a bout is a small part of the wait */
    expect(PAW.strokes * PAW.beat).toBeLessThan(PAW.cycle / 4);
  });
});

describe('the light of a clear frost', () => {
  it('turns the shade blue and leaves it as bright', () => {
    const lum = (c: THREE.Color): number => 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b, sky = new THREE.Color(0.4, 0.42, 0.46), top = new THREE.Color(0.08, 0.2, 0.5), was = lum(sky), now = frostShade(sky.clone(), top, 1);
    expect(lum(now)).toBeCloseTo(was, 3); expect(now.b / now.r).toBeGreaterThan(1.3 * sky.b / sky.r);
    expect(frostShade(sky.clone(), top, 0).equals(sky)).toBe(true);
  });
  it('comes with a clear sky over snow, not with cloud or without snow', () => {
    expect(day.blue).toBe(1);
    expect(weatherOf({ ...narva, weather: { ...narva.weather!, cover: 0.9 } }).blue).toBe(0);
    expect(weatherOf({ ...narva, weather: { ...narva.weather!, snow: false } }).blue).toBe(0);
  });
});
