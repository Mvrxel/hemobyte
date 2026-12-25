"""Compare JavaScript engines on workloads with verified answers. See docs/benchmark.md."""
import argparse
import contextlib
import hashlib
import json
import math
import os
import random
import resource
import select
import shlex
import shutil
import signal
import statistics
import subprocess
import sys
import tempfile
import time
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

from machine import machine

ROOT = Path(__file__).resolve().parent.parent
BENCH = ROOT / 'bench'
OCTANE = ROOT / '.deps' / 'octane'
MANIFEST = json.loads((BENCH / 'workloads.json').read_text())
# Every engine gets the same small environment, because its size moves the stack.
ENVIRONMENT = {'PATH': os.environ.get('PATH', os.defpath), 'LC_ALL': 'C.UTF-8', 'TZ': 'UTC'}
GNU_TIME = '/usr/bin/time'
RESAMPLES = 2000


def sha256(data):
    return hashlib.sha256(data).hexdigest()


# Answers


def printed(output):
    return output.decode()


def psychoscript(output):
    """Return what a PsychoScript program logged, if its outcome envelope reports a complete run."""
    envelope = json.loads(output)
    if envelope.get('ok') is not True:
        raise ValueError(f'outcome is not ok: {envelope.get("message")}')
    if envelope.get('truncated') is not False:
        raise ValueError('outcome is truncated')
    if envelope.get('value') is not None or envelope.get('warnings'):
        raise ValueError('outcome has an unexpected value or warnings')
    return ''.join(line + '\n' for line in envelope['logs'])


# An adapter prepends source, then turns standard output into the text the program printed.
ADAPTERS = {
    None: (b'', printed),
    'psychoscript': (b'const print = console.log;\n', psychoscript),
}


# Inputs


def fetch():
    """Download the pinned Octane files. They stay outside Git: deltablue.js is under the GPL."""
    OCTANE.mkdir(parents=True, exist_ok=True)
    for name, digest in MANIFEST['octane']['sha256'].items():
        path = OCTANE / name
        if path.exists() and sha256(path.read_bytes()) == digest:
            continue
        with urllib.request.urlopen(MANIFEST['octane']['url'] + name, timeout=60) as response:
            data = response.read()
        if sha256(data) != digest:
            sys.exit(f'{name}: downloaded file does not match its pinned SHA-256')
        path.write_bytes(data)


def program(workload):
    """Return the single self-contained source file every engine runs for this workload."""
    parts = []
    for name in workload.get('js', []):
        path = OCTANE / name.removeprefix('octane/') if name.startswith('octane/') else BENCH / name
        if not path.exists():
            sys.exit(f'{path} is missing; run: python3 tools/benchmark.py fetch')
        data = path.read_bytes()
        if name.startswith('octane/') and sha256(data) != MANIFEST['octane']['sha256'][path.name]:
            sys.exit(f'{path} does not match its pinned SHA-256; delete it and run fetch')
        parts.append(data)
    before, after = workload.get('before', ''), workload.get('after', '')
    return b'\n'.join([before.encode()] * bool(before) + parts + [after.encode()] * bool(after))


def named_command(text):
    name, _, command = text.partition('=')
    argv = shlex.split(command)
    if not name or not argv:
        raise argparse.ArgumentTypeError(f'{text!r}: expected NAME=COMMAND')
    found = shutil.which(argv[0])
    if not found:
        raise argparse.ArgumentTypeError(f'{argv[0]}: no such executable')
    # Engines run in a scratch directory, so make every file argument absolute.
    return name, [os.path.abspath(found)] + [os.path.abspath(a) if os.path.isfile(a) else a for a in argv[1:]]


def named_adapter(text):
    name, _, adapter = text.partition('=')
    if adapter not in ADAPTERS or not adapter:
        raise argparse.ArgumentTypeError(f'{text!r}: expected NAME=ADAPTER, adapters: {", ".join(filter(None, ADAPTERS))}')
    return name, adapter


def files(argv):
    found = {}
    for a in filter(os.path.isfile, argv):
        with open(a, 'rb') as file:
            # A file just linked can sit in fewer blocks of physical memory than a copy of it, and then it starts faster.
            # Reading every engine from disk again removes that advantage.
            os.fsync(file.fileno())
            os.posix_fadvise(file.fileno(), 0, 0, os.POSIX_FADV_DONTNEED)
            data = file.read()
        found[a] = {'sha256': sha256(data), 'bytes': len(data), 'realpath': os.path.realpath(a)}
    return found


