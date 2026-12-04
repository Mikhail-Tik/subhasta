"""tools/narrate.py — the narrator's voice for a battle on the ground at 1:1: one short recording a phase, in Russian and English.

What is read:
  Russian — the phase's own text in the cartridge (chrono/src/data/eras/1812/battles.generated.json), word for word, with
            abbreviations, initials and ordinal numbers spelt out for the ear (ок. → около, «А. И. Горчаков» → «Горчаков»);
  English — the editorial translation in data/research/v44/narration_<battle>.json («перевод редакции»).
What reads it (both synthesised here, offline, nothing sent anywhere):
  Russian — RHVoice 1.8 (LGPL-2.1+), voice «Aleksandr HQ» by Artem Plaksin, licence CC BY-SA 4.0
            (Ubuntu packages rhvoice, rhvoice-russian; the licence is in the voice's README and the package's copyright file).
            CC BY-SA: the recordings are credited and shared under the same licence.
  English — Kokoro-82M v1.0 (Apache-2.0) through kokoro-onnx 0.4.9 (MIT), voice «bm_george», int8 model
            (github.com/thewh1teagle/kokoro-onnx, release model-files-v1.0).
Writes docs/audio/<battle>/{ru,en}/NN.mp4 (AAC in MP4, mono: a type every browser plays and the artifacts serve) and docs/audio/<battle>/narration.json (the texts, the voices, the
licences, the files), read by the ground view (chrono/src/field3d/narrator.ts).

  python3 -I tools/narrate.py <kokoro-python> <kokoro-model-dir>
    <kokoro-python>     a Python with kokoro-onnx==0.4.9 and soundfile installed (a venv)
    <kokoro-model-dir>  holds kokoro-v1.0.int8.onnx and voices-v1.0.bin
"""
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BATTLE = 'borodino'
CART = os.path.join(ROOT, 'chrono', 'src', 'data', 'eras', '1812', 'battles.generated.json')
TEXTS = os.path.join(ROOT, 'data', 'research', 'v44', 'narration_%s.json' % BATTLE)
OUT = os.path.join(ROOT, 'docs', 'audio', BATTLE)
FFMPEG = os.environ.get('FFMPEG', '/usr/local/bin/ffmpeg')

VOICES = {
    'ru': {'name': 'Aleksandr HQ', 'engine': 'RHVoice 1.8 (LGPL-2.1+)', 'author': 'Artem Plaksin', 'licence': 'CC BY-SA 4.0',
           'url': 'https://creativecommons.org/licenses/by-sa/4.0/'},
    'en': {'name': 'bm_george', 'engine': 'Kokoro-82M v1.0 через kokoro-onnx 0.4.9', 'author': 'hexgrad (Kokoro); thewh1teagle (kokoro-onnx)',
           'licence': 'Apache-2.0', 'url': 'https://www.apache.org/licenses/LICENSE-2.0'},
}

# ordinal numbers as the ear wants them: the case is read from the ending the text gives
ORD = {1: 'перв', 2: 'втор', 3: 'трет', 4: 'четвёрт', 5: 'пят', 6: 'шест', 7: 'седьм', 8: 'восьм', 17: 'семнадцат', 18: 'восемнадцат', 27: 'двадцать седьм'}
END = {'й': 'ый', 'го': 'ого', 'м': 'ым', 'ю': 'ую', 'му': 'ому'}
FIXED = [('7½', 'семь с половиной'), ('ок. ', 'около '), (' тыс.', ' тысяч'), ('Около 14:30', 'Около половины третьего'),
         ('17-й дивизии', 'семнадцатой дивизии'), ('26 августа (7 сентября)', '26 августа, по новому стилю 7 сентября'),
         ('27 августа (8 сентября)', '27 августа, по новому стилю 8 сентября'), ('(', ', '), (')', ', '), ('д’Орнано', 'д-Орнано')]


def speech_ru(t):
    for a, b in FIXED:
        t = t.replace(a, b)
    t = re.sub(r'\b[А-ЯЁ]\.\s?(?:[А-ЯЁ]\.\s?)?(?=[А-ЯЁ][а-яё])', '', t)          # initials before a surname

    def ordinal(m):
        n, e = int(m.group(1)), m.group(2)
        stem = ORD.get(n)
        if not stem:
            return m.group(0)
        if n == 3:
            return {'й': 'третий', 'го': 'третьего', 'м': 'третьим', 'ю': 'третью', 'му': 'третьему'}[e]
        if e == 'й' and stem.endswith(('втор', 'шест', 'седьм', 'восьм')):
            return stem + 'ой'
        return stem + END[e]
    t = re.sub(r'(\d+)-(й|го|м|ю|му)\b', ordinal, t)
    t = re.sub(r'\s+,', ',', re.sub(r',\s*,', ',', re.sub(r'\s+', ' ', t))).strip()
    t = re.sub(r',\s*([.;])', r'\1', t)
    return t[:1].upper() + t[1:]


