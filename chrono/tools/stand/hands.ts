/* tools/stand/hands.ts — the viewer's own hands on his musket (BOARD F-44, field3d/self.ts), seen from his own eye, on a plain ground in a plain
   light: for laying the pose. Dev server only: /tools/stand/hands.html?tilt=-40&turn=0&fov=62&t=0 (`side=1`: seen from the left, a metre off). */
import * as THREE from 'three';
import data from '../../src/field3d/shared/hands.generated.json';
import type { HandsData } from '../../src/field3d/shared/hands';
import { Self } from '../../src/field3d/self';
import { FIREARMS } from '../../src/field3d/musket';
import { SHAPES } from '../../src/field3d/room/props';

const q = new URLSearchParams(location.search), num = (k: string, d: number): number => (q.has(k) ? Number(q.get(k)) : d);
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setPixelRatio(1); renderer.setSize(innerWidth, innerHeight); document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x8fa3b4);
const EYE = 1.64, camera = new THREE.PerspectiveCamera(num('fov', 62), innerWidth / innerHeight, 0.1, 200);
const light = { uniforms: {}, pars: '', main: `float d = max(dot(n, normalize(vec3(-.35, .8, .5))), 0.), s = .5 + .5 * n.y; gl_FragColor = vec4(pow(pow(base, vec3(2.2)) * (.3 + .25 * s + .75 * d), vec3(1. / 2.2)), 1.);` };
const piece = FIREARMS['field-musket']!;
const self = new Self({ hands: data as unknown as HandsData, light, musket: SHAPES['field-musket']!(1), piece, cloth: 0x1f3a2a, cuff: 0xa3302a, eye: EYE });
scene.add(self.group);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0x6b5a45 })); scene.add(ground);
/* the back of the man before him, as a block: what the piece must not stand in */
const back = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.5, 0.28), new THREE.MeshBasicMaterial({ color: 0x24372b })); back.position.set(0, 0.75, -0.66 + 0.14); if (num('back', 1)) scene.add(back);
const eye = new THREE.Vector3(0, EYE, 0);
self.update(eye, 0, 0, num('t', 0));
if (num('side', 0)) { camera.position.set(-0.9 * num('side', 0), 1.35, -0.25); camera.lookAt(0.05, 1.28, -0.3); }
else { camera.position.copy(eye); camera.rotation.set((num('tilt', -40) * Math.PI) / 180, (-num('turn', 0) * Math.PI) / 180, 0, 'YXZ'); }
const draw = (): void => { renderer.render(scene, camera); };
let n = 0; const tick = (): void => { draw(); if (++n < 30) requestAnimationFrame(tick); else document.body.dataset.ready = '1'; };
tick();
