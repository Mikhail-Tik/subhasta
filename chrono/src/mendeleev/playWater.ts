import * as T from 'three';
import { clear } from './finish';

// In scene units: 2.2 mm above the cloth. Leave the pool almost level
// through the middle, then turn it into the wetted fibres at the edge.
const surface = .022;
function lens(radius: number): T.BufferGeometry {
  const rings = 16, sides = 104, v: number[] = [0, surface, 0], ix: number[] = [];
  for (let j = 1; j <= rings; j++) {
    const radial = Math.sin(j / rings * Math.PI * .5);
    const height = .0006 + (surface - .0006) * Math.pow(Math.max(0, 1 - radial ** 15), .78);
    for (let i = 0; i < sides; i++) {
      const a = i / sides * Math.PI * 2;
      const w = radius * (1 + .087 * Math.sin(a * 2 + 1) + .065 * Math.sin(a * 3 + 2.4)
        + .019 * Math.sin(a * 7) + .013 * Math.sin(a * 11 + 1) + .006 * Math.sin(a * 17));
      v.push(Math.cos(a) * w * radial, height, Math.sin(a) * w * radial);
      const k = (j - 1) * sides + 1, m = k + i, n = k + (i + 1) % sides;
      if (j === 1) ix.push(0, n, m);
      else ix.push(m - sides, n - sides, m, n - sides, n, m);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(v, 3));
  geometry.setIndex(ix);
  geometry.computeVertexNormals();
  return geometry;
}

export function playWater(scene: T.Scene, POND: T.Vector3, WET: number) {
  const drops = { value: Array.from({ length: 4 }, () => new T.Vector4()) };
  const wet = clear({ tint: 0x6c989f, thin: .19, edge: .54, rough: .035 });
  wet.envMapIntensity = 1.1;
  const was = wet.onBeforeCompile;
  wet.onBeforeCompile = (s, r) => {
    was.call(wet, s, r);
    s.uniforms.drops = drops;
    s.fragmentShader = s.fragmentShader
      .replace('varying vec3 vL, vW;', 'varying vec3 vL, vW; uniform vec4 drops[4];')
      .replace('#include <normal_fragment_maps>', `
        vec3 nw = unit3((vec4(normal, 0.) * viewMatrix).xyz);
        vec2 g = vec2(0.);
        for (int i = 0; i < 4; i++) {
          vec4 d = drops[i];
          if (d.z <= .0001) continue;
          vec2 v = vW.xz - d.xy;
          float q = length(v);
          g += v / max(q, .004) * cos(q * 138. - time * d.w) * d.z * exp(-q * 8.);
        }
        g += (vec2(n3(vec3(vW.xz * 13., time * .5)), n3(vec3(vW.zx * 13. + 7., time * .5))) - .5) * .025;
        nw = unit3(nw + vec3(g.x, 0., g.y));
        normal = unit3((viewMatrix * vec4(nw, 0.)).xyz);`)
      .replace('gl_FragColor = vec4(outgoingLight * (1. - f * .9) + body, a);', `
        /* The cloth stays visible through the water. Glints of the cool
           window fragment around the wake and the thin contact line. */
        vec3 ray = reflect(-V, nw);
        float windowLine = ray.y + .18 * ray.x - .47;
        float wake = min(1., length(g) * 4.);
        float sky = smoothstep(.12, .73, ray.y);
        float band = exp(-windowLine * windowLine * 560.);
        float lip = 1. - smoothstep(.002, .012, vL.y);
        float contact = smoothstep(.0006, .006, vL.y);
        vec3 light = vec3(.39,.71,.89) * (.003 + .007 * sky + .021 * rim);
        light += vec3(.80,.91,1.) * (band * (.012 + .44 * wake + .26 * lip)
          + .088 * wake + lip * (.006 + .066 * sky + .03 * rim));
        float day = .14 + .86 * clamp(glow.r / 260., 0., 1.);
        gl_FragColor = vec4(outgoingLight * .77 + light * day, a) * contact;`);
  };
  const pond = new T.Mesh(lens(WET), wet);
  pond.position.copy(POND); pond.renderOrder = 3; scene.add(pond);

  // One draw call. Each bubble swells beside the metal and breaks at the surface.
  const count = 40, gas = new T.InstancedBufferGeometry(), quad = new T.PlaneGeometry(2, 2);
  gas.index = quad.index; gas.setAttribute('position', quad.getAttribute('position'));
  const sphere = new T.InstancedBufferAttribute(new Float32Array(count * 4), 4).setUsage(T.DynamicDrawUsage);
  gas.setAttribute('sphere', sphere);
  const film = new T.ShaderMaterial({
    transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 sphere;
      varying vec2 at;
      void main() {
        at = position.xy;
        vec4 p = viewMatrix * vec4(sphere.xyz, 1.);
        p.xy += position.xy * sphere.w;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader: `
      varying vec2 at;
      void main() {
        float r2 = dot(at, at);
        if (r2 > 1.) discard;
        float edge = smoothstep(.33, .88, r2);
        vec2 glint = at - vec2(.34,.47);
        float shine = exp(-dot(glint,glint) * 16.);
        vec3 light = vec3(.28,.63,.78) * (.42 + edge) + vec3(2.8,2.5,1.9) * shine;
        gl_FragColor = vec4(light, (.19 + .62 * edge + .61 * shine) * (1. - smoothstep(.82,1.,r2)));
      }`,
  });
  const foam = new T.Mesh(gas, film);
  foam.visible = false; foam.frustumCulled = false; foam.renderOrder = 4; scene.add(foam);
  function bubbles(t: number, chip: T.Vector3, a: number, ball: T.Vector3, b: number) {
    let n = 0;
    for (let i = 0; i < count; i++) {
      const lithium = i < 15, origin = lithium ? chip : ball, activity = lithium ? a : b;
      if (activity <= .001) continue;
      const h = i * 2.39996, seed = .5 + .5 * Math.sin(i * 331.23);
      const phase = t * (lithium ? 1.3 : 2.4) * (.84 + .51 * seed) + i * .618;
      const u = phase - Math.floor(phase), radius = .025 + u * (.033 + .045 * seed);
      const r = activity * (.004 + .009 * seed) * Math.sin(Math.PI * u);
      const x = origin.x + radius * Math.cos(h), z = origin.z + radius * Math.sin(h);
      if ((x - POND.x) ** 2 + (z - POND.z) ** 2 > (WET * .81) ** 2) continue;
      sphere.setXYZW(n++, x, surface + r * .51, z, r);
    }
    gas.instanceCount = n; foam.visible = pond.visible && n > 0;
    if (n) sphere.needsUpdate = true;
  }
  return { pond, drops, bubbles };
}
