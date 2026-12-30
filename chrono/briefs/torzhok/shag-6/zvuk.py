"""From chrono as python3 briefs/torzhok/shag-6/zvuk.py /path/to/output"""
from pathlib import Path
import sys,subprocess as sp
import numpy as np,re

G=Path(sys.argv[1])
sr=48000
m=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i','src/field3d/torzhok/tract.mp3','-ar',str(sr),'-f','f32le','-']),'<f4').reshape(-1,2)
def part(a,b):
    return m[round(a*sr):round(b*sr)].copy()

def edges(a,ms=21):
    b=round(sr*ms/1000)
    v=np.linspace(0,1,b)[:,None]
    a[:b]*=v
    a[-b:]*=v[::-1]
    return a

def ease(t,a,b):
    k=np.clip((t-a)/(b-a),0,1)
    return (3-2*k)*k*k

def save(name,a,target):
    f=G/(name+'.m4a')
    gain=3
    limit=.58
    for _ in range(9):
        sp.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(sr),'-ac','2','-i','-','-af',
                f'volume={gain}dB,alimiter=limit={limit}:attack=4:release=48:level=false:latency=true','-c:a','aac','-b:a','192k',str(f)],input=a.tobytes(),check=True)
        out=sp.run(['ffmpeg','-hide_banner','-i',str(f),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True).stderr.decode().split('Summary:')[-1]
        measured=float(re.search(r'I:\s+([-\d.]+) LUFS',out)[1])
        peak=float(re.search(r'Peak:\s+([-\d.]+)',out)[1])
        print(name,measured,peak,gain,limit,flush=True)
        if measured==target and peak<=-1.1:return
        if peak> -1.1:limit*=.89
        gain+=1.14*(target-measured)
    assert abs(target-measured)<=.11 and peak<=-1

a=part(96,107)
t=np.arange(len(a))/sr
a*=1-.799*(ease(t,5.06,5.59)-ease(t,8.3,9.08))[:,None]
a[5*sr:9*sr]+=part(132,136)
room=part(108,128)
room[13*sr:18*sr]+=part(136,141)
post=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i','src/field3d/torzhok/post.mp3','-ar',str(sr),'-f','f32le','-']),'<f4').reshape(-1,2)[:53*sr]
movie=np.concatenate([edges(p) for p in [part(0,31),a.copy(),part(31,64),room,post.copy()]])
save('vyezd',edges(post[8*sr:].copy(),120),-16)
save('prohod',edges(movie,126),-16)
