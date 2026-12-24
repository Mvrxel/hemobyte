"""Run against the built shell. Assert ordering, never elapsed time."""
import subprocess
import sys
import unittest
from pathlib import Path

SHELL = Path(__file__).resolve().parents[2] / 'build/hemobyte'


class Timers(unittest.TestCase):
    def check(self, source, output, *, status=0, error='', args=('-m', '-')):
        result = subprocess.run([SHELL, *args], input=source, text=True,
                                capture_output=True, timeout=10)
        self.assertEqual(result.returncode, status, result.stderr)
        self.assertEqual(result.stdout.splitlines(), output)
        if error:
            self.assertTrue(result.stderr.startswith(error), result.stderr)
        else:
            self.assertEqual(result.stderr, '')

    def test_jobs_between_callbacks_and_cancellation(self):
        self.check('''
            import * as os from 'os';
            const slow = os.setTimeout(() => print('too late'), 60000);
            os.setTimeout(function () {
                print(this, arguments.length);
                os.setTimeout(() => print('nested'), 0);
                Promise.resolve().then(() => {
                    os.clearTimeout(slow);
                    os.clearTimeout(String(cancelled));
                    print('job', os.clearTimeout(cancelled));
                });
            }, 0, 'ignored');
            const cancelled = os.setTimeout(() => print('cancelled'), 0);
            os.setTimeout(() => print('next'), -1);
            Promise.resolve().then(() => print('before'));
            print(slow, cancelled);
        ''', ['1 3', 'before', 'undefined 0', 'job undefined', 'next', 'nested'])

    def test_sleep_and_top_level_await(self):
        self.check('''
            import { setTimeout, sleepAsync } from 'os';
            const p = sleepAsync(0).then(value => print('wake', value));
            print(setTimeout(() => print('timer'), 0));
            await p;
            print('resume');
            await sleepAsync(1);
            setTimeout(() => print('after entry'), 0);
            print('done');
        ''', ['1', 'wake undefined', 'resume', 'timer', 'done', 'after entry'])

    def test_callbacks_can_free_symbols_and_names(self):
        self.check('''
            import { gc } from 'std';
            const refs = [() => ({}), () => Symbol('unused')].map(make => new WeakRef(make()));
            setTimeout(() => { gc(); print(...refs.map(ref => ref.deref())); }, 0);
        ''', ['undefined undefined'])

    def test_atomic_deadline_wakes_an_active_loop(self):
        self.check('''
            const view = new Int32Array(new SharedArrayBuffer(4));
            const slow = setTimeout(() => print('too late'), 60000);
            const wait = Atomics.waitAsync(view, 0, 0, 10);
            print(wait.async, await wait.value);
            clearTimeout(slow);
            print(Atomics.notify(view, 0));
        ''', ['true timed-out', '0'])

    def test_atomic_wait_does_not_keep_the_shell_alive(self):
        self.check('''
            const view = new Int32Array(new SharedArrayBuffer(4));
            Atomics.waitAsync(view, 0, 0, 60000).value.then(print);
            setTimeout(() => print('last timer'), 0);
        ''', ['last timer'])

    def test_dynamic_import_and_reentrant_delay(self):
        self.check('''
            import('os').then(os => {
                const delay = {valueOf() { os.setTimeout(() => print('inner')); return NaN; }};
                try { os.setTimeout(null, delay); } catch (e) { print(e.name); }
                const id = os.setTimeout(() => print('outer'), delay);
                print(id);
            });
        ''', ['TypeError', '2', 'inner', 'outer'], args=('-',))

    def test_many_sleeps(self):
        self.check('''
            import * as os from 'os';
            const values = await Promise.all(Array.from({length: 257}, () => os.sleepAsync(0)));
            print(values.length);
        ''', ['257'])

    def test_callback_throw_continues(self):
        self.check('''
            import * as os from 'os';
            os.setTimeout(() => { throw Error('boom'); }, 0);
            os.setTimeout(() => print('after'), 0);
        ''', ['after'], error='Error: boom')

    def test_rejection_while_awaiting(self):
        self.check('''
            import * as os from 'os';
            os.setTimeout(() => Promise.reject('bad'), 0);
            await os.sleepAsync(0);
            print('unreachable');
        ''', [], status=1, error='Possibly unhandled promise rejection: "bad"')

    def test_failed_entry_stops_timers(self):
        self.check('''
            import * as os from 'os';
            await os.sleepAsync(0);
            os.setTimeout(() => print('unreachable'), 0);
            throw Error('failed entry');
        ''', [], status=1, error='Error: failed entry')

    def test_no_more_events(self):
        self.check('''
            import * as os from 'os';
            await os.sleepAsync(0);
            await new Promise(() => {});
        ''', [], status=1, error='hemobyte: unsettled top-level await')

    def test_steps_span_callbacks(self):
        self.check('''
            let n = 0;
            setTimeout(function again() {
                if (++n === 2) print('again');
                setTimeout(again, 0);
            }, 0);
        ''', ['again'], args=('--steps', '64', '-'), status=1, error='InternalError: interrupted')

    def test_clock_platform_and_actual_shell_pid(self):
        source = Path(__file__).with_name('os.mjs')
        with subprocess.Popen([SHELL, '-m', source], stdout=subprocess.PIPE,
                              stderr=subprocess.PIPE, text=True) as child:
            try:
                out, err = child.communicate(timeout=10)
            except subprocess.TimeoutExpired:
                child.kill()
                raise
        self.assertEqual((child.returncode, err), (0, ''))
        expected = [f'{sys.platform} false', 'now 0 false', 'true true true',
                    'undefined undefined undefined undefined', 'true']
        if sys.platform in ('linux', 'darwin'):
            expected.append(f'getpid 0 {child.pid}')
        self.assertEqual(out.splitlines(), expected)

    def test_dynamic_os_uses_original_bindings(self):
        self.check('''
            globalThis.setTimeout = () => print('replaced');
            performance.now = () => -1;
            import('os').then(os => {
                print(os.now() >= 0);
                os.setTimeout(() => print('original'), 0);
            });
        ''', ['true', 'original'], args=('-',))


if __name__ == '__main__':
    unittest.main()
