import * as T from 'three';
import { feltTexture } from './artFelt';
import { strokes } from './signs';

/* nap.ts — green cloth seen by one as tall as a card: its nap stands like short grass, brushed this way and that, pressed down under what
   has fallen on it, white where the chalk went. The fibres follow the eye over a lattice of the cloth's own, so a fibre stays where it grew. */
export const AREA = { x0: -1.7, z0: -7.3, wide: 4.4, deep: 8.8 };
export interface Dent { x: number; z: number; r: number; /** 0..1 */ deep: number }
export interface Mark { text: string; x: number; z: number; high: number; turn: number; /** a stroke from one x to another in place of a text */ line?: [number, number]; /** how many strokes, one over another */ times?: number }

const NOISE = `
float h2(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
uniform sampler2D felt;
float f2(vec2 p) { return texture2D(felt, p * .125).r; }
float streak(float a) { return exp(-a * a); }
vec3 unit3(vec3 v) { return v * inversesqrt(max(dot(v,v), .000001)); }
`;
const CLOTH = `
uniform sampler2D chalk; uniform float wrote[22]; uniform vec4 shock; uniform float grow, dusk; uniform vec4 dents[20]; uniform float breath; uniform vec4 pond;
${NOISE}
/* where chalk lies; the second number of the map says when the hand came there, the third whose sign it is */
float chalkAt(vec2 p, out vec3 powder) {
  powder = vec3(.89, .85, .78);
  vec2 q = (p - vec2(${AREA.x0.toFixed(2)}, ${AREA.z0.toFixed(2)})) / vec2(${AREA.wide.toFixed(2)}, ${AREA.deep.toFixed(2)}); if (q.x < 0. || q.y < 0. || q.x > 1. || q.y > 1.) return 0.;
  vec4 c = texture2D(chalk, vec2(q.x, 1. - q.y)); if (c.a < .02 || c.r < .02) return 0.; c.gb /= max(c.r,.02);
  int id = int(clamp(c.b * 255. / 12. + .5,0.,21.));
  // First three connections use chalk the colour of the chlorine marks.
  // Last four use the hydrogen blue, with the written weights kept neutral.
  if(id >= 14) powder = id < 17 ? vec3(1., .46, .083) : vec3(.11, .82, 1.45);
  return c.a * smoothstep(c.g - .02, c.g, wrote[id]);
}
/* how far it is pressed, and away from where */
vec3 pressed(vec2 p) { vec3 o = vec3(0.); for (int i = 0; i < 20; i++) { vec4 d = dents[i]; if (d.w <= 0. || d.z <= .00001) continue; vec2 v = p - d.xy; float r2 = dot(v,v); if (r2 > 1.83*d.z*d.z) continue; float r = sqrt(max(0.,r2)), k = d.w * (1. - smoothstep(d.z * .72, d.z * 1.35, r)); if (k > o.z) o = vec3(v / max(r, .001), k); } return o; }
vec3 dye(vec2 p) { float a = f2(p * 1.3), b = f2(p * 7. + 4.); vec3 c = mix(vec3(.018, .062, .036), vec3(.040, .112, .062), a); c = mix(c, vec3(.060, .098, .044), smoothstep(.5, .8, b) * .5); return c * (.82 + .36 * b); }
`;

