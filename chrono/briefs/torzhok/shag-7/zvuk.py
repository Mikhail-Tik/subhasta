"""From chrono as python3 briefs/torzhok/shag-7/zvuk.py /path/to/output"""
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


def track(name,sec):
    raw=sp.check_output(['ffmpeg','-v','error','-i','src/field3d/torzhok/'+name+'.mp3',
                         '-ar',str(sr),'-f','f32le','-'])
    return np.frombuffer(raw,'<f4').reshape(-1,2)[:sec*sr].copy()

room=part(108,128)
room[13*sr:18*sr]+=part(136,141)
post=track('post',53)
post[39*sr:]+=track('vstrecha',14)
# In the recorded interaction the pause is opened AFTER frame 2142.
freeze=(2142+1)/30-11
movie=np.concatenate([edges(part(59,freeze)),np.zeros((6*sr,2),'f4'),
    edges(part(freeze,64)), edges(room),edges(post)])
assert len(movie)==84*sr
save('ulica',edges(movie,100),-16)
