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
from collections.abc import Callable
from ctypes import CFUNCTYPE, POINTER, Structure, byref, c_bool, c_char_p, c_int32, c_int64, c_size_t, c_uint32, c_uint64, c_void_p
from pathlib import Path
from typing import NamedTuple

CALL, DONE, FAILED, WAITING, PAUSED = 1, 2, 3, 4, 6
READ, APPROVE = 1, 2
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


@dataclasses.dataclass(frozen=True)
class Tool:
    """Give run, idempotent(key, *args), or start(key, *args) with wait(job) and optionally cancel(job).
    A service must remember each key and return the same answer or job for it. Only run can be a read.

    `read` and `approve` are True, False or a function of the arguments that returns one of them. `preview` gives the answer
    of a write in `Sandbox.plan` and must not change anything."""
    run: Callable | None = None
    read: bool | Callable[..., bool] = False
    approve: bool | Callable[..., bool] = False
    preview: Callable = lambda *args: None
    idempotent: Callable | None = None
    start: Callable | None = None
    wait: Callable | None = None
    cancel: Callable | None = None

    def __post_init__(self):
        functions = [f for f in (self.run, self.idempotent, self.start) if f is not None]
        if len(functions) != 1 or not callable(functions[0]):
            raise ValueError('a tool needs exactly one of run, idempotent and start')
        if self.start is None:
            if self.wait is not None or self.cancel is not None:
                raise ValueError('wait and cancel need start')
        elif not callable(self.wait) or self.cancel is not None and not callable(self.cancel):
            raise ValueError('start needs wait and optionally cancel')
        if self.run is None and self.read is not False:
            raise ValueError('only a tool with run can read')


class ToolError(Exception):
    """Raise it in a tool to reject the script's call with an Error. Any other exception ends the run and reaches the caller."""


class NotStarted(Exception):
    """`before` failed or ran out of time, so the tool never got the call."""


@dataclasses.dataclass(frozen=True)
class Plan:
    """What a script would do. Pass `checkpoint` and the ids of the `writes` that you approve to `Sandbox.run`."""
    writes: list
    value: object
    checkpoint: str


class ScriptError(Exception):
    """`code` is script, steps, memory, call_limit, stalled, timeout, aborted, host, paused, different_write or unknown_write. `line`
    counts from 1 in the script, or is 0. After `host`, `__cause__` is what a function of the host raised.

    `checkpoint` lets a corrected script go on, and `pending` lists the calls that need a decision or are running. After `paused`,
    `state` lets `Sandbox.resume` go on in the middle of the same script. `warning` says why there is no checkpoint. `kind` is
    the class of the error, such as TypeError or ToolError, and `suggestions` lists what the script may have meant. For
    different_write, `facts` has the writes that were made and the one that the script tried."""
    checkpoint = pending = warning = state = problems = None

    def __init__(self, code, message='', line=0, column=0, facts=None, kind='', suggestions=()):
        super().__init__(f'{message or code} (line {line}, column {column})' if line else message or code)
        self.code, self.message, self.line, self.column, self.facts = code, message, line, column, facts or {}
        self.kind, self.suggestions = kind, list(suggestions)


class StateError(Exception):
    """`Sandbox.resume` cannot go on from this state. Nothing of the script has run, and its checkpoint is still good for `run`.

    `reason` is `stale` if the run has gone on since, `engine` if another version of hemobyte saved the state, `checkpoint` if it
    belongs to another one, `tools` if they have other names, another order or other marks for a call that is still to go out,
    `limits` if the run needs more than this sandbox allows, or `damaged`."""
    def __init__(self, reason, message):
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
    return {name: tool if isinstance(tool, Tool) else Tool(tool) for name, tool in dict(tools).items()}


def as_grants(tools, plan=False):
    return encode([{'name': name, 'read': tool.read is True, 'approve': tool.approve is True, 'plan': plan,
                    'keyed': tool.run is None, 'ask': callable(tool.read) or callable(tool.approve)} for name, tool in tools.items()])


