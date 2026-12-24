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


async def answer(writer, number, tool, args):
    try:
        response = ['resolve', number, await tool(*args)]
    except Reject as e:
        response = ['reject', number, e.args[0]]
    # One write before yielding. Another promise may have won a race and ended the run.
    with suppress(BrokenPipeError, ConnectionResetError):
        writer.write(encode(response))
        await writer.drain()


async def exchange(worker, grants, max_calls=DEFAULT_CALLS):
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
                    tasks.append(group.create_task(answer(worker.stdin, number, grants[name], args)))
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


async def run(executable, source, input_data, grants, *, timeout=5, policy=None):
    """The trusted parent sets policy and grants. A module map can only declare minima."""
    grants = dict(grants)
    return await _request(executable, ['run', list(grants), source, input_data], grants, policy, timeout)


async def effective_limits(executable, *, policy=None, timeout=5):
    """Ask this worker for the effective limits without loading a task."""
    return await _request(executable, ['limits'], {}, {} if policy is None else policy, timeout)


async def _request(executable, frame, grants, policy, timeout):
    max_calls = DEFAULT_CALLS
    if policy is not None:
        if not isinstance(policy, dict):
            raise TypeError('policy must be a dictionary')
        frame.append(policy)
        max_calls = policy.get('max_calls', DEFAULT_CALLS)
    start = encode(frame)
    async with asyncio.timeout(timeout):
        worker = await asyncio.create_subprocess_exec(executable, stdin=PIPE, stdout=PIPE, env={}, limit=LINE)
        try:
            worker.stdin.write(start)
            await worker.stdin.drain()
            return await exchange(worker, grants, max_calls)
        finally:
            worker.stdin.close()
            if worker.returncode is None:
                with suppress(ProcessLookupError):
                    worker.kill()
                # A paused stdout transport can otherwise keep wait() blocked after exit.
                while await worker.stdout.read(LINE):
                    pass
                await worker.wait()
