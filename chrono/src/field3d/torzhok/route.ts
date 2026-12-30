// Metres on the F-45 floor plan. The road runs south, the stove is north,
// and the postmaster's book lies at (-1.72, 1.083, -7.50).
export const duration = 64;
export const end=96;
// The wall, the porch and the yard share a landing. On the return leg
// uncover the yard while the lintel still hides most of it.
const returnPath:Track=[[64,64],[65.08,56],[66,48.5],[67,47.8],[69.37,45.5],[73,39],[96,34]];
export const sectionTime=(t:number)=>t<=duration?t:track(t,returnPath);
export const saddle = 22;
export const stop = 31;
export const ease = (a: number, b: number, t: number) => {
  const u=Math.min(1,Math.max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
};
export const openingOnExit=(t:number)=>ease(66.018,66.915,t);
export const mix = (a:number,b:number,u:number) => a+(b-a)*u;
export type Track = readonly (readonly [number, number])[];
// Piecewise cubic Hermite with monotone tangents. Repeated values are
// genuine rests. No drift through the gateposts, past the desk or off a stair.
export function track(t:number, path:Track) {
  if(t<=path[0][0]) return path[0][1];
  const n=path.length-1;
  if(t>=path[n][0]) return path[n][1];
  let i=0;
  while(t>path[i+1][0]) i++;
  const slope=(j:number)=>(path[j+1][1]-path[j][1])/(path[j+1][0]-path[j][0]);
  function tangent(j:number) {
    const a=slope(Math.max(0,j-1)), b=slope(Math.min(n-1,j));
    return a*b<=0?0:2*a*b/(a+b);
  }
  const [a,x]=path[i], [b,y]=path[i+1], u=(t-a)/(b-a);
  if(t===b)return y;
  return mix(x,y,u*u*(3-2*u))+(b-a)*u*(1-u)*((1-u)*tangent(i)-u*tangent(i+1));
}

function outbound(t:number){
  const x=track(t,[[64,-1.61],[70,-1.47],[74,-1.39],[81,-1.39],[83,-1.07],[87,.49],[90,.58],[96,.71],[101,1.062],[106,.42],[114,-1.25]]);
  const z=track(t,[[64,-.43],[71,.09],[74,.26],[80.57,.26],[82,1.63],[85,5.95],[90,14.75],[95,24.81],[96,26.9],[104,44.21],[114,66.17]]);
  const yaw=track(t,[[64,2.98],[71,3.11],[80,3.14],[84,3.52],[86.3,3.36],[89,3.16],[96,3.14],[108,3.059],[114,3.14]]);
  const walking=ease(65,66,t)*(1-ease(72.81,73.69,t));
  const px=track(t,[[64,-.17],[65.68,-.05],[66.83,.101],[69.45,.101],[71,-.27],[73,-.62],[73.62,-.65]]);
  const pz=track(t,[[64,-7.57],[65,-7.57],[66,-7.07],[66.82,-6.679],[67.8,-5.698],[69.9,-4.12],[72,-2.08],[73.74,.095]]);
  const floor=.108*(ease(-3.43,-3.72,pz)+ease(-3.73,-4.01,pz)+ease(-4.01,-4.32,pz));
  return {x,z,yaw,px,pz,floor,walking,progress:track(t,[[73.72,0],[74.98,.2],[75.8,.25],[76.55,.48],[77.45,.62],[78.61,.86],[79.75,1]]),pace:.28*(1-ease(70,74,t))+ease(80.45,82.73,t)};
}

// A pure sample shared by the camera, contact shadows, the horse and the
// people on the road. Pausing time leaves just the independent gestures.
function sampleOnce<A>(sample:(t:number)=>A) {
  let at=NaN, value:Readonly<A>;
  return (t:number)=>{
    if(at!==t){value=sample(t);at=t;}
    return value;
  };
}
export const route=sampleOnce(pathAt);
export const sight=sampleOnce(viewAt);

function pathAt(t:number) {
  if(t>duration)return outbound(t);
  const x=track(t,[[0,-1.195],[5,.264],[8,.25],[12,-.3],[17,-2.68],[20,-3.05],[34.6,-3.05],[36,-3.1],[37,-3.7],[40,-7.79],[43,-11.2],[49,-13.42],[62,-13.42]]);
  const z=track(t,[[0,34],[5,24.4],[8.5,17.75],[10.4,14.53],[14,9.98],[18,5.53],[21,2.55],[22,2.33],[34.6,2.33],[36,.82],[37,-.04],[39,-.38],[41,.31],[45,3.81],[49,6.8],[64,6.8]]);
  const yaw=track(t,[[0,-.107],[5,-.055],[9.5,.053],[11.3,.23],[15,.53],[18,.21],[20,0],[34.6,0],[36,.36],[37,.96],[39,1.51],[41,1.81],[45,2.61],[49,2.89]]);
  const walking=ease(40.25,42.13,t)*(1-ease(54.3,55.7,t))+.31*ease(56,57,t)*(1-ease(59,60,t));
  const px=track(t,[[28,-3.85],[33,-3.86],[36,-4.32],[39.9,-4.32],[42.3,-3.1],[45.8,-.45],[47.5,.01],[52,.101],[54.5,.12],[56,.072],[59,-.156],[63,-.17]]);
  const pz=track(t,[[28,1.91],[32,1.76],[36,2.57],[39.9,2.57],[42.3,.46],[46,-2.45],[48,-3.84],[50.7,-5.09],[52,-5.75],[54,-6.86],[56,-7.5],[59,-7.57]]);
  const floor=.108*(ease(-3.43,-3.72,pz)+ease(-3.73,-4.01,pz)+ease(-4.01,-4.32,pz));
  return {x,z,yaw,px,pz,floor,walking,progress:1-ease(24.5,29.92,t),pace:1-ease(20.34,22,t)+ease(34.63,36.8,t)*(1-ease(47,49,t))};
}

function viewAt(t:number) {
  const {x,z,yaw,px,pz,floor,walking,pace,progress}=route(t);
  if(t>duration){
    const settled=1-ease(64.13,65.34,t), bob=.006*Math.sin(t*1.93)+walking*.026*Math.sin(t*12.84)+pace*progress*.031*Math.sin(t*13.44);
    const cx=mix(px,x,progress),cz=mix(pz,z+.184,progress),cy=mix(1.595+floor-.214*settled,2.351,progress)+bob;
    const look=track(t,[[64,1.54],[64.08,1.54],[65,2.303],[65.98,3.097],[66.81,3.11],[68,3.14],[70.5,2.78],[73,2.89],[78,3.14],[80,2.61],[82,1.22],[83.4,.47],[84,.48],[86,2.14],[87.9,3.25],[91,3.16],[96,3.14]]);
    const pitch=track(t,[[64,-.084],[65,-.12],[67,-.066],[70,-.19],[73,-.14],[78,-.167],[80,-.189],[83,-.135],[85,-.109],[91,-.157],[96,-.147]]);
    return {cx,cy,cz,over:ease(71.14,73.8,t)*(1-ease(79.46,81.42,t)),pitch,look,yaw,turn:1,settled,bob};
  }
  const k=ease(22.64,27.65,t), turn=ease(50.5,56.65,t), settled=ease(56,60.9,t);
  const over=ease(22,25.68,t)*(1-ease(40.8,45.1,t));
  const phase=t*6.72, breath=Math.sin(t*1.93);
  const bob=(1-k)*pace*.031*Math.sin(phase*2)+walking*.029*Math.sin(phase*1.91)+.006*breath;
  const cx=mix(x,px,k)+walking*.027*Math.sin(phase*.956);
  const cy=mix(1.595+floor-.214*settled,2.297,progress)+bob-.124*(ease(27.6,28.9,t)-ease(29,31,t));
  const cz=mix(z-.067,pz,k);
  const pitch=track(t,[[0,-.077],[6,-.09],[10,-.044],[16,-.158],[22,-.20],[25,-.228],[30,-.145],[33,-.09],[38,-.129],[42,-.17],[47,-.19],[51,-.083],[54,-.186],[56,-.174],[60,-.158],[62.9,-.176],[64,-.084]]);
  const look=track(t,[[0,-.064],[5,-.031],[10,-.02],[14,.198],[17,.232],[22,-.065],[25,-.48],[28,-.39],[31,-.529],[33,-.61],[36,-.33],[39,.074],[40,.16],[43,-.52],[45,-.55],[47,-.217],[49,-.02],[52,.024],[53.6,.637],[56,1.47],[59,1.57],[64,1.54]]);
  return {cx,cy,cz,over,pitch,look,yaw,turn,settled,bob};
}

// Swing past the well at (-9.5, 3.5). The log and its lashings reach
// x = -5.5. Bring the eye inboard over a soft shoulder, then release
// the offset as the rider sinks below the ballast on landing.
export function shoulder(t:number,{cx,cy,cz}:ReturnType<typeof sight>,over:number) {
  if(t>duration){
    const arc=Math.sin(Math.PI*over);
    const k=ease(70.6,73.6,t);
    const dolly=over*k;
    return {x:mix(cx,2.09,dolly)+.32*arc*k,y:mix(cy,1.31+.19*ease(75.7,77,t),dolly)+.159*arc*k,
      z:mix(cz,-1.919,dolly)+.147*arc*k,arc,inward:0};
  }
  const backX=track(t,[[0,-.92],[21,-1.27],[25,-2.58],[28,-1.69],[32,-1.81],[36,-.29],[39,1.23],[42.5,-1.96],[46,-1.56]]);
  const backZ=track(t,[[0,3.1],[22,3.3],[26,2.61],[30,2.41],[32,1.61],[35,2.83],[40,3.44],[45,2.33]]);
  const arc=Math.sin(Math.PI*over);
  const x=cx+backX*over-.82*arc;
  const depth=-5.18-x;
  const clearance=depth<=-.45?0:depth>=.45?depth:(depth+.45)**2/1.8;
  const inward=clearance*(1-ease(27.7,29.86,t));
  return {x:x+inward, y:cy+.42*over+.25*arc, z:cz+backZ*over*over-.86*arc, arc, inward};
}
