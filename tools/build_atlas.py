"""Build the integrated Terminal and ChronoGlobe site under docs/.

Use --offline for a local HTTP classroom mirror with system font fallbacks
and only the feeds actually supplied in the checkout. The standard website
can still pick up optional feeds published after the build.
"""
import argparse
from pathlib import Path
import re
import subprocess
import sys


def build(offline: bool) -> None:
    root = Path(__file__).resolve().parents[1]
    docs = root / 'docs'
    subprocess.run([sys.executable, 'build.py'], cwd=root, check=True)
    subprocess.run(['npm', 'run', 'pack'], cwd=root / 'chrono', check=True)
    if offline:
        path = docs / 'index.html'
        html = path.read_text(encoding='utf-8')
        html = re.sub(r'<link [^>]*href="https://fonts\.(?:googleapis|gstatic)\.com[^>]*>\s*', '', html)
        feeds = ' '.join(k for k in ('status', 'read', 'sales', 'wire', 'lots')
                         if (docs / 'live' / (k + '.json')).is_file())
        tag = f'<meta name="subhasta-local-feeds" content="{feeds}">'
        if '<head>' not in html:
            raise ValueError('Expected the Terminal HTML wrapper')
        path.write_text(html.replace('<head>', '<head>' + tag, 1), encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    build(parser.parse_args().offline)
