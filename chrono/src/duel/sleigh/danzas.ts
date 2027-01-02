import * as T from 'three';
import { rot, type Q, type V } from '../../field3d/living/q';
import { SHADED } from '../street/light';
import { SKYLIT, SUNLIGHT } from '../street/matter';
import binUrl from './danzas.bin?url&no-inline';
import table from './danzas.json';
import skinUrl from './danzas-skin.webp?url&no-inline';

/* Konstantin Danzas, lieutenant-colonel of engineers, 36: what is seen of him from the sleigh, never nearer than five metres. Cut, let fall and
   measured in tools/duel/danzas/{head,cloth,man}.py for the stance he stops in; how he goes and stands is people.ts. His face is after the pencil
   portrait of 1836 (the All-Russian Pushkin Museum), which is not shown. The moustache: allowed to engineer officers on 8 June 1832. The low cap is the
   engineers': dark green, the band black, red piping, no cockade before 1844. The grey coat, its cape, the fur collar and the white kerchief on his
   left arm are a reconstruction. */
type Stuff = 'skin' | 'eye' | 'band' | 'crown' | 'piping' | 'peak' | 'hair' | 'moustache' | 'stock' | 'coat' | 'cape' | 'beaver' | 'linen' | 'glove' | 'boot' | 'button' | 'trousers';
interface Part { stuff: Stuff; n: number; count: number; min: number[]; size: number[]; position: number; normal: number; sky: number; uv: number; bone: number; weight: number; index: number; /** how many of the points' numbers after the whole ones draw him far off */ far: number }
const KIND: Record<Stuff, number> = { skin: 1, eye: 2, band: 3, crown: 4, piping: 5, peak: 6, hair: 7, moustache: 8, stock: 9, coat: 10, cape: 11, beaver: 12, linen: 13, glove: 14, boot: 15, button: 16, trousers: 17 };
/** colour at the root and at the tip, how long, how much curl, how wide a tuft, metres */
const FURS: Partial<Record<Stuff, { root: number; tip: number; long: number; curl: number; tuft: number; lie: number; shells: number }>> = {
  hair: { root: 0x2c1c11, tip: 0x7a5a3c, long: .009, curl: .15, tuft: .0026, lie: 1, shells: 7 }, moustache: { root: 0x3c2817, tip: 0x94714c, long: .0070, curl: .1, tuft: .0019, lie: 1, shells: 7 },
  beaver: { root: 0x15100c, tip: 0x54453a, long: .019, curl: .25, tuft: .0040, lie: .6, shells: 9 },
};
interface Bones { readonly J: V[]; readonly W: Q[]; readonly X: V[]; readonly i: Record<string, number> }

