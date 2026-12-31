import * as T from 'three';

/* The sky of 27 January 1837 over the Black River a quarter of an hour after sunset: the sun 1.6° under the horizon at azimuth 243°, the
   moon 24.5° up at azimuth 210° with 14 % of it lit (ephem, 60.00° N 30.30° E). The page looks to azimuth 228° along −z. The light in
   the snow and on the people was reckoned in Blender from the same sky (tools/duel/sky.py): change both. */
const VIEW = 228, rad = Math.PI / 180;
export const SUN = (243 - VIEW) * rad, MOON = (210 - VIEW) * rad, MOON_UP = 24.5 * rad;
export const moonAt = new T.Vector3(Math.sin(MOON) * Math.cos(MOON_UP), Math.sin(MOON_UP), -Math.cos(MOON) * Math.cos(MOON_UP));

export const SKY = /* glsl */ `
  vec3 dusk(vec3 d) {
    float h = degrees(asin(clamp(d.y, -1., 1.))), e = max(h, 0.);
    float az = atan(d.x, -d.z) - ${SUN.toFixed(5)};
    az = mod(az + 3.14159265, 6.2831853) - 3.14159265;
    float near = cos(az) * .5 + .5;
    vec3 top = mix(vec3(.200, .285, .470), vec3(.060, .115, .270), smoothstep(8., 62., e));
    vec3 low = mix(vec3(.235, .235, .345), vec3(.44, .47, .53), pow(near, 2.2));
    vec3 s = mix(low, top, smoothstep(0., 30., e));
    s = mix(s, vec3(.92, .70, .44), exp(-(az / 1.05) * (az / 1.05)) * exp(-pow((e - 5.5) / 4.6, 2.)) * .82);
    s = mix(s, vec3(1.30, .40, .135), exp(-(az / .92) * (az / .92)) * exp(-pow(max(e - .9, 0.) / 2.3, 2.)) * .95);
    s = mix(s, vec3(.60, .135, .085), exp(-(az / 1.25) * (az / 1.25)) * exp(-pow(e / 1.05, 2.)) * .62);
    return s;
  }
  /* what lies between the eye and the thing: blue air with a little of the glow in it */
  vec3 aired(vec3 c, vec3 to, float far) {
    vec3 d = normalize(vec3(to.x, max(to.y, 0.) + .035 * length(to.xz), to.z));
    float k = 1. - exp(-pow(far / 330., 1.15));
    return mix(c, mix(dusk(d) * .72, vec3(.21, .25, .36), .45), k);
  }`;

/** what the whole sky and the snow under it give to a white face turned to n (spherical harmonics of the sky above, reckoned from sky.py) */
export const BATHED = /* glsl */ `
  vec3 bathed(vec3 n) {
    return vec3(.1899, .2157, .3258) + n.y * vec3(-.0249, -.0109, .0219) + n.z * vec3(-.0396, -.0199, -.0038) + n.x * vec3(.0109, .0057, .0017)
      + n.x * n.y * vec3(.0016, .0015, .0011) + n.y * n.z * vec3(-.0058, -.0052, -.0028) + (3. * n.z * n.z - 1.) * vec3(.0116, .0069, .0034)
      + n.x * n.z * vec3(-.0067, -.0026, 0.) + (n.x * n.x - n.y * n.y) * vec3(.0240, .0169, .0114);
  }`;

export function heaven(time: T.IUniform<number>): T.Mesh {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, depthTest: false, uniforms: { time, moon: { value: moonAt }, sunWay: { value: new T.Vector3(Math.sin(SUN), Math.sin(-1.6 * rad), -Math.cos(SUN)) } },
    vertexShader: 'varying vec3 d; void main() { d = position; vec4 p = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.); gl_Position = p.xyww; }',
    fragmentShader: /* glsl */ `
      varying vec3 d; uniform float time; uniform vec3 moon, sunWay;
      ${SKY}
      float hash(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
      float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f);
        return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + 1.), f.x), f.y); }
      void main() {
        vec3 v = normalize(d), c = dusk(v);
        /* clear, as the day is remembered; only thin torn bands of high cloud far down, their edges lit from under the horizon */
        float h = degrees(asin(v.y)), az = degrees(atan(v.x, -v.z));
        float n = noise(vec2(az * .055 + 3., h * .85 - az * .012)) * .6 + noise(vec2(az * .17, h * 2.3 - az * .05 + 7.)) * .3 + noise(vec2(az * .5, h * 5.)) * .1;
        float band = smoothstep(.55, .80, n) * smoothstep(1.2, 3.2, h) * smoothstep(14., 6., h);
        c = mix(c, c * vec3(.62, .52, .60) + vec3(.10, .035, .03) * smoothstep(7., 2., h), band * .62);
        /* the young moon: the lit edge towards the sun, the rest faintly by the earth's own light */
        vec3 side = normalize(cross(moon, vec3(0., 1., 0.))), up = cross(side, moon);
        vec2 q = vec2(dot(v, side), dot(v, up)) / .0062;                 /* a shade wider than the true quarter of a degree, as the eye takes it */
        float r = length(q), on = smoothstep(1.03, .97, r) * step(0., dot(v, moon));
        if (on > 0.) {
          vec3 b = vec3(q, sqrt(max(0., 1. - r * r)));
          vec2 s2 = normalize(vec2(dot(sunWay, side), dot(sunWay, up)));
          vec3 lamp = normalize(vec3(s2 * .694, -.72));                      /* 14 % lit: the sun stands behind it */
          float lit = smoothstep(-.02, .10, dot(b, lamp));
          float seas = .86 + .14 * noise(q * 3.2 + 4.);
          c += on * (vec3(2.7, 2.45, 2.0) * lit * seas + vec3(.030, .036, .048) * seas);
        }
        c += vec3(.10, .095, .085) * exp(-r * .42) * step(0., dot(v, moon));
        gl_FragColor = vec4(c, 1.);
      }`,
  });
  const o = new T.Mesh(new T.IcosahedronGeometry(1, 5), m);
  o.frustumCulled = false; o.renderOrder = -50;
  return o;
}
