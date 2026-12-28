import { stand } from '../src/field3d/courier/company';
import { skeleton } from '../src/field3d/courier/skins';
import { plantBoots } from '../src/field3d/courier/portrait';
import { places } from '../src/field3d/courier/places';
import { Carving, LEATHER, MANE } from '../src/field3d/courier/carving';
import { Reactions, voices } from '../src/field3d/courier/reactions';
import { visit } from '../src/field3d/courier/visits';
import { readFileSync } from 'node:fs';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { describe, expect, it } from 'vitest';
import { morning } from '../src/field3d/courier/air';
import { meadow } from '../src/field3d/courier/meadow';
import { course } from '../src/field3d/courier/course';
import { column, order } from '../src/field3d/courier/formation';
import { Journey } from '../src/field3d/courier/journey';
import { fires } from '../src/field3d/courier/camp';
import { repair } from '../src/field3d/courier/repair';
import { team } from '../src/field3d/courier/team';
import { middle } from '../src/field3d/courier/middle';
import { floorAt, land, rise, surfaceHeight } from '../src/field3d/courier/land';
import { legs } from '../src/field3d/courier/legs';
import { canStand, headings, mountTime, origin, pass, Ride, tick, type Obstacle, type Gait } from '../src/field3d/courier/ride';

const items = course();
const gaits = Object.keys(headings) as Gait[];

async function hoofProbe() {
  const buffer = readFileSync('src/field3d/courier/bay.glb');
  const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(buffer).buffer, '');
  const body = new T.Group();
  body.add(scene);
  body.updateMatrixWorld();
  const bones: Record<string, T.Bone> = {};
  scene.traverse(o => { if ((o as T.Bone).isBone) bones[o.name] = o as T.Bone });
  const solve = legs(bones);
  const shoes = scene.getObjectByName('Feet') as T.SkinnedMesh;
  const sole = [0, 1, 2, 3].map(() => [] as number[]);
  const vertex = new T.Vector3(), p = shoes.geometry.getAttribute('position');
  for (let i = 0; i < p.count; i++) {
    vertex.fromBufferAttribute(p, i);
    if (vertex.y > .006) continue;
    sole[(vertex.z > 0 ? 2 : 0) + (vertex.x < 0 ? 1 : 0)].push(i);
  }
  // Check actual skinned vertices at opposite ends of each sole. Holding
  // just an ankle still would not catch a hoof pivoting on the spot.
  const markers = sole.map(s => {
    expect(s.length).toBeGreaterThan(1);
    s.sort((a, b) => p.getZ(a) - p.getZ(b));
    return [s[0], s[s.length - 1]];
  });
  return (r: Ride) => {
    const { x, z, pitch, yaw, roll, lift } = r;
    const dx = .55 * Math.sin(yaw), dz = .55 * Math.cos(yaw);
    const slope = Math.atan2(surfaceHeight(x - dx, z - dz) - surfaceHeight(x + dx, z + dz), 1.1);
    body.rotation.set(pitch + slope, yaw, roll, 'YXZ');
    body.position.set(x + Math.cos(yaw) * roll, surfaceHeight(x, z) + lift, z - Math.sin(yaw) * roll);
    body.updateMatrixWorld();
    solve(body.matrixWorld, r);
    body.updateMatrixWorld();
    return markers.map(s => s.map(i => shoes.getVertexPosition(i, new T.Vector3()).applyMatrix4(shoes.matrixWorld)));
  };
}

