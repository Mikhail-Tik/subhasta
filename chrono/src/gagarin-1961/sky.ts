import * as T from 'three';
import { Earth } from '../globe/earth';
import { snowLine } from '../core/season';
import { D2R, EARTH_KM, llToVec } from '../core/math';
import { orbit, sunlight } from './orbit';
import { cover } from './cloud-cover';

// A repeatable source of filtered noise for the cloud edges, not a sky map.
function field(bytes: Uint8Array, width: number) {
  const map = new T.DataTexture(bytes, width, bytes.length / width, T.RedFormat);
  map.magFilter = map.minFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
function turbulence() {
  let seed = 19610412;
  const data = new Uint8Array(512 * 512);
  for (let i = 0; i < data.length; i++) {
    seed = Math.imul(seed, 1664525) + 1013904223;
    data[i] = seed >>> 24;
  }
  const tex = field(data, 512);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipMapLinearFilter;
  return tex;
}

// Render the actual atlas in its own scale (one unit = Earth radius). The
// optical pass uses the same rays, extending beyond the mesh at the limb.
export async function makeSky(renderer: T.WebGLRenderer, base: string) {
  const earth = new Earth();
  await earth.build(renderer, base, null, false, () => {});
  const scene = new T.Scene();
  scene.add(earth.mesh);
  const camera = new T.PerspectiveCamera(24, 1, .001, 3);
  const target = new T.WebGLRenderTarget(896, 896);
  const sun = earth.uniforms.sun.value as T.Vector3;
  earth.uniforms.camP.value = camera.position;
  earth.uniforms.snowLine.value = snowLine(102);
  earth.uniforms.haze.value.set(.085, .26, .52);
  earth.uniforms.saturation.value = .86;
  earth.uniforms.exposure.value = 1.24;
  const eye = new T.Matrix3();
  const material = new T.ShaderMaterial({
    uniforms: {
      earthMap: { value: target.texture }, sun: { value: sun }, eye: { value: eye },
      cam: { value: camera.position }, noiseMap: { value: turbulence() },
      weather: { value: field(Uint8Array.from(cover.flat(), x => Math.round(x * .255)), cover[0].length) },
      halfSide: { value: Math.tan(camera.fov * D2R / 2) },
    },
    vertexShader: /* glsl */ `
      varying vec2 st;
      void main(){st = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);}
    `,
    fragmentShader: atmosphere,
  });
  const up = new T.Vector3(), east = new T.Vector3(), north = new T.Vector3(), aim = new T.Vector3();
  function draw(seconds: number) {
    const { lat, lng, km, dip } = orbit(seconds);
    sun.fromArray(sunlight(seconds));
    up.fromArray(llToVec(lat, lng));
    east.fromArray(llToVec(0, lng + 90));
    north.crossVectors(up, east);
    camera.position.copy(up).multiplyScalar(1 + km / EARTH_KM);
    // Reconstructed attitude, looking south-south-east. Slow roll about the sightline.
    const bearing = 166 * D2R, depression = dip + 2.4 * D2R;
    aim.copy(north).multiplyScalar(Math.cos(bearing)).addScaledVector(east, Math.sin(bearing))
      .multiplyScalar(Math.cos(depression)).addScaledVector(up, -Math.sin(depression));
    camera.up.copy(up);
    camera.lookAt(aim.add(camera.position));
    camera.rotateZ((12 + seconds * .23) * D2R);
    camera.updateMatrixWorld();
    eye.setFromMatrix4(camera.matrixWorld);
    earth.update(camera, km);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
  }
  return { material, draw, earth };
}

const atmosphere = /* glsl */ `
varying vec2 st;
uniform sampler2D earthMap, weather, noiseMap;
uniform vec3 cam, sun;
uniform mat3 eye;
uniform float halfSide;

float grain(vec2 p) { return texture2D(noiseMap, p/512.).r - .5; }
float cloud(vec2 p, float cover) {
  mat2 R = mat2(1.76,1.03,-1.03,1.76);
  vec2 q = p * .030;
  q += vec2(grain(q*.38),grain(q*.38+63.)) * 1.4;
  float a = grain(q);
  float sum = a;
  for(int j=1; j<7; j++) {
    q = R*q + 19.;
    sum += grain(q)*exp2(-.68*float(j));
  }
  // Approximate the fraction of sky covered in a reanalysis cell, with
  // a broken lower deck and finer filaments. No observation of individual clouds.
  return smoothstep(.42, .69, cover + sum*.54);
}

void main(){
  vec2 uv = st * 2. - 1.;
  vec3 ray = eye * normalize(vec3(uv * halfSide, -1.));
  float b = dot(cam,ray);
  float h = (length(cam - b*ray) - 1.)*6371.;
  vec3 col = vec3(.001,.0014,.003);
  if (h < 0.) {
    vec3 p = cam + ray * (-b - sqrt(max(0., b*b-dot(cam,cam)+1.)));
    vec3 normal = normalize(p);
    float slant = max(.001, -dot(normal, ray));
    vec3 ground = texture2D(earthMap,st).rgb;
    // Local tangent map in km, fixed to the ground at 60 N, 120 E.
    vec3 ex = vec3(-.8660254,0.,.5), ny = vec3(.4330127,.5,.75);
    vec2 xy = vec2(dot(p,ex),dot(p,ny))*6371.;
    vec2 light = vec2(dot(sun,ex),dot(sun,ny));
    vec2 cell = vec2((degrees(atan(-p.z,p.x))/1.875 - 42. + .5)/47.,
                     ((75.235 - degrees(asin(p.y)))/1.9046 + .5)/16.);
    float cover = texture2D(weather,cell).r;
    float c = cloud(xy,cover);
    float shade = cloud(xy+light*6.,cover);
    float crest = clamp((c - cloud(xy+light*1.4,cover))*.62, -.23,.35);
    float detail = grain(xy*.29)*.16 + grain(xy*.97)*.09 + grain(xy*2.8)*.06;
    float cirrus = smoothstep(.15,.53, grain(xy*vec2(.016,.07))*.58 + grain(xy*vec2(.07,.26))*.24 + .22*cover);
    float irradiance = smoothstep(-.1,.68,dot(normal,sun));
    vec3 top = mix(vec3(.37,.53,.74),vec3(1.,.998,.97),.48 + c*.53 + crest + detail);
    col = ground * (1. - .66*shade) * vec3(.53,.74,.94);
    col = mix(col,top*(.45+.75*irradiance),smoothstep(.0,1.,c));
    col = mix(col,vec3(.88,.94,1.),cirrus*.5);
    float air = exp(-slant*10.);
    col = mix(col,vec3(.17,.50,.91),.11 + .75*air);
    col += vec3(.33,.32,.25)*exp(-slant*37.);
  }
  // Optical depth is a function of the ray's tangent altitude in kilometres.
  vec3 rim = vec3(.012,.08,.44)*exp(-max(h,0.)/15.)
           + vec3(.04,.55,1.35)*exp(-max(h,0.)/6.)
           + vec3(1.15,1.6,1.9)*exp(-abs(h)/1.9);
  col = mix(col,rim,smoothstep(-2.,.05,h));
  col += vec3(.16,.34,.53)*exp(-abs(h)/6.);
  col += vec3(.027,.021,.086)*exp(-abs(h-18.)/13.);
  col *= 1.-.22*smoothstep(.58,.99,length(uv));
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`;
