#!/usr/bin/env python3
"""The shared kit of recorded sounds (lane V): cuts single strikes and beds out of microphone recordings that are in the public
domain or CC0, and writes docs/audio/foley/ (strikes.mp3, beds.mp3, foley.json, LICENSE.txt) and data/research/rights/sounds.json.

    python3 chrono/tools/foley.py <folder with the recordings>          (numpy, scipy, soundfile, ffmpeg)

Nothing here is computed as a sound: every clip is a recording, cut, filtered or slowed. What is cut
from what stands in KIT, and the page of every recording, with its rights as they stand there, in SOURCES."""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, resample_poly, sosfiltfilt, stft, istft

SR = 48000
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
OUT = os.path.join(ROOT, 'docs', 'audio', 'foley')
PD, CC0 = 'https://creativecommons.org/publicdomain/mark/1.0/', 'https://creativecommons.org/publicdomain/zero/1.0/'
USC = 'звуковой архив USC (Sunset Editorial, Red Library), оцифровка Крейга Смита (Craig Smith)'
# local name: (archive.org item, file on it, who recorded it, rights link on the item's page, what it is)
SOW = 'Ээро Юли-Ваккури и Йессе Сипола (Ore.e Refineries), кузница Сиполы под Турку, 2017', PD
SOURCES = {
    'sow/58_forge_1-coal-burning_8bar.wav': ('sow-blacksmith-ed1', 'forge/58_forge_1-coal-burning_8bar.wav', *SOW, 'уголь горит в кузнечном горне'),
    'sow/60_forge_coal-burning-fan-close_4bar.wav': ('sow-blacksmith-ed1', 'forge/60_forge_coal-burning-fan-close_4bar.wav', *SOW, 'уголь горит в кузнечном горне под дутьём, вблизи'),
    'sow/55_forge_1-adding-coal_1bar.wav': ('sow-blacksmith-ed1', 'forge/55_forge_1-adding-coal_1bar.wav', *SOW, 'в горн подсыпают уголь'),
    'kamin2.x': ('aporee_51595_58876', None, 'Hoerma, Нойфен, 2020', PD, 'камин: треск'),
    'fire945.flac': ('aporee_60408_69386', None, 'Piotrek Zyla, 1 декабря 2022', PD, 'камин вблизи'),
    'roar.flac': ('SSE_Library_FIRE', 'FIREBurn_Fire burning with rumble; without crackle_CS_USC.flac', USC, CC0, 'ровный гул огня'),
    'mattress.src': ('aporee_64564_74510', 'pumper.mp3', 'maciej janasik, Барселона, 14 июня 2024', PD, 'насосом надувают матрас'),
    'tools_stone.flac': ('Red_Library_Tools', 'R26-21-Metal Hand Tools on Stone.flac', USC, CC0, 'железный инструмент по камню'),
    'metalstone.wav': ('SSE_Library_METAL', 'METLCrsh_Heavy metal objets crashing on stone floor;_CS_USC.flac', USC, CC0, 'тяжёлый металл на каменном полу'),
    'miscmetal.wav': ('SSE_Library_METAL', 'METLImpt_Misc metal hitting metal; good tone; bad_CS_USC.flac', USC, CC0, 'металл о металл'),
    'slide.flac': ('SSE_Library_METAL', 'METLFric_Sliding metal scrapes_CS_USC.flac', USC, CC0, 'металл скользит'),
    'sortcups.src': ('aporee_66902_77410', 'cupsror.mp3', 'maciej janasik, Познань, 21 января 2025', PD, 'на кухне разбирают кружки'),
    'crunch.flac': ('Red_Library_Foley_Props_4', 'R04-38-Crackling and Crunching.flac', USC, CC0, 'хруст'),
    'pour1.flac': ('Red_Library_Water_2', 'R29-25-Pouring Water into Bottles.flac', USC, CC0, 'воду льют в бутыли'),
    'glasslab.flac': ('aporee_70353_82019', None, 'collettivocromocinque, мастерская стекла Элизы Бонифачо, Куорнье', PD, 'работа в мастерской стекла'),
    'glassbreak.flac': ('SSE_Library_GLASS', 'GLASCrsh_Small glass breaks_CS_USC.flac', USC, CC0, 'мелкое стекло бьётся и сыплется'),
    'airhiss.flac': ('SSE_Library_WATER', 'WATRStm_Steam or air hissing_CS_USC.flac', USC, CC0, 'шипение пара или воздуха'),
    'sn_alaska.src': ('aporee_70982_82777', 'STE07820260219224727.flac', 'isaiahbowenkarlyn, водохранилище Кабин-Крик, Аляска, 18 февраля 2026', PD, 'шаги по снегу на льду'),
    'cloth2.flac': ('Red_Library_Foley_Props_3', 'R26-10-Shaking Heavy Cloth.flac', USC, CC0, 'встряхивают тяжёлую ткань'),
    'musket.flac': ('SSE_Library_GUNS', 'GUNAntq_Musket shots_CS_USC.flac', USC, CC0, 'выстрелы из мушкета'),
    'flint.flac': ('SSE_Library_GUNS', 'GUNAntq_Flintlock fire_CS_USC.flac', USC, CC0, 'выстрел из кремнёвого ружья'),
    'wi_blizz.src': ('aporee_59354_68115', 'blizzardplane.flac', 'alas23/sala, Грибеляй, Литва, 4 марта 2023', PD, 'метель'),
    'br1.flac': ('Red_Library_Voices_Men_1', 'R15-52-Man Breathing In and Out.flac', USC, CC0, 'мужчина вдыхает и выдыхает'),
    'pen.flac': ('Red_Library_Foley_Props_1', 'R09-64-Pen or Tape Scratches.flac', USC, CC0, 'царапанье пера'),
}
L = lambda f, t, d, rate=1., lo=60, hi=None, fade=None, soft=False: dict(f=f, t=t, d=d, rate=rate, lo=lo, hi=hi, fade=fade, soft=soft)
C, T, A = 'sortcups.src', 'tools_stone.flac', 'mattress.src'
HEARTH, BLOWN, HEAP = 'sow/58_forge_1-coal-burning_8bar.wav', 'sow/60_forge_coal-burning-fan-close_4bar.wav', 'sow/55_forge_1-adding-coal_1bar.wav'
# One strike is one recording: nothing is laid over anything (29 Dec 2026, the author's ear: «режет слух», look for the thing itself).
# kind: (what the hand does, 'thing' = the very thing recorded, 'like' = another thing in its place, what was recorded, [takes])
KIT = {
    'tongs-up': ('щипцы сняли с камня', 'thing', 'железный ручной инструмент по камню', [L(T, t, d, fade=f) for t, d, f in ((14.02, .16, .05), (17.07, .24, .07), (13.94, .08, .04), (2.24, .30, .12), (20.19, .36, .12))]),
    'tongs-down': ('щипцы положили на камень', 'thing', 'железо упало на каменный пол', [L('metalstone.wav', 3.90, .55, .92, fade=.13), L('metalstone.wav', 2.19, .55, .92, fade=.13), L(T, 24.45, .4, fade=.08), L(T, 16.30, .12, fade=.05), L(T, 17.88, .3, fade=.08)]),
    'grip': ('губки щипцов взяли сосуд', 'like', 'железо о железо; нужно железо по глине', [L('miscmetal.wav', t, .25, .9, fade=.05) for t in (21.80, 25.00, 28.39, 30.30, 32.07, 34.49)]),
    'pot-stone': ('горшок стал на камень', 'like', 'керамическую кружку ставят на полку', [L(C, t, d, .94, fade=.07) for t, d in ((36.16, .17), (39.16, .15), (42.53, .12), (22.30, .25), (20.20, .2))]),
    'pot-coals': ('горшок сел в угли', 'like', 'уголь сыплется в кузнечный горн; нужен глиняный горшок, который ставят в угли', [L(HEAP, t, d, lo=90, fade=f) for t, d, f in ((.40, .42, .16), (.80, .40, .14), (1.20, .30, .10), (.21, .20, .06), (1.52, .34, .08))]),
    'coal': ('треснул уголь', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', 'cracks'),
    'bellows': ('мехи: выдох и вдох', 'like', 'ножной насос для матраса; нужны кузнечные мехи', [L(A, t, 1.04, .92, 70, 9000, soft=True) for t in (101.05, 102.12, 103.18, 104.25, 105.35, 106.42)]),
    'glass': ('взяли или поставили стекло', 'thing', 'стекло в мастерской стекла', [L('glasslab.flac', t, d, fade=.06, hi=12000) for t, d in ((98.15, .35), (109.31, .16), (110.98, .3), (449.02, .19), (523.23, .16), (554.35, .35), (592.83, .17))]),
    'scrape': ('металл повели по металлу', 'like', 'металл скользит', [L('slide.flac', t, .32, 1.1, 200, fade=.09) for t in (.85, 3.3, 6.15, 8.8, 11.2, 13.6)]),
    'scratch': ('перо по бумаге', 'thing', 'царапанье пера', 'pen'),
    'crack': ('сосуд лопнул', 'thing', 'мелкое стекло бьётся и сыплется', [L('glassbreak.flac', a, 1.2, fade=.4) for a in (3.66, 13.72, 9.92)]),
}
# a drop of molten glass on marble: no recording, and by itself it is all but silent, so the kit has none (see chrono/SOUND.md)
# beds: kind: (what it is, thing or like, what was recorded, file, start, seconds, lo, hi)
BEDS = {
    'coals': ('угли тлеют и потрескивают', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', HEARTH, 0.05, 11.0, 90, None),
    'coals-near': ('жар вблизи', 'like', 'уголь в кузнечном горне; в печи Ломоносова уголь древесный', HEARTH, 13.0, 9.6, 120, None),
    'draught': ('гул углей под мехами', 'like', 'ровный гул огня', 'roar.flac', 19.2, 9.6, 50, 2500),
    'pour': ('жидкость льётся в сосуд', 'thing', 'воду льют в бутыль', 'pour1.flac', 7.6, 3.6, 150, None),
    'pour-2': ('жидкость льётся в сосуд, вторая', 'thing', 'воду льют в бутыль', 'pour1.flac', 21.6, 3.4, 150, None),
    'grains': ('сыплется стеклянная крошка', 'thing', 'осколки стекла сыплются', 'shards', 0, 3.0, 1800, None),
    'hiss': ('воздух уходит через узкое горло', 'like', 'пар или воздух под давлением', 'airhiss.flac', 8.0, 3.0, 400, None),
}
SNOW = ((53.31, .54), (47.83, .60), (52.37, .40), (43.18, .41), (54.73, .60), (49.27, .60), (41.05, .60), (22.59, .49), (11.75, .52), (45.29, .58), (41.74, .57), (13.16, .52))
CLOTH = 'cloth2.flac'
DUEL = {
    'snow': ('шаг по снегу', 'thing', 'шаги по снегу на замёрзшем водохранилище, около −7 °C', [L('sn_alaska.src', t, .68, lo=70) for t, _ in SNOW]),
    'cloth': ('тяжёлая ткань: полу отвели, шинель легла', 'thing', 'встряхивают тяжёлую ткань', [L(CLOTH, t, d, fade=.25) for t, d in ((.52, .40), (4.87, .40), (6.01, .36), (7.19, .42), (8.98, .38), (11.42, .42), (14.76, .40))]),
    'rustle': ('рука в рукаве, шинель снимают', 'thing', 'тяжёлая ткань в руках', [L(CLOTH, t, d, soft=True) for t, d in ((15.80, 1.5), (20.26, 1.7), (29.56, 1.6), (32.63, 1.6), (39.59, 1.5))]),
    'breath-in': ('вдох', 'thing', 'мужчина вдыхает у микрофона', [L('br1.flac', t, d, lo=180, hi=9000, soft=True) for t, d in ((1.62, 1.08), (5.04, .98), (8.26, 1.16))]),
    'breath-out': ('выдох', 'thing', 'мужчина выдыхает у микрофона', [L('br1.flac', t, d, lo=180, hi=9000, soft=True) for t, d in ((2.74, 1.0), (6.08, 1.0), (9.56, 1.3))]),
    'shot': ('выстрел', 'like', 'выстрелы из мушкета и кремнёвого ружья чёрным порохом; нужен капсюльный дуэльный пистолет', [L('musket.flac', .0, 3.2, lo=30), L('flint.flac', .115, 1.8, lo=30)]),
}
DUEL_BEDS = {
    'wind': ('ветер в открытом поле зимой', 'thing', 'метель, Грибеляй, 4 марта 2023', 'wi_blizz.src', 76.0, 17.4, 60, None),
}
PACKS = {'forge': ('', KIT, BEDS), 'duel': ('duel/', DUEL, DUEL_BEDS)}      # folder under docs/audio/foley/, strikes, beds
cache = {}
def load(src, f):
    if f not in cache:
        with tempfile.TemporaryDirectory() as d:
            w = os.path.join(d, 'a.wav'); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(src, f), '-ar', str(SR), w], check=True)
            cache[f] = sf.read(w, always_2d=True)[0].mean(1)
    return cache[f]