class Sandbox:
    """Each run gets a VM of its own. Runs on several threads execute in parallel."""

    def __init__(self, library=Path(__file__).with_name('libhemobyte.so'), **limits):
        """`limits` are fields of the C profile, such as steps=10_000_000, code_from_strings=False, typescript=True or
        web_globals=True for queueMicrotask, atob, btoa, performance.now and DOMException. intl=False gives scripts no Intl and no
        Temporal, and the locale methods of numbers and dates throw."""
        c = self._c = ctypes.CDLL(library)
        c.hb_default_profile.restype = c.hb_native_profile.restype = Profile
        c.hb_start_profile_with_context.restype = c_uint64
        c.hb_start_profile_with_context.argtypes = [c_char_p, c_size_t] * 3 + [POINTER(Profile), POINTER(Context)]
        c.hb_names.restype, c.hb_names.argtypes = c_uint64, [c_char_p, c_size_t] * 2 + [POINTER(Profile)]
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
        c.hb_resume.restype, c.hb_resume.argtypes = c_uint64, [c_char_p, c_size_t] * 2 + [POINTER(Profile), POINTER(Context)]
        c.hb_open_session.restype, c.hb_open_session.argtypes = c_uint64, [c_char_p, c_size_t, POINTER(Profile)]
        c.hb_run_cell.restype, c.hb_run_cell.argtypes = c_bool, [c_uint64, c_char_p, c_size_t, POINTER(Context)]
        c.hb_save_session.restype, c.hb_save_session.argtypes = Saving, [c_uint64, c_char_p, c_size_t]
        c.hb_restore_session.restype, c.hb_restore_session.argtypes = c_uint64, [c_char_p, c_size_t] * 2 + [POINTER(Profile)]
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

    def _details(self, run):
        """The kind of the error and the suggestions of a run that failed."""
        size = self._c.hb_failure(run, None, 0)
        data = ctypes.create_string_buffer(size)
        self._c.hb_failure(run, data, size)
        return json.loads(data.raw)

    def _tell(self, run, unhandled, above):
        for told in json.loads(self._text(self._c.hb_unhandled, run) or '[]'):
            line = max(told['line'] - above, 0)
            error = ScriptError('script', told['message'], line, told['column'] if line else 0, kind=told['kind'], suggestions=told['suggestions'])
            try:
                unhandled(error)
            except Exception as e:
                raise ScriptError('host', 'a function of the host failed') from e

    def _text(self, function, *args):
        size = function(*args, None, 0)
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

    def pending(self, checkpoint):
        """The calls in a checkpoint that need a decision or are still running."""
        self._enter()
        data = checkpoint.encode()
        calls = self._text(self._c.hb_pending, data, len(data))
        if not calls:
            raise ValueError('this is not a checkpoint that a run can start from')
        return json.loads(calls)

    async def run(self, script, tools, input=None, *, seconds=5.0, log=None, epoch_ms=None, seed=None,
                  checkpoint='', approve=(), answers=None, skip=(), store=None, before=None, after=None, unhandled=None, check=False, suspend=None, signal=None, _plan=False):
        """Run `script`, the body of an async function with the parameter `input`, and return what it returns.

        `tools` maps names to functions, async or not, or to a Tool. `log` gets each line of console output.

        With the `checkpoint` of an earlier error, the calls that it made return their recorded answers. `approve` and `skip`
        are lists of ids, and `answers` maps an id to {'value': ...} or {'error': text}. `store` gets each line of the record
        before the call that it is about goes out, and then the error has no checkpoint.

        `before` and `after`, async or not, get a dict with `tool`, `args` and `read` for each call that a tool gets, and
        `after` also `value` or `error`. A ToolError in `before` rejects a first call but stops a retry with `host`, leaving it open.

        Set the asyncio.Event `suspend` to go on later or `signal` to stop and cancel open jobs.

        `unhandled` is called synchronously for each unhandled rejection known when the script ended well, oldest first
        and at most 100. For asynchronous work, collect the errors and process them after `run`."""
        self._enter()
        tools = as_tools(tools)
        deadline = time.monotonic() + seconds if check else None
        if check:
            self._reject(self.check(script, tools))
        source, arg, grants = as_module(script), encode(input), as_grants(tools, _plan)

        def start(context):
            return self._c.hb_start_profile_with_context(source, len(source), arg, len(arg), grants, len(grants), byref(self._profile), byref(context))
        return await self._perform(start, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip, store, before, after, _plan, unhandled=unhandled, deadline=deadline, suspend=suspend, signal=signal)

    async def resume(self, state, tools, *, checkpoint, seconds=5.0, log=None, epoch_ms=None, approve=(), answers=None, store=None, before=None, after=None, unhandled=None, suspend=None, signal=None):
        """Go on in the middle of a script that ended as `paused`, also in another process or on another machine.

        `state` and `checkpoint` are those of the error, and with a `store` the checkpoint is what the store has. `tools` has
        the same names in the same order. The other options are those of `run`. The limits are those of this sandbox, but no
        limit gets higher than it was, and steps and calls that the script has used stay used.

        Raises a StateError if nothing can go on from the state. Then give `run` the script and the checkpoint: it starts at the
        top and repeats no write."""
        self._enter()
        tools = as_tools(tools)
        grants = as_grants(tools)
        box = copy.copy(self)
        box._profile = self._c.hb_resume_profile(state, len(state), byref(self._profile))

        def start(context):
            return self._c.hb_resume(state, len(state), grants, len(grants), byref(box._profile), byref(context))
        return await box._perform(start, tools, seconds, log, epoch_ms, 0, checkpoint, approve, answers, (), store, before, after, unhandled=unhandled, suspend=suspend, signal=signal)

    def session(self, tools=(), *, seed=None, saved=None, state=None):
        """Open a session, optionally from `save()` text or the bytes of `snapshot()` or a paused cell."""
        box = self
        if state is not None:
            if not isinstance(state, bytes) or saved is not None:
                raise TypeError('give state as bytes instead of saved')
            self._enter()
            box = copy.copy(self)
            box._profile = self._c.hb_resume_profile(state, len(state), byref(self._profile))
        return Session(box, as_tools(tools), seed, saved, state)

    async def _perform(self, start, tools, seconds, log, epoch_ms, seed, checkpoint, approve, answers, skip, store=None,
                       before=None, after=None, _plan=False, cell=False, unhandled=None, deadline=None, suspend=None, signal=None):
        """Run what `start` gives a context to: a script, or a cell of a session."""
        if unhandled is not None and (not callable(unhandled) or inspect.iscoroutinefunction(unhandled)):
            raise TypeError('unhandled must be a synchronous function')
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
                    if not failure:
                        failure.append(e)
                    return default
            return call

        def text(at, size):
            return ctypes.string_at(at, size).decode()

        torn = []

        def keep(at, size):
            """After the store has failed once, a later line would leave a hole in the record."""
            if not torn:
                torn.append(True)
                store(text(at, size))
                torn.clear()

        def says(mark, args):
            said = mark(*json.loads(args)) if callable(mark) else mark
            if not isinstance(said, bool):
                raise TypeError('read and approve must return True or False')
            return said

        def mark(index, at, size):
            tool, args = list(tools.values())[index], text(at, size)
            return says(tool.read, args) * READ | says(tool.approve, args) * APPROVE

        jobs, portable = {}, set()

        def interruption():
            if signal and signal.is_set():
                return 'aborted'
            if suspend and suspend.is_set():
                return 'paused'

        async def durable(tool, number, request, args):
            if 'job' in request:
                job = request['job']
            else:
                if ended or time.monotonic() > deadline or interruption():
                    raise NotStarted(interruption() or 'timeout')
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
            if tool.cancel is not None:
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
            invoke = tool.run
            if tool.start is not None:
                invoke = lambda *a: durable(tool, number, data, a)
            elif tool.idempotent is not None:
                if 'job' in data:
                    raise TypeError(f'{name} needs wait for its recorded job')
                portable.add(number)
                invoke = lambda *a: tool.idempotent(data['key'], *a)
            if not before and not after:
                return invoke(*args)
            return between(invoke, {'tool': name, 'args': args, 'read': read}, isinstance(data, dict) and data.get('retry'))

        async def between(invoke, call, retry):
            args = copy.deepcopy(call['args'])      # What the record has, whatever the hooks do.
            try:
                if before and inspect.isawaitable(allowed := before(call)):
                    await allowed
            except Exception as e:
                moved.set()
                if isinstance(e, ToolError) and not retry:
                    raise
                raise NotStarted from e
            if ended:      # `before` may have caught the cancellation.
                return
            if time.monotonic() > deadline or interruption():
                moved.set()
                raise NotStarted(interruption() or 'timeout')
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
                if after and answer and answer.get('value') is not _OPEN:
                    try:
                        if inspect.isawaitable(told := after({**call, **answer})):
                            await told
                    except Exception as e:
                        failure.append(e)

        keyed = any(t.idempotent is not None or t.start is not None for t in tools.values())
        run_id = str(uuid.uuid4()).encode() if keyed else b''
        context = Context(
            epoch_ms=time.time_ns() // 1_000_000 if epoch_ms is None else epoch_ms,
            seed=random.getrandbits(53) if seed is None else seed,
            write=WRITE(guarded(lambda stream, at, size: log(text(at, size)) if log else None)),
            stop=STOP(guarded(lambda: bool(failure) or time.monotonic() > deadline, True)),
            mark=MARK(guarded(mark, APPROVE)), store=STORE(guarded(keep)) if store else STORE(),
            checkpoint=old, checkpoint_len=len(old), decisions=said, decisions_len=len(said), run_id=run_id, run_id_len=len(run_id))
        run = start(context)
        if not run:
            raise ValueError('the source of the cell was refused' if cell else 'the script, its input, the tool names or the limits were refused')
        pending, started, moved = {}, set(), asyncio.Event()
        closed = aborted = False
        watchers = [asyncio.create_task(event.wait()) for event in (signal, suspend) if event]

        def early():
            """The calls for which `before` still waits."""
            return [task for task in pending if before and task not in started and not task.done()]
        try:
            value = await self._drive(run, work, pending, failure, deadline, 0 if cell else 1, watchers, interruption)
            # A script can forget to await a call. Its tool still starts before the run ends well. A cell has waited for all.
            while not cell and early():
                moved.clear()
                try:
                    await asyncio.wait_for(moved.wait(), deadline - time.monotonic())
                except TimeoutError:
                    raise ScriptError('timeout') from None
            for task in list(pending):
                if before and task.done() and task not in started:
                    self._settle(run, pending.pop(task), task)
            if _plan:
                record = self._text(self._c.hb_checkpoint, run)
                if json.loads(record.partition('\n')[0]).get('lost'):
                    raise ScriptError('checkpoint_limit', 'the plan takes more than checkpoint_bytes')
                value = Plan([call for call in self.pending(record) if call['reason'] == 'approval'], value, record)
            if unhandled is not None:
                self._tell(run, unhandled, 0 if cell else 1)
            return value
        except ScriptError as e:
            if cell and e.code != 'paused':
                self._c.hb_decline(run)     # The script must not go on after its error.
            # No tool starts after the end of its run.
            ended = True
            aborted = e.code == 'aborted'
            for task in early():
                task.cancel()
                self._c.hb_unsend(run, pending.pop(task))
            # A write that is still on its way may tell what became of it.
            cancelling = []
            for task, number in list(pending.items()):
                if (number in portable and not task.done()) or aborted:
                    task.cancel()
                    pending.pop(task)
                    if aborted and number in jobs:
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
                    with contextlib.suppress(Exception):
                        self._settle(run, pending.pop(task), task)
            # A late answer can have ended the cell. Look without taking another call.
            waiting = e.code == 'paused'
            if cell and waiting and not failure:
                kind = self._c.hb_next(run, None, 0, None, 0).kind
                if kind in (DONE, FAILED):
                    waiting = False
                    try:
                        value = self._result(run, *self._next(run), 0)
                        if unhandled is not None:
                            self._tell(run, unhandled, 0)
                        return value
                    except ScriptError as error:
                        self._c.hb_decline(run)
                        e = error
                elif kind == CALL and pending:
                    # The drain timed out with a call that never started. Only the checkpoint goes on.
                    waiting = False
            # This can still give lines to the store, and the record needs them.
            state = self._state(run) if waiting else None
            if not failure:
                e.state = state
            if not store:
                record = self._text(self._c.hb_checkpoint, run)
                if json.loads(record.partition('\n')[0]).get('lost'):
                    e.warning = 'No run can go on from this one: its calls and answers took more than checkpoint_bytes.'
                else:
                    e.checkpoint, e.pending = record, self.pending(record)
            if failure and not isinstance(failure[0], Exception):
                raise failure[0]
            raise e
        finally:
            closed = ended = True
            for task in watchers:
                task.cancel()
            for task in pending:
                task.cancel()
            (self._c.hb_cancel if cell else self._c.hb_release)(run)

    def names(self, script, tools=()):
        """What `script` uses, read without running it: {'tools': [...], 'globals': [...]}, both sorted.

        `tools` are the names of your tools. `globals` gets all other names that the script uses and does not declare.
        A hint for people and prompts, no security check: a script can make up names while it runs."""
        self._enter()
        source, names = as_module(script), encode(list(tools))
        run = self._c.hb_names(source, len(source), names, len(names), byref(self._profile))
        return self._inspection(run)

    def check(self, script, tools=()):
        """Read a script for problems without running it or calling a tool."""
        self._enter()
        source, names = as_module(script), encode(list(tools))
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
            return ScriptError('paused', 'a call waits for the approval of a person')
        if event.kind != FAILED:
            return RuntimeError(f'the library failed, trap {self._c.blood_last_trap_code()}')
        if name == 'checkpoint':
            return ValueError(data)
        if name == 'state':
            return StateError(data['reason'], data['message'])
        line, facts = max(event.line - above, 0), data if isinstance(data, dict) else {}
        return ScriptError('timeout' if name == 'cancelled' else name, facts.get('message', data), line, event.column if line else 0, facts, **self._details(run))

    async def plan(self, script, tools, input=None, **options):
        """A dry run, with the options of `run` except `store`. Reads are real, and writes only go into the plan.

        A run from the checkpoint of the plan sends the writes that you approve, and stops before any other."""
        if 'store' in options:
            raise TypeError('a plan comes back as a whole and takes no store')
        return await self.run(script, tools, input, _plan=True, **options)

    async def _drive(self, run, work, pending, failure, deadline, above, watchers, interruption):
        # After a failure hb_next must not hand out calls, because no tool would get them.
        while not failure:
            event, name, data = self._next(run)
            if failure:
                break
            if watchers and (code := interruption()) and (code == 'aborted' or event.kind in (CALL, WAITING)):
                if event.kind == CALL:
                    self._c.hb_unsend(run, event.call)
                raise ScriptError(code)
            if event.kind == CALL:
                if time.monotonic() > deadline:     # The store has just seen this call.
                    self._c.hb_unsend(run, event.call)
                    raise ScriptError('timeout')
                try:
                    value = work(name, data, event.call, event.read)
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
                finished, _ = await asyncio.wait([*pending, *watchers], timeout=deadline - time.monotonic(), return_when=asyncio.FIRST_COMPLETED)
                if not finished:
                    # The next event says so, unless a cell has its value and waited only for calls that it does not need.
                    self._c.hb_cancel(run)
                for task in finished.difference(watchers):
                    self._settle(run, pending.pop(task), task)
            else:
                return self._result(run, event, name, data, above)
        if not isinstance(failure[0], Exception):
            raise failure[0]
        raise ScriptError('host', 'a function of the host failed') from failure[0]

    def _result(self, run, event, name, data, above):
        if event.kind != DONE:
            raise self._error(run, event, name, data, above)
        return data if not name else None if name == 'undefined' else Opaque(name, data)

    def _settle(self, run, call, task):
        try:
            value = task.result()
        except ToolError as e:
            return self._fail(run, call, e)
        except NotStarted as e:
            self._c.hb_unsend(run, call)
            if e.__cause__ is None:
                raise ScriptError(str(e)) from None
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

    def check(self, source):
        """Check against the current names, without changing the session."""
        self._check()
        code = source.encode()
        return self._box._inspection(self._box._c.hb_check_cell(self._handle, code, len(code)))

    async def run(self, source, *, seconds=5.0, log=None, epoch_ms=None, checkpoint='', approve=(), answers=None, skip=(), store=None, before=None, after=None, unhandled=None, check=False, signal=None, suspend=None):
        """Run a cell and return its last expression or what it returns.

        A value that JSON cannot hold comes as None for `undefined`, or as an `Opaque`. After an exception the session goes
        on, with the names that got a value. The other options are those of `Sandbox.run`."""
        self._check()
        box, code = self._box, source.encode()
        deadline = time.monotonic() + seconds if check else None
        if check:
            box._reject(self.check(source))
        return await self._cell(code, seconds, log, epoch_ms, checkpoint, approve, answers, skip, store, before, after, unhandled, signal, suspend, deadline)

    async def resume(self, *, checkpoint, seconds=5.0, log=None, epoch_ms=None, approve=(), answers=None, store=None, before=None, after=None, unhandled=None, signal=None, suspend=None):
        """Go on with the waiting cell, with the checkpoint of its state and the decisions for its calls."""
        self._check(True)
        if not checkpoint:
            raise ValueError('a state needs the checkpoint that came with it')
        return await self._cell(None, seconds, log, epoch_ms, checkpoint, approve, answers, (), store, before, after, unhandled, signal, suspend)

    def drop(self):
        """Give up the waiting cell so another can run."""
        self._check(True)
        if not self._box._c.hb_cancel(self._handle):
            raise RuntimeError('the library lost the cell')
        self._waiting = False

    async def _cell(self, code, seconds, log, epoch_ms, checkpoint, approve, answers, skip, store, before, after, unhandled, signal, suspend, deadline=None):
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
            return await box._perform(start, self._tools, seconds, log, epoch_ms, self._seed, checkpoint, approve, answers, skip, store, before, after, cell=True, unhandled=unhandled, deadline=deadline, signal=signal, suspend=suspend)
        except BaseException:
            if any(launched):
                box._c.hb_decline(self._handle)
            raise
        finally:
            if any(launched):
                self._waiting = False
            self._running = False

    def snapshot(self):
        """The session between cells, as bytes for this version of the library."""
        self._check()
        state = self._box._state(self._handle)
        if not state:
            raise RuntimeError('cannot take a snapshot of this session')
        return state

    def save(self):
        """Text from which `Sandbox.session(tools, saved=text)` makes this session again, also in another process.

        It holds the cells with their calls and answers. They run again there, but no call goes out."""
        self._check()
        size = self._box._c.hb_save_session(self._handle, None, 0)
        if size.status != SAVED:
            raise RuntimeError(f'cannot save the session: {REASONS.get(size.status, "cannot replay its cells; use snapshot()")}')
        data = ctypes.create_string_buffer(size.len + 1)
        self._box._c.hb_save_session(self._handle, data, size.len)
        return data.raw[:size.len].decode()

    def close(self):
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

    def __enter__(self):
        return self

    def __exit__(self, *_):
        self.close()
