"""Check that tools/benchmark.py counts only correct runs. Fake engines stand in for real ones.

Run from the repository root: python3 -m unittest discover -s tests/benchmark -v
"""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / 'tools'))
import benchmark

GOOD = 'echo startup'
SCRIPT_MODE = 'case $1 in */mode.js) echo object; exit;; esac\n'


def envelope(**changes):
    outcome = {'ok': True, 'value': None, 'logs': ['startup'], 'warnings': [], 'truncated': False, 'metadata': None}
    return f"cat <<'END'\n{json.dumps(outcome | changes)}\nEND"


class Harness(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.directory = Path(directory.name)

    def engine(self, name, body, interpreter='/bin/sh'):
        path = self.directory / name
        path.write_text(f'#!{interpreter}\n{SCRIPT_MODE if interpreter == "/bin/sh" else ""}{body}\n')
        path.chmod(0o755)
        return f'{name}={path}'

    def run_engines(self, *engines, options=()):
        """Benchmark fake engines on the startup workload and return the exit status and the raw record."""
        out = self.directory / 'result.json'
        command = [sys.executable, str(ROOT / 'tools/benchmark.py'), 'run', '--workload', 'startup', '--rounds', '4',
                   '--warmups', '1', '--memory-rounds', '1', '--timeout', '5', '--out', str(out), *options]
        for engine in engines:
            command += ['--engine', engine]
        done = subprocess.run(command, capture_output=True, text=True)
        self.assertTrue(out.exists(), done.stderr)
        return done.returncode, json.loads(out.read_text())

    def assert_rejected(self, body, reason, options=()):
        """The bad engine gets no time and no speedup, and the good engine beside it still does."""
        status, record = self.run_engines(self.engine('good', GOOD), self.engine('bad', body), options=options)
        self.assertEqual(status, 1)
        summary = record['summary']
        self.assertTrue(summary['results']['good']['startup']['ok'])
        result = summary['results']['bad']['startup']
        self.assertEqual(set(result), {'ok', 'failure'})
        self.assertIn(reason, result['failure'])
        self.assertEqual(summary['geometric_means']['bad']['all']['paired'], {'workloads': 0})
        # A rejection shrinks the set every engine shares, unless the engine needed an adapter.
        shared = 1 if '--adapter' in options else 0
        self.assertEqual(summary['geometric_means']['good']['all']['common']['workloads'], shared)
        return record

    def test_correct_engines_are_measured(self):
        status, record = self.run_engines(self.engine('fast', GOOD), self.engine('slow', 'sleep 0.05\n' + GOOD))
        self.assertEqual(status, 0)
        self.assertEqual(record['engines']['fast']['mode'], 'script')
        for name in 'fast', 'slow':
            samples = [s for s in record['samples'] if s['engine'] == name]
            self.assertEqual([s['phase'] for s in samples], ['warmup'] + ['timed'] * 4 + ['memory'])
            self.assertEqual(record['summary']['results'][name]['startup']['runs'], 4)
        slow = record['summary']['results']['slow']['startup']
        self.assertGreater(slow['wall_ms']['min'], 50)
        self.assertLess(slow['speedup'], 0.5)

    def test_wrong_answers_are_rejected(self):
        self.assert_rejected('echo Startup', 'wrong output')
        self.assert_rejected('printf startup', 'wrong output')
        self.assert_rejected('echo startup; echo extra', 'wrong output')
        self.assert_rejected('exit 0', 'wrong output')

    def test_failures_after_the_right_answer_are_rejected(self):
        self.assert_rejected('echo startup; exit 3', 'exit status 3')
        self.assert_rejected('echo startup; kill -SEGV $$', 'killed by SIGSEGV')
        self.assert_rejected('echo startup; sleep 30', 'timed out', ['--timeout', '0.3'])

    def test_one_wrong_run_discards_the_correct_ones(self):
        count = self.directory / 'count'
        record = self.assert_rejected(f'echo x >> {count}\n[ $(wc -l < {count}) -eq 4 ] && echo wrong || echo startup',
                                      'wrong output')
        bad = [s['ok'] for s in record['samples'] if s['engine'] == 'bad']
        self.assertEqual(bad, [True, True, True, False])

    def test_an_engine_replaced_during_the_run_is_rejected(self):
        self.assert_rejected('echo startup; echo "# rebuilt" >> $0', 'engine changed during the run')

    def test_an_unstartable_engine_is_rejected(self):
        path = self.directory / 'broken'
        path.write_bytes(b'\x7fELF truncated')
        path.chmod(0o755)
        status, record = self.run_engines(self.engine('good', GOOD), f'broken={path}')
        self.assertEqual(status, 1)
        self.assertIn('cannot start', record['summary']['results']['broken']['startup']['failure'])

    def test_peak_memory_is_the_engine_not_the_harness(self):
        large = self.engine('large', 'import sys\nx = b"x" * (64 << 20)\nprint("startup")', sys.executable)
        _, record = self.run_engines(self.engine('small', GOOD), large)
        peak = {name: record['summary']['results'][name]['startup']['peak_kib'] for name in ('small', 'large')}
        self.assertLess(peak['small'], 6 << 10)
        self.assertGreater(peak['large'], 64 << 10)

    def test_psychoscript_outcomes(self):
        adapter = ['--adapter', 'bad=psychoscript']
        status, record = self.run_engines(self.engine('good', GOOD), self.engine('bad', envelope()), options=adapter)
        self.assertEqual(status, 0)
        means = record['summary']['geometric_means']
        self.assertEqual(means['bad']['all']['paired']['workloads'], 1)
        self.assertIsNone(means['bad']['all']['common'])
        self.assertTrue(any('different host' in warning for warning in record['warnings']))
        self.assert_rejected(envelope(ok=False, message='Error: x'), 'not ok: Error: x', adapter)
        self.assert_rejected(envelope(truncated=True), 'truncated', adapter)
        self.assert_rejected(envelope(value=1), 'unexpected value', adapter)
        self.assert_rejected(envelope(logs=['startup', 'x']), 'wrong output', adapter)
        self.assert_rejected('echo startup', 'unreadable output', adapter)


class Statistics(unittest.TestCase):
    def test_speedups_use_only_workloads_both_engines_answered(self):
        # Medians: base 80, 30, 50 and 10 ms; new 10, 60 and 100 ms with "d" rejected; other 40 ms on "a" only.
        times = {('base', 'a'): [80, 80, 500], ('base', 'b'): [30, 30, 30], ('base', 'c'): [50, 50, 50],
                 ('base', 'd'): [10, 10, 10], ('new', 'a'): [10, 10, 10], ('new', 'b'): [60, 1, 60],
                 ('new', 'c'): [100, 100, 100], ('new', 'd'): [1, 1], ('other', 'a'): [40, 40, 40]}
        samples = [{'engine': engine, 'workload': work, 'phase': 'timed', 'wall_ns': ms * 1e6, 'user_s': 0, 'system_s': 0}
                   for (engine, work), values in times.items() for ms in values]
        rejected = {('new', 'd'): 'wrong output', ('other', 'b'): 'x', ('other', 'c'): 'x', ('other', 'd'): 'x'}
        workloads = [{'name': name, 'group': 'g', 'ops': 20, 'unit': 'u'} for name in 'abcd']
        engines = {name: {'adapter': None} for name in ('base', 'new', 'other')}
        summary = benchmark.summarize(samples, rejected, engines, workloads, 'base', 1)
        speedup = {work: summary['results']['new'][work].get('speedup') for work in 'abcd'}
        self.assertEqual(speedup, {'a': 8, 'b': 0.5, 'c': 0.5, 'd': None})
        self.assertEqual(summary['results']['new']['c']['per_second'], 200)
        new = summary['geometric_means']['new']['g']
        self.assertEqual((new['paired']['workloads'], new['common']['workloads'], new['selected']), (3, 1, 4))
        self.assertAlmostEqual(new['paired']['speedup'], 2 ** (1 / 3))  # The cube root of 8 * 0.5 * 0.5.
        self.assertAlmostEqual(new['common']['speedup'], 8)


if __name__ == '__main__':
    unittest.main()
