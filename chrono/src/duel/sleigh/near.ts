import * as T from 'three';
import { SHADED } from '../street/light';
import { SKYLIT, SUNLIGHT } from '../street/matter';
import binUrl from './near.bin?url&no-inline';
import table from './near.json';

/* What is nearest to the eye in the sleigh: the driver's back and Pushkin's own lap. Cut, let fall and measured in tools/duel/{coachman,rug,wear}.py;
   here it is cloth, wool, fur, velvet. The driver wears what drivers wore: Kohl was in Petersburg in 1837 (the long blue caftan, tight above, wide
   below; the sledge's cloth edged with fur); the four-cornered velvet cap with fur, the sheepskin, the mittens are Gautier's, of the winter of
   1858: for 1837 a reconstruction. */
type Stuff = 'broadcloth' | 'sash' | 'wool' | 'skin' | 'beard' | 'hair' | 'velvet' | 'fox' | 'leather' | 'coat' | 'bear' | 'rug' | 'wolf' | 'tack' | 'brass';
interface Part { who: 'driver' | 'head' | 'lap' | 'horse'; stuff: Stuff; n: number; count: number; min: number[]; size: number[]; position: number; normal: number; sky: number; uv: number; index: number }

/** colour at the root and at the tip, how long, how much curl, how wide a tuft, metres */
const FURS: Partial<Record<Stuff, { root: number; tip: number; long: number; curl: number; tuft: number; lie: number }>> = {
  wool: { root: 0x54452f, tip: 0xa39373, long: .021, curl: 1, tuft: .0062, lie: .25 }, fox: { root: 0x1d140d, tip: 0x5e4a35, long: .030, curl: .15, tuft: .0042, lie: .55 },
  bear: { root: 0x2a1d13, tip: 0x7d6249, long: .017, curl: .30, tuft: .0027, lie: .9 }, wolf: { root: 0x5a4c3c, tip: 0xc8b698, long: .026, curl: .12, tuft: .0042, lie: .6 },
  beard: { root: 0x3a2417, tip: 0xc9b8a4, long: .040, curl: .5, tuft: .0048, lie: .8 }, hair: { root: 0x2a190f, tip: 0x5c3c25, long: .018, curl: .1, tuft: .0034, lie: 1 },
};
const CLOTHS: Partial<Record<Stuff, number>> = { broadcloth: 1, coat: 2, rug: 3, sash: 4, velvet: 5, leather: 6, skin: 7, tack: 10, brass: 11 };
const SHELLS = 11, THICK = 14;   /* (thick: what one sees from the side at arm's length: there eleven layers part) */

export interface Near { readonly group: T.Group; /** `seat`: the sleigh, from where it was built; `lean`: forward, twist, to the side; `head`: the same of the head alone */ tick(seat: T.Matrix4, horse: T.Matrix4, lean: T.Vector3, head: T.Vector3): void; dispose(): void }