describe('G-1 · courier', () => {
  it('keeps the seeded meadow and completes both passes without lost or trailing triangles', () => {
    const grass = meadow(morning({ value: 0 })).geometry;
    const count = grass.getAttribute('position').count;
    expect(count).toBeGreaterThanOrEqual(722798);
    expect(grass.getAttribute('stem').count).toBe(count);
    const indices = grass.index!.array;
    expect(indices.length).toBeGreaterThanOrEqual(1262262);
    expect(indices.length % 3).toBe(0);
    let max = 0, invalid = 0;
    for (let j = 0; j < indices.length; j += 3) {
      const a = indices[j], b = indices[j + 1], c = indices[j + 2];
      max = Math.max(max, a, b, c);
      if (a === b || a === c || b === c) invalid++;
    }
    expect(max).toBe(count - 1);
    expect(invalid).toBe(0);
  });

  it.each(gaits)('holds all four soles fixed during support, including a turn and braking · %s', async gait => {
    const sample = await hoofProbe();
    const ride = pass(gait, 0, items);
    const tracked = [0, 0, 0, 0], lifted = [0, 0, 0, 0];
    let previous = sample(ride), last = ride.feet.map(f => f.planted);
    let drift = 0, height = 0, suspension = 0;
    for (let i = 0; i < 330; i++) {
      ride.step(i < 170 ? headings[gait] : 0, i >= 123 && i < 153 ? 1 : 0);
      const current = sample(ride);
      if (!ride.feet.some(f => f.planted)) suspension++;
      ride.feet.forEach((f, j) => {
        if (f.lift > .8) lifted[j]++;
        if (!f.planted || !last[j]) return;
        tracked[j]++;
        for (let k = 0; k < 2; k++) {
          drift = Math.max(drift, previous[j][k].distanceTo(current[j][k]));
          height = Math.max(height, Math.abs(current[j][k].y - surfaceHeight(f.x, f.z)));
        }
      });
      previous = current;
      last = ride.feet.map(f => f.planted);
    }
    expect(Math.min(...lifted)).toBeGreaterThan(3);
    expect(Math.min(...tracked)).toBeGreaterThan(40);
    expect(drift).toBeLessThan(1e-6);
    expect(height).toBeLessThan(.006);
    expect(suspension > 0).toBe(gait !== 'walk');
    expect(ride.speed).toBe(0);
    expect(ride.feet.every(f => f.planted)).toBe(true);
  });

  it.each(gaits)('repeats the pose exactly when rewinding and switching cameras · %s', gait => {
    const journey = new Journey(items);
    journey.start(gait, .46);
    const state = JSON.stringify(journey.ride);
    const t = journey.time;
    journey.advance(.7);
    journey.start(gait, .46, 'rear');
    expect(journey.time).toBe(t);
    expect(JSON.stringify(journey.ride)).toBe(state);
    journey.start(gait, .46, 'side');
    expect(JSON.stringify(journey.ride)).toBe(state);
    expect(journey.ride.gait).toBe(headings[gait]);
  });

  it('keeps the eye ahead of the collar on both sides of the hollow', () => {
    const j = new Journey(items), camera = new T.PerspectiveCamera(), horse = new T.Mesh();
    j.start('trot', .64);
    const { x, z, yaw, pitch } = j.ride;
    horse.position.set(x, -1.08, z);
    const localEye = (slope: number) => {
      horse.rotation.set(slope + pitch, yaw, 0, 'YXZ');
      j.frame(camera, horse);
      return horse.worldToLocal(camera.position.clone());
    };
    const flat = localEye(0);
    expect(flat.z).toBeLessThan(-.1);
    for (const slope of [-.25, -.16, .14, .22]) {
      expect(localEye(slope).distanceTo(flat)).toBeLessThan(1e-6);
    }
  });

  it('clears the hat before retreating and changes view without changing pace', () => {
    const a = new Journey(items), b = new Journey(items);
    const camera = new T.PerspectiveCamera(), horse = new T.Mesh();
    for (const j of [a, b]) {
      j.advance(mountTime + tick);
      expect(j.inSaddle).toBe(true);
      j.start('walk', .32);
    }
    a.third = true;
    const last = new T.Vector3();
    for (let i = 0; i < 215; i++) {
      if (i === 106) a.third = false;
      a.advance(tick);
      b.advance(tick);
      a.frame(camera, horse);
      if (i) expect(camera.position.distanceTo(last)).toBeLessThan(.1);
      if (!a.eyes && camera.position.length() < 3.1) expect(camera.position.y).toBeGreaterThan(2.62);
      last.copy(camera.position);
    }
    expect(a.back).toBe(0);
    expect(JSON.stringify(a.ride)).toBe(JSON.stringify(b.ride));
  });

  it('does not cross a trunk, a person, a fire, the wheel or a moving column, even at speed', () => {
    expect(canStand(origin.x, origin.z, origin.yaw, items)).toBe(true);
    for (const [x, z] of [[-3.28, -.75], [1.98, -2.76], [2.46, -.43], [2.8, -2]]) {
      expect(canStand(x, z, 0, items)).toBe(false);
    }
    const traffic = column();
    for (const angle of [0, -.35, -.72, -1.24, -1.64, 1.26]) {
      const ride = new Ride(items);
      ride.yaw = angle;
      for (let n = 0; n < 500; n++) {
        ride.step(3, 0);
        expect(canStand(ride.x, ride.z, ride.yaw, items)).toBe(true);
        expect(canStand(ride.x, ride.z, ride.yaw, traffic(ride.columnTime))).toBe(true);
        if (ride.blocked) break;
      }
      if (!angle) expect(ride.blocked).toBe(true);
    }
  });
});