def select_workloads(names, sets):
    chosen = []
    for name in names or ['all']:
        matches = [w for w in MANIFEST['workloads'] if name in ('all', w['group'], w['name'])]
        if not matches:
            sys.exit(f'{name}: no such workload or group')
        allowed = [w for w in matches if w['set'] in sets]
        if not allowed:
            sys.exit(f'{name}: only in the {matches[0]["set"]} set; pass --set {matches[0]["set"]} if you mean to run it')
        chosen += [w for w in allowed if w not in chosen]
    return chosen


# Measurement


def execute(argv, scratch, timeout):
    """Run one process alone and return its measurements and its output."""
    sample = {'timed_out': False}
    with open(scratch / 'stdout', 'w+b') as out, open(scratch / 'stderr', 'w+b') as err:
        start = time.perf_counter_ns()
        try:
            process = subprocess.Popen(argv, stdin=subprocess.DEVNULL, stdout=out, stderr=err, cwd=scratch,
                                       env=ENVIRONMENT, process_group=0)
        except OSError as error:
            return sample | {'failure': f'cannot start: {error.strerror}'}, b'', b''
        exited = []
        try:
            watcher = select.poll()
            pidfd = os.pidfd_open(process.pid)
            watcher.register(pidfd, select.POLLIN)
            exited = watcher.poll(timeout * 1000)
        finally:
            if not exited:
                os.killpg(process.pid, signal.SIGKILL)
        _, status, usage = os.wait4(process.pid, 0)
        sample['wall_ns'] = time.perf_counter_ns() - start
        os.close(pidfd)
        with contextlib.suppress(ProcessLookupError):
            os.killpg(process.pid, signal.SIGKILL)  # Anything the engine left running.
        process.returncode = os.waitstatus_to_exitcode(status)
        sample |= {
            'timed_out': not exited, 'exit': process.returncode,
            'user_s': usage.ru_utime, 'system_s': usage.ru_stime,
            'major_faults': usage.ru_majflt, 'preemptions': usage.ru_nivcsw,
        }
        out.seek(0)
        err.seek(0)
        return sample, out.read(), err.read()


def failure(sample, output, decode, expected):
    """Explain why a run doesn't count, or return None when it exited cleanly with the right answer."""
    if 'failure' in sample:
        return sample['failure']
    if sample['timed_out']:
        return 'timed out'
    if sample['exit'] < 0:
        return f'killed by {signal.Signals(-sample["exit"]).name}'
    if sample['exit']:
        return f'exit status {sample["exit"]}'
    try:
        answer = decode(output)
    except (ValueError, KeyError, TypeError, AttributeError) as error:
        return f'unreadable output: {error}'
    return None if answer == expected else 'wrong output'


def measure(engines, workloads, options, scratch):
    rng = random.Random(options.seed)
    samples, rejected = [], {}
    phases = (['warmup'] * options.warmups + ['timed'] * options.rounds + ['memory'] * options.memory_rounds)
    numbers = {phase: 0 for phase in phases}
    for step, phase in enumerate(phases):
        if sys.stderr.isatty():
            print(f'\rround {step + 1}/{len(phases)} ({phase})', end='\n' * (step + 1 == len(phases)), file=sys.stderr, flush=True)
        for workload in workloads:
            for name in rng.sample(list(engines), len(engines)):
                if (name, workload['name']) in rejected:
                    continue
                argv = engines[name]['argv'] + [str(scratch / str(engines[name]['adapter']) / f'{workload["name"]}.js')]
                peak = scratch / 'peak'
                if phase == 'memory':
                    # wait4 in this process would report Python's own peak, which exec carries over.
                    argv = [GNU_TIME, '-f', '%M', '-o', str(peak)] + argv
                sample, output, errors = execute(argv, scratch, options.timeout)
                sample = {'engine': name, 'workload': workload['name'], 'phase': phase, 'round': numbers[phase]} | sample
                reason = failure(sample, output, ADAPTERS[engines[name]['adapter']][1], workload['expect'])
                sample['ok'] = reason is None
                if phase == 'memory' and sample['ok']:
                    sample['peak_kib'] = int(peak.read_text())
                if reason:
                    hint = (errors or output).decode(errors='replace').strip().partition('\n')[0][:160]
                    reason += f': {hint}' * bool(hint)
                    sample |= {'failure': reason, 'stdout': output[-500:].decode(errors='replace'),
                               'stderr': errors[-500:].decode(errors='replace')}
                    rejected[name, workload['name']] = reason
                samples.append(sample)
        numbers[phase] += 1
    return samples, rejected


