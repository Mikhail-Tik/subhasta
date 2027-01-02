import { Experiment, limit, outer } from './induction';

export type Mark=-1|0|1;
type Stage='wake'|'mark'|'turn'|'try';
const ease=(t:number)=>t*t*(3-2*t);

export class Lesson {
  readonly lab=new Experiment();
  stage:Stage='wake';
  mark?:Mark;
  stroke=0;
  target=0;
  roll=0;
  private entered=false;
  private stopped=false;
  private queue:{duration:number; at:(t:number)=>void}[]=[];
  private elapsed=0;

  get busy(){ return !!this.queue.length; }
  get marking(){ return this.stage==='mark'; }
  get cue():[string,string?,string?] {
    switch(this.stage){
      case 'wake':
        return [this.stopped?'Вытащи магнит':this.entered?'Останови руку внутри':''];
      case 'mark':
        return ['Другой полюс войдёт первым. Куда качнётся стрелка?',
          'Поставь метку на стекле',this.mark===undefined?undefined:'Перевернуть магнит'];
      case 'turn': return [''];
      case 'try': return [this.entered?'Верни магнит к краю катушки':'Вдвинь магнит и сравни с меткой'];
    }
  }
  choose(mark:Mark) { if(this.marking) this.mark=mark; }
  move(dx:number) { if(!this.busy) this.target=limit(this.target+dx); }
  private run(duration:number,at:(t:number)=>void) {
    this.queue.push({duration,at});
  }
  private slide(x:number) {
    const from=this.stroke;
    if(Math.abs(x-from)>.01)
      this.run(.25+Math.abs(x-from)/143,t=>this.target=from+(x-from)*ease(t));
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
  action() {
    if (this.busy) return;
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
    this.stroke=this.target;
    const {magnet,needle}=this.lab;
    magnet.tip=this.stroke-17;
    this.lab.step(dt);
    if(this.busy) return;
    switch(this.stage){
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
        break;
    }
  }
}
