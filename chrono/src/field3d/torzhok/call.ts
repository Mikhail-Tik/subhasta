// Words invented for this crossing. No new facts go into F-45's memory.
export type Reply='answer'|'quiet';
export class Crossing {
  reply?:Reply;
  when=Infinity;
  private active=false;
  update(t:number) {
    if(t<101){
      this.reply=undefined;
      this.when=Infinity;
    }
    this.active=t>=102.44&&t<107.78&&!this.reply;
    if(t>=107.78&&!this.reply){
      this.reply='quiet';
      this.when=107.78;
    }
    return this.active;
  }
  choose(which:Reply,t:number){
    if(!this.update(t))return false;
    this.reply=which;
    this.when=t;
    this.active=false;
    return true;
  }
}

export function question(host:HTMLElement,signal:AbortSignal,read:()=>number,focus:()=>void){
  const state=new Crossing();
  const panel=document.createElement('div'),line=document.createElement('strong');
  panel.className='way-prompt';
  panel.setAttribute('aria-live','polite');
  const label=document.createElement('small');
  label.textContent='У ворот · реконструкция';
  const buttons=document.createElement('div');
  const style=document.createElement('style');
  style.textContent=`
    .way-prompt{position:absolute;z-index:107;right:3%;bottom:5.4%;width:max-content;max-width:94%;box-sizing:border-box;
      color:#fff5e6;padding:.71em 1em .77em;background:#17130fea;border-left:2px solid #d1a569;border-radius:3px;
      text-align:left;font:500 clamp(16px,1.33vw,27px)/1.36 var(--sans);text-shadow:0 1px 4px #160f09}
    .way-prompt strong{display:block;font:600 1.43em/1.12 var(--serif);margin:.2em 0}
    .way-prompt small{display:block;font-size:.88em;color:#d7bd95}
    .way-prompt button{font:inherit;color:#ffdfa8;background:none;cursor:pointer;border:0;padding:.45em .8em .16em 0;text-underline-offset:4px}
    .way-prompt button:hover,.way-prompt button:focus-visible{text-decoration:underline}
    @media(max-width:730px){.way-prompt{font-size:14px}.way-prompt strong{font-size:1.25em}}
  `;
  panel.append(label,line,buttons);host.append(style,panel);panel.hidden=true;
  const select=(which:Reply)=>{
    if(!state.choose(which,read()))return false;
    focus();paint(read());return true;
  };
  for(const [i,title] of ['1 · У Бородина был бой.','2 · Промолчать'].entries()){
    const button=document.createElement('button');
    button.textContent=title;
    button.onclick=()=>select(i?'quiet':'answer');
    buttons.append(button);
  }
  let last=0;
  function paint(t:number){
    const asking=state.update(t),age=t-state.when;
    const phase=asking?1:state.reply==='answer'&&age>=0&&age<3.21?age<1.55?2:3:0;
    if(last===phase)return;
    last=phase;
    panel.hidden=!phase;buttons.hidden=!asking;
    line.textContent=['','Господин курьер! Что из армии?','У Бородина был бой.','Слышь, у Бородина бой был!'][phase];
    label.textContent=(phase===2?'Гонец':'Прохожий')+' · реконструкция';
  }
  signal.addEventListener('abort',()=>{panel.remove();style.remove();},{once:true});
  return {state,paint,key(e:KeyboardEvent){
    if(e.repeat||e.ctrlKey||e.altKey||e.metaKey)return false;
    if(!['Digit1','Digit2','Numpad1','Numpad2'].includes(e.code))return false;
    return select(e.code.endsWith('1')?'answer':'quiet');
  }};
}
