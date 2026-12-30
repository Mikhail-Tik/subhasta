import * as T from 'three';

const QUAD = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
/* An eye half asleep: what it does not look at is soft, lamps have a ring round them, and the lids come down. The tone is the laboratory's
   (lomonosov/optics.ts). The focus plane is always sampled at the full resolution. */
export function lens(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera, _legacyPlain?: boolean) {
  const wide = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
  const hdr = { type: wide ? T.HalfFloatType : T.UnsignedByteType, format: T.RGBAFormat } as const;
  const whole = new T.WebGLRenderTarget(1, 1, { ...hdr, depthTexture: new T.DepthTexture(1, 1) });
  const small = [0, 1, 2, 3].flatMap(() => [0, 1].map(() => new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false })));
  const soft = new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false });
  const screen = new T.Scene(), flat = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; screen.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>): T.ShaderMaterial => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const u = { focus: { value: 2 }, soft: { value: 1 }, lids: { value: 0 }, halo: { value: 0 }, open: { value: 1 }, time: { value: 0 }, pixel: { value: new T.Vector2() }, aspect: { value: 1 } };
  const blur = pass(`uniform sampler2D map; uniform vec2 dir; uniform float cut; varying vec2 vUv;
    void main() { vec3 c = vec3(0.); for (int i = -4; i <= 4; i++) { float f = float(i); c += max(min(texture2D(map, vUv + dir * f * 1.35).rgb, vec3(30.)) - cut, 0.) * exp(-f * f / 7.5); } gl_FragColor = vec4(c / 4.72, 1.); }`,
  { map: { value: null }, dir: { value: new T.Vector2() }, cut: { value: 0 } });
  const optics = `uniform sampler2D depth; uniform vec2 pixel; uniform float near, far, focus, soft; varying vec2 vUv;
    float dist(vec2 uv) { float z = texture2D(depth, uv).r; return near * far / max(.0001, far - z * (far - near)); }
    float ring(float z) { z = max(z, .0001); return clamp((z > focus ? (1. - focus / z) * 15. : (focus / z - 1.) * 17.) * soft, 0., 26.) / max(.0001, pixel.y * 1080.); }`;
  const opticsUniforms = { depth: { value: whole.depthTexture }, near: { value: camera.near }, far: { value: camera.far }, focus: u.focus, soft: u.soft, pixel: u.pixel };
  const depth = pass(`${optics}
    uniform sampler2D map; uniform float taps;
    void main() {
      float z = dist(vUv), r = ring(z), most = r, noise = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(.0671, .00584)))) * 6.283;
      /* a soft thing in front spreads over a sharp one behind it */
      for (int i = 0; i < 3; i++) { float a = float(i) * 2.094 + noise; vec2 o = vUv + vec2(cos(a), sin(a)) * 11. * pixel * soft; float zo = dist(o); if (zo < z) most = max(most, ring(zo) * .8); }
      vec3 c = texture2D(map, vUv).rgb; float w = 1.;
      vec2 p = vec2(cos(noise), sin(noise));
      if (most > .7) for (int i = 0; i < 14; i++) {
        if (float(i) >= taps) break;
        float k = sqrt((float(i) + .5) / max(1., taps)) * most;
        vec2 o = vUv + p * k * pixel;
        p = mat2(-.737369, .67549, -.67549, -.737369) * p;
        float zo = dist(o), ro = ring(zo), s = zo > z + .02 * z ? smoothstep(0., 1.5, r - k + 1.5) : smoothstep(0., 1.5, ro - k + 1.5);
        vec3 q = min(texture2D(map, o).rgb, vec3(26.)); c += q * s; w += s;
      }
      gl_FragColor = vec4(c / w, 1.);
    }`, { ...opticsUniforms, map: { value: whole.texture }, taps: { value: 14 } });
  const develop = pass(`${optics}
    uniform sampler2D map, blurred, b0, b1, b2, b3; uniform float lids, halo, open, time;
    #include <tonemapping_pars_fragment>
    void main() {
      vec3 c = texture2D(map, vUv).rgb;
      c = mix(c, texture2D(blurred, vUv).rgb, smoothstep(.45, 2.1, ring(dist(vUv))));
      c = mix(c, texture2D(b2, vUv).rgb, halo * .55);
      c += texture2D(b0, vUv).rgb * .030 + texture2D(b1, vUv).rgb * (.040 + .05 * halo) + texture2D(b2, vUv).rgb * (.050 + .14 * halo) + texture2D(b3, vUv).rgb * (.055 + .30 * halo);
      vec2 e = (vUv - vec2(.5, .5)) * vec2(1.02, .92);
      c *= 1. - .50 * smoothstep(.30, .95, length(e));
      /* the lids: a warm dark from above and below, soft with lashes, not a black frame */
      float bow = .30 * (vUv.x - .5) * (vUv.x - .5), up = 1.12 - lids * .66 - bow, dn = -.12 + lids * .60 + bow;
      float lash = .010 * sin(vUv.x * 210.) * sin(vUv.x * 37. + 1.);
      float see = (1. - smoothstep(up - .10, up + .10 + lash, vUv.y)) * smoothstep(dn - .10, dn + .10 + lash * .6, vUv.y);
      c = mix(vec3(.013, .007, .005) * (1. - lids * .6), c, mix(1., see, smoothstep(0., .06, lids)));
      c = AgXToneMapping(max(c * 1.46 * open, vec3(.000001))); c = pow(max(c, 0.), vec3(1.16));
      float l = dot(c, vec3(.2126, .7152, .0722)); c = mix(vec3(l), c, 1.12); c = mix(c, c * c * (3. - 2. * c), .18);
      gl_FragColor = vec4(c, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + mod(time, 7.), vec2(12.99, 78.23))) * 43758.5) - .5) * .016;
    }`, { ...opticsUniforms, map: { value: whole.texture }, blurred: { value: soft.texture }, b0: { value: small[0]!.texture }, b1: { value: small[2]!.texture }, b2: { value: small[4]!.texture }, b3: { value: small[6]!.texture }, lids: u.lids, halo: u.halo, open: u.open, time: u.time, aspect: u.aspect });
  develop.toneMapped = false;
  for (const m of [quad.material].flat()) m.dispose();
  const run = (m: T.ShaderMaterial, to: T.WebGLRenderTarget | null): void => { quad.material = m; renderer.setRenderTarget(to); renderer.render(screen, flat); };
  return {
    ...u,
    resize(w: number, h: number) { whole.setSize(w, h); small.forEach((t, i) => { const k = 4 << (i >> 1); t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }); u.pixel.value.set(1 / w, 1 / h); u.aspect.value = w / h; },
    async prepare(scene: T.Scene) {
      renderer.setRenderTarget(whole);
      const jobs = [renderer.compileAsync(scene, camera)];
      for (const material of [depth, blur, develop]) {
        quad.material = material;
        if (material === develop) renderer.setRenderTarget(null);
        jobs.push(renderer.compileAsync(screen, flat));
      }
      await Promise.all(jobs);
    },
    draw(scene: T.Scene, spare = 0) {
      const k = 2 + spare, levels = 4 - spare;
      soft.setSize(Math.max(1, Math.round(whole.width / k)), Math.max(1, Math.round(whole.height / k)));
      depth.uniforms.taps!.value = 14 - 4 * spare;
      renderer.setRenderTarget(whole); renderer.render(scene, camera); run(depth, soft);
      let from = soft.texture;
      for (let i = 0; i < levels; i++) {
        const a = small[i * 2]!, b = small[i * 2 + 1]!;
        blur.uniforms.cut!.value = i ? 0 : 1.0; blur.uniforms.map!.value = from; (blur.uniforms.dir!.value as T.Vector2).set(1 / a.width, 0); run(blur, b);
        blur.uniforms.cut!.value = 0; blur.uniforms.map!.value = b.texture; (blur.uniforms.dir!.value as T.Vector2).set(0, 1 / a.height); run(blur, a); from = a.texture;
      }
      for (let i = 0; i < 4; i++) develop.uniforms['b' + i]!.value = small[Math.min(i, levels - 1) * 2]!.texture;
      run(develop, null);
    },
    dispose() { for (const t of [whole, soft, ...small]) { t.depthTexture?.dispose(); t.dispose(); } for (const m of [blur, depth, develop]) m.dispose(); quad.geometry.dispose(); },
  };
}
