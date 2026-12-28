"""Run an agent's script inside this process, through the C library. Python 3.11+, standard library only."""
import asyncio
import contextlib
import copy
import ctypes
import dataclasses
import inspect
import json
import random
import threading
import time
import uuid
from collections.abc import Callable, Mapping, Sequence
from ctypes import CFUNCTYPE, POINTER, Structure, byref, c_bool, c_char_p, c_int32, c_int64, c_size_t, c_uint32, c_uint64, c_void_p
from pathlib import Path
from typing import Any, Literal, NamedTuple, Never, Self

CALL, DONE, FAILED, WAITING, PAUSED = 1, 2, 3, 4, 6
READ, APPROVE = 1, 2
_MISSING: Any = object()
_OPEN = object()  # A job was recorded while the run was ending. No answer yet.
WRITE = CFUNCTYPE(None, c_void_p, c_uint32, c_void_p, c_size_t)
STOP = CFUNCTYPE(c_bool, c_void_p)
MARK = CFUNCTYPE(c_uint32, c_void_p, c_uint32, c_void_p, c_size_t)
STORE = CFUNCTYPE(None, c_void_p, c_void_p, c_size_t)


class Limits(Structure):
    _fields_ = [(name, c_uint64) for name in (
        'max_calls', 'pending_calls', 'steps', 'memory_bytes', 'stack_slots', 'native_depth', 'data_nodes', 'data_bytes', 'data_depth')]


class Options(Structure):
    _fields_ = [('limits', Limits), ('exact_integers', c_bool)]


class Profile(Structure):
    _fields_ = [('options', Options), ('source_bytes', c_uint64), ('manifest_bytes', c_uint64), ('json_bytes', c_uint64),
                ('code_from_strings', c_bool), ('typescript', c_bool), ('web_globals', c_bool), ('intl', c_bool),
                ('checkpoint_bytes', c_uint64)]


class Context(Structure):
    _fields_ = [('epoch_ms', c_int64), ('seed', c_uint64), ('attempt', c_uint64),
                ('answer', c_void_p), ('write', WRITE), ('stop', STOP), ('host', c_void_p), ('mark', MARK), ('store', STORE),
                ('checkpoint', c_char_p), ('checkpoint_len', c_uint64), ('decisions', c_char_p), ('decisions_len', c_uint64),
                ('run_id', c_char_p), ('run_id_len', c_uint64)]


class Event(Structure):
    _fields_ = [('kind', c_uint32), ('call', c_uint32), ('name_len', c_uint64), ('data_len', c_uint64), ('line', c_uint32), ('column', c_uint32), ('read', c_bool)]


class Saving(Structure):
    _fields_ = [('status', c_uint32), ('len', c_uint64)]


SAVED, RUNNING, TOO_LARGE = 1, 2, 3
REASONS = {RUNNING: 'it is still running a cell', TOO_LARGE: 'its cells, calls and answers took more than checkpoint_bytes'}


@dataclasses.dataclass(frozen=True, kw_only=True)
class Tool:
    """Give read, write, idempotent(key, *args), or start(key, *args) with wait(job) and optionally cancel(job).
    A service must remember each key and return the same answer or job for it.

    `read_when` marks individual calls of a write as reads. `approve` asks for a decision before a call.
    `preview` gives the answer of a write in `Sandbox.plan` and must not change anything."""
    read: Callable[..., object] | None = None
    write: Callable[..., object] | None = None
    read_when: Callable[..., bool] | None = None
    approve: bool | Callable[..., bool] = False
    preview: Callable[..., object] = lambda *args: None
    idempotent: Callable[..., object] | None = None
    start: Callable[..., object] | None = None
    wait: Callable[..., object] | None = None
    cancel: Callable[..., object] | None = None

    def __post_init__(self) -> None:
        functions = [f for f in (self.read, self.write, self.idempotent, self.start) if f is not None]
        if len(functions) != 1 or not callable(functions[0]):
            raise TypeError('give exactly one of Tool(read=fn), Tool(write=fn), Tool(idempotent=fn) or Tool(start=fn, wait=fn)')
        if self.read_when is not None and (self.write is None or not callable(self.read_when)):
            raise TypeError('read_when needs Tool(write=fn, read_when=test)')
        if not isinstance(self.approve, bool) and not callable(self.approve):
            raise TypeError('approve must be a bool or a function')
        if not callable(self.preview):
            raise TypeError('preview must be a function')
        if self.start is None:
            if self.wait is not None or self.cancel is not None:
                raise TypeError('wait and cancel need start')
        elif not callable(self.wait) or self.cancel is not None and not callable(self.cancel):
            raise TypeError('start needs wait and optionally cancel')


_Tools = Mapping[str, Tool | Callable[..., object]]
_Hook = Callable[[dict[str, Any]], object]
_Answers = Mapping[str, Mapping[str, object]]


class Pause(Exception):
    """Raise in a tool or before if nothing happened yet, or in wait to ask for the job's answer later."""


class ToolError(Exception):
    """Raise in a tool to reject the script's call with an Error."""


class NotStarted(Exception):
    """`before` failed or ran out of time, so the tool never got the call."""


