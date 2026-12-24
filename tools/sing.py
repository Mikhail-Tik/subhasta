"""tools/sing.py — the song of a scene of 1:1, sung from the printed notes (board V-1).

What is sung: data/research/v93/<song>.json — every note and syllable copied from the page of the printed collection (book, page, leaf are in the file).
How it is made, offline, nothing sent anywhere, and the same every time:
  voices — RHVoice 1.8 (LGPL-2.1+) speaks each syllable; WORLD (pyworld, MIT) takes the voice apart, its vowel is held for the length of the
           note and its pitch is set to the note, with the slides, the unevenness and the late or early entry of a person who sings by a fire.
           Voices «Aleksandr», «Anna», «Elena», «Irina» come with RHVoice (LGPL-2.1+). No voice of a real person of the time is imitated.
  garmon — free reeds added up from their partials, two reeds a button a few cents apart (the rattle the witness heard), bellows, a bass and a
           chord button. The part of the garmon is ours: the page has voices only.
Nothing here is a recording of 1896: it is a reconstruction, and the scene says so.

  <venv>/bin/python tools/sing.py khodynka-1896     needs numpy, scipy, pyworld, soundfile; RHVoice-test and ffmpeg on the path
Writes docs/audio/khodynka-1896/{near,choir,field}.mp3 and song.json (where each part lies, when who sings, the words, licences)."""
import json, os, re, subprocess, sys, tempfile, zlib
from multiprocessing import Pool
import numpy as np
import pyworld as pw
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly, lfilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'data', 'research', 'v93')
OUT = os.path.join(ROOT, 'docs', 'audio', 'khodynka-1896')
SR, HOP = 24000, 5.0                      # samples a second; WORLD's frame, ms
STEP = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
VOWELS = 'аеёиоуыэюя'
TAKES = os.path.join(tempfile.gettempdir(), 'sing-takes')


def rng(name): return np.random.default_rng(zlib.crc32(name.encode()))


def midi(name, octave, sharps=(), flats=()): return 12 * (octave + 1) + STEP[name] + (1 if name in sharps else 0) - (1 if name in flats else 0)


def hz(m): return 440.0 * 2 ** ((m - 69) / 12)


# ———— the score: a verse is a list of syllables, each with its notes; the time is in eighths ————
def verse(line, sharps):
    out, t, open_ = [], 0.0, None
    for tok in line.split():
        if tok in '|/':
            continue
        if tok[0] == 'z':
            t += float(tok[1:]); continue
        syl, notes = tok.split(':') if ':' in tok else (None, tok)
        ns = []
        for n in notes.split(','):
            m = re.match(r'([A-G])(\d)([\d.]+)(\^?)$', n)
            ns.append([midi(m[1], int(m[2]), sharps), float(m[3]), bool(m[4])])
        if syl is None:
            out[-1]['notes'] += ns
        else:
            out.append({'syl': syl, 'at': t, 'notes': ns})
        t += sum(n[1] for n in ns)
    return out, t


class Time:
    """eighths to seconds: the tempo of the page, a hold of its own on each fermata, a breath between the verses"""
    def __init__(self, song):
        self.e = 60 / song['tempo'] / 2
        self.holds = []                   # (eighth from the beginning of the song, seconds added)
        self.start = []
        t = 0.0
        for k, line in enumerate(song['voices']['II']):
            sy, n = verse(line, song['sharps'])
            self.start.append(t)
            for s in sy:
                u = s['at']
                for (_, d, f) in s['notes']:
                    if f: self.holds.append((t + u + d * 0.6, 1.25 if k < 3 else 2.4))
                    u += d
            t += n
        self.end = t

    def __call__(self, eighth):
        s = eighth * self.e
        for at, more in self.holds:
            s += more * np.clip((eighth - at) / 0.5, 0, 1)
        return s


