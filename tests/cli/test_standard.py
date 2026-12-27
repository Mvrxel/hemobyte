"""Run the CLI's std module through real script, module and job entry points."""
import json
import re
import subprocess
import sys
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

    def test_hemobyte_version(self):
        package = json.loads((BUILD.parent / 'wasm/package.json').read_text())
        self.check('--version', out=f"hemobyte {package['version']}\n")

    def test_the_id_of_the_generated_tables_is_current(self):
        # Another build would otherwise read a saved state with other tables.
        sys.path.insert(0, str(BUILD.parent / 'tools'))
        self.addCleanup(sys.path.pop, 0)
        import data_id
        self.assertEqual((data_id.SOURCE / 'data_id.blood').read_text(), data_id.text(data_id.SOURCE), 'run python3 tools/data_id.py')

    def test_yt_dlp_takes_it_for_a_qjs_command_line(self):
        # The pattern, the flags and the rules of yt-dlp 2026.12.12: it looks only at the start of the help, and any other
        # version than that of the qjs whose options these are would be a guess.
        def version(exe):
            p = subprocess.run([exe, '--help'], stdin=subprocess.DEVNULL, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, timeout=10)
            self.assertNotIn('QuickJS-ng', p.stdout)
            return re.search(r'^QuickJS(?:-ng)?\s+version\s+(\S+)', p.stdout)[1], p.stdout
        (found, text), (expected, _) = version(HB), version(QJS)
        self.assertEqual(found, expected)
        self.assertIn('The engine is hemobyte, not QuickJS.', text.splitlines()[0])
        (self.cwd / 'challenge.js').write_text('if (typeof structuredClone !== "function") { function structuredClone(x) { return x } }\nconsole.log(JSON.stringify({ a: "é" }))\n')
        self.check('--script', 'challenge.js', out='{"a":"é"}\n', engines=(HB, QJS))

    def test_memory_budget(self):
        source = '''
            try { print(new ArrayBuffer(8388608).byteLength); }
            catch (e) { print(e.name, e.message); }
        '''
        for size in ('4194304', '4096K', '4096k', '4M'):
            self.check('--steps', '100000', '--memory-limit', size, '-e', source,
                       out='InternalError out of memory\n')
        self.check('--memory-limit', '16M', '--steps', '100000', '-e', source, out='8388608\n')
        self.check('-e', source, '--memory-limit', '4M', out='InternalError out of memory\n')
        self.check('-e', source, '--', '--memory-limit', '4M', out='8388608\n')
        for arg in ('', '0', '-1', '1MB', '17179869184G', '18446744073709551616'):
            self.check('--memory-limit', arg, '-e', 'print(1)', code=1,
                       err='hemobyte: --memory-limit expects a positive byte count, optionally ending in K, M or G\n')

    def compare_print(self, source, out, engines=(HB, QJS, NG)):
        for exe in engines:
            spec = 'qjs:std' if exe == NG else 'std'
            (self.cwd / 'main.js').write_text(f'import {{ gc, printf, sprintf, puts }} from "{spec}";\n' + source)
            self.check('-m', 'main.js', out=out, engines=(exe,))

    def test_cold_start_loads_only_libc(self):
        # Each further library costs a tenth of a cold start. A % on doubles calls libm's fmod; num_rem doesn't.
        binary = HB.read_bytes()
        for library in (b'libm.so', b'libgcc_s.so'):
            self.assertNotIn(library, binary)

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
        ''', out='SEEK_CUR,SEEK_END,SEEK_SET,exit,fdopen,gc,loadFile,loadScript,open,parseExtJSON,printf,puts,sprintf,tmpfile')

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

    def test_tempfile_lines_and_byte_positions(self):
        (self.cwd / 'main.js').write_text(r'''
            import * as std from 'std';
            const err = {}, f = std.tmpfile(err);
            print(err.errno, f.puts('π', '\0\r\n\n', 'tail'), f.tell(), f.tello() === 10n);
            std.gc();
            print(f.seek(0, std.SEEK_SET), JSON.stringify(f.getline()), f.tell(), f.eof());
            print(f.getline() === '', f.getline(), f.eof(), f.getline(), f.getByte());
            print(f.seek(-4n, std.SEEK_END), f.readAsString(0).length, f.readAsString(4), f.eof());
            print(f.getByte(), f.eof(), f.clearerr(), f.eof(), f.close());
            try { f.close() } catch(e) { print(e.name, e.message) }
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out=(
            '0 undefined 10 true\n0 "π\\u0000\\r" 5 false\ntrue tail true null -1\n'
            '0 0 tail false\n-1 true undefined false 0\nTypeError invalid file handle\n'))

    def test_string_reads_use_byte_limits_and_preserve_surrogates(self):
        (self.cwd / 'main.js').write_text(r'''
            import * as std from 'std';
            const f = std.tmpfile();
            f.puts('🙂x\ud800', '\ud83d', '\ude00');
            f.seek(0, 0);
            print(f.readAsString(2), f.readAsString(3), JSON.stringify(f.readAsString()), f.tell());
            f.close();
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out='� � "\\ud800😀" 14\n')

    def test_tempfile_arraybuffer_slices_and_short_read(self):
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            const f = std.tmpfile(), a = new Uint8Array([88,12,220,0,9,23]);
            print(f.putByte(-1), f.putByte(256), f.write(a.buffer, 1, 3));
            print(f.seek(-4, std.SEEK_CUR), f.read(a.buffer, 1, 5), a.join(), f.eof());
            for (const args of [[a,0,1], [a.buffer,-1,1], [a.buffer,4,3]]) {
                try { f.read(...args) } catch(e) { print(e.name) }
            }
            print(f.tell(), f.seek(-1, 0), f.seek(0, 9), f.tell());
            print(f.seek(0, 0), f.printf('%04d', 42), f.flush(), f.seek(0, 0), f.readAsString(4));
            f.close();
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out=(
            '255 0 3\n0 4 88,0,12,220,0,23 true\nTypeError\nRangeError\nRangeError\n'
            '5 -22 -22 5\n0 4 undefined 0 0042\n'))

    def test_open_read_only_and_opt_in_named_writes(self):
        sub = self.cwd / 'sub'
        sub.mkdir()
        (sub / 'data').write_bytes(b'original')
        (sub / 'read.js').write_text(r'''
            import * as std from 'std';
            const err = {}, f = std.open('data', 'rb', err);
            print(err.errno, f.putByte(42), f.error(), f.clearerr(), f.error(), f.readAsString(), f.close());
            print(std.open('missing', 'r', err), err.errno);
            for (const mode of ['w','r+','w+b','ab','a+']) print(std.open('data', mode, err), err.errno);
            for (const name of ['new', 'data\0ignored', scriptArgs[1], 'file://data']) print(std.open(name, 'w'));
            try { std.open('data', 'rw!') } catch(e) { print(e.name) }
        ''')
        self.check('-m', 'sub/read.js', str(sub / 'data'), '--allow-write', out=(
            '0 -1 true undefined false original 0\nnull 2\n' + 'null 13\n' * 5 + 'null\n' * 4 + 'TypeError\n'))
        self.assertEqual((sub / 'data').read_bytes(), b'original')
        self.assertFalse((sub / 'new').exists())
        (sub / 'write.js').write_text(r'''
            import * as std from 'std';
            const f = std.open('data','wb+'); f.puts('one'); f.seek(0,0); print(f.readAsString()); f.close();
            const a = std.open('data','ab'); a.seek(0,0); a.puts('two'); a.close();
            const b = std.open('data','r+'); b.seek(1,0); b.puts('!'); b.close();
            print(std.loadFile('data'));
            print(std.open('data\0ignored', 'w'), std.open(scriptArgs[1], 'w'));
        ''')
        for options in [('--allow-write', '--steps', '5000'), ('--steps', '5000', '--allow-write')]:
            self.check(*options, '-m', 'sub/write.js', str(sub / 'data'), out='one\no!etwo\nnull null\n')
            self.assertEqual((sub / 'data').read_bytes(), b'o!etwo')

    def test_remove_needs_write_access_and_never_removes_a_tree(self):
        sub = self.cwd / 'sub'
        sub.mkdir()
        (sub / 'full').mkdir()
        (sub / 'empty').mkdir()
        (sub / 'full/data').write_text('keep')
        (sub / 'link').symlink_to('full/data')
        (sub / 'data').write_text('delete')
        (self.cwd / 'data').write_text('keep')
        (sub / 'remove.js').write_text(r'''
            import * as std from 'std'; import * as os from 'os';
            print(os.remove.length, typeof std.popen, typeof os.exec);
            for (const path of [scriptArgs[1], 'file://data', 'data\0tail', 'missing/../data', 'data/',
                                'full', 'link', 'empty', 'data', 'data']) print(os.remove(path));
        ''')
        args = ('-m', 'sub/remove.js', str(self.cwd / 'data'))
        header = '1 undefined undefined\n'
        self.check(*args, '--allow-write', out=header + '-13\n' * 10)
        self.assertTrue((sub / 'link').is_symlink())
        self.assertTrue((sub / 'empty').is_dir())
        self.assertEqual((sub / 'data').read_text(), 'delete')
        self.check('--allow-write', *args, out=header + '-13\n-13\n-13\n-2\n-20\n-39\n0\n0\n0\n-2\n')
        self.assertFalse((sub / 'link').is_symlink())
        self.assertFalse((sub / 'empty').exists())
        self.assertFalse((sub / 'data').exists())
        self.assertEqual((sub / 'full/data').read_text(), 'keep')
        self.assertEqual((self.cwd / 'data').read_text(), 'keep')

    def test_fdopen_pipe_streams(self):
        (self.cwd / 'main.js').write_text(r'''
            import * as std from 'std'; import * as os from 'os';
            const [r, w] = os.pipe(), e = {};
            for (const [fd, mode] of [[r, 'w'], [w, 'r'], [r, 'r+']]) print(std.fdopen(fd, mode, e), e.errno);
            try { std.fdopen(r, 'rb') } catch (e) { print(e.name, e.message) }
            const a = std.fdopen(r, 'r', e), b = std.fdopen(w, 'w');
            print(std.fdopen.length, e.errno, a.fileno() === r, b.fileno() === w);
            print(a.seek(0, 0), a.tell(), b.tello() === -1n, a.error());
            b.puts('π\n\n'); b.printf('x%d', 42); b.putByte(0); b.puts('tail'); print(b.close());
            const buf = new Uint8Array(6);
            print(a.getline(), a.getline() === '', a.readAsString(1), a.read(buf.buffer, 2, 3), buf.join());
            print(a.eof(), a.getline(), a.eof(), a.getline(), a.close(), os.close(r));
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out='null 22\n' * 3 +
                   'TypeError invalid file mode\n2 0 true true\n-29 -1 true false\n0\n'
                   'π true x 3 0,0,52,50,0,0\nfalse tail true null 0 -9\n')

    def test_fdopen_rejects_native_handles_and_stale_or_duplicate_owners(self):
        (self.cwd / 'data').write_text('original')
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std'; import * as os from 'os';
            const [r, w] = os.pipe(), e = {}, file = std.open('data', 'r');
            for (const fd of [-1, 0, 1, 2, file.fileno()]) print(std.fdopen(fd, 'w', e), e.errno);
            const f = std.fdopen(r, 'r', {set errno(n) { std.gc(); print(n, std.fdopen(r, 'r', e), e.errno) }});
            print(std.fdopen(w, {toString(){ os.close(w); return 'w' }}, e), e.errno);
            print(f.getline(), f.eof(), f.close(), std.fdopen(r, 'r', e), e.errno);
            print(file.readAsString(), file.close());
        ''')
        self.check('-m', 'main.js', out='null 9\n' * 5 + '0 null 16\nnull 9\nnull true 0 null 9\noriginal 0\n')
        self.assertEqual((self.cwd / 'data').read_text(), 'original')

    def test_fdopen_nonblocking_wraparound_and_mixed_io(self):
        (self.cwd / 'main.js').write_text(r'''
            import * as std from 'std'; import * as os from 'os';
            const [r, w] = os.pipe(), a = std.fdopen(r, 'r'), b = std.fdopen(w, 'a');
            const x = new Uint8Array(8200); x.fill(65);
            print(a.getByte(), a.eof(), a.error(), a.clearerr());
            print(b.write(x.buffer, 1, 8199), b.error(), b.clearerr(), os.read(r, x.buffer, 0, 8190));
            b.puts('B\nXY');
            print(a.getline(), os.read(r, x.buffer, 1, 1), x[1], a.getByte(), a.error(), a.eof());
            print(a.close(), b.putByte(1), b.error(), b.close());
        ''')
        self.check('-m', 'main.js', out='-1 false true undefined\n8192 true undefined 8190\n'
                   'AAB 1 88 89 false false\n0 -1 true 0\n')

    def test_fdopen_releases_handlers_and_endpoints_on_gc_and_exception(self):
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std'; import * as os from 'os';
            const [r, w] = os.pipe();
            let f = std.fdopen(w, 'w');
            f.cycle = f;
            os.setWriteHandler(w, () => { os.close(w); print('stale') });
            f = null;
            std.gc();
            print(os.read(r, new ArrayBuffer(1), 0, 1), os.close(r));
            for (let i = 0; i < 600; ++i) {
                const [rd, wr] = os.pipe();
                try { std.fdopen(rd, 'r', {set errno(n) { throw 42 }}) } catch(e) { if (e !== 42) throw e }
                if (os.write(wr, new ArrayBuffer(1), 0, 1) !== -32 || os.close(wr)) throw Error('leak');
            }
        ''')
        self.check('-m', 'main.js', out='0 0\n')

    def test_file_reentry_does_not_reuse_receiver_or_buffer(self):
        (self.cwd / 'bytes').write_bytes(b'abc')
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            import bytes from './bytes' with { type: 'bytes' };
            let f = std.tmpfile(), g;
            try { f.puts({toString(){ f.close(); g = std.tmpfile(); std.gc(); return 'bad' }}) }
            catch(e) { print(e.name, g.tell()) }
            try { f.tell.call(Object.create(g)) } catch(e) { print(e.name) }
            const b = new ArrayBuffer(3);
            g.puts('hello'); g.seek(0,0);
            try { g.read(b, 0, { valueOf(){ b.transfer(); return 1 } }) } catch(e) { print(e.name) }
            try { g.read(bytes.buffer, 0, 1) } catch(e) { print(e.name) }
            print(g.tell(), bytes[0], g.readAsString(), g.close());
        ''')
        self.check('-m', 'main.js', out='TypeError 0\nTypeError\nTypeError\nTypeError\n0 97 hello 0\n')

    def test_long_lines_and_file_reads_share_the_step_budget(self):
        (self.cwd / 'data').write_bytes(b'a' * 4095 + b'\n' + b'b' * 8192 + b'\nlast')
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            const f = std.open('data', 'r');
            print(f.getline().length, f.tell());
            try { print(f.getline().length, f.getline(), f.eof()); } catch(e) { print('caught') }
            f.close();
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out='4095 4096\n8192 last true\n')
        self.check('--steps', '120', '-m', 'main.js', code=1, out='4095 4096\n', err='InternalError: interrupted\n')

    def test_abandoned_files_release_descriptors_without_closing_live_receivers(self):
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            const keep = std.tmpfile();
            keep.puts('abc');
            function abandon() {
                const f = std.tmpfile();
                f.cycle = [f];
                return f.fileno();
            }
            // A dead frame can still have values in the caller's scratch registers.
            // Require bounded descriptor reuse, not an exact sweep on the first GC.
            const seen = new Set();
            for (let i = 0; i < 300; i++) {
                seen.add(abandon());
                std.gc(); std.gc();
            }
            const next = std.tmpfile({set errno(v) { std.gc(); }});
            print(seen.size < 8, keep.tell(), next.tell());
            keep.seek(0, 0);
            print(keep.readAsString(), next.close(), keep.close());
        ''')
        self.check('-m', 'main.js', engines=(HB, QJS), out='true 3 0\nabc 0 0\n')

    def test_file_pressure_preserves_live_files_and_rejects_stale_receivers(self):
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            const err = {};
            function fill() {
                const files = Array.from({length: 256}, () => std.tmpfile());
                print(files.every(Boolean), std.tmpfile(err), err.errno);
                const stale = files.pop();
                stale.close();
                const fresh = std.tmpfile();
                fresh.puts('ok');
                std.gc();
                for (const v of [stale, Object.create(fresh), new Proxy(fresh, {})]) {
                    try { fresh.close.call(v); } catch (e) { print(e.name); }
                }
                print(files[0].tell(), fresh.tell());
            }
            fill();
            print(std.tmpfile(err).close(), err.errno);
        ''')
        self.check('-m', 'main.js', out='true null 24\nTypeError\nTypeError\nTypeError\n0 2\n0 0\n')

    def test_throwing_errno_setter_does_not_leak_file_slots(self):
        (self.cwd / 'main.js').write_text('''
            import * as std from 'std';
            const first = std.tmpfile(), fd = first.fileno();
            first.close();
            let nested;
            const bad = { set errno(v) { std.gc(); nested = std.tmpfile(); throw 42 } };
            for (let i = 0; i < 300; i++) {
                try { std.tmpfile(bad); throw Error('setter ignored') } catch(e) { if (e !== 42) throw e }
                if (nested.putByte(42) !== 42 || nested.close() !== 0) throw Error('lost nested file');
            }
            const next = std.tmpfile();
            print(next.fileno() === fd, next.close());
        ''')
        self.check('-m', 'main.js', out='true 0\n')


if __name__ == '__main__':
    unittest.main()
