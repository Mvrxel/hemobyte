"""Exercise the real pipes, not a mock hb.Host."""
import asyncio
import json
import subprocess
import unittest

from invoices import INVOICES, MONTH, WORKER, invoice
from parent import LINE, Reject, effective_limits, encode, run


def start(body, grants=(), data=None):
    return encode(['run', grants, 'export async function run(x) {' + body + '}', data])


class Wire(unittest.TestCase):
    def frames(self, wire, status=0):
        child = subprocess.run([WORKER], input=wire, capture_output=True, timeout=5)
        self.assertEqual((child.returncode, child.stderr), (status, b''), child.stdout[:200])
        self.assertTrue(child.stdout.endswith(b'\n'))
        return [json.loads(line) for line in child.stdout.split(b'\n')[:-1]]

    def test_coalesced_and_late_replies(self):
        wire = start('const a = await get(1); return get(a);', ['get'])
        wire += encode(['resolve', 1, 8]) + encode(['reject', 1, 'late'])
        wire += encode(['resolve', 2, 42]) + encode(['resolve', 2, 100])
        self.assertEqual(self.frames(wire), [['call', 1, 'get', [1]], ['call', 2, 'get', [8]], ['done', 42]])

    def test_reply_clock_precedes_then_and_ignores_duplicates(self):
        limit = 8_640_000_000_000_000
        src = '''export async function run() {
            let seen;
            Object.defineProperty(Array.prototype, 'then', {get() { seen = Date.now() }});
            const a = get(Date.now()), b = get(2);
            await b;
            const during = seen;
            await a;
            return [during, new Date().getTime()];
        }'''
        wire = encode(['run', ['get'], src, None, {}, {'epoch_ms': -limit}])
        wire += encode(['resolve', 2, [], limit]) + encode(['reject', 2, 'late', -1])
        wire += encode(['resolve', 1, 42])  # An old-format reply keeps the last snapshot.
        self.assertEqual(self.frames(wire), [
            ['call', 1, 'get', [-limit]], ['call', 2, 'get', [2]], ['done', [limit, limit]],
        ])

    def test_wall_clock_refresh_does_not_drive_monotonic_waits(self):
        src = '''export async function run() {
            const a = new Int32Array(new SharedArrayBuffer(4));
            const p = Atomics.waitAsync(a, 0, 0, 1).value;
            await get();
            return [Atomics.notify(a, 0), await p];
        }'''
        wire = encode(['run', ['get'], src, None, {}, {'epoch_ms': -1}]) + encode(['resolve', 1, 0, 5000])
        self.assertEqual(self.frames(wire), [['call', 1, 'get', []], ['done', [1, 'ok']]])

    def test_invalid_runtime_stops_before_dispatch_or_resume(self):
        src = 'await get(); export function run(){return get()}'
        frame = ['run', ['get'], src, None, {}]
        for bad in (None, [], {'extra': 1}, {'seed': -1}, {'seed': 2**64}, {'seed': 1.0}, {'seed': True},
                    {'epoch_ms': '1'}, {'epoch_ms': None}, {'epoch_ms': -8_640_000_000_000_001}):
            with self.subTest(runtime=bad):
                [error] = self.frames(encode(frame + [bad]), 1)
                self.assertEqual(error[0], 'error')
        duplicate = encode(frame + [{'seed': 1}]).replace(b'"seed":1', b'"seed":1,"seed":2')
        self.assertEqual(self.frames(duplicate, 1), [['error', 'invalid runtime']])
        for bad in (True, 1.5, 8_640_000_000_000_001, {'seed': 42}):
            wire = encode(frame) + encode(['resolve', 1, None, bad])
            self.assertEqual(self.frames(wire, 1), [['call', 1, 'get', []], ['error', 'invalid epoch_ms']])

    def test_module_graph_survives_tool_reply(self):
        task = {'entry': 'app/main.mjs', 'export': 'quote', 'modules': {
            'app/main.mjs': '''import {price} from '../lib/price.mjs';
                export async function quote(n) {
                    const rate = await discount(n);
                    const late = await import('../lib/price.mjs');
                    return [price(n, rate), late.price === price];
                }''',
            'lib/price.mjs': 'export function price(n, rate) { return n * (100 - rate) }',
        }}
        wire = encode(['run', ['discount'], task, 7]) + encode(['resolve', 1, 15])
        self.assertEqual(self.frames(wire), [['call', 1, 'discount', [7]], ['done', [595, True]]])

    def test_map_has_no_ambient_modules(self):
        for specifier in ('./missing.mjs', 'os', 'std', '../../README.md'):
            with self.subTest(specifier=specifier):
                src = f'import "{specifier}"; export function run() {{ return save(1) }}'
                task = {'entry': 'main.mjs', 'export': 'run', 'modules': {'main.mjs': src}}
                self.assertEqual(self.frames(encode(['run', ['save'], task, None]), 1), [['error', 'guest failed']])

    def test_tool_requirements_are_validated_before_linking(self):
        task = {'entry': 'a', 'export': 'run', 'modules': {'a': 'import "missing"; export function run() {}'}}
        for names in (None, 'save', [1], [''], ['bad name'], ['save', 'save'], ['a' * 49]):
            with self.subTest(names=names):
                wire = encode(['run', ['save'], task | {'required_tools': names}, None])
                self.assertEqual(self.frames(wire, 1), [['error', 'invalid module map']])
        for names in (['save'], ['print'], list('abcdefghi')):
            wire = encode(['run', list('abcdefgh'), task | {'required_tools': names}, None])
            self.assertEqual(self.frames(wire, 1), [['error', 'requirements']])
        for names in ([], ['save']):
            wire = encode(['run', ['save'], task | {'required_tools': names}, None])
            self.assertEqual(self.frames(wire, 1), [['error', 'guest failed']])

    def test_line_and_data_boundaries(self):
        value = '\0' * 8192
        frame = start('return x;', data=value)
        exact = b' ' * (LINE - len(frame)) + frame
        self.assertEqual(self.frames(exact), [['done', value]])
        self.assertEqual(self.frames(b' ' + exact, 1), [['error', 'line too long']])
        self.assertEqual(self.frames(start('return x;', data=value + 'a'), 1), [['error', 'guest failed']])
        self.assertEqual(self.frames(start('return new Array(1024).fill(null);'), 1), [['error', 'invalid result']])

    def test_malformed_input_never_dispatches(self):
        for data in (b'', b'[]', b'\n', b'[][]\n', b'"\xff"\n', b'"\\ud800"\n', b'[' * 30 + b']' * 30 + b'\n',
                     b'["run",[],"export function run(x){return x}",{"x":1,"x":2}]\n',
                     start('return x;', ['a', 'a']), start('return x;', ['bad name']), start('return x;', [0]),
                     start('return x;', list('abcdefghi')), start('return ungranted();')):
            with self.subTest(data=data):
                [error] = self.frames(data, 1)
                self.assertEqual(error[0], 'error')

    def test_malformed_reply_and_cancellation(self):
        start_get = start('return get().then(save);', ['get', 'save'])
        for reply in (b'', b'[]\n', b'["resolve",1,1e900]\n', b'["resolve",1,true',
                      encode(['resolve', 2, 1]), encode(['resolve', True, 1]), encode(['resolve', 1.5, 1]),
                      encode(['reply', 1, 0])):
            with self.subTest(reply=reply):
                call, error = self.frames(start_get + reply, 1)
                self.assertEqual(call, ['call', 1, 'get', []])
                self.assertEqual(error[0], 'error')
        self.assertEqual(self.frames(start_get + encode(['cancel']), 1),
                         [['call', 1, 'get', []], ['error', 'cancelled']])

    def test_guest_text_cannot_choose_the_error_frame(self):
        for body in ("throw InternalError('step limit exceeded')", "throw 'UnsupportedError: built-in fileName'",
                     "throw 'requirements'", "throw 'invalid policy'", "return Promise.reject('call limit')"):
            with self.subTest(body=body):
                self.assertEqual(self.frames(start(body), 1), [['error', 'guest failed']])

    def test_root_and_work_limits(self):
        for body, reason in [('return new Promise(() => {});', 'stalled'), ('while (true) {}', 'step limit'),
                             ('return [get(), get(), get(), get(), get()];', 'guest failed'),
                             ('return get({get x(){return get(42)}});', 'guest failed')]:
            self.assertEqual(self.frames(start(body, ['get']), 1), [['error', reason]])
        wire = start('for(let i=0;i<17;i++) await get(i);', ['get'])
        frames = self.frames(wire + b''.join(encode(['resolve', i, None]) for i in range(1, 17)), 1)
        self.assertEqual(frames, [['call', i + 1, 'get', [i]] for i in range(16)] + [['error', 'call limit']])
        repeated = start('await get(); return get();', ['get']) + encode(['resolve', 1, None]) * 32
        self.assertEqual(self.frames(repeated, 1)[-1], ['error', 'reply limit'])

    def test_policy_applies_at_each_transfer_and_across_turns(self):
        def attempt(body, policy, data=None, *replies):
            src = 'export async function run(x){' + body + '}'
            wire = encode(['run', ['get'], src, data, policy])
            wire += b''.join(encode(['resolve', i, v]) for i, v in enumerate(replies, 1))
            return self.frames(wire, 1)

        call = ['call', 1, 'get', []]
        failed = ['error', 'guest failed']
        self.assertEqual(attempt('return get();', {'data_depth': 0}, [1]), [failed])
        self.assertEqual(attempt('return get(1,2);', {'data_nodes': 1}), [failed])
        self.assertEqual(attempt('await get(); return get();', {'data_bytes': 1}, None, 'π'), [call, failed])
        self.assertEqual(attempt('await get(); return get("π");', {'data_bytes': 1}, None, 1), [call, failed])
        self.assertEqual(attempt('return [1];', {'data_nodes': 1}), [['error', 'invalid result']])
        self.assertEqual(attempt('return get();', {'max_calls': 0}), [['error', 'call limit']])
        self.assertEqual(attempt('await get(); return get();', {'max_calls': 1}, None, 0), [call, ['error', 'call limit']])
        self.assertEqual(attempt('return [get(),get()];', {'pending_calls': 1}), [failed])
        self.assertEqual(attempt('for(let i=0;i<500;i++){} return 1;', {'steps': 100}), [['error', 'step limit']])
        self.assertEqual(attempt('return get();', {'memory_bytes': 1}), [failed])

    def test_exact_integers_use_original_tokens_in_both_incoming_frames(self):
        policy = {'exact_integers': True}
        failed = ['error', 'guest failed']
        read = ['call', 1, 'get', []]
        # 9.0071992547409911e15 rounds down to a safe number. Send the literal bytes.
        unsafe = b'{"nested":[9.0071992547409911e15]}'
        init = 'await save(1); export function run(x){return x}'
        wire = encode(['run', ['save'], init, None, policy]).replace(b'null', unsafe)
        self.assertEqual(self.frames(wire, 1), [failed])
        src = 'export function run(){return get().then(save,save)}'
        wire = encode(['run', ['get', 'save'], src, None, policy])
        for kind in ('resolve', 'reject'):
            reply = encode([kind, 1, None]).replace(b'null', unsafe)
            self.assertEqual(self.frames(wire + reply, 1), [read, failed])
        good = wire + b'["resolve",1,-9.007199254740991E+15]\n["resolve",2,0.125]\n'
        self.assertEqual(self.frames(good), [read, ['call', 2, 'save', [-9007199254740991]], ['done', 0.125]])

    def test_exact_integers_screen_outgoing_calls_and_results(self):
        policy = {'exact_integers': True}
        src = 'export function run(){return save({nested:[2**53]})}'
        self.assertEqual(self.frames(encode(['run', ['save'], src, None, policy]), 1), [['error', 'guest failed']])
        src = 'export function run(){return {nested:[-1e16]}}'
        self.assertEqual(self.frames(encode(['run', [], src, None, policy]), 1), [['error', 'invalid result']])
        for value in (None, 1, 'true'):
            wire = encode(['run', [], src, None, {'exact_integers': value}])
            self.assertEqual(self.frames(wire, 1), [['error', 'invalid policy']])
        task = {'entry': 'm', 'export': 'run', 'modules': {'m': src}, 'requires': {'exact_integers': False}}
        self.assertEqual(self.frames(encode(['run', [], task, None, policy]), 1), [['error', 'invalid module map']])

    def test_unsupported_requirements_precede_linking(self):
        task = {'entry': 'a', 'export': 'run', 'modules': {'a': 'import "missing"; export function run() {}'}}
        limits = dict(max_calls=16, pending_calls=4, steps=100000, memory_bytes=16777216,
                      native_depth=64, stack_slots=8192, data_nodes=1024, data_bytes=8192, data_depth=12)
        for key, n in limits.items():
            with self.subTest(key=key):
                task['requires'] = {key: n + 1}
                self.assertEqual(self.frames(encode(['run', [], task, None]), 1), [['error', 'requirements']])
        task['requires'] = limits
        self.assertEqual(self.frames(encode(['run', [], task, None]), 1), [['error', 'guest failed']])
        for policy in [{'steps': 0}, {'max_calls': 33}, {'pending_calls': -1}, {'heap': 1024}, None]:
            wire = encode(['run', ['get'], 'await get(); export function run(){}', None, policy])
            self.assertEqual(self.frames(wire, 1), [['error', 'invalid policy']])


