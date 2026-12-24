#!/usr/bin/env python3
"""Run test262 and QuickJS tests through a JavaScript engine's command line.

See docs/conformance.md for the engine contract and the meaning of each outcome.
"""
import argparse
import copy
import functools
import hashlib
import json
import os
import re
import select
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
from collections import Counter, namedtuple
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
DEPS = ROOT / '.deps'
TEST262 = DEPS / 'test262'
QUICKJS = DEPS / 'quickjs/tests'
CONFIG = ROOT / 'tests/conformance/selections.yaml'

OUTCOMES = ('pass', 'fail', 'unsupported', 'crash', 'timeout')
FLAGS = {'onlyStrict', 'noStrict', 'module', 'raw', 'async', 'generated',
         'CanBlockIsFalse', 'CanBlockIsTrue', 'non-deterministic'}
DATA_LIMIT = 1 << 30  # Two parallel tests must fit in the orb's 3 GiB cgroup.
OUTPUT_LIMIT = 16 << 20

BEGIN = 'conformance:begin'
END = 'conformance:end'
HOST = 'conformance:host:'
COMPLETE = 'Test262:AsyncTestComplete'
FAILURE = 'Test262:AsyncTestFailure:'
NOT_EVALUATED = b'throw "Test262: This statement should not be evaluated."'

FRONTMATTER = re.compile(rb'/\*---(.*?)---\*/', re.S)
OWN_STRICT = re.compile(rb'''(?>\s|/\*.*?\*/|//[^\n]*|(?!"use strict"|'use strict')("[^"\n]*"|'[^'\n]*')\s*;?)*("use strict"|'use strict')''', re.S)
HOST_VALUE = re.compile(rb'\$262\.(IsHTMLDDA|AbstractModuleSource)\b')
ERROR_TYPE = re.compile(r'(?:\{ name: ")?([A-Za-z_$][\w$]*)(?=:|"|$)')

# A hook the engine lacks announces itself when a test calls it, so only tests that need it are unsupported.
HOST_SHIM = rb'''(function (await) {});  // a syntax error in modules, so quickjs-ng cannot guess that this script is one
var $262 = typeof $262 === "undefined" ? {} : $262;
(function (global, print) {
  function fill(object, path, names) {
    names.forEach(function (name) {
      if (typeof object[name] === "undefined") object[name] = function () {
        print("conformance:host:" + path + name);
        throw new Error("missing host hook " + path + name);
      };
    });
  }
  if (typeof $262.global === "undefined") $262.global = global;
  if (typeof $262.agent === "undefined") $262.agent = {};
  var proto = global.ArrayBuffer && global.ArrayBuffer.prototype;
  if (typeof $262.detachArrayBuffer === "undefined" && proto && typeof proto.transferToFixedLength === "function") {
    var transfer = Function.call.bind(proto.transferToFixedLength);
    var descriptor = Object.getOwnPropertyDescriptor(proto, "detached");
    var detached = descriptor && Function.call.bind(descriptor.get);
    $262.detachArrayBuffer = function (buffer) {
      if (!detached || !detached(buffer)) transfer(buffer, 0);
      return null;
    };
  }
  fill($262, "$262.", ["createRealm", "detachArrayBuffer", "evalScript", "gc"]);
  fill($262.agent, "$262.agent.", ["start", "broadcast", "getReport", "sleep", "monotonicNow"]);
})(this, print);
'''

Run = namedtuple('Run', 'status lines error')  # status is None after a timeout


class Problem(Exception):
    """The run cannot start or cannot be trusted."""


