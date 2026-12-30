/* field3d/room/nature.ts — the living outdoors of a 1:1 scene (types/sandbox.ts 2.6): water with the sky in it and foam along its
   banks, trees, bushes and reeds swaying in the wind. Each class is one draw: all the water of a scene one mesh, each kind of tree
   one instanced mesh. The streets' things, the roads and the smoke are streets.ts; buildOutdoors gathers both for the engine.

   Everything that moves is a function of the scene's clock (CLAUDE.md §10): the waves, the sway, the foam are evaluated in the
   shaders from `t`, so a frame at a second is the same however it was reached. Placement is seeded from the scene's id: the same
   grove on every run and every device. Nothing is fetched. */

import * as THREE from 'three';
import { gregorianToJdn } from '../../core/calendar';
import { CLOUDS_GLSL } from '../shared/clouds';
import { buildStars } from '../shared/stars';
import { clock } from './atmosphere';
import { weatherOf, type DayWeather } from './weather';
import { buildTurf } from './land';
import { LEAF_CUT_GLSL, leafSheet } from './leaves';
import { seasonOf, SWAY, treeGeometry, TREE_HEIGHT } from './treekit';
import type { FabricPart, Grove, RoomScene, Tree, Water } from '../../types/sandbox';
import { buildOpenFires, buildSmoke } from './smoke';
import { buildClutter, buildRoads, patchesOf } from './streets';
import { buildThrong, type Ahead } from './throng';
import { moundAt, treadsOf } from './land';
import { bendsOf } from './shore';
import { buildWater, surfaced } from './water';
import { GUST_GLSL, rng, seedOf, smooth, windOf } from './wind';

export { buildOpenFires, buildSmoke } from './smoke';
export { buildWater, foamAt, shoreDistance, surfaced } from './water';
export { gust, noise2, rng, seedOf, windOf } from './wind';
export { seasonOf, treeGeometry, TREE_HEIGHT, type Season } from './treekit';

const TAU = Math.PI * 2, D2R = Math.PI / 180;

/** The light of the hour, as index.ts light() computes it: the sky's zenith and horizon, the sun's direction, its strength (0..1)
 *  and how far the day has come (0 night, 1 day). */
export interface OutdoorLight { top: THREE.Color; horizon: THREE.Color; sun: THREE.Vector3; sunK: number; day: number }

/* ———— trees ———— */

/** A tree where it stands: position, height, turn (radians), its scale across and up, and a hue offset (−1..1). */
export interface Placed { x: number; y: number; z: number; height: number; turn: number; spread: number; hue: number }

/** Where a grove's trees stand. Explicit `at` entries keep their place (and their height, if given); an `area` is filled by a
 *  best-candidate scatter (each tree the farthest of a few seeded candidates from those already set), so the trees are spaced as
 *  a wood is, not in a grid and not in clumps. Pure and deterministic: the same seed gives the same grove. */
export function placeGrove(g: Grove, seed: number): Placed[] {
  const H = g.height ?? TREE_HEIGHT[g.tree], out: Placed[] = [];
  const r = rng(g.area?.seed ?? seed);
  const traits = (fixed?: number) => {
    const s = fixed ? 1 : 0.82 + 0.3 * r();
    return { height: (fixed ?? H) * s, turn: r() * TAU, spread: 0.88 + 0.24 * r(), hue: r() * 2 - 1 };
  };
  const y = g.y ?? 0;
  for (const a of g.at ?? []) out.push({ x: a[0], y, z: a[1], ...traits(a[2] ?? undefined) });
  if (g.area) {
    const [minX, maxX, minZ, maxZ] = g.area.bounds, set: [number, number][] = [];
    for (let i = 0; i < g.area.count; i++) {
      let best: [number, number] = [minX, minZ], bestD = -1;
      for (let c = 0; c < 8; c++) {
        const x = minX + (maxX - minX) * r(), z = minZ + (maxZ - minZ) * r();
        let d = Infinity;
        for (const p of set) d = Math.min(d, (p[0] - x) ** 2 + (p[1] - z) ** 2);
        if (d > bestD) { bestD = d; best = [x, z]; }
      }
      set.push(best);
      out.push({ x: best[0], y, z: best[1], ...traits() });
    }
  }
  return out;
}