class Parent(unittest.IsolatedAsyncioTestCase):
    async def test_replay_clock_and_seed_through_resolve_and_reject(self):
        src = '''const init = [Date.now(), Math.random()];
            await get(1);
            export async function run() {
                const entry = [new Date().getTime(), Math.random()];
                try { await get(2) } catch (e) { await Promise.resolve() }
                return [init, entry, [Temporal.Now.instant().epochMilliseconds, Math.random()]];
            }'''
        task = {'entry': 'a', 'export': 'run', 'modules': {'a': src}}

        async def get(n):
            if n == 2:
                raise Reject('denied')

        # Bellard QuickJS xorshift64* draws for UINT64_MAX. No reseed between turns.
        expected = [[-7, 0.9733396707506472], [42, 0.5623248128659903], [5, 0.20478188693453925]]
        for _ in range(2):
            samples = iter([-7, 42, 5])
            result = await run(WORKER, task, None, {'get': get}, policy={'exact_integers': True},
                               clock_ms=lambda: next(samples), seed=2**64 - 1)
            self.assertEqual(result, expected)
            self.assertEqual(list(samples), [])

    async def test_clock_and_seed_are_independent_host_inputs(self):
        src = 'export function run(){return [Date.now(),Math.random()]}'
        data = {'epoch_ms': 99, 'seed': 42}
        default = [0, 0.28083505005035936]
        self.assertEqual(await run(WORKER, src, data, {}), default)
        self.assertEqual(await run(WORKER, src, data, {}, seed=0), default)
        self.assertEqual(await run(WORKER, src, data, {}, clock_ms=lambda: 13), [13, default[1]])
        self.assertEqual(await run(WORKER, src, data, {}, seed=2**64 - 2), [0, 0.9837019883229232])

    async def test_missing_tool_blocks_dependency_writes_but_grants_still_require_authorization(self):
        writes = []

        async def assign(ticket):
            writes.append(ticket)

        async def notify(ticket):
            raise Reject(f'denied {ticket}')

        task = {'entry': 'app', 'export': 'run', 'requires': {'max_calls': 3}, 'modules': {
            'init': 'await assign(17); await assign(29)',
            'app': "import './init'; export function run(){return notify(29).catch(e=>e)}",
        }}
        required = task | {'required_tools': ['assign', 'notify']}
        for grants in ({'assign': assign}, {'assign': assign, 'Notify': notify}):
            with self.assertRaisesRegex(RuntimeError, '^requirements$'):
                await run(WORKER, required, None, grants)
            self.assertEqual(writes, [])
        tools = {'notify': notify, 'extra': notify, 'assign': assign}
        self.assertEqual(await run(WORKER, required, None, tools), 'denied 29')
        self.assertEqual(writes, [17, 29])

        # Omitting the declaration still allows partial effects; the worker never infers grants.
        writes.clear()
        with self.assertRaisesRegex(RuntimeError, '^guest failed$'):
            await run(WORKER, task, None, {'assign': assign})
        self.assertEqual(writes, [17, 29])

    async def test_quoted_ids_survive_without_rounding_or_unintended_writes(self):
        writes = []

        async def lookup(key):
            return key

        async def save(key):
            writes.append(key)
            return key

        src = 'export async function run(id){return save(await lookup(id))}'
        tools = {'lookup': lookup, 'save': save}
        big = 9007199254740993
        strict = {'exact_integers': True, 'max_calls': 2}
        with self.assertRaisesRegex(RuntimeError, '^guest failed$'):
            await run(WORKER, src, big, tools, policy=strict)
        self.assertEqual(writes, [])
        self.assertEqual(await run(WORKER, src, str(big), tools, policy=strict), str(big))
        self.assertEqual(writes, [str(big)])
        self.assertEqual(await run(WORKER, src, big, tools), 9007199254740992)

    async def test_host_can_authorize_a_seventeenth_call_before_any_write(self):
        writes = []

        async def save(i):
            writes.append(i)
            return i

        task = {'entry': 'app', 'export': 'run', 'requires': {'max_calls': 17}, 'modules': {
            'init': 'await save(0)',
            'app': '''import './init'; export async function run() {
                for (let i=1; i<16; i++) await save(i);
                return save(16);
            }''',
        }}
        defaults = await effective_limits(WORKER)
        self.assertEqual((defaults['max_calls'], defaults['pending_calls']), (16, 4))
        with self.assertRaisesRegex(RuntimeError, '^requirements$'):
            await run(WORKER, task, None, {'save': save})
        self.assertEqual(writes, [])
        policy = {'max_calls': 17}
        self.assertEqual(await effective_limits(WORKER, policy=policy), defaults | policy)
        self.assertEqual(await run(WORKER, task, None, {'save': save}, policy=policy), 16)
        self.assertEqual(writes, list(range(17)))
        self.assertEqual((await effective_limits(WORKER, policy={'max_calls': 1}))['pending_calls'], 1)

    async def test_rejected_tool_text_cannot_cancel_a_run(self):
        async def get():
            raise Reject('cancelled')

        with self.assertRaisesRegex(RuntimeError, '^guest failed$'):
            await run(WORKER, 'export function run(){return get()}', None, {'get': get})

    async def test_invoice_data_and_write_grant_live_in_python(self):
        reports = {}
        self.assertEqual(await invoice(MONTH, INVOICES, reports), {'saved': 2, 'net': 6025})
        self.assertEqual(reports[MONTH], [{'team': 'east', 'net': 2000}, {'team': 'west', 'net': 4025}])
        with self.assertRaises(ExceptionGroup) as error:
            await invoice(MONTH, [], reports)
        self.assertIsInstance(error.exception.exceptions[0], PermissionError)
        self.assertEqual(await invoice('2026-12', [INVOICES[-1]], reports), {'saved': 1, 'net': 2000})

    async def test_reverse_completion_then_rejection(self):
        second = asyncio.Event()

        async def get(n):
            if n == 1:
                await second.wait()
                return 'first'
            raise Reject({'reason': 'second'})

        async def release():
            second.set()

        src = '''export function run() {
            return Promise.all([get(1), get(2).catch(async e => { await release(); return e.reason })]);
        }'''
        self.assertEqual(await run(WORKER, src, None, {'get': get, 'release': release}), ['first', 'second'])

    async def test_full_duplex_payloads_larger_than_a_pipe_buffer(self):
        async def echo(value):
            return value

        src = '''export async function run(x) {
            const copies = await Promise.all([echo(x), echo(x), echo(x), echo(x)]);
            return copies.every(copy => copy === x);
        }'''
        self.assertTrue(await run(WORKER, src, '\0' * 8192, {'echo': echo}))

    async def test_guest_cannot_write_protocol_or_change_arguments(self):
        async def echo(arg):
            return arg

        src = '''export async function run(x) {
            print('["done",false]'); console.log('["call",1,"save",[]]');
            const answer = echo(x);
            x.name = 'changed';
            return [await answer, typeof save, Object.getPrototypeOf(x) === null];
        }'''
        data = {'name': '☃\n"\\', '__proto__': {'safe': True}}
        self.assertEqual(await run(WORKER, src, data, {'echo': echo}), [data, 'undefined', True])

    async def test_losing_tool_is_cancelled_on_completion_and_timeout(self):
        cancelled = asyncio.Event()

        async def wait():
            try:
                await asyncio.Event().wait()
            finally:
                cancelled.set()

        async def finish():
            return 42

        src = 'export function run(){ return Promise.race([wait(), finish()]); }'
        self.assertEqual(await run(WORKER, src, None, {'wait': wait, 'finish': finish}), 42)
        self.assertTrue(cancelled.is_set())
        cancelled.clear()
        with self.assertRaises(TimeoutError):
            await run(WORKER, 'export function run(){return wait()}', None, {'wait': wait}, timeout=0.5)
        self.assertTrue(cancelled.is_set())
        self.assertEqual(await run(WORKER, 'export function run(){return typeof wait}', None, {}), 'undefined')
