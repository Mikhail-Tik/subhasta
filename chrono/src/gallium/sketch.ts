import type { XY } from './guide';

// Last resort for a lost GL context, a failed program or a missing mesh.
// Same clock, endpoints, inputs, phase fraction and full optical canvas.
export function sketch(canvas:HTMLCanvasElement,palm:boolean,point:(key:string)=>XY,lit:number,liquid:number) {
  const c=canvas.getContext('2d')!,w=canvas.clientWidth,h=canvas.clientHeight;
  if(!w||!h)return;
  c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
  const scale=Math.min(w/1130,h/700);
  const fill=(x:number,y:number,r:number,stops:string[])=>{
    const g=c.createRadialGradient(x,y,1,x,y,Math.max(2,r));
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));c.fillStyle=g;
  };
  const dot=(x:number,y:number,r:number)=>{c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill();};
  const rule=(a:XY,b:XY,width:number,ink:string)=>{
    c.beginPath();c.moveTo(...a);c.lineTo(...b);c.strokeStyle=ink;c.lineWidth=width*scale;c.stroke();
  };
  fill(w*.58,h*.57,w*.78,['#6f4933','#301d18','#100d11']);c.fillRect(0,0,w,h);
  if(!palm){
    const wick=point('wick'),arc=point('arc'),eye=point('tube'),axis=point('axis');
    for(const p of [wick,arc,axis]){
      const foot:XY=[p[0],p[1]+105*scale];
      rule(p,foot,18,'#3c2b1b');rule(p,foot,8,'#ac8344');
      c.fillStyle='#221a15';dot(...foot,23*scale);
    }
    for(const p of [arc,eye]){
      rule(p,axis,39,'#1d1713');rule(p,axis,31,'#83552c');rule(p,axis,20,'#b28e54');rule(p,axis,7,'#f9da92');
    }
    c.fillStyle='#dfc487';dot(...eye,26*scale);c.fillStyle='#21242d';dot(...eye,19*scale);
    const from=lit>.45?wick:arc;
    c.globalAlpha=.88;rule(from,axis,2,'#fff7e6');rule(axis,eye,2,'#ffd7a7');
    fill(...from,128*scale,['#fff',lit>.45?'#ffbb484a':'#8985ff59','#0000']);dot(...from,128*scale);
    c.globalAlpha=1;c.fillStyle='#fff9da';dot(...from,7*scale);
  }else{
    c.save();c.translate(...point('metal'));c.scale(scale,scale);c.rotate(-.46);
    const skin='#b77254';
    c.lineCap='round';
    c.fillStyle=skin;c.beginPath();c.ellipse(0,5,200,144,0,0,Math.PI*2);c.fill();
    c.scale(1/scale,1/scale);
    for(const [x,y,x2,y2,r] of [[70,12,640,45,199],[-97,-83,-340,-119,55],[-110,-27,-379,-39,59],[-106,29,-353,34,54],[-97,78,-289,98,45],[57,-64,-92,-222,68]]){
      rule([x*scale,y*scale],[x2*scale,y2*scale],r,skin);
    }
    c.scale(scale,scale);fill(-28,-43,219,['#e6ac7e','#b77254']);dot(0,0,135);
    c.fillStyle='#58331f';dot(3,6,42);
    fill(-22,-29,68,['white','#483629','#e8eaff','#625d59']);
    c.beginPath();const r=49*liquid;c.roundRect(-47,-40,94,80,r);c.fill();c.restore();
  }
}
