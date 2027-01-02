import { BoxGeometry, Color, TorusGeometry } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { grid, Parts, pole, random, tau, type Point } from './workshop'
import type { Materials } from './materials'

const {sin,cos,abs} = Math
const broad = (x: number) => Math.sign(x)*Math.pow(abs(x),.76)
const width = (z: number) => 1.98-.84*Math.exp(-.79*z)
const gunwale = (z: number) => 1.02+.31*Math.exp(-.83*z)

export function barge(m: Materials) {
  const p = new Parts(), rand = random(32)
  const oak = () => new Color(0xb58460).multiplyScalar(.68+rand()*.55)
  const board = (w: number,h: number,l: number,at: Point,rot: Point = [0,0,0],tint = oak()) => {
    const g = new RoundedBoxGeometry(w,h,l,1,.008)
    const {uv,position} = g.attributes
    const grain = rand()
    for(let i=0;i<uv.count;i++) {
      uv.setXY(i,grain+position.getX(i)*1.18+position.getY(i)*.89,position.getZ(i)*.52)
    }
    // The rest of the workshop uses indexed geometry.
    g.setIndex(Array.from({length:position.count},(_,i)=>i))
    p.put(g,m.wood,tint,at,rot)
  }
  for(let i=-9;i<=9;i++) {
    const x = i*.204, bow = Math.max(0,abs(x)-1.06)*2.45
    board(.198,.1,11-bow,[x,.55+rand()*.014,5.5+bow*.5])
    for(const z of [bow+.12,3.05,5.7]) {
      p.put(pole([x-.058,.597,z],[x-.058,.618,z],.013,.013,5),m.metal,0x3a3029)
    }
  }
  for(const side of [-1,1]){
    for(let row=-2;row<=2;row++){
      const a = rand(), g = grid(4,28,(u,v)=>{
        const z = 11*v, dh = row*.208-.465
        const h = gunwale(z)+dh
        const x = side*(width(z)+dh*.19)
        return [x+(u===0||u>.6?-.073:.073),h+(u<.3||u===1?-.1:.1),z]
      },true)
      const {uv} = g.attributes
      for(let i=0;i<uv.count;i++)uv.setXY(i,a+uv.getX(i)*.65,uv.getY(i)*4)
      p.put(g,m.wood,row<0?0x41322a:oak())
    }
    for(let j=0;j<12;j++){
      const z = .19+j*.88
      const x = width(z)*side
      board(.112,.68,.152,[x-side*.201,gunwale(z)-.235,z],[0,0,-side*.13])
      p.put(pole([x-side*.29,gunwale(z)-.15,z],[x-side*.23,gunwale(z)-.15,z],.024,.024,8),m.metal,0x2b2621)
    }
    for(let j=0;j<16;j++){
      const z = j*.67, end = z+.67
      const dx = width(end)-width(z)
      const y = (gunwale(z)+gunwale(end))*.5
      board(.225,.112,Math.hypot(.67,dx)+.026,[side*(width(z)+dx*.5),y+.085,z+.335],
        [Math.atan2(gunwale(z)-gunwale(end),.67),side*Math.atan2(dx,.67),0])
      p.put(pole([side*width(z+.36),y+.132,z+.36],[side*width(z+.36),y+.15,z+.36],.017,.017,7),m.metal,0x382920)
    }
  }
  for(let i=0;i<7;i++)board(.19,.202,2.43,[0,i*.202+.122,.062],[0,Math.PI*.5,0])
  for(const x of [-1,1]) {
    board(.17,1.09,.2,[x,1.08,.24])
    for(let i=0;i<4;i++)p.put(new TorusGeometry(.14,.022,6,16),m.linen,0x927552,[x,1.33+i*.04,.24],[Math.PI*.5,0,0])
  }
  // Tied grain sacks. Pull the weave in towards each knot, flatten the
  // bed of the load and compress the flanks where two sacks bear together.
  function sack(x: number,y: number,z: number,spin: number) {
    const a = rand()*tau, w = .34+rand()*.052, h = .275+rand()*.057, l = .54+rand()*.065
    const tint = new Color(0xf4cb97).multiplyScalar(.69+rand()*.45)
    const shape = grid(37,25,(u,v)=>{
      const t = u*tau
      const b = v*2-1
      const neck = Math.min(1,Math.max(0,(v-.66)/.34))
      const gather = .067*sin(13*t+4*v)+.083*cos(9*t-8*v+a)
      const crumple = .054*sin(6*t+a+6*v)+.035*cos(3*t-v*15)+.023*cos(24*v+sin(4*t+v))
      const fullness = Math.pow(Math.max(0,1-b**2),.29)*(1-.54*neck**2)+.041
      const hollow = .093*Math.exp(-((sin(t*2+.9*v+a)+.09*cos(16*v))**2)*43)
      const pinch = .053*sin(43*v+6*cos(4*t+v)+a)*(.3+abs(b))
      const r = fullness*(1+crumple+pinch+gather*(neck**2+.43)-hollow)
      const flank = broad(cos(t))*r
      return [w*(Math.min(.99,Math.max(-.99,flank))+.17*sin(a+v*4)),
        h*Math.max(-.72,broad(sin(t))*r+.13*sin(a+6*v)+.33*neck),l*b]
    },true)
    p.put(shape,m.linen,tint,[x,y,z],[0,spin,0])
    const {uv,color} = shape.attributes
    for(let i=0;i<uv.count;i++){
      const v = uv.getY(i),u = uv.getX(i)
      const shade = (.54+.46*sin(Math.PI*v))*(.64+.36*sin(u*tau))
      uv.setXY(i,u*2,1.05+v*1.3)
      color.setXYZ(i,tint.r*shade,tint.g*shade,tint.b*shade)
    }
    const knot: Point = [x+w*.17*sin(a+4)*cos(spin)+l*sin(spin),y+h*(.33+.13*sin(a+6)),z+l*cos(spin)]
    const lip = grid(24,5,(u,v)=>{
      const r = (.054+v*v*.071)*(1+.16*sin(9*tau*u))
      return [cos(tau*u)*r,sin(tau*u)*r+v*.062,v*(.117+.025*sin(tau*u*4+a))]
    },true)
    p.put(lip,m.linen,tint,knot,[0,spin,0])
    for(let i=0;i<3;i++)p.put(new TorusGeometry(.053,.009,5,14),m.linen,0x80532c,
      [knot[0]+sin(spin)*.014*i,knot[1],knot[2]+cos(spin)*.014*i],[0,spin,0])
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++) {
    const x = (j-1.5)*.734, z = 3.52+i*1.015
    sack(x,.805,z+.36*rand(),(rand()-.5)*.62+(rand()<.25?Math.PI:0))
    if(j<3&&rand()>.27)
      sack(x+.28,1.205,z+.32,(rand()-.5)*1.4)
  }
  const rope = grid(7,316,(u,v)=>{
    const a = tau*v*8
    const r = .084+.32*v+.021*cos(u*tau)+.017*sin(2*a+3*v)
    return [1.22+cos(a)*r,.64+.021*sin(u*tau)+.009*sin(3*a)+.031*v,2.37+sin(a)*r]
  },true)
  p.put(rope,m.linen,0xb68153)
  // Dark backing only in the joints between deck planks.
  p.put(new BoxGeometry(3.24,.055,9.5),m.plain,0x1d1410,[0,.494,5.45])
  return p.finish()
}