export interface BuiltGroves {
  group: THREE.Group;
  /** draws (one a kind) and triangles, for the budget */
  draws: number;
  triangles: number;
  update(t: number): void;
  dispose(): void;
}

/** One instanced draw a kind of tree: the shape built once, the instances placed, turned, scaled and tinted; the wind sways the
 *  crowns in the vertex shader (a function of the clock and of the tree's place, so a gust travels through a wood); autumn turns
 *  the leaves tree by tree. */
/** a tree on a hill stands on the hill's own slope, whatever level its grove was given (one level for a whole hillside) */
const uphill = (parts: readonly FabricPart[]) => (p: Placed): Placed => {
  const hills = parts.filter((h) => h.kind === 'mound' && !h.turn && Math.min(h.size[0], h.size[2]) > 60);
  const on = Math.max(...hills.map((h) => moundAt(h, p.x, p.z) ?? -Infinity), -Infinity);
  if (on === -Infinity) return p;
  const level = parts.filter((b) => b.kind === 'box' && !b.turn && (b.material === 'grass' || b.material === 'earth') && Math.abs(p.x - b.at[0]) <= b.size[0] / 2 && Math.abs(p.z - b.at[2]) <= b.size[2] / 2).map((b) => b.at[1] + b.size[1]);
  return { ...p, y: Math.max(on, ...level) };
};
/** the trees on the banks of a stream that winds go with their bank, less and less up to forty metres from it */
const banked = (water: Water[], bends: ReadonlyMap<string, (along: number) => number>) => (p: Placed): Placed => {
  for (const w of water) {
    const bend = bends.get(w.id), [x0, x1, z0, z1] = w.bounds, flat = x1 - x0 > z1 - z0;
    if (!bend) continue;
    const d = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1)), k = 1 - smooth(12, 40, d);
    if (k > 0) return flat ? { ...p, z: p.z + k * bend(p.x) } : { ...p, x: p.x + k * bend(p.z) };
  }
  return p;
};

