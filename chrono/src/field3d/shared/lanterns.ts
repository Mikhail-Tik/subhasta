/** Street dressing (U). All positions are local metres. A lantern is a small
 * light source in the illustration, never an archival claim about lighting.
 * Its warm pool and reflection use the same intensity as the flame, without
 * real-time shadow maps, lights per house, or a second rendering of the city. */
import * as THREE from 'three';

export interface Frontages {
  shopWidths?: readonly number[];
  shopFloors?: readonly number[];
  gateZ?: number;
}

type XYZ = [number, number, number];
type Lamp = [number, number, number, number]; // Centre, then half-width.
/** Collect wall fixtures and roof outlets in the local axes of the house façades. */
function fixtures(plan: Frontages) {
  const lamps: Lamp[] = [], pots: XYZ[] = [];
  const widths = plan.shopWidths ?? [];
  for (const side of [-1, 1]) {
    if (plan.gateZ !== undefined) lamps.push([side * 2.84, 2.99, plan.gateZ + 1.06, .14]);
    let z = side < 0 ? 9 : 11;
    widths.forEach((w, i) => {
      const id = side < 0 ? i : widths.length + i;
      if (id !== 1) lamps.push([side * 13.73, 2.89, z + w / 2 + side * (1.44 - w / 2), .17]);
      const floors = plan.shopFloors?.[id];
      if (floors && (id === 1 || id % 3 === 0))
        pots.push([side * 19.78, 9.5 + floors * 3.08, z + w / 2 + side * (w / 2 - .84)]);
      z += w;
    });
  }
  return { lamps, pots };
}

const lampCode = /* glsl */ `
  uniform float t, strength;
  float lightLevel(vec3 p) {
    float phase=p.z*2.78+p.x*.73;
    return strength*(.90+.055*sin(t*7.+phase)+.08*sin(t*13.4+phase*1.37)+.045*cos(t*19.+phase));
  }
`;