class ScriptError(Exception):
    """`code` is script, check, steps, memory, call_limit, stalled, timeout, aborted, host, checkpoint_limit, different_write or unknown_write. `line`
    counts from 1 in the script, or is 0. After `host`, `__cause__` is what a function of the host raised.

    `checkpoint` lets a corrected script go on. `pending` lists calls that need a decision or are running.
    `warning` says why there is no checkpoint. For different_write, compare `made` with `tried`."""
    checkpoint: str | None = None
    warning: str | None = None
    pending: list[dict[str, Any]] | None = None
    problems: list[dict[str, Any]] | None = None

    def __init__(self, code: str, message: str = '', line: int = 0, column: int = 0, *, kind: str = '', suggestions: Sequence[str] = (),
                 made: list[dict[str, Any]] | None = None, tried: dict[str, Any] | None = None, hint: str | None = None):
        super().__init__(f'{message or code} (line {line}, column {column})' if line else message or code)
        self.code, self.message, self.line, self.column = code, message, line, column
        self.made, self.tried, self.hint = made, tried, hint
        self.kind, self.suggestions = kind, list(suggestions)


@dataclasses.dataclass(frozen=True)
class Done:
    value: object
    unhandled: list[ScriptError]
    status: Literal['done'] = dataclasses.field(default='done', init=False)

    def __bool__(self) -> Never:
        raise TypeError('check result.status and read result.value')


@dataclasses.dataclass(frozen=True)
class Paused:
    """Go on with the checkpoint (or the store's record) and, if available, the state of the waiting script."""
    checkpoint: str | None = dataclasses.field(repr=False)
    pending: list[dict[str, Any]] | None = dataclasses.field(repr=False)
    state: bytes | None = dataclasses.field(repr=False)
    status: Literal['paused'] = dataclasses.field(default='paused', init=False)

    @property
    def value(self) -> Never:
        raise RuntimeError('the run paused and has no value; check result.status')

    def __bool__(self) -> Never:
        raise TypeError('check result.status and read result.value')


@dataclasses.dataclass(frozen=True)
class Plan:
    """What a script would do. Give `Sandbox.run` the checkpoint and the ids of the writes you approve."""
    writes: list[dict[str, Any]]
    value: object
    checkpoint: str = dataclasses.field(repr=False)
    unhandled: list[ScriptError]
    status: Literal['planned'] = dataclasses.field(default='planned', init=False)


class StateError(Exception):
    """`Sandbox.resume` cannot go on from this state. Nothing of the script has run, and its checkpoint is still good for `run`.

    `reason` is `stale` if the run has gone on since, `engine` if another version of hemobyte saved the state, `checkpoint` if it
    belongs to another one, `tools` if they have other names, another order or other marks for a call that is still to go out,
    `limits` if the run needs more than this sandbox allows, or `damaged`."""
    def __init__(self, reason: str, message: str):
        super().__init__(message)
        self.reason = reason


class Opaque(NamedTuple):
    """The value of a cell that JSON cannot hold, such as a function: its `typeof`, and what `console.log` would show."""
    type: str
    text: str


encoder = json.JSONEncoder(ensure_ascii=False, allow_nan=False, separators=(',', ':'))


def encode(value):
    return encoder.encode(value).encode()


def as_module(script):
    return b'export default async input => (await (async input => {\n' + script.encode() + b'\n})(input)) ?? null'


def as_tools(tools):
    if not isinstance(tools, Mapping):
        raise TypeError('tools must be a mapping of names to functions or Tool instances')
    result = {}
    for name, tool in tools.items():
        if not isinstance(tool, Tool) and not callable(tool):
            raise TypeError(f'{name}: give a function or Tool(read=fn), Tool(write=fn), Tool(idempotent=fn) or Tool(start=fn, wait=fn)')
        result[name] = tool if isinstance(tool, Tool) else Tool(write=tool)
    return result


def as_grants(tools, plan=False):
    return encode([{'name': name, 'read': tool.read is not None, 'approve': tool.approve is True, 'plan': plan,
                    'keyed': tool.read is tool.write is None, 'ask': tool.read_when is not None or callable(tool.approve)} for name, tool in tools.items()])


def _checkpoint(value):
    if value is _MISSING:
        return ''
    if not isinstance(value, str) or not value:
        raise ValueError('checkpoint must be a nonempty string; a missing record could repeat writes')
    return value


