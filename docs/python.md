# hemobyte for Python

Run JavaScript written by an agent with just the Python functions you choose. The wheel includes the engine. It needs **Python 3.11+ on Linux x86-64 with glibc 2.36 or newer**.

```sh
pip install hemobyte
```

Which tests did a pull request break? Save this as `ci.py` and run `python ci.py`:

```python
import asyncio
from hemobyte import Sandbox, Tool

# Stand-in for your CI. Swap it for files, an API or an MCP tool.
ci = {
    "main": {"login": "passed", "cart": "passed", "export": "failed"},
    "pr": {"login": "passed", "cart": "failed", "export": "failed"},
}
box = Sandbox({"getResults": Tool(read=ci.get)})

# This is the part that a model writes.
script = """
    const [main, pr] = await Promise.all([getResults('main'), getResults('pr')]);
    return Object.keys(pr).filter(test => pr[test] === 'failed' && main[test] === 'passed');
"""
result = asyncio.run(box.run(script))
print("New regressions:", result.value)  # New regressions: ['cart']
```

The script read six results and returned one name. It can call `getResults` and nothing else: no files, no network. Using a coding agent? Give it [hemobyte.dev/skill.md](https://hemobyte.dev/skill.md).

## Run a script

The script is the body of an async function. In an async app, use `result = await box.run(script, data)`. The script sees `data` as `input`. Values cross as JSON, and every run has its own globals.

| Result | What it has |
| --- | --- |
| `Done` | `status == "done"`, `value`, and `unhandled` with the first 100 unhandled rejections |
| `Paused` | `status == "paused"`, `pending`, `checkpoint` and `state`, but no value yet |
| `ScriptError`, raised | `code`, `message`, `line`, `column`, `kind`, `suggestions`, and `checkpoint` if the run can go on |

Test `result.status`, not `if result`. Validate `value`, because it comes from the script. To let a model correct its script, send it `message`, `line` and `suggestions`.

## Choose the tools

Pass a mapping to `Sandbox`. `tools=` on `run`, `plan`, `resume`, `check`, `names` or `session` replaces the whole set, and `tools={}` grants nothing. A tool can be synchronous or async.

| Tool | When to use it |
| --- | --- |
| `Tool(read=find)` | Nothing changes outside the script. |
| `post` or `Tool(write=post)` | The call can change something. Use `read_when=test` if some calls only read. |
| `Tool(write=post, approve=True)` | A person agrees to each call first. |
| `Tool(idempotent=post)` | The service remembers a key and returns the same answer on a retry. |
| `Tool(start=deploy, wait=result, cancel=stop)` | The service returns the same JSON job for a key. `result(job)` can run many times. `cancel` is optional. |

`idempotent` and `start` get the key before the script's arguments. Validate arguments and permissions in Python.

| Raise in a tool | What happens |
| --- | --- |
| `ToolError(message)` | The script gets an `Error` that it can catch. Only if nothing happened, or a job definitely failed. |
| `Pause`, also in `before` | The run pauses, and the next run sends the call again. Only if nothing happened yet. In `wait`, the job stays open. |
| Anything else | The run stops with code `host` and the original exception in `__cause__`. |

**Limits do not isolate your process.** Run hostile code in [a process of its own](https://hemobyte.dev/docs/supervised/).

## Ask before a write

`approve=True` pauses for a decision. Here a person has approved one exact comment, and the host checks the request against it:

```python
import asyncio
from hemobyte import Sandbox, Tool

async def main():
    comments = []
    box = Sandbox({"comment": Tool(write=comments.append, approve=True)})
    script = "await comment('New regressions: ' + input.join(', '))"
    result = await box.run(script, ["cart"])
    while result.status == "paused":
        call, = result.pending
        if call["reason"] != "approval" or call["args"] != ["New regressions: cart"]:
            raise RuntimeError("needs review")
        result = await box.run(script, ["cart"], checkpoint=result.checkpoint, approve=[call["id"]])
    print(comments)  # ['New regressions: cart']

asyncio.run(main())
```

`run` starts at the top and reuses recorded answers. If `result.state` is available, `await box.resume(result.state, checkpoint=result.checkpoint, approve=ids)` continues in the middle. It needs the same engine version, tool names, order and marks. A `StateError` means no script ran. To refuse a call, pass `answers={call["id"]: {"error": "Not approved"}}`.

- **Use a checkpoint once.** Two workers with the same one could both send the next write. Take the record out of the database in the same step that reads it, and let one process continue a run.
- **Keep checkpoints and state private.** Never accept them from the script or model.

To review writes together, use `plan = await box.plan(script)`. Reads run. Writes use `preview` or return `null`. Pass `plan.checkpoint` and the ids you approve from `plan.writes` to `run`. New writes still need approval. A plan can also return `Paused`.

## Correct a script without repeating a write

```python
import asyncio
from hemobyte import Sandbox, ScriptError

comments = []
box = Sandbox({"comment": comments.append})
try:
    asyncio.run(box.run("await comment('cart broke'); return missing"))
except ScriptError as error:
    if error.code != "script" or not error.checkpoint:
        raise
    fixed = "await comment('cart broke'); return 'posted'"
    result = asyncio.run(box.run(fixed, checkpoint=error.checkpoint))
    print(result.value, comments)  # posted ['cart broke']
```

Omit `checkpoint` only for a new run. `None` and `""` raise `ValueError`.

| `code` | What to do |
| --- | --- |
| `different_write` | Compare `error.made` and `error.tried`, and put the made write back into the script. |
| `unknown_write`, or no record | Check the service before retrying. |

**To survive a crash**, pass `store=append` to each run and resume. This synchronous function must save each piece of text durably before returning, in order, one record per run. It sees each call before the tool starts. Read the latest text as `checkpoint` and use `box.pending(text)` for open calls. With a store, results and errors carry neither. [All checkpoint rules](https://hemobyte.dev/docs/checkpoint/)

## Keep names between cells

```python
import asyncio
from hemobyte import Sandbox

async def main():
    with Sandbox().session() as session:
        await session.run("const n = 6")
        print((await session.run("n * 7")).value)  # 42

asyncio.run(main())
```

Run one cell at a time on the same thread. An exception leaves the session usable. A run drops outstanding calls once it has its value, but a cell waits for them.

| To continue | Use |
| --- | --- |
| a paused cell | `box.session(state=result.state)`, then `await session.resume(checkpoint=record, approve=ids)`, or `session.drop()` to give it up |
| between cells, same engine version | `box.session(state=session.snapshot())` |
| between cells, any version | `box.session(saved=session.save())`, which replays the cells without calling tools |

## Check a script first

- `box.check(script)` lists mistakes such as unknown names without running anything. `run(script, check=True)` raises `ScriptError` with code `check` and `error.problems` before the first call. Warnings alone do not stop a run. In a session, use `session.check(source)`.
- `box.names(script)` lists the tools and globals that a script uses, as in `{'tools': ['search'], 'globals': ['Math']}`. It is a hint and no security check.

## Limits

`seconds=5` on `run`, `plan` and `resume` includes waiting for tools. Set the others on `Sandbox` by name:

| Budget | Default |
| --- | --- |
| `steps`, `memory_bytes` | 100,000 steps, 16 MiB |
| `max_calls`, `pending_calls` | 32 total, 8 at once |
| `stack_slots`, `native_depth` | 8,192 slots, 400 levels |
| `source_bytes`, `manifest_bytes`, `json_bytes` | 32 KiB, 64 KiB, 64 KiB |
| `data_bytes`, `data_nodes`, `data_depth` per transfer | 8 KiB decoded, 1,024 nodes, 64 levels |
| `checkpoint_bytes` without a store | 8 MiB |

`code_from_strings` and `intl` default to `True`. `typescript`, `web_globals` and `exact_integers` default to `False`.

## Other options of `run`

- `log` gets each line of console output. `epoch_ms` and `seed` set the clock and the random numbers.
- `before` and `after` get a dict with `tool`, `args` and `read` for each call that a tool gets. `after` also gets `value` or `error`. A `ToolError` in `before` refuses the call.
- `suspend` takes an `asyncio.Event` that pauses a waiting run. It waits for `start`, but not for `wait` or `idempotent`.
- `signal` takes an `asyncio.Event` that ends the run as `aborted` and calls `cancel(job)` for each open job.

**Cancelling the asyncio task raises `CancelledError` and loses the record unless you use a `store`.** Use `signal` or `seconds` instead.

The library releases Python's lock while a script runs, so threads run scripts in parallel.

[Docs](https://hemobyte.dev/docs/) · [Migrate from 0.2.0](https://hemobyte.dev/docs/migrate/) · [Source and license](https://github.com/Mvrxel/hemobyte)
