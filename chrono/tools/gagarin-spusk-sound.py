"""E-8. Cut only the named real V-10 recordings. Rebuild from chrono/."""
import json
from pathlib import Path
from subprocess import check_output, run
import numpy as np
from scipy.signal import resample, butter, sosfilt

ROOT=Path('../docs/audio/foley/spusk')
SRC='ab018224:docs/audio/foley/'
RATE=48000
mix=np.zeros((118*RATE,2),np.float32)
def read(file):
    return check_output(['git','show',SRC+file])
def audio(raw):
    return np.frombuffer(check_output(['ffmpeg','-loglevel','error','-i','pipe:','-ar','48000','-ac','1','-f','f32le','-'],input=raw),dtype='<f4')
tapes={}
for folder in ['', 'cabin/', 'field/']:
    for kind,cues in json.loads(read(folder+'foley.json')).items():
        pcm=audio(read(folder+kind+'.mp3'))
        for name,take in cues.items():
            pts=take['at']
            tapes[name]=(pcm,pts if kind=='strikes' else [pts])

def cut(name,index=0,pitch=1,lp=None):
    data,cues=tapes[name]
    pos,seconds=cues[index%len(cues)]
    x=data[round(pos*RATE):round((pos+seconds)*RATE)]
    if pitch!=1:
        x=resample(x,round(len(x)/pitch))
    if lp:
        x=sosfilt(butter(2,lp,fs=RATE,output='sos'),x)
    return x/max(.0001,np.sqrt(np.mean(x*x)))

def put(start,x,rms,pan=0):
    a=round((start+12)*RATE)
    b=min(len(mix),a+len(x))
    if a>=b:return
    z=x[:b-a]*rms
    mix[a:b,0]+=z*(1-pan)**.5
    mix[a:b,1]+=z*(1+pan)**.5

def bed(name,rms,curve,pitch=1,pan=0,lp=None):
    take=cut(name,pitch=pitch,lp=lp)
    n=min(RATE//3,len(take)//6)
    step=len(take)-n
    x=take[:step].copy()
    fade=np.linspace(0,np.pi/2,n)
    x[:n]=x[:n]*np.sin(fade)+take[step:]*np.cos(fade)
    t,env=zip(*curve)
    samples=np.arange(round((t[-1]-t[0])*RATE))
    put(t[0],x[samples%step],rms*np.interp(samples/RATE+t[0],t,env),pan)

def cue(name,at,rms=.11,index=0,pitch=1,pan=0,lp=None):
    put(at,cut(name,index,pitch,lp),rms,pan)

bed('fan',.045,[(-12,0),(-11.6,1),(0,.8),(2,.44),(13,1),(37,.6),(54,0)],pan=-.18)
bed('watch',.028,[(-12,0),(-10,1),(0,1),(1,.35),(11,.5),(13,1),(27,.65),(33,0)],pan=.16)
bed('helmet',.046,[(-12,0),(-11.6,1),(0,1),(11,.75),(18,1.12),(38,1),(49,1.7),(54,0)],1.03)
bed('roar-cabin',.13,[(.65,0),(.78,1),(2,.82),(11.5,.86),(12,0)],.73,lp=1260)
bed('draught',.115,[(29,0),(34,.32),(38,.83),(42,1.36),(46,.83),(53,.16),(54,0)],.78,lp=1950)
bed('coals',.059,[(31,0),(37,.67),(42,1),(46,.2),(49,0)],.87,.27)
bed('wheat',.16,[(54,0),(54.08,1),(55,.81),(56,.32),(59,.52),(61.9,.76),(62.29,0)],1.25,lp=2700)
bed('wheat',.068,[(63.3,0),(65,.78),(70,.95),(77,.6),(86,1),(93,.87),(95,.35),(101,.59),(105,.51),(106,0)],1,-.16)
bed('wheat',.026,[(65,0),(76,1),(85,.45),(94,.66),(105,.9),(106,0)],.77,.46)
bed('helmet',.045,[(64,0),(67,.83),(70,1.55),(74,1.36),(76,.49),(79,.66),(96,.47),(101,0)],1.19)
for i,t in enumerate([-.05,11.99,15,19.5,22,25,27.98,34,51,54,55,55.5,62,67.96,74.55,94.5,97.45,99.2]):
    cue('click',t,.062 if i%3 else .082,i,1.04-.08*(i%4),.16)
for i,t in enumerate([.7,12,28,54,55,62]):
    cue('ball-hit',t,[.17,.21,.23,.23,.19,.14][i],i,.68+.04*(i%3),-.13,1720)
for i,t in enumerate([-9,-5,3,8.5,12.1,16,23,27.9,33,40,44,48,53,55.4,58,62,67.8,72,74,76,82,89,93.7,96,98,99.58,102]):
    cue('suit-move' if i%2 else 'suit',t,.054,i,.89+.045*(i%6),.17 if i%2 else -.21)
for i,t in enumerate([55.52,61.92,68,74.8,75.7,88.2,94,95.03,96.35,99.52]):
    cue('rustle',t,.084 if i!=1 else .159,i,.91,-.26 if i<2 else .3)
for i,t in enumerate([94,102.23,103.37,104.49,105.61]):
    cue('step',t,.103,i,.81,.23*(-1)**i)
for i,t in enumerate([47,50.3,72,76.6,92.3,100]):
    cue('breath-out',t,.061,i,1.05)
mix*=np.minimum(1,np.arange(len(mix))[::-1,None]/12000)
# Two-pass loudness and headroom. Measured again after the MP4 transcode.
cmd=['ffmpeg','-hide_banner','-y','-f','f32le','-ar','48000','-ac','2','-i','-','-af']
norm='loudnorm=I=-16:TP=-2.3:LRA=13'
measure=run(cmd+[norm+':print_format=json','-f','null','-'],input=mix.tobytes(),capture_output=True,check=True).stderr.decode()
m=json.loads(measure[measure.rfind('{'):measure.rfind('}')+1])
for field in ('i','tp','lra','thresh'):
    norm+=':measured_'+('thresh' if field=='thresh' else field.upper())+'='+m['input_'+field]
norm+=':offset='+m['target_offset']+':linear=true'
run(cmd+[norm,'-ar','48000','-b:a','192k',str(ROOT/'spusk.mp3')],input=mix.tobytes(),check=True)
