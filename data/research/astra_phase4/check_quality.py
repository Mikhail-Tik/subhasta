"""Read-only PR 43 checks. Stock warnings stay visible. No writes or suppressions."""
from collections import Counter
from hashlib import sha256
import argparse
import json
from pathlib import Path
import subprocess
import sys

from verify import HERE, unique_keys

ROOT = HERE.parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import nga_subset as nga


def load(path):
    return json.loads(path.read_bytes(), object_pairs_hook=unique_keys)


def require(ok, detail):
    if not ok:
        raise ValueError(detail)


def resolve(source, patch):
    require(patch['field'] == 'p' and sha256(source).hexdigest() == patch['base'], 'NGA snapshot mismatch')
    records = json.loads(source, object_pairs_hook=unique_keys)
    lookup = {r['id']: r for r in records}
    ids = set()
    for row in patch['rows']:
        key = row['id']
        require(key not in ids, 'Duplicate NGA correction')
        ids.add(key)
        before = after = lookup[key]['p']
        require(sha256(before.encode()).hexdigest() == row['sha256'], key)
        limit = len(before)
        for start, stop, value in reversed(row['splices']):
            require(0 <= start <= stop <= limit, 'Overlapping substitutions '+key)
            after = after[:start] + value + after[stop:]
            limit = start
        def core(s):
            end = nga.notes_start(s)
            return (s if end < 0 else s[:end]).strip()
        require(before != after and (core(before) == core(after)) == (row['kind'] == 'notes'), key)
        require(len(after.encode())-len(before.encode()) == row['bytesDelta'], key)
        lookup[key]['p'] = after
    out = nga.dump(records)
    require(len(records) == len(lookup) == 771 and len(ids) == 16, 'Record count')
    require(sha256(out).hexdigest() == patch['target'], 'Bad NGA digest')
    return out


def preview_text(reviews):
    """Check the eight text proposals against existing data without writing to src/."""
    raw = (ROOT / 'src/data_net.js').read_text(encoding='utf8')
    def parse(name):
        return json.JSONDecoder(object_pairs_hook=unique_keys).raw_decode(raw.split('const '+name+'=', 1)[1])[0]
    players = {p['id']: p for p in parse('NET_PLAYERS')}
    walls = parse('WALLS')
    count = 0
    for row in reviews:
        if 'proposal' not in row:
            continue
        path, spec = row['where'], row['proposal']
        if path.startswith('NET_PLAYERS['):
            person = players[path.split('[')[1].split(']')[0]]
            original, suggestion = person[spec['to']], person[spec['from']]
            require(suggestion.startswith(original) and len(suggestion)>len(original), path)
        else:
            require(path == 'WALLS[files][7].walls[0].authority', path)
            original = walls['files'][7]['walls'][0][spec['field']]
            suggestion = original.rstrip()
        require(original != original.strip() and suggestion and suggestion == suggestion.strip(), path)
        count += 1
    require(count == 8, 'Missing text proposals')
    print('Reviewed text proposals (no writes):', count)


def lint():
    ref = load(HERE / 'lint_review.json')
    result = subprocess.run(['node', 'tools/lint_data.js', '--json'], cwd=ROOT,
                            stdout=subprocess.PIPE, check=False)
    current = json.loads(result.stdout)
    def key(item):
        return tuple(item[k] for k in ('rule', 'where', 'msg'))
    baseline = Counter(map(key, ref['warnings']))
    require(len(baseline) == 51 and all(x['action'] in ref['actions'] for x in ref['warnings']), 'Review incomplete')
    actual = Counter(key(x) for x in current['findings'] if x['sev'] == 'WARN')
    added = actual - baseline
    gone = baseline - actual
    print('Stock lint', current['counts'], 'portable baseline', sum(baseline.values()),
          'new warnings', sum(added.values()), 'baseline warnings inactive here', sum(gone.values()))
    for issue in gone:
        print('INACTIVE', issue)
    for issue in added:
        print('NEW', issue)
    require(not result.returncode and not current['counts']['ERROR'] and not added, 'See stock lint')
    if all(key(r) in actual for r in ref['warnings'] if 'proposal' in r):
        preview_text(ref['warnings'])


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--csv-dir', type=Path, help='Optional pinned pair of NGA CSVs')
    args = parser.parse_args()
    patch = load(HERE / 'nga_resolution.json')
    source = (ROOT / 'data/nga_subset.json').read_bytes()
    out = resolve(source, patch)
    print('NGA (memory only)', Counter(row['kind'] for row in patch['rows']), len(out), sha256(out).hexdigest())
    if args.csv_dir:
        ids = nga.read_ids(nga.IDS_FILE)
        rows, *_ = nga.build(ids, args.csv_dir / 'nga_objects.csv', args.csv_dir / 'published_images.csv')
        require(out == nga.dump(rows), 'CSV snapshot mismatch')
        print('NGA matches supplied CSV pair byte-for-byte')
    lint()
