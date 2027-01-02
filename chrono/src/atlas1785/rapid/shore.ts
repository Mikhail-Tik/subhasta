import {
  CanvasTexture, Color, DoubleSide, MeshBasicMaterial, MeshLambertMaterial, Mesh,
  SRGBColorSpace, type Texture,
} from 'three'
import { Parts, grid, pole, random, tau } from './workshop'
import { bank, bend, level, shoals } from './channel'
import type { Materials } from './materials'

const {abs,cos,sin,pow} = Math
const round = (v: number) => Math.sign(v)*pow(abs(v),.68)
function stone(batch: Parts, mat: Materials, seed: number, x: number, s: number,
    r: number, height: number, length: number, detail: number) {
  const rand = random(415+seed)
  const spin = (rand()-.5)*.86, tilt = rand()*.44-.22
  const g = grid(detail,detail/2,(u,v) => {
    const a = tau*u, t = Math.PI*(v-.5)
    const swell = 1+.16*sin(3*a+seed+2*t)+.09*cos(5*a-4*t)+.059*sin(11*a+3*t)
    const w = swell*round(cos(t))
    const h = round(sin(t))+.13*w*sin(3*a+t)+tilt*w*sin(a)+rand()*.047*w
    return [r*(round(cos(a))*w+.21*h),height*(h*.8+.093*cos(2*a)*w),-length*round(sin(a))*w]
  },true)
  const base = level(s)-.13
  const tint = new Color(0x697787).multiplyScalar(.62+rand()*.53)
  batch.put(g,mat.rock,tint,[x,base,-s],[0,spin,0])
  const {position,uv,color} = g.attributes
  for(let i=0;i<uv.count;i++) {
    const y = position.getY(i)-base
    const wet = Math.min(1,Math.max(0,(y-.31+.05*sin(8*position.getX(i)))*6))
    const c = tint.clone().multiplyScalar(.21+.79*wet)
    color.setXYZ(i,c.r,c.g,c.b)
    uv.setXY(i,uv.getX(i)*r*1.71,uv.getY(i)*height*1.41)
  }
}

// A small twig texture on each bough, never a whole tree facing the camera.
function foliage(conifer: boolean) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')!, rand = random(conifer ? 57 : 801)
  function branch(x: number,y: number,angle: number,length: number,depth: number) {
    const endX = x+cos(angle)*length, endY = y+sin(angle)*length
    c.lineWidth = depth*.73+.6
    c.strokeStyle = depth > 1 ? '#695039' : '#797966'
    c.beginPath(); c.moveTo(x,y); c.lineTo(endX,endY); c.stroke()
    if (depth > 0) {
      for(let i=0;i<9;i++) {
        const k = .081+.104*i
        branch(x+(endX-x)*k,y+(endY-y)*k,angle+(i%2?1:-1)*(.38+rand()*.81),
          length*(.27+rand()*.34)*(1-.56*k),depth-1)
      }
    } else {
      const hue = 88+rand()*20
      c.fillStyle = 'hsl('+hue+' 15% '+(38+rand()*42)+'%)'
      for(let i=0;i<5;i++){
        const k = rand()
        c.beginPath()
        c.ellipse(x+(endX-x)*k+rand()*6-3,y+(endY-y)*k+rand()*6-3,
          conifer?5.1:3.9,conifer?1.03:2.22,angle+rand()*1.9-.95,0,tau)
        c.fill()
      }
    }
  }
  branch(128,254,-Math.PI/2,222,3)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return new MeshLambertMaterial({map,vertexColors:true,side:DoubleSide,alphaTest:.43})
}

function horizon(pines: Texture) {
  const g = grid(96,3,(u,v) => [68*sin(u*tau),v*21-3,-68*cos(u*tau)])
  const uv = g.attributes.uv
  for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*3.5,.46+uv.getY(i)*.43)
  return new Mesh(g,new MeshBasicMaterial({side:DoubleSide,map:pines,fog:true,color:0xd2dbe1}))
}

