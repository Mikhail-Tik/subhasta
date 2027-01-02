import { Color, Group, SphereGeometry, Vector3, Matrix4, TextureLoader, SRGBColorSpace } from 'three'
import live from '../../lomonosov/live.bin?url&no-inline'
import skin from '../../lomonosov/lab-colour-own.webp?url'
import { hand } from '../hands'
import { Parts, grid, pole, random, tau, vec, type Point } from './workshop'
import type { Materials } from './materials'

const {sin,cos} = Math

// Tapered cloth between joints. Bias some of the gathers towards the tied
// waist, wrists and boot tops. The cloth is in the mesh, not in the print.
function cut(a: Point,b: Point,radii: number[],depth = 1,folds = 1,phase = 0,n = 14) {
  const axis = vec(b).sub(vec(a))
  const side = new Vector3(0,0,-1).cross(axis).normalize()
  const back = new Vector3().crossVectors(side,axis).normalize()
  return grid(n,radii.length-1,(u,v)=>{
    const t = u*tau
    const ripple = sin(t*7+phase+sin(v*7))*.046+sin(t*11-2*v)*.033+cos(v*29+3*sin(2*t+v*4)+phase)*.063
    const r = radii[Math.round(v*(radii.length-1))]*(1+folds*ripple)
    return vec(a).addScaledVector(axis,v+.011*folds*cos(4*t+2*v))
      .addScaledVector(side,r*cos(t)).addScaledVector(back,r*sin(t)*depth).toArray()
  },true)
}
const oval = (w: number,h: number,l: number) => new SphereGeometry(1,14,10).scale(w,h,l)

export function artel(m: Materials) {
  const crew = new Group(), rand = random(713)
  const timber = new Parts()
  const yoke = (x: number): Point => [x,1.59-.176*x,.71]
  timber.put(pole(yoke(-1.88),yoke(5.38),.058,.091,16),m.wood,0xc79966)
  timber.put(pole(yoke(5.08),yoke(7.01),.155,.143,16).scale(1,1,.52),m.wood,0x785133,[0,0,.34])
  timber.put(pole([1.47,.62,.71],[1.47,1.54,.71],.095,.082,10),m.wood,0x9a6c44)
  crew.add(timber.finish())
  const shirts = [0xab4b32,0xeee0bf,0x778287,0xd1bd9a]
  for(let i=0;i<4;i++) {
    const p = new Parts(), x = [-1.18,-.38,.33,1.115][i], z = [1.38,1.19,1.45,1.52][i]
    const lean = [-.18,-.03,.097,.11][i], h = [1.81,1.61,1.79,1.7][i]/1.75
    const tint = shirts[i], belt = i===1 ? 0x793629 : 0x39281d
    const face = [0xa5694b,0xba7c52,0xb58161,0xbb7750][i]
    const hair = [0x37211b,0x5b3b24,0x878179,0x3b2b20][i]
    const pants = [0x3b332f,0x554738,0x2b2823,0x453b31][i]
    const y = .61+.8*h, shoulder = y+.56*h-[.137,.018,.26,.164][i], tx = x+lean
    const root: Point = [x,y-.11,z+.056], neck: Point = [tx,shoulder+.094,z-[.26,.21,.35,.41][i]]
    const shirt = cut(root,neck,[.225,.221,.23,.245,.195,.168,.183,.22,.234,.223,.231,.207,.211,.242,.223,.249,.248,.258,.238,.221,.194,.13,.072],.7,1.08,i,32)
    p.put(shirt,m.linen,tint)
    const mid = (t: number): Point => vec(root).lerp(vec(neck),t).toArray()
    p.put(cut(mid(.253),mid(.324),[.186,.193,.19,.182],.81,.35,i,24),m.wood,belt)
    p.put(cut(mid(.89),mid(1.03),[.114,.119,.084],.93,.28),m.linen,tint)
    p.put(pole(mid(.87),[tx,shoulder+.175,neck[2]-.048],.088,.076),m.plain,face)
    const head: Point = [tx+[-.052,.01,.075,.022][i],shoulder+[.167,.2,.132,.155][i],neck[2]-.069]
    p.put(oval(.094,.133,.106),m.plain,face,head,[-.29,.47,0])
    p.put(oval(.107,.114,.113),m.plain,hair,[head[0],head[1]+.034,head[2]+.018])
    for(let j=0;j<12;j++) {
      const a = j*.31-.16
      p.put(new SphereGeometry(.034,6,4).scale(.84,1.45+rand(),1),m.plain,
        new Color(hair).multiplyScalar(.68+rand()*.74),[head[0]+cos(a)*.082,head[1]-.026+rand()*.055,head[2]+sin(a)*.088])
    }
    if(i===0||i===3) {
      const cap = i===0?0x3b3027:0x39352e
      p.put(oval(.121,.079,.138),m.linen,cap,[head[0]-.022,head[1]+.112,head[2]+.029],[-.28,.25,.34])
      p.put(pole([tx+.022,head[1]+.035,head[2]+.01],[tx+.016,head[1]+.089,head[2]+.026],.111,.113,23),m.linen,cap)
    }
    for(const side of [-1,1]) {
      p.put(oval(.019,.031,.025),m.plain,face,[head[0]+side*.097,head[1]-.01,head[2]-.002])
      const rear = side*[1,-.57,.62,-1][i]
      const hip: Point = [x+side*.112,y,z]
      const knee: Point = [x+side*.19,.99,z+.17*rear-.18]
      const ankle: Point = [x+side*(i===0?.281:.258),.71,z+.35*rear+.07]
      p.put(cut(hip,knee,[.111,.129,.126,.114,.119,.105,.088,.083],1,1.1,i),m.linen,pants)
      p.put(cut(ankle,knee,[.062,.077,.078,.1,.093,.095,.088],1,.7),m.wood,0x473728)
      p.put(oval(.072,.074,.148),m.wood,0x40342c,[ankle[0],.68,ankle[2]-.068],[0,-side*.32,0])
      const top: Point = [tx+side*.183,shoulder-.032+side*(.052-.029*i),neck[2]+.046]
      const elbow: Point = [tx+side*(.23+rand()*.1),shoulder-[.163,.221,.189,.228][i]+side*.065,neck[2]-.075]
      const grip = yoke(tx+.035+side*.235)
      const armEnd = vec(elbow).lerp(vec(grip),.63).toArray()
      p.put(cut(top,elbow,[.069,.101,.099,.093,.079,.09,.074,.068],1,1.2,i),m.linen,tint)
      p.put(cut(elbow,armEnd,[.077,.084,.093,.072,.084,.076,.083,.069],1,1.32,i),m.linen,tint)
      p.put(pole(armEnd,grip,.055,.04),m.plain,face)
      p.put(oval(.064,.081,.071),m.plain,face,grip)
    }
    crew.add(p.finish())
  }
  return crew
}

