"""python3 tools/mendeleev/frames.py briefs/mendeleev/noch-2/prohod.mp4
Every adjacent pair, no motion compensation or exclusion of low-contrast frames.
Requires ffprobe, ffmpeg and numpy. Frame zero is the first image of the film.
"""
import json
import subprocess
import sys
from fractions import Fraction

import numpy as np


def inspect(path):
    probe = subprocess.check_output([
        'ffprobe', '-v', 'error', '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,avg_frame_rate,nb_frames', '-of', 'json', path])
    stream = json.loads(probe)['streams'][0]
    fps = float(Fraction(stream['avg_frame_rate']))
    size = stream['width'] * stream['height']
    delta, previous = [], None
    with subprocess.Popen([
        'ffmpeg', '-v', 'error', '-threads', '2', '-i', path,
        '-vf', 'extractplanes=y', '-f', 'rawvideo', '-'], stdout=subprocess.PIPE) as reader:
        while True:
            chunk = reader.stdout.read(size)
            if not chunk:
                break
            if len(chunk) != size:
                raise ValueError('Incomplete frame')
            current = np.frombuffer(chunk, dtype=np.uint8).astype(np.int16)
            if previous is not None:
                delta.append(int(np.abs(current - previous).sum()))
            previous = current
        if reader.wait() != 0:
            raise ValueError('Video decoding failed')
    if stream.get('nb_frames') and int(stream['nb_frames']) != len(delta) + 1:
        raise ValueError('Frame count differs from stream metadata')
    markers = []
    for j in range(3, len(delta)-3):
        neighbours = sum(delta[j-3:j]) + sum(delta[j+1:j+4])
        if 12 * delta[j] > 5 * neighbours:
            markers.append(dict(frame=j+1, seconds=round((j+1)/fps, 3),
                                change=round(delta[j]/size, 6),
                                background=round(neighbours/(6*size), 6),
                                ratio=round(6*delta[j]/neighbours, 3) if neighbours else None))
    return dict(frames=len(delta)+1, fps=fps, count=len(markers), markers=markers)


if __name__ == '__main__':
    print(json.dumps(inspect(sys.argv[1]), indent=2))

