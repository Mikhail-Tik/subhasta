import footfalls from './footfalls.wav?inline';
import { takes } from './takes';
import { dice } from './air';
import { loop, order, present } from './formation';
import type { Ride } from './ride';
import { roadOffset, ease, yardDistance, fileBend } from './way';

export const sampleRate = 24000;

// These are inputs to the sound, not a second motion clock. In particular,
// two feet that land on a trot diagonal belong to the same sound block.
export function ear(r: Ride, glass: boolean) {
  const d = roadOffset(r.x, r.z);
  let cart = 36, file = 36;
  for (let i = 0; i<4; i++) {
    const t = r.columnTime+r.passage.motion[order.length+i].lag;
    const x = loop(.83*t-.32+i*13, r.x);
    if (present(order.length+i, x, t)) cart = Math.min(cart, Math.hypot(x-r.x, d));
  }
  for (let i = 0; i<order.length; i += 4) {
    const o = order[i], t = r.columnTime+r.passage.motion[i].lag;
    const x = loop(.83*t+o.x, r.x);
    if (present(i, x, t)) file = Math.min(file, Math.hypot(x-r.x, d+3.24-o.z-fileBend(x,-3.24+o.z)));
  }
  const town=ease(952,1012,r.x), w=r.water;
  const splash=w.state==='dip'?ease(.74,1.12,w.age)*(1-ease(1.28,2.23,w.age)):0;
  cart=Math.min(cart,Math.hypot(r.x-367,d-4.46),Math.hypot(r.x-780,d-4.46));
  return {
    splash, dawn:1-ease(30,116,r.elapsed), breath:r.breath, time:r.elapsed,
    push:r.encounters.visits.push.age, bucket:w.state==='return'?w.age:-1,
    yard:ease(29,5,yardDistance(r.x,r.z)), sip:w.contact,
    steps: r.impacts, softness:r.lastSoil, speed: r.speed, wood: r.surface === 'wood', grass: r.surface === 'grass',
    air: r.exertion+.35*r.thirst+.68*Math.min(1,r.breathingOut), cart: town*.38+1/(1+.086*cart*cart), voices: .67*town+1/(1+.013*file*file),
    pan: .77*Math.sin(r.yaw)+.19*Math.cos(r.yaw), glass,
  };
}

type Ear = ReturnType<typeof ear>;

type Key=keyof typeof takes;
type Playing={src:Float32Array; cursor:number; stop:number; rate:number; left:number; right:number};

// The first dirt and plank contacts travel with the code. Even before
// the longer recording is decoded the horse can put its foot down.
function contacts(){
  const bytes=atob(footfalls.slice(footfalls.indexOf(',')+1));
  const samples=new Float32Array((bytes.length-44)/2);
  for(let i=0;i<samples.length;i++){
    const a=bytes.charCodeAt(44+2*i), b=bytes.charCodeAt(45+2*i);
    samples[i]=((a|b<<8)<<16>>16)/32768;
  }
  return samples;
}
const first=contacts();

