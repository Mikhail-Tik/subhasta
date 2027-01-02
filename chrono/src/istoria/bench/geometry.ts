export type Point=readonly number[];
export const limit=(n:number,hi=1)=>Math.max(0,Math.min(n,hi));
export const norm=(a:number)=>(a%360+360)%360;
export const bearing=([x,y]:Point,[u,v]:Point)=>norm(Math.atan2(u-x,y-v)*180/Math.PI);
export const delta=(a:number,b:number)=>norm(b-a+180)-180;

// The model eases between successive exhibit stops. Invert the easing so
// that a steady turn of the student's hand gives a steady turn of the wheel.
export function crank(fraction:number){
  const t=limit(fraction);
  if(t===0||t===1)return 2+t;
  let a=0,b=1;
  for(let i=0;i<18;i++){
    const u=(a+b)/2;
    if(u*u*(3-2*u)<t)a=u;else b=u;
  }
  return 2+(a+b)/2;
}

const distance=([x,y]:Point,[u,v]:Point)=>Math.hypot(x-u,y-v);
const segment=(a:Point,b:Point,f:number)=>[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];

// The route follows the river's bends, including those pointing upstream
// on the screen. A student's nearest landing point is found in SVG space.
export function river(track:Point[]){
  const lengths=track.map((p,i)=>i?distance(p,track[i-1]):0);
  const lengthsTo=[0];
  for(let i=1;i<track.length;i++)lengthsTo.push(lengthsTo[i-1]+lengths[i]);
  const total=lengthsTo.at(-1)!;
  return {
    at(t:number){
      const along=total*limit(t),i=lengthsTo.findIndex(L=>L>=along);
      return i>0?segment(track[i-1],track[i],(along-lengthsTo[i-1])/lengths[i]):track[0];
    },
    nearest([x,y]:Point){
      let best=Infinity,t=0;
      for(let i=1;i<track.length;i++){
        const a=track[i-1],b=track[i],d=lengths[i];
        if(!d)continue;
        const f=limit(((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/(d*d));
        const gap=distance([x,y],segment(a,b,f));
        if(gap<best){best=gap;t=(lengthsTo[i-1]+f*d)/total}
      }
      return {gap:best,t};
    }
  };
}
