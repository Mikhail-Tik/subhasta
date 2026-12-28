// The two meshes meet at the edge of the road. Both sample the same earth
// in world metres. Large clay beds, gullies left by rain, then loose grit.
export const loam=`
  float flake(vec2 p){
    vec3 a=fract(vec3(p.xyx)*vec3(.1031,.11369,.13787));
    a+=dot(a,a.yzx+19.19);
    return fract((a.x+a.y)*a.z);
  }
  float earthNoise(vec2 p){
    vec2 i=floor(p), t=fract(p);
    t=t*t*(3.-2.*t);
    return mix(mix(flake(i),flake(i+vec2(1,0)),t.x),mix(flake(i+vec2(0,1)),flake(i+1.),t.x),t.y);
  }
  vec3 deposits(vec2 p,vec3 base,float nearK,float path){
    if(nearK<.002)return base;
    float silt=earthNoise(p*.41);
    float lumps=earthNoise(p*2.13+silt*2.);
    float clod=earthNoise(p*8.17+2.*lumps);
    float crack=abs(earthNoise(vec2(.87,1.91)*p+vec2(lumps*.29,.37*silt))-.56);
    float runoff=(1.-smoothstep(.006,.091,crack))*smoothstep(.31,.74,silt+.23*clod);
    float grass=smoothstep(.56,.84,.77*silt+.41*lumps+.19*clod)*(1.-.98*path);
    vec3 c=mix(base,vec3(.236,.106,.048),smoothstep(.51,.94,lumps+.23*clod)*.52);
    c=mix(c,vec3(.119,.139,.035)*(.72+.64*clod),grass*.84);
    c*=.69+.28*silt+.17*lumps+.17*clod-.3*runoff;
    c=mix(c,vec3(.292,.224,.15),.69*smoothstep(.79,.96,clod)*smoothstep(.41,.65,lumps));
    return mix(base,c,nearK);
  }
`;
