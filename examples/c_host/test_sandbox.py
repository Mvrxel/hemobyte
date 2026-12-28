import asyncio
import json
import os
import signal
import tempfile
import threading
import time
import unittest

from sandbox import Done, Opaque, Pause, Paused, Plan, Sandbox, ScriptError, StateError, Tool, ToolError

LIBRARY = os.environ.get('HEMOBYTE_LIBRARY', 'build/libhemobyte.so')


async def later(value):
    await asyncio.sleep(0.01)
    return value


def refuse(reason):
    raise ToolError(reason)


def pause(*args):
    raise Pause


class SandboxTests(unittest.IsolatedAsyncioTestCase):
    def setUp(self):
        self.box = Sandbox(library=LIBRARY, steps=10_000_000)

    async def fails(self, script, tools=(), **options):
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(script, tools=dict(tools), **options)
        e = caught.exception
        return e.code, e.message, e.line, e.column

    async def test_a_missing_record_must_not_repeat_a_refund(self):
        for cell in (False, True):
            paid, lines, logs = [], [], []
            box = Sandbox({'refund': paid.append}, library=LIBRARY)
            with self.subTest(cell=cell), box.session() as session:
                run = session.run if cell else box.run
                with self.assertRaises(ScriptError) as caught:
                    await run('await refund(23); throw 1', store=lines.append)
                e, record = caught.exception, ''.join(lines)
                self.assertEqual((e.code, e.checkpoint, paid), ('script', None, [23]))
                fixed = 'print(1); await refund(23); return 42'
                for lost in (e.checkpoint, '', 1):
                    with self.assertRaisesRegex(ValueError, 'repeat writes'):
                        await run(fixed, checkpoint=lost, store=lines.append, log=logs.append)
                    with self.assertRaisesRegex(ValueError, 'repeat writes'):
                        await box.plan(fixed, checkpoint=lost, log=logs.append)
                self.assertEqual((paid, ''.join(lines), logs), ([23], record, []))
                result = await run(fixed, checkpoint=record, store=lines.append)
                self.assertEqual((result.value, paid), (42, [23]))

    async def test_record_from_0_2_0(self):
        # d247bcb, run('await refund(23); throw 1', {'refund': lambda n: 43}, epoch_ms=1, seed=1)
        record = '''{"step":"start","version":2,"seed":"1","now":1}
{"step":"call","id":1,"tool":"refund","args":[23]}
{"step":"answer","id":1,"value":43}
'''
        result = await self.box.run('return await refund(23)', tools={'refund': self.fail}, checkpoint=record)
        self.assertEqual(result.value, 43)

    async def test_parallel_runs_own_their_tools(self):
        entered, ready = asyncio.Event(), asyncio.Event()

        async def wait():
            entered.set()
            await ready.wait()

        defaults = {'wait': wait, 'price': Tool(read=lambda: 3), 'pay': self.fail}
        box = Sandbox(defaults, library=LIBRARY)
        defaults.clear()
        tools = {'wait': wait, 'price': Tool(read=lambda: 2)}
        script = 'if (typeof wait === "undefined") return [typeof pay, typeof price]; await wait(); return [typeof pay, await price()]'
        replaced = asyncio.create_task(box.run(script, tools=tools))
        await entered.wait()
        tools['price'] = Tool(write=self.fail, approve=True)
        tools['pay'] = self.fail
        original = asyncio.create_task(box.run(script))
        empty = await box.run(script, tools={})
        ready.set()
        self.assertEqual((await replaced).value, ['undefined', 2])
        self.assertEqual((await original).value, ['function', 3])
        self.assertEqual(empty.value, ['undefined', 'undefined'])
        self.assertEqual(box.names('pay()')['tools'], ['pay'])
        self.assertEqual(box.names('pay()', tools={})['tools'], [])
        self.assertEqual(box.check('await pay()'), [])
        self.assertEqual(box.check('await pay()', tools={})[0]['kind'], 'name')
        self.assertEqual((await box.plan('return typeof pay', tools={})).value, 'undefined')
        with box.session(tools={}) as session:
            self.assertEqual((await session.run('typeof pay')).value, 'undefined')

    async def test_mistyped_options_do_not_grant_tools(self):
        with self.assertRaisesRegex(TypeError, 'max_clals'):
            Sandbox(library=LIBRARY, max_clals=1)
        with self.assertRaises(TypeError):
            Tool(print)
        for options in ({'run': print}, {'read': True}, {'write': print, 'read': False}, {'read': print, 'read_when': print},
                        {'write': print, 'read_when': True}, {'write': print, 'approve': 1}, {'read': print, 'preview': 0}):
            with self.subTest(options=options), self.assertRaises(TypeError):
                Tool(**options)
        with self.assertRaisesRegex(TypeError, 'pay.*Tool'):
            Sandbox({'pay': {'run': self.fail}}, library=LIBRARY)
        box = Sandbox({'pay': self.fail}, library=LIBRARY)
        for run in (box.run, box.plan):
            for tool in (print, Tool(read=print)):
                with self.assertRaisesRegex(TypeError, 'tools='):
                    await run('await pay()', {'pay': tool})
            with self.assertRaises(TypeError):
                await run('await pay()', tools=None)
        for inspect in (box.check, box.names):
            with self.assertRaises(TypeError):
                inspect('await pay()', tools=None)
        with self.assertRaises(TypeError):
            box.session(tools=None)
        with self.assertRaises(ScriptError) as caught:
            await box.run('await pay()', store=later)
        self.assertIsInstance(caught.exception.__cause__, TypeError)

    async def test_results_keep_the_record_out_of_logs(self):
        box = Sandbox({'pay': Tool(write=self.fail, approve=True)}, library=LIBRARY)
        done = await box.run('return false')
        self.assertEqual((done.status, done.value), ('done', False))
        result = await box.run('return pay("private")')
        self.assertIsInstance(result, Paused)
        self.assertNotIn('private', repr(result))
        self.assertNotIn('checkpoint', repr(result))
        self.assertNotIn('state', repr(result))
        with self.assertRaisesRegex(RuntimeError, 'paused'):
            result.value
        for item in (result, done):
            with self.assertRaisesRegex(TypeError, 'status'):
                bool(item)
        for lost in (None, '', 42):
            with self.assertRaisesRegex(ValueError, 'repeat writes'):
                await box.resume(result.state, checkpoint=lost)
        with self.assertRaises(TypeError):
            await box.resume(result.state, checkpoint=result.checkpoint, tools=None)
        with self.assertRaises(TypeError):
            await box.resume(result.state)
        with self.assertRaises(ScriptError) as caught:
            await box.run('await pay("private"); throw 1', tools={'pay': lambda n: 1})
        self.assertNotIn('private', repr(caught.exception))
        self.assertFalse(hasattr(caught.exception, 'state'))

    async def test_resume_needs_the_same_names_order_and_marks(self):
        called = []
        box = Sandbox({'find': Tool(read=pause), 'pay': called.append}, library=LIBRARY)
        result = await box.run('return await find(7)')
        read, write = Tool(read=called.append), called.append
        for tools in ({'get': read, 'pay': write}, {'pay': write, 'find': read}, {'find': write, 'pay': write}, {}):
            with self.subTest(tools=tools), self.assertRaises(StateError) as caught:
                await box.resume(result.state, checkpoint=result.checkpoint, tools=tools)
            self.assertEqual((caught.exception.reason, called), ('tools', []))

    async def test_pause_in_a_tool_or_before(self):
        async def wait():
            await asyncio.sleep(0)
            raise Pause

        for fn, before in [(pause, None), (wait, None), (self.fail, pause)]:
            with self.subTest(fn=fn):
                result = await self.box.run('return await pay()', tools={'pay': fn}, before=before)
                self.assertEqual((result.status, result.pending), ('paused', []))
                done = await self.box.resume(result.state, checkpoint=result.checkpoint, tools={'pay': lambda: 8})
                self.assertEqual(done.value, 8)
        script = 'return await find()'
        paused = await self.box.plan(script, tools={'find': Tool(read=pause)})
        self.assertEqual((paused.status, paused.state), ('paused', None))
        plan = await self.box.plan(script, tools={'find': Tool(read=lambda: 1)}, checkpoint=paused.checkpoint)
        self.assertIsInstance(plan, Plan)
        self.assertEqual((plan.status, plan.value, plan.writes), ('planned', 1, []))

    async def test_pause_waits_for_other_writes_but_the_script_need_not_wait(self):
        paid = []

        async def pay():
            await asyncio.sleep(0)
            paid.append(1)
            return 7

        tools = {'pay': pay, 'ask': pause}
        result = await self.box.run('return await Promise.all([pay(), ask()])', tools=tools)
        self.assertEqual((result.status, paid, result.pending), ('paused', [1], []))
        tools['ask'] = lambda: 4
        done = await self.box.resume(result.state, checkpoint=result.checkpoint, tools=tools)
        self.assertEqual((done.value, paid), ([7, 4], [1]))
        result = await self.box.run('ask(); return await pay()', tools={'ask': pause, 'pay': pay})
        self.assertEqual((result.value, paid), (7, [1, 1]))

    async def test_a_paused_call_frees_its_place_for_the_next_write(self):
        paid = []

        def pay(n):
            if n == 1:
                raise Pause
            paid.append(n)
            return n

        box = Sandbox({'pay': Tool(write=pay, approve=True)}, pending_calls=1, library=LIBRARY)
        script = 'pay(1); return await pay(2)'
        first = await box.run(script)
        result = await box.run(script, checkpoint=first.checkpoint, approve=[call['id'] for call in first.pending])
        self.assertEqual((result.value, paid), (2, [2]))

    async def test_pause_in_wait_keeps_the_recorded_job(self):
        starts = []
        tools = {'pay': Tool(start=lambda key: starts.append(key) or 7, wait=pause)}
        result = await self.box.run('return pay()', tools=tools)
        self.assertEqual((result.status, result.pending[0]['job']), ('paused', 7))
        again = await self.box.resume(result.state, checkpoint=result.checkpoint, tools=tools, before=pause)
        self.assertEqual((again.status, again.pending), ('paused', result.pending))
        tools['pay'] = Tool(start=self.fail, wait=lambda job: job)
        done = await self.box.resume(again.state, checkpoint=again.checkpoint, tools=tools)
        self.assertEqual((done.value, len(starts)), (7, 1))

    async def test_pause_needs_a_whole_record(self):
        box = Sandbox({'ask': Tool(read=pause)}, checkpoint_bytes=1, library=LIBRARY)
        with box.session() as session:
            for run in (box.run, box.plan, session.run):
                with self.assertRaises(ScriptError) as caught:
                    await run('return await ask()')
                self.assertEqual((caught.exception.code, caught.exception.checkpoint), ('checkpoint_limit', None))
                self.assertIn('checkpoint_bytes', caught.exception.warning)
        lines = []
        result = await box.run('return await ask()', store=lines.append)
        self.assertEqual((result.status, result.pending, result.checkpoint, box.pending(''.join(lines))), ('paused', None, None, []))

    async def test_failure_while_suspending_is_not_a_pause(self):
        async def pay():
            suspend.set()
            return await later(1)

        def fail(arg):
            raise error

        def store(text):
            if '"tool":"next"' in text:  # A line from hb_save_state, after the late answer.
                if where == 'signal':
                    signal.set()
                if where == 'store':
                    raise error

        box = Sandbox({'pay': pay, 'next': self.fail}, library=LIBRARY)
        for where in ('store', 'after', 'log', 'signal'):
            for error in ([OSError()] if where == 'signal' else [OSError(), KeyboardInterrupt(), asyncio.CancelledError()]):
                suspend, signal = asyncio.Event(), asyncio.Event()
                options = {where: fail} if where in ('log', 'after') else {}
                expected = ScriptError if isinstance(error, Exception) else type(error)
                with self.subTest(where=where, error=error), self.assertRaises(expected) as caught:
                    await box.run('await pay(); print(1); return next()', signal=signal, suspend=suspend, store=store, **options)
                if where == 'signal':
                    self.assertEqual(caught.exception.code, 'aborted')
                elif expected is ScriptError:
                    self.assertEqual((caught.exception.code, caught.exception.__cause__), ('host', error))
                else:
                    self.assertIs(caught.exception, error)

    async def test_after_a_keyed_write_must_finish_before_a_pause(self):
        suspend = asyncio.Event()

        async def after(call):
            suspend.set()
            await later(None)
            raise OSError('lost')

        box = Sandbox({'pay': Tool(idempotent=lambda key: 7)}, library=LIBRARY)
        with self.assertRaises(ScriptError) as caught:
            await box.run('return pay()', after=after, suspend=suspend)
        self.assertEqual((caught.exception.code, caught.exception.pending), ('host', []))
        self.assertIsInstance(caught.exception.__cause__, OSError)

    async def test_session_state(self):
        paid = []
        tools = {'pay': Tool(write=lambda n: paid.append(n) or n, approve=True)}
        with self.box.session(tools=tools) as first:
            await first.run('let n = 1; function next() { return ++n }')
            state = first.snapshot()
        with self.assertRaises(StateError):
            self.box.session(tools=tools, state=state[:-1])
        with self.box.session(tools=tools, state=state) as second:
            with self.assertRaisesRegex(RuntimeError, 'snapshot'):
                second.save()
            e = await second.run('const receipt = await pay(next()); receipt')
            self.assertEqual((e.status, (await second.run('n')).value), ('paused', 2))
        with self.box.session(tools=tools, state=e.state) as later:
            for operation in (later.snapshot, later.save, lambda: later.check('1')):
                with self.assertRaisesRegex(RuntimeError, 'waiting'):
                    operation()
            later.drop()
            self.assertEqual((await later.run('next()')).value, 3)
        with self.box.session(tools=tools, state=e.state) as later:
            with self.assertRaises(ScriptError) as refused:
                await later.resume(checkpoint=e.checkpoint, answers={e.pending[0]['id']: {'error': 'denied'}})
            self.assertEqual((refused.exception.code, refused.exception.line, paid), ('script', 1, []))
            self.assertEqual((await later.run('n')).value, 2)
        with self.box.session(tools=tools, state=e.state) as later:
            for lost in (None, '', 42):
                with self.assertRaisesRegex(ValueError, 'repeat writes'):
                    await later.resume(checkpoint=lost)
            self.assertEqual((await later.resume(checkpoint=e.checkpoint, approve=[e.pending[0]['id']])).value, 2)
            self.assertEqual((paid, (await later.run('receipt + next()')).value), ([2], 5))

    async def test_session_ends_while_suspending(self):
        suspend, paid = asyncio.Event(), []

        async def pay(n):
            paid.append(n)
            suspend.set()
            return await later(10 * n)

        with self.box.session(tools={'pay': pay}) as s:
            await s.run('let n = 1')
            result = await s.run('n++; Promise.reject(23); n + await pay(7)', suspend=suspend)
            self.assertEqual((result.value, paid, (await s.run('n')).value), (72, [7], 2))
            self.assertEqual([error.message for error in result.unhandled], ['23'])

    async def test_session_times_out_with_a_late_call(self):
        suspend, paid = asyncio.Event(), []

        async def tick():
            suspend.set()
            await later(None)

        with self.box.session(tools={'slow': asyncio.Future, 'tick': tick, 'pay': paid.append}) as s:
            e = await s.run('slow(); (async () => { await tick(); pay(7) })(); 42', suspend=suspend, seconds=0.1)
            self.assertEqual((e.status, e.state, paid), ('paused', None, []))
            self.assertIn('"tool":"pay"', e.checkpoint)
            self.assertTrue(s.snapshot())

    async def test_session_suspends_a_keyed_write(self):
        suspend, keys, lines = asyncio.Event(), [], []

        async def pay(key):
            keys.append(key)
            if len(keys) == 1:
                suspend.set()
                await asyncio.Future()
            return 42

        tools = {'pay': Tool(idempotent=pay)}
        with self.box.session(tools=tools) as first:
            e = await first.run('Promise.reject(23); await pay()', store=lines.append, suspend=suspend)
        self.assertEqual((e.status, e.checkpoint, e.pending), ('paused', None, None))
        with self.box.session(tools=tools, state=e.state) as later:
            result = await later.resume(checkpoint=''.join(lines), store=lines.append)
            self.assertEqual(result.value, 42)
            self.assertEqual([error.message for error in result.unhandled], ['23'])
            self.assertEqual(keys, [keys[0], keys[0]])
            self.assertEqual(await later.run('await pay()'), Done(42, []))
            self.assertNotEqual(keys[0].split(':')[0], keys[2].split(':')[0])
        with self.box.session(tools=tools, state=e.state) as stale:
            with self.assertRaises(StateError) as refused:
                await stale.resume(checkpoint=''.join(lines))
            self.assertEqual((refused.exception.reason, (await stale.run('1')).value), ('stale', 1))

    async def test_values_tools_and_console(self):
        lines = []
        script = '''const rows = await Promise.all(input.ids.map(id => find(id)));
            console.log('found', rows.length);
            return rows.filter(r => r.total > 1).map(r => ({ id: r.id, half: r.total / 2 }))'''
        tools = {'find': lambda id: later({'id': id, 'total': id * 0.75}), 'price': lambda id: f'π{id}'}
        self.assertEqual((await self.box.run(script, {'ids': [1, 2, 3]}, tools=tools, log=lines.append)).value,
                         [{'id': 2, 'half': 0.75}, {'id': 3, 'half': 1.125}])
        self.assertEqual(lines, ['found 3\n'])
        self.assertEqual((await self.box.run('return price(1)', tools=tools)).value, 'π1')
        self.assertIsNone((await self.box.run('')).value)
        box = Sandbox(library=LIBRARY, json_bytes=256)
        script = 'try { await refuse() } catch (e) { return [e.message.length, e.message.slice(-1)] }'
        self.assertEqual((await box.run(script, tools={'refuse': lambda: refuse('水' * 300)})).value, [85, '水'])

    async def test_errors_name_the_place_in_the_script(self):
        helper = 'const load = async id => {\n  const row = await find(id);\n  return row.items.length\n};\nreturn load(1)'
        self.assertEqual(await self.fails(helper, {'find': lambda id: {}}),
                         ('script', "TypeError: cannot read property 'length' of undefined", 3, 19))
        self.assertEqual((await self.fails('const = 1'))[2:], (1, 7))
        self.assertEqual(await self.fails('await new Promise(() => {})'), ('stalled', '', 0, 0))

    async def test_rejections_that_nobody_handled(self):
        def details(result):
            return [(e.message, e.kind, e.line, e.column) for e in result.unhandled]
        script = "try { eval('let =') } catch (e) { Promise.reject(e) }\nreturn 1"
        result = await self.box.run(script)
        self.assertEqual(result.value, 1)
        self.assertEqual(details(result), [("SyntaxError: 'let' is a reserved identifier", 'SyntaxError', 0, 0)])
        tools = {'refuse': refuse, 'wait': later}
        script = 'refuse("a");\nrefuse("b").catch(() => {});\nreturn await wait(1)'
        result = await self.box.run(script, tools=tools)
        self.assertEqual(result.value, 1)
        self.assertEqual(details(result), [('Error: a', 'ToolError', 1, 7)])
        self.assertEqual(await self.box.run('refuse("late"); return 2', tools=tools), Done(2, []))
        self.assertEqual((await self.fails('Promise.reject(1); throw 2'))[0], 'script')
        with self.box.session(tools={'refuse': refuse}) as session:
            result = await session.run('refuse("c"); 2')
        self.assertEqual(result.value, 2)
        self.assertEqual(details(result), [('Error: c', 'ToolError', 1, 7)])
        for run in (self.box.run, self.box.plan):
            result = await run('for (let i = 0; i < 120; i++) Promise.reject(i)')
            self.assertEqual([e.message for e in result.unhandled], list(map(str, range(100))))

    async def test_unhandled_does_not_start_a_dropped_call(self):
        paid = []

        async def pay():
            paid.append(True)

        tools = {'pay': pay, 'gate': lambda: 42}
        script = 'Promise.reject(1); pay(); return await gate()'
        result = await self.box.run(script, tools=tools)
        self.assertEqual(result.value, 42)
        await asyncio.sleep(0)
        self.assertEqual(([e.message for e in result.unhandled], paid), (['1'], []))

    async def test_unhandled_is_checked_before_a_tool_runs(self):
        calls = []
        for invalid in (False, later, calls.append):
            with self.assertRaises(TypeError):
                await self.box.run('await pay(1)', tools={'pay': calls.append}, unhandled=invalid)
        self.assertEqual(calls, [])

    async def test_unhandled_reads_only_a_bounded_first_frame(self):
        result = await self.box.run('''function f() { Promise.reject(new Error('no')) }
            for (const n of [1000, 2048]) {
                Object.defineProperty(f, 'name', {value: '水'.repeat(n)});
                f();
            }''')
        self.assertEqual([e.line for e in result.unhandled], [1, 0])

    async def test_unhandled_leaves_rope_memory_for_the_next_cell(self):
        with Sandbox(library=LIBRARY, memory_bytes=500000).session(seed=1) as session:
            await session.run('''const ropes = [], p = '水'.repeat(249);
                for (let i = 0; i < 100; i++) ropes.push(p + (p + i));
                for (let i = 0; i < 200; i++) Promise.reject(i < 100 ? ropes[i] : 0); 0''')
            self.assertEqual((await session.run('new ArrayBuffer(300000).byteLength')).value, 300000)

    async def test_resume_reports_an_earlier_rejection_once(self):
        tools = {'pay': Tool(write=lambda: 1, approve=True)}
        pause = await self.box.run('const e = new Error("before");\nPromise.reject(e); return await pay()', tools=tools)
        self.assertEqual(pause.status, 'paused')
        self.assertFalse(hasattr(pause, 'unhandled'))
        result = await self.box.resume(pause.state, tools=tools, checkpoint=pause.checkpoint, approve=[pause.pending[0]['id']])
        self.assertEqual(result.value, 1)
        self.assertEqual([(e.message, e.line) for e in result.unhandled], [('Error: before', 1)])

    async def test_errors_have_a_kind_and_suggestions(self):
        for script, expected in [
            ('const page = await find(1);\nreturn page.itms.map(x => x)', ('TypeError', 2, ['page.items'])),
            ('return fined(1)', ('ReferenceError', 1, ['find'])),
            ('const a = find(1),\n  b = refuse("no");\nawait Promise.all([a, b])', ('ToolError', 2, [])),
            ('throw "no"', ('', 1, [])),
            ('await new Promise(() => {})', ('', 0, [])),
        ]:
            with self.subTest(script), self.assertRaises(ScriptError) as caught:
                await self.box.run(script, tools={'find': lambda id: later({'items': [id]}), 'refuse': refuse})
            e = caught.exception
            self.assertEqual((e.kind, e.line, e.suggestions), expected)

    async def test_a_tool_error_rejects_and_any_other_exception_ends_the_run(self):
        script = 'try { await refuse("HTTP 404") } catch (e) { return [e instanceof Error, e.message] }'
        self.assertEqual((await self.box.run(script, tools={'refuse': refuse})).value, [True, 'HTTP 404'])
        self.assertEqual(await self.fails('\nawait refuse("no")', {'refuse': refuse}), ('script', 'Error: no', 2, 13))

        def broken(line):
            raise ZeroDivisionError
        called = []
        for script, tools, log, cause, unknown in (('try { await bug() } catch {} return 1', {'bug': lambda: 1 / 0}, None, ZeroDivisionError, 1),
                                                   ('return big()', {'big': lambda: 'x' * 70000}, None, ValueError, 1),
                                                   ('console.log(1); await next()', {'next': lambda: called.append(1)}, broken, ZeroDivisionError, 0)):
            with self.assertRaises(ScriptError) as caught:
                await self.box.run(script, tools=tools, log=log)
            e = caught.exception
            self.assertEqual((e.code, type(e.__cause__), len(e.pending), called), ('host', cause, unknown, []))

    async def test_time_limit_while_running_and_while_waiting(self):
        self.box = Sandbox(library=LIBRARY, steps=1_000_000_000_000)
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
        box = Sandbox(library=LIBRARY, max_calls=40, pending_calls=40)
        self.assertEqual((await box.run(many, tools={'echo': later})).value, 40)
        with self.assertRaises(ValueError):
            await self.box.run('return 1', tools={'no name': self.fail, '': self.fail})

    async def test_append_without_a_receipt(self):
        for cell in (False, True):
            for kind in ('run', 'idempotent', 'start'):
                lines, keys = [], []

                def append(key=None):
                    if not key or key not in keys:
                        file.write(b'paid\n')
                        file.flush()
                    keys.append(key)
                    if len(keys) == 1:
                        raise OSError('lost')
                    return 42

                tools = {'pay': {'run': Tool(write=append), 'idempotent': Tool(idempotent=append),
                                 'start': Tool(start=append, wait=lambda job: job)}[kind]}

                async def run(**decisions):
                    box = Sandbox(library=LIBRARY)
                    options = dict(store=lines.append, **decisions)
                    if lines:
                        options['checkpoint'] = ''.join(lines)
                    if cell:
                        with box.session(tools=tools) as session:
                            return await session.run('await pay()', **options)
                    return await box.run('return await pay()', tools=tools, **options)

                with tempfile.TemporaryFile('a+b') as file:
                    with self.assertRaises(ScriptError) as lost:
                        await run()
                    self.assertEqual(lost.exception.code, 'host')
                    if kind == 'run':
                        with self.assertRaises(ScriptError) as refused:
                            await run()
                        e = refused.exception
                        self.assertEqual((e.code, e.kind, e.suggestions), ('unknown_write', '', []))
                        self.assertIn('pay()', e.message)
                        call = self.box.pending(''.join(lines))[0]
                        self.assertEqual(call['reason'], 'unknown')
                        self.assertEqual((await run(answers={call['id']: {'value': 42}})).value, 42)
                        self.assertEqual(keys, [None])
                    else:
                        self.assertEqual((await run()).value, 42)
                        self.assertEqual(keys, [json.loads(lines[0].splitlines()[0])['run'] + ':1'] * 2)
                    file.seek(0)
                    self.assertEqual(file.read(), b'paid\n')

    async def test_only_the_stored_lines_survive_a_crash(self):
        script = 'return [await pay(7), await pay(7)]'
        for kind in ('run', 'idempotent', 'start'):
            for cut in range(1, 20):
                bank, lines = {}, []

                def send(key, n):
                    self.assertEqual(n, 7)
                    return bank.setdefault(key, len(bank) + 1)

                def store(text):
                    for line in text.splitlines(True):
                        if len(lines) == cut:
                            raise OSError('crash')
                        lines.append(line)

                if kind == 'run':
                    pay = Tool(write=lambda n: send(len(bank), n))
                elif kind == 'idempotent':
                    pay = Tool(idempotent=send)
                else:
                    pay = Tool(start=send, wait=lambda job: job)
                tools = {'pay': pay}
                try:
                    await self.box.run(script, tools=tools, store=store)
                except ScriptError as e:
                    self.assertEqual(e.code, 'host')
                    self.assertIsInstance(e.__cause__, OSError)
                if len(lines) < cut:
                    break
                record, decisions = ''.join(lines), {}
                for call in self.box.pending(record):
                    if call['reason'] == 'unknown':
                        self.assertEqual(kind, 'run')
                        decisions['answers'] = {call['id']: {'value': len(bank)}}
                self.assertEqual((await Sandbox(library=LIBRARY).run('const fixed = true; ' + script, tools=tools, checkpoint=record, **decisions)).value, [1, 2])
                self.assertEqual(len(bank), 2)
            else:
                self.fail('did not reach the end of the record')

    async def test_keys_survive_a_retry_but_not_another_cell(self):
        keys = []

        def pay(key, n):
            keys.append(key)
            if len(keys) < 3:
                raise OSError('lost')
            return n
        tools = {'pay': Tool(idempotent=pay)}
        script = 'return await pay(7)'
        plan = await self.box.plan(script, tools=tools)
        self.assertEqual((keys, len(plan.writes)), ([], 1))
        options = {}
        for _ in range(2):
            with self.assertRaises(ScriptError) as caught:
                await self.box.run(script, tools=tools, **options)
            self.assertEqual(caught.exception.code, 'host')
            checkpoint = options['checkpoint'] = caught.exception.checkpoint
        with self.assertRaises(ScriptError) as denied:
            await self.box.run(script, tools=tools, checkpoint=checkpoint, before=lambda call: refuse('no'))
        self.assertEqual((denied.exception.code, denied.exception.pending), ('host', self.box.pending(checkpoint)))
        self.assertEqual((await self.box.run(script, tools=tools, checkpoint=checkpoint)).value, 7)
        self.assertEqual(keys, [keys[0]] * 3)
        with self.box.session(tools=tools, seed=3) as session:
            for _ in range(2):
                self.assertEqual((await session.run('await pay(7)', epoch_ms=123)).value, 7)
        self.assertNotEqual(keys[-2], keys[-1])
        for options in ({'write': pay, 'idempotent': pay}, {'idempotent': pay, 'read': True}, {'start': pay}, {'wait': pay}):
            with self.assertRaises(TypeError):
                Tool(**options)

    async def test_a_job_survives_suspension_and_failed_waits(self):
        started, cancelled, lines = [], [], []
        suspend, signal = asyncio.Event(), asyncio.Event()
        script = 'return await deploy(7)'

        async def start(key, n):
            started.append(key)
            suspend.set()
            return await later({'id': n})

        def tools(wait):
            return {'deploy': Tool(start=start, wait=wait, cancel=cancelled.append)}
        e = await self.box.run(script, tools=tools(self.fail), suspend=suspend, store=lines.append)
        record = ''.join(lines)
        self.assertEqual((e.status, self.box.pending(record)[0]['job']), ('paused', {'id': 7}))
        with self.assertRaises(ScriptError) as denied:
            await self.box.resume(e.state, tools=tools(self.fail), checkpoint=record, before=lambda call: refuse('no'))
        self.assertEqual((denied.exception.code, denied.exception.pending), ('host', self.box.pending(record)))
        with self.assertRaises(ScriptError) as caught:
            await Sandbox(library=LIBRARY).resume(e.state, tools=tools(lambda job: 1 / 0), checkpoint=record)
        self.assertEqual(caught.exception.code, 'host')
        checkpoint = caught.exception.checkpoint
        self.assertEqual((await self.box.run(script, tools=tools(lambda job: job['id']), checkpoint=checkpoint)).value, 7)
        self.assertEqual((await self.fails(script, tools(lambda job: asyncio.Future()), checkpoint=checkpoint, seconds=.02))[0], 'timeout')
        self.assertEqual(cancelled, [])

        async def wait(job):
            signal.set()
            await asyncio.Future()
        self.assertEqual((await self.fails(script, tools(wait), checkpoint=checkpoint, signal=signal))[0], 'aborted')
        self.assertEqual((len(started), cancelled), (1, [{'id': 7}]))

    async def test_a_late_job_is_cancelled_only_on_signal(self):
        for abort in (True, False):
            signal, cancelled, after = asyncio.Event(), [], []

            async def start(key):
                if abort:
                    signal.set()
                try:
                    await asyncio.Future()
                except asyncio.CancelledError:
                    return 7
            tools = {'pay': Tool(start=start, wait=self.fail, cancel=cancelled.append)}
            code, *_ = await self.fails('return pay()', tools, signal=signal, seconds=.05, after=after.append)
            await asyncio.sleep(0)
            self.assertEqual((code, cancelled, after), ('aborted', [7], []) if abort else ('timeout', [], []))

    async def test_a_slow_store_leaves_the_job_open(self):
        lines, waited = [], []

        def store(line):
            lines.append(line)
            if '"job"' in line:
                time.sleep(.06)
        tools = {'pay': Tool(start=lambda key: 7, wait=waited.append)}
        code, *_ = await self.fails('return pay()', tools, seconds=.03, store=store)
        checkpoint = ''.join(lines)
        self.assertEqual((code, waited, self.box.pending(checkpoint)[0]['job']), ('timeout', [], 7))
        plan = await self.box.plan('return pay()', tools=tools, checkpoint=checkpoint)
        self.assertEqual((plan.writes, self.box.pending(plan.checkpoint)), ([], self.box.pending(checkpoint)))
        with self.assertRaises(ScriptError) as full:
            await Sandbox(library=LIBRARY, pending_calls=0).run('return pay()', tools=tools, checkpoint=checkpoint)
        self.assertEqual((full.exception.code, full.exception.pending), ('script', self.box.pending(checkpoint)))

    async def test_cancel_starts_all_jobs_and_waits_only_until_the_deadline(self):
        signal, seen = asyncio.Event(), []

        async def wait(n):
            if n == 2:
                signal.set()
            await asyncio.Future()

        async def cancel(n):
            seen.append(n)
            if n == 2:
                raise OSError('offline')
            await asyncio.Future()
        tools = {'pay': Tool(start=lambda key, n: n, wait=wait, cancel=cancel)}
        run = self.fails('return Promise.all([pay(1),pay(2)])', tools, signal=signal, seconds=.1)
        self.assertEqual(((await asyncio.wait_for(run, 1))[0], seen), ('aborted', [1, 2]))

    async def test_no_random_id_without_a_key(self):
        async def record():
            with self.assertRaises(ScriptError) as caught:
                await self.box.run('await pay(); throw 1', tools={'pay': lambda: 1}, epoch_ms=1, seed=1)
            return caught.exception.checkpoint
        self.assertEqual(await record(), await record())

    async def test_a_corrected_script_goes_on(self):
        paid = []

        def pay(name, amount):
            paid.append((name, amount))
            return len(paid)

        async def ask(name):
            return await later(pay(name, 0))
        tools = {'find': Tool(read=lambda: paid.append('read') or ['Ann', 'Bob']), 'pay': pay,
                 'close': Tool(write=ask, approve=lambda name: name != 'Bob')}
        run = 'const all = []; for (const name of await find()) all.push(await pay(name, 5));'

        async def error(script, **options):
            with self.assertRaises(ScriptError) as caught:
                await self.box.run(script, tools=tools, **options)
            return caught.exception
        first = await error(run + 'null.x')
        self.assertEqual((first.code, first.pending, len(paid)), ('script', [], 3))
        self.assertEqual((await self.box.run(run + 'return [...all, await pay("Eve", 1)]', tools=tools, checkpoint=first.checkpoint)).value, [2, 3, 4])
        other = await error('await pay("Ann", 6)', checkpoint=first.checkpoint)
        self.assertEqual((other.code, other.tried['args'], len(paid)), ('different_write', ['Ann', 6], 4))
        self.assertIn('skip', other.hint)
        skip = [call['id'] for call in other.made]
        self.assertEqual(len(skip), 2)
        self.assertEqual((await self.box.run('return await pay("Ann", 6)', tools=tools, checkpoint=other.checkpoint, skip=skip)).value, 5)

        # No tool got this call.
        with self.assertRaises(ScriptError) as caught:
            await self.box.run('pay("Zoe", 1); null.x', tools={'pay': pay})
        self.assertEqual((caught.exception.pending, len(paid)), ([], 5))

        script = 'return (await Promise.allSettled(["Ann", "Bob", "Eve"].map(name => close(name)))).map(r => r.value ?? r.reason.message)'
        waits = await self.box.run(script, tools=tools)
        self.assertEqual((waits.status, [call['args'] for call in waits.pending], paid[5:]), ('paused', [['Ann'], ['Eve']], [('Bob', 0)]))
        ann, eve = (call['id'] for call in waits.pending)
        self.assertEqual((await self.box.run(script, tools=tools, checkpoint=waits.checkpoint, approve=[ann], answers={eve: {'error': 'no'}})).value, [7, 6, 'no'])

        def lose():
            raise OSError('connection lost')
        tools['lose'] = lose
        lost = await error('await lose()')
        self.assertEqual((lost.code, lost.pending[0]['reason'], self.box.pending(lost.checkpoint)), ('host', 'unknown', lost.pending))
        self.assertEqual((await error('return 1', checkpoint=lost.checkpoint)).code, 'unknown_write')
        with self.assertRaises(ValueError):
            await self.box.run('return 1', tools=tools, checkpoint='{}')

    async def test_checkpoint_keeps_reads_and_writes_apart(self):
        async def run(script, **options):
            try:
                return await self.box.run(script, tools=tools, **options)
            except ScriptError as e:
                return e

        def read(o):
            return next(iter(o)) == 'b'

        def pay(o):
            calls.append(next(iter(o)))
            return len(calls)

        for held in (False, True):
            with self.subTest(held=held):
                calls = []
                tools = {'pay': Tool(write=pay, read_when=read, approve=read if held else False)}
                if held:
                    first = await run('await Promise.all([pay({b:2,a:1}), pay({a:1,b:2})])')
                    last = await run('return await pay({b:2,a:1})', checkpoint=first.checkpoint, approve=[first.pending[0]['id']])
                    self.assertEqual((getattr(last, 'code', last), calls), ('different_write', ['a']))
                else:
                    first = await run('await pay({a:1,b:2}); await pay({b:2,a:1}); throw Error("oops")')
                    last = await run('return [await pay({b:2,a:1}), await pay({a:1,b:2})]', checkpoint=first.checkpoint)
                    self.assertEqual((last.value, calls), ([3, 1], ['a', 'b', 'b']))

        with self.subTest('a value given to an attempt without calls'):
            tools = {'get': Tool(read=lambda: 42, approve=True)}
            first = await run('return await get()')
            other = await run('throw Error("no call")', checkpoint=first.checkpoint, answers={first.pending[0]['id']: {'value': 5}})
            last = await run('return await get()', checkpoint=other.checkpoint)
            self.assertEqual(last.status, 'paused')

        with self.subTest('ids on different branches'):
            tools = {'pay': Tool(read=pay, approve=True)}
            plan = await self.box.plan('return 0', tools=tools, epoch_ms=100)
            first = await run('return await pay(1)', checkpoint=plan.checkpoint)
            tools = {'pay': Tool(write=pay, approve=True)}
            other = await run('return await pay(1)', checkpoint=plan.checkpoint)
            self.assertNotEqual(first.pending[0]['id'], other.pending[0]['id'])

    async def test_a_paused_script_goes_on_in_the_middle(self):
        script = '''const rows = new Map([[1, 'one']]), lucky = Math.random(); let seen = 0;
            for (const id of input.ids) { rows.set(id, await find(id)); seen++; print(id) }
            const paid = [await pay(rows.size, seen), await pay('tip')]; return [rows.get(1), seen, paid, lucky === Math.random()]'''
        finds, pays, lines = [], [], []
        tools = {'find': lambda id: finds.append(id) or later(f'row {id}'), 'pay': Tool(write=lambda *args: pays.append(args) or 'done', approve=True)}
        first = await self.box.run(script, {'ids': [1, 2, 3]}, tools=tools, log=lines.append)
        self.assertEqual((first.status, len(first.pending)), ('paused', 1))
        # Another sandbox, as in another process. The script and its input are in the state.
        box = Sandbox(library=LIBRARY, steps=10_000_000)
        same = await box.resume(first.state, tools=tools, checkpoint=first.checkpoint)
        self.assertEqual((same.status, same.checkpoint, pays), ('paused', first.checkpoint, []))
        second = await box.resume(first.state, tools=tools, checkpoint=first.checkpoint, approve=[first.pending[0]['id']])
        self.assertEqual((second.status, second.pending[0]['args'], pays), ('paused', ['tip'], [(3, 3)]))
        approve = [second.pending[0]['id']]
        self.assertEqual((await box.resume(second.state, tools=tools, checkpoint=second.checkpoint, approve=approve, log=lines.append)).value, ['row 1', 3, ['done', 'done'], False])
        self.assertEqual((finds, pays, lines), ([1, 2, 3], [(3, 3), ('tip',)], ['1\n', '2\n', '3\n']))
        for state, options, reason in [(first.state, {'checkpoint': second.checkpoint}, 'stale'), (first.state[:-1], {}, 'damaged'),
                                       (second.state, {}, 'checkpoint'), (first.state, {'tools': {'find': print}}, 'tools')]:
            with self.subTest(reason), self.assertRaises(StateError) as caught:
                await box.resume(state, **{'tools': tools, 'checkpoint': first.checkpoint, **options})
            self.assertEqual(caught.exception.reason, reason)
        self.assertEqual(len(pays), 2)
        # A limit of zero lets nothing out.
        with self.assertRaisesRegex(ScriptError, 'RangeError: too many pending host calls') as caught:
            await Sandbox(library=LIBRARY, pending_calls=0).resume(second.state, tools=tools, checkpoint=second.checkpoint, approve=approve)
        self.assertEqual(caught.exception.kind, 'RangeError')
        self.assertEqual(len(pays), 2)

    async def test_a_store_that_fails_once_gets_nothing_after_that(self):
        disk, paid = [], []
        script, tools = 'await gate(); return await pay(1)', {'gate': Tool(write=lambda: 1, approve=True), 'pay': lambda n: paid.append(n) or n}

        def store(text):
            if '"tool":"pay"' in text:
                raise OSError('disk full')
            disk.append(text)
        pause = await self.box.run(script, tools=tools, store=disk.append)
        approve = [call['id'] for call in self.box.pending(''.join(disk))]
        with self.assertRaises(ScriptError) as failed:
            await self.box.resume(pause.state, tools=tools, checkpoint=''.join(disk), approve=approve, store=store)
        self.assertEqual((failed.exception.code, str(failed.exception.__cause__), paid), ('host', 'disk full', []))
        self.assertEqual((self.box.pending(''.join(disk)), (await self.box.run(script, tools=tools, checkpoint=''.join(disk))).value, paid), ([], 1, [1]))

    async def test_a_plan_does_not_ask_again_whether_a_write_is_a_read(self):
        paid, marks = [], []

        def read(n):
            marks.append(n)
            return len(marks) > 1

        tools = {'pay': Tool(write=paid.append, read_when=read, preview=lambda n: 'preview')}
        plan = await self.box.plan('return await pay(7)', tools=tools)
        self.assertEqual((paid, marks, plan.value, len(plan.writes)), ([], [7], 'preview', 1))

    async def test_read_and_approve_each_get_their_own_arguments(self):
        marks, hooks = [], []

        def read(x):
            marks.append(x['n'])
            x['n'] += 1
            return True

        def approve(x):
            marks.append(x['n'])
            x['n'] += 1
            return False

        with self.box.session(tools={'echo': Tool(write=lambda x: x['n'], read_when=read, approve=approve)}) as session:
            value = await session.run('await echo({n:1})', before=lambda call: hooks.append(call['read']))
        self.assertEqual((value.value, marks, hooks), (1, [1, 1], [True]))

    async def test_a_plan_and_a_run_that_makes_exactly_its_writes(self):
        sent, read = [], []

        def create(name):
            sent.append(name)
            return {'id': len(sent)}
        tools = {'find': Tool(read=lambda: read.append(1) or ['a', 'b']), 'create': Tool(write=create, preview=lambda name: {'id': 'new ' + name}),
                 'link': lambda id: sent.append(id)}
        script = 'const out = []; for (const name of await find()) out.push((await create(name)).id); return out'
        plan = await self.box.plan(script, tools=tools)
        self.assertEqual(([(w['args'], w['reason']) for w in plan.writes], plan.value, sent), ([(['a'], 'approval'), (['b'], 'approval')], ['new a', 'new b'], []))
        self.assertEqual((await self.box.run(script, tools=tools, checkpoint=plan.checkpoint, approve=[w['id'] for w in plan.writes])).value, [1, 2])
        self.assertEqual((sent, read), (['a', 'b'], [1]))
        script = 'await link((await create("c")).id)'
        plan = await self.box.plan(script, tools=tools)
        pause = await self.box.run(script, tools=tools, checkpoint=plan.checkpoint, approve=[w['id'] for w in plan.writes])
        self.assertEqual((pause.status, pause.pending[0]['args'], sent[2:]), ('paused', [3], ['c']))
        with self.assertRaises(ScriptError) as caught:
            await self.box.plan('(await link(1)).x', tools=tools)
        self.assertEqual((caught.exception.code, len(caught.exception.pending), len(sent)), ('script', 1, 3))

    async def test_hooks_run_around_each_call_of_a_tool(self):
        seen = []

        def pay(cents):
            seen.append(cents)
            return 'paid'

        async def before(call):
            await asyncio.sleep(0)
            seen.append(('before', call['tool'], call['read'], list(call['args'])))
            if call['args'] == [7]:
                raise ToolError('Ann said no')
            if call['args'] == [8]:
                raise OSError('bug')
            call['args'][0] = 1000

        def after(call):
            seen.append(('after', call.get('value')))
            if call['value'] is None:
                raise OSError('late bug')
        script = 'const out = []; for (const n of input) try { out.push(await pay(n)) } catch (e) { out.push(e.message) } return out'
        self.assertEqual((await self.box.run(script, [5, 7], tools={'pay': pay}, before=before, after=after)).value, ['paid', 'Ann said no'])
        self.assertEqual(seen, [('before', 'pay', False, [5]), 5, ('after', 'paid'), ('before', 'pay', False, [7])])
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(script, [8], tools={'pay': pay}, before=before)
        e = caught.exception
        self.assertEqual((e.code, str(e.__cause__), e.pending, seen[4:]), ('host', 'bug', [], [('before', 'pay', False, [8])]))
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(script, [1, 2], tools={'pay': lambda n: None}, after=after)
        e = caught.exception
        self.assertEqual((e.code, str(e.__cause__), e.pending, e.checkpoint.count('"answer"')), ('host', 'late bug', [], 1))
        gate, count, tools = asyncio.Event(), len(seen), {'pay': pay, 'find': Tool(read=lambda: 1)}
        pull = 'pay(1); await find(); '
        for script, code in (('await pay(1)', 'timeout'), ('pay(1); null.x', 'script'), (pull + 'null.x', 'script'), (pull + 'return 1', 'timeout')):
            with self.assertRaises(ScriptError) as caught:
                await self.box.run(script, tools=tools, before=lambda call: None if call['read'] else gate.wait(), seconds=0.05)
            self.assertEqual((caught.exception.code, caught.exception.pending), (code, []))
        gate.set()
        await asyncio.sleep(0.01)
        self.assertEqual(len(seen), count)
        self.assertEqual((await self.box.run(pull + 'return 1', tools=tools, before=lambda call: None if call['read'] else later(1))).value, 1)
        self.assertEqual(seen[count:], [1])

        # Both wake together. The failed hook must not give a tool that never ran an answer.
        gate.clear()
        paid = []

        async def find():
            asyncio.get_running_loop().call_soon(gate.set)
            await gate.wait()
            return 1

        def failed(call):
            if call['tool'] == 'find':
                raise ValueError('after failed')

        tools = {'find': Tool(read=find), 'pay': paid.append}
        with self.assertRaises(ScriptError) as caught:
            await self.box.run('await Promise.all([find(), pay(1)])', tools=tools, before=lambda call: None if call['read'] else gate.wait(), after=failed)
        steps = map(json.loads, caught.exception.checkpoint.splitlines())
        answers = {step['id']: step['value'] for step in steps if step['step'] == 'answer'}
        self.assertEqual((caught.exception.code, paid, answers), ('host', [1], {1: 1, 2: None}))

        async def wait(call):
            try:
                await asyncio.Event().wait()
            except asyncio.CancelledError:
                return

        for kind in ('run', 'cell', 'store'):
            with self.subTest(kind=kind):
                paid, lines = [], []
                tools = {'pay': paid.append}
                options = {'store': lines.append} if kind == 'store' else {}
                with self.box.session(tools=tools) as session:
                    run = session.run if kind == 'cell' else self.box.run
                    if kind != 'cell':
                        options['tools'] = tools
                    with self.assertRaises(ScriptError) as caught:
                        await run('await pay(1)', before=wait, seconds=0.015, **options)
                    self.assertEqual(caught.exception.code, 'timeout')
                    await asyncio.sleep(0)
                    self.assertEqual(paid, [])
                    record = ''.join(lines) or caught.exception.checkpoint
                    await run('await pay(1)', checkpoint=record, **options)
                    self.assertEqual(paid, [1])

    async def test_no_tool_starts_after_the_deadline(self):
        for where in ('store', 'before'):
            with self.subTest(where=where):
                paid, lines = [], []
                tools, script = {'pay': Tool(write=paid.append, approve=True)}, 'await pay(1)'
                first = await self.box.run(script, tools=tools)

                def wait(call):
                    if where == 'store':
                        lines.append(call)
                        if '"sent"' not in call:
                            return
                    time.sleep(0.03)

                old = first.checkpoint
                with self.assertRaises(ScriptError) as stopped:
                    await self.box.run(script, tools=tools, checkpoint=old, approve=[first.pending[0]['id']],
                                       seconds=0.015, **{where: wait})
                self.assertEqual((stopped.exception.code, paid), ('timeout', []))
                record = stopped.exception.checkpoint or old + ''.join(lines)
                await self.box.run(script, tools=tools, checkpoint=record)
                self.assertEqual(paid, [1])

    async def test_an_unawaited_write_times_out_in_before_after_the_result(self):
        paid, lines = [], []
        tools = {'pay': paid.append, 'find': Tool(read=lambda: 1)}
        script = 'pay(1); await find(); return 7'

        async def slow(call):
            if not call['read']:
                await asyncio.sleep(0.008)
                time.sleep(0.06)

        with self.assertRaises(ScriptError) as stopped:
            await self.box.run(script, tools=tools, seconds=0.03, before=slow, store=lines.append)
        record = ''.join(lines)
        self.assertEqual((stopped.exception.code, paid, self.box.pending(record)), ('timeout', [], []))
        # The recorded find answers immediately, so wait for the write itself on retry.
        self.assertEqual((await self.box.run('await pay(1); await find(); return 7', tools=tools, checkpoint=record)).value, 7)
        self.assertEqual(paid, [1])

    async def test_the_store_has_a_call_before_its_tool_and_keeps_a_good_run(self):
        record = []

        def pay(amount):
            self.assertIn(f'"args":[{amount}]', ''.join(record))
            return amount * 2
        script = 'return [await pay(1), await pay(2)]'
        self.assertEqual((await self.box.run(script, tools={'pay': pay}, store=record.append)).value, [2, 4])
        self.assertEqual((await self.box.run(script, tools={'pay': self.fail}, checkpoint=''.join(record))).value, [2, 4])

        def full(text):
            raise OSError('disk full')
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(script, tools={'pay': self.fail}, store=full)
        self.assertEqual((caught.exception.code, str(caught.exception.__cause__)), ('host', 'disk full'))

    async def test_interruptions_in_host_functions_stop_the_run(self):
        for error in (KeyboardInterrupt, asyncio.CancelledError):
            for where in ('approve', 'read_when', 'log', 'store', 'stop', 'tool'):
                with self.subTest(error=error, where=where):
                    interruption, calls = error(), []

                    def stop(*args):
                        raise interruption

                    class Seconds(float):
                        def __radd__(self, now):
                            return Seconds(now + float(self))

                        def __lt__(self, now):
                            stop()

                    ask = stop if where == 'tool' else lambda: calls.append('ask')
                    marks = {where: stop} if where in ('approve', 'read_when') else {}
                    tools = {'ask': Tool(write=ask, **marks), 'pay': calls.append}
                    options = {where: stop} if where in ('log', 'store') else {}
                    if where == 'stop':
                        options['seconds'] = Seconds(5)
                    source = 'console.log(1); await Promise.all([ask(), pay(2)]); 1'
                    with self.assertRaises(error) as caught:
                        await self.box.run(source, tools=tools, **options)
                    self.assertIs(caught.exception, interruption)
                    if where != 'store':
                        with self.box.session(tools=tools) as session:
                            await session.run('let done; const p = new Promise(r => done = r); 1')
                            with self.assertRaises(error) as caught:
                                await session.run('p.then(() => pay(1)); ' + source, **options)
                            self.assertIs(caught.exception, interruption)
                            await session.run('done(); 2')
                    self.assertEqual(calls, [])

    async def test_check_before_a_run_or_a_cell(self):
        paid = []
        tools = {'pay': paid.append}
        source = 'await pay(1);\npy(2); pay(3); const x=1; x++'
        problems = self.box.check(source, tools=tools)
        self.assertEqual([p['kind'] for p in problems], ['name', 'await', 'const'])
        self.assertEqual((problems[0]['line'], problems[0]['column'], problems[0]['suggestions']), (2, 1, ['pay']))
        with self.assertRaises(ScriptError) as caught:
            await self.box.run(source, tools=tools, check=True)
        self.assertEqual((caught.exception.code, caught.exception.problems, paid), ('check', problems, []))
        with self.box.session(tools=tools) as session:
            await session.run('const a = 1')
            self.assertEqual(session.check('await pay(a)'), [])
            self.assertEqual((await session.run('await pay(a); a++; a', check=True)).value, 2)
            self.assertEqual(paid, [1])

    async def test_check_counts_against_the_deadline(self):
        box = Sandbox(library=LIBRARY, source_bytes=250000)
        paid = []
        tools = {'pay': paid.append}
        source = ' ' * 180000 + 'typeof nope;return await pay(1);' + 'nope;' * 100
        with box.session(tools=tools) as session:
            for run, options in [(box.run, {'tools': tools}), (session.run, {})]:
                with self.assertRaises(ScriptError) as caught:
                    await run(source, **options, seconds=.0001, check=True)
                self.assertEqual((caught.exception.code, caught.exception.checkpoint, paid), ('timeout', None, []))

    async def test_check_charges_only_the_problem_lists_it_needs(self):
        box = Sandbox(library=LIBRARY, memory_bytes=200000)
        self.assertEqual(box.check('1;' * 550 + '7'), [])

    async def test_check_has_room_for_the_next_cell(self):
        with Sandbox(library=LIBRARY, memory_bytes=300000).session() as session:
            await session.run('let keep=new Uint8Array(180000);1')
            self.assertEqual((await session.run('1;' * 100 + '7', check=True)).value, 7)

    async def test_check_reports_setup_errors_as_the_run_does(self):
        for name in ('NaN', 'Infinity', 'undefined'):
            tools = {name: lambda: 1}
            expected = await self.fails('return 1', tools)
            self.assertEqual(expected[0], 'script')
            self.assertEqual(await self.fails('return 1', tools, check=True), expected)

    async def test_names_of_a_script_that_does_not_run(self):
        names = self.box.names('const user = await find(input.id); if (user.age > Math.PI) remove(user); undefined', tools=['remove', 'find', 'other'])
        self.assertEqual(names, {'tools': ['find', 'remove'], 'globals': ['Math']})
        self.assertEqual(self.box.names(''), {'tools': [], 'globals': []})
        with self.assertRaises(ScriptError) as caught:
            self.box.names('a;\nconst = 1')
        e = caught.exception
        self.assertEqual((e.code, e.message, e.line, e.column), ('script', 'SyntaxError: variable name expected', 2, 7))
        with self.assertRaises(ValueError):
            self.box.names('a', tools=['a', 'a'])

    async def test_code_from_strings_is_an_option(self):
        script = 'try { return [eval("1 + 1"), Function("return 3")()] } catch (e) { return String(e) }'
        self.assertEqual((await self.box.run(script)).value, [2, 3])
        self.assertEqual((await Sandbox(library=LIBRARY, code_from_strings=False).run(script)).value, 'EvalError: code from strings is not allowed')

    async def test_web_globals_are_an_option(self):
        script = "return typeof btoa === 'function' ? btoa('a') : 'none'"
        self.assertEqual((await Sandbox(library=LIBRARY).run(script)).value, 'none')
        self.assertEqual((await Sandbox(library=LIBRARY, web_globals=True).run(script)).value, 'YQ==')

    async def test_typescript_is_an_option(self):
        script = 'type Row = { id: number };\nconst rows: Row[] = input as Row[];\nreturn rows.map((r): number => r.id!)'
        box = Sandbox(library=LIBRARY, typescript=True)
        self.assertEqual((await box.run(script, [{'id': 1}, {'id': 2}])).value, [1, 2])
        self.assertEqual(box.names('ask<Row>(input as Row)', tools=['ask']), {'tools': ['ask'], 'globals': []})
        for of, source, message, line, column in (
                (box, 'let a: any;\n enum B {}', "SyntaxError: TypeScript enum is not supported, use an object: const Color = { Red: 'red' }", 2, 2),
                (box, 'let a: any =\n  null as any; a.b', "TypeError: cannot read property 'b' of null", 2, 17),
                (self.box, script, "SyntaxError: expecting ';'", 1, 6)):
            with self.assertRaises(ScriptError) as caught:
                await of.run(source)
            e = caught.exception
            self.assertEqual((e.message, e.line, e.column), (message, line, column))

    async def test_runs_interleave_and_threads_have_their_own(self):
        script = 'globalThis.n = (globalThis.n ?? 0) + 1; await later(1); return [n, input]'
        out = await asyncio.gather(*(self.box.run(script, i, tools={'later': later}) for i in range(20)))
        self.assertEqual([r.value for r in out], [[1, i] for i in range(20)])
        results = []
        threads = [threading.Thread(target=lambda i=i: results.append(asyncio.run(self.box.run(script, i, tools={'later': later})).value)) for i in range(4)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()
        self.assertEqual(sorted(results), [[1, i] for i in range(4)])

    async def test_only_good_cells_leave_work_waiting(self):
        gate = 'let done; const p = new Promise(r => done = r); 1'
        then = 'p.then(() => pay(1)); '
        fail = "throw Error('x')"
        for repeats in (0, 3):
            for source, code, after, want in [
                (then + fail, 'script', '', []),
                ('(async () => { await p; pay(1) })(); ' + fail, 'script', '', []),
                ('Promise.all([p]).then(() => pay(1)); ' + fail, 'script', '', []),
                ('const q = new Promise(r => r(p)); await 0; ' + fail, 'script', 'q.then(() => pay(1)); 1', []),
                (then + 'needsApproval(); 1', 'paused', '', []),
                (then + 'bug(); 1', 'host', '', []),
                (then + 'Promise.reject(1); 1', '', '', [1]),
                (then + 'print(1); 1', 'host', '', []),
                (then + '1', '', '', [1]),
                (then + 'hang(); 1', '', '', [1]),
                (then + '1', '', 'refused', [1]),
            ]:
                with self.subTest(source=source, after=after, repeats=repeats):
                    paid = []
                    tools = {'pay': paid.append, 'needsApproval': Tool(write=lambda: 1, approve=True),
                             'bug': lambda: 1 / 0, 'hang': lambda: asyncio.sleep(60)}
                    session = self.box.session(tools=tools)
                    await session.run(gate)
                    if code == 'paused':
                        self.assertIsInstance(await session.run(source), Paused)
                    elif code:
                        with self.assertRaises(ScriptError) as caught:
                            await session.run(source, log=lambda line: 1 / 0)
                        self.assertEqual(caught.exception.code, code)
                    else:
                        self.assertEqual((await session.run(source, seconds=0.05)).value, 1)
                    if after == 'refused':
                        with self.assertRaises(ValueError):
                            await session.run('1', checkpoint='{}')
                        with self.assertRaises(ValueError):
                            await session.run(' ' * 40000)
                    elif after:
                        await session.run(after)
                    for _ in range(repeats):
                        text = session.save()
                        session.close()
                        session = self.box.session(tools=tools, saved=text)
                    with session:
                        self.assertEqual((await session.run('done(); 2')).value, 2)
                        self.assertEqual(paid, want)
                        if want:
                            self.assertIn('pay', session.save().splitlines()[-1])

    async def test_cells_keep_only_the_other_reactions_and_requests(self):
        for before, bad, after, want in [
            ('p.then(() => pay(0)); 1', 'p.then(() => pay(1))', 'p.then(() => pay(2));', [0, 2]),
            ('const g = (async function* () { await p; yield 7; pay(1) })(); const first = g.next(); 1',
             'g.next()', '', []),
            ('1', 'p.catch(() => pay(1))', 'reject(3);', ['3']),
        ]:
            with self.subTest(bad=bad):
                seen = []
                with self.box.session(tools={'pay': seen.append}) as session:
                    await session.run('let done, reject; const p = new Promise((r, j) => { done = r; reject = j }); ' + before)
                    with self.assertRaises(ScriptError):
                        await session.run(bad + "; throw Error('x')")
                    result = await session.run(after + 'done(); 2')
                    seen.extend(e.message for e in result.unhandled)
                    if bad == 'g.next()':
                        self.assertEqual((await session.run('(await first).value')).value, 7)
                    self.assertEqual(seen, want)
        with self.box.session() as session:
            await session.run('let n = 0, a, b; const p = new Promise(r => a = r), q = new Promise(r => b = r); p.then(() => q.then(() => n++)); 1')
            with self.assertRaises(ScriptError):
                await session.run("a(); await 0; throw Error('x')")
            self.assertEqual((await session.run('b(); await 0; n')).value, 0)

    async def test_cancelled_cell_loses_work_even_if_it_has_a_value(self):
        started, paid = asyncio.Event(), []

        async def ask():
            started.set()
            await asyncio.sleep(60)
        with self.box.session(tools={'ask': ask, 'pay': paid.append}) as session:
            await session.run('let done; const p = new Promise(r => done = r); 1')
            task = asyncio.create_task(session.run('p.then(() => pay(1)); ask(); 1'))
            await started.wait()
            task.cancel()
            with self.assertRaises(asyncio.CancelledError):
                await task
            self.assertEqual((await session.run('done(); 2')).value, 2)
            self.assertEqual(paid, [])

    async def test_cell_declined_when_cleanup_fails(self):
        class Hang(asyncio.Future):
            def cancel(self):
                raise RuntimeError('cannot cancel')

        paid = []
        with self.box.session(tools={'hang': Hang, 'pay': paid.append}) as session:
            await session.run('let done; const p = new Promise(r => done = r); 1')
            with self.assertRaisesRegex(RuntimeError, 'cannot cancel'):
                await session.run('p.then(() => pay(1)); hang(); 1', seconds=0.015)
            await session.run('p.then(() => pay(1)); 1')
            await session.run('done(); 2')
            self.assertEqual(paid, [1])

    @unittest.skipUnless(hasattr(signal, 'setitimer'), 'needs SIGALRM')
    async def test_cell_declined_when_interrupted_during_launch(self):
        box = Sandbox(library=LIBRARY, data_nodes=30000, data_bytes=200000, json_bytes=200000)
        paid = []

        def interrupt(signum, frame):
            raise KeyboardInterrupt

        with box.session(tools={'pay': paid.append}) as session:
            await session.run('let done; const p = new Promise(r => done = r); p.then(() => pay(0)); 1')
            previous = signal.signal(signal.SIGALRM, interrupt)
            try:
                with self.assertRaises(KeyboardInterrupt):
                    await session.run('const a = new Array(20000).fill(1); p.then(() => pay(1)); console.log(1); a',
                                      log=lambda line: signal.setitimer(signal.ITIMER_REAL, 0.00005))
            finally:
                signal.setitimer(signal.ITIMER_REAL, 0)
                signal.signal(signal.SIGALRM, previous)
            await session.run('p.then(() => pay(1)); 1')
            await session.run('done(); 2')
            self.assertEqual(paid, [0, 1])

    async def test_cells_of_a_session_share_their_names(self):
        lines = []
        with self.box.session(tools={'find': lambda id: later({'id': id}), 'refuse': refuse, 'bug': lambda: 1 / 0, 'hang': lambda: asyncio.sleep(60)}) as session:
            self.assertIsNone((await session.run('const row = await find(7); let n = 1; const next = () => ++n', log=lines.append)).value)
            self.assertEqual((await session.run('console.log(row.id); next(); ({ row, n })', log=lines.append)).value, {'row': {'id': 7}, 'n': 2})
            self.assertEqual(lines, ['7\n'])
            self.assertEqual((await session.run('const n = 10; row = 0; return next.name')).value, 'next')
            self.assertEqual((await session.run('[row, next(), n]')).value, [0, 11, 11])
            self.assertEqual((await session.run('next')).value, Opaque('function', '[Function next]'))
            self.assertEqual((await session.run('({ n: 1n })')).value, Opaque('object', '{ n: 1n }'))
            for source, error in [('let bad = null.x', ('script', 1, 15)), ('\nawait refuse("no")', ('script', 2, 13)), ('for (;;);', ('steps', 1, 9)),
                                  ('await hang()', ('timeout', 0, 0)), ('n = 5; await new Promise(() => {})', ('stalled', 0, 0)),
                                  ('try { await bug() } catch {} n = 6', ('host', 0, 0))]:
                with self.assertRaises(ScriptError) as caught:
                    await session.run(source, seconds=0.05 if 'hang' in source else 5)
                e = caught.exception
                self.assertEqual((e.code, e.line, e.column), error, source)
            self.assertIsInstance(e.__cause__, ZeroDivisionError)
            self.assertEqual((await session.run('let bad = n; bad')).value, 5)
            self.assertEqual((await session.run('hang(); "value"', seconds=0.05)).value, 'value')
            slow = asyncio.ensure_future(session.run('(await find(1)).id'))
            await asyncio.sleep(0)
            for call in (session.close, session.save):
                with self.assertRaisesRegex(RuntimeError, 'still running'):
                    call()
            with self.assertRaisesRegex(RuntimeError, 'another cell'):
                await session.run('1')
            self.assertEqual((await slow).value, 1)
            with self.assertRaises(ValueError):
                await session.run(' ' * 40000)
        with self.assertRaisesRegex(RuntimeError, 'closed'):
            await session.run('1')
        with self.assertRaises(ValueError):
            self.box.session(tools={'': self.fail})

    async def test_the_host_sees_the_calls_and_mistakes_of_a_cell(self):
        seen = []

        def before(call):
            if call['args'][0] > 5:
                raise ToolError('too much')
            seen.append('before')
        with self.box.session(tools={'pay': lambda n: seen.append(n) or n}) as session:
            source = 'let why; try { await pay(9) } catch (e) { why = e.message } [await pay(1), why]'
            self.assertEqual((await session.run(source, before=before, after=lambda call: seen.append(call.get('value')))).value, [1, 'too much'])
            self.assertEqual(seen, ['before', 1, 1])
            # Nobody has agreed when the time is over, so the tool never runs.
            waits = {'before': lambda call: asyncio.sleep(60), 'seconds': 0.02}
            self.assertEqual((await session.run('pay(2); "value"', **waits)).value, 'value')
            with self.assertRaises(ScriptError) as caught:
                await session.run('const customer = await pay(3); customer', **waits)
            self.assertEqual((caught.exception.code, caught.exception.pending, seen), ('timeout', [], ['before', 1, 1]))
            self.assertEqual((await session.run('const customer = await pay(3); customer', checkpoint=caught.exception.checkpoint)).value, 3)
            self.assertEqual(seen, ['before', 1, 1, 3])
            with self.assertRaises(ScriptError) as caught:
                await session.run('custmer + 1')
            self.assertEqual((caught.exception.kind, caught.exception.suggestions), ('ReferenceError', ['customer']))

    async def test_a_corrected_cell_repeats_no_call(self):
        paid = []

        def pay(name):
            paid.append(name)
            return len(paid)
        with self.box.session(tools={'pay': pay, 'close': Tool(write=pay, approve=True)}) as session:
            with self.assertRaises(ScriptError) as caught:
                await session.run('const first = await pay("Ann"); const second = await pay("Bob"); second.x.y')
            source = 'const first = await pay("Ann"); const second = await pay("Bob"); [first, second, await pay("Joe")]'
            self.assertEqual((await session.run(source, checkpoint=caught.exception.checkpoint)).value, [1, 2, 3])
            waits = await session.run('const third = await close("Eve"); third')
            self.assertEqual((waits.status, waits.pending[0]['args']), ('paused', ['Eve']))
            self.assertEqual((await session.run('const third = await close("Eve"); third', checkpoint=waits.checkpoint, approve=[waits.pending[0]['id']])).value, 4)
            self.assertEqual(((await session.run('[first, second, third]')).value, paid), ([1, 2, 4], ['Ann', 'Bob', 'Joe', 'Eve']))

    async def test_the_hooks_of_the_host_see_the_calls_of_a_cell(self):
        seen = []

        def before(call):
            if call['args'][0] > 5:
                raise ToolError('too much')
            seen.append('before')
        with self.box.session(tools={'pay': lambda n: seen.append(n) or n}) as session:
            source = 'let why; try { await pay(9) } catch (e) { why = e.message } [await pay(1), why]'
            self.assertEqual((await session.run(source, before=before, after=lambda call: seen.append(call.get('value')))).value, [1, 'too much'])
            self.assertEqual(seen, ['before', 1, 1])
            # Nobody has agreed when the time is over, so the tool never runs.
            waits = {'before': lambda call: asyncio.sleep(60), 'seconds': 0.02}
            self.assertEqual((await session.run('pay(2); "value"', **waits)).value, 'value')
            with self.assertRaises(ScriptError) as caught:
                await session.run('const b = await pay(3); b', **waits)
            self.assertEqual((caught.exception.code, caught.exception.pending, seen), ('timeout', [], ['before', 1, 1]))
            self.assertEqual((await session.run('const b = await pay(3); b', checkpoint=caught.exception.checkpoint)).value, 3)
            self.assertEqual(seen, ['before', 1, 1, 3])

    async def test_a_saved_session_goes_on_in_another_one(self):
        paid = []

        def pay(name):
            paid.append(name)
            return len(paid)
        tools = {'pay': pay, 'close': Tool(write=pay, approve=True)}
        session = self.box.session(tools=tools)

        async def error(source, **options):
            with self.assertRaises(ScriptError) as caught:
                await session.run(source, **options)
            return caught.exception
        await session.run('const first = await pay("Ann"); let n = 1; const next = () => ++n')
        wrong = await error('const second = await pay("Bob"); second.x.y')
        self.assertEqual((await session.run('const second = await pay("Bob"); second + next()', checkpoint=wrong.checkpoint)).value, 4)
        waits = await session.run('const third = await close("Eve"); third')
        self.assertEqual((waits.status, waits.pending[0]['args']), ('paused', ['Eve']))
        self.assertEqual((await session.run('const third = await close("Eve"); third', checkpoint=waits.checkpoint, approve=[waits.pending[0]['id']])).value, 3)
        self.assertEqual((await error('for (;;) n++', seconds=0.001)).code, 'timeout')

        text = session.save()
        other = Sandbox(library=LIBRARY, steps=2_000_000).session(tools=tools, saved=text)
        self.assertEqual((paid, other.save()), (['Ann', 'Bob', 'Eve'], text))
        for look in ('[first, second, third, n]', '[next(), Math.random()]', 'await pay("Joe") > 3'):
            self.assertEqual(await session.run(look), await other.run(look), look)
        with self.assertRaisesRegex(ValueError, 'cell 1 does not do the same again'):
            self.box.session(tools={'other': pay}, saved=text)
        with self.assertRaisesRegex(ValueError, 'not a saved session'):
            self.box.session(tools=tools, saved='text')
        with Sandbox(library=LIBRARY, checkpoint_bytes=100).session() as small:
            await small.run('1')
            await small.run('1')
            with self.assertRaisesRegex(RuntimeError, 'checkpoint_bytes'):
                small.save()


if __name__ == '__main__':
    unittest.main()
