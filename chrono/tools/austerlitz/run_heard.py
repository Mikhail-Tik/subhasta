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
    'large': ('SSE_Library_CROWDS', 'REACTION/CRWDReac_Large group of men cheer clap and whistle;_CS_USC.flac', 'много мужчин протяжно кричат; слова не «ура»', False),
    'cowb': ('SSE_Library_CROWDS', 'ANGRY/CRWDAngr_Lynching crowd of cowboys yelling_CS_USC.flac', 'толпа мужчин кричит под открытым небом; слова не «ура»', False),
    'cheer': ('SSE_Library_CROWDS', 'CHEERING/CRWDCheer_Small group men cheering; encouraging_CS_USC.flac', 'несколько мужчин кричат, подбадривая; слова не «ура»', False),
    'equip': ('Red_Library_Footsteps_4', 'R24-02-Men Moving Forward with Equipment.flac', 'мужчины идут со снаряжением', True),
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
    # more boots a little later, and what hangs on running men: another place of the same recording, a shade lower
    m2 = quieten(cut('menrun', 4.2, 15.8), cut('menrun', 5.4, 6.0), 10); m2 = band(np.interp(np.arange(0, len(m2) - 1, .93), np.arange(len(m2)), m2), 70, 4200); m2 = edge(m2, 2.6, .5); i = int(3.6 * SR); m2 = m2[:n - i]; y[:, i:i + len(m2)] += two(m2 / rms(m2) * .105 * np.linspace(.5, 1.2, len(m2)), -.45)
    g = edge(band(np.concatenate([cut('equip', 9.6, 17.6), cut('equip', 4.0, 6.6)]), 300, 7000), 2.5, .8); i = int(4.0 * SR); g = g[:n - i]; y[:, i:i + len(g)] += two(g / rms(g) * .030, .35)
    # the battalion's cry: it begins with one or two, then the whole mass takes it up and it goes over them in waves; behind him and on both sides. No word is told in it: the true «ура» waits for living Russian voices
    shout = np.zeros((2, n)); S = lambda k, a, b, r=1.: (lambda x: np.interp(np.arange(0, len(x) - 1, r), np.arange(len(x)), x))(band(cut(k, a, b), 130, 4600)); one = lambda x: x / rms(x)
    for who, a, b, r, at, side, v in (('cheer', .25, 1.75, .97, 2.55, .55, .34), ('cheer', 5.9, 7.2, .94, 3.15, -.6, .36), ('large', 19.75, 29.4, .97, 3.5, .30, .80), ('cowb', .1, 4.6, .96, 4.3, -.40, .85), ('large', 6.9, 11.6, .93, 6.0, -.55, .60), ('cowb', .1, 5.0, 1.03, 7.7, .45, .85), ('large', 19.75, 29.4, .915, 8.4, -.25, .95), ('cheer', 11.5, 14.5, .95, 9.6, .7, .30), ('cowb', .1, 4.4, .92, 11.0, -.10, .95)):
        x = edge(one(S(who, a, b, r)), .35, .9) * v; i = int(at * SR); q = min(len(x), n - i); shout[:, i:i + q] += two(x[:q], side)
    wave = 1 + .22 * np.sin(2 * np.pi * (t - 3) / 2.9) * np.clip((t - 4) / 2, 0, 1); shout *= np.clip((t - 2.4) / 4.2, 0, 1) ** .8 * wave; y += shout / rms(shout[:, int(6 * SR):].mean(0)) * .150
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
    R = h.ROOT / 'data/research/rights/austerlitz_sounds.json'; d = json.loads(R.read_text()); use = {'rundirt': 'шаги', 'menrun': 'батальон бежит за ним', 'shake': 'знамя бьётся', 'flut': 'знамя шумит', 'large': 'батальон кричит', 'cowb': 'батальон кричит', 'cheer': 'первые голоса', 'equip': 'снаряжение бегущих'}; d['sounds'] = [x for x in d['sounds'] if x['file'][:-5] not in use]
    L = h.OUT / 'LICENSE.txt'; text = L.read_text().split('\nБег со знаменем (run.mp3)')[0].rstrip('\n'); add = ['', '', 'Бег со знаменем (run.mp3): бой, дыхание — записи выше; ещё:', '']
    for k, u in use.items():
        i, n, w, t = h.SOURCES[k]; d['sounds'].append({'file': k + '.flac', 'item': 'https://archive.org/details/' + i, 'name': n, 'by': h.USC, 'rights': h.CC0, 'what': w, 'thing': t, 'used': [u]}); add += [w, f'  {h.USC}', f'  https://archive.org/details/{i}  «{n}»', f'  CC0 1.0  {h.CC0}', f'  звучит как: {u}' + ('' if t else ' (замена)'), '']
    R.write_text(json.dumps(d, ensure_ascii=False, indent=1) + '\n'); L.write_text(text + '\n'.join(add)); print(f'{at / SR:.1f} s, peak {abs(y).max():.2f}')
main()