export async function near(uniforms: Record<string, T.IUniform>): Promise<Near> {
  const packed = await fetch(binUrl).then((r) => r.arrayBuffer()), b = new Uint8Array(packed), raw = b[0] === 0x1f && b[1] === 0x8b ? await new Response(new Blob([packed]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : packed;
  const lean = { value: new T.Vector3() }, turn = { value: new T.Vector3() }, group = new T.Group(), rubbish: { dispose(): void }[] = []; group.name = 'near'; group.matrixAutoUpdate = false;
  const BENT = /* glsl */ `
    uniform vec3 lean, turn; uniform float isHead, isLap;
    vec3 swing(vec3 p, vec3 a) { float c = cos(a.x), s = sin(a.x); p.yz = vec2(c * p.y + s * p.z, c * p.z - s * p.y); c = cos(a.z); s = sin(a.z); p.xy = vec2(c * p.x - s * p.y, c * p.y + s * p.x); c = cos(a.y); s = sin(a.y); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); return p; }
    uniform float isWool, isCap;
    void bend(inout vec3 p, inout vec3 n) {
      if (isWool > .5) p += n * (.0085 * sin(p.x * 33. + 9. * p.y) * sin(p.y * 41. - p.z * 19. + 1.) + .0065 * sin(p.x * 61. - p.y * 47. + p.z * 53.));
      if (isCap > .5) { vec3 o = vec3(0., .80, -.05), d = p - o; float up1 = smoothstep(.0, .12, d.y); d.y -= up1 * (.012 + .010 * sin(d.x * 21. + 1.) * sin(d.z * 19.)); d.x *= 1. - .03 * up1; d.xy = vec2(d.x * .9962 + d.y * .0872, d.y * .9962 - d.x * .0872); d.yz = vec2(d.y - .05 * d.z, d.z + .05 * d.y); p = o + d; }
      if (isLap > .5) return; float y = p.y;
      vec3 a = isHead > .5 ? turn : turn * .45 * smoothstep(.60, .74, y); const vec3 neck = vec3(0., .66, -.04); p = neck + swing(p - neck, a); n = swing(n, a);
      a = lean * smoothstep(.10, .62, y); const vec3 hip = vec3(0., .12, 0.); p = hip + swing(p - hip, a); n = swing(n, a);
    }`;
  const FRAG = /* glsl */ `
    uniform float time; uniform vec3 beam; uniform sampler2D noise; varying vec3 P, N, R, M; varying vec2 U, W;
    ${SKYLIT} ${SHADED}
    vec4 tri(vec3 p, vec3 w) { return texture2D(noise, p.zy) * w.x + texture2D(noise, p.xz) * w.y + texture2D(noise, p.xy) * w.z; }
    vec3 dome(vec3 n) { float up = n.y * .5 + .5; return mix(vec3(.42, .47, .58) * .62, heaven(normalize(vec3(n.x, abs(n.y) + .35, n.z)), 6.5), smoothstep(.12, .85, up)); }`;
  const VARY = 'varying vec3 P, N, R, M; varying vec2 U, W; attribute vec4 facing, sky4;';
  const cloth = (kind: number, who: string): T.ShaderMaterial => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { ...uniforms, beam: { value: SUNLIGHT }, lean, turn, isHead: { value: who === 'head' ? 1 : 0 }, isLap: { value: who === 'lap' || who === 'horse' ? 1 : 0 }, isWool: { value: 0 }, isCap: { value: 0 }, kind: { value: kind } },
    vertexShader: `${VARY} ${BENT} void main() { R = position; U = uv; W = sky4.xy; vec3 p = position, n = facing.xyz; M = n; bend(p, n); P = (modelMatrix * vec4(p, 1.)).xyz; N = mat3(modelMatrix) * n; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`,
    fragmentShader: /* glsl */ `${FRAG} uniform float kind;
    void main() {
      vec3 n = normalize(N), v = normalize(cameraPosition - P), m = normalize(M); if (!gl_FrontFacing) { n = -n; m = -m; } vec3 flat0 = n;
      vec3 w = pow(abs(m), vec3(4.)); w /= w.x + w.y + w.z; vec4 g = tri(R * 2.1, w), h = tri(R * 11., w), f = tri(R * 47., w);
      vec3 c = vec3(.02), fuzz = vec3(.04); float rough = .9, f0 = .02, bump = .5, nap = 1., snowy = 1.; float k = kind;
      if (k < 1.5) { c = vec3(.0125, .0160, .0245); fuzz = vec3(.058, .066, .082); }
      else if (k < 2.5) { c = vec3(.0260, .0200, .0175); fuzz = vec3(.085, .070, .064); snowy = .25; }
      else if (k < 3.5) { c = vec3(.150, .124, .088); fuzz = vec3(.17, .145, .11); snowy = .16; bump = .8; }
      else if (k < 4.5) { c = vec3(.058, .0165, .0130); fuzz = vec3(.10, .045, .036); snowy = .0; bump = .3; }
      else if (k < 5.5) { c = vec3(.0150, .0052, .0060); fuzz = vec3(.095, .030, .032); nap = 1.6; bump = .30; snowy = .92; }
      else if (k > 10.5) { c = vec3(.20, .115, .035); fuzz = vec3(0.); rough = .42; f0 = .45; bump = .05; snowy = 0.; }
      else if (k > 9.5) { c = vec3(.024, .013, .008); fuzz = vec3(.012); rough = .50; f0 = .045; bump = .25; snowy = 0.; float st = abs(abs(U.y) - .0095); c *= 1. + 1.6 * smoothstep(.0012, .0004, st) * step(.35, fract(U.x * 160.)); }
      else if (k < 6.5) { c = vec3(.105, .058, .026); fuzz = vec3(.02); rough = .55; f0 = .04; snowy = .2; }
      else { c = vec3(.46, .20, .13); fuzz = vec3(.04, .02, .015); rough = .5; f0 = .03; bump = .1; snowy = 0.; }
      /* the thread: where it is fulled one sees no weave, only a short nap that lies this way and that, thin at the edges, rubbed on what stands out */
      float worn = smoothstep(.50, .74, g.r * .6 + h.g * .4) * smoothstep(.55, .95, W.x);
      c *= .86 + .28 * g.g + .55 * (f.a - .5) + .22 * (h.r - .5); c = mix(c, c * 1.35 + fuzz * .08, worn * .35);
      if (k < 1.5) {                                                                                      /* he wears it every day in all weathers: the sun has taken the blue off the shoulders, the back is rubbed grey by the seat, the hem is full of road */
        float sun1 = smoothstep(.34, .58, R.y + .10 * (g.r - .5)), rub = smoothstep(.45, .68, g.b * .55 + h.r * .45) * smoothstep(.05, .30, R.y), mud = smoothstep(.16, -.06, R.y + .16 * (g.g - .5) + .05 * (h.b - .5));
        float grey = dot(c, vec3(.3, .5, .2)); c = mix(c, vec3(1.18, 1.10, 1.02) * grey * 1.55, sun1 * .62); c = mix(c, vec3(.040, .038, .037), rub * .34); c = mix(c, vec3(.085, .070, .052), mud * .72 * (.5 + f.r)); }
      else if (k > 4.5 && k < 5.5) { float bald = smoothstep(.50, .70, g.r * .5 + h.b * .5); c = mix(c, vec3(.030, .021, .018), bald * .75); nap *= 1. - .7 * bald; }
      else if (k > 2.5 && k < 3.5) { c *= .90 + .22 * g.r; c = mix(c, c * vec3(.80, .78, .76), smoothstep(.50, .80, h.g * .5 + g.a * .5) * .5); }
      float cleft = 0.; if (k < 1.5 && R.z > .03 && R.y > .19) {                                          /* the caftan is cut to the back: two seams run from the shoulder blades to the waist, sewn through twice */
        float at = .052 + .085 * smoothstep(.20, .56, R.y) * smoothstep(.75, .35, R.y - .1), d = abs(abs(R.x + .004) - at); cleft = smoothstep(.0042, .0008, d); c *= 1. - .55 * cleft; float st = smoothstep(.0013, .0005, abs(d - .0075)) * step(.42, fract(R.y * 130.)); c = mix(c, c * 2.4 + .012, st * .7);
        n = normalize(n + vec3(sign(abs(R.x + .004) - at) * sign(R.x) * smoothstep(.016, .002, d) * .38, .10 * sin(R.y * 210. + 2. * sin(R.y * 47.)) * smoothstep(.022, .004, d), 0.)); }
      if (k > 3.5 && k < 4.5) { float a = U.x * 420. + U.y * 260., t = abs(fract(a) - .5) * 2.; c *= .55 + .75 * t; n = normalize(n + (t - .5) * .35 * normalize(cross(n, vec3(.3, 1., .2)))); }
      vec3 t1 = normalize(abs(m.y) < .9 ? cross(m, vec3(0., 1., 0.)) : cross(m, vec3(1., 0., 0.))), t2 = cross(m, t1);
      float e = .0009, h0 = f.b * .55 + tri(R * 130., w).a * .45, h1 = tri((R + t1 * e) * 47., w).b * .55 + tri((R + t1 * e) * 130., w).a * .45, h2 = tri((R + t2 * e) * 47., w).b * .55 + tri((R + t2 * e) * 130., w).a * .45;
      float l0 = tri(R * 6., w).r, l1 = tri((R + t1 * .008) * 6., w).r, l2 = tri((R + t2 * .008) * 6., w).r;
      mat3 toWorld = mat3(normalize(cross(vec3(0., 1., 0.), n) + 1e-4), vec3(0., 1., 0.), n); vec3 s1 = normalize(t1 - m * dot(t1, m)), s2 = normalize(t2 - m * dot(t2, m));
      vec3 ws1 = normalize(mat3(modelTurn) * s1), ws2 = normalize(mat3(modelTurn) * s2);
      n = normalize(n - (ws1 * (h1 - h0) + ws2 * (h2 - h0)) * bump * 1.6 - (ws1 * (l1 - l0) + ws2 * (l2 - l0)) * 1.9 * step(k, 3.5));
      /* snow: it fell in the night and falls from the trees; it lies on what looks up and stays in the folds */
      float up = flat0.y + (h.r - .5) * .55 + (g.r - .5) * .7 + (f.r - .5) * .25, lies = smoothstep(.76, .90, up * (.55 + .45 * W.x) + (snowy - 1.) * .35) * step(.01, snowy) * (k < 1.5 ? smoothstep(.12, .24, R.y) : 1.);
      float dusty = smoothstep(.62, .80, f.g + .35 * (flat0.y - .62) + .25 * (g.b - .5)) * smoothstep(.30, .75, flat0.y) * .55 * snowy;
      float s = sunlit(P, flat0) * smoothstep(-.10, .12, dot(flat0, sun)), nl = dot(n, sun), nv = max(dot(n, v), 0.);
      vec3 sky1 = dome(n) * mix(W.x, W.x * W.x, .55) * 1.12, light = sky1 + beam * max(nl, 0.) * s;
      vec3 col = c * light; float rim = pow(1. - nv, 2.6);
      col += fuzz * nap * rim * (sky1 * .55 + beam * s * (.10 + .30 * max(nl + .35, 0.)));                       /* the nap stands up at the edge and takes the light */
      if (k > 4.5 && k < 5.5) { float across = pow(1. - abs(dot(n, normalize(v + sun))), 3.); col += fuzz * (.10 + .20 * f.a) * across * (beam * s * .28 + sky1 * .5); }
      vec3 hv = normalize(v + sun); float q = max(dot(n, hv), 0.), a2 = rough * rough * rough * rough, d = q * q * (a2 - 1.) + 1.; col += (f0 + (1. - f0) * pow(1. - max(dot(v, hv), 0.), 5.)) * a2 / (3.1416 * d * d) * beam * max(nl, 0.) * s * .7;
      vec3 sn = normalize(flat0 + vec3(h.r - .5, .5, h.g - .5) * .9), white = vec3(.86, .89, .94) * (dome(sn) * mix(1., W.x, .7) + beam * (max(dot(sn, sun), 0.) * .85 + .10) * s) * (.82 + .3 * f.r);
      col = mix(col, white, clamp(max(lies, dusty * step(.45, tri(R * 90., w).a)), 0., 1.));
      gl_FragColor = vec4(col, 1.);
    }` });
  const fur = (stuff: Stuff, who: string): T.ShaderMaterial => { const f = FURS[stuff]!; return new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { ...uniforms, beam: { value: SUNLIGHT }, lean, turn, isHead: { value: who === 'head' ? 1 : 0 }, isLap: { value: who === 'lap' || who === 'horse' ? 1 : 0 }, isWool: { value: 0 }, isCap: { value: 0 }, root: { value: new T.Color(f.root) }, tip: { value: new T.Color(f.tip) }, shells: { value: stuff === 'wool' || stuff === 'bear' ? THICK : SHELLS }, how: { value: new T.Vector4(f.long, f.curl, f.tuft, f.lie) } },
    vertexShader: `${VARY} ${BENT} uniform vec4 how; uniform float time, shells; varying float H; void main() { H = (float(gl_InstanceID) + .5) / shells; R = position; U = uv; W = sky4.xy; vec3 p = position, n = facing.xyz; M = n; bend(p, n); N = mat3(modelMatrix) * n; P = (modelMatrix * vec4(p, 1.)).xyz; vec3 wind = vec3(.35, -1., .55 + .25 * sin(time * 5.1 + p.x * 40.) * sin(time * 1.7)); wind -= N * dot(wind, N); P += (N * H + wind * how.w * H * H * .55) * how.x * W.y; gl_Position = projectionMatrix * viewMatrix * vec4(P, 1.); }`,
    fragmentShader: /* glsl */ `${FRAG} uniform float isLap; uniform vec3 root, tip; uniform vec4 how; varying float H;
    vec2 rnd(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.5453); }
    void main() {
      if (W.y < .04) discard; vec3 n = normalize(N), v = normalize(cameraPosition - P);
      vec4 lum = texture2D(noise, U * 5.), matt = texture2D(noise, U * 2.3 + .37), dirt = texture2D(noise, U * 1.1 + .11); vec2 u = U / how.z; u += (texture2D(noise, U * 9.).rg - .5) * 2.2; if (how.y > .5) { float a = H * 5. + lum.b * 9.; u += vec2(cos(a), sin(a)) * .30 * H; }
      float a = 0., tone = 0.; for (int k = 0; k < 2; k++) {                                                              /* tufts, and between them finer hair */
        vec2 q = k == 0 ? u : u * 2.3 + 7.3, i = floor(q), o = fract(q); float best = 9., id = 0.;
        for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 d = vec2(float(x), float(y)), r = rnd(i + d); float l = length(d + r - o); if (l < best) { best = l; id = r.x; } }
        float tall = (k == 0 ? .72 + .28 * id : .45 + .35 * id) * (.78 + .44 * lum.r) * mix(1., .34 + 1.05 * smoothstep(.30, .66, matt.r * .65 + matt.g * .35), how.y > .5 ? .92 : .55), thick = mix(.78, .10, clamp(H / tall, 0., 1.)) * (how.y > .5 ? 1.12 : 1.);
        float c = smoothstep(thick, thick * .55, best) * step(H, tall); if (c > a) { a = c; tone = id; }
      }
      a *= smoothstep(.04, .3, W.y); if (a < .03) discard;
      float s = sunlit(P + n * .01, n) * smoothstep(-.55, .25, dot(n, sun)), nv = max(dot(n, v), 0.), deep = mix(.22, 1., pow(H, .8));
      vec3 c = mix(root, tip, smoothstep(.15, 1., H) * (.65 + .5 * tone)) * (.75 + .5 * lum.g); c = mix(c, c * vec3(.50, .43, .36), smoothstep(.44, .68, dirt.g * .7 + matt.b * .3) * (how.y > .5 ? .85 : .45)); /* (matted, and greasy where the nape and the hands are) */
      vec3 col = c * (dome(n) * W.x * 1.05 * deep + beam * (max(dot(n, sun) * .8 + .2, 0.) * deep) * s);
      col += tip * beam * s * pow(max(dot(-v, sun) * .5 + .5, 0.), 3.) * H * H * .22 + tip * pow(1. - nv, 2.5) * H * dome(n) * .28 * W.x;     /* the low sun comes through the tips */
      float white = smoothstep(.60, .78, texture2D(noise, U * 23.).a * .6 + lum.b * .3 + n.y * .30) * smoothstep(.45, .9, H) * smoothstep(.0, .5, n.y) * mix(.8, .25, isLap); col = mix(col, vec3(.84, .88, .94) * (dome(n) * W.x + beam * (max(dot(n, sun), 0.) + .1) * s), white);
      gl_FragColor = vec4(col, a * mix(1., .72, H));
    }` }); };
  const shadow = (who: string): T.ShaderMaterial => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { lean, turn, isHead: { value: who === 'head' ? 1 : 0 }, isLap: { value: who === 'lap' || who === 'horse' ? 1 : 0 }, isWool: { value: 0 }, isCap: { value: 0 } }, vertexShader: `attribute vec4 facing; ${BENT} void main() { vec3 p = position, n = facing.xyz; bend(p, n); gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`, fragmentShader: 'void main() { gl_FragColor = vec4(1.); }' });
  const meshes: T.Mesh[] = [], place = new Map<string, T.Matrix4>(), modelTurn = { value: new T.Matrix4() };
  const base = new T.Matrix4().makeTranslation(1.75, 0, 8.4).multiply(new T.Matrix4().makeRotationY(.06)); place.set('lap', base); place.set('driver', base.clone().multiply(new T.Matrix4().makeTranslation(-.10, .535, -.93)).multiply(new T.Matrix4().makeScale(.95, .95, .95)));
  for (const p of table as Part[]) {
    const g = new T.InstancedBufferGeometry(), q = new Uint16Array(raw, p.position, p.n * 4), pos = new Float32Array(p.n * 3); for (let i = 0; i < p.n; i++) for (let k = 0; k < 3; k++) pos[i * 3 + k] = p.min[k]! + q[i * 4 + k]! / 65535 * p.size[k]!;
    const uv = new Float32Array(p.n * 2), u0 = new Int16Array(raw, p.uv, p.n * 2); for (let i = 0; i < uv.length; i++) uv[i] = u0[i]! / 10000;
    g.setAttribute('position', new T.BufferAttribute(pos, 3)); g.setAttribute('facing', new T.BufferAttribute(new Int8Array(raw, p.normal, p.n * 4), 4, true)); g.setAttribute('sky4', new T.BufferAttribute(new Uint8Array(raw, p.sky, p.n * 4), 4, true)); g.setAttribute('uv', new T.BufferAttribute(uv, 2)); g.setIndex(new T.BufferAttribute(new Uint16Array(raw, p.index, p.count), 1)); g.instanceCount = 1;
    const f = FURS[p.stuff], bodies = f && p.stuff !== 'beard' && p.stuff !== 'hair' ? [cloth(p.stuff === 'wool' ? 8 : 9, p.who)] : [];
    const mats = f ? [...bodies, ...(p.stuff === 'wool' && p.n < 1200 ? [] /* the cuffs of his mittens are before him: from behind nobody sees them */ : [fur(p.stuff, p.who)])] : [cloth(CLOTHS[p.stuff] ?? 1, p.who)];
    if (p.stuff === 'rug') Object.assign(mats[0]!, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -60000 });   /* (his coat under it came through in spots) */
    for (const m of mats) { m.uniforms.isWool!.value = p.stuff === 'wool' && p.who === 'driver' && p.n > 1200 ? 1 : 0; m.uniforms.isCap!.value = p.stuff === 'velvet' || p.stuff === 'fox' ? 1 : 0;
      m.uniforms.modelTurn = modelTurn; if (!m.transparent) m.fragmentShader = m.fragmentShader.replace('uniform float kind;', 'uniform float kind; uniform mat4 modelTurn;'); else m.uniforms.root = m.uniforms.root!;
      const shells = m.transparent, geo = shells ? g.clone() : g; if (shells) (geo as T.InstancedBufferGeometry).instanceCount = m.uniforms.shells!.value as number; const o = new T.Mesh(geo, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.name = `${p.who}-${p.stuff}`; o.userData.who = p.who; if (shells) { o.renderOrder = 5; o.userData.noShadow = true; } else { const d = shadow(p.who); d.uniforms.isWool!.value = m.uniforms.isWool!.value; d.uniforms.isCap!.value = m.uniforms.isCap!.value; o.userData.depth = d; }
      if (f && !shells) { m.uniforms.furRoot = { value: new T.Color(f.root) }; m.fragmentShader = m.fragmentShader.replace('uniform float kind;', 'uniform float kind; uniform vec3 furRoot;').replace('else if (k < 6.5) {', 'else if (k > 7.5 && k < 9.5) { c = furRoot * .5; fuzz = vec3(0.); snowy = 0.; bump = 0.; }\n      else if (k < 6.5) {'); }
      meshes.push(o); rubbish.push(geo, m);
    }
  }
  group.userData.meshes = meshes; const A = new T.Matrix4();
  return { group, tick(seat, horse, l, h): void { lean.value.copy(l); turn.value.copy(h); for (const o of meshes) { if (o.userData.who === 'horse') o.matrix.copy(horse); else o.matrix.multiplyMatrices(seat, place.get(o.userData.who === 'lap' ? 'lap' : 'driver')!); o.matrixWorldNeedsUpdate = true; } modelTurn.value.copy(A.multiplyMatrices(seat, base)); }, dispose(): void { for (const r of rubbish) r.dispose(); } };
}
export const meshesOf = (n: Near): T.Mesh[] => n.group.userData.meshes as T.Mesh[];
