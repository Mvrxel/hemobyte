"""Run the CLI's std module through real script, module and job entry points."""
import subprocess
import tempfile
import unittest
from pathlib import Path

BUILD = Path(__file__).resolve().parents[2] / 'build'
HB = BUILD / 'hemobyte'
QJS = BUILD / 'qjs'


class StandardModule(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.cwd = Path(tmp.name)

    def check(self, *args, out='', code=0, err='', engines=(HB,)):
        for exe in engines:
            with self.subTest(engine=exe.name):
                p = subprocess.run([exe, *args], cwd=self.cwd, capture_output=True, timeout=10)
                self.assertEqual((p.returncode, p.stdout, p.stderr), (code, out.encode(), err.encode()))

    def test_ordinary_script_has_no_std_globals(self):
        (self.cwd / 'main.js').write_text('''
            print(typeof std, typeof gc, '__shellStd' in globalThis);
            print([20, 22].reduce((x, y) => x + y));
        ''')
        self.check('--script', 'main.js', out='undefined undefined false\n42\n', engines=(HB, QJS))

    def test_dynamic_import_from_script(self):
        self.check('-e', '''
            globalThis.__shellStd = { puts() { print('wrong') } };
            import('std').then(m => m.puts(Object.keys(m).sort().join(',')));
        ''', out='exit,gc,loadFile,loadScript,puts')

    def test_static_and_dynamic_identity_and_puts(self):
        (self.cwd / 'main.js').write_text('''
            import * as m from 'std';
            import { puts, gc } from 'std';
            const again = await import('std');
            print(m === again, puts === again.puts, gc.length, puts.length);
            print(puts('π', 2, { toString() { gc(); return '🙂' } }, '\\0'), gc());
            try { puts('before', Symbol(), 'after') } catch (e) { print(e instanceof TypeError) }
        ''')
        self.check('-m', 'main.js', out='true true 0 1\nπ2🙂\0undefined undefined\nbeforetrue\n', engines=(HB, QJS))

    def test_global_script_completion_lexicals_and_jobs(self):
        (self.cwd / 'one.js').write_text('''
            'use strict'; let counter = 1; var add = x => x + ++counter;
            Promise.resolve().then(() => print('job', counter));
            std.loadScript('two.js'); add(40)
        ''')
        (self.cwd / 'two.js').write_text('std.gc(); print(add(6), typeof hidden)')
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std'; globalThis.std = std;
            const hidden = 7;
            print(std.loadScript('one.js'), counter, globalThis.add === add);
            std.gc(); print(add(1));
        ''')
        self.check('-m', 'main.js', out='8 undefined\n43 3 true\n5\njob 4\n', engines=(HB, QJS))

    def test_reads_relative_to_caller_including_nested_script(self):
        sub = self.cwd / 'sub'
        sub.mkdir()
        (sub / 'payload').write_bytes(b'a\x00b\xff')
        (self.cwd / 'payload').write_text('root')
        (sub / 'helper.js').write_text('print(std.loadFile("./payload"), std.loadFile("../payload"))')
        (sub / 'entry.js').write_text('import * as std from "std"; globalThis.std = std; std.loadScript("helper.js")')
        self.check('-m', 'sub/entry.js', out='a\0b� root\n')

    def test_read_failures_and_guest_errors(self):
        (self.cwd / 'text').write_text('héllo')
        (self.cwd / 'bad.js').write_text('let = ;')
        (self.cwd / 'throw.js').write_text('throw token')
        (self.cwd / 'main.js').write_text('''
            import {loadFile, loadScript} from 'std'; globalThis.token = {};
            print(loadFile({toString() { return 'text' }}), loadFile('missing'));
            try { loadScript('missing') } catch(e) { print(e instanceof ReferenceError, e.message) }
            try { loadScript('bad.js') } catch(e) { print(e instanceof SyntaxError, e.stack.includes('bad.js')) }
            try { loadScript('throw.js') } catch(e) { print(e === token) }
        ''')
        self.check('-m', 'main.js', out="héllo null\ntrue could not load 'missing'\ntrue true\ntrue\n", engines=(HB, QJS))

    def test_nonlocal_and_nul_paths_are_not_opened(self):
        file = self.cwd / 'text'
        file.write_text('wrong')
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            for (const path of [scriptArgs[1], 'file://' + scriptArgs[1], 'text\\0ignored']) {
                print(std.loadFile(path));
                try { std.loadScript(path) } catch (e) { print(e instanceof ReferenceError) }
            }
        ''')
        self.check('-m', 'main.js', str(file), out='null\ntrue\n' * 3)

    def test_exit_is_uncatchable_and_drops_jobs(self):
        for expr, code in [('', 0), ('19', 19), ('-2', 254), ('300.9', 44), ('Symbol()', 255)]:
            with self.subTest(expr=expr):
                (self.cwd / 'main.js').write_text('''
                    import {exit, puts} from 'std'; puts('before');
                    Promise.resolve().then(() => print('job'));
                    try { exit(%s) } catch(e) { print('catch') } finally { print('finally') }
                ''' % expr)
                self.check('-m', 'main.js', code=code, out='before', engines=(HB, QJS))

    def test_exit_from_nested_script_and_promise_job(self):
        (self.cwd / 'exit.js').write_text('std.exit(37)')
        self.check('-e', '''
            import('std').then(m => { globalThis.std = m; m.loadScript('exit.js') }).catch(() => print('bad'));
        ''', code=37, engines=(HB, QJS))

    def test_nested_scripts_share_step_limit(self):
        (self.cwd / 'loop.js').write_text('var n = 0; while (n < 600) n++; n')
        (self.cwd / 'main.js').write_text('''
            import {loadScript} from 'std'; print(loadScript('loop.js'));
            try { print(loadScript('loop.js')) } catch (e) { print('caught') }
        ''')
        self.check('--steps', '1000', '-m', 'main.js', out='600\n', code=1, err='InternalError: interrupted\n')


if __name__ == '__main__':
    unittest.main()
