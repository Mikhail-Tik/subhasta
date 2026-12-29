#!/usr/bin/env python3
"""tools/austerlitz/run_heard.py — what he hears as he runs with the colour, cut as heard.py cuts: his own feet on the wet ground, his breath, the silk that beats over him, the battalion running
behind him, the fight before him. Recordings given away without conditions (CC0); nothing is computed as a sound. Writes docs/audio/foley/austerlitz/run.mp3, chrono/src/austerlitz/field/cuts.ts
and adds the recordings to data/research/rights/austerlitz_sounds.json and LICENSE.txt.
    node … tools/austerlitz/snaps.mjs 14 > snaps.json; python3 chrono/tools/austerlitz/run_heard.py <folder with the recordings> <snaps.json>"""
import json, subprocess, sys
import numpy as np
import heard as h
from heard import SR, band, bend, cut, edge, quieten, rms, two
h.SOURCES.update({
    'rundirt': ('Red_Library_Footsteps_3', 'R11-11-Running on Dirt.flac', 'человек бежит по земле', True),
    'menrun': ('Red_Library_Footsteps_3', 'R11-30-Men Running Together.flac', 'несколько мужчин бегут вместе', True),
    'shake': ('Red_Library_Foley_Props_3', 'R26-10-Shaking Heavy Cloth.flac', 'встряхивают тяжёлую ткань; нужен шёлк знамени', False),
    'flut': ('Red_Library_Foley_Props_5', 'R27-32-Heavy Cloth Fluttering or Torch.flac', 'тяжёлая ткань полощется (или факел, говорит архив); нужен шёлк знамени', False),
})
snaps = json.loads(open(sys.argv[2]).read()); LONG = 15.0
def bed():
    """the fight before him, dull with the distance and nearer with every step; the men behind him from the third second; the silk's own rustle, as fast as he runs"""
    n = int(LONG * SR); t = np.arange(n) / SR; y = np.zeros((2, n)); k = np.clip((t - .7) / 1.7, 0, 1); k = k * k * (3 - 2 * k)
    def lay(x, at, side, v): i = int(at * SR); m = min(len(x), n - i); y[:, i:i + m] += two(x[:m] * v, side)
    far = np.zeros((2, n)); y, keep = far, y
    for a, at, side, v in ((9.4, 0, -.3, 1.2), (3.0, 3.2, .4, 1.0), (9.0, 6.4, -.1, 1.2), (2.6, 9.6, .3, 1.1), (9.4, 12.2, -.2, 1.1)): lay(edge(cut('men', a, a + 4.4), .6, .9), at, side, v)
    for a, at, side in ((12, 0, .1), (16, 3.8, -.3), (12.5, 7.6, .3), (17, 11.4, -.1)): lay(edge(cut('muskmany', a, a + 4.4), .5, .5), at, side, .55)
    for a, at, side, v in ((1.92, .6, .4, .8), (12.32, 1.7, -.3, .8), (20.46, 3.1, .6, .9), (23.42, 4.2, -.5, .8), (26.27, 5.6, .2, 1.0), (14.58, 6.3, -.7, .9), (1.92, 7.7, -.2, 1.1), (20.46, 8.8, .5, 1.1), (12.32, 9.6, .1, 1.0), (23.42, 10.7, -.4, 1.2), (26.27, 11.9, .6, 1.2), (14.58, 13.0, .0, 1.1)): lay(edge(cut('muskbat', a, a + 1.9), .004, .6), at, side, v)
    for a, at, side, v in ((3.33, .2, -.4, 2.0), (24.0, 4.9, .5, 2.0), (3.33, 9.1, .2, 2.4), (24.0, 12.6, -.3, 2.2)): lay(edge(cut('distcan', a, a + 3.0), .004, 1.2), at, side, v)
    near = np.clip(t / 12, 0, 1); far = np.stack([band(c, 60, 2600) * (1 - near) + band(c, 60, 5200) * near for c in y]); far *= (.55 + .45 * near); far /= rms(far.mean(0)); y = keep + far * .105
    m = quieten(cut('menrun', 6.2, 19.6), cut('menrun', 5.4, 6.0), 10); m = band(m, 90, 5000); m = edge(m, 2.2, .8); i = int(2.0 * SR); m = m[:n - i]; y[:, i:i + len(m)] += two(m / rms(m) * .085 * np.linspace(.45, 1.25, len(m)), .15)
    f = np.concatenate([edge(cut('flut', .4, 15.4), .4, .4)]); f = band(f, 140, 7000)[:n]; f = np.r_[f, np.zeros(n - len(f))]; y += two(f / rms(f) * .075 * (.18 + .82 * k), -.35)
    return bend(y, .42)
