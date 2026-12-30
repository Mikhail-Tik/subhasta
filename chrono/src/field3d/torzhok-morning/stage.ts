/* field3d/torzhok-morning/stage.ts — G-8, step 1: the place of the meeting for the record: the trodden ground before the station's
   gate, the low sun of an early morning at the end of August, the coach, the two people. (The yard itself, the horses and the crowd
   come with step 2, from field3d/torzhok.) */
import * as THREE from 'three';
import { load1837, loadLiving } from '../living/data';
import { looksReady } from '../living/look';
import { own } from '../living/q';
import { skinReady } from '../room/skin';
import { coach, type Coach } from './carriage';
import { makeGrishka, type Boy } from './grishka';
import { makeKutuzov, type Prince } from './kutuzov';
import { Meeting, PLACE } from './meeting';
import { withRecordings } from './recordings';
import type { Voices } from './talk';

export interface Stage { scene: THREE.Scene; meeting: Meeting; boy: Boy; prince: Prince; coach: Coach; sun: THREE.DirectionalLight; voices: Voices; frame: (t: number) => void; triangles: () => number; dispose: () => void }
/** the sun about an hour up: low, warm, on the coach's near side and a little from behind it, so that it models the old man's face from
    his right; the boy, who looks up at him, stands against it and is lit by the open sky behind the coach */
export const SUN = new THREE.Vector3(-0.35, 0.32, 0.88).normalize();

export async function stage(): Promise<Stage> {
  const [{ body, motion }, plain, { voices }] = await Promise.all([load1837(), loadLiving(), withRecordings()]); await skinReady();
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2(0xc9c3b4, 0.012);
  scene.add(new THREE.HemisphereLight(0xb9cbe0, 0x8a7352, 0.95));
  const sun = new THREE.DirectionalLight(0xffd9a8, 3.3); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); const c = sun.shadow.camera; c.left = c.bottom = -3.6; c.right = c.top = 3.6; c.near = 1; c.far = 30; sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.014; sun.shadow.radius = 3.5;
  sun.target.position.set(0.2, 1.3, 0.2); sun.position.copy(sun.target.position).addScaledVector(SUN, 14); scene.add(sun, sun.target);
  /* what the dusty road throws back up into a face turned from the sun */
  const bounce = new THREE.DirectionalLight(0xe6d6c0, 0.3); bounce.position.set(-0.6, -0.35, -0.75); scene.add(bounce);
  /* the clear sky to the north-west, over the coach's roof: the light of every face turned from the sun (it casts no shadow) */
  const open = new THREE.DirectionalLight(0xdfe9f6, 1.25); open.position.set(-0.55, 0.55, -0.65); scene.add(open);
  ground(scene); sky(scene);
  const car = coach(); car.group.position.z = PLACE.coachZ; scene.add(car.group);
  const prince = makeKutuzov(body, motion), boy = makeGrishka(plain.body, motion), meeting = new Meeting(motion, boy, prince, voices);
  const pg = new THREE.Group(); pg.add(prince.person.man.group, prince.cap); pg.position.set(...PLACE.prince.at); pg.rotation.y = PLACE.prince.turn; scene.add(pg);
  const bg = new THREE.Group(); bg.add(boy.person.man.group); bg.position.set(...PLACE.boy.at); bg.rotation.y = PLACE.boy.turn; bg.scale.setScalar(boy.scale); scene.add(bg);
  for (const g of [pg, bg]) g.traverse((o) => { o.castShadow = true; o.receiveShadow = !o.userData.soft; });
  await looksReady();
  const frame = (t: number): void => { meeting.at(t); car.set(0, t, 0.25 + 0.2 * Math.sin(t * 0.9)); };
  frame(0);
  return { scene, meeting, boy, prince, coach: car, sun, voices, frame, triangles: () => car.triangles + boy.person.man.triangles + prince.person.man.triangles, dispose: () => { car.dispose(); scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose(); } }); } };
}

