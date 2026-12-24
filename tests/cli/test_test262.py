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
