import * as T from 'three';

const QUAD = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** the frame's own tone: four samples a point, a little glow round the sky's edge and the moon, deep blue shadows kept open, fine grain */
export function picture(renderer: T.WebGLRenderer) {
  const hdr = { type: T.HalfFloatType, format: T.RGBAFormat } as const;
  const whole = new T.WebGLRenderTarget(1, 1, { ...hdr, samples: 4 });
  const small = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false }));
  const screen = new T.Scene(), flat = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2));
  quad.frustumCulled = false; screen.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>): T.ShaderMaterial => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false });
  const blur = pass(/* glsl */ `
    uniform sampler2D map; uniform vec2 dir; uniform float cut; varying vec2 vUv;
    void main() { vec3 c = vec3(0.); for (int i = -5; i <= 5; i++) { float f = float(i); c += max(min(texture2D(map, vUv + dir * f * 1.4).rgb, vec3(6.)) - cut, 0.) * exp(-f * f / 9.); } gl_FragColor = vec4(c / 5.2, 1.); }`,
  { map: { value: null }, dir: { value: new T.Vector2() }, cut: { value: 0 } });
  const time = { value: 0 }, bright = { value: .94 };
  const develop = pass(/* glsl */ `
    uniform sampler2D map, b0, b1; uniform float time, bright; varying vec2 vUv;
    /* a film's shoulder and toe (Hable's curve), so that the red strip keeps its colour */
    vec3 curve(vec3 x) { return ((x * (.22 * x + .03) + .002) / (x * (.22 * x + .30) + .06)) - .0333; }
    void main() {
      vec3 c = texture2D(map, vUv).rgb;
      c += texture2D(b0, vUv).rgb * .10 + texture2D(b1, vUv).rgb * .13;
      vec2 e = (vUv - vec2(.5, .47)) * vec2(1., .92);
      c *= 1. - .40 * smoothstep(.30, .86, length(e));
      c *= bright;
      float l = dot(c, vec3(.2126, .7152, .0722));
      c = mix(vec3(l), c, 1.13);
      c = curve(max(c, 0.) * 2.05) / curve(vec3(5.2));
      c = mix(c, c * c * (3. - 2. * c), .22);
      c = mix(c, c * vec3(.94, .985, 1.07), smoothstep(.30, .0, l));
      gl_FragColor = vec4(clamp(c, 0., 1.), 1.);
      gl_FragColor = sRGBTransferOETF(gl_FragColor);
      gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + mod(time * 60., 97.), vec2(12.99, 78.23))) * 43758.5) - .5) * .014;
    }`, { map: { value: whole.texture }, b0: { value: small[0]!.texture }, b1: { value: small[2]!.texture }, time, bright });
  develop.toneMapped = false;
  const run = (m: T.ShaderMaterial, to: T.WebGLRenderTarget | null): void => { quad.material = m; renderer.setRenderTarget(to); renderer.render(screen, flat); };
  return {
    time, bright,
    resize(w: number, h: number): void {
      whole.setSize(w, h);
      small.forEach((t, i) => { const k = i < 2 ? 5 : 16; t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); });
    },
    draw(scene: T.Scene, camera: T.Camera): void {
      renderer.setRenderTarget(whole); renderer.render(scene, camera);
      let from = whole.texture;
      for (const i of [0, 2]) {
        const a = small[i]!, b = small[i + 1]!;
        blur.uniforms.cut!.value = i ? 0 : .62; blur.uniforms.map!.value = from; (blur.uniforms.dir!.value as T.Vector2).set(1 / a.width, 0); run(blur, b);
        blur.uniforms.cut!.value = 0; blur.uniforms.map!.value = b.texture; (blur.uniforms.dir!.value as T.Vector2).set(0, 1 / a.height); run(blur, a);
        from = a.texture;
      }
      run(develop, null);
    },
    dispose(): void { for (const t of [whole, ...small]) t.dispose(); quad.geometry.dispose(); blur.dispose(); develop.dispose(); },
  };
}
