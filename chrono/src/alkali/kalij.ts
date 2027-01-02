import * as T from 'three';
import { LIGHT, NOISE } from './light';
import { DISH } from './plates';
import { rest } from './pose';
import { stage, type Stage } from './stage';

/** A small volume above the metal. The brightest region is a ragged shell
 * around the rising gas. Integrate emission only as far as the water. */
function flame(source: T.Vector4) {
  const material = new T.ShaderMaterial({
    uniforms: { source: { value: source } },
    transparent: true, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
    vertexShader: `varying vec3 P;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        P = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `${LIGHT}
${NOISE}
varying vec3 P;
uniform vec4 source;
vec3 fire(vec3 p) {
  float h = p.z;
  if (h < 0. || h > 4.8) return vec3(0.);
  vec3 u = p * vec3(1.35, 1.35, .68) + vec3(7.3, 2., 5.);
  float a = heap(u), b = heap(u + 14.);
  p.xy += vec2(.105 * h * h, -.12 * h) + (.53 + .53 * h) * (vec2(a,b) - .48);
  float w = (.44 + .51 * smoothstep(0., .65, h)) * (1. - .19 * h);
  float d = length(p.xy) - w + .38 * (noise(u * vec3(6.,4.,2.)) - .5);
  float base = smoothstep(0., .28, h);
  float hot = base * exp(-1.65 * h) * (1. - smoothstep(-.35, .15, d));
  float thin = exp(-abs(d) * 14.) * (1. - smoothstep(.65, 4.35, h + 2. * (b - .5)));
  float gas = exp(-max(d, 0.) * 6.) * exp(-.87 * h) * smoothstep(.22,.72,a);
  vec3 tint = mix(vec3(.24,.062,1.), vec3(.87,.14,1.), smoothstep(.45,1.6,h + a - .37));
  return vec3(8.,4.3,11.) * hot + tint * (2.55 * thin + 1.5 * gas) * base;
}
void main() {
  vec3 dir = unit(cameraPosition - P);
  vec3 start = (P - source.xyz) / .008;
  vec3 sum = vec3(0.);
  float jitter = .5 + .22 * (hash(vec3(gl_FragCoord.xy, 1.)) - .5);
  for (int i = 0; i < 48; i++) {
    vec3 q = start + dir * (.16 * (float(i) + jitter));
    sum += fire(q);
  }
  gl_FragColor = vec4(sum * .16 * source.w, 1.);
}`,
  });
  const box = new T.Mesh(new T.BoxGeometry(.056, .042, .04), material);
  box.position.set(source.x - .008, source.y, source.z + .02);
  box.renderOrder = 29;
  return box;
}

/* Boost the light already carried by the Blender plates in linear space,
 * preserving the grain, shadows and the tiny highlights of the blown rim. */
const spill = /* glsl */ `
uniform vec4 source;
const vec3 lilac = vec3(.74,.22,1.);
vec3 litRoom(vec3 base, vec3 p) {
  vec3 d = source.xyz + vec3(0.,0.,.012) - p;
  float fall = .013 / (.005 + dot(d,d));
  float y = dot(base, vec3(.48,.44,.08));
  vec3 bounce = vec3(.64,.19,1.) * (base.r * .48 + vec3(.13,.31,.93) * y);
  return base + source.w * fall * bounce * .63;
}
vec3 litGlass(vec3 base, vec3 p) {
  vec3 d = source.xyz + vec3(0.,0.,.012) - p;
  vec2 n = normalize(p.xy);
  vec2 v = normalize(cameraPosition.xy - p.xy);
  float a = length(reflect(-v,n) - normalize(d.xy));
  float b = length(v + normalize(d.xy));
  float rim = smoothstep(.055,.061,p.z) + 1. - smoothstep(.003,.014,p.z);
  float shine = exp(-32.*a*a) + .28 * exp(-12.*b*b);
  float luma = dot(base, vec3(.51,.42,.07));
  float fall = .009 / (.001 + dot(d,d));
  vec3 glint = vec3(.95,.26,1.) * (.03 + 1.9 * luma) * (shine + rim * .32);
  return mix(base, litRoom(base,p), .22) + source.w * fall * glint * .32;
}
/* Capillary waves shorter than the pool grid. Radial slopes spread from
 * the contact and the last two pulses of gas, disturbing the mirror. */
vec2 capillary(vec2 x, vec2 offset, float k, float phase) {
  vec2 p = x - source.xy + offset;
  float r = max(.00001,length(p));
  float arg = k*r + phase + .48*sin(255.*p.x)*cos(335.*p.y);
  return p/r * cos(arg) * exp(-r*42.) * smoothstep(.0027,.005,r);
}
vec2 surfaceSlope(vec2 p) {
  return source.w * (.29 * capillary(p, vec2(0.), 1210., .4)
    + .16 * capillary(p, vec2(.009,.003), 980., 2.8)
    + .095 * capillary(p, vec2(.024,.014), 1350., 5.2));
}
vec3 litWater(vec3 base, vec3 p, vec3 ray, float ripple) {
  vec3 d = source.xyz - p;
  float radius = length(d.xy);
  float fall = .00035 / (.00012 + radius * radius);
  vec3 along = ray * max(0., dot(d + vec3(0.,0.,.011),ray)) - d;
  float dist = length(vec3(along.xy, (along.z - .011) * .48));
  float image = exp(-dist * dist * 44400.);
  vec3 glint = vec3(.69,.19,1.) * (image * 1.16 + exp(-dist * 106.) * .14);
  float contact = smoothstep(.004,.007, radius);
  float rim = exp(-abs(radius - .00475) * 4900.);
  vec3 under = base * vec3(.61,.70,.87) * (.19 + .81 * contact);
  float line = smoothstep(.082,.091,length(p.xy)) * (.25 + .45 * sin(1700. * length(p.xy)));
  vec3 edge = vec3(.065,.051,.089) * line * (.35 + .6 * ray.z);
  return under + source.w * (edge + glint * contact * .87 + lilac * (rim * .82 + fall * (.062 + .045 * ripple + .21 * base.r) * contact));
}
vec3 litMetal(vec3 base, vec3 n, vec3 v) {
  vec3 r = reflect(-v,n);
  float sky = smoothstep(-.17,.66,r.z);
  float shine = pow(max(0.,dot(r,unit(vec3(-.55,-.21,1.)))),9.);
  return base * (1. - .38 * source.w) + source.w * (lilac * sky * .085 + vec3(1.,.64,.96) * shine * 4.9);
}
`;

/** Frozen wake for the lighting study. One sample of the same water and
 * particles as the lesson. No video, external texture or running timeline. */
function wake(room: Stage, x: number, y: number, r: number) {
  const { pool, foam } = room, dt = 1 / 120;
  pool.push(x - .041, y - .018, -.0029, .0066);
  for (let i = 35; i >= 0; i--) {
    const a = x - .14 * i * dt, b = y - .06 * i * dt;
    pool.push(a, b, -.00022 * (1 + .68 * Math.cos(i * 1.2)), .0046);
    pool.mark(a, b, dt * 11, .006);
    pool.step(dt);
    foam.feed(dt, a, b, .14, .06, r, 2.3);
    foam.step(dt, (u, v) => pool.height(u, v));
  }
}

export async function kalij(host: HTMLElement) {
  const root = document.createElement('section');
  root.className = 'al';
  root.setAttribute('aria-label', 'Калий и вода. Реконструкция опыта');
  root.innerHTML = `<header><span>Калий и вода · Реконструкция опыта</span></header>
    <div class="al-note">Дома не повторяй: этот опыт делает учитель за защитным экраном.</div>`;
  host.append(root);
  const controller = new AbortController(), { signal } = controller;
  const x = .014, y = .035, r = .0047;
  const source = new T.Vector4(x, y, DISH.water, 1);
  const room = await stage(root, signal, 0, { mesh: flame(source), source, spill });
  root.prepend(room.canvas);
  const moment = { ...rest(), look: 1, knife: 1, cut: 1, tip: 1, away: 1, carry: 2, afloat: 1,
    melt: 1, time: 2.6, near: .64, ball: { x, y, r, heat: 1 } };
  wake(room, x, y, r);
  const draw = () => {
    room.draw(moment, .38);
    root.dataset.triangles = String(room.renderer.info.render.triangles);
    root.dataset.ready = 'true';
    room.rest();
  };
  draw();
  addEventListener('resize', draw, { signal });
  host.addEventListener('release', () => { controller.abort(); room.dispose(); }, { once: true });
}
