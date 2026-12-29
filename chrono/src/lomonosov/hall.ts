import * as T from 'three';
import { softwareRenderer } from '../field3d/shared/frameGate';
import { air } from './air';
import { AIR, FILLS, finishes, SHADES } from './finish';
import { Smelt } from './forge';
import { forgeFiles, laboratoryFiles } from './load';
import { optics } from './optics';
import { Bench } from './things';
import { TUB, WIDE, Water } from './water';

/* The same laboratory seen from the hall of 1752 (field3d/room/seat.ts `room`, board LAB-7): the walls, the hearth, the tables and
   what stands on them are the ones the viewer sits down to, with their own light; what came into the room by 1756 is not there yet.
   Drawn in the page's own renderer; the people and the things of the scene are drawn into the same picture, before it is developed. */
/** the hall's axes (x along the building, z across) and the table's (x from the window wall, −z down the hall): a quarter turn and a shift */
const TURN = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2), SHIFT = new T.Vector3(4.16, 0, -5.29);
export const toLab = (p: T.Vector3): T.Vector3 => p.applyQuaternion(TURN).add(SHIFT);
/** what is drawn over the room: the layer of the scene's own people and things */
export const OVER = 2;
/** the hearth's coals, where the fire's light comes from in the hall */
const HEARTH = new T.Vector3(3.9, 1.0, -3.4);

export interface Hall {
  /** a thing or the people of the scene are to be drawn in this room's light: its material asks the room's air */
  light(m: T.Material): void;
  /** the scene's things that this room shows itself; the scene's own shapes of them are drawn only in the hand */
  readonly shows: ReadonlySet<string>;
  /** the scene's people and things, already on the layer OVER, made ready to be drawn here */
  meet(scene: T.Scene): Promise<unknown>;
  /** those who stand in the hall: [x, z, height] each, for the shade under them */
  stand(who: readonly (readonly [number, number, number])[]): void;
  /** `fire` 0..1: the hearth from embers to a full fire; `tilt`: the scales with a weight in the pan; `wrote`: the trial is in the journal; `open`: the eye not yet used to the light */
  draw(scene: T.Scene, camera: T.PerspectiveCamera, seconds: number, how: { fire: number; tilt: number; open: number; wrote: boolean }, to?: T.WebGLRenderTarget | null): void;
  /** the viewer has sat down: the card's memory is given to the table, which has the same maps; the next picture takes it back */
  rest(): void;
  dispose(): void;
}

