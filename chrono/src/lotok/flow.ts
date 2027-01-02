import { NX, NY, DX, bed, smooth } from './relief'

export const STEP = 1/120, MIN = .001, MAX = .066, START = .007
const N = NX*NY
// Local inertial shallow-water approximation. Metres, seconds, cubic metres/s.
// A face carries a single signed velocity. Its two cells share the same
// transferred volume and the same grains, including at a change of direction.
export function river(initial=bed(), discharge=14e-6, threshold=.104) {
  const {sand,water,fan}=initial
  const array=()=>new Float64Array(N)
  const start=sand.slice(), colour=fan.slice()
  const load=array(), head=array(), rock=array(), speed=array()
  const vx=array(), vy=array(), fx=array(), fy=array(), out=array()
  const dw=array(), ds=array(), cut=array(), laid=array()
  let time=0, fall=START, drained=0, steps=0
  let stone:{u:number;v:number}|null=null
  function place(u:number,v:number) {
    stone={u,v}
    for(let j=0,k=0;j<NY;j++)for(let i=0;i<NX;i++,k++){
      const r=((i-u*(NX-1))/4.7)**2+((j-v*(NY-1))/3.8)**2
      rock[k]=r>=1?0:.021*Math.sqrt(1-r)
    }
  }

  // Scratch down to a shallow groove. Push the removed volume to the
  // shoulders, sharing it among the cells actually inside the tray.
  function dig(u:number,v:number){
    const x=u*(NX-1),y=v*(NY-1)
    let amount=0,weight=0
    const shoulder:number[]=[]
    for(let j=Math.max(0,Math.ceil(y-9));j<Math.min(NY,y+9);j++)
      for(let i=Math.max(0,Math.ceil(x-9));i<Math.min(NX,x+9);i++){
        const k=j*NX+i,d=Math.hypot(i-x,j-y)
        if(d<5){
          const lower=Math.max(0,sand[k]-(.014-.005*u))*(1-smooth(2.2,5,d))
          sand[k]-=lower
          amount+=lower
        }else if(d<9){
          const w=Math.max(.00001,.033-sand[k])*(9-d)
          weight+=w
          shoulder.push(k,w)
        }
      }
    for(let i=0;i<shoulder.length;i+=2)sand[shoulder[i]]+=amount*shoulder[i+1]/weight
  }

  function face(k:number,r:number,velocity:Float64Array,flux:Float64Array){
    if(water[k]+water[r]<.000008){velocity[k]=flux[k]=0;return}
    const dh=head[k]-head[r]
    const depth=Math.max(0,Math.min(.007,Math.max(head[k],head[r])-Math.max(head[k]-water[k],head[r]-water[r])))
    if(depth<.000005){velocity[k]=flux[k]=0;return}
    // Gravity on the local free-surface slope and semi-implicit bed drag.
    const old=velocity[k]
    const next=(old+9.81*STEP*dh/DX)/(1+STEP*(1.7+.091*Math.abs(old)/depth))
    const v=velocity[k]=Math.max(-.245,Math.min(.245,next))
    const h=flux[k]=v*depth*STEP/DX
    out[h>0?k:r]+=Math.abs(h)
  }
  function carry(k:number,r:number,f:number){
    if(f===0)return
    const from=f>0?k:r
    if(water[from]<=0)return
    const fraction=f/Math.max(water[from],out[from]*1.000001)
    const h=water[from]*fraction,q=load[from]*fraction
    dw[k]-=h;dw[r]+=h
    ds[k]-=q;ds[r]+=q
  }
  function slump(k:number,r:number){
    const d=sand[k]-sand[r]
    if(Math.abs(d)<.0037)return
    const q=(d-Math.sign(d)*.0037)*.11
    sand[k]-=q
    sand[r]+=q
  }
  function step(){
    steps++
    time=steps*STEP
    const inflow=STEP*discharge/(DX*DX)
    for(let j=33;j<=37;j++)for(let i=6;i<=10;i++)water[j*NX+i]+=inflow/25
    out.fill(0); dw.fill(0); ds.fill(0)
    for(let k=0;k<N;k++)head[k]=sand[k]+water[k]+rock[k]+fall*(1-k%NX/(NX-1))
    for(let k=0;k<N;k++){
      if(k%NX!==NX-1)face(k,k+1,vx,fx)
      if(k<N-NX)face(k,k+NX,vy,fy)
    }
    for(let k=0;k<N;k++){
      if(fx[k])carry(k,k+1,fx[k])
      if(fy[k])carry(k,k+NX,fy[k])
    }
    for(let k=0;k<N;k++){
      if(!water[k]&&!dw[k]&&!load[k])continue
      const x=k%NX
      let h=water[k]+dw[k]
      // A retaining screen at the low end lets only the water leave.
      if(x===NX-1){drained+=h*.38;h*=.62}
      water[k]=h
      const a=(vx[k]+(x?vx[k-1]:0))*.5,b=(vy[k]+(k>=NX?vy[k-NX]:0))*.5
      const v=Math.sqrt(a*a+b*b)*Math.min(1,h/.0013)
      speed[k]=v
      const mobile=load[k]+ds[k]
      const capacity=h*.16*smooth(threshold,threshold+.105,v)
      const change=capacity-mobile
      const q=change>0?Math.min(sand[k]*.1,change*STEP*1.65):change*(h<.00014?1:STEP*3.1)
      sand[k]-=q
      load[k]=mobile+q
      if(q>0)cut[k]+=q
      else laid[k]-=q
      fan[k]=Math.max(0,Math.min(1,colour[k]*.65+(sand[k]-start[k])*355))
    }
    if(steps%6===0)for(let k=0;k<N;k++){
      if(k%NX!==NX-1)slump(k,k+1)
      if(k<N-NX)slump(k,k+NX)
    }
  }
  return {...initial,rock,load,speed,vx,vy,cut,laid,step,place,dig,
    get stone(){return stone},get time(){return time},get drained(){return drained*DX*DX},
    get fall(){return fall},set fall(v:number){fall=Math.max(MIN,Math.min(MAX,v))}}
}
export type River=ReturnType<typeof river>
