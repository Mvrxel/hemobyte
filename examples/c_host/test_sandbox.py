import asyncio
import os
import threading
import unittest

from sandbox import Sandbox, ScriptError, ToolError

LIBRARY = os.environ.get('HEMOBYTE_LIBRARY', 'build/libhemobyte.so')


async def later(value):
    await asyncio.sleep(0.01)
    return value


def refuse(reason):
    raise ToolError(reason)


class SandboxTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.box = Sandbox(LIBRARY, steps=10_000_000)

    async def fails(self, script, tools=(), **options):
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(script, dict(tools), **options)
        e = caught.exception
        return e.code, e.message, e.line, e.column

    async def test_values_tools_and_console(self):
        lines = []
        script = '''const rows = await Promise.all(input.ids.map(id => find(id)));
            console.log('found', rows.length);
            return rows.filter(r => r.total > 1).map(r => ({ id: r.id, half: r.total / 2 }))'''
        tools = {'find': lambda id: later({'id': id, 'total': id * 0.75}), 'price': lambda id: f'π{id}'}
        self.assertEqual(await self.box.run(script, tools, {'ids': [1, 2, 3]}, log=lines.append),
                         [{'id': 2, 'half': 0.75}, {'id': 3, 'half': 1.125}])
        self.assertEqual(lines, ['found 3\n'])
        self.assertEqual(await self.box.run('return price(1)', tools), 'π1')
        self.assertIsNone(await self.box.run('', {}))

    async def test_errors_name_the_place_in_the_script(self):
        helper = 'const load = async id => {\n  const row = await find(id);\n  return row.items.length\n};\nreturn load(1)'
        self.assertEqual(await self.fails(helper, {'find': lambda id: {}}),
                         ('script', "TypeError: cannot read property 'length' of undefined", 3, 19))
        self.assertEqual((await self.fails('const = 1'))[2:], (1, 7))
        self.assertEqual(await self.fails('await new Promise(() => {})'), ('stalled', '', 0, 0))

    async def test_a_tool_error_rejects_and_any_other_exception_ends_the_run(self):
        script = 'try { await refuse("HTTP 404") } catch (e) { return [e instanceof Error, e.message] }'
        self.assertEqual(await self.box.run(script, {'refuse': refuse}), [True, 'HTTP 404'])
        self.assertEqual(await self.fails('\nawait refuse("no")', {'refuse': refuse}), ('script', 'Error: no', 2, 1))
        with self.assertRaises(ZeroDivisionError):
            await self.box.run('try { await bug() } catch {} return 1', {'bug': lambda: 1 / 0})
        with self.assertRaisesRegex(ValueError, 'json_bytes'):
            await self.box.run('return big()', {'big': lambda: 'x' * 70000})

    async def test_time_limit_while_running_and_while_waiting(self):
        self.box = Sandbox(LIBRARY, steps=1_000_000_000_000)
        self.assertEqual((await self.fails('while (true) {}', seconds=0.05))[0], 'timeout')
        started = asyncio.Event()

        async def hang():
            started.set()
            try:
                await asyncio.sleep(60)
            except asyncio.CancelledError:
                started.clear()
                raise
        self.assertEqual((await self.fails('await hang()', {'hang': hang}, seconds=0.05))[0], 'timeout')
        await asyncio.sleep(0)
        self.assertFalse(started.is_set())

    async def test_limits_belong_to_the_host(self):
        many = 'return (await Promise.all(Array.from({length: 40}, (_, i) => echo(i)))).length'
        self.assertIn('too many pending', (await self.fails(many, {'echo': later}))[1])
        box = Sandbox(LIBRARY, max_calls=40, pending_calls=40)
        self.assertEqual(await box.run(many, {'echo': later}), 40)
        with self.assertRaises(ValueError):
            await self.box.run('return 1', {'no name': None, '': None})

    async def test_names_of_a_script_that_does_not_run(self):
        names = self.box.names('const user = await find(input.id); if (user.age > Math.PI) remove(user); undefined', ['remove', 'find', 'other'])
        self.assertEqual(names, {'tools': ['find', 'remove'], 'globals': ['Math']})
        self.assertEqual(self.box.names(''), {'tools': [], 'globals': []})
        with self.assertRaises(ScriptError) as caught:
            self.box.names('a;\nconst = 1')
        e = caught.exception
        self.assertEqual((e.code, e.message, e.line, e.column), ('script', 'SyntaxError: variable name expected', 2, 7))
        with self.assertRaises(ValueError):
            self.box.names('a', ['a', 'a'])

    async def test_code_from_strings_is_an_option(self):
        script = 'try { return [eval("1 + 1"), Function("return 3")()] } catch (e) { return String(e) }'
        self.assertEqual(await self.box.run(script, {}), [2, 3])
        self.assertEqual(await Sandbox(LIBRARY, code_from_strings=False).run(script, {}), 'EvalError: code from strings is not allowed')

    async def test_runs_interleave_and_threads_have_their_own(self):
        script = 'globalThis.n = (globalThis.n ?? 0) + 1; await later(1); return [n, input]'
        out = await asyncio.gather(*(self.box.run(script, {'later': later}, i) for i in range(20)))
        self.assertEqual(out, [[1, i] for i in range(20)])
        results = []
        threads = [threading.Thread(target=lambda i=i: results.append(asyncio.run(self.box.run(script, {'later': later}, i)))) for i in range(4)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()
        self.assertEqual(sorted(results), [[1, i] for i in range(4)])


if __name__ == '__main__':
    unittest.main()
