"""Type into the prompt on a pseudo-terminal, and check how the command line picks what to run."""
import fcntl
import os
import pty
import re
import select
import struct
import subprocess
import tempfile
import termios
import time
import unittest
from pathlib import Path

HB = Path(__file__).resolve().parents[2] / 'build' / 'hemobyte'
CTRL_C, CTRL_D = '\x03', '\x04'


class Session:
    """What the prompt shows, without colours and without the lines it draws again at every key."""
    def __init__(self, test, *args):
        self.pid, self.fd = pty.fork()
        if self.pid == 0:
            os.environ['TERM'] = 'xterm'
            os.execv(HB, [str(HB), *args])
        test.addCleanup(self.close)
        fcntl.ioctl(self.fd, termios.TIOCSWINSZ, struct.pack('HHHH', 24, 80, 0, 0))
        self.raw = b''
        self.typed = 0
        self.wait('hemobyte > ')

    def text(self):
        """Since the last keys."""
        plain = re.sub(rb'\x1b\[[0-9;]*m', b'', self.raw[self.typed:])
        return re.sub(rb'[^\n]*\x1b\[J', b'', plain).decode().replace('\r', '')

    def wait(self, wanted, seconds=20):
        end = time.time() + seconds
        while wanted not in self.text():
            if time.time() > end or not self.read(1):
                raise AssertionError(f'no {wanted!r} in {self.text()!r}')

    def read(self, seconds):
        """Returns False once the program has closed the terminal."""
        if select.select([self.fd], [], [], seconds)[0]:
            try:
                self.raw += os.read(self.fd, 65536)
            except OSError:
                return False
        return True

    def type(self, keys):
        self.typed = len(self.raw)
        os.write(self.fd, keys.encode())

    def run(self, line, wanted):
        self.type(line + '\n')
        self.wait(f'\n{wanted}\n')

    def exit_code(self, seconds=20):
        end = time.time() + seconds
        while time.time() < end:
            if not self.read(0.05):
                time.sleep(0.01)
            done, status = os.waitpid(self.pid, os.WNOHANG)
            if done:
                self.pid = 0
                return os.waitstatus_to_exitcode(status)
        raise AssertionError('still running')

    def close(self):
        if self.pid:
            os.kill(self.pid, 9)
            os.waitpid(self.pid, 0)
        os.close(self.fd)


class Prompt(unittest.TestCase):
    def test_evaluates_and_keeps_declarations(self):
        s = Session(self)
        s.run('let x = 6, f = y => x * y; f(7)', '42')
        s.run('x + "\\n"', '"6\\n"')
        s.run('[/b/g, new Date(0)]', '[ /b/g, 1970-01-01T00:00:00.000Z ]')
        s.run('await os.sleepAsync(1).then(() => typeof std.open)', '"function"')
        s.run('null.x', "TypeError: cannot read property 'x' of null")
        s.type('\\q\n')
        self.assertEqual(s.exit_code(), 0)

    def test_ctrl_c_stops_one_script_and_no_other(self):
        s = Session(self)
        s.run('os.setTimeout(() => print("timer"), 1500); os.sleepAsync(1500).then(() => print("sleep")); 0', '0')
        for busy in ('while (1);', '/(a*)*b/.test("a".repeat(40))', '[2, 1].sort(() => { while (1); })'):
            s.type(busy + '\n')
            time.sleep(0.2)
            s.type(CTRL_C)
            s.wait('InternalError: interrupted')
        s.wait('timer\n')
        s.wait('sleep\n')
        s.run('(async () => { for (;;) await 1 })(); 1', '1')
        time.sleep(0.2)
        s.type(CTRL_C)
        s.wait('InternalError: interrupted')
        s.run('2 + 3', '5')

    def test_recovers_from_full_memory(self):
        s = Session(self, '--memory-limit', '20M')
        s.run('let l; while (1) l = { l }', 'InternalError: out of memory')
        s.run('l = 0', '0')
        s.run('new Array(1e5).fill(7).length', '100000')

    def test_ends(self):
        s = Session(self)
        s.type('std.exit(7)\n')
        self.assertEqual(s.exit_code(), 7)
        s = Session(self)
        s.run('os.setTimeout(() => print("late"), 200); 0', '0')
        s.type(CTRL_D)
        self.assertEqual(s.exit_code(), 0)
        self.assertIn('late', s.text())

    def test_follows_a_program(self):
        s = Session(self, '-i', '-e', 'var x = 42; print("ran")')
        self.assertIn('ran\n', s.text())
        s.run('x', '42')


