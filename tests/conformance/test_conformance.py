#!/usr/bin/env python3
"""Prove that tools/conformance.py detects failures.

Usage: tests/conformance/test_conformance.py [ENGINE]   (default: build/qjs)

Real deliberate failures run on ENGINE. Shell scripts stand in for engines that crash, lie or hang.
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
ENGINE = ROOT / 'build/qjs'

# Outcome and part of the reason for each control. A pair of outcomes means (sloppy, strict).
CONTROLS = {
    'pass': ('pass', ''),
    'assert-fails': ('fail', ''),
    'strict-only-fails': (('pass', 'fail'), ''),
    'negative-completes': ('fail', 'the test completed'),
    'negative-wrong-type': ('fail', 'got RangeError'),
    'negative-runtime-not-parse': ('fail', 'thrown during evaluation'),
    'negative-parse-not-runtime': ('fail', 'thrown before evaluation'),
    'negative-runtime': ('pass', ''),
    'negative-declaration': ('pass', ''),
    'negative-test262error': ('pass', ''),
    'negative-raw-unobservable': ('unsupported', 'raw test cannot show'),
    'raw-throws': ('fail', 'Error: raw'),
    'async-passes': ('pass', ''),
    'async-rejects': ('fail', 'TypeError: late'),
    'async-never-done': ('fail', 'completion 0 times'),
    'async-done-twice': ('fail', 'completion 2 times'),
    'async-throws-after-done': ('fail', 'Error: after'),
    'unhandled-rejection': ('pass', ''),
    'isolation-1': ('pass', ''),
    'isolation-2': ('pass', ''),
    'loops': ('timeout', ''),
    'host-hook': ('unsupported', '$262.agent.start'),
    'detach-buffer': ('pass', ''),
    'unknown-flag': ('unsupported', 'fromTheFuture'),
    'dynamic-import': ('pass', ''),
    'module-passes': ('pass', ''),
    'module-fails': ('fail', ''),
    'module-resolution': ('pass', ''),
    'module-runtime-not-resolution': ('fail', 'thrown during evaluation'),
}


def conformance(engine, *arguments):
    with tempfile.TemporaryDirectory() as directory:
        output = Path(directory, 'results.json')
        process = subprocess.run([sys.executable, ROOT / 'tools/conformance.py', '--engine', engine, '--json', output,
                                  '--timeout', '2', *arguments], capture_output=True, text=True)
        return process, json.loads(output.read_text()) if output.exists() else None


class ConformanceTest(unittest.TestCase):
    maxDiff = None

    def fake(self, script, *tests):
        """Run tests on a shell script. It can delegate to the real engine as "$REAL"."""
        with tempfile.TemporaryDirectory() as directory:
            engine = Path(directory, 'fake')
            engine.write_text(f'#!/bin/bash\nREAL={ENGINE}\n{script}\n')
            engine.chmod(0o755)
            process, report = conformance(engine, *tests)
        self.assertEqual(report['summary']['total'], len(report['results']))
        return process.returncode, report['results']

    def assert_all(self, results, outcome, reason=''):
        self.assertTrue(results)
        for result in results:
            self.assertEqual(result['outcome'], outcome, result)
            self.assertIn(reason, result['reason'], result)

    def test_controls_on_a_real_engine(self):
        process, report = conformance(ENGINE, 'controls')
        self.assertEqual(process.returncode, 1, process.stderr)
        actual = {(Path(r['test']).stem, r['mode']): r for r in report['results']}
        self.assertEqual({name for name, _ in actual}, set(CONTROLS))
        for (name, mode), result in actual.items():
            outcome, reason = CONTROLS[name]
            if name == 'host-hook' and 'start' in report.get('blocking_host', report['host'])['agent']:
                outcome, reason = 'pass', ''
            if isinstance(outcome, tuple):
                outcome = outcome[mode == 'strict']
            self.assertEqual(result['outcome'], outcome, result)
            self.assertIn(reason, result['reason'], result)
        self.assertEqual(report['not_tests'], ['tests/conformance/controls/value_FIXTURE.js'])
        self.assertEqual(sum(report['summary'][o] for o in ('pass', 'fail', 'unsupported', 'crash', 'timeout')),
                         report['summary']['total'])

    def test_missing_agent_without_opt_in(self):
        status, rows = self.fake('[[ $1 == --test262 ]] && exit 1; exec "$REAL" "$@"',
                                 'tests/conformance/controls/host-hook.js')
        self.assertEqual(status, 0)
        self.assert_all(rows, 'unsupported', '$262.agent.start')

    def test_blocking_and_nonblocking_cases_share_a_run(self):
        # The helper checks waitability on main before calling the missing broadcast hook.
        wait = 'test262/test/built-ins/Atomics/wait/'
        status, rows = self.fake(r'''
            [[ $1 == --test262 ]] || exit 1
            shift
            body='throw new TypeError()'
            if [[ $1 == --can-block ]]; then
                shift
                body='return view[i] === value ? "timed-out" : "not-equal"'
            fi
            exec "$REAL" -e "var \$262 = {agent: {start: function () {}}};
                Atomics.wait = function(view, i, value) { $body }; $(cat "$1")"
        ''', wait + 'false-for-timeout.js', wait + 'cannot-suspend-throws.js', wait + 'false-for-timeout-agent.js')
        self.assertEqual(status, 0, rows)
        self.assertEqual(len(rows), 6)
        for row in rows:
            if row['test'].endswith('cannot-suspend-throws.js'):
                self.assertNotIn('options', row)
            else:
                self.assertEqual(row['options'], ['--test262', '--can-block'])
            if row['test'].endswith('-agent.js'):
                self.assert_all([row], 'unsupported', '$262.agent.broadcast')
            else:
                self.assert_all([row], 'pass')

    def test_unverified_wait_never_qualifies_for_either_flag(self):
        wait = 'test262/test/built-ins/Atomics/wait/'
        status, rows = self.fake('''
            if [[ $2 == --can-block ]]; then echo can-block; exit 1; fi
            exec "$REAL" -e "Atomics.wait = undefined; $(cat "${!#}")"
        ''', wait + 'false-for-timeout.js', wait + 'cannot-suspend-throws.js')
        self.assertEqual(status, 0)
        self.assert_all(rows, 'unsupported', 'unknown main-thread blocking capability')

    def test_exit_status_follows_failures(self):
        self.assertEqual(conformance(ENGINE, 'tests/conformance/controls/pass.js')[0].returncode, 0)
        self.assertEqual(conformance(ENGINE, 'tests/conformance/controls/assert-fails.js')[0].returncode, 1)
        self.assertEqual(conformance(ENGINE, 'tests/conformance/controls/loops.js')[0].returncode, 1)
        for arguments in ([ENGINE, 'no-such-selection'], ['build/no-such-engine', 'controls'],
                          [ENGINE, 'tests/conformance/controls/value_FIXTURE.js']):
            process, report = conformance(*arguments)
            self.assertEqual((process.returncode, report), (2, None), process.stderr)

    def test_silent_success_never_passes(self):
        status, results = self.fake('exit 0', 'controls', 'test262/test/language/comments/hashbang', 'quickjs')
        self.assertEqual(status, 1)
        self.assertNotIn('pass', {result['outcome'] for result in results})

    def test_rejecting_everything_never_passes(self):
        # Negative tests want a SyntaxError, so an engine that cannot parse the harness must not collect them.
        status, results = self.fake('echo "SyntaxError: no" >&2; exit 1', 'controls',
                                    'test262/test/language/block-scope/syntax/redeclaration',
                                    'test262/test/language/module-code/instn-resolve-err-syntax-1.js',
                                    'test262/test/language/comments/hashbang')
        self.assertEqual(status, 1)
        self.assertNotIn('pass', {result['outcome'] for result in results})

    def test_crashes(self):
        test = 'tests/conformance/controls/negative-test262error.js'
        for script, reason in (('kill -SEGV $$', 'SIGSEGV'), ('kill -ABRT $$', 'SIGABRT'),
                               ('echo "blood trap: integer_overflow" >&2; exit 101', 'exit status 101'),
                               ('echo "blood failure: { at: 0 }" >&2; exit 1', 'blood failure'),
                               ('echo "Test262Error: x" >&2; exit 2', 'exit status 2'),
                               ('exec yes', 'SIGXFSZ')):
            with self.subTest(script):
                status, results = self.fake(script, test)
                self.assertEqual(status, 1)
                self.assert_all(results, 'crash', reason)

    def test_declared_unsupported(self):
        tests = ('tests/conformance/controls/pass.js', 'tests/conformance/controls/negative-completes.js',
                 'tests/conformance/controls/module-resolution.js', 'test262/test/language/comments/hashbang',
                 'quickjs/tests/test_loop.js')
        status, results = self.fake('echo "UnsupportedError: generators" >&2; exit 2', *tests)
        self.assertEqual(status, 0)
        self.assert_all(results, 'unsupported', 'UnsupportedError: generators')
        # The same words with exit status 1 are an ordinary uncaught exception.
        status, results = self.fake('echo "UnsupportedError: generators" >&2; exit 1', *tests)
        self.assertEqual(status, 1)
        self.assert_all(results, 'fail')

    def test_timeout_kills_the_process_group(self):
        with tempfile.TemporaryDirectory() as directory:
            pid = Path(directory, 'pid')
            status, results = self.fake(f'sleep 300 & echo $! > {pid}; wait', 'tests/conformance/controls/loops.js')
            self.assertEqual(status, 1)
            self.assert_all(results, 'timeout')
            state = Path('/proc', pid.read_text().strip(), 'stat')
            self.assertTrue(not state.exists() or state.read_text().split()[2] == 'Z')


if __name__ == '__main__':
    if len(sys.argv) > 1 and not sys.argv[1].startswith('-') and Path(sys.argv[1]).exists():
        ENGINE = Path(sys.argv.pop(1)).absolute()
    unittest.main()