def judge(run, negative=None, is_async=False, raw=False):
    """Map one finished process to (outcome, reason)."""
    if run.status is None:
        return 'timeout', 'no exit before the timeout'
    if run.status == 2 and run.error.startswith('UnsupportedError:'):
        return 'unsupported', run.error
    if run.status < 0:
        return 'crash', f'{signal.Signals(-run.status).name} {run.error}'.strip()
    if run.status > 1 or run.error.startswith('blood failure:'):
        return 'crash', f'exit status {run.status} {run.error}'.strip()
    if hook := next((line for line in run.lines if line.startswith(HOST)), None):
        return 'unsupported', f'missing host hook {hook.removeprefix(HOST)}'

    began = BEGIN in run.lines
    if negative:
        phase, wanted = negative['phase'], negative['type']
        if not run.status:
            return 'fail', f'expected {wanted} in phase {phase}, but the test completed'
        found = ERROR_TYPE.match(run.error)
        if not found or found[1] != wanted:
            return 'fail', f'expected {wanted} in phase {phase}, got {run.error or "no error on stderr"}'
        if not raw and began != (phase == 'runtime'):
            return 'fail', f'expected {wanted} in phase {phase}, but it was thrown {"during" if began else "before"} evaluation'
        return 'pass', ''

    if failure := next((line for line in run.lines if line.startswith(FAILURE)), None):
        return 'fail', failure
    ended = END in run.lines
    # Both QuickJS shells exit 1 for an unhandled rejection. test262 does not treat one as a failure.
    if run.status and not (ended and run.error.startswith('Possibly unhandled promise rejection')):
        return 'fail', run.error or 'exit status 1 with no error on stderr'
    if not raw and not ended:
        return 'fail', 'exited before the end of the test'
    if is_async and (count := run.lines.count(COMPLETE)) != 1:
        return 'fail', f'$DONE reported completion {count} times'
    return 'pass', ''


