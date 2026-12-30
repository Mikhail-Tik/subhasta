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
# The two post tracks share nine seconds. marks.json already uses the
# full film's clock. Markers beyond 148 s belong to the alternative route.
offset_movie=103 if Path(sys.argv[2]).stem=='vyezd' else 0
print('| Движение | Запись | Момент в фильме, с | Кадр от нуля | Сдвиг звука от кадра, мс | Корреляция |')
print('|---|---|---:|---:|---:|---:|')
for name,at,n,start,hit,speed,length in sorted(marks,key=lambda row:row[1]):
    if at>148 or at<offset_movie or hit is None:continue
    time=at-offset_movie
    if n not in sources:sources[n]=read(folder/f'{n}.mp3')
    j=round(start*sr)
    clip=sources[n][j:j+round(length*sr)]
    if speed!=1:clip=signal.resample_poly(clip,100,round(speed*100))
    # Sample the same transient in a 200 ms search window. Use normalized
    # correlation so gain changes and louder unrelated layers do not win.
    offset=round(sr*(hit-start)/speed)
    a=max(0,offset-round(.024*sr))
    b=min(len(clip),offset+round(.19*sr))
    # Match the high part of the attack so the low rumble of the
    # rolling wheels cannot be mistaken for a hoof hitting the boards.
    filt=signal.butter(2,[380,7900],fs=sr,btype='bandpass',output='sos')
    ref=signal.sosfilt(filt,clip)[a:b]
    origin=round(time*sr)-offset+a-round(.1*sr)
    window=signal.sosfilt(filt,movie[origin:origin+len(ref)+round(.2*sr)])
    c=signal.correlate(window,ref,mode='valid')
    power=np.cumsum(np.r_[0,window**2])
    c/=np.sqrt((power[len(ref):]-power[:-len(ref)])*np.dot(ref,ref)+1e-19)
    # The nearest actual film frame, with no subframe interpolation.
    frame=int(30*time+.5)
    t=(origin+np.argmax(c)+offset-a)/sr
    print(f'| {name} | {n} | {time:.4f} | {frame} | {(t-frame/30)*1000:+.1f} | {c.max():.2f} |')
