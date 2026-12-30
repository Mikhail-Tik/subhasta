"""python3 montage.py /path/to/CC0 (Freesound HQ previews named ID.mp3)
Writes the route, two loop beds and the isolated action cues for sound.ts.
All audible material is recorded. No oscillators or generated noise.
"""
from pathlib import Path
import numpy as np
from scipy import signal
import subprocess as sp
import sys, math, json

G = Path(sys.argv[1])
rate = 48000
mix = np.zeros((rate*141,2),np.float32)
marks = []
takes = []
cache = {}

def sound(n):
    if n not in cache:
        file = G / f'{n}.mp3'
        raw = sp.check_output(['ffmpeg','-loglevel','error','-i',str(file),
            '-ar',str(rate),'-ac','2','-f','f32le','-'])
        cache[n] = np.frombuffer(raw,'<f4').reshape(-1,2)
    return cache[n]

def cue(at,n,start,length,level,pan=0,speed=1,fade=.024,low=55,high=15700,hit=None,label=''):
    # hit = onset on the source, at = intended time of contact in the shot.
    delay = (hit-start)/speed if hit else 0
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
    mix[max(0,i):i+len(s)] += s[max(0,-i):]
    takes.append([round(at,5),n,start,length,level,pan,speed,hit])
    if label:
        marks.append([label,at,n,start,hit,speed,length])

# Real air on the road, in the yard and through the door. Avoid engine noise
# and the clear voices between later hits on the smith's recording.
for args in [(0,6,23,-28),(21,44,28,-28),(47,33,9,-34),(64.2,18,15,-34),
             (75,42,21,-32),(96,29,12,-25),(108,8,24,-47)]:
    at,src,length,level=args
    cue(at,653946,src,length,level,.15,fade=min(2,length*.08),low=85,high=6500)
for at,src,length,level in [(49,14,19,-21),(108,37,24,-19)]:
    cue(at,81801,src,length,level,.46,fade=1.91)
for at,src,length,level in [(1.35,28.7,4.29,-17),(14.23,32.77,2.63,-23),(87.17,29,5,-23)]:
    cue(at,634976,src,length,level,.46,low=265,high=4600,fade=.24)
for at in [8.1,45.3,83.85,100.26]:
    cue(at,634976,88.24,4.17,-24,-.29,low=365,high=2300,fade=.52)
for at in [2.47,95.37]:
    cue(at,444799,4.23,1.325,-18,-.61 if at<4 else .75,hit=5.255,label='Ставня')
for at,src,vol in [(6.3,1.09,-18),(8.36,2.85,-22),(53.97,1.06,-14),(66.07,1.07,-13),(68.94,2.85,-20)]:
    cue(at,342873,src,1.31,vol,.22,.83,low=85,high=8400,hit=1.23 if src<2 else 3.17)

# Impact on the stance frame. In steps() u wraps to zero four times per cycle.
def hoof(at,k,vol):
    pan=(-.27,.19,.27,-.21)[k%4]
    speed=(.8,.97,.86,1.03,.78,.89,.93)[k%7]
    wet=8.08<at<81 and not 47<at<68
    timber=4.3<at<8.08 or 91.7<at<95.34
    src=(.335,.535,.74,1.1,1.605)[k%5]
    cue(at,173159,src-.024,.187,vol-3,pan,speed,.023,hit=src,label='Копыто' if k in (2,23,53,310,401,303) else '')
    if not timber:
        deep=(3.29,3.48,3.91,4.36)[k%4]
        cue(at,479691,deep-.038,.176,vol-2,pan,speed,.046,low=45,high=6400,hit=deep)
    if timber:
        src=(.045,.735,1.36,2.04,2.585)[k%5]
        cue(at,142000,src-.026,.286,vol-4,pan,speed+.19,.064,hit=src)
    if wet:
        src=(.01,1.03,2.125,3.095,4.245)[k%5]
        cue(at,548384,max(0,src-.022),.251,vol-10,pan,speed,.081,high=5400,hit=src)
for beat in range(1,412):
    at=beat/(4*1.071)
    if at<21.85 or 34.75<at<46 or 81<at<95.9:
        level=-10 if at<22 or at>81 else -14-min(12,(at-34.75)*1.35)
        hoof(at,beat,level)
for i,at in enumerate([76.48,76.96,78.85]):
    hoof(at,i+401,-10)
# Hammer on the wheel. The quiet loop during grief is mixed by the player.
period=2*math.pi/6.53
for j in range(12,130):
    time=j*period
    if time<31:at=time
    elif time<42:at=time+65
    elif time<57.635:at=time+3.365-11
    elif 95.635<time<114.635:at=time+3.365-31
    else:continue
    src=31.75 if j%3 else 31.195
    cue(at,254371,src-.026,.46,-24+3*math.sin(j*1.24),.66,.82+.02*(j%4),.126,high=7300,hit=src,label='Молоток' if j in (20,34) else '')
