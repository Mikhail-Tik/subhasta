"""Run from chrono. Pass the directory containing the original CC0 HQ previews.
Times are on the live scene clock (3 seconds ahead of the road spline).
"""
from pathlib import Path
from hashlib import sha256
import json, sys, subprocess as sp
import numpy as np
from scipy import signal

root=Path(sys.argv[1])
sources=json.loads((Path(__file__).resolve().parents[1]/'shag-6/zapisi.json').read_text())
rate=48000
mix=np.zeros((14*rate,2),np.float32)
cache={}

def lay(number,seconds,length,when,db,pan,lo,hi,fade,hit=0):
    if number not in cache:
        src=root/f'{number}.mp3'
        rec=sources[str(number)]
        assert rec['license']=='CC0-1.0' and sha256(src.read_bytes()).hexdigest()==rec['sha256']
        cache[number]=np.frombuffer(sp.check_output(['ffmpeg','-v','error','-i',str(src),
            '-ac','1','-ar',str(rate),'-f','f32le','-']),'<f4')
    first=round(rate*seconds)
    sample=cache[number][first:first+round(rate*length)]
    band=signal.butter(3,[lo,hi],btype='bandpass',fs=rate,output='sos')
    dry=signal.sosfilt(band,sample)
    dry*=10**(db/20)/max(abs(dry))
    fade=round(fade*rate)
    attack=min(fade,round(hit*rate*.79)) if hit else fade
    dry[:attack]*=np.linspace(0,1,attack)
    dry[-fade:]*=np.linspace(1,0,fade)
    off=round((when-103-hit)*rate)
    mix[off:off+len(dry)]+=dry[:,None]*np.sqrt([1-pan,1+pan])

# First full step of the right foot at phase pi/2, then left / right.
# Use the same monotone Hermite interpolant as track() between those keys.
for i in range(9):
    a,b=102.76,107.36
    for j in range(25):
        t=(a+b)*.5
        u=(t-102.76)/4.6
        v=(35.75-7.5)/4.6
        h,k=7.5/2.27,(42.15-35.75)/2.6
        phase=7.5+28.25*u*u*(3-2*u)+4.6*u*(1-u)*((1-u)*2*h*v/(h+v)-u*2*v*k/(v+k))
        if phase>(2.5+i)*np.pi:b=t
        else:a=t
    onset=[1.03,2.125,3.095,4.245][i%4]
    lay(548384,onset-.023,.248,t+3,-18+min(3,i*.49),.57,95,7100,.061,.023)
# Distant dog and a second set of wheels drawing level on the right.
lay(634976,40.87,4.46,107.52,-19,.54,385,3540,.33)
lay(538438,10.31,7.49,109.47,-13,.74,64,8350,2.2)
lay(584396,20.46,.712,113.93,-20,.66,99,6600,.075)
sp.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','2','-i','-',
    '-b:a','192k','src/field3d/torzhok/vstrecha.mp3'],input=mix.tobytes(),check=True)
