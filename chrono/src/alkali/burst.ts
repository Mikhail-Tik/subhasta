import * as T from 'three';
import { DISH } from './plates';
import { ease } from './pose';

/** A single discharge. Negative time belongs to the last instant of the run.
 * The reaction clock, not the frame rate, owns the light and the trajectories. */
export const flash = (t: number): number => ease((t + .034) / .052) * (1 - ease((t - .018) / .115));

/** Nine fragments in world space. The tangent to each arc gives the streak
 * during the exposure. Both ends die over the water, short of the rim. */
export function sparks(origin: T.Vector4, finale: T.Vector2) {
  const geometry = new T.BufferGeometry();
  const velocity: number[] = [], uv: number[] = [], index: number[] = [];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + .19, v = .16 + (i * 5 % 9) * .026;
    for (const [s, w] of [[-1,-1],[1,-1],[1,1],[-1,1]] as const) {
      velocity.push(Math.cos(a) * v, Math.sin(a) * v, .46 + ((i * 7 + 2) % 9) * .068);
      uv.push(s, w);
    }
    const j = 4 * i; index.push(j, j+1, j+2, j, j+2, j+3);
  }
  geometry.setAttribute('position', new T.Float32BufferAttribute(velocity, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  const material = new T.ShaderMaterial({
    uniforms: { origin: { value: origin }, finale: { value: finale }, edge: { value: DISH.r - DISH.wall - .004 } },
    transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform vec4 origin; uniform vec2 finale; uniform float edge;
      varying vec2 q; varying float heat;
      void main() {
        float t = max(0., finale.x) * .71;
        vec3 p = origin.xyz + position * t + vec3(0.,0.,.0018 - 4.905*t*t);
        vec3 v = mat3(viewMatrix) * (position - vec3(0.,0.,9.81*t));
        vec2 along = v.xy / max(.001, length(v.xy));
        vec4 eye = viewMatrix * vec4(p,1.);
        eye.xy += along * uv.x * (.00125 + .0045 * length(v.xy)) + vec2(-along.y,along.x) * uv.y * .0011;
        q = uv;
        heat = (1. - smoothstep(.105,.238,t)) * (1. - smoothstep(edge - .009, edge, length(p.xy)))
          * smoothstep(.0001,.002,p.z - origin.z);
        gl_Position = projectionMatrix * eye;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 q; varying float heat;
      void main() {
        float l = q.x - .30;
        float core = exp(-6.*l*l - 31.*q.y*q.y);
        float halo = exp(-2.4*dot(q,q)) * (1. - smoothstep(.62,1.,abs(q.x)));
        gl_FragColor = vec4(heat * (vec3(28.,12.,3.3)*core + vec3(3.9,.54,.16)*halo), 1.);
      }`,
  });
  material.forceSinglePass = true;
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false; mesh.renderOrder = 32;
  return mesh;
}

/** Fine concentric crest on top of the displacement computed by the wave grid. */
export const crest = /* glsl */ `
uniform vec2 finale;
vec2 recoil(vec2 p) {
  float t = finale.x;
  if (t < 0. || t > .94) return vec2(0.);
  vec2 d = p - source.xy;
  float r = max(length(d), .00001);
  float q = r - .002 - .158*t;
  float wave = exp(-abs(q)*420.) - .44*exp(-abs(q + .005)*490.);
  return .24 * wave * d/r * (1. - smoothstep(.21,.94,t));
}
`;
