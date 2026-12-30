// Normal-time deterministic capture. Every advancing tick is drawn and saved.
// FRAMES is the scratch directory. An independent browser starts each take.
// FPS=1 is useful for scouting and checking counts, use --rite for the two 30 fps masters.
import {mkdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

export async function record(page,root) {
  const dir=process.env.FRAMES;
  if(!dir)throw Error('Set FRAMES to a scratch directory');
  mkdirSync(dir,{recursive:true});
  const rite=process.argv.includes('--rite');
  const fps=Number(process.env.FPS||(rite?30:10)), end=process.env.ENDING||'river';
  if(rite && (fps!==30 || (page.viewportSize()?.width??0)<1280))throw Error('The baptism needs 30 fps and 1280 pixels or more');
  const cdp=await page.context().newCDPSession(page);
  const tour=process.argv.includes('--bank-walk');
  if(tour && (!rite || end!=='bank'))throw Error('A shore walk needs --rite and ENDING=bank');
  const visit=tour?(await import('./kyiv-988-walkbank.mjs')).bankVisitor(page):null;
  const marks=new Map();
  let length=0;
  function action(name,sec){marks.set(length,name);length+=Math.round(sec*fps);}
  action('begin',2.5);action('camera',5.5);action('camera',5.5);action('talk',6);action('act',4.5);
  action('next',36.5);action('talk',5);action('act',4);
  action('birches',48.5);action('talk',6);action('act',4.5);
  action('next',52.5);action('talk',6);action('act',4.5);
  action('next',14);action('shoes',3);const touch=length;action('touch',rite?6:4);
  action(end,tour?74.1:rite?(end==='bank'?87.4:79):19);
  const roam=length;
  if(tour){action('wander',24);action('son',13.3);}
  // Traverse the unchanged path before the cut. Keep both sides of each
  // button press so a meeting is reached before its controls are used.
  const offset=rite?touch:process.argv.includes('--last-minute')?length-60*fps:0;
  if(offset<0)throw Error('Path is shorter than one minute');
  const start=await page.evaluate(()=>{
    // Keep the four audio layers and the Web Audio Foley in step with slow
    // offscreen rendering. Capture the game's actual buffer envelopes offline.
    // The room treats wait(true) during an automatic draw as a hidden
    // window and resets its previous time. Let only the capture clock call
    // draw in this tab. Otherwise the camera moves but the water stands still.
    const room=window.__chrono.standalone;
    if(room.held)throw Error('Use --last-minute to allow movement in the scene');
    const clock=window.take.scene.getObjectByName('Огонь у воды').material.uniforms.t;
    window.captureTick={draw:room.draw.bind(room),clock};
    room.draw=()=>{};
    room.wait(false);
    const tracks=[],events=[];
    const audio=window.Audio;
    window.Audio=class extends audio{
      constructor(url){super(url);if(url.match(/(hum|valley|riverbank|lapped)/))tracks.push(this);}
    };
    const proto=AudioBufferSourceNode.prototype,play=proto.start;
    proto.start=function(...args){
      if(!(this.context instanceof OfflineAudioContext) && this.buffer && !this.loop && this.shore){
        const buffer=this.buffer;
        events.push({frame:window.tick,buffer,shore:this.shore});
      }
      return play.apply(this,args);
    };
    window.sound={tracks,events,stop(){proto.start=play;}};window.tick=0;
    return performance.now();
  });
  const rows=[];
  let maxCalls=0,maxTris=0,previousTime,previousImage,maxClockError=0;
  for(let i=0;i<length;i++) {
    if(i<offset && !marks.has(i) && !marks.has(i+1))continue;
    if(visit && i>roam && i<roam+24*fps)await visit((i-roam)/fps);
    const row=await page.evaluate(async({i,now,cmd})=>{
      window.tick=i;
      if(cmd){
        const btn=document.querySelector('[data-journey="'+cmd+'"]');
        if(!btn)throw Error('Missing '+cmd+' at '+i);
        btn.click();
      }
      const {draw,clock}=window.captureTick,canvas=document.querySelector('.rm-host canvas');
      const old=canvas.dataset.frame;
      for(let count=0;count<4500;count++){
        draw(now,false);
        if(canvas.dataset.frame!==old)break;
        await new Promise(r=>setTimeout(r,24));
      }
      if(canvas.dataset.frame===old)throw Error('Missed frame '+i);
      const {mode,meeting,end}=document.querySelector('.river-view').dataset;
      return {mode,meeting,end,seconds:clock.value,triangles:+canvas.dataset.triangles,calls:+canvas.dataset.calls,volume:window.sound.tracks.map(a=>a.volume)};
    },{i:i-offset,now:start+i*1000/fps,cmd:marks.get(i)});
    if(i<offset)continue;
    if(previousTime!==undefined && fps>=10){
      const error=Math.abs(row.seconds-previousTime-1/fps);
      if(!(error<1e-6))throw Error('Scene clock drift at '+(i-offset)+': '+error);
      maxClockError=Math.max(maxClockError,error);
    }
    previousTime=row.seconds;
    const frame=await cdp.send('Page.captureScreenshot',{format:'jpeg',quality:94,fromSurface:true});
    if(rite && frame.data===previousImage)throw Error('Identical frames at '+(i-offset));
    previousImage=frame.data;
    writeFileSync(join(dir,String(i-offset).padStart(5,'0')+'.jpg'),Buffer.from(frame.data,'base64'));
    maxCalls=Math.max(maxCalls,row.calls);maxTris=Math.max(maxTris,row.triangles);
    if(i%(fps*5)===0||marks.has(i)||row.calls>200||row.triangles>3000000)
      console.log(new Date().toISOString().slice(11,23),i,i/fps,row.mode,row.meeting,row.end,row.calls,row.triangles);
    rows.push(row);
  }
  length-=offset;
  const actions=[...marks].filter(([frame])=>frame>=offset).map(([frame,name])=>[frame-offset,name]);
  if(actions[0][0]>0)actions.unshift([0,'continuation']);
  const report={length,fps,seconds:length/fps,maxCalls,maxTris,actions,rows};
  writeFileSync(join(dir,'frames.json'),JSON.stringify(report));
  if(rows.at(-1).end!==end)throw Error('Missed ending');
  if(fps>1){
    const audio=await page.evaluate(async({fps,length,volumes,offset})=>{
      // Disconnect the live tap before rendering the captured one-shots.
      // Replaying a buffer must never append it back to this same queue.
      window.sound.stop();
      const tracks=window.sound.tracks,events=window.sound.events.filter(e=>e.frame>=0);
      if(tracks.length!==4)throw Error('Missing layers');
      if(!events.length||events.length>length)throw Error('Check captured audio events: '+events.length);
      const ctx=new OfflineAudioContext(1,Math.round(24000*length/fps),24000);
      const bus=events[0].shore.master(ctx);
      for(const [index,track] of tracks.entries()){
        const data=await (await fetch(track.src)).arrayBuffer();
        const s=ctx.createBufferSource(),gain=ctx.createGain();
        s.buffer=await ctx.decodeAudioData(data);s.loop=true;
        for(let i=0;i<length;i++)gain.gain.linearRampToValueAtTime(volumes[i][index],i/fps);
        s.connect(gain).connect(bus);s.start(0,(offset/fps)%s.buffer.duration);
      }
      const cues=[];
      for(const {frame,buffer,shore} of events){
        const {key,level,at,time,offset,length}=shore;
        const source=ctx.createBufferSource(),gain=ctx.createGain();
        source.buffer=buffer;gain.gain.value=level;
        source.connect(gain).connect(bus);
        source.start(frame/fps,offset,length);
        // Measure the first sample over -40 dBFS at the action's level.
        // Exclude neither the time to draw the next frame nor the recorded attack.
        const track=buffer.getChannelData(0),hz=buffer.sampleRate;
        const from=Math.round(offset*hz),stop=from+Math.floor(length*hz);
        let n=from;
        while(n<stop && Math.abs(track[n]*level)<.01)n++;
        const frameMs=1000*(time-at),attackMs=(n-from)*1000/hz;
        const round=x=>Math.round(100*x)/100;
        // Neighbouring splashes are attenuated under water. If the
        // whole event stays below -40 dBFS it has no crossing time.
        cues.push({key,frame,at,frameMs:round(frameMs),attackMs:n<stop?round(attackMs):null,
          lagMs:n<stop?round(frameMs+attackMs):null});
      }
      const out=(await ctx.startRendering()).getChannelData(0);
      const samples=Int16Array.from(out,v=>Math.max(-32767,Math.min(32767,Math.round(v*32767))));
      window.mixBytes=new Uint8Array(samples.buffer);
      return {bytes:window.mixBytes.length,events:events.length,rate:ctx.sampleRate,cues};
    },{fps,length,offset,volumes:rows.map(r=>r.volume)});
    writeFileSync(join(root,end+'-cues.json'),JSON.stringify(audio.cues,null,2)+'\n');
    Reflect.deleteProperty(audio,'cues');
    const pcm=[];
    for(let start=0;start<audio.bytes;start+=245760){
      const part=await page.evaluate(start=>{
        const bytes=window.mixBytes.subarray(start,start+245760),pieces=[];
        for(let i=0;i<bytes.length;i+=24576)pieces.push(btoa(String.fromCharCode(...bytes.subarray(i,i+24576))));
        return pieces.join('');
      },start);
      pcm.push(Buffer.from(part,'base64'));
    }
    const wav=Buffer.concat(pcm);
    if(wav.length!==audio.bytes)throw Error('Incomplete audio capture');
    writeFileSync(join(dir,'track.pcm'),wav);
    const out=spawnSync('ffmpeg',['-loglevel','error','-y','-framerate',String(fps),'-i',join(dir,'%05d.jpg'),
      '-f','s16le','-ar','24000','-ac','1','-i',join(dir,'track.pcm'),'-threads','3','-c:v','libx264','-preset','medium',
      '-crf',offset?'16':'19','-maxrate',tour?'1780k':offset?'2470k':'2950k','-bufsize',tour?'3100k':offset?'3800k':'5900k','-pix_fmt','yuv420p','-movflags','+faststart',...(tour?['-af','loudnorm=I=-16:TP=-1.8:LRA=11','-ar','48000']:[]),'-c:a','aac','-b:a','128k',join(root,rite?end+'.mp4':'put.mp4')],{stdio:'inherit'});
    if(out.status!==0)throw Error('ffmpeg failed');
    // Preserve the start of every action and the peaks across its entire
    // interval. The raw per-frame table stays in FRAMES for close inspection.
    const intervals=report.actions.map(([i,action],index)=>{
      const stop=report.actions[index+1]?.[0]??length;
      const segment=rows.slice(i,stop);
      return {at:i/fps,action,meeting:rows[i].meeting,frames:stop-i,
        calls:Math.max(...segment.map(r=>r.calls)),triangles:Math.max(...segment.map(r=>r.triangles))};
    });
    const summary={fps,seconds:report.seconds,frames:length,maxClockError,maxCalls,maxTris,audio,
      peakCallsAt:rows.findIndex(r=>r.calls===maxCalls)/fps,peakTrisAt:rows.findIndex(r=>r.triangles===maxTris)/fps,intervals};
    writeFileSync(join(root,rite?end+'.json':'put.json'),JSON.stringify(summary,null,2)+'\n');
  }
  console.log({fps,length,maxCalls,maxTris});
  if(maxCalls>200||maxTris>3e6)throw Error('Journey budget exceeded');
}
