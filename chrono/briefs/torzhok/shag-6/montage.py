"""python3 montage.py /path/to/CC0 (Freesound HQ previews named ID.mp3)
Writes post.mp3 and the contact log. V-10 strikes.mp3 goes by the numbered files.
All audible material is recorded. No oscillators or generated noise.
"""
from pathlib import Path
import numpy as np
from scipy import signal
import subprocess as sp
import sys, math, json

G = Path(sys.argv[1])
rate = 48000
mix = np.zeros((rate*113,2),np.float32)
marks = []
takes = []
cache = {}

def sound(n):
    if n not in cache:
        file = G / f'{n}.mp3'
        import hashlib
        assets=json.loads(Path(__file__).with_name('zapisi.json').read_text())
        assert hashlib.sha256(file.read_bytes()).hexdigest()==assets[str(n)]['sha256']
        raw = sp.check_output(['ffmpeg','-loglevel','error','-i',str(file),
            '-ar',str(rate),'-ac','2','-f','f32le','-'])
        cache[n] = np.frombuffer(raw,'<f4').reshape(-1,2)
    return cache[n]

def cue(at,n,start,length,level,pan=0,speed=1,fade=.024,low=55,high=15700,hit=None,label=''):
    # hit = onset on the source, at = intended time of contact in the shot.
    delay = (hit-start)/speed if hit else 0
    at-=64
    i = round(rate*(at-delay))
    j = round(rate*start)
    s = sound(n)[j:j+round(rate*length)]
    assert len(s)>=round(rate*length)-1,(at,n,length,len(s)/rate)
    if speed!=1:
        s = signal.resample_poly(s,100,round(100*speed),axis=0)
    sos = signal.butter(2,[low,high],fs=rate,btype='bandpass',output='sos')
    s = signal.sosfilt(sos,s,axis=0).astype('f')
    s *= 10**(level/20)/max(.00001,np.max(abs(s)))
    s *= [math.sqrt(1-pan),math.sqrt(1+pan)]
    size=min(round(rate*fade),len(s)//2)
    rise=min(size,round(rate*delay*.84)) if hit else size
    if rise:s[:rise]*=np.linspace(0,1,rise)[:,None]
    s[-size:]*=np.linspace(1,0,size)[:,None]
    end=min(i+len(s),len(mix))
    mix[max(0,i):end] += s[max(0,-i):end-i]
    takes.append([round(at,5),n,start,length,level,pan,speed,hit])
    if label:
        marks.append([label,round(at+95,4),n,start,hit,speed,length])

# Two equal 53 s runs. The spare section at 106 s is for a pause on the road.
# The inbound recording and all reply cues remain on the original tape.
for offset in (0,53):
    for t,src,duration,gain in [(64,18,14,-29),(76,37,22,-25),(96,5,21,-25)]:
        cue(t+offset,653946,src,duration,gain,.18,fade=1.52,high=7200)
    cue(64+offset,81801,14,5.4,-23,.41,fade=.81)
    cue(64.2+offset,334219,.021,1.34,-18,.27,.89,fade=.052)
    cue(68.16+offset,'strikes',37.1565,.346,-15,.195,hit=37.184,label='Щеколда')
    cue(68.21+offset,342873,1.07,1.53,-14,.2,.82,hit=1.23,label='Дверь')
    cue(67.58+offset,584396,20.83,.68,-17,-.416,high=5900)
    cue(70.05+offset,334219,.06,1.12,-21,-.21)
    for i,t in enumerate([66.37,67.36,68.84,69.69,70.43,71.08,71.72,72.18,72.68,73.15,73.697]):
        src=[.045,.735,1.36,2.04,2.585][i%5]
        cue(t+offset,142000,src-.026,.277,-14,(-1)**i*.2,.83+.06*(i%5),hit=src,label='Крыльцо' if i==8 else '')
    cue(71.21+offset,634976,88.24,4.17,-24,-.29,low=365,high=2300,fade=.52)
    for i,t in enumerate(np.arange(72.74,85,.962)):
        src=31.75 if i%3 else 31.195
        cue(t+offset,254371,src-.026,.46,-22-abs(t-74)*1.1,-.62,.82+.02*(i%4),.116,high=7400,hit=src)
    cue(73.36+offset,531429,.012,1.11,-17,-.37,fade=.073)

# The cart. Auxiliary noises (cloth, buckle, seat) are sliced on contact.
for i,(start,length) in enumerate([(18.4938,.4142),(19.008,.2358),(19.3438,.2983),(19.7421,.1953),(20.0374,.322),(20.4595,.3082)]):
    cue(74.16+.51*i,'strikes',start,length,-14+i*.3,(-1)**i*.18,.89+.04*(i%4),hit=start+.02)
for t,src,level,label in [(73.89,5.87,-16,'Чересседельник'),(74.59,.468,-13,'Пряжка'),
                         (78.74,.76,-18,'Сумка'),(82.56,5.67,-15,'Вожжи'),(86.95,.59,-13,'Натяг')]:
    cue(t,481830,src,1.182,level,-.19,.97,hit=src+.049,label=label)
for at in [77.48,78.22,79.15,80.22,81.71,83.88,87.71]:
    cue(at,334219,.09,1.014,-20,.18,.96,fade=.075)
for at,src,name in [(78.87,.735,'Подножка'),(79.388,1.36,'Сапог гонца'),(80.134,2.04,'Облучок'),
                    (81.138,2.585,'Настил'),(82.39,1.36,'Седок'),(87.96,.735,'Рывок')]:
    cue(at,142000,src-.029,.336,-14,.036,.78,hit=src,label=name)
    cue(at,584396,20.46,.712,-18,.09,.8,fade=.075)
cue(79.68,538697,4.756,1.33,-11,.35,fade=.073)
cue(83.54,531429,14.85,1.162,-16,-.427,fade=.09)
# bruno.auzet recorded both the rolling wooden cart and the horse.
cue(87.847,538438,3.21,28.983,-10,-.031,1,.163,high=11200,label='Ход кибитки')
cue(88.07,163454,12.887,22.26,-21,.31,.773,.186,low=360,high=7100,label='Дуга')
cue(108.29,163454,37.26,6.721,-24,-.14,.797,.192,low=360,high=6400)
cue(96.438,634976,28.73,4.2,-24,.43,low=280,high=4650,fade=.23)
cue(98.11,444799,4.23,1.291,-17,.51,hit=5.255,label='Ставня')
cue(112.167,531429,.007,1.128,-15,.21,fade=.071)

# Reuse the actual spline samples exported by the scene (30 fps).
samples=json.loads(Path(__file__).with_name('hod.json').read_text())
boards=[16.0201,16.3238,16.6182,16.9275,17.233,17.5667,17.8599,18.16]
def hoof(at,k,pan,vol,wood,wet):
    speed=(.82,.97,.85,1.033,.78,.89,.931)[k%7]
    if wood:
        src=boards[k%8]
        cue(at,'strikes',src,.19,vol,pan,speed,.023,hit=src+.023,label='Копыто на мосту')
    else:
        src=(.335,.535,.74,1.1,1.605)[k%5]
        cue(at,173159,src-.023,.181,vol-2,pan,speed,.028,hit=src)
        src=(3.29,3.48,3.91,4.36)[k%4]
        cue(at,479691,src-.038,.176,vol-3,pan,speed,.041,low=47,high=6711,hit=src)
        if wet:
            src=(.01,1.03,2.125,3.095,4.245)[k%5]
            cue(at,548384,max(0,src-.022),.25,vol-8,pan,speed,.08,high=5400,hit=src)
for k,(ts,shaft,z) in enumerate(samples):
    hoof(ts,k,.18 if shaft else -.335,-13 if shaft else -15,18.42<z<25.59,z<18.42)
for k in range(29):
    t=95.314+k*.112
    src=(.735,1.36,2.04,2.585)[k%4]
    cue(t,142000,src-.023,.23,-18+1.49*math.sin(k*1.35),(-1)**k*.34,.68+.06*(k%4),hit=src)

# The second path keeps the mounted approach to the gate, without bells.
ride=sound('tract')
mix[63*rate:88*rate]=ride[71*rate:96*rate]/10**(11.5/20)
for beat in range(412,489):
    at=beat/(4*1.071)
    hoof(at+56,beat,.27*(-1)**beat,-11,False,False)
for t,src in [(152.31,6.12),(157.13,.54),(161.42,6.02),(166.48,1.01)]:
    cue(t,481830,src,1.2,-16,-.26,fade=.086)
cue(163.01,531429,14.73,1.147,-18,.42)
cue(170,653946,43,7,-23,.18,fade=.161)
for a,b in [(0,53),(53,106),(106,113)]:
    size=1350
    mix[a*rate:a*rate+size]*=np.linspace(0,1,size)[:,None]
    mix[b*rate-size:b*rate]*=np.linspace(1,0,size)[:,None]
(G/'marks.json').write_text(json.dumps(marks,ensure_ascii=False))
(G/'takes.json').write_text(json.dumps(takes,ensure_ascii=False))
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-',
    '-af','volume=11.5dB,alimiter=limit=0.72:attack=4:release=83:level=false:latency=true',
    '-b:a','160k',str(G/'post.mp3')],input=mix.tobytes(),check=True)
