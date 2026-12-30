import * as T from 'three';
import albedo from './lroc.jpg?no-inline';
import heights from './ldem.jpg?no-inline';

export const V = T.Vector3;
export const fruit = new V(-.092, 4, -Math.sqrt(9 ** 2 - 2.33 ** 2 - .092 ** 2));
export const moonRay = new V(.092, 2.33, fruit.z).normalize();
export const sunRay = new V(1, .14, -.065).normalize();
export function random(seed: number) {
  return () => ((seed = Math.imul(seed, 1664525) + 1013904223 | 0) >>> 0) / 4294967296;
}

// Filtered octave noise in a single repeating lookup. No external sky, grain or bark images.
export function clouds() {
  const n = 512, data = new Uint8Array(n*n), rand = random(13);
  const field = new Float32Array(n*n);
  for (let m = 4; m <= n; m *= 2) {
    const a = Float32Array.from({ length: m*m }, () => rand() - .5);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x*m/n, v = y*m/n, i = u|0, j = v|0;
      const fx = u-i, fy = v-j, k = (i+1)%m, l = (j+1)%m;
      field[y*n+x] += ((a[j*m+i]*(1-fx)+a[j*m+k]*fx)*(1-fy) + (a[l*m+i]*(1-fx)+a[l*m+k]*fx)*fy) * (4/m)**.62;
    }
  }
  for (let i=0; i<data.length; i++) data[i] = Math.min(255, Math.max(0, 125+field[i]*104));
  const tex = new T.DataTexture(data,n,n,T.RedFormat);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = T.LinearFilter; tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = tex.needsUpdate = true;
  return tex;
}
export function lighting() {
  const nightGlow={value:0};
  const grain = { value: clouds() }, time = { value: 0 }, dusk = { value: 0 };
  const sky = new T.Mesh(new T.SphereGeometry(1,32,16), new T.ShaderMaterial({
    side:T.BackSide, depthWrite:false, depthTest:false, uniforms:{grain,time,dusk,nightGlow,sun:{value:sunRay}},
    vertexShader:`
      varying vec3 ray;
      void main(){ray=position; gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);gl_Position.z=gl_Position.w;}`,
    fragmentShader:`
      uniform sampler2D grain; uniform float time,dusk,nightGlow; uniform vec3 sun; varying vec3 ray;
      void main(){
        vec3 d=normalize(ray); float y=max(0.,d.y), a=distance(d,sun);
        float w=smoothstep(-.6,1.,d.x);
        vec3 horizon=mix(vec3(.93,.8,.65),vec3(1.,.87,.64),w);
        vec3 c=mix(horizon,mix(vec3(.49,.64,.75),vec3(.71,.73,.74),w),smoothstep(-.026,.32,y));
        c=mix(c,vec3(.21,.405,.615),smoothstep(.19,.84,y));
        vec2 uv=d.xz/(y+.07)*vec2(.19,.42)+vec2(time*.0012,0.);
        float n=texture2D(grain,uv*.38).r*.62+texture2D(grain,uv*1.38).r*.38;
        float cloud=smoothstep(.426,.732,n)*smoothstep(.02,.14,y);
        c=mix(c,mix(vec3(1.,.865,.717),vec3(.58,.59,.637),smoothstep(.58,.78,n)),cloud*.74);
        c+=vec3(1.,.66,.28)*(.29*exp(-a*2.5)+.44*exp(-a*9.)+1.25*exp(-a*53.)+1.-smoothstep(.004,.005,a));
        float veil=texture2D(grain,d.xy*vec2(4.,29.)+time*.001).r;
        c+=vec3(.29,.16,.072)*(veil-.37)*(1.-smoothstep(.14,.32,y));
        c=mix(c,vec3(.024,.043,.079)+vec3(.05,.064,.092)*n*n,dusk);
        float separation=length(d-normalize(vec3(.153,.397,-.906)));
        c+=nightGlow*vec3(.078,.088,.117)*exp(-separation*13.);
        vec2 skyGrid=d.xy*163.;
        float star=fract(sin(dot(floor(skyGrid),vec2(15.7,78.41)))*8541.3);
        float radius=clamp(length(fwidth(skyGrid))*.86,.044,.36);
        float core=1.-smoothstep(0.,radius,length(fract(skyGrid)-.5));
        c+=nightGlow*(vec3(.044,.081,.121)*(.47+.72*n)+.89*smoothstep(.985,1.,star)*core);
        float dust=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        gl_FragColor=vec4(c+(dust-.5)*.012,1.);
      }`
  }));
  sky.frustumCulled=false; sky.renderOrder=-100;
  return {sky,grain,time,dusk,nightGlow};
}
export type Light = ReturnType<typeof lighting>;