class Runner:
    def __init__(self, engine, timeout, scratch, quickjs):
        self.engine, self.timeout, self.scratch, self.quickjs_tests = engine, timeout, scratch, quickjs
        self.lock = threading.Lock()
        self.mirrors = {}
        self.options = ['--test262']  # hemobyte defines $262 only when asked
        if self.source('print("yes");') != Run(0, ['yes'], ''):
            self.options = []
        self.host = self.probe(self.can_block())
        self.blocking = None
        if self.options and self.host['can_block'] is not True:
            # Share the mirror cache and its lock, never the options used by parallel tests.
            candidate = copy.copy(self)
            candidate.options = [*self.options, '--can-block']
            if candidate.can_block() is True:
                candidate.host = candidate.probe(True)
                self.blocking = candidate

    def execute(self, file, module=False, cwd=None):
        """Run one file in a new process, session and working directory."""
        with (tempfile.TemporaryDirectory(dir=self.scratch) as empty,
              tempfile.TemporaryFile(dir=self.scratch) as out, tempfile.TemporaryFile(dir=self.scratch) as err):
            process = subprocess.Popen(
                ['prlimit', f'--data={DATA_LIMIT}', f'--fsize={OUTPUT_LIMIT}', '--core=0',
                 str(self.engine), *self.options, *(['-m'] if module else []), str(file)],
                cwd=cwd or empty, stdin=subprocess.DEVNULL, stdout=out, stderr=err, start_new_session=True,
                # Some staging Date tests assume California time. QuickJS's run-test262 sets the same zone.
                env={'PATH': '/usr/bin:/bin', 'HOME': empty, 'LANG': 'C.UTF-8', 'TZ': 'America/Los_Angeles'})
            pidfd = os.pidfd_open(process.pid)
            try:
                finished = select.select([pidfd], [], [], self.timeout)[0]
            finally:
                os.close(pidfd)
                try:
                    os.killpg(process.pid, signal.SIGKILL)  # also reaches workers left by an exited engine
                except ProcessLookupError:
                    pass
                status = process.wait()
            out.seek(0)
            err.seek(0)
            errors = err.read().decode(errors='replace').replace(str(self.scratch), '<scratch>').splitlines()
            return Run(status if finished else None, out.read().decode(errors='replace').splitlines(),
                       next((line.strip()[:500] for line in errors if line.strip()), ''))

    def source(self, text, module=False):
        with tempfile.NamedTemporaryFile(dir=self.scratch, suffix='.js') as file:
            file.write(text.encode())
            file.flush()
            return self.execute(file.name, module)

    def can_block(self):
        # A missing wait method or a failed buffer allocation can also throw TypeError.
        run = self.source('''
            var view = new Int32Array(new SharedArrayBuffer(4));
            if (typeof Atomics.wait === "function") {
                var status;
                try { status = Atomics.wait(view, 0, 0, 0); }
                catch (e) { if (e instanceof TypeError) print("cannot-block"); }
                if (status === "timed-out") print("can-block");
            }
        ''')
        if run == Run(0, ['can-block'], ''):
            return True
        if run == Run(0, ['cannot-block'], ''):
            return False
        return None

    def probe(self, can_block):
        """Learn what this engine's host provides, and whether its exit status can be believed."""
        def thrown(text, negative):
            return judge(self.source(f'print("{BEGIN}");\n{text}'), negative)[0] == 'pass'

        def provides(expression):
            return 'yes' in self.source(f'if (typeof {expression} !== "undefined") print("yes");').lines

        # Inspect the host before HOST_SHIM fills missing methods and atomicsHelper wraps getReport.
        agent = self.source('''
            if (typeof $262 === "object" && $262.agent) {
                Object.getOwnPropertyNames($262.agent).forEach(function (key) {
                    if (typeof $262.agent[key] === "function") print(key);
                });
            }
        ''')
        return {
            'options': self.options,
            'agent': sorted(agent.lines) if agent.status == 0 else [],
            'reports_exceptions': thrown('throw new TypeError("x");', {'phase': 'runtime', 'type': 'TypeError'})
                                  and thrown('var var;', {'phase': 'parse', 'type': 'SyntaxError'}),
            'can_block': can_block,
            'Intl': provides('Intl'),
            'IsHTMLDDA': 'yes' in self.source('if ("IsHTMLDDA" in $262) print("yes");').lines,
            'AbstractModuleSource': provides('$262.AbstractModuleSource'),
        }

    def mirror(self, directory):
        """Link a test directory into scratch, so generated files can sit beside the fixtures they import."""
        with self.lock:
            if directory not in self.mirrors:
                self.mirrors[directory] = Path(tempfile.mkdtemp(dir=self.scratch))
                for entry in directory.iterdir():
                    (self.mirrors[directory] / entry.name).symlink_to(entry)
            return self.mirrors[directory]

    def run(self, path):
        """Record the alternate host only on modes that actually used it."""
        runner, runs = (self, self.run_quickjs(path)) if path.parent == QUICKJS else self.run_test262(path)
        extra = {'options': runner.options} if runner is not self else {}
        return [{'test': identity(path), 'mode': mode, 'outcome': outcome, 'reason': reason, **extra}
                for mode, outcome, reason in runs]

    def run_quickjs(self, path):
        entry = self.quickjs_tests[path.name]
        mode = 'module' if entry.get('module') else 'script'
        if 'unsupported' in entry:
            return [(mode, 'unsupported', entry['unsupported'])]
        if entry.get('needs') == 'Intl' and not self.host['Intl']:
            return [(mode, 'unsupported', 'the engine has no Intl')]
        with tempfile.TemporaryDirectory(dir=self.scratch) as cwd:
            file = f'tests/{path.name}'  # test_std.js checks stack traces for this exact path
            Path(cwd, 'tests').symlink_to(QUICKJS)
            if entry.get('std'):  # what `qjs --std` does, without the flag
                Path(cwd, 'std.js').write_text(
                    'import * as std from "std";\nimport * as os from "os";\n'
                    f'globalThis.std = std;\nglobalThis.os = os;\nstd.loadScript("{file}");\n')
                file = 'std.js'
            run = self.execute(file, module=mode == 'module' or 'std' in entry, cwd=cwd)
        return [(mode, *self.trusted(judge(run, raw=True)))]

    def trusted(self, result):
        if result[0] == 'pass' and not self.host['reports_exceptions']:
            return 'fail', 'the engine does not report uncaught exceptions, so its exit status proves nothing'
        return result

    def run_test262(self, path):
        source = path.read_bytes()
        metadata = FRONTMATTER.search(source)
        if not metadata:
            return self, [('unknown', 'fail', 'no test262 metadata')]
        metadata = yaml.load(metadata[1].decode().replace('\r\n', '\n').replace('\r', '\n'), yaml.CSafeLoader)
        flags = set(metadata.get('flags') or ())
        negative = metadata.get('negative')
        includes = tuple((['doneprintHandle.js'] if 'async' in flags else []) + (metadata.get('includes') or []))
        modes = (['raw'] if 'raw' in flags else ['module'] if 'module' in flags else
                 ['strict'] if 'onlyStrict' in flags else ['sloppy'] if 'noStrict' in flags else ['sloppy', 'strict'])

        # Even unflagged tests can use safeBroadcast, which checks a shared view with Atomics.wait.
        runner = self
        if (self.blocking and 'CanBlockIsFalse' not in flags and
                ('CanBlockIsTrue' in flags or 'atomicsHelper.js' in includes)):
            runner = self.blocking
        if reason := runner.unsupported(path, source, flags, negative):
            return self, [(mode, 'unsupported', reason) for mode in modes]
        if 'raw' in flags:
            run = runner.execute(path, 'module' in flags)
            return runner, [('raw', *runner.trusted(judge(run, negative, 'async' in flags, raw=True)))]
        return runner, [(mode, *runner.run_mode(path, source, mode, includes, negative, 'async' in flags))
                        for mode in modes]

    def unsupported(self, path, source, flags, negative):
        if unknown := flags - FLAGS:
            return f'unknown test262 flags {sorted(unknown)}'
        if 'intl402' in path.relative_to(ROOT).parts and not self.host['Intl']:
            return 'the engine has no Intl (ECMA-402)'
        if self.host['can_block'] is None and flags & {'CanBlockIsTrue', 'CanBlockIsFalse'}:
            return 'unknown main-thread blocking capability'
        if 'CanBlockIsTrue' in flags and self.host['can_block'] is False:
            return 'the main thread cannot block'
        if 'CanBlockIsFalse' in flags and self.host['can_block']:
            return 'the main thread can block'
        for value in HOST_VALUE.findall(source):
            if not self.host[value.decode()]:
                return f'missing host hook $262.{value.decode()}'
        if 'raw' in flags and negative and negative['phase'] != 'runtime' and NOT_EVALUATED not in source:
            return 'a raw test cannot show whether its error came before evaluation'
        return None

    def run_mode(self, path, source, mode, includes, negative, is_async):
        named_error = bool(negative) and negative['type'] == 'Test262Error'
        run = self.compose(path, source, mode, includes, named_error, bool(negative))
        result = judge(run, negative, is_async)
        if not negative:
            return result
        if result[0] == 'pass' and negative['phase'] != 'runtime':
            # An engine that cannot parse the harness would also throw a SyntaxError here.
            outcome, reason = self.harness(includes, mode)
            return result if outcome == 'pass' else (outcome, f'the harness does not load alone: {reason}')
        if (result[0] == 'fail' and mode != 'module' and negative == {'phase': 'runtime', 'type': 'SyntaxError'}
                and run.error.startswith('SyntaxError') and BEGIN not in run.lines):
            # `let undefined` parses, but instantiating it fails before the first statement. A function body
            # has the same early errors and no global declarations, so it tells the two cases apart.
            body = b'(function () {\n' + source + b'\n});\n'
            if judge(self.compose(path, body, mode, includes))[0] == 'pass':
                return 'pass', ''
        return result

    @functools.cache
    def harness(self, includes, mode):
        return judge(self.compose(CONFIG, b'', mode, includes))

    def compose(self, path, source, mode, includes, named_error=False, negative=False):
        """Run source after the harness, with markers that show how far evaluation got."""
        harness = self.harness_source(includes, named_error)
        directory = self.mirror(path.parent)
        files = []

        def write(kind, text):
            file = tempfile.NamedTemporaryFile(dir=directory, prefix=f'{path.stem}.{mode}.', suffix=f'.{kind}.js')
            files.append(file)
            file.write(text)
            file.flush()
            return Path(file.name)

        begin, end = (f'print("{marker}");\n'.encode() for marker in (BEGIN, END))
        try:
            if mode == 'module':
                # Every module is parsed and linked before the first one is evaluated.
                prelude = write('harness', b'(0, eval)(' + json.dumps(harness.decode()).encode() + b');\n' + begin)
                target = path.name if source else prelude.name
                return self.execute(write('main', f'import "./{prelude.name}";\nimport "./{target}";\n'.encode() + end), True)
            strict = b'"use strict";\n' if mode == 'strict' or OWN_STRICT.match(source) else b''
            return self.execute(write('main', strict + harness + begin + source + (b'' if negative else b'\n;' + end)))
        finally:
            for file in files:
                file.close()

    @functools.cache
    def harness_source(self, includes, named_error):
        parts = [HOST_SHIM]
        for name in ('assert.js', 'sta.js', *includes):
            text = (TEST262 / 'harness' / name).read_bytes()
            if name == 'sta.js' and named_error:
                # qjs prints a thrown Test262Error as an object literal, which hides its constructor.
                before = b'  this.message = message || "";'
                if before not in text:
                    raise Problem('harness/sta.js changed: update the Test262Error override')
                text = text.replace(before, b'  this.name = "Test262Error";\n' + before)
            if name == 'sm/non262-strict-shell.js':
                # Its direct evals must stay sloppy even when "use strict" starts the generated script.
                text = b'(0, eval)(' + json.dumps(text.decode()).encode() + b');'
            parts.append(text)
        return b'\n'.join(parts) + b'\n'


