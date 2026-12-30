from pathlib import Path
from subprocess import Popen,PIPE,check_output
import numpy as np,sys,json
path=Path(sys.argv[1])
sec=84
if path.is_dir():
    ordered=sorted(path.glob('*.jpg'))
    assert [p.name for p in ordered]==['%05d.jpg'%i for i in range((30*sec))]
    src=['-framerate','30','-i',str(path/'%05d.jpg')]
else:
    check=json.loads(check_output(['ffprobe','-v','error','-show_streams','-of','json',str(path)]))
    v,a=check['streams']
    assert v['width']==1280 and v['height']==720 and v['avg_frame_rate']=='30/1'
    assert int(v['nb_frames'])==(30*sec) and abs(float(v['duration'])-sec)<.01
    assert a['channels']==2 and abs(float(a['duration'])-sec)<.04
    print('Video',v['width'],v['height'],v['avg_frame_rate'],v['duration'],v['nb_frames'],'Audio',a['codec_name'],a['sample_rate'],a['duration'])
    src=['-i',str(path)]
results=[]
p=Popen(['ffmpeg','-v','error','-threads','3']+src+['-an','-vf','scale=192:108:flags=area','-pix_fmt','gray','-f','rawvideo','-'],stdout=PIPE)
last=None
while out:=p.stdout.read(192*108):
    y=np.frombuffer(out,np.uint8).astype(float)
    results.append((y.mean(),y.std(),np.mean(abs(y-last)) if last is not None else 0))
    last=y
assert p.wait()==0 and len(results)==(30*sec)
y,contrast,diff=np.array(results).T
print(len(y),'mean luma',y.min(),y.max(),'darkest',y.argmin()/30,'brightest',y.argmax()/30,'min contrast',contrast.min(),'MAD p95',np.quantile(diff,.95),'max',diff.max())
print('Largest changes',[(int(i),round(i/30,3),round(diff[i],2)) for i in diff.argsort()[::-1][:14]])
for t in [1.4333,7.4333,11,16,24,31,35.55,41.9,46,52,62,68,72.467,75,77,81,83.5]:
    i=round(t*30)
    print(i,round(i/30,2),np.round(diff[i-2:i+3],2))
if path.is_dir():
    assert np.all(diff[44:223]==0)
    assert np.all(diff[1:43]>0) and np.all(diff[223:]>0)
assert y.min()>8 and y.max()<245 and contrast.min()>3, 'flat or blank frame'
print('Frames identical after downsampling',len(np.where(diff[1:]==0)[0]))
if path.is_file():
    from subprocess import run
    import re
    result=run(['ffmpeg','-hide_banner','-i',str(path),'-af','ebur128=peak=true','-f','null','-'],capture_output=True,check=True)
    tail=result.stderr.decode().split('Summary:')[-1]
    print(tail)
    assert abs(float(re.search(r'I:\s+([-\d.]+) LUFS',tail)[1])+16)<=.11
    assert float(re.search(r'Peak:\s+([-\d.]+)',tail)[1])<=-1
