"""Exercise the public agent commands, including engines that lie about completing work."""
import hashlib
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
        report = self.command('compare', 'qjs', 'qjs-ng', 'psychoscript', '--mode', 'native', status=1)
        self.assertEqual(report['samples'], [])
        for counts in report['summary'].values():
            self.assertEqual((counts['unsupported'], counts['success_rate']), (5, 0))

    @unittest.skipUnless(agents.NATIVE.is_file(), 'build agent_host.main first')
    def test_native_runs_only_workflows_and_checks_every_event(self):
        report = self.command('compare', '--mode', 'native', status=1)
        self.assertEqual(report['variants']['hemobyte']['argv'], [str(agents.NATIVE)])
        self.assertEqual(report['summary']['hemobyte']['pass'], 5, report['results']['hemobyte'])
        for name in ('qjs', 'qjs-ng', 'psychoscript'):
            self.assertEqual(report['summary'][name]['unsupported'], 5)
        self.assertEqual([s['variant'] for s in report['samples']], ['hemobyte'] * 5)
        for task, data in agents.EXPECTED.items():
            source = (ROOT / 'tasks' / f'{task}.js').read_bytes()
            self.assertEqual(report['source_sha256'][task], hashlib.sha256(source).hexdigest())
            self.assertEqual(report['results']['hemobyte'][task]['answer'], data['trace'][-1][1])

    @unittest.skipUnless(agents.NATIVE.is_file(), 'build agent_host.main first')
    def test_native_budget_stops_before_dispatch_including_retries(self):
        for task, budget in [('lookup', 2), ('retry', 3), ('quotes', 3), ('triage', 9)]:
            with self.subTest(task=task):
                args = ('run', '--mode', 'native', '--task', task, '--max-calls')
                self.command(*args, str(budget))
                failed = self.command(*args, str(budget - 1), status=1)['samples'][0]
                self.assertEqual(failed['outcome'], 'fail')
                self.assertIn('tool call limit exceeded', failed['reason'])
                expected = agents.EXPECTED[task]['trace']
                last_call = max(i for i, e in enumerate(expected) if e[0] == 'call')
                self.assertEqual(list(map(json.loads, failed['stdout'].splitlines())), expected[:last_call])

    def native(self, source, status=0):
        script = self.tmp / 'custom.js'
        script.write_text(source)
        result = subprocess.run([agents.NATIVE, script], cwd=self.tmp, text=True, capture_output=True, timeout=5)
        self.assertEqual(result.returncode, status, result.stderr or result.stdout)
        return list(map(json.loads, result.stdout.splitlines())), result.stderr

    @unittest.skipUnless(agents.NATIVE.is_file(), 'build agent_host.main first')
    def test_native_takes_snapshots_and_uses_real_state(self):
        events, errors = self.native('''
            const offer = {carrier: 'a"b', cents: 19};
            const booked = reserve(offer);
            offer.cents = 100;
            assign(3, 'eve'); assign(5, 'lee');
            const notified = notify('eve', [5, 3, 4]);
            booked.then(name => ({name, notified, seats: quota(findMember('kai@example.test').team).seats}));
        ''')
        self.assertFalse(errors)
        offer = {'carrier': 'a"b', 'cents': 19}
        self.assertEqual(events[0], ['call', 'reserve', [offer]])
        self.assertEqual(events[6:8], [['write', 'inbox/eve', [3]], ['write', 'shipment', offer]])
        self.assertEqual(events[-1], ['done', {'name': 'a"b', 'notified': 1, 'seats': 20}])

    @unittest.skipUnless(agents.NATIVE.is_file(), 'build agent_host.main first')
    def test_native_failure_never_emits_done(self):
        for source, reason in [
            ('readDocument("other", "stale")', 'Error: expired'),
            ('new Promise(() => {})', 'unresolved root promise'),
            ('while (true) {}', 'step limit exceeded'),
            ('refresh(); refresh(); refresh()', 'too many pending host calls'),
            ('quote("rail", -2)', 'weight out of range'),
            ('reserve({get carrier() { throw Error("getter ran"); }})', 'expected data properties'),
            ('try { reserve(undefined) } catch (e) {} 42', 'untraceable arguments to reserve'),
            ('print(\'["done",42]\'); 42', 'unexpected guest output'),
        ]:
            with self.subTest(source=source):
                events, errors = self.native(source, status=1)
                self.assertIn(reason, errors)
                self.assertNotIn('done', [event[0] for event in events])

    @unittest.skipUnless(agents.NATIVE.is_file(), 'build agent_host.main first')
    def test_native_unsupported_uses_the_vm_signal_without_replaying_effects(self):
        events, errors = self.native('refresh();\neval("eval(0);".repeat(257))', status=2)
        self.assertTrue(errors.startswith('UnsupportedError:'))
        self.assertIn('custom.js:2:', errors)
        self.assertEqual([e[0] for e in events], ['call'])
        events, errors = self.native('throw "UnsupportedError: built-in fileName"', status=1)
        self.assertIn('AgentFailureKind.Guest', errors)
        self.assertEqual(events, [])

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
