#!/usr/bin/env python3
"""What is heard when the sleigh stands: the horse snorts, and the town far off has voices and steps and no motor. Recordings in the public domain or
CC0, cut and filtered as tools/foley.py does it, into docs/audio/foley/sleigh/ (strikes.mp3, beds.mp3, foley.json, LICENSE.txt); their rights go into
data/research/rights/sounds.json.        python3 sleigh_sound.py <folder for the recordings>      (numpy, scipy, ffmpeg; fetches what is missing)"""
import json
import os
import subprocess
import sys
import urllib.parse
import urllib.request
import numpy as np
from scipy.signal import butter, sosfiltfilt

SR, ROOT = 48000, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..')
OUT, TMP = os.path.join(ROOT, 'docs', 'audio', 'foley', 'sleigh'), sys.argv[1]
CC0, PD = 'https://creativecommons.org/publicdomain/zero/1.0/', 'https://creativecommons.org/publicdomain/mark/1.0/'
USC = 'звуковой архив USC (Sunset Editorial, Red Library), оцифровка Крейга Смита (Craig Smith)'
H = 'Red_Library_Animals_Horses_1'
SOURCES = {
    'snort1.flac': (H, 'R13-04-Horse Snort.flac', USC, CC0, 'лошадь фыркает', ['horse-snort']),
    'snort2.flac': (H, 'R13-33-Horse Breath and Snort.flac', USC, CC0, 'лошадь дышит и фыркает', ['horse-snort']),
    'snort3.flac': (H, 'R12-57-Horses Snorting.flac', USC, CC0, 'фыркают лошади', ['horse-snort']),
    'campo.wav': ('aporee_30203_34769', 'vespolo.wav', 'Florian Neuner, Венеция, площадь Сан-Поло, 9 октября 2015', PD, 'городская площадь, где не ездят машины: голоса и шаги', ['town']),
}
TAKES = [('snort1.flac', 5.56, 1.15), ('snort2.flac', 20.08, .95), ('snort3.flac', 13.58, 1.02), ('snort3.flac', 8.66, .62)]


def read(f):
    p = os.path.join(TMP, f)
    if not os.path.exists(p):
        i, n = SOURCES[f][:2]
        urllib.request.urlretrieve(f'https://archive.org/download/{i}/{urllib.parse.quote(n)}', p)
    return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype('f8')


def write(name, x, rate):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-b:a', rate, os.path.join(OUT, name)], input=x.astype('f4').tobytes(), check=True)


os.makedirs(OUT, exist_ok=True)
gap, line, at = np.zeros(int(.1 * SR)), [np.zeros(int(.1 * SR))], []
t = .1
for f, a, d in TAKES:
    x = sosfiltfilt(butter(2, [90, 9000], 'band', fs=SR, output='sos'), read(f))[int(a * SR):int((a + d) * SR)].copy()
    n = int(.02 * SR), int(.14 * SR)
    x[:n[0]] *= np.linspace(0, 1, n[0])
    x[-n[1]:] *= np.linspace(1, 0, n[1]) ** 2
    x *= .5 / np.abs(x).max()
    at.append([round(t, 4), round(len(x) / SR, 4)])
    line += [x, gap]
    t += len(x) / SR + .1
write('strikes.mp3', np.concatenate(line), '96k')
x = read('campo.wav')[int(141 * SR):int(162 * SR)]
x = sosfiltfilt(butter(2, [140, 1250], 'band', fs=SR, output='sos'), x)                     # across the river one hears no more of it
k, L = int(2 * SR), int(18 * SR)
w = np.sin(np.linspace(0, np.pi / 2, k))
y = x[:L].copy()
y[:k] = y[:k] * w + x[L:L + k] * w[::-1]                                                    # the end goes over into the beginning
y *= .08 / np.sqrt((y ** 2).mean())
write('beds.mp3', np.concatenate([np.zeros(int(.3 * SR)), y, y[:int(.3 * SR)]]), '56k')
json.dump({'strikes': {'horse-snort': {'what': 'фыркнула лошадь', 'true': 'thing', 'recorded': 'фыркают лошади', 'at': at}},
           'beds': {'town': {'what': 'город вдалеке', 'true': 'like', 'recorded': 'площадь в Венеции, где нет машин, через низкие частоты; нужен зимний город с санями и криками кучеров', 'at': [.3, 18.0]}}}, open(f'{OUT}/foley.json', 'w'), ensure_ascii=False, separators=(',', ':'))
text = ['Звуки саней, когда они стоят (docs/audio/foley/sleigh/)', '', 'Записано микрофоном, права прочитаны на странице каждой записи 2 января 2027. Нарезка: chrono/tools/duel/sleigh_sound.py.', '']
p = os.path.join(ROOT, 'data', 'research', 'rights', 'sounds.json')
R = json.load(open(p))
for f, (i, n, by, right, what, used) in SOURCES.items():
    text += [what, f'  {by}', f'  https://archive.org/details/{i}  «{n}»', f'  {"CC0 1.0" if right == CC0 else "Public Domain Mark 1.0"}  {right}', '']
    R['sounds'] = [s for s in R['sounds'] if s['file'] != 'sleigh/' + f] + [dict(file='sleigh/' + f, item=f'https://archive.org/details/{i}', name=n, by=by, rights=right, what=what, used=used)]
open(f'{OUT}/LICENSE.txt', 'w').write('\n'.join(text))
open(p, 'w').write(json.dumps(R, ensure_ascii=False, indent=1) + '\n')
print(at, os.listdir(OUT))
