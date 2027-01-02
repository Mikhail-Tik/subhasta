// Metres. A previously wetted bed, with two bends and a low apron.
// Only the initial relief is prescribed. No waypoints are used by the flow.
export const NX = 161, NY = 67, DX = .004
export const LENGTH = DX*(NX-1), WIDTH = DX*(NY-1)
export const FLOOR = .042, TURN = -.365
export const sat = (v: number) => Math.min(1,Math.max(0,v))
export function smooth(a: number,b: number,v: number) {
  const u = sat((v-a)/(b-a))
  return u*u*(3-2*u)
}
export function seed(n: number) {
  return ()=>((n=(Math.imul(1664525,n)+1013904223)>>>0)/4294967296)
}
export function bed() {
  const sand = new Float64Array(NX*NY), water = sand.slice(), fan = sand.slice()
  const {sin,cos,abs,exp} = Math
  const rnd = seed(313)
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++) {
    const k = i+j*NX, u = i/(NX-1), v = j/(NY-1)
    const t = smooth(0,.17,u)*(1-smooth(.62,.87,u))
    const mid = .52+t*(.194*sin(14*u-.35)+.038*cos(24*u))+.014*cos(31*u)
    const y = v-mid
    const w = .071+.012*sin(21*u)+.009*sin(45*u+2*v)+.039*exp(-((u-.046)**2)*394)
    const mouth = smooth(.716,1.105,u)
    const rake = .007*sin(58*u+12*v)+.005*cos(99*u-55*v)+.002*sin(162*v+35*u)
    const d = abs(y+rake)-w + .008*sin(42*u-32*v+sin(18*v))
    const shelf = smooth(-.023,.112+.055*cos(14*u+7*v),d)
    const bar = .5+.5*cos(22*v+11*u+sin(7*u))
    const bank = .012+.003*bar+.0017*cos(11*u-11*v)+.0006*sin(38*v+13*u+sin(16*u))
    const rough = .00048*sin(u*54-v*19)*sin(v*45+u*31)+.00021*sin(u*140+v*89)+.00072*(rnd()-.5)
    const fanWidth = .031+.431*smooth(.69,1,u)
    const apron = smooth(.692,.829,u)*(1-smooth(fanWidth*.58,fanWidth+.03,abs(y)+.03*cos(27*v+12*u)))
    const fingers = .5+.5*sin((y/(fanWidth+.04))*11+5*u+sin(41*v))
    const flow = .017-.005*u
    sand[k] = flow + (.86*bank*shelf+rough*(.44+.56*shelf))*(1-mouth)*(1-apron*.94) + apron*(.00038+.0028*fingers) + .00043*mouth*sin(39*v)
    water[k] = Math.max(0,flow+.00342-.00176*mouth-sand[k])
    fan[k] = apron*(.55+.45*fingers)
  }
  return {sand,water,fan}
}
