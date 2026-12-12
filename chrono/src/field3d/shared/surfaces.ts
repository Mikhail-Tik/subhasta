/* Metres, x/z plan, y up. Share the standard lighting, shadow, fog and output passes of the
   host scene. No reflection camera, textures, clock loop or network. The scene owns disposal.
   Surfaces are reconstructions (U): neither rainfall nor the water level is a historical claim. */
import * as THREE from 'three';
import { buildLanterns, type Frontages } from './lanterns';

export function surfaceWeather() {
  const uniforms = {
    surfTime: { value: 0 }, surfLight: { value: 1 }, surfWet: { value: 1 },
    surfSun: { value: new THREE.Vector3() },
  };
  return {
    uniforms,
    update(seconds: number, hour: number) {
      uniforms.surfTime.value = seconds;
      const a = (hour - 13) * Math.PI / 16;
      const high = Math.max(.025, Math.cos(a));
      uniforms.surfSun.value.set(-Math.sin(a), high, .68).normalize();
      uniforms.surfLight.value = Math.min(1, high * 1.25);
    },
    setWet(wet: boolean) { uniforms.surfWet.value = Number(wet); },
  };
}
type Weather = ReturnType<typeof surfaceWeather>;

/** Fragment helpers used by both the 1789 ground and the earlier field shaders.
 * Coordinates and distance to bank in metres. The clock must be the scene's own.
 * The stone sample packs reflectance, pooled water and the face gradient in xyzw. */
export const SURFACE_GLSL = /* glsl */ `
  float surfHash(vec2 p) {
    vec3 q = fract(p.xyx * vec3(.1031,.1030,.0973));
    q += dot(q,q.yzx+33.33);
    return fract((q.x+q.y)*q.z);
  }
  float surfNoise(vec2 p) {
    vec2 a=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(mix(surfHash(a),surfHash(a+vec2(1,0)),f.x),
               mix(surfHash(a+vec2(0,1)),surfHash(a+1.),f.x),f.y);
  }
  vec4 pavingSample(vec2 st) {
    vec2 footprint=fwidth(st);
    float detail=1.-smoothstep(.034,.34,max(footprint.x,footprint.y));
    float basin=surfNoise(st*vec2(.66,.54));
    vec2 warp=vec2(surfNoise(st*1.87),surfNoise(st.yx*2.21));
    vec2 row=st/vec2(.254,.178)+.198*warp;
    float course=surfHash(vec2(1.,floor(row.y)));
    row.x=row.x*(.94+course*.12)+course;
    vec2 id=floor(row), tile=fract(row)-.5;
    float hue=surfHash(id);
    vec2 bevel=max(abs(tile)-vec2(.34,.29)-.048*hue,0.);
    float rim=length(bevel*vec2(1.25,.9));
    float top=1.-smoothstep(.072,.17,rim);
    float fine=surfNoise(st*42.);
    float stone=(.54+.44*hue+.25*fine)*(.38+.62*top);
    // Water settles in the hollows and joints before covering the crowns.
    float wet=.62*basin+.21*warp.x+.12*warp.y+.05*fine;
    float low=wet+.075*(1.-top)*detail;
    float pooled=smoothstep(.56,.742,mix(low,.54,smoothstep(.28,1.52,length(footprint))));
    vec2 rough=(warp-.5)*.046+vec2(.025,-.03)*(hue-.5);
    vec2 slope=(sign(tile)*bevel*1.62*top+rough)*detail;
    return vec4(mix(.83,stone,detail)*(.87+.25*basin),pooled,slope);
  }
  vec3 cobbleFinish(vec3 base, vec2 worldXZ, float wetness) {
    vec4 stone=pavingSample(worldXZ);
    vec3 tint=base*(.26+.85*stone.x)*(1.-wetness*(.14+.36*stone.y));
    return mix(tint,vec3(.57,.66,.72),wetness*stone.y*.23);
  }
  vec2 riverNormal(vec2 worldXZ, float seconds) {
    vec2 st=worldXZ-vec2(.038,.145)*seconds;
    float span=length(fwidth(st));
    float wave=surfNoise(st*vec2(.86,2.28))-.5;
    float curl=surfNoise(st.yx*vec2(5.3,1.8)+wave)-.5;
    float coarse=1.-smoothstep(.19,.96,span), fine=1.-smoothstep(.04,.29,span);
    float rip=sin(24.*st.y+6.*st.x+wave*5.-seconds)*fine;
    curl+=.12*sin(36.*st.x+9.*st.y-2.*seconds+curl*11.)*fine;
    return vec2(wave*.14+curl*.05, wave*.17*coarse+curl*.26+.028*rip)*vec2(coarse,coarse);
  }
  float foamEdge(float distanceFromBank, float foamNoise) {
    float d=distanceFromBank;
    float rim=1.-smoothstep(.02,.24+.28*foamNoise,d);
    float broken=1.-smoothstep(.0,.17,abs(d-.24-.54*foamNoise));
    return clamp(rim*(.22+.78*smoothstep(.33,.68,foamNoise))+
      broken*.56*smoothstep(.42,.71,foamNoise),0.,1.);
  }
`;

