"""Inspect every decoded frame of the third Torzhok take, including both doorways.

Run with Python 3, NumPy, ffprobe and ffmpeg. This is a review aid alongside
the game's tests. Large changes need to be viewed in context.
"""
import json
from pathlib import Path
from subprocess import PIPE, Popen, check_output
import sys

import numpy as np


def inspect(movie: Path):
    info = check_output(['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', movie])
    streams = {s['codec_type']: s for s in json.loads(info)['streams']}
    video, sound = streams['video'], streams['audio']
    assert (video['width'], video['height'], video['avg_frame_rate']) == (1920, 1080, '24/1')
    assert abs(float(video['duration']) - 95) < .01 and int(video['nb_frames']) == 2280
    assert abs(float(sound['duration']) - 95) < .04 and sound['channels'] == 2
    print(video['codec_name'], video['duration'], sound['codec_name'], sound['duration'], sound['sample_rate'])

    command = ['ffmpeg', '-v', 'error', '-threads', '3', '-i', movie, '-an',
               '-vf', 'scale=192:108:flags=area', '-pix_fmt', 'gray', '-f', 'rawvideo', '-']
    rows = []
    previous = None
    size = 192 * 108
    with Popen(command, stdout=PIPE) as player:
        while pixels := player.stdout.read(size):
            assert len(pixels) == size
            y = np.frombuffer(pixels, np.uint8).astype(float)
            change = np.abs(y - previous).mean() if previous is not None else 0
            rows.append((y.mean(), y.std(), change))
            previous = y
    assert player.returncode == 0 and len(rows) == 2280
    light, contrast, delta = np.array(rows).T
    print(f'Кадров {len(rows)}, яркость {light.min():.2f}–{light.max():.2f}, минимальный разброс {contrast.min():.2f}')
    print('Соседних повторов', np.count_nonzero(delta[1:] == 0))
    print('Проверить глазами, самые крупные изменения')
    for i in delta.argsort()[::-1][:12]:
        print(f'{i:4d}  {i / 24:7.3f} с  {delta[i]:5.2f}')
    assert light.min() > 8 and light.max() < 245 and contrast.min() > 3, 'empty or flat frame'


if __name__ == '__main__':
    inspect(Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).with_name('prohod.mp4'))
