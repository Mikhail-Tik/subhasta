"""Decode the complete take. Times in output are on the eight-minute clock."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

video = Path(sys.argv[1])
start, stop = {"start": (120, 270), "vitok": (270, 480)}[video.stem]
seconds = stop - start
streams = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_streams", "-of", "json", video,
]))["streams"]
keys = ("width", "height", "nb_frames", "codec_name", "r_frame_rate", "avg_frame_rate",
        "duration", "sample_rate", "channels", "start_time")
info = {v["codec_type"]: {k: v[k] for k in keys if k in v} for v in streams}
v, a = info["video"], info["audio"]
assert (v["width"], v["height"]) == (1280, 720)
assert v["nb_frames"] == str(30*seconds) and float(v["duration"]) == seconds
assert v["r_frame_rate"] == v["avg_frame_rate"] == "30/1"
assert float(v["start_time"]) == float(a["start_time"]) == 0
assert abs(float(a["duration"]) - seconds) < .03 and a["sample_rate"] == "48000"
pts = subprocess.check_output(["ffprobe", "-v", "error", "-select_streams", "v:0",
    "-show_entries", "packet=pts_time", "-of", "csv=p=0", video])
assert np.allclose(np.sort(np.fromstring(pts, sep="\n")), np.arange(seconds*30)/30,
                   atol=0.000001, rtol=0)


def raw(*args):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-xerror", "-threads", "2", "-i", video, *args, "-",
    ])


frames = np.frombuffer(raw("-an", "-vf", "scale=176:99,format=gray", "-f", "rawvideo"),
                       np.uint8).reshape(-1, 99, 176)
assert len(frames) == seconds*30
# Exclude the subtitle band. A caption alone cannot rescue a blank frame.
image = frames[:, :79].astype("f4")
mean = image.mean((1, 2))
contrast = image.std((1, 2))
changes = np.mean(abs(image[1:] - image[:-1]), axis=(1, 2))
hold = longest = 0
for dv in changes:
    hold = hold + 1 if dv == 0 else 0
    longest = max(longest, hold)
info["luminance"] = {
    "min_mean": round(float(mean.min()), 2),
    "max_mean": round(float(mean.max()), 2),
    "min_std": round(float(contrast.min()), 2),
    "max_identical_downscaled_frames_in_a_row": longest + 1,
}
bad, = np.where((mean < 2) | (mean > 253) | (contrast < 1.5))
info["empty"] = [round(start+i/30, 4) for i in bad]
info["cuts"] = {}
for t in (137, 158, 175, 182, 211, 257, 266, 283, 305, 350, 383, 397, 416, 440, 477):
    if start < t < stop:
        i = (t-start)*30
        info["cuts"][str(t)] = {
            "frame": i,
            "min_luma_std_over_half_second": round(float(contrast[i-7:i+8].min()), 2),
        }

samples = np.frombuffer(raw("-vn", "-ac", "1", "-ar", "48000", "-f", "f32le"), np.float32)
assert len(samples) >= 48000*seconds
a["max_abs"] = round(float(abs(samples).max()), 4)
a["rms_db"] = {}
for t in (121, 138, 160, 174, 178, 182, 211, 244, 256, 258, 264, 266, 269, 271, 286, 311,
          350, 357, 365, 383, 397, 416, 440, 477):
    if start <= t < stop:
        block = samples[(t-start)*48000:(t-start+1)*48000]
        a["rms_db"][str(t)] = round(float(10*np.log10(np.mean(block*block) + 1e-12)), 2)
print(json.dumps(info, indent=2))
assert not info["empty"] and 0 < a["max_abs"] < 1
if start == 120:
    assert a["rms_db"]["258"] < -70 and a["rms_db"]["264"] < -70
    assert a["rms_db"]["174"] > a["rms_db"]["258"] + 35
else:
    assert min(a["rms_db"].values()) > -70
