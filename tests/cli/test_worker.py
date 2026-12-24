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

    def test_wait_and_notify_share_a_byte_address(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    const a = new Int32Array(new SharedArrayBuffer(16));
                    const w = new Worker('./child.mjs');
                    try { Atomics.wait(a, 0, 0, 0); } catch (e) { print(e.name); }
                    w.onmessage = ({data}) => {
                        if (data === 'ready') {
                            async function wake() {
                                while (!Atomics.notify(a, 2, 1)) await sleepAsync(1);
                                print('woke', Atomics.notify(a, 2));
                            }
                            wake();
                        } else { print(data); w.onmessage = null; }
                    };
                    w.postMessage(a.buffer);
                ''', '''
                    const p = Worker.parent;
                    p.onmessage = ({data}) => {
                        const b = new BigInt64Array(data, 8);
                        const miss = Atomics.wait(b, 0, -1n);
                        const zero = Atomics.wait(b, 0, 0n, -1);
                        const short = Atomics.wait(b, 0, 0n, 4);
                        p.postMessage('ready');
                        const long = Atomics.wait(b, 0, 0n, 5000);
                        p.postMessage([miss, zero, short, long].join());
                        p.onmessage = null;
                    };
                ''', ['TypeError', 'woke 0', 'not-equal,timed-out,timed-out,ok'], engine=engine)

    def test_wait_async_fifo_across_workers_and_aliases(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    const a = new Int32Array(new SharedArrayBuffer(16));
                    const w = new Worker('./child.mjs');
                    const first = Atomics.waitAsync(a, 2, 0).value;
                    first.then(s => print('local', s));
                    w.onmessage = ({data}) => {
                        if (data === 'ready') {
                            print('counts', Atomics.notify(a, 3), Atomics.notify(a, 2, 0), Atomics.notify(a, 2, 1));
                            Promise.resolve().then(() => print('remote', Atomics.notify(a, 2), Atomics.notify(a, 2)));
                        } else { print(data); w.onmessage = null; }
                    };
                    w.postMessage(a.buffer);
                ''', '''
                    import { gc } from 'std';
                    const p = Worker.parent;
                    p.onmessage = ({data}) => {
                        const b = new BigInt64Array(data, 8);
                        const wait = Atomics.waitAsync(b, 0, 0n);
                        wait.value.then(s => { p.postMessage('child ' + s); p.onmessage = null; });
                        gc();
                        p.postMessage('ready');
                    };
                ''', ['counts 0 0 1', 'local ok', 'remote 1 0', 'child ok'], engine=engine)

    def test_wait_async_is_the_only_parent_event_source(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    const a = new Int32Array(new SharedArrayBuffer(4));
                    const w = new Worker('./child.mjs');
                    const p = Atomics.waitAsync(a, 0, 0).value;
                    w.postMessage(a);
                    print(await p);
                ''', '''
                    Worker.parent.onmessage = ({data}) => {
                        Atomics.notify(data, 0);
                        Worker.parent.onmessage = null;
                    };
                ''', ['ok'], engine=engine)

    def test_notify_only_queues_its_own_local_reactions(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    const a = new Int32Array(new SharedArrayBuffer(8));
                    const w = new Worker('./child.mjs');
                    w.onmessage = ({data}) => {
                        if (data === 'ready') {
                            print(Atomics.notify(a, 0, 1));
                            Atomics.store(a, 1, 1);
                            Atomics.notify(a, 1);
                        } else { print(data); w.onmessage = null; }
                    };
                    w.postMessage(a);
                ''', '''
                    const p = Worker.parent;
                    p.onmessage = ({data: a}) => {
                        const log = [];
                        const remote = Atomics.waitAsync(a, 0, 0).value;
                        const local = Atomics.waitAsync(a, 0, 0).value;
                        remote.then(() => log.push('remote'));
                        local.then(() => log.push('local'));
                        p.postMessage('ready');
                        Atomics.wait(a, 1, 0, 5000);
                        log.push(Atomics.notify(a, 0));
                        Promise.resolve().then(() => log.push('job'));
                        Promise.all([local, remote]).then(() => {
                            p.postMessage(log.join(','));
                            p.onmessage = null;
                        });
                    };
                ''', ['1', '1,local,job,remote'], engine=engine)

    def test_shared_timeout_outlives_worker(self):
        self.check('''
            const a = new Int32Array(new SharedArrayBuffer(4));
            const w = new Worker('./child.mjs');
            w.postMessage(a);
            await sleepAsync(10);
            print(await Atomics.waitAsync(a, 0, 0, 5).value, Atomics.notify(a, 0));
        ''', '', ['timed-out 0'])

    def test_async_timeout_and_reverse_wake(self):
        self.check('''
            const a = new Int32Array(new SharedArrayBuffer(8));
            const w = new Worker('./child.mjs');
            const result = Atomics.waitAsync(a, 0, 0).value;
            const slow = setTimeout(() => print('late'), 60000);
            w.postMessage(a);
            print(await result, Atomics.load(a, 0), Atomics.notify(a, 1));
            clearTimeout(slow);
        ''', '''
            const p = Worker.parent;
            p.onmessage = async ({data}) => {
                const s = await Atomics.waitAsync(data, 1, 0, 4).value;
                Atomics.store(data, 0, s === 'timed-out' ? 42 : -1);
                Atomics.notify(data, 0);
                p.onmessage = null;
            };
        ''', ['ok 42 0'])

    def test_shutdown_interrupts_synchronous_wait(self):
        self.check('''
            const w = new Worker('./child.mjs');
            w.onmessage = ({data}) => { print(data); w.onmessage = null; };
        ''', '''
            const a = new Int32Array(new SharedArrayBuffer(4));
            Worker.parent.postMessage('started');
            Atomics.wait(a, 0, 0);
            print('unexpected wake');
        ''', ['started'])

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
                const isolated = std.fdopen(data, 'r') === null && os.close(data) < 0 &&
                    std.open('parent.txt', 'w') === null && os.remove('parent.txt') === -13;
                const f = std.tmpfile();
                f.puts('child'); f.seek(0, std.SEEK_SET);
                const [r, w] = os.pipe(), input = std.fdopen(r, 'r'), output = std.fdopen(w, 'w');
                output.puts(f.readAsString()); output.close();
                Worker.parent.postMessage(isolated && input.getline());
                input.close();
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

    def test_shared_storage_is_live_in_both_agents(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    import { gc } from 'std';
                    const w = new Worker('./child.mjs');
                    const b = new SharedArrayBuffer(16);
                    const v = new Uint8Array(b, 2, 8);
                    v.set([5, 4, 3, 2, 1]);
                    w.onmessage = ({data}) => {
                        if (data === 'ready') {
                            print(v[1], Object.getOwnPropertyDescriptor(v, '1').value);
                            new DataView(b).setUint16(2, 0x1234);
                            w.postMessage('check');
                            return;
                        }
                        gc();
                        print(data.check, data.buf !== b, data.buf === data.v.buffer,
                              data.v.byteOffset, data.v.length, b.byteLength, v[2]);
                        data.v[2]++;
                        print(v[2], new Uint8Array(b.slice(2, 5)).join(','));
                        w.onmessage = null;
                    };
                    w.postMessage({buf: b, v});
                    gc();
                ''', '''
                    import { gc } from 'std';
                    const p = Worker.parent;
                    p.onmessage = ({data}) => {
                        if (data.buf !== data.v.buffer) throw Error('lost alias');
                        data.v[1] += data.v[0];
                        p.onmessage = () => {
                            gc();
                            data.check = new DataView(data.buf).getUint16(2, true);
                            data.v[2] = 42;
                            p.postMessage(data);
                            p.onmessage = null;
                        };
                        p.postMessage('ready');
                    };
                ''', ['9 9', '13330 true true 2 8 16 42', '43 18,52,43'], engine=engine)

    def test_shared_aliases_and_bulk_operations(self):
        self.check('''
            const w = new Worker('./child.mjs');
            const b = new SharedArrayBuffer(12);
            const bytes = new Uint8Array(b, 2, 8);
            w.onmessage = ({data: alias}) => {
                const v = new Uint8Array(alias, 2, 8);
                bytes.setFromHex('0807060504030201');
                v.set(bytes.subarray(0, 6), 2);
                print(bytes.toHex(), v.toBase64());
                v.copyWithin(0, 4); bytes.reverse().sort();
                print(v.join(','), v.map(x => x + 1).join(','));
                v.setFromBase64('AQIDBA==');
                new Uint16Array(alias, 2, 4).set(bytes.subarray(0, 4));
                print(bytes.toHex());
                b.constructor = { [Symbol.species]: function () { return alias; } };
                try { b.slice(0, 2); } catch (e) { print(e.name); }
                w.onmessage = null;
            };
            w.postMessage(b);
        ''', '''
            Worker.parent.onmessage = ({data}) => Worker.parent.postMessage(data);
        ''', ['0807080706050403 CAcIBwYFBAM=', '3,3,4,4,5,5,6,6 4,4,5,5,6,6,7,7',
              '0100020003000400', 'TypeError'])

    def test_shared_atomic_updates_across_workers(self):
        for engine in (HB, QJS):
            with self.subTest(engine=engine.name):
                self.check('''
                    const b = new SharedArrayBuffer(16);
                    const i = new Int32Array(b, 4, 1);
                    const big = new BigInt64Array(b, 8);
                    Atomics.store(i, 0, -1);
                    let done = 0;
                    for (let n = 0; n < 4; n++) {
                        const w = new Worker('./child.mjs');
                        w.onmessage = () => {
                            w.onmessage = null;
                            if (++done === 4) print(Atomics.load(i, 0), String(big[0]));
                        };
                        w.postMessage(b);
                    }
                ''', '''
                    Worker.parent.onmessage = ({data: b}) => {
                        const i = new Int32Array(b, 4, 1);
                        const big = new BigInt64Array(b, 8);
                        for (let j = 0; j < 1000; j++) {
                            Atomics.add(i, 0, 1);
                            let old;
                            do { old = Atomics.load(big, 0); }
                            while (Atomics.compareExchange(big, 0, old, old - 3n) !== old);
                        }
                        Worker.parent.postMessage('done');
                        Worker.parent.onmessage = null;
                    };
                ''', ['3999 -12000'], engine=engine)

    def test_shared_after_sender_exit(self):
        self.check('''
            import { gc } from 'std';
            const w = new Worker('./child.mjs');
            const v = await new Promise(resolve => {
                w.onmessage = ({data}) => { w.onmessage = null; resolve(data); };
            });
            await sleepAsync(5);
            gc();
            print(v.buffer instanceof SharedArrayBuffer, Atomics.exchange(v, 0, 10), v[0]);
        ''', '''
            const v = new Uint32Array(new SharedArrayBuffer(4));
            v[0] = 4294967295;
            Worker.parent.postMessage(v);
        ''', ['true 4294967295 10'])

    def test_shared_file_and_pipe_ranges(self):
        self.check('''
            const w = new Worker('./child.mjs');
            const b = new SharedArrayBuffer(9000);
            const v = new Uint8Array(b);
            v.fill(99);
            v.set([7, 3, 1, 5], 1);
            w.onmessage = ({data}) => {
                print(data, v.subarray(0, 14).join(','));
                w.onmessage = null;
            };
            w.postMessage(b);
        ''', '''
            import * as os from 'os';
            import * as std from 'std';
            Worker.parent.onmessage = ({data: b}) => {
                const file = std.tmpfile();
                const counts = [file.write(b, 1, 4)];
                file.seek(0, 0);
                counts.push(file.read(b, 5, 7));
                file.close();
                const [r, w] = os.pipe();
                counts.push(os.write(w, b, 6, 3), os.read(r, b, 10, 8989));
                const input = std.fdopen(r, 'r'), output = std.fdopen(w, 'w');
                counts.push(output.write(b, 1, 8999), output.error(), input.read(b, 14, 8192));
                input.close(); output.close();
                Worker.parent.postMessage(counts.join(','));
                Worker.parent.onmessage = null;
            };
        ''', ['4,4,3,3,8192,true,8192 99,7,3,1,5,7,3,1,5,99,3,1,5,99'])

    def test_workers_have_private_files_without_the_parents_write_rights(self):
        self.check('''
            import * as std from 'std';
            const f = std.open('shared', 'w+');
            f.puts('parent');
            const w = new Worker('./child.mjs');
            for (const send of [() => w.postMessage({f}), () => f.close.call(w)]) {
                try { send(); } catch (e) { print(e.name); }
            }
            w.onmessage = ({data}) => {
                std.gc();
                f.puts('!'); f.seek(0, 0);
                print(data, f.readAsString(), f.close());
                w.onmessage = null;
            };
        ''', '''
            import * as std from 'std';
            const err = {}, f = std.open('shared', 'r');
            if (std.open('shared', 'w', err) !== null) throw Error('unexpected write');
            for (let i = 0; i < 300; i++) {
                if (!std.tmpfile()) throw Error('leaked file');
                if (i % 10 === 0) std.gc();
            }
            Worker.parent.postMessage(err.errno + ':' + f.readAsString());
        ''', ['TypeError', 'TypeError', '13:parent parent! 0'], args=('--allow-write',))

    def test_unsupported_shared_payloads(self):
        self.check('''
            const w = new Worker('./child.mjs');
            const b = new SharedArrayBuffer(16);
            try { w.postMessage(new DataView(b)); } catch (e) { print(e.name); }
            w.postMessage(new Uint8Array(new SharedArrayBuffer(4, {maxByteLength: 8})));
        ''', '', ['TypeError'], code=2, error='UnsupportedError: growable SharedArrayBuffer messaging')

    def test_child_inherits_memory_budget(self):
        self.check('''
            const w = new Worker('./child.mjs');
            w.onmessage = ({data}) => { print(data); w.onmessage = null; };
        ''', '''
            try { Worker.parent.postMessage(new ArrayBuffer(8388608).byteLength); }
            catch (e) { Worker.parent.postMessage(e.message); }
        ''', ['out of memory'], args=('--memory-limit', '4M'))

    def test_child_fuel_is_bounded(self):
        self.check('''
            const w = new Worker('./child.mjs');
            w.onmessage = () => print('unexpected');
        ''', 'for (;;) {}', [], args=('--steps', '5000'), code=1,
                   error='InternalError: interrupted')


if __name__ == '__main__':
    unittest.main()