class Sandbox:
    """Each run gets a VM of its own. Runs on several threads execute in parallel."""

    def __init__(self, tools: _Tools | None = None, *, library: str | Path = Path(__file__).with_name('libhemobyte.so'), **limits: int):
        """`limits` are fields of the C profile, such as steps=10_000_000, code_from_strings=False, typescript=True or
        web_globals=True for the web names listed in the README. intl=False gives scripts no Intl and no Temporal,
        and the locale methods of numbers and dates throw."""
        self._defaults = as_tools({} if tools is None else tools)
        c = self._c = ctypes.CDLL(str(library))
        c.hb_default_profile.restype = c.hb_native_profile.restype = Profile
        c.hb_start_profile_with_context.restype = c_uint64
        span = (c_char_p, c_size_t)
        c.hb_start_profile_with_context.argtypes = [*span, *span, *span, POINTER(Profile), POINTER(Context)]
        c.hb_names.restype, c.hb_names.argtypes = c_uint64, [*span, *span, POINTER(Profile)]
        c.hb_check.restype, c.hb_check.argtypes = c_uint64, c.hb_names.argtypes
        c.hb_check_cell.restype, c.hb_check_cell.argtypes = c_uint64, [c_uint64, c_char_p, c_size_t]
        c.hb_next.restype, c.hb_next.argtypes = Event, [c_uint64, c_char_p, c_size_t, c_char_p, c_size_t]
        c.hb_reply.restype, c.hb_reply.argtypes = c_bool, [c_uint64, c_uint32, c_bool, c_char_p, c_size_t]
        c.hb_fail.restype, c.hb_fail.argtypes = c_bool, [c_uint64, c_uint32, c_char_p, c_size_t]
        c.hb_job.restype, c.hb_job.argtypes = c_bool, c.hb_fail.argtypes
        c.hb_failure.restype, c.hb_failure.argtypes = c_uint64, [c_uint64, c_char_p, c_size_t]
        c.hb_unhandled.restype, c.hb_unhandled.argtypes = c_uint64, [c_uint64, c_char_p, c_size_t]
        c.hb_unsend.restype, c.hb_unsend.argtypes = c_bool, [c_uint64, c_uint32]
        c.hb_checkpoint.restype, c.hb_checkpoint.argtypes = c_uint64, [c_uint64, c_char_p, c_size_t]
        c.hb_pending.restype, c.hb_pending.argtypes = c_uint64, [c_char_p, c_size_t, c_char_p, c_size_t]
        c.hb_save_state.restype, c.hb_save_state.argtypes = Saving, [c_uint64, c_char_p, c_size_t]
        c.hb_resume_profile.restype, c.hb_resume_profile.argtypes = Profile, [c_char_p, c_size_t, POINTER(Profile)]
        c.hb_resume.restype, c.hb_resume.argtypes = c_uint64, [*span, *span, POINTER(Profile), POINTER(Context)]
        c.hb_open_session.restype, c.hb_open_session.argtypes = c_uint64, [c_char_p, c_size_t, POINTER(Profile)]
        c.hb_run_cell.restype, c.hb_run_cell.argtypes = c_bool, [c_uint64, c_char_p, c_size_t, POINTER(Context)]
        c.hb_save_session.restype, c.hb_save_session.argtypes = Saving, [c_uint64, c_char_p, c_size_t]
        c.hb_restore_session.restype, c.hb_restore_session.argtypes = c_uint64, c.hb_names.argtypes
        c.hb_resume_session.restype, c.hb_resume_session.argtypes = c_uint64, c.hb_restore_session.argtypes
        c.hb_resume_cell.restype, c.hb_resume_cell.argtypes = c_bool, [c_uint64, POINTER(Context)]
        c.hb_cancel.restype, c.hb_cancel.argtypes = c_bool, [c_uint64]
        c.hb_decline.restype, c.hb_decline.argtypes = c_bool, [c_uint64]
        c.hb_release.restype, c.hb_release.argtypes = c_bool, [c_uint64]
        c.blood_last_trap_code.restype = c_int32
        self._local = threading.local()
        self._enter()
        self._profile = c.hb_default_profile()
        for name, value in limits.items():
            for owner in (self._profile, self._profile.options, self._profile.options.limits):
                if (name, c_uint64) in owner._fields_ or (name, c_bool) in owner._fields_:
                    setattr(owner, name, value)
                    break
            else:
                raise TypeError(f'unknown limit: {name}')

    def _tools(self, tools):
        return self._defaults if tools is _MISSING else as_tools(tools)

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

    def _details(self, run):
        """The kind of the error and the suggestions of a run that failed."""
        size = self._c.hb_failure(run, None, 0)
        data = ctypes.create_string_buffer(size)
        self._c.hb_failure(run, data, size)
        return json.loads(data.raw)

    def _unhandled(self, run, above):
        errors = []
        for told in json.loads(self._text(self._c.hb_unhandled, run) or '[]'):
            line = max(told['line'] - above, 0)
            errors.append(ScriptError('script', told['message'], line, told['column'] if line else 0, kind=told['kind'], suggestions=told['suggestions']))
        return errors

    def _text(self, function, *args):
        size = function(*args, None, 0)
        if not size:
            return ''
        data = ctypes.create_string_buffer(size + 1)
        function(*args, data, size)
        return data.raw[:size].decode()

    def _state(self, run):
        size = 65536
        while True:
            data = ctypes.create_string_buffer(size)
            needed = self._c.hb_save_state(run, data, size).len
            if needed <= size:
                return data.raw[:needed] or None
            size = needed

    def pending(self, checkpoint: str) -> list[dict[str, Any]]:
        """The calls in a checkpoint that need a decision or are still running."""
        self._enter()
        data = checkpoint.encode()
        calls = self._text(self._c.hb_pending, data, len(data))
        if not calls:
            raise ValueError('this is not a checkpoint that a run can start from')
        return json.loads(calls)

    async def run(self, script: str, input: object = None, *, tools: _Tools = _MISSING, seconds: float = 5.0,
                  log: Callable[[str], object] | None = None, epoch_ms: int | None = None, seed: int | None = None,
                  checkpoint: str = _MISSING, approve: Sequence[str] = (), answers: _Answers | None = None, skip: Sequence[str] = (),
                  store: Callable[[str], object] | None = None, before: _Hook | None = None, after: _Hook | None = None,
                  check: bool = False, suspend: asyncio.Event | None = None, signal: asyncio.Event | None = None) -> Done | Paused:
        """Run `script`, the body of an async function with the parameter `input`.

        `tools` maps names to functions, async or not, or to a Tool. `log` gets each line of console output.

        With the `checkpoint` of an earlier error, the calls that it made return their recorded answers. `approve` and `skip`
        are lists of ids, and `answers` maps an id to {'value': ...} or {'error': text}. `store` gets each line of the record
        before the call that it is about goes out, and then the error has no checkpoint.

        `before` and `after`, async or not, get a dict with `tool`, `args` and `read` for each call that a tool gets, and
        `after` also `value` or `error`. A ToolError in `before` rejects a first call but stops a retry with `host`, leaving it open.

        Set the asyncio.Event `suspend` to go on later or `signal` to stop and cancel open jobs."""
        return await self._script(script, input, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip,
                                  store, before, after, check, suspend, signal, False)

    async def plan(self, script: str, input: object = None, *, tools: _Tools = _MISSING, seconds: float = 5.0,
                   log: Callable[[str], object] | None = None, epoch_ms: int | None = None, seed: int | None = None,
                   checkpoint: str = _MISSING, approve: Sequence[str] = (), answers: _Answers | None = None, skip: Sequence[str] = (),
                   before: _Hook | None = None, after: _Hook | None = None, check: bool = False,
                   suspend: asyncio.Event | None = None, signal: asyncio.Event | None = None) -> Plan | Paused:
        """A dry run. Reads are real. A run from the checkpoint sends only writes you approve."""
        return await self._script(script, input, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip,
                                  None, before, after, check, suspend, signal, True)

    async def _script(self, script, input, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip,
                      store, before, after, check, suspend, signal, plan):
        checkpoint = _checkpoint(checkpoint)
        if isinstance(input, dict) and any(callable(v) or isinstance(v, Tool) for v in input.values()):
            raise TypeError('the second argument is input; pass tools with tools= instead')
        self._enter()
        tools = self._tools(tools)
        deadline = time.monotonic() + seconds if check else None
        if check:
            self._reject(self.check(script, tools=tools))
        source, arg, grants = as_module(script), encode(input), as_grants(tools, plan)

        def start(context):
            return self._c.hb_start_profile_with_context(source, len(source), arg, len(arg), grants, len(grants), byref(self._profile), byref(context))
        return await self._perform(start, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip, store, before, after, plan, deadline=deadline, suspend=suspend, signal=signal)

    async def resume(self, state: bytes, *, checkpoint: str, tools: _Tools = _MISSING, seconds: float = 5.0,
                     log: Callable[[str], object] | None = None, epoch_ms: int | None = None, approve: Sequence[str] = (),
                     answers: _Answers | None = None, store: Callable[[str], object] | None = None, before: _Hook | None = None,
                     after: _Hook | None = None, suspend: asyncio.Event | None = None, signal: asyncio.Event | None = None) -> Done | Paused:
        """Go on in the middle of a script that ended as `paused`, also in another process or on another machine.

        `state` and `checkpoint` are those of the result, and with a `store` the checkpoint is what the store has. `tools` has
        the same names in the same order. The other options are those of `run`. The limits are those of this sandbox, but no
        limit gets higher than it was, and steps and calls that the script has used stay used.

        Raises a StateError if nothing can go on from the state. Then give `run` the script and the checkpoint: it starts at the
        top and repeats no write."""
        checkpoint = _checkpoint(checkpoint)
        if not isinstance(state, bytes):
            raise TypeError('give state as bytes')
        self._enter()
        tools = self._tools(tools)
        grants = as_grants(tools)
        box = copy.copy(self)
        box._profile = self._c.hb_resume_profile(state, len(state), byref(self._profile))

        def start(context):
            return self._c.hb_resume(state, len(state), grants, len(grants), byref(box._profile), byref(context))
        return await box._perform(start, tools, seconds, log, epoch_ms, 0, checkpoint, approve, answers, (), store, before, after, suspend=suspend, signal=signal)

    def session(self, *, tools: _Tools = _MISSING, seed: int | None = None, saved: str | None = None, state: bytes | None = None) -> 'Session':
        """Open a session, optionally from `save()` text or the bytes of `snapshot()` or a paused cell."""
        box = self
        if state is not None:
            if not isinstance(state, bytes) or saved is not None:
                raise TypeError('give state as bytes instead of saved')
            self._enter()
            box = copy.copy(self)
            box._profile = self._c.hb_resume_profile(state, len(state), byref(self._profile))
        return Session(box, self._tools(tools), seed, saved, state)

    async def _perform(self, start, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip, store=None,
                       before=None, after=None, _plan=False, cell=False, deadline=None, suspend=None, signal=None):
        """Run what `start` gives a context to: a script, or a cell of a session."""
        if any(event is not None and not isinstance(event, asyncio.Event) for event in (signal, suspend)):
            raise TypeError('signal and suspend must be asyncio events')
        if deadline is None:
            deadline = time.monotonic() + seconds
        elif time.monotonic() >= deadline:
            raise ScriptError('timeout')
        old = checkpoint.encode()
        decisions = {k: v for k, v in (('approve', list(approve)), ('answers', answers), ('skip', list(skip))) if v}
        if decisions and not checkpoint:
            raise ValueError('approve, answers and skip need the checkpoint that they are about')
        said = encode(decisions) if decisions else b''
        failure = []
        ended = False

        def guarded(function, default=None):
            """No exception may enter the library. The first one ends the run."""
            def call(_, *args):
                try:
                    return function(*args)
                except BaseException as e:
                    if not failure or not isinstance(e, Exception):
                        failure.insert(0, e)
                    return default
            return call

        def text(at, size):
            return ctypes.string_at(at, size).decode()

        def notify(function, at, size):
            # These callbacks run inside C. In particular a call must not go out before store has saved it.
            result = function(text(at, size))
            if inspect.isawaitable(result):
                if inspect.iscoroutine(result):
                    result.close()
                raise TypeError('store and log must be synchronous')

        torn = False

        def keep(at, size):
            """After the store has failed once, a later line would leave a hole in the record."""
            nonlocal torn
            if not torn:
                torn = True
                notify(store, at, size)
                torn = False

        def says(mark, args):
            said = mark(*json.loads(args)) if callable(mark) else mark
            if not isinstance(said, bool):
                raise TypeError('read_when and approve must return True or False')
            return said

        def mark(index, at, size):
            tool, args = list(tools.values())[index], text(at, size)
            read = tool.read is not None or tool.read_when is not None and says(tool.read_when, args)
            return read * READ | says(tool.approve, args) * APPROVE

        jobs, portable = {}, set()

        def interruption():
            if signal and signal.is_set():
                return ScriptError('aborted')
            if suspend and suspend.is_set():
                return Pause()

        async def durable(tool, number, request, args):
            if 'job' in request:
                job = request['job']
            else:
                if ended or time.monotonic() > deadline or interruption():
                    raise NotStarted(interruption() or ScriptError('timeout'))
                job = tool.start(request['key'], *args)
                if inspect.isawaitable(job):
                    job = await job
                if aborted and tool.cancel is not None:
                    with contextlib.suppress(Exception):
                        if inspect.isawaitable(value := tool.cancel(job)):
                            await value
                if closed or aborted:
                    return _OPEN
                data = encode(job)
                if not self._c.hb_job(run, number, data, len(data)):
                    raise ValueError('the engine refused the job')
                if failure:
                    raise failure[0]
            jobs[number] = (tool.cancel, job)
            portable.add(number)
            if ended or suspend and suspend.is_set():
                return _OPEN
            if signal and signal.is_set() or time.monotonic() > deadline:
                await asyncio.Future()  # Leave the job open until the run stops.
            result = tool.wait(job)
            return await result if inspect.isawaitable(result) else result

        def work(name, data, number, read):
            """What a tool answers to a call, or what the plan makes up."""
            tool = tools[name]
            args = data if isinstance(data, list) else data['args']
            if _plan and not read:
                return tool.preview(*args)
            invoke = tool.read if tool.read is not None else tool.write
            if tool.start is not None:
                if 'job' in data:
                    jobs[number] = (tool.cancel, data['job'])
                invoke = lambda *a: durable(tool, number, data, a)
            elif tool.idempotent is not None:
                if 'job' in data:
                    raise TypeError(f'{name} needs wait for its recorded job')
                portable.add(number)
                invoke = lambda *a: tool.idempotent(data['key'], *a)
            if before is None and after is None:
                return invoke(*args)
            return between(number, invoke, {'tool': name, 'args': args, 'read': read}, isinstance(data, dict) and data.get('retry'))

        async def between(number, invoke, call, retry):
            args = copy.deepcopy(call['args'])      # What the record has, whatever the hooks do.
            try:
                if before is not None and inspect.isawaitable(allowed := before(call)):
                    await allowed
            except Exception as e:
                moved.set()
                if isinstance(e, Pause) or isinstance(e, ToolError) and not retry:
                    raise
                raise NotStarted from e
            if ended:      # `before` may have caught the cancellation.
                return
            if time.monotonic() > deadline or interruption():
                moved.set()
                raise NotStarted(interruption() or ScriptError('timeout'))
            started.add(asyncio.current_task())
            moved.set()
            answer = {}
            try:
                value = invoke(*args)
                answer['value'] = await value if inspect.isawaitable(value) else value
                return answer['value']
            except Exception as e:
                answer['error'] = e
                raise
            finally:
                # The answer counts even if this fails.
                if after is not None and answer and answer.get('value') is not _OPEN:
                    portable.discard(number)  # The answer is here. Wait for the hook even on suspension.
                    try:
                        if inspect.isawaitable(told := after({**call, **answer})):
                            await told
                    except BaseException as e:
                        if not failure or not isinstance(e, Exception):
                            failure.insert(0, e)

        keyed = any(t.idempotent is not None or t.start is not None for t in tools.values())
        run_id = str(uuid.uuid4()).encode() if keyed else b''
        context = Context(
            epoch_ms=time.time_ns() // 1_000_000 if epoch_ms is None else epoch_ms,
            seed=random.getrandbits(53) if seed is None else seed,
            write=WRITE(guarded(lambda stream, at, size: notify(log, at, size) if log is not None else None)),
            stop=STOP(guarded(lambda: bool(failure) or time.monotonic() > deadline, True)),
            mark=MARK(guarded(mark, APPROVE)), store=STORE(guarded(keep)) if store is not None else STORE(),
            checkpoint=old, checkpoint_len=len(old), decisions=said, decisions_len=len(said), run_id=run_id, run_id_len=len(run_id))
        run = start(context)
        if not run:
            raise ValueError('the source of the cell was refused' if cell else 'the script, its input, the tool names or the limits were refused')
        pending, started, moved = {}, set(), asyncio.Event()
        closed = aborted = False
        watchers = [asyncio.create_task(event.wait()) for event in (signal, suspend) if event]

        def early():
            """The calls for which `before` still waits."""
            return [task for task in pending if before is not None and task not in started and not task.done()]
        try:
            value = await self._drive(run, work, pending, jobs, failure, deadline, 0 if cell else 1, watchers, interruption)
            # A script can forget to await a call. Its tool still starts before the run ends well. A cell has waited for all.
            while not cell and early():
                moved.clear()
                try:
                    await asyncio.wait_for(moved.wait(), deadline - time.monotonic())
                except TimeoutError:
                    raise ScriptError('timeout') from None
            for task in list(pending):
                if task.done():
                    self._settle(run, pending.pop(task), task, jobs)
            if failure:
                raise ScriptError('host', 'a function of the host failed') from failure[0]
            if signal and signal.is_set():
                raise ScriptError('aborted')
            unhandled = self._unhandled(run, 0 if cell else 1)
            if _plan:
                record = self._text(self._c.hb_checkpoint, run)
                if json.loads(record.partition('\n')[0]).get('lost'):
                    raise ScriptError('checkpoint_limit', 'the plan takes more than checkpoint_bytes')
                return Plan([call for call in self.pending(record) if call['reason'] == 'approval'], value, record, unhandled)
            return Done(value, unhandled)
        except (ScriptError, Pause) as e:
            waiting = isinstance(e, Pause)
            if cell and not waiting:
                self._c.hb_decline(run)     # The script must not go on after its error.
            # No tool starts after the end of its run.
            ended = True
            aborted = signal is not None and signal.is_set()
            for task in early():
                task.cancel()
                number = pending.pop(task)
                if number not in jobs:
                    self._c.hb_unsend(run, number)
            # A write that is still on its way may tell what became of it.
            cancelling = []
            for task, number in list(pending.items()):
                if (number in portable and not task.done()) or aborted:
                    task.cancel()
                    pending.pop(task)
                    if aborted and number in jobs and jobs[number][0] is not None:
                        cancel, job = jobs[number]
                        with contextlib.suppress(Exception):
                            if inspect.isawaitable(value := cancel(job)):
                                cancelling.append(asyncio.ensure_future(value))
            if cancelling:
                done, left = await asyncio.wait(cancelling, timeout=max(deadline - time.monotonic(), 0))
                for task in left:
                    task.cancel()
                for task in done:
                    if not task.cancelled():
                        task.exception()
            while pending and (finished := (await asyncio.wait(pending, timeout=max(deadline - time.monotonic(), 0), return_when=asyncio.FIRST_COMPLETED))[0]):
                for task in finished:
                    try:
                        self._settle(run, pending.pop(task), task, jobs)
                    except ScriptError as error:
                        if waiting:
                            e, waiting = error, False
                    except Pause:
                        pass
            # A late answer can have ended the cell. Look without taking another call.
            if cell and waiting and not failure:
                kind = self._c.hb_next(run, None, 0, None, 0).kind
                if kind in (DONE, FAILED) and not failure and not (signal and signal.is_set()):
                    waiting = False
                    try:
                        value = self._result(run, *self._next(run), 0)
                        return Done(value, self._unhandled(run, 0))
                    except ScriptError as error:
                        self._c.hb_decline(run)
                        e = error
                elif kind == CALL and pending:
                    # The drain timed out with a call that never started. Only the checkpoint goes on.
                    waiting = False
            # This can still give lines to the store, and the record needs them.
            state = self._state(run) if waiting else None
            if failure and not isinstance(failure[0], Exception):
                raise failure[0]
            record = calls = warning = None
            if store is None:
                record = self._text(self._c.hb_checkpoint, run)
                if not record or json.loads(record.partition('\n')[0]).get('lost'):
                    record = None
                    warning = 'No run can go on from this one: its calls and answers took more than checkpoint_bytes.'
                else:
                    calls = self.pending(record)
            if isinstance(e, Pause):
                if failure:
                    e = ScriptError('host', 'a function of the host failed')
                    e.__cause__ = failure[0]
                elif signal and signal.is_set():
                    e = ScriptError('aborted')
                elif warning:
                    e = ScriptError('checkpoint_limit', warning)
                else:
                    if cell:
                        self._c.hb_decline(run)
                    return Paused(record, calls, state)
            e.checkpoint, e.pending, e.warning = record, calls, warning
            raise e
        finally:
            closed = ended = True
            for task in watchers:
                task.cancel()
            for task in pending:
                task.cancel()
            (self._c.hb_cancel if cell else self._c.hb_release)(run)

    def names(self, script: str, *, tools: _Tools | Sequence[str] = _MISSING) -> dict[str, list[str]]:
        """What `script` uses, read without running it: {'tools': [...], 'globals': [...]}, both sorted.

        `tools` are the names of your tools. `globals` gets all other names that the script uses and does not declare.
        A hint for people and prompts, no security check: a script can make up names while it runs."""
        self._enter()
        source, names = as_module(script), encode(list(self._defaults if tools is _MISSING else tools))
        run = self._c.hb_names(source, len(source), names, len(names), byref(self._profile))
        return self._inspection(run)

    def check(self, script: str, *, tools: _Tools | Sequence[str] = _MISSING) -> list[dict[str, Any]]:
        """Read a script for problems without running it or calling a tool."""
        self._enter()
        source, names = as_module(script), encode(list(self._defaults if tools is _MISSING else tools))
        run = self._c.hb_check(source, len(source), names, len(names), byref(self._profile))
        problems = self._inspection(run)
        for p in problems:
            p['line'] = max(0, p['line'] - 1)
        return problems

    @staticmethod
    def _reject(problems):
        for p in problems:
            if p['severity'] == 'error':
                error = ScriptError('check', p['message'], p['line'], p['column'])
                error.problems = problems
                raise error

    def _inspection(self, run):
        if not run:
            raise ValueError('the script, the tool names or the limits were refused')
        try:
            event, name, data = self._next(run)
            if event.kind != DONE:
                raise self._error(run, event, name, data)
            return data
        finally:
            self._c.hb_release(run)

    def _error(self, run, event, name, data, above=1):
        """What an event says that is neither a call nor a result. `above` counts the lines before the script."""
        if event.kind == PAUSED:
            return Pause()
        if event.kind != FAILED:
            return RuntimeError(f'the library failed, trap {self._c.blood_last_trap_code()}')
        if name == 'checkpoint':
            return ValueError(data)
        if name == 'state':
            return StateError(data['reason'], data['message'])
        line = max(event.line - above, 0)
        facts = data if isinstance(data, dict) else {'message': data}
        return ScriptError('timeout' if name == 'cancelled' else name, line=line, column=event.column if line else 0, **facts, **self._details(run))

    async def _drive(self, run, work, pending, jobs, failure, deadline, above, watchers, interruption):
        # After a failure hb_next must not hand out calls, because no tool would get them.
        while not failure:
            event, name, data = self._next(run)
            if failure:
                break
            if watchers and (stop := interruption()) and (isinstance(stop, ScriptError) or event.kind in (CALL, WAITING)):
                if event.kind == CALL:
                    self._c.hb_unsend(run, event.call)
                raise stop
            if event.kind == CALL:
                if time.monotonic() > deadline:     # The store has just seen this call.
                    self._c.hb_unsend(run, event.call)
                    raise ScriptError('timeout')
                try:
                    value = work(name, data, event.call, event.read)
                except Pause:
                    self._c.hb_unsend(run, event.call)
                    continue
                except ToolError as e:
                    self._fail(run, event.call, e)
                    continue
                except Exception as e:
                    raise ScriptError('host', 'a function of the host failed') from e
                if inspect.isawaitable(value):
                    pending[asyncio.ensure_future(value)] = event.call
                else:
                    self._answer(run, event.call, value)
            elif event.kind == WAITING:
                if not pending:  # Only calls that asked to pause are left.
                    raise Pause()
                finished, _ = await asyncio.wait([*pending, *watchers], timeout=deadline - time.monotonic(), return_when=asyncio.FIRST_COMPLETED)
                if not finished:
                    # The next event says so, unless a cell has its value and waited only for calls that it does not need.
                    self._c.hb_cancel(run)
                for task in finished.difference(watchers):
                    self._settle(run, pending.pop(task), task, jobs)
            else:
                return self._result(run, event, name, data, above)
        if not isinstance(failure[0], Exception):
            raise failure[0]
        raise ScriptError('host', 'a function of the host failed') from failure[0]

    def _result(self, run, event, name, data, above):
        if event.kind != DONE:
            raise self._error(run, event, name, data, above)
        return data if not name else None if name == 'undefined' else Opaque(name, data)

    def _settle(self, run, call, task, jobs):
        try:
            value = task.result()
        except Pause:
            if call not in jobs:  # A recorded job already started. Only wait can be repeated.
                self._c.hb_unsend(run, call)
            return
        except ToolError as e:
            return self._fail(run, call, e)
        except NotStarted as e:
            if call not in jobs:
                self._c.hb_unsend(run, call)
            if e.__cause__ is None:
                raise e.args[0] from None
            raise ScriptError('host', 'a function of the host failed') from e.__cause__
        except Exception as e:
            raise ScriptError('host', 'a function of the host failed') from e
        if value is not _OPEN:
            self._answer(run, call, value)

    # A reply may come too late: another call can have ended the run. Then hb_next says how it ended.
    def _answer(self, run, call, value):
        try:
            data = encode(value)
            if len(data) > self._profile.json_bytes:
                raise ValueError('a tool returned more than json_bytes')
        except (TypeError, ValueError) as e:
            raise ScriptError('host', 'a function of the host failed') from e
        self._c.hb_reply(run, call, False, data, len(data))

    def _fail(self, run, call, error):
        data = str(error).encode()
        self._c.hb_fail(run, call, data, len(data))


