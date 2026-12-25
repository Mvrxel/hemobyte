"""Run an agent's script inside this process, through the C library. Python 3.11+, standard library only."""
import asyncio
import ctypes
import inspect
import json
import threading
import time
from ctypes import CFUNCTYPE, POINTER, Structure, byref, c_bool, c_char_p, c_int32, c_int64, c_size_t, c_uint32, c_uint64, c_void_p

CALL, DONE, FAILED, WAITING = 1, 2, 3, 4
WRITE = CFUNCTYPE(None, c_void_p, c_uint32, c_void_p, c_size_t)
STOP = CFUNCTYPE(c_bool, c_void_p)


class Limits(Structure):
    _fields_ = [(name, c_uint64) for name in (
        'max_calls', 'pending_calls', 'steps', 'memory_bytes', 'stack_slots', 'native_depth', 'data_nodes', 'data_bytes', 'data_depth')]


class Options(Structure):
    _fields_ = [('limits', Limits), ('exact_integers', c_bool)]


class Profile(Structure):
    _fields_ = [('options', Options), ('source_bytes', c_uint64), ('manifest_bytes', c_uint64), ('json_bytes', c_uint64),
                ('code_from_strings', c_bool)]


class Context(Structure):
    _fields_ = [('epoch_ms', c_int64), ('seed', c_uint64), ('attempt', c_uint64),
                ('answer', c_void_p), ('write', WRITE), ('stop', STOP), ('host', c_void_p)]


class Event(Structure):
    _fields_ = [('kind', c_uint32), ('call', c_uint32), ('name_len', c_uint64), ('data_len', c_uint64), ('line', c_uint32), ('column', c_uint32)]


class ToolError(Exception):
    """Raise it in a tool to reject the script's call with an Error. Any other exception ends the run and reaches the caller."""


class ScriptError(Exception):
    """`code` is script, steps, memory, call_limit, stalled or timeout. `line` counts from 1 in the script, or is 0."""

    def __init__(self, code, message, line, column):
        super().__init__(f'{message or code} (line {line}, column {column})' if line else message or code)
        self.code, self.message, self.line, self.column = code, message, line, column


encoder = json.JSONEncoder(ensure_ascii=False, allow_nan=False, separators=(',', ':'))


def encode(value):
    return encoder.encode(value).encode()


def as_module(script):
    return b'export default async input => (await (async input => {\n' + script.encode() + b'\n})(input)) ?? null'


