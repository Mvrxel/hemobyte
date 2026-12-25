"""Build the release binary with full LTO, a profile of the tuning set and its function order. See docs/release.md."""
import argparse
import json
import os
import re
import shlex
import shutil
import subprocess
import sys
import tempfile
from collections import Counter
from pathlib import Path

import benchmark

ROOT = benchmark.ROOT
FLAGS = ['--release', '--lto', 'full']
# What each program is built from. "native.main" is the shell with the native tier.
ENTRIES = {'shell.main': ['engine', 'cli'], 'native.main': ['engine', 'cli', 'jit']}
# LLVM options that keep the interpreter loop's own state in registers. docs/release.md says how.
CODEGEN = ['-disable-constant-hoisting', '-regalloc-csr-first-time-cost=20', '-enable-misched=false', '-disable-tail-duplicate']
# One path for every checkout: at start a program resolves its directory, and that work shows in the counts.
TRAINING = Path('/tmp/hemobyte-train')


def workloads():
    """The tuning set without "context", whose worker threads make the counts differ from run to run."""
    return [w for w in benchmark.select_workloads([], ('tuning',)) if w['name'] != 'context']


def output(*command):
    return subprocess.run(command, cwd=ROOT, check=True, capture_output=True, text=True).stdout


def inputs(entry):
    """Digest everything a profile depends on. Clang alone notices only changes to a function's control flow."""
    files = output('git', 'ls-files', '-co', '--exclude-standard', 'workspace.blood', *ENTRIES[entry]).splitlines()
    found = {f: benchmark.sha256((ROOT / f).read_bytes()) for f in files if (ROOT / f).is_file()}
    found |= {f'workload {w["name"]}': benchmark.sha256(benchmark.program(w)) for w in workloads()}
    found['entry'] = entry
    return found | {tool: output(tool, '--version').splitlines()[0] for tool in ('blood', 'clang-19')}


def order(counts):
    """Name the functions that ran, starting with those that most workloads run.

    What every start needs then sits together. The kernel maps 64 KiB around each page a program touches, so
    scattered functions cost memory that nothing uses.
    """
    used, total = Counter(), Counter()
    for raw in counts:
        for block in output('llvm-profdata-19', 'merge', '--text', '-o', '-', raw).split('\n\n'):
            # Name, hash and number of counters, then the counters. A local function's name follows its module.
            lines = [line for line in block.splitlines() if line and line[0] not in ':#']
            if len(lines) > 3 and (highest := max(map(int, lines[3:3 + int(lines[2])]))):
                name = lines[0].rpartition(';')[2]
                used[name] += 1
                total[name] += highest
    return sorted(used, key=lambda name: (-used[name], -total[name], name))


def linker(directory, functions):
    """Write a clang-19 that also passes the linker an order file and CODEGEN, because Blood has no options for them. It
    stops the link at assembly, which align.py completes and links."""
    extra = [f'-Wl,--symbol-ordering-file={functions}', '-Wl,--no-warn-symbol-ordering', *(f'-Wl,-mllvm,{o}' for o in CODEGEN)]
    script = directory / 'clang-19'
    program = directory / 'program'
    align = shlex.join([sys.executable, str(ROOT / 'tools' / 'align.py'), f'{program}.lto.s'])
    script.write_text('#!/bin/sh\n'
                      'for a; do case $a in -c|--version|-v|-dump*|-print*|-E|"-###") exec /usr/bin/clang-19 "$@";; esac; done\n'
                      f'set -- "$@" {shlex.join(extra)}\n'
                      f'/usr/bin/clang-19 "$@" -Wl,--lto-emit-asm -o {shlex.quote(str(program))} || exit\n'
                      f'exec {align} "$@"\n')
    script.chmod(0o755)
    return str(script)


