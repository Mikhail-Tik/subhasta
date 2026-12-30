import * as T from 'three';
import type { Light } from './light';

// The corner of a bound notebook and the fold of a wool coat at the left elbow.
export function pocket(light:Light){
  const group=new T.Group(),book=new T.Group();
  const cloth=(colour:number,grain:number)=>new T.ShaderMaterial({
    uniforms:{noiseMap:light.grain,base:{value:new T.Color(colour).convertLinearToSRGB()},weave:{value:grain}},
    vertexShader:`varying vec3 p,N;
      void main(){p=position;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
    fragmentShader:`varying vec3 p,N;uniform vec3 base;uniform sampler2D noiseMap;uniform float weave;
      void main(){
        vec2 uv=(p.xy+p.zy)*weave;
        float fleck=texture2D(noiseMap,uv).r;
        float wool=sin(uv.x*113.)*sin(uv.y*93.);
        float d=dot(normalize(N),vec3(.78,.52,.26));
        gl_FragColor=vec4(base*(.41+.82*max(0.,d))*(.71+.63*fleck+.09*wool)+vec3(.06,.042,.035),1.);
      }`
  });
  const leather=cloth(0x774627,18),paper=cloth(0xe0c18b,38),wool=cloth(0x424347,30);
  for(const y of [-.018,0,.018]){
    const board=new T.Mesh(new T.BoxGeometry(y?.176:.17,y?.005:.032,y?.22:.209),y?leather:paper);
    board.position.y=y;book.add(board);
  }
  for(const y of [-.011,-.003,.004,.012]){
    const edge=new T.Mesh(new T.BoxGeometry(.171,.00072,.211),leather);
    edge.position.y=y;book.add(edge);
  }
  const strap=new T.Mesh(new T.BoxGeometry(.009,.043,.223),cloth(0x462b19,12));
  strap.position.x=.047;book.add(strap);book.rotation.set(.55,-.51,.24);
  book.position.set(-.018,-.018,0);
  const sleeve=new T.Mesh(new T.CylinderGeometry(.067,.082,.35,24,24),wool);
  const p=sleeve.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
    const y=p.getY(i),z=p.getZ(i),k=1+.049*Math.sin(197*y+z*31)+.063*Math.cos(136*y-z*23);
    p.setXYZ(i,p.getX(i)*k,y,z*k);
  }
  sleeve.geometry.computeVertexNormals();sleeve.rotation.x=-1.16;sleeve.position.set(.079,-.10,.076);
  group.add(book,sleeve);
  return group;
}
