"""One supervised worker per request. Python 3.11+, standard library only."""
import asyncio
import json
from asyncio.subprocess import PIPE
from contextlib import suppress

LINE = 65536
DEFAULT_CALLS = 16


class Reject(Exception):
    """Reject a tool promise with a public JSON value. Other exceptions abort the run."""


def encode(frame):
    line = json.dumps(frame, ensure_ascii=False, allow_nan=False, separators=(',', ':')).encode() + b'\n'
    if len(line) > LINE:
        raise ValueError('line too long')
    return line


async def answer(writer, number, tool, args, clock_ms=None):
    try:
        response = ['resolve', number, await tool(*args)]
    except Reject as e:
        response = ['reject', number, e.args[0]]
    if clock_ms is not None:
        response.append(clock_ms())
    # One write before yielding. Another promise may have won a race and ended the run.
    with suppress(BrokenPipeError, ConnectionResetError):
        writer.write(encode(response))
        await writer.drain()


async def exchange(worker, grants, max_calls=DEFAULT_CALLS, clock_ms=None):
    tasks = []
    async with asyncio.TaskGroup() as group:
        while True:
            line = await worker.stdout.readline()
            if not line.endswith(b'\n') or len(line) > LINE:
                raise ValueError('missing or oversized worker frame')
            match json.loads(line.decode()):
                case ['call', number, str(name), list(args)] if (
                    type(number) is int and number == len(tasks) + 1 <= max_calls and name in grants
                ):
                    tasks.append(group.create_task(answer(worker.stdin, number, grants[name], args, clock_ms)))
                case ['done' | 'error' as outcome, value]:
                    for task in tasks:
                        task.cancel()
                    break
                case _:
                    raise ValueError('unexpected frame or ungranted tool')
    if await worker.stdout.read(1):
        raise ValueError('output after terminal frame')
    status = await worker.wait()
    if outcome == 'error':
        raise RuntimeError(value)
    if status != 0:
        raise RuntimeError(f'worker exited with status {status}')
    return value


async def run(executable, source, input_data, grants, *, timeout=5, policy=None, clock_ms=None, seed=None):
    """Sample clock_ms() at start and on replies. Seed Math.random once for this run."""
    grants = dict(grants)
    frame = ['run', list(grants), source, input_data]
    return await _request(executable, frame, grants, policy, timeout, clock_ms, seed)


async def effective_limits(executable, *, policy=None, timeout=5):
    """Ask this worker for the effective limits without loading a task."""
    return await _request(executable, ['limits'], {}, {} if policy is None else policy, timeout)


async def _request(executable, frame, grants, policy, timeout, clock_ms=None, seed=None):
    max_calls = DEFAULT_CALLS
    if policy is not None:
        if not isinstance(policy, dict):
            raise TypeError('policy must be a dictionary')
        frame.append(policy)
        max_calls = policy.get('max_calls', DEFAULT_CALLS)
    if clock_ms is not None or seed is not None:
        if policy is None:
            frame.append({})
        runtime = {}
        if clock_ms is not None:
            runtime['epoch_ms'] = clock_ms()
        if seed is not None:
            runtime['seed'] = seed
        frame.append(runtime)
    start = encode(frame)
    async with asyncio.timeout(timeout):
        worker = await asyncio.create_subprocess_exec(executable, stdin=PIPE, stdout=PIPE, env={}, limit=LINE)
        try:
            worker.stdin.write(start)
            await worker.stdin.drain()
            return await exchange(worker, grants, max_calls, clock_ms)
        finally:
            worker.stdin.close()
            if worker.returncode is None:
                with suppress(ProcessLookupError):
                    worker.kill()
                # A paused stdout transport can otherwise keep wait() blocked after exit.
                while await worker.stdout.read(LINE):
                    pass
                await worker.wait()