describe('G-1 · returning to the saddle', () => {
  it.each([['camp', 2.91], ['hollow', 3.17], ['road', 1.5]] as const)('stops before getting down, then mounts in place · %s', (place, time) => {
    const j = new Journey(items);
    visit(j, place, time);
    expect(j.ride.speed).toBeGreaterThan(1);
    j.changeSeat();
    for (let i = 0; i < 380; i++) {
      j.advance(tick);
      if (!j.inSaddle) expect(j.ride.speed).toBe(0);
    }
    expect(j.standing).toBe(true);
    for (const v of [j.ride.pitch, j.ride.roll, j.ride.lift, j.ride.seat, j.ride.lean, j.ride.hands])
      expect(Math.abs(v)).toBeLessThan(1e-6);
    const { x, z, yaw, beside, columnTime } = j.ride;
    expect(Math.hypot(beside.x - x, beside.z - z)).toBeGreaterThan(.7);
    for (const [a, b, size] of items) expect(Math.hypot(beside.x - a, beside.z - b)).toBeGreaterThan(size + .33);
    j.advance(1, -1);
    expect(j.ride.columnTime).toBeGreaterThan(columnTime);
    j.changeSeat();
    j.advance(mountTime + .03);
    expect(j.inSaddle).toBe(true);
    expect([j.ride.x, j.ride.z, j.ride.yaw]).toEqual([x, z, yaw]);
    expect(beside.side).toBe(0);
  });

  it('clears the wagon on dismount, without raising the view on the open bank', () => {
    const j = new Journey(items), camera = new T.PerspectiveCamera(), horse = new T.Mesh();
    visit(j, 'road', .8);
    j.look -= 364 * .006;
    j.changeSeat();
    const previous = new T.Vector3();
    for (let i = 0; i < 350; i++) {
      j.advance(tick);
      const r = j.ride;
      horse.position.set(r.x, surfaceHeight(r.x, r.z), r.z);
      j.frame(camera, horse);
      if (i) expect(camera.position.distanceTo(previous)).toBeLessThan(.1);
      previous.copy(camera.position);
    }
    expect(j.standing).toBe(true);
    const r = j.ride;
    const toEye = new T.Vector3().subVectors(camera.position, horse.position);
    const wagons = column()(r.columnTime, r.x).filter(o => o[2] === .86);
    const hits = wagons.filter(([x, z, radius]) => {
      const d = ((x - r.x) * toEye.x + (z - r.z) * toEye.z) / (toEye.x ** 2 + toEye.z ** 2);
      return d > 0 && d < 1 && Math.hypot(x - r.x - d * toEye.x, z - r.z - d * toEye.z) < radius;
    });
    expect(hits.length).toBeGreaterThan(0);
    expect(toEye.y).toBeGreaterThan(4);
    j.look = j.tilt = 0;
    j.frame(camera, horse);
    expect(camera.position.y - horse.position.y).toBeCloseTo(1.49, 6);
    visit(j, 'halt', 3.4);
    horse.position.set(j.ride.x, 0, j.ride.z);
    j.frame(camera, horse);
    expect(camera.position.y).toBeCloseTo(1.49, 6);
  });

  it('checks both sides and refuses an occupied landing', () => {
    const r = new Ride([]);
    expect(r.landing()).toBe(true);
    const right: Obstacle = [r.beside.x, r.beside.z, .21];
    const second = new Ride([right]);
    expect(second.landing()).toBe(true);
    expect(second.beside.side).toBe(-1);
    const { x, z } = second.beside;
    const trapped = new Ride([right, [x, z, .21]]);
    expect(trapped.landing()).toBe(false);
    expect(trapped.beside.side).toBe(0);
  });
});

