#!/usr/bin/env python3
"""Compare every assertion in QuickJS's own script tests between two engines.

    quickjs_assertions.py --engine build/hemobyte --reference QJS [NAME ...]

A QuickJS test stops at its first failure, which hides all the assertions behind it. This control runs the same source
with its assertion helpers and top-level test calls wrapped, so a failure is recorded and the rest still runs. Every
assertion then has an outcome in both engines, and a difference in either direction is reported. The reference must have
Intl: pass an executable wrapper that runs `exec qjs --experimental "$@"`. Exit status: 0 no differences, 1 differences,
2 the comparison itself is not valid. There is no list of expected differences.
"""
import argparse, json, re, subprocess, sys, tempfile
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
TESTS = ROOT / '.deps/quickjs/tests'
MARK = '@assertion '
HELPERS = 'assert|assert_throws|assertThrows|eval_error'

# Runs after the test's own source, so line numbers stay the same. Function declarations are ready before it starts.
WRAPPERS = r'''
function quickjs_report(kind, stack, text) {
    // The lines of the frames inside the test, innermost first, name the assertion. Engines may name functions differently.
    var lines = [], frames = String(stack).split('\n');
    for (var i = 0; i < frames.length; i++) {
        var m = /quickjs_test\.js:(\d+)/.exec(frames[i]);
        if (m && +m[1] <= QUICKJS_LINES) lines.push(+m[1]);
    }
    print(%(mark)s + JSON.stringify([kind, lines, text]));
}
function quickjs_check(helper, args) {
    var stack = new Error().stack;
    // A helper may call another one, which then reports instead. A failure throws here, and the test goes on.
    quickjs_check.reported = false;
    try { helper.apply(undefined, args); if (!quickjs_check.reported) quickjs_report('pass', stack, '') }
    catch (e) { quickjs_report('fail', stack, String(e)) }
    quickjs_check.reported = true;
}
function quickjs_section(test) {
    print(%(mark)s + JSON.stringify(['section', [], test.name]));
    function stopped(e) { quickjs_report('stopped', e && e.stack, test.name + ': ' + e) }
    try { var result = test(); if (result && result.then) result.then(undefined, stopped) }
    catch (e) { stopped(e) }
}
'''


def instrument(source):
    """The test's source with the same lines, its helpers renamed and wrapped, and each top-level test isolated."""
    lines = source.count('\n')
    source = re.sub(rf'^function ({HELPERS})\(', r'function quickjs_\1(', source, flags=re.M)
    source, sections = re.subn(r'^(test\w*)\(\)(?:\.catch\(.*\))?;$', r'quickjs_section(\1);', source, flags=re.M)
    names = re.findall(rf'^function quickjs_({HELPERS})\(', source, re.M)
    wraps = ''.join(f'function {n}() {{ quickjs_check(quickjs_{n}, arguments) }}\n' for n in names)
    text = WRAPPERS.replace('QUICKJS_LINES', str(lines)) % {'mark': json.dumps(MARK)}
    return source + text + wraps, sections


def run(engine, source, timeout):
    with tempfile.TemporaryDirectory() as cwd:
        Path(cwd, 'quickjs_test.js').write_text(source)
        Path(cwd, 'main.js').write_text('import * as std from "std";\nimport * as os from "os";\n'
                                        'globalThis.std = std;\nglobalThis.os = os;\nstd.loadScript("quickjs_test.js");\n')
        try:
            done = subprocess.run([engine, '-m', 'main.js'], cwd=cwd, capture_output=True, text=True, timeout=timeout)
            end = f'exit {done.returncode}: {done.stderr.strip()[:300]}' if done.returncode else ''
            out = done.stdout
        except subprocess.TimeoutExpired as e:
            end, out = f'timeout after {timeout} s', (e.stdout or b'').decode(errors='replace')
    return [json.loads(l[len(MARK):]) for l in out.splitlines() if l.startswith(MARK)], end


def tally(records):
    """Outcomes and texts by assertion. One line can run many times."""
    found = {}
    for kind, lines, text in records:
        if kind != 'section':
            found.setdefault(tuple(lines), []).append((kind, text))
    return found


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--engine', type=Path, required=True)
    parser.add_argument('--reference', type=Path, required=True)
    parser.add_argument('--timeout', type=float, default=60)
    parser.add_argument('names', nargs='*', help='tests such as test_intl.js (default: every script that has its own assert)')
    args = parser.parse_args()
    paths = [TESTS / n for n in args.names] or sorted(
        p for p in TESTS.glob('test_*.js')
        if re.search(r'^function assert\(', p.read_text(), re.M) and not re.search('^import ', p.read_text(), re.M))
    if not paths:
        print(f'{TESTS} has no tests')
        return 2
    differences, invalid = 0, 0
    for path in paths:
        source, sections = instrument(path.read_text())
        (ours, end), (theirs, reference_end) = (run(e.resolve(), source, args.timeout) for e in (args.engine, args.reference))
        a, b = tally(ours), tally(theirs)
        kinds = Counter(k for v in a.values() for k, _ in v)
        print(f'{path.name}: {sections} sections, {sum(kinds.values())} assertions, {kinds["pass"]} pass, {kinds["fail"]} fail, '
              f'{kinds["stopped"]} stopped; reference {sum(map(len, b.values()))}')
        if reference_end or not b or any(k != 'pass' for v in b.values() for k, _ in v):
            bad = [(list(at), t) for at, v in b.items() for k, t in v if k != 'pass']
            print(f'  invalid: the reference does not pass: {reference_end or bad[:3] or "no assertions ran"}')
            invalid += 1
        if end:
            print(f'  engine ended early: {end}')
            differences += 1
        for at in sorted(a.keys() | b.keys()):
            x, y = a.get(at, []), b.get(at, [])
            if [k for k, _ in x] == [k for k, _ in y]:
                continue
            differences += 1
            text = next((t for k, t in x if k != 'pass'), '') or f'ran {len(x)} times, {len(y)} in the reference'
            print(f'  line {" < ".join(map(str, at)) or "?"}: {text}')
    print(f'{differences} differences in {len(paths)} files')
    return 2 if invalid else 1 if differences else 0


if __name__ == '__main__':
    sys.exit(main())
