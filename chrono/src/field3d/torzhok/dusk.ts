import * as T from 'three';

// Keep radiance until after the lantern and the pale sky have bled into
// neighbouring pixels. Warm the lights, leaving blue in the open shadows.
export function dusk() {
  const target = new T.WebGLRenderTarget(1, 1, {type: T.HalfFloatType, samples:4});
  const screen = new T.Scene(), ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const dim = new T.Vector2();
  const material = new T.ShaderMaterial({
    uniforms:{light:{value:target.texture}, pixels:{value:dim}},
    depthTest:false, depthWrite:false,
    vertexShader:`varying vec2 v; void main(){v=uv; gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:/* glsl */ `
      varying vec2 v;
      uniform sampler2D light;
      uniform vec2 pixels;
      void main() {
        vec2 d=v-.5;
        float edge=dot(d,d);
        vec3 c=texture2D(light,v).rgb;
        vec3 halo=vec3(0.);
        vec2 dir=vec2(.726,.688);
        for(int i=1;i<=16;i++){
          float f=float(i)/16.;
          vec2 q=dir*pixels.y/pixels*(.002+.048*f*f);
          vec3 s=texture2D(light,v+q).rgb;
          halo+=clamp(s-.39,0.,1.95);
          dir=mat2(-.737,.675,-.675,-.737)*dir;
        }
        c+=halo*.027*vec3(1.,.88,.65);
        c*=max(.36,1.1-1.48*edge);
        float l=dot(c,vec3(.21,.71,.08));
        c=mix(vec3(l),c,.89);
        c*=mix(vec3(.86,.98,1.17),vec3(1.09,.95,.81),smoothstep(.0,.27,l));
        gl_FragColor=vec4(c,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        gl_FragColor.rgb=.98*gl_FragColor.rgb+vec3(.017,.019,.026)+.023*grain;
      }`
  });
  const plane = new T.PlaneGeometry(2, 2);
  screen.add(new T.Mesh(plane, material));
  return {
    compile(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      renderer.getDrawingBufferSize(dim);
      target.setSize(dim.x, dim.y);
      const previous = renderer.getRenderTarget();
      let yard: Promise<unknown>;
      renderer.setRenderTarget(target);
      try { yard = renderer.compileAsync(scene, camera); }
      finally { renderer.setRenderTarget(previous); }
      return Promise.all([yard, renderer.compileAsync(screen, ortho)]);
    },
    paint(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.Camera) {
      renderer.getDrawingBufferSize(dim);
      target.setSize(dim.x, dim.y);
      const previous = renderer.getRenderTarget();
      renderer.setRenderTarget(target);
      try { renderer.render(scene, camera); }
      finally { renderer.setRenderTarget(previous); }
      renderer.render(screen, ortho);
    },
    dispose() {target.dispose();material.dispose();plane.dispose();}
  };
}
