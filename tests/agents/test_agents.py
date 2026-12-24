"""Exercise the public agent commands, including engines that lie about completing work."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RUNNER = ROOT / 'tools/agents.py'
QJS = ROOT / 'build/qjs'
PS = ROOT / 'build/psychoscript-blood'
sys.path.insert(0, str(ROOT / 'tools'))
import agents


class AgentTasks(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.tmp = Path(tmp.name)

    def command(self, *args, status=0):
        result = subprocess.run([sys.executable, RUNNER, *args, '--json', '-'], cwd=self.tmp,
                                capture_output=True, text=True, timeout=15)
        self.assertEqual(result.returncode, status, result.stderr or result.stdout)
        return json.loads(result.stdout)

    def engine(self, name, body):
        path = self.tmp / name
        path.write_text('#!/bin/sh\n' + body + '\n')
        path.chmod(0o755)
        return f'{name}={path}'

    def test_discover_and_compare_pins(self):
        catalog = self.command('list')
        self.assertIn('hemobyte', catalog['variants'])
        self.assertEqual(set(catalog['tasks']), {'lookup', 'invoices', 'quotes', 'retry', 'triage'})
        report = self.command('compare')
        self.assertEqual(set(report['summary']), {'qjs', 'qjs-ng'})
        for name, counts in report['summary'].items():
            self.assertEqual(counts['pass'], 5)
            self.assertEqual(counts['success_rate'], 1)
            self.assertEqual(report['variants'][name]['argv'][-1], '--script')
            self.assertEqual(report['results'][name]['quotes']['answer'], {'prices': [315, 420], 'booked': 'rail'})
        self.assertEqual(len(report['samples']), 10)
        self.assertTrue(all(s['phase'] == 'check' for s in report['samples']))

    def test_named_command_and_json_file(self):
        out = self.tmp / 'results/report.json'
        result = subprocess.run([sys.executable, RUNNER, 'run', f'saved={QJS} --script',
                                 '--task', 'invoices', '--task', 'retry', '--json', out],
                                cwd=self.tmp, capture_output=True, text=True, timeout=10)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertIn('saved: 2/2 passed', result.stdout)
        report = json.loads(out.read_text())
        self.assertEqual(set(report['tasks']), {'invoices', 'retry'})
        self.assertEqual(report['results']['saved']['invoices']['answer'], {'saved': 2, 'net': 6025})

    @unittest.skipUnless(PS.is_file(), 'optional: tools/references.sh psychoscript')
    def test_psychoscript_runs_the_portable_programs(self):
        report = self.command('run', 'psychoscript')
        self.assertEqual(report['variants']['psychoscript']['argv'][-1], '--file')
        self.assertEqual(report['summary']['psychoscript']['pass'], 5)

    def test_unavailable_bindings_never_fall_back_to_mocks(self):
        report = self.command('compare', 'qjs', 'psychoscript', '--mode', 'native', status=1)
        self.assertEqual(report['samples'], [])
        for counts in report['summary'].values():
            self.assertEqual((counts['unsupported'], counts['success_rate']), (5, 0))

    def test_trace_controls(self):
        # Change just the observed event, leaving the real task's computed answer alone.
        controls = {
            'args': ('if (type === "call") event[2].push(0);', 1),
            'order': ('if (type === "call" && event[1] === "quote") '
                      'event[2][0] = event[2][0] === "rail" ? "road" : "rail";', 1),
            'settlement': ('if (type === "ready") return;', 3),
            'side-effect': ('if (type === "write") event[2].cents++;', 6),
            'lost-write': ('if (type === "write") return;', 6),
            'answer': ('if (type === "done") event[1].prices.reverse();', 7),
            'incomplete': ('if (type === "done") return;', 7),
            'duplicate': ('if (type === "done") print(line);', 8),
            'late-write': ('if (type === "done") Promise.resolve().then(() => write("late", 1));', 8),
        }
        variants = []
        for name, (fault, _) in controls.items():
            path = self.tmp / f'{name}.js'
            path.write_text('console.log = line => { const event = JSON.parse(line), type = event[0]; '
                            + fault + ' print(JSON.stringify(event)); };')
            variants.append(f'{name}={QJS} --script -I {path}')
        report = self.command('compare', 'qjs', *variants, '--task', 'quotes', status=1)
        self.assertEqual(report['results']['qjs']['quotes']['outcome'], 'pass')
        for name, (_, event) in controls.items():
            with self.subTest(name=name):
                result = report['results'][name]['quotes']
                self.assertEqual(result['outcome'], 'fail')
                self.assertIn(f'event {event}:', result['reason'])

    def test_bad_processes_and_late_failures(self):
        good = f'"{QJS}" --script "$1"\n'
        controls = {
            'error': (good + 'exit 1', 'fail'),
            'noisy': (good + 'echo warning >&2', 'fail'),
            'leak': (good + 'touch unwanted', 'fail'),
            'changed': (good + 'echo "# replaced" >> "$0"', 'fail'),
            'trap': (good + 'exit 101', 'crash'),
            'failure': (good + 'echo "blood failure: trap" >&2; exit 1', 'crash'),
            'signal': (good + 'kill -SEGV $$', 'crash'),
            'hang': (good + 'sleep 30', 'timeout'),
            'missing': ('echo "UnsupportedError: Promise" >&2; exit 2', 'unsupported'),
            'normal-throw': ('echo "UnsupportedError: Promise" >&2; exit 1', 'fail'),
            'other-error': ('echo "RangeError: x" >&2; exit 2', 'fail'),
        }
        variants = [self.engine(name, body) for name, (body, _) in controls.items()]
        report = self.command('compare', *variants, '--task', 'lookup', '--timeout', '0.5', status=1)
        self.assertEqual({n: rows['lookup']['outcome'] for n, rows in report['results'].items()},
                         {n: outcome for n, (_, outcome) in controls.items()})

    def test_checked_measurement_path_with_stand_ins(self):
        # A failed repeat invalidates the entire pair, even when the initial check passed.
        mode = 'case "$1" in */mode.js) echo object; exit;; esac\n'
        answer = """cat <<'EOF'