def script_mode(engine, scratch, timeout):
    """Report whether top-level code sees a global `this`. Only a script does; a module doesn't."""
    prefix, decode = ADAPTERS[engine['adapter']]
    path = scratch / 'mode.js'
    path.write_bytes(prefix + b'print(typeof this);\n')
    sample, output, _ = execute(engine['argv'] + [str(path)], scratch, timeout)
    for mode, seen in ('script', 'object\n'), ('module or strict', 'undefined\n'):
        if failure(sample, output, decode, seen) is None:
            return mode
    return 'unknown'


# Statistics


def geometric_mean(values):
    return math.exp(statistics.fmean(map(math.log, values))) if values else None


def describe(values):
    """Median and tail of wall times. With few rounds, p95 lies between the two slowest runs."""
    quarter = statistics.quantiles(values, n=4, method='inclusive')
    return {'median': statistics.median(values), 'p95': statistics.quantiles(values, n=20, method='inclusive')[-1],
            'min': min(values), 'max': max(values), 'iqr_over_median': (quarter[2] - quarter[0]) / quarter[1]}


def summarize(samples, rejected, engines, workloads, baseline, seed, references=()):
    """Reduce samples to results per pair and geometric mean speedups over the baseline.

    A rejected pair contributes to no result, even when some of its runs were correct. With references,
    add the headline of docs/speed.md for every other engine that needs no adapter.
    """
    results, walls = {}, {}
    for name in engines:
        results[name] = {}
        for workload in workloads:
            key = name, workload['name']
            if key in rejected:
                results[name][workload['name']] = {'ok': False, 'failure': rejected[key]}
                continue
            mine = [s for s in samples if (s['engine'], s['workload']) == key]
            timed = [s for s in mine if s['phase'] == 'timed']
            walls[key] = [s['wall_ns'] / 1e6 for s in timed]
            wall = describe(walls[key])
            results[name][workload['name']] = {
                'ok': True, 'runs': len(timed), 'wall_ms': wall,
                'cpu_ms_median': statistics.median((s['user_s'] + s['system_s']) * 1000 for s in timed),
                'per_second': workload['ops'] / wall['median'] * 1000, 'unit': workload['unit'],
                'peak_kib': max((s['peak_kib'] for s in mine if 'peak_kib' in s), default=None),
            }

    # Resample whole rounds, so noise shared by neighbouring runs stays paired.
    rounds = max(map(len, walls.values()), default=0)
    rng = random.Random(seed)
    draws = [[rng.randrange(rounds) for _ in range(rounds)] for _ in range(RESAMPLES)] if rounds else []
    medians = {key: [statistics.median(values)] + [statistics.median([values[i] for i in draw]) for draw in draws]
               for key, values in walls.items()}
    # Entry 0 is the measured speedup and the rest are resampled.
    speedups = {(name, work): [b / e for b, e in zip(medians[baseline, work], medians[name, work])]
                for name, work in walls if (baseline, work) in walls}

    def interval(series):
        ordered = sorted(series[1:])
        return {'speedup': series[0], 'low': ordered[int(0.025 * len(ordered))], 'high': ordered[int(0.975 * len(ordered))]}

    def mean(name, names):
        if not names:
            return {'workloads': 0}
        return {'workloads': len(names)} | interval([geometric_mean(v) for v in zip(*(speedups[name, w] for w in names))])

    for (name, work), series in speedups.items():
        results[name][work] |= interval(series)
    native = [name for name in engines if engines[name]['adapter'] is None]
    means = {}
    for name in engines:
        means[name] = {}
        for group in [*dict.fromkeys(w['group'] for w in workloads), 'all']:
            names = [w['name'] for w in workloads if group in ('all', w['group'])]
            paired = [w for w in names if (name, w) in speedups]
            common = [w for w in names if all((n, w) in speedups for n in native)]
            means[name][group] = {'selected': len(names), 'paired': mean(name, paired),
                                  'common': mean(name, common) if name in native else None}
    summary = {'baseline': baseline, 'results': results, 'geometric_means': means}
    if not references:
        return summary

    # The reference of a workload is the one with the lower median. Resampling can change which one that is.
    fastest = {}
    for workload in workloads:
        answered = [r for r in references if (r, workload['name']) in medians]
        if answered:
            fastest[workload['name']] = min(answered, key=lambda r: medians[r, workload['name']][0]), answered
    summary |= {'references': list(references), 'headline': {}}
    for name in [n for n in native if n not in references]:
        summary['headline'][name] = {}
        for chosen in dict.fromkeys(w['set'] for w in workloads):
            ratios, peaks, slower = [], [], []
            for work in [w['name'] for w in workloads if w['set'] == chosen]:
                if (name, work) not in medians or work not in fastest:
                    continue
                reference, answered = fastest[work]
                best = map(min, zip(*(medians[r, work] for r in answered)))
                ratios.append([b / e for b, e in zip(best, medians[name, work])])
                results[name][work]['reference'] = {'engine': reference} | interval(ratios[-1])
                if ratios[-1][0] < 1:
                    slower.append(work)
                peak, against = results[name][work]['peak_kib'], results[reference][work]['peak_kib']
                if peak and against:
                    results[name][work]['reference']['peak_ratio'] = peak / against
                    peaks.append(peak / against)
            summary['headline'][name][chosen] = {
                'workloads': len(ratios), 'in_set': sum(w['set'] == chosen for w in MANIFEST['workloads']),
                'peak_ratio': geometric_mean(peaks), 'slower': slower,
            } | (interval([geometric_mean(v) for v in zip(*ratios)]) if ratios else {})
    return summary


