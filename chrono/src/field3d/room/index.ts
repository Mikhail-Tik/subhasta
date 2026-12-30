/* field3d/room — the engine of the time machine's 1:1 scenes (a laboratory, a study, a reading room, a square): a building and its
   yard from the scene's data, the things one takes up, the quest, the lenses, the horizon of time, the sound. It knows no scene by
   name (CLAUDE.md §7): it reads a RoomScene (types/sandbox.ts, schema 2.5). It borrows the page's renderer the way the Paris pilot
   does and gives it back whole on dispose (geometries, materials, textures, shadow maps, audio, the environment map).

   What a reader can do, as a 15-year-old would want it: walk at 1.7 m (keys, a drag, a click on the floor), fly (F: up over the
   roofs on a spring, down again where one is), and take any thing through four steps — look at it where it lies (an orbit),
   take it into the hand (it comes up before the eye in its own light, with its sound), turn it every way (a drag that spins and
   settles), use it (its action, and it goes back to its place). The picture: painted PBR surfaces (textures.ts), an environment
   map for metal and glass, the sky of the hour, shafts of sun with dust from the windows, the fire's and the candles' light,
   people of the time at work (people.ts), the far mountains (atmosphere.ts). Budget: ≤ 115 draws, DPR ≤ 1.5. */

import { entrance, mountedFigure, section, threshold, warrant } from '../torzhok/review';
import { linked } from '../shared/linked';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { Figure, RoomScene } from '../../types/sandbox';
import { hourAt, act, choose, look, readState, writeState, glow, type SandboxState } from '../../core/sandbox';
import { declination } from '../../core/sun';
import { openAir } from '../shared/daylight';
import { FrameGate, softwareRenderer } from '../shared/frameGate';
import { preference, remember, Resolution, tiers, type Quality } from '../shared/quality';
import { buildFabric } from './fabric';
import { SHAPES, readingFace } from './props';
import { pictureCanvas, pictureGeometry } from './pictures';
import { EYE, roomCamera, spring, type Bounds } from './camera';
import { createRoomSound } from './sound';
import { roomUi, type Stop } from './ui';
import { buildPeople, DRESSES, inScene, onTheirFloors, atTheirHeights, SEAT } from './people';
import { createHeed, heedIn, heedLine, heeds } from './heed';
import { createOverheard } from './overheard';
import { likenessOf } from './likeness';
import { figureAt } from './who';
import type { Neighbour } from '../shared/doors';
import { aimOf, roomSight, type RoomSight } from '../shared/sight';
import { adaptation, crossingOf, doorStepped } from '../shared/threshold';
import { buildShafts, buildSky, buildSkyline, panesOf } from './atmosphere';
import { buildNooks } from './nooks';
import { buildLamplight, pixels, roomNight } from './lamplight';
import { surfaceSize } from './surfaces';
import { buildOutdoors, seasonOf } from './nature';
import type { Hall } from '../../lomonosov/hall';
import { seatIn, type Seat } from './seat';
import type { Ahead } from './throng';
import { seenAcross } from './sightline';
import { openingWords } from '../../core/opening';
import { buildFalls, frostShade, weatherOf } from './weather';
import { buildBreath } from './breath';
import { buildSearchlights } from './searchlight';
import { FEEL } from './props';
import { planArrival } from './arrival';
import { borrow, placeBuildError } from '../shared/borrow';
import { PRODUCT_NAME } from '../../brand';
import { asking, deskOf } from '../../story/courier/station';
import { placeAt } from './gait';
import { TALK } from './heed';

/** The month and day of a scene's ISO date, the year allowed to be negative and expanded ('-000781-09-15': 782 BC). */
export function partsOfDate(iso: string): { year: number; month: number; day: number } {
  const m = /^([+-]?\d+)-(\d\d)-(\d\d)/.exec(iso);
  return m ? { year: Number(m[1]), month: Number(m[2]), day: Number(m[3]) } : { year: 2000, month: 6, day: 21 };
}
/** «782 до н. э.» for a year before the era, the year itself after it. */
export const yearLabel = (year: number): string => (year < 0 ? `${-year} до н. э.` : String(year));

const D2R = Math.PI / 180;
/** a thing larger than this (its half-diagonal, metres) is looked at where it stands, not taken into the hand: a hearth, a pithos */
export const HAND_MAX = 1.0;


/** The sun in the scene's own axes (x east, y up, z south) at a local solar hour; its height in degrees. */
export function sunLocal(dateIso: string, hour: number, lat: number): { dir: THREE.Vector3; altitude: number } {
  const { month, day: dom } = partsOfDate(dateIso);
  const day = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334][month - 1]! + dom;
  const dec = declination(day) * D2R, phi = lat * D2R, h = 15 * (hour - 12) * D2R;
  const east = -Math.cos(dec) * Math.sin(h);
  const north = Math.cos(phi) * Math.sin(dec) - Math.sin(phi) * Math.cos(dec) * Math.cos(h);
  const up = Math.sin(phi) * Math.sin(dec) + Math.cos(phi) * Math.cos(dec) * Math.cos(h);
  return { dir: new THREE.Vector3(east, up, -north).normalize(), altitude: Math.asin(Math.max(-1, Math.min(1, up))) / D2R };
}

/** The light of the hour: the sky's colour, the sun's strength, how bright a window looks from inside (0..1). */
export function lightOf(altitude: number) {
  const day = THREE.MathUtils.smoothstep(altitude, -6, 12), dusk = Math.max(0, 1 - Math.abs(altitude - 2) / 8);
  const sky = new THREE.Color(0x07090d).lerp(new THREE.Color(0x9aa9b4), day).lerp(new THREE.Color(0xc98d5e), dusk * 0.35);
  /* a northern winter noon is mostly sky: the diffuse light carries the day, the low sun only rakes it */
  return { sky, sun: 2.2 * THREE.MathUtils.smoothstep(altitude, -1, 18), ambient: 0.22 + 1.25 * day, window: 0.06 + 0.94 * day };
}

const LAMPLIT = new THREE.Color(0xffc489);

/** The fire's flicker: a function of time only, so a frame at a second is the same however it was reached. */
export const flicker = (t: number): number => 0.82 + 0.1 * Math.sin(t * 9.1) * Math.sin(t * 3.7 + 1) + 0.08 * Math.sin(t * 23.3) * Math.sin(t * 5.9);

/** A 1:1 scene on the globe's canvas. A scene that fails while it is being built gives back everything it took from the globe
 *  (field3d/shared/borrow.ts) and takes its listeners off; the failure goes on as a PlaceBuildError, and the page shows the globe
 *  again with a line that says so — never a black screen. */
/** `opening`: a view of an outdoor space to come down onto from the globe in place of the space's own (a descent's rung); the
 *  page then goes to it with `see`, which finds the eye already there. */
export function mountRoom(parent: HTMLElement, renderer: THREE.WebGLRenderer, data: RoomScene, onFrame: (calls: number) => void, stops: Stop[] = [], near: Neighbour[] = [], opening?: RoomSight) {
  const loan = borrow(renderer, parent), lifetime = new AbortController();
  try { return build(parent, renderer, data, onFrame, stops, lifetime, near, opening); }
  catch (e) { lifetime.abort(); loan.giveBack(); throw placeBuildError(e); }
}

