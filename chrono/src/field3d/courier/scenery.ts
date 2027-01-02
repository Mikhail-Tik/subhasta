import { dice } from './air';
import { meetings } from './crossings';
import { bridge, centre, fork, roadside, spur, topZ } from './way';
import { trunkOf } from '../shared/woods';
import type { Obstacle } from './ride';

// Silhouettes of the covering force over the broken line of wheels.
// The account does not identify individual men or their precise positions.
export const rearGuard = [[47, -13, 2.24], [51, -11, 2.99], [46, -9, 3.24], [54, -15, 1.96]];
// Empty battery position on the reverse slope. The serviceable guns
// are already gone. Reconstruct only the timber, a broken trail and tyres.
export const battery=[[67,-46,.137],[72,-43,.039],[77.5,-41,-.34]];
export const wrecks = [[69, -12, .83], [59, -7, 2.19], [51, -18, -.57], [41, -6, 1.17]];
export const supplies: Obstacle[] = [
  ...rearGuard.map(([x, z]) : Obstacle => [x, z, 1.16, true]),
  ...battery.map(([x,z]):Obstacle=>[x,z,1.69,true]),
  ...wrecks.map(([x, z]) : Obstacle => [x, z, 1.15, true]),
  [133.46, topZ+3.12, .4, true], [132.27, topZ - .86, .43],
  [134.5, topZ + 2.1, .59], [136, topZ + .76, .42],
];
const rnd = dice(9071812);
export const trees = [...roadside];
for (let i = 0; i < 3950; i++) {
  const x = 58 + 1142 * rnd(), d = (rnd() < .5 ? -1 : 1) * (6.9 + 171 * rnd() ** 1.6);
  const z = centre(x) + d, h = 4 + rnd() * 8.6, species = (rnd() < .58 ? 2 : 3) + rnd();
  if (x < 170 && d > -19 && d < 46 || x < 208 && Math.abs(d - spur(x)) < 5 ||
    Math.abs(x - bridge) < 14 || x > 915 && Math.abs(d - fork(x)) < 6 || x > 982 && Math.abs(d) < 31) continue;
  if (Math.sin(x * .057 + .02 * z) + Math.cos(d * .077 + .023 * x) < (Math.abs(d) < 57 ? .6 : -.49)) continue;
  const w = h * (.14 + rnd() * .17), r = trunkOf(h, species);
  trees.push({ x, z, h, species, w, r });
}
for (const [x, d, h] of [[78, 34, 10], [81, 38, 7.5], [130, 34, 11], [135, 36, 8], [153, 9, 7.2], [166, 6.4, 12],
  [317, 9, 9], [386, -8, 10], [441, 7, 9], [446, 8, 12], [472, -10, 8], [590, 10, 8], [910, 9, 13], [1019, -14, 8]]) {
  trees.push({x, z: centre(x) + d, h, species: 2.65, w: h * .25, r: trunkOf(h, 2.65)});
}
export const freight = Array.from({ length: 47 }, (_, i) => {
  const x = 52 + 20 * i + 8 * rnd(), side = i % 3 ? 1 : -1;
  const z = centre(x) + side * (5.32 + 2 * rnd()) - 1.26;
  return {x, z, a: rnd() * 6.28, kind: i % 6};
}).filter(p => Math.abs(p.x - bridge) > 16 && (p.x < 60 || p.x > 153));
for (const o of freight) supplies.push([o.x, o.z, o.kind === 4 ? .53 : .31]);
export const huts = Array.from({length: 50}, (_, i) => {
  const x = 1003 + 11.33 * Math.floor(i / 4) + rnd() * 2.4 + (i % 4 >= 2 ? 19 : 0) + (i%2 ? 3.21 : 0);
  const z = centre(x) + (i % 2 ? -1 : 1) * (11.2 + 3.7 * rnd() + (i % 4 >= 2 ? 15 : 0));
  const a = .185 + (rnd() - .5) * .33 + (i%5 === 1 ? 1.57 : 0);
  return {x, z, a, length: 5.8 + 2 * rnd(), width: 4.95 + 1.52 * rnd(), h: 2.5 + rnd() * 1.25};
});
for (const h of huts) if (h.x < 1050) {
  for (let k = -1; k <= 1; k++) supplies.push([h.x + k * 2, h.z - .19 * k * 2, h.width * .58, true]);
}
// A farm entrance beside the road, not a tollgate across it. Coordinates
// of the two open leaves are shared by the timber mesh and the reins.
export const yardGate = {
  side:5.55, x:1008.58, half:1.78, angle:Math.atan(.19),
  leaves:[{hinge:-1, open:1.27},{hinge:1,open:1.03}],
};
export function gatePoint(u:number,v:number):[number,number]{
  const g=yardGate, x=g.x+u*Math.cos(g.angle)+v*Math.sin(g.angle);
  return [x,centre(g.x)+g.side-u*Math.sin(g.angle)+v*Math.cos(g.angle)];
}
export const rails = [[bridge - 8, bridge + 8, 4.38], [bridge - 8, bridge + 8, -6.28],
  [983,gatePoint(-yardGate.half,0)[0],yardGate.side], [gatePoint(yardGate.half,0)[0],1048,yardGate.side],
  [995, 1048, -7.08], [660, 699, 6.12], [710, 740, 6.12]];