# Report


def headline(record):
    summary = record['summary']
    width = max(map(len, record['engines']))
    print(f'\nThe faster of {" and ".join(summary["references"])} over each engine\'s time, geometric mean [95% interval]. '
          'The tuning row is the headline.')
    print(f'{"engine":{width}} {"set":8} {"speedup":>30} {"n":>7} {"peak memory":>12} {"slower than the reference":>26}')
    for name, sets in summary['headline'].items():
        for chosen, entry in sets.items():
            peak = '-' if entry['peak_ratio'] is None else f'{entry["peak_ratio"]:.3f}x'
            print(f'{name:{width}} {chosen:8} {ratio(entry):>30} {entry["workloads"]:3}/{entry["in_set"]:<3} {peak:>12} '
                  f'{len(entry["slower"]):>26}' + ' (part of the set)' * (entry['workloads'] < entry['in_set']))


def ratio(entry):
    return f'{entry["speedup"]:.3f}x [{entry["low"]:.3f}, {entry["high"]:.3f}]' if entry and 'speedup' in entry else '-'


def quantity(value):
    scale, suffix = next((s for s in ((1e6, 'M'), (1e3, 'k')) if value >= s[0]), (1, ''))
    return f'{value / scale:.1f}{suffix}'


def report(record):
    summary, engines = record['summary'], record['engines']
    baseline = summary['baseline']
    width = max(map(len, engines))
    print(f'{"workload":19} {"engine":{width}} {"median ms":>10} {"p95":>9} {"max":>9} {"IQR":>6} {"CPU ms":>9} '
          f'{"peak MiB":>8} {"throughput":>21}  speedup over {baseline} [95% interval]' +
          '   over the faster reference' * ('headline' in summary))
    for work in record['workloads']:
        for name in engines:
            entry = summary['results'][name][work]
            if not entry['ok']:
                print(f'{work:19} {name:{width}} REJECTED: {entry["failure"]}')
                continue
            wall, peak = entry['wall_ms'], entry['peak_kib']
            rate = f'{quantity(entry["per_second"])} {entry["unit"]}/s'
            print(f'{work:19} {name:{width}} {wall["median"]:10.2f} {wall["p95"]:9.2f} {wall["max"]:9.2f} '
                  f'{wall["iqr_over_median"]:6.1%} {entry["cpu_ms_median"]:9.2f} '
                  f'{"-" if peak is None else format(peak / 1024, ".1f"):>8} {rate:>21}  '
                  f'{"baseline" if name == baseline else ratio(entry):33}' +
                  (f'{ratio(entry["reference"])} {entry["reference"]["engine"]}' if 'reference' in entry else ''))
    print(f'\nGeometric mean speedup over {baseline}. "Own" uses each workload that this engine and the baseline '
          'both answered.\n"Shared" uses those that every engine without an adapter answered; compare engines only there.')
    print(f'{"engine":{width}} {"group":8} {"own":>30} {"n":>7}   {"shared":>30} {"n":>7}')
    for name, groups in summary['geometric_means'].items():
        if name == baseline:
            continue
        for group, entry in groups.items():
            own, shared = entry['paired'], entry['common']
            print(f'{name:{width}} {group:8} {ratio(own):>30} {own["workloads"]:3}/{entry["selected"]:<3}   '
                  f'{ratio(shared):>30} ' + (f'{shared["workloads"]:3}/{entry["selected"]:<3}' if shared else '      -'))
    if 'headline' in summary:
        headline(record)
    for warning in record['warnings']:
        print(f'warning: {warning}')


