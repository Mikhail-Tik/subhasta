import { Experiment, limit, outer } from './induction';

export type Mark=-1|0|1;
type Stage='wake'|'mark'|'turn'|'try'|'single'|'pass'|'more'|'double'|'hold'|'switch'|'generator'|'setup'|'predict'|'check'|'end';
const ease=(t:number)=>t*t*(3-2*t);

export class Lesson {
  readonly lab=new Experiment();
  stage:Stage='wake';
  mark?:Mark;
  stroke=0;
  target=0;
  roll=0;
  reference=0;
  cart=0;
  question=0;
  hits=0;
  private peakCurrent=0;
  get onCart(){ return this.question===2 && (this.stage==='predict'||this.stage==='check'); }
  lift=0;
  rotation=0;
  private arc=0;
  private furthest=0;
  private pulledBack=false;
  private directionsSeen=0;
  get cranking(){ return this.stage==='generator'; }
  get spun(){ return this.arc>=Math.PI*2 && this.directionsSeen===3; }
  private sent=false;
  completion(elapsed:number) {
    if(this.stage!=='end' || this.sent) return;
    this.sent=true;
    return {v:1,id:'strelka',done:true,sec:Math.round(elapsed),data:{prognoz:this.hits,iz:3}};
  }
  returnMagnet() {
    if(!this.cranking) return;
    this.stage='switch';
    this.lab.magnet.strength=1;
    this.lab.magnet.tip=outer-17;
    this.lab.step(0);
    this.run(1.4,t=>{
      this.lift=1-ease(t);
      if(t===1) this.stage='hold';
    });
  }
  private entered=false;
  private stopped=false;
  private queue:{duration:number; at:(t:number)=>void}[]=[];
  private elapsed=0;