export const railPosts: Obstacle[] = [];
for (const [lo, hi, d] of rails) {
  for (let x = lo; x <= hi; x += .48) railPosts.push([x, centre(x) + d, .15, true]);
}
for(const {hinge,open} of yardGate.leaves)for(let i=0;i<=5;i++){
  const length=i*.33;
  const [x,z]=gatePoint(hinge*(yardGate.half-length*Math.cos(open)),length*Math.sin(open));
  railPosts.push([x,z,.186,true]);
}

// A clear lane remains on the right of the marching column. The wider
// footprints include the arms, the ends of the shafts and the drum.
const first=meetings[0];
for(const d of [0,.73,1.59])supplies.push([first.x,centre(first.x)+first.d+d,.39,true]);
for(const [x,d,r] of [[465.29,3.55,.407],[466,3.55,.47],[466.78,3.55,.447],[211,3.84,.43],[211,3.27,.36],[211,2.79,.31],
  [455.2,3.64,.39],[550,3.58,.37],[778.48,4.02,.37],[778.52,4.77,.37],
  [923.85,3.71,.55],[925,4.12,.39],[639.7,13.75,.52],[640,15.65,1.22],
  [646,22,4.92],[629,23,5.47],[663,19,4.46]]) {
  supplies.push([x,centre(x)+d,r,true]);
}
// The trough stops feet, but the standing eye can see over it.
for (const [x,d,r] of [[639.26,13.24,.41],[638.38,13.1,.53],[637.45,13.1,.53]]) {
  supplies.push([x,centre(x)+d,r]);
}
for (let x=280;x<286;x+=.58) for(const d of [3.57,4.55]) supplies.push([x,centre(x)+d,.35,true]);
for(const [x,d] of [[367.27,4.57],[780,4.46],[1005.36,4.19],[1025.88,4.24],[1034,4.09]]) {
  for(let i=-.72;i<3.2;i+=.66)supplies.push([x+i,centre(x+i)+d,i<1.3?.78:.48,true]);
}
for (const [x,d,a] of [[646,22,.37],[629,23,-.23],[663,19,.08]])
  huts.push({x,z:centre(x)+d,a,length:7.93,width:5.44,h:2.83});

// End logs, doorsteps and the corners of skewed houses lie outside the
// three original foundation circles. Use the very same local axes as wall()
// in miles.ts. A line of overlapping posts includes the two jambs.
export const walls: Obstacle[]=[];
for(const h of huts) {
  if(h.x>1052)continue;
  const c=Math.cos(h.a),s=Math.sin(h.a);
  const log=(u:number,v:number,r:number)=>walls.push([h.x+u*c+v*s,h.z-u*s+v*c,r,true]);
  for(const side of [-1,1]){
    const steps=Math.ceil(h.length/.6), ends=Math.ceil(h.width/.6);
    for(let k=0;k<=steps;k++)log(h.length*(k/steps-.5),side*h.width*.5,.4);
    for(let k=0;k<=ends;k++)log(side*h.length*.5,h.width*(k/ends-.5),.4);
    log(side*h.length*.34,side*(h.width*.5+.19),.84);
  }
}
walls.push([640,centre(640)+15.65,1.33,true]);
for(let k=0;k<=4;k++)supplies.push([637.18+k*.46,centre(638)+13.01,.396]);
// The helper already at the last cart comes a few paces down the bank.
export const receiving=[1040.33,3.2] as const;
for(let x:number=receiving[0];x<=1045;x+=.4) supplies.push([x,centre(x)+receiving[1],.378,true]);
