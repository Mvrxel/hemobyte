"""The $262 object that `--test262` defines. The suite itself checks what its functions mean."""
import subprocess
import unittest
from pathlib import Path

HB = Path(__file__).resolve().parents[2] / 'build/hemobyte'


class HostObject(unittest.TestCase):
    def check(self, *args, out, code=0):
        p = subprocess.run([HB, *args], capture_output=True, text=True, timeout=10)
        self.assertEqual((p.returncode, p.stdout, p.stderr), (code, out, ''))

    def test_only_on_request(self):
        self.check('-e', 'print(typeof $262)', out='undefined\n')
        self.check('--steps', '100000', '--test262', '-e', 'print(typeof $262, scriptArgs.length, scriptArgs[0])', 'a', out='object 1 a\n')

    def test_module_source_only_in_test_realms(self):
        self.check('-e', '''
            print('$262' in globalThis, 'AbstractModuleSource' in globalThis);
            import.source('<module source>').catch(e => print(e.name));
        ''', out='false false\nReferenceError\n')
        self.check('--test262', '-e', '''
            const C = $262.AbstractModuleSource, other = $262.createRealm();
            const tag = Object.getOwnPropertyDescriptor(C.prototype, Symbol.toStringTag).get;
            print('AbstractModuleSource' in globalThis, C === other.AbstractModuleSource);
            try { other.AbstractModuleSource() } catch (e) { print(e instanceof other.global.TypeError) }
            const load = () => import.source('<module source>');
            const foreign = other.evalScript("import.source('<module source>')");
            Promise.all([load(), foreign]).then(async ([a, b]) => {
                $262.gc();
                print(a === await load(), a !== b, a instanceof C, b instanceof other.AbstractModuleSource);
                print(tag.call(b), tag.call(Object.create(a)), tag.call(new Proxy(a, {})));
            });
        ''', out='false false\ntrue\ntrue true true true\nModuleSource undefined undefined\n')

    def test_main_thread_blocking_requires_both_options(self):
        script = '''
            const a = new Int32Array(new SharedArrayBuffer(4));
            try { print(Atomics.wait(a, 0, 0, 0), Atomics.wait(a, 0, 1)); }
            catch (e) { print(e.name); }
        '''
        self.check('-e', script, out='TypeError\n')
        self.check('--test262', '-e', script, out='TypeError\n')
        self.check('--test262', '--can-block', '-e', script, out='timed-out not-equal\n')
        p = subprocess.run([HB, '--can-block', '-e', script], capture_output=True, text=True, timeout=10)
        self.assertEqual((p.returncode, p.stdout), (1, ''))

    def test_broadcast_spans_realms_and_distinct_agents(self):
        self.check('--test262', '-e', '''
            const a = $262.agent, b = $262.createRealm().agent;
            const arr = new Int32Array(new SharedArrayBuffer(8));
            print(a !== b, a.getReport(), typeof a.report);
            for (const owner of [a, b]) owner.start(`
                const agent = $262.agent;
                agent.receiveBroadcast((sab, tag) => {
                    const view = new Int32Array(sab);
                    const id = Atomics.add(view, 0, 1);
                    agent.report([typeof agent.start, typeof tag, tag, id].join(':'));
                    agent.leaving();
                });
            `);
            b.broadcast(arr.buffer, 9007199254740993n);
            let reports = [];
            while (reports.length < 2) {
                const r = a.getReport();
                if (r === null) a.sleep(1); else reports.push(r);
            }
            print(arr[0], reports.sort().join(','));
        ''', out='true null undefined\n2 undefined:bigint:9007199254740993:0,undefined:bigint:9007199254740993:1\n')

    def test_async_timeout_then_wake_migrated_parent_wait(self):
        self.check('--test262', '-e', '''
            const a = $262.agent, v = new Int32Array(new SharedArrayBuffer(8));
            const result = Atomics.waitAsync(v, 0, 0).value;
            a.start(`
                $262.agent.receiveBroadcast(async (sab, tag) => {
                    const a = $262.agent, v = new Int32Array(sab);
                    const start = a.monotonicNow();
                    const status = await Atomics.waitAsync(v, 1, 0, 5).value;
                    a.report([status, a.monotonicNow() >= start + 5, tag].join());
                    Atomics.notify(v, 0);
                    a.leaving();
                });
            `);
            a.broadcast(v.buffer, 4294967295);
            $262.gc();
            result.then(s => print(s, a.getReport(), Atomics.notify(v, 1)));
        ''', out='ok timed-out,true,-1 0\n')

    def test_teardown_interrupts_pending_agent_operations(self):
        self.check('--test262', '-e', '''
            const a = $262.agent;
            for (const op of ['for (;;) {}', 'for (;;) {}', 'a.receiveBroadcast(() => {})',
                              'a.sleep(60000)', 'Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0)']) {
                a.start(`const a = $262.agent; a.report('started'); ${op}`);
                while (a.getReport() === null) a.sleep(1);
            }
            print('done');
        ''', out='done\n')

    def test_child_failure_interrupts_blocked_parent(self):
        p = subprocess.run([HB, '--test262', '--can-block', '-e', '''
            const a = $262.agent, v = new Int32Array(new SharedArrayBuffer(4));
            a.start(`$262.agent.receiveBroadcast(() => {
                $262.agent.sleep(5);
                throw Error('agent failed');
            })`);
            a.broadcast(v.buffer);
            Atomics.wait(v, 0, 0);
        '''], capture_output=True, text=True, timeout=10)
        self.assertEqual((p.returncode, p.stdout), (1, ''))
        self.assertTrue(p.stderr.startswith('Error: agent failed'), p.stderr)
        self.assertNotIn('interrupted', p.stderr)

    def test_each_realm_has_its_own(self):
        self.check('--test262', '-e', '''
            const one = $262.createRealm(), two = one.createRealm();
            print(new Set([$262, one, two, globalThis, one.global, two.global]).size, one.global.$262 === one, $262.global === globalThis);
            one.evalScript('let x = 1; var y = 2');
            print(one.evalScript('x + y'), typeof x, typeof y, two.evalScript('typeof x'));
            one.gc();
            print(one.evalScript('x'), two.global.eval('$262.evalScript("this") === globalThis'));
        ''', out='6 true true\n3 undefined undefined undefined\n1 true\n')

    def test_detach_refuses_what_cannot_detach(self):
        self.check('--test262', '-e', '''
            const buffer = new ArrayBuffer(8);
            $262.detachArrayBuffer(buffer); $262.detachArrayBuffer(buffer);
            print(buffer.detached);
            for (const v of [undefined, {}, new SharedArrayBuffer(8), new ArrayBuffer(8).transferToImmutable()])
                try { $262.detachArrayBuffer(v); print('detached') } catch (e) { print(e.name) }
        ''', out='true\n' + 'TypeError\n' * 4)


if __name__ == '__main__':
    unittest.main()
