#!/usr/bin/env python3
"""Write src/data_field.js (v37): the time machine's record — the armies of 1812 and their uniforms (with colours, to draw each soldier),
weapons, rations and daily life; the weather day by day; each battle's field (its features, the units where they stood hour by hour,
the hours told with the voices, the people of the day); what was built after; the ordinary people's voices, Moscow day by day, prices,
and the open sources surveyed.

    python3 -I tools/gen_field.py

Reads data/research/v37/{material,day,people}.json (CONTRACT.md there) and the battles of data/research/v36/war1812.json (their names
and dates). Every ll arrives as [lat, lon] and leaves as [lon, lat]; lines likewise. Human-readable fields are {en, ru} (a plain string
is taken as English). Sources keep only https links. Picture candidates (`cm`) keep file names only; the page checks each licence
on Wikimedia Commons at view time. Nothing after 2022 is kept."""
import json, pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
import sys
V37 = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'data' / 'research' / 'v37'   # a folder may be given (a test set)
held = []
def load(p):
    if not p.exists(): return {}
    try: return json.load(open(p, encoding='utf-8'))
    except Exception as e: held.append((p.name, f'not valid JSON: {e}')); return {}
def clean(t): return re.sub(r'\s+', ' ', str(t)).strip() if t is not None else ''
def ok_url(u): return isinstance(u, str) and u.startswith('https://') and ' ' not in u.strip()
def ll(p):
    if isinstance(p, (list, tuple)) and len(p) >= 2 and all(isinstance(x, (int, float)) for x in p[:2]):
        lat, lon = float(p[0]), float(p[1])
        if -90 <= lat <= 90 and -180 <= lon <= 180: return [round(lon, 5), round(lat, 5)]
    return None
BI = {'n', 't', 'what', 'role', 'headwear', 'coat', 'place', 'cmd', 'about', 'note', 'who_t', 'period_t', 'range', 'weight', 'length',
      'ammo', 'made', 'rate', 'unit', 'outcome', 'men', 'model'}
def bi(v):
    if isinstance(v, str): return {'en': clean(v)} if clean(v) else None
    if isinstance(v, dict) and ('en' in v or 'ru' in v):
        o = {k: clean(v[k]) for k in ('en', 'ru') if isinstance(v.get(k), str) and clean(v.get(k))}
        return o or None
    return None
def norm(o):
    if isinstance(o, list): return [x for x in (norm(v) for v in o) if x is not None]
    if not isinstance(o, dict): return o
    if isinstance(o.get('y'), (int, float)) and o['y'] > 2022: return None
    out = {}
    for k, v in o.items():
        if k in ('ll', 'center'):
            p = ll(v)
            if p: out[k] = p
        elif k == 'line':
            r = [x for x in (ll(q) for q in (v or [])) if x]
            if len(r) >= 2: out[k] = r
        elif k == 'src':
            s = [[clean(x[0]), x[1].strip()] for x in (v or []) if isinstance(x, (list, tuple)) and len(x) >= 2 and ok_url(x[1])]
            if s: out[k] = s[:8]
        elif k == 'cm':
            c = [re.sub(r'^(File|Image|Файл):', '', clean(x)) for x in (v or []) if isinstance(x, str) and clean(x)]
            c = [x for x in c if re.search(r'\.(jpe?g|png|tiff?|gif|svg)$', x, re.I)]
            if c: out[k] = list(dict.fromkeys(c))[:8]
        elif k == 'wiki':
            if isinstance(v, dict):
                w = {lg: clean(v[lg]) for lg in ('en', 'ru') if isinstance(v.get(lg), str) and clean(v.get(lg))}
                if w: out[k] = w
            elif isinstance(v, str) and clean(v): out[k] = {'en': clean(v)}
        elif k in BI and (isinstance(v, str) or (isinstance(v, dict) and ('en' in v or 'ru' in v))):
            b = bi(v)
            if b: out[k] = b
        elif k == 'quote' and isinstance(v, dict):
            q = {kk: clean(vv) for kk, vv in v.items() if isinstance(vv, str) and clean(vv)}
            if q: out[k] = q
        else:
            out[k] = norm(v) if isinstance(v, (dict, list)) else v
    return out
