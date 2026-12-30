import * as T from 'three';
import { smoothstep } from '../core/math';
import { type Light } from './light';
import { cottages, downs, farmMap } from './relief-land';

/** A moving bank of clouds and the displaced shadow of the same bank.
 * Two different heights, with billows and fine detail from the garden sky. */
const cover=/* glsl */ `
  uniform sampler2D grain;
  uniform float wind;
  float deck(vec2 q){
    vec2 uv=(q+vec2(22.*wind,2.*wind))*vec2(.000049,.000078);
    // Long wave shear and cloud streets on different headings.
    uv+=.254*sin(q.yx*vec2(.000133,.000111)+.3*sin(q.xy*.00022));
    float f=texture2D(grain,uv*.093).r;
    float g=texture2D(grain,uv*.039+vec2(.61,.33)).r;
    uv=mat2(.846,.535,-.535,.846)*uv+vec2(f+.42*g,g-.71*f)*.84;
    float a=texture2D(grain,uv).r;
    float b=texture2D(grain,uv*3.7+vec2(a*.18,0.)).r;
    float c=texture2D(grain,uv*14.3+vec2(b,a)*.193).r;
    return a*.324+b*.24+c*.149+f*.217+g*.07;
  }
`;
/** One spatial scale all the way out, including the perspective of the
 * hamlet and the curvature beneath the high cloud. No screen-space zoom. */