describe('G-1 · hooves at the fires', () => {
  it('hears a faster horse from further away, lets the sleeper breathe and forgets the pass', () => {
    const quiet = new Reactions(), fast = new Reactions();
    const sentry = fast.people[2];
    for (let i = 0; i < 120; i++) {
      quiet.step(i * tick, sentry.x - 5.6, sentry.z, 1.42);
      fast.step(i * tick, sentry.x - 5.6, sentry.z, 5.84);
    }
    expect(quiet.people[2].value).toBe(0);
    expect(sentry.value).toBeGreaterThan(.8);
    expect(sentry.voiceAt).toBeCloseTo(.67);
    for (let i = 120; i < 180; i++) fast.step(i * tick, 1.2, -2.76, 5.84);
    expect(fast.people[0].value).toBe(0);
    expect(fast.people[0].voiceAt).toBe(-1);
    fast.step(5, 10, 0, 0);
    expect(sentry.value).toBe(0);
    expect(sentry.since).toBe(-1);
  });

  it('reaches the five other listeners on the field and beside the wagons', () => {
    const j = new Journey(items);
    for (const [job, start] of [['warm', 0], ['call', 0], ['mend', 1.15], ['shoulder', 1.66], ['listen', 1.32]] as const) {
      const pose = (t: number) => {
        if (job === 'shoulder' || job === 'listen') visit(j, 'road', t);
        else j.start('gallop', t);
        return j.ride.reactions.people.find(p => p.job === job)!.value;
      };
      expect(pose(start)).toBeLessThan(.25);
      expect(pose(start + .75)).toBeGreaterThan(.8);
    }
  });

  it('plays the gestures through real approaches and restores the recording marks on seek', () => {
    const j = new Journey(items);
    visit(j, 'sentry', 1.8);
    expect(j.ride.reactions.people[2].value).toBe(0);
    visit(j, 'sentry', 2.5);
    const after = JSON.stringify(j.ride.reactions);
    expect(j.ride.reactions.people[2].value).toBeGreaterThan(.66);
    expect(j.ride.reactions.people[0].value).toBe(0);
    visit(j, 'listen', 2.9);
    expect(j.ride.reactions.people[7].value).toBe(0);
    visit(j, 'listen', 3.6);
    expect(j.ride.reactions.people[7].value).toBeGreaterThan(.9);
    visit(j, 'sentry', 2.5);
    expect(JSON.stringify(j.ride.reactions)).toEqual(after);
    expect(new Set(voices.map(v => v.id)).size).toBe(3);
    for (const v of voices) {
      const person = j.ride.reactions.people.find(p => p.job === v.who)!;
      expect([v.at[0], v.at[2]]).toEqual([person.x, person.z]);
      expect(v.at[1]).toBeGreaterThan(surfaceHeight(person.x, person.z) + 1.43);
    }
  });
});

describe('G-1 · road to Mozhaisk', () => {
  it('emerges beside the wagons, can wait indefinitely, turn back and ride on', () => {
    const j = new Journey(items);
    visit(j, 'road', 0);
    expect(j.ride.arrival).toBe(0);
    expect(j.ride.speed).toBe(0);
    const traffic = column();
    j.target = 2;
    for (let i = 0; i < 550; i++) {
      j.advance(tick);
      const r = j.ride;
      expect(canStand(r.x, r.z, r.yaw, traffic(r.columnTime, r.x))).toBe(true);
    }
    expect(j.ride.x).toBeGreaterThan(12);
    expect(j.ride.arrival).toBe(1);
    j.target = 0;
    j.advance(1);
    const { x, z, yaw } = j.ride;
    j.advance(10);
    expect([j.ride.x, j.ride.z, j.ride.yaw]).toEqual([x, z, yaw]);
    j.advance(2.07, -1);
    expect(j.ride.yaw).not.toBe(yaw);
    j.advance(1.5);
    expect(j.ride.arrival).toBe(0);
  });
});

