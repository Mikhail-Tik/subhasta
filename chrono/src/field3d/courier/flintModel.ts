import * as T from 'three';
import { Kit } from '../room/props';
import { barrel } from './flintMotion';

// Close view of the unbayoneted field-musket beside the campfire. Same
// silhouette, barrel length and sling as field1812.ts. Local drawing units
// are mm, muzzle to the right, lock towards the eye. The furniture is an
// artist's reconstruction, not a transcription of measured lock parts.
type Pair = [number, number];
type Triplet = [number, number, number];
const steel = 0x9d9b96, iron = 0x62615c, rim = 0xbcbab3, bronze = 0xc09252;
const dark = 0x2b221c, walnut = 0x8a4724, buff = 0xc5b08a;
const cross = Math.PI/2;
function plate(k: Kit, outline: Pair[], z: number, depth: number, colour: number, bevel = .55, kind = 0) {
  const shape = new T.Shape();
  const points=outline.map(([x,y])=>new T.Vector2(x,y));
  for (const [i,b] of points.entries()){
    const a=points[(i+points.length-1)%points.length], c=points[(i+1)%points.length];
    const from=b.clone().lerp(a,.31), to=b.clone().lerp(c,.31);
    if(i===0)shape.moveTo(from.x,from.y); else shape.lineTo(from.x,from.y);
    shape.quadraticCurveTo(b.x,b.y,to.x,to.y);
  }
  shape.closePath();
  const g = new T.ExtrudeGeometry(shape,{ depth, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3,curveSegments:4 });
  k.put(g, colour, [0,0,z], undefined, kind);
}
function screw(k: Kit, x: number, y: number, z: number, r: number, angle: number) {
  k.cyl(r*1.1,r*1.1,.75,dark,[x,y,z],[cross,0,0],32);
  k.cyl(r,r*.85,1.25,steel,[x,y,z+.82],[cross,0,0],32);
  k.box(r*1.54,r*.24,.2,0x201b16,[x,y,z+1.41],[0,0,angle]);
  k.box(r*1.56,r*.042,.2,rim,[x+.12*r*Math.sin(angle),y-.12*r*Math.cos(angle),z+1.46],[0,0,angle]);
}
function curve(k: Kit, xy: Pair[], z: number, radius: number, colour: number, width=1) {
  const path = new T.CatmullRomCurve3(xy.map(([x,y])=>new T.Vector3(x,y,0)));
  k.put(new T.TubeGeometry(path,72,radius,12).scale(1,1,width),colour,[0,0,z]);
}

function base(k: Kit) {
  // Smooth sections of the wrist and the fore-end. A narrower cross
  // section under the barrel keeps the polished upper edge visible.
  const spans: [number,number,number,number][] = [
    [-318,0,-132,23],[-300,-1,-129,23],[-240,-9,-109,22],[-194,-14,-98,21],
    [-148,-22,-81,19],[-126,-19,-74,18],[-111,-16,-67,17],[-89,-10,-60,18],
    [-67,-4,-55,21],[-45,-1,-53,23],[-16,-1,-52,23],[14,-1,-51,22],
    [45,-1,-48,21],[68,-2,-44,20],[100,-2,-40,19],[156,-4,-37,18],
    [246,-4,-34,17],[590,-5,-32,16],[898,-5,-30,15],[1040,-6,-30,15],
  ];
  const coords = [], indices = [], sides = 48;
  const round = (v:number)=>Math.sign(v)*Math.abs(v)**.67;
  for (const [x,top,bottom,w] of spans) for(let i=0; i<sides; ++i) {
    const a = 2*Math.PI*i/sides, n = coords.length/3;
    coords.push(x,(top+bottom+(top-bottom)*round(Math.cos(a)))*.5,w*round(Math.sin(a)));
    if(n>=sides) {
      const m = i===sides-1 ? n-sides+1 : n+1;
      indices.push(n-sides,m-sides,n,n,m-sides,m);
    }
  }
  const stock = new T.BufferGeometry();
  stock.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  stock.setIndex(indices); stock.computeVertexNormals();
  k.put(stock,walnut,[0,0,0],undefined,1);
  k.box(5,133,43,bronze,[-319,-66,0]);
  k.box(38,3,26,bronze,[-301,-1,0],[0,0,-.05]);
  const m = barrel*1000;
  k.stick([0,0,0],[m,0,0],15.8,12.5,steel,48);
  // Swollen breech and a narrow tang following the stock.
  k.stick([-18,0,0],[3,0,0],6,15.78,iron,32);
  k.stick([-58,-2,0],[-13,2,0],2,6.24,iron,32);
  for(const x of [4,7])k.ring(15.8,.46,iron,[x,0,0],[0,cross,0]);
  k.stick([m,0,0],[m+.05,0,0],8.89,8.89,0x100e0b,48);
  k.stick([170,-31,0],[m-7,-22,0],3.65,3.1,iron,16);
  k.stick([m-32,-22,0],[m-8,-22,0],3.35,5,steel,18);
  for (const [x,r] of [[436,18],[744,17],[1030,16]]) {
    k.put(new T.CylinderGeometry(r,r,18,36).rotateZ(cross).scale(1,1.49,1),bronze,[x,-10,0]);
    for (const side of [-8,8]) k.put(new T.TorusGeometry(r,.58,8,32).rotateY(cross).scale(1,1.49,1),rim,[x+side,-10,0]);
    screw(k,x,-11,r,2.6,.7);
  }
  // Softly bevelled edge between stock and lock, dark inset and plate.
  const bed: Pair[] = [[-120,-32],[-94,-12],[-65,-6],[45,-6],[66,-10],[72,-20],[64,-31],
    [29,-38],[-43,-42],[-81,-44],[-108,-40]];
  plate(k,bed,14,8,walnut,2,1);
  const edge: Pair[] = [[-105,-31],[-88,-20],[-65,-11],[-12,-9],[46,-10],[60,-12],[65,-17],
    [65,-22],[61,-29],[45,-33],[-40,-38],[-73,-39],[-92,-35]];
  plate(k,edge,21,3,dark,1.9);
  plate(k,edge,24,3,0x89867f,1.25);
  for (const v of [[-77,-29,28,3.6,-.18],[-17,-23,28,3.1,1.2],[54,-22,28,3.8,.67]] as const)
    screw(k,v[0],v[1],v[2],v[3],v[4]);
  // Pan and external spring, guard and swivels.
  k.put(new T.SphereGeometry(1,32,16).scale(14,5.2,10),bronze,[13,-10,31]);
  plate(k,[[0,-6],[23,-6],[24,-9],[20,-13],[7,-15]],32,8,bronze,.72);
  curve(k,[[14,-24],[29,-29],[46,-28],[52,-24],[49,-20],[38,-21],[33,-16]],31,1.75,iron,1.7);
  screw(k,12,-24,31,3.3,-.3);
  curve(k,[[-132,-70],[-99,-63],[-70,-58],[-60,-65],[-48,-79],[-29,-81],[-8,-76],
    [1,-56],[17,-51],[68,-45]],0,3.12,bronze,2.23);
  k.put(new T.SphereGeometry(1,24,12).scale(7,4,7),bronze,[5,-55,0]);
  for(const [x,y] of [[6,-64],[744,-42]]) {
    k.ring(9,1.9,iron,[x,y,0]);
  }
}