export class RoadSound {
  private random=dice(87213);
  private steps=0;
  private nextAir=.576;
  private nextBird=1.42;
  private nextLeather=.52;
  private nextDrop=0;
  private lastWater=0;
  private lastPush=-1;
  private lastBucket=-1;
  private clock=0;
  private tracks:Playing[]=[];
  private field=0;
  private file=0;
  private carriage=0;
  private crowd=0;
  private wet=0;
  private lowLeft=0;
  private lowRight=0;
  constructor(private voices:Float32Array,private tape:Float32Array=new Float32Array(0)) {}
  private play(key:Key,volume:number,pan:number,rate=1) {
    const choices=takes[key];
    let [cursor,count]:[number,number]=[...choices[Math.floor(this.random()*choices.length)]];
    let src=this.tape;
    if(cursor+count>src.length){
      if(key!=='hoof'&&key!=='hoof-boards')return;
      src=first;
      cursor=key==='hoof'?0:takes.hoof[0][1];
      count=choices[0][1];
    }
    this.tracks.push({src,cursor,stop:cursor+count-1,rate,left:volume*(1-pan*.62),right:volume*(1+pan*.62)});
  }
  fill(e:Ear,left:Float32Array,right:Float32Array){
    left.fill(0);right.fill(0);
    const dt=left.length/sampleRate;
    const run=ease(6,10.4,e.speed);
    if(e.steps<this.steps)this.steps=e.steps;
    for(;this.steps<e.steps;this.steps++){
      const d=this.steps%2?1:-1;
      this.play(e.wood?'hoof-boards':'hoof',e.wood?.68:e.grass?.38:.79-.31*e.softness,.19*d,
        (e.grass?.76:.977-.23*e.softness)+.129*this.random());
      if(!e.wood&&!e.grass&&e.softness>.91)this.play('drip',.19,.18*d,1.32);
      if(this.clock>this.nextLeather){
        this.play('bridle',.126+.094*this.random(),.13*d,.92+.14*this.random());
        this.nextLeather=this.clock+.62+1.06*this.random();
      }
    }
    if(e.breath>=this.nextAir){
      this.play(this.random()<.16?'snort':'breath',(.226+.18*e.air+.049*run)*(1-.77*e.sip),.062,.966+.096*this.random());
      this.nextAir=e.breath+3.52;
    }
    if(this.clock>=this.nextBird&&e.dawn>.01){
      this.play('bird',.112*e.dawn,.58-this.random()*1.24,.95+.11*this.random());
      this.nextBird=this.clock+16+this.random()*18;
    }
    if(e.push>=5.15&&this.lastPush<5.15)this.play('windlass',.175,.78);
    if(e.splash>.01&&this.lastWater<=.01){
      this.play('splashing',.181,.16);
      this.play('bucket',.12,.28,.93);
    }
    if(e.bucket>=2.86&&this.lastBucket<2.86)this.play('bucket',.255,.22);
    if(e.sip>.04&&this.clock>=this.nextDrop){
      this.play('drip',.144,.19,.83+.29*this.random());
      this.nextDrop=this.clock+.26+.31*this.random();
    }
    this.lastBucket=e.bucket;this.lastWater=e.splash;this.lastPush=e.push;
    this.clock+=dt;
    for(let i=this.tracks.length-1;i>=0;i--){
      const a=this.tracks[i];
      for(let j=0;j<left.length&&a.cursor<a.stop;j++){
        const k=Math.floor(a.cursor);
        const v=a.src[k]+(a.src[k+1]-a.src[k])*(a.cursor-k);
        left[j]+=v*a.left;right[j]+=v*a.right;
        a.cursor+=a.rate;
      }
      if(a.cursor>=a.stop)this.tracks.splice(i,1);
    }
    const distance=1-.54*Number(e.glass);
    const [air]=takes.wheat,[march]=takes['march-road'],[coach]=takes.carriage,[water]=takes['bucket-pour'];
    for(let i=0;i<left.length;i++){
      if(this.tape.length){
        const wind=this.tape[air[0]+this.field]*(.09+.042*e.speed/5+.092*run);
        const traffic=this.tape[march[0]+this.file]*.153*e.voices+
          this.tape[coach[0]+this.carriage]*.317*e.cart;
        const stream=this.tape[water[0]+this.wet]*(.12*e.splash+.186*e.sip);
        left[i]+=wind+traffic*(1-e.pan*.69)+stream;
        right[i]+=wind+traffic*(1+e.pan*.69)+stream;
        if(++this.field>=air[1])this.field=0;
        if(++this.file>=march[1])this.file=0;
        if(++this.carriage>=coach[1])this.carriage=0;
        if(++this.wet>=water[1])this.wet=0;
      }
      if(this.voices.length){
        const bed=this.voices[this.crowd++]*(.57*e.voices+.19*e.yard);
        if(this.crowd>=this.voices.length)this.crowd=0;
        left[i]+=bed*1.12;right[i]+=bed*.84;
      }
      // A softer impact through sod. Every source above is a recording.
      const cut=e.grass?.327:1;
      this.lowLeft+=(left[i]-this.lowLeft)*cut;this.lowRight+=(right[i]-this.lowRight)*cut;
      left[i]=.794*Math.tanh(this.lowLeft*2.71*distance);
      right[i]=.794*Math.tanh(this.lowRight*2.71*distance);
    }
  }
}
