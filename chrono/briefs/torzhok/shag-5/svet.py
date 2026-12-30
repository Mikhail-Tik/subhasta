from pathlib import Path
from subprocess import Popen,PIPE,check_output
import numpy as np,sys,json
path=Path(sys.argv[1])
if path.is_dir():
    ordered=sorted(path.glob('*.jpg'))
    assert [p.name for p in ordered]==['%05d.jpg'%i for i in range(3810)]
    src=['-framerate','30','-i',str(path/'%05d.jpg')]
else:
    check=json.loads(check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))
    v,a=check['streams']
    assert v['width']==1920 and v['height']==1080 and v['avg_frame_rate']=='30/1'
    assert int(v['nb_frames'])==3810 and abs(float(v['duration'])-127)<.01
    assert a['channels']==2 and abs(float(a['duration'])-127)<.04
    print('Video',v['width'],v['height'],v['avg_frame_rate'],v['duration'],v['nb_frames'],'Audio',a['codec_name'],a['sample_rate'],a['duration'])
    src=['-i',str(path)]
results=[]
p=Popen(['ffmpeg','-v','error','-threads','3']+src+['-an','-vf','scale=192:108:flags=area','-pix_fmt','gray','-f','rawvideo','-'],stdout=PIPE)
last=None
while out:=p.stdout.read(192*108):
    y=np.frombuffer(out,np.uint8).astype(float)
    results.append((y.mean(),y.std(),np.mean(abs(y-last)) if last is not None else 0))
    last=y
assert p.wait()==0 and len(results)==3810
y,contrast,diff=np.array(results).T
print(len(y),'mean luma',y.min(),y.max(),'darkest',y.argmin()/30,'brightest',y.argmax()/30,'min contrast',contrast.min(),'MAD p95',np.quantile(diff,.95),'max',diff.max())
print('Largest changes',[(int(i),round(i/30,3),round(diff[i],2)) for i in diff.argsort()[::-1][:14]])
for i in (int(22*30),829,int(31*30),int(41*30),int(54.9*30),int(59.5*30),int(63.8*30),int(67*30),int(75*30),int(80*30),int(88*30),int(95*30),int(97*30),int(97.1*30),int(109*30),int(111.1*30),int(118*30)):
    print(i,round(i/30,2),np.round(diff[i-2:i+3],2))
assert y.min()>8 and y.max()<245 and contrast.min()>3, 'flat or blank frame'
print('Frames identical after downsampling',len(np.where(diff[1:]==0)[0]))