/** LRO near side, orthographic disc. Difference the LOLA heights in the east direction to break the terminator. */
export async function quarter() {
  const loader = new T.TextureLoader();
  const [colour, dem] = await Promise.all([albedo,heights].map(url=>loader.loadAsync(url)));
  const soft = {value:1}, daylight = {value:1};
  const moon = new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    uniforms:{colour:{value:colour},dem:{value:dem},soft,daylight},transparent:true,depthWrite:false,
    vertexShader:`varying vec2 st; void main(){st=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 st; uniform sampler2D colour,dem; uniform float soft,daylight;
      void main(){
        float r=length(st),e=max(.003,fwidth(r))+.048*soft;
        vec3 n=normalize(vec3(st,sqrt(max(0.,1.-r*r))));
        vec2 uv=vec2(.5+atan(n.x,max(.00001,n.z))/6.283185,.5+asin(clamp(n.y,-1.,1.))/3.141593);
        vec2 offset=vec2(.00098,0.);
        float slope=texture2D(dem,uv-offset).r-texture2D(dem,uv+offset).r;
        float light=n.x+.124*n.y+clamp(slope*.27,-.022,.022);
        // Even a steep crater wall should cover at least one fragment.
        float penumbra=max(e,.68*fwidth(light));
        float rock=texture2D(colour,uv,soft*3.).r;
        vec3 c=vec3(1.,.928,.745)*(.12+rock*1.13+.085*sqrt(max(0.,light)));
        float edge=smoothstep(-penumbra,penumbra,light)*(1.-smoothstep(1.-e,1.+e,r));
        if(daylight<.5){
          vec3 earthshine=vec3(.092,.145,.216)*(.968+.056*rock);
          c=mix(earthshine,c,smoothstep(-penumbra,penumbra,light));
          edge=1.-smoothstep(1.-e,1.+e,r);
        }
        gl_FragColor=vec4(mix(c,vec3(.456,.558,.636)+c*.446,daylight),edge*(1.-daylight*.02));
      }`
  }));
  moon.renderOrder=-1;
  moon.scale.setScalar(.008889*350);
  return {moon,soft,daylight};
}