export function relief(light:Light,orchard?:T.Group) {
  const village=cottages(orchard);
  // Cottage yards and shadows share a canvas whose axes are still in metres.
  // A broad crown shadow anchors each trunk before we see it from above.
  const woods=orchard?.userData.woods as number[]|undefined;
  if(woods){
    const mark=village.marks.image.getContext('2d')!;
    for(let i=0;i<woods.length;i+=3){
      const x=woods[i],z=woods[i+1],r=woods[i+2];
      mark.beginPath();mark.ellipse(x-2.3*r,z+.15*r,3.14*r,1.2*r,-.065,0,2*Math.PI);
      mark.fillStyle='rgba(23,20,10,.52)';mark.fill();
      mark.beginPath();mark.ellipse(x-.26*r,z,1.21*r,.92*r,0,0,2*Math.PI);
      mark.fillStyle='rgba(23,20,10,.24)';mark.fill();
    }
  }
  const world=new T.Group(),uniforms={grain:light.grain,wind:{value:0},weight:{value:0},farms:{value:farmMap()},marks:{value:village.marks}};
  const farmland=downs();
  const hill=new T.Mesh(farmland,new T.ShaderMaterial({
    transparent:true,uniforms,side:T.DoubleSide,forceSinglePass:true,
    vertexShader:/* glsl */ `
      attribute float tint; uniform sampler2D grain; varying vec3 p; varying float slope,bend;
      void main(){
        p=position;slope=mix(tint,1.,.88*smoothstep(1350.,5050.,length(p.xz)));bend=texture2D(grain,p.xz*(.00078*.24)).r;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:cover+/* glsl */ `
      varying vec3 p; varying float slope,bend;
      uniform sampler2D farms,marks;
      uniform float weight;
      void main(){
        float h=max(0.,cameraPosition.y),d=distance(p,cameraPosition);
        vec2 m=p.xz;
        float r=-m.y;
        // Must agree with the valley in relief-land.ts; the water broadens downstream.
        float nearBed=-329.+378.*smoothstep(210.,525.,r)+79.*sin(.0121*r)+17.*sin(.027*r);
        float bed=246.*sin(r*.0047+.6*sin(r*.011))+128.*cos(r*.0021);
        float x=mix(mix(nearBed,bed,smoothstep(465.,1190.,r)),614.*sin(r*.00224)+272.*sin(r*.0011),smoothstep(850.,4500.,r))
          +1580.*smoothstep(3900.,17000.,r)*sin(.00091*r);
        float row=smoothstep(30.,1230.,r);
        float wide=4.8+row*5.1+smoothstep(800.,7400.,r)*31.;
        float pixel=clamp(length(fwidth(m)),.29,400.);
        vec2 q=m*.00078;
        float bush=texture2D(grain,q*1.63).r;
        // One furrow stops being resolved long before the whole field.
        // Stagger the fine octaves and integrate their contrast out with
        // the footprint in metres. A repeated 4.5 m tile must not paint
        // a new set of parallel ridges over the original crop markings.
        vec2 furrows=mat2(.735,.678,-.678,.735)*q+bush*.019;
        float rough=texture2D(grain,furrows*14.2).r;
        float leaf=texture2D(grain,q*55.+vec2(rough,bush)*.92).r;
        rough=mix(rough,.49,smoothstep(2.,15.,pixel));
        leaf=mix(leaf,.49,smoothstep(.8,5.,pixel));
        float broad=texture2D(grain,q*.24+vec2(bush,rough)*.043).r;
        // Interpolate the broad bend between vertices at low altitude:
        // a single 8-bit step in the grain shifts a field edge by 80 cm.
        vec2 uv=mat2(.957,.29,-.29,.957)*q+vec2(bush*.036,rough*.004+mix(bend,broad,smoothstep(150.,320.,length(m)))*.16);
        vec3 crop=texture2D(farms,uv+vec2(.14,.03),.74*smoothstep(.36,3.,pixel)).rgb;
        vec3 forest=vec3(.187,.218,.117)*(.47+.44*rough+.43*leaf+.36*bush);
        float trees=smoothstep(.52,.617,.41*broad+.31*bush+.14*rough+.14*leaf);
        vec3 c=mix(crop,forest,trees);
        c*=vec3(1.073,1.025,.983)*(.41+.27*broad+.46*leaf+.45*rough)*slope;
        float earthshine=texture2D(grain,m*.22+vec2(bush,rough)).r;
        earthshine=mix(earthshine,.49,smoothstep(.29,1.26,pixel));
        c*=.81+.39*earthshine;
        float earth=texture2D(grain,q*vec2(.02,.048)).r;
        c=mix(c,vec3(.21,.264,.163)*(.54+.74*earth+.22*broad),smoothstep(3300.,25400.,d));
        // A lane between two broken rows of houses. Long shadows extend
        // west of each eave, away from the light on the right of the frame.
        vec3 marksHere=texture2D(marks,(m+vec2(1065.,2020.))/2130.).rgb;
        marksHere=mix(marksHere,vec3(1.),smoothstep(1920.,2210.,length(m)));
        float lane=clamp(1.-marksHere.g/max(.01,marksHere.r),0.,1.);
        float closeUp=1.-smoothstep(60.,85.,length(m));
        float crossRoad=abs(57.+m.y-11.*sin(.02*m.x));
        float footpath=abs(m.x+10.5+.334*m.y)+(rough-.5)*1.06;
        float corner=min(crossRoad,footpath+max(0.,-m.y-56.)+max(0.,21.+m.y));
        lane=mix(lane,1.-smoothstep(1.08,1.91+pixel,corner+.4*leaf),closeUp);
        float yard=clamp(1.-marksHere.b/max(.01,marksHere.r),0.,1.);
        c=mix(c,vec3(.419,.437,.184)*(.57+.45*leaf+.47*earthshine),max(yard,.91-.91*smoothstep(18.,58.,length(m))));
        c=mix(c,vec3(.687,.526,.327)*(.45+.43*rough+.63*earthshine),lane);
        c*=mix(1.,marksHere.r,.79);
        // Sunlight in the exposed channel and small lines of trees by the banks.
        float bank=abs(m.x-x)+(rough-.5)*wide*.11;
        float spread=1.-smoothstep(17100.,33000.,r);
        float edge=smoothstep(wide,wide+max(pixel,1.3*fwidth(bank)),bank);
        c=mix(c,forest*.84,spread*(1.-smoothstep(wide*1.38,wide*(2.37+bush*2.4)+pixel,bank)));
        float shine=smoothstep(-.18,.35,(p.x-cameraPosition.x)/max(1.,d)+.61*rough-.22);
        vec3 water=mix(vec3(.28,.41,.473),vec3(.96,.759,.418),shine);
        c=mix(c,water*(.7+.58*leaf+.16*earthshine),spread*(1.-edge)*min(1.,wide*1.62/pixel));
        c*=1.-.45*smoothstep(.49,.618,deck(m+vec2(3580.,-430.)));
        vec3 haze=mix(vec3(.691,.681,.637),vec3(.983,.776,.483),smoothstep(-.43,1.,p.x/max(1.,d)));
        float dusk=smoothstep(800.,12400.,h);
        haze=mix(haze,vec3(.433,.588,.76),dusk);
        float mist=1.-exp(-max(d-52.,0.)/(490.+5.6*h));
        c=mix(c,haze,mist*.92);
        c=mix(c,vec3(.18,.35,.55),.38*smoothstep(6200.,45000.,h));
        float rim=1.-smoothstep(6.,21.,d/max(200.,h));
        gl_FragColor=vec4(c,weight*rim);
      }`
  }));
  hill.renderOrder=-60;
  const roofFade={value:0};
  const hamlet=new T.Mesh(village.geo,new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,forceSinglePass:true,vertexColors:true,uniforms:{...uniforms,weight:roofFade},
    vertexShader:/* glsl */ `
      varying vec3 stone, p;
      void main(){stone=color;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}
    `,
    fragmentShader:/* glsl */ `
      uniform sampler2D grain;uniform float weight;
      varying vec3 stone,p;
      void main(){
        float far=distance(cameraPosition,p);
        vec3 c=stone*(.58+.61*texture2D(grain,(p.xz+p.y)*.09).r+.25*texture2D(grain,(p.xz+p.y)*.72).r);
        float mist=1.-exp(-max(far-52.,0.)/(490.+5.6*max(0.,cameraPosition.y)));
        c=mix(c,vec3(.86,.74,.55),mist*.93);
        gl_FragColor=vec4(c,weight*(1.-smoothstep(1190.,4600.,far)));
      }`
  }));
  hamlet.renderOrder=-55;
  const bushes=new T.Mesh(village.copses,new T.ShaderMaterial({
    transparent:true,side:T.DoubleSide,forceSinglePass:true,vertexColors:true,
    uniforms:{...uniforms,canopy:village.canopy??light.grain},
    vertexShader:/* glsl */ `
      varying vec3 tint,p; varying vec2 st;
      void main(){
        tint=color;p=position;st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:/* glsl */ `
      varying vec3 tint,p;varying vec2 st;
      uniform sampler2D canopy; uniform float weight;
      void main(){
        vec4 leaf=texture2D(canopy,st);
        if(leaf.a<.45)discard;
        vec3 c=tint*(.43+.95*leaf.rgb);
        float d=distance(cameraPosition,p);
        float mist=1.-exp(-max(d-52.,0.)/(490.+5.6*max(0.,cameraPosition.y)));
        c=mix(c,vec3(.86,.74,.55),mist*.93);
        gl_FragColor=vec4(c,weight*(1.-smoothstep(1190.,4600.,d)));
      }`
  }));
  bushes.renderOrder=-54;
  // The cloud banks pass partly in front of one another. Opaque roofs and
  // tree tops underneath them still write their own depth.
  const layers=new T.BufferGeometry(),points:number[]=[],indices:number[]=[];
  const n=40;
  const metres=(i:number)=>Math.sign(i)*750*Math.expm1(.162*Math.abs(i));
  for(let j=-n;j<=7;j++)for(let i=-n;i<=n;i++){
    const x=metres(i),z=metres(j),k=points.length/3;
    points.push(x,-(x*x+z*z)/12742000,z);
    if(i>-n&&j>-n)indices.push(k-2*n-2,k-1,k,k-2*n-2,k,k-2*n-1);
  }
  layers.setAttribute('position',new T.Float32BufferAttribute(points,3));
  layers.setIndex(indices);
  const clouds=[1620,1930].map((height,j)=>{
    const sheet=new T.Mesh(layers,new T.ShaderMaterial({
      transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
      uniforms:{...uniforms,loft:{value:j}},vertexShader:cover+/* glsl */ `
        uniform float loft;
        varying vec3 p;
        void main(){
          p=position;
          float swell=deck(p.xz+vec2(70.,-90.)*loft);
          p.y+=loft*.98*420.*smoothstep(.42,.665,swell);
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
        }`,
      fragmentShader:cover+/* glsl */ `
        varying vec3 p; uniform float weight,loft;
        void main(){
          float h=max(0.,cameraPosition.y);
          vec2 m=p.xz+vec2(70.,-90.)*loft;
          float base=deck(m);
          float dark=deck(m+vec2(91.,-64.));
          vec2 flake=mat2(.627,.779,-.779,.627)*m*.00119;
          float ashes=texture2D(grain,flake+vec2(base,dark)*.48).r;
          ashes=mix(ashes,.5,.84*smoothstep(4900.,14500.,h));
          float cloud=smoothstep(.46+loft*.042,.592+loft*.043,base+.144*(ashes-.5));
          float lobe=clamp(.62+5.7*(base-dark)+.37*ashes+.13*loft,.24,1.25);
          vec3 pearl=mix(vec3(1.,.79,.59),vec3(.93,.97,1.),smoothstep(1700.,14200.,h));
          vec3 c=mix(vec3(.367,.438,.56),pearl,lobe);
          float d=distance(p,cameraPosition);
          float opacity=weight*smoothstep(1520.+740.*loft,2050.+720.*loft,h);
          gl_FragColor=vec4(c,cloud*opacity*(1.-smoothstep(3.,13.,d/max(500.,h)))*.92);
        }`
    }));
    sheet.position.y=height;sheet.renderOrder=4+j;
    return sheet;
  });
  world.add(hill,hamlet,bushes,...clouds);
  function update(height:number,time:number){
    // Reveal distant roofs in the gap between hedge tops as soon as the
    // eye rises. Bring the ground into focus separately, underneath.
    world.visible=height>2.36&&height<62000;
    roofFade.value=smoothstep(2.36,4.34,height);
    hill.visible=height>3.65;
    // During the fade the hill must not cut holes in the orchard floor.
    hill.material.depthWrite=height>=7.6;
    uniforms.weight.value=smoothstep(3.65,7.6,height)*(1-smoothstep(15800,62000,height));
    uniforms.wind.value=time;
    hamlet.visible=height<4600;
    bushes.visible=height>3.65&&!!village.canopy&&hamlet.visible;
    clouds.forEach((cloud,i)=>{cloud.visible=height>1520+i*740;});
  }
  return {world,update,maps:[uniforms.farms.value,uniforms.marks.value]};
}