/** trodden earth with the ruts of the post road along the coach, grass at the edges; one canvas of noise, read at three sizes */
function ground(scene: THREE.Scene): void {
  const S = 256, cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d')!, d = x.createImageData(S, S);
  for (let i = 0; i < S * S; i++) { const u = i % S, v = Math.floor(i / S), n = (g: number, k: number): number => { const a = (u / S) * g, b = (v / S) * g, p = Math.floor(a), r = Math.floor(b), f = a - p, h = b - r, at = (l: number, m: number): number => own('ground' + k, (((l % g) + g) % g) * 7919 + (((m % g) + g) % g) * 104729), s = (q: number): number => q * q * (3 - 2 * q); return at(p, r) * (1 - s(f)) * (1 - s(h)) + at(p + 1, r) * s(f) * (1 - s(h)) + at(p, r + 1) * (1 - s(f)) * s(h) + at(p + 1, r + 1) * s(f) * s(h); };
    d.data[4 * i] = 255 * (0.5 * n(8, 1) + 0.3 * n(32, 2) + 0.2 * n(128, 3)); d.data[4 * i + 1] = 255 * (0.5 * n(16, 4) + 0.5 * n(64, 5)); d.data[4 * i + 2] = 255 * n(4, 6); d.data[4 * i + 3] = 255; }
  x.putImageData(d, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  m.onBeforeCompile = (s) => { s.uniforms.uN = { value: t };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW = (modelMatrix * vec4(position, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW; uniform sampler2D uN;').replace('#include <color_fragment>', /* glsl */ `#include <color_fragment>
      vec3 a = texture2D(uN, vW.xz * .09).rgb, b = texture2D(uN, vW.xz * .7).rgb, f = texture2D(uN, vW.xz * 4.3).rgb; float z = vW.z + .9 * (a.b - .5);
      float road = smoothstep(4.2, 2.6, abs(z + .67)), rut = exp(-pow((abs(vW.z + .67) - .8 - .12 * (a.r - .5)) / .11, 2.)), trod = smoothstep(7.5, 3.5, abs(z - 2.)) * (.6 + .4 * a.g);
      vec3 grass = mix(vec3(.17, .19, .07), vec3(.34, .31, .13), a.r * .7 + b.g * .5) * (.7 + .6 * f.g), dirt = mix(vec3(.33, .26, .18), vec3(.53, .44, .32), a.g * .5 + b.r * .5) * (.82 + .36 * f.r);
      diffuseColor.rgb = mix(grass, dirt, max(road, .9 * trod)) * (1. - .3 * rut * road) * (1. - .12 * step(.82, f.b) * road);`); };
  const g = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), m); g.rotation.x = -Math.PI / 2; g.receiveShadow = true; scene.add(g);
}
/** a morning sky: pale and warm low in the east, the haze of a dry August over the far trees */
function sky(scene: THREE.Scene): void {
  const s = new THREE.Mesh(new THREE.SphereGeometry(220, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { uSun: { value: SUN } },
    vertexShader: 'varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: /* glsl */ `varying vec3 v; uniform vec3 uSun; float h1(float x){ return fract(sin(x * 91.7) * 43758.5); } float n1(float x){ float i = floor(x), f = fract(x); f = f * f * (3. - 2. * f); return mix(h1(i), h1(i + 1.), f); }
      void main(){ vec3 d = normalize(v); float h = d.y, toSun = max(0., dot(normalize(vec3(d.x, 0., d.z)), normalize(vec3(uSun.x, 0., uSun.z))));
        vec3 c = mix(vec3(.86, .80, .68), vec3(.44, .60, .78), smoothstep(-.02, .5, h)); c = mix(c, vec3(1., .86, .62), .55 * pow(toSun, 3.) * smoothstep(.45, .0, h)); c += vec3(1., .9, .7) * .5 * pow(max(0., dot(d, uSun)), 180.);
        float a = atan(d.x, d.z), trees = .028 + .018 * n1(a * 9.) + .012 * n1(a * 31.) + .005 * n1(a * 97.); c = mix(c, mix(vec3(.36, .42, .36), vec3(.62, .62, .52), .35 + .45 * toSun), smoothstep(trees + .004, trees - .004, h));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }` }));
  s.name = 'sky'; s.frustumCulled = false; scene.add(s);
}