// MakeHuman HM08 hands already used by the atlas, flexed around a cross grip.
export async function tiller(mat: Materials) {
  const [data,map] = await Promise.all([
    fetch(live).then(r=>{if(!r.ok)throw Error('Не загрузились руки');return r.arrayBuffer()}),
    new TextureLoader().loadAsync(skin),
  ])
  if(new DataView(data).getUint32(0)===0x53424832)throw Error('Не открылась модель рук')
  map.colorSpace = SRGBColorSpace
  const group = new Group(), p = new Parts()
  const grip = pole([-.42,0,0],[.42,0,0],.029,.029,40)
  const uv = grip.attributes.uv
  const pos = grip.attributes.position
  for(let i=0;i<uv.count;i++)uv.setXY(i,.115+uv.getX(i)*.24,pos.getX(i)*.84)
  p.put(grip,mat.wood,0xc89b77)
  p.put(pole([0,.024,0],[0,-.68,.81],.046,.071,18),mat.wood,0x9c6a41)
  for(const sign of [-1,1]) {
    const {m} = hand(data,map,sign>0?'R':'L',true)
    for(let j=0;j<15;j++) {
      const bone = m.skeleton.bones[j+1]
      if(j<3) bone.rotation.set([.82,-.16,-.13][j],[.14,-.18,-.2][j]*sign,sign*[.19,.34,.09][j],'YXZ')
      else bone.rotation.set(0,0,sign*[.58,.77,.58][j%3],'YXZ')
    }
    // Right palm faces +x in bind space. Mirror the basis for the left hand.
    const palm = new Vector3(.06*sign,-1,.19).normalize().multiplyScalar(sign)
    const forearm = new Vector3(.29*sign,.19,1).normalize()
    const thumb = palm.clone().cross(forearm).normalize()
    m.quaternion.setFromRotationMatrix(new Matrix4().makeBasis(palm,thumb.clone().cross(palm),thumb))
    const hold = new Vector3(.047*sign,-.091,.005).applyQuaternion(m.quaternion)
    m.position.set(.182*sign,0,0).sub(hold)
    m.material.color.setHex(0xd6c5ba)
    // Skin detail in bind space remains on the knuckles with a bent hand.
    m.material.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 wrist;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\n wrist=position;')
      shader.fragmentShader = 'varying vec3 wrist;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
        #include <map_fragment>
        vec2 skinUv = wrist.zy*1000.;
        float v = skinUv.y+.7*sin(skinUv.x*1.4);
        float veins = sin(5.*skinUv.x*.038+sin(.124*v)+sin(skinUv.x*.28));
        float tint = sin(.28*v-.1*skinUv.x)+.74*cos(.35*skinUv.x+v*.24);
        float pore = fract(sin(dot(floor(skinUv*1.9),vec2(73.47,32.03)))*452.23);
        float crease = smoothstep(.74,1.,cos(.99*v+.17*skinUv.x))*(.5+.5*veins);
        diffuseColor.rgb *= vec3(.89,.93,.99)+.056*tint*vec3(1.,.32,.15)+.19*(pore-.5)-.103*crease;
        diffuseColor.r *= 1.-.067*smoothstep(.89,1.,veins);
      `)
    }
    m.castShadow = m.receiveShadow = true
    group.add(m)
    const from = m.position.clone(), end = from.clone().addScaledVector(forearm,.42)
    p.put(cut(from.toArray(),end.toArray(),[.041,.048,.047,.053,.069,.08,.082,.083,.075,.087,.092,.085,.099,.101],1,1,1,32),mat.linen,0x756753)
    p.put(pole(from.toArray(),from.addScaledVector(forearm,.036).toArray(),.052,.056,25),mat.linen,0xa48b64)
  }
  group.add(p.finish())
  return group
}
