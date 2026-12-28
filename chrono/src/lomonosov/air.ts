import * as T from 'three';
import { CHANCE, NOISE } from './finish';

/* Small flames over the charcoal, the breath of the hot copper, sparks, and the dust that shows where the window's light falls. */
export function air(scene: T.Scene, time: { value: number }, flicker: { value: number }, coals: T.Vector3, dish: T.Vector3) {
  const quad = new T.PlaneGeometry(1, 1, 1, 1).translate(0, .5, 0);
  function cards(count: number, place: (i: number) => [number, number, number, number, number], fragment: string, blending: T.Blending): T.Mesh {
    const g = new T.InstancedBufferGeometry();
    g.index = quad.index; g.setAttribute('position', quad.getAttribute('position')); g.setAttribute('uv', quad.getAttribute('uv'));
    const at = new Float32Array(count * 3), size = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) { const [x, y, z, w, h] = place(i); at.set([x, y, z], i * 3); size.set([w, h, (i * .618) % 1], i * 3); }
    g.setAttribute('at', new T.InstancedBufferAttribute(at, 3));
    g.setAttribute('size', new T.InstancedBufferAttribute(size, 3));
    g.instanceCount = count;
    const m = new T.Mesh(g, new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending, uniforms: { chance: CHANCE, time, flicker },
      vertexShader: /* glsl */ `
        attribute vec3 at, size; varying vec2 u; varying float seed;
        void main() {
          u = uv; seed = size.z;
          vec4 p = viewMatrix * vec4(at, 1.);
          vec3 up = normalize((viewMatrix * vec4(0., 1., 0., 0.)).xyz);
          p.xyz += vec3(1., 0., 0.) * position.x * size.x + up * position.y * size.y;
          gl_Position = projectionMatrix * p;
        }`,
      fragmentShader: `uniform float time, flicker; varying vec2 u; varying float seed;\n${NOISE}\n${fragment}`,
    }));
    m.frustumCulled = false;
    scene.add(m);
    return m;
  }
  /* charcoal burns with little flame: low, thin tongues, blue at the root */
  cards(13, (i) => {
    const a = i * 2.4, r = .022 + .062 * ((i * .37) % 1);
    return [coals.x + Math.cos(a) * r, coals.y - .004, coals.z + Math.sin(a) * r, .040 + .022 * ((i * .71) % 1), .042 + .058 * ((i * .53) % 1)];
  }, /* glsl */ `
    void main() {
      float t = time * 1.5 + seed * 40.;
      float x = (u.x - .5) * 2. + (n3(vec3(u.y * 2.6 - t * 1.4, seed * 9., t * .5)) - .5) * 1.1 * u.y;
      float life = smoothstep(.25, .75, n3(vec3(t * .55, seed * 31., 2.)));
      float w = .52 * pow(1. - u.y, .62) * smoothstep(0., .13, u.y);
      float body = smoothstep(w, w * .18, abs(x)) * smoothstep(1., .5, u.y + (1. - life) * .75);
      float lick = .55 + .75 * n3(vec3(x * 2.2, u.y * 3.2 - t * 2.4, seed * 7.));
      vec3 c = mix(vec3(1., .60, .20), vec3(1., .22, .03), smoothstep(.15, .85, u.y + abs(x) * .5));
      c = mix(vec3(.12, .20, .85) * .55, c, smoothstep(.03, .26, u.y));
      gl_FragColor = vec4(c * body * lick * 2.1 * life * flicker, 0.);
    }`, T.AdditiveBlending);
  /* a thread of haze off the dish */
  cards(3, (i) => [dish.x + (i - 1) * .02, dish.y + .008, dish.z, .11, .34 + i * .05], /* glsl */ `
    void main() {
      float t = time * .17 + seed * 9.;
      float x = (u.x - .5) * 2. + .55 * u.y * (fbm(vec3(u.y * 1.9 - t * 2., seed * 5., t)) - .47) * 3.;
      float w = .07 + .55 * u.y;
      float a = exp(-x * x / (w * w)) * smoothstep(0., .08, u.y) * smoothstep(1., .25, u.y);
      a *= smoothstep(.30, .72, fbm(vec3(x * 2.4, u.y * 4. - t * 5., seed * 3. + t)));
      vec3 c = mix(vec3(1., .42, .14), vec3(.55, .62, .70), smoothstep(.0, .35, u.y));
      gl_FragColor = vec4(c * a * .15, a * .10);
    }`, T.CustomBlending);
  /* sparks */
  const n = 26, at = new Float32Array(n * 3), k = new Float32Array(n);
  for (let i = 0; i < n; i++) { const a = i * 2.399, r = .075 * Math.sqrt((i * .618) % 1); at.set([coals.x + Math.cos(a) * r, coals.y + .012, coals.z + Math.sin(a) * r], i * 3); k[i] = (i * .7548) % 1; }
  const sg = new T.BufferGeometry();
  sg.setAttribute('position', new T.BufferAttribute(at, 3));
  sg.setAttribute('k', new T.BufferAttribute(k, 1));
  const sparks = new T.Points(sg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time },
    vertexShader: /* glsl */ `attribute float k; uniform float time; varying float b;
      void main() {
        float t = fract(time * (.11 + .16 * k) + k * 7.), up = t * (.10 + .30 * k);
        vec3 p = position + vec3(sin(t * 9. + k * 40.) * .02 * t * 3., up, cos(t * 7. + k * 20.) * .02 * t * 3.);
        b = smoothstep(0., .04, t) * pow(1. - t, 2.) * step(.45, fract(k * 13. + floor(time * (.11 + .16 * k) + k * 7.) * .618));
        vec4 q = viewMatrix * vec4(p, 1.);
        gl_PointSize = clamp(3.4 / -q.z * (.6 + k), 1.5, 7.);
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: /* glsl */ `varying float b; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(1., .42, .1) * 5. * b * smoothstep(.5, .1, r), 0.); }`,
  }));
  sparks.frustumCulled = false;
  scene.add(sparks);
  /* dust in the window's beam */
  const dn = 240, da = new Float32Array(dn * 3), dk = new Float32Array(dn);
  for (let i = 0; i < dn; i++) { const h = (j: number): number => (Math.sin(i * 127.1 + j * 311.7) * 43758.5453 % 1 + 1) % 1; da.set([-.6 + h(1) * 1.1, .85 + h(2) * .75, .1 - h(3) * 1.9], i * 3); dk[i] = h(4); }
  const dg = new T.BufferGeometry();
  dg.setAttribute('position', new T.BufferAttribute(da, 3));
  dg.setAttribute('k', new T.BufferAttribute(dk, 1));
  const dust = new T.Points(dg, new T.ShaderMaterial({
    transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { time },
    vertexShader: /* glsl */ `attribute float k; uniform float time; varying float b;
      void main() {
        vec3 p = position + .045 * vec3(sin(time * .11 + k * 60.), sin(time * .07 + k * 90.), cos(time * .09 + k * 30.));
        /* the beam comes down from the panes to the table */
        b = smoothstep(.34, .0, abs(p.y - (1.42 - (p.x + .6) * .62))) * smoothstep(.55, -.5, p.x) * (.35 + .65 * sin(time * .8 * k + k * 50.) * sin(time * .8 * k + k * 50.));
        vec4 q = viewMatrix * vec4(p, 1.);
        gl_PointSize = clamp((1.2 + 1.6 * k) / -q.z, 1., 6.);
        gl_Position = projectionMatrix * q;
      }`,
    fragmentShader: /* glsl */ `varying float b; void main() { float r = length(gl_PointCoord - .5); gl_FragColor = vec4(vec3(.8, .9, 1.) * .22 * b * smoothstep(.5, .05, r), 0.); }`,
  }));
  dust.frustumCulled = false;
  scene.add(dust);
}