class Later:
    def __init__(self, clock, by): self.clock, self.by = clock, by
    def __call__(self, e): return self.by + self.clock(e)


# ———— the voice ————
def spoken(voice, syl):
    os.makedirs(TAKES, exist_ok=True)
    path = os.path.join(TAKES, f'{voice}-{zlib.crc32(syl.encode()):08x}.wav')
    if not os.path.exists(path):
        subprocess.run(['RHVoice-test', '-p', voice, '-r', '70', '-o', path], input=syl + '.', text=True, check=True, capture_output=True)
    x, sr = sf.read(path)
    if sr != SR: x = resample_poly(x, SR, sr)
    return x.astype(np.float64)


_cut = {}
def cut(voice, syl):
    """a syllable taken apart: its frames, where the vowel begins, its steady middle, where it ends"""
    key = (voice, syl)
    if key in _cut: return _cut[key]
    x = spoken(voice, syl)
    f0, t = pw.harvest(x, SR, f0_floor=70, f0_ceil=420, frame_period=HOP)
    f0 = pw.stonemask(x, f0, t, SR)
    sp = pw.cheaptrick(x, f0, t, SR); ap = pw.d4c(x, f0, t, SR)
    e = 10 * np.log10(sp.sum(1) + 1e-12)
    top = e.max(); live = np.where(e > top - 38)[0]
    a, b = live[0], live[-1] + 1
    logs = np.log(sp[:, 2:350:3] + 1e-12); logs = logs - logs.mean(1, keepdims=True)
    loud = np.where((f0 > 0) & (e > top - 7))[0]
    n_before = len(re.match(f'[^{VOWELS}]*', syl)[0]); n_after = len(re.search(f'[^{VOWELS}]*$', syl)[0])
    mid = loud[int(len(loud) * (0.55 if n_before else 0.4))]
    core = np.median(logs[max(a, mid - 3):mid + 4], 0)
    far = np.sqrt(((logs - core) ** 2).mean(1))
    lim = max(0.75, 1.9 * np.median(far[max(a, mid - 5):mid + 6]))
    i = mid
    while i > a and far[i] < lim and f0[i] > 0: i -= 1
    j = mid
    while j < b - 1 and far[j] < lim * 1.15 and f0[j] > 0: j += 1
    if not n_before: i = a
    if not n_after: j = b - 1
    _cut[key] = dict(sp=sp, ap=ap, v=f0 > 0, a=a, i=i, mid=mid, j=j, b=b, before=n_before, after=n_after)
    return _cut[key]


def warp(sp, k):
    """the same mouth, longer or shorter: the envelope read along a stretched axis of frequency"""
    if abs(k - 1) < 1e-3: return sp
    n = sp.shape[1]; at = np.clip(np.arange(n) / k, 0, n - 1); lo = np.floor(at).astype(int); hi = np.minimum(lo + 1, n - 1); w = at - lo
    return np.exp((1 - w) * np.log(sp[:, lo] + 1e-16) + w * np.log(sp[:, hi] + 1e-16))


BINS = pw.get_cheaptrick_fft_size(SR) // 2 + 1
FREQ = np.linspace(0, SR / 2, BINS)
def colour(kind, bright):
    """the open, forward sound of a voice that sings out of doors: a lift where the ear is keenest, less of the chest"""
    g = 7 * bright * np.exp(-((FREQ - 2900) / 750) ** 2) + 4 * bright * np.exp(-((FREQ - 1250) / 420) ** 2) - 5 * np.exp(-(FREQ / 170) ** 2)
    if kind == 'hum': g = g * 0 - 26 * np.clip((FREQ - 350) / 900, 0, 1)
    return 10 ** (g / 10)