// 5 ribs, a hollow round the stem, a smaller calyx and a local bruise. All dimensions in metres.
export function apple(light: Light, seed=0) {
  const obj = new T.Group(), skin = new T.SphereGeometry(1,96,64), pos=skin.attributes.position;
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i), a=Math.atan2(x,z);
    const dent=Math.exp(-((x-.53)**2+(y+.24)**2+(z-.81)**2)*88);
    const r=.0398*(1+.12*y+.022*Math.cos(a*5+seed)*(y*y+.2)-dent*.041);
    pos.setXYZ(i,x*r,.040*(y-Math.sign(y)*Math.abs(y)**11*(y>0?.34:.16))+.00095*Math.sin(a*5+seed)*(1-y*y)*y,z*r);
  }
  skin.computeVertexNormals();
  const body=new T.Mesh(skin,new T.ShaderMaterial({
    uniforms:{grain:light.grain,nightGlow:light.nightGlow, seed:{value:seed},sun:{value:new V(1,.18,.04)}},
    vertexShader:`
      varying vec3 p,N,E;
      void main(){
        p=position*25.; N=normalize(mat3(modelMatrix)*normal);
        E=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 p,N,E; uniform vec3 sun; uniform sampler2D grain; uniform float seed,nightGlow;
      float fleck(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.54);}
      void main(){
        vec2 uv=vec2(atan(p.x,abs(p.z)<.00001?.00001:p.z),p.y);
        float grainy=texture2D(grain,uv*3.).r;
        float blush=texture2D(grain,uv*vec2(1.13,.38)+seed).r;
        float pore=fleck(floor(uv*198.));
        float red=smoothstep(.22,.73,.41+p.x*.18-.28*p.y+blush*1.19-.62+.052*cos(63.*uv.x+grainy*6.+blush*11.)+.08*cos(seed));
        vec3 base=mix(vec3(.74,.76,.19),vec3(.85,.129,.076),red);
        base*=.81+.28*grainy+.14*pore;
        vec2 cell=uv*vec2(24.,23.);
        float lenticel=(1.-smoothstep(.035,.107,length(fract(cell)-.5)))*step(.74,fleck(floor(cell)));
        base=mix(base,vec3(1.,.81,.41),lenticel*.67);
        float hole=length(p-vec3(.54,-.23,.76));
        base*=.68+.32*smoothstep(.04,.15,hole);
        if(seed>1.)base*=.24+.76*smoothstep(.035,.07,hole);
        vec3 l=normalize(sun),v=normalize(E),n=normalize(N);
        float nd=dot(n,l), rim=1.-clamp(dot(n,v),0.,1.);
        float h=max(0.,dot((l+v)/max(.00001,length(l+v)),n))*(.995+.005*pore);
        vec3 c=base*(vec3(.20,.16,.24)+vec3(1.06,.87,.49)*smoothstep(-.13,.89,nd));
        c+=vec3(.89,.29,.045)*exp(-abs(nd-.22)*4.)*.34;
        c+=vec3(1.,.87,.57)*(.21*pow(h,12.)+.68*pow(h,122.));
        c+=vec3(.32,.32,.42)*max(0.,n.y)*.32+vec3(.31,.18,.12)*pow(rim,3.);
        c*=1.-.65*smoothstep(.54,.74,p.y)*(1.-smoothstep(.04,.4,length(p.xz)));
        float crescent=smoothstep(-.38,.21,nd)*pow(rim,1.48);
        vec3 reflected=base*vec3(.34,.31,.47)+vec3(.032,.053,.106);
        vec3 moonlight=vec3(.85,.92,1.)*(.13*max(n.y,0.)+.82*crescent);
        c=mix(c,reflected+moonlight,nightGlow);
        gl_FragColor=vec4(c,1.);
      }`
  }));
  const stem=new T.Mesh(new T.CylinderGeometry(.0013,.0022,.029,9),new T.MeshStandardMaterial({color:0x694021}));
  stem.position.set(-.003,.039,0);stem.rotation.z=.25;
  obj.add(body,stem);
  return obj;
}

/** A curved, folded blade on a petiole, attached only to the picked fruit. */
export function picked(light:Light){
  const obj=apple(light);
  const blade=new T.PlaneGeometry(1,1,30,8),p=blade.attributes.position;
  for(let i=0;i<p.count;i++){
    const t=p.getX(i)+.5,v=p.getY(i)*2;
    const width=.0145*Math.sin(Math.PI*t)**.81*(1-.064*(i%2));
    p.setXYZ(i,-.0063+.064*t,.049+.018*Math.sin(t*3.43)+v*width*.57,v*width+.007*t*t+.005*Math.abs(v));
  }
  blade.computeVertexNormals();
  const leaf=new T.Mesh(blade,new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{grain:light.grain,nightGlow:light.nightGlow},
    vertexShader:`varying vec2 st; varying vec3 n;
    void main(){n=normalMatrix*normal;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform sampler2D grain;uniform float nightGlow;varying vec2 st;varying vec3 n;
    void main(){
      float side=abs(st.y-.5),vein=exp(-side*79.)+.31*exp(-abs(fract(st.x*10.-side*1.55)-.5)*57.);
      float glow=.38+.48*abs(n.x+.17*n.y)+.41*texture2D(grain,st*.83).r;
      gl_FragColor=vec4((vec3(.41,.53,.13)*glow+vec3(.32,.28,.09)*vein)*(1.-.52*nightGlow),1.);
    }`
  }));
  obj.add(leaf);
  return obj;
}
