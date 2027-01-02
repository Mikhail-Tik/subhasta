import { pouch } from './pouch';
import { flint } from './flint';
import { neckCard } from './neck';
import { hoofSpray } from './throw';
import { shelter } from "./boom";
import { Calm, calmRatio } from '../shared/calm';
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
import { sharpen, wardrobe } from './skins';
import * as T from 'three';
import { morning, sky } from './air';
import { boughs } from './boughs';
import { camp, courier } from './camp';
import { card } from './card';
import { message } from './message';
import { controls } from './controls';
import { pocket } from './pocket';
import { fingers } from './touch';
import { konec } from './konec';
import { dispatch } from './dispatch';
import { Guide } from './guide';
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
  if (new URLSearchParams(location.search).get('doroga') === 'cycles') {
    const { startExit } = await import('./exit');
    return startExit(host);
  }
  // Only the full-screen lens draws into the canvas. Geometry has its
  // own depth attachment on the colour target.
  const renderer = new T.WebGLRenderer({ antialias: false, depth: false });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .025, 550);
  const optics = lens(renderer, camera);
  const cadence = new Cadence(), life = new AbortController();
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize, pixels:maxPixels, signal:life.signal });
  const canvas=renderer.domElement;
  canvas.style.cssText='display:block;position:fixed;left:0;bottom:0;width:100%;height:100%;transform-origin:left bottom;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none';
  const breathe = () => new Promise<void>(ok=>setTimeout(ok,0));
  function resize() {
    const ratio = calm.ratio(), width = Math.max(1,Math.floor(innerWidth*ratio));
    const height = Math.max(1,Math.floor(innerHeight*ratio));
    camera.aspect = innerWidth / Math.max(1,innerHeight);
    camera.updateProjectionMatrix();
    // Changing canvas.width and canvas.height separately can allocate
    // two swap chains and wait for the old frame. Only a physical resize
    // needs that. When Calm steps down, clip both passes to its new size.
    // Anchor at the GL origin so CSS magnifies precisely the drawn area.
    const cap=calmRatio(innerWidth,innerHeight,devicePixelRatio,maxPixels);
    const w=Math.max(1,Math.floor(innerWidth*cap)),h=Math.max(1,Math.floor(innerHeight*cap));
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const cropped=width!==w||height!==h;
    renderer.setViewport(0,0,width,height);
    renderer.setScissor(0,0,width,height);
    renderer.setScissorTest(cropped);
    canvas.style.transform=cropped?'scale('+w/width+','+h/height+')':'none';
    optics.resize(width, height);
  }
  function frame(view: Mark) {
    const wide = view === 'main' ? ease(.95, .5, camera.aspect) : 0;
    let [x, y, z, a, b, c, f] = marks[view] ?? marks.main;
    a -= .47 * wide; f += 24 * wide;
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
  const horse = mount(u, assets), man = officer(courier, assets), leather = reins(assets.maps), mist = exhale(u);
  await breathe();
  const spray=hoofSpray(u);
  const atFire = camp(scene, u, assets, camera);
  scene.add(horse.mesh, man.mesh, leather.mesh, mist.mesh, spray.mesh);
  scene.fog = new T.FogExp2(0x8797b8, .026);
  await breathe();
  const dome = sky(u), field = land(u, assets.maps), copse = wood(u), blades = meadow(u), branches = boughs(u, assets.maps);
  await breathe();
  const road = miles(scene, u), site = hill(scene, camera, u), audio = sound();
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
  let guide = new Guide(journey);
  await breathe();
  const folk = roadfolk(scene, camera, u), letter=dispatch(scene);
  const water=watering(scene,camera,u),handle=new T.Vector3();
  const roadView=new T.Frustum(),projection=new T.Matrix4();
  let riding = false, observer: Mark | undefined;
  function pose(s: number,warm=false) {
    clock.value = s;
    const day = u.day.value = daylight(s);
    const watch = journey.watch;
    u.glass.value = watch.iris;
    fog.color.lerpColors(cold, pale, day);
    fog.density = .026-.012*day;
    const ride = riding && (journey.inSaddle || journey.ride.beside.side) ? journey.ride : undefined;
    const bit = horse.pose(s, ride);
    if (observer) frame(observer);
    else if (riding) optics.focus(journey.frame(camera, horse.mesh), journey.side ? .38 : .026 + .15 * journey.back);
    const grip = man.pose(s, horse.mesh, ride, journey.progress, !observer && journey.eyes, watch.lift, handleAt(journey,bit,handle),watch.spin,watch.nod,ride?.delivery ? letter.reach(ride):undefined);
    const range = site.update(journey, grip.right, s,warm);
    if (range) optics.focus(range, .119-.113*watch.iris);
    const nearWater=water(journey,grip.right,bit,s,warm);
    if(nearWater)optics.focus(nearWater,.115);
    if(ride&&!observer&&!journey.side&&(journey.back>.33||ride.beside.side&&journey.progress<.72))shelter(camera,ride);
    optics.light(day, watch.iris);
    const x = camera.position.x;
    // One direction for the sky, the projected shade and the lit meshes.
    const east = ease(-1, 21, x);
    const light = u.sunlight.value.set(-.08+.90*east, 0, -.96+.39*east).normalize();
    light.y = .115+.234*day;
    rim.position.copy(light.normalize());
    rim.intensity = 2.46-1.31*day;
    skyLight.intensity = 1.08-.05*day;
    camera.updateMatrixWorld();
    roadView.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
    // The horizon is opaque beyond the last ground strip. Restrict
    // landscape batches only, leaving sky and telescope at full range.
    roadView.planes[4].constant -= (camera.far-295)*(1-watch.iris);
    dome.position.copy(camera.position);
    copse.visible = x<345;
    if(copse.visible)copse.select(roadView);
    blades.visible = x<133 && blades.select(roadView,camera.position);
    branches.visible = x<133;
    if(branches.visible)branches.select(roadView);
    for (let i = 0; i<field.children.length; i++) {
      const dx = x-38-50*(i-1);
      const mesh = field.children[i] as T.Mesh;
      mesh.visible = (i === 0 ? x<314 : dx >= -267 && dx<317)
        && roadView.intersectsBox(mesh.geometry.boundingBox!);
      if (!i&&mesh.visible)mesh.visible=mesh.userData.select(roadView);
      if (i && mesh.visible)mesh.geometry.setIndex(dx < -63 || dx > 113 ? mesh.userData.far : mesh.userData.near);
    }
    road(x,warm,roadView,camera.position);
    u.mountFrame.value.set(horse.mesh.position.x, horse.mesh.position.z,
      Math.sin(horse.mesh.rotation.y), Math.cos(horse.mesh.rotation.y));
    u.riderFrame.value.set(man.mesh.position.x, man.mesh.position.z, journey.progress, journey.ride.lean);
    for (let i = 0; i < 4; i++) {
      const f = journey.ride.feet[i];
      u.prints.value[i].set(f.x, f.z, f.lift);
    }
    spray.update(ride);
    leather.update(bit, grip.right, s, grip.left, grip.split, grip.reverse,ride);
    mist.update(bit, s+(ride ? ride.breath-ride.elapsed : 0),ride?.water.drink,ride?.exertion);
    folk.update(journey,s);
    letter.show(ride?.delivery??0,grip.right,folk.palm,warm);
    atFire(s, ride?.columnTime, false, ride?.reactions, ride?.passage.motion,ride?.queue);
  }
  const cue=new T.Vector3();
  let inventory:(()=>void)|undefined;
  function draw(seconds: number) {
    const arrival = Math.max(smooth(journey.ride.arrival), ease(14, 55, journey.ride.x));
    optics.depart(arrival);
    pose(seconds);
    optics.draw(scene);
    inventory?.();
    if(caption || story) {
      const w=journey.watch, r=journey.ride;
      const hint=w.line(r);
      if(hint) {
        cue.copy(r.water.here ? handle : site.at).project(camera);
        if(cue.z>1 || cue.z< -1)cue.set(0,-.44,0);
      } else cue.set(0,-.44,0);
      const cx=T.MathUtils.clamp(50+cue.x*50,23,77);
      const cy=T.MathUtils.clamp((w.holding?73:61)-cue.y*50,17,84);
      story?.(hint,cx,cy);
      caption?.(riding,journey.noRoom,journey.standing,arrival,hint,cx,cy,r.water.holding||w.observing);
    }
  }
  const params = new URLSearchParams(location.search);
  let paused = params.has('still');
  const gait = params.get('gait') ?? '';
  let seconds = 2;
  function reset() {
    guide = new Guide(journey);
    observer = undefined;
    riding = false;
    paused = params.has('still');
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
  let story: ReturnType<typeof message> | undefined;
  const guided=!gait && !params.has('free');
  let frozen=false, released=false;
  const told=konec();
  function advance(dt:number) {
    guide.advance(dt);
    riding=guide.started;
    seconds=2+guide.elapsed;
    if(guide.ended)told(guide,true);
  }
  function hold(pause:boolean) {
    frozen=pause;
    inventory?.();
    guide.release();
    audio.suspend(pause||document.hidden||guide.ended);
    schedule();
  }
  function restart() {
    journey.reset();
    reset();
    hold(false);
  }
  function schedule(){
    if(released)return;
    const sleep=frozen||document.hidden||paused||guide.ended;
    if(sleep) {
      calm.rest();
      calm.begin(performance.now());
    } else calm.wake();
    renderer.setAnimationLoop(sleep?null:loop);
  }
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
      addEventListener('courier-release', () => { paused = false; schedule() }, { once: true,signal:life.signal });
    }
  }
  host.appendChild(renderer.domElement);
  host.dataset.ready='true';

  if (guided) {
    const gun=flint(host,canvas,camera,()=>guide,hold,life.signal,()=>!frozen);
    inventory=pouch(host,canvas,assets.maps,()=>guide,hold,()=>frozen,gun.open,life.signal);
    const read=neckCard(host,canvas,camera,horse,()=>guide,hold,life.signal);
    story=message(host,()=>guide,hold,restart,()=>told(guide,false),life.signal);
    story('',50,52);
    controls(renderer.domElement,()=>guide,restart,life.signal,(x,y)=>{
      if(frozen||gun.hit(x,y)||read(x,y))return;
      if(guide.ahead&&!guide.leavingHill&&journey.watch.source&&site.hit(x,y,journey.watch.observing)){guide.act();return}
      if(!guide.offering&&!guide.showingHint&&!guide.atWater)return;
      const dx=x-innerWidth*.5,dy=y-innerHeight*.5;
      if(guide.showingHint) {
        // Project the saddle onto the same physical scale as the photograph.
        if(Math.hypot(dx/innerHeight+.451,dy/innerHeight+.085)<.16)guide.act();
      } else {
        // A tap on the actual bucket, saddle or seal is also an action.
        const r=journey.ride,w=r.water;
        if(guide.offering)cue.copy(letter.at);
        else if(journey.standing&&w.served&&!w.holding){
          cue.set(0,1.48,0).applyMatrix4(horse.mesh.matrixWorld);
        }else if(journey.standing||journey.inSaddle){
          cue.copy(handle);
          cue.y-=.136;
        }else return;
        cue.project(camera);
        if(cue.z>=-1&&cue.z<=1&&Math.hypot(dx-cue.x*innerWidth*.5,dy+cue.y*innerHeight*.5)<.134*innerHeight)guide.act();
      }
    });
    fingers(renderer.domElement,()=>guide,life.signal,(x,y)=>{
      if(!frozen&&!gun.hit(x,y)&&!read(x,y))guide.touched(y>innerHeight*.66);
    },()=>{
      cue.set(0,0,-1).applyQuaternion(camera.quaternion).setY(0).normalize().multiplyScalar(90).add(camera.position).project(camera);
      return innerHeight*T.MathUtils.clamp(.5-.5*cue.y,.17,.4);
    },document.querySelector<HTMLElement>('.cg-sign')??undefined);
  } else {
    // Keep the free field and the original named observation points.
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
  }
  let pendingSize = false;
  addEventListener('resize', () => { pendingSize = true },{signal:life.signal});
  addEventListener('keydown', e => {
    if (guided || riding) return;
    const mark = (Object.keys(marks) as Mark[])[Number(e.key) - 1];
    if (mark) { frame(mark); draw(seconds) }
  },{signal:life.signal});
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
    journey,
    tour(dt:number) {
      if (!frozen) advance(dt);
      draw(seconds);
      return ear(journey.ride, journey.watch.holding);
    },
    guide:()=>guide,
    record() {
      riding = paused = true; observer = undefined;
      seconds = 2+journey.time;
      draw(seconds);
      return ear(journey.ride, journey.watch.holding);
    },
  });
  const frameElement = window.frameElement;
  frameElement?.addEventListener('release', () => {
    if(guided&&!guide.ended)told(guide,false);
    released=true;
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
    guide.release();
    audio.suspend(document.hidden || paused || frozen || guide.ended);
    schedule();
  },{signal:life.signal});
  function loop(now:number) {
    if (paused || frozen || document.hidden || released || guide.ended || !cadence.accepts(now)) return;
    const dt = calm.begin(now);
    if (dt === null) return;
    if (pendingSize) { pendingSize = false; resize() }
    optics.spare(calm.spare,dt);
    if(guided)advance(dt);
    else {
      if (riding) journey.advance(dt);
      seconds += dt;
    }
    audio.update(journey.ride, journey.watch.holding);
    draw(seconds);
    calm.end();
    if(guide.ended)queueMicrotask(()=>{audio.suspend(true);schedule()});
  }
  schedule();
  // A telephone keeps the lighter fabrics, and the memory they save.
  if(!pocket) {
    let idle=0;
    void sharpen(assets.maps,()=>new Promise(done=>{
      const wait=()=>released?done(false):++idle%4?requestAnimationFrame(wait):done(true);
      requestAnimationFrame(wait);
    })).catch(e=>console.warn('Гонец · полные ткани',e));
  }
}
