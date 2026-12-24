#!/usr/bin/env python3
"""Check deterministic agent workflows on named JavaScript engines. See docs/agents.md."""
import argparse
import json
import math
import os
import random
import resource
import sys
import tempfile
from collections import Counter
from datetime import datetime, timezone
from itertools import zip_longest
from pathlib import Path

import benchmark

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / 'build'
TASKS = ROOT / 'tasks'
NATIVE = BUILD / 'agent-host'
EXPECTED = json.loads((TASKS / 'expected.json').read_text())
OUTCOMES = ('pass', 'fail', 'unsupported', 'unavailable', 'crash', 'timeout')


def variant(argv, adapter=None):
    available = Path(argv[0]).is_file() and os.access(argv[0], os.X_OK)
    return {'argv': argv, 'adapter': adapter, 'available': available,
            'files': benchmark.files(argv) if available else {}}


def discover():
    variants = {
        'hemobyte': variant([str(BUILD / 'hemobyte')]),
        'qjs': variant([str(BUILD / 'qjs'), '--script']),
        'qjs-ng': variant([str(BUILD / 'qjs-ng'), '--script']),
        'psychoscript': variant([str(BUILD / 'psychoscript-blood'), '--file'], 'psychoscript'),
    }
    for path in sorted(BUILD.glob('hemobyte-*')):
        if path.is_file() and os.access(path, os.X_OK):
            variants[path.name] = variant([str(path)])
    provenance = BUILD / 'references.json'
    if provenance.is_file():
        for ref in json.loads(provenance.read_text())['references'].values():
            if 'binary' in ref:
                path = str(ROOT / ref['binary'])
                for engine in variants.values():
                    if engine['files'].get(path, {}).get('sha256') == ref['sha256']:
                        engine['revision'] = ref['revision']
    return variants


def select(names, variants, parser):
    chosen = {}
    for name in names:
        if '=' in name:
            try:
                name, argv = benchmark.named_command(name)
            except (argparse.ArgumentTypeError, ValueError) as error:
                parser.error(str(error))
            if name in variants:
                parser.error(f'{name}: already registered; choose a new variant name')
            chosen[name] = variant(argv)
        elif name in variants:
            chosen[name] = variants[name]
        else:
            parser.error(f'{name}: unknown variant; use list or NAME=COMMAND')
    if len(names) != len(chosen):
        parser.error('variant named twice')
    return chosen


def verdict(sample, output, errors, adapter, expected):
    detail = errors.decode(errors='replace').strip().partition('\n')[0][:200]
    if sample['timed_out']:
        return 'timeout', 'time limit exceeded'
    if sample.get('exit') == 2 and errors.startswith(b'UnsupportedError:'):
        return 'unsupported', detail
    if sample.get('exit') == 101 or errors.startswith(b'blood failure:'):
        return 'crash', detail or 'Blood trap (exit 101)'
    if sample.get('exit', 0) < 0:
        return 'crash', detail or f'signal {-sample["exit"]}'
    decode = benchmark.ADAPTERS[adapter][1]
    reason = benchmark.failure(sample, output, decode, expected)
    if reason == 'wrong output':
        actual = decode(output)
        pairs = zip_longest(expected.splitlines(True), actual.splitlines(True))
        for index, (want, got) in enumerate(pairs, 1):
            if want != got:
                return 'fail', f'event {index}: expected {want!r}, got {got!r}'[:400]
    if reason or errors:
        return 'fail', (reason or 'unexpected stderr') + (f': {detail}' if detail else '')
    return 'pass', ''


def attempt(engine, source, expected, timeout, phase):
    # Keep the input and GNU time output separate from the engine's working directory.
    with tempfile.TemporaryDirectory(prefix='agents-') as directory:
        root = Path(directory)
        script, scratch, peak = root / 'task.js', root / 'work', root / 'peak'
        script.write_bytes(source)
        scratch.mkdir()
        argv = [*engine['argv'], str(script)]
        if phase == 'memory':
            argv = [benchmark.GNU_TIME, '-f', '%M', '-o', str(peak), *argv]
        sample, output, errors = benchmark.execute(argv, scratch, timeout)
        outcome, reason = verdict(sample, output, errors, engine['adapter'], expected)
        if outcome == 'pass':
            extras = sorted(p.name for p in scratch.iterdir() if p.name not in ('stdout', 'stderr'))
            if extras:
                outcome, reason = 'fail', f'unexpected files: {extras[:5]}'
            elif phase == 'memory':
                sample['peak_kib'] = int(peak.read_text())
            elif phase == 'check':
                lines = benchmark.ADAPTERS[engine['adapter']][1](output).splitlines()
                sample['answer'] = json.loads(lines[-1])[1]
        if reason:
            sample |= {'reason': reason, 'stdout': output[-1000:].decode(errors='replace'),
                       'stderr': errors[-1000:].decode(errors='replace')}
        return sample | {'outcome': outcome}