  get busy(){ return !!this.queue.length; }
  get marking(){ return this.stage==='mark' || this.stage==='predict'; }
  get cue():[string,string?,string?] {
    const load='Сопротивление цепи одинаковое';
    switch(this.stage){
      case 'setup': return [this.question===1?'Повернём магнит другим полюсом':''];
      case 'predict':
      case 'check': {
        const checking=this.stage==='check';
        const prompts=['Магнит оставили внутри. Куда пойдёт стрелка?',
          'Внутри южный полюс. Куда качнётся стрелка, если вынуть магнит?',
          'Магнит и катушка едут вместе. Что покажет стрелка?'];
        const actions=['Оставить внутри','Вынуть магнит','Прокатить вместе'];
        return [prompts[this.question],(this.question+1)+' из 3 · '+(checking?'Сравни с меткой':'Поставь метку на стекле'),
          checking || this.mark===undefined?undefined:actions[this.question]];
      }
      case 'end': return ['В розетке напряжение меняет знак, как при вращении магнита в генераторе'];
      case 'single': return ['Запомни размах стрелки',load,'Вдвинуть ровно'];
      case 'pass': return [this.lab.coil.turns===87?'Отметим крайнее положение':'Сравни с тонкой чертой',load];
      case 'more': return ['Что изменится, если добавить витки?',load,'Удвоить витки'];
      case 'double': return ['Витков вдвое больше. Ход тот же',load,'Повторить ход'];
      case 'switch': return [''];
      case 'generator': return this.spun
        ? ['Каждые пол-оборота ток меняет направление','Генератор с ручкой · модель','Проверить три прогноза']
        : ['Крути рукоятку. Следи за стрелкой','Генератор с ручкой · модель'];
      case 'hold': return this.pulledBack
        ? ['Как менять поле без остановки?', 'Посмотри, что сделал Ипполит Пикси в 1832 году','Взяться за рукоятку']
        : ['Не дай стрелке вернуться','Води магнит туда и обратно'];
      case 'wake':
        return [this.stopped?'Вытащи магнит':this.entered?'Останови руку внутри':''];
      case 'mark':
        return ['Другой полюс войдёт первым. Куда качнётся стрелка?',
          'Поставь метку на стекле',this.mark===undefined?undefined:'Перевернуть магнит'];
      case 'turn': return [''];
      case 'try': return [this.entered?'Верни магнит к краю катушки':'Вдвинь магнит и сравни с меткой'];
    }
  }
  choose(mark:Mark) {
    // A free stroke during a question changes the initial conditions.
    // Restore them before checking, and keep the pupil’s choice.
    if(this.stage==='predict' && (this.stroke!==108 || this.lab.needle.angle)){
      this.slide(108);
      this.run(.8,t=>{ if(t===1) this.mark=mark; });
      this.stage='setup';
    } else if(this.marking) this.mark=mark;
  }
  move(dx:number) {
    if(this.busy) return;
    if(this.cranking) this.spin(dx/38);
    else {
      this.target=limit(this.target+dx);
      if(this.stage==='predict') this.mark=undefined;
    }
  }
  spin(angle:number) {
    if(!this.cranking) return;
    this.rotation+=angle;
    this.arc+=Math.abs(angle);
  }
  private run(duration:number,at:(t:number)=>void) {
    this.queue.push({duration,at});
  }
  private slide(x:number) {
    const from=this.stroke;
    if(Math.abs(x-from)>.01)
      this.run(.25+Math.abs(x-from)/143,t=>this.target=t===1?x:from+(x-from)*ease(t));
  }
  private flip() {
    this.slide(outer);
    this.run(1.48,t=>{
      this.roll=Math.PI*ease(t);
      if(t===1){
        this.roll=0;
        this.lab.magnet.pole=this.lab.magnet.pole===1?-1:1;
        this.lab.step(0);
      }
    });
  }
  private pass() {
    this.stage='pass';
    this.slide(0);
    this.run(.55,()=>{});
    this.run(1.6,t=>this.target=136*t);
    this.run(.78,()=>{});
    this.run(1.7,t=>this.target=136*(1-t));
    this.run(.5,()=>{});
  }
  private prepare() {
    this.stage='setup';
    this.mark=undefined;
    const {magnet,coil}=this.lab;
    if(this.question===0){
      magnet.strength=1;
      magnet.pole=1;
      magnet.tip=outer-17;
      coil.turns=87;
      this.lab.step(0);
      this.run(1.4,t=>this.lift=1-ease(t));
    }
    if(this.question===1) this.flip();
    // Each trial starts after an observed insertion and a quiet needle.
    const from=this.question===1 ? outer : this.stroke;
    this.run(1.4,t=>this.target=t===1?108:from+(108-from)*ease(t));
    this.run(.78,()=>{});
  }
  private verify() {
    this.stage='check';
    this.peakCurrent=0;
    if(this.question===0) this.run(2.6,()=>{});
    if(this.question===1) this.slide(outer);
    // Binary fractions keep tip minus mouth exactly constant.
    if(this.question===2) this.run(3.4,t=>this.cart=Math.round(32768*Math.sin(Math.PI*t)**2)/1024);
    this.run(1.4,()=>{});
  }
  action() {
    if (this.busy) return;
    if(this.cranking && this.spun) this.prepare();
    if(this.stage==='predict' && this.mark!==undefined) this.verify();
    if(this.stage==='hold' && this.pulledBack){
      this.stage='switch';
      this.slide(outer);
      this.run(1.4,t=>{
        this.lift=ease(t);
        if(t===1) {
          this.stage='generator';
          this.lab.magnet.tip=26;
          this.lab.step(0);
        }
      });
    }
    if(this.stage==='single' || this.stage==='double') this.pass();
    if(this.stage==='more'){
      this.lab.coil.turns*=2;
      this.lab.step(0);
      this.stage='double';
    }
    if(this.stage==='mark' && this.mark!==undefined){
      this.stage='turn';
      this.flip();
    }
  }
  tick(dt:number) {
    const motion=this.queue[0];
    if(motion) {
      this.elapsed+=dt;
      const t=Math.min(1,this.elapsed/motion.duration);
      motion.at(t);
      if(t===1){ this.queue.shift(); this.elapsed=0; }
    }
    const dx=this.target-this.stroke;
    this.stroke=this.target;
    const {magnet,needle}=this.lab;
    if(this.cranking) {
      // Fundamental harmonic of the field normal to the turns.
      magnet.strength=Math.cos(this.rotation);
    } else {
      this.lab.coil.mouth=this.cart;
      magnet.tip=this.stroke-17+this.cart;
    }
    this.lab.step(dt);
    if(this.stage==='pass' && this.lab.coil.turns===87 && dx>0)
      this.reference=Math.min(this.reference,needle.angle);
    if(this.stage==='check' && Math.abs(this.lab.current)>Math.abs(this.peakCurrent))
      this.peakCurrent=this.lab.current;
    if(this.busy) return;
    switch(this.stage){
      case 'setup': this.stage='predict'; break;
      case 'check':
        if(this.mark===Math.sign(this.peakCurrent*needle.sensitivity)) this.hits++;
        this.mark=undefined;
        if(++this.question<3) this.prepare();
        else {
          this.cart=0;
          this.stage='end';
        }
        break;
      case 'wake':
        if(this.stroke>=64) this.entered=true;
        if(this.entered && this.stroke>37 && !needle.angle) this.stopped=true;
        if(this.stopped && this.stroke<9){
          this.entered=false;
          this.stage='mark';
        }
        break;
      case 'turn': this.stage='try'; break;
      case 'try':
        if(this.stroke>=72) this.entered=true;
        if(this.entered && this.stroke<9){
          this.stage='single';
          this.mark=undefined;
        }
        break;
      case 'hold':
        // A reversal is measured from the farthest point reached,
        // even if the return stroke stops well short of the starting point.
        this.furthest=Math.max(this.stroke,this.furthest);
        if(this.furthest>=55) this.reference=0;
        if(this.furthest>=55 && this.furthest-this.stroke>=55) this.pulledBack=true;
        break;
      case 'generator':
        if(needle.angle>.15) this.directionsSeen|=1;
        if(needle.angle<-.15) this.directionsSeen|=2;
        break;
      case 'pass':
        this.stage=this.lab.coil.turns===87?'more':'hold';
        break;
    }
  }
}
