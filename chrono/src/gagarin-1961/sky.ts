import * as T from 'three';
import { Earth } from '../globe/earth';
import { snowLine } from '../core/season';
import { D2R, EARTH_KM, llToVec } from '../core/math';
import { orbit, sunlight } from './orbit';
import terrain from './yakutia.png?url';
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
  const relief = await new T.TextureLoader().loadAsync(terrain);
  relief.anisotropy = 8;
  const scene = new T.Scene();
  scene.add(earth.mesh);
  const camera = new T.PerspectiveCamera(24, 1, .001, 3);
  const target = new T.WebGLRenderTarget(832, 832);
  const sun = earth.uniforms.sun.value as T.Vector3;
  earth.uniforms.camP.value = camera.position;
  earth.uniforms.snowLine.value = snowLine(102);
  earth.uniforms.haze.value.set(.032, .136, .275);
  earth.uniforms.saturation.value = .86;
  earth.uniforms.exposure.value = 1.09;
  const eye = new T.Matrix3();
  const material = new T.ShaderMaterial({
    uniforms: {
      relief: { value: relief }, earthMap: { value: target.texture }, sun: { value: sun }, eye: { value: eye },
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
    // Reconstructed attitude, looking south-east. Slow roll about the sightline.
    const bearing = 135 * D2R, depression = dip + 3.1 * D2R;
    aim.copy(north).multiplyScalar(Math.cos(bearing)).addScaledVector(east, Math.sin(bearing))
      .multiplyScalar(Math.cos(depression)).addScaledVector(up, -Math.sin(depression));
    camera.up.copy(up);
    camera.lookAt(aim.add(camera.position));
    camera.rotateZ((14 + seconds * .155) * D2R);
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
uniform sampler2D earthMap, relief, weather, noiseMap;
uniform vec3 cam, sun;
uniform mat3 eye;
uniform float halfSide;

float grain(vec2 p) { return texture2D(noiseMap, p/512.).r - .5; }
float cloud(vec2 p, float cover) {
  mat2 R = mat2(1.76,1.03,-1.03,1.76);
  vec2 q = p * .043;
  q += vec2(grain(q*.38),grain(q*.38+63.)) * 1.4;
  float a = grain(q);
  float sum = a;
  for(int j=1; j<7; j++) {
    q = R*q + 19.;
    sum += grain(q)*exp2(-.68*float(j));
  }
  // Approximate the fraction of sky covered in a reanalysis cell, with
  // a broken lower deck and finer filaments. No observation of individual clouds.
  return smoothstep(.27,.81, cover + sum*.64 + .13*grain(p*.33));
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
    vec2 ll = degrees(vec2(atan(-p.z,p.x),asin(p.y)));
    vec2 tile = (ll-vec2(106.,48.))/vec2(45.,20.);
    vec3 bed = texture2D(relief,tile).rgb;
    vec2 edge = min(tile,1.-tile);
    float land = smoothstep(.0,.06,min(edge.x,edge.y))*smoothstep(.001,.024,bed.x);
    float cover = texture2D(weather,cell).r;
    // Intersect a second sphere at the reconstructed cloud height. At this
    // grazing angle even a few km separate the bright crest from its shadow.
    float r = 1.+4./6371.;
    vec3 upper = (cam + ray * (-b - sqrt(max(0.,b*b-dot(cam,cam)+r*r)))) / r;
    vec2 high = 6371.*vec2(dot(upper,ex), dot(upper,ny));
    float c = cloud(high,cover);
    float shade = cloud(xy+light*6.,cover);
    float crest = clamp((c - cloud(high+light*2.6,cover))*.85, -.45,.38);
    float detail = grain(high*.12)*.23 + grain(high*.38)*.16 + grain(high*.85)*.13 + grain(high*2.8)*.18;
    float cirrus = smoothstep(.23,.53, grain(xy*vec2(.016,.07))*.58 + grain(xy*vec2(.07,.26))*.24 + .22*cover);
    float irradiance = smoothstep(-.1,.68,dot(normal,sun));
    vec3 top = mix(vec3(.17,.32,.56),vec3(1.,.997,.94),.34 + c*.48 + crest + detail);
    col = pow(ground,vec3(1.22)) * (1. - .68*shade) * vec3(.51,.65,.84);
    col *= .88 + .28*grain(xy*.31)+.23*grain(xy*.7);
    // ETOPO1 height and directional slope. Preserve the dark taiga between
    // snowy ridges. NE centre lines are intentionally wider than a pixel.
    float ridge = (bed.g-.502)*2.;
    float cold = .16+bed.r*1.38 + .17*grain(xy*.28) + .25*grain(xy*.067);
    vec3 snow = mix(vec3(.09,.135,.165),vec3(.93,.96,.99),clamp(cold + ridge*1.18,0.,1.));
    vec2 dx=vec2(.00037,.00083);
    float lena=max(max(texture2D(relief,tile+dx*vec2(1,0)).b,texture2D(relief,tile-dx*vec2(1,0)).b),
                   max(texture2D(relief,tile+dx*vec2(0,1)).b,texture2D(relief,tile-dx*vec2(0,1)).b));
    vec3 valley=mix(snow,vec3(.90,1.02,1.13),smoothstep(.035,.52,max(bed.b,lena*.59)));
    col = mix(col,(valley*.9+ground*.13)*(.99-.69*shade)*vec3(.88,.94,1.),land);
    col += vec3(.009,.036,.065);
    col = mix(col,top*(.43+.64*irradiance),smoothstep(.0,1.,c));
    col = mix(col,vec3(.88,.94,1.),cirrus*.29);
    float air = exp(-slant*10.);
    col = mix(col,vec3(.093,.32,.65),.04 + .88*air);
    col += vec3(.46,.44,.34)*exp(-slant*37.);
  }
  // Optical depth is a function of the ray's tangent altitude in kilometres.
  vec3 rim = vec3(.008,.061,.37)*exp(-max(h,0.)/15.)
           + vec3(.04,.55,1.35)*exp(-max(h,0.)/6.)
           + vec3(1.15,1.6,1.9)*exp(-abs(h)/1.9);
  col = mix(col,rim,smoothstep(-2.,.05,h));
  col += vec3(.16,.34,.53)*exp(-abs(h)/6.);
  col += vec3(.014,.011,.06)*exp(-abs(h-18.)/13.);
  col *= 1.-.22*smoothstep(.58,.99,length(uv));
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`;
