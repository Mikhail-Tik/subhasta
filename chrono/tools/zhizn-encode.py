"""Encode independent 30 fps captures with the uncut mono soundtrack.

python tools/zhizn-encode.py FRAMES_DIRECTORY [start|vitok]
"""
from pathlib import Path
import subprocess
import sys

folder = Path(sys.argv[1])
out = Path(__file__).resolve().parents[1]/"briefs/gagarin-zhizn/shag-5"
out.mkdir(exist_ok=True)
fps = 30
chapters = {"start": (120, 270), "vitok": (270, 480)}
audio = folder/"cabin.f32le"
assert audio.stat().st_size == 48000*480*4
for name in sys.argv[2:] or chapters:
    start, stop = chapters[name]
    for i in range(fps*start, fps*stop):
        frame = folder/f"{i:05d}.jpg"
        assert frame.stat().st_size > 6000, frame
        with frame.open("rb") as f:
            f.seek(-2, 2)
            assert f.read(2) == bytes.fromhex("ffd9"), frame
    seconds = str(stop-start)
    video = out/(name+".mp4")
    subprocess.run(["ffmpeg", "-n", "-nostdin", "-v", "error", "-xerror",
                    "-threads", "2", "-framerate", str(fps), "-start_number",
                    str(start*fps), "-t", seconds, "-i", folder/"%05d.jpg",
                    "-f", "f32le", "-ar", "48000", "-ac", "1", "-ss", str(start),
                    "-t", seconds, "-i", audio, "-map", "0:v", "-map", "1:a",
                    "-vf", "scale=in_range=full:out_range=tv,format=yuv420p",
                    "-threads", "3", "-c:v", "libx264", "-preset", "veryfast",
                    "-crf", "19", "-maxrate", "3200k", "-bufsize", "6000k",
                    "-c:a", "aac", "-b:a", "160k", "-t", seconds,
                    "-movflags", "+faststart", video], check=True)
    with video.with_suffix(".json").open("w") as stats:
        subprocess.run([sys.executable, out/"verifyvideo.py", video], stdout=stats, check=True)
    print(name, video.stat().st_size, "bytes")
