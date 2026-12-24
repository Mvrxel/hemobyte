"""Measure repeated work in one process: scripts in one context (hosts from bench/reuse/build.sh)
or, with --tasks, native agent tasks in a new VM per run (hosts from bench/repeat/build.sh)."""
import argparse
import json
import os
import sys
import tempfile
import time
from pathlib import Path

import benchmark


def scripts():
    for name, count, padding in [('small', 20000, 0), ('large', 128, 1 << 20)]:
        source = b'/*' + b'.' * padding + b'*/\n++count; if (count % 3 === 0) throw old(count); old(count);'
        total = count * (count + 3) // 2
        yield name, source, 'evals', count, f'{total} {count // 3} 42\n'


def tasks():
    root = Path(__file__).resolve().parent.parent / 'tasks'
    for name, task in json.loads((root / 'expected.json').read_text()).items():
        trace = ''.join(json.dumps(event, separators=(',', ':')) + '\n' for event in task['trace'])
        yield name, (root / f'{name}.js').read_bytes(), 'runs', 500, trace


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('hosts', nargs='+', type=benchmark.named_command, metavar='NAME=COMMAND')
    parser.add_argument('--tasks', action='store_true', help='repeat the native agent tasks, 500 runs per process')
    parser.add_argument('--out', type=Path, default=Path('build/reuse.json'))
    args = parser.parse_args()
    engines = {name: {'argv': argv, 'adapter': None, 'files': benchmark.files(argv)} for name, argv in args.hosts}
    if len(engines) != len(args.hosts):
        parser.error('duplicate host name')
    options = argparse.Namespace(seed=1, rounds=15, warmups=2, memory_rounds=3, timeout=60)
    cpu = max(os.sched_getaffinity(0))
    record = {'command': sys.argv, 'revision': benchmark.git('rev-parse', 'HEAD'), 'engines': engines,
              'machine': benchmark.machine(), 'cpu': cpu, 'options': vars(options), 'workloads': {}, 'warnings': []}
    os.sched_setaffinity(0, {cpu})
    with tempfile.TemporaryDirectory() as directory:
        scratch = Path(directory)
        (scratch / 'None').mkdir()
        for name, source, unit, count, expect in tasks() if args.tasks else scripts():
            (scratch / 'None' / f'{name}.js').write_bytes(source)
            record['workloads'][name] = {'unit': unit, 'group': 'reuse', 'ops': count,
                                         'source_sha256': benchmark.sha256(source), 'expect': expect}
        workloads = [dict(name=k, **v) for k, v in record['workloads'].items()]
        record['load_before'] = os.getloadavg()
        started = time.perf_counter()
        samples, rejected = benchmark.measure(engines, workloads, options, scratch)
        record['duration_s'] = time.perf_counter() - started
    for name, host in engines.items():
        if benchmark.files(host['argv']) != host['files']:
            rejected.update({(name, k): 'host changed during run' for k in record['workloads']})
    record['samples'] = samples
    record['summary'] = benchmark.summarize(samples, rejected, engines, workloads, next(iter(engines)), options.seed)
    args.out.write_text(json.dumps(record, indent=1) + '\n')
    benchmark.report(record)
    return int(bool(rejected))


if __name__ == '__main__':
    sys.exit(main())
