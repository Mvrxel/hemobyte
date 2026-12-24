"""Run the CLI's std module through real script, module and job entry points."""
import subprocess
import tempfile
import unittest
from pathlib import Path

BUILD = Path(__file__).resolve().parents[2] / 'build'
HB = BUILD / 'hemobyte'
QJS = BUILD / 'qjs'
NG = BUILD / 'qjs-ng'


class StandardModule(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.cwd = Path(tmp.name)

    def check(self, *args, out='', code=0, err='', engines=(HB,)):
        expected = out.encode() if isinstance(out, str) else out
        for exe in engines:
            with self.subTest(engine=exe.name):
                p = subprocess.run([exe, *args], cwd=self.cwd, capture_output=True, timeout=10)
                self.assertEqual((p.returncode, p.stdout, p.stderr), (code, expected, err.encode()))

    def compare_print(self, source, out, engines=(HB, QJS, NG)):
        for exe in engines:
            spec = 'qjs:std' if exe == NG else 'std'
            (self.cwd / 'main.js').write_text(f'import {{ gc, printf, sprintf, puts }} from "{spec}";\n' + source)
            self.check('-m', 'main.js', out=out, engines=(exe,))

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
        ''', out='exit,gc,loadFile,loadScript,parseExtJSON,printf,puts,sprintf')

    def test_parse_ext_json(self):
        (self.cwd / 'main.js').write_text(r'''
            import {parseExtJSON as parse, gc} from 'std';
            let calls = 0;
            const source = {toString() {
                gc(); calls++;
                return "\f{/*x*/$a2:[0b101,-0O10,+0x20,+.5,],//π\u2028true:'a\\\nb\\v',__proto__:42,x:1,'x':2,}";
            }};
            const obj = parse(source, () => calls++);
            print(parse.name, parse.length, calls, Object.getPrototypeOf(obj) === Object.prototype);
            print(JSON.stringify(obj));
            print(parse('[Infinity,+Infinity,-Infinity,NaN,+NaN,-NaN,.1,-.2]').join(','), 1 / parse('-0x0'));
            for (const s of ['/*x*/1', '\v0', '\f0', '"\\v"', '"a\\\nb"', "'x'", '{x:1}', '[1,]', '{"x":1,}',
                             '0b1', '-0o2', '0xff', '+1', '.1', '-.2', 'Infinity', '+NaN']) {
                parse(s);
                for (const f of [JSON.parse, JSON.rawJSON]) {
                    try { f(s); print('accepted', s) } catch(e) { if (!(e instanceof SyntaxError)) throw e }
                }
            }
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out='parseExtJSON 1 1 true\n'
                   '{"$a2":[5,-8,32,0.5],"true":"ab\\u000b","__proto__":42,"x":2}\n'
                   'Infinity,Infinity,-Infinity,NaN,NaN,NaN,0.1,-0.2 -Infinity\n')

    def test_parse_ext_json_errors(self):
        (self.cwd / 'main.js').write_text(r'''
            import {parseExtJSON as parse} from 'std';
            let touched = false;
            for (const s of ['/*', '[1,,]', '{0:1}', '{π:1}', '{x:01}', '[0b2]', '1.', "'\\x41'", '1\0',
                             '{x:(touched=true)}', '{key:\n /* 😀 */ +}']) {
                try { print('accepted', parse(s)) } catch(e) {
                    if (!(e instanceof SyntaxError) || e.fileName !== '<input>' || !e.stack.includes('parseExtJSON (native)')) throw e;
                    print(e.lineNumber, e.columnNumber, e.message);
                }
            }
            try { parse(Symbol()) } catch(e) { print(e.name) }
            const token = {};
            try { parse({toString() { throw token }}) } catch(e) { print(e === token, touched, parse('true')) }
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out=
                   "1 1 unexpected end of comment\n1 4 unexpected token: ','\n1 2 expecting property name\n"
                   "1 2 unexpected character\n1 4 Unexpected number\n1 4 Unexpected token '2'\n"
                   "1 3 Unterminated fractional number\n1 3 Bad escaped character\n1 2 unexpected data at the end\n"
                   "1 4 unexpected token: '('\n2 11 Unexpected token '}'\nTypeError\ntrue false true\n")

    def test_parse_ext_json_shares_step_limit(self):
        (self.cwd / 'main.js').write_text('''
            import {parseExtJSON} from 'std';
            try { parseExtJSON('/*' + 'x'.repeat(20000) + '*/1') } catch (e) { print('caught') }
        ''')
        self.check('--steps', '100', '-m', 'main.js', code=1, err='InternalError: interrupted\n')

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

    def test_printf_writes_bytes_and_returns_byte_count(self):
        self.compare_print(r'''
            print(printf('[π]\0%s%%', 42));
            print(printf('%.2s', '🙂'));
            print(puts('a\0b', 3), printf(), sprintf().length);
            print(sprintf('%s%c%5c:%.*s', 'a\0b', '🙂more', -1, 2, 'πx'));
        ''', b'[\xcf\x80]\x0042%8\n\xf0\x9f2\na\x00b3undefined 0 0\n' + 'a🙂�:π\n'.encode())

    def test_integer_width_precision_and_wrapping(self):
        self.compare_print('''
            print(sprintf('%+07d %#08x %.0d %#.0o %ld %lu', -23, 31, 0, 0, -9223372036854775808n, -1));
            print(sprintf('%x %lx %#lX %i %u %o', -2, -2, 0x7fffffffffffffffn, 4294967295, -1, 8));
            print(sprintf('[%*.*d] %.*ld %*.*d', -8, 4, '17.9', -2, 7, 0, -2, 3));
        ''', '-000023 0x00001f  0 -9223372036854775808 18446744073709551615\n'
             'fffffffe fffffffffffffffe 0X7FFFFFFFFFFFFFFF -1 4294967295 10\n[0017    ] %.0-2lld %0.0-2d\n')

    def test_float_rounding_subnormals_and_exponents(self):
        self.compare_print('''
            print(sprintf('%*.*f|%.0f|%.0f|%.3g|%#.4g|%+.2E|%a|%.0A',
                          -8, 2, 1.125, 2.5, 3.5, 999.9, 12, -0, 5e-324, 1.99));
            print(sprintf('%.2f %.3g %.3g %05F %g', 2.675, 1e-4, 1e-5, -Infinity, Infinity));
            print(sprintf('%.1074f', 5e-324).slice(-10));
        ''', '1.12    |2|4|1e+03|12.00|-0.00E+00|0x0.0000000000001p-1022|0X2P+0\n'
             '2.67 0.0001 1e-05  -INF inf\n3447265625\n')

    def test_bellard_nan_and_incomplete_utf8(self):
        # NG uses a different NaN sign and replaces each partial byte separately.
        self.compare_print(r'''
            print(sprintf('%g %.2s %.2s', undefined, '🙂', '\ud800'));
            print(JSON.stringify(sprintf('%c%c', 0xd800, 'x')));
        ''', '-nan � �\n"\\ud800x"\n', engines=(HB, QJS))

    def test_reentrant_conversion_order_and_output_atomicity(self):
        self.compare_print('''
            const seen = [], token = {};
            const wrap = value => ({[Symbol.toPrimitive](hint) { gc(); seen.push(hint); return value }});
            print(sprintf(wrap('%*.*f %s'), wrap(5), wrap(2), wrap('1.5'), wrap('π'), wrap('unused')));
            print(seen.join());
            const bad = {toString() { gc(); throw token }};
            try { printf('not written %s', bad) } catch(e) { print(e === token) }
            try { puts('first', bad, 'last') } catch(e) { print(e === token) }
            print(sprintf('%s', {toString() { return sprintf('%04d', 8) }}));
        ''', ' 1.50 π\nstring,number,number,number,string\ntrue\nfirsttrue\n0008\n')

    def test_invalid_formats_and_missing_arguments(self):
        self.compare_print('''
            for (const f of ['%', '%n', '%lld', '%1$d', '%' + '0'.repeat(30) + 'd', '%d', '%*s', '%.*f']) {
                try { printf('not written ' + f) } catch (e) { print(e.name, e.message) }
            }
            for (const [f, x] of [['%s', Symbol()], ['%f', 1n], ['%d', {valueOf() { return 3n }}]]) {
                try { sprintf(f, x) } catch (e) { print(e.name) }
            }
        ''', 'TypeError invalid conversion specifier in format string\n' * 5 +
             'ReferenceError missing argument for conversion specifier\n' * 3 + 'TypeError\n' * 3)

    def test_formatting_shares_fuel_and_checks_sizes_before_allocating(self):
        for call in ["printf('before%1000000000s', 'x')", "sprintf('%.*f', 1000000000, 1)",
                     "puts('x'.repeat(50000))", "sprintf('%*d', -2147483648, 4)"]:
            with self.subTest(call=call):
                (self.cwd / 'main.js').write_text(
                    f"import {{printf,sprintf,puts}} from 'std'; try {{ {call} }} catch(e) {{ print('bad') }}")
                self.check('--steps', '100', '-m', 'main.js', code=1, err='InternalError: interrupted\n')
        (self.cwd / 'main.js').write_text('''
            import {sprintf} from 'std';
            print(sprintf('%38400s', '').length);
            setTimeout(() => print(sprintf('%38400s', '').length), 0);
        ''')
        self.check('--steps', '1000', '-m', 'main.js', code=1, out='38400\n', err='InternalError: interrupted\n')
        self.check('-m', 'main.js', out='38400\n38400\n')

    def test_rejected_width_restores_budget_and_writes_nothing(self):
        (self.cwd / 'main.js').write_text('''
            import {printf, sprintf} from 'std';
            try { printf('before %1000000000d', 1) } catch (e) { print(e.name, e.message) }
            print(sprintf('ok %d', 42));
        ''')
        self.check('-m', 'main.js', out='InternalError out of memory\nok 42\n')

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
