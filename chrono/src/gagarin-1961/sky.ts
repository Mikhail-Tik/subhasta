import * as T from 'three';
import { Earth } from '../globe/earth';
import { snowLine } from '../core/season';
import { D2R, EARTH_KM, llToVec } from '../core/math';
import { orbit, sunlight } from './orbit';
import cloudGrid from './clouds.bin?url&no-inline';
import terrain from './yakutia.png?url&no-inline';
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
export const portFrame=new T.Quaternion().setFromEuler(new T.Euler(.06,-.414,-.045));
export async function makeSky(renderer: T.WebGLRenderer, base: string, eastern?:string) {
  const earth = new Earth();
  await earth.build(renderer, base, null, false, () => {});
  const relief = await new T.TextureLoader().loadAsync(terrain);
  relief.anisotropy = 8;
  const heights=eastern?new T.DataTexture(new Uint8Array(await (await fetch(eastern)).arrayBuffer()),1201,1081,T.RGFormat):null;
  if(heights){
    heights.generateMipmaps=true;
    heights.minFilter=T.LinearMipmapLinearFilter;
    heights.magFilter=T.LinearFilter;
    heights.anisotropy=4;
    heights.needsUpdate=true;
  }
  const grid=field(new Uint8Array(await (await fetch(cloudGrid)).arrayBuffer()),192);
  grid.wrapS=T.RepeatWrapping;
  const scene = new T.Scene();
  scene.add(earth.mesh);
  const camera = new T.PerspectiveCamera(24, 1, .001, 12);
  const target = new T.WebGLRenderTarget(832, 832);
  const sun = earth.uniforms.sun.value as T.Vector3;
  earth.uniforms.camP.value = camera.position;
  earth.uniforms.snowLine.value = snowLine(102);
  earth.uniforms.haze.value.set(.032, .136, .275);
  earth.uniforms.saturation.value = .86;
  earth.uniforms.exposure.value = 1.09;
  const eye = new T.Matrix3();
  const catalogue=eastern&&!new URLSearchParams(location.search).has('e5')
    ?await import('../gagarin-zhizn/firmament'):null;
  const skyGrid=catalogue?.neighbourhood(),dates=new T.Matrix3();
  const material = new T.ShaderMaterial({
    uniforms: {
      tumble:{value:0},catalogue:{value:skyGrid??grid},epoch:{value:dates},modern:{value:catalogue?1:0},
      windowFrame:{value:new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationFromQuaternion(portFrame.clone().invert()))},lean:{value:0}, glare:{value:0},atlas:earth.uniforms.baked,scope:{value:0},globalCover:{value:grid}, orbitMode:{value:0}, atlantic:{value:0}, visor:{value:0}, sunEdge:{value:0},
      eastern:{value:heights??relief}, relief: { value: relief }, earthMap: { value: target.texture }, sun: { value: sun }, eye: { value: eye },
      cam: { value: camera.position }, noiseMap: { value: turbulence() },
      weather: { value: field(Uint8Array.from(cover.flat(), x => Math.round(x * .255)), cover[0].length) },
      halfSide: { value: Math.tan(camera.fov * D2R / 2) },
    },
    vertexShader: /* glsl */ `
      varying vec2 st;varying vec2 parallax;varying vec4 through;
      uniform float lean;uniform mat3 windowFrame;
      void main(){
        through=vec4(0.);parallax=vec2(0.);
        if(lean>0.){
          // Batch is in cabin axes. Near the pane, interpolate the actual
          // ray rather than projecting onto a plane parallel to the dash.
          // Perspective division before interpolation folds the horizon.
          vec3 v=windowFrame*((modelMatrix*vec4(position,1.)).xyz-cameraPosition);
          through=vec4(v,smoothstep(840.,967.,-(windowFrame*cameraPosition).z));
          vec3 q=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
          vec3 o=inverse(modelMatrix)[3].xyz;
          parallax=(position.xy-q.xy)/max(1.,q.z-position.z)-(position.xy-o.xy)/max(1.,o.z-position.z);
        }
        st = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);}
    `,
    fragmentShader: atmosphere,
  });
  const up = new T.Vector3(), east = new T.Vector3(), north = new T.Vector3(), aim = new T.Vector3();
  let altitude=0;
  function draw(seconds: number, far=0, roll=0, subpoint=orbit(seconds), mode=0) {
    const {lat,lng}=subpoint;
    const km=Math.max(26,subpoint.km)*Math.pow(1+33000/Math.max(26,subpoint.km),far);
    const dip=Math.acos(EARTH_KM/(EARTH_KM+km));
    material.uniforms.orbitMode.value=mode;
    material.uniforms.atlantic.value=Number(mode>1.5&&seconds>1880);
    material.uniforms.visor.value=far;
    sun.fromArray(sunlight(seconds));
    up.fromArray(llToVec(lat, lng));
    east.fromArray(llToVec(0, lng + 90));
    north.crossVectors(up, east);
    camera.position.copy(up).multiplyScalar(1 + km / EARTH_KM);
    // Reconstructed attitude, looking south-east. Slow roll about the sightline.
    const dawn=T.MathUtils.smoothstep(seconds,1850,2660);
    const sunrise=Math.atan2(sun.dot(east),sun.dot(north));
    let bearing = T.MathUtils.lerp(135*D2R,sunrise,dawn);
    let depression=T.MathUtils.lerp(dip+(3.1-4*dawn)*D2R,Math.PI/2-.00001,far);
    if(mode>1.5){
      // View attitude is not telemetry. Keep the horizon at the same
      // physical dip in all three views. Look east for the African coast.
      const fade=(a:number,b:number)=>T.MathUtils.smoothstep(seconds,a,b);
      const az=T.MathUtils.euclideanModulo(sunrise,Math.PI*2);
      bearing=T.MathUtils.lerp((125-19*fade(110,234))*D2R,az,fade(263,698));
      bearing=T.MathUtils.lerp(bearing,51*D2R,fade(3210,3710));
      const oblique=3.2+8.4*(fade(142,243)-fade(275,456))-4.7*fade(510,840)+3.9*fade(2985,3550);
      depression=dip+oblique*D2R;
      // Optical registration to the observation in № 113 p. 453. No
      // change to the trajectory, Earth clock, or solar ephemeris at noon.
      const adjust=1.74*D2R*(fade(2430,2850)-fade(2920,3340));
      if(adjust>0){
        const altitude=Math.asin(up.dot(sun))+adjust;
        sun.addScaledVector(up,-up.dot(sun)).normalize().multiplyScalar(Math.cos(altitude)).addScaledVector(up,Math.sin(altitude));
      }
    }
    material.uniforms.sunEdge.value=Math.asin(sun.dot(up))+dip;
    aim.copy(north).multiplyScalar(Math.cos(bearing)).addScaledVector(east, Math.sin(bearing))
      .multiplyScalar(Math.cos(depression)).addScaledVector(up, -Math.sin(depression));
    camera.up.copy(up);
    camera.lookAt(aim.add(camera.position));
    camera.rotateZ(mode>1.5?roll-.08*Math.cos(seconds*.003):(14 + seconds * .155) * D2R*(1-dawn)*(1-far)+roll);
    camera.updateMatrixWorld();
    eye.setFromMatrix4(camera.matrixWorld);
    altitude=km;
    // The long route samples only the whole-globe atlas baked at build().
    // Streaming the mesh LOD tiles here would upload many unused textures
    // on every change of ground track, including during the night.
    if(mode>1.5){
      catalogue?.catalogueTime(seconds,dates);
      return;
    }
    earth.update(camera, km);
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
  }
  // The other two views share ephemeris and atlases, not the forward image.
  function port(scope:number) {
    return new T.ShaderMaterial({uniforms:{...material.uniforms,scope:{value:scope}},
      vertexShader:material.vertexShader,fragmentShader:atmosphere});
  }
  // While paused the orbital camera does not change. Advance the atlas fades
  // without shading the same two million cabin pixels on every loading tick.
  const refine=()=>earth.update(camera,altitude);
  // Extend exactly the same ray/surface/atmosphere pass to a movable
  // exterior camera. Keep the window shader and its uniforms intact.
  function surroundings(){
    const lens=new T.Vector2(),orientation=new T.Matrix3();
    const shader=new T.ShaderMaterial({
      uniforms:{...material.uniforms,lens:{value:lens},orientation:{value:orientation}},
      vertexShader:`varying vec2 st,parallax;varying vec4 through;
        void main(){st=uv;through=vec4(0.);parallax=vec2(0.);gl_Position=vec4(position.xy,.999999,1.);}`,
      fragmentShader:'uniform vec2 lens;uniform mat3 orientation;\n'+atmosphere
        .replace('uv * halfSide+parallax, -1.','uv * lens, -1.')
        .replace('vec3 ray = eye * normalize','vec3 ray = eye * orientation * normalize'),
      depthWrite:false,depthTest:false,
    });
    const sky=new T.Mesh(new T.PlaneGeometry(2,2),shader);
    sky.frustumCulled=false;sky.renderOrder=-20;
    return {sky,lens,orientation,eye,sun};
  }
  return { material, draw, earth, port, refine, surroundings };
}

