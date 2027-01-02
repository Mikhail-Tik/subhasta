import * as T from 'three';
import { flash, sparks, crest } from './burst';
import { screen } from './screen';
import { LIGHT, NOISE } from './light';
import { DISH } from './plates';
import type { Stage } from './stage';
import { rest, type Moment } from './pose';
import type { Score } from './score';
import type { Metal } from './metal';
import './kalij.css';

/** A small volume above the metal. The brightest region is a ragged shell
 * around the rising gas. Integrate emission only as far as the water. */
function flame(source: T.Vector4, pulse: T.Vector4) {
  const material = new T.ShaderMaterial({
    uniforms: { source: { value: source }, pulse: { value: pulse } },
    // The back of the integration volume may be beyond the far glass.
    // Composite before the solid metal, not against the box's exit depth.
    transparent: true, depthTest: false, depthWrite: false, side: T.BackSide, blending: T.AdditiveBlending,
    vertexShader: `varying vec3 P;
      void main() {
        vec4 w = modelMatrix * vec4(position, 1.);
        P = w.xyz;
        gl_Position = projectionMatrix * viewMatrix * w;
      }`,
    fragmentShader: /* glsl */ `${LIGHT}
${NOISE}
varying vec3 P;
uniform vec4 source, pulse;
vec3 fire(vec3 p) {
  float h = p.z;
  if (h < 0. || h > 4.8) return vec3(0.);
  vec3 u = p * vec3(1.35, 1.35, .68) + vec3(7.3, 2., 5. - pulse.x * 4.6);
  float a = heap(u), b = heap(u + 14.);
  p.xy += vec2((.084 + .031 * sin(pulse.x * 8.)) * h * h, -.12 * h) + (.53 + .53 * h) * (vec2(a,b) - .48);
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
  vec3 start = (P - source.xyz) / (.008 * pulse.y);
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
const spill = (tint: readonly number[]) => /* glsl */ `
uniform vec4 source, pulse;
const vec3 lilac = vec3(${tint.map(x => x.toFixed(4)).join(',')});
${crest}
vec3 litRoom(vec3 base, vec3 p) {
  vec3 d = source.xyz + vec3(0.,0.,.012) - p;
  float fall = .013 / (.005 + dot(d,d));
  float y = dot(base, vec3(.48,.44,.08));
  vec3 bounce = vec3(.64,.19,1.) * (base.r * .48 + vec3(.13,.31,.93) * y);
  return base + source.w * fall * bounce * .63 + finale.y * vec3(.82,.5,.32) * fall * (y + .032);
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
  // At the inside wall the water climbs to a fine line, lit by the
  // lamp, the window and the flame. Keep the outer face of the glass.
  float rise = p.z - ${DISH.water};
  float inner = step(0.,rise) * (1. - smoothstep(.0915,.092,length(p.xy))) * (1. - smoothstep(.0013,.004,rise));
  float wet = rise - .00057 - .00007 * sin(206.*p.x);
  float arc = .46 + 1.4 * exp(-4. * a * a) + .24 * sin(64.*p.x + 20. * p.y);
  vec3 hue = vec3(.73,.40,.20) + .65 * source.w * lilac;
  vec3 seam = max(base,.052 * hue);
  seam *= 1. - .84 * exp(-sq((wet - .00037) / .00036));
  seam += (.10 * hue + vec3(.072,.096,.13)) * exp(-sq(wet/.0002)) * max(.21,arc);
  base = mix(base, seam, inner);
  return mix(base, litRoom(base,p), .22) + source.w * fall * glint * .32;
}
/* Capillary waves shorter than the pool grid. Radial slopes spread from
 * the contact and the last two pulses of gas, disturbing the mirror. */
vec2 capillary(vec2 x, vec2 offset, float k, float phase) {
  vec2 p = x - source.xy + offset;
  float r = max(.00001,length(p));
  float arg = k*r + phase - pulse.x * 30. + .48*sin(255.*p.x)*cos(335.*p.y);
  return p/r * cos(arg) * exp(-r*42.) * smoothstep(.0027,.005,r);
}
vec2 surfaceSlope(vec2 p) {
  return recoil(p) + source.w * (.29 * capillary(p, vec2(0.), 1210., .4)
    + .16 * capillary(p, vec2(.009,.003), 980., 2.8)
    + .095 * capillary(p, vec2(.024,.014), 1350., 5.2));
}
vec3 litWater(vec3 base, vec3 p, vec3 ray, float ripple) {
  vec3 d = source.xyz - p;
  float radius = length(d.xy);
  vec2 front = recoil(p.xy);
  base += vec3(.75,.54,.36) * (2.1 * dot(front,front) + .54 * max(front.y,0.));
  base += vec3(1.,.72,.43) * finale.y * exp(-radius * 100.) * 2.6;
  float fall = .00035 / (.00012 + radius * radius);
  vec3 along = ray * max(0., dot(d + vec3(0.,0.,.011),ray)) - d;
  float dist = length(vec3(along.xy, (along.z - .011) * .48));
  float image = exp(-dist * dist * 44400.);
  vec3 glint = vec3(.69,.19,1.) * (image * 1.16 + exp(-dist * 106.) * .14);
  float contact = smoothstep(.8,1.45, radius / pulse.w);
  float rim = exp(-abs(radius - pulse.w) * 4900.);
  vec3 under = base * vec3(.61,.70,.87) * (.19 + .81 * contact);
  float inset = ${(DISH.r - DISH.wall).toFixed(4)} - length(p.xy);
  float wet = exp(-inset*625.);
  vec3 edge = (vec3(.08,.052,.031) + source.w * lilac * .061) * wet * (.33 + ray.z * .66);
  edge += vec3(.13,.094,.072) * exp(-sq((inset-.0015) / .00062)) * smoothstep(.58,.87,ray.z);
  if (pulse.z == 3.) {
    float spread = 1. - smoothstep(.018,.095,radius + .006 * sin(210.*p.x + ray.z*6.));
    base += vec3(.68,.005,.16) * (.26 + spread);
    under += vec3(.68,.005,.16) * (.26 + spread);
  }
  return mix(base,under,source.w) + edge + source.w * (glint * contact * .87 + lilac * (rim * .82 + fall * (.062 + .045 * ripple + .21 * base.r) * contact));
}
vec3 litMetal(vec3 base, vec3 n, vec3 v) {
  vec3 r = reflect(-v,n);
  float sky = smoothstep(-.17,.66,r.z);
  float shine = pow(max(0.,dot(r,unit(vec3(-.55,-.21,1.)))),9.);
  if (pulse.z == 1.) base += vec3(1.9,.84,.23);
  return base * (1. - .38 * source.w) + source.w * (lilac * sky * .085 + vec3(1.,.64,.96) * shine * 4.9);
}
`;

type Term = 'K' | 'H2' | 'KOH';
const products = { H2: 'Пузырьки водорода', KOH: 'Щёлочь · цвет с фенолфталеином' };

export function flameEffects(root: HTMLElement, metal: Metal) {
  const fire = metal.temper.fire!;
  const source = new T.Vector4(0, 0, DISH.water, 0);
  // Time, relative flame size, selected reagent, radius of the contact.
  const pulse = new T.Vector4(0, 1, 0, .004);
  const mesh = new T.Group(), plume = flame(source, pulse);
  const finale = new T.Vector2(-1, 0);
  const shower = fire.burst ? sparks(source, finale) : undefined;
  mesh.add(plume);
  if (shower) mesh.add(shower);
  root.classList.add('al-k');
  const shield = fire.screen ? screen(root) : undefined;
  const label = document.createElement('div');
  label.className = 'k-label'; label.setAttribute('role', 'status'); root.append(label);
  const sample: Moment = { ...rest(), look: 1, knife: 1, cut: 1, tip: 1, away: 1, carry: 2, afloat: 1,
    melt: 1, time: 2.6, near: .68, ball: { x: .009, y: .022, r: .004, heat: 0 } };
  let term: Term | undefined;
  function formula(key?: Term) {
    term = key;
    label.textContent = key ? key === 'K' ? metal.name : products[key] : '';
    pulse.z = key === 'K' ? 1 : key === 'H2' ? 2 : key === 'KOH' ? 3 : 0;
  }
  function show(room: Stage, score: Score, flick: number) {
    // Looking at a product before it exists shows an annotated example.
    // Never advance the student's water, metal or screen for this purpose.
    const example = !!term && !score.m.ball && (term !== 'K' || score.phase === 'calm');
    const m = example ? sample : score.m;
    const x = m.ball?.x ?? m.float[0], y = m.ball?.y ?? m.float[1];
    // At extinction, time rounding can leave a subnormal opacity (~1e-40).
    // Chromium can paint the full inset shadow white for this last frame.
    const t = !example && fire.burst && score.phase === 'calm' ? score.since : -1;
    const end = t < 0 && score.phase === 'run' && !example && fire.burst ? score.since - score.temper.secs : t;
    const flare = flash(end);
    finale.set(t, flare);
    const power = Math.max(example || score.flame < 1e-6 ? 0 : score.flame, 1.14 * flare);
    if (shower) shower.visible = t >= 0 && t < .32;
    source.set(x, y, DISH.water, power);
    pulse.x = m.time;
    pulse.w = m.ball?.r ?? .004;
    pulse.y = (.6 + .4 * Math.min(1, pulse.w / .0038)) * (.55 + .45 * power) * (1 + .064 * Math.sin(17 * m.time));
    pulse.y = Math.max(pulse.y, 1.48 * Math.sqrt(flare));
    plume.visible = power > 0;
    plume.scale.setScalar(pulse.y);
    plume.position.set(x - .008 * pulse.y, y, source.z + .02 * pulse.y);
    shield?.update(room, score, power, t);
    label.classList.toggle('is-example', example);
    room.draw(m, flick * (1 - .62 * power + .63 * flare));
  }
  return { light: { mesh, source, pulse, finale, drops: shield?.drops, spill: spill(fire.tint) }, formula, show };
}
