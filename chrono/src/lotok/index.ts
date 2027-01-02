import * as T from 'three'
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm'
import { instrument } from './parts'
import { surface } from './surface'
import { bed } from './relief'
import landscape from './bench.webp?url&no-inline'
import portrait from './portrait.webp?url&no-inline'
import './view.css'

export async function riverTable(host:HTMLElement){
  document.title='Река на столе · География'
  host.innerHTML='<main class="lotok"></main>'
  const stage=host.querySelector<HTMLElement>('.lotok')!
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false})
  const canvas=renderer.domElement
  stage.prepend(canvas)
  const calm=new Calm(renderer.getContext() as WebGL2RenderingContext,{resize,pixels:CALM_PIXELS_4X})
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.05,4)
  const loader=new T.TextureLoader()
  const [bench,tall,thing]=await Promise.all([loader.loadAsync(landscape),loader.loadAsync(portrait),instrument()])
  for(const map of [bench,tall]){
    map.colorSpace=T.SRGBColorSpace
    map.wrapS=map.wrapT=T.MirroredRepeatWrapping
  }
  const sand=surface(bed())
  thing.tray.add(sand.mesh)
  thing.setTilt(.007)
  scene.add(thing.frame)
  cam.up.set(0,0,1)
  function resize(){
    const aspect=innerWidth/innerHeight, upright=aspect<1.04
    renderer.setPixelRatio(calm.ratio())
    renderer.setSize(innerWidth,innerHeight,false)
    const map=upright?tall:bench, ratio=map.image.width/map.image.height
    const span=upright?Math.max(1,aspect/.52):Math.max(1,aspect/ratio)
    map.repeat.set(span,span*ratio/aspect)
    map.offset.set((1-span)*.5,(1-map.repeat.y)*.5)
    scene.background=map
    if(upright){
      cam.position.set(.938,-.481,.803)
      cam.lookAt(-.026,.052,.06)
    }else{
      cam.position.set(0,-.75,.66)
      cam.lookAt(-.002,0,.084)
    }
    cam.aspect=aspect
    cam.fov=2*Math.atan(.5*span/(aspect*(upright?1.926:.995)))*180/Math.PI
    cam.updateProjectionMatrix()
  }
  resize()
  addEventListener('resize',resize)
  await renderer.compileAsync(scene,cam)
  renderer.setAnimationLoop(now=>{
    if(calm.begin(now)===null)return
    renderer.render(scene,cam)
    canvas.dataset.frame=String(renderer.info.render.triangles)
    calm.end()
    calm.rest()
  })
}