# Commands


def stolen_ticks(cpu):
    """Time the hypervisor gave to other guests while this CPU had work, in clock ticks."""
    return next(int(line.split()[8]) for line in Path('/proc/stat').read_text().splitlines() if line.startswith(f'cpu{cpu} '))


def git(*arguments):
    return subprocess.run(['git', *arguments], cwd=ROOT, capture_output=True, text=True).stdout.strip()


def run(options):
    engines = {}
    adapters = dict(options.adapter)
    for name, argv in options.engine:
        if name in engines:
            sys.exit(f'{name}: engine named twice')
        engines[name] = {'argv': argv, 'adapter': adapters.pop(name, None), 'files': files(argv)}
    if adapters:
        sys.exit(f'{", ".join(adapters)}: adapter for an engine that is not listed')
    baseline = options.baseline or next(iter(engines))
    if baseline not in engines:
        sys.exit(f'{baseline}: baseline is not one of the engines')
    references = options.reference or [name for name in ('qjs', 'qjs-ng') if name in engines]
    if unknown := [name for name in references if name not in engines or engines[name]['adapter']]:
        sys.exit(f'{", ".join(unknown)}: a reference must be one of the engines and need no adapter')
    if options.memory_rounds and not os.access(GNU_TIME, os.X_OK):
        sys.exit(f'{GNU_TIME} is missing; run .agents/setup or pass --memory-rounds 0')
    workloads = select_workloads(options.workload, ('tuning', 'held-out') if options.set == 'all' else (options.set,))
    cpus = os.sched_getaffinity(0)
    cpu = max(cpus) if options.cpu is None else options.cpu
    if cpu not in cpus:
        sys.exit(f'CPU {cpu} is not available; choose from {sorted(cpus)}')
    out = options.out or ROOT / 'build' / f'benchmark-{datetime.now(timezone.utc):%Y%m%dT%H%M%SZ}.json'
    out.parent.mkdir(parents=True, exist_ok=True)

    record = {
        'schema': 1, 'started': datetime.now(timezone.utc).isoformat(timespec='seconds'),
        'command': sys.argv, 'environment': ENVIRONMENT, 'machine': machine(), 'cpu': cpu,
        'options': {'rounds': options.rounds, 'warmups': options.warmups, 'memory_rounds': options.memory_rounds,
                    'timeout_s': options.timeout, 'seed': options.seed},
        'source': {'revision': git('rev-parse', 'HEAD'), 'modified': git('status', '--porcelain').splitlines(),
                   'harness_sha256': sha256(Path(__file__).read_bytes()),
                   'manifest_sha256': sha256((BENCH / 'workloads.json').read_bytes())},
        'engines': engines, 'workloads': {}, 'warnings': [],
    }
    # The child inherits this CPU. This process sleeps while the child runs.
    os.sched_setaffinity(0, {cpu})
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    resource.setrlimit(resource.RLIMIT_FSIZE, (256 << 20, resource.getrlimit(resource.RLIMIT_FSIZE)[1]))
    with tempfile.TemporaryDirectory(prefix='benchmark-') as directory:
        scratch = Path(directory)
        for workload in workloads:
            source = program(workload)
            hashes = {}
            for adapter in {engine['adapter'] for engine in engines.values()}:
                (scratch / str(adapter)).mkdir(exist_ok=True)
                adapted = ADAPTERS[adapter][0] + source
                (scratch / str(adapter) / f'{workload["name"]}.js').write_bytes(adapted)
                hashes[adapter or 'unmodified'] = sha256(adapted)
            record['workloads'][workload['name']] = {
                'group': workload['group'], 'set': workload['set'], 'source_sha256': hashes, 'expect': workload['expect'],
                'ops': workload['ops'], 'unit': workload['unit']}
        for name, engine in engines.items():
            engine['mode'] = script_mode(engine, scratch, options.timeout)
            if engine['mode'] == 'unknown':
                record['warnings'].append(f'{name} did not say whether it runs these files as scripts')
            elif engine['mode'] != 'script':
                record['warnings'].append(f'{name} runs these files as {engine["mode"]} code, not as scripts')
            if engine['adapter']:
                record['warnings'].append(f'{name} uses the {engine["adapter"]} adapter: its times include a different '
                                          'host, its own setup and its output envelope')
        record['load_before'], stolen = os.getloadavg(), stolen_ticks(cpu)
        started = time.perf_counter()
        samples, rejected = measure(engines, workloads, options, scratch)
        record['duration_s'] = time.perf_counter() - started
        record['load_after'] = os.getloadavg()
        record['stolen_s'] = (stolen_ticks(cpu) - stolen) / os.sysconf('SC_CLK_TCK')
    if record['load_before'][0] > 0.5:
        record['warnings'].append(f'load average was {record["load_before"][0]:.2f} at the start; other work may have run')
    if record['stolen_s'] > 0.01 * record['duration_s']:
        record['warnings'].append(f'the hypervisor took {record["stolen_s"]:.1f} s from this CPU')
    for name, engine in engines.items():
        if not all(map(os.path.isfile, engine['files'])) or files(engine['argv']) != engine['files']:
            rejected |= {(name, w['name']): 'engine changed during the run' for w in workloads}
    record['samples'] = samples
    record['summary'] = summarize(samples, rejected, engines, workloads, baseline, options.seed, references)
    out.write_text(json.dumps(record, indent=1) + '\n')
    report(record)
    print(f'raw samples: {out}')
    return 1 if rejected else 0


