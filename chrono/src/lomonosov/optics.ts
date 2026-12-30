import * as T from 'three';

const GAP = new T.Color(.075, .064, .052);
const QUAD = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`;

/* The room is drawn without glass; a copy of it is what the glass will show, and the glass goes over the same picture. A little glow round the fire, the far wall and the
   nearest linen a touch soft, heat over the coals, and the picture's tone. */
export function optics(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, weak = false) {
  /* `weak` (or `?plain`; `?full` against it): a machine with no graphics card, where four samples a point cost more than all the rest: edges are smoothed after */
  const asked = new URLSearchParams(location.search), plain = asked.has('plain') || weak && !asked.has('full');
  const hdr = { type: T.HalfFloatType, format: T.RGBAFormat } as const;
  const room = new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false, generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter });
  const whole = new T.WebGLRenderTarget(1, 1, { ...hdr, samples: plain ? 0 : 4, depthTexture: new T.DepthTexture(1, 1) });
  const small = [0, 1, 2].flatMap(() => [new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false }), new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false })]);
  const screen = new T.Scene(), flat = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false;
  screen.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>): T.ShaderMaterial =>
    new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const blur = pass(/* glsl */ `
    uniform sampler2D map; uniform vec2 dir; uniform float cut; varying vec2 vUv;
    void main() {
      vec3 c = vec3(0.);
      for (int i = -4; i <= 4; i++) {
        float f = float(i);
        vec3 s = min(texture2D(map, vUv + dir * f * 1.35).rgb, vec3(24.));
        c += max(s - cut, 0.) * exp(-f * f / 7.5);
      }
      gl_FragColor = vec4(c / 4.72, 1.);
    }`, { map: { value: null }, dir: { value: new T.Vector2() }, cut: { value: 0 } });
  const heat = { value: new T.Vector4(0, 0, 0, 0) }, time = { value: 0 }, focus = { value: 1.1 }, soft = { value: 1 }, open = { value: 1 }, code = { value: 1 };
  const develop = pass(/* glsl */ `
    uniform sampler2D map, depth, b0, b1, b2; uniform vec2 pixel; uniform vec4 heat; uniform float time, focus, near, far, soft, open, code;
    varying vec2 vUv;
    #include <tonemapping_pars_fragment>
    float dist(vec2 uv) { float z = texture2D(depth, uv).r; return near * far / (far - z * (far - near)); }
    void main() {
      vec2 uv = vUv;
      /* the air shakes over the coals */
      vec2 q = (uv - heat.xy) / heat.zw;
      float over = exp(-q.x * q.x * 1.6) * smoothstep(-.15, .25, q.y) * smoothstep(1.5, .3, q.y);
      uv += over * vec2(sin(uv.y * 74. - time * 7. + sin(uv.x * 61. + time * 1.7) * 2.6) * sin(uv.y * 23. - time * 2.1), cos(uv.y * 57. - time * 8. + uv.x * 40.)) * .00042;
      float z = dist(uv), r = 0.;
      r = z > focus ? (1. - focus / z) * 2.3 * smoothstep(1.6, 4., z) : (focus / z - 1.) * 1.5 * smoothstep(.62, .3, z);
      r *= soft / (pixel.y * 1080.);
      float grain = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584))));
      vec3 c = texture2D(map, uv).rgb; float w = 1.;
      if (${plain ? 'false' : 'r > .3'}) for (int i = 0; i < 12; i++) {
        float a = 2.39996 * (float(i) + grain), k = sqrt((float(i) + .5) / 12.);
        vec2 o = uv + vec2(cos(a), sin(a)) * k * r * pixel;
        float zo = dist(o), s = z > focus ? step(focus * 1.35, zo) : 1.;
        c += min(texture2D(map, o).rgb, vec3(12.)) * s; w += s;
      }
      c /= w;
      c += texture2D(b0, vUv).rgb * .035 + texture2D(b1, vUv).rgb * .045 + texture2D(b2, vUv).rgb * .055;
      vec2 e = (vUv - vec2(.5, .52)) * vec2(1.05, .9);
      c *= 1. - .52 * smoothstep(.28, .92, length(e));
      c = AgXToneMapping(c * 1.46 * open);
      /* AgX is flat by intent: put the contrast and the colour back */
      c = pow(max(c, 0.), vec3(1.16));
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, 1.10);
      c = mix(c, c * c * (3. - 2. * c), .16);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      ${plain ? 'gl_FragColor = mix(gl_FragColor, sRGBTransferOETF(gl_FragColor), code);' : ''}
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + mod(time, 7.), vec2(12.99, 78.23))) * 43758.5) - .5) * .018;
    }`, { map: { value: whole.texture }, depth: { value: whole.depthTexture }, b0: { value: small[0]!.texture }, b1: { value: small[2]!.texture }, b2: { value: small[4]!.texture },
    pixel: { value: new T.Vector2() }, heat, time, focus, soft, open, code, near: { value: camera.near }, far: { value: camera.far } });
  develop.toneMapped = false;
  const copy = pass('uniform sampler2D map; varying vec2 vUv; void main() { gl_FragColor = vec4(min(texture2D(map, vUv).rgb, vec3(40.)), 1.); }', { map: { value: whole.texture } });
  copy.blending = T.NoBlending;
  const print = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const edges = pass(/* glsl */ `
    uniform sampler2D map; uniform vec2 pixel; varying vec2 vUv;
    float lum(vec2 o) { return dot(texture2D(map, vUv + o * pixel).rgb, vec3(.299, .587, .114)); }
    void main() {
      vec3 c = texture2D(map, vUv).rgb;
      float m = dot(c, vec3(.299, .587, .114)), a = lum(vec2(-1., -1.)), b = lum(vec2(1., -1.)), d = lum(vec2(-1., 1.)), e = lum(vec2(1., 1.));
      float lo = min(m, min(min(a, b), min(d, e))), hi = max(m, max(max(a, b), max(d, e)));
      vec2 dir = vec2(-((a + b) - (d + e)), (a + d) - (b + e));
      dir = clamp(dir / (min(abs(dir.x), abs(dir.y)) + max((a + b + d + e) * .03, .008)), -8., 8.) * pixel;
      vec3 p = .5 * (texture2D(map, vUv - dir / 6.).rgb + texture2D(map, vUv + dir / 6.).rgb), q = p * .5 + .25 * (texture2D(map, vUv - dir * .5).rgb + texture2D(map, vUv + dir * .5).rgb);
      float l = dot(q, vec3(.299, .587, .114));
      /* a line one point wide is no edge: left as it is */
      bool line = m < min(min(a, b), min(d, e)) - .02;
      gl_FragColor = vec4(hi - lo < .035 || line ? c : l < lo || l > hi ? p : q, 1.);
    }`, { map: { value: print.texture }, pixel: { value: new T.Vector2() } });
  function run(m: T.ShaderMaterial, to: T.WebGLRenderTarget | null): void { quad.material = m; renderer.setRenderTarget(to); renderer.render(screen, flat); }
  return {
    room: room.texture, heat, time, focus, soft, open,
    resize(w: number, h: number) {
      room.setSize(Math.ceil(w * .7), Math.ceil(h * .7)); whole.setSize(w, h);
      small.forEach((t, i) => { const k = 4 << (i >> 1); t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); });
      if (plain) { print.setSize(w, h); (edges.uniforms.pixel!.value as T.Vector2).set(1 / w, 1 / h); }
      (develop.uniforms.pixel!.value as T.Vector2).set(1 / w, 1 / h);
    },
    dispose() { for (const t of [room, whole, print, ...small]) { t.depthTexture?.dispose(); t.dispose(); }
      for (const m of [blur, develop, copy, edges]) m.dispose(); quad.geometry.dispose(); },
    /** the programs of a scene made ahead, off the page's way, as the picture will ask for them */
    ready(s: T.Scene, eye: T.Camera = camera): Promise<unknown> {
      const { toneMapping } = renderer, was = renderer.getRenderTarget();
      renderer.toneMapping = T.NoToneMapping; renderer.setRenderTarget(whole);
      try { return renderer.compileAsync(s, eye); } finally { renderer.toneMapping = toneMapping; renderer.setRenderTarget(was); }
    },
    /** `more` draws over the room's own picture before the glass goes on, by the same depth; `to`: the picture developed into a texture, not on the page */
    draw(scene: T.Scene, glass: T.Scene, more?: () => void, to: T.WebGLRenderTarget | null = null) {
      /* where two walls meet a point may fall between them: what shows there is a wall's shade, not black */
      const was = renderer.getClearColor(new T.Color()), alpha = renderer.getClearAlpha();
      renderer.setClearColor(GAP, 1); renderer.setRenderTarget(whole); renderer.render(scene, camera); renderer.setClearColor(was, alpha);
      if (more) { renderer.autoClear = false; more(); renderer.autoClear = true; }
      run(copy, room);
      renderer.autoClear = false;
      renderer.setRenderTarget(whole); renderer.render(glass, camera);
      renderer.autoClear = true;
      let from = whole.texture;
      for (let i = 0; i < 3; i++) {
        const a = small[i * 2]!, b = small[i * 2 + 1]!;
        blur.uniforms.cut!.value = i ? 0 : 1.1;
        blur.uniforms.map!.value = from; (blur.uniforms.dir!.value as T.Vector2).set(1 / a.width, 0); run(blur, b);
        blur.uniforms.cut!.value = 0;
        blur.uniforms.map!.value = b.texture; (blur.uniforms.dir!.value as T.Vector2).set(0, 1 / a.height); run(blur, a);
        from = a.texture;
      }
      code.value = to ? 0 : 1;
      if (plain && !to) { run(develop, print); run(edges, null); } else run(develop, to);
    },
  };
}
