import * as T from 'three';
import { AIR, LIGHT } from '../alkali/light';

/** A glazed spoon. Only the bowl and the stem enter the neck. */
export function spoon(shared: Record<string,T.IUniform>) {
  const holder = new T.Group();
  const make = (kind: 'glaze'|'silver'|'grip') => new T.ShaderMaterial({
    uniforms: shared, defines: { [kind.toUpperCase()]: 1 },
    vertexShader: `
      varying vec3 P,N;
      void main() {
        P=(modelMatrix*vec4(position,1.)).xyz;
        N=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
      }`,
    fragmentShader: LIGHT + AIR + `
      varying vec3 P,N;
      uniform vec3 tip,hue;
      uniform float heat;
      void main(){
        vec3 n=normalize(N), v=unit(cameraPosition-P), d=tip-P;
        float flash=heat*min(22.,.0018/(dot(d,d)+.00005));
        float hit=clamp(dot(unit(d),n),0.,1.);
        #ifdef SILVER
          vec3 c=shine(P,n,v,vec3(.92,.89,.85),.105,vec3(.035),.97);
          c+=hue*heat*(.25+4.*smoothstep(-.45,.8,n.z));
        #elif defined(GLAZE)
          // Fire grazes the rim. The convex underside only sees the table.
          float stem=smoothstep(.001,.008,P.z-tip.z);
          float edge=pow(max(0.,1.-abs(dot(v,n))),3.);
          vec3 porcelain=mix(vec3(.17,.11,.07),vec3(.74,.67,.58),smoothstep(-.4,.24,n.z));
          porcelain=mix(porcelain,vec3(.22,.157,.095),stem);
          vec3 c=shine(P,n,v,vec3(.095),.115,porcelain,.96);
          float inside=smoothstep(-.06,.4,n.z);
          c+=hue*(hit*.42+inside*.075+.009*edge)*flash;
          c+=vec3(.23,.32,.43)*edge*(.2+stem);
          c+=vec3(.018,.011,.007)*heat*(1.-inside);
        #else
          vec3 c=shine(P,n,v,vec3(.63,.57,.48),.175,vec3(.04),.91);
          c+=hue*flash*(.07+.25*hit);
        #endif
        gl_FragColor=vec4(c,1.);
      }`,
  });
  const ceramic = make('glaze'), metal = make('grip');
  const lathe = (xy: number[][], m: T.Material) => {
    const outline = new T.SplineCurve(xy.map(([r,z]) => new T.Vector2(r*.001,z*.001)));
    const obj = new T.Mesh(new T.LatheGeometry(outline.getPoints(44),64),m);
    obj.rotation.x = Math.PI/2;
    holder.add(obj);
    return obj;
  };
  lathe([[0,-9],[6,-8.7],[11,-7],[14,-4],[15,-1],[14.7,0],[13.1,0],[12,-2],[9,-4],[5,-5],[0,-5]],ceramic);
  const stem = new T.CatmullRomCurve3([
    new T.Vector3(-.011,.004,-.004), new T.Vector3(-.016,.004,0),
    new T.Vector3(-.017,.004,.012), new T.Vector3(-.025,.004,.105),
    new T.Vector3(-.030,.004,.163)
  ]);
  holder.add(new T.Mesh(new T.TubeGeometry(stem,52,.00285,20),ceramic));
  const grip=lathe([[0,0],[3,0],[3.7,1],[3.7,2],[3.2,2.5],[3.2,5],[4,6],[4,8],[3.5,9],[4.5,85],[0,86]],metal);
  grip.position.copy(stem.getPointAt(.86));
  grip.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),stem.getTangentAt(.86));
  const bead = lathe([[0,-5],[5,-4],[7.6,-1],[8,2],[7.1,5],[5.3,7],[0,8.4]],make('silver'));
  return {holder,bead};
}