describe('G-1 · bridle and hair buffers', () => {
  it('resamples a new strand of the same length and preserves earlier strips when buffers grow', () => {
    const k = new Carving();
    k.line([[0, 0, 0], [0, 1, 0], [1, 1, 0]], .003, 0x331100, MANE, .15, 8);
    const first = k.finish();
    k.line([[0, 0, 0], [0, 1, 1], [1, 1, 6]], .01, 0x604425, LEATHER, 1, 16, [1, 0, 0]);
    const g = k.finish(), n = first.attributes.position.count;
    expect(n).toBe(9 * 4);
    for (const name in first.attributes) {
      const a = first.attributes[name], b = g.attributes[name];
      expect(b.count).toBe(n + 17 * 8);
      expect(b.array.slice(0, a.array.length)).toEqual(a.array);
    }
    expect(g.index!.count).toBe((8 * 4 + 16 * 8) * 6);
    expect(g.index!.getX(first.index!.count)).toBe(n);
    const ref = new T.CatmullRomCurve3([new T.Vector3(), new T.Vector3(0, 1, 1), new T.Vector3(1, 1, 6)]);
    const tangent = ref.getTangentAt(.5);
    const normal = new T.Vector3().fromBufferAttribute(g.attributes.normal, n + 8 * 8);
    expect(normal.length()).toBeCloseTo(1, 6);
    expect(tangent.dot(normal)).toBeCloseTo(0, 6);
  });
});

describe('G-1 · the road edge', () => {
  it('grips the awl on the current frame even before the renderer updates the fingers', () => {
    const man = new T.Group(), bones: Record<string, T.Bone> = {};
    for (const side of ['L', 'R']) {
      const wrist = bones['hand' + side] = new T.Bone();
      wrist.position.x = side === 'L' ? .1 : -.1;
      man.add(wrist);
      for (const finger of ['d31', 'd23']) {
        const joint = bones[finger + side] = new T.Bone();
        joint.matrixAutoUpdate = false;
        wrist.add(joint);
      }
    }
    const pose = repair(man, bones);
    man.updateMatrixWorld(true);
    const at = (y: number) => {
      bones.handR.position.y = y;
      pose();
      return man.children[2].position.y;
    };
    const first = at(.81);
    expect(at(.77)).toBeCloseTo(first - .04, 6);
    expect(at(.81)).toBe(first);
  });

  it('seats the centre and perimeter of every fire on the rendered triangles', () => {
    const ground = land(morning({ value: 0 }), {});
    const cast = new T.Raycaster();
    const start = new T.Vector3(), down = new T.Vector3(0, -1, 0);
    expect(fires).toHaveLength(7);
    for (const [x, z] of fires) for (const [dx, dz] of [[0, 0], [.83, 0], [-.83, 0], [0, .83], [0, -.83]]) {
      cast.set(start.set(x + dx, 10, z + dz), down);
      const hit = cast.intersectObject(ground)[0];
      expect(floorAt(x + dx, z + dz)).toBeCloseTo(hit.point.y, 5);
    }
  });

  it('refines the horse and driver without moving the original silhouette at range', () => {
    const base = middle(true), near = team();
    expect(near.index!.count).toBe(4 * base.index!.count);
    const original = base.attributes.position;
    expect(near.attributes.position.array.slice(0, original.array.length)).toEqual(original.array);
    const delta = near.attributes.bend;
    expect(delta.array.every(Number.isFinite)).toBe(true);
    expect(delta.array.some(x => Math.abs(x) > .003)).toBe(true);
    expect(delta.array.slice(0, original.array.length).every(x => x === 0)).toBe(true);
  });
});