export function buildGroves(groves: Grove[], seedScene: string, at: { date?: string; lat?: number; wind?: [number, number] } = {}, moved: (p: Placed) => Placed = (p) => p): BuiltGroves | null {
  if (!groves.length) return null;
  const { season, k: autumn, month } = seasonOf(at.date ?? '2000-06-21', at.lat ?? 50);
  const wind = at.wind ?? windOf(seedScene), base = seedOf(seedScene);
  const byKind = new Map<Tree, Placed[]>();
  groves.forEach((g, i) => {
    const list = byKind.get(g.tree) ?? [];
    list.push(...placeGrove(g, (base + Math.imul(i + 1, 0x9e3779b1)) >>> 0).map(moved));
    byKind.set(g.tree, list);
  });
  const group = new THREE.Group();
  group.name = 'Деревья';
  const sheet = leafSheet(), uT = { value: 0 }, uWind = { value: new THREE.Vector2(...wind) }, uLeaves = { value: sheet.map };
  /* the sun's shadow of a tree: cut by the same leaves */
  const shadow = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide });
  shadow.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uLeaves });
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 card; varying vec2 vCard;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCard = card;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${LEAF_CUT_GLSL}`).replace('#include <map_fragment>', 'leafCut(0.);');
  };
  shadow.customProgramCacheKey = () => 'room-tree-shadow';
  const meshes: THREE.InstancedMesh[] = [];
  let triangles = 0;
  for (const [tree, trees] of byKind) {
    if (!trees.length) continue;
    const shape = treeGeometry(tree, season, month), H = TREE_HEIGHT[tree];
    const [sway, flutter] = SWAY[tree];
    const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, side: THREE.DoubleSide, envMapIntensity: 0.25 });
    const own = { uSway: { value: sway }, uFlutter: { value: flutter } };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, own, { uT, uWind, uLeaves });
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', `#include <common>
          attribute vec3 fall; attribute float sway; attribute float leaf; attribute float aFall; attribute vec2 card; varying vec2 vCard;
          uniform float uT, uSway, uFlutter; uniform vec2 uWind;
          varying vec3 vLeafP; varying float vLeaf;
          ${GUST_GLSL}`)
        .replace('#include <color_vertex>', `#include <color_vertex>
          vec3 fallC = fall;
          #ifdef USE_INSTANCING_COLOR
          fallC *= instanceColor.rgb;
          #endif
          vColor.rgb = mix(vColor.rgb, fallC, leaf * aFall);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
          vLeafP = position; vLeaf = leaf; vCard = card;
          /* the wind, turned into the instance's own frame: a lean down the wind with the gust, a slower swing across it, the
             leaves' flutter; the gust reaches a tree later the farther downwind it stands */
          vec3 ip = instanceMatrix[3].xyz;
          float ph = fract(sin(dot(ip.xz, vec2(12.9898, 78.233))) * 43758.5453) * 6.2832;
          float tl = uT - dot(ip.xz, uWind) * .08;
          float g = gust(tl);
          mat3 iM = mat3(instanceMatrix); float s2 = dot(iM[0], iM[0]);
          vec3 wl = transpose(iM) * vec3(uWind.x, 0., uWind.y) / s2;
          vec3 sl = transpose(iM) * vec3(-uWind.y, 0., uWind.x) / s2;
          float bend = sway * uSway * g * (.55 + .45 * sin(tl * 1.3 + ph) + .15 * sin(tl * 2.9 + ph * 1.7));
          transformed += wl * bend + sl * sway * uSway * .25 * sin(tl * 1.1 + ph * 2.3);
          transformed.y -= sway * sway * uSway * g * .1;
          transformed += normal * leaf * uFlutter * (.6 + .4 * g) * sin(uT * 6.3 + dot(position, vec3(3.1, 1.7, 2.3)) + ph);`);
      /* the foliage as leaves, not a cut stone: clusters of light and shade inside the crown from a noise on the tree's own points
         (it moves with the tree), and the crown's edge broken into gaps where the eye grazes it, so no straight facet outlines it */
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vLeafP; varying float vLeaf;
          ${LEAF_CUT_GLSL}
          float lHash(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float lNoise(vec3 x) {
            vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
            return mix(mix(mix(lHash(i), lHash(i + vec3(1, 0, 0)), f.x), mix(lHash(i + vec3(0, 1, 0)), lHash(i + vec3(1, 1, 0)), f.x), f.y),
                       mix(mix(lHash(i + vec3(0, 0, 1)), lHash(i + vec3(1, 0, 1)), f.x), mix(lHash(i + vec3(0, 1, 1)), lHash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
          }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (vLeaf > .5) {
            float ln = .62 * lNoise(vLeafP * 2.6) + .38 * lNoise(vLeafP * 7.3 + 11.);
            float side = abs(dot(normalize(cross(dFdx(vViewPosition), dFdy(vViewPosition))), normalize(vViewPosition)));
            diffuseColor.rgb *= (.66 + .56 * ln) * leafCut(1.2 * smoothstep(.34, .08, side));
          }`)
        /* a leaf is lit as its crown is, whichever of its sides one sees */
        .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nif (vLeaf > .5) normal = normalize(vNormal);');
    };
    material.customProgramCacheKey = () => 'room-tree';
    /* Two pines at the camp used to bring the whole western forest into the
       frame. Split after placing the trees, so all the seeds stay the same.
       Only the instance data (including autumn colour) differs by patch. */
    const patches = seedScene === 'tarutino-1812' ? patchesOf(trees, 240, p => [p.x, p.z]) : [trees];
    for (const placed of patches) {
      const geometry = patches.length === 1 ? shape : new THREE.BufferGeometry().setIndex(shape.index);
      if (geometry !== shape) Object.assign(geometry.attributes, shape.attributes);
      const fallK = new Float32Array(placed.length);
      const mesh = new THREE.InstancedMesh(geometry, material, placed.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color();
      placed.forEach((p, i) => {
        const s = p.height / H;
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.turn);
        m.compose(new THREE.Vector3(p.x, p.y, p.z), q, new THREE.Vector3(s * p.spread, s, s * p.spread));
        mesh.setMatrixAt(i, m);
        c.setRGB(1 + 0.07 * p.hue, 1 + 0.03 * Math.sin(p.hue * 5), 1 - 0.06 * p.hue);
        mesh.setColorAt(i, c);
        /* autumn comes tree by tree: some still green in September, all turned by November */
        fallK[i] = season === 'autumn' ? Math.max(0, Math.min(1, autumn * (0.7 + 0.6 * (0.5 + 0.5 * p.hue)))) : 0;
      });
      geometry.setAttribute('aFall', new THREE.InstancedBufferAttribute(fallK, 1));
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
      if (mesh.boundingSphere) mesh.boundingSphere.radius += 2;
      mesh.castShadow = tree !== 'reed';
      mesh.customDepthMaterial = shadow;
      mesh.receiveShadow = true;
      mesh.name = 'Деревья: ' + tree;
      mesh.userData.soft = true;          // leaves neither shade the nooks of a scene nor take their shade (nooks.ts)
      group.add(mesh);
      meshes.push(mesh);
      triangles += (geometry.getAttribute('position').count / 3) * placed.length;
    }
  }
  return {
    group, draws: meshes.length, triangles,
    update(t) { uT.value = t; },
    dispose() {
      group.removeFromParent();
      for (const material of new Set(meshes.map(m => m.material as THREE.Material))) material.dispose();
      for (const m of meshes) { m.geometry.dispose(); m.dispose(); }
      shadow.dispose(); sheet.drop();
    },
  };
}

