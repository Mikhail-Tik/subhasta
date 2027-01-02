import * as T from 'three';
import { Calm, CALM_PIXELS_4X } from '../shared/calm';
import { exhibition } from './flintScene';
import { duration, shotSound, strikeAt, reportAt } from './flintMotion';
import './flint.css';

function report() {
  let audio: AudioContext | undefined, source: AudioBufferSourceNode | undefined;
  let sound: AudioBuffer | undefined;
  function close() {
    if (!audio) return;
    source?.stop();
    void audio.close();
    source = audio = sound = undefined;
  }
  return {close, arm() {
    if (typeof AudioContext === 'undefined') return;
    try {
      if (!audio) {
        audio = new AudioContext();
        const pcm = shotSound(audio.sampleRate);
        sound = audio.createBuffer(1,pcm.length,audio.sampleRate);
        sound.getChannelData(0).set(pcm);
      }
      if (audio.state !== 'running') void audio.resume().catch(close);
    } catch { close() } // The visual demonstration also works with audio blocked.
  }, cue(start: number, length: number) {
    if (!audio || !sound) return;
    try {
      source?.stop();
      source=audio.createBufferSource();
      source.buffer=sound;
      source.connect(audio.destination);
      source.start(0,start,length);
    } catch { close() } // The visual demonstration also works with audio blocked.
  }};
}