class Session:
    """A sandbox that stays: cells run one after another and see what earlier ones declared, as in a notebook.

    Make it with `Sandbox.session`, use it on that thread, and close it, or use it in a `with` statement."""

    def __init__(self, box, tools, seed, saved, state):
        box._enter()
        self._box, self._tools, self._running = box, tools, False
        self._seed = random.getrandbits(53) if seed is None else seed
        grants, text = as_grants(tools), None if saved is None else saved.encode()
        if state is not None:
            self._handle = box._c.hb_resume_session(state, len(state), grants, len(grants), byref(box._profile))
        elif text is None:
            self._handle = box._c.hb_open_session(grants, len(grants), byref(box._profile))
        else:
            self._handle = box._c.hb_restore_session(text, len(text), grants, len(grants), byref(box._profile))
        if not self._handle:
            raise ValueError('the tool names or the limits were refused')
        event, _, data = box._next(self._handle)
        if event.kind == FAILED:
            self.close()
            if state is not None:
                raise StateError(data['reason'], data['message'])
            raise ValueError(f'cannot restore the session: {data}')
        self._waiting = event.kind == WAITING

    def check(self, source: str) -> list[dict[str, Any]]:
        """Check against the current names, without changing the session."""
        self._check()
        code = source.encode()
        return self._box._inspection(self._box._c.hb_check_cell(self._handle, code, len(code)))

    async def run(self, source: str, *, seconds: float = 5.0, log: Callable[[str], object] | None = None, epoch_ms: int | None = None,
                  checkpoint: str = _MISSING, approve: Sequence[str] = (), answers: _Answers | None = None, skip: Sequence[str] = (),
                  store: Callable[[str], object] | None = None, before: _Hook | None = None, after: _Hook | None = None,
                  check: bool = False, signal: asyncio.Event | None = None, suspend: asyncio.Event | None = None) -> Done | Paused:
        """Run a cell and return its last expression or what it returns.

        A value that JSON cannot hold comes as None for `undefined`, or as an `Opaque`. After an exception the session goes
        on, with the names that got a value. The other options are those of `Sandbox.run`."""
        checkpoint = _checkpoint(checkpoint)
        self._check()
        box, code = self._box, source.encode()
        deadline = time.monotonic() + seconds if check else None
        if check:
            box._reject(self.check(source))
        return await self._cell(code, seconds, log, epoch_ms, checkpoint, approve, answers, skip, store, before, after, signal, suspend, deadline)

    async def resume(self, *, checkpoint: str, seconds: float = 5.0, log: Callable[[str], object] | None = None,
                     epoch_ms: int | None = None, approve: Sequence[str] = (), answers: _Answers | None = None,
                     store: Callable[[str], object] | None = None, before: _Hook | None = None, after: _Hook | None = None,
                     signal: asyncio.Event | None = None, suspend: asyncio.Event | None = None) -> Done | Paused:
        """Go on with the waiting cell, with the checkpoint of its state and the decisions for its calls."""
        checkpoint = _checkpoint(checkpoint)
        self._check(True)
        return await self._cell(None, seconds, log, epoch_ms, checkpoint, approve, answers, (), store, before, after, signal, suspend)

    def drop(self) -> None:
        """Give up the waiting cell so another can run."""
        self._check(True)
        if not self._box._c.hb_cancel(self._handle):
            raise RuntimeError('the library lost the cell')
        self._waiting = False

    async def _cell(self, code, seconds, log, epoch_ms, checkpoint, approve, answers, skip, store, before, after, signal, suspend, deadline=None):
        box = self._box
        launched = []

        def start(context):
            # Save the result in C before a pending signal can interrupt a Python assignment.
            if code is None:
                launched.extend(map(box._c.hb_resume_cell, [self._handle], [byref(context)]))
            else:
                launched.extend(map(box._c.hb_run_cell, [self._handle], [code], [len(code)], [byref(context)]))
            return self._handle if any(launched) else 0
        self._running = True
        try:
            return await box._perform(start, self._tools, seconds, log, epoch_ms, self._seed, checkpoint, approve, answers, skip, store, before, after, cell=True, deadline=deadline, signal=signal, suspend=suspend)
        except BaseException:
            if any(launched):
                box._c.hb_decline(self._handle)
            raise
        finally:
            if any(launched):
                self._waiting = False
            self._running = False

    def snapshot(self) -> bytes:
        """The session between cells, as bytes for this version of the library."""
        self._check()
        state = self._box._state(self._handle)
        if not state:
            raise RuntimeError('cannot take a snapshot of this session')
        return state

    def save(self) -> str:
        """Text from which `Sandbox.session(saved=text)` makes this session again, also in another process.

        It holds the cells with their calls and answers. They run again there, but no call goes out."""
        self._check()
        size = self._box._c.hb_save_session(self._handle, None, 0)
        if size.status != SAVED:
            raise RuntimeError(f'cannot save the session: {REASONS.get(size.status, "cannot replay its cells; use snapshot()")}')
        data = ctypes.create_string_buffer(size.len + 1)
        self._box._c.hb_save_session(self._handle, data, size.len)
        return data.raw[:size.len].decode()

    def close(self) -> None:
        if self._running:
            raise RuntimeError('the session is still running a cell')
        if self._handle:
            self._box._c.hb_release(self._handle)
        self._handle = 0

    def _check(self, waiting=False):
        if not self._handle:
            raise RuntimeError('the session is closed')
        if self._running:
            raise RuntimeError('the session is still running another cell')
        if self._waiting != waiting:
            raise RuntimeError('no cell is waiting' if waiting else 'resume or drop the waiting cell first')

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *_: object) -> None:
        self.close()