def band(x, lo, hi):
    if lo: x = sosfiltfilt(butter(2, lo, 'high', fs=SR, output='sos'), x)
    if hi: x = sosfiltfilt(butter(2, hi, 'low', fs=SR, output='sos'), x)
    return x
def quieten(x, noise, most=12.):
    """the hiss of an old tape taken down by at most `most` dB, by the noise heard just before the strike"""
    if len(noise) < 2048: return x
    n = np.sqrt((abs(stft(noise, SR, nperseg=512)[2]) ** 2).mean(1))[:, None]
    _, _, Z = stft(x, SR, nperseg=512); g = np.clip(1 - (1.6 * n / (abs(Z) + 1e-9)) ** 2, 10 ** (-most / 20), 1)
    return istft(Z * g, SR, nperseg=512)[1][:len(x)]
def layer(src, l):
    x = load(src, l['f']); a = int(l['t'] * SR); n = int(l['d'] * SR)
    y = quieten(np.r_[x[a:a + n], np.zeros(512)], x[max(0, a - 9600):max(0, a - 960)])[:n]
    if l['rate'] != 1: y = resample_poly(y, 100, round(100 * l['rate']))
    y = band(y, l['lo'], l['hi'])
    if not l['soft']:                                  # the blow is heard in the frame of the touch: what swells before it is cut
        e = np.sqrt(np.convolve(y ** 2, np.ones(96) / 96, 'same')); on = int(np.argmax(e > e.max() * .5)); y = y[max(0, on - 72):]
    if l['fade']:
        p = min(int(np.argmax(abs(y) > abs(y).max() * .9)), int(.09 * SR)); t = (np.arange(len(y)) - p).clip(0) / SR; y = y * np.exp(-t / l['fade'])
    y[:48] *= np.linspace(0, 1, 48); k = int(len(y) * (.12 if l['soft'] else .45)); y[-k:] *= np.cos(np.linspace(0, np.pi / 2, k)) ** 2      # nothing recorded ends at a cut
    return y / (loud(y) + 1e-9)
