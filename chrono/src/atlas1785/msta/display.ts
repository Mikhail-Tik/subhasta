import { Calm, calmRatio, Steady } from '../../field3d/shared/calm'

type GL = WebGL2RenderingContext
const pixels = 2_500_000

// One surface, one triangle. The source is also the complete fallback picture:
// context loss never discards the state of the pilot or the drawing.
function presenter(gl: GL){
 const program=gl.createProgram()
 if(!program)return null
 function attach(type:number,src:string){
   const shader=gl.createShader(type)
   if(!shader||!program)return false
   gl.shaderSource(shader,src);gl.compileShader(shader)
   const ok=gl.getShaderParameter(shader,gl.COMPILE_STATUS)
   if(ok)gl.attachShader(program,shader)
   gl.deleteShader(shader)
   return !!ok
 }
 if(!attach(gl.VERTEX_SHADER,`#version 300 es
 out vec2 uv;
 void main(){
   vec2 p=vec2(gl_VertexID==1?2.0:0.0,gl_VertexID==2?2.0:0.0);
   uv=vec2(p.x,1.0-p.y);
   gl_Position=vec4(2.0*p-1.0,0.0,1.0);
 }`)||!attach(gl.FRAGMENT_SHADER,`#version 300 es
 precision highp float;
 in vec2 uv;
 uniform sampler2D picture;
 out vec4 ink;
 void main(){ ink=texture(picture,uv); }`)){
   gl.deleteProgram(program);return null
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)){gl.deleteProgram(program);return null}
 const texture=gl.createTexture()
 if(!texture){gl.deleteProgram(program);return null}
 gl.useProgram(program)
 gl.bindTexture(gl.TEXTURE_2D,texture)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
 gl.uniform1i(gl.getUniformLocation(program,'picture'),0)
 return {
   resize(w:number,h:number){
     gl.viewport(0,0,w,h)
     gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null)
     return gl.getError()===gl.NO_ERROR
   },
   show(source:HTMLCanvasElement){
     gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source)
     gl.drawArrays(gl.TRIANGLES,0,3)
   },
   dispose(){gl.deleteTexture(texture);gl.deleteProgram(program)}
 }
}

export function display(host:HTMLElement,paint:(c:CanvasRenderingContext2D,dt:number,spare:number)=>boolean,
 before?:(c:CanvasRenderingContext2D,dt:number)=>void){
 const canvas=document.createElement('canvas')
 canvas.className='msta-screen'
 canvas.style.cssText='position:fixed;inset:0;width:100%;height:100%;touch-action:none'
 host.prepend(canvas)
 const gl=canvas.getContext('webgl2',{alpha:false,depth:false,stencil:false,antialias:false})
 let output=gl&&presenter(gl)
 const source=gl?document.createElement('canvas'):canvas
 const c=source.getContext('2d',{alpha:false})!
 const events=new AbortController(),{signal}=events
 let calm=gl&&output?new Calm(gl,{pixels,resize,signal}):null
 const bare=new Steady()
 let pending=0,frame=0,due=0,previous=0
 let scale=1,x=0,y=0,dirty=true
 function direct(){
   output?.dispose();output=null
   calm?.dispose();calm=null
   if(canvas!==source){
     source.style.cssText=canvas.style.cssText+';pointer-events:none'
     source.setAttribute('aria-hidden','true')
     canvas.after(source)
   }
   canvas.dataset.output='2d'
 }
 if(!output)direct()
 else canvas.dataset.output='webgl2'
 function resize(){
   dirty=false
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
   const ratio=calm?.ratio(w,h)??calmRatio(w,h,devicePixelRatio,pixels)*bare.scale
   const a=Math.max(1,Math.floor(w*ratio)),b=Math.max(1,Math.floor(h*ratio))
   if(source.width!==a||source.height!==b||!frame){
     canvas.width=a;canvas.height=b
     if(canvas!==source){source.width=a;source.height=b}
     if(output&&!output.resize(a,b))direct()
   }
   scale=Math.min(a/1280,b/720)
   x=(a-scale*1280)/2;y=(b-scale*720)/2
 }
 function wake(){
   if(signal.aborted||document.hidden||pending)return
   calm?.wake()
   pending=requestAnimationFrame(pilotFrame)
 }
 function sleep(){
   if(pending)cancelAnimationFrame(pending)
   pending=previous=due=0
   // Reset Calm's elapsed time now. There is no idle tick to do it for us.
   if(calm){calm.rest();calm.begin(performance.now())}
 }
 function pilotFrame(now:number){
   pending=0
   if(signal.aborted||document.hidden)return
   // Calm accepts a 75 or 90 Hz panel. Limit this journey to 60 there too.
   if(now+.2<due){wake();return}
   const dt=calm?calm.begin(now):previous?Math.min(.1,(now-previous)*.001):0
   if(dt===null){wake();return}
   if(!calm&&previous&&bare.sample(now-previous))dirty=true
   previous=now
   const period=1000/(!calm&&bare.half?30:60)
   due=(due>0&&now-due<period?due:now)+period
   if(before){
     c.save();c.setTransform(scale,0,0,scale,x,y)
     before(c,dt);c.restore()
   }
   if(dirty)resize()
   c.resetTransform()
   c.fillStyle='#172321';c.fillRect(0,0,source.width,source.height)
   c.save();c.setTransform(scale,0,0,scale,x,y)
   c.beginPath();c.rect(0,0,1280,720);c.clip()
   const moving=paint(c,dt,calm?.spare??bare.spare)
   c.restore()
   if(output){
     try {output.show(source)}catch {direct()}
     if(!frame&&gl&&gl.getError()!==gl.NO_ERROR)direct()
   }
   canvas.dataset.frame=String(++frame)
   calm?.end()
   if(moving)wake()
   else sleep()
 }
 addEventListener('resize',()=>{dirty=true;wake()},{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)sleep();else wake()},{signal})
 canvas.addEventListener('webglcontextlost',()=>{direct();wake()},{signal})
 wake()
 return {canvas,wake,dispose(){
   sleep();events.abort();calm?.dispose();output?.dispose()
   source.remove();canvas.remove()
 }}
}
