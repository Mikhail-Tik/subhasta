import { BufferGeometry, Float32BufferAttribute, Points, ShaderMaterial } from 'three'
import { random, tau } from './workshop'
import { section, shoals } from './channel'

// Small droplets begin only in the broken water on the shoulder of a rock.
// A reproducible sample of ballistic arcs, with a dense core and sparse tails.
export function spray() {
  const rand = random(341), points: number[] = [], radii: number[] = []
  for (const [cx,s,r,,len] of shoals) {
    for(let i=0;i<74;i++){
      const angle = rand()*tau, k = .89+rand()*.49
      const x = cx+r*k*Math.cos(angle), z = s+len*k*Math.sin(angle)
      const {h,foam,cross} = section(x,z)
      if (foam<.51) continue
      const speed = .7+2.6*rand()**3
      const ox = rand()-.5, oz = rand()-.5
      for(let j=0;j<20;j++){
        const t = rand()*speed*.19
        points.push(x+(ox+cross+rand()-.5)*t,h+t*(speed-4.9*t),-z-(.72+oz+rand())*t)
        radii.push(.14+rand()**3*1.42)
      }
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(points,3))
  g.setAttribute('radius',new Float32BufferAttribute(radii,1))
  return new Points(g,new ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader:`
      attribute float radius;
      void main(){
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=clamp(radius*19./gl_Position.w,.68,3.);
      }`,
    fragmentShader:`
      void main(){
        float d=length(gl_PointCoord-.5);
        gl_FragColor=vec4(.86,.92,.97,.82*(1.-smoothstep(.1,.5,d)));
      }`,
  }))
}
