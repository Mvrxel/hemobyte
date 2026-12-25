"""Compare JavaScript engines at running agents' scripts inside one host process. See docs/benchmark.md."""
import argparse
import json
import os
import random
import re
import shlex
import subprocess
import sys
import tempfile
import time
from datetime import datetime, timezone
from pathlib import Path

import benchmark

ROOT = benchmark.ROOT
SUITE = ROOT / 'bench' / 'codemode'
MANIFEST = json.loads((SUITE / 'workloads.json').read_text())
QJS = ROOT / 'build' / 'qjs'
REFERENCES = ('qjs', 'qjs-ng')
# What a host says when its API cannot do what a script needs. Any other failure is a wrong answer.
REFUSED = re.compile('too many pending host calls|data too large|too many data values|call_limit|refuses a reply|has no idle VM')
sys.path.insert(0, str(SUITE))
import tasks  # noqa: E402


def write_tasks(names, directory):
    """Record each task with the pinned QuickJS and check it against the frozen digest."""
    for name in sorted(names):
        data, _ = tasks.record(QJS, name)
        if benchmark.sha256(data) != MANIFEST['tasks'].get(name):
            sys.exit(f'{name}: the task is not the frozen one. A script, its tools or {QJS} changed.')
        (directory / f'{name}.task').write_bytes(data)


def files(argv):
    """The engine's files with their digests, read from disk again, with the library that a host loads."""
    found = [a for a in argv if os.path.isfile(a)]
    linked = subprocess.run(['ldd', argv[0]], capture_output=True, text=True).stdout
    return benchmark.files([*found, *(p for p in re.findall(r'=> (\S+)', linked) if not p.startswith(('/lib', '/usr')))])


def chosen(options):
    sets = ('tuning', 'held-out') if options.set == 'all' else (options.set,)
    names = options.workload or ['all']
    rows = [w for w in MANIFEST['workloads'] if w['set'] in sets and {'all', w['group'], w['name']} & set(names)]
    if not rows:
        sys.exit(f'{", ".join(names)}: no such workload in the {options.set} set')
    # A cost needs the workload that it is measured against.
    bases = {w['base'] for w in rows if 'base' in w} - {w['name'] for w in rows}
    return rows + [w for w in MANIFEST['workloads'] if w['name'] in bases]


# Measurement


def measure(engines, workloads, options, scratch):
    """Like benchmark.measure, but each process times its own runs and prints what one costs."""
    rng = random.Random(options.seed)
    samples, rejected = [], {}
    phases = ['warmup'] * options.warmups + ['timed'] * options.rounds + ['memory'] * options.memory_rounds
    for number, phase in enumerate(phases):
        for workload in workloads:
            for name in rng.sample(list(engines), len(engines)):
                key = name, workload['name']
                if key in rejected:
                    continue
                argv = [*engines[name]['argv'], str(scratch / f'{workload["task"]}.task'), *map(str, workload['args'])]
                peak = scratch / 'peak'
                if phase == 'memory':
                    argv = [benchmark.GNU_TIME, '-f', '%M', '-o', str(peak), *argv]
                sample, output, errors = benchmark.execute(argv, scratch, options.timeout)
                sample = {'engine': name, 'workload': workload['name'], 'phase': phase, 'round': number, 'ok': False} | sample
                samples.append(sample)
                message = errors.decode(errors='replace').strip()
                if sample.get('exit') or sample['timed_out'] or message:
                    rejected[key] = sample['failure'] = message[:300] or f'exit {sample.get("exit")}, timed out: {sample["timed_out"]}'
                    continue
                line = json.loads(output)
                # benchmark.summarize reads the value of a sample here. It is in nanoseconds, or in bytes for a memory workload.
                sample |= {'ok': True, 'process_ns': sample['wall_ns'], 'wall_ns': line[workload.get('field', 'run_ns')]}
                if phase == 'memory':
                    sample['peak_kib'] = int(peak.read_text())
        if sys.stderr.isatty():
            print(f'\rround {number + 1}/{len(phases)} ({phase})', end='', file=sys.stderr, flush=True)
    return samples, rejected


