import {
  Color, DirectionalLight, FogExp2, HemisphereLight, Matrix4, PCFShadowMap, PerspectiveCamera,
  Scene, Vector3, WebGLRenderer, WebGLRenderTarget,
} from 'three'
import { Calm, CALM_PIXELS_4X } from '../../field3d/shared/calm'
import { lens } from './lens'
import { barge } from './barge'
import { artel, tiller } from './crew'
import { materials } from './materials'
import { shore } from './shore'
import { spray } from './spray'
import { water } from './water'
import './river.css'

export async function rapid(host: HTMLElement) {
  host.innerHTML = '<main class="msta-rapid"><canvas class="msta-screen" aria-label="С кормы барки перед сливом между камнями"></canvas><header>Мста <span>· &nbsp;Июнь 1785 года &nbsp;· &nbsp;Реконструкция</span></header></main>'
  const canvas = host.querySelector('canvas')!
  const renderer = new WebGLRenderer({canvas,antialias:false})
  const scene = new Scene()
  scene.background = new Color(0xdde7ea)
  scene.fog = new FogExp2(0xb9c7ce,.017)
  const camera = new PerspectiveCamera(52,1,.045,160)
  const film = lens(camera.near,camera.far)
  const mirror = new PerspectiveCamera(), projection = new Matrix4()
  const pool = new WebGLRenderTarget(640,360)
  const sun = new DirectionalLight(0xffebcc,3.41)
  sun.position.set(-5.4,16,-13)
  sun.castShadow = true
  sun.shadow.mapSize.set(2048,2048)
  Object.assign(sun.shadow.camera,{left:-16,right:16,top:17,bottom:-17,near:.25,far:65})
  sun.shadow.bias = -.00015
  sun.shadow.normalBias = .021
  sun.shadow.radius = 2.4
  scene.add(sun,new HemisphereLight(0xd7e3f2,0x877161,1.37))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.info.autoReset = false
  const mat = await materials()
  const helm = await tiller(mat)
  const boat = barge(mat)
  boat.add(artel(mat))
  const river = water(pool.texture,projection,mat.soil.map!,sun.position)
  const droplets = spray()
  scene.add(shore(mat),boat,river,helm,droplets)

  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext,{resize,pixels:CALM_PIXELS_4X})
  function resize(){
    camera.aspect = innerWidth/innerHeight
    const portrait = camera.aspect < 1
    camera.fov = portrait ? 76 : 52
    camera.position.set(portrait?.58:1.44,3.8,9.18)
    camera.rotation.set(portrait?-.39:-.334,portrait?.04:-.127,0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    helm.position.set(portrait ? 0 : -.066,portrait?-.447:-.288,portrait?-.69:-.733).applyMatrix4(camera.matrixWorld)
    helm.rotation.set(-.19,.08,.084)
    mirror.copy(camera)
    mirror.position.y *= -1
    const direction = camera.getWorldDirection(new Vector3())
    direction.y *= -1
    mirror.lookAt(direction.add(mirror.position))
    mirror.updateMatrixWorld()
    projection.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    renderer.setPixelRatio(calm.ratio())
    renderer.setSize(innerWidth,innerHeight,false)
    film.resize(canvas.width,canvas.height)
    pool.setSize(Math.round(canvas.width*.5),Math.round(canvas.height*.5))
  }
  resize()
  await renderer.compileAsync(scene,camera)
  // A still study. Render only at first paint and on a change of viewport.
  let dirty = true
  addEventListener('resize',()=>{resize();dirty=true;calm.wake()})
  renderer.setAnimationLoop(now=>{
    if(!dirty||calm.begin(now)===null)return
    renderer.info.reset()
    droplets.visible = river.visible = helm.visible = boat.visible = false
    renderer.setRenderTarget(pool)
    renderer.render(scene,mirror)
    renderer.setRenderTarget(film.frame)
    droplets.visible = river.visible = helm.visible = boat.visible = true
    renderer.shadowMap.needsUpdate = true
    renderer.render(scene,camera)
    renderer.setRenderTarget(null)
    renderer.render(film.scene,film.camera)
    const {triangles,calls} = renderer.info.render
    canvas.dataset.frame = String(triangles)
    canvas.dataset.calls = String(calls)
    dirty = false
    calm.end()
    calm.rest()
  })
}
