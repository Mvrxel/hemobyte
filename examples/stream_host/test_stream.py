"""Exercise the real pipes, not a mock hb.Host."""
import asyncio
import json
import subprocess
import unittest

from invoices import INVOICES, MONTH, WORKER, invoice
from parent import LINE, Reject, encode, run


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
                      encode(['reply', 1, 0]), encode(['cancel'])):
            with self.subTest(reply=reply):
                call, error = self.frames(start_get + reply, 1)
                self.assertEqual(call, ['call', 1, 'get', []])
                self.assertEqual(error[0], 'error')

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


class Parent(unittest.IsolatedAsyncioTestCase):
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