const noise = /* glsl */ `
  varying vec3 surfPos;
  ${SURFACE_GLSL}
  // Box projection also covers the original untextured field3d masonry.
  vec2 surfPlane() {
    vec3 n=abs(cross(dFdx(surfPos),dFdy(surfPos)));
    return n.y>max(n.x,n.z) ? surfPos.xz : n.x>n.z ? surfPos.zy : surfPos.xy;
  }
`;

interface Finish {
  key: string; color: THREE.ColorRepresentation; roughness: number;
  tint: string; weather?: Weather; ripple?: string;
  normal?: string; polish?: string; reflection?: string;
}

function finish(f: Finish): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ color: f.color, roughness: f.roughness });
  // Different injected chunks share the same callback body; Three must key them separately.
  mat.customProgramCacheKey = () => 'field3d-' + f.key;
  mat.onBeforeCompile = (shader) => {
    if (f.weather) Object.assign(shader.uniforms, f.weather.uniforms);
    const bank = f.ripple ? 'varying float surfBank;' : '';
    shader.vertexShader = shader.vertexShader.replace('#include <common>', /* glsl */ `
      #include <common>
      varying vec3 surfPos;
      ${f.ripple ? 'uniform float surfTime; attribute float bankDistance;' : ''} ${bank}
    `).replace('#include <project_vertex>', /* glsl */ `
      ${f.ripple ?? ''}
      vec4 surfPoint=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        surfPoint=instanceMatrix*surfPoint;
      #endif
      surfPos=(modelMatrix*surfPoint).xyz;
      #include <project_vertex>
    `);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\n' + noise + bank +
        (f.weather ? 'uniform float surfTime, surfLight, surfWet; uniform vec3 surfSun;\n' : ''))
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + f.tint)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (f.polish ?? ''))
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (f.normal ?? ''))
      .replace('#include <opaque_fragment>', (f.reflection ?? '') + '\n#include <opaque_fragment>');
  };
  return mat;
}

/** Staggered ashlar with recessed joints, broad staining and low-frequency colour variation. */
export function stoneMaterial(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return finish({ key: 'ashlar', color, roughness: .87, tint: /* glsl */ `
    vec2 st=surfPlane();
    vec2 block=st/vec2(.74,.35);
    float pixelSpan=length(fwidth(block));
    block.x+=.5*mod(floor(block.y),2.);
    vec2 inset=(.5-abs(fract(block)-.5))*vec2(.74,.35);
    float joint=smoothstep(.001,.017,min(inset.x,inset.y));
    float wear=surfNoise(st*1.1)*.17+surfNoise(st*7.)*.13;
    float shade=.67+.23*surfHash(floor(block))+wear;
    diffuseColor.rgb*=mix(.98,shade*(.71+.29*joint),1.-smoothstep(.15,1.1,pixelSpan));
    float stain=surfNoise(st*vec2(1.7,.23)+.18*wear);
    diffuseColor.rgb*=(.82+.19*surfNoise(surfPos.xz*.22+surfPos.y*.15))*(.84+.26*stain);
    diffuseColor.rgb*=.74+.26*smoothstep(-.85,3.1,surfPos.y+1.33*stain);
    diffuseColor.rgb*=mix(vec3(.66,.69,.59),vec3(1.),smoothstep(-2.,.66,surfPos.y+wear));
  ` });
}

