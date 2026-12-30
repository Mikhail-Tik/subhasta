import type { Told } from '../../story/courier/memory';
import { recall, type Asked } from '../../story/courier/station';
import { ease } from './route';

// Only the timing of gestures lives here. F-45 owns the questions, replies,
// sources, memory and the difference between a second question and silence.
export class News {
  wound=Infinity;
  silence=Infinity;
  book=Infinity;
  battle=Infinity;
  call=Infinity;
  hear(line:Told,now:number,finished:boolean){
    if(line.to==='torzhok-driver'&&line.question.startsWith('bagration')){
      if(line.fact==='left-wing')this.wound=now;
      if(line.fact===null)this.silence=now;
    }
    if(line.to==='torzhok-master'){
      if(line.question.startsWith('who'))this.book=now;
      if(line.question.startsWith('battle')&&finished){
        if(line.fact!==null)this.battle=now;
        this.call=now+(line.fact===null?.6:1.86);
      }
    }
  }
  pose(clock:number) {
    const grief=clock-this.wound, hush=clock-this.silence, answer=clock-this.book;
    const pause=ease(.06,.59,grief)-ease(3.3,4.08,grief);
    // Integral of the ease-in and ease-out, so the pail and hammer never
    // jump ahead to catch the wall clock when the work resumes.
    const integral=(a:number,b:number)=>{
      const k=Math.max(0,Math.min(1,(grief-a)/(b-a)));
      return (b-a)*k*k*k*(1-.5*k)+Math.max(0,grief-b);
    };
    const work=clock-integral(.06,.59)+integral(3.3,4.08);
    const rise=ease(.08,1.69,clock-this.call);
    return {grief,hush,pause,work,answer,rise,call:clock-this.call,battle:clock-this.battle,desk:clock-this.start};
  }
  start=Infinity;
}
export type Reaction=ReturnType<News['pose']>;

export function choices(a:Asked,page:number) {
  const options=a.question?.options??[];
  const spoken=options.filter(o=>o.fact!==null);
  const pages=Math.max(1,Math.ceil(spoken.length/2));
  return {pages,shown:spoken.slice(page*2,page*2+2).concat(options.filter(o=>o.fact===null))};
}

// Only for this mounted departure. Exact matches let a later F-45 edit win.
export function mountedReply(who:string,reply:string) {
  if(who==='Ямщик'){
    if(reply==='Ранен, тяжело… Дай ему Бог. Садитесь, ваше благородие, тройка готова.')
      return 'Ранен, тяжело… Дай ему Бог. Свежего вам к крыльцу подведу, ваше благородие.';
    if(reply==='Ну, не моего ума дело. Тройка готова.')
      return 'Ну, не моего ума дело. Я вам свежего подведу.';
  }
  return reply;
}

// The choice happens after the conversation. Do not promise either a
// saddle or a number of horses before the traveller comes back outside.
export function yardReply(who:string,reply:string){
  const s=mountedReply(who,reply);
  if(s===reply)return s;
  return s.startsWith('Ранен')?'Ранен, тяжело… Дай ему Бог. Лошадей к крыльцу подам, ваше благородие.':
    'Ну, не моего ума дело. Пойду лошадей готовить.';
}

export function speech(host:HTMLElement,a:Asked,show:(view:Asked)=>void,hear:(t:Told)=>void,atDesk:boolean){
  function print(page:number){
    const {pages,shown}=choices(a,page);
    show({...a,reply:yardReply(a.who,a.reply),who:a.who+' · реконструкция',question:a.question&&{...a.question,options:shown},
      pick(fact){
        const before=recall().told;
        a.pick(fact);
        const after=recall().told;
        if(after!==before&&after.length)hear(after[after.length-1]);
      }});
    const foot=host.querySelector<HTMLElement>('.rm-talk .rm-talk-foot');
    const close=foot?.lastElementChild as HTMLButtonElement | null;
    if(!foot||!close)return;
    if(atDesk)close.textContent='Выйти во двор';
    if(pages>1){
      const more=document.createElement('button');
      more.type='button';more.className='rm-talk-src';
      more.textContent=page+1===pages?'Сначала':'Ещё ответы';
      more.onclick=()=>print((page+1)%pages);
      foot.insertBefore(more,close);
    }
  }
  print(0);
}
