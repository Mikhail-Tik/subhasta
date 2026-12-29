"""Compare source recordings to the decoded AAC, after both lossy encodes.
Input files are the CC0 previews in zapisi.json and montage.py marks.json.
"""
from pathlib import Path
import numpy as np
from scipy import signal
import sys,subprocess as sp,json

folder=Path(sys.argv[1])
sr=48000
def read(path):
    cmd=['ffmpeg','-v','error','-i',str(path),'-vn','-ar',str(sr),'-ac','1','-f','f32le','-']
    return np.frombuffer(sp.check_output(cmd),'<f4')

movie=read(sys.argv[2])
sources={}
marks=json.loads((folder/'marks.json').read_text())
def screen(t):
    if t<31:return t
    if t<64:return t+11
    if t<96:return t+31
    if t<108:return t-65
    if t<132:return t-33
    return t-48

print('| Движение | Запись | Момент в фильме, с | Кадр от нуля | Сдвиг звука от кадра, мс | Корреляция |')
print('|---|---|---:|---:|---:|---:|')
for name,at,n,start,hit,speed,length in sorted(marks,key=lambda row:screen(row[1])):
    time=screen(at)
    if n not in sources:sources[n]=read(folder/f'{n}.mp3')
    j=round(start*sr)
    clip=sources[n][j:j+round(length*sr)]
    if speed!=1:clip=signal.resample_poly(clip,100,round(speed*100))
    # Sample the same transient in a 200 ms search window. Use normalized
    # correlation so gain changes and louder unrelated layers do not win.
    offset=round(sr*(hit-start)/speed)
    a=max(0,offset-96)
    b=min(len(clip),offset+round(.105*sr))
    ref=clip[a:b].astype(float)
    origin=round(time*sr)-offset+a-round(.1*sr)
    window=movie[origin:origin+len(ref)+round(.2*sr)].astype(float)
    c=signal.correlate(window,ref,mode='valid')
    power=np.cumsum(np.r_[0,window**2])
    c/=np.sqrt((power[len(ref):]-power[:-len(ref)])*np.dot(ref,ref)+1e-19)
    # The nearest actual film frame, with no subframe interpolation.
    frame=int(30*time+.5)
    t=(origin+np.argmax(c)+offset-a)/sr
    print(f'| {name} | {n} | {time:.4f} | {frame} | {(t-frame/30)*1000:+.1f} | {c.max():.2f} |')