M, D, P = load(V37 / 'material.json'), load(V37 / 'day.json'), load(V37 / 'people.json')
W12 = load(root / 'data' / 'research' / 'v36' / 'war1812.json')
B12 = {b.get('id'): b for b in (W12.get('battles') or []) if isinstance(b, dict)}
F = {'asof': max([x.get('asof', '') for x in (M, D, P) if x] or ['']), 'armies': norm(M.get('armies') or []), 'uniforms': norm(M.get('uniforms') or []),
     'weapons': norm(M.get('weapons') or []), 'rations': norm(M.get('rations') or []), 'life': norm(M.get('life') or []),
     'weather': norm(D.get('weather') or []), 'built': norm(D.get('built') or []), 'voices': norm(P.get('voices') or []),
     'moscow': norm(P.get('moscow') or []), 'prices': norm(P.get('prices') or []), 'sources': norm(P.get('sources') or []), 'battles': {}}
for bid, b in (D.get('battles') or {}).items():
    if not isinstance(b, dict): continue
    nb = norm(b)
    fld = nb.get('field') or {}
    if not fld.get('center'):
        pts = [f['ll'] for f in fld.get('features', []) if f.get('ll')]
        if pts: fld['center'] = [round(sum(p[0] for p in pts) / len(pts), 5), round(sum(p[1] for p in pts) / len(pts), 5)]
    if not fld.get('center'): held.append(('battle', f'{bid}: no centre')); continue
    nb['field'] = fld
    nb['units'] = [u for u in nb.get('units', []) if u.get('at') and any(isinstance(a, dict) and a.get('ll') for a in u['at'])]
    for u in nb['units']: u['at'] = [a for a in u['at'] if isinstance(a, dict) and a.get('ll') and a.get('h')]
    for pe in nb.get('people', []) or []:
        if isinstance(pe.get('at'), list): pe['at'] = [a for a in pe['at'] if isinstance(a, dict) and a.get('ll') and a.get('h')]
    src = B12.get(bid) or {}
    nb['n'] = bi(src.get('n')) or nb.get('n') or {'en': bid.title()}
    d = src.get('date'); nb['date'] = d[0] if isinstance(d, list) and d else d
    do = src.get('date_os'); nb['date_os'] = do[0] if isinstance(do, list) and do else do
    if isinstance(nb.get('date'), str) and nb['date'][:4].isdigit(): nb['y'] = int(nb['date'][:4])
    F['battles'][bid] = nb
js = ('/* GENERATED by tools/gen_field.py from data/research/v37 — do not edit by hand. FIELD: the time machine (v37): armies, uniforms (with\n'
      '   colours, to draw each soldier), weapons, rations, daily life, the weather, each battle\'s field hour by hour, what was built, the\n'
      '   ordinary people\'s voices, Moscow day by day, prices, open sources. Every ll is [lon, lat]; cm are Commons file names the page\n'
      '   licence-checks at view time. */\n'
      'const FIELD=' + json.dumps(F, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/') + ';\n')
(root / 'src' / 'data_field.js').write_text(js, encoding='utf-8')
for h in held[:20]: print('  held back:', h)
bs = '; '.join(f"{k}: {len(v.get('field', {}).get('features', []))} features, {len(v.get('units', []))} units, {len(v.get('hours', []))} hours, {len(v.get('people', []) or [])} people" for k, v in F['battles'].items())
print(f"wrote src/data_field.js: {len(F['armies'])} armies, {len(F['uniforms'])} uniforms, {len(F['weapons'])} weapons, {len(F['rations'])} rations, "
      f"{len(F['life'])} life rows, {len(F['weather'])} weather rows, {len(F['built'])} built, {len(F['voices'])} voices, {len(F['moscow'])} Moscow rows, "
      f"{len(F['prices'])} prices, {len(F['sources'])} sources; battles — {bs or 'none'}; {len(js) // 1024} KB")