class CommandLine(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.cwd = Path(tmp.name)

    def check(self, *args, out='', err='', code=0, stdin=b''):
        with self.subTest(args=args):
            p = subprocess.run([HB, *args], cwd=self.cwd, input=stdin, capture_output=True, timeout=10)
            self.assertEqual((p.stdout.decode(), p.stderr.decode(), p.returncode), (out, err, code))

    def test_module_or_script(self):
        (self.cwd / 'lib.js').write_text('export const n = 3;')
        for name in ('main.js', 'main.mjs'):
            (self.cwd / name).write_text('import { n } from "./lib.js"; print(n, typeof this);')
            self.check(name, out='3 undefined\n')
        (self.cwd / 'plain.js').write_text('// import\nprint(typeof this);')
        self.check('plain.js', out='object\n')
        self.check('-m', 'plain.js', out='undefined\n')
        (self.cwd / 'plain.mjs').write_text('print(typeof this);')
        self.check('plain.mjs', out='undefined\n')
        self.check('--script', 'plain.mjs', out='object\n')

    def test_typescript(self):
        (self.cwd / 'lib.ts').write_text('export type N = number; export const n: N = 3;')
        main = 'import { n, type N } from "./lib.ts"; const f = (a?: N): N => a! + 1; print(f(n as N));'
        for name in ('main.ts', 'main.mts'):
            (self.cwd / name).write_text(main)
            self.check(name, out='4\n')
        (self.cwd / 'main.js').write_text(main)
        self.check('--typescript', 'main.js', out='4\n')
        self.check('main.js', code=1, err=f"SyntaxError: expecting '}}'\n    at {self.cwd.resolve()}/main.js:1:18\n")
        self.check('--typescript', '-e', 'let a: number = 1; print(a)', out='1\n')
        (self.cwd / 'plain.mts').write_text('print(typeof this);')
        self.check('plain.mts', out='undefined\n')
        self.check(Path(__file__).with_name('types.mts'), out=(
            '[1,50,2,2,1,2,2,1,4,2,"small 2","big 3",true,7,3,"case",true,true,false,true,"true,false",4,5,1,"f","g",3,1,0,'
            '3,6,true,true,"gt",true,true,3,-2,false,"number",false,false,true,true,false,true,"s",false,0,1,"l0","l1",1,2,'
            '3,"q","z",26,1,13,"i2",13,2,12,6,7,8,9,10,11,12,1,2,3,4,1,2,"called",true,2,"t12",1,4,5,2,12,"w","x",8,1,1,1,'
            '2,3,2,3,0.5,0.5,"g",3,4,3,1,0]'
            '\n'))

    def test_options(self):
        (self.cwd / 'first.js').write_text('var early = 1;')
        self.check('-I', 'first.js', '-e', 'print(early)', out='1\n')
        self.check('--include', 'first.js', '--eval', 'print(early)', out='1\n')
        self.check('--std', '-e', 'print(typeof std.open, typeof os.setTimeout)', out='function function\n')
        self.check('-e', 'print(typeof std)', out='undefined\n')
        self.check('--strict', '-e', 'print((function () { return this })())', out='undefined\n')
        self.check('-e', 'print(scriptArgs.join())', 'a', '-b', out='a,-b\n')
        self.check('-q')
        self.check('-', stdin=b'print(6 * 7)', out='42\n')

    def test_unhandled_rejection(self):
        self.check('-e', 'Promise.reject(1)', err='Possibly unhandled promise rejection: 1\n', code=1)
        self.check('--no-unhandled-rejection', '-e', 'Promise.reject(1)')

    def test_stack_size(self):
        depth = 'let n = 0; try { (function f() { n++; f() })() } catch (e) { print(e.name, n > 5000) }'
        self.check('-e', depth, out='InternalError true\n')
        self.check('--stack-size', '64K', '-e', depth, out='InternalError false\n')

    def test_long_promise_chains_end(self):
        self.check('-e', '(async () => { let i = 0; while (i < 1100000) await i++; print(i) })()', out='1100000\n')


if __name__ == '__main__':
    unittest.main()
