import { angle, clamp, contrast, lines, type Sample, wavelength } from './physics';
import { paint, random } from './bench';

import { aperture, ink as color, lessonField, shadeAt, type OpticalState } from './light';

const tau = 2*Math.PI;
/** The field in the eyepiece. For a fixed angle of the tube all marks and lines
 * use the same tangent projection. A tap on the glass inverts that projection. */
export function ocular(canvas:HTMLCanvasElement) {
  const c=canvas.getContext('2d',{alpha:false})!;
  let w=0,h=0,scale=0,cy=0,f=0;
  let rim:HTMLCanvasElement;
  const r=random(191);
  const dust=Array.from({length:370},()=>[r()-.5,r()-.5,r(),r()]);
  function resize(width:number,height:number) {
    w=canvas.width=width;h=canvas.height=height;
    scale=Math.min(w/1280,h/720);
    cy=h*(w<h?.439:.505);
    f=Math.min(w*.845,h*1.55)/.142;
    // A new stationary rim is needed only when the frame changes size.
    const tex=paint(w,h,g=>{
      const rand=random(813);
      g.fillStyle='#060506';g.fillRect(0,0,w,h);
      const R=Math.min(w*.476,h*.88);
      g.translate(w/2,cy);
      const ring=(radius:number,line:number,ink:string|CanvasGradient) => {
        g.beginPath();g.arc(0,0,radius*R,0,tau);g.strokeStyle=ink;g.lineWidth=line*scale;g.stroke();
      };
      const bronze=g.createConicGradient(-.41,0,0);
      ['#140e0c','#9c7550','#34221b','#0a0707','#2c1e16','#967146','#362119','#140e0b','#684426','#e9bd7b','#402719','#140e0c']
        .forEach((color,i,list)=>bronze.addColorStop(i/(list.length-1),color));
      ring(1.04,69,bronze);
      for(let i=0;i<140;i++)ring(1.001+i*.00068,rand()*1.6,'rgba(1,1,1,'+rand()*.61+')');
      for(let i=0;i<820;i++){
        g.fillStyle=i%5?'#080706a0':'#0c0909e0';
        g.fillRect(R*1.037,-1.35*scale,(i%5?13:24)*scale,2.7*scale);g.rotate(tau/820);
      }
      for(const n of [.955,.964,.994,1.007,1.029,1.083,1.104]){
        ring(n,6,'#030204');ring(n+.004,1.25,bronze);
      }
      const glass=g.createRadialGradient(0,0,0,0,0,.995*R);
      for(const [s,k] of [[0,'#04050a'],[.64,'#05060b'],[.89,'#0b0d15'],[.97,'#13141a'],[.985,'#323543'],[1,'#06060a']] as const)glass.addColorStop(s,k);
      g.fillStyle=glass;g.beginPath();g.arc(0,0,.99*R,0,tau);g.fill();
      const image=g.getImageData(0,0,w,h);
      for(let i=0;i<image.data.length;i+=4){
        const n=(rand()-.5)*7;
        for(let j=0;j<3;j++) image.data[i+j]+=n;
      }
      g.putImageData(image,0,0);
    });
    rim=tex.image;tex.dispose();
  }
  function aim(centre:number,offset:number) {
    return clamp(wavelength(angle(centre)+Math.atan(offset/f)),400,650);
  }
  function draw(t:number,centre:number,slit:number,dark:number,sample:Sample,second:number,mode:OpticalState) {
    c.drawImage(rim,0,0);c.save();c.translate(w*.5,cy);
    const R=Math.min(w*.476,h*.88);
    const H=Math.min(h*.241,w*.205);
    const rad=angle(centre), x=(nm:number)=>f*Math.tan(angle(nm)-rad);
    c.beginPath();c.arc(0,0,R*.981,0,tau);c.clip();
    if(mode.lesson!=='search'){
      lessonField(c,w,h,slit,mode);c.restore();return;
    }
    const pulse=.965+.024*Math.sin(t*28)+.011*Math.sin(t*21);
    c.globalCompositeOperation='lighter';
    function band(pos:number,radius:number,ink:string,opacity:number,blur=1) {
      const grad=c.createLinearGradient(pos-radius,0,pos+radius,0);
      grad.addColorStop(0,ink+'00');grad.addColorStop(.5,ink);grad.addColorStop(1,ink+'00');
      c.fillStyle=grad;c.globalAlpha=clamp(opacity);
      c.fillRect(pos-radius,-H*blur,2*radius,2*H*blur);
    }
    const drawLine=(nm:number,intensity:number) => {
      const pos=x(nm);
      if(Math.abs(pos)>R*1.1)return;
      if(sample==='ore' && mode.stencil>0 && pos<(2*mode.stencil-1)*R &&
          shadeAt(nm,centre,f,(aperture(slit)*2+13)*scale))return;
      const ink=color(nm);
      const power=intensity*pulse;
      const width=aperture(slit)*scale;
      band(pos,73*scale+2*width,ink,.115*power,1.22);
      band(pos,22*scale+width,ink,.26*power,1.06);
      band(pos,6*scale+width,ink,.76*power,1.025);
      band(pos,width*1.52,ink,power);
      band(pos,width*.58,'#f3f0ff',power*.9);
      band(pos+1.7*width,.63*scale,ink,power*.28);
      const g=c.createRadialGradient(pos,0,0,pos,0,185*scale);
      g.addColorStop(0,ink+'40');g.addColorStop(1,ink+'00');
      c.globalAlpha=power;c.fillStyle=g;c.fillRect(pos-190*scale,-H,380*scale,H*2);
    };
    const known=sample==='ore'?'zinc':sample;
    for(const [nm,k] of lines[known])drawLine(nm,k);
    if(sample==='ore'){
      const focus=contrast(centre,slit,dark);
      drawLine(lines.gallium[0][0],.098+.93*focus+.24*second);
      drawLine(lines.gallium[1][0],lines.gallium[1][1]*second*(.5+.76*focus));
    }
    // The stronger background of a wide slit washes out the faint line.
    band(x(415),w*.37,'#453974',.56*slit*slit,1.12);
    for(const [u,v,size,k] of dust){
      c.globalAlpha=k*.24;c.fillStyle='#e9dcc1';
      c.fillRect(u*w,v*h,(.3+size*1.6)*scale,(.4+size)*scale);
    }
    c.globalAlpha=1;c.globalCompositeOperation='source-over';
    const mask=c.createLinearGradient(0,-1.42*H,0,1.42*H);
    for(const [p,col] of [[0,'#05060900'],[.069,'#050609'],[.113,'#050609fc'],[.175,'#05060911'],[.4,'#05060900'],[.68,'#05060900'],[.825,'#0506090e'],[.89,'#050609fc'],[.94,'#050609'],[1,'#05060900']] as const)mask.addColorStop(p,col);
    c.fillStyle=mask;c.fillRect(-R,-1.42*H,2*R,2.84*H);
    if(mode.stencil>0&&sample==='ore'){
      // Sweep a mask over the observed lines. The template is the reference
      // spectrum through the same prism, so it also moves with the tube.
      c.save();c.beginPath();c.rect(-R,-H*1.06,2*R*mode.stencil,H*2.12);c.clip();
      for(const [nm] of lines.zinc){
        const at=x(nm),half=scale*(aperture(slit)*2+5);
        c.fillStyle='#0d0e15';c.fillRect(at-half,-H*1.04,2*half,H*2.08);
        c.fillStyle='#bfa779';c.fillRect(at-scale,-H,scale*2,H*.09);
      }
      c.restore();
      if(mode.stencil<1){c.fillStyle='#efc580';c.fillRect((2*mode.stencil-1)*R,-H,2*scale,H*2);}
    }
    // Scale and the vertical measuring thread with its two sight marks
    const y=-H*1.13, size=Math.max(14,20*scale);
    c.fillStyle='#eadaba';c.textAlign='center';c.font=size+'px "JetBrains Mono", monospace';
    let last=-Infinity;
    for(let nm=385;nm<=700;nm++){
      const pos=x(nm), spacing=x(nm+1)-pos;
      if(Math.abs(pos)>R*.948||spacing<2.7&&nm%5)continue;
      // Keep all three digits clear of the curved edge of the glass.
      const label=nm%10===0&&pos-last>size*2.9&&Math.hypot(Math.abs(pos)+size,-y+size+8*scale)<R*.98;
      c.globalAlpha=label?.85:.51;
      c.fillRect(pos,y,Math.max(1,scale*(label?1.5:.72)),(label?17:nm%5?5:10)*scale);
      if(label){ c.fillText(String(nm),pos,y-8*scale);last=pos; }
    }
    c.globalAlpha=.79;c.fillStyle='#fff1ca';
    for(const sign of [-1,1]){
      c.beginPath();c.moveTo(0,sign*H*.89);c.lineTo(-5*scale,sign*H*1.01);c.lineTo(5*scale,sign*H*1.01);c.fill();
      c.fillRect(0,sign*H*.77,Math.max(1,scale*.8),-sign*H*.53);
    }
    c.globalAlpha=.94;
    c.font=Math.max(17,23*scale)+'px "JetBrains Mono", monospace';
    c.fillText(centre.toFixed(1).replace('.',',')+' нм',0,H*1.21+10*scale);
    c.restore();
  }
  return {resize,draw,aim};
}