export function woodMaterial(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return finish({ key: 'grain', color, roughness: .77, tint: /* glsl */ `
    vec2 st=surfPlane();
    float grain=st.x+surfNoise(st*vec2(2.,.47))*.046;
    float strand=surfNoise(vec2(grain*83.,st.y*.94));
    float plank=surfHash(vec2(floor(st.x*5.),floor(st.y*.26)));
    diffuseColor.rgb*=.73+.26*plank+mix(.13,.3*strand,1.-smoothstep(.01,.065,fwidth(grain)));
  ` });
}

// View-dependent sky, silhouette and sun glint. A single pass and no capture textures.
// The horizon is an approximation, not the silhouette of a particular recorded building.
const reflection = /* glsl */ `
  vec3 eye=normalize(vViewPosition);
  float fresnel=pow(1.-clamp(dot(normal,eye),0.,1.),3.7);
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  vec3 horizon=mix(vec3(.42,.22,.12),vec3(.73,.77,.78),surfLight);
  vec3 sky=mix(horizon,vec3(.135,.31,.47),smoothstep(.0,.64,ray.y))*(.10+.9*surfLight);
  float sparkle=pow(max(0.,dot(ray,surfSun)),162.)*surfLight;
  float silhouette=.07+.13*surfNoise(ray.xz*15.);
  sky*=.44+.56*smoothstep(silhouette-.06,silhouette+.09,ray.y);
  outgoingLight=mix(outgoingLight,sky+totalSpecular+sparkle*vec3(.66,.48,.31),
                     reflectivityWet*(.16+.76*fresnel));
`;

export function cobbleMaterial(weather: Weather): THREE.MeshStandardMaterial {
  return finish({ key: 'cobbles', color: 0xada79d, roughness: .86, weather, reflection,
    tint: /* glsl */ `
      vec2 st=surfPos.xz;
      vec4 paving=pavingSample(st);
      float puddle=surfWet*paving.y;
      float damp=surfWet*.38+.62*puddle;
      diffuseColor.rgb*=paving.x*(1.-damp*.57);
      float reflectivityWet=.31*damp+.62*puddle;
    `,
    polish: 'roughnessFactor=mix(roughnessFactor,.125,damp);',
    normal: /* glsl */ `
      vec2 slope=paving.zw*(1.-.96*puddle);
      slope+=sin(st.yx*vec2(18.,23.)+surfTime*2.1)*.019*puddle*
             (1.-smoothstep(.03,.17,length(fwidth(st))));
      normal=normalize(normal+mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
    `,
  });
}

// Distance to an arbitrary closed bank in local metres, positive inside. Evaluated once on
// the CPU, avoiding one fragment shader loop per shoreline edge for every rendered pixel.
function distanceToBank(p: THREE.Vector2[], x: number, z: number): number {
  let inside = false, d2 = Infinity;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    const dx = b.x - a.x, dz = b.y - a.y, u = x - a.x, v = z - a.y;
    if ((a.y > z) !== (b.y > z) && u < v * dx / dz) inside = !inside;
    const t = THREE.MathUtils.clamp((u * dx + v * dz) / (dx * dx + dz * dz || 1), 0, 1);
    d2 = Math.min(d2, (u - t * dx) ** 2 + (v - t * dz) ** 2);
  }
  return (inside ? 1 : -1) * Math.sqrt(d2);
}

/** The water patch follows a perimeter, optionally leaving a dry island. A still backwater
 *  has smaller waves and a muddier tint than a river. Caller places the mesh at its level. */
