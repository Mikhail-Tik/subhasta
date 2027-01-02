import * as T from 'three';
import { Carving, LEATHER, METAL } from './carving';
import type { V3 } from '../shared/form';
import type { person } from './portrait';

export interface Grip {
  top: T.Vector3;
  palm: T.Vector3;
  exit: T.Vector3;
}

// Rest coordinates in the HM08 hand. The seam runs along the little finger
// and the join of the thumb gusset. Both are carried by the wrist bone.
export function glove({ man, attach, turn }: ReturnType<typeof person>) {
  const hand = man.getObjectByName('Hands') as T.SkinnedMesh;
  hand.geometry = hand.geometry.clone();
  const p = hand.geometry.getAttribute('position'), n = hand.geometry.getAttribute('normal');
  for (let i = 0; i < p.count; i++) {
    const x = Math.abs(p.getX(i)), y = p.getY(i), z = p.getZ(i);
    const thumb = Math.exp(-(((z - .057) / .023) ** 2 + ((y - .746) / .039) ** 2));
    const dorsal = T.MathUtils.smoothstep(x, .233, .253);
    const knuckle = Math.exp(-(((y - .71) / .013) ** 2)) * (.6 + .4 * Math.cos((z - .012) * 283));
    const fold = Math.sin(409 * y + 51 * z + 1.6 * Math.sin(z * 83)) * Math.exp(-(((y - .78) / .02) ** 2));
    const layer = .0021 - .00275 * (1-T.MathUtils.smoothstep(y,.708,.737)) + .0029 * thumb + dorsal * (.0046 * knuckle + .0018 * fold);
    p.setXYZ(i, p.getX(i) + layer * n.getX(i), y + layer * n.getY(i), z + layer * n.getZ(i));
  }
  hand.geometry.computeVertexNormals();
  // The rein and the barrel have different radii. Bring the inside of
  // the leather up against the actual brass cylinder after finger skinning.
  const barrel={value:new T.Vector4()}, axis={value:new T.Vector3()};
  const leather=hand.material as T.MeshStandardMaterial;
  leather.roughness=.78;
  const previous=leather.onBeforeCompile;
  leather.customProgramCacheKey=()=> 'courier-glove';
  leather.onBeforeCompile=(shader,renderer)=>{
    previous.call(leather,shader,renderer);
    Object.assign(shader.uniforms,{barrel,axis});
    // The thumb gusset and the gathering over the knuckles stay in
    // the hand's bind space through the different grips.
    shader.fragmentShader=shader.fragmentShader
    .replace('#include <lights_physical_fragment>',/* glsl */`
      // Shallow, paired folds across the wrist and short creases running
      // out of each finger. Work in metres, before lighting, so the same
      // gathering can catch the sky on top and lose light underneath.
      float across=vRest.z-.24*(vRest.y-.72);
      float roll=vRest.y+.009*sin(across*53.)-.21*across;
      float knot=sin(282.*across);
      float ridge=exp(-abs(roll-.767)*88.)+.68*exp(-abs(roll-.741)*122.);
      float folds=.00086*ridge*sin(roll*512.+.58*knot)
        +.00052*exp(-abs(vRest.y-.707)*63.)*sin(vRest.y*614.+2.2*knot);
      vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
      vec3 a=cross(dy,normal),b=cross(normal,dx);
      float det=dot(dx,a);
      vec3 slopeView=(a*dFdx(folds)+b*dFdy(folds))*sign(det)/max(1.e-8,abs(det));
      normal=normalize(normal-clamp(slopeView,vec3(-.54),vec3(.54)));
      #include <lights_physical_fragment>
    `)
    .replace('#include <opaque_fragment>',/* glsl */`
      vec3 palm=vec3(abs(vRest.x),vRest.yz);
      float finger=palm.z-.23*(palm.y-.703);
      float raised=sin(283.*(finger-.007));
      float seam=min(abs(finger-.025),min(abs(finger-.001),abs(finger+.022)));
      float shade=1.-smoothstep(.0005,.003+fwidth(finger)*.24,seam);
      float back=smoothstep(.212,.237,palm.x);
      float gather=exp(-pow(abs(palm.y-.713+.09*palm.z)*42.,2.))*back;
      float crease=sin(palm.y*586.+3.*sin(finger*174.)+.8*raised);
      float gusset=palm.y+.81*palm.x-.89-.68*palm.z+.006*raised;
      float join=exp(-abs(gusset)*610.)*smoothstep(.043,.066,palm.z);
      float web=1.-smoothstep(.019,.043,length(palm.yz-vec2(.729,.043)));
      float wearLine=.15*back*napShade+.075*(smut-.5);
      outgoingLight*=vec3(.48,.68,.87)*(.94+wearLine+gather*(.19*raised+.185*crease));
      outgoingLight+=diffuseColor.rgb*vec3(.047,.079,.135)*(.73+.48*normal.y);
      #if NUM_DIR_LIGHTS > 0
        float rim=pow(max(.0,1.-abs(dot(normal,normalize(vViewPosition)))),3.);
        float rimLight=smoothstep(-.27,.68,dot(normal,directionalLights[0].direction));
        outgoingLight+=directionalLights[0].color*rim*rimLight*.046*(.54+.92*napShade);
      #endif
      outgoingLight*=1.-.29*ridge*max(0.,-folds*1500.);
      outgoingLight*=1.-.6*join-.27*web;
      outgoingLight*=1.-shade*(.59-.45*smoothstep(.694,.733,palm.y));
      #include <opaque_fragment>
    `);
    shader.vertexShader='uniform vec4 barrel; uniform vec3 axis;\n'+shader.vertexShader
      .replace('#include <skinning_vertex>',/* glsl */`
        #include <skinning_vertex>
        if(barrel.w>0.){
          vec3 d=(modelMatrix*vec4(transformed,1.)).xyz-barrel.xyz;
          vec3 radial=d-axis*dot(d,axis);
          float r=length(radial);
          float expand=barrel.w*(1.-smoothstep(.048,.082,abs(dot(d,axis))))*max(.0,.0301-r);
          transformed+=(radial*mat3(modelMatrix))*(expand/max(.001,r));
        }
      `);
  };
  function hold(grip:Grip,weight:number){
    const p=grip.palm;
    barrel.value.set(p.x,p.y,p.z,weight);
    axis.value.subVectors(grip.top,grip.exit).normalize();
  }
  const seam = new T.MeshStandardMaterial({ vertexColors: true, roughness: .72, side: T.DoubleSide });
  const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: .43, roughness: .56 });
  const grips = [];
  for (const sd of ['R', 'L']) {
    const sign = sd === 'R' ? -1 : 1;
    function close(f: number) {
      for (let i = 2; i <= 5; i++) {
        turn('d' + i + '1' + sd, i === 2 ? .06 : i === 5 ? -.105 : -.04, i === 5 ? sign * .26 : 0, -sign * (.28 + f * (.64 + .027 * (i - 2))));
        turn('d' + i + '2' + sd, 0, 0, -sign * (.41 + f * .86));
        turn('d' + i + '3' + sd, 0, 0, -sign * (.16 + f * .47));
      }
      // Lay the thumb across the forefinger when the hand closes.
      // Preserve the open-hand pinch used for the envelope.
      const pinch=T.MathUtils.smoothstep(f,.65,1);
      turn('d11' + sd, .38*f-.15*pinch, sign*(.02*f+.06*pinch), sign*(.12*pinch-.08*f));
      turn('d12' + sd, .06+.48*f-.22*pinch, sign*.17*f, sign*(.39*pinch-.18*f));
      turn('d13' + sd, .64*f+.03*pinch, -sign*(.14*f+.21*pinch), -sign*.055*pinch);
    }
    close(sd === 'R' ? 1 : 0);
    const k = new Carving();
    // Follow the actual convex surface, including the gathered leather.
    for (const edge of [-1, 1]) {
      const line: V3[] = [];
      for (let j = 0; j < 23; j++) {
        const t = j / 22, y = .803 - (edge < 0 ? .081 : .064) * t;
        const z = .012 + edge * (.022 + .012 * t - (edge > 0 ? .009 * Math.sin(Math.PI * t) : 0));
        let total = 0, x = 0;
        for (let i = 0; i < p.count; i++) {
          if (sign * p.getX(i) < .227 || sign * n.getX(i) < .22) continue;
          const r = (p.getY(i) - y) ** 2 + (p.getZ(i) - z) ** 2;
          if (r > .00012) continue;
          const w = 1 / (.000009 + r) ** 2;
          total += w; x += p.getX(i) * w;
        }
        if (total > 0) line.push([x / total + sign * .00045, y, z]);
      }
      if (line.length > 1) {
        k.line(line, .00128, 0x372921, LEATHER, .51, 36);
        k.line(line.map(([x,y,z]): V3 => [x + sign * .00046, y, z - edge * .0015]), .00065, 0x886d59, LEATHER, .45, 36);
      }
    }
    attach('hand' + sd, new T.Mesh(k.finish(), seam));
    const trim = new Carving();
    // The inner return of the turned cuff closes against the glove.
    trim.rows(18, 48, true, (j, i) => {
      const t = j / 17, a = -i * Math.PI / 24;
      const r = .017 + .022 * Math.sin(t * Math.PI / 2);
      trim.vertex([sign * .233 + r * Math.cos(a), .802 - .0035 * Math.sin(t * Math.PI) + .004 * t, .012 + (r + .007) * Math.sin(a)],
        [Math.cos(a) * .36, -1, Math.sin(a) * .36], j === 16 ? 0x835234 : 0x51321e, LEATHER, .69 + .31 * t);
    });
    for (const y of [.819, .851]) {
      const x = sign * (.274 + .13 * (y - .814)), z = .011;
      trim.oval([x, y, z], [.0038, .008, .008], 0x976b34, METAL);
      trim.add(new T.TorusGeometry(.0068, .00076, 6, 32).rotateY(Math.PI / 2).translate(x + sign * .002, y, z), 0xc39354, METAL);
      trim.oval([x + sign * .003, y, z], [.0015, .005, .005], 0xb68646, METAL);
    }
    for (const y of [.801, .87]) {
      trim.add(new T.TorusGeometry(y < .81 ? .039 : .051, .00145, 8, 46).scale(1, 1.13, 1).rotateX(Math.PI / 2).translate(sign * .233, y, .012), 0x66432b, LEATHER);
    }
    attach('arm' + sd, new T.Mesh(trim.finish(), metal));
    const base = new T.Object3D();
    attach('hand' + sd, base);
    const grip = { top: new T.Vector3(), palm: new T.Vector3(), exit: new T.Vector3() };
    let last = sd === 'R' ? 1 : 0;
    grips.push((closed: number) => {
      if (last !== closed) { close(closed); last = closed }
      base.updateWorldMatrix(true, false);
      grip.top.set(sign * .216, .715, .056).applyMatrix4(base.matrixWorld);
      grip.palm.set(sign * .206, .718, .012).applyMatrix4(base.matrixWorld);
      grip.exit.set(sign * .208, .724, -.029).applyMatrix4(base.matrixWorld);
      return grip;
    });
  }
  return { hold, right: grips[0], left: grips[1] };
}