class Sandbox:
    """Each run gets a VM of its own. Runs on several threads execute in parallel."""

    def __init__(self, library, **limits):
        """`limits` are fields of the C profile, such as steps=10_000_000 or code_from_strings=False."""
        c = self._c = ctypes.CDLL(library)
        c.hb_default_profile.restype = c.hb_native_profile.restype = Profile
        c.hb_start_profile_with_context.restype = c_uint64
        c.hb_start_profile_with_context.argtypes = [c_char_p, c_size_t] * 3 + [POINTER(Profile), POINTER(Context)]
        c.hb_names.restype, c.hb_names.argtypes = c_uint64, [c_char_p, c_size_t] * 2 + [POINTER(Profile)]
        c.hb_next.restype, c.hb_next.argtypes = Event, [c_uint64, c_char_p, c_size_t, c_char_p, c_size_t]
        c.hb_reply.restype, c.hb_reply.argtypes = c_bool, [c_uint64, c_uint32, c_bool, c_char_p, c_size_t]
        c.hb_fail.restype, c.hb_fail.argtypes = c_bool, [c_uint64, c_uint32, c_char_p, c_size_t]
        c.hb_release.restype, c.hb_release.argtypes = c_bool, [c_uint64]
        c.blood_last_trap_code.restype = c_int32
        self._local = threading.local()
        self._enter()
        self._profile = c.hb_default_profile()
        for name, value in limits.items():
            owner = next(o for o in (self._profile, self._profile.options, self._profile.options.limits) if hasattr(o, name))
            setattr(owner, name, value)

    def _enter(self):
        if not hasattr(self._local, 'data'):
            if self._c.blood_thread_enter():
                raise RuntimeError('the library cannot run on this thread')
            self._local.name, self._local.data = ctypes.create_string_buffer(64), ctypes.create_string_buffer(65536)

    def _next(self, run):
        """The next event with its name and its decoded JSON."""
        here = self._local
        while True:
            event = self._c.hb_next(run, here.name, len(here.name), here.data, len(here.data))
            if event.data_len <= len(here.data):
                break
            here.data = ctypes.create_string_buffer(event.data_len)
        data = json.loads(ctypes.string_at(here.data, event.data_len).decode()) if event.data_len else None
        return event, ctypes.string_at(here.name, event.name_len).decode(), data

    async def run(self, script, tools, input=None, *, seconds=5.0, log=None, epoch_ms=None, seed=1):
        """Run `script`, the body of an async function with the parameter `input`, and return what it returns.

        `tools` maps names to functions, async or not. `log` gets each line of console output."""
        self._enter()
        tools = dict(tools)
        deadline = time.monotonic() + seconds
        source = as_module(script)
        names, arg = encode(list(tools)), encode(input)
        context = Context(
            epoch_ms=time.time_ns() // 1_000_000 if epoch_ms is None else epoch_ms, seed=seed,
            write=WRITE(lambda _, stream, text, size: log(ctypes.string_at(text, size).decode()) if log else None),
            stop=STOP(lambda _: time.monotonic() > deadline))
        run = self._c.hb_start_profile_with_context(source, len(source), arg, len(arg), names, len(names), byref(self._profile), byref(context))
        if not run:
            raise ValueError('the script, its input, the tool names or the limits were refused')
        pending = {}
        try:
            while True:
                event, name, data = self._next(run)
                if event.kind == CALL:
                    try:
                        value = tools[name](*data)
                    except ToolError as e:
                        self._fail(run, event.call, e)
                        continue
                    if inspect.isawaitable(value):
                        pending[asyncio.ensure_future(value)] = event.call
                    else:
                        self._reply(run, event.call, value)
                elif event.kind == WAITING:
                    finished, _ = await asyncio.wait(pending, timeout=deadline - time.monotonic(), return_when=asyncio.FIRST_COMPLETED)
                    if not finished:
                        raise ScriptError('timeout', '', 0, 0)
                    for task in finished:
                        call = pending.pop(task)
                        try:
                            self._reply(run, call, task.result())
                        except ToolError as e:
                            self._fail(run, call, e)
                elif event.kind == DONE:
                    return data
                else:
                    raise self._error(event, name, data)
        finally:
            for task in pending:
                task.cancel()
            self._c.hb_release(run)

    def names(self, script, tools=()):
        """What `script` uses, read without running it: {'tools': [...], 'globals': [...]}, both sorted.

        `tools` are the names of your tools. `globals` gets all other names that the script uses and does not declare.
        A hint for people and prompts, no security check: a script can make up names while it runs."""
        self._enter()
        source, names = as_module(script), encode(list(tools))
        run = self._c.hb_names(source, len(source), names, len(names), byref(self._profile))
        if not run:
            raise ValueError('the script, the tool names or the limits were refused')
        try:
            event, name, data = self._next(run)
            if event.kind != DONE:
                raise self._error(event, name, data)
            return data
        finally:
            self._c.hb_release(run)

    def _error(self, event, name, data):
        if event.kind != FAILED:
            return RuntimeError(f'the library failed, trap {self._c.blood_last_trap_code()}')
        line = max(event.line - 1, 0)
        return ScriptError('timeout' if name == 'cancelled' else name, data, line, event.column if line else 0)

    # A reply may come too late: another call can have ended the run. Then hb_next says how it ended.
    def _reply(self, run, call, value):
        data = encode(value)
        if len(data) > self._profile.json_bytes:
            raise ValueError('a tool returned more than json_bytes')
        self._c.hb_reply(run, call, False, data, len(data))

    def _fail(self, run, call, error):
        data = str(error).encode()
        self._c.hb_fail(run, call, data, len(data))
