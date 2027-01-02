// Coordinates in metres. s grows downstream (s = -z). The bed profile,
// plan and individual boulders are a reconstruction, not a survey.
export type Boulder = [x: number, s: number, radius: number, height: number, length: number]
export const shoals: Boulder[] = [
  [-5.4,-.4,2.05,1.35,1.7],[-4.2,1.9,1.14,.67,.98],[-7.5,1.9,1.12,.89,.97],
  [6.67,1.15,1.82,1.74,1.47],[7.7,1.4,1.2,.69,.94],[5.2,3.2,.93,.52,.87],
  [8.03,-2,1.03,.67,.97],[-8,-5,1.4,1.28,1.3],[-10,6,1.9,1.36,1.93],
  [-6.6,10,1.35,.86,1.6],[6.1,13.3,1.46,1.13,1.53],[5,12.9,1,.58,.95],
  [-2.2,18.6,.94,.68,1.3],[-4.3,18.5,1.36,.54,.83],[10,19,2.2,1.3,1.53],
  [-9,26,1.46,.74,1.1],[-6,28,.76,.68,.73],[7,32,1.8,.68,1.4],
]
export const bank = (s: number) => 14.2+1.4*Math.sin(.27*s)+1.8*Math.sin(.14*s+1)
export const bend = (s: number) => -.026*Math.max(0,s-19)**2
const peak = (x: number) => Math.abs(x)>3 ? 0 : Math.exp(-x*x)
export function level(s: number) {
  return -.5*(1+Math.tanh((s-3)*.38))-.18*Math.tanh((s-14)*.17)
}

export function section(x: number,s: number) {
  const local = x-bend(s)
  const margin = bank(s)-Math.abs(local)
  const chute = peak((s-2)/6)
  const tongue = peak((x-2.1-.17*s)/2.22)*peak((s-1)/5)
  let h = level(s), foam = .05 + .16*chute, cross = 0
  let rapid = .06+.68*peak((s-9)/11)
  for (const [cx,cs,r,,length] of shoals) {
    const dx = x-cx, ds = s-cs
    if (ds< -length-3 || ds>16 || Math.abs(dx)>r+6) continue
    const d = Math.hypot(dx/r,ds/length)-1
    const split = peak(d/.62)
    const bow = peak((ds+.78*length)/.7)*peak(dx/(r*1.22))
    const tail = Math.max(0,ds)
    const ridge = Math.abs(dx)-r-.29*tail
    const plume = peak(ridge/(.38+.073*tail))*peak((ds-1)/5)
    const boil = peak((ds-length-.6)/.85)*peak(dx/(r+.3))
    cross += dx/r*(split*.82+plume*.37)*Math.tanh(1-ds)
    h += bow*.26 - split*.085 + .19*plume + .27*boil
    h += .16*Math.cos((ds-length)*3.6-.36*dx*dx)*peak((ds-length-2)/3.3)*peak(dx/(r+1))
    rapid += .66*split+.57*boil+.5*plume
    foam += .54*peak(d/.3)+.39*plume+.37*boil+.32*peak((ds-length-2.3)/4.7)*peak(dx/(r+.5))
  }
  const lip = s-8.4+.051*(x-.6)**2+.63*Math.sin(1.5*x)+.51*Math.cos(.7*x)
  h += .31*peak(lip/.87)+.16*peak((lip-3)/1.2)
  foam += .56*peak((lip-.36)/1.16)*peak((x-1)/6.5)+.17*peak((lip-3.5)/1.8)
  const breaker = Math.min(1.27,rapid)*(1-.98*tongue)
  // Oblique chop. Break the trains up where the stream divides, and keep
  // the uninterrupted upstream tongue almost flat.
  const a = x+.34*Math.sin(.83*s+2*x)+cross*.36
  const b = s+.5*Math.sin(.93*x+.33*s)+.13*Math.sin(1.7*s-1.29*x)
  const train = Math.sin(2.64*b+1.2*a+Math.sin(2.7*a))*.093
    +Math.sin(4.23*b-3.1*a)*.044+Math.sin(6.75*a+5.71*b+Math.sin(3.5*x))*.028
  h += train*breaker+.03*Math.sin(.75*s+.43*x)*Math.cos(1.8*x+.2*s)
  foam = Math.max(.02,foam+train*breaker*1.36)
  if (s>24) foam *= Math.exp(-(s-24)*.16)
  return {h,foam:Math.min(1.35,foam)*(1-.95*tongue),cross,breaker,margin}
}