export interface Friend { readonly meshes: T.Mesh[]; /** he is put together anew by the bones of him who walks */ tick(rig: Bones, place: T.Matrix4, seen: boolean, /** metres from the eye */ off: number): void; /** for the picture of shadows fewer triangles do, but for the cap and the cape, whose edges are seen */ plain(on: boolean): void; dispose(): void }
export async function friend(uniforms: Record<string, T.IUniform>): Promise<Friend> {
  const [packed, tone] = await Promise.all([fetch(binUrl).then((r) => r.arrayBuffer()), new T.TextureLoader().loadAsync(skinUrl)]); tone.colorSpace = T.SRGBColorSpace; tone.anisotropy = 4;
  const b = new Uint8Array(packed), raw = b[0] === 0x1f && b[1] === 0x8b ? await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : packed;
  const N = table.bones.length, bones = { value: Array.from({ length: N * 3 }, () => new T.Vector4()) }, stance = table.stance.map((s) => new T.Matrix4().set(s[0]!, s[1]!, s[2]!, s[3]!, s[4]!, s[5]!, s[6]!, s[7]!, s[8]!, s[9]!, s[10]!, s[11]!, 0, 0, 0, 1));
  const HUNG = /* glsl */ `attribute vec4 facing, bone, weight; uniform vec4 bones[${N * 3}];
    /* the cloth does not go through what is under it: his legs push the skirts, his arms the cape. Four limbs of two bones, each a rounded rod */
    uniform vec4 limbs[12]; uniform float push;
    void clear(inout vec3 p, int i) { vec3 a = limbs[i].xyz, d = limbs[i + 1].xyz - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.), r = mix(limbs[i].w, limbs[i + 1].w, t); vec3 o = p - a - d * t; float l = length(o); p += o / max(l, 1e-4) * max(0., r - l); }
    void thin(inout vec3 p, int i) { vec3 a = limbs[i].xyz, b = limbs[i + 1].xyz, d = b - a; p -= (p - a - d * clamp(dot(p - a, d) / dot(d, d), 0., 1.)) * .30; }
    void hang(inout vec3 p, inout vec3 n) { vec4 a = vec4(0.), b = vec4(0.), c = vec4(0.); for (int k = 0; k < 4; k++) { int i = int(bone[k] + .5) * 3; a += bones[i] * weight[k]; b += bones[i + 1] * weight[k]; c += bones[i + 2] * weight[k]; } vec4 q = vec4(p, 1.); p = vec3(dot(a, q), dot(b, q), dot(c, q)); n = normalize(vec3(dot(a.xyz, n), dot(b.xyz, n), dot(c.xyz, n))); if (push > 2.5) { thin(p, dot(p - limbs[0].xyz, limbs[0].xyz - limbs[3].xyz) + .5 * dot(limbs[0].xyz - limbs[3].xyz, limbs[0].xyz - limbs[3].xyz) > 0. ? 0 : 3); } else if (push > .5) { int o = push > 1.5 ? 6 : 0; for (int k = 0; k < 2; k++) { clear(p, o); clear(p, o + 3); clear(p, o + 1); clear(p, o + 4); } } }`;
  const limbs = { value: Array.from({ length: 12 }, () => new T.Vector4()) }, LIMBS: [string, number][] = [['thighL', .108], ['shinL', .092], ['footL', .086], ['thighR', .108], ['shinR', .092], ['footR', .086], ['armL', .070], ['foreL', .082], ['handL', .060], ['armR', .070], ['foreR', .078], ['handR', .066]];
  const FRAG = /* glsl */ `
    uniform float time; uniform vec3 beam; uniform sampler2D noise; varying vec3 P, N, R, M; varying vec2 U, W;
    ${SKYLIT} ${SHADED}
    vec4 tri(vec3 p, vec3 w) { return texture2D(noise, p.zy) * w.x + texture2D(noise, p.xz) * w.y + texture2D(noise, p.xy) * w.z; }
    vec3 dome(vec3 n) { float up = n.y * .5 + .5; return mix(vec3(.42, .47, .58) * .62, heaven(normalize(vec3(n.x, abs(n.y) + .35, n.z)), 6.5), smoothstep(.12, .85, up)); }
    vec3 rough1(vec3 n, float h, float k) { vec3 x = dFdx(P), y = dFdy(P); vec3 a = cross(y, n), b = cross(n, x); float d = dot(x, a); vec3 q = k * sign(d) * (dFdx(h) * a + dFdy(h) * b) / max(abs(d), 1e-9); return normalize(n - q * min(1., .55 / max(length(q), 1e-4))); }`;
  const VARY = 'varying vec3 P, N, R, M; varying vec2 U, W; attribute vec4 sky4;';
  const cloth = (stuff: Stuff): T.ShaderMaterial => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...uniforms, beam: { value: SUNLIGHT }, bones, limbs, push: { value: stuff === 'coat' ? 1 : stuff === 'cape' ? 2 : stuff === 'trousers' ? 3 : 0 }, tone: { value: tone }, kind: { value: KIND[stuff] }, under: { value: new T.Color(FURS[stuff]?.root ?? 0) } },
    vertexShader: `${HUNG} ${VARY} void main() { R = position; U = uv; W = sky4.xy; vec3 p = position, n = facing.xyz; M = n; hang(p, n); P = p; N = n; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`,
    fragmentShader: /* glsl */ `${FRAG} uniform float kind; uniform sampler2D tone; uniform vec3 under;
    void main() {
      vec3 n = normalize(N), v = normalize(cameraPosition - P), m = normalize(M); if (!gl_FrontFacing) { n = -n; m = -m; } vec3 flat0 = n;
      vec3 w = pow(abs(m), vec3(4.)); w /= w.x + w.y + w.z; vec4 g = tri(R * 2.1, w), h = tri(R * 9., w), f = tri(R * 37., w);
      vec3 c = vec3(.02), fuzz = vec3(.04); float rough = .9, f0 = .02, snowy = 0., soft = 0., wool = 0.; float k = kind;
      if (k < 1.5) { c = texture2D(tone, U).rgb; fuzz = vec3(.05, .03, .025); rough = .46; f0 = .028; soft = 1.; }
      else if (k < 2.5) { float r = length(U); vec3 iris = mix(vec3(.10, .13, .13), vec3(.19, .22, .21), smoothstep(.2, .5, r)); c = mix(iris, vec3(.36, .33, .31), smoothstep(.55, .62, r)); c *= mix(.25, 1., smoothstep(.50, .44, r) + smoothstep(.56, .66, r)); c = mix(vec3(.004), c, smoothstep(.19, .25, r)); c *= smoothstep(.75, -.25, U.y) * .8 + .2; rough = .12; f0 = .03; fuzz = vec3(0.); }
      else if (k < 3.5) { c = vec3(.0085, .0082, .0090); fuzz = vec3(.036, .036, .042); wool = .6; }
      else if (k < 4.5) { c = vec3(.0125, .0270, .0190); fuzz = vec3(.040, .062, .050); wool = .8; snowy = .55; }
      else if (k < 5.5) { c = vec3(.23, .018, .014); fuzz = vec3(.06, .02, .02); }
      else if (k < 6.5) { c = vec3(.0070, .0068, .0072); fuzz = vec3(.01); rough = .30; f0 = .045; }
      else if (k < 8.5) { c = under * .6; fuzz = vec3(0.); }
      else if (k < 9.5) { c = vec3(.008, .008, .009); fuzz = vec3(.02); rough = .6; }
      else if (k < 11.5) { c = vec3(.128, .112, .094); fuzz = vec3(.165, .150, .135); wool = 1.; snowy = k > 10.5 ? .72 : .40; }
      else if (k < 12.5) { c = under * .5; fuzz = vec3(0.); }
      else if (k < 13.5) { c = vec3(.56, .53, .47); fuzz = vec3(.10); c *= .90 + .16 * g.g; c *= 1. - .07 * smoothstep(.55, .8, h.r); }
      else if (k < 14.5) { c = vec3(.074, .047, .030); fuzz = vec3(.02); rough = .55; f0 = .035; c *= .75 + .5 * h.g; }
      else if (k < 15.5) { c = vec3(.026, .024, .0225); fuzz = vec3(.016); rough = .38; f0 = .05; }
      else if (k > 16.5) { c = vec3(.026, .030, .029); fuzz = vec3(.05, .056, .058); wool = .8; }
      else { c = vec3(.50, .49, .47); fuzz = vec3(0.); rough = .30; f0 = .6; }
      if (wool > .0) {                                                                                     /* fulled cloth: a short nap, darker where it is damp, rubbed grey on what stands out */
        c *= .84 + .30 * g.g + .20 * (h.r - .5) + .34 * (f.a - .5); float worn = smoothstep(.50, .72, g.r * .55 + h.g * .45) * smoothstep(.55, .95, W.x); c = mix(c, c * 1.30 + fuzz * .05, worn * .4 * wool);
        n = rough1(n, h.g * .0024 + h.b * .0016 + f.g * .0005, 1.); }
      if (k > 9.5 && k < 10.5) { float wet = smoothstep(.60, .36, R.y + .10 * (g.r - .5)); c *= 1. - .34 * wet; c = mix(c, c * vec3(1.02, 1., .96), .5);
        if (U.x < 5.) { float d = U.x, e = smoothstep(.010, .0, abs(d + .003)) * smoothstep(1.50, 1.44, R.y); c *= 1. - .62 * e; c *= 1. + .16 * smoothstep(.0, .004, d) * smoothstep(.016, .004, d); float st = smoothstep(.0018, .0006, abs(d - .012)) * step(.4, fract(R.y * 120.)); c *= 1. - .30 * st; float be = smoothstep(.0285, .024, abs(R.y - 1.055)) * step(.52, abs(d)); c *= 1. + .10 * be - .5 * smoothstep(.004, .0, abs(abs(R.y - 1.055) - .026)) * step(.52, abs(d)); } }
      if (k > 10.5 && k < 11.5) { float e = min(U.y * 2.6, 21. - U.x < 0. ? 1. : (21. - U.x) * .6), st = smoothstep(.0016, .0006, abs(e - .012)); c *= 1. - .30 * st; c *= 1. + .25 * smoothstep(.006, .0, e); }
      /* snow: hoar on the shoulders and the crown, trodden snow on the boots and the hem */
      float up = flat0.y + (h.r - .5) * .6 + (g.r - .5) * .7 + (f.r - .5) * .35, lies = smoothstep(.84, 1.04, up * (.5 + .5 * W.x) + (snowy - 1.) * .30) * step(.01, snowy), dusty = smoothstep(.60, .80, f.g + .35 * (flat0.y - .62) + .25 * (g.b - .5)) * smoothstep(.30, .80, flat0.y) * .55 * snowy;
      if (k > 9.5 && k < 10.5) lies = max(lies, smoothstep(.40, .28, R.y + .10 * (h.r - .5) + .06 * (f.g - .5)) * smoothstep(.46, .62, f.r * .6 + h.g * .4) * .8);
      if (k > 14.5 && k < 15.5) lies = max(lies, max(smoothstep(.055, .018, R.y + .06 * (h.g - .5) + .03 * (f.r - .5)), smoothstep(.30, .05, R.y) * smoothstep(.55, .66, f.g * .5 + h.r * .5) * .8));
      if (!gl_FrontFacing) { lies = 0.; dusty = 0.; }
      float s = sunlit(P, flat0) * smoothstep(-.10, .12, dot(flat0, sun)), nl = dot(n, sun), nv = max(dot(n, v), 0.), ao = k > 16.5 ? max(W.x, .34) : k > 13.5 && k < 15.5 ? max(W.x, .30) : W.x;
      vec3 sky1 = dome(n) * mix(ao, ao * ao, .55) * 1.12, day = max(nl, 0.) * s * beam;
      if (soft > .5) { float wrap = max((nl + .28) / 1.28, 0.); day = beam * s * mix(vec3(max(nl, 0.)), vec3(wrap, wrap * .55 + .45 * max(nl, 0.), wrap * .35 + .65 * max(nl, 0.)), .7); sky1 *= vec3(1.06, 1., .97); }
      vec3 col = c * (sky1 + day); float rim = pow(1. - nv, 2.6);
      col += fuzz * rim * (sky1 * .55 + beam * s * (.10 + .30 * max(nl + .35, 0.)));
      vec3 hv = normalize(v + sun); float q = max(dot(n, hv), 0.), a2 = rough * rough * rough * rough, d = q * q * (a2 - 1.) + 1.; col += (f0 + (1. - f0) * pow(1. - max(dot(v, hv), 0.), 5.)) * a2 / (3.1416 * d * d) * beam * max(nl, 0.) * s * .7;
      if (rough < .6) col += heaven(normalize(reflect(-v, n) * vec3(1., 1., 1.) + vec3(0., .05, 0.)), 5.) * (f0 + (1. - f0) * pow(1. - nv, 5.) * (1. - rough)) * ao * smoothstep(-.25, .25, reflect(-v, n).y) * (1. - .6 * rough);
      vec3 sn = normalize(flat0 + vec3(h.r - .5, .5, h.g - .5) * .9), white = vec3(.86, .89, .94) * (dome(sn) * mix(1., ao, .7) + beam * (max(dot(sn, sun), 0.) * .85 + .10) * s) * (.82 + .3 * f.r);
      col = mix(col, white, clamp(max(lies, dusty), 0., 1.));
      gl_FragColor = vec4(col, 1.);
    }` });
  const fur = (stuff: Stuff): T.ShaderMaterial => { const f = FURS[stuff]!; return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uniforms, beam: { value: SUNLIGHT }, bones, limbs, push: { value: 0 }, root: { value: new T.Color(f.root) }, tip: { value: new T.Color(f.tip) }, shells: { value: f.shells }, how: { value: new T.Vector4(f.long, f.curl, f.tuft, f.lie) }, frost: { value: stuff === 'moustache' ? .55 : stuff === 'beaver' ? .35 : .1 } },
    vertexShader: `${HUNG} ${VARY} uniform vec4 how; uniform float time, shells; varying float H; void main() { H = (float(gl_InstanceID) + .5) / shells; R = position; U = uv; W = sky4.xy; vec3 p = position, n = facing.xyz; M = n; hang(p, n); N = n; P = p; vec3 wind = vec3(.35, -1., .55 + .25 * sin(time * 5.1 + p.x * 40.) * sin(time * 1.7)); wind -= N * dot(wind, N); P += (N * H + wind * how.w * H * H * .55) * how.x * W.y; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`,
    fragmentShader: /* glsl */ `${FRAG} uniform vec3 root, tip; uniform vec4 how; uniform float frost; varying float H;
    vec2 rnd(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    void main() {
      if (W.y < .04) discard; vec3 n = normalize(N), v = normalize(cameraPosition - P);
      vec4 lum = texture2D(noise, U * 5.), matt = texture2D(noise, U * 2.3 + .37); vec2 u = U / how.z; u += (texture2D(noise, U * 9.).rg - .5) * 2.2;
      float a = 0., one = 0.; for (int k = 0; k < 2; k++) { vec2 q = k == 0 ? u : u * 2.3 + 7.3, i = floor(q), o = fract(q); float best = 9., id = 0.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 d = vec2(float(x), float(y)), r = rnd(i + d); float l = length(d + r - o); if (l < best) { best = l; id = r.x; } }
        float tall = (k == 0 ? .72 + .28 * id : .45 + .35 * id) * (.78 + .44 * lum.r), thick = mix(.80, .12, clamp(H / tall, 0., 1.)), c = smoothstep(thick, thick * .55, best) * step(H, tall); if (c > a) { a = c; one = id; } }
      a *= smoothstep(.04, .3, W.y); if (a < .03) discard;
      float s = sunlit(P + n * .01, n) * smoothstep(-.55, .25, dot(n, sun)), nv = max(dot(n, v), 0.), deep = mix(.25, 1., pow(H, .8));
      vec3 c = mix(root, tip, smoothstep(.1, 1., H) * (.65 + .5 * one)) * (.72 + .56 * matt.g);
      vec3 col = c * (dome(n) * W.x * 1.05 * deep + beam * (max(dot(n, sun) * .8 + .2, 0.) * deep) * s);
      col += tip * beam * s * pow(max(dot(-v, sun) * .5 + .5, 0.), 3.) * H * H * .26 + tip * pow(1. - nv, 2.5) * H * dome(n) * .28 * W.x;
      float white = smoothstep(.56, .78, texture2D(noise, U * 23.).a * .6 + lum.b * .4) * smoothstep(.45, .95, H) * frost; col = mix(col, vec3(.80, .85, .92) * (dome(n) * W.x + beam * (max(dot(n, sun), 0.) + .1) * s), white);
      gl_FragColor = vec4(col, a * mix(1., .72, H));
    }` }); };
  const shadow = (stuff: Stuff): T.ShaderMaterial => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { bones, limbs, push: { value: stuff === 'coat' ? 1 : stuff === 'cape' ? 2 : stuff === 'trousers' ? 3 : 0 } }, vertexShader: `${HUNG} void main() { vec3 p = position, n = facing.xyz; hang(p, n); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`, fragmentShader: 'void main() { gl_FragColor = vec4(1.); }' });
  const meshes: T.Mesh[] = [], rubbish: { dispose(): void }[] = [tone];
  for (const p of table.parts as Part[]) {
    const g = new T.InstancedBufferGeometry(), q = new Uint16Array(raw, p.position, p.n * 4), pos = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.min[k]! + q[i * 4 + k]! / 65535 * p.size[k]!;
    const coarse = p.stuff === 'coat' || p.stuff === 'cape' ? 1000 : 10000, u0 = new Int16Array(raw, p.uv, p.n * 2), uv = new Float32Array(p.n * 2); for (let i = 0; i < uv.length; i++) uv[i] = u0[i]! / coarse;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('facing', new T.BufferAttribute(new Int8Array(raw, p.normal, p.n * 4), 4, true)); g.setAttribute('sky4', new T.BufferAttribute(new Uint8Array(raw, p.sky, p.n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2));
    g.setAttribute('bone', new T.BufferAttribute(new Uint8Array(raw, p.bone, p.n * 4), 4)); g.setAttribute('weight', new T.BufferAttribute(new Uint8Array(raw, p.weight, p.n * 4), 4, true)); g.setIndex(new T.BufferAttribute(new Uint16Array(raw, p.index, p.count + p.far), 1)); g.instanceCount = 1;
    for (const m of [cloth(p.stuff), ...(FURS[p.stuff] ? [fur(p.stuff)] : [])]) { const shells = m.transparent, geo = shells ? g.clone() : g; if (shells) (geo as T.InstancedBufferGeometry).instanceCount = m.uniforms.shells!.value as number; const o = new T.Mesh(geo, m); o.frustumCulled = false; o.name = `danzas-${p.stuff}`; o.userData.part = [p.count, p.far]; geo.setDrawRange(0, p.count); if (shells) { o.renderOrder = 4; o.userData.noShadow = true; } else { const d = shadow(p.stuff); o.userData.depth = d; rubbish.push(d); } meshes.push(o); rubbish.push(geo, m); }
  }
  const A = new T.Matrix4(), B = new T.Matrix4(), q = new T.Quaternion(), spot = new T.Vector3();
  let far = false;
  return { meshes, tick(rig, place, seen, off): void {
    const was = far; far = off > (was ? 11.5 : 12.5); if (far !== was) for (const o of meshes) { const [whole, few] = o.userData.part as [number, number]; o.geometry.setDrawRange(far ? whole : 0, far ? few : whole); }
    for (const o of meshes) o.visible = seen && !(far && (o.userData.noShadow || (o.userData.part as number[])[1] === 0)); if (!seen) return;
    table.bones.forEach((name, k) => { const i = rig.i[name]!, w = rig.W[i]!, x = rig.X[i]!, j = rot(w, rig.J[i]!); A.makeRotationFromQuaternion(q.set(...w)).setPosition(x[0] - j[0], x[1] - j[1], x[2] - j[2]); B.multiplyMatrices(place, A).multiply(stance[k]!); const e = B.elements; bones.value[k * 3]!.set(e[0]!, e[4]!, e[8]!, e[12]!); bones.value[k * 3 + 1]!.set(e[1]!, e[5]!, e[9]!, e[13]!); bones.value[k * 3 + 2]!.set(e[2]!, e[6]!, e[10]!, e[14]!); });
    LIMBS.forEach(([name, r], k) => { const x = rig.X[rig.i[name]!]!; spot.set(x[0], x[1], x[2]).applyMatrix4(place); limbs.value[k]!.set(spot.x, spot.y, spot.z, r); });
  }, plain(on): void { if (!far) for (const o of meshes) if (!/band|crown|peak|cape|linen/.test(o.name)) { const [whole, few] = o.userData.part as [number, number]; o.geometry.setDrawRange(on ? whole : 0, on ? few : whole); } },
  dispose(): void { for (const r of rubbish) r.dispose(); } };
}
