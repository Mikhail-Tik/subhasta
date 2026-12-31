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
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xb9bcc0);
const camera = new THREE.PerspectiveCamera(46, 16 / 9, 0.05, 60);

scene.add(new THREE.HemisphereLight(0xdfe6f0, 0x6a6660, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 2.2);
sun.position.set(2.5, 5, 3.5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -4;
sun.shadow.camera.right = 8;
sun.shadow.camera.top = 4;
sun.shadow.camera.bottom = -4;
sun.shadow.bias = -0.0004;
scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0xa9acb0, roughness: 1 }));
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
// метки пола через метр: видно, стоит ли стопа
const marks = new THREE.GridHelper(40, 40, 0x8f9296, 0x9c9fa3);
marks.position.y = 0.002;
scene.add(marks);

const danzas = await createDanzas();
scene.add(danzas.group);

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
const one = new THREE.Vector3();
function draw(t: number): void {
  danzas.set(t);
  // взгляд зрителя идёт за головой с запаздыванием: среднее за последние полсекунды, то есть функция t
  aim.set(0, 0, 0);
  for (let k = 0; k < 8; k++) aim.add(danzas.head(t - k * 0.07, one));
  aim.multiplyScalar(1 / 8);
  if (query.has('side')) {
    camera.position.set(aim.x * 0.5 + 1.2, 1.3, 6.5);
    camera.lookAt(aim.x * 0.5 + 1.2, 0.95, 0);
  } else {
    camera.position.copy(danzas.view);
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