def run(options):
    engines = {}
    for name, argv in options.engine:
        engines[name] = {'argv': argv, 'adapter': None, 'files': files(argv)}
    if missing := [r for r in REFERENCES if r not in engines]:
        sys.exit(f'{", ".join(missing)}: name both references with --engine')
    workloads = chosen(options)
    cpu = max(os.sched_getaffinity(0))
    out = options.out or ROOT / 'build' / f'codemode-{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}.json'
    out.parent.mkdir(parents=True, exist_ok=True)
    record = {
        'schema': 1, 'suite': 'codemode', 'started': datetime.now(timezone.utc).isoformat(timespec='seconds'), 'command': sys.argv,
        'machine': benchmark.machine(), 'cpu': cpu, 'warnings': [],
        'options': {k: getattr(options, k) for k in ('rounds', 'warmups', 'memory_rounds', 'seed')},
        'source': {'revision': benchmark.git('rev-parse', 'HEAD'), 'modified': benchmark.git('status', '--porcelain').splitlines(),
                   'manifest_sha256': benchmark.sha256((SUITE / 'workloads.json').read_bytes())},
        'engines': engines, 'workloads': {w['name']: {'unit': 'runs', 'ops': 1} | w for w in workloads},
    }
    os.sched_setaffinity(0, {cpu})
    with tempfile.TemporaryDirectory(prefix='codemode-') as directory:
        scratch = Path(directory)
        write_tasks({w['task'] for w in workloads}, scratch)
        record['load_before'], stolen, started = os.getloadavg(), benchmark.stolen_ticks(cpu), time.perf_counter()
        samples, rejected = measure(engines, workloads, options, scratch)
        record['duration_s'] = time.perf_counter() - started
        record['stolen_s'] = (benchmark.stolen_ticks(cpu) - stolen) / os.sysconf('SC_CLK_TCK')
    if record['load_before'][0] > 0.5:
        record['warnings'].append(f'load average was {record["load_before"][0]:.2f} at the start; other work may have run')
    if record['stolen_s'] > 0.01 * record['duration_s']:
        record['warnings'].append(f'the hypervisor took {record["stolen_s"]:.1f} s from this CPU')
    if changed := [name for name, engine in engines.items() if files(engine['argv']) != engine['files']]:
        sys.exit(f'{", ".join(changed)}: changed during the run')
    record |= {'samples': samples, 'rejected': [[*key, reason] for key, reason in rejected.items()]}
    out.write_text(json.dumps(record, indent=1) + '\n')
    report(record, options.names)
    print(f'raw samples: {out}')
    return any(not REFUSED.search(reason) for reason in rejected.values())


# Report


def summarize(record, rows):
    """Medians, and each engine's speedup over the faster reference with its interval, for these workloads together."""
    rejected = {(name, work): reason for name, work, reason in record['rejected']}
    return benchmark.summarize(record['samples'], rejected, record['engines'], rows, 'qjs', record['options']['seed'], REFERENCES)


def report(record, names):
    engines = [e for e in record['engines'] if e not in REFERENCES]
    rows = list(record['workloads'].values())
    results = summarize(record, rows)['results']
    if names:
        report_workloads(record, results, engines)
        report_costs(record, results)
    print('\nThe faster reference over each engine, geometric mean [95% interval]. The agent row of the tuning set is the headline.')
    print(f'{"engine":14} {"set":8} {"group":6} {"speedup":>24} {"n":>5} {"slower":>7} {"refused":>8} {"wrong":>6} {"peak memory":>12}')
    for name in engines:
        for chosen_set in dict.fromkeys(w['set'] for w in rows):
            for group in [g for g in ('agent', 'vm') if any(w['group'] == g and w['set'] == chosen_set for w in rows)]:
                part = [w for w in rows if w['group'] == group and w['set'] == chosen_set]
                entry = summarize(record, part)['headline'][name][chosen_set]
                reasons = [r for e, w, r in record['rejected'] if e == name and w in {p['name'] for p in part}]
                refused = sum(bool(REFUSED.search(r)) for r in reasons)
                peak = f'{entry["peak_ratio"]:.2f}x' if entry['peak_ratio'] else '-'
                print(f'{name:14} {chosen_set:8} {group:6} {ratio(entry):>24} {entry["workloads"]:>2}/{len(part):<2} {len(entry["slower"]):>7} '
                      f'{refused:>8} {len(reasons) - refused:>6} {peak:>12}')
    for name in engines if names else []:
        ratios = {w['name']: results[name][w['name']].get('reference') for w in rows if w['group'] != 'base'}
        behind = [f'{work} {entry["speedup"]:.2f}' for work, entry in ratios.items() if entry and entry['speedup'] < 1]
        print(f'{name} is behind on {len(behind)} of {len(ratios)}: {", ".join(behind)}')
    for warning in record['warnings']:
        print(f'warning: {warning}')


def ratio(entry):
    return f'{entry["speedup"]:.2f} [{entry["low"]:.2f}, {entry["high"]:.2f}]' if entry and 'speedup' in entry else '-'


def report_workloads(record, results, engines):
    print(f'{"workload":18} {"engine":14} {"median":>12} {"IQR":>6} {"peak MiB":>9}   the faster reference over it [95% interval]')
    for work, row in record['workloads'].items():
        for name in record['engines']:
            entry = results[name][work]
            if not entry['ok']:
                kind = 'refused' if REFUSED.search(entry['failure']) else 'WRONG'
                print(f'{work:18} {name:14} {kind}: {entry["failure"][:110]}')
                continue
            value = entry['wall_ms']['median'] * 1e3
            shown = f'{value * 1000 / 1024:9.1f} kB' if row.get('field') == 'bytes' else f'{value:9.1f} us'
            print(f'{work:18} {name:14} {shown:>12} {entry["wall_ms"]["iqr_over_median"]:6.1%} {entry["peak_kib"] / 1024:9.1f}   {ratio(entry.get("reference"))}')


