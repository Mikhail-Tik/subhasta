/* Metres, x/z plan, y up. Share the standard lighting, shadow, fog and output passes of the
   host scene. No reflection camera, textures, clock loop or network. The scene owns disposal.
   Surfaces are reconstructions (U): neither rainfall nor the water level is a historical claim. */
import * as THREE from 'three';
import { NOISE_GLSL } from './finish';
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
  ${NOISE_GLSL}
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
  vec2 riverNormal(vec2 worldXZ, float seconds) {
    vec2 st=worldXZ-vec2(.038,.145)*seconds;
    float span=length(fwidth(st));
    float wave=surfNoise(st*vec2(.86,2.28))-.5;
    float curl=surfNoise(st.yx*vec2(5.3,1.8)+wave)-.5;
    float coarse=1.-smoothstep(.19,.96,span), fine=1.-smoothstep(.04,.29,span);
    float rip=sin(24.*st.y+6.*st.x+wave*5.-seconds)*fine;
    curl+=.12*sin(36.*st.x+9.*st.y-2.*seconds+curl*11.)*fine;
    // Crossing wave trains travel at different phase speeds. The slope of
    // each long wave persists after the short capillary pattern filters out.
    vec2 slope=vec2(wave*.14+curl*.05, wave*.17*coarse+curl*.26+.028*rip)*coarse;
    // Bent and in patches: two even trains would weave a waffle over the
    // whole river when it is seen from above.
    float bend=surfNoise(worldXZ*.043+vec2(.02,.05)*seconds), gust=surfNoise(worldXZ*.019-vec2(.03,.01)*seconds+9.);
    float a=cos(dot(worldXZ,vec2(.85,.37))-seconds*1.24+9.*bend)*(.25+1.1*gust);
    float b=cos(dot(worldXZ,vec2(-.67,.58))-seconds*.83-7.*bend)*(1.25-gust);
    slope-=(a*vec2(.044,.019)+b*vec2(-.021,.018))*(1.-smoothstep(.6,4.5,span));
    return slope;
  }
  // Schlick for a water/air interface, plus the diffuse sky contribution
  // from wavelets too small to resolve at grazing incidence.
  float waterFresnel(float ndv) {
    float edge=1.-clamp(ndv,0.,1.);
    float f=edge*edge;
    return .021+.979*f*f*edge;
  }
  float waterGlint(float facing) {
    float s=clamp(facing,0.,1.);
    return 2.1*pow(s,480.)+.32*pow(s,46.);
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
export function stoneMaterial(color: THREE.ColorRepresentation, parapet?: number): THREE.MeshStandardMaterial {
  // On the fortress the coping shelters a darker strip of stone. Use the
  // same elevation as the model, leaving the merlons above it in full light.
  const coping = parapet === undefined ? '' : /* glsl */ `
    float belowCoping=${parapet.toFixed(3)}-surfPos.y;
    diffuseColor.rgb*=1.-.36*smoothstep(.0,.75,belowCoping)*
      (1.-smoothstep(1.,3.4,belowCoping+.6*stain));
  `;
  return finish({ key: 'ashlar' + (parapet ?? ''), color, roughness: .87, tint: /* glsl */ `
    vec2 st=surfPlane();
    vec2 block=st/vec2(.74,.35);
    float pixelSpan=length(fwidth(block));
    float relief=1.-smoothstep(.12,.82,pixelSpan);
    block.x+=.5*mod(floor(block.y),2.);
    vec2 inset=(.5-abs(fract(block)-.5))*vec2(.74,.35);
    float joint=smoothstep(.001,.022,min(inset.x,inset.y));
    float grit=surfNoise(st*11.);
    float wear=surfNoise(st*1.1)*.18+grit*.12;
    float shade=.68+.23*surfHash(floor(block))+wear;
    diffuseColor.rgb*=mix(.96,shade*(.66+.34*joint),relief);
    float stain=surfNoise(st*vec2(2.85,.27)+.31*wear);
    diffuseColor.rgb*=(.76+.29*surfNoise(surfPos.xz*.22+surfPos.y*.15))*(.80+.35*stain);
    diffuseColor.rgb*=.58+.42*smoothstep(-1.1,5.1,surfPos.y+1.33*stain);
    diffuseColor.rgb*=mix(vec3(.66,.69,.59),vec3(1.),smoothstep(-2.,.66,surfPos.y+wear));
    // Surface crust is bleached on the exposed ashlar. The darker,
    // sheltered streaks and water line keep a smoother film.
    float patina=(1.-smoothstep(.05,1.8,surfPos.y+stain))*.35 + .17*(1.-stain);
    diffuseColor.rgb*=mix(vec3(.89,.94,.93),vec3(1.09,1.04,.95),stain);
    ${coping}
  `, polish: 'roughnessFactor=clamp(.9-patina+.10*(grit-.5)*relief,.38,.98);', normal: /* glsl */ `
    // Worn chamfer on each block, lit from the same side as its wall.
    vec2 lip=(fract(block)-.5)*(1.-smoothstep(vec2(.0),vec2(.034),inset))*.52;
    lip=(lip+(grit-.5)*vec2(.08,-.06))*relief;
    vec3 axis=abs(inverseTransformDirection(normal,viewMatrix));
    vec3 slope=axis.y>max(axis.x,axis.z) ? vec3(lip.x,0.,lip.y)
      : axis.x>axis.z ? vec3(0.,lip.y,lip.x) : vec3(lip,0.);
    normal=normalize(normal+mat3(viewMatrix)*slope);
  ` });
}

/** Limewash on the broad street fronts. The same batch contains the dark
 * enamel and panes, which pick up a cool strip of sky at grazing angles. */
export function paintedMaterial(): THREE.MeshStandardMaterial {
  return finish({ key: 'limewash', color: 0xffffff, roughness: .8, tint: /* glsl */ `
    vec2 st=surfPlane();
    float streak=surfNoise(st*vec2(3.4,.34));
    float wash=surfNoise(st*.94+.18*streak);
    float glaze=1.-smoothstep(.055,.17,diffuseColor.r);
    float fleck=(surfNoise(st*17.)-.5)*(1.-smoothstep(.018,.11,length(fwidth(st))));
    diffuseColor.rgb*=1.+.16*fleck*(1.-glaze);
    diffuseColor.rgb*=.76+.21*streak+.22*wash;
    diffuseColor.rgb*=.56+.44*smoothstep(-.4,3.1,surfPos.y+wash);
  `, polish: 'roughnessFactor=mix(.87+.12*fleck,.19,glaze);',
    normal: `normal=normalize(normal+mat3(viewMatrix)*vec3(fleck,streak-.5,0.)*(.06-.046*glaze));`,
    reflection: /* glsl */ `
    vec3 gaze=normalize(vViewPosition);
    vec3 reflected=inverseTransformDirection(reflect(-gaze,normal),viewMatrix);
    float edge=1.-max(0.,dot(gaze,normal));
    float sky=smoothstep(.06,.45,reflected.y+.12*(streak-.5));
    outgoingLight+=vec3(.075,.13,.18)*sky*glaze*(.25+edge*edge);
  ` });
}

export function woodMaterial(color: THREE.ColorRepresentation): THREE.MeshStandardMaterial {
  return finish({ key: 'grain', color, roughness: .77, tint: /* glsl */ `
    vec2 st=surfPlane();
    float grain=st.x+surfNoise(st*vec2(2.,.47))*.046;
    float strand=surfNoise(vec2(grain*83.,st.y*.94));
    float plank=surfHash(vec2(floor(st.x*5.),floor(st.y*.26)));
    float cut=(strand-.5)*(1.-smoothstep(.01,.065,fwidth(grain)));
    diffuseColor.rgb*=.86+.26*plank+.36*cut;
  `, polish: 'roughnessFactor=clamp(.69+.24*cut+.12*plank,.48,.95);',
    normal: 'normal=normalize(normal+mat3(viewMatrix)*vec3(.08*cut,.013*cut,-.08*cut));' });
}

const reach = 350, nearShore = 62, farShore = 137;

// Approximate the Seine's two banks in world space. Ripples deflect the
// reflected sight line, but a building stays anchored as the camera moves.
// The silhouette stands in for the rows along the quays in pilot/distance.
const quays = /* glsl */ `
  float bankX=ray.x>0. ? ${farShore}. : ${nearShore}.;
  float run=abs(bankX-surfPos.x)/max(.035,abs(ray.x));
  float along=surfPos.z+run*ray.z;
  float block=surfHash(vec2(floor(along/12.),bankX));
  float height=surfPos.y+ray.y*run;
  float rim=11.+9.*block;
  float towers=1.-smoothstep(rim-2.,rim+2.,height);
  float fade=1.-smoothstep(58.,205.,run);
  vec3 wall=mix(vec3(.24,.188,.135),vec3(.40,.345,.287),block);
  wall*=.44+.56*smoothstep(.2,3.,height);
  wall*=1.-.52*smoothstep(rim-5.,rim-3.,height);
  // Break up the reflected quay into the dark windows of successive storeys.
  vec2 bay=abs(fract(vec2(along/3.2,height/3.5))-.5);
  float panes=1.-smoothstep(.11,.27,max(bay.x,bay.y*.72));
  wall*=1.-.45*panes*smoothstep(1.,3.,height);
  sky=mix(sky,wall*surfLight,fade*towers);
`;

// Puddle, ditch and river share the same sky. Only sunlit fragments
// pick up the narrow gold highlights, using the standard material's PCF.
function reflection(surface: 'moat' | 'river' | 'street') {
  return /* glsl */ `
  vec3 eye=normalize(vViewPosition);
  float fresnel=waterFresnel(dot(normal,eye));
  vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
  vec3 horizon=mix(vec3(.61,.285,.14),vec3(.70,.74,.72),surfLight);
  vec3 sky=mix(horizon,vec3(.092,.246,.43),smoothstep(.0,.58,ray.y))*(.10+.9*surfLight);
  ${surface === 'river' ? quays : surface === 'moat' ? `
    float opening=smoothstep(.60,.95,ray.y)*smoothstep(0.,4.,surfBank);
    sky=mix(vec3(.126,.103,.074)*surfLight,sky,opening);
  ` : `
    float roofs=.14+.24*surfNoise(ray.xz*10.);
    sky=mix(vec3(.165,.126,.085)*surfLight,sky,smoothstep(roofs-.11,roofs+.09,ray.y));
  `}
  float lit=smoothstep(.0,.018,reflectedLight.directDiffuse.g);
  float sparkle=waterGlint(dot(ray,surfSun))*lit*surfLight;
  float weight=reflectivityWet*(.105+.88*fresnel);
  outgoingLight=mix(outgoingLight,sky+totalSpecular,weight)
                + sparkle*vec3(.97,.83,.59)*weight;
  `;
}

export function cobbleMaterial(weather: Weather, street = false): THREE.MeshStandardMaterial {
  return finish({ key: street ? 'cobbles' : 'parvis', color: 0xada79d, roughness: .86, weather, reflection: reflection('street'),
    tint: /* glsl */ `
      vec2 st=surfPos.xz;
      vec4 paving=pavingSample(st);
      float pool=paving.y;
      ${street ? `
      // Parallel wheel tracks bend around the approach to the bridge.
      float rut=abs(abs(st.x-.32*sin(st.y*.18))-.73);
      float wear=(1.-smoothstep(.042,.163,rut))*smoothstep(6.,13.,st.y);
      pool=max(pool,wear*smoothstep(.38,.72,surfNoise(st*vec2(1.4,.33))));
      paving.x*=1.-.18*wear;
      ` : ''}
      float puddle=surfWet*pool;
      float damp=surfWet*.31+.69*puddle;
      // Occlusion and staining at the plinths of the shops and church.
      float plinth=${street ? 'max(abs(abs(st.x)-15.5),max(9.-st.y,st.y-86.))'
                            : 'max(abs(st.y),abs(st.x)-20.5)'};
      float contact=smoothstep(.12,1.62,plinth);
      diffuseColor.rgb*=paving.x*(1.-damp*.53)*(.56+.44*contact);
      diffuseColor.rgb*=mix(vec3(.83,.91,1.),vec3(1.08,1.,.91),smoothstep(.42,1.06,paving.x));
      float reflectivityWet=(.19*damp+.66*puddle)*(.53+.47*contact);
    `,
    polish: 'roughnessFactor=mix(.9-.2*paving.x,.105,damp);',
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
    key: island ? 'moat' : 'river', color: island ? 0x555d46 : 0x35585d, roughness: .21, weather,
    reflection: reflection(island ? 'moat' : 'river'),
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
      vec2 wind=riverNormal(surfPos.xz,surfTime)*${island ? '.60' : '1.'}*(1.-.48*shallows);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.062,.055,.036),.64*shallows)*(.59+.38*eddy+.24*rip);
      diffuseColor.rgb*=1.-.54*shallows;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.7,.73,.63),froth*.84);
      float reflectivityWet=(.84+.16*eddy)*(1.-.26*shallows)*(1.-froth*.87);
    `,
    polish: 'roughnessFactor=.105+.11*rip+.24*froth;',
    normal: /* glsl */ `
      normal=normalize(normal+mat3(viewMatrix)*vec3(wind.x,0.,wind.y));
    `,
  });
  return new THREE.Mesh(grid, material);
}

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
  const street = new THREE.Mesh(new THREE.ShapeGeometry(shapes).rotateX(-Math.PI / 2), cobbleMaterial(weather, !!castle));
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
