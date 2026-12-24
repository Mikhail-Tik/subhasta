"""Doings of the people of the 1:1 scenes (BOARD R-13 → H-2): the research records data/research/v*/doings/<scene>.json, checked and
gathered into one file that the page reads with a scene: chrono/src/data/doings/people.generated.json. What becomes of a row on the
figure (its movement, the thing in its hand, its card) is chrono/src/core/doings.ts. Nothing is made up here: a row without a source or
without words stops the run.

    python3 tools/gen_doings.py [--check]
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'chrono' / 'src' / 'data' / 'doings' / 'people.generated.json'
ACTS = set('wait stand-guard walk carry carry-two hold read read-aloud listen write type phone argue talk shout applaud sing pray cross-self bow '
           'kneel warm smoke drink eat sleep doze sell buy count point look-out knock sweep stoke sit-idle dress weep hand rise vote embrace '
           'signal sew make play mend link pick'.split())


def main() -> int:
    out: dict[str, list] = {}
    for path in sorted(ROOT.glob('data/research/v*/doings/*.json')):
        data = json.loads(path.read_text(encoding='utf8'))
        rows = out.setdefault(data['scene'], [])
        for d in data['doings']:
            where = f"{path.name} {d.get('id')}"
            if d['act'] not in ACTS:
                raise SystemExit(f'{where}: an act nobody knows: {d["act"]}')
            src = d.get('source') or {}
            if not d.get('what') or not src.get('sourceId') or not src.get('citationDetail') or src.get('certainty') not in ('V', 'S', 'U'):
                raise SystemExit(f'{where}: no words or no source')
            if not d.get('who'):
                continue  # somebody of the crowd: the crowd has its own ways (throng.ts)
            rows.append({'what': d['what'], 'act': d['act'], 'who': d['who'],
                         **{k: d[k] for k in ('with', 'holds', 'goal', 'mind', 'says') if d.get(k)},
                         'source': {k: src[k] for k in ('sourceId', 'citationDetail', 'certainty')},
                         **({'ours': True} if d.get('reconstructed') else {}), 'why': d.get('note', '')})
    text = json.dumps(out, ensure_ascii=False, indent=1, sort_keys=True) + '\n'
    if '--check' in sys.argv:
        same = OUT.exists() and OUT.read_text(encoding='utf8') == text
        print('doings: up to date' if same else 'doings: run tools/gen_doings.py')
        return 0 if same else 1
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(text, encoding='utf8')
    print(f'{OUT.relative_to(ROOT)}: {sum(map(len, out.values()))} doings in {len(out)} scenes, {len(text.encode()) // 1024} KB')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
