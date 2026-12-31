/**
 * Проба Данзаса: пустой серый пол, глаза зрителя на месте Пушкина в санях.
 * ?side — вид сбоку, ?t=3.2 — стоп-кадр, без параметров — отрезок по кругу. Клавиша «пробел» ставит на паузу.
 */
import * as THREE from 'three';
import { Calm } from '../../field3d/shared/calm';
import { createDanzas } from './index';

const canvas = document.getElementById('c') as HTMLCanvasElement;
const query = new URLSearchParams(location.search);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.82;
const scene = new THREE.Scene();
// 27 января, около четырёх пополудни: солнце у самого горизонта, снег, морозная дымка
const haze = new THREE.Color(0xbfcbe0);
scene.background = haze;
scene.fog = new THREE.Fog(haze, 14, 70);
const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.05, 80);
scene.add(new THREE.HemisphereLight(0xb4c8ee, 0xd8e2f2, 1.0));
const sun = new THREE.DirectionalLight(0xffcf9e, 1.9);
sun.position.set(-7, 2.6, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -6;
sun.shadow.camera.right = 9;
sun.shadow.camera.top = 5;
sun.shadow.camera.bottom = -5;
sun.shadow.camera.far = 40;
sun.shadow.bias = -0.002;
sun.shadow.normalBias = 0.06;
scene.add(sun);
const snow = new THREE.Mesh(new THREE.PlaneGeometry(160, 160), new THREE.MeshStandardMaterial({ color: 0xdfe8f6, roughness: 1, emissive: 0x8fa3c4, emissiveIntensity: 0.55 }));
snow.rotation.x = -Math.PI / 2;
snow.receiveShadow = true;
scene.add(snow);

const danzas = await createDanzas();
scene.add(danzas.group);
// Сани-заглушка только для пробы: пол, сиденье, спинка и передок, за край которого он берётся. Настоящие сани строит поток сцены.
const sleigh = new THREE.Group();
const wood = new THREE.MeshStandardMaterial({ color: 0x3b2d24, roughness: 0.8 });
const cloth = new THREE.MeshStandardMaterial({ color: 0x4a2326, roughness: 0.95 });
const block = (w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material): void => {
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  box.position.set(x, y, z);
  box.castShadow = true;
  box.receiveShadow = true;
  sleigh.add(box);
};
const { floor: deck, seatTop, grip } = danzas.sleigh;
block(1.24, 0.04, 1.3, 0, deck - 0.02, 0.3, wood);
block(1.2, seatTop - deck, 0.5, 0, (seatTop + deck) / 2, -0.04, cloth);
block(1.24, 0.62, 0.05, 0, seatTop + 0.2, -0.31, wood);
block(1.24, grip.y - deck - 0.02, 0.05, 0, (grip.y - 0.02 + deck) / 2, grip.z + 0.045, wood);
block(0.05, 0.3, 1.3, -0.62, deck + 0.15, 0.3, wood);
block(0.05, 0.05, 2.2, -0.5, 0.025, 0.4, wood);
block(0.05, 0.05, 2.2, 0.5, 0.025, 0.4, wood);
scene.add(sleigh);

const abort = new AbortController();
const calm = new Calm(renderer.getContext() as WebGL2RenderingContext, { resize: () => resize(), signal: abort.signal });
function resize(): void {
  renderer.setPixelRatio(calm.ratio());
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
resize();
addEventListener('resize', resize, { signal: abort.signal });

const aim = new THREE.Vector3();
const roll = new THREE.Vector3(0, 0, 1);
const one = new THREE.Vector3();
function draw(t: number): void {
  danzas.set(t);
  sleigh.rotation.z = danzas.sway(t);
  // взгляд зрителя идёт за головой с запаздыванием: среднее за последние полсекунды, то есть функция t
  aim.set(0, 0, 0);
  for (let k = 0; k < 8; k++) aim.add(danzas.head(t - k * 0.07, one));
  aim.multiplyScalar(1 / 8);
  if (query.has('side')) {
    camera.position.set(aim.x + 0.4, 1.15, aim.z + 4.4);
    camera.lookAt(aim.x, 0.95, aim.z);
  } else if (query.has('face')) {
    danzas.head(t, one);
    camera.position.copy(danzas.view).sub(one).normalize().multiplyScalar(0.5).add(one);
    camera.lookAt(one.x, one.y - 0.03, one.z);
  } else {
    camera.position.copy(danzas.view);
    camera.position.applyAxisAngle(roll, danzas.sway(t));
    camera.lookAt(aim.x, aim.y - 0.12, aim.z);
  }
  renderer.render(scene, camera);
}

let clock = 0;
let paused = false;
addEventListener('keydown', (e) => { if (e.code === 'Space') paused = !paused; }, { signal: abort.signal });
const fixed = query.get('t');
// съёмка: кадр ставит снаружи скрипт tools/duel/danzas/snimi.mjs
(window as unknown as { danzas: unknown }).danzas = { draw, duration: danzas.duration, triangles: danzas.triangles };
if (fixed !== null) {
  draw(Number(fixed));
} else if (!query.has('still')) {
  renderer.setAnimationLoop((now) => {
    const dt = calm.begin(now);
    if (dt === null) return;
    if (!paused) clock = (clock + dt) % (danzas.duration + 1);
    draw(clock);
    calm.end();
  });
}