def summarize(record):
    results, engines = record['results'], record['variants']
    record['summary'] = {}
    for name, rows in results.items():
        counts = Counter(row['outcome'] for row in rows.values())
        record['summary'][name] = {k: counts[k] for k in OUTCOMES} | {
            'total': len(rows), 'success_rate': counts['pass'] / len(rows)}
        if not record['rounds']:
            continue
        for task, row in rows.items():
            if row['outcome'] != 'pass':
                continue
            samples = [s for s in record['samples'] if s['variant'] == name and s['task'] == task]
            wall = benchmark.describe([s['wall_ns'] / 1e6 for s in samples if s['phase'] == 'timed'])
            row |= {'wall_ms': wall, 'tasks_per_second': 1000 / wall['median'],
                    'peak_kib': next(s['peak_kib'] for s in samples if s['phase'] == 'memory')}

    # PsychoScript runs an async function body and serializes its own host envelope.
    scripts = [name for name, engine in engines.items() if engine.get('mode') == 'script']
    if len(scripts) >= 2:
        shared = [t for t in record['tasks'] if all(results[n][t]['outcome'] == 'pass' for n in scripts)]
        base = scripts[0]
        record['comparison'] = {'baseline': base, 'variants': scripts, 'shared_tasks': shared}
        for name in scripts:
            for task in shared:
                row = results[name][task]
                row['speedup'] = results[base][task]['wall_ms']['median'] / row['wall_ms']['median']
            record['summary'][name]['geometric_mean_speedup'] = benchmark.geometric_mean(
                [results[name][t]['speedup'] for t in shared])


def run(engines, options):
    tasks = {name: EXPECTED[name] for name in options.task or EXPECTED}
    sources = {name: (TASKS / f'{name}.js').read_bytes() for name in tasks}
    if options.mode == 'mock':
        prelude = (TASKS / 'mock.js').read_bytes()
        sources = {name: prelude + (TASKS / 'mock' / f'{name}.js').read_bytes() + src + b'\ncomplete(answer);\n'
                   for name, src in sources.items()}
    expected = {name: ''.join(json.dumps(event, separators=(',', ':')) + '\n' for event in task['trace'])
                for name, task in tasks.items()}
    results = {name: {} for name in engines}
    record = {'schema': 1, 'mode': options.mode, 'variants': engines, 'tasks': tasks,
              'revision': benchmark.git('rev-parse', 'HEAD'), 'command': sys.argv,
              'harness_sha256': benchmark.sha256(Path(__file__).read_bytes()),
              'started': datetime.now(timezone.utc).isoformat(timespec='seconds'),
              'rounds': options.rounds, 'seed': options.seed, 'timeout_s': options.timeout,
              'source_sha256': {name: benchmark.sha256(data) for name, data in sources.items()},
              'results': results, 'samples': []}
    phases = ['check']
    if options.rounds and (options.mode == 'mock' or 'hemobyte' in engines):
        cpu = max(os.sched_getaffinity(0))
        record |= {'cpu': cpu, 'machine': benchmark.machine(), 'environment': benchmark.ENVIRONMENT}
        os.sched_setaffinity(0, {cpu})
        phases += ['timed'] * options.rounds + ['memory']
    for name, engine in engines.items():
        if options.mode == 'native' and name != 'hemobyte':
            reason = 'no native binding for these task tools; JS mocks disabled'
            results[name] = {t: {'outcome': 'unsupported', 'reason': reason} for t in tasks}
        elif not engine['available']:
            results[name] = {t: {'outcome': 'unavailable', 'reason': engine['argv'][0]} for t in tasks}
        elif options.mode == 'native':
            engine['mode'] = 'Blood host'
        elif options.rounds:
            if engine['adapter']:
                engine['mode'] = 'async function body'
            else:
                with tempfile.TemporaryDirectory(prefix='agents-mode-') as directory:
                    engine['mode'] = benchmark.script_mode(engine, Path(directory), options.timeout)
    rng = random.Random(options.seed)
    for index, phase in enumerate(phases):
        for task in tasks:
            for name in rng.sample(list(engines), len(engines)):
                if task in results[name] and results[name][task]['outcome'] != 'pass':
                    continue
                sample = attempt(engines[name], sources[task], expected[task], options.timeout, phase)
                record['samples'].append({'variant': name, 'task': task, 'phase': phase, 'round': index} | sample)
                if phase == 'check' or sample['outcome'] != 'pass':
                    results[name][task] = {k: sample[k] for k in ('outcome', 'reason', 'answer') if k in sample}
    for name, engine in engines.items():
        if engine['available'] and benchmark.files(engine['argv']) != engine['files']:
            results[name] = {t: {'outcome': 'fail', 'reason': 'engine changed during run'} for t in tasks}
    summarize(record)
    return record