# Boots on mud, then boards. Shorter and firmer around the threshold.
for a,b,spacing,vol in [(16,21.74,.382,-19),(25.62,30,.44,-14),(40.4,55.5,.489,-13),
                        (55,59,.48,-23),(65,73.69,.489,-13),(77.03,79.77,.48,-22),(114,116,.63,-26)]:
    for i,t in enumerate(np.arange(a,b,spacing)):
        boards=47.52<t<70.9 or t>=114
        src=(.045,.735,1.36,2.04,2.585)[i%5] if boards else (.01,1.03,2.125,3.095,4.245)[i%5]
        cue(t,142000 if boards else 548384,max(0,src-.023),.34,vol,
            (-1)**i*.19,.9+.05*(i%4),.052,hit=src)
for at,src,vol in [(1.7,1,-19),(7.55,.64,-16),(16,5.8,-20),(20.36,.6,-15),(25.1,5.86,-15),
                   (30.37,1.13,-17),(35,.68,-17),(72.43,5.56,-18),(81.2,.57,-14),(85.17,6.16,-15),
                   (91.3,.76,-17),(96.23,6.12,-17),(101.37,.52,-19),(105.8,6.02,-17)]:
    cue(at,481830,src,1.2,vol,-.26,fade=.086)
for at,src,length,vol in [(3.29,.13,.86,-13),(22.3,4.78,1.271,-11),(41.3,7.15,1.91,-20),
                           (76.77,4.73,1.31,-13),(90.09,.07,.91,-16),(99.84,4.78,1.24,-15)]:
    cue(at,538697,src,length,vol,.28,fade=.075)
for at,src,vol in [(12.61,.01,-17),(26.57,.005,-10),(34.16,14.78,-14),
                    (71.04,.018,-16),(83.49,14.95,-15),(101.47,14.98,-13),(104.49,.01,-17)]:
    cue(at,531429,src,1.02,vol,-.37,fade=.074)
for at in (23.71,26.08,28.23,74.63,75.85,77.23,78.31,79.68):
    cue(at,584396,20.45+.36*(int(at)%3),.67,-17,.02,.74,fade=.116,high=11000)
cue(74.98,481830,.383,1.081,-11,.04,.96,hit=.53,label='Сапог в стремени')
cue(78.43,142000,1.318,.312,-14,0,.73,hit=1.36,label='Вес на седле')
for at in (25.78,28.57,42.35,53.6,56.3,63.43,64.12,75.68,77.11,78.7,122.14,123.56):
    cue(at,334219,0,1.32,-20,.28,.89,fade=.068)
# Loose paper, page, porcelain, tea, and the tongs closing on the wick.
cue(58.91,518477,8.48,.311,-18,.22,hit=8.575,label='Щипцы')
cue(59.53,391497,1.036,.399,-20,.17,hit=1.07,label='Подсвечник')
cue(59.64,518477,2.186,1.03,-14,-.25,fade=.08)
cue(61.37,119110,.07,.696,-16,-.27,fade=.069)
cue(61.78,119110,1.801,1.237,-13,.25,hit=2.31,label='Лист книги')
cue(60.99,788672,4.903,2.75,-12,-.46,1.12,.119,hit=5.175,label='Чай')
cue(63.96,391497,.039,.541,-16,-.5,hit=.09,label='Посуда')
cue(108.02,518477,8.559,.804,-15,.42,hit=8.575,label='Чернильница')
for at,src,length in [(109.49,7.88,3.35),(113.74,9.42,2.79),(116.99,11.1,3.94)]:
    cue(at,397282,src-.031,length,-13,.1,fade=.068,hit=src,label='Перо')
# Independently triggered by the two actual answers, even if the visitor
# waits. The room bed continues when the pen stops.
cue(132.12,334219,.01,1.349,-17,-.33,.96,fade=.062)
cue(133.03,334219,.089,1.19,-14,-.25,.94,fade=.043)
cue(134.03,584396,20.43,.596,-20,-.2,.7,fade=.06)
cue(136.14,334219,0,1.286,-17,.21,fade=.064)
cue(138.15,518477,8.51,.394,-15,.36,hit=8.575,label='Перо в чернильнице')
cue(138.64,142000,.696,.49,-19,.14,hit=.735)
cue(138.61,334219,.06,1.19,-17,.18,.96,fade=.054)
for a,b in [(0,96),(96,108),(108,132),(132,136),(136,141)]:
    size=1080
    mix[a*rate:a*rate+size]*=np.linspace(0,1,size)[:,None]
    mix[b*rate-size:b*rate]*=np.linspace(1,0,size)[:,None]
(G/'marks.json').write_text(json.dumps(marks,ensure_ascii=False))
(G/'takes.json').write_text(json.dumps(takes,ensure_ascii=False))
# Normalize via a single constant gain and a look-ahead limiter.
sp.run(['ffmpeg','-y','-v','error','-f','f32le','-ar','48000','-ac','2','-i','-',
    '-af','volume=11.5dB,alimiter=limit=0.79:attack=4:release=83:level=false:latency=true',
    '-b:a','160k',str(G/'tract.mp3')],input=mix.tobytes(),check=True)