/** a few lines of a quick pen: that a trial was written down is known, its words are not ours to make up */
function hand(): HTMLCanvasElement {
  const c = document.createElement('canvas'), g = c.getContext('2d')!;
  c.width = 512; c.height = 720; g.strokeStyle = 'rgba(46,28,15,.9)'; g.lineWidth = 3.2; g.lineCap = 'round';
  for (let l = 0; l < 4; l++) for (let x = 46, w = 0; x < 380 - 70 * (l % 2); w++) {
    const long = 26 + 22 * ((w * 7 + l * 3) % 4), y = 360 + l * 42;
    g.beginPath();
    for (let i = 0; i <= long; i += 2) { const h = 5 + 9 * Number((Math.floor(i / 9) + w + l) % 4 === 0); g.lineTo(x + i, y - h * (.5 + .5 * Math.sin(i * .72 + w)) + Math.sin(l + x * .01) * 2); }
    g.stroke(); x += long + 15;
  }
  return c;
}
export async function hall(renderer: T.WebGLRenderer, gone: AbortSignal): Promise<Hall> {
  const cam = new T.PerspectiveCamera(58, 16 / 9, .05, 30), over = cam.clone();
  over.layers.set(OVER);
  const [files, wares] = await Promise.all([laboratoryFiles(renderer), forgeFiles(renderer)]), lens = optics(renderer, cam, softwareRenderer(renderer.getContext()));
  const c = files.places.coals, coals = new T.Vector3(c[0], c[2], -c[1]!), leaf = hand(), ink = new T.CanvasTexture(leaf), written: T.Mesh[] = [];
  const f = finishes(files, lens.room, coals, ink, HEARTH), scene = new T.Scene(), glass = new T.Scene();
  const same = new Map<string, [T.Material, T.Material]>();
  for (const p of files.still) {
    if ((p.year ?? 0) > 1752) continue;
    const solid = p.kind === 'solid' || p.kind === 'metal', key = p.kind + p.set;
    const two = solid ? same.get(key) ?? same.set(key, [f.material(p), f.depth(p)]).get(key)! : [f.material(p), f.depth(p)] as const;
    const m = new T.Mesh(p.geometry, two[0]);
    if (solid) f.reach(m);
    if (p.kind === 'write') { m.visible = false; m.renderOrder = 2; written.push(m); scene.add(m); continue; }
    if (p.kind !== 'glass' && p.kind !== 'sheet') { const d = new T.Mesh(p.geometry, two[1]); d.renderOrder = -9; scene.add(d); }
    if ((p.kind === 'glass' && !FILLS.has(p.mat)) || p.kind === 'sheet') glass.add(m); else scene.add(m);
    m.renderOrder = p.kind === 'sheet' ? 5 : p.set === 'b' || p.set === 'c' ? 1 : 0;
  }
  const scales = Bench.still(files, f, scene);
  const taper = Smelt.still(files, wares, f, scene, glass, lens.room);
  air(scene, f.time, f.flicker, coals, coals.clone().add(new T.Vector3(0, .05, 0)));
  const tub = new Water(TUB, WIDE, f.air, f.time);
  scene.add(tub.mesh);
  /* the people and the things of the scene stand in the light of this very air (load.ts `air`), not under lamps of their own */
  const here = { value: 0 };
  const light = (m: T.Material): void => {
    const was = m.onBeforeCompile, key = m.customProgramCacheKey;
    m.onBeforeCompile = function (shader, r) {
      was.call(m, shader, r);
      Object.assign(shader.uniforms, f.air, { madeHere: here, madeFire: f.flicker });
      shader.fragmentShader = shader.fragmentShader.replace('void main() {', `uniform float madeHere, madeFire;\n${AIR}\nvoid main() {`)
        .replace('#include <lights_fragment_maps>', `#include <lights_fragment_maps>
        if (madeHere > .5) {
          vec3 q = cameraPosition - vViewPosition * mat3(viewMatrix), k = inverseTransformDirection(normal, viewMatrix);
          k = vec3(k.z, k.y, -k.x); q = vec3(q.z + ${SHIFT.x.toFixed(2)}, q.y, ${SHIFT.z.toFixed(2)} - q.x);
          vec4 lit = airAt(q + k * .06, k);
          vec3 warm = vec3(1.9, .86, .30) * lit.a * madeFire;
          irradiance += PI * (lit.rgb + mix(vec3(dot(warm, vec3(.45, .45, .1))), warm, .74));
        }`);
    };
    m.customProgramCacheKey = () => key.call(m) + '-made';
    m.needsUpdate = true;
  };
  const size = new T.Vector2(), had = new T.Vector2(), balls = f.balls.value;
  /* the maps go to the card one a picture, and the programs are made ahead: the page never stops for the room */
  const maps = [...[files.a, files.b, files.c].flatMap((m) => Object.values(m) as T.Texture[]), ...Object.values(files.own) as T.Texture[], ...Object.values(wares.own) as T.Texture[], files.probe, files.yard];
  for (const t of maps) { if (gone.aborted) break; renderer.initTexture(t); await new Promise((r) => setTimeout(r, 0)); }
  if (!gone.aborted) await Promise.all([lens.ready(scene), lens.ready(glass)]);
  return {
    shows: new Set(['hearth', 'table', 'journal', 'balance', 'bellows', 'retort', 'mortar']), light,
    meet: (own) => lens.ready(own, over),
    stand(who) {
      let i = 0;
      const put = (x: number, y: number, z: number, r: number): void => { if (i < SHADES) { const p = toLab(new T.Vector3(x, y, z)); balls[i++]!.set(p.x, p.y, p.z, r); } };
      for (const [x, z, h] of who) { put(x, .12, z, .13); put(x, h * .34, z, .17); put(x, h * .68, z, .20); }
      while (i < SHADES) balls[i++]!.set(0, 0, 0, 0);
    },
    draw(own, camera, seconds, how, to = null) {
      renderer.getDrawingBufferSize(size);
      if (!size.equals(had)) { had.copy(size); lens.resize(size.x, size.y); f.pixel.value.set(1 / size.x, 1 / size.y); }
      for (const k of [cam, over]) { k.fov = camera.fov; k.aspect = camera.aspect; k.updateProjectionMatrix(); }
      over.position.copy(camera.position); over.quaternion.copy(camera.quaternion); over.updateMatrixWorld();
      cam.position.copy(toLab(over.position.clone())); cam.quaternion.copy(camera.quaternion).premultiply(TURN); cam.updateMatrixWorld();
      f.wide.value = Math.tan(camera.fov * Math.PI / 360) / size.y;
      lens.time.value = f.time.value = seconds;
      /* the embers never go out; a fire made up is as bright as the maps have it, and a little more */
      const breath = 1 + .055 * Math.sin(seconds * 2.1) + .04 * Math.sin(seconds * 5.3 + 1) + .03 * Math.sin(seconds * 11.7 + 2);
      f.flicker.value = (.9 + .45 * how.fire) * breath;
      lens.focus.value = 2.4; lens.soft.value = .25; lens.open.value = how.open;
      const p = coals.clone().project(cam), far = 1.05 / cam.position.distanceTo(coals);
      lens.heat.value.set((p.x + 1) / 2, (p.y + 1) / 2, .085 * far * 16 / 9 / cam.aspect, p.z < 1 ? .20 * far : .0001);
      taper(seconds); scales(how.tilt); for (const m of written) m.visible = how.wrote;
      const { toneMapping } = renderer, { background, fog, environmentIntensity } = own;
      renderer.toneMapping = T.NoToneMapping;
      own.background = null; own.fog = null; own.environmentIntensity = .12; here.value = 1;
      tub.draw(renderer, scene, cam);
      try { lens.draw(scene, glass, () => { renderer.render(own, over); }, to); }
      finally { renderer.toneMapping = toneMapping; own.background = background; own.fog = fog; own.environmentIntensity = environmentIntensity; here.value = 0; }
    },
    rest() { for (const t of maps) t.dispose(); lens.resize(1, 1); had.set(0, 0); },
    dispose() {
      for (const s of [scene, glass]) { s.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); for (const x of [m.material ?? []].flat()) x.dispose(); }); s.clear(); }
      for (const m of [files.a, files.b, files.c]) for (const t of Object.values(m)) t.dispose();
      for (const t of [...Object.values(files.own), ...Object.values(wares.own), files.probe, files.yard, ink, ...files.air.map((g) => g.map)]) t.dispose();
      files.still.length = files.moving.length = 0; tub.dispose(); lens.dispose();
    },
  };
}
