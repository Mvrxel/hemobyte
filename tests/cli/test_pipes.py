"""Exercise shell-private descriptors through the CLI, including real job checkpoints."""
import errno
import subprocess
import unittest
from pathlib import Path

BUILD = Path(__file__).resolve().parents[2] / 'build'


class Pipes(unittest.TestCase):
    def check(self, source, expected, *, steps=None):
        args = [BUILD / 'hemobyte']
        if steps:
            args += ['--steps', str(steps)]
        result = subprocess.run([*args, '-m', '-'], input="import * as os from 'os';\n" + source,
                                text=True, capture_output=True, timeout=10)
        self.assertEqual(result.returncode, 1 if steps else 0, result.stderr)
        self.assertEqual(result.stdout.splitlines(), expected)
        if steps:
            self.assertIn('InternalError: interrupted', result.stderr)
        else:
            self.assertEqual(result.stderr, '')

    def test_partial_io_and_interleaving(self):
        for engine in ['hemobyte', 'qjs']:
            with self.subTest(engine=engine):
                result = subprocess.run([BUILD / engine, '-m', Path(__file__).with_name('pipes.mjs')],
                                        text=True, capture_output=True, timeout=10)
                self.assertEqual((result.returncode, result.stderr), (0, ''))
                self.assertEqual(result.stdout.splitlines(), [
                    'job', 'timer', 'write undefined 0 3', 'close undefined 0', 'after write',
                    'read 1 1,4,1,1,1', 'read 2 1,4,0,8,1', 'read 0 1,4,0,8,1', 'done 0'])

    def test_registration_order_replacement_and_self_removal(self):
        self.check('''
            import { gc } from 'std';
            const [, a] = os.pipe(), [, b] = os.pipe(), [, c] = os.pipe();
            const stale = () => print('stale');
            os.setWriteHandler(c, stale);
            os.setWriteHandler(a, stale);
            os.setWriteHandler(b, () => { os.close(b); gc(); print('b'); });
            os.setWriteHandler(c, () => { os.setWriteHandler(c, null); gc(); print('c'); });
            os.setWriteHandler(a, null);
            os.setWriteHandler(a, () => { os.close(a); print('a'); });
            const timeout = os.setTimeout(() => print('late'), 60000);
            os.setWriteHandler(b, () => { os.close(b); os.clearTimeout(timeout); print('b'); });
            gc();
        ''', ['c', 'b', 'a'])

    def test_coercion_reenters_before_buffer_checks(self):
        self.check('''
            const [r, w] = os.pipe(), b = new ArrayBuffer(3);
            function test(fn) { try { fn(); } catch (e) { print(e.name, e.message); } }
            test(() => os.write(w, null, -1, 1));
            test(() => os.write(w, new Uint8Array(b), 0, 1));
            test(() => os.read(r, b, 1, 3));
            test(() => os.setReadHandler(r, undefined));
            const index = { valueOf() { print('index'); return 0; } };
            test(() => os.write(w, b, index, { valueOf() { b.transfer(); return 1; } }));
            const imm = new ArrayBuffer(1).transferToImmutable();
            test(() => os.read(r, imm, 0, 1));
            print(os.write(w, imm, 0, { valueOf() { os.close(w); return 1; } }));
        ''', ['RangeError invalid array index', 'TypeError ArrayBuffer object expected',
              'RangeError read/write array buffer overflow', 'TypeError not a function',
              'index', 'TypeError ArrayBuffer is detached', 'TypeError ArrayBuffer is immutable',
              str(-errno.EBADF)])

    def test_foreign_wrong_direction_and_closed_ends(self):
        self.check('''
            const [r, w] = os.pipe(), b = new ArrayBuffer(1);
            const stale = () => print('stale');
            for (const fd of [0, 1, 2, -1, 9999]) {
                os.setWriteHandler(fd, stale);
                print(os.write(fd, b, 0, 1), os.read(fd, b, 0, 1), os.close(fd));
            }
            print(os.write(r, b, 0, 1), os.read(w, b, 0, 1), os.close(r));
            print(os.write(w, b, 0, 1), os.close(w), os.close(w));
            os.pipe();
            os.setReadHandler(r, stale);
            print(os.read(r, b, 0, 1));
        ''', [' '.join([str(-errno.EBADF)] * 3)] * 5 + [
            f'{-errno.EBADF} {-errno.EBADF} 0', f'{-errno.EPIPE} 0 {-errno.EBADF}', str(-errno.EBADF)])

    def test_backpressure_wrap_and_timer_wakeup(self):
        self.check('''
            const [r, w] = os.pipe(), b = new SharedArrayBuffer(9000), bytes = new Uint8Array(b);
            bytes.fill(5);
            print(os.read(r, b, 0, 1), os.read(r, b, 9000, 0));
            print(os.write(w, b, 0, 8190), os.read(r, b, 0, 8189));
            bytes.fill(7);
            print(os.write(w, b, 1, 8999), os.write(w, b, 0, 1));
            os.setWriteHandler(w, () => { print('writable'); os.close(w); });
            os.setTimeout(() => {
                bytes.fill(0);
                print('drain', os.read(r, b, 1, 8999), bytes[0], bytes[1], bytes[2], bytes[8192], bytes[8193]);
            }, 10);
        ''', [f'{-errno.EAGAIN} 0', '8190 8189', f'8191 {-errno.EAGAIN}', 'drain 8192 0 5 7 7 0', 'writable'])

    def test_cleanup_and_idle_reader(self):
        self.check('''
            const pairs = Array.from({length: 512}, () => os.pipe());
            print(os.pipe() === null);
            for (const [r, w] of pairs) { os.close(w); os.close(r); }
            const [r] = os.pipe();
            os.setReadHandler(r, () => print('not ready'));
            print('idle');
        ''', ['true', 'idle'])

    def test_level_triggered_callbacks_share_fuel(self):
        self.check('''
            const [, w] = os.pipe();
            let n = 0;
            os.setWriteHandler(w, () => { if (++n === 2) print('again'); });
        ''', ['again'], steps=256)


if __name__ == '__main__':
    unittest.main()