export function waterSurface(weather: Weather, perimeter: THREE.Vector2[], island?: THREE.Vector2[]): THREE.Mesh {
  const box = new THREE.Box2().setFromPoints(perimeter);
  const size = box.getSize(new THREE.Vector2()), mid = box.getCenter(new THREE.Vector2());
  const segments = (length: number) => Math.min(160, Math.max(8, Math.ceil(length)));
  const grid = new THREE.PlaneGeometry(size.x, size.y, segments(size.x), segments(size.y))
    .rotateX(-Math.PI / 2).translate(mid.x, 0, mid.y);
  const points = grid.getAttribute('position'), d = new Float32Array(points.count);
  for (let i = 0; i < d.length; i++) {
    const x = points.getX(i), z = points.getZ(i);
    d[i] = distanceToBank(perimeter, x, z);
    if (island) d[i] = Math.min(d[i], -distanceToBank(island, x, z));
  }
  grid.setAttribute('bankDistance', new THREE.BufferAttribute(d, 1));
  const material = finish({
    key: island ? 'moat' : 'river', color: island ? 0x626d51 : 0x47696b, roughness: .23, weather, reflection,
    ripple: /* glsl */ `
      surfBank=bankDistance;
      float swell=sin(position.x*.85+position.z*.37-surfTime*1.24)
                 +.56*sin(position.z*.58-position.x*.67-surfTime*.83);
      transformed.y+=swell*smoothstep(0.,1.9,bankDistance)*${island ? '.018' : '.058'};
    `,
    tint: /* glsl */ `
      if (surfBank<0.) discard;
      vec2 flow=surfPos.xz-vec2(.042,.16)*surfTime;
      float footprint=length(fwidth(flow));
      float eddy=mix(surfNoise(flow*vec2(.8,2.8)),.5,smoothstep(.22,1.1,footprint));
      float rip=mix(surfNoise(flow*vec2(2.8,7.4)+eddy),.5,smoothstep(.09,.40,footprint));
      float shallows=1.-smoothstep(0.,2.4,surfBank);
      float froth=foamEdge(surfBank,.54*rip+.46*eddy);
      vec2 wind=riverNormal(surfPos.xz,surfTime)*${island ? '.77' : '1.'};
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.14,.12,.073),.55*shallows)*(.59+.38*eddy+.24*rip);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.73,.63),froth*.84);
      float reflectivityWet=(.78+.2*eddy)*(1.-.42*shallows)*(1.-froth*.87);
    `,
    normal: /* glsl */ `
      normal=normalize(normal+mat3(viewMatrix)*vec3(wind.x,0.,wind.y));
    `,
  });
  return new THREE.Mesh(grid, material);
}

const reach = 350, nearShore = 62, farShore = 137;
function strip(x0: number, x1: number): THREE.Vector2[] {
  return [new THREE.Vector2(x0, -reach), new THREE.Vector2(x1, -reach),
          new THREE.Vector2(x1, reach), new THREE.Vector2(x0, reach)];
}

function quay(parent: THREE.Group) {
  const wall = new THREE.InstancedMesh(new THREE.BoxGeometry(), stoneMaterial(0xbba887), 4);
  let i = 0;
  for (const x of [nearShore - .45, farShore + .45]) {
    wall.setMatrixAt(i++, new THREE.Matrix4().makeScale(.9, 5, 2 * reach).setPosition(x, -1.85, 0));
    wall.setMatrixAt(i++, new THREE.Matrix4().makeScale(1.06, .17, 2 * reach).setPosition(x, .72, 0));
  }
  wall.receiveShadow = true;
  parent.add(wall);
}

interface Castle extends Frontages { moat: THREE.Vector2[]; body: THREE.Vector2[]; floor: number }

/** Seven draws at the Bastille including lanterns and smoke, three at the parvis. Existing fortress supplies the dry bed. */
export function buildSurfaces(parent: THREE.Group, castle?: Castle) {
  const weather = surfaceWeather();
  // ShapeGeometry lies in XY: invert z before rotating, preserving the plan's handedness.
  const xy = (points: THREE.Vector2[]) => points.map(p => new THREE.Vector2(p.x, -p.y));
  const ground = new THREE.Shape(xy(strip(-reach, castle ? reach : nearShore)));
  const shapes = [ground];
  if (castle) {
    ground.holes.push(new THREE.Path(xy(castle.moat)));
    shapes.push(new THREE.Shape(xy(castle.body)));
  } else {
    shapes.push(new THREE.Shape(xy(strip(farShore, reach))));
    quay(parent);
  }
  const street = new THREE.Mesh(new THREE.ShapeGeometry(shapes).rotateX(-Math.PI / 2), cobbleMaterial(weather));
  const water = waterSurface(weather, castle?.moat ?? strip(nearShore, farShore), castle?.body);
  water.position.y = castle ? castle.floor + .19 : -2.65;
  street.receiveShadow = water.receiveShadow = true;
  parent.add(street, water);
  const lights = castle ? buildLanterns(parent, castle) : undefined;
  return {
    update(seconds: number, hour: number) {
      weather.update(seconds, hour);
      lights?.update(seconds, weather.uniforms.surfLight.value, weather.uniforms.surfWet.value);
    },
    setWet(wet: boolean) {
      weather.setWet(wet);
      water.visible = !castle || wet;
    },
  };
}
