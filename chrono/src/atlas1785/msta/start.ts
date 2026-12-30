import {launch,steer,clamp} from './pilot'
import {river,guide} from './river'
import {display} from './display'
import {riverSound} from './sound'
import {grad} from './canvas'
export function start(host:HTMLElement){
 host.replaceChildren()
 const p=launch(),draw=river(),audio=riverSound()
 let pause=false,want=0,moved=false
 const {canvas,wake}=display(host,(c,dt,spare)=>{
   if(!pause){steer(p,want,dt);audio.update(p,true)}
   draw(c,p,spare)
   if(!moved)guide(c,p.t)
   c.fillStyle=grad(c,0,112,'#142220ca','#18221d00');c.fillRect(0,0,1280,112)
   c.fillStyle='#fff7e0';c.font='22px Manrope';c.fillText('Мста  ·  июнь 1785',34,46)
   c.textAlign='center';c.font='600 34px "Cormorant Garamond",Georgia'
   c.fillText(pause?'Пауза':p.t>22?'Прошли! Почему вода бежит сюда?':p.t<6?'Вы — лоцман. Проведите барку.':'Держите нос между камнями',640,47)
   canvas.dataset.t=p.t.toFixed(3)
   return !pause
 })
 canvas.onpointermove=e=>{want=clamp((e.clientX/innerWidth-.5)*3,-1,1);if(Math.abs(want)>.09)moved=true}
 canvas.onpointerdown=()=>audio.wake()
 window.onkeydown=e=>{
  if(e.code==='Escape'){pause=!pause;audio.quiet(pause);wake();return}
  audio.wake();moved=true;want=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 }
 window.onkeyup=()=>want=0
}
