"""The scene's sounds in one reel, all from real recordings (sources and rights: src/alkali/README.md).
   python3 reel.py DIR_WITH_WAVS desk.wav OUT.mp3   prints the places for src/alkali/sound.ts"""
import json
import subprocess
import sys
import wave
import numpy as np

SR = 44100


def read(f):
    w = wave.open(f); return np.frombuffer(w.readframes(-1), np.int16).astype(np.float64) / 32768


def write(f, x):
    w = wave.open(f, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()


def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    k = 1 / np.sqrt(1 + (lo / np.maximum(q, 1)) ** 6) / np.sqrt(1 + (q / hi) ** 6); return np.fft.irfft(f * k, len(x))


def cut(x, a, d, fade=.012, out=.06):
    y = x[int(a * SR):int((a + d) * SR)].copy(); n, m = int(fade * SR), int(out * SR)
    y[:n] *= np.linspace(0, 1, n); y[-m:] *= np.linspace(1, 0, m) ** 1.5; return y


def loop(x, a, d, seam=.6):
    y = x[int(a * SR):int((a + d + seam) * SR)].copy(); n = int(seam * SR); k = np.sqrt(np.linspace(0, 1, n))
    y[:n] = y[:n] * k + y[-n:] * k[::-1]; return y[:-n]


def loud(x, rms=None, peak=None):
    return x * (rms / np.sqrt((x ** 2).mean()) if rms else peak / np.abs(x).max())


d, desk, out = sys.argv[1:4]
S = {k: read(f'{d}/{k}.wav') for k in ('bubble', 'chop', 'drip', 'fuse', 'scrape', 'whittle')}; D = read(desk)


def peaks(x, a, b, n, gap=.25):
    e = np.convolve(np.abs(x), np.ones(400) / 400, 'same')[int(a * SR):int(b * SR)].copy(); r = []
    for _ in range(n):
        i = int(e.argmax()); r.append(a + i / SR); e[max(0, i - int(gap * SR)):i + int(gap * SR)] = 0
    return sorted(r)


drops = peaks(band(S['drip'], 500, 9000), 2, 17, 5)
part = {
    'cut': loud(band(cut(S['scrape'], peaks(S['scrape'], 3, 22, 6)[1] - .16, .50, .05, .16), 300, 5200), peak=.55),
    'tile': loud(band(cut(S['chop'], peaks(S['chop'], .3, 5, 6)[0] - .012, .20, .004, .10), 260, 9000), peak=.6),
    'click': loud(cut(D, 0, .15, .003, .05), peak=.5), 'glass': loud(cut(D, .25, .35, .003, .1), peak=.45),
    'drop': loud(band(cut(S['drip'], drops[1] - .012, .20, .004, .10), 350, 11000), peak=.6),
    'drop2': loud(band(cut(S['drip'], drops[3] - .012, .22, .004, .10), 350, 11000), peak=.6),
    'pop': loud(band(cut(S['bubble'], peaks(S['bubble'], 3, 23, 5)[2] - .02, .28, .006, .12), 200, 9000), peak=.6),
    'hiss': loud(band(loop(S['fuse'], .35, 6.6), 700, 11000), rms=.09), 'fizz': loud(band(loop(S['bubble'], 4., 9.), 380, 9000), rms=.09),
    'fire': loud(loop(D, 5.5, 7.2), rms=.05),
}
reel, places, at = [], {}, .05
reel.append(np.zeros(int(.05 * SR)))
for k, x in part.items():
    places[k] = [round(at, 3), round(len(x) / SR, 3)]; reel += [x, np.zeros(int(.12 * SR))]; at += (len(x) + int(.12 * SR)) / SR
write('/tmp/reel.wav', np.concatenate(reel))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', '/tmp/reel.wav', '-b:a', '112k', out], check=True)
print(json.dumps(places))
