"""Check what tools/codemode.py counts and shows. Fake hosts stand in for real ones."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MANIFEST = json.loads((ROOT / 'bench/codemode/workloads.json').read_text())


def host(microseconds, **failures):
    """A shell script that takes this long for a run, and fails the named tasks with a message."""
    cases = ''.join(f"*/{task}.task) echo 'fake: {message}' >&2; exit 1;; " for task, message in failures.items())
    return f'case $1 in {cases}esac\necho \'{{"first_ns":1,"run_ns":{microseconds * 1000}}}\''


@unittest.skipUnless((ROOT / 'build/qjs').exists(), 'the tasks are recorded with build/qjs')
class CodeMode(unittest.TestCase):
    def run_hosts(self, new, *options):
        """Measure a fake host beside two fake references, of which qjs-ng is the faster with 20 us."""
        with tempfile.TemporaryDirectory() as directory:
            command = [sys.executable, str(ROOT / 'tools/codemode.py'), 'run', '--rounds', '3', '--warmups', '0', '--memory-rounds', '1',
                       '--out', f'{directory}/out.json', *options]
            for name, body in ('qjs', host(40)), ('qjs-ng', host(20)), ('new', new):
                path = Path(directory) / name
                path.write_text(f'#!/bin/sh\n{body}\n')
                path.chmod(0o755)
                command += ['--engine', f'{name}={path}']
            done = subprocess.run(command, capture_output=True, text=True)
        row = next((line.split() for line in done.stdout.splitlines() if line.startswith('new ') and ' agent ' in line and '/' in line), None)
        self.assertIsNotNone(row, done.stdout + done.stderr)
        # speedup, low and high, scripts in the mean, slower, refused, wrong
        return done, (float(row[3]), *row[6:10])

    def test_a_refused_script_is_counted_and_a_wrong_answer_fails_the_run(self):
        options = [o for task in ('issues', 'triage', 'orders') for o in ('--workload', task)]
        done, row = self.run_hosts(host(10), *options)
        self.assertEqual((done.returncode, row), (0, (2.0, '3/3', '0', '0', '0')))
        done, row = self.run_hosts(host(80, issues='too many pending host calls'), *options)
        self.assertEqual((done.returncode, row), (0, (0.25, '2/3', '2', '1', '0')))
        done, row = self.run_hosts(host(10, issues='issues: answer is 1'), *options)
        self.assertEqual((done.returncode, row), (1, (2.0, '2/3', '0', '0', '1')))

    def test_held_out_scripts_are_not_named(self):
        held = [w['name'] for w in MANIFEST['workloads'] if w['set'] == 'held-out']
        done, row = self.run_hosts(host(30, **{held[0]: 'wrong'}), '--set', 'held-out')
        self.assertEqual((done.returncode, row[1:]), (1, (f'{len(held) - 1}/{len(held)}', str(len(held) - 1), '0', '1')))
        for name in held:
            self.assertNotIn(name, done.stdout + done.stderr)


if __name__ == '__main__':
    unittest.main()