const atmosphere = /* glsl */ `
varying vec2 st;varying vec2 parallax;varying vec4 through;
uniform float modern,glare,tumble;
uniform sampler2D catalogue;
uniform mat3 epoch;
uniform sampler2D atlas,globalCover,earthMap, relief, eastern, weather, noiseMap;
uniform vec3 cam, sun;
uniform mat3 eye;
uniform float atlantic,scope,halfSide, orbitMode, visor, sunEdge;

float grain(vec2 p) { return texture2D(noiseMap, p/512.).r - .5; }
float cloud(vec2 p, float cover) {
  mat2 R = mat2(1.76,1.03,-1.03,1.76);
  if(orbitMode>1.5){
    // Kilometres on a tangent plane. Fronts at 100–300 km, banks at
    // 20–60 km and only a little texture inside those banks.
    vec2 q=p*vec2(.007,.010);
    if(modern>.5){
      q=mat2(.915,.404,-.404,.915)*q;
      q+=vec2(2.2*grain(q*.223),1.7*grain(.17*q+72.));
    }
    q+=.84*vec2(grain(.47*q+54.),grain(q*.59));
    vec2 eddy=vec2(grain(q*.86),grain(q*.87+73.));
    q+=eddy*.51;
    float w=.95*grain(q)+.49*grain(R*q+6.)+.32*grain(q*4.2);
    w+=.17*grain(q*8.5)+.10*grain(q*18.)+.061*grain(q*36.);
    return smoothstep(.23,.81,.155+.619*cover+.935*w);
  }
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

vec3 knownStar(vec3 ray){
  vec3 u=normalize(epoch*ray);
  vec2 p=(vec2(atan(u.y,u.x)/6.2831853,asin(clamp(u.z,-1.,1.))/3.14159265)+.5)*vec2(2048.,1024.);
  vec4 k=texture2D(catalogue,(floor(p)+.5)/vec2(2048.,1024.))*255.;
  vec2 offset=(fract(p)-.5)*vec2(length(u.xy),1.)-(k.xy-128.)/31.;
  float angular=max(length(dFdx(ray)),length(dFdy(ray)))*325.949;
  float m=6.-k.z/32.;
  float alpha=smoothstep(0.,1.5,5.3-1.17*glare-m);
  float adapt=smoothstep(.0,1.22,-glare);
  float flux=clamp(exp2((1.8-m)*.83),.13,3.)*(1.+5.55*adapt);
  float width=max(.109,angular)*(.47+.11*min(flux,3.)+.18*adapt);
  float d=dot(offset,offset)/(width*width);
  return mix(vec3(1.,.8,.59),vec3(.83,.92,1.),k.w/255.)*alpha*flux*(exp(-.92*d)+.032*exp(-.095*d));
}
float stars(vec3 ray){
  // Sparse, schematic points fixed to directions, independent of roll.
  vec3 p=normalize(ray);
  vec2 r=vec2(atan(p.z,p.x),asin(clamp(p.y,-1.,1.)))*13.;
  vec2 cell=floor(r);
  vec3 a=fract(cell.xyx*vec3(.11369,.13787,.13973));
  a+=dot(a,a.yzx+19.19);
  vec3 k=fract((a.xxy+a.yzz)*a.zyx);
  float d=length(fract(r)-(.15+.70*k.xy));
  return step(.70,k.z)*(.28+.72*k.x)*(exp(-d*d*3800.)+.13*exp(-d*d*520.));
}

void main(){
  vec2 uv = st * 2. - 1.;
  vec3 ray = eye * normalize(vec3(uv * halfSide+parallax, -1.));
  if(scope<.5&&through.w>0.)ray=normalize(mix(ray,eye*normalize(through.xyz),through.w));
  float radius=length(uv);
  if(scope>.5){
    vec3 up=normalize(cam);
    vec3 forward=normalize(cross(up,eye[0]));
    vec3 right=cross(forward,up);
    vec3 az=(right*uv.x+forward*uv.y)/max(.0001,radius);
    float dip=acos(1./length(cam));
    // О 488. Seven degrees across the central field.
    float d=radius<.63?1.570796-radius*radians(3.5)/.63:dip+(.812-radius)*.78;
    ray=scope>1.5 ? eye*normalize(vec3(uv*halfSide+parallax,1.)) : normalize(az*cos(d)-up*sin(d));
  }
  if(tumble!=0.){
    vec3 axis=normalize(cross(sun,cam));
    ray=normalize(ray*cos(tumble)+cross(axis,ray)*sin(tumble)+axis*dot(axis,ray)*(1.-cos(tumble)));
  }
  float b = dot(cam,ray);
  float h = (length(cam - b*ray) - 1.)*6371.;
  if(b>=0.)h=500.;
  vec3 col = vec3(.001,.0014,.003);
  if (h < 0.) {
    vec3 p = cam + ray * (-b - sqrt(max(0., b*b-dot(cam,cam)+1.)));
    vec3 normal = normalize(p);
    float slant = max(.001, -dot(normal, ray));
    vec3 ground = orbitMode>1.5?vec3(0.):texture2D(earthMap,st).rgb;
    // Local tangent map in km, fixed to the ground at 60 N, 120 E.
    vec3 ex = vec3(-.8660254,0.,.5), ny = vec3(.4330127,.5,.75);
    // The Yakut plane becomes edge-on near the African coast. Register
    // the second atlas under the fully dark Pacific, well before dawn.
    if(atlantic>.5){ ex=vec3(0.,0.,-1.);ny=vec3(.374607,.927184,0.); }
    vec2 xy = vec2(dot(p,ex),dot(p,ny))*6371.;
    if(modern>.5)xy+=vec2(grain(xy*.004+11.),grain(xy*.006-31.))*6.;
    vec2 light = vec2(dot(sun,ex),dot(sun,ny));
    vec2 cell = vec2((degrees(atan(-p.z,p.x))/1.875 - 42. + .5)/47.,
                     ((75.235 - degrees(asin(p.y)))/1.9046 + .5)/16.);
    vec2 ll = degrees(vec2(atan(-p.z,p.x),asin(p.y)));
    float sea=0.;
    if(scope>.5||orbitMode>1.5){
      vec4 landMap=texture2D(atlas,ll/vec2(360.,180.)+.5);
      sea=landMap.a;
      ground=mix(landMap.rgb,vec3(.03,.14,.26),sea);
      if(orbitMode>1.5){
        vec3 terrain=pow(max(landMap.rgb,vec3(.0001)),vec3(.86))*vec3(1.24,1.21,.99);
        vec3 ocean=vec3(.022,.092,.192)+vec3(.11,.17,.2)*grain(xy*.006)*.26;
        ground=mix(terrain,ocean,sea);
      }
    }
    vec2 tile = (ll-vec2(106.,48.))/vec2(45.,20.);
    vec3 bed = texture2D(relief,tile).rgb;
    vec2 edge = min(tile,1.-tile);
    float land = smoothstep(.0,.06,min(edge.x,edge.y))*smoothstep(.001,.024,bed.x);
    if(orbitMode>1.5&&ll.x>150.&&ll.x<170.&&ll.y>47.&&ll.y<65.){
      vec2 at=(ll-vec2(150.,47.))*60.;
      vec2 height=texture2D(eastern,(at+.5)/vec2(1201.,1081.)).rg;
      bed=vec3(height.r*1.6,height.g,0.);
      land=(1.-sea)*smoothstep(0.,.018,bed.r);
    }
    float cover = texture2D(weather,cell).r;
    if(any(lessThan(cell,vec2(.0))) || any(greaterThan(cell,vec2(1.)))) {
      cover=texture2D(globalCover, vec2(ll.x/360.+.5/192.,(.5+(88.542-ll.y)/1.90413)/94.)).r;
    }
    // Intersect a second sphere at the reconstructed cloud height. At this
    // grazing angle even a few km separate the bright crest from its shadow.
    float heightKm=modern>.5?mix(2.3,7.8,smoothstep(-.39,.4,grain(xy*.0043+31.))):4.;
    float r = 1.+heightKm/6371.;
    vec3 upper = (cam + ray * (-b - sqrt(max(0.,b*b-dot(cam,cam)+r*r)))) / r;
    vec2 high = 6371.*vec2(dot(upper,ex), dot(upper,ny));
    float c = cloud(high,cover);
    float shade = cloud(xy+light*(orbitMode>1.5?(modern>.5?heightKm:5.)/max(.19,dot(normal,sun)):6.),cover);
    float crest = clamp((c - cloud(high+light*2.6,cover))*.85, -.45,.38);
    float detail = grain(high*.12)*.23 + grain(high*.38)*.16 + grain(high*.85)*.13 + grain(high*2.8)*.18;
    float cirrus = smoothstep(.23,.53, grain(xy*vec2(.016,.07))*.58 + grain(xy*vec2(.07,.26))*.24 + .22*cover);
    if(orbitMode>1.5){
      crest=clamp(2.1*(c-cloud(high+light*6.,cover)),-.36,.26);
      detail=.059*grain(high*.19)+.068*grain(high*.052)+.09*grain(high*.014);
      c*=.91+.11*grain(high*.026);
      // High veil, independently projected at 10.5 km above the lower deck.
      float rc=1.+10.5/6371.;
      vec3 tip=(cam+ray*(-b-sqrt(max(0.,b*b-dot(cam,cam)+rc*rc))))/rc;
      vec2 upperXY=6371.*vec2(dot(tip,ex),dot(tip,ny));
      vec2 shear=vec2(.003,.014);
      float strands=grain(upperXY*shear)*.54+.28*grain(upperXY*shear*4.7);
      cirrus=smoothstep(.04,.41,strands+.21*cover)*.63;
      shade=min(1.,shade+.12*smoothstep(.03,.36,grain((xy+light*10.5/max(.19,dot(normal,sun)))*shear)+.19*cover));
    }
    float irradiance = smoothstep(-.1,.68,dot(normal,sun));
    vec3 top = mix(vec3(.17,.32,.56),vec3(1.,.997,.94),.34 + c*.48 + crest + detail);
    col = pow(ground,vec3(1.22)) * (1. - .68*shade) * vec3(.51,.65,.84);
    col *= modern>.5?.95+.07*grain(xy*.019):.88 + .28*grain(xy*.31)+.23*grain(xy*.7);
    if(modern>.5)col+=sea*vec3(.001,.041,.112)*(.84+.34*grain(xy*.005))*(1.-.67*shade);
    // ETOPO1 height and directional slope. Preserve the dark taiga between
    // snowy ridges. NE centre lines are intentionally wider than a pixel.
    float ridge = (bed.g-.502)*2.;
    float cold = .16+bed.r*1.38 + .17*grain(xy*.28) + .25*grain(xy*.067);
    if(orbitMode>1.5&&ll.x>151.)cold=.36+.74*bed.r+grain(xy*.043)*.13;
    // Preserve the surveyed ridge lines. A constant binary-looking
    // snow response made parallel valleys read as repeated marks.
    float frostLine=cold+ridge*1.18;
    if(modern>.5){
      float catchment=grain(xy*.018)+.56*grain(xy*.042+vec2(23.,57.));
      // Keep the measured bed, but blend snow by watershed, not by
      // the sign of each ETOPO gradient. Fir forest fills low ground.
      float basin=grain(xy*.0034+vec2(-57.,42.))+.47*catchment;
      float altitude=.94*bed.r+.18*basin;
      frostLine=.04+.78*smoothstep(.072,.63,altitude)+.18*catchment+
        .12*ridge*smoothstep(.14,.56,bed.r)+.041*grain(xy*.093);
    }
    vec3 snow = mix(vec3(.09,.135,.165),vec3(.93,.96,.99),clamp(frostLine,0.,1.));
    vec2 dx=vec2(.00037,.00083);
    float lena=max(max(texture2D(relief,tile+dx*vec2(1,0)).b,texture2D(relief,tile-dx*vec2(1,0)).b),
                   max(texture2D(relief,tile+dx*vec2(0,1)).b,texture2D(relief,tile-dx*vec2(0,1)).b));
    if(modern>.5){
      vec3 fir=mix(vec3(.009,.045,.034),vec3(.109,.191,.124),smoothstep(-.32,.32,grain(xy*.014+62.)));
      snow=mix(fir,vec3(.86,.928,1.),smoothstep(-.03,.97,frostLine));
    }
    float ice=smoothstep(.035,.52,max(bed.b,lena*.59));
    if(modern>.5){
      // Average across a source texel before mapping coverage. The previous
      // maximum of four samples doubled the edges at grazing angles.
      vec2 k=.76/vec2(textureSize(relief,0));
      float bank=.4*bed.b+.15*(texture2D(relief,tile+k).b+texture2D(relief,tile-k).b+
          texture2D(relief,tile+vec2(-k.x,k.y)).b+texture2D(relief,tile+vec2(k.x,-k.y)).b);
      ice=smoothstep(.013,.7,bank)*(.73+.14*grain(xy*.062));
    }
    vec3 valley=mix(snow,modern>.5?vec3(.44,.71,.81):vec3(.90,1.02,1.13),ice);
    col = mix(col,(valley*.9+ground*.13)*(.99-.69*shade)*vec3(.88,.94,1.),land);
    if(orbitMode>1.5&&land<.5&&sea<.42&&ll.y>43.){
      // Sub-atlas relief is an illustration, locked to Earth in km. The
      // observed clear patch below the shroud is from report 127 p.477.
      float mound=grain(xy*.41)*.32+grain(xy*1.05)*.19+grain(xy*2.3)*.12+grain(xy*9.4)*.056;
      float slope=(grain(xy*1.05+.18*light)-grain(xy*1.05))*1.41;
      float cut=abs(grain(xy*.181)+.053*grain(xy*.8)+.02*grain(xy*4.)-.057);
      vec3 steppe=mix(vec3(.113,.094,.065),vec3(.42,.37,.24),smoothstep(-.17,.17,mound));
      steppe=mix(steppe,vec3(.04,.09,.12),1.-smoothstep(.005,.024,cut));
      steppe+=slope*.19;
      if(modern>.5){
        float basin=grain(xy*.013)+.45*grain(xy*.03);
        mound=.52*basin+.18*grain(xy*.075);
        steppe=mix(vec3(.036,.091,.057),vec3(.28,.24,.139),smoothstep(-.27,.36,basin));
      }
      float frost=smoothstep(51.,63.,ll.y);
      steppe=mix(steppe,vec3(.55,.64,.71),frost*smoothstep(-.13,.14,mound));
      col=mix(col,steppe*(.74+.28*irradiance)*(1.-.64*shade),scope>.5&&radius<.63?.79:.36);
      if(scope>.5&&radius<.63)c*=smoothstep(47.,48.,ll.y);
    }
    if(orbitMode>1.5){
      float glitter=pow(max(0.,dot(normal,normalize(sun-ray))),133.);
      col+=sea*glitter*vec3(1.24,.96,.53)*(.8+grain(xy*.14))*(1.-shade*.74);
      col+=sea*vec3(.002,.013,.031);
      col+=(1.-sea)*vec3(.029,.059,.014)*(1.-.91*shade)*(1.-smoothstep(24.,45.,abs(ll.y)));
    }else col += vec3(.009,.036,.065);
    col = mix(col,top*(.43+.64*irradiance),smoothstep(.0,1.,c));
    col = mix(col,vec3(.88,.94,1.),cirrus*.29);
    float air = exp(-slant*10.);
    col = mix(col,vec3(.093,.32,.65),.04 + .88*air);
    col += vec3(.46,.44,.34)*exp(-slant*37.);
    if(orbitMode>1.5){
      float local=dot(normal,sun);
      if(modern>.5)col*=vec3(.00035,.00055,.0015)+vec3(.113,.118,.17)*smoothstep(-.035,.091,local)
          +vec3(.887,.882,.83)*smoothstep(.0,.38,local);
      else col*=vec3(.32,.20,.19)*smoothstep(-.07,.06,local)
          +vec3(.68,.8,.81)*smoothstep(-.012,.4,local)+.0015;
    }
  }
  // Optical depth is a function of the ray's tangent altitude in kilometres.
  vec3 rim = vec3(.008,.061,.37)*exp(-max(h,0.)/15.)
           + vec3(.04,.55,1.35)*exp(-max(h,0.)/6.)
           + vec3(1.15,1.6,1.9)*exp(-abs(h)/1.9);
  col = mix(col,rim,smoothstep(-2.,.05,h));
  col += vec3(.16,.34,.53)*exp(-abs(h)/6.);
  col += vec3(.014,.011,.06)*exp(-abs(h-18.)/13.);
  float lit=smoothstep(-.11,.09,sunEdge);
  float facing=max(0.,dot(sun,ray));
  float dawn=exp(-abs(sunEdge)*8.)*pow(facing,28.);
  vec3 amber=vec3(1.,.218,.029);
  if(orbitMode>1.5){
    float sunward=pow(facing,16.);
    float band=sunward*exp(-abs(sunEdge)*17.);
    float clear=smoothstep(-.012,.11,sunEdge);
    col*=.001+.999*clear;
    float tangent=exp(-abs(h-5.)*.14);
    vec3 sunrise=vec3(1.55,.238,.016)*tangent*2.45
              +vec3(.02,.124,.63)*exp(-abs(h-27.)*.055)
              +vec3(.001,.013,.12)*exp(-abs(h-47.)*.037);
    col+=band*sunrise+vec3(.013,.042,.088)*exp(-abs(h-7.)/14.)*(1.-clear)*(.08+.62*sunward);
    if(modern>.5)col+=knownStar(ray)*smoothstep(21.,41.,h)*(1.-smoothstep(-.18,-.025,sunEdge));
    else col+=stars(ray)*smoothstep(27.,65.,h)*(1.-smoothstep(-.135,-.012,sunEdge))*vec3(.96,1.07,1.45);
    float horizon=smoothstep(-2.,2.,h);
    float core=smoothstep(.999981,.999993,facing);
    float emerge=smoothstep(-.009,.006,sunEdge);
    col+=horizon*emerge*(core*vec3(6.,4.,2.)+vec3(2.,1.1,.43)*pow(facing,5800.)
      +vec3(.33,.14,.048)*pow(facing,367.));
    col+=band*amber*(modern>.5?.066*exp(-abs(h)/10.):.135*exp(-abs(h)/37.)+.011);
  }else{
  if(scope>.5&&scope<1.5&&radius>.63){
    col+=vec3(.38,.071,.006)*exp(-abs(sunEdge)*13.)*exp(-abs(h)*.081);
  }
  col*=mix(vec3(.004,.008,.025),vec3(1.),lit);
  col+=amber*dawn*(exp(-abs(h)/14.)*2.6+.21);
  col+=vec3(1.,.78,.5)*pow(facing,1200.)*lit*2.;
  col+=vec3(1.,.94,.82)*smoothstep(.999975,.999991,facing)*lit;
  }
  if(orbitMode<.5&&h<0.) col=mix(col,texture2D(earthMap,st).rgb,visor*.93);
  if(scope>.5 && scope<1.5){
    if(abs(radius-.633)<.03 || (radius>.635&&abs(sin(atan(uv.y,uv.x)*4.))<.048))col=vec3(.009);
    if(radius<.60 && (min(abs(uv.x),abs(uv.y))<.003 || abs(radius-.21)<.003))col*=.12;
  }
  col *= 1.-.22*smoothstep(.58,.99,length(uv));
  gl_FragColor = vec4(col,1.);
  #include <colorspace_fragment>
}`;
