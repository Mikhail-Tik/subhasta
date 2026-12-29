import * as T from 'three';

const QUAD = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';

/** how the day is printed: four samples a point, a little glow, the same curve as the Blender picture it was composed by (AgX), fine grain */
export function picture(renderer: T.WebGLRenderer) {
  const hdr = { type: T.HalfFloatType, format: T.RGBAFormat } as const, whole = new T.WebGLRenderTarget(1, 1, { ...hdr, samples: 4 }), small = [0, 1, 2, 3].map(() => new T.WebGLRenderTarget(1, 1, { ...hdr, depthBuffer: false }));
  const screen = new T.Scene(), flat = new T.Camera(), quad = new T.Mesh(new T.PlaneGeometry(2, 2)); quad.frustumCulled = false; screen.add(quad);
  const pass = (fragmentShader: string, uniforms: Record<string, T.IUniform>): T.ShaderMaterial => new T.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
  const blur = pass('uniform sampler2D map; uniform vec2 dir; uniform float cut; varying vec2 vUv; void main() { vec3 c = vec3(0.); for (int i = -5; i <= 5; i++) { float f = float(i); c += max(min(texture2D(map, vUv + dir * f * 1.4).rgb, vec3(8.)) - cut, 0.) * exp(-f * f / 9.); } gl_FragColor = vec4(c / 5.2, 1.); }', { map: { value: null }, dir: { value: new T.Vector2() }, cut: { value: 0 } });
  const time = { value: 0 }, bright = { value: 1.14 };
  const develop = pass(/* glsl */ `
    uniform sampler2D map, b0, b1; uniform float time, bright; varying vec2 vUv;
    vec3 agx(vec3 c) {
      const mat3 a = mat3(vec3(.6274, .0691, .0164), vec3(.3293, .9195, .0880), vec3(.0433, .0113, .8956)), z = mat3(vec3(1.6605, -.1246, -.0182), vec3(-.5876, 1.1329, -.1006), vec3(-.0728, -.0083, 1.1187));
      const mat3 i = mat3(vec3(.856627153315983, .137318972929847, .11189821299995), vec3(.0951212405381588, .761241990602591, .0767994186031903), vec3(.0482516061458583, .101439036467562, .811302368396859));
      const mat3 o = mat3(vec3(1.1271005818144368, -.1413297634984383, -.14132976349843826), vec3(-.11060664309660323, 1.157823702216272, -.11060664309660294), vec3(-.016493938717834573, -.016493938717834257, 1.2519364065950405));
      c = i * (a * c); c = clamp((log2(max(c, 1e-10)) + 12.47393) / 16.5, 0., 1.);
      vec3 x2 = c * c, x4 = x2 * x2; c = 15.5 * x4 * x2 - 40.14 * x4 * c + 31.96 * x4 - 6.868 * x2 * c + .4298 * x2 + .1191 * c - .00232;
      c = pow(max(c, 0.), vec3(1.22)); c = mix(vec3(dot(c, vec3(.2126, .7152, .0722))), c, 1.24);                     /* the look the Blender picture was printed with */
      return clamp(z * pow(max(o * c, 0.), vec3(2.2)), 0., 1.);
    }
    void main() {
      vec3 c = texture2D(map, vUv).rgb; c += texture2D(b0, vUv).rgb * .06 + texture2D(b1, vUv).rgb * .05;
      vec2 e = (vUv - vec2(.5, .5)) * vec2(1., .9); c *= bright * (1. - .22 * smoothstep(.36, .86, length(e)));
      gl_FragColor = sRGBTransferOETF(vec4(agx(c), 1.)); gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy + mod(time * 60., 97.), vec2(12.99, 78.23))) * 43758.5) - .5) * .012;
    }`, { map: { value: whole.texture }, b0: { value: small[0]!.texture }, b1: { value: small[2]!.texture }, time, bright });
  const run = (m: T.ShaderMaterial, to: T.WebGLRenderTarget | null): void => { quad.material = m; renderer.setRenderTarget(to); renderer.render(screen, flat); };
  return {
    time, bright,
    resize(w: number, h: number): void { whole.setSize(w, h); small.forEach((t, i) => { const k = i < 2 ? 5 : 16; t.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }); },
    draw(scene: T.Scene, camera: T.Camera): void {
      renderer.setRenderTarget(whole); renderer.render(scene, camera); let from = whole.texture;
      for (const i of [0, 2]) {
        const a = small[i]!, b = small[i + 1]!, d = blur.uniforms.dir!.value as T.Vector2;
        blur.uniforms.cut!.value = i ? 0 : 1.1; blur.uniforms.map!.value = from; d.set(1 / a.width, 0); run(blur, b);
        blur.uniforms.cut!.value = 0; blur.uniforms.map!.value = b.texture; d.set(0, 1 / a.height); run(blur, a); from = a.texture;
      }
      run(develop, null);
    },
    dispose(): void { for (const t of [whole, ...small]) t.dispose(); quad.geometry.dispose(); blur.dispose(); develop.dispose(); },
  };
}
