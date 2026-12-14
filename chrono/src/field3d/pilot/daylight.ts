import * as THREE from 'three';
import { SUN_GLSL } from '../shared/finish';

/** An illustrative July day, not a weather observation. A sky dome keeps the
 * horizon matched to distance fog even when the camera turns or enters the nave. */
export function daylight(scene: THREE.Scene) {
  const fog = new THREE.FogExp2(0xf6debd, .006);
  scene.fog = fog;
  const fill = new THREE.HemisphereLight(0xdbeafa, 0xc09b7d, 1.6);
  const sun = new THREE.DirectionalLight(0xffecd0, 2.45);
  sun.castShadow = true;

  sun.shadow.normalBias = .035;
  sun.shadow.bias = -.00018;
  const uniforms = {
    haze: { value: fog.color }, zenith: { value: new THREE.Color() },
    sunDir: { value: new THREE.Vector3() }, time: { value: 0 },
    church: { value: 0 },
  };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(440, 32, 20), new THREE.ShaderMaterial({
    depthWrite: false, side: THREE.BackSide, uniforms,
    vertexShader: /* glsl */`
      varying vec3 v;
      void main(){
        v=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }
    `,
    fragmentShader: /* glsl */`
      varying vec3 v;
      uniform vec3 haze,zenith,sunDir;
      uniform float time;
      ${SUN_GLSL}
      float hash(vec2 p){
        vec3 c=fract(p.xyx*vec3(.1031,.1030,.0973));
        c+=dot(c,c.yzx+33.33);
        return fract((c.x+c.y)*c.z);
      }
      float noise(vec2 p) {
        vec2 a=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(a),hash(a+vec2(1,0)),f.x),
          mix(hash(a+vec2(0,1)),hash(a+1.),f.x),f.y);
      }
      void main(){
        vec3 r=normalize(v);
        float g=max(0.,dot(sunDir,r));
        float h=smoothstep(-.03,.55,r.y);
        vec2 p=r.xz*1.6/(.15+max(.0,r.y))+vec2(.003*time,0.);
        float n=noise(p)*.52+noise(2.3*p)*.26+noise(5.4*p)*.14+noise(13.*p)*.08;
        vec3 air=mix(haze,zenith,pow(h,.54));
        air=mix(air,haze*1.26,smoothstep(.4,.8,n)*smoothstep(.0,.22,r.y));
        air+=sunlitHaze(r,sunDir,haze,sunDir.y);
        gl_FragColor=vec4(air+haze*(.35*pow(g,12.)+1.3*pow(g,600.)),1.);
        #include <colorspace_fragment>
      }
    `,
  }));
  sky.frustumCulled = false;
  sky.renderOrder = 100;
  // One depth-tested batch of sun shafts. The strips follow the light vector
  // and turn around it with the eye. Fade near the eye and under the roof.
  const shaftsGeometry = new THREE.InstancedBufferGeometry();
  shaftsGeometry.setAttribute('position', new THREE.Float32BufferAttribute([
    -.5,0,0, .5,0,0, -.5,1,0, .5,1,0,
  ], 3));
  shaftsGeometry.setIndex([0,1,2, 2,1,3]);
  const positions = [
    -7.6,12.8,5.2, -3.2,15.4,2, 6.8,24,5, 4.9,26.7,1.8,
    -4.3,36.5,6.4, 7,47,5.8, -8,59.5,7, 4.1,67,5.2,
  ];
  shaftsGeometry.setAttribute('beam', new THREE.InstancedBufferAttribute(new Float32Array(positions), 3));
  shaftsGeometry.instanceCount = positions.length / 3;
  const shafts = new THREE.Mesh(shaftsGeometry, new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true,
    blending: THREE.AdditiveBlending, uniforms,
    vertexShader: /* glsl */ `
      uniform vec3 sunDir;
      uniform float church;
      attribute vec3 beam;
      varying vec2 q;
      varying float phase, density;
      void main(){
        q=position.xy;
        phase=beam.y;
        vec3 base=vec3(beam.x*(1.+2.*church),.01,beam.y+church*6.);
        vec3 view=cameraPosition-base;
        vec3 axis=cross(normalize(view),sunDir);
        float width=length(axis);
        float along=position.y;
        vec3 world=base+sunDir*along*28.+axis*q.x*beam.z/max(.09,width);
        density=smoothstep(1.5,7.,length(view))*smoothstep(.02,.28,sunDir.y)*
                smoothstep(.06,.28,width)*(1.3-width*.65);
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float time;
      varying vec2 q;
      varying float phase, density;
      void main(){
        float profile=1.-smoothstep(.04,.51,abs(q.x));
        float height=smoothstep(.0,.13,q.y)*(1.-smoothstep(.45,1.,q.y));
        float drift=phase+time*.35;
        float light=.72+.20*sin(drift)+.08*sin(23.*q.x+drift);
        gl_FragColor=vec4(1.,.87,.68,.075*profile*height*light*density);
      }
    `,
  }));
  shafts.name = 'Dust in sunlight · U';
  shafts.frustumCulled = false;
  scene.add(shafts);
  scene.add(sky, sun, sun.target, fill);
  return {
    shadowSize(size: number) {
      // Same five PCF samples. Widen the penumbra on dense maps only,
      // leaving railings and fine reveals legible on the coarse map.
      sun.shadow.radius = 1 + .7 * (size / 1536);
      if (sun.shadow.mapSize.x === size) return;
      sun.shadow.dispose();
      sun.shadow.map = null;
      sun.shadow.mapSize.set(size, size);
    },
    update(seconds: number) { uniforms.time.value = seconds; },
    set(hour: number, church: boolean, inside: boolean) {
      shafts.visible = !inside;
      uniforms.church.value = Number(church);
      const angle = (hour - 13) * Math.PI / 16;
      const high = Math.max(.025, Math.cos(angle));
      const day = Math.min(1, high * 1.6);
      fog.color.set(0x655c6e).lerp(new THREE.Color(0xf3c596), day).lerp(new THREE.Color(0xdadfdc), high);
      fog.density = inside ? .0027 : .0053 + (1 - high) * .004;
      uniforms.zenith.value.set(0x202542).lerp(new THREE.Color(0x5688af), day);
      sun.target.position.set(0, 4, church ? -28 : -10);
      const ray = uniforms.sunDir.value.set(-Math.sin(angle), high, .68).normalize();
      sun.position.copy(sun.target.position).addScaledVector(ray, 156);
      // Warm direct light, cool open shade and a weaker ochre bounce
      // from the paving. The nave receives diffuse light through glass.
      sun.color.set(0xff9b5b).lerp(new THREE.Color(0xffedd4), high);
      sun.intensity = (inside ? .81 : 2.94) * day;
      fill.intensity = (inside ? 1.16 : 1.64) * (.37 + .63 * day);
      fill.color.set(0x919ecb).lerp(new THREE.Color(0xdbeafa), day);
      const q = church ? 95 : 58;
      Object.assign(sun.shadow.camera, { near: 1, far: 320, left: -q, right: q, top: q, bottom: -q });
      sun.shadow.camera.updateProjectionMatrix();
    },
  };
}