export function inspect(host: HTMLElement, close: () => void, parent: AbortSignal) {
  const dialog = document.createElement('dialog');
  dialog.className='cg-flint';
  dialog.setAttribute('aria-labelledby','cg-flint-title');
  dialog.innerHTML=`
    <header>
      <div><small>В лагере · Реконструкция</small>
      <h2 id="cg-flint-title">Кремнёвое ружьё</h2></div>
      <div class="cg-flint-top">
        <button type="button" data-volume aria-label="Звук выстрела" aria-pressed="true">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 9v6h4l5 4V5L7 9Z"/>
            <path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>
            <path d="m16 9 6 6m0-6-6 6"/>
          </svg>
        </button>
        <button type="button" data-close aria-label="Закрыть осмотр" autofocus>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M5 19 19 5"/></svg>
        </button>
      </div>
    </header>
    <section hidden>
      <article>
        <h3>У пехотинца</h3>
        <p>В колонне идут солдаты с кремнёвыми ружьями. Здесь ты видишь русский образец 1808 года. В войсках оставалось и старое оружие разных калибров.</p>
        <p>Калибр этого образца — 7 линий, около 17,8 мм. Без штыка ружьё весило около 4,5 кг.</p>
        <p>Выстрел показан отдельно от поездки. Положение ружья в лагере, отделка, движение замка, свет и звук — реконструкция.</p>
        <p class="cg-flint-book">В. Г. Фёдоров. «Вооружение русской армии за XIX столетие». Санкт-Петербург, 1911. С. 25–26 и приложение № 2, с. 349. Меры пересчитаны редакцией.</p>
        <button type="button" data-hide>К ружью</button>
      </article>
    </section>
    <footer>
      <p role="status">Потяни, чтобы повернуть ружьё</p>
      <div>
        <button type="button" data-detail>Об образце</button>
        <button type="button" data-zoom>Целиком</button>
        <button type="button" data-play disabled>Выстрел</button>
      </div>
    </footer>`;
  function el<N extends HTMLElement = HTMLElement>(key: string) { return dialog.querySelector<N>(key)! }
  const play = el<HTMLButtonElement>('[data-play]'), zoom = el('[data-zoom]'), info = el('section');
  const detail = el('[data-detail]'), hide = el('[data-hide]'), volume = el('[data-volume]');
  const headline=el('footer p');
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  const demo=exhibition(), sound=report();
  let prepared=false, displayed=false;
  const canvas=renderer.domElement;
  canvas.setAttribute('aria-label','Поворотный вид ружья русской пехоты');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const life = new AbortController(), {signal} = life;
  const calm = new Calm(renderer.getContext() as WebGL2RenderingContext,
    {signal,pixels:CALM_PIXELS_4X,resize});
  let time=0, playing=false, wide=false, muted=false, queued=0, tilt=0, turn=0, whole=0;
  let last=0;
  function resize() {
    renderer.setPixelRatio(calm.ratio());
    renderer.setSize(innerWidth,innerHeight,false);
    demo.camera.aspect=innerWidth/Math.max(1,innerHeight);
    demo.camera.updateProjectionMatrix();
  }
  function wake() {
    if(queued || document.hidden || signal.aborted || !info.hidden) return;
    calm.wake();
    queued=requestAnimationFrame(frame);
  }
  function rest(){
    cancelAnimationFrame(queued);
    queued=last=0;
    calm.rest();
    calm.begin(performance.now());
  }
  function frame(now:number) {
    queued=0;
    if(document.hidden || signal.aborted || !info.hidden)return;
    const dt=calm.begin(now);
    if(dt===null)return wake();
    const before=time;
    const elapsed=last?Math.min(.45,Math.max(0,(now-last)/1000)):dt;
    last=now;
    if(playing) {
      // Even after a slow frame, keep one view each of the two flashes.
      const next=Math.min(duration,time+elapsed);
      time=time<strikeAt && next>strikeAt+.042?strikeAt+.024:
        time<reportAt && next>reportAt+.05?reportAt+.03:next;
      if(time>=duration) {
        playing=false;
        headline.textContent='Дым виден и у замка, и у дула';
        play.textContent='Повторить';
        play.disabled=false;
      }
    }
    const end=Number(wide);
    whole=reduced ? end : T.MathUtils.damp(whole,end,10,elapsed);
    if(Math.abs(end-whole)<.001)whole=end;
    demo.pose(time,whole,tilt,turn,reduced);
    demo.draw(renderer);
    calm.end();
    const phase = time>=duration ? 'spent' : time>1.78 ? 'fade' : time>=.56 ? 'smoke' :
      time>=strikeAt ? 'flash' : playing ? 'fall' : 'ready';
    if(dialog.dataset.phase!==phase) dialog.dataset.phase=phase;
    displayed=true;
    if(prepared&&!time&&!playing)play.disabled=false;
    // Start each cue at its visible event even on a slow device.
    if(!muted && before<strikeAt && time>=strikeAt) sound.cue(strikeAt,reportAt-strikeAt);
    if(!muted && before<reportAt && time>=reportAt) sound.cue(reportAt,1.97-reportAt);
    if(playing || whole!==end)wake();
    else rest();
  }
  function dismiss(){
    if(signal.aborted)return;
    life.abort();
    rest();
    sound.close();
    dialog.close();
    dialog.remove();
    calm.dispose();
    demo.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    close();
  }
  function explain(show:boolean) {
    info.hidden=!show;
    for(const control of [el('header'),el('footer'),canvas])control.inert=show;
    if (show) {
      sound.close();
      rest();
      el('article').scrollTop=0;
      hide.focus({preventScroll:true});
    } else {
      detail.focus({preventScroll:true});
      wake();
    }
  }
  // Android's system Back can cancel a native dialog without sending Escape.
  const back=()=>{if(info.hidden)dismiss();else explain(false)};
  dialog.oncancel=event=>{event.preventDefault();back()};
  el('[data-close]').onclick=dismiss;
  detail.onclick=()=>explain(true);
  hide.onclick=()=>explain(false);
  info.onclick=e=>{if(e.target===info)explain(false)};
  play.onclick=()=>{
    if(playing)return;
    time=0;
    playing=play.disabled=true;
    headline.textContent='Выстрел показан замедленно';
    if (!muted)sound.arm();
    wake();
  };
  zoom.onclick=()=>{
    wide=!wide;
    zoom.textContent=wide?'Замок':'Целиком';
    wake();
  };
  volume.onclick=()=>{
    muted=!muted;
    if(muted)sound.close();
    volume.setAttribute('aria-pressed',String(!muted));
  };
  canvas.onpointerdown=e=>{
    if(!e.isPrimary)return;
    canvas.setPointerCapture(e.pointerId);
    const x=e.clientX,y=e.clientY,a=turn,b=tilt;
    canvas.onpointermove=event=>{
      if(!canvas.hasPointerCapture(event.pointerId))return;
      turn=T.MathUtils.clamp(a+(event.clientX-x)*.006,-.88,.66);
      tilt=T.MathUtils.clamp(b+(event.clientY-y)*.006,-.66,.83);
      wake();
    };
  };
  canvas.onlostpointercapture=()=>{canvas.onpointermove=null};
  addEventListener('resize',()=>{resize();wake()},{signal});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden){rest();sound.close()}else wake();
  },{signal});
  parent.addEventListener('abort',dismiss,{once:true,signal});
  dialog.prepend(canvas);
  host.append(dialog);
  dialog.showModal();
  resize();
  // Compile the smoke and spark passes while the user is inspecting the
  // lock, before enabling the first shot. Idle views schedule no frames.
  demo.pose(.399,whole,tilt,turn);
  void renderer.compileAsync(demo.scene,demo.camera).then(()=>{
    prepared=true;
    if (!signal.aborted && displayed) play.disabled=false;
  }).catch(()=>{if(!signal.aborted)dismiss()});
  wake();
  return back;
}
