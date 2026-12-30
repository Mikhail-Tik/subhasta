import { landingPoints } from './shoal';
import { firstDip,ownBreath } from './rite';
import * as THREE from 'three';
import type { RoomScene } from '../../../types/sandbox';
import { noise2, seedOf, smooth } from '../wind';

/** The gradient of each travelling wave has a sine and a cosine component along
 *  each axis. Sum them at the bank, then advance their phase together on the GPU.
 *  Interference is continuous even at the midpoint between two swimmers. */
export function wakes(data:RoomScene) {
  const size=512, field=new Float32Array(size*size*4);
  const centres = data.people!.filter(f=>((f.depth||0)>.1&&!f.path)||f.dress==='byzantine-clergy');
  for (const {at:[x,z],id} of centres) {
    const u=x*size/24,v=(z+10)*size/24, seed=seedOf(id)%137;
    for(let j=Math.max(0,Math.floor(v-34));j<Math.min(size,v+34);j++) {
      for(let i=Math.max(0,Math.floor(u-34));i<Math.min(size,u+34);i++) {
        const k=(j*size+i)*4, dx=i+.5-u,dz=j+.5-v;
        const d=Math.hypot(dx+.003*dz*dz,dz);
        const reach=smooth(34,2,d)*smooth(1,4,d)/Math.max(1,d);
        // Partial crests curve downstream even before the surface shear.
        const phase=d*(.49+.0011*seed)+seed-.087*dz+.28*Math.sin(.18*dx+seed);
        const arc=.72+.28*Math.cos(.26*dz+seed+.13*dx);
        const a=arc*reach*Math.cos(phase), b=arc*reach*Math.sin(phase);
        field[k]!+=dx*a; field[k+1]!+=dz*a;
        field[k+2]!+=dx*b; field[k+3]!+=dz*b;
      }
    }
  }
  const pixels=new Uint8Array(field.length);
  for (let i=0;i<pixels.length;i++) pixels[i]=Math.max(0,Math.min(255,Math.round(128+85*field[i]!)));
  const tex=new THREE.DataTexture(pixels,size,size);
  tex.magFilter=tex.minFilter=THREE.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

/** Seamless, band-limited ripples and banks of mist from one periodic noise field. */
function current() {
  const n=256, pixels=new Uint8Array(n*n*4);
  for(let i=0;i<n;i++) for(let j=0;j<n;j++){
    const x=i/n, y=j/n, k=4*(j*n+i);
    for (let a=0;a<4;a++) {
      const q=[6,17,47,89][a]!;
      let sum=0;
      for(let u=0;u<2;u++) for(let v=0;v<2;v++) {
        sum+=(u?x:1-x)*(v?y:1-y)*noise2((x-u)*q,(y-v)*q);
      }
      pixels[k+a]=sum*255;
    }
  }
  const tex=new THREE.DataTexture(pixels,n,n);
  tex.wrapS=tex.wrapT=THREE.RepeatWrapping;
  tex.magFilter=THREE.LinearFilter; tex.minFilter=THREE.LinearMipMapLinearFilter; tex.generateMipmaps=true;
  tex.needsUpdate=true;
  return tex;
}

// Keep the common water mesh, mirror camera (including its dynamic quality controls),
// sky and clock. This reach has a shallow bed and many point sources of capillary waves.
const surface = /* glsl */ `
  uniform float uT, uSunK, uDay, uMirrorK, uLevel, morning;
  uniform vec3 uTop, uHorizon, uSun;
  uniform vec4 uMoon, foot, plumes[5], currents[5];
  uniform float departed;
  uniform sampler2D uMirror, ripples, walkers, contactMap;
  varying vec3 vWorld, vFlow, vTint;
  varying vec4 vMirror, vBox;
  #include <fog_pars_fragment>
  void main(){
    vec2 p=vWorld.xz, flow=vFlow.xy*vFlow.z;
    vec3 eye=cameraPosition-vWorld;
    float d=length(eye);
    vec3 V=eye/d;
    vec4 a=texture2D(ripples,(p-flow*uT*.34)*vec2(.09,.04));
    vec4 b=texture2D(ripples,(p.yx-flow.yx*uT*.53)*vec2(.28,.52)+a.rg*.05);
    vec4 chop=texture2D(ripples,(p-flow*uT*.49)*vec2(.16,.072)+.09*b.rg);
    vec2 g=(a.gb-.5)*.093+(b.rg-.5)*.053+(b.ba-.5)*.058+(chop.ba-.5)*.071;
    vec2 st=(p+vec2(0.,10.)+.088*(b.rg-.5)+.048*(chop.gb-.5))/24.;
    vec4 wake=(texture2D(walkers,st)-128./255.)*3.;
    float remain=1.-departed*(1.-smoothstep(.28,.98,length(p-vec2(8.61,5.45))));
    wake*=remain;
    float phase=uT*2.64+2.9*chop.r+.7*b.g;
    vec2 wave=wake.rg*cos(phase)+wake.ba*sin(phase);
    float energy=min(1.,dot(wake,wake));
    float rings=dot(wave,vec2(.8,.6));
    float broken=smoothstep(.24,.68,chop.g+.33*a.b);
    g+=wave*(.014+.049*broken)+vec2(.022,.008)*(chop.gb-.5);
    if(plumes[0].w>0. && p.x<22. && abs(p.y)<15.){
      for(int j=0;j<5;j++){
        vec4 center=plumes[j];
        if(center.w<.01)break;
        vec2 q=p-center.xy-vec2(0.,.18*center.z);
        float d1=length(q)+.001;
        float front=d1-.17-.64*center.z+.053*(a.r+chop.g-1.);
        float wake=center.w*exp(-54.*front*front-1.65*center.z)*sin(36.*front+2.34*b.r);
        g+=.164*wake*q/d1;
        rings+=wake;
      }
    }
    // A broken silhouette follows the head forward and down. Cells drift
    // downstream and burst at different ages, after the head has passed.
    float body=0.,foam=0.;
    if(currents[0].w>0. && p.x<22. && abs(p.y)<15.){
      for(int j=0;j<5;j++){
        vec4 at=currents[j];
        if(at.w<.001)break;
        vec2 q=p-at.xy;
        if(dot(q,q)>.93)continue;
        q+=.143*(b.rg-.5)+.051*(a.rg-.5);
        float depth=smoothstep(0.,.54,at.z)*(1.-smoothstep(1.58,2.31,at.z));
        vec2 stretch=q*vec2(2.55,3.93)+vec2(.21,.12)*depth;
        body+=depth*exp(-dot(stretch,stretch))*(.51+.56*chop.b);
        q.y-=.112*at.z;
        float air=at.w*exp(-12.*dot(q,q))*(.53+.36*sin(at.z*6.21+.41));
        vec2 cells=q*vec2(14.,12.);
        vec2 cell=floor(cells);
        float r=fract(sin(dot(cell,vec2(27.,51.7)))*5421.);
        vec2 dp=fract(cells)-vec2(.28+.41*r,.31+.39*fract(7.*r));
        float radius=(.036+.16*fract(3.68*r))*sin(3.14159*fract(at.z*.93+r));
        float edge=length(dp)-radius;
        foam+=air*(.51+.49*chop.r)*exp(-184.*edge*edge)*(1.-smoothstep(-.021,.109,dp.y));
        g+=air*(chop.ba-.5)*.14;
      }
    }
    if(foot.w<0.){
      vec2 off=p-foot.xy-vec2(0.,.14*fract(foot.z*1.93));
      float d0=length(off)+.001;
      float t=fract(foot.z*1.93);
      float ripple=(-foot.w)*exp(-82.*pow(abs(d0-.09-.32*t),2.)-1.3*t)*sin(56.*d0-22.*t+1.98*b.r+2.*chop.g);
      g+=.071*ripple*off/d0;
      rings+=ripple;
    }
    if(foot.w>0.) {
      // Two successive footfalls, drifted downriver. The train decays after
      // the last stride rather than following the clock forever.
      vec2 q=p-foot.xy;
      for(int j=0;j<2;j++){
        float t=fract(foot.z*1.31)*.76+float(j)*.76;
        vec2 offset=q+vec2(.66*t,.08*t+.11*cos(3.14159*(floor(foot.z*1.31)-float(j))));
        float dist=length(offset)+.0001;
        float front=dist-.13-.92*t+.044*(chop.g-.5);
        float ripple=foot.w*exp(-66.*front*front-1.31*t)*sin(35.*front+1.1);
        g+=.153*ripple*offset/dist;
        rings+=.79*ripple;
      }
    }
    vec3 N=normalize(vec3(-g.x,1.,-g.y));
    vec3 R=reflect(-V,N);
    float ndv=max(dot(N,V),0.);
    float f=.065+.79*pow(1.-ndv,3.7);
    // Far ripples subtend much less than one pixel. The broad component
    // is sampled in world space, and the shorter ridges follow the current.
    vec4 reach=texture2D(ripples,(p-.24*uT*flow)*vec2(.0049,.0031)+.014*a.gr);
    float fleece=dot(reach.rgb,vec3(.54,.29,.17));
    float breeze=smoothstep(.18,.86,fleece+.24*(chop.b-.5));
    float filament=smoothstep(.21,.8,reach.a+.25*b.g-.1);
    float low=(1.-smoothstep(2.,5.,cameraPosition.y));
    vec3 sky=mix(uHorizon,uTop,smoothstep(0.,.8,abs(R.y)));
    sky=mix(sky,vec3(.95,.64,.34),morning*.29*(1.-abs(R.y)));
    vec3 refl=sky;
    if(uMirrorK>0. && abs(vWorld.y-uLevel)<.03) {
      vec2 h=normalize(V.xz+vec2(.0001));
      vec2 uv=vMirror.xy/vMirror.w + vec2(dot(vec2(-h.y,h.x),g)*.13,dot(h,g)*.30);
      vec3 seen=textureLod(uMirror,clamp(uv,.002,.998),.04+smoothstep(7.,37.,d)*1.23).rgb;
      // Beyond the near reflection the footprint of a texel spans
      // many wavelets. Blend out the sharp line of the mirrored horizon.
      float ridge=smoothstep(2.,11.,cameraPosition.y);
      float farWater=smoothstep(3.+12.*ridge,51.+91.*ridge,d*(.64+.32*reach.g+.35*a.r));
      float spread=farWater*(.96+.01*ridge);
      vec3 smoked=mix(vec3(.103,.124,.109),vec3(.229,.195,.138),.38+.52*breeze);
      vec3 farSky=mix(mix(smoked*uDay,sky*.36,.27+.23*filament),sky*.66,ridge);
      refl=mix(mix(sky,farSky,spread),mix(seen*.29,farSky,spread),uMirrorK);
    }
    refl=mix(refl,refl*vec3(1.06,.96,.71)+vec3(.024,.023,.008),morning);
    float shallow=1.-smoothstep(.68,6.33,p.x+(a.r-.5)*1.23+.54*(b.b-.5));
    float shadow=smoothstep(.51,1.,energy);
    vec3 bed=mix(vec3(.054,.068,.039),vec3(.042,.068,.052),a.r)*(.052+.948*uDay)*(.76+.44*a.g);
    bed=mix(bed,vec3(.149,.12,.065)*(.075+.925*uDay),shallow);
    // Scatter by the length of the path through the water. Even the
    // grazing ray contains some silt. Do not switch materials at the
    // last row of people or at the end of the reflection target.
    float column=1.-exp(-.079*max(0.,p.x+1.8*(fleece-.5)));
    vec3 silt=mix(vec3(.117,.102,.061),vec3(.061,.087,.072),column)*(.052+.948*uDay);
    bed=mix(bed,silt*(.85+.31*fleece),.54*low);
    float mirror=f*(1.-.32*low*column);
    vec3 c=mix(bed,refl,mirror)*(1.-.12*shadow);
    float glade=breeze*(.4+.6*filament)*(.33+.67*broken);
    c+=vec3(.071,.048,.023)*glade*low*morning*(.44+.56*column);
    c+=vec3(.039,.031,.022)*smoothstep(.38,.81,reach.r+.21*b.r)*low*uDay*(.47+.53*chop.g);
    float flash=pow(max(0.,dot(R,uSun)),510.)*(.35+.65*broken)*(1.-.94*smoothstep(5.,32.,cameraPosition.y));
    // Wide glints are visible through the morning veil from the ridge.
    float overlook=smoothstep(3.,27.,cameraPosition.y);
    float ribbon=exp(-pow(abs(p.y+.29*p.x-6.+19.*(a.x-.5))/(13.+.068*abs(p.x)),2.));
    c=mix(c,c*.31+vec3(.031,.045,.044)+ribbon*vec3(.28,.17,.075)*(.12+.73*broken),overlook*morning);
    float moon=pow(max(0.,dot(R,uMoon.xyz)),320.);
    c+=vec3(1.,.72,.36)*(flash*uSunK+uDay*broken*(.046*pow(clamp(rings,0.,1.),7.)+.009*max(0.,rings)));
    c+=vec3(.72,.83,1.)*moon*uMoon.w;
    // A highlight rides the wind-facing slope, not an entire noise cell.
    float needles=smoothstep(.61,.85,b.b)*smoothstep(.25,.81,chop.a);
    c+=vec3(.53,.49,.37)*needles*max(0.,dot(N,uSun))*.29*uDay;
    float crest=max(0.,rings+.33*chop.a-.13);
    c+=uDay*vec3(.22,.186,.128)*smoothstep(.33,.88,crest)*broken*(.03+.17*b.b)*smoothstep(.2,.62,chop.a);
    c+=uDay*vec3(.063,.056,.048)*smoothstep(.54,.79,b.a)*smoothstep(.43,.81,chop.g)*(.3+f);
    float meniscus=remain*texture2D(contactMap,st+.0024*(a.rg-.5)).r;
    // Where a body interrupts the glitter path, see a short length of wet
    // fabric through the surface, and its dark reflection downstream.
    float gloom=texture2D(contactMap,st+vec2(.008,.001)*(1.+.6*b.a)).r;
    // The reflected sky breaks along a narrow lip. The old radial dark
    // patches obscured sleeves and made flat discs around standing figures.
    float soften=1.-smoothstep(3.,11.,d);
    float wakeSide=texture2D(contactMap,st-.003*V.xz+.018*g).r;
    float shortShadow=remain*(gloom*.021+meniscus*.029+wakeSide*.017);
    c=mix(c,bed,shortShadow);
    float rim=smoothstep(.09,.37,meniscus)*(1.-smoothstep(.38,.81,meniscus))*(.55+.39*b.g)*(1.-smoothstep(.04,.45,body));
    float lap=sin(phase-12.*meniscus+3.*b.b);
    c+=vec3(.19,.164,.12)*rim*uDay*(.25+.75*broken)*smoothstep(-.66,.81,lap);
    c*=1.-.041*meniscus*(1.-.4*lap);
    c+=vec3(.091,.081,.058)*rim*soften*uDay*smoothstep(.43,.69,b.g+.42*rings);
    c=mix(c,bed*vec3(.84,.96,.78),min(.53,body*.54));
    c+=foam*uDay*vec3(.81,.72,.57);
    float ridges=smoothstep(.076,.36,energy)*smoothstep(.26,.77,broken);
    c+=vec3(.092,.076,.042)*ridges*pow(max(.0,rings+.21*b.a),3.)*uDay;
    if(foot.w<0.){
      float hand=length(p-foot.xy);
      c+=(-foot.w)*(.014+.14*a.b*broken)*smoothstep(.26,.65,b.b)*exp(-6.*hand)*smoothstep(.18,.5,rings);
      c*=1.+.17*foot.w*(1.-smoothstep(.053,.145,hand));
      c+=vec3(.46,.39,.27)*(-foot.w)*exp(-18.*hand)*smoothstep(.22,.71,b.a+.4*rings);
    }
    // A long, broken ray across the low river. Individual facets catch
    // the light even when the distant capillary waves are below pixel size.
    vec2 px=gl_FragCoord.xy;
    float glitter=fract(sin(dot(floor(px*vec2(.17,1.)),vec2(42.21,26.974)))*48124.);
    float shaft=exp(-pow(abs(p.y+.26*p.x+7.+.011*p.x*sin(p.x*4.))/(3.1+abs(p.x)*.022),2.));
    c+=overlook*morning*shaft*vec3(.83,.53,.237)*(.061+3.2*pow(glitter,8.));
    if(p.x>149.){
      float farEdge=215.+19.*sin(.025*p.y)+18.*a.r-p.x;
      float reflected=1.-smoothstep(-4.,24.,farEdge+9.*(chop.b-.5));
      float shade=reflected*(1.-smoothstep(221.,277.,p.x+21.*chop.r));
      c*=1.-.31*shade*(.29+.81*broken);
    }
    // Ripples break the hull's reflected edge and carry the broken
    // colours of the striped sail towards the viewer.
    if(overlook>0. && p.x>94. && p.x<136.){
      vec2 keel=p-vec2(130.,-70.);
      vec2 hull=vec2(.985*keel.x+.174*keel.y,-.174*keel.x+.985*keel.y);
      hull+=vec2(.95*a.r+.51*b.g-.77,.93*chop.g-.45);
      float shade=1.-smoothstep(.73,1.15,length(hull/vec2(2.21,10.27)));
      float down=-hull.x;
      float spread=abs(hull.y+.071*down+down*.31*(chop.r-.5));
      float hullEnd=1.-smoothstep(8.,10.82,spread);
      float skirt=hullEnd*(1.-smoothstep(1.17,7.1,down))*smoothstep(-1.35,1.,down);
      float brokenSail=smoothstep(2.,4.,down)*(1.-smoothstep(4.8,15.,down))*(1.-smoothstep(2.9,5.8,spread));
      vec3 stripe=mix(vec3(.062,.008,.004),vec3(.49,.31,.14),smoothstep(-.35,.41,sin(2.61*spread+2.*a.b)));
      c=mix(c,c*.13+vec3(.014,.013,.007),overlook*max(shade,.86*skirt)*(.55+.41*broken));
      c=mix(c,stripe,overlook*morning*brokenSail*(.12+.48*broken));
      c+=overlook*uDay*vec3(.49,.35,.21)*hullEnd*exp(-2.8*abs(down-2.03))*smoothstep(.41,.77,b.g);
    }
    // Transmission is strongest when looking down. It is the submerged
    // surface itself that fades with its depth, in the linen shader.
    float windows=smoothstep(.043,.37,ndv);
    float transmission=(.051+.127*windows+.142*shallow+.071*meniscus+.034*shadow+.14*body);
    if(foot.w<0.)transmission+=.285*exp(-9.*length(p-foot.xy));
    transmission*=exp(-.048*max(0.,p.x-2.))*(1.-smoothstep(21.,51.,p.x));
    transmission*=1.-.7*smoothstep(.05,.54,flash);
    gl_FragColor=vec4(c,clamp(1.-transmission,.26,.992));
    if(cameraPosition.y<-.08){
      float windowRay=smoothstep(.59,.87,-dot(V,N)+.19*(chop.b-.5));
      vec3 roof=mix(vec3(.043,.069,.049),sky*.68,windowRay);
      float gleam=pow(max(0.,dot(-V,N)),8.);
      roof+=vec3(.24,.208,.132)*broken*(chop.g+.48*gleam);
      gl_FragColor=vec4(roof,.98-.22*windowRay);
    }
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
    #ifdef USE_FOG
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(331.,462.,p.x)*.57);
    #endif
  }
`;

// Contact shadows and the raised lip of water travel with the current.
function contacts(data:RoomScene){
  const n=512, pixels=new Uint8Array(n*n);
  for(const f of data.people!)if(f.depth&&!f.path){
    const x=f.at[0]*n/24,z=(f.at[1]+10)*n/24;
    for(let i=Math.max(0,Math.floor(x-16));i<Math.min(n,x+16);i++)
      for(let j=Math.max(0,Math.floor(z-16));j<Math.min(n,z+16);j++){
        const k=j*n+i, d=Math.hypot(i+.5-x,(j+.5-z)*.83);
        pixels[k]=Math.max(pixels[k]!,Math.round(255*smooth(7.2,3.1,d)));
      }
  }
  const t=new THREE.DataTexture(pixels,n,n,THREE.RedFormat);
  t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;return t;
}

export const spit=(z:number)=>213+19*Math.sin(.025*z)+42*noise2(z*.019,1)+4*noise2(z*.14,11);

export function river(data:RoomScene,group:THREE.Group,clock:THREE.IUniform<number>){
  // Layered crowns and sandbanks on the far side dissolve into the sky.
  const edge=new THREE.BufferGeometry(), points:number[]=[], shades:number[]=[], triangles:number[]=[];
  for(let row=0;row<3;row++){
    const base=points.length/3;
    for(let j=0;j<=1030;j++){
      const z=2.88*j-1483, distant=noise2(z*.005,row*6), clumps=noise2(z*.039,73+row);
      const x=448+93*row+32*distant+14*clumps;
      const high=3+row*5.6+(13+3*row)*distant**2+7*clumps*clumps+1.31*Math.sin(z*.291)+1.89*noise2(z*.148,row);
      for(const v of [0,1]){
        // In a view nearly parallel to the river the end of each belt of
        // trees is visible. Let it dwindle to a spit below the waterline.
        points.push(x,-1+high*v*smooth(1477,1080+row*96,Math.abs(z)),z);
        const tone=new THREE.Color([0x777658,0x908771,0xb09c80][row]!).multiplyScalar(.69+.28*v+.24*clumps);
        shades.push(tone.r,tone.g,tone.b);
      }
      if(j>0){
        const i=base+2*j;
        triangles.push(i-2,i-1,i,i,i-1,i+1);
      }
    }
  }
  // A low island cuts across the high view before the more distant
  // floodplain vanishes in mist. Sand, willows and the shaded waterline
  // share the same bends. The banks taper into the current at both ends.
  for(let i=0;i<=1224;i++){
    const z=-365+i*.457, base=points.length/3;
    const reach=smooth(0,146,i)*smooth(1224,1012,i);
    const x=spit(z);
    const gap=noise2(z*.039,5), trees=(1.26+1.81*gap**2+.81*noise2(z*.291,5)+.47*noise2(z*1.247,43)**2)*reach;
    const fleck=noise2(z*.49,8);
    const row=(dx:number,h:number,hex:number,k:number)=>{
      points.push(x+dx,h-(1-reach)*2,z);
      const a=new THREE.Color(hex).multiplyScalar(k);
      shades.push(a.r,a.g,a.b);
    };
    row(-8,-.51,0x323c32,.76);
    row(-6,.08+.17*fleck,0x493e25,.79+.44*fleck);
    row(0,.19+.24*gap,0x947758,.61+.66*fleck);
    row(2,.76+.33*gap,0x4f5635,.5+.51*fleck);
    row(7,trees+.49,0x525b39,.39+.95*fleck);
    row(19,trees*.55,0x4e5c37,.7+.22*fleck);
    if(i>0)for(let j=base;j<base+5;j++)triangles.push(j-6,j,j+1,j-6,j+1,j-5);
  }
  edge.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  edge.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));edge.setIndex(triangles);
  const opposite=new THREE.Mesh(edge,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  opposite.name='Пойма за рекой';group.add(opposite);
  const plumes=Array.from({length:5},()=>new THREE.Vector4(0,0,0,0));
  const currents=Array.from({length:5},()=>new THREE.Vector4());
  const departed={value:0};
  const events:Array<[number,number,number,number,boolean]>=[];
  for(const [start,x,z,own] of data.people!.filter(p=>!!firstDip[p.id]).map(p=>
      [firstDip[p.id]!,p.at[0],p.at[1],false] as const)){
    for(let i=0;i<3;i++)for(const delay of [.39,2.36])events.push([start+4*i+delay,x,z,delay>2?1.1:.86,own]);
  }
  for(let i=0;i<3;i++)for(const delay of [.39,2.36])events.push([ownBreath+4*i+delay,10.55,5.64,1.6,true]);
  events.sort((a,b)=>b[0]-a[0]);
  const foot=new THREE.Vector4(0,0,0,0);
  const contactMap=contacts(data),noise=current(), wake=wakes(data), morning={value:0}, day={value:0};
  // Broken veils at different distances leave the foreground crisp. The low edge
  // disappears into the ground and the top dissolves before it reaches the skyline.
  const fog=new THREE.ShaderMaterial({
    uniforms:{clock, morning, day, ripples:{value:noise}},
    transparent:true, depthWrite:false, side:THREE.DoubleSide, forceSinglePass:true,
    vertexShader:/* glsl */ `
      varying vec2 v; varying vec3 veilP;
      void main(){v=uv;veilP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:/* glsl */ `
      varying vec2 v; varying vec3 veilP;
      uniform float clock, morning,day;
      uniform sampler2D ripples;
      void main(){
        vec2 st=vec2(v.x*6.-clock*.003,v.y*.48);
        vec4 n=texture2D(ripples,st);
        float a=(.45*n.r+.36*n.g+.19*n.b)*smoothstep(0.,.23,v.y)*(1.-smoothstep(.23,1.,v.y));
        // Keep the whole first ten metres clear. A soft toe above the
        // ground, vanishing ends and a moving, broken crest on each veil.
        float farVeil=smoothstep(38.,90.,abs(veilP.x));
        float distanceFade=smoothstep(10.7,24.,abs(cameraPosition.x-veilP.x));
        float lift=texture2D(ripples,vec2(veilP.z*.038+clock*.008,veilP.x*.018)).g;
        float low=smoothstep(.025+.22*lift,.48+.84*lift,veilP.y);
        a*=distanceFade*low*smoothstep(0.,.22,min(v.x,1.-v.x))*
          mix(.33,.85,farVeil)*smoothstep(.14,.62,n.r+.32*lift);
        gl_FragColor=vec4(mix(vec3(.167,.24,.39),vec3(1.12,.67,.31),morning*(.29+.48*n.r+.11*sin(v.x*49.+v.y*1.9))),a*(.11*day+.81*morning));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `});
  // All seven banks of mist share a program. Draw the far veils before
  // the closer ones in one batch, including in the water's mirror.
  const pos:number[]=[],uv:number[]=[],ix:number[]=[];
  for(const [x,z,height,wide] of [[-253,-34,39,883],[-157,30,32,564],[76,40,9,500],[-41,20,12,227],[-24,-9,3.3,95],[-11,0,5.2,67],[-4,0,1.08,58]] as const) {
    const i=pos.length/3;
    for(const v of [1,0])for(const u of [0,1]){
      pos.push(x,height*(v-.18),z+wide*(.5-u));uv.push(u,v);
    }
    ix.push(i,i+2,i+1,i+2,i+3,i+1);
  }
  const veils=new THREE.BufferGeometry();
  veils.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  veils.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  veils.setIndex(ix);
  const band=new THREE.Mesh(veils,fog);
  band.name='Речной туман';
  group.add(band);
  return {
    foot,
    pulses(t:number,entered:boolean){
      let i=0;
      for(const [at,x,z,strength,own] of events){
        if(t<at||(own&&!entered))continue;
        if(t-at>1.5||i===5)break;
        plumes[i++]!.set(x,z,t-at,strength*smooth(1.5,1,t-at));
      }
      if(!entered && t>48){
        const landings=landingPoints();
        for(let n=landings.length-1;n>=0 && i<5;n--){
          const f=landings[n]!,age=t-f.at;
          if(age<0 || f.y>-.08)continue;
          if(age>1.5)break;
          plumes[i++]!.set(f.x,f.z,age,.47*smooth(1.5,.83,age));
        }
      }
      for(;i<5;i++)plumes[i]!.w=0;
      departed.value=entered?0:smooth(48.4,51,t);
      i=0;
      for(const [at,x,z,strength,own] of events){
        if(t<at||own||strength>1)continue;
        const age=t-at;
        if(age>2.7||i===5)break;
        currents[i++]!.set(x,z,age,smooth(2.7,1.7,age));
      }
      for(;i<5;i++)currents[i]!.w=0;
    },
    connect(g:THREE.Group) {
      const water=g.getObjectByName('Вода');
      if(!(water instanceof THREE.Mesh && water.material instanceof THREE.ShaderMaterial)) throw Error('Missing river surface');
      const m=water.material;
      Object.assign(m.uniforms,{contactMap:{value:contactMap},ripples:{value:noise},walkers:{value:wake},morning,foot:{value:foot},departed,currents:{value:currents},plumes:{value:plumes}});
      // In a dive the underside is a genuine ceiling. The single draw
      // also keeps the shore geometry from showing through the entire sky.
      m.side=THREE.DoubleSide;m.forceSinglePass=true;
      m.fragmentShader=surface;
    },
    light(k:number,dawn:number){day.value=k; morning.value=dawn;},
    dispose(){wake.dispose();noise.dispose();contactMap.dispose();}
  };
}
