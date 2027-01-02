"""The sound of a recording made frame by frame: the same reel, places and levels as src/alkali/sound.ts.
   python3 mix.py reel.mp3 cues.json FPS OUT.wav      cues.json = { cues: [{ t, cue, loud, x }], heat: [[heat, x] per frame] }"""
import json
import re
import subprocess
import sys
from pathlib import Path
import numpy as np

SR = 48000
reel, cues, fps, out = sys.argv[1], json.load(open(sys.argv[2])), float(sys.argv[3]), sys.argv[4]
src = (Path(__file__).parent / '../../src/alkali/sound.ts').read_text()
places = {k: (float(a), float(d)) for k, a, d in re.findall(r"(\w+): \[([\d.]+), ([\d.]+)\]", src)}
level = {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", re.search(r"LEVEL[^{]*\{([^}]*)\}", src).group(1))}
x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', reel, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, np.float32).astype(float)
heat = np.array(cues['heat']); n = int(len(heat) / fps * SR); mix = np.zeros((n, 2)); t = np.arange(n) / SR


def smooth(v, tau):
    k, r, y = np.exp(-1 / fps / tau), np.zeros(len(v)), v[0]
    for i, a in enumerate(v): y = a + (y - a) * k; r[i] = y
    return np.interp(t, np.arange(len(v)) / fps, r)


def put(sig, pan, at=0):
    k = (pan + 1) * np.pi / 4; e = min(n, at + len(sig)); s = sig[:e - at]; mix[at:e, 0] += s * np.cos(k if np.isscalar(k) else k[:len(s)]); mix[at:e, 1] += s * np.sin(k if np.isscalar(k) else k[:len(s)])


side = smooth(np.clip(heat[:, 1] * 7, -.7, .7), .06)
for name, gain, pan in (('hiss', smooth(.95 * heat[:, 0] ** 1.3, .07), side), ('fizz', smooth(.75 * heat[:, 0], .07), side), ('fire', np.full(n, .16) * np.minimum(1, t / .15), .35)):
    a, d = places[name]; loop = x[int(a * SR):int((a + d) * SR)]; put(np.resize(loop, n) * gain, pan)
for at, name, loud, pan in ((c['t'], c['cue'], c['loud'], max(-.6, min(.6, c['x'] * 6))) for c in cues['cues']):
    a, d = places[name]; put(x[int(a * SR):int((a + d) * SR)] * level[name] * loud, pan, int(at * SR))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'pcm_f32le', out], input=(mix * 1.5).astype(np.float32).tobytes(), check=True)
print('peak', np.abs(mix * 1.5).max(), [(round(c['t'], 2), c['cue']) for c in cues['cues']])