def sing(syllables, clock, who, voice, shift=0, mouth=1.0, bright=1.0, late=0.0, loose=0.02, cents=7, vib=0.12, hum=False, length=None):
    """one person's part: syllables with their notes on the clock → sound"""
    r = rng(who); N = int(length * 1000 / HOP) + 200
    sp = np.full((N, BINS), 1e-13); ap = np.ones((N, BINS)); f0 = np.zeros(N); gain = np.zeros(N)
    pitch = np.zeros(N); off = r.normal(0, cents) / 100 * 0.6; last = None
    for s in syllables:
        c = cut(voice, 'му' if hum else s['syl'])
        ends, t = [], s['from'] + s['at']
        for (m, d, _) in s['notes']:
            ends.append((clock(t), clock(t + d), m + shift)); t += d
        jit = late + r.normal(0, loose)
        on = int((ends[0][0] + jit) * 1000 / HOP); offi = int((ends[-1][1] + jit) * 1000 / HOP)
        head, tail = c['i'] - c['a'], (c['b'] - c['j']) if c['after'] else 0
        head = min(head, 34); tail = min(tail, 22)
        a0 = max(0, on - head); body = max(6, offi - on - tail - 3)
        # the frames read: the consonant as spoken, the vowel's beginning as spoken, its middle held with a slow drift, the coda as spoken
        lead = min(c['mid'] - c['i'], body // 2)
        drift = np.cumsum(r.normal(0, 0.35, body)); drift -= np.linspace(0, drift[-1], body)
        room = max(2, min(8, (c['j'] - c['mid']) // 2))
        idx_v = np.concatenate([c['i'] + np.linspace(0, c['mid'] - c['i'], lead), np.clip(c['mid'] + 3 * np.sin(np.cumsum(r.normal(0.05, 0.03, body - lead))) + np.clip(drift[lead:], -room, room), c['i'], c['j'])])
        read = np.concatenate([np.arange(c['i'] - head, c['i']), idx_v, np.arange(c['j'], c['j'] + tail)])
        n = min(len(read), N - a0); read = read[:n]
        lo = np.floor(read).astype(int); hi = np.minimum(lo + 1, len(c['sp']) - 1); w = (read - lo)[:, None]
        frames = np.exp((1 - w) * np.log(c['sp'][lo] + 1e-16) + w * np.log(c['sp'][hi] + 1e-16))
        level = frames.sum(1); ref = np.median(c['sp'][max(c['i'], c['mid'] - 4):c['mid'] + 5].sum(1))
        keep = np.arange(n) - head; inside = (keep >= 0) & (keep < body)
        frames[inside] *= (ref / (level[inside] + 1e-12))[:, None] ** 0.8
        frames /= ref
        # a front vowel is bright by itself: it is lifted less, or a long «е» would ring like a wire
        sp[a0:a0 + n] = frames * colour('hum' if hum else 'open', bright * (0.35 if re.search('[еэиыю]', s['syl']) else 1.0)); ap[a0:a0 + n] = c['ap'][lo]
        voiced = c['v'][lo] | inside
        # the pitch: the note, reached by a slide from below or from the note before; a slow, small shake on what is held
        tt = np.arange(a0, a0 + n) * HOP / 1000 - jit
        p = np.full(n, float(ends[0][2]))
        for q, (x0, x1, m) in enumerate(ends):
            if q: p = p + (m - ends[q - 1][2]) * 1 / (1 + np.exp(-(tt - x0 - 0.01) / 0.018))
        scoop = (r.uniform(0.5, 1.6) if last is None else np.clip((last - ends[0][2]) * 0.55, -1.8, 1.8) * -1)
        p -= scoop * np.exp(-np.clip(tt - ends[0][0] + 0.02, 0, None) / 0.05)
        long_ = np.clip((tt - ends[-1][0] - 0.35) / 0.5, 0, 1)
        p += vib * long_ * np.sin(2 * np.pi * (5.2 + r.normal(0, 0.25)) * tt + r.uniform(0, 6))
        p += off + r.normal(0, cents) / 100 * 0.5
        wob = lfilter([0.04], [1, -0.96], r.normal(0, 1, n)); p += 0.8 * wob
        if ends[-1][1] - ends[-1][0] > 1.2: p -= 0.5 * np.clip((tt - ends[-1][1] + 0.28) / 0.28, 0, 1) ** 2     # the long note falls off at its end
        f0[a0:a0 + n] = np.where(voiced, hz(p), 0)
        env = np.ones(n); up = min(n, 5); env[:up] *= np.linspace(0, 1, up); dn = min(n, 9); env[-dn:] *= np.linspace(1, 0, dn)
        swell = 0.86 + 0.14 * np.sin(np.pi * np.clip((tt - ends[0][0]) / max(0.3, ends[-1][1] - ends[0][0]), 0, 1))
        long_env = 1 - 0.28 * np.clip((tt - ends[-1][0] - 0.9) / 2.6, 0, 1)                      # the breath runs out
        shim = 1 + 0.9 * lfilter([0.05], [1, -0.93], r.normal(0, 1, n))
        gain[a0:a0 + n] = env * swell * long_env * np.clip(shim, 0.6, 1.4) * s.get('loud', 1.0)
        last = ends[-1][2]
    sp = warp(sp, mouth)
    y = pw.synthesize(f0, np.ascontiguousarray(sp), np.ascontiguousarray(np.clip(ap, 1e-4, 1)), SR, HOP)
    g = np.interp(np.arange(len(y)) / SR * 1000 / HOP, np.arange(N), gain)
    y = y * g
    return norm(y[:int(length * SR)])


def norm(y, rms=0.1):
    act = np.abs(y) > 1e-4
    return y * rms / (np.sqrt((y[act] ** 2).mean()) + 1e-9) if act.any() else y


# ———— the garmon ————
def reed(m, dur, r, level=1.0, bass=False):
    n = int((dur + 0.05) * SR); t = np.arange(n) / SR
    f = hz(m + r.normal(0, 0.045)); y = np.zeros(n)
    for f1, amp in ((f, 1.0), (f * 2 ** ((9 if not bass else 5) / 1200), 0.8)):
        sag = 1 - 0.006 * np.exp(-t / 0.03)
        ph = 2 * np.pi * np.cumsum(f1 * sag) / SR + r.uniform(0, 6)
        for k in range(1, min(40, int(SR * 0.46 / f1)) + 1):
            a = k ** (-0.72 if not bass else -0.85) * (1 + 1.6 * np.exp(-((k * f1 - 1900) / 700) ** 2)) * (0.75 if k % 2 == 0 else 1) / (1 + (k * f1 / 3200) ** 2)
            y += amp * a * np.sin(k * ph + 0.6 * k * k / 40)
    buzz = lfilter([0.02], [1, -0.98], r.normal(0, 1, n)); y *= 1 + 0.9 * buzz * (r.random() < 0.55)
    env = np.minimum(1, t / 0.028) * np.minimum(1, np.maximum(0, (dur + 0.03 - t) / 0.035))
    y *= env * level
    c = min(n, int(0.012 * SR)); y[:c] += 0.5 * level * r.normal(0, 1, c) * np.exp(-np.arange(c) / 60)     # the button's click
    return y / 6


def put(buf, y, at):
    i = int(at * SR)
    if i < 0: y = y[-i:]; i = 0
    n = min(len(y), len(buf) - i)
    if n > 0: buf[i:i + n] += y[:n]


def garmon_song(song, clock, intro, length, who='garmonist'):
    r = rng(who); y = np.zeros(int(length * SR))
    def tune(k, base, level, second):
        parts = {v: verse(song['voices'][v][k], song['sharps'])[0] for v in ('II', 'I')}
        for v, lv in (('II', 1.0), ('I', 0.62)):
            if v == 'I' and not second: continue
            for s in parts[v]:
                u = s['at']
                for (m, d, _) in s['notes']:
                    a, b = clock(base + u), clock(base + u + d)
                    put(y, reed(m, max(0.07, (b - a) * (0.97 if d >= 1 else 0.9)), r, level * lv), a + r.normal(0.008, 0.008) + shift)
                    # a held note is turned round with its neighbour above: a player's habit, ours
                    if d >= 2 and v == 'II' and r.random() < 0.6: put(y, reed(m + 2, 0.09, r, level * 0.6), b - 0.17 + shift)
                    u += d
        total = verse(song['voices']['II'][k], song['sharps'])[1]
        for q in np.arange(0, total - 0.5, 2):       # the left hand: a bass on the beat, a chord after it
            on = [m for s in parts['II'] for (m, x0, x1) in spans(s) if x0 <= q + 0.01 < x1] or [62]
            pc = on[0] % 12
            root, chord = (45, (57, 61, 64)) if pc in (4, 1) else (43, (55, 59, 62)) if pc in (7, 11) else (50, (57, 62, 66))
            a = clock(base + q) + shift; half = clock(base + q + 1) + shift
            put(y, reed(root, (half - a) * 0.8, r, level * 0.75, True), a + r.normal(0, 0.01))
            for m in chord: put(y, reed(m, (half - a) * 0.55, r, level * 0.26), half + r.normal(0, 0.008))
    # alone first: the first verse, quietly; then with the singers
    whole, shift = clock, 0
    clock = Time({**song, 'voices': {v: [song['voices'][v][0]] for v in song['voices']}})
    tune(0, 0, 0.9, True)
    clock, shift = whole, intro
    for k in range(4): tune(k, whole.start[k], 0.62, True)
    wind = 0.82 + 0.18 * np.sin(2 * np.pi * np.arange(len(y)) / SR / 3.8)         # the bellows
    return y * wind


def spans(s):
    u = s['at']
    for (m, d, _) in s['notes']:
        yield m, u, u + d
        u += d


def garmon_dance(tune, bpm, rounds, who, down=0):
    r = rng(who); six = 60 / bpm / 4; notes = []
    for tok in tune['line'].replace('|', ' ').split(): notes.append((midi(tok[0], int(tok[1]), (), tune['flats']) + down, int(tok[2:])))
    total = sum(d for _, d in notes) * six; y = np.zeros(int((total * rounds + 0.4) * SR))
    for k in range(rounds):
        t = k * total
        for m, d in notes: put(y, reed(m, d * six * 0.86, r, 0.8), t + max(0, r.normal(0.004, 0.006))); t += d * six
        for b in range(24):
            f = [53, 53, 58, 53, 48, 48][(b // 2) % 6] + down; a = k * total + b * 4 * six
            put(y, reed(f - 12 if f > 52 else f, six * 1.6, r, 0.7, True), a)
            for m in (f, f + 4, f + 7): put(y, reed(m, six * 1.2, r, 0.22), a + 2 * six)
    return y


def band(y, lo, hi): return sosfilt(butter(2, [lo, hi], 'band', fs=SR, output='sos'), y)


# ———— the camp's murmur: many people speaking at once, no word to be made out ————
MURMUR = ['Все-таки предстояло провести ночь в ожидании праздника, запасались провизией', 'Шли в одиночку, семьями, компаниями, целыми артелями', 'Почти у каждого в руках узелок',
          'Кто лежит, кто сидит на корточках и задумчиво смотрит на огонь', 'Мальчишки перебегают от костра к костру', 'Со всех сторон прибывали новые и новые толпы', 'Около каждого костра свой лагерь',
          'Между идущими то тут, то здесь мелькали тележки продавцов кваса, пряников, орехов', 'Идут весело, широко размахивая руками']
def murmur(seconds):
    r = rng('murmur'); n = int(seconds * SR); y = np.zeros(n)
    takes = [spoken_line(v, t) for v in ('aleksandr', 'anna', 'elena', 'irina') for t in MURMUR]
    for k in range(150):
        x = takes[r.integers(len(takes))]; q = r.integers(82, 122)
        x = resample_poly(x, 100, int(q)); at = r.integers(n)
        g = 0.25 + 0.75 * r.random() ** 2; seg = np.zeros(n); m = min(len(x), n)
        idx = (at + np.arange(m)) % n; seg[idx] = x[:m]                # laid round the loop, so it has no seam
        y += g * seg
    y = np.concatenate([y, y, y]); y = band(y, 160, 1900)[n:2 * n]
    return norm(y, 0.08)


def spoken_line(voice, text): return norm(spoken(voice, text), 0.1)


def main(scene):
    song = json.load(open(os.path.join(DATA, 'kama.json'), encoding='utf8')); dance = json.load(open(os.path.join(DATA, 'kamarinskaya.json'), encoding='utf8'))
    clock = Time(song)
    alone = Time({**song, 'voices': {v: [song['voices'][v][0]] for v in song['voices']}})
    intro = alone(26) + 0.35
    end = intro + clock(clock.end); length = end + 0.8
    late = Later(clock, intro)
    def part(v, only=None):
        out = []
        for k in range(4):
            sy, _ = verse(song['voices'][v][k], song['sharps'])
            for s in sy:
                lead = v == 'II' and s['at'] < LEAD[k] - 1e-6
                if only == 'lead' and v != 'II': continue
                if only == 'choir' and lead: continue
                out.append({**s, 'from': clock.start[k], 'loud': [0.8, 1.0, 0.95, 1.05][k]})
        return out
    # where the leader's own line ends and the chorus takes the song up, eighths of each verse (the page's «Запевъ», «Хоръ»)
    global LEAD
    LEAD = [8, 12, 12, 12]
    lead = dict(shift=-12, length=length)
    jobs = {'tenor': (sing, (part('II'), late, 'tenor', 'aleksandr'), dict(lead, mouth=1.07, bright=1.25, loose=0.012, cents=4, vib=0.24)),
            'hum': (sing, ([{**s, 'from': 0} for s in verse(song['voices']['II'][0], song['sharps'])[0]], alone, 'garmonist-hum', 'aleksandr'), dict(lead, mouth=0.95, bright=0, hum=True)),
            'garmon': (garmon_song, (song, clock, intro, length), {}), 'murmur': (murmur, (18,), {}),
            'd1': (garmon_dance, (dance, 126, 2, 'far-1'), {}), 'd2': (garmon_dance, (dance, 112, 1, 'far-2', -5), {})}
    MEN = (('starik', 'III', 0, 0.92, 0.7, 0.05, 1.0), ('muzhik-2', 'III', 0, 0.97, 1.0, 0.02, 0.9), ('muzhik-3', 'II', -12, 1.0, 1.0, 0.03, 0.8), ('muzhik-4', 'II', -12, 1.05, 0.8, 0.07, 0.6), ('muzhik-5', 'I', -12, 1.09, 1.3, 0.0, 0.75))
    WOMEN = (('slushatelnitsa', 'anna', 'II', 1.0, 1.2, 0.02, 1.0), ('baba-2', 'elena', 'I', 1.03, 1.1, 0.04, 0.7), ('baba-3', 'irina', 'I', 0.98, 1.2, 0.0, 0.7))
    for w, v, sh, m, b, d, _ in MEN: jobs[w] = (sing, (part(v, 'choir'), late, w, 'aleksandr'), dict(shift=sh, mouth=m, bright=b, late=d, loose=0.024, cents=9, length=length))
    for w, voice, v, m, b, d, _ in WOMEN: jobs[w] = (sing, (part(v, 'choir'), late, w, voice), dict(mouth=m, bright=b, late=d, loose=0.022, cents=8, length=length))
    for syl in {s['syl'] for v in ('II', 'I', 'III') for s in part(v)} | {'му'}:
        for voice in ('aleksandr', 'anna', 'elena', 'irina'): spoken(voice, syl)
    with Pool(4) as pool:
        got = {k: pool.apply_async(f, a, kw) for k, (f, a, kw) in jobs.items()}; got = {k: v.get() for k, v in got.items()}
    tenor, g, humming, d1, d2 = got['tenor'], got['garmon'], got['hum'], got['d1'], got['d2']
    men = sum(j[-1] * got[j[0]] for j in MEN); women = sum(j[-1] * got[j[0]] for j in WOMEN)
    near_g = norm(g, 0.085) + 0.18 * humming
    stems = {'near': {'garmon': near_g, 'tenor': norm(tenor, 0.1)}, 'choir': {'men': norm(men, 0.11), 'women': norm(women, 0.1)}}
    stems['field'] = {'murmur': got['murmur'], 'dance': norm(band(d1, 180, 4200), 0.08), 'dance2': norm(band(d2, 180, 4200), 0.08)}
    os.makedirs(OUT, exist_ok=True)
    parts = {}
    for f, group in stems.items():
        out, t = [np.zeros(int(0.25 * SR))], 0.25
        for name, y in group.items():
            peak = np.abs(y).max(); y = np.tanh(y / max(peak, 1e-9) * 1.25) / np.tanh(1.25) * min(0.9, peak * 1.0 if peak < 0.9 else 0.9)
            parts[name] = {'file': f + '.mp3', 'at': round(t, 4), 'seconds': round(len(y) / SR, 4)}
            out += [y, np.zeros(int(0.35 * SR))]; t += len(y) / SR + int(0.35 * SR) / SR
        wav = os.path.join(TAKES, f + '.wav'); sf.write(wav, np.concatenate(out), SR)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-c:a', 'libmp3lame', '-b:a', '56k' if f != 'field' else '40k', '-ar', str(SR), '-ac', '1', '-map_metadata', '-1', os.path.join(OUT, f + '.mp3')], check=True)
    def when(k, a, b): return [round(late(clock.start[k] + a), 2), round(late(clock.start[k] + b), 2)]
    ends = [verse(song['voices']['II'][k], song['sharps'])[1] for k in range(4)]
    lines = []
    for k in range(4):
        close = ends[k] - (2 if k < 3 else 0)
        lines += [{'who': 'tenor', 'when': when(k, 0, LEAD[k]), 'text': song['text'][k]['lead']}, {'who': 'choir', 'when': when(k, LEAD[k], close), 'text': song['text'][k]['choir']}]
    json.dump({'scene': scene, 'song': song['id'], 'seconds': round(length, 2), 'intro': round(intro, 2), 'parts': parts, 'lines': lines,
               'made': 'Реконструкция по нотам, tools/sing.py: голоса RHVoice 1.8 «Aleksandr», «Anna», «Elena», «Irina» (LGPL-2.1+), пение — WORLD (pyworld, MIT); гармонь синтезирована, её партия наша.'},
              open(os.path.join(OUT, 'song.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    if '--stems' in sys.argv:
        for group in stems.values():
            for n, y in group.items(): sf.write(os.path.join(TAKES, n + '.wav'), y, SR)
        L = int(length * SR); mix = 0.8 * near_g[:L] + 0.9 * norm(tenor, 0.1)[:L] + 0.7 * norm(men, 0.11)[:L] + 0.55 * norm(women, 0.1)[:L]
        sf.write(os.path.join(TAKES, 'mix.wav'), mix / np.abs(mix).max() * 0.9, SR)
    print('seconds %.1f, intro %.1f' % (length, intro), {f: os.path.getsize(os.path.join(OUT, f + '.mp3')) for f in stems})


if __name__ == '__main__': main(sys.argv[1] if len(sys.argv) > 1 and sys.argv[1][0] != '-' else 'khodynka-1896')