describe('G-4 · saddle lens and ground contact', () => {
  it('plants both skinned soles of the sentry on the bank', async () => {
    const buf = readFileSync('src/field3d/courier/camp.glb');
    const { scene } = await new GLTFLoader().parseAsync(new Uint8Array(buf).buffer, '');
    const { bones, turn } = skeleton(scene);
    const id = places.findIndex(([job]) => job === 'watch');
    const [, x, z, yaw, h, w] = places[id], scale = h / 1.745;
    for (const side of ['L', 'R'] as const) stand(turn, side, id % 2 ? -1 : 1);
    scene.position.set(x, rise(x, z), z);
    scene.rotation.y = yaw;
    scene.scale.set(scale * w, scale, scale);
    plantBoots(scene, bones);
    scene.updateMatrixWorld(true);
    const boots = scene.getObjectByName('Boots') as T.SkinnedMesh;
    const p = boots.geometry.attributes.position, vertex = new T.Vector3();
    const gap = [Infinity, Infinity];
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > .08) continue;
      boots.getVertexPosition(i, vertex).applyMatrix4(boots.matrixWorld);
      const k = Number(p.getX(i) < 0);
      gap[k] = Math.min(gap[k], vertex.y - surfaceHeight(vertex.x, vertex.z));
    }
    for (const clearance of gap) expect(Math.abs(clearance)).toBeLessThan(.005);
  });

  it('keeps the vertical field while standing trunks stay upright at the edges', () => {
    const j = new Journey(items), camera = new T.PerspectiveCamera(70, 16 / 9);
    j.start('walk', .4);
    j.ride.pitch = 0;
    j.ride.yaw = 0;
    j.frame(camera, new T.Mesh());
    camera.updateMatrixWorld();
    for (const side of [-1, 1]) {
      const ray = new T.Vector3(0, side, 0).unproject(camera).sub(camera.position);
      expect(Math.atan2(ray.y, -ray.z)).toBeCloseTo(-.437 + side * T.MathUtils.degToRad(35), 6);
      const project = (height: number) => new T.Vector3(3.8 * side, height, -4).add(camera.position).project(camera);
      const low = project(-2.25), high = project(-.44);
      expect(Math.abs(high.x)).toBeGreaterThan(.55);
      expect(Math.abs((high.x - low.x) * camera.aspect / (high.y - low.y))).toBeLessThan(.1);
    }
  });
});

describe('G-4 · an obstruction across the column', () => {
  it('diverts locally, signals and closes ranks without clipping the horse or the next file', () => {
    const j = new Journey(items), traffic = column();
    j.advance(29 * .075);
    j.advance(14 * .075, 1);
    j.target = 2;
    j.advance(81 * .075);
    j.target = 0;
    const r = j.ride, start = r.columnTime;
    let warned = false, slowed = false, passing = false, margin = Infinity;
    const motion = r.passage.motion;
    const first = (i: number) => i < order.length ? i : order.length + (i - order.length) * 4;
    for (let n = 0; n < 30 * 120; n++) {
      j.advance(tick);
      const who = traffic(r.columnTime, r.x, motion);
      expect(canStand(r.x, r.z, r.yaw, who)).toBe(true);
      for (let i = 0; i < motion.length; i++) {
        const m = motion[i], dx = who[first(i)][0] - r.x;
        if (m.signal > .75) warned = true;
        if (dx < -1.5 && m.pace < .85) slowed = true;
        if (dx > .4 && dx < 1 && Math.abs(m.side) > .25 && m.pace > .55) passing = true;
        // The tail can reach the distant repeat after a long wait.
        // Test it too, including the last axle of each cart.
        for (let a = first(i); a < first(i + 1); a++) {
          const [x, z, radius] = who[a];
          for (let b = first(i + 1); b < who.length; b++) {
            const o = who[b];
            if (Math.abs(o[0] - x) < 2)
              margin = Math.min(margin, Math.hypot(o[0] - x, o[1] - z) - radius - o[2]);
          }
        }
      }
    }
    expect(r.columnTime - start).toBeCloseTo(30, 5);
    expect(margin).toBeGreaterThanOrEqual(-1e-8);
    expect([warned, slowed, passing]).toEqual([true, true, true]);
  });
});