export function nap(plain: boolean) {
  const group = new T.Group();
  // One path drives the powder and the stick in the fingers. A raised sample is
  // never drawn: it stands for the short lift on the way to the next stroke.
  type Dot = [number, number, number];
  const tracks: Dot[][] = [];
  const c = document.createElement('canvas'); c.width = 1700; c.height = 3400;
  const map = new T.CanvasTexture(c); map.minFilter = T.LinearFilter; map.generateMipmaps = false; map.colorSpace = T.NoColorSpace; map.premultiplyAlpha = false;
  const felt = feltTexture();
  const uniforms = { felt: { value: felt }, chalk: { value: map }, wrote: { value: new Array<number>(22).fill(0) }, shock: { value: new T.Vector4(0, 0, 9, 0) }, grow: { value: 1 }, dusk: { value: 1 }, dents: { value: Array.from({ length: 20 }, () => new T.Vector4()) }, breath: { value: 0 }, pond: { value: new T.Vector4(0, 0, .3, 0) }, eye: { value: new T.Vector3() }, /** which way it looks along the cloth: fibres are kept there and not behind the back */ ahead: { value: new T.Vector2(0, -1) }, lamp: { value: new T.Vector3() }, glow: { value: new T.Color() } };

  const floor = new T.MeshLambertMaterial();
  floor.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <project_vertex>', '#include <project_vertex>\nvW = (modelMatrix * vec4(transformed, 1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; uniform vec3 lamp, glow;\n${CLOTH}`)
      .replace('#include <color_fragment>', `vec4 grain = texture2D(felt, vW.xz * 1.25); vec4 wool = texture2D(felt, vW.xz * vec2(.72,.53)); { vec3 p = pressed(vW.xz); float far = smoothstep(1.5, 6., distance(cameraPosition, vW)); vec3 powder; float k = chalkAt(vW.xz, powder);
        vec3 dyed = dye(vW.xz); diffuseColor.rgb = dyed * mix(.74, 1.05, far) * (.31 + .71 * grain.g + .68 * wool.g) * mix(1., .34, p.z); diffuseColor.rgb = mix(diffuseColor.rgb, powder, min(1., k * 2.05) * .97);
        float R = max(.0001,pond.z); float wet = 1. - smoothstep(R * .98, R * 1.10, distance(vW.xz, pond.xy)); diffuseColor.rgb = mix(diffuseColor.rgb, dyed * vec3(.60, 1.15, 1.68) * (.62 + .5 * grain.g), wet); }`)
      /* the lens gathers the lamp into a bright bow on the side away from it */
      .replace('#include <opaque_fragment>', `{ vec2 v = (vW.xz - pond.xy) / max(.0001,pond.z), l = pond.xy - lamp.xz; l /= max(.0001,length(l)); float r = length(v), c = dot(v / max(r, .01), l); vec3 L = lamp - vW;
        /* At distance the same backlit tips are gathered in the comb texture. */
        vec3 eyeRay = unit3(vW - cameraPosition);
        float through = max(0., dot(unit3(L), eyeRay));
        float comb = max(.15, (wool.g + grain.g - .54) * 1.82 + 1.2 * (wool.r - .5));
        vec3 fleece = vec3(.96,.69,.58) * min(diffuseColor.rgb,vec3(.04,.1,.05));
        outgoingLight += fleece * (.12 + (.44 + through * through * through * 1.22) * glow / max(dot(L,L),.001) * comb * smoothstep(1.06,1.37,r));
        outgoingLight += glow / max(dot(L, L), .0001) * vec3(.020, .036, .048) * (streak((r - .80 + .06 * grain.r) * 12.) * smoothstep(.2, 1., c) * 1.6 + .5 * streak((r - .5) * 4.) * smoothstep(-.1, 1., c)); }\n#include <opaque_fragment>`)
      .replace('#include <normal_fragment_maps>', `{ vec2 slope = (grain.ba - .5) * 1.4 + (wool.ba - .5) * 1.3;
        vec3 nw = normalize(vec3(slope.x, 1., slope.y)); normal = (viewMatrix * vec4(nw, 0.)).xyz; }`);
  };
  const ground = new T.Mesh(new T.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), floor); ground.receiveShadow = true; group.add(ground);

  /* A bent ribbon at arm’s length, a single tapered strip beyond. */
  const lattice = (step: number, half: number, high: number, wide: number, inner: number, seed: number): void => {
    const g = new T.InstancedBufferGeometry(), v: number[] = [], ix: number[] = [], N = inner ? 1 : 2;
    for (let i = 0; i < N; i++) {
      const t = i / N;
      v.push(-1, t, 0, 1, t, 0);
      if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2 - 1, i * 2 + 1, i * 2);
    }
    v.push(0, 1, 0);
    ix.push(N * 2 - 2, N * 2 - 1, N * 2);
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(v), 3)); g.setAttribute('normal', new T.BufferAttribute(new Float32Array(v.length).map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); g.setIndex(ix);
    const far = half; half = Math.ceil(half * .64); const cells: number[] = []; for (let j = -half; j < half; j++) for (let i = -half; i < half; i++) if (i * i + j * j < half * half) cells.push(i, j);
    g.setAttribute('cell', new T.InstancedBufferAttribute(new Float32Array(cells), 2)); g.instanceCount = cells.length / 2;
    const m = new T.MeshLambertMaterial({ side: T.DoubleSide });
    const own = { every: { value: step }, size: { value: new T.Vector4(high, wide, inner, step * far) }, seed: { value: seed } };
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, uniforms, own);
      s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec2 cell; uniform float every, seed; uniform vec4 size; uniform vec3 eye; uniform vec2 ahead; varying vec3 vTone; varying float vUp, vLife; varying vec3 vAt;\n${CLOTH}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 1., 0.);')
        .replace('#include <begin_vertex>', `
          vec2 id = floor((eye.xz + ahead * size.w * .55) / every) + cell; vec2 root = (id + vec2(h2(id + seed), h2(id + seed + 17.3)) * 1.4 - .2) * every;
          float a = h2(id + seed + 5.1), b = h2(id + seed + 9.7), d = distance(root, eye.xz), t = position.y;
          /* brushed: the nap lies in patches, and breath runs over it */
          float lay = f2(root * 1.1 + 3.) * 5. + 1.2 * f2(root * 6.); vec2 way = vec2(cos(lay), sin(lay)); float th = a * 6.283; way = normalize(way * 1.1 + vec2(cos(th), sin(th)) * .9);
          vec3 pr = pressed(root); vec3 powder; float k = chalkAt(root, powder); float gust = breath * (.5 + .5 * sin(root.x * 1.7 - root.y * 2.3 + f2(root * 2.) * 3.));
          float H = size.x * grow * (.45 + .85 * b) * (.7 + .6 * f2(root * 3.1)) * (1. - .86 * pr.z) * (1. - smoothstep(size.w * .45, size.w, d + .38 * (f2(root * 5.) - .5))) * smoothstep(size.z * .8, max(.0001,size.z), d + .0001);
          float wet = 1. - smoothstep(pond.z * 1.12, max(.0001,pond.z * 1.24), distance(root, pond.xy)); H *= 1. - .94 * wet; H *= 1. - .96 * min(1., k * 2.3);
          float lean = .35 + .9 * a * b + 1.2 * k + .35 * gust; vec2 bend = way * lean + pr.xy * pr.z * 1.6; { vec2 q = root - shock.xy; float r = length(q), w = (r - .15 - shock.z * 3.4) * 3.2; bend += q / max(r, .01) * shock.w * exp(-w * w) * exp(-shock.z * 1.9) * 2.6; }
          vec3 transformed = vec3(root.x, 0., root.y); transformed.xz += bend * H * t * t; transformed.y += H * (t - .22 * lean * t * t);
          vec3 view = unit3(vec3(eye.x - root.x, 0., eye.z - root.y)); vec3 side = vec3(view.z, 0., -view.x);
          transformed += side * position.x * size.y * (1. - t * .85) * (.7 + .6 * b);
          if (H < .002) transformed = vec3(0., -9., 0.);
          vTone = dye(root) * (.75 + .7 * a) * mix(vec3(1.), vec3(1.25, 1.12, .72), step(.93, b)); vTone = mix(vTone, powder * .84, clamp(k * 1.9, 0., 1.) * (.72 + .28 * a)); vTone *= 1. - .5 * pr.z; vUp = t; vLife = smoothstep(0., .75, H / max(size.x,.001)); vAt = transformed;
          transformedNormal = normalize((viewMatrix * vec4(normalize(vec3(bend.x * .5, 1., bend.y * .5) + side * position.x * .35), 0.)).xyz); vNormal = transformedNormal;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTone; varying float vUp, vLife; varying vec3 vAt; uniform vec3 lamp, glow; vec3 unit3(vec3 v) { return v * inversesqrt(max(dot(v,v), .000001)); }')
        .replace('#include <color_fragment>', 'diffuseColor.rgb = vTone * mix(1.0, mix(.62, 1.2, vUp), vLife);')
        .replace('#include <normal_fragment_begin>', 'vec3 normal = unit3(vNormal); vec3 nonPerturbedNormal = normal;')
        /* light comes through a hair that stands between the eye and the lamp */
        .replace('#include <opaque_fragment>', `{ vec3 L = lamp - vAt, V = unit3(vAt - cameraPosition); float d2 = max(dot(L,L), .0001); float through = pow(max(0., dot(L * inversesqrt(d2), V)), 3.);
          #if NUM_SPOT_LIGHT_SHADOWS > 0
          float sh = getShadow(spotShadowMap[0], spotLightShadows[0].shadowMapSize, spotLightShadows[0].shadowIntensity, spotLightShadows[0].shadowBias, spotLightShadows[0].shadowRadius, vSpotLightCoord[0]);
          #else
          float sh = 1.;
          #endif
          outgoingLight += vTone * glow * (.53 + 1.41 * through) * (.24 + .87 * vUp) * (.22 + .78 * sh) / d2; }\n#include <opaque_fragment>`);
    };
    const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.receiveShadow = true; group.add(mesh);
  };
  lattice(.0155, plain ? 60 : 72, .048, .0030, 0, 0);
  lattice(.0305, plain ? 87 : 108, .051, .0044, .52, 41);

  return {
    group, uniforms,
    chalkTip(n: number, fraction: number, tip: T.Vector3): boolean {
      const path = tracks[n];
      if (!path?.length) return false;
      const t = T.MathUtils.clamp(fraction * (path.length - 1) * 255 / 250, 0, path.length - 1);
      const a = Math.floor(t), b = Math.ceil(t), f = t - a;
      const [x,y,z] = path[a], [X,Y,Z] = path[b];
      tip.set(x + (X - x) * f, y + (Y - y) * f, z + (Z - z) * f);
      return true;
    },
    /** the signs drawn on the cloth, unseen until `wrote[i]` grows */
    signs(all: readonly Mark[]): void {
      const g = c.getContext('2d')!, S = c.width / AREA.wide; g.clearRect(0, 0, c.width, c.height); g.lineCap = 'round';
      tracks.length = 0;
      all.forEach((mark, n) => {
        const dots: Dot[] = tracks[n] = [];
        const dot = ([x,z]: [number, number], lift=0): Dot => [x / S + AREA.x0, .013 + lift, z / S + AREA.z0];
        // Keep the lettering clear of graphite flakes on the near side.
        const m = mark.text.startsWith('C =') ? { ...mark, z: mark.z + .10 } : mark;
        const { lines, wide } = m.line ? { lines: Array.from({ length: m.times ?? 1 }, (_, k) => Array.from({ length: 40 }, (_, i): [number, number] => [m.line![0] / m.high + (m.line![1] - m.line![0]) / m.high * (i / 39 + .012 * Math.sin(k * 5 + n)), -.35 + (k - ((m.times ?? 1) - 1) / 2) * .52 + .05 * Math.sin(i * .31 + n + k * 2) + .02 * Math.sin(i * 1.1 + k)])), wide: 0 } : strokes(m.text, n + 3), lift = m.line ? 6 : 2, total = lines.reduce((s, l) => s + l.length - 1, 0) + lift * (lines.length - 1); let k = 0; let r = n * 77 + 5; const rnd = (): number => (r = r * 16807 % 2147483647) / 2147483647;
        const P = (p: [number, number]): [number, number] => { const x = (p[0] - wide / 2) * m.high, y = (p[1] * (m.line ? 1 : 1.45) + .35) * m.high, q = Math.cos(m.turn), w = Math.sin(m.turn); return [(m.x + x * q - y * w - AREA.x0) * S, (m.z + x * w + y * q - AREA.z0) * S]; };
        // Return along the next chalk line instead of jumping back through both specimens.
        for (const [j,l] of lines.entries()) {
          if (m.line && j % 2) l.reverse();
          if (!l.length) continue;
          const head = P(l[0]);
          if (dots.length) {
            const before = dots[dots.length-1], after = dot(head);
            for (let h = 1; h < lift; h++) {
              const u = h / lift;
              dots.push([before[0] + (after[0]-before[0]) * u, .013 + .036 * Math.sin(Math.PI*u), before[2] + (after[2]-before[2]) * u]);
            }
            k += lift;
          }
          dots.push(dot(head));
          for (let i = 1; i < l.length; i++) {
            const a = P(l[i - 1]!), b = P(l[i]!), when = Math.round(++k / total * 250), id = n * 12;
            dots.push(dot(b));
            /* chalk skips over the threads: a stroke is a bundle of broken ones */
            for (let q = 0; q < 7; q++) { if (rnd() < .12) continue; const o = (rnd() - .5) * m.high * .10 * S, e = (rnd() - .5) * m.high * .10 * S; g.strokeStyle = `rgba(255,${when},${id},${(.35 + .6 * rnd()).toFixed(2)})`; g.lineWidth = m.high * S * (.018 + .030 * rnd()); g.beginPath(); g.moveTo(a[0] + o, a[1] + e); g.lineTo(b[0] + o, b[1] + e); g.stroke(); }
          }
        }
      });
      map.needsUpdate = true;
    },
    dent(i: number, d: Dent): void { uniforms.dents.value[i]!.set(d.x, d.z, d.r, d.deep); },
    dispose(): void { map.dispose(); felt.dispose(); group.traverse((o) => { const m = o as T.Mesh; m.geometry?.dispose(); (m.material as T.Material | undefined)?.dispose?.(); }); },
  };
}