export function shore(mat: Materials) {
  const near = new Parts(), woods = new Parts(), rand = random(43)
  const needles = foliage(true), leaf = foliage(false)
  shoals.forEach((rock,i)=>stone(near,mat,i,...rock,i<9 ? 38:22))
  for(const sign of [-1,1]) {
    const coast = (s: number) => bend(s)+sign*(bank(s)+.5*sin(s*1.3)+.21*sin(5.7*s))
    const raise = (d: number,s: number) => level(s)+.22+d*.31+.145*sin(3*s+d)+.25*sin(s*.8-d*.6)+Math.min(1,d*.12)*sin(s*.35)
    const land = grid(19,244,(u,v) => {
      const s = 74*v-9,d = u*26-2
      return [coast(s)+sign*d,raise(d,s),-s]
    })
    near.put(land,mat.soil,0x8e934d)
    const {uv} = land.attributes
    for(let i=0;i<uv.count;i++) uv.setXY(i,uv.getX(i)*7,uv.getY(i)*24)
    for(let i=0;i<120;i++) {
      const s = rand()*56-4, r = rand()**2*1.31+.15
      stone(near,mat,i+42,coast(s)+(rand()-.63)*2.4,s,r,r*(.5+rand()*.64),r*1.25,8)
    }
    for(let i=0;i<133;i++) {
      const s = rand()*56-4, d = rand()**2*13+.65, x = coast(s)+sign*d
      const y = raise(d,s)-.25
      const type = Math.floor(rand()*4), spruce = type===0, pine = type===1, evergreen = type<2
      const tall = (4+rand()**2*14)*(evergreen?1:.67)*(i%6===0?.41:1)
      const lean = (rand()-.5)*.31*tall
      const tint = type===2?0xb3a691:pine?0x604433:0x433c32
      woods.put(pole([x,y,-s],[x+lean,y+tall,-s],.023*tall,.013,5),mat.plain,tint)
      const count = spruce ? 64 : 34
      const base = spruce?.03:pine?.56:.16
      const shade = new Color([0x374831,0x495539,0x758045,0x516632][type]).multiplyScalar(.6+rand()*.76)
      for(let j=0;j<count;j++){
        const t = base+(1-base)*j/count
        const angle = j*2.4+rand(), span = tall*(.15+rand()*.21)*(spruce ? 1.08-t : .76)
        const height = span*(spruce?-.27:rand()*.86+.23)
        const leafGroup = grid(1,1,(u,v)=>{
          const w = (u-.5)*span*.98
          return [x+lean*t+cos(angle)*v*span-sin(angle)*w,
            y+t*tall+height*v+w*sin(5*angle)*.72,-s+sin(angle)*v*span+cos(angle)*w]
        })
        woods.put(leafGroup,evergreen?needles:leaf,shade.clone().multiplyScalar(1.1+t*1.65))
      }
    }
    for(let i=0;i<470;i++){
      const s = rand()*41,d = rand()**2*3,x = coast(s)+d*sign
      const y = raise(d,s)-.044
      for(let j=0;j<3;j++){
        const l = .14+.79*rand(),w = rand()-.5
        const bush = grid(1,1,(u,v)=>[x+(u-.5)*l+v*w*.64,y+v*l,-s+v*w*.34+(u-.5)*w])
        woods.put(bush,leaf,rand()<.46?0x90a04b:0x6e8033)
      }
    }
    for(let i=0;i<10;i++){
      const s = rand()*43, x = coast(s)
      near.put(pole([x-sign*1.5,.13+level(s),-s],[x+sign*3.6,1.8+level(s),-s-4],.11,.18,7),mat.wood,0x746452)
    }
  }
  const scene = near.finish()
  scene.add(woods.finish(),horizon(mat.pines))
  return scene
}
