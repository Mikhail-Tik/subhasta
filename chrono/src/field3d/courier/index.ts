import { Calm } from '../shared/calm';
import { Cadence, maxPixels } from './cadence';
import { watering,handleAt } from './watering';
import { roadfolk } from './roadfolk';
import { miles } from './miles';
import { hill } from './glass';
import { daylight, ease } from './way';
import { ear } from './hoof';
import { sound } from './sound';
import { skinReady, warmSkin } from '../room/skin';
import { isVisit, visit } from './visits';
import { Journey, isGait } from './journey';
import { mountTime, smooth } from './ride';
import { course } from './course';
import { wardrobe } from './skins';
import * as T from 'three';
import { morning, sky } from './air';
import { boughs } from './boughs';
import { camp, courier } from './camp';
import { card } from './card';
import { mount } from './horse';
import { land, wood } from './land';
import { lens } from './lens';
import { meadow } from './meadow';
import { officer } from './officer';
import { reins } from './rein';
import { exhale } from './vapour';

// Photographic marks in metres. The same scene, pose and light in every view.
const marks = {
  main: [-.38, 1.43, 5.05, .12, 1.04, 0, 34],
  head: [.52, 1.65, 1.41, .126, 1.65, .28, 36],
  hand: [.408, 1.373, 1.058, -.224, 1.193, .515, 17],
  far: [.25, 1.66, 8, 0, 1, 0, 36],
  side: [.44, 1.47, .97, -.06, 1.33, .425, 31],
  face: [2.62, 1.139, -1.78, 2.11, 1.19, -2.61, 30],
  fire: [2.05, 1.14, .78, 2.95, .91, -2.69, 38],
  horse: [-.01, 1.14, -4.84, -1, 1.01, .0, 28],
  sentry: [1.026, 1.39, -2.99, 3.39, 1.076, -4.61, 44],
  listen: [-7.43, .79, -11.01, -5.21, .834, -12.42, 39],
  sleep: [3.49, 1.23, -2.684, 1.94, 1.008, -2.748, 39],
  warm: [2.39, 1.316, -3.23, 3.76, 1.21, -2.17, 40],
  call: [1.31, 1.26, -10.82, 3.08, 1.27, -9.36, 38],
  belt: [5.6, .74, -13.46, 4.09, .347, -13.09, 39],
  shoulder: [5.62, .753, -13.11, 7.51, .613, -14.81, 42],
  hear: [6.85, 1.13, -9.06, 5.48, .99, -10.58, 39],
};
type Mark = keyof typeof marks;