def encode(wav, out):
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', wav, '-af', 'loudnorm=I=-18:TP=-2', '-ac', '1', '-ar', '24000',
                    '-c:a', 'aac', '-b:a', '40k', '-f', 'mp4', out], check=True)
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', out],
                                check=True, capture_output=True, text=True).stdout.strip())


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        raise SystemExit(1)
    kpy, kdir = sys.argv[1], sys.argv[2]
    b = next(x for x in json.load(open(CART, encoding='utf-8')) if x['id'] == BATTLE)
    texts = json.load(open(TEXTS, encoding='utf-8'))
    if len(texts['phases']) != len(b['phases']):
        raise SystemExit('the translation does not match the phases of the cartridge')
    for lang in ('ru', 'en'):
        os.makedirs(os.path.join(OUT, lang), exist_ok=True)
    tmp = tempfile.mkdtemp()
    # English: one call of the Kokoro engine for all phases (in the venv that has it)
    job = os.path.join(tmp, 'en.json')
    json.dump([p['en'] for p in texts['phases']], open(job, 'w'))
    prog = ('import json,sys,soundfile as sf\nfrom kokoro_onnx import Kokoro\n'
            'k=Kokoro(sys.argv[2]+"/kokoro-v1.0.int8.onnx",sys.argv[2]+"/voices-v1.0.bin")\n'
            'for i,t in enumerate(json.load(open(sys.argv[1]))):\n'
            '  a,sr=k.create(t,voice="bm_george",speed=0.95,lang="en-gb")\n'
            '  sf.write(sys.argv[3]+"/en-%02d.wav"%i,a,sr)\n')
    subprocess.run([kpy, '-c', prog, job, kdir, tmp], check=True)
    phases = []
    for i, (p, t) in enumerate(zip(b['phases'], texts['phases'])):
        if (p.get('date', ''), p['time'], p['title']) != (t['date'], t['time'], t['title']):
            raise SystemExit('phase %d differs from the translation: %s' % (i, p['title']))
        ru = speech_ru(p['text'])
        wav = os.path.join(tmp, 'ru-%02d.wav' % i)
        subprocess.run(['RHVoice-test', '-p', 'aleksandr-hq', '-o', wav], input=ru, text=True, check=True, capture_output=True)
        rec = {'date': p.get('date', ''), 'time': p['time'], 'title': p['title']}
        for lang, src, text in (('ru', wav, ru), ('en', os.path.join(tmp, 'en-%02d.wav' % i), t['en'])):
            f = '%s/%02d.mp4' % (lang, i)
            dur = encode(src, os.path.join(OUT, f))
            rec[lang] = {'file': f, 'seconds': round(dur, 2), 'text': text, 'sha256': hashlib.sha256(open(os.path.join(OUT, f), 'rb').read()).hexdigest()}
        phases.append(rec)
        print('%02d %s %s  ru %.1f s  en %.1f s' % (i, p['time'], p['title'][:40], rec['ru']['seconds'], rec['en']['seconds']))
    man = {'battle': BATTLE, 'basis': 'Русский — текст фаз пакета, прочитанный синтезатором речи; английский — перевод редакции, прочитанный синтезатором речи. Голоса синтетические, не актёрские.',
           'voices': VOICES, 'phases': phases}
    json.dump(man, open(os.path.join(OUT, 'narration.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    lic = os.path.join(OUT, 'LICENSE.txt')
    open(lic, 'w', encoding='utf-8').write(
        'Narration of the Borodino phases (ChronoGlobe).\n\n'
        'ru/*.mp4 — synthesised with RHVoice (LGPL-2.1+) and the voice "Aleksandr HQ" by Artem Plaksin, licensed CC BY-SA 4.0 '
        '(https://creativecommons.org/licenses/by-sa/4.0/). These recordings are shared under CC BY-SA 4.0 as well.\n'
        'en/*.mp4 — synthesised with Kokoro-82M v1.0 (Apache-2.0, hexgrad) through kokoro-onnx (MIT), voice bm_george.\n'
        'Texts: the cartridge\'s phase texts (Russian) and the editors\' translation (English).\n')


if __name__ == '__main__':
    main()