["call","findMember",["lee@example.test"]]
["call","quota",["T7"]]
["done",{"team":"T7","free":7}]
EOF
"""
        counter = self.tmp / 'calls'
        flaky = mode + answer + f'echo x >> {counter}\nif [ $(wc -l < {counter}) -eq 3 ]; then echo extra; fi'
        report = self.command('compare', self.engine('good', mode + answer), self.engine('flaky', flaky),
                              '--task', 'lookup', '--rounds', '2', status=1)
        self.assertEqual(report['comparison']['shared_tasks'], [])
        self.assertNotIn('wall_ms', report['results']['flaky']['lookup'])
        good = report['results']['good']['lookup']
        self.assertIn('peak_kib', good)
        self.assertAlmostEqual(good['tasks_per_second'], 1000 / good['wall_ms']['median'])
        self.assertEqual([s['phase'] for s in report['samples'] if s['variant'] == 'good'],
                         ['check', 'timed', 'timed', 'memory'])

    def test_only_compatible_scripts_share_speedups(self):
        modes = {'base': 'script', 'other': 'script', 'psychoscript': 'async function body'}
        record = {
            'variants': {n: {'mode': mode} for n, mode in modes.items()}, 'tasks': ['lookup'], 'rounds': 3,
            'results': {n: {'lookup': {'outcome': 'pass'}} for n in modes}, 'samples': [],
        }
        for name, times in [('base', [20, 40, 30]), ('other', [10, 10, 60]), ('psychoscript', [2, 1, 2])]:
            sample = {'variant': name, 'task': 'lookup'}
            record['samples'] += [sample | {'phase': 'timed', 'wall_ns': t * 10**6} for t in times]
            record['samples'].append(sample | {'phase': 'memory', 'peak_kib': 1234})
        agents.summarize(record)
        self.assertEqual(record['comparison']['variants'], ['base', 'other'])
        self.assertEqual(record['results']['other']['lookup']['speedup'], 3)
        self.assertNotIn('speedup', record['results']['psychoscript']['lookup'])
        self.assertNotIn('geometric_mean_speedup', record['summary']['psychoscript'])


if __name__ == '__main__':
    unittest.main()