function build(parent: HTMLElement, renderer: THREE.WebGLRenderer, given: RoomScene, onFrame: (calls: number) => void, stops: Stop[], lifetime: AbortController, near: Neighbour[] = [], opening?: RoomSight) {
  const data = atTheirHeights(onTheirFloors(given));
  const title = document.title;
  document.title = `${data.title} · ${yearLabel(data.year)} | ${PRODUCT_NAME}`;
  const host = document.createElement('section');
  host.className = 'cg rm-host';
  host.style.cssText = 'position:absolute;inset:0;background:#07090d';
  parent.append(host);
  const { signal } = lifetime;
  const { enabled, type, autoUpdate, needsUpdate } = renderer.shadowMap;
  const canvas = renderer.domElement, home = canvas.parentElement!;
  const label = canvas.getAttribute('aria-label'), classes = canvas.className, tab = canvas.getAttribute('tabindex');
  canvas.className = '';
  home.hidden = home.inert = true;
  renderer.setRenderTarget(null);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  canvas.setAttribute('aria-label', `${data.title}. Взгляд — перетаскивание, шаг — стрелки или WASD, предмет — щелчок.`);
  canvas.tabIndex = 0;
  canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none';
  host.append(canvas);

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0x9aa9b4, 30, 420);
  scene.fog = fog;
  /* the ground's colour under the sky: snow throws light back up into a yard and through the windows */
  /* the day's weather (weather.ts): the scene's own record, or a fair day and, by the date and the latitude, a winter */
  const weather = weatherOf(data), winter = weather.snow;
  /* an environment for metal, glass and polish to reflect: a neutral room of light, made once, no picture loaded */
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const envTarget = pmrem.fromScene(roomEnv, 0.04), envMap = envTarget.texture;   /* the target is disposed whole on leaving */
  roomEnv.dispose?.();
  pmrem.dispose();
  scene.environment = envMap;
  const sky = buildSky();
  sky.cover(weather.cover);
  scene.add(sky.mesh);
  const hemi = new THREE.HemisphereLight(0xdde5ec, winter ? 0xb9c2c8 : 0x4a4136, 0.5);
  const floorLight = hemi.groundColor.clone();
  const sun = new THREE.DirectionalLight(0xfff1dc, 2);
  sun.castShadow = true;
  sun.shadow.camera.left = sun.shadow.camera.bottom = -40;
  sun.shadow.camera.right = sun.shadow.camera.top = 40;
  sun.shadow.camera.far = 220;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  const fire = new THREE.PointLight(0xff7a2e, 0, 9, 1.6);
  /* a candle or a lamp set alight lights its corner; the hand's light is the thing-in-hand's own studio */
  const lamp = new THREE.PointLight(0xffb066, 0, 5, 1.8);
  /* 2.20: the lamps of an interior after dark (RoomSpace.lamps): up to three lights, only in a scene that has them */
  const gas = data.spaces.some((s) => s.lamps) ? [0, 1, 2].map(() => new THREE.PointLight(0xffc070, 0, 13, 1.5)) : [];
  const handLight = new THREE.DirectionalLight(0xfff4e6, 0);
  const handRim = new THREE.DirectionalLight(0xbcd0ff, 0);
  /* the hand's studio also lights the second pass (layer 1), where only the thing in hand is drawn */
  handLight.layers.enable(1); handRim.layers.enable(1); hemi.layers.enable(1);
  /* LAB-6: the day of the window over the seat of a work: the brightest place of its room */
  const seatOf = data.spaces.find((s) => s.seat), seatLight = seatOf?.seat?.light ? new THREE.PointLight(0xf4f1e6, 0, 5.5, 1.5) : null;
  if (seatLight) { seatLight.position.set(...seatOf!.seat!.light!.at); scene.add(seatLight); }
  scene.add(hemi, sun, sun.target, fire, lamp, ...gas, handLight, handLight.target, handRim, handRim.target);
  /* what stands beyond the panes, in the season of the scene's date */
  const year = seasonOf(data.date, data.lat);
  let state: SandboxState = readState(data, location.hash), holding = '', hover = '';
  let proof = entrance(data.id, state.space, location.search, location.hash);
  const mounted=proof==='ride';
  const parts=(key:ReturnType<typeof section>)=>({...data.fabric,parts:data.fabric.parts.filter(p=>section(p)===key).map(p=>{
    // Lift the crossbar onto the extended posts. The porch light remains
    // visible along the open seam between the two moving leaves.
    if(key==='yard'&&Math.abs(p.at[2]-14.55)<.01&&p.size[0]===5.2)return {...p,at:[p.at[0],3.12,p.at[2]] as [number,number,number]};
    return p;
  })});
  const yard=mounted ? buildFabric(parts('yard'),true,data.view) : null;
  const office=mounted ? buildFabric(parts('office'),true,data.view) : null;
  if(yard&&office)scene.add(yard.group,office.group);
  const fabric = buildFabric(mounted?parts('shell'):data.fabric, true, data.view ?? 'city', { autumn: year.season === 'autumn' ? year.k : 0, bare: year.season === 'bare', snow: winter, open: !!data.groves?.length }, data, weather);
  scene.add(fabric.group);
  /* 2.20: a turning stage: what is built on the disc is a fabric of its own that comes round (RoomScene.turntable) */
  const disc = data.turntable ? buildFabric({ parts: data.turntable.parts, measure: data.turntable.note, reconstructed: [] }, true, data.view ?? 'city') : null;
  if (disc) { disc.group.position.set(...data.turntable!.at); scene.add(disc.group); }
  const turned = () => (disc && (state.acts[data.turntable!.item] ?? 0) === 1 ? Math.PI : 0);
  let spin = 0, spinFrom = 0, spinTo = 0, spinAt = -1;
  /* 2.6: water, trees, the streets' things, roads, smoke — one draw a class, seen from the yard and through the windows */
  // The visiting carriage and its three horses are to one side of the
  // through lane. Keep the original scene data and every member of the team.
  const outdoors = buildOutdoors(mounted ? {
    ...data, clutter:data.clutter?.map(c=>c.kind==='cart'?{...c,at:[[5.1,3.35,155]]}:
      c.kind==='horse'&&c.at.some(([x])=>x===0)?{...c,at:[[3.29,5.65,161],[4.76,6.12,174],[8.6,4.96,214]]}:c)
  } : data, weather);
  if (outdoors) scene.add(outdoors.group);
  /* a palace and its garden are larger than a yard: the sun's shadow covers what casts it, the air thins with the scene's size */
  const shade = fabric.shadowBox, reach = shade ? Math.min(200, Math.max(40, Math.hypot(shade.max.x - shade.min.x, shade.max.z - shade.min.z) / 2 + 4)) : 40;
  const shadeCentre = shade ? shade.getCenter(new THREE.Vector3()) : new THREE.Vector3();
  const airScale = THREE.MathUtils.clamp(reach / 80, 1, 2.2);
  /* the exposure of the hour (shared/daylight.ts eye) */
  let outdoorsNow = false, groundNear = 0.05, dusk = 0, opened = 1, halted = false, toned = 0;
  const shafts = buildShafts();
  scene.add(shafts.mesh, shafts.dust);
  const panes = panesOf(data.fabric.parts);
  const skyline = buildSkyline(data.skyline ?? []);
  if (skyline) scene.add(skyline.mesh);
  const people = buildPeople(data.people ?? [], { scene: data.id, year: data.year, cold: weather.snow });
  if (people) scene.add(people.mesh);
  /* F-34: the people notice the one who walks among them — each in their own way (heed.ts); their look goes out through regard.ts */
  const hears = createOverheard(inScene(data.id, data.people ?? []));
  let heardAt = -1;
  const heed = people && heeds(data.id)
    ? createHeed({ armed: (f) => DRESSES[f.dress].extras.includes('musket') || (f.does?.[0]?.holds === 'rifle' && f.pose !== 'sit'), named: (f) => !!likenessOf(f.id), seat: SEAT }) : null;
  heedIn(heed);
  /* how the viewer moves over the plan, metres a second, eased over a few frames: whoever is in their way steps aside (F-35) */
  const went = { x: NaN, z: NaN, vx: 0, vz: 0 };
  /* the dimmed world behind the thing in hand: one plane before the eye, shown only while a thing is held */
  const veil = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.MeshBasicMaterial({ color: 0x07090d, transparent: true, opacity: 0, depthWrite: false, fog: false }));
  veil.name = 'Вуаль';
  veil.renderOrder = 20;
  veil.visible = false;
  scene.add(veil);

  /* the things: one mesh each, a material each (its glow under a lens, its fire) */
  const propMaterial = (fireLit: { value: number }) => {
    const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.15, emissive: 0xd4af37, emissiveIntensity: 0 });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uFire = fireLit;
      shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow;\nvarying float vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uFire;\nvarying float vGlow;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * uFire * vec3(1.,.3,.06) * 1.5;');
    };
    m.customProgramCacheKey = () => 'room-prop';
    return m;
  };
  /* each thing's own glow: the fire's for the things by the hearth, its own for a lamp, a candle, an altar lit, gilt wedges shown */
  const glowOf = new Map<string, { value: number }>();
  const things = new Map<string, { mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>; state: number; centre: THREE.Vector3; size: number; top: number; flat: boolean }>();
  const canvases: { dispose(): void }[] = [];
  for (const item of data.items) {
    const geometry = item.picture ? pictureGeometry(item.picture) : (SHAPES[item.shape] ?? SHAPES.desk!)(0);
    const lit = { value: 0 };
    glowOf.set(item.id, lit);
    const mesh = new THREE.Mesh(geometry, propMaterial(lit));
    mesh.position.set(...item.at);
    mesh.rotation.y = (item.turn ?? 0) * D2R;
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.name = item.id;
    mesh.userData.item = item.id;
    if (item.picture) { const c = pictureCanvas(item.picture, () => { dirty = true; }); mesh.add(c.mesh); canvases.push(c); }
    scene.add(mesh);
    const box = new THREE.Box3().setFromObject(mesh), centre = box.getCenter(new THREE.Vector3()), dims = box.getSize(new THREE.Vector3()), size = dims.length() / 2;
    /* a sheet, a map, a letter lying flat: taken into the hand it is turned to face the eye, and held larger, to be read */
    things.set(item.id, { mesh, state: 0, centre, size, top: box.max.y, flat: dims.y < 0.12 * Math.max(dims.x, dims.z) });
  }

  /* the soft light: corners, the floor under a bench, a room's depth away from its windows (nooks.ts) */
  /* after dark: what the lanterns, the wall lamps and the chandeliers light (lamplight.ts) */
  const lamplight = buildLamplight(data);
  if (lamplight.halo) scene.add(lamplight.halo);
  const nooks = buildNooks(scene, [fabric.group, ...(outdoors ? [outdoors.group] : []), ...[...things.values()].filter((t) => t.size > 0.3).map((t) => t.mesh)], data.spaces, panes, people?.mesh, lamplight.halo ? lamplight : undefined);

  /* what falls: rain, snow, the glitter of frost — a function of time (no simulation state); one draw, none on a dry day */
  const falls = buildFalls(weather, data.spaces);
  if (falls) scene.add(falls.mesh);
  /* over snow: the breath of whoever stands in the open, the snow a waiting horse digs (breath.ts); one draw, none without snow */
  const breath = buildBreath(data, weather);
  if (breath) scene.add(breath.mesh);
  const rays = buildSearchlights(data.searchlights);
  if (rays) scene.add(rays.group);

  let arrivalShot: ReturnType<typeof import('../torzhok').stage> | undefined;
  // The free camera claims Space and the arrows during capture. While
  // mounted the same keys belong to the journey, including its rest stops.
  if (mounted) window.addEventListener('keydown', e => arrivalShot?.trip?.key(e), { capture: true, signal });
  const eye = roomCamera(canvas, signal), camera = eye.camera;
  const software = softwareRenderer(renderer.getContext());
  const touch = matchMedia('(pointer: coarse)').matches;
  let resolution = new Resolution(preference(), software, touch);
  const gate = new FrameGate(renderer.getContext() as WebGL2RenderingContext, onFrame);
  /* the thing in hand: its turn (a quaternion with an angular velocity that settles), its distance before the eye, how far it has
     come up from its place (0..1 on a spring) */
  let inHand = false, handK = 0, handDist = 0.62;
  /** the thing the hand's spring moves: it stays set while the thing goes back to its place, after `holding` may have moved on */
  let handId = '';
  /* the soft focus behind the thing in hand: a texture of the room and a screen quad that blurs it (made on first use) */
  let focus: { target: THREE.WebGLRenderTarget; scene: THREE.Scene; camera: THREE.OrthographicCamera; material: THREE.ShaderMaterial } | null = null;
  const makeFocus = () => {
    const material = new THREE.ShaderMaterial({
      uniforms: { tMap: { value: null }, uTexel: { value: new THREE.Vector2() }, uK: { value: 0 } },
      depthTest: false, depthWrite: false,
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
      fragmentShader: /* glsl */ `
        uniform sampler2D tMap; uniform vec2 uTexel; uniform float uK; varying vec2 vUv;
        void main(){
          /* a golden-angle disc of 24 taps, its radius growing with the thing's rise; dimmed and a little desaturated */
          vec3 sum = vec3(0.); float r = uK * 14.;
          for (int i = 0; i < 24; i++) {
            float f = float(i) + .5, a = f * 2.39996, d = sqrt(f / 24.) * r;
            sum += texture2D(tMap, vUv + vec2(cos(a), sin(a)) * d * uTexel).rgb;
          }
          vec3 c = sum / 24.;
          c = mix(c, vec3(dot(c, vec3(.299, .587, .114))), .3 * uK) * (1. - .55 * uK);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    quad.frustumCulled = false;
    const sceneQ = new THREE.Scene();
    sceneQ.add(quad);
    return { target: new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 4 }), scene: sceneQ, camera: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), material };
  };
  const handVk = { v: 0 }, handSpin = new THREE.Vector2(), handQ = new THREE.Quaternion();
  const handHome = new THREE.Vector3(), handHomeQ = new THREE.Quaternion();
  /* a flat thing (a letter, a page, a book, a birch-bark sheet) comes up with its face to the eye and its long side upright, sized
     to half the screen's height; the hand sits in the free part of the screen, left of the open sheet on a wide screen */
  let handFace = 0, handShiftPx = 0;
  let sound: ReturnType<typeof createRoomSound> | undefined, audible = false;
  let switching = false, seconds = 0, previous = 0, frame = 0, maxCalls = 0, dirty = true, doorAt = 0;
  const paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* the lesson's «Мир» (board U-1): the scene's clock stands — its people, its fire, its cloth — while the eye still walks and flies */
  let held = false;

  const spaceOf = (id: string) => data.spaces.find((s) => s.id === id) ?? data.spaces[0]!;
  /* F-32, the threshold (field3d/shared/threshold.ts): a doorway walked through. `pass` — the eye is on its way through a door and
     the scene takes the next space (its light, its things, its address) when the eye is in the doorway; `quiet` — the door it
     came in by, which does not take it back until it has left it; `adapt` — the eye meeting the next space's light. */
  let pass: { at: number; space: string; far: [number, number] } | null = null;
  let quiet: { space: string; at: [number, number] } | null = null;
  let adapt: { from: 'interior' | 'open'; to: 'interior' | 'open'; t0: number } | null = null;
  const airOf = (id: string): 'interior' | 'open' => (spaceOf(id).kind === 'interior' ? 'interior' : 'open');
  /* how long the eye has been walking without getting on (a wall, a porch holds it): pressing at a door it faces is a step into it */
  let pressed = 0;
  const stoodAt = new THREE.Vector3();
  /** an obstacle's height: the tallest part of the fabric standing over it (a flight passes over a house, not through it) */
  const blockTop = (b: number[]) => {
    let top = 0;
    for (const p of data.fabric.parts) {
      const [w, h, d] = p.size, hw = (p.turn ? Math.max(w, d) : w) / 2, hd = (p.turn ? Math.max(w, d) : d) / 2;
      if (p.at[0] + hw > b[0]! && p.at[0] - hw < b[1]! && p.at[2] + hd > b[2]! && p.at[2] - hd < b[3]! && w < 60 && d < 60) top = Math.max(top, p.at[1] + h);
    }
    return top || 3;
  };
  const boundsOf = (id: string): Bounds => {
    const s = spaceOf(id), outdoors = s.kind !== 'interior';
    return { minX: s.bounds[0], maxX: s.bounds[1], minZ: s.bounds[2], maxZ: s.bounds[3], ceiling: outdoors ? Math.max(s.ceiling, 120) : s.ceiling,
      blocks: (s.blocks ?? []).map((b) => [...b, blockTop(b)]), margin: outdoors ? 30 : 0, floor: s.floor ?? 0 };
  };
  const v3 = (a: [number, number, number]) => new THREE.Vector3(...a);

  /* the scene's reach: its widest space and its water, metres */
  const extent = Math.max(60, ...data.spaces.map((sp) => Math.max(sp.bounds[1] - sp.bounds[0], sp.bounds[3] - sp.bounds[2])),
    ...(data.water ?? []).map((w) => Math.max(w.bounds[1] - w.bounds[0], w.bounds[3] - w.bounds[2])));
  /* a wide scene is seen to its far bank: the lens reaches past the sky dome (drawn first, without depth) */
  camera.far = Math.max(900, 3 * extent + 200);
  camera.updateProjectionMatrix();
  /** how light the hour is on what falls, 0 night … 1 day */
  let daylight = 1;
  function light() {
    if (isHalted() !== halted) { halted = !halted; outdoors?.halt(halted); }
    toned = toneNow();
    const hour = state.hour ?? hourAt(data, state.space);
    const { dir, altitude } = sunLocal(data.date, hour, data.lat);
    /* the scene's axes turned from true north: a bearing β in the world is β − north in the scene */
    if (data.north) dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), (data.north * Math.PI) / 180);
    const l = lightOf(altitude);
    l.window *= weather.window; daylight = THREE.MathUtils.smoothstep(altitude, -9, 6);
    scene.background = l.sky;
    const inside = spaceOf(state.space).kind === 'interior';
    outdoorsNow = !inside;
    /* the open air: one table of light with the fields (shared/daylight.ts) — the sun, the sky, the haze and the depth of a shadow */
    const day = THREE.MathUtils.smoothstep(altitude, -6, 14), air = openAir(dir, winter, weather.grey), top = air.top, horizon = air.horizon;
    sky.set(top, horizon, air.ground, dir, air.anti);
    fabric.setView(top, horizon, inside, dir, air.anti); disc?.setView(top, horizon, inside, dir, air.anti);
    const open = { top, horizon, sun: dir, sunK: altitude > -1 ? (l.sun / 2.2) * weather.sun : 0, day };
    outdoors?.light(open); breath?.light(open, { centre: shadeCentre, reach, from: shade ? reach * 3 : 120 }); falls?.sun(dir); rays?.light(1 - THREE.MathUtils.smoothstep(altitude, -9, -1), !inside);
    fog.color.copy(air.fog);
    /* the haze of distance: the far side of a wide river or the hills beyond it fade into the horizon's colour */
    fog.near = inside ? 60 : Math.max(40 * airScale, 40 + 0.1 * extent); fog.far = inside ? 600 : Math.max((300 + 300 * l.window) * airScale, 2.6 * extent);
    /* mist and rain bring the haze nearer */
    if (weather.haze > 0 && !inside) { fog.near *= 1 - 0.85 * weather.haze; fog.far *= 1 - 0.72 * weather.haze; }
    /* outdoors in a large scene the eye never comes nearer than a pace: a deeper near plane keeps the far garden's layers apart */
    groundNear = inside || !shade ? 0.05 : 0.25;
    skyline?.light(l.window);
    /* the shafts of sun through the panes, only seen from inside */
    const beams = shafts.set(panes, dir, inside && altitude > 1 ? 0.055 * weather.sun * THREE.MathUtils.smoothstep(altitude, 1, 10) : 0);
    host.dataset.shafts = String(beams);
    sun.position.copy(dir).multiplyScalar(shade ? reach * 3 : 120).add(shadeCentre);
    if (shade) {
      sun.target.position.copy(shadeCentre);
      sun.target.updateMatrixWorld();
      sun.shadow.camera.left = sun.shadow.camera.bottom = -reach;
      sun.shadow.camera.right = sun.shadow.camera.top = reach;
      sun.shadow.camera.far = reach * 6;
    }
    if (inside) {
      /* a room: the sky's light comes in soft from every pane, the sun falls through them; golden when it is low */
      sun.color.set(0xfff1dc).lerp(new THREE.Color(0xffad62), 0.75 * (1 - THREE.MathUtils.smoothstep(altitude, 3, 24)));
      sun.intensity = altitude > -1 ? l.sun * weather.sun : 0;
      hemi.color.set(0xdde5ec); hemi.groundColor.copy(floorLight); hemi.intensity = l.ambient * weather.window;
      scene.environmentIntensity = 0.28; opened = 1;
      const own = roomNight(l.window, lamplight.count(state.space)); dusk = own.night;
      hemi.intensity *= own.ambient; hemi.color.lerp(LAMPLIT, own.warm); hemi.groundColor.lerp(LAMPLIT, 0.3 * own.warm); scene.environmentIntensity *= own.around;
      /* 2.20: after dark a room with lamps of its own takes their colour; put out, it keeps only what the night lets in */
      const at = spaceOf(state.space), tones = at.lamps?.tones, tone = tones?.list[state.acts[tones.item] ?? 0], lamps = at.lamps && { ...at.lamps, ...tone }, out = isHalted() && data.halt!.space === at.id, dim = at.gloom?.light ?? 1, k = lamps && !out ? Math.max(1 - dim, 1 - THREE.MathUtils.smoothstep(l.window, 0.2, 0.8)) : 0;
      /* 2.22: a cellar keeps a part of the day, and smoke hangs in it */
      if (at.gloom) { hemi.intensity *= dim; scene.environmentIntensity *= dim; fog.color.set(at.gloom.smoke).multiplyScalar(0.25 + 0.75 * Math.max(0.25, l.window * dim + 0.35 * k)); fog.near = 0.4; fog.far = at.gloom.reach; }
      if (seatLight) seatLight.intensity = at === seatOf ? at.seat!.light!.level * l.window * weather.window : 0;
      if (lamps) { hemi.color.lerp(new THREE.Color(lamps.color), 0.75 * k); hemi.intensity = hemi.intensity * (out ? 0.7 : 1) + 0.55 * lamps.level * k; }
      gas.forEach((g, i) => { const p = lamps?.at[i]; g.intensity = p ? 9 * lamps!.level * k : 0; if (p) { g.position.set(...p); g.color.set(lamps!.color); } });
    } else {
      sun.color.copy(air.sun); hemi.color.copy(frostShade(air.sky, top, weather.blue)); hemi.groundColor.copy(air.ground);
      sun.intensity = hemi.intensity = 1;
      /* 2.33: the lamps of an open space (a platform under its roof) burn after dark as those of a room do */
      const own = spaceOf(state.space).lamps, k = own ? 1 - THREE.MathUtils.smoothstep(altitude, -9, 0) : 0;
      gas.forEach((g, i) => { const p = own?.at[i]; g.intensity = p ? 9 * own!.level * k : 0; if (p) { g.position.set(...p); g.color.set(own!.color); } });
      scene.environmentIntensity = air.shine; opened = air.eye; dusk = 1 - THREE.MathUtils.smoothstep(day, 0.15, 0.6);
    }
    sun.shadow.camera.updateProjectionMatrix();
    fabric.setLight(l.window, 0); disc?.setLight(l.window, 0);
    /* B-59: the sun on the skyline's gilding: its strength through the day's weather */
    fabric.setGilt?.(open.sunK); disc?.setGilt?.(open.sunK);
    nooks.enter(state.space, inside ? THREE.MathUtils.smoothstep(l.window, 0.05, 0.6) : 0);
    renderer.shadowMap.needsUpdate = true;
    dirty = true;
  }
  function fireLevel(): number {
    let on = 0;
    for (const item of data.items) if ((item.shape === 'furnace' || item.shape === 'hearth' || item.shape === 'altar' || item.shape === 'tar-campfire') && (state.acts[item.id] ?? 0) > 0) on = 1;
    /* B-58: a Russian stove that burns in its first state (Tarutino's 'tar-pech': the orderly keeps it alight; shut, it is out) */
    for (const item of data.items) if (item.shape === 'tar-pech' && (state.acts[item.id] ?? 0) === 0) on = Math.max(on, STOVE_FIRE);
    return on;
  }
  /** 2.20: whether the hall's work stands: the thing that stops it is in state 1 */
  const isHalted = () => !!data.halt && (!data.halt.item || (state.acts[data.halt.item] ?? 0) === 1);
  /** 2.20: the state of the thing that sets the tone of this space's lamps */
  const toneNow = () => { const t = spaceOf(state.space).lamps?.tones; return t ? state.acts[t.item] ?? 0 : 0; };
  /** the first candle or lamp set alight, if any */
  /* B-57: a pair of candlesticks ('fili-candles', whose action lights them) is a light too, not only 'candle' and 'lamp' */
  const lights = (shape: string) => shape === 'candle' || shape === 'lamp' || shape === 'fili-candles';
  /** B-58: a stove's mouth is a smaller fire than a hearth or a forge: half the fire's light, its colour the same */
  const STOVE_FIRE = 0.5;
  const litLamp = () => data.items.find((i) => lights(i.shape) && (state.acts[i.id] ?? 0) > 0);
  function applyThings() {
    for (const item of data.items) {
      const t = things.get(item.id)!, s = state.acts[item.id] ?? 0;
      if (t.state !== s) {
        t.mesh.geometry.dispose();
        t.mesh.geometry = (SHAPES[item.shape] ?? SHAPES.desk!)(s);
        t.state = s;
        renderer.shadowMap.needsUpdate = true;
      }
      /* a thin gilt glow, fainter on a big thing so that a hearth under a lens does not turn into a block of gold */
      const k = Math.min(1, 0.5 / Math.max(0.25, t.size));
      t.mesh.material.emissiveIntensity = item.id === holding ? 0 : k * (0.22 * glow(item, state.lens) + (item.id === hover ? 0.16 : 0));
    }
    const furnace = data.items.find((i) => i.shape === 'furnace' || i.shape === 'hearth' || i.shape === 'altar' || i.shape === 'tar-campfire');
    if (furnace) { const c = things.get(furnace.id)!.centre; fire.position.set(c.x, (furnace.shape === 'hearth' ? 1.3 : c.y + 0.35), c.z + (furnace.shape === 'furnace' ? -0.9 : 0)); }
    /* B-58: the stove's fire lights the room from its mouth: a little in front of the face, at the height of the шесток */
    const stove = !furnace && data.items.find((i) => i.shape === 'tar-pech');
    if (stove) { const m = things.get(stove.id)!.mesh; m.updateMatrixWorld(); fire.position.copy(m.localToWorld(new THREE.Vector3(0, 1.02, -0.42))); }
    const candle = litLamp();
    if (candle) { const c = things.get(candle.id)!.centre; lamp.position.set(c.x, c.y + 0.25, c.z); }
    dirty = true;
  }
  function take(id: string) {
    seating?.rest();
    const item = data.items.find((i) => i.id === id), t = things.get(id);
    if (!item || !t) return;
    if (inHand) putBack();
    if (handId && handId !== id) settle();
    const across = item.space !== state.space;
    /* a thing of another space: the scene goes there, and the eye's walls and floor with it, so that it comes down there */
    if (across) { commit({ ...state, space: item.space }, false); eye.setBounds(boundsOf(item.space)); }
    holding = id;
    /* a picture is looked at from in front of its face (its turn: the face looks along −z turned by it), wherever the eye was */
    const face = item.seen ? (item.seen[0] * Math.PI) / 180 : item.picture ? (((item.turn ?? 0) * Math.PI) / 180) : null;
    eye.inspect(t.centre, t.size, face === null ? undefined : [-Math.sin(face), -Math.cos(face)], across, ((item.seen?.[1] ?? 0) * Math.PI) / 180);
    commit(look(state, id), false);
  }
  /** «Взять в руки»: the thing comes up before the eye in its own light; the eye holds still and the drags turn the thing */
  function toHand() {
    const t = things.get(holding);
    if (!t || inHand || t.size > HAND_MAX) return;
    if (handId && handId !== holding) settle();
    inHand = true;
    handId = holding;
    handHome.copy(t.mesh.position); handHomeQ.copy(t.mesh.quaternion);
    handSpin.set(0, 0.6);
    handDist = 0.62;
    handFace = 0;
    const face = readingFace(t.mesh.geometry);
    const lean = new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, 0.18, 0));
    if (t.flat || (face && face.thin.y !== 0)) {
      /* a thing lying flat (a sheet, a map, a musket on its side) comes up the right way round: the face that was up towards the
         eye, its head (every shape's head is its −z) at the top, whichever way its long side runs, with the page's lean */
      handQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2).premultiply(lean);
      handSpin.set(0, 0);
      if (face) handFace = face.length;
    } else if (face) {
      /* rows of the turn = the thing's own axes: its thin side towards the eye, its long side up, a slight lean for depth */
      handQ.setFromRotationMatrix(new THREE.Matrix4().makeBasis(face.across, face.long, face.thin).transpose())
        .premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22, 0.18, 0)));
      handSpin.set(0, 0);
      handFace = face.length;
    } else {
      /* anything else turns its front (its −z) to the eye, tipped so its top shows */
      handQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI).premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), 0.3));
    }
    const sheetBox = host.querySelector<HTMLElement>('.rm-sheet:not([hidden])')?.getBoundingClientRect();
    handShiftPx = sheetBox && host.clientWidth >= 960 ? (host.getBoundingClientRect().right - sheetBox.left) / 2 : 0;
    t.mesh.castShadow = false;
    renderer.shadowMap.needsUpdate = true;
    eye.freeze(true);
    const item = data.items.find((i) => i.id === holding)!;
    sound?.touch(item.feel ?? FEEL[item.shape] ?? 'wood');
    ui.show(state, holding, true);
    dirty = true;
  }
  /** back to its place: the thing returns on the same spring and the eye is free again */
  /** the thing that was in the hand straight back in its place, at once (another thing is taken up before it got there) */
  function settle() {
    const t = things.get(handId);
    if (t) {
      t.mesh.position.copy(handHome); t.mesh.quaternion.copy(handHomeQ); t.mesh.scale.setScalar(1);
      t.mesh.castShadow = true; renderer.shadowMap.needsUpdate = true;
    }
    handLight.intensity = handRim.intensity = 0; veil.visible = false;
    handK = 0; handVk.v = 0; handId = ''; inHand = false;
    dirty = true;
  }
  function putBack() {
    if (!inHand) return;
    inHand = false;
    eye.freeze(false);
    dirty = true;
  }
  /** a new state: the address, the things, the light, the bar; a space changed means a flight to it */
  function commit(next: SandboxState, fly = true) {
    /* another hand changes the space while the eye is in a doorway (a space's button, a recorded view): the doorway is left */
    if (pass && next.space !== state.space) pass = null;
    const spaceChanged = next.space !== state.space;
    const hourChanged = next.hour !== state.hour;
    state = next;
    const hash = writeState(data, state);
    /* a frame that may not touch its address (a preview, a browser that counts the calls): the scene goes on, the link stays */
    if (location.hash !== hash) { try { history.replaceState(null, '', hash); } catch { /* the link stays as it was */ } }
    if (spaceChanged && fly) {
      const s = spaceOf(state.space);
      if (holding) { holding = ''; putBack(); }
      eye.enter(boundsOf(s.id), v3(s.eye), v3(s.aim), s.fov);
    }
    if (hourChanged || spaceChanged || isHalted() !== halted || toneNow() !== toned) light();
    applyThings();
    peer();
    ui.show(state, holding, inHand);
  }
  /* 2.9: a glass raised: the item with a `sight` whose action stands at 1 in the eye's space turns the eye and narrows the lens */
  let sighted = '';
  function peer() {
    const glass = data.items.find((i) => i.sight && i.space === state.space && (state.acts[i.id] ?? 0) === 1);
    if ((glass?.id ?? '') === sighted) return;
    sighted = glass?.id ?? '';
    if (glass?.sight) {
      /* the glass is raised from the hand or from its place: nothing is held while one looks through it */
      if (holding) { holding = ''; putBack(); }
      eye.peer(v3(glass.sight.at), glass.sight.fov, glass.sight.from);
    }
    else eye.peer(null, spaceOf(state.space).fov);
    ui.sight(glass?.sight ? { id: glass.id, label: glass.sight.label } : null);
    dirty = true;
  }
  const heavy = new Set([...things].filter(([, t]) => t.size > HAND_MAX).map(([id]) => id));
  /* a person's card; one who asks the rider (F-45, story/courier/station.ts) asks in it, and the card is shown anew after an answer */
  const heedOf = (who: Figure): string | undefined => (heed ? heedLine(heed.way(inScene(data.id, [who])[0]!, seconds)) : undefined);
  /* F-45: a talk in the scene. One who has something to ask the rider is not opened as a card: he turns to the rider and speaks,
     his words by his head, the rider's answers under them (ui.talk). His card — the editions, and whose words these are — is one
     touch away («Источник»); the stationmaster's last line opens the rider's own report beside the real one. */
  let talkWith: Figure | null = null;
  /* `left`: those the rider has walked off from or sent away — they do not speak again till he has been well away; `mute`:
     those who have nothing to ask now (asked again only when an answer has changed the memory) */
  const left = new Set<string>(), mute = new Set<string>(), headAt = new THREE.Vector3();
  const showCard = (who: Figure, sources: boolean): void => {
    mute.clear();
    const a = asking(data.id, who.id, () => showCard(who, sources));
    ui.showFigure(who, heedOf(who), a ? { ...a, reply: '', question: null, ...(sources ? { report: null, rumours: [], left: '' } : {}) } : null);
    if(sources)arrivalShot?.trip?.sources();
    dirty = true;
  };
  const talkView = (): void => {
    mute.clear();
    const who = talkWith, a = who ? asking(data.id, who.id, () => talkView()) : null;
    const road=arrivalShot?.trip;
    if (!who || !a) { road?.address(''); talkWith = null; ui.talk(null); heed?.address(null); dirty = true; return; }
    heed?.address(who.id);
    if (road) {
      road.address(who.id, a.reply.length + (a.question?.line.length ?? 0));
      road.speech(a, view => ui.talk(view, {
        source: () => showCard(who, true),
        close: () => { endTalk(); road.depart(); },
        report: () => openDesk(who),
      }));
    } else ui.talk(a, { source: () => showCard(who, true), close: () => endTalk(), report: () => openDesk(who) });
    dirty = true;
  };
  const endTalk = (): void => { if (talkWith) { left.add(talkWith.id); talkWith = null; talkView(); } };
  /* the rider's own report (F-45): he steps to the table and looks down at it; his sheet lies there, the lines he may write
     beside it, and — when he asks — the real report is laid by its side. The one at the table still looks at him. */
  let deskWith: Figure | null = null;
  const deskPoint = new THREE.Vector3(), deskStand = new THREE.Vector3();
  const deskView = (): void => {
    const who = deskWith, rep = who ? asking(data.id, who.id, () => deskView())?.report ?? null : null;
    arrivalShot?.trip?.address('',0,!!rep);
    if (!who || !rep) { deskWith = null; ui.desk(null); heed?.address(null); dirty = true; return; }
    heed?.address(who.id);
    ui.desk(rep, { source: () => showCard(who, true), close: () => closeDesk() });
    dirty = true;
  };
  const closeDesk = (): void => { if (deskWith) { left.add(deskWith.id); deskWith = null; deskView(); } };
  const openDesk = (who: Figure): void => {
    const table = things.get(deskOf(data.id));
    talkWith = null; ui.talk(null);
    if (!table) { showCard(who, false); return; }
    /* a step from the table, on the side away from the one who sits at it; the eye looks down at the sheet */
    const p = placeAt(who, seconds), dx = table.centre.x - p.x, dz = table.centre.z - p.z, d = Math.hypot(dx, dz) || 1, sp = spaceOf(who.space);
    deskPoint.set(table.centre.x + (dx / d) * 0.28, table.centre.y, table.centre.z + (dz / d) * 0.28);
    deskStand.set(table.centre.x + (dx / d) * 1.2, (sp.floor ?? 0) + EYE, table.centre.z + (dz / d) * 1.2);
    eye.enter(boundsOf(sp.id), deskStand.clone(), deskPoint.clone(), 58, false);
    deskWith = who;
    deskView();
  };
  const showWho = (person: Figure): void => {
    const who = mounted ? mountedFigure(person,true) : person;
    if (asking(data.id, who.id, () => undefined)) { ui.hideFigure(); talkWith = who; left.delete(who.id); talkView(); return; }
    endTalk();
    ui.showFigure(who, heedOf(who), null);
    dirty = true;
  };
  const ui = roomUi(host, mounted?warrant(data):data, signal, {
    figure: (who) => showWho(who),
    lens: (l) => commit({ ...state, lens: l }),
    horizon: (h) => commit({ ...state, horizon: h }),
    hour: (h) => commit({ ...state, hour: h === hourAt(data, state.space) ? null : h }),
    space: (id) => commit({ ...state, space: id }),
    take: (id) => take(id),
    act: (id) => {
      /* «Применить»: the action, and the thing goes back to its place so the change is seen there */
      const wasHand = inHand;
      putBack();
      commit(act(data, state, id), false);
      if (wasHand) { const item = data.items.find((i) => i.id === id); if (item) sound?.touch(item.feel ?? FEEL[item.shape] ?? 'wood'); }
    },
    choose: (id) => commit(choose(data, state, id), false),
    hand: () => (inHand ? putBack() : toHand(), ui.show(state, holding, inHand)),
    fly: () => { const up = eye.toggleFly(); ui.setFlying(up); dirty = true; },
    drop() { holding = ''; putBack(); eye.release(); commit(state, false); },
    sound(on) {
      if (on) sound ??= createRoomSound(data.sound, { snow: weather.snow, crowd: !!data.clutter?.some((c) => c.kind === 'stander') }, data);
      audible = on;
      if (sound) void (on ? sound.play() : sound.pause());
    },
    recording(file, over) {
      sound ??= createRoomSound(data.sound, { snow: weather.snow, crowd: !!data.clutter?.some((c) => c.kind === 'stander') }, data);
      sound.recording(file, over);
    },
    quality(q) { remember(q as Quality); resolution = new Resolution(q as Quality, software, touch); setShadow(); resize(); fabric.paint(surfaceSize(resolution.tier)); disc?.paint(surfaceSize(resolution.tier)); outdoors?.paint(surfaceSize(resolution.tier)); },
    /* on to a neighbour: the page's address changes, and the page makes the way there under its haze (main.ts) */
    go: (id) => { location.hash = '#ground-' + id; },
  }, stops, heavy, near);
  /* LAB-6: the seat of a work (seat.ts): the eye sits down, the work comes in over the picture, and this picture stands still under it */
  const seat = seatOf?.seat;
  let still4 = false;
  const place4 = (at: Seat, over: () => void) => ({ at: v3(at.eye), in: seatIn(host, at, data.year, signal, {
    sit() {
      if (inHand) putBack();
      if (holding) { holding = ''; eye.release(); }
      if (state.space !== seatOf!.id) {
        /* from the yard: the picture dissolves and the eye goes on from the room's own first view, never through a wall */
        if (!paused) canvas.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 800, easing: 'ease-out' });
        commit({ ...state, space: seatOf!.id }, false);
        eye.start(boundsOf(seatOf!.id), v3(seatOf!.eye), v3(seatOf!.aim), seatOf!.fov);
      }
      eye.enter(boundsOf(seatOf!.id), v3(at.eye), v3(at.aim), at.fov, true);
      dirty = true;
    },
    seated() { still4 = true; made?.rest(); },
    up() { still4 = false; eye.enter(boundsOf(seatOf!.id), v3(seatOf!.eye), v3(seatOf!.aim), seatOf!.fov); dirty = true; },
    over,
  }) });
  /* one stands up from the one work, and sits down to the other when the room is back */
  const goOver = (from: 0 | 1): void => { places4[from]!.in.rise(); setTimeout(() => { if (!signal.aborted) places4[1 - from]?.in.sit(); }, paused ? 60 : 1100); };
  const places4 = seat ? [place4(seat, () => goOver(0)), ...(seat.also ? [place4(seat.also, () => goOver(1))] : [])] : [];
  const seating = places4[0]?.in ?? null;
  /* LAB-7: the room as the work of its seat has it (WorkDoor.room): drawn in place of the fabric's walls while the eye is in that
     space; the people and the things of the scene are drawn into it. The fabric stays: for the yard, for the feet, for the touch. */
  let made: Hall | null = null;
  const inMade = (): Hall | null => (made && state.space === seatOf?.id ? made : null);
  /** the made room stands: it takes the place of the fabric's own, under the haze or in a short dissolve */
  const making = seating ? seating.room(renderer, signal).then(async (room) => {
    if (!room) return;
    if (signal.aborted) { room.dispose(); return; }
    for (const o of [people?.mesh, ...data.items.filter((i) => i.space === seatOf!.id).map((i) => things.get(i.id)!.mesh)]) o?.traverse((c) => {
      /* the spots under the feet are the sun's; the made room shades its own floor */
      if (c.name === 'Тени у ног') return;
      c.layers.enable(2);
      for (const m of [(c as THREE.Mesh).material ?? []].flat()) room.light(m);
    });
    await room.meet(scene);
    if (signal.aborted) { room.dispose(); return; }
    if (warm && hazeGone && state.space === seatOf!.id && !paused) canvas.animate([{ opacity: 0.2 }, { opacity: 1 }], { duration: 900, easing: 'ease-out' });
    made = room;
    host.dataset.made = 'true'; dirty = true;
  }).catch((e: unknown) => { if (!signal.aborted) console.error(e); }) : Promise.resolve();
  const madeHow = (meets: number) => ({ fire: fireLevel() + ((state.acts.bellows ?? 0) > 0 ? 0.35 + 0.35 * Math.sin(seconds * 2.6) : 0), tilt: (state.acts.balance ?? 0) > 0 ? 0.075 : 0, wrote: (state.acts.journal ?? 0) > 0, open: 1 + (meets - 1) * 0.8 });
  const inHall = (): [number, number, number][] => (data.people ?? []).filter((f) => f.space === seatOf!.id).map((f) => {
    const a = heed?.aside(inScene(data.id, [f])[0]!.id);
    return [f.at[0] + (a && a.back === null ? a.dx : 0), f.at[1] + (a && a.back === null ? a.dz : 0), f.height ?? 1.7];
  });
  ui.setQuality(preference());
  function setShadow() {
    const size = tiers[resolution.tier].shadow;
    sun.shadow.mapSize.set(size, size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
    renderer.shadowMap.needsUpdate = true;
  }
  function resize() {
    const w = Math.max(1, host.clientWidth), h = Math.max(1, host.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    /* DPR held at 1.5 at most by the tiers (shared/quality.ts), lowered by the frame's own pace */
    renderer.setPixelRatio(proof ? 1 : resolution.ratio(w, h, window.devicePixelRatio) * resolution.scale);
    renderer.setSize(w, h, false);
    dirty = true;
  }
  setShadow();
  window.addEventListener('resize', resize, { signal });
  resize();
  /* the painted surfaces come after the first frame, one by one, at the tier's size */
  const paintTimer = setTimeout(() => { yard?.paint(512);office?.paint(512);fabric.paint(surfaceSize(resolution.tier)); disc?.paint(surfaceSize(resolution.tier)); outdoors?.paint(surfaceSize(resolution.tier)); }, 60);
  /* the arrival from the globe: out of the haze at a bird's height, down onto the place one stands on; a scene that opens in a room
     comes down before its door and walks in (field3d/room/arrival.ts). The address keeps the space the scene opens in. */
  const plan = proof ? null : planArrival(data, state.space, paused, opening && opening.space === state.space ? { at: [opening.x, opening.y, opening.z], aim: aimOf(opening) } : undefined);
  const haze = document.createElement('div');
  haze.className = 'rm-haze';
  host.append(haze);
  host.dataset.arriving = 'true';
  let hazeGone = false, hazeStart = 0;
  if (plan) {
    for (const c of plan.crossings) nooks.prepare(c.space);
    state = { ...state, space: plan.land };
    eye.arrive(boundsOf(plan.land), plan.legs.map((l) => ({ path: l.path, look: l.look, ms: l.ms })), spaceOf(plan.then ?? plan.land).fov, (i) => {
      /* across a threshold: the room's walls, its light, its things */
      const crossing = plan.crossings.find((c) => c.at === i);
      if (crossing && !holding) {
        state = { ...state, space: crossing.space };
        eye.setBounds(boundsOf(crossing.space));
        light(); applyThings(); ui.show(state, holding, inHand);
      }
      if (i === plan.legs.length - 1) delete host.dataset.arriving;
    });
  } else {
    const first = spaceOf(state.space);
    eye.start(boundsOf(first.id), v3(first.eye), v3(first.aim), first.fov);
  }
  if (state.space === seatOf?.id || plan?.then === seatOf?.id && seatOf) seating?.quiet();
  host.dataset.arrival = plan ? (plan.then ? 'door' : 'sky') : 'room';
  light();
  applyThings();
  if (disc) { spin = spinTo = turned(); disc.group.rotation.y = spin; }
  ui.show(state, holding, inHand);
  /* the haze takes the colour of the scene's own horizon at its hour: a day scene comes out of a white cloud, a night one out of the dark */
  {
    const c = fog.color, lift = (k: number) => `rgb(${Math.round(255 * Math.min(1, c.r * k))},${Math.round(255 * Math.min(1, c.g * k))},${Math.round(255 * Math.min(1, c.b * k))})`;
    haze.style.background = `radial-gradient(ellipse at 50% 46%, ${lift(1.28)} 0%, ${lift(1.08)} 48%, ${lift(0.9)} 100%)`;
    /* D-58: while the picture is still being built (seconds without a graphics card) the haze is not empty: the scene's name, its
       year and its opening words stand on it, as on the page's own haze before it, and go with the haze as the eye comes down */
    const dark = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b < 0.42, ink = dark ? '242,236,225' : '7,9,13';
    const card = document.createElement('p');
    card.className = 'rm-haze-card';
    card.style.cssText = 'position:absolute;left:50%;top:46%;translate:-50% -50%;margin:0;display:grid;justify-items:center;gap:.9rem;'
      + `width:max-content;max-width:88vw;text-align:center;text-wrap:balance;color:rgba(${ink},.8)`;
    const name = document.createElement('span'), rule = document.createElement('span'), note = document.createElement('span'), line = document.createElement('span');
    name.textContent = data.title;
    name.style.cssText = 'font:500 clamp(1.7rem,3.4vw,3.2rem)/1.05 var(--serif);letter-spacing:.03em';
    rule.style.cssText = `width:3.2rem;height:1px;background:rgba(${ink},.34)`;
    note.textContent = yearLabel(data.year);
    note.style.cssText = `font:500 max(.68rem,10px)/1 var(--mono);letter-spacing:.26em;color:rgba(${ink},.58)`;
    line.textContent = openingWords(mounted
      ? data.lede.text.replace('Пока закладывают свежую тройку', 'Пока готовят лошадей')
      : data.lede.text);
    line.style.cssText = `max-width:min(34rem,84vw);font:400 clamp(1.02rem,1.3vw,1.2rem)/1.5 var(--serif);color:rgba(${ink},.8);text-wrap:pretty`;
    card.append(name, rule, note, line);
    haze.append(card);
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      rule.animate([{ transform: 'scaleX(.25)', opacity: 0.35 }, { transform: 'scaleX(1)', opacity: 1 }], { duration: 1400, direction: 'alternate', iterations: Infinity, easing: 'ease-in-out' });
  }
  /** the haze clears as the eye comes down out of it; a scene without a sky clears it in under a second */
  function clearHaze(now: number) {
    if (hazeGone) return;
    hazeStart ||= now;
    const o = plan ? 1 - THREE.MathUtils.smoothstep(eye.descended, 0.04, 0.42) : 1 - THREE.MathUtils.smoothstep(now - hazeStart, 120, 1000);
    haze.style.opacity = o.toFixed(3);
    if (!plan && o < 0.5) delete host.dataset.arriving;
    if (plan && eye.descended > 0.72 && !plan.then) delete host.dataset.arriving;
    if (o <= 0.001) { hazeGone = true; haze.remove(); }
  }

  /* pointing and taking: a click (not a drag) on a thing takes it up; empty space puts it down */
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  const meshes = [...things.values()].map((t) => t.mesh);
  const pick = (e: PointerEvent): string => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(meshes, false)[0];
    return hit && hit.distance < 9 ? String(hit.object.userData.item) : '';
  };
  /* the people of the scene answer a touch too (who.ts): a click on a figure opens its card — who it is and on what ground — and
     the scene's clock runs on. A figure is seen as the scene draws it (its own space, or any outdoor space from outdoors) and
     not through a wall. */
  const seenNow = (f: Figure): boolean => f.space === state.space || !!spaceOf(state.space).sees?.includes(f.space) || (spaceOf(state.space).kind !== 'interior' && spaceOf(f.space).kind !== 'interior');
  const whoAt = (e: PointerEvent, walls: boolean): Figure | null => {
    const all = data.people;
    if (!all?.length) return null;
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const wall = walls ? ray.intersectObjects(fabric.group.children, false)[0] : undefined;
    /* across a square under the open sky, across a room under a roof */
    const reach = spaceOf(state.space).kind === 'interior' ? 16 : 70;
    return figureAt(all, seconds, ray.ray.origin, ray.ray.direction, seenNow, undefined, reach, wall ? wall.distance + 0.25 : Infinity)?.figure ?? null;
  };
  let hoverWho = false;
  let flyingShown = false;
  canvas.addEventListener('pointermove', (e) => {
    if (proof || e.buttons) return;
    const id = pick(e), who = !id && !holding && !!whoAt(e, false);
    if (id !== hover || who !== hoverWho) { const was = hover; hover = id; hoverWho = who; canvas.style.cursor = id || who ? 'pointer' : ''; if (id !== was) applyThings(); }
  }, { signal });
  const floorHit = (e: PointerEvent): THREE.Vector3 | null => {
    const r = canvas.getBoundingClientRect();
    ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(fabric.group.children, false).find((h) => (h.face?.normal.y ?? 0) > 0.7);
    return hit && hit.point.y < camera.position.y - 0.4 && hit.distance < 60 ? hit.point : null;
  };
  canvas.addEventListener('pointermove', (e) => {
    /* the thing in hand turns with the drag, every way; it keeps spinning a moment and settles */
    if (!inHand || !e.buttons) return;
    handSpin.x += e.movementY * 0.012; handSpin.y += e.movementX * 0.012;
  }, { signal });
  canvas.addEventListener('wheel', (e) => { if (inHand) handDist = THREE.MathUtils.clamp(handDist * (1 + e.deltaY * 0.001), 0.38, 1.1); }, { passive: true, signal });
  /* two fingers apart bring the thing in hand nearer; together, further */
  eye.pinch((k) => { if (inHand) { handDist = THREE.MathUtils.clamp(handDist * k, 0.38, 1.1); dirty = true; } });
  canvas.addEventListener('pointerup', (e) => {
    if (proof || eye.dragged > 6 || inHand) return;
    const id = pick(e);
    if (id && id !== holding) take(id);
    else if (!id && holding) { holding = ''; eye.release(); commit(state, false); }
    else if (!id && !holding) {
      /* a figure under the touch: its card, and the eye stays where it is; the floor: the eye walks there */
      const who = whoAt(e, true);
      if (who) showWho(who);
      else { ui.hideFigure(); const p = floorHit(e); if (p) eye.goTo(p.x, p.z); }
    }
  }, { signal });
  window.addEventListener('keydown', (e) => {
    if(proof==='ride'&&e.key==='Escape'){ui.hideFigure();endTalk();closeDesk();if(holding){holding='';ui.show(state,holding,false);}}
    if (proof || (e.target as Element)?.closest?.('input,select,textarea,dialog,[contenteditable]')) return;
    if (e.key === 'Escape' && inHand) { putBack(); ui.show(state, holding, inHand); return; }
    if (e.key === 'Escape' && holding) { holding = ''; eye.release(); commit(state, false); }
    else if (e.key === 'Escape') { ui.hideFigure(); endTalk(); closeDesk(); }
    if (e.code === 'KeyF' && !e.ctrlKey && !e.metaKey && !holding) { const up = eye.toggleFly(); ui.setFlying(up); dirty = true; }
    /* E: the thing one looks at goes into the hand, and back (the author's choice of 22 Dec; H is the projector's key everywhere) */
    if (e.code === 'KeyE' && !e.ctrlKey && !e.metaKey && holding) { if (inHand) putBack(); else toHand(); ui.show(state, holding, inHand); }
  }, { signal });

  const points = new Map<string, { x: number; y: number; visible: boolean; seen: boolean; glow: number }>();
  const p = new THREE.Vector3();
  function project() {
    const w = host.clientWidth, h = host.clientHeight;
    for (const item of data.items) {
      const t = things.get(item.id)!;
      /* B-64: the gold point stands over the thing, not over its size: a big thing (a gun on its wheels) put it a metre into the sky */
      p.copy(t.centre); p.y = Math.min(p.y + t.size * 0.9, t.top + 0.3);
      const d = p.distanceTo(camera.position);
      p.project(camera);
      const onScreen = p.z < 1 && Math.abs(p.x) < 1.05 && Math.abs(p.y) < 1.05;
      /* a thing of another space shows its point only where the eye sees it: across an open street, or through a door of a room
         (sightline.ts, F-41); behind a bare wall it waits, and comes back as soon as the door brings it into view */
      const here = item.space === state.space;
      const across = !here && d < 6 && seenAcross([camera.position.x, camera.position.z], [t.centre.x, t.centre.z], spaceOf(state.space), spaceOf(item.space));
      const visible = onScreen && d < 14 && (here || across);
      /* the gold point of a thing still to find is seen from further: across a square, not only at arm's length */
      const seen = onScreen && (here ? d < 48 : across);
      points.set(item.id, { x: (p.x * 0.5 + 0.5) * w, y: (-p.y * 0.5 + 0.5) * h, visible, seen, glow: glow(item, state.lens) });
    }
    ui.project(points, hover);
    if (seating) {
      /* from the yard the words stand at the door that leads there */
      const here = spaceOf(state.space), way = here === seatOf ? undefined : here.doors.find((d) => d.to === seatOf!.id);
      if (way) p.set(way.at[0], (here.floor ?? 0) + 2.3, way.at[1]); else p.set(...seat!.mark);
      const ahead4 = camera.getWorldDirection(new THREE.Vector3()), before = (): boolean => p.clone().sub(camera.position).dot(ahead4) > 0, busy4 = places4.some((s) => s.in.sitting), shown4 = !holding && !eye.arriving && !busy4;
      let front = before(); p.project(camera);
      const edge = seating.place(p.x, p.y, front, shown4 && (here === seatOf || !!way));
      if (seat!.also) { p.set(...seat!.also.mark); front = before(); p.project(camera); places4[1]!.in.place(p.x, p.y, front, shown4 && here === seatOf && seating.looked, edge); }
    }
    /* the neighbours on the horizon: each in its true direction from here (the scene's x is east, its z south), at the eye's own
       height — under the open sky only, and not while a thing is held or the eye is still on its way down */
    if (near.length) {
      const open = spaceOf(state.space).kind !== 'interior' && !holding && !eye.arriving;
      ui.nearby(near.map((n) => {
        if (!open) return null;
        /* a true bearing β is β − north in a scene whose axes are turned from north */
        const b = (n.bearing - (data.north ?? 0)) * Math.PI / 180;
        p.set(camera.position.x + Math.sin(b) * 300, camera.position.y + 4, camera.position.z - Math.cos(b) * 300).project(camera);
        if (!(p.z < 1) || Math.abs(p.x) > 0.86 || p.y > 0.62 || p.y < -0.6) return null;
        return { x: Math.round((p.x * 0.5 + 0.5) * w), y: Math.round((-p.y * 0.5 + 0.5) * h) };
      }));
    }
  }

  // G-3. Review the same instant with and without the new staging, in the real yard.
  let staging: Promise<void> | undefined;
  if (proof) {
    const mode = proof;
    if(mode==='ride')performance.mark('torzhok-load');
    staging = import('../torzhok').then(async ({ stage, load }) => {
      const assets = await load();
      if (signal.aborted) {
        for (const map of Object.values(assets.maps)) map.dispose();
        return;
      }
      if(mode==='ride')performance.mark('torzhok-build');
      arrivalShot = stage(scene, sky.mesh, hemi, sun, assets, mode !== 'before', mode==='ride'?{canvas,signal}:undefined);
      if(mode==='ride'){
        state={...state,acts:{...state.acts,book:1,candles:1,icons:1}};
        applyThings();
        arrivalShot.trip?.select(e=>{
          if(talkWith||deskWith){endTalk();closeDesk();ui.hideFigure();return true;}
          if(holding){holding='';ui.show(state,holding,false);return true;}
          const shot=arrivalShot;
          if(!shot?.trip)return false;
          const rect=canvas.getBoundingClientRect();
          const x=e.clientX-rect.left,y=e.clientY-rect.top;
          for(const who of data.people??[]){
            if(!shot.locate(who.id,headAt))continue;
            const distance=headAt.distanceTo(camera.position);
            if(distance>4.8||who.id==='torzhok-master'&&shot.trip.time<58)continue;
            headAt.project(camera);
            const scale=rect.height/(distance*2*Math.tan(camera.fov*Math.PI/360));
            if(headAt.z<1&&Math.abs((headAt.x*.5+.5)*rect.width-x)<.34*scale&&
              Math.abs((.5-headAt.y*.5)*rect.height-y+.407*scale)<.652*scale){
              showWho(who);return true;
            }
          }
          if(shot.trip.time>53){
            const id=pick(e);
            if(id){take(id);return true;}
          }
          return false;
        },()=>{endTalk();ui.hideFigure();});
        if(people)people.mesh.visible=false;
        // D-71. Keep moonlight in the light list when the yard disappears
        // beyond the threshold. A different count relinks every shader.
        const moon:THREE.DirectionalLight[]=[];
        outdoors?.group.traverse(o=>{ if(o instanceof THREE.DirectionalLight)moon.push(o); });
        for(const light of moon)scene.add(light,light.target);
        for(const studio of [handLight,handRim,...gas])studio.layers.set(1);
      }
      await arrivalShot.upload(renderer, signal);
      if (signal.aborted) return;
      canvas.style.zIndex = '100';
      canvas.dataset.torzhok = mode;
      renderer.shadowMap.needsUpdate = dirty = true;
    }).catch(error => {
      if (signal.aborted) return;
      console.error('Торжок. Не удалось открыть вид из седла', error);
      proof = null;
      resize();
    });
  }
  let warm = false;
  /** Through a door (F-32). A threshold whose two sides stand together is walked: the eye goes on at a man's pace and stands a
   *  pace inside, looking where it was going; the scene takes the next space when the eye is half-way. A staircase or a passage
   *  is not drawn to be walked: the picture dissolves a little and the eye steps forward from the far door. A door with no door
   *  back shows the next space's own first view, as before. */
  function through(here: (typeof data.spaces)[number], d: (typeof data.spaces)[number]['doors'][number], now: number) {
    const next = spaceOf(d.to), back = next.doors.find((q) => q.to === here.id);
    const c = crossingOf({ x: camera.position.x, z: camera.position.z }, { at: d.at, floor: here.floor ?? 0 },
      back ? { at: back.at, floor: next.floor ?? 0 } : null, eye.yaw, EYE);
    if (!c) { commit({ ...state, space: d.to }); return; }
    const to = new THREE.Vector3(c.to[0], c.to[1], c.to[2]), aim = new THREE.Vector3(c.aim[0], c.aim[1], c.aim[2]);
    if (c.kind === 'step') {
      eye.cross(boundsOf(next.id), to, aim, c.ms);
      pass = { at: now + (paused ? 0 : c.ms * 0.5), space: d.to, far: c.far };
    } else {
      if (!paused) canvas.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 640, easing: 'ease-out' });
      adapt = { from: airOf(state.space), to: airOf(d.to), t0: now };
      commit({ ...state, space: d.to }, false);
      eye.start(boundsOf(next.id), to, aim, eye.lens);
      if (paused) eye.settle();
      quiet = { space: d.to, at: c.far };
    }
    dirty = true;
  }

  /** where the eye looks along the ground, for the crowd's poses (throng.ts, D-54): the half-width of the picture and 35° beyond it,
   *  for the shadows thrown into it; looking down from the air (or nearly so), everyone counts as seen */
  const aheadV = new THREE.Vector3();
  const aheadOf = (): Ahead | undefined => {
    camera.getWorldDirection(aheadV);
    const l = Math.hypot(aheadV.x, aheadV.z);
    if (l < 0.35) return undefined;
    const half = Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2) * camera.aspect) + THREE.MathUtils.degToRad(35);
    return half >= Math.PI ? undefined : { x: camera.position.x, z: camera.position.z, fx: aheadV.x / l, fz: aheadV.z / l, cos: Math.cos(half) };
  };
  function draw(now: number, covered: boolean) {
    if (signal.aborted || switching || still4 || document.hidden || covered) { previous = 0; return; }
    if (!gate.ready() || !warm || (proof && !arrivalShot)) return;
    const dt = previous ? Math.min(0.1, (now - previous) / 1000) : 0;
    previous = now;
    if (proof) seconds = 2;
    else if (!paused && !held) seconds += dt;
    const { walking, moving } = arrivalShot ? { walking: false, moving: false } : eye.update(now, dt);
    for (const s of places4) if (s.in.sitting && camera.position.distanceTo(s.at) < 0.05) s.in.arrived();
    arrivalShot?.frame(camera,now);
    const trip=arrivalShot?.trip;
    if(trip){
      seconds=trip.time;
      const inside=seconds>=threshold;
      if(outdoors)outdoors.group.visible=!inside;
      if(yard&&office){
        yard.group.visible=!inside;
        office.group.visible=inside;
        (inside?office:yard).update(camera.position,seconds,fog.color);
      }
      for(const [id,thing] of things)thing.mesh.visible=id==='bell'?!inside:inside;
      const space=seconds<52.8?'yard':'room';
      if(state.space!==space){
        state={...state,space};ui.show(state,holding,inHand);
      }
      const greet=trip.greet;
      if(greet&&!talkWith&&!deskWith&&!holding&&!ui.open&&!left.has(greet)){
        const who=data.people?.find(person=>person.id===greet);
        if(who&&arrivalShot?.locate(greet,headAt))showWho(who);
      }
      if(talkWith&&arrivalShot?.locate(talkWith.id,headAt)){
        headAt.project(camera);
        const x=(headAt.x*.5+.5)*host.clientWidth,w=host.clientWidth;
        const offset=Math.max(0,.086*w-54);
        const edge=x<w*.56?Math.min(w*.552,x+offset):Math.max(w*.57,x-offset);
        ui.talkAt(edge,(.5-headAt.y*.5)*host.clientHeight,headAt.z<1);
      }
      if(deskWith){
        headAt.copy(deskPoint).project(camera);
        ui.deskAt((headAt.x*.5+.5)*host.clientWidth,(.5-headAt.y*.5)*host.clientHeight,headAt.z<1);
      }
    }
    clearHaze(now);
    /* the eye is in the doorway: the scene takes the next space — its light, its things, its address — and the eye begins to
       meet that light; the door it came in by keeps quiet until it has walked away from it */
    if (pass && now >= pass.at) {
      const p = pass;
      pass = null;
      adapt = { from: airOf(state.space), to: airOf(p.space), t0: now };
      commit({ ...state, space: p.space }, false);
      quiet = { space: p.space, at: p.far };
    }
    if (quiet && (quiet.space !== state.space || Math.hypot(camera.position.x - quiet.at[0], camera.position.z - quiet.at[1]) > 1.1)) quiet = null;
    /* doors: walking up to one — or pressing on at one that a wall or a porch keeps a pace away — passes through it into its
       space, on foot, without a cut (shared/threshold.ts) */
    pressed = walking && dt > 0 && camera.position.distanceToSquared(stoodAt) < (0.25 * dt) ** 2 ? pressed + dt : 0;
    stoodAt.copy(camera.position);
    if (walking && !holding && !pass && now - doorAt > 1500) {
      const here = spaceOf(state.space);
      const i = doorStepped(here.doors, camera.position, eye.yaw, pressed, quiet ? here.doors.findIndex((d) => d.at[0] === quiet!.at[0] && d.at[1] === quiet!.at[1]) : -1);
      if (i >= 0) { doorAt = now; pressed = 0; through(here, here.doors[i]!, now); }
    }
    const lit = fireLevel(), f = lit * flicker(seconds);
    fire.intensity = 14 * f;
    data.items.forEach((item, i) => {
      /* 2.20: the lamp by which a hall's work stops burns until it is put out */
      const own = data.halt?.item && item.id === data.halt.item ? !halted : (state.acts[item.id] ?? 0) > 0;
      const flame = lights(item.shape) || item.shape === 'altar' || item.shape === 'samovar' || item.shape === 'tar-campfire';
      /* B-58: the stove alight glows of its own, at its own flicker, however weak the light it throws */
      glowOf.get(item.id)!.value = item.shape === 'tar-pech' ? ((state.acts[item.id] ?? 0) === 0 ? flicker(seconds * 1.1 + i * 1.7) : 0)
        : own ? (flame ? flicker(seconds * 1.2 + i * 1.7) : 1) : f;
    });
    lamp.intensity = litLamp() ? 3.2 * flicker(seconds * 1.3 + 7) : 0;
    if(trip) {
      lamp.intensity=0;
      glowOf.get('candles')!.value=(3.6+.37*Math.sin(13*trip.clock))*(1-.71*Math.exp(-(((seconds-58.93)*6)**2)));
      glowOf.get('icons')!.value=1.3;
    }
    shafts.tick(seconds);
    sky.follow(camera);
    const drawn = new Set([...(spaceOf(state.space).sees ?? []), ...(spaceOf(state.space).kind === 'interior' ? [] : data.spaces.filter((s) => s.kind !== 'interior').map((s) => s.id))]);
    /* where the viewer stands, for those who may notice: on foot only — in flight, on the way in and with a thing before the eye
       no one is looked at */
    if (heed) {
      const x = camera.position.x, z = camera.position.z, afoot = !eye.flying && !eye.arriving && !inHand;
      if (dt > 0 && Number.isFinite(went.x)) { const k = Math.min(1, dt * 8); went.vx += ((x - went.x) / dt - went.vx) * k; went.vz += ((z - went.z) / dt - went.vz) * k; }
      went.x = x; went.z = z;
      heed.see({ x, z, space: state.space, open: drawn, afoot, vx: went.vx, vz: went.vz });
    }
    // During the ride, the moving figures use their own poses and speak only on touch.
    if (!trip) {
      /* F-45: one who has a question for the rider speaks when the rider comes up to him on foot; the talk ends when the rider
         walks off, flies up or takes a thing in hand. His words stand by his head. */
      if (data.people) {
        const x = camera.position.x, z = camera.position.z, afoot = !eye.flying && !eye.arriving && !inHand;
        if (talkWith) { const p = placeAt(talkWith, seconds); if (!afoot || talkWith.space !== state.space || Math.hypot(p.x - x, p.z - z) > TALK) endTalk(); }
        /* the sheet stays while the rider stands at the table: a step away, a flight or a thing in the hand puts it by */
        if (deskWith) {
          if (eye.flying || inHand || deskWith.space !== state.space || (!eye.arriving && Math.hypot(deskStand.x - x, deskStand.z - z) > 1.1)) closeDesk();
          else { headAt.copy(deskPoint).project(camera); ui.deskAt((headAt.x * 0.5 + 0.5) * host.clientWidth, (-headAt.y * 0.5 + 0.5) * host.clientHeight, headAt.z < 1); }
        }
        /* (the rider who turns from the one he speaks with and walks up to another who has something to say is spoken to by
           that other: the talk passes on) */
        const held = talkWith ? placeAt(talkWith, seconds) : null, heldFar = held ? Math.hypot(held.x - x, held.z - z) : Infinity;
        camera.getWorldDirection(headAt);
        const fl = Math.hypot(headAt.x, headAt.z) || 1, fx = headAt.x / fl, fz = headAt.z / fl;
        const before = (px: number, pz: number, far: number): number => ((px - x) * fx + (pz - z) * fz) / (far || 1);
        const turned = !held || before(held.x, held.z, heldFar) < 0.3;
        if (afoot && !deskWith) for (const f of data.people) {
          if (f.space !== state.space || f === talkWith) continue;
          const p = placeAt(f, seconds), far = Math.hypot(p.x - x, p.z - z);
          if (far > 4) left.delete(f.id);
          else if (far < (held ? 2.6 : 2.3) && turned && (!held || before(p.x, p.z, far) > 0.7) && !left.has(f.id) && !mute.has(f.id)) {
            const a = asking(data.id, f.id, () => undefined);
            if (a?.question || a?.report) { talkWith = f; talkView(); break; }
            mute.add(f.id);
          }
        }
        if (talkWith) {
          const p = placeAt(talkWith, seconds);
          headAt.set(p.x, (spaceOf(talkWith.space).floor ?? 0) + (talkWith.height ?? 1.7) - 0.05, p.z).project(camera);
          ui.talkAt((headAt.x * 0.5 + 0.5) * host.clientWidth, (-headAt.y * 0.5 + 0.5) * host.clientHeight, headAt.z < 1 && Math.abs(headAt.x) < 1.1 && Math.abs(headAt.y) < 1.1);
        }
      }
      if (people) people.update(seconds, state.space, drawn);
    }
    /* H-25: what is said near by, and what is going on there; quiet in flight, with a thing in hand and while a song is sung */
    if (seconds - heardAt > 0.25 || seconds < heardAt) {
      heardAt = seconds;
      const way = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion), flat = Math.hypot(way.x, way.z) || 1;
      const free = !eye.flying && !eye.arriving && !inHand && !(sound && audible && sound.heard);
      ui.said(free ? hears({ x: camera.position.x, z: camera.position.z, fx: way.x / flat, fz: way.z / flat, space: state.space, open: drawn }, seconds) : null);
    }
    /* the thing in hand: up from its place to before the eye on a spring, turned by the drag, lit by its own studio */
    handK = spring(handK, handVk, inHand ? 1 : 0, 7, dt);
    if (handId && (inHand || handK > 0.002)) {
      const t = things.get(handId)!;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(handSpin.x * dt, handSpin.y * dt, 0));
      handQ.premultiply(q);
      handSpin.multiplyScalar(Math.exp(-dt * 3.2));
      /* the height the eye sees at the hand's distance: a flat thing's long side takes half of it */
      const seen = 2 * handDist * Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
      const fit = THREE.MathUtils.clamp(handFace ? (0.5 * seen) / handFace : (t.flat ? 0.24 : 0.16) / Math.max(0.03, t.size), 0.08, 3);
      const shift = -handShiftPx * (seen / Math.max(1, host.clientHeight));
      const before = new THREE.Vector3(shift, -0.03, -handDist).applyQuaternion(camera.quaternion).add(camera.position);
      /* the mesh's origin is its foot: hold it by its centre */
      const centreOff = new THREE.Vector3().subVectors(t.centre, handHome).applyQuaternion(handHomeQ.clone().invert());
      const qWorld = camera.quaternion.clone().multiply(handQ);
      const held = before.clone().sub(centreOff.clone().multiplyScalar(fit).applyQuaternion(qWorld));
      t.mesh.position.lerpVectors(handHome, held, handK);
      t.mesh.quaternion.slerpQuaternions(handHomeQ, qWorld, handK);
      t.mesh.scale.setScalar(1 + (fit - 1) * handK);
      handLight.intensity = 2.6 * handK; handRim.intensity = 1.6 * handK;
      handLight.position.copy(camera.position).add(new THREE.Vector3(-1.2, 1.4, 0.6).applyQuaternion(camera.quaternion));
      handLight.target.position.copy(before);
      handRim.position.copy(camera.position).add(new THREE.Vector3(1.4, 0.4, -2.4).applyQuaternion(camera.quaternion));
      handRim.target.position.copy(before);
      veil.visible = handK > 0.01;
      (veil.material as THREE.MeshBasicMaterial).opacity = 0.8 * handK;
      veil.position.copy(camera.position).add(new THREE.Vector3(0, 0, -0.12).applyQuaternion(camera.quaternion));
      veil.quaternion.copy(camera.quaternion);
      if (!inHand && handK < 0.003) {
        t.mesh.position.copy(handHome); t.mesh.quaternion.copy(handHomeQ); t.mesh.scale.setScalar(1);
        t.mesh.castShadow = true; renderer.shadowMap.needsUpdate = true;
        handLight.intensity = handRim.intensity = 0; veil.visible = false; handK = 0; handId = '';
      }
      dirty = true;
    }
    ui.altitude(eye.flying ? camera.position.y : null);
    /* the button «Полёт» / «Пешком» follows the eye however it came into the air or down (the key, the button, a recorded view) */
    if (eye.flying !== flyingShown) { flyingShown = eye.flying; ui.setFlying(flyingShown); }
    /* in flight the eye is high above the roofs: the near plane moves out with the height, so floors laid a few millimetres apart
       (layers.ts) and the roofs' ridges keep their depth from a hundred metres up */
    const near = eye.flying || eye.arriving ? THREE.MathUtils.clamp(camera.position.y * 0.008, groundNear, 1.5) : groundNear;
    if (!arrivalShot && Math.abs(camera.near - near) > 1e-3) { camera.near = near; camera.updateProjectionMatrix(); }
    if (sound && audible) {
      const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
      sound.listen(camera.position, fwd, { fire: fire.position });
    }
    ui.sung(sound && audible ? sound.heard : null);
    fabric.setLight(lightOf(sunLocal(data.date, state.hour ?? hourAt(data, state.space), data.lat).altitude).window * weather.window, f);
    lamplight.update(camera.position, spaceOf(state.space).kind === 'interior', dusk); pixels(lamplight, renderer.domElement.height, camera.fov);
    falls?.update(camera.position, seconds, daylight);
    rays?.update(seconds);
    breath?.update(seconds, spaceOf(state.space).kind !== 'interior');
    if (!proof && resolution.sample(dt * 1000)) resize();
    if (sound && audible) sound.update({ space: state.space, outside: spaceOf(state.space).kind !== 'interior', walking, fire: lit, seconds, halted });
    /* the kit's near and far detail by the eye, its water by the clock, the skyline's haze by the fog */
    fabric.update(camera.position, seconds, fog.color);
    sky.haze(fog.color, outdoorsNow ? 1 : 0);
    if (disc) {
      disc.update(camera.position, seconds, fog.color);
      /* the disc gathers way, runs and slows: half a turn in nine seconds */
      if (turned() !== spinTo) { spinFrom = spin; spinTo = turned(); spinAt = seconds; }
      const was = spin;
      spin = spinAt < 0 ? spinTo : spinFrom + (spinTo - spinFrom) * THREE.MathUtils.smootherstep(seconds - spinAt, 0, 9);
      if (spin !== was) { disc.group.rotation.y = spin; dirty = true; if (spin === spinTo) renderer.shadowMap.needsUpdate = true; }
    }
    const outdoorsLive = outdoors?.update(seconds, camera.position, aheadOf()) ?? false;
    if (!moving && !walking && !dirty && !pass && !adapt && !lit && !falls && !breath && !people && !outdoorsLive && !litLamp() && !shafts.mesh.visible && !(fabric.animated && !paused)) { gate.submit(0); return; }
    dirty = false;
    camera.updateMatrixWorld();
    if(!trip)project();
    renderer.info.autoReset = false;
    renderer.info.reset();
    const { toneMapping, toneMappingExposure } = renderer;
    const day = sun.intensity;
    if (inMade()) {
      /* no sun falls through the snow cloud here: its map is not drawn anew for a room that has its own light */
      sun.intensity = 0;
      for (const t of data.items) if (made!.shows.has(t.id)) { const own = things.get(t.id)!.mesh; own.visible = holding === t.id && handK > 0.01; }
      made!.stand(inHall());
    }
    try {
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      /* the thing in hand has its own studio light: the eye closes to it as the thing comes up */
      /* …and it meets the light of a space it has just stepped into: darker at first indoors, dazzled out of doors (F-32) */
      const meets = adapt ? adaptation(adapt.from, adapt.to, now - adapt.t0) : 1;
      if (adapt && Math.abs(meets - 1) < 0.004) adapt = null;
      renderer.toneMappingExposure = 1.2 * (1 + (opened - 1) * (1 - handK)) * meets;
      /* the thing in hand is drawn last over a cleared depth: a wall or a table nearer than the hand never cuts it */
      const held = holding && handK > 0.01 ? things.get(holding)?.mesh : undefined;
      if (arrivalShot) renderer.toneMappingExposure = arrivalShot.exposure;
      if (held) {
        held.layers.set(1);
        /* the room behind the thing goes soft as the thing comes up (a lens focused at half a metre): the room is drawn into a
           texture, laid on the screen blurred and dimmed by how far the thing has come, then the thing itself, sharp */
        const size = renderer.getDrawingBufferSize(new THREE.Vector2());
        if (!focus) focus = makeFocus();
        if (focus.target.width !== size.x || focus.target.height !== size.y) focus.target.setSize(size.x, size.y);
        veil.visible = false;
        const own = inMade();
        if (own) own.draw(scene, camera, seconds, madeHow(meets), focus.target);
        else { renderer.setRenderTarget(focus.target); renderer.render(scene, camera); }
        renderer.setRenderTarget(null);
        focus.material.uniforms.tMap!.value = focus.target.texture;
        focus.material.uniforms.uTexel!.value.set(1 / size.x, 1 / size.y);
        focus.material.uniforms.uK!.value = handK;
        /* the made room comes developed already */
        if (own) renderer.toneMapping = THREE.NoToneMapping;
        renderer.render(focus.scene, focus.camera);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        const autoClear = renderer.autoClear;
        renderer.autoClear = false;
        renderer.clearDepth();
        /* a colour background forces a clear in three.js: none for the second pass */
        const background = scene.background;
        scene.background = null;
        camera.layers.set(1);
        nooks.on(false);
        renderer.render(scene, camera);
        nooks.on(true);
        camera.layers.set(0);
        scene.background = background;
        renderer.autoClear = autoClear;
        held.layers.set(0);
        if (made && seatOf!.id === data.items.find((i) => i.id === holding)?.space) held.layers.enable(2);
      } else if (inMade()) inMade()!.draw(scene, camera, seconds, madeHow(meets));
      else if (arrivalShot?.finish) arrivalShot.finish.paint(renderer, scene, camera);
      else renderer.render(scene, camera);
    } finally {
      sun.intensity = day;
      renderer.toneMapping = toneMapping;
      renderer.toneMappingExposure = toneMappingExposure;
    }
    const { calls, triangles } = renderer.info.render;
    gate.submit(calls);
    maxCalls = Math.max(maxCalls, calls);
    const ds = canvas.dataset;
    if(trip&&frame===0)performance.mark('torzhok-first');
    ds.frame = String(++frame);
    ds.calls = String(calls);
    ds.maxCalls = String(maxCalls);
    ds.triangles = String(triangles);
    ds.view = state.space;
    ds.moving = String(moving || walking);
    ds.flying = String(eye.flying);
    ds.arriving = String(eye.arriving);
    ds.hand = String(inHand && handK > 0.98);
    ds.painted = String(fabric.painted);
  }
  function dispose() {
    if (signal.aborted) return;
    lifetime.abort();
    arrivalShot?.dispose();
    delete canvas.dataset.torzhok;
    gate.dispose();
    clearTimeout(paintTimer);
    sound?.dispose();
    office?.dispose();yard?.dispose();fabric.dispose(); disc?.dispose(); nooks.dispose(); lamplight.dispose(); made?.dispose(); made = null;
    heedIn(null);
    sky.dispose(); shafts.dispose(); skyline?.dispose(); people?.dispose(); breath?.dispose(); rays?.dispose(); outdoors?.dispose();
    veil.geometry.dispose(); (veil.material as THREE.Material).dispose();
    if (focus) { focus.target.dispose(); focus.material.dispose(); (focus.scene.children[0] as THREE.Mesh).geometry.dispose(); focus = null; }
    envTarget.dispose();
    scene.environment = null;
    lamp.dispose(); handLight.dispose(); handRim.dispose();
    for (const t of things.values()) { t.mesh.geometry.dispose(); t.mesh.material.dispose(); }
    for (const c of canvases) c.dispose();
    falls?.dispose();
    sun.shadow.dispose();
    fire.dispose();
    scene.clear();
    renderer.info.autoReset = true;
    renderer.setRenderTarget(null);
    renderer.renderLists.dispose();
    Object.assign(renderer.shadowMap, { enabled, type, autoUpdate, needsUpdate });
    canvas.className = classes;
    canvas.style.cssText = '';
    for (const [name, value] of [['aria-label', label], ['tabindex', tab]] as const)
      if (value === null) canvas.removeAttribute(name); else canvas.setAttribute(name, value);
    for (const key of ['calls', 'maxCalls', 'triangles', 'frame', 'view', 'moving', 'flying', 'arriving', 'hand', 'painted']) delete canvas.dataset[key];
    canvas.style.cursor = '';
    home.prepend(canvas);
    home.hidden = home.inert = false;
    host.remove();
    document.title = title;
  }
  window.addEventListener('pagehide', (e) => { if (!e.persisted) dispose(); }, { signal });
  /* D-8: the scene's shaders compiled before its first frame, off the page's thread where the GPU allows it
     (KHR_parallel_shader_compile); until then the host's dark ground stands, and the first frame does not stop the page */
  /* D-57: the programs are made with the curve the frame draws with (ACES, set in draw): made with the globe's flat curve they
     were all made twice, here and again on the first frame */
  function prepare() {
    if (signal.aborted) return;
    if(arrivalShot?.trip)performance.mark('torzhok-compile');
    const curve = renderer.toneMapping;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    let compiled: Promise<unknown>;
    try {
      compiled = (arrivalShot?.finish?.compile(renderer, scene, camera) ?? renderer.compileAsync(scene, camera)).catch(() => undefined);
    } finally { renderer.toneMapping = curve; }
    /* D-64: and linked before the first frame, one program to a task, where the GPU links them only when asked (linked.ts) */
    const first = seating && (plan?.then ?? state.space) === seatOf!.id ? Promise.race([making, new Promise((r) => setTimeout(r, 15000))]) : null;
    void Promise.all([first, Promise.race([compiled, new Promise((r) => setTimeout(r, 4000))])]).then(() => {
      if(arrivalShot?.trip)performance.mark('torzhok-link');
      return linked(renderer, () => !signal.aborted);
    }).then(() => {
      if(signal.aborted)return;
      if(arrivalShot?.trip){
        performance.mark('torzhok-prepare');
        arrivalShot.frame(camera,performance.now());
        if(office)office.group.visible=false;
        for(const [id,thing] of things)thing.mesh.visible=id==='bell';
        arrivalShot.finish?.prepare(renderer,scene,camera);
        performance.mark('torzhok-ready');
      }
      warm=true;
      if (seating && !signal.aborted) setTimeout(() => { if (!signal.aborted) seating.ahead(); }, 1500);
    });
  }
  // The opt-in view adds lights and an offscreen target. Compile the actual
  // programs for that view once, after its models have arrived.
  if (staging) void staging.then(prepare);
  else prepare();
  return {
    kind: 'room' as const,
    draw, dispose,
    wait: (on: boolean) => { switching = on; },
    /** the address changed under the scene (a link, the back button): its state is read again */
    route: () => { const next = readState(data, location.hash); if (writeState(data, next) !== writeState(data, state)) commit(next); },
    address: () => writeState(data, state),
    /** take a thing up by its id, as a click on it does; then (`hand`) bring it before the eye, as the «В руки» button does */
    take: (id: string) => take(id),
    hand: () => { if (holding) toHand(); },
    /** the eye walks to a point of its space's floor, as a tap on the floor there does (U-18: «Войти» walks it to a door, and the
     *  door takes it through, F-32); a thing held is let go first */
    walk(x: number, z: number): void { if (inHand) return; if (holding) { holding = ''; eye.release(); commit(state, false); } eye.goTo(x, z); dirty = true; },
    get eyeHeight() { return EYE; },
    /** the eye still on its way in (from the sky to the door, and on in): what it sees is not yet the scene's own first view */
    get arriving() { return host.dataset.arriving === 'true'; },
    /** the scene's clock held (the lesson's «Мир»), or let run; a scene opened with less motion asked for holds always */
    hold: (on: boolean) => { held = on; },
    /** LAB-6: sits down to the work of the scene's seat, as a touch on its words does; false where the scene has none */
    sit: (other = false): boolean => { const s = places4[other ? 1 : 0]; s?.in.sit(); return !!s; },
    get held() { return paused || held; },
    /** how far a figure of the scene attends to the viewer now, 0..1 — with no name, the most attentive of them; 0 where the
     *  scene's people do not notice (F-34) */
    /** the step aside a figure has taken to let the viewer by (F-35): where to and since when; null — it is at its place */
    aside: (id: string) => { const f = (data.people ?? []).find((p) => p.id === id); return heed && f ? heed.aside(inScene(data.id, [f])[0]!.id) : null; },
    attending: (id?: string) => {
      if (!heed) return 0;
      const of = (f: Figure): number => heed.attention(inScene(data.id, [f])[0]!.id);
      if (id === undefined) return (data.people ?? []).reduce((a, f) => Math.max(a, of(f)), 0);
      const f = (data.people ?? []).find((p) => p.id === id);
      return f ? of(f) : 0;
    },
    /** The eye's view as a few plain numbers (field3d/shared/sight.ts): the space it stands in, where it is, which way it looks,
     *  the lens — what a lesson's stop records of a scene (the scene's state is in its address already). */
    get sight(): RoomSight { return roomSight(state.space, eye.position, eye.yaw, eye.pitch, eye.lens); },
    /** To a recorded view: the eye flies there on its curve — into another space of the scene if the view is in one, up into a
     *  flight if the view is from the air — and looks where the view looks. A thing held is put back first. A view whose space
     *  the scene does not have is not gone to. */
    see(s: RoomSight): boolean {
      if (!data.spaces.some((x) => x.id === s.space)) return false;
      for (const s of places4) s.in.rise();
      if (inHand) putBack();
      if (holding) { holding = ''; eye.release(); }
      if (s.space !== state.space) commit({ ...state, space: s.space }, false);
      const to = spaceOf(s.space), aim = aimOf(s);
      eye.enter(boundsOf(to.id), new THREE.Vector3(s.x, s.y, s.z), new THREE.Vector3(aim[0], aim[1], aim[2]), s.lens, s.y > (to.floor ?? 0) + EYE + 0.6);
      ui.show(state, holding, inHand);
      dirty = true;
      return true;
    },
  };
}