export function buildLanterns(parent: THREE.Group, plan: Frontages) {
  const { lamps, pots } = fixtures(plan);
  // Cables have two slopes meeting under the hanging load. Only the outline
  // is needed against the sky. One instanced batch for all caps, ribs and wire.
  const pieces: THREE.Matrix4[] = [];
  const add = (x: number, y: number, z: number, w: number, h: number, d: number, roll = 0) =>
    pieces.push(new THREE.Matrix4().makeRotationZ(roll).scale(new THREE.Vector3(w,h,d)).setPosition(x,y,z));
  for (const [x,z] of [[5.8,17],[-5.3,35],[5.8,57],[-6,72]]) {
    const y = 4.75;
    for (const side of [-1,1]) {
      const dx = side * 15.5 - x, dy = 1.28;
      add(x + dx / 2, y + 1.03 + dy / 2, z, Math.hypot(dx,dy), .023, .023, Math.atan2(dy,dx));
      add(x, y + side*.305, z, .59,.08,.59);
      for (const end of [-1,1]) add(x+side*.217,y,z+end*.217,.044,.64,.044);
    }
    add(x,y+.81,z,.042,.52,.042);
    add(x,y+.406,z,.42,.16,.42);
    add(x,y+.53,z,.20,.096,.20);
    add(x,y-.416,z,.17,.18,.17);
    lamps.push([x,y,z,.22]);
  }
  const iron = new THREE.InstancedMesh(new THREE.BoxGeometry(),
    new THREE.MeshLambertMaterial({ color: 0x463831 }), pieces.length);
  iron.name = 'Suspended lanterns · U';
  pieces.forEach((m,i) => iron.setMatrixAt(i,m));
  parent.add(iron);
  const uniforms = { t: { value: 0 }, strength: { value: 0 }, wet: { value: 1 }, day: { value: 1 } };
  const bulb = new THREE.InstancedMesh(new THREE.BoxGeometry(), new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      ${lampCode}
      varying float lightK, height;
      void main() {
        lightK=lightLevel(instanceMatrix[3].xyz);
        height=position.y;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float lightK, height;
      void main() {
        vec3 glass=vec3(.62,.29,.081)+vec3(2.2,.91,.32)*lightK*(.99-height*height*2.);
        gl_FragColor=vec4(glass,1.);
        #include <colorspace_fragment>
      }
    `,
  }), lamps.length);
  bulb.name = 'Amber glass · U';
  const halo = new THREE.InstancedMesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({
    uniforms, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: /* glsl */ `
      ${lampCode}
      varying vec2 q;
      varying float glow;
      void main() {
        vec3 centre=instanceMatrix[3].xyz;
        vec4 at=modelViewMatrix*vec4(centre,1.);
        // Draw the halo just ahead of its own glass. Other objects still occlude it.
        q=position.xy*2.;
        glow=lightLevel(centre)*smoothstep(.45,2.,-at.z);
        at.xyz+=vec3(position.xy*(1.8+glow),.35);
        gl_Position=projectionMatrix*at;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 q;
      varying float glow;
      void main(){
        float r=dot(q,q);
        float a=max(0.,1.-r);
        gl_FragColor=vec4(1.,.53,.18,glow*a*a*a/(1.+r*14.));
      }
    `,
  }), lamps.length);
  halo.name = 'Lantern glow · U';
  // Two quads per lamp in one batch. The first covers the diffuse pool,
  // the second follows the mirror point seen from the moving eye. The
  // reflected spot breaks up at the joints. No reflection camera or FBO.
  const pool = new THREE.BufferGeometry();
  const quad = [-1,-1,0, 1,-1,0, -1,1,0, 1,1,0];
  pool.setAttribute('position', new THREE.Float32BufferAttribute([...quad,...quad],3));
  pool.setAttribute('mirror', new THREE.Float32BufferAttribute([0,0,0,0,1,1,1,1],1));
  pool.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
  const glow = new THREE.InstancedMesh(pool, new THREE.ShaderMaterial({
    uniforms, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: /* glsl */ `
      ${lampCode}
      attribute float mirror;
      varying vec2 localP, uvPool;
      varying float flicker, glint;
      void main(){
        vec3 lamp=instanceMatrix[3].xyz;
        flicker=lightLevel(lamp);
        uvPool=position.xy;
        glint=mirror;
        localP=lamp.xz+uvPool*5.;
        if(mirror>.5){
          vec2 d=lamp.xz-cameraPosition.xz;
          float span=length(d);
          vec2 along=d/max(.01,span);
          vec2 centre=cameraPosition.xz+d*cameraPosition.y/max(.1,cameraPosition.y+lamp.y);
          localP=centre+vec2(along.y,-along.x)*uvPool.x*(.22+.024*span)
                       +along*uvPool.y*clamp(.22*span,.42,5.);
          flicker*=1.-smoothstep(16.,29.,span);
        }
        gl_Position=projectionMatrix*modelViewMatrix*vec4(localP.x,.013,localP.y,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float wet;
      varying vec2 localP, uvPool;
      varying float flicker, glint;
      void main(){
        float r=dot(uvPool,uvPool);
        vec2 tile=floor(localP*vec2(4.,5.6));
        float broken=fract(17.73*fract(dot(tile,vec2(.107,.786))));
        float sheen=wet*(.10+.50*broken)/(1.+r*7.);
        float pool=mix(.23/(1.+r*12.),sheen,glint);
        gl_FragColor=vec4(1.,.55,.22,pool*flicker*(1.-smoothstep(.54,1.,r)));
      }
    `,
  }), lamps.length);
  glow.name = 'Lantern pools · U';
  const matrix = new THREE.Matrix4();
  let count = 0;
  lamps.forEach(([x,y,z,r],i) => {
    bulb.setMatrixAt(i,matrix.makeScale(r*2+.006,r*2.47+.006,r*2+.006).setPosition(x,y,z));
    halo.setMatrixAt(i,matrix.makeTranslation(x,y,z));
    if (z > 10) glow.setMatrixAt(count++, matrix);
  });
  glow.count = count;
  halo.frustumCulled = glow.frustumCulled = false;
  parent.add(bulb,halo,glow);

  const embers = new THREE.InstancedMesh(new THREE.PlaneGeometry(), new THREE.ShaderMaterial({
    uniforms, transparent: true, depthWrite: false,
    vertexShader: /* glsl */ `
      varying vec2 p;
      varying float age, phase;
      uniform float t;
      void main() {
        vec3 stem=instanceMatrix[3].xyz;
        phase=float(gl_InstanceID)*2.53;
        age=fract(t*.098+phase*.057+stem.z);
        vec3 drift=vec3(4.8*age+.49*sin(age*6.+stem.z), 6.6, .88*sin(phase)+1.2*age);
        vec4 pt=modelViewMatrix*vec4(stem+age*drift,1.);
        p=position.xy*2.;
        pt.xy+=position.xy*(.95+4.1*age);
        gl_Position=projectionMatrix*pt;
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 p;
      varying float age, phase;
      uniform float day;
      void main(){
        vec2 q=p+.11*sin(p.yx*5.+vec2(phase,age*8.));
        float opacity=max(.0,1.-dot(q,q))*smoothstep(.0,.13,age)*(1.-age);
        gl_FragColor=vec4(mix(vec3(.33,.28,.26),vec3(.76,.71,.65),day),opacity*.31);
      }
    `,
  }), pots.length*14);
  embers.name = 'Hearth smoke · U';
  embers.frustumCulled = false;
  pots.forEach(([x,y,z],i) => {
    for (let j=0;j<14;j++) embers.setMatrixAt(i*14+j,matrix.makeTranslation(x,y,z));
  });
  parent.add(embers);
  return {
    update(seconds: number, daylight: number, wetness: number) {
      uniforms.t.value = seconds;
      uniforms.day.value = daylight;
      uniforms.strength.value = .19 + .92 * (1 - daylight) ** 2;
      uniforms.wet.value = wetness;
    },
  };
}
