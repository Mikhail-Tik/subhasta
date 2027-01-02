import * as T from 'three';
import type { Score } from './score';
import type { Stage } from './stage';
import { DISH } from './plates';

/** The plate is in front of the camera. Each droplet samples the actual
 * linear-light image of the room, before the film curve and the grain. */
export function screen(root: HTMLElement) {
  root.insertAdjacentHTML('beforeend', '<div class="k-screen" aria-hidden="true"><i></i></div>');
  const panel = root.querySelector<HTMLElement>('.k-screen')!;
  const drops = new T.Vector4(-1, 0, 0, 0);
  const point = new T.Vector3();
  function update(room: Stage, score: Score, power: number, t: number) {
    panel.style.transform = `translateY(${(score.shield - 1) * 85}%)`;
    panel.style.opacity = String(score.phase === 'over' ? Math.min(1, score.since * 5) : score.shield);
    panel.style.setProperty('--gleam', (power * .12).toFixed(4));
    if (t >= 0 && drops.x < 0) {
      point.set(score.m.float[0], score.m.float[1], DISH.water).project(room.camera);
      // Fix the landing points on the pane even as the camera eases away.
      drops.y = .5 + .24 * Math.min(1, Math.max(-1, point.x));
      drops.z = .60 + .13 * Math.min(.6, Math.max(-1, point.y));
    }
    drops.x = t;
    drops.w = power;
  }
  return { update, drops };
}
export const refraction = /* glsl */ `
uniform vec4 drops;
vec3 bead(vec3 c, vec2 offset, float size, float delay, float speed, float side) {
  float t = drops.x - delay;
  if (t <= 0.) return c;
  vec2 start = drops.yz + offset;
  vec2 scale = vec2(aspect,1.);
  float r = size * min(1., .62 + .48 * aspect);
  float travel = max(0., t - .13);
  float down = speed * travel * travel / (1. + 1.23 * travel);
  float drift = side * .004 * sin(36.*down);
  vec2 relative = (u-start)*scale;
  if (abs(relative.x) > 2.1*r || relative.y > 1.8*r || relative.y < -down - 2.1*r) return c;
  float hit = exp(-t * 19.) * sin(59.*t);
  vec2 p = (relative + vec2(-drift, down)) / r;
  p *= vec2(1. - .31*hit, .88 + .36*hit);
  p.x += side * .077 * p.y;
  float wet = length(p*vec2(1. + .21*clamp(p.y, -1., 1.),1.));
  float trail = abs(relative.x - side * .004*sin(-36.*relative.y)) / r;
  float line = smoothstep(-down, -down+.012, relative.y) * (1. - smoothstep(-.003,.0,relative.y));
  c += line * (.062 * exp(-abs(trail-.19)*16.) - .012 * exp(-trail*5.));
  if (wet > 1.26) return c;
  float rim = smoothstep(.73, 1., wet);
  vec2 uv = clamp(u - p * (.008 + .049*wet*wet) / scale, .001, .999);
  vec3 lens = texture2D(map, uv).rgb * (1.42 - 1.02*rim);
  vec2 light = p - vec2(-.28,.52);
  float spark = exp(-dot(light,light)*96.);
  float strip = exp(-abs(wet - .85)*22.);
  float bottom = pow(max(0., -p.y), 2.) * strip;
  vec3 sheen = vec3(1.,.88,.66) * (spark*4.5 + bottom*1.46 + strip*.09);
  sheen += vec3(.87,.62,1.) * drops.w * .63 * strip;
  lens += sheen + vec3(.20,.27,.35) * smoothstep(.42,.84,p.y) * (1. - rim);
  c *= 1. - .53 * exp(-abs(wet - 1.04)*16.);
  return mix(c, lens, (1. - smoothstep(.93,1.,wet)) * smoothstep(0.,.028,t));
}
vec3 throughScreen(vec3 c) {
  if (drops.x < .084) return c;
  c = bead(c, vec2(.024,.01), .021, .084, .237, 1.);
  c = bead(c, vec2(-.125,.119), .014, .127, .096, -1.);
  return bead(c, vec2(.172,-.072), .010, .171, .144, 1.);
}`;
