# builds data/research/v39/editorial_1812.json from the parts written in this folder
import json, os, sys, runpy
here = os.path.dirname(os.path.abspath(__file__))
sources, nodes = {}, {}
for part in sorted(f for f in os.listdir(here) if f.startswith('part') and f.endswith('.py')):
    g = runpy.run_path(os.path.join(here, part))
    for k, v in g['SOURCES'].items():
        assert k not in sources, k; sources[k] = v
    for k, v in g['NODES'].items():
        assert k not in nodes, k; nodes[k] = v
out = {'asof': '2026-11-30', 'note': 'The editor\'s part of the 1812 grid: one library record for an edition; for each find — its record, form, headline, commentary, translation; what is left out and why. Read by tools/curate_synchrony_1812.py.', 'sources': sources, 'nodes': nodes}
json.dump(out, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(sources), 'library records,', len(nodes), 'finds placed')
