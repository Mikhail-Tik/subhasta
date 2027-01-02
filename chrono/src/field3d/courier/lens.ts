import { preparePrograms } from './safe';
import * as T from 'three';

// The pupil follows the subject. Mip levels of the scene double as wide,
// low-energy diffusion around flame. No exposure or history from a previous frame.
export function eyePixels(w:number,h:number) {
  // Spend the existing pixel budget on the circular field. At most
  // 1.5 samples per screen pixel along each axis of a wide display.
  return Math.max(1,Math.floor(Math.min(Math.sqrt(w*h),Math.min(w,h)*1.5)));
}

export function lens(renderer: T.WebGLRenderer, camera: T.PerspectiveCamera) {
  const target = new T.WebGLRenderTarget(1, 1, {
    colorSpace: T.SRGBColorSpace, generateMipmaps: true, minFilter: T.LinearMipMapLinearFilter,
    depthTexture: new T.DepthTexture(1, 1, T.UnsignedIntType),
  });
  let width=1,height=1;
  const settings = {
    apertureScale: { value: new T.Vector2(1,1) }, imageScale: { value: new T.Vector2(1,1) },
    plate: { value: target.texture }, zMap: { value: target.depthTexture }, focus: { value: 4.7 }, aperture: { value: 1 },
    spare: { value: 0 }, scope: { value: 0 }, daylight: { value: 0 }, arrival: { value: 0 }, pixel: { value: new T.Vector2() }, near: { value: camera.near }, far: { value: camera.far },
  };
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({
    depthWrite: false, depthTest: false, uniforms: settings,
    vertexShader: /* glsl */ `
      varying vec2 v;
      void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D plate,zMap;
      uniform vec2 pixel,apertureScale,imageScale;
      uniform float spare,near,far,focus,aperture,arrival,scope,daylight;
      varying vec2 v;
      void main(){
        vec2 e=2.*v-1.;
        float pupil=length(e*apertureScale);
        vec2 uv=.5+(.5*e)*imageScale;
        float z=texture2D(zMap,uv).r;
        float d=near*far/max(.0001,far+z*(near-far));
        float coc=abs(1.-focus/max(d,.0001));
        float l=log2(1.+aperture*max(0.,coc-.16)*min(15.,11./max(focus,.0001))*(.00092/max(pixel.y,.000001)));
        // Focusing changes the circle of confusion in reciprocal distance.
        // A long sight line stays readable at the selected range.
        float defocus=abs(1./max(focus,1.)-1./max(d,1.));
        l+=scope*log2(1.+max(0.,defocus-.0027)*.308/max(max(pixel.x,pixel.y),.000001));
        vec3 raw=textureLod(plate,uv,0.).rgb;
        vec3 c=raw;
        if(spare<.999 || scope>.0){
          c=mix(textureLod(plate,uv,clamp(l,0.,4.)).rgb,raw,min(spare,1.)*(1.-scope));
          // Suppress single-pixel glints on fine grass and hair without
          // lifting the dark side of a silhouette across a depth break.
          vec3 small=textureLod(plate,uv,1.).rgb;
          float contrast=length(raw-small);
          c=mix(c,small,(.035+.23*smoothstep(.01,.095,contrast))*(1.-smoothstep(.0,1.,l))*(1.-min(spare,1.)));
        }
        if(spare<1.999){
          vec3 spread=textureLod(plate,uv,4.).rgb;
          vec3 halo=.19*max(vec3(0.),spread-vec3(.14));
          if(spare<.999) halo+=.24*max(vec3(0.),textureLod(plate,uv,6.).rgb-vec3(.1))*(1.-spare);
          c+=halo*(1.-smoothstep(1.,2.,spare))*(1.-.76*scope);
        }
        c=sqrt(max(c,vec3(.0001)));
        float grey=dot(c,vec3(.25,.6,.15));
        // Lift the exposed midtones, roll off highlights over the horizon.
        // Apply one gain to RGB so the shaded bay does not turn pink.
        float y=grey*(2.48-.78*daylight)/(1.+grey*(1.55-.78*daylight));
        c=mix(vec3(grey),c,.89)*y/max(.004,grey);
        c=c*vec3(.978,1.,1.045)*(1.-.085*dot(e,e))+.026*vec3(.45,.7,1.2);
        // Open the vignette into the light over the road, keeping the
        // reins and the rider in the same uninterrupted shot.
        c+=arrival*(c*.061*dot(e,e)+vec3(.046,.037,.028)*(1.+e.y)*.39);
        c*=1.+daylight*vec3(.074,.041,-.022);
        // Low sun: retain separation in the cooler skylit shadows.
        float morning=(1.-smoothstep(.08,.45,daylight))*(1.-scope);
        c=mix(c,max(vec3(.011,.012,.014),(c-vec3(.062,.066,.077))*vec3(1.15,1.106,1.066)),morning);
        c*=1.-morning*.128*dot(e,e);
        c+=morning*vec3(.083,.042,.014)*smoothstep(.34,.81,c.r);
        if(scope>0.){
          // The dark mounting passes the eye as the rider turns. The
          // edge of the objective rolls off gently, the centre stays clear.
          float seat=smoothstep(.03,.38,scope);
          float open=smoothstep(.56,1.,scope);
          float cover=seat*(1.-open);
          c=mix(c,max(vec3(.017),(c-vec3(.255,.249,.242))*1.19+.232),scope);
          c*=1.-.84*cover;
          float radius=.91-.63*cover;
          float rimLight=exp(-abs(pupil-radius-.054)*111.)+.24*exp(-abs(pupil-radius-.028)*162.);
          vec3 rim=vec3(.026,.021,.016)+rimLight*vec3(.242,.174,.093)*(.54+.44*e.y);
          c*=1.-.19*scope*smoothstep(.48,.92,pupil);
          c=mix(c,rim,seat*smoothstep(radius-.055,radius+.024,pupil));
        }
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        gl_FragColor=vec4(c+grain*(.024-.011*scope),1.);
      }`,
  }));
  quad.frustumCulled = false;
  renderer.info.autoReset = false;
  return {
    async prepare(scene: T.Scene) {
      await preparePrograms(renderer,scene,camera,quad,target);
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
    spare(level: number, dt: number) {
      const s = settings.spare;
      s.value += T.MathUtils.clamp(level - s.value, -dt*1.6, dt*1.6);
    },
    dispose() { target.dispose(); quad.geometry.dispose(); quad.material.dispose() },
    light(value: number, scope: number) { settings.daylight.value = value; settings.scope.value = scope },
    depart(value: number) { settings.arrival.value = value },
    focus(distance: number, aperture = 1) {
      settings.focus.value = Math.max(.001, distance);
      settings.aperture.value = aperture;
    },
    resize(w: number, h: number) {
      width=w;height=h;
      const short=Math.min(w,h);
      settings.apertureScale.value.set(w/short,h/short);
    },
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
      // A fresh target needs a complete chain. Generate it after the
      // first render, not also on the blank texture during allocation.
      // At the lowest tier there is no post-render update, so initialise
      // it on allocation instead (the scope may reopen later).
      // Reuse one colour/depth pair, including on the phone. A scope
      // frame draws the square field, then maps it to the short axis.
      const centred=settings.scope.value===1;
      const side=eyePixels(width,height);
      target.setSize(centred?side:width,centred?side:height);
      settings.pixel.value.set(1/target.width,1/target.height);
      if(centred)settings.imageScale.value.copy(settings.apertureScale.value);
      else settings.imageScale.value.set(1,1);
      const levels = settings.spare.value < 1.999 || settings.scope.value > 0;
      target.texture.generateMipmaps = !levels;
      renderer.setRenderTarget(target);
      target.texture.generateMipmaps = levels;
      renderer.render(scene, camera);
      renderer.setRenderTarget(null); renderer.render(quad, camera);
    }
  };
}