def revision(name, wanted):
    """Check a reference checkout against its pin and report local edits, such as QuickJS's harness patch."""
    def git(*command):
        return subprocess.run(['git', '-C', str(DEPS / name), *command], capture_output=True, text=True)

    if not (DEPS / name / '.git').exists():
        raise Problem(f'.deps/{name} is missing. Check out revision {wanted} there.')
    found = git('rev-parse', 'HEAD').stdout.strip()
    if found != wanted:
        raise Problem(f'.deps/{name} is at {found}, but tests/conformance/selections.yaml pins {wanted}')
    return {'revision': found, 'modified': bool(git('diff', '--name-only', 'HEAD').stdout)}


def identity(path):
    for base in (DEPS, ROOT):
        if path.is_relative_to(base):
            return str(path.relative_to(base))
    raise Problem(f'{path} is outside the repository')


def expand(names, config):
    """Turn selection names and paths into test files. Every name must match something."""
    files, fixtures = set(), set()

    def add(name):
        path = next((p for p in (DEPS / name, ROOT / name) if p.exists()), None)
        if not path:
            raise Problem(f'{name} is neither a selection nor a path in .deps or the repository')
        found = sorted(path.rglob('*.js')) if path.is_dir() else [path]
        if path.is_relative_to(QUICKJS):
            if unlisted := {p.name for p in QUICKJS.glob('*.js')} ^ set(config['quickjs']):
                raise Problem(f'selections.yaml and .deps/quickjs/tests disagree about {sorted(unlisted)}')
            helpers = {p for p in found if 'helper' in config['quickjs'][p.name]}
        else:
            helpers = {p for p in found if '_FIXTURE' in p.name}
        if not set(found) - helpers:
            raise Problem(f'{name} contains no tests')
        files.update(set(found) - helpers)
        fixtures.update(helpers)

    for name in names:
        for path in config['selections'].get(name, {'paths': [name]})['paths']:
            add(path)
    return sorted(files), sorted(fixtures)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--engine', type=Path, help='engine executable, such as build/qjs')
    parser.add_argument('--json', type=Path, help='results file (default: build/conformance/ENGINE.SELECTION.json)')
    parser.add_argument('--timeout', type=float, default=20, help='seconds for each process (default: 20)')
    parser.add_argument('--jobs', type=int, default=os.cpu_count(), help='parallel processes (default: CPU count)')
    parser.add_argument('--list', action='store_true', help='print the named selections and exit')
    parser.add_argument('tests', nargs='*', default=['smoke'], metavar='TEST',
                        help='selection name, file or directory, such as test262/test/language (default: smoke)')
    options = parser.parse_args()
    config = yaml.safe_load(CONFIG.read_text())
    if options.list:
        for name, selection in config['selections'].items():
            print(f'{name:12} {selection["about"]}')
        return 0
    if not options.engine:
        parser.error('--engine is required')

    engine = options.engine.resolve()
    if not engine.is_file() or not os.access(engine, os.X_OK):
        raise Problem(f'{options.engine} is not an executable file')
    started = time.monotonic()
    revisions = {name: revision(name, wanted) for name, wanted in config['revisions'].items()}
    files, fixtures = expand(options.tests, config)
    output = options.json or ROOT / 'build/conformance' / f'{options.engine.name}.{"+".join(options.tests).replace("/", "_")}.json'
    output.parent.mkdir(parents=True, exist_ok=True)
    output.unlink(missing_ok=True)  # an interrupted run must not leave an older report behind
    scratch = Path(tempfile.mkdtemp(prefix='conformance.'))
    try:
        runner = Runner(engine, options.timeout, scratch, config['quickjs'])
        with ThreadPoolExecutor(options.jobs) as pool:
            results = [row for rows in pool.map(runner.run, files) for row in rows]
    finally:
        shutil.rmtree(scratch, ignore_errors=True)

    counts = Counter(result['outcome'] for result in results)
    summary = {outcome: counts[outcome] for outcome in OUTCOMES} | {'total': len(results), 'files': len(files)}
    report = {
        'schema': 1, 'engine': str(options.engine), 'engine_sha256': hashlib.sha256(engine.read_bytes()).hexdigest(),
        'tests': options.tests, 'timeout': options.timeout, 'jobs': options.jobs, 'host': runner.host,
        'references': revisions, 'summary': summary, 'seconds': round(time.monotonic() - started, 1),
        'not_tests': [identity(path) for path in fixtures],
    }
    if runner.blocking:
        report['blocking_host'] = runner.blocking.host
    with output.open('w') as file:  # one result on each line, so two reports can be compared with diff
        file.write(json.dumps(report, indent=1)[:-2] + ',\n "results": [\n')
        file.write(',\n'.join('  ' + json.dumps(result) for result in results) + '\n ]\n}\n')

    bad = [result for result in results if result['outcome'] in ('fail', 'crash', 'timeout')]
    for result in bad[:40]:
        print(f'{result["outcome"].upper()} {result["test"]} [{result["mode"]}] {result["reason"][:200]}')
    if len(bad) > 40:
        print(f'... and {len(bad) - 40} more in the JSON report')
    for reason, count in Counter(r['reason'] for r in results if r['outcome'] == 'unsupported').most_common(15):
        print(f'UNSUPPORTED {count} x {reason[:200]}')
    print(', '.join(f'{count} {name}' for name, count in summary.items()), f'in {report["seconds"]} s')
    if any(reference['modified'] for reference in revisions.values()):
        print('warning: a reference checkout has local edits; see "references" in the JSON report')
    print(f'results: {output}')
    return 1 if bad else 0


if __name__ == '__main__':
    try:
        sys.exit(main())
    except Problem as problem:
        print(f'conformance: {problem}', file=sys.stderr)
        sys.exit(2)
