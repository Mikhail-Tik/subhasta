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
};
type Mark = keyof typeof marks;

export async function startCourier(host: HTMLElement) {
  const renderer = new T.WebGLRenderer({ antialias: false });
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(36, 1, .025, 550);
  const optics = lens(renderer, camera);
  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
    optics.resize(innerWidth, innerHeight);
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
  const assets = await wardrobe();
  const horse = mount(u, assets), man = officer(courier, assets), leather = reins(), mist = exhale(u);
  const atFire = camp(scene, u, assets, camera);
  scene.add(horse.mesh, man.mesh, leather.mesh, mist.mesh);
  scene.fog = new T.FogExp2(0x8797b8, .026);
  scene.add(sky(u), wood(u), land(u, assets.maps), meadow(u), boughs(u, assets.maps));
  const rim = new T.DirectionalLight(0xffe1be, 1.05);
  rim.position.set(-1, 1, -4);
  const near = new T.PointLight(0xffa456, 5, 5);
  near.position.set(.57, .91, 1.87);
  scene.add(new T.HemisphereLight(0xb3d1ff, 0x686976, .64), rim, near);

  function pose(s: number) {
    clock.value = s;
    const bit = horse.pose(s);
    leather.update(bit, man.pose(s), s);
    mist.update(bit);
    atFire(s);
  }
  function draw(seconds: number) {
    pose(seconds);
    optics.draw(scene);
  }
  // Warm the real render target, including the depth pass, before showing it.
  pose(2);
  await optics.prepare(scene);
  draw(2);
  host.appendChild(renderer.domElement);
  card(host);

  let paused = new URLSearchParams(location.search).has('still');
  const start = performance.now();
  addEventListener('resize', () => { resize(); draw(clock.value); });
  addEventListener('keydown', e => {
    const mark = (Object.keys(marks) as Mark[])[Number(e.key) - 1];
    if (mark) { frame(mark); draw(clock.value); }
  });
  window.__chrono = {
    stage: { renderer }, firstFrame: true,
    seek(t: number, view: Mark = 'main') {
      paused = true;
      frame(view);
      draw(60 * t);
    },
  };
  renderer.setAnimationLoop(now => {
    if (!paused) draw(2 + Math.max(0, now - start) / 1000);
  });
}
