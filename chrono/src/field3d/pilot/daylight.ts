import * as THREE from 'three';
import { SUN_GLSL } from '../shared/finish';

/** An illustrative July day, not a weather observation. A sky dome keeps the
 * horizon matched to distance fog even when the camera turns or enters the nave. */
export function daylight(scene: THREE.Scene) {
  const fog = new THREE.FogExp2(0xc9d4dc, .005);
  scene.fog = fog;
  const fill = new THREE.HemisphereLight(0xc5dfff, 0xcfad93, 1.9);
  const sun = new THREE.DirectionalLight(0xffe6c1, 3.25);
  sun.castShadow = true;

  const afternoon = new THREE.Color(0xffeacb), bounce = new THREE.Color(0xcfad93);
  const skylight = new THREE.Color(0xc5dfff), blue = new THREE.Color(0x5389bf);
  const amber = new THREE.Color(0xe6b281), silver = new THREE.Color(0xc9d4dc);
  const uniforms = {
    haze: { value: fog.color }, zenith: { value: new THREE.Color() },
    sunlight: { value: sun.color },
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
      uniform vec3 haze,zenith,sunDir,sunlight;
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
        float h=smoothstep(-.02,.57,r.y);
        vec2 p=r.xz*vec2(1.48,2.19)/(.13+max(.0,r.y))+vec2(.003*time,0.);
        float n=noise(p)*.52+noise(2.3*p)*.26+noise(5.4*p)*.14+noise(13.*p)*.08;
        float day=smoothstep(0.,.44,sunDir.y);
        float cloud=smoothstep(.44,.70,n)*smoothstep(.01,.22,r.y);
        float aureole=pow(g,12.);
        vec3 air=mix(haze,zenith,sqrt(h));
        // Warm, sun-facing edge and cooler, denser underside in one layer.
        vec3 vapour=haze*(.46+day*.33)+sunlight*(1.-smoothstep(.46,.86,n))*(.9+aureole)*day;
        air=mix(air,vapour,cloud);
        air+=sunlitHaze(r,sunDir,sunlight,sunDir.y);
        air+=sunlight*(.22*aureole+2.8*pow(g,760.))*(1.-.81*cloud);
        gl_FragColor=vec4(air,1.);
        #include <tonemapping_fragment>
        // Three mixes FogExp2 after tone mapping. Meet it at the horizon.
        gl_FragColor.rgb=mix(haze,gl_FragColor.rgb,smoothstep(-.02,.14,r.y));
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
    exposure: 1,
    shadowSize(size: number) {
      // Scale the bias down with a finer texel so the foot of a wall
      // stays attached. The five-tap PCF kernel still costs the same.
      sun.shadow.radius = .96 + 1.02 * (size / 1536);
      sun.shadow.normalBias = .009 + 16 / size;
      sun.shadow.bias = -.000055 - .066 / size;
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
      this.exposure = (inside ? 1.24 : .94) + .17 * (1 - day);
      fog.color.set(0x655c6e).lerp(amber, day).lerp(silver, high);
      fog.density = inside ? .0019 : (church ? .00455 : .00515) + (1 - high) * .0038;
      uniforms.zenith.value.set(0x202542).lerp(blue, day);
      sun.target.position.set(0, 4, church ? -28 : -10);
      const ray = uniforms.sunDir.value.set(-Math.sin(angle), high, .68).normalize();
      sun.position.copy(sun.target.position).addScaledVector(ray, 156);
      // Warm direct light, cool open shade and a weaker ochre bounce
      // from the paving. The nave receives diffuse light through glass.
      sun.color.set(0xff9651).lerp(afternoon, high);
      sun.intensity = (inside ? .9 : 3.25) * day;
      fill.intensity = (inside ? 1.3 : 1.94) * (.4 + .6 * day);
      fill.color.set(0x8c9bd6).lerp(skylight, day);
      fill.groundColor.set(0x80615e).lerp(bounce, day);
      const q = church ? 95 : 58;
      Object.assign(sun.shadow.camera, { near: 1, far: 320, left: -q, right: q, top: q, bottom: -q });
      sun.shadow.camera.updateProjectionMatrix();
    },
  };
}
