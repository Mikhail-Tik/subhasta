import { linked } from '../shared/linked';
import * as T from 'three';

// The pupil follows the subject. Mip levels of the scene double as wide,
// low-energy diffusion around flame. No exposure or history from a previous frame.
export function lens(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace, generateMipmaps: true, minFilter: T.LinearMipMapLinearFilter,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  const settings = {
    plate: { value: target.texture }, zMap: { value: target.depthTexture }, focus: { value: 4.7 }, aperture: { value: 1 },
    scope: { value: 0 }, daylight: { value: 0 }, arrival: { value: 0 }, pixel: { value: new T.Vector2() }, near: { value: camera.near }, far: { value: camera.far },
  };
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: settings,
    vertexShader: /* glsl */ `
      varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D plate,zMap;
      uniform vec2 pixel;
      uniform float near,far,focus,aperture,arrival,scope,daylight;
      varying vec2 v;
      void main(){
        float z=texture2D(zMap,v).r;
        float d=near*far/(far+z*(near-far));
        float coc=abs(1.-focus/d);
        float l=log2(1.+aperture*max(0.,coc-.16)*min(15.,11./focus)*(.00092/pixel.y));
        // Focusing changes the circle of confusion in reciprocal distance.
        // A long sight line stays readable at the selected range.
        float defocus=abs(1./max(focus,1.)-1./max(d,1.));
        l+=scope*log2(1.+max(0.,defocus-.0017)*.514/pixel.y);
        vec3 raw=textureLod(plate,v,0.).rgb;
        vec3 c=textureLod(plate,v,clamp(l,0.,4.)).rgb;
        vec3 spread=textureLod(plate,v,4.).rgb;
        vec3 wide=textureLod(plate,v,6.).rgb;
        c+=.19*max(vec3(0.),spread-vec3(.14))+.24*max(vec3(0.),wide-vec3(.1));
        c+=.13*(raw-textureLod(plate,v,1.).rgb)*(1.-smoothstep(.0,1.,l));
        c=sqrt(max(c,vec3(.0001)));
        float grey=dot(c,vec3(.25,.6,.15));
        // Lift the exposed midtones, roll off highlights over the horizon.
        // Apply one gain to RGB so the shaded bay does not turn pink.
        float y=grey*(2.48-.78*daylight)/(1.+grey*(1.55-.78*daylight));
        c=mix(vec3(grey),c,.89)*y/max(.004,grey);
        vec2 e=2.*v-1.;
        c=c*vec3(.978,1.,1.045)*(1.-.085*dot(e,e))+.026*vec3(.45,.7,1.2);
        // Open the vignette into the light over the road, keeping the
        // reins and the rider in the same uninterrupted shot.
        c+=arrival*(c*.061*dot(e,e)+vec3(.046,.037,.028)*(1.+e.y)*.39);
        c*=1.+daylight*vec3(.074,.041,-.022);
        float pupil=length(e*vec2(pixel.y/pixel.x,1.));
        if(scope>0.){
          c=mix(c,max(vec3(.019),(c-vec3(.244,.273,.296))*1.21+.319),scope);
          float ring=exp(-abs(pupil-.936)*63.);
          vec3 rim=vec3(.035,.023,.018)+ring*vec3(.24,.163,.081)*(.56+.44*e.y);
          c=mix(c,rim,scope*smoothstep(.804,.918,pupil));
          c*=1.-.24*scope*smoothstep(.36,.854,pupil);
        }
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        gl_FragColor=vec4(c+grain*.024,1.);
      }`,
  }));
  quad.frustumCulled = false;
  renderer.info.autoReset = false;
  return {
    async prepare(scene: T.Scene) {
      renderer.setRenderTarget(target);
      await renderer.compileAsync(scene, camera);
      renderer.setRenderTarget(null);
      await renderer.compileAsync(quad, camera);
      await linked(renderer);
      // Initialize the skinned meshes, including near variants that start
      // behind the camera. Never upload a new uniform map on approaching a fire.
      const warm = new T.PerspectiveCamera(96, 1, .1, 120);
      warm.position.set(0, 6, 15);
      warm.lookAt(0, 0, -4);
      target.viewport.set(0, 0, 1, 1);
      renderer.setRenderTarget(target);
      renderer.render(scene, warm);
      target.viewport.set(0, 0, target.width, target.height);
      renderer.setRenderTarget(null);
    },
    light(value: number, scope: number) { settings.daylight.value = value; settings.scope.value = scope },
    depart(value: number) { settings.arrival.value = value },
    focus(distance: number, aperture = 1) {
      settings.focus.value = distance;
      settings.aperture.value = aperture;
    },
    resize(w: number, h: number) { target.setSize(w, h); settings.pixel.value.set(1 / w, 1 / h) },
    draw(scene: T.Scene) {
      // The root is fixed in world space. Three normally propagates
      // transforms through hidden groups too. A rider outside the view
      // needs no bone transforms until its group becomes visible again.
      scene.matrixWorldAutoUpdate = false;
      for (let i = 0; i < scene.children.length; i++) {
        const root = scene.children[i];
        if (root.visible) root.updateMatrixWorld();
      }
      renderer.info.reset();
      renderer.setRenderTarget(target); renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(quad, camera);
    }
  };
}