def loud(y, w=2400):
    p = np.convolve(y ** 2, np.ones(w) / w); return float(np.sqrt(p.max()))
def cracks(src, n=9):
    """single cracks that stand clear in the burning forge"""
    got = []
    for f in (HEARTH, BLOWN):
        x = band(load(src, f), 700, None); h = 96; m = len(x) // h; e = 20 * np.log10(abs(x[:m * h].reshape(m, h)).max(1) + 1e-7); base = np.median(e)
        for k in np.argsort(-e)[:400]:
            if k < 60 or k > m - 80 or e[k] - base < 16 or e[k - 25:k - 3].max() > e[k] - 13 or e[k + 25:k + 60].max() > e[k] - 13: continue
            if any(g[1] == f and abs(g[2] - k * h) < SR for g in got): continue
            got.append((e[k] - base, f, int(k * h)))
    pick = sorted([g for g in got if g[1] == BLOWN], reverse=True)[:5]; pick += sorted([g for g in got if g[1] == HEARTH], reverse=True)[:n - len(pick)]
    return [L(f, round(p / SR - .012, 3), .13, lo=250, fade=.022) for _, f, p in pick]
def pen(src):
    x = band(load(src, 'pen.flac'), 800, None); h = 480; e = abs(x[:len(x) // h * h].reshape(-1, h)).max(1); out = []
    for k in np.argsort(-e):
        if all(abs(k - q) > 22 for q in out) and 3 < k < len(e) - 16: out.append(int(k))
        if len(out) == 6: break
    return [L('pen.flac', k * h / SR - .02, .13, lo=900, fade=.05) for k in out]
def loop(x, n, xf):
    """n samples that run on into themselves: the end is laid over what comes before the start"""
    y = x[xf:xf + n].copy(); r = np.linspace(0, 1, xf); y[-xf:] = y[-xf:] * np.cos(r * np.pi / 2) + x[:xf] * np.sin(r * np.pi / 2); return y
def shards(src, n, xf):
    x = load(src, 'glassbreak.flac'); parts = [x[int(a * SR):int((a + d) * SR)] for a, d in ((4.05, 1.1), (14.15, 1.2), (2.45, .9), (5.0, .5))]
    out = np.zeros(n + 2 * xf + SR); at = 0; f = 4800
    for p in parts * 2:
        p = p / (np.sqrt((p ** 2).mean()) + 1e-9); env = np.sqrt(np.convolve(p ** 2, np.ones(9600) / 9600, 'same') + .02); p = p / env; w = np.ones(len(p)); w[:f] = np.linspace(0, 1, f); w[-f:] = w[:f][::-1]
        if at + len(p) > len(out): break
        out[at:at + len(p)] += p * w; at += len(p) - f
    return out[2400:]
def mp3(path, y, rate):
    with tempfile.TemporaryDirectory() as d:
        w = os.path.join(d, 'a.wav'); sf.write(w, y, SR, subtype='PCM_24')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', w, '-ac', '1', '-b:a', rate, '-map_metadata', '-1', path], check=True)

def pack(src, out, KIT, BEDS, used):
    os.makedirs(out, exist_ok=True); man = {'strikes': {}, 'beds': {}}; buf = [np.zeros(4800)]; at = 4800
    GAP = 4800
    for k, (what, true, rec, v) in KIT.items():
        v = cracks(src) if v == 'cracks' else pen(src) if v == 'pen' else v; rows = []
        for l in v:
            y = layer(src, l); y *= min(10 ** (-15 / 20) / loud(y), .84 / abs(y).max())
            rows.append([round(at / SR, 4), round(len(y) / SR, 4)]); buf += [y, np.zeros(GAP)]; at += len(y) + GAP
            used.setdefault(l['f'], set()).add(k)
        man['strikes'][k] = {'what': what, 'true': true, 'recorded': rec, 'at': rows}
    mp3(os.path.join(out, 'strikes.mp3'), np.concatenate(buf), '192k')
    buf, at, wrap = [np.zeros(2400)], 2400, SR // 4
    for k, (what, true, rec, f, t, d, lo, hi) in BEDS.items():
        n = int(d * SR); xf = int(min(1.2, d / 5) * SR)
        x = shards(src, n, xf) if f == 'shards' else load(src, f)[int(t * SR):int(t * SR) + n + xf + 10]
        x = band(x, lo, hi); y = loop(x, n, xf); y *= 10 ** (-23 / 20) / np.sqrt((y ** 2).mean())
        big = abs(y) > .4; y = np.where(big, np.sign(y) * (.4 + .3 * np.tanh((abs(y) - .4) / .3)), y)
        man['beds'][k] = {'what': what, 'true': true, 'recorded': rec, 'at': [round((at + wrap) / SR, 4), round(n / SR, 4)]}
        buf += [y[-wrap:], y, y[:wrap], np.zeros(2400)]; at += n + 2 * wrap + 2400; used.setdefault('glassbreak.flac' if f == 'shards' else f, set()).add(k)
    mp3(os.path.join(out, 'beds.mp3'), np.concatenate(buf), '160k')
    json.dump(man, open(os.path.join(out, 'foley.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
    print(out.split('audio/')[1], {k: len(v['at']) for k, v in man['strikes'].items()}, [os.path.getsize(os.path.join(out, f)) // 1024 for f in ('strikes.mp3', 'beds.mp3')], 'KB')

def main(src):
    used = {}
    for sub, kit, beds in PACKS.values(): pack(src, os.path.join(OUT, sub), kit, beds, used)
    ALL = {k: v for _, a, b in PACKS.values() for k, v in {**a, **b}.items()}
    rows = [{'file': f, 'item': f'https://archive.org/details/{SOURCES[f][0]}', 'name': SOURCES[f][1], 'by': SOURCES[f][2], 'rights': SOURCES[f][3], 'what': SOURCES[f][4], 'used': sorted(ks)} for f, ks in sorted(used.items())]
    json.dump({'checked': '2026-12-29', 'sounds': rows}, open(os.path.join(ROOT, 'data', 'research', 'rights', 'sounds.json'), 'w'), ensure_ascii=False, indent=1)
    with open(os.path.join(OUT, 'LICENSE.txt'), 'w') as o:
        o.write('Общий набор живых звуков ChronoGlobe (docs/audio/foley/)\n\nВсе звуки записаны микрофоном. Записи в общественном достоянии (Public Domain Mark) или отданы без условий (CC0);\nправа прочитаны на странице каждой записи 29 декабря 2026. Нарезка, сведение и громкость: chrono/tools/foley.py.\nКаждый удар взят из одной записи, ничто ни на что не наложено. Помета «замена» значит, что записан похожий предмет, а не тот самый.\n\n')
        for r in rows: o.write(f"{r['what']}\n  {r['by']}\n  {r['item']}" + (f"  «{r['name']}»" if r['name'] else '') + f"\n  {'CC0 1.0' if 'zero' in r['rights'] else 'Public Domain Mark 1.0'}  {r['rights']}\n  звучит как: {', '.join(ALL[k][0] + (' (замена)' if ALL[k][1] == 'like' else '') for k in r['used'])}\n\n")

if __name__ == '__main__': main(sys.argv[1])
