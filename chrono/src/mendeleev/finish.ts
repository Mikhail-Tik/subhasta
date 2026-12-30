import * as T from 'three';

/* What the portions, the glass, the water and the small fires are made of. All of it stands in one lamp's light, with the blue of a window behind the eye. */
export const LIT = { lamp: { value: new T.Vector3() }, glow: { value: new T.Color() }, time: { value: 0 } };
const N3 = `vec3 unit3(vec3 v) { return v * inversesqrt(max(dot(v,v), .000001)); }
float h3(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
float n3(vec3 p) { vec3 i = floor(p), f = p - i; f = f * f * (3. - 2. * f); return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y), mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float f3(vec3 p) { return .52 * n3(p) + .27 * n3(p * 2.1 + 3.) + .14 * n3(p * 4.3 + 7.) + .07 * n3(p * 8.9 + 1.); }`;

export interface Finish extends T.MeshStandardMaterial { /** 0..1: how red-hot; what light it gives of itself */ own: { hot: { value: number }; self: { value: T.Color }; frost: { value: number }; /** how far the air has dulled the cut: 0 bright, 1 its crust */ dull: { value: number }; /** its own light shows only over this height */ over: { value: number } } }
/** a portion: its colours are kept at its corners (tools/mendeleev/things.py); `through`: light goes into it, as into wax or spar */
export function portion(through = 0, fine = 1, alkali = false): Finish {
  const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 1 }) as Finish;
  m.own = { hot: { value: 0 }, self: { value: new T.Color(0, 0, 0) }, frost: { value: 0 }, dull: { value: 0 }, over: { value: -9 } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LIT, m.own, { alkali: { value: alkali }, through: { value: through }, fine: { value: fine } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 tone; attribute vec4 gloss; varying vec4 vTone; varying vec4 vGloss; varying vec3 vL, vW;')
      .replace('#include <project_vertex>', 'vTone = tone; vGloss = gloss; vL = position; vW = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vTone; varying vec4 vGloss; varying vec3 vL, vW; float gDull = 0.; uniform bool alkali; uniform mat3 normalMatrix; uniform vec3 lamp, glow, self; uniform float hot, dull, over, through, fine;\n${N3}`)
      .replace('#include <color_fragment>', `vec3 tint = pow(max(vTone.rgb,vec3(0.)), vec3(2.2));
        float dirt = f3(vL * 38.);
        float cut = alkali ? smoothstep(.08, .92, vGloss.z) : 0.;
        float groove = 0.;
        if (alkali) {
          // The knife leaves parallel, slightly ragged tool marks. Where a
          // groove fits within one pixel it merges into the satin finish.
          float stroke = vL.y + .124 * vL.x + .034 * vL.z + .0015 * dirt;
          float seen = 1. - smoothstep(.0016, .005, fwidth(stroke));
          groove = (n3(vec3(vL.x * 8., stroke * 395., vL.z * 9.)) - .5) * seen;
          gDull = cut * smoothstep(.08, .83, dull * 1.58 - .31 * dirt + .18 * groove);
          vec3 fresh = vec3(.81, .845, .89) * (.94 + .13 * groove);
          vec3 filmed = vec3(.22, .235, .25) * (.66 + .62 * dirt);
          tint = mix(mix(tint, fresh, cut), filmed, gDull);
        }
        if (through > 1.) {
          // The dark violet and sea-green growth zones have nearly clear margins.
          float violet = smoothstep(.03, .30, vTone.b - vTone.g);
          tint = mix(vec3(.078,.171,.16), vec3(.102,.065,.245), violet)
            * (.30 + .74 * vTone.b);
        }
        float speckle = alkali ? .90 + .20 * dirt : .72 + .56 * dirt;
        diffuseColor.rgb = tint * mix(1., speckle, smoothstep(.22, .5, vGloss.x));`)
      .replace('#include <roughnessmap_fragment>', `float roughnessFactor = clamp(vGloss.x + (f3(vL * 60.) - .5) * .29 * fine * smoothstep(.12, .6, vGloss.x), .06, 1.);
        if (alkali) roughnessFactor = mix(mix(roughnessFactor, .14 + .09 * groove, cut), .49, gDull);`)
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vGloss.y * (1. - .45 * gDull);')
      .replace('#include <normal_fragment_maps>', `{ float seen = 1. - smoothstep(2., 9., length(vViewPosition)), e = .0022;
        float k = mix(fine * (.018 + .27 * vGloss.x * vGloss.x), mix(.0016, .05, gDull), cut) * seen;
        // The dissolving crumb shrinks uniformly. Do not magnify its grain.
        float scale = alkali ? 1. / max(length(normalMatrix[0]), .0001) : 1.;
        vec3 p = vL * 42.; vec3 q = p * 3.3 + 5.;
        #define H3(o) (f3(p + (o) * 42.) + .30 * n3(q + (o) * 138.))
        float h = H3(vec3(0.)); vec3 g = vec3(H3(vec3(e, 0., 0.)), H3(vec3(0., e, 0.)), H3(vec3(0., 0., e))) - h; g = normalMatrix * g * scale; g -= normal * dot(g, normal); normal = unit3(normal - g * k * 3.4);
        if (alkali) {
          vec3 b = vec3(n3(vL * 14.), n3(vL * 13. + 7.), n3(vL * 19. + 2.)) - .5;
          b *= mix(.29, .14, cut);
          b += vec3(dirt - .5) * .15 * (1. - cut);
          b.y += groove * .091 * cut;
          normal = unit3(normal + normalMatrix * b * scale * (1. - .6 * gDull) - g * 1.65 * (1. - cut));
        } }`)
      .replace('#include <aomap_fragment>', 'reflectedLight.indirectDiffuse *= vTone.a; reflectedLight.indirectSpecular *= mix(vTone.a, 1., .25); reflectedLight.directDiffuse *= mix(vTone.a, 1., .6);')
      .replace('#include <opaque_fragment>', `{ vec3 L = lamp - vW, V = unit3(cameraPosition - vW); float d2 = max(dot(L, L),.0001); L = unit3(L); vec3 nw = unit3((vec4(normal, 0.) * viewMatrix).xyz);
        /* Cool window opposite the desk lamp. The broad, broken reflection moves across
           the oxide. The knife face catches a much narrower line until air dulls it. */
        vec3 ray = reflect(-V, nw);
        float daylight = .14 + .86 * clamp(glow.r / 260., 0., 1.);
        if (alkali) {
          float sheen = cut * (1. - gDull);
          float band = ray.y - .16 * ray.x - .225;
          float light = exp(-band * band * 82.);
          float edge = exp(-(band - .065) * (band - .065) * 1550.);
          float cloud = smoothstep(-.35, .45, ray.y + .17 * ray.x);
          float pane = smoothstep(.025, .16, abs(ray.x + .46 * ray.y - .12));
          float cold = .009 + .043 * dirt + .024 * cloud + .116 * light;
          float silver = .021 + pane * (.06 + .41 * light) + .63 * edge;
          vec3 room = vec3(.85,.93,1.04) * daylight * mix(cold, silver, sheen) * vTone.a;
          outgoingLight = room + outgoingLight * mix(.7, .29 + .36 * pane, sheen);
          outgoingLight *= (.70 + .60 * dirt + .32 * groove * sheen) / (1. + (1.24 - .38 * sheen) * outgoingLight);
        }
        if (vGloss.w > .5) {
          // Thin flakes, a dark fractured edge and a broader satin reflection
          // on the exposed graphite. The fine striations fade below a pixel.
          float ridge = vL.y + .002 * sin(21. * vL.x - 8. * vL.z) - .018 * vL.z;
          float fineLines = 1. - smoothstep(.0018, .0045, fwidth(ridge));
          float flute = sin(ridge * 545. + 1.05 * sin(ridge * 193.) + dirt * 1.7);
          float side = 1. - smoothstep(.48, .88, abs(nw.y));
          float edge = smoothstep(.16, 1., flute) * side * fineLines;
          float plate = smoothstep(.4, .95, nw.y);
          float scratch = n3(vec3(vL.x * 39., vL.z * 285. - vL.x * 84., 2.)) - .5;
          float band = ray.x + .45 * ray.z + .44 + .09 * scratch;
          float shine = exp(-band * band * 9.);
          outgoingLight *= .84 + .21 * scratch - .17 * side;
          outgoingLight += vec3(.72,.82,.98) * daylight * (.01 + .034 * dirt + edge * .074 + plate * (.058 + .23 * shine + .086 * scratch)) * vTone.a;
        }
        float back = pow(max(0., dot(-V, L)) * .5 + .5, 3.) * (.35 + .65 * max(0., 1. - dot(nw, V)));
        if (through > 1.) {
          // Refract into two shallow layers. The intersecting cleavage planes
          // drift under the facets as the eye moves, without a second mesh.
          vec3 dir = unit3((viewMatrix * vec4(refract(-V,nw,.70),0.)).xyz * normalMatrix);
          vec3 q = vL + dir * .038;
          float veil = f3(q * 53.);
          float inclusions = n3(q * 145.);
          float layer = vGloss.z + .046 * veil;
          float margin = smoothstep(.74, .89, layer);
          float zone = .26 + .61 * smoothstep(.24,.73,veil) + .13 * sin(layer * 82.)
            * (1. - smoothstep(.012,.044,fwidth(layer)));
          vec2 trace = vec2(dot(q,vec3(.89,1.,.46)),dot(vL + dir * .016,vec3(.57,-1.,1.))) * 20.;
          vec2 width = clamp(fwidth(trace),vec2(.018),vec2(.17));
          vec2 crack = 1. - smoothstep(vec2(0.),width,abs(fract(trace) - .5));
          float flake = (crack.x + crack.y) * smoothstep(.38,.69,inclusions);
          float grain = smoothstep(.77,.96,inclusions) * smoothstep(.47,.62,dirt);
          float rim = 1. - clamp(dot(nw,V),0.,1.);
          float fill = .008 + .083 * rim + .105 * flake + .34 * grain;
          fill += margin * margin * (.026 + .21 * inclusions);
          outgoingLight *= .31 + .60 * zone;
          outgoingLight += tint * glow / d2 * (.21 + .29 * back) * zone * vTone.a;
          outgoingLight += vec3(.77,.88,1.) * (fill + .32 * tint * zone) * daylight * vTone.a;
        } else outgoingLight += tint * glow / d2 * through * (back * .9 + .10) * mix(vTone.a, 1., .4);
        float k = hot * (.6 + .8 * n3(vL * 60. + vec3(0., time * .4, 0.))); outgoingLight += vec3(1., .055 + .42 * k * k, .012 * k) * k * k * 5.5; outgoingLight += self * smoothstep(over - .015, over + .03, vW.y) * (.65 + .7 * f3(vL * 26. + vec3(0., time * .25, 0.))); }\n#include <opaque_fragment>`)
      .replace('uniform float hot,', 'uniform float time, hot,');
  };
  return m;
}

/** clear stuff: what it mirrors is drawn whole, what is behind it shows through, more at its middle than at its edge */
export function clear(o: { tint: number; thin?: number; edge?: number; rough?: number; frost?: boolean }): T.MeshStandardMaterial & { frost: { value: number } } {
  const m = new T.MeshStandardMaterial({ color: 0x000000, roughness: o.rough ?? .04, metalness: 0, transparent: true, side: o.frost ? T.DoubleSide : T.FrontSide, depthWrite: false }) as T.MeshStandardMaterial & { frost: { value: number } };
  m.frost = { value: 0 }; m.blending = T.CustomBlending; m.blendSrc = T.OneFactor; m.blendDst = T.OneMinusSrcAlphaFactor; m.blendEquation = T.AddEquation; m.envMapIntensity = 1.25;
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, LIT, { tint: { value: new T.Color(o.tint) }, thin: { value: o.thin ?? .05 }, edge: { value: o.edge ?? .55 }, frost: m.frost });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vL, vW;').replace('#include <project_vertex>', 'vL = position; vW = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vL, vW; uniform vec3 tint, lamp, glow; uniform float thin, edge, frost, time;\n${N3}`)
      .replace('#include <opaque_fragment>', `float nv = abs(dot(normal, unit3(vViewPosition))), rim = pow(max(0.,1. - nv), 2.6), a = mix(thin, edge, rim);
        vec3 V = unit3(cameraPosition - vW), L = lamp - vW; float d2 = max(dot(L, L),.0001), back = pow(max(0., dot(-V, unit3(L))), 4.);
        vec3 body = tint * a * (.05 + glow.r / d2 * (.05 + .55 * back + .22 * rim));
        float f = frost * smoothstep(.15, .75, frost * 1.3 + f3(vL * 11.) - .55); a = mix(a, .82, f); body = mix(body, vec3(.70, .74, .74) * (.05 + glow.r / d2 * (.11 + .5 * back)) * (.85 + .3 * n3(vL * 160.)), f);
        gl_FragColor = vec4(outgoingLight * (1. - f * .9) + body, a);`);
  };
  return m;
}

