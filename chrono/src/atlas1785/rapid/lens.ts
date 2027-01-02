import {
  DepthTexture, HalfFloatType, Mesh, OrthographicCamera, PlaneGeometry, Scene,
  ShaderMaterial, Vector2, WebGLRenderTarget,
} from 'three'

// Small-scale occlusion in the contact between two objects, then the same
// exposure for reflections, shaded cloth and the bright parts of the foam.
export function lens(near: number,far: number) {
  const frame = new WebGLRenderTarget(1,1,{type:HalfFloatType,samples:4,depthTexture:new DepthTexture(1,1)})
  const step = new Vector2(), scene = new Scene(), camera = new OrthographicCamera(-1,1,1,-1,0,1)
  const screen = new ShaderMaterial({
    uniforms:{photo:{value:frame.texture},depth:{value:frame.depthTexture},pixel:{value:step},near:{value:near},far:{value:far}},
    depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 tex;
      void main(){ tex=uv; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`
      varying vec2 tex;
      uniform vec2 pixel;
      uniform sampler2D photo, depth;
      uniform float near,far;
      float z(vec2 p) {
        return near*far/(far-texture2D(depth,p).r*(far-near));
      }
      float occlusion(float d,vec2 dir,float amount) {
        float delta=d-z(tex+dir);
        return smoothstep(.005,.03,delta/amount)*(1.-smoothstep(.28,1.,abs(delta)/amount));
      }
      void main(){
        float d=z(tex);
        vec2 k = vec2(.89,.456);
        float ao=0.;
        float amount=min(.7,d*.094);
        for(int i=0;i<9;i++){
          float radius = (float(i)+.85)*pixel.y*1.5;
          vec2 offset=k*vec2(pixel.x/pixel.y,1.)*radius;
          float a=occlusion(d,offset,amount);
          float b=occlusion(d,-offset,amount);
          ao+=max(0.,a+b-.99)+.13*(a+b);
          k=mat2(.362,.932,-.932,.362)*k;
        }
        vec3 col=texture2D(photo,tex).rgb;
        // Keep the near crest crisp, soften only the distant foliage.
        vec3 distant=vec3(0.);
        for(int i=0;i<8;i++) {
          distant+=texture2D(photo,tex+k*pixel*(1.16+float(i)*.21)).rgb;
          k=mat2(.591,.807,-.807,.591)*k;
        }
        col=mix(col,distant*.125,.69*smoothstep(15.,41.,d));
        col*=exp(-ao*.227);
        vec2 veil=(tex-vec2(.33,.88))*vec2(1.85,2.4);
        col+=vec3(.17,.153,.117)*exp(-dot(veil,veil)*3.7)*smoothstep(9.,43.,d);
        float lum=dot(col,vec3(.25,.66,.09));
        col=mix(vec3(lum),col,1.09);
        col=max(col,vec3(.0));
        col=col*1.36/(.89+.66*col);
        col=pow(col,vec3(1.075,1.073,1.093));
        float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))-.5;
        col+=.042*grain*sqrt(col);
        gl_FragColor=vec4(col,1.);
        #include <colorspace_fragment>
      }`,
  })
  scene.add(new Mesh(new PlaneGeometry(2,2),screen))
  return {frame,camera,scene,resize(w: number,h: number){frame.setSize(w,h);step.set(1/w,1/h)}}
}
