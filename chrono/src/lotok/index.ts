import * as T from 'three'
import { Calm, CALM_PIXELS_4X } from '../field3d/shared/calm'
import { instrument } from './parts'
import { surface } from './surface'
import { NX, NY, LENGTH, WIDTH, FLOOR } from './relief'
import { river, STEP, MAX, MIN, START } from './flow'
import { controls } from './controls'
import { card } from '../znat/card'
import { reka } from '../znat/reka'
import landscape from './bench.webp?url&no-inline'
import portrait from './portrait.webp?url&no-inline'
import './view.css'

export async function riverTable(host:HTMLElement){
  document.title='Река на столе · География'
  host.innerHTML='<main class="lotok"></main>'
  const stage=host.querySelector<HTMLElement>('.lotok')!
  const capture=new URLSearchParams(location.search).get('capture')==='1'
  const renderer=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:capture})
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
  const sand=surface()
  thing.tray.add(sand.mesh)
  scene.add(thing.frame)
  cam.up.set(0,0,1)
  const ui=controls(stage),{find}=ui, lift=find('lift'), finger=find('finger')
  let r=river(),goal=START,debt=0,paused=false,reading=false,placing=false
  // The lesson host hears about one completed comparison. Nothing stops
  // the pupil trying another route, or leaving the water running.
  let peak=START, lowTime=0, ended=false, lived=0
  function compare(dt:number){
    lived+=dt
    if(ended)return
    peak=Math.max(peak,r.fall)
    lowTime=r.fall<=.012?lowTime+dt:0
    if(peak<.033||lowTime<1.4||!r.cut.some(value=>value>.0001))return
    ended=true
    const detail={v:1,id:'reka-na-stole',done:true,sec:Math.round(lived),
      data:{max_mm:Math.round(peak*1000),stone:!!r.stone}}
    dispatchEvent(new CustomEvent('urok-konec',{detail}))
    if(parent!==window)parent.postMessage({type:'urok-konec',detail},location.origin)
  }
  function sync(){
    ui.quiet(paused||reading||document.hidden)
    ui.pause(paused)
    calm.wake()
  }
  function toggle(){paused=!paused;sync()}
  const setGoal=(v:number)=>{goal=Math.min(MAX,Math.max(MIN,v))}
  function place(on:boolean){
    placing=on
    find('stone').setAttribute('aria-pressed',String(on))
    canvas.style.cursor=on?'copy':'crosshair'
  }
  function reset(){
    paused=false
    place(false)
    r=river()
    goal=peak=START
    lowTime=debt=0
    sync()
  }
  find('stop').onclick=toggle
  find('again').onclick=reset
  find('stone').onclick=()=>place(!placing)
  const facts=card(stage,{
    open(){reading=true;stage.classList.add('lt-reading');sync()},
    close(){reading=false;stage.classList.remove('lt-reading');sync()}
  })
  const show=()=>facts.show(reka,find('info'))
  find('info').onclick=show
  document.addEventListener('visibilitychange',sync)
  const wheel=new T.Vector3()
  function resize(){
    const aspect=innerWidth/innerHeight, upright=aspect<1.04
    renderer.setPixelRatio(calm.ratio())
    renderer.setSize(innerWidth,innerHeight,false)
    const map=upright?tall:bench, ratio=map.image.width/map.image.height
    const span=upright?Math.max(.95,aspect/.52):Math.max(1,aspect/ratio)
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
    cam.updateMatrixWorld()
    thing.wheel.getWorldPosition(wheel).project(cam)
    wheel.set((1+wheel.x)*innerWidth/2,(1-wheel.y)*innerHeight/2,0)
    lift.style.left=Math.max(68,wheel.x)+'px'
    lift.style.top=Math.min(innerHeight-56,wheel.y+Math.max(29,.084*innerHeight))+'px'
  }
  resize()
  addEventListener('resize',resize)

  const ray=new T.Raycaster(),pointer=new T.Vector2(),hit=new T.Vector3()
  const inverse=new T.Matrix4(), plane=new T.Plane(new T.Vector3(0,0,1),-.064)
  function locate(x:number,y:number){
    pointer.set(2*x/innerWidth-1,1-2*y/innerHeight)
    ray.setFromCamera(pointer,cam)
    ray.ray.applyMatrix4(inverse.copy(thing.tray.matrixWorld).invert())
    ray.ray.intersectPlane(plane,hit)
    return {u:hit.x/LENGTH+.5,v:hit.y/WIDTH+.5}
  }
  const inside=(u:number,v:number)=>u>=0&&v>=0&&u<=1&&v<=1
  type Grip={id:number;x:number;y:number;u:number;v:number;start:number;tilt:boolean;moved:boolean}
  let grip:Grip|undefined
  function point(x:number,y:number){
    finger.style.left=x+'px'
    finger.style.top=y+'px'
  }
  function down(e:PointerEvent){
    if(reading){facts.hide();return}
    if(grip||e.button!==0)return
    const x=e.clientX,y=e.clientY,{u,v}=locate(x,y)
    const tilt=e.currentTarget===lift||Math.hypot(x-wheel.x,y-wheel.y)<Math.max(35,innerHeight*.079)||(!placing&&u<.105&&u>-.065&&v>-.1&&v<1.1)
    if(!tilt&&!inside(u,v))return
    grip={id:e.pointerId,x,y,u,v,start:goal,tilt,moved:false}
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
    point(x,y)
    finger.classList.add('active')
  }
  function move(e:PointerEvent){
    const g=grip
    if(!g||g.id!==e.pointerId)return
    const x=e.clientX,y=e.clientY
    point(x,y)
    if(!g.moved&&Math.hypot(x-g.x,y-g.y)<4)return
    g.moved=true
    if(g.tilt){
      setGoal(g.start+(g.y-y)*MAX/Math.min(240,innerHeight*.33))
      if(paused)r.fall=goal
    }else if(!placing){
      const {u,v}=locate(x,y)
      const n=Math.ceil(Math.hypot((u-g.u)*NX,(v-g.v)*NY)/1.4)
      for(let i=1;i<=n;i++){
        const a=g.u+(u-g.u)*i/n,b=g.v+(v-g.v)*i/n
        if(inside(a,b))r.dig(a,b)
      }
      g.u=u;g.v=v
    }
    calm.wake()
  }
  function release(e:PointerEvent){
    const g=grip
    if(!g||e.pointerId!==g.id)return
    grip=undefined
    finger.classList.remove('active')
    if(e.type==='pointercancel')return
    if(g.tilt){
      if(!g.moved)setGoal(goal>=MAX-.001?MIN:goal+.021)
      if(paused)r.fall=goal
    }else if(placing){
      const {u,v}=locate(e.clientX,e.clientY)
      if(inside(u,v)){r.place(Math.max(.035,Math.min(.965,u)),Math.max(.07,Math.min(.93,v)));place(false)}
    }else if(!g.moved)show()
    calm.wake()
  }
  for(const el of [canvas,lift] as HTMLElement[]){
    el.addEventListener('pointerdown',down)
    el.addEventListener('pointermove',move)
    el.addEventListener('pointerup',release)
    el.addEventListener('pointercancel',release)
  }
  lift.onclick=e=>{
    if(e.detail)return
    setGoal(goal>=MAX-.001?MIN:goal+.021)
    if(paused)r.fall=goal
    calm.wake()
  }
  addEventListener('keydown',e=>{
    if(reading)return
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault()
      setGoal(goal+(e.key==='ArrowUp'?.008:-.008))
      if(paused)r.fall=goal
    }
    if(e.key==='Escape')place(false)
  })

  function tick(dt:number){
    if(!paused&&!reading){
      debt+=dt
      while(debt>=STEP-1e-10){
        r.fall+=Math.sign(goal-r.fall)*Math.min(Math.abs(goal-r.fall),STEP*.042)
        r.step()
        debt-=STEP
      }
      compare(dt)
    }
    thing.setTilt(r.fall)
    thing.clock.value=r.time
    thing.rock.visible=!!r.stone
    if(r.stone){
      const {u,v}=r.stone
      const bed=r.sand[Math.round(v*(NY-1))*NX+Math.round(u*(NX-1))]
      thing.rock.position.set((u-.5)*LENGTH,(v-.5)*WIDTH,FLOOR+bed+.004)
    }
    ui.audio.volume=.25+.74*r.fall/MAX
    sand.update(r,calm.spare)
    renderer.render(scene,cam)
    canvas.dataset.frame=String(renderer.info.render.triangles)
    stage.dataset.ready='true'
  }
  await renderer.compileAsync(scene,cam)
  // Offline recording advances the same scene by a supplied time interval.
  if(capture){
    tick(0)
    Object.assign(window,{__lotok:{tick,state:()=>r}})
    return
  }
  renderer.setAnimationLoop(now=>{
    const dt=calm.begin(now)
    if(dt===null)return
    tick(dt)
    calm.end()
    if(paused||reading)calm.rest()
  })
}