def build(entry, out, pgo, **settings):
    """Build the program and return the compiler's report. Environment switches must not change the flags."""
    environment = {k: v for k, v in os.environ.items() if not k.startswith('BLOOD_')} | settings
    done = subprocess.run(['blood', 'build', *FLAGS, '--pgo', pgo, entry, '-o', out], cwd=ROOT,
                          env=environment, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    if done.returncode:
        sys.exit(f'{done.stdout}\nblood build --pgo {pgo} failed')
    return done.stdout


def train(entry, profile):
    """Run each workload once on an instrumented build and merge the counts. The same source gives the same bytes."""
    try:
        TRAINING.mkdir()
    except FileExistsError:
        sys.exit(f'{TRAINING} exists. Another training is running, or one was killed and you can delete it.')
    try:
        before = inputs(entry)
        build(entry, TRAINING / 'instrumented', 'generate')
        counts = []
        for workload in workloads():
            source, raw = TRAINING / f'{workload["name"]}.js', TRAINING / f'{workload["name"]}.profraw'
            source.write_bytes(benchmark.program(workload))
            # setarch fixes the addresses, because the allocator's path depends on where its first chunk lands.
            done = subprocess.run(['setarch', '-R', TRAINING / 'instrumented', source], cwd=TRAINING,
                                  stdin=subprocess.DEVNULL, capture_output=True, timeout=300,
                                  env=benchmark.ENVIRONMENT | {'PATH': os.defpath, 'LLVM_PROFILE_FILE': str(raw)})
            if done.returncode or done.stdout.decode(errors='replace') != workload['expect']:
                sys.exit(f'{workload["name"]}: wrong answer while training\n{done.stderr.decode(errors="replace")[-500:]}')
            if not raw.exists():
                sys.exit(f'{workload["name"]}: wrote no profile')
            counts.append(raw)
        if inputs(entry) != before:
            sys.exit('the source changed while training; run this again')
        subprocess.run(['llvm-profdata-19', 'merge', '-o', profile, *counts], check=True)
        beside(profile, '.order').write_text('\n'.join(order(counts)) + '\n')
        beside(profile, '.json').write_text(json.dumps(before, indent=1) + '\n')
        print(f'trained on {len(counts)} workloads: {profile}')
    finally:
        shutil.rmtree(TRAINING)


def beside(profile, suffix):
    return profile.with_name(profile.name + suffix)


def check(entry, profile):
    for path in profile, beside(profile, '.order'), beside(profile, '.json'):
        if not path.is_file():
            sys.exit(f'{path} is missing. A profile is three files that belong together.')
    trained, now = json.loads(beside(profile, '.json').read_text()), inputs(entry)
    changed = sorted(k for k in trained.keys() | now.keys() if trained.get(k) != now.get(k))
    if changed:
        sys.exit(f'{profile} does not match the source. Changed since it was trained: {", ".join(changed[:10])}'
                 f'{f" and {len(changed) - 10} more" if len(changed) > 10 else ""}\n'
                 'Run tools/release.py without --profile to train a new one.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('-o', '--out', type=Path, default=ROOT / 'build' / 'hemobyte')
    parser.add_argument('--entry', choices=ENTRIES, default='shell.main', help='program to build (default: shell.main)')
    parser.add_argument('--profile', type=Path, help='use this profile instead of training a new one')
    options = parser.parse_args()
    out = options.out.absolute()
    out.parent.mkdir(parents=True, exist_ok=True)
    (ROOT / 'build').mkdir(exist_ok=True)
    benchmark.fetch()
    if options.profile:
        profile = options.profile.absolute()
    else:
        profile = out.with_name(out.name + '.profdata')
        train(options.entry, profile)
    check(options.entry, profile)
    # Publish only a checked build, so a failure never leaves a slower binary under the name.
    candidate = out.with_name(out.name + '.new')
    with tempfile.TemporaryDirectory(prefix='link-', dir=ROOT / 'build') as directory:
        compiler = linker(Path(directory), beside(profile, '.order'))
        report = build(options.entry, candidate, f'use={profile}', BLOOD_CC=compiler)
    stale = re.search(r'pgo: (\d+) stale fn', report)
    if not stale or int(stale[1]):
        candidate.unlink()
        sys.exit(f'{report}\nthe compiler did not confirm that {profile} fits every function')
    candidate.replace(out)
    print(f'built {out}')


if __name__ == '__main__':
    main()