const FACE = `varying vec2 vUv; varying vec3 vC; uniform vec2 size; uniform float lean;
void main() { vUv = uv; vec4 c = modelMatrix * vec4(0., 0., 0., 1.); vC = c.xyz; vec3 r = vec3(viewMatrix[0][0], 0., viewMatrix[2][0]); r /= max(.0001, length(r)); vec3 p = c.xyz + r * (position.x * size.x + lean * uv.y * uv.y) + vec3(0., 1., 0.) * uv.y * size.y; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
/** a small flame: a tongue with a blue root, a hollow by the wick and a warm coat; `cold` is sulphur's, all blue */
export function flame(size: [number, number], hue: 'wood' | 'sulphur' | 'sodium' | 'magnesium', seed: number) {
  const u = { size: { value: new T.Vector2(...size) }, lean: { value: 0 }, power: { value: 1 }, seed: { value: seed }, time: LIT.time };
  const tone = { wood: 'mix(mix(vec3(1., .20, .02), vec3(1., .62, .18), core), vec3(1., .86, .48), core * core)', sulphur: 'mix(vec3(.04, .10, .95), vec3(.22, .42, 1.), core)', sodium: 'mix(vec3(1., .42, .01), vec3(1., .72, .10), core)', magnesium: 'vec3(.92, .97, 1.)' }[hue];
  const m = new T.ShaderMaterial({ vertexShader: FACE, uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fragmentShader: `varying vec2 vUv; uniform float power, seed, time; ${N3}
    void main() { float y = vUv.y, x = (vUv.x - .5) * 2.; x += (n3(vec3(y * 2.6 - time * 3.1, seed, time * .7)) - .5) * .9 * y * y + (n3(vec3(y * 7. - time * 6., seed + 4., 0.)) - .5) * .35 * y;
      float tall = .80 + .16 * n3(vec3(time * 2.3, seed, 2.)), t = y / max(tall,.001), w = .46 * pow(max(0., 1. - t), .62) * smoothstep(-.06, .20, t) + .001;
      float d = abs(x) / max(w,.001), body = (1. - smoothstep(.55, 1., d)) * step(t, 1.), core = (1. - smoothstep(.1, .95, d)) * smoothstep(.02, .30, t), root = (1. - smoothstep(.02, .26, t));
      vec3 c = ${tone} * mix(.45, 1.25, core); c = mix(c, vec3(.05, .13, .6), root * ${hue === 'sulphur' || hue === 'magnesium' ? '.2' : '.75'}); float wick = 1. - .55 * (1. - smoothstep(.0, .5, d)) * (1. - smoothstep(.08, .34, t));
      gl_FragColor = vec4(c * body * wick * power * ${hue === 'sulphur' ? '1.5' : hue === 'magnesium' ? '40.' : '6.0'}, 1.); }` });
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1).translate(0, .5, 0), m); mesh.frustumCulled = false; mesh.renderOrder = 8;
  return { mesh, u };
}
/** drifting stuff: smoke, mist off the water, the green gas that lies along the ground. Each puff is a soft lit cloud, not a disc */
export function cloud(count: number, tint: number, o: { size: number; dense: number; shine?: number }) {
  const g = new T.InstancedBufferGeometry(); const q = new T.PlaneGeometry(1, 1); g.index = q.index; g.attributes.position = q.attributes.position!; g.attributes.uv = q.attributes.uv!;
  const puff = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4), more = new T.InstancedBufferAttribute(new Float32Array(count * 2), 2); g.setAttribute('puff', puff); g.setAttribute('more', more); g.instanceCount = count;
  const u = { ...LIT, tint: { value: new T.Color(tint) }, size: { value: o.size }, dense: { value: o.dense }, shine: { value: o.shine ?? .5 } };
  const m = new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor,
    vertexShader: `attribute vec4 puff; attribute vec2 more; varying vec2 vUv; varying vec3 vW; varying float vA, vS; uniform float size; void main() { vUv = uv; vA = more.x; vS = more.y; vec4 v = viewMatrix * vec4(puff.xyz, 1.); v.xy += position.xy * size * puff.w * vec2(1., ${o.shine === 0 ? '.42' : '1.'}); vW = puff.xyz; gl_Position = projectionMatrix * v; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vW; varying float vA, vS; uniform vec3 tint, lamp, glow; uniform float dense, time; ${N3}
      void main() { vec2 p = vUv * 2. - 1.; float r = length(p), n = f3(vec3(p * 1.7 + vS * 9., time * .16 + vS)); float a = (1. - smoothstep(.1, 1., r + (n - .5) * 1.3)) * vA * dense; if (a < .002) discard;
        vec3 L = lamp - vW; vec3 V = unit3(vW - cameraPosition); float d2 = max(dot(L, L),.0001), ph = .25 + 1.6 * pow(max(0., dot(unit3(L), V)), 5.);
        gl_FragColor = vec4(tint * (.030 + glow / d2 * ph * .30 * (.6 + .8 * n)) * a, a * .75); }` });
  const mesh = new T.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 7;
  return { mesh, count, set(i: number, x: number, y: number, z: number, s: number, a: number, seed: number) { puff.setXYZW(i, x, y, z, s); more.setXY(i, a, seed); }, done() { puff.needsUpdate = more.needsUpdate = true; } };
}