// Build only once per opening. Five rigid parts share one shader. The
// ring and sling lag behind the stock a little on recoil.
export function model(material: T.Material) {
  const group = new T.Group();
  group.scale.setScalar(.001);
  function part(at: Triplet, build: (k: Kit)=>void) {
    const k = new Kit();
    build(k);
    const mesh = new T.Mesh(k.done(),material);
    group.add(mesh);
    mesh.position.set(...at);
    return mesh;
  }
  part([0,0,0],base);
  const cock = part([-41,-18,33],k=>{
    plate(k,[[-12,-4],[-10,6],[-5,13],[-8,22],[-17,35],[-15,39],[-4,42],[11,37],
      [15,30],[1,25],[4,18],[10,9],[11,2],[10,-6],[4,-12],[-6,-11]],0,7,steel,1.26);
    screw(k,0,0,8,5.5,-.56);
    k.ring(9,.51,iron,[0,0,8.2]);
    // Dark leather around the chipped flint and bright edge of the jaws.
    plate(k,[[-14,35],[11,35],[13,50],[-10,53]],-9,16,0x47382a,.8,2);
    plate(k,[[1,38],[28,41],[31,43],[27,46],[23,47],[21,49],[9,50],[-1,48]],-8,14,0x737169,.4,3);
    plate(k,[[-17,32],[13,29],[17,32],[13,35],[-14,38]],-12,20,iron,.88);
    plate(k,[[-16,52],[11,48],[11,51],[9,53],[-17,57]],-11,19,steel,.85);
    k.stick([-7,37,2],[-4,59,2],3.7,3.55,iron,18);
    k.cyl(5.3,5.3,9,steel,[-3,61,2],[0,0,-.1],24);
    k.cyl(2.1,2.1,.47,dark,[-3,61,7.24],[cross,0,0],18);
    k.ring(2.3,.34,rim,[-3,61,7.41]);
  });
  const steelFace = part([33,-12,31],k=>{
    plate(k,[[-34,6],[-29,8],[-23,10],[-26,27],[-24,40],[-20,44],[-17,42],[-20,31],
      [-19,18],[-14,12],[-6,11],[3,8],[5,2],[3,-3],[-4,-5],[-10,3],[-33,3]],-8,16,steel,.72);
    screw(k,0,0,9,3.9,.7);
  });
  const trigger = part([-32,-51,0],k=>curve(k,[[0,0],[-4,-9],[-3,-17],[3,-22]],0,1.95,iron,1.6));
  const strap = part([6,-68,0],k=>{
    const strip: Pair[] = [];
    for(let i=0;i<=24;i++) {
      const t=i/24;
      strip.push([738*t,22*t-63*Math.sin(t*Math.PI)]);
    }
    plate(k,[...strip,...strip.slice().reverse().map(([x,y]):Pair=>[x,y-3])],-11,22,buff,.52,2);
  });
  return {group,cock,steelFace,trigger,strap};
}
