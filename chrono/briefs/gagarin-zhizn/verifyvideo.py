"""Check the 270 s browser capture locally with ffprobe, ffmpeg and numpy."""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

video = Path(sys.argv[1])
streams = json.loads(subprocess.check_output([
    "ffprobe", "-v", "error", "-show_streams", "-of", "json", video,
]))["streams"]
keys = ("width", "height", "nb_frames", "codec_name", "r_frame_rate",
        "duration", "sample_rate", "channels")
info = {v["codec_type"]: {k: v[k] for k in keys if k in v} for v in streams}
assert info["video"]["nb_frames"] == "3240" and float(info["video"]["duration"]) == 270
assert info["video"]["r_frame_rate"] == "12/1"
assert abs(float(info["audio"]["duration"]) - 270) < .03


def raw(*args):
    return subprocess.check_output([
        "ffmpeg", "-v", "error", "-threads", "2", "-i", video, *args, "-",
    ])


frames = np.frombuffer(raw("-an", "-vf", "scale=176:99,format=gray", "-f", "rawvideo"),
                       np.uint8).reshape(-1, 99, 176)
assert len(frames) == 3240
# Exclude the subtitle band so text alone cannot make a blank frame pass.
a = frames[:, :88].astype("f4")
mean = a.mean((1, 2))
contrast = a.std((1, 2))
changes = np.mean(abs(a[1:] - a[:-1]), axis=(1, 2))
hold = longest = 0
for dv in changes:
    hold = hold + 1 if dv == 0 else 0
    longest = max(longest, hold)
info["luminance"] = {
    "min_mean": round(float(mean.min()), 2),
    "max_mean": round(float(mean.max()), 2),
    "min_std": round(float(contrast.min()), 2),
    "max_identical_frames_in_a_row": longest + 1,
}
bad, = np.where((mean < 2) | (mean > 253) | (contrast < 1.5))
info["empty"] = [round(i / 12, 4) for i in bad]
info["cuts"] = {}
for t in (10, 22, 58, 68, 73, 98, 112, 120, 137, 158, 175, 182, 211, 257, 266):
    i = t * 12
    info["cuts"][str(t)] = {
        "frame": i,
        "min_luma_std_over_half_second": round(float(contrast[i - 3:i + 4].min()), 2),
    }

samples = np.frombuffer(raw("-vn", "-ac", "1", "-ar", "48000", "-f", "f32le"), np.float32)
assert len(samples) >= 48000 * 270
info["audio"]["max_abs"] = round(float(abs(samples).max()), 4)
info["audio"]["rms_db"] = {}
for t in (1, 14, 35, 65, 83, 98, 119, 138, 160, 174, 178, 182, 211, 244, 256, 258, 264, 266, 269):
    block = samples[t * 48000:(t + 1) * 48000]
    rms = 10 * np.log10(np.mean(block * block) + 1e-12)
    info["audio"]["rms_db"][str(t)] = round(float(rms), 2)
print(json.dumps(info, indent=2))
assert not info["empty"] and 0 < info["audio"]["max_abs"] < 1
assert info["audio"]["rms_db"]["258"] < -70
assert info["audio"]["rms_db"]["174"] > info["audio"]["rms_db"]["258"] + 35
