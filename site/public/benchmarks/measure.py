"""Run from the repository root after building the three release interpreters."""
import hashlib
import json
import os
import platform
import random
import subprocess
import sys
from pathlib import Path
from time import perf_counter_ns

sys.path.insert(0, 'tools')
import first_try as suite

build = Path('build')
engines = {'Hemobyte': 'hemobyte', 'QuickJS': 'qjs-fast', 'QuickJS-NG': 'qjs-ng-fast'}
record = build / 'compat.json'
args = [sys.executable, 'tools/first_try.py', 'run', '--out', record, '--engine', 'node=node']
for name, binary in engines.items():
    args.extend(['--engine', f'{name}=build/{binary}'])
subprocess.run(args, check=True)
run = json.loads(record.read_text())
review = (suite.SUITE / 'tasks-second-look.json').read_bytes()
verdict, broken = suite.judge(run, json.loads(review))
if broken or len(run['outcomes']) != 300:
    raise ValueError(broken)

# One process and realm per (task, engine). The frozen host compiles the guest
# anew. Drain its trailing timer check outside the measurement before reentry.
warm = '''
const emit = print, clock = Date;
let start, left = 18;
globalThis.print = line => {
    const ms = performance.now() - start;
    emit(JSON.stringify([ms, line]));
    if (--left) drain(512);
};
function drain(n) { Promise.resolve().then(() => n ? drain(n - 1) : once()); }
function once() {
    globalThis.Date = clock;
    clock.prototype.constructor = clock;
    start = performance.now();
    PROGRAM
}
once();
'''

cpu = min(os.sched_getaffinity(0))
os.sched_setaffinity(0, {cpu})
rng = random.Random(42)
data = {
    'revision': subprocess.check_output(['git', 'rev-parse', 'HEAD'], text=True).strip(),
    'node': subprocess.check_output(['node', '-v'], text=True).strip(),
    'references': {name: subprocess.check_output(['git', '-C', '.deps/' + name.lower(), 'rev-parse', 'HEAD'], text=True).strip()
                   for name in engines if name != 'Hemobyte'},
    'platform': platform.platform(), 'cpu': next(line.split(':')[1].strip() for line in Path('/proc/cpuinfo').read_text().splitlines() if line.startswith('model name')),
    'core': cpu, 'started': run['started'], 'frozen': run['frozen'], 'review': hashlib.sha256(review).hexdigest(),
    'binaries': {name: meta['sha256'] for name, meta in run['engines'].items()},
    'startup': {name: [] for name in engines}, 'tasks': {},
}

def execute(name, *args):
    command = [str(build / engines[name]), *args]
    start = perf_counter_ns()
    out = subprocess.check_output(command, env=suite.ENVIRONMENT, stdin=subprocess.DEVNULL, timeout=10)
    return (perf_counter_ns() - start) / 1e6, out.decode().splitlines()

def order():
    return rng.sample(list(engines), len(engines))

for i in range(105):
    for name in order():
        ms, lines = execute(name, '-e', 'print(1)')
        if lines != ['1']:
            raise ValueError(lines)
        if i >= 4:
            data['startup'][name].append(ms)

for key in rng.sample(list(run['outcomes']), 300):
    hashes, writes = suite.results_of(run, key)
    task = data['tasks'][key] = {'hashes': hashes, 'verdict': {e: verdict[key, e] for e in engines}}
    if hashes['node'] != hashes['again'] or not hashes['node']:
        raise ValueError(key)
    if set(task['verdict'].values()) != {'right'}:
        continue
    source = suite.program(suite.SUITE / 'tasks' / key)
    path = build / 'agent-script.js'
    path.write_text(warm.replace('PROGRAM', source))
    task['warm'] = {}
    task['cold'] = {e: [] for e in engines}

    def verify(line):
        if suite.result(json.loads(line.removeprefix('OUTCOME ')), writes) != hashes[name]:
            raise ValueError((name, key, line[:100]))

    for name in order():
        _, lines = execute(name, path)
        if len(lines) != 18:
            raise ValueError((key, name, len(lines)))
        samples = []
        for line in lines:
            ms, outcome = json.loads(line)
            verify(outcome)
            samples.append(ms)
        task['warm'][name] = samples[3:]
    path.write_text(source)
    for _ in range(7):
        for name in order():
            ms, (line,) = execute(name, path)
            verify(line)
            task['cold'][name].append(ms)

(build / 'measurements.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