def report(record):
    if 'results' not in record:
        for name, engine in record['variants'].items():
            status = 'ready' if engine['available'] else 'missing'
            print(f'{name:20} {status:8} {" ".join(engine["argv"])}')
        print(f'\nNative hemobyte: {record["modes"]["native"]}')
        print('\nTasks:')
        for name, about in record['tasks'].items():
            print(f'{name:12} {about}')
        return
    print(f'Tools: {record["mode"]}')
    for name, rows in record['results'].items():
        counts = record['summary'][name]
        label = ' (async body, separate host)' if record['variants'][name]['adapter'] else ''
        print(f'{name}{label}: {counts["pass"]}/{counts["total"]} passed')
        for task, row in rows.items():
            detail = row.get('reason', '')
            if 'wall_ms' in row:
                wall = row['wall_ms']
                detail = (f'{wall["median"]:.3f} ms median, {wall["p95"]:.3f} ms p95, '
                          f'{row["tasks_per_second"]:.1f} tasks/s, {row["peak_kib"]} KiB peak')
                if 'speedup' in row:
                    detail += f', {row["speedup"]:.3f}x vs {record["comparison"]["baseline"]}'
            elif 'answer' in row:
                detail = json.dumps(row['answer'])
            print(f'  {task:12} {row["outcome"]:12} {detail}'.rstrip())


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='action', required=True)
    for name, help_text in [('list', 'discover variants and tasks'), ('run', 'check one variant'),
                            ('compare', 'check two or more variants')]:
        cmd = commands.add_parser(name, help=help_text)
        cmd.add_argument('--json', nargs='?', const='-', metavar='PATH', help='JSON to PATH or stdout (-)')
        if name == 'list':
            continue
        cmd.add_argument('variants', nargs='*', metavar='VARIANT', help='registered name or NAME=COMMAND')
        cmd.add_argument('--task', action='append', choices=EXPECTED, help='repeat to select tasks, default: all')
        cmd.add_argument('--mode', choices=('mock', 'native'), default='mock')
        cmd.add_argument('--max-calls', type=int, help='per-task native tool budget (default: 16)')
        cmd.add_argument('--timeout', type=float, default=5, help='seconds per process (default: 5)')
        cmd.add_argument('--rounds', type=benchmark.positive, default=0, help='timed rounds after checks (default: none)')
        cmd.add_argument('--seed', type=int, default=1, help='seed for interleaving variants')
    args = parser.parse_args()
    variants = discover()
    if args.action == 'list':
        record = {'schema': 1, 'variants': variants, 'tasks': {n: t['about'] for n, t in EXPECTED.items()},
                  'modes': {'mock': 'JavaScript tools', 'native': f'Blood tools ({NATIVE})'}}
    else:
        if args.max_calls is not None and (args.mode != 'native' or not 0 <= args.max_calls <= 2**32 - 1):
            parser.error('--max-calls requires --mode native and an unsigned 32-bit count')
        if args.mode == 'native':
            argv = [str(NATIVE)]
            if args.max_calls is not None:
                argv += ['--max-calls', str(args.max_calls)]
            variants['hemobyte'] = variant(argv)
            defaults = ['hemobyte', 'qjs', 'qjs-ng', 'psychoscript']
        else:
            defaults = ['qjs', 'qjs-ng']
        names = args.variants or (defaults[:1] if args.action == 'run' else defaults)
        if args.action == 'run' and len(names) != 1:
            parser.error('run takes one variant; use compare for multiple variants')
        if args.action == 'compare' and len(names) < 2:
            parser.error('compare takes at least two variants')
        if not math.isfinite(args.timeout) or args.timeout <= 0:
            parser.error('timeout must be positive and finite')
        resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
        limits = resource.getrlimit(resource.RLIMIT_FSIZE)
        resource.setrlimit(resource.RLIMIT_FSIZE, (1 << 20, limits[1]))
        record = run(select(names, variants, parser), args)
        resource.setrlimit(resource.RLIMIT_FSIZE, limits)
    if args.json == '-':
        print(json.dumps(record, indent=2))
    else:
        report(record)
        if args.json:
            path = Path(args.json)
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(json.dumps(record, indent=2) + '\n')
    return int(any(c['pass'] != c['total'] for c in record.get('summary', {}).values()))


if __name__ == '__main__':
    sys.exit(main())
