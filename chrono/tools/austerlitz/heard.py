#!/usr/bin/env python3
"""tools/austerlitz/heard.py — what the man on his back hears, cut out of microphone recordings that were given away without conditions (CC0): a man's breath,
muskets, a gun, men shouting, a body falling, dry straw. Nothing here is computed as a sound. Writes docs/audio/foley/austerlitz/ (lying.mp3, LICENSE.txt),
data/research/rights/austerlitz_sounds.json and chrono/src/austerlitz/cuts.ts, where every piece stands in the file.

    python3 chrono/tools/austerlitz/heard.py <folder with the recordings, named as in SOURCES>          (numpy, ffmpeg)"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
SR = 48000; SRC = Path(sys.argv[1]); ROOT = Path(__file__).resolve().parents[3]; OUT = ROOT / 'docs/audio/foley/austerlitz'
CC0 = 'https://creativecommons.org/publicdomain/zero/1.0/'; USC = 'звуковой архив USC (Sunset Editorial), оцифровка Крейга Смита (Craig Smith)'
SOURCES = {   # name here: (archive.org item, file on it, what it is, whether it is the very thing)
    'br52': ('Red_Library_Voices_Men_1', 'R15-52-Man Breathing In and Out.flac', 'мужчина дышит', True),
    'br30': ('Red_Library_Voices_Men_1', 'R15-30-Man Breathing Heavily.flac', 'мужчина тяжело дышит', True),
    'br33': ('Red_Library_Voices_Men_1', 'R15-33-Man Out of Breath.flac', 'мужчина запыхался', True),
    'muskbat': ('SSE_Library_GUNS', 'ANTIQUE/GUNAntq_Muskets firing in battle_CS_USC.flac', 'мушкеты в бою', True),
    'muskmany': ('SSE_Library_GUNS', 'ANTIQUE/GUNAntq_Many muskets firing_CS_USC.flac', 'много мушкетов', True),
    'distcan': ('SSE_Library_GUNS', 'CANNON/GUNCano_Distant cannon fire_CS_USC.flac', 'пушки вдали; каких лет орудие, не сказано', False),
    'men': ('SSE_Library_CROWDS', 'BATTLE/CRWDBatl_Group of men yelling with sword fight clicking_CS_USC.flac', 'мужчины кричат, звенит железо', False),
    'fall': ('Red_Library_Fights', 'R09-78-Falling with Clatter and Breathing.flac', 'человек падает', True),
    'straw': ('Red_Library_Foley_Props_2', 'R18-06-Straw or Brush Rattles and Crackles.flac', 'шуршит солома или хворост; нужен один сухой стебель о сукно', False),
    'prairie': ('SSE_Library_WIND', 'GENERAL/WIND_Jim Cook?s wind; bluster; prairie wind_CS_USC.flac', 'ветер в степи', True),
    'flut': ('Red_Library_Foley_Props_5', 'R27-32-Heavy Cloth Fluttering or Torch.flac', 'тяжёлая ткань полощется (или факел, говорит архив); нужен шёлк знамени', False),
}
got = {}
def load(k):
    if k not in got: got[k] = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', str(SRC / f'{k}.flac'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout, 'f4').astype('f8')
    return got[k]
def cut(k, a, b): x = load(k); return x[int(a * SR):int(b * SR)].copy()
def band(x, lo, hi):
    """a soft band by the spectrum of the whole piece"""
    f = np.fft.rfftfreq(len(x) * 2, 1 / SR); X = np.fft.rfft(x, len(x) * 2); g = np.ones(len(f))
    if lo: g *= 1 / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 6)
    if hi: g *= 1 / np.sqrt(1 + (f / hi) ** 6)
    return np.fft.irfft(X * g)[:len(x)]
def frames(x, n=1024, h=256): p = np.r_[np.zeros(n), x, np.zeros(n)]; w = np.hanning(n + 1)[:n]; return np.array([np.fft.rfft(p[i:i + n] * w) for i in range(0, len(p) - n, h)]), w
def back(F, w, m, n=1024, h=256):
    y = np.zeros(len(F) * h + n); s = y.copy()
    for i, f in enumerate(F): y[i * h:i * h + n] += np.fft.irfft(f) * w; s[i * h:i * h + n] += w * w
    return (y / np.maximum(s, .1))[n:n + m]
def quieten(x, noise, most):
    """the hiss of the old tape taken down by at most `most` dB, by the noise heard in a pause of the same recording"""
    F, w = frames(x); N = np.sqrt((abs(frames(noise)[0][6:-6]) ** 2).mean(0)); P = abs(F) ** 2
    P = np.apply_along_axis(lambda c: np.convolve(c, np.ones(5) / 5, 'same'), 0, P); g = np.clip(1 - 1.7 * N ** 2 / (P + 1e-12), 10 ** (-most / 20), 1)
    g = np.apply_along_axis(lambda c: np.convolve(c, np.ones(7) / 7, 'same'), 1, g); return back(F * g, w, len(x))
def rms(x, w=4800): c = np.cumsum(np.r_[np.zeros(w), x ** 2, np.zeros(w)]); return float(np.sqrt(max(0, (c[w:] - c[:-w]).max()) / w))
def edge(x, a, b):
    n, m = int(a * SR), int(b * SR); x = x.copy()
    if n: x[:n] *= .5 - .5 * np.cos(np.pi * np.arange(n) / n)
    if m: x[-m:] *= .5 + .5 * np.cos(np.pi * np.arange(m) / m)
    return x
def bend(x, top): return top * np.tanh(x / top)

# One breath is one breath of the recording, in and out as the man drew it: (from, in ends, out begins, out ends) seconds of the recording, and a pause to take the hiss from.
# They go as he comes to himself: out of breath, short and torn; then heavy; then each longer than the last; the last five are the quiet ones, to be taken in turn afterwards.
BREATHS = [
    ('br33', 1.74, 2.12, 2.18, 2.86), ('br33', 2.88, 3.44, 3.50, 4.02), ('br33', .54, 1.12, 1.18, 1.76), ('br33', 5.33, 5.94, 6.00, 6.76), ('br33', 6.80, 7.36, 7.48, 8.36),
    ('br30', 13.74, 14.72, 14.90, 15.86), ('br30', 21.30, 22.44, 22.46, 23.58), ('br30', 43.92, 44.86, 44.96, 46.56), ('br30', .46, 1.50, 1.58, 3.20), ('br30', 41.00, 41.90, 42.34, 43.94), ('br30', 10.56, 11.70, 12.02, 13.74),
    ('br52', 5.00, 6.02, 6.06, 7.26), ('br30', 19.14, 20.10, 20.14, 21.20), ('br52', 1.60, 2.70, 2.74, 3.90),
]
HISS = {'br30': (8.9, 10.4), 'br52': (4.0, 4.9), 'br33': (4.25, 4.75)}
TORN = 5   # how many of them are the torn ones
def breath(n, k, a, b, c, d):
    # as it grows quiet the sharp upper sounds go first, as they do in a throat that opens
    x = band(quieten(cut(k, a, d), cut(k, *HISS[k]), 20), 110, 9000 if n < 6 else max(4200, 9000 - 1100 * (n - 5))); i, o = int((b - a) * SR), int((c - a) * SR)
    # a phone's loudspeaker loses the breath in: it is brought up to a little under the breath out, each breath keeping its own strength
    li, lo = rms(x[:i]), rms(x[o:]); want = .195 * (lo / .05) ** .22; g = np.interp(np.arange(len(x)), [0, i, max(i + 1, o), len(x)], [want * .62 / li, want * .62 / li, want / lo, want / lo])
    return edge(bend(x * g, .5), .05, .22), b - a, c - a
def two(x, side): return np.stack([x * np.sqrt(.5 - .5 * side), x * np.sqrt(.5 + .5 * side)]) * 1.2

def fight(long=4.0):
    n = int(long * SR); y = np.zeros((2, n))
    def lay(x, at, side, v):
        i = int(at * SR); x = x[max(0, -i):]; i = max(0, i); m = min(len(x), n - i); y[:, i:i + m] += two(x[:m] * v, side)
    lay(edge(cut('men', 9.4, 13.4), .01, 0), 0, -.25, 1.5); lay(edge(cut('men', 3.0, 7.0), .01, 0), 0, .45, 1.0)
    lay(edge(cut('muskmany', 12, 16), .01, 0), 0, .1, .45)
    # single shots, each a whole shot of its own
    for a, at, side, v in ((1.92, .02, .5, 1.0), (13.98 + .6, .52, -.7, .8), (12.32, .98, .1, .9), (20.46, 1.45, .8, .8), (23.42, 1.95, -.4, .9), (26.27, 2.5, .3, .9)): lay(edge(cut('muskbat', a, a + 1.7), .004, .5), at, side, v)
    lay(edge(cut('distcan', 3.33, 6.6), .004, .8), .30, -.3, 1.7); lay(edge(cut('distcan', 24.0, 26.4), .004, .8), 1.75, .5, 1.6)
    y /= rms(y.mean(0)) / .30
    # it goes away as water comes into the ears: the high sounds first, then all of it, by 3.5 s
    t = np.arange(n) / SR; hi = 9000 * np.exp(-np.maximum(0, t - .5) * 1.75) + 90; steps = np.geomspace(90, 9000, 26); Y = np.zeros_like(y); at = np.interp(np.log(hi), np.log(steps), np.arange(26))
    for k, f in enumerate(steps):
        w = np.clip(1 - abs(at - k), 0, 1)
        if w.max() > 0: Y += np.stack([band(c, 40, f) for c in y]) * w
    v = np.clip((3.5 - t) / 2.7, 0, 1); v = v * v * (3 - 2 * v); Y *= v * (1 + 2.2 * np.clip((t - .6) / 1.2, 0, 1))
    # the blow and the ground, felt more than heard
    b = band(cut('fall', 1.90, 2.6), 45, 900); b = edge(b[int(np.argmax(abs(b) > abs(b).max() * .35)) - 96:], .001, .3); Y[:, :len(b)] += b * .62 / abs(b).max()
    return bend(Y * .72, .46)
AIR, FAR = 44.0, 46.0
def laid(k, spans, over, f):
    """pieces of a recording laid one after another, each going over into the next"""
    y = np.zeros(0)
    for a, b in spans:
        x = edge(f(cut(k, a, b)), over, over); m = int(over * SR)
        if len(y): y[-m:] += x[:m]; y = np.r_[y, x[m:]]
        else: y = x
    return y
def air():
    """the silence that he hears is not nothing: the morning wind over the height, dead grass by his ears, the silk stirring on its staff above him. It can be laid end over end (sound.ts)"""
    n = int(AIR * SR); w = band(laid('prairie', ((37, 71.5), (38.5, 58)), 4, lambda x: x), 170, 3800)[:n]; y = two(w / rms(w) * .068, -.15)
    g = band(laid('straw', ((8, 13), (14.2, 18.8), (8.6, 12.8), (13.6, 18.2)) * 4, .9, lambda x: x), 1800, 9000)[:n]; t = np.arange(n) / SR; breeze = .55 + .30 * np.sin(t * .61 + 1) * np.sin(t * .23) + .25 * np.sin(t * .37 + 2)
    y += two(g / rms(g) * .021 * breeze, -.5); s = band(laid('flut', ((.6, 14.6), (15.5, 28.5), (2.5, 14.0), (16.0, 27.0)), 1.6, lambda x: x), 160, 3200)[:n]; stir = np.clip(np.sin(t * .53 + .4) + .5 * np.sin(t * 1.31), 0, 1.2) ** 1.5
    y += two(s / rms(s) * .048 * stir, .6); return bend(np.stack([edge(c, 4, 4) for c in y]), .4)
def far():
    """the fight has gone on without him, over the edge of the height, and goes farther"""
    n = int(FAR * SR); y = np.zeros((2, n)); t = np.arange(n) / SR
    def lay(x, at, side, v): i = int(at * SR); m = min(len(x), n - i); y[:, i:i + m] += two(x[:m] * v, side)
    lay(laid('muskmany', ((3, 23), (4, 24), (6, 20)), 3, lambda x: x), 0, .35, .16); c = [(3.33, 5.2), (13.6, 2.0), (20.1, 3.0), (24.0, 4.4), (15.8, 3.2), (3.33, 5.2), (20.1, 3.0)]
    for i, at in enumerate((1.6, 8.7, 13.1, 20.4, 27.8, 33.5, 40.2)): lay(edge(cut('distcan', c[i][0], c[i][0] + c[i][1]), .01, 1.4), at, (.5, -.4, .7, .1, -.6, .4, .2)[i], 1.15)
    y = np.stack([band(q, 70, 1500) for q in y]); return bend(np.stack([edge(q, 3.5, 6) for q in y / rms(y.mean(0), 48000) * .060 * (1 - .45 * t / FAR)]), .4)
def stem():
    """the stem beside his left cheek: a stroke of straw at each of its swings (look.ts, stem: every 0.43 s, each weaker), each stroke another one"""
    s = band(quieten(cut('straw', 0, 24.4), cut('straw', 9.75, 10.55), 26), 700, 11000); y = np.zeros((2, int(2.6 * SR)))
    e = np.convolve(abs(s), np.ones(960) / 960, 'same'); strokes = []
    for k in np.argsort(-e[::480]):
        c = int(k) * 480
        if .3 * SR < c < 7.3 * SR and all(abs(c - q) > .25 * SR for q in strokes): strokes.append(c)
        if len(strokes) == 7: break
    for i, (at, v, l) in enumerate(((.0, 1, .22), (.43, .5, .20), (.86, .30, .20), (1.29, .17, .22), (1.72, .09, .22))):
        x = edge(s[strokes[i] - int(.05 * SR):strokes[i] + int(l * SR)], .004 if not i else .05, .14); x = x / rms(x, 2400) * .20 * v; a = int(max(0, at - (0 if not i else .04)) * SR); y[0, a:a + len(x)] += x; y[1, a:a + len(x)] += x * .5
    return bend(y, .42)

def main():
    OUT.mkdir(parents=True, exist_ok=True); gap = np.zeros((2, int(.12 * SR))); parts = []; at = 0; marks = {}
    def put(y):
        nonlocal at
        a = at / SR; parts.extend([y, gap]); at += y.shape[1] + gap.shape[1]; return round(a, 4)
    # a click first: a decoder puts a few hundredths of a second before the file, and the page finds by it how many
    click = np.zeros((2, int(.1 * SR))); click[:, :24] = .8; put(click)
    f = fight(); marks['fight'] = (put(f), round(f.shape[1] / SR, 4)); s = stem(); marks['stem'] = (put(s), round(s.shape[1] / SR, 4)); a, r = air(), far(); marks['air'] = (put(a), round(a.shape[1] / SR, 4)); marks['far'] = (put(r), round(r.shape[1] / SR, 4)); rows = []
    for n, b in enumerate(BREATHS): x, i, o = breath(n, *b); rows.append((put(np.stack([x, x * .96])), round(len(x) / SR, 4), round(i, 3), round(o, 3)))
    y = np.concatenate(parts, 1); raw = y.T.astype('<f4').tobytes()
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '128k', '-map_metadata', '-1', str(OUT / 'lying.mp3')], input=raw, check=True)
    ts = ['/* austerlitz/cuts.ts — written by tools/austerlitz/heard.py: where each piece of docs/audio/foley/austerlitz/lying.mp3 begins and how long it is, in seconds. */',
          '/** the click at the head of the file, by which the page finds what the decoder has put before it */', 'export const CLICK = 0;',
          f"export const FIGHT_CUT = {{ at: {marks['fight'][0]}, long: {marks['fight'][1]} }}, STEM_CUT = {{ at: {marks['stem'][0]}, long: {marks['stem'][1]} }};",
          f"export const AIR_CUT = {{ at: {marks['air'][0]}, long: {marks['air'][1]} }}, FAR_CUT = {{ at: {marks['far'][0]}, long: {marks['far'][1]} }};",
          '/** each a whole breath of the recording: `turn` where the breath in ends, `out` where the breath out begins */', 'export const BREATH_CUTS = ['] + [f'  {{ at: {a}, long: {l}, turn: {i}, out: {o} }},' for a, l, i, o in rows] + ['] as const;', '']
    (ROOT / 'chrono/src/austerlitz/cuts.ts').write_text('\n'.join(ts))
    use = {'br52': 'дыхание', 'br30': 'дыхание', 'br33': 'дыхание', 'muskbat': 'бой', 'muskmany': 'бой', 'distcan': 'бой', 'men': 'бой', 'fall': 'удар о землю', 'straw': 'стебель, трава', 'prairie': 'ветер', 'flut': 'знамя шевелится'}
    (ROOT / 'data/research/rights/austerlitz_sounds.json').write_text(json.dumps({'checked': '2026-12-29', 'sounds': [{'file': k + '.flac', 'item': 'https://archive.org/details/' + i, 'name': n, 'by': USC, 'rights': CC0, 'what': w, 'thing': t, 'used': [use[k]]} for k, (i, n, w, t) in SOURCES.items()]}, ensure_ascii=False, indent=1) + '\n')
    lic = ['Звуки сцены «Небо Аустерлица» ChronoGlobe (docs/audio/foley/austerlitz/lying.mp3)', '', 'Все звуки записаны микрофоном и отданы без условий (CC0 1.0); права прочитаны на странице каждой записи 29 декабря 2026.', 'Нарезка, шумоочистка и громкость: chrono/tools/austerlitz/heard.py. «Замена» значит, что записан похожий предмет, а не тот самый.', '']
    for k, (i, n, w, t) in SOURCES.items(): lic += [w, f'  {USC}', f'  https://archive.org/details/{i}  «{n}»', f'  CC0 1.0  {CC0}', f'  звучит как: {use[k]}' + ('' if t else ' (замена)'), '']
    (OUT / 'LICENSE.txt').write_text('\n'.join(lic))
    print(f'{at / SR:.1f} s, {(OUT / "lying.mp3").stat().st_size // 1024} KB, peak {abs(y).max():.2f}'); print('\n'.join(ts[3:]))
if __name__ == "__main__": main()
