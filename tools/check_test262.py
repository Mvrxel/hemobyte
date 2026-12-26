"""Accept fixes to known test262 failures, but never lose a mode or a pass."""
import gzip
import json
import sys
from pathlib import Path


def outcomes(report):
    cases = {(r['test'], r['mode']): r['outcome'] for r in report['results']}
    if len(cases) != len(report['results']):
        sys.exit('Duplicate test262 case')
    return cases


with gzip.open('results/test262-blood-0.0.23.json.gz') as stream:
    baseline = json.load(stream)
report = json.loads(Path(sys.argv[1]).read_text())
if report['references'] != baseline['references']:
    sys.exit('Reference checkouts differ from the test262 baseline')
before, after = outcomes(baseline), outcomes(report)
if before.keys() != after.keys():
    sys.exit(f'Missing or extra test262 modes: {sorted(before.keys() ^ after.keys())[:10]}')
bad = [case for case, result in after.items()
       if result != 'pass' and not (result == 'fail' and before[case] == 'fail')]
if bad:
    sys.exit(f'{len(bad)} test262 regressions: {bad[:10]}')
print(f'{len(after)} modes checked, no new failures')
