"""Картинки двух входов. Гонец: кадры сцены, приглушённые до общего тона. Галлий: линии по длинам волн и ходу лучей сцены (physics.ts, light.ts)."""
import numpy as np, math, sys
from PIL import Image
NIGHT=np.array([20,13,11])/255.
lum=lambda a:(a*[.2126,.7152,.0722]).sum(-1,keepdims=True)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def load(f): return np.asarray(Image.open(f).convert('RGB')).astype(float)/255
def save(a,n,q=88): Image.fromarray((np.clip(a,0,1)*255+.5).astype('uint8')).save(O+n+'.webp',quality=q,method=6)
def dawn(a,ex,sun,warm=(1.06,.97,.86),gamma=1.35):
    """темнее и теплее; само солнце остаётся источником света"""
    h,w=a.shape[:2]; y,x=np.mgrid[0:h,0:w]
    r=np.hypot((x-sun[0])/(w*.30),(y-sun[1])/(h*.62))[...,None]
    keep=np.exp(-r**2)
    b=np.power(a,gamma)*ex; l=lum(b); b=l+(b-l)*1.08; b=b*np.array(warm)
    out=b*(.66+.22*keep)
    glow=np.exp(-(r*1.5)**2)*.05*np.array([1.,.62,.30])
    return 1-(1-np.clip(out,0,1))*(1-glow)
# ---- дисперсия сцены: призма SF10, 60°
def n(nm):
    x=(nm/1000)**2
    return math.sqrt(1+1.62153902*x/(x-.0122241457)+.256287842*x/(x-.0595736775)+1.64447552*x/(x-147.468793))
ap=math.pi/3; inc=math.asin(n(530)*math.sin(ap/2))
def ang(nm):
    k=n(nm); return -(inc+math.asin(k*math.sin(ap-math.asin(math.sin(inc)/k)))-ap)
hx=lambda s:np.array([int(s[i:i+2],16) for i in(1,3,5)])/255.
LINES=[(403.2984,.62,'#7241ff'),(417.2042,1.,'#9750ff'),(468.01359,.6,'#1754ff'),(472.21569,.8,'#2387ff'),(481.05321,.95,'#1bbdff')]
def ocular(W,H,span,top,bot,cx=.5,zinc=.95,rim=None):
    """span: доля ширины от 403 до 481 нм; линии от top до bot по высоте"""
    y,x=np.mgrid[0:H,0:W].astype(float); mid=(ang(403.3)+ang(481.05))/2
    f=span*W/(math.tan(ang(481.05)-mid)-math.tan(ang(403.3)-mid)); s=W/1280*(span/.38)
    a=np.zeros((H,W,3)); yc=(top+bot)/2*H; hh=(bot-top)/2*H
    if rim: hh*=1.35
    v=1-sm(.80,1.0,np.abs(y-yc)/hh)
    g=lambda d,r:np.exp(-(d/r)**2)
    for nm,k,c in LINES:
        k=k*(zinc if nm>440 else 1.15); c=hx(c); d=np.abs(x-(cx*W+f*math.tan(ang(nm)-mid)))
        vv=v; soft=np.exp(-((y-yc)/(hh*.86))**2)
        a+=((g(d,1.9*s)*1.25+g(d,6*s)*.55+g(d,17*s)*.20)*vv*k)[...,None]*c
        a+=((g(d,60*s)*.13+g(d,150*s)*.075)*soft*k)[...,None]*c
        a+=((g(d,.95*s)*.85)*vv*k)[...,None]*np.array([.95,.93,1.])
    a=1-np.exp(-a*1.7)
    base=NIGHT
    if rim:
        R=rim*W; q=np.hypot(x-cx*W,y-yc)/R; t=np.arctan2(y-yc,x-cx*W)
        inside=1-sm(.985,1.0,q); a=a*inside[...,None]
        bron=np.array([.80,.54,.30]); li=.42+.40*np.cos(t+2.3)+.18*np.cos(3*t-.6)
        ring=np.exp(-((q-1.035)/.013)**2)*.55+np.exp(-((q-1.085)/.006)**2)*.5+np.exp(-((q-1.008)/.003)**2)*.8+np.exp(-((q-1.13)/.022)**2)*.28
        a+= (ring*np.clip(li,.08,1))[...,None]*bron*.95
        a+= (inside*sm(.6,1.,q)*.035)[...,None]*np.array([.7,.6,.8])
    rnd=np.random.default_rng(7).normal(0,.0045,(H,W,1))
    return base+a*(1-base)+rnd
if __name__=='__main__':
    # python3 tools/open-art.py <кадр сцены гонца 1920x1080> <папка>; кадр: codex/astra-g2, chrono/briefs/astra-g2/shag-7/sun-after.jpg
    O=sys.argv[2]+'/'; frame=load(sys.argv[1])
    save(dawn(frame[20:560,330:1530],.88,(575,130)),'gonets')
    save(ocular(1920,800,.185,.045,.835,rim=.158),'gallij')
    # другой вариант: дальше от колонны и линии без окуляра
    save(dawn(frame[0:640],.88,(905,150)),'gonets-svobodno')
    save(ocular(1920,800,.235,.05,.86),'gallij-svobodno')
