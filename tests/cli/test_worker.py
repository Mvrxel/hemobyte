"""Exercise actual shell workers. A stuck child must not keep the process alive."""
import subprocess
import tempfile
import unittest
from pathlib import Path

BUILD = Path(__file__).resolve().parents[2] / 'build'
HB = BUILD / 'hemobyte'
QJS = BUILD / 'qjs'


class Worker(unittest.TestCase):
    def run_js(self, path, out, *, code=0, error='', engine=HB, args=()):
        proc = subprocess.run([engine, *args, '-m', path], text=True,
                              capture_output=True, timeout=10)
        self.assertEqual(proc.returncode, code, proc.stderr)
        self.assertEqual(proc.stdout.splitlines(), out)
        if error:
            self.assertTrue(proc.stderr.startswith(error), proc.stderr)
        else:
            self.assertEqual(proc.stderr, '')

    def check(self, parent, child, out, **kwargs):
        with tempfile.TemporaryDirectory() as temp:
            main = Path(temp) / 'main.mjs'
            imports = "import { Worker, sleepAsync } from 'os';\n"
            main.write_text(imports + parent)
            main.with_name('child.mjs').write_text(imports + child)
            self.run_js(main, out, **kwargs)

    def test_clone_isolation_jobs_and_gc(self):
        path = Path(__file__).with_name('worker.mjs')
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.run_js(path, ['undefined true null', 'undefined 1 [ "data" ] true TypeError undefined',
                                   'true true true true true true text true', 'true true 2 3 322 123',
                                   'job', 'end 42', 'done null'], engine=engine)

    def test_delayed_launch_multiple_workers_and_fifo(self):
        self.check('''
            function echo(n) {
                return new Promise(resolve => {
                    const w = new Worker('./child.mjs');
                    let next = 0;
                    w.onmessage = e => {
                        if (e.data !== next++ + n) throw Error('out of order');
                        if (next === 100) { w.onmessage = null; resolve(next + n); }
                    };
                    for (let i = 0; i < 100; i++) w.postMessage(n + i);
                });
            }
            const first = echo(0);
            await sleepAsync(1);
            print((await Promise.all([first, echo(10), echo(20), echo(30)])).join(','));
        ''', '''
            const p = Worker.parent;
            p.onmessage = e => p.postMessage(e.data);
        ''', ['100,110,120,130'])

    def test_child_has_private_files_and_pipes_without_named_writes(self):
        self.check('''
            import * as os from 'os';
            import * as std from 'std';
            const [rd, wr] = os.pipe();
            const file = std.open('parent.txt', 'w');
            file.puts('parent'); file.close();
            const w = new Worker('./child.mjs');
            w.onmessage = ({data}) => {
                print(data, os.close(rd), os.close(wr), std.loadFile('parent.txt'));
                w.onmessage = null;
            };
            w.postMessage(rd);
        ''', '''
            import * as os from 'os';
            import * as std from 'std';
            Worker.parent.onmessage = ({data}) => {
                const isolated = os.close(data) < 0 && std.open('parent.txt', 'w') === null;
                const f = std.tmpfile();
                f.puts('child'); f.seek(0, std.SEEK_SET);
                Worker.parent.postMessage(isolated && f.readAsString());
            };
        ''', ['child 0 0 parent'], args=('--allow-write',))

    def test_invalid_receivers_handlers_and_payloads(self):
        self.check('''
            const w = new Worker('./child.mjs');
            let calls = 0;
            const original = w.onmessage = ({data}) => { print(data); w.onmessage = null; };
            for (const f of [() => Worker('./child.mjs'), () => Worker.prototype.postMessage(1),
                             () => { w.onmessage = undefined; }, () => w.postMessage(Symbol()),
                             () => w.postMessage({get x() { calls++; }}), () => w.postMessage(new Map()),
                             () => w.postMessage(() => {})]) {
                try { f(); } catch (e) { print(e.name); }
            }
            print(calls, w.onmessage === original);
            w.postMessage('ok');
        ''', '''
            Worker.parent.onmessage = ({data}) => Worker.parent.postMessage(data);
        ''', ['TypeError'] * 7 + ['0 true', 'ok'])

    def test_stop_busy_or_sleeping_child(self):
        for work in ('for (;;) {}', 'await sleepAsync(60000)'):
            with self.subTest(work=work):
                self.check('''
                    const w = new Worker('./child.mjs');
                    w.onmessage = ({data}) => { print(data); w.onmessage = null; };
                ''', "Worker.parent.postMessage('started');" + work, ['started'])

    def test_guest_failure_wakes_parent(self):
        self.check('''
            const w = new Worker('./child.mjs');
            w.onmessage = () => print('unexpected');
        ''', "throw Error('worker failed')", [], code=1, error='Error: worker failed')

    def test_worker_and_mail_limits_before_launch(self):
        self.check('''
            const start = () => new Worker('./child.mjs');
            const w = start();
            for (let i = 1; i < 8; i++) start();
            try { start(); } catch (e) { print(e.name, e.message); }
            try { w.postMessage(new Array(4294967295)); } catch (e) { print(e.name, e.message); }
            for (let i = 0; i < 4096; i++) w.postMessage(i);
            try { w.postMessage(null); } catch (e) { print(e.name, e.message); }
        ''', '', ['RangeError too many workers', 'RangeError worker message too large',
                  'RangeError worker message queue full'])

    def test_shared_storage_is_never_cloned(self):
        for value in ('b', 'new Uint8Array(b)', 'new DataView(b)'):
            with self.subTest(value=value):
                self.check('''
                    const w = new Worker('./child.mjs');
                    const b = new SharedArrayBuffer(16);
                    w.onmessage = () => print('unexpected');
                    w.postMessage({payload: [''' + value + ''']});
                ''', "Worker.parent.postMessage('copied')", [], code=2,
                           error='UnsupportedError: Worker SharedArrayBuffer sharing')

    def test_child_fuel_is_bounded(self):
        self.check('''
            const w = new Worker('./child.mjs');
            w.onmessage = () => print('unexpected');
        ''', 'for (;;) {}', [], args=('--steps', '5000'), code=1,
                   error='InternalError: interrupted')


if __name__ == '__main__':
    unittest.main()