def report_costs(record, results):
    """What one call or one kB costs: the difference of two workloads, divided by how often the first does it more."""
    rows = [w for w in record['workloads'].values() if w['group'] == 'cost']
    if not rows:
        return
    print(f'\n{"cost alone, in us":26}' + ''.join(f'{e:>14}' for e in record['engines']))
    for row in rows:
        line = f'{row["name"]:16} per {row["unit"]:5}'
        for name in record['engines']:
            pair = [results[name][w] for w in (row['name'], row['base'])]
            line += f'{(pair[0]["wall_ms"]["median"] - pair[1]["wall_ms"]["median"]) * 1e3 / row["ops"]:14.3f}' if all(p['ok'] for p in pair) else f'{"-":>14}'
        print(line)


# Checks


def check(options):
    """Run each script under limits and say how it ended. Nothing here is a benchmark."""
    checks = json.loads((SUITE / 'checks.json').read_text())['checks']
    results = {}
    with tempfile.TemporaryDirectory(prefix='codemode-') as directory:
        path = Path(directory) / 'check.task'
        for row in checks:
            calls = [[*c, False][:4] for c in row.get('calls', [])]
            tools = list(dict.fromkeys(c[0] for c in calls))
            path.write_bytes(tasks.pack(row['name'], row['script'], tools=[(t, False) for t in tools],
                                        calls=[(tools.index(t), args, reply, reject) for t, args, reply, reject in calls]))
            print(f'{row["name"]}: {row["about"]}')
            for name, argv in options.engine:
                limits = [text for flag, key in (('-s', 'steps'), ('-i', 'stop_ms')) if key in row for text in (flag, str(row[key]))]
                ends = [end_of(argv + limits + [str(path), 'check'])]
                while 'stop_ms' in row and 'died' not in ends[0] and len(ends) < options.rounds:
                    ends.append(end_of(argv + limits + [str(path), 'check']))
                end = ends[0]
                text = end.get('died') or ' '.join(filter(None, [end['end'], end.get('failure'), end['text'], f'at {end["line"]}:{end["column"]}' * bool(end['line'])]))
                passed = 'died' not in end and end['next'] and bool(re.match(row['want'], text))
                acts = sorted(e['act_us'] for e in ends if 'act_us' in e)
                results.setdefault(row['name'], {})[name] = {'passed': passed, 'end': text, 'next': end.get('next')} | ({'act_us': acts} if acts else {})
                act = f' (acts after {acts[len(acts) // 2]:.0f} us, at most {acts[-1]:.0f})' if acts else ''
                print(f'  {"pass" if passed else "FAIL"} {name:12} {text[:150]}{act}' + '; the next run fails' * (end.get('next') is False), flush=True)
    for name, _ in options.engine:
        print(f'{name}: {sum(r[name]["passed"] for r in results.values())} of {len(results)}')
    if options.out:
        options.out.write_text(json.dumps(results, indent=1) + '\n')
    return 0


def end_of(argv):
    try:
        done = subprocess.run(argv, capture_output=True, text=True, timeout=10)
    except subprocess.TimeoutExpired:
        return {'died': 'did not stop within 10 s'}
    if done.returncode or not done.stdout:
        return {'died': f'the host exited with {done.returncode}: {done.stderr.strip()[:200]}'}
    return json.loads(done.stdout, strict=False)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    commands.add_parser('list', help='show the workloads')
    runner = commands.add_parser('run', help='measure hosts; exits with 1 when an answer is wrong')
    checker = commands.add_parser('check', help='run the scripts of checks.json under limits')
    for command, rounds in (runner, 15), (checker, 9):
        command.add_argument('--engine', action='append', type=benchmark.named_command, required=True, metavar='NAME=HOST [-p]',
                             help='a host that bench/codemode/build.sh built; -p gives it a prepared realm; repeat for each engine')
        command.add_argument('--rounds', type=benchmark.positive, default=rounds, help=f'counted processes (default: {rounds})')
        command.add_argument('--out', type=Path, help='raw JSON path')
    runner.add_argument('--workload', action='append', help='workload or group; repeat to add more (default: the whole set)')
    runner.add_argument('--set', choices=('tuning', 'held-out', 'all'), default='tuning')
    runner.add_argument('--names', action=argparse.BooleanOptionalAction, help='show each workload (default: only for the tuning set)')
    runner.add_argument('--warmups', type=int, default=2)
    runner.add_argument('--memory-rounds', type=int, default=3)
    runner.add_argument('--timeout', type=float, default=60)
    runner.add_argument('--seed', type=int, default=1)
    reporter = commands.add_parser('report', help='print the report of a record again')
    reporter.add_argument('record', type=Path)
    reporter.add_argument('--names', action=argparse.BooleanOptionalAction, default=True)
    options = parser.parse_args()
    if options.action == 'list':
        for w in MANIFEST['workloads']:
            print(f'{w["group"]:6} {w["set"]:8} {w["name"]:18} {w["about"]}')
        return 0
    if options.action == 'report':
        return report(json.loads(options.record.read_text()), options.names)
    if options.action == 'check':
        return check(options)
    options.names = options.set == 'tuning' if options.names is None else options.names
    return int(run(options))


if __name__ == '__main__':
    sys.exit(main())