def steps():
    """his own feet: whole footfalls of one man, each another"""
    noise = cut('rundirt', 2.2, 3.2); o = []
    for a in (.245, .65, 1.065, 1.505, 1.94): x = band(quieten(cut('rundirt', a - .03, a + .30), noise, 16), 55, 6500); x = edge(x, .012, .14); o.append(bend(x / rms(x, 1200) * .15, .34))
    return o
def beats():
    """the silk over him: single blows of a cloth in the air"""
    noise = cut('shake', 11.9, 13.2); o = []
    for a in (.65, 6.08, 7.83, 25.83, 30.23, 44.45, 45.08, 68.7, 71.05, 86.85): x = band(quieten(cut('shake', a - .10, a + .34), noise, 18), 110, 8000); x = edge(x, .05, .20); o.append(bend(x / rms(x, 2400) * .15, .34))
    return o
def main():
    gap = np.zeros((2, int(.12 * SR))); parts, at = [], 0
    def put(y):
        nonlocal at
        a = at / SR; parts.extend([y, gap]); at += y.shape[1] + gap.shape[1]; return f'{{ at: {round(a, 4)}, long: {round(y.shape[1] / SR, 4)} }}'
    click = np.zeros((2, int(.1 * SR))); click[:, :24] = .8; put(click); b = put(bed()); s = [put(np.stack([x, x])) for x in steps()]; c = [put(two(x, -.25)) for x in beats()]; br = []
    for n in range(h.TORN):
        x, i, o = h.breath(0, *h.BREATHS[n]); br.append(put(np.stack([x, x * .96]) * .8))
    y = np.concatenate(parts, 1); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', str(h.OUT / 'run.mp3')], input=y.T.astype('<f4').tobytes(), check=True)
    (h.ROOT / 'chrono/src/austerlitz/field/cuts.ts').write_text('\n'.join(['/* austerlitz/field/cuts.ts — written by tools/austerlitz/run_heard.py: where each piece of docs/audio/foley/austerlitz/run.mp3 begins and how long it is, seconds; and when the silk beats (snaps.mjs). */',
        f'export const BED_CUT = {b};', f"export const STEP_CUTS = [{', '.join(s)}] as const;", f"export const BEAT_CUTS = [{', '.join(c)}] as const;", f"export const PANT_CUTS = [{', '.join(br)}] as const;", '/** second of the run, how hard */', f'export const BEATS: readonly (readonly [number, number])[] = {json.dumps(snaps)};', '']))
    R = h.ROOT / 'data/research/rights/austerlitz_sounds.json'; d = json.loads(R.read_text()); use = {'rundirt': 'шаги', 'menrun': 'батальон бежит за ним', 'shake': 'знамя бьётся', 'flut': 'знамя шумит'}; d['sounds'] = [x for x in d['sounds'] if x['file'][:-5] not in use]
    L = h.OUT / 'LICENSE.txt'; text = L.read_text().split('\nБег со знаменем (run.mp3)')[0].rstrip('\n'); add = ['', '', 'Бег со знаменем (run.mp3): бой, дыхание — записи выше; ещё:', '']
    for k, u in use.items():
        i, n, w, t = h.SOURCES[k]; d['sounds'].append({'file': k + '.flac', 'item': 'https://archive.org/details/' + i, 'name': n, 'by': h.USC, 'rights': h.CC0, 'what': w, 'thing': t, 'used': [u]}); add += [w, f'  {h.USC}', f'  https://archive.org/details/{i}  «{n}»', f'  CC0 1.0  {h.CC0}', f'  звучит как: {u}' + ('' if t else ' (замена)'), '']
    R.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n'); L.write_text(text + '\n'.join(add)); print(f'{at / SR:.1f} s, peak {abs(y).max():.2f}')
main()
