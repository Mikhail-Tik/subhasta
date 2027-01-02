import * as T from 'three';

export function dice(seed: number) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}

// The same sampling lattice runs through the clouds, the hollow and the wood.
export function morning(time: T.IUniform<number>) {
  const rnd = dice(1812), data = new Uint8Array(256 * 256 * 4);
  for (let i = 0; i < data.length; i++) data[i] = rnd() * 256;
  const grain = new T.DataTexture(data, 256, 256);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.minFilter = T.LinearMipMapLinearFilter;
  grain.magFilter = T.LinearFilter;
  grain.needsUpdate = true;
  return {
    time, day: { value: 0 }, glass: { value: 0 }, grain: { value: grain }, opening: { value: -.08 },
    mountFrame: { value: new T.Vector4() }, riderFrame: { value: new T.Vector4() },
    prints: { value: Array.from({ length: 4 }, () => new T.Vector3()) },
  };
}
export type Air = ReturnType<typeof morning>;

export const atmosphere = /* glsl */ `
  uniform sampler2D grain;
  uniform float time, opening, day, glass;
  varying vec3 pos;
  float n(vec2 p){ return texture2D(grain, (p+.5)/256.).r; }
  float billow(vec2 p){
    mat2 spin = mat2(1.67,1.21,-1.21,1.67);
    float a = n(p)*.51;
    p = spin*p; a += n(p)*.26;
    p = spin*p; a += n(p)*.13;
    p = spin*p; return a+n(p)*.07+n(spin*p)*.03;
  }
  vec3 sun(){
    vec2 east=normalize(mix(vec2(opening,-.96),vec2(.86,-.51),smoothstep(9.,99.,cameraPosition.x)));
    return normalize(vec3(east.x,.079+.27*day,east.y));
  }
  float dawn(vec3 ray){ return exp(-length(ray.xz-sun().xz)*3.8); }
  vec3 bank(vec3 ray){ return mix(vec3(.395,.545,.723),vec3(.779,.756,.663),day)+pow(dawn(ray),.66)*vec3(.66,.266,.054); }
  vec3 overcast(vec3 ray){
        float h=max(.001,ray.y), east=dawn(ray);
        vec2 p=ray.xz/(h+.095)*1.35-vec2(time*.009,0.);
        float cloud=billow(p+2.*billow(p*.54));
        float deck=billow(p*2.+vec2(31.,0.));
        float slit=exp(-abs(h-.083+.038*(deck-.5))*22.);
        vec3 tint=mix(bank(ray),vec3(.17,.252,.398),1.-exp(-h*4.2));
        tint+=vec3(.58,.263,.082)*slit*east;
        float heavy=smoothstep(.23,.68,cloud*.74+deck*.26+h*.35);
        vec3 lead=vec3(.093,.136,.203)+.23*deck+.073*cloud+east*slit*vec3(.47,.22,.14);
        vec3 sky=mix(tint+day*vec3(.158,.204,.24),lead+day*vec3(.335,.32,.29),heavy*smoothstep(.02,.16,h)*.92);
        float reach=smoothstep(393.,449.,cameraPosition.x)*(1.-smoothstep(468.,523.,cameraPosition.x));
        float opening=reach*east*exp(-abs(h-.129)*7.8);
        sky+=vec3(.38,.212,.069)*opening*(.84+.16*deck);
        float glow=length(ray-sun());
        sky+=vec3(1.,.661,.298)*(.43*exp(-glow*11.)+1.35*(1.-smoothstep(.018,.023,glow)))*(1.-heavy*.95);
        float side=smoothstep(28.,68.,cameraPosition.x)*(1.-smoothstep(.12,.69,east))*(1.-smoothstep(.15,.66,day));
        return mix(sky,vec3(dot(sky,vec3(.29,.57,.14)))*vec3(.95,1.,1.05),side*.64);
  }
  vec3 air(vec3 c,vec3 p){
    vec3 d = p-cameraPosition; float r=length(d);
    vec2 q = p.xz*vec2(.11,.22)-vec2(.07*time,0.);
    float top = -.6+3.2*n(q*.4)+n(q)-.4*n(q*3.);
    float low = 1.-smoothstep(-1.6,1.8,p.y-top);
    float travel=smoothstep(28.,68.,cameraPosition.x);
    low=mix(low,low*.27+.11,travel);
    float haze=(r*.010+max(0.,r-7.)*.026*low)*(1.-.36*day);
    c*=1.+day*vec3(.286,.242,.137);
    float lift=smoothstep(65.,106.,cameraPosition.x)*(1.-smoothstep(148.,197.,cameraPosition.x));
    float left=1.-smoothstep(2.,16.,p.z+16.28+.19*p.x);
    haze+=lift*left*smoothstep(6.,49.,r)*(.06+.79*n(q*.76)+.21*n(3.*q));
    haze*=1.-.857*glass;
    haze+=max(0.,r-153.)*.016;
    float shaft=pow(dawn(normalize(d)),.89)*(.64+.36*n(q*.41));
    // Looking across the valley, distant crowns share the grey of the cloud base.
    vec3 ray=normalize(d);
    float side=travel*(1.-smoothstep(.12,.69,dawn(ray)))*(1.-smoothstep(.15,.66,day));
    vec3 veil=mix(bank(ray),vec3(.444,.496,.548)+.18*day,side*.87);
    return mix(c,veil*(.661+.32*smoothstep(0.,120.,r))+vec3(.49,.213,.047)*shaft*(.45+low),1.-exp(-haze));
  }
  void paint(vec3 c){
    gl_FragColor=vec4(pow(max(c,vec3(.001)),vec3(2.2)),1.);
    #include <colorspace_fragment>
  }
`;
export const world = /* glsl */ `
  varying vec3 pos;
  void main(){
    pos=(modelMatrix*vec4(position,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
  }
`;

export function sky(u: Air) {
  const material = new T.ShaderMaterial({
    uniforms: u, side: T.BackSide, depthWrite: false, vertexShader: world,
    fragmentShader: atmosphere + /* glsl */ `
      void main(){
        vec3 ray=normalize(pos-cameraPosition);
        paint(overcast(ray));
      }`,
  });
  const dome = new T.Mesh(new T.SphereGeometry(410, 32, 20), material);
  dome.renderOrder = 9;
  return dome;
}