def train(options):
    """Run each tuning workload once and check it, so that an instrumented build records its profile."""
    argv = named_command(f'train={options.command}')[1]
    with tempfile.TemporaryDirectory(prefix='train-') as directory:
        scratch = Path(directory)
        for workload in select_workloads(None, ('tuning',)):
            path = scratch / f'{workload["name"]}.js'
            path.write_bytes(program(workload))
            sample, output, errors = execute([*argv, str(path)], scratch, options.timeout)
            if reason := failure(sample, output, printed, workload['expect']):
                sys.exit(f'{workload["name"]}: {reason} {errors[-500:].decode(errors="replace")}')
    return 0


def positive(text):
    value = int(text)
    if value < 1:
        raise argparse.ArgumentTypeError('expected at least 1')
    return value


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    commands.add_parser('list', help='show workloads and groups')
    commands.add_parser('fetch', help='download the pinned Octane programs into .deps/octane')
    trainer = commands.add_parser('train', help='run the tuning set once with a build that records a PGO profile')
    trainer.add_argument('command', help='command that takes a JavaScript file as its last argument')
    trainer.add_argument('--timeout', type=float, default=600, help='seconds before a run is killed (default: 600)')
    runner = commands.add_parser('run', help='measure engines; exits with 1 when any pair is rejected')
    runner.add_argument('--engine', action='append', type=named_command, required=True, metavar='NAME=COMMAND',
                        help='command that takes a JavaScript file as its last argument; repeat for each engine')
    runner.add_argument('--adapter', action='append', type=named_adapter, default=[], metavar='NAME=ADAPTER',
                        help='adapter for an engine with another host interface')
    runner.add_argument('--baseline', help='engine that speedups are relative to (default: the first)')
    runner.add_argument('--reference', action='append', metavar='NAME',
                        help='engine that the headline compares with; repeat for each (default: qjs and qjs-ng)')
    runner.add_argument('--workload', action='append', metavar='NAME',
                        help='workload, group or "all"; repeat to add more (default: the whole set)')
    runner.add_argument('--set', choices=('tuning', 'held-out', 'all'), default='tuning',
                        help='workloads to choose from; held-out ones run only at milestones (default: tuning)')
    runner.add_argument('--rounds', type=positive, default=15, help='counted runs of each pair (default: 15)')
    runner.add_argument('--warmups', type=int, default=2, help='verified but uncounted runs of each pair (default: 2)')
    runner.add_argument('--memory-rounds', type=int, default=3, help='separate peak memory runs (default: 3)')
    runner.add_argument('--timeout', type=float, default=60, help='seconds before a run is killed (default: 60)')
    runner.add_argument('--cpu', type=int, help='logical CPU to run on (default: the last one available)')
    runner.add_argument('--seed', type=int, default=1, help='seed for engine order and resampling')
    runner.add_argument('--out', type=Path, help='raw JSON path (default: build/benchmark-<time>.json)')
    options = parser.parse_args()
    if options.action == 'fetch':
        return fetch()
    if options.action == 'train':
        return train(options)
    if options.action == 'list':
        for w in MANIFEST['workloads']:
            print(f'{w["group"]:8} {w["set"]:8} {w["name"]:19} {w["about"]}')
        return 0
    return run(options)


if __name__ == '__main__':
    sys.exit(main())
