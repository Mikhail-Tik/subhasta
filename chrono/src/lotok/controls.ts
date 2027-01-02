import brook from './brook.mp3?url&no-inline'

const icon=(path:string)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`
const stop=icon('M8 6v12M16 6v12'),play=icon('M7 5l11 7-11 7Z')
const speaker='M3 9h4l5-4v14l-5-4H3Z'
const mute=icon(speaker+'M16 10l5 5m0-5-5 5'),hear=icon(speaker+'M16 9q3 3 0 6m3-9q6 6 0 12')
const profile=icon('M3 3v17h18M4 5c4 0 4 6 7 7s3 4 9 4')
export function controls(stage:HTMLElement){
  const ui=document.createElement('div')
  ui.className='lt-ui'
  ui.innerHTML=`
    <div class="lt-top">
      <button class="lt-stop" aria-label="Пауза">${stop}</button>
      <span>По опытам Джеймса Томсона<br><small>1876 · Реконструкция</small></span>
      <button class="lt-audio" aria-label="Звук воды" aria-pressed="false">${mute}</button>
      <button class="lt-info" aria-label="Река. Нужно знать">${profile}</button>
    </div>
    <button class="lt-lift" aria-label="Наклони. Подними или опусти левый край" title="Потяни вверх или вниз">
      ${icon('M6 9l6-6 6 6M6 15l6 6 6-6')}<span>Наклони</span>
    </button>
    <div class="lt-tools">
      <button class="lt-stone" aria-pressed="false">${icon('M2 14l4-7 8-3 6 4 2 8-7 4-10-1Z M2 14l8 1 4-4 6-3M14 11l-1-4M10 15l2 4')}Камень</button>
      <button class="lt-again" aria-label="Сначала" title="Сначала">${icon('M4 11a8 8 0 1 1 2 7M4 4v7h7')}</button>
    </div><i class="lt-finger"></i>`
  stage.append(ui)
  const find=(name:string)=>ui.querySelector<HTMLButtonElement>('.lt-'+name)!
  const audio=new Audio(brook)
  audio.loop=true
  audio.volume=.25
  let enabled=false
  const sound=find('audio')
  function toggle(on:boolean){
    enabled=on
    sound.setAttribute('aria-pressed',String(on))
    sound.innerHTML=on?hear:mute
    if(on)void audio.play().catch(()=>toggle(false))
    else audio.pause()
  }
  sound.onclick=()=>toggle(!enabled)
  function quiet(on:boolean){
    if(on)audio.pause()
    else if(enabled&&audio.paused)toggle(true)
  }
  function pause(paused:boolean){
    find('stop').innerHTML=paused?play:stop
    find('stop').setAttribute('aria-label',paused?'Продолжить':'Пауза')
  }
  return {find,audio,pause,quiet}
}