export async function startCourier(host: HTMLElement) {
  const renderer = new T.WebGLRenderer({ antialias: false });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .025, 550);
  const optics = lens(renderer, camera);
  const cadence = new Cadence(), life = new AbortController();
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize, pixels:maxPixels, signal:life.signal });
  renderer.domElement.style.cssText='display:block;width:100vw;height:100vh;touch-action:none';
  const breathe = () => new Promise<void>(ok=>setTimeout(ok,0));
  function resize() {
    const ratio = calm.ratio(), width = Math.max(1,Math.floor(innerWidth*ratio));
    const height = Math.max(1,Math.floor(innerHeight*ratio));
    camera.aspect = innerWidth / Math.max(1,innerHeight);
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    optics.resize(width, height);
  }
  function frame(view: Mark) {
    const [x, y, z, a, b, c, f] = marks[view] ?? marks.main;
    camera.position.set(x, y, z);
    camera.lookAt(a, b, c);
    camera.fov = f;
    camera.updateProjectionMatrix();
    optics.focus(Math.hypot(x - a, y - b, z - c));
  }
  resize();
  frame('main');
  const clock = { value: 0 }, u = morning(clock);
  const [assets] = await Promise.all([wardrobe(), skinReady()]);
  warmSkin(renderer);
  await breathe();
  const horse = mount(u, assets), man = officer(courier, assets), leather = reins(), mist = exhale(u);
  await breathe();
  const atFire = camp(scene, u, assets, camera);
  scene.add(horse.mesh, man.mesh, leather.mesh, mist.mesh);
  scene.fog = new T.FogExp2(0x8797b8, .026);
  await breathe();
  const dome = sky(u), field = land(u, assets.maps), copse = wood(u), blades = meadow(u), branches = boughs(u, assets.maps);
  await breathe();
  const road = miles(scene, u), site = hill(scene, camera), audio = sound();
  scene.add(dome, copse, field, blades, branches);
  const rim = new T.DirectionalLight(0xffc688, 1.9);
  rim.position.set(-1, 1, -4);
  const near = new T.PointLight(0xffa456, 5, 5);
  near.position.set(.57, .91, 1.87);
  const skyLight = new T.HemisphereLight(0xbad5ff, 0xcea588, 1.27);
  scene.add(skyLight, rim, near);
  const fog = scene.fog;
  const cold = new T.Color(0x8797b8), pale = new T.Color(0xc9c2ae);

  const journey = new Journey(course());
  await breathe();
  const folk = roadfolk(scene, camera, u);
  const water=watering(scene,camera,u),handle=new T.Vector3();
  const roadView=new T.Frustum(),projection=new T.Matrix4();
  let riding = false, observer: Mark | undefined;
  function pose(s: number,warm=false) {
    clock.value = s;
    const day = u.day.value = daylight(s);
    const watch = journey.watch;
    u.glass.value = watch.iris;
    const east=ease(9,99,camera.position.x);
    rim.position.set(-.08+.94*east,.18+.26*day,-.96+.45*east);
    rim.intensity = 1.58-.43*day;
    skyLight.intensity = 1.19-.16*day;
    fog.color.lerpColors(cold, pale, day);
    fog.density = .026-.012*day;
    const ride = riding && (journey.inSaddle || journey.ride.beside.side) ? journey.ride : undefined;
    const bit = horse.pose(s, ride);
    if (observer) frame(observer);
    else if (riding) optics.focus(journey.frame(camera, horse.mesh), journey.side ? .38 : .026 + .15 * journey.back);
    const grip = man.pose(s, horse.mesh, ride, journey.progress, !observer && journey.eyes, watch.lift, handleAt(journey,bit,handle),watch.spin,watch.nod);
    const range = site.update(journey, grip.right, s,warm);
    if (range) optics.focus(range, .119-.113*watch.iris);
    const nearWater=water(journey,grip.right,bit,s,warm);
    if(nearWater)optics.focus(nearWater,.115);
    optics.light(day, watch.iris);
    const x = camera.position.x;
    camera.updateMatrixWorld();
    roadView.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    dome.position.copy(camera.position);
    copse.visible = x<345;
    blades.visible = branches.visible = x<133;
    for (let i = 0; i<field.children.length; i++) {
      const dx = x-38-50*(i-1);
      const mesh = field.children[i] as T.Mesh;
      mesh.visible = (i === 0 ? x<314 : dx >= -267 && dx<317)
        && roadView.intersectsBox(mesh.geometry.boundingBox!);
      if (i && mesh.visible)mesh.geometry.setIndex(dx < -63 || dx > 113 ? mesh.userData.far : mesh.userData.near);
    }
    road(x,warm,roadView);
    u.mountFrame.value.set(horse.mesh.position.x, horse.mesh.position.z,
      Math.sin(horse.mesh.rotation.y), Math.cos(horse.mesh.rotation.y));
    u.riderFrame.value.set(man.mesh.position.x, man.mesh.position.z, journey.progress, journey.ride.lean);
    for (let i = 0; i < 4; i++) {
      const f = journey.ride.feet[i];
      u.prints.value[i].set(f.x, f.z, f.lift);
    }
    leather.update(bit, grip.right, s, grip.left, grip.split, grip.reverse);
    mist.update(bit, s+(ride ? ride.breath-ride.elapsed : 0),ride?.water.drink);
    folk.update(journey,s);
    atFire(s, ride?.columnTime, false, ride?.reactions, ride?.passage.motion,ride?.queue);
  }
  const cue=new T.Vector3();
  function draw(seconds: number) {
    const arrival = Math.max(smooth(journey.ride.arrival), ease(14, 55, journey.ride.x));
    optics.depart(arrival);
    pose(seconds);
    optics.draw(scene);
    if(caption) {
      const w=journey.watch, r=journey.ride;
      const hint=w.line(r);
      if(hint) {
        cue.copy(r.water.here ? handle : site.at).project(camera);
        if(cue.z>1 || cue.z< -1)cue.set(0,-.44,0);
      } else cue.set(0,-.44,0);
      const cx=T.MathUtils.clamp(50+cue.x*50,23,77);
      const cy=T.MathUtils.clamp((w.holding?73:61)-cue.y*50,17,84);
      caption(riding,journey.noRoom,journey.standing,arrival,hint,cx,cy,r.water.holding||w.observing);
    }
  }
  const params = new URLSearchParams(location.search);
  let paused = params.has('still');
  const gait = params.get('gait') ?? '';
  let seconds = 2;
  function reset() {
    observer = undefined;
    riding = false;
    paused = false;
    frame('main');
    audio.reset();
    seconds = 2;
  }
  function shoot(t: number, view = 'main') {
    const [mode, angle] = view.split('-');
    journey.reset();
    paused = true;
    riding = isGait(mode) || isVisit(mode) || mode === 'mount';
    // Optional bystander mark on the same ride, e.g. gallop-belt.
    // No separate animation or contact clock for a close-up.
    const mark = angle || mode;
    observer = riding && Object.hasOwn(marks, mark) ? mark as Mark : undefined;
    if (isGait(mode)) journey.start(mode, t, angle);
    else if (isVisit(mode)) visit(journey, mode, t);
    else if (mode === 'mount') journey.advance(t);
    else frame(view as Mark);
    seconds = riding ? 2 + journey.time : t;
    draw(seconds);
  }

  let caption: ReturnType<typeof card> | undefined;
  pose(2,true);
  atFire(2, 2, true);
  for (const map of Object.values(assets.maps)) renderer.initTexture(map);
  road(0, true);
  folk.update(journey,2,true);
  await optics.prepare(scene);
  atFire(2);
  draw(2);
  if (isGait(gait) || gait === 'camp' || gait === 'road') {
    shoot(gait === 'camp' ? 1.33 : .04, gait);
    paused = params.has('still') || params.has('hold');
    if (params.has('hold')) {
      // Let smooth start right on the approach even on a fast machine.
      addEventListener('courier-release', () => { paused = false }, { once: true });
    }
  }
  host.appendChild(renderer.domElement);

  journey.bind(renderer.domElement, () => {
    if (riding) return;
    riding = true;
    paused = false;
    journey.ride.columnTime = seconds + mountTime;
    journey.progress = Number.EPSILON;
  }, reset);
  caption = card(host, () =>{
    const w = journey.watch;
    if (!w.source)return false;
    w.read = !w.read;
    return true;
  },()=>{
    if(journey.standing&&!journey.ride.water.here&&!journey.watch.source) journey.changeSeat();
    else if(journey.watch.source && journey.ride.speed && !journey.ride.encounters.asking)journey.target=0;
    else journey.act();
  },()=>journey.ride.encounters.answer(true));
  caption(riding);
  let pendingSize = false;
  addEventListener('resize', () => { pendingSize = true });
  addEventListener('keydown', e => {
    if (riding) return;
    const mark = (Object.keys(marks) as Mark[])[Number(e.key) - 1];
    if (mark) { frame(mark); draw(seconds) }
  });
  // Give the first complete render a paint opportunity before the parent
  // starts exposing this canvas. A slow GPU keeps the globe in view.
  if (window.frameElement) await new Promise<void>(done => requestAnimationFrame(() => requestAnimationFrame(() => done())));
  window.__chrono = {
    stage: { renderer }, firstFrame: true,
    seek(t: number, view = 'main') { shoot(60 * t, view) },
  };
  // A film advances the same Journey in fixed steps, then reads the
  // freshly painted canvas. Never expose a driving interface on live rides.
  if (params.has('still')) Object.assign(window.__chrono as object, {
    journey, record() {
      riding = paused = true; observer = undefined;
      seconds = 2+journey.time;
      draw(seconds);
      return ear(journey.ride, journey.watch.holding);
    },
  });
  const frameElement = window.frameElement;
  frameElement?.addEventListener('release', () => {
    renderer.setAnimationLoop(null);
    audio.dispose();
    site.dispose();
    folk.dispose();
    life.abort();
    optics.dispose();
    calm.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
  }, { once: true });
  frameElement?.dispatchEvent(new Event('ready'));
  document.addEventListener('visibilitychange', () => {
    audio.suspend(document.hidden || paused);
    if (document.hidden) calm.begin(performance.now());
  },{signal:life.signal});
  renderer.setAnimationLoop(now => {
    if (paused || document.hidden) { calm.rest(); return }
    if (!cadence.accepts(now)) return;
    calm.wake();
    const dt = calm.begin(now);
    if (dt === null) return;
    if (pendingSize) { pendingSize = false; resize() }
    optics.spare(calm.spare,dt);
    if (riding) journey.advance(dt);
    audio.update(journey.ride, journey.watch.holding);
    seconds += dt;
    draw(seconds);
    calm.end();
  });
}