/* ———— the outdoors gathered for the engine ———— */

export interface Outdoors {
  group: THREE.Group;
  /** the draws this adds by day (one a class), for the budget; a night sky takes up to three more, when the sun's shadows take none */
  draws: number;
  light(l: OutdoorLight): void;
  /** the clock and the eye; true while a frame is needed (something moves, or a surface has just arrived) */
  update(t: number, eye?: { x: number; y: number; z: number }, ahead?: Ahead): boolean;
  /** 2.20: the work of the scene's hall stops or goes on (RoomScene.halt) */
  halt(on: boolean): void;
  /** the roads' painted surfaces at a size (pixels a side) */
  paint(size: number): void;
  dispose(): void;
}

/** The stars and the moon of the scene's own date over its place, and the moon's light on the ground. The hour is read back from
 *  the sun's direction, which the engine gives with the light of the hour. */
function buildNight(data: RoomScene, cover: number) {
  const [, y = 1800, m = 6, d = 21] = (/^([+-]?\d+)-(\d\d)-(\d\d)/.exec(data.date) ?? []).map(Number), jdn = gregorianToJdn({ y, m, d }), phi = data.lat * D2R;
  const stars = buildStars({ glsl: `${CLOUDS_GLSL}\nuniform float uVeilT; float veiled(vec3 ray) { return clouds(ray, vec3(0., 1., 0.), uVeilT, ${cover.toFixed(2)}).x; }`, uniforms: { uVeilT: clock } }, 100.2, clock, 1);
  const moonlight = new THREE.DirectionalLight(0xa9bfe6, 0), sun = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  /* D-65: the moonlight always counts among the scene's lights, at no strength while the moon gives none: a light that comes and
     goes changes the number of lights every shader is made for, and every program of the scene was made again in one frame (the
     weaver's izba at Gorodnya, where the night comes with its own hour: 4–5.7 s without a graphics card) */
  stars.group.add(moonlight, moonlight.target);
  return {
    group: stars.group, stars,
    light(l: OutdoorLight): void {
      sun.copy(l.sun).applyAxisAngle(up, -(data.north ?? 0) * D2R);
      const hour = 12 + (Math.atan2(-sun.x, sun.y * Math.cos(phi) + sun.z * Math.sin(phi)) * 12) / Math.PI;
      stars.set(jdn, hour, data.lat, data.lng, l.sun.y, 1, data.north ?? 0);
      moonlight.position.copy(stars.moon).multiplyScalar(100); moonlight.intensity = stars.light > 0.02 ? 0.9 * stars.light : 0;
    },
    dispose(): void { moonlight.dispose(); stars.dispose(); },
  };
}

