"""Read the full-rate frames from prohod.mjs. Pass the directory as argv[1].
Each of the eight columns corresponds to a 125 ms instant, rounded to the
nearest actual frame. Text does not cover the picture. No optical flow.
"""
from pathlib import Path
from tempfile import TemporaryDirectory
from subprocess import run
import sys
folder=Path(sys.argv[1]).resolve()
dest=Path(__file__).resolve().parent
face='/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
number='/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf'
w=452
ink='0x191615'
def caption(font,s,size,x,y,color='0xf0dfbf'):
    return f",drawtext=fontfile={font}:fontsize={size}:text='{s}':fontcolor={color}:x={x}:y={y}"

def sheet(key,title,details,first,lines,crop,h):
    out=dest/(key+'.jpg')
    with TemporaryDirectory() as tmp:
        for i in range(8*lines):
            frame=int((first+i/8)*30+.5)
            (Path(tmp)/f'{i:03d}.jpg').symlink_to(folder/f'{frame:05d}.jpg')
        cw,ch,x,y=crop
        filters=(f"crop={cw}:{ch}:{x}:{y},scale={w}:{h}:flags=lanczos,setsar=1,"
                 f"tile=8x{lines}:padding=6:margin=0:color={ink},"
                 f"pad=3856:ih+184:168:139:color={ink}")
        filters+=caption(face,title,47,50,29)
        filters+=caption(face,details,30,1450,44,'0xe1bf8c')
        for i in range(8):
            filters+=caption(number,f'+{125*i:03d} мс',26,168+i*(w+6),96,'0xd8af75')
        for row in range(lines):
            t=first+row
            filters+=caption(number,f"{int(t//60):02d}′{t%60:04.1f}″",24,22,145+row*(h+6))
        filters+=caption(face,'Торжок · реконструкция     /     8 кадров в секунду     /     время полного проезда',24,168,'h-34','0xcdba9b')
        run(['ffmpeg','-loglevel','error','-y','-filter_threads','2','-framerate','8','-i',tmp+'/%03d.jpg',
             '-vf',filters,'-frames:v','1','-q:v','2',str(out)],check=True)
    return out

parts=[
    sheet('shapka','01    Ямщик снимает шапку','Взгляд     /     пальцы на краю     /     наклон     /     к груди',36,3,(802,914,338,96),516),
    sheet('zov','02    Смотритель зовёт во двор','Перо в чернильницу     /     взгляд в сени     /     локоть     /     кисть вниз',89.5,4,(1188,820,12,104),312),
    sheet('stremya','03    Смена коня','Повод     /     стремя     /     толчок     /     правая нога над крупом     /     в седле',104,7,(1356,1036,242,44),346)
]
run(['ffmpeg','-v','error','-y',*[word for f in parts for word in ('-i',str(f))],
     '-filter_complex','vstack=inputs=3','-frames:v','1','-q:v','2',str(dest/'raskadrovka.jpg')],check=True)