/** The water, the trees, the streets' things, the roads and the smoke of a scene, as one group; null when it has none. */
export function buildOutdoors(data: RoomScene, weather: DayWeather = weatherOf(data)): Outdoors | null {
  const { wind } = weather;
  const bends = bendsOf(data), water = buildWater(surfaced(data.water ?? [], data.fabric), wind, bends);
  const groves = buildGroves(data.groves ?? [], data.id, { date: data.date, lat: data.lat, wind }, ((bank, hill) => (p: Placed) => hill(bank(p)))(banked(data.water ?? [], bends), uphill(data.fabric?.parts ?? [])));
  const hall = data.halt && data.spaces.find((s) => s.id === data.halt!.space);
  const clutter = buildClutter(data.clutter ?? [], hall, data.id === 'tarutino-1812' ? 80 : 0), throng = buildThrong(data);
  const roads = buildRoads(data.roads ?? [], weather.wet, data.fabric ? treadsOf(data.fabric) : [], !!data.fabric?.parts.some((p) => p.material === 'grass'));
  const fires = buildOpenFires(data.clutter ?? [], clutter?.group ?? null);
  const smoke = buildSmoke(data.smoke ?? [], wind);
  const { season, k: turned } = seasonOf(data.date, data.lat);
  /* a gale lays the grass over, it does not press it flat */
  const force = Math.hypot(...wind), held = force > 1.3 ? 1.3 / force : 1;
  const turf = buildTurf(data, [wind[0] * held, wind[1] * held], season === 'leaf' ? 0 : season === 'bare' ? 1 : turned, GUST_GLSL);
  if (!water && !groves && !clutter && !throng && !roads && !smoke && !turf) return null;
  const night = buildNight(data, weather.cover);
  const group = new THREE.Group();
  group.name = 'Природа и улицы';
  if (water) group.add(water.mesh);
  if (groves) group.add(groves.group);
  if (clutter) group.add(clutter.group);
  if (throng) group.add(throng.group);
  if (roads) group.add(roads.mesh);
  if (fires) group.add(fires.group);
  if (smoke) group.add(smoke.points);
  if (turf) group.add(turf.mesh);
  group.add(night.group);
  const animated = !!(water || groves || smoke || turf || throng || clutter?.animated);
  return {
    group,
    draws: (water ? 1 : 0) + (groves?.draws ?? 0) + (clutter?.draws ?? 0) + (throng?.draws ?? 0) + (roads ? 1 : 0) + (fires?.draws ?? 0) + (smoke ? 1 : 0) + (turf ? 1 : 0),
    light(l) { roads?.sky(l.horizon); water?.light(l); clutter?.light(l); smoke?.light(l); fires?.light(l); night.light(l); water?.moon(night.stars.moon, night.stars.light); },
    update(t, eye, ahead) {
      throng?.update(t, eye, ahead); roads?.update(t); water?.update(t); groves?.update(t); clutter?.update(t, eye); smoke?.update(t); fires?.update(t); turf?.update(t);
      return animated || (roads?.fresh() ?? false);
    },
    halt(on) { clutter?.halt(on); },
    /* the size stands for the tier: the banks are mirrored from the middle one up */
    paint(size) { roads?.paint(size); water?.mirror(size >= 512, [turf?.mesh, smoke?.points].flatMap((o) => o ?? [])); },
    dispose() { water?.dispose(); groves?.dispose(); clutter?.dispose(); throng?.dispose(); roads?.dispose(); smoke?.dispose(); fires?.dispose(); turf?.dispose(); night.dispose(); group.removeFromParent(); },
  };
}
