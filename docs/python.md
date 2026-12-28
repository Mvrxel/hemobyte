# hemobyte for Python

Run JavaScript written by an agent with just the Python functions you choose. The wheel includes the engine for **Linux x86-64 with glibc 2.36 or newer** and requires **Python 3.11+**. You don't need Node, Blood or a separate shared library to use the wheel.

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

The script read six results and returned one name. `export` failed on both branches, so it isn't new. The script can call `getResults` and nothing else: no files, no network.

The script is the body of an async function. Its argument is `input`. Values cross as JSON. In an async app, use `result = await box.run(script, data)`. Every run has its own globals.

- `Done` has `status == "done"`, `value` and `unhandled`, the first 100 unhandled rejections as `ScriptError` objects, oldest first.
- `Paused` has `status == "paused"` and no value yet. Check `result.status`, not `if result`.
- `ScriptError` gives you `code`, `message`, `line`, `column`, `kind` and `suggestions`. Pass `check=True` to catch mistakes before the first call. `box.check(script)` lists problems without running anything.

## Choose the tools

Pass a mapping to `Sandbox` or use `tools=` on `run`, `plan`, `resume`, `check`, `names` or `session`. It replaces the whole set. `tools={}` grants nothing. A tool can be synchronous or async. Validate its arguments and permissions in Python. Use a separate process for hostile code. Limits alone do not isolate your process.

| Tool | When to use it |
| --- | --- |
| `Tool(read=find)` | Nothing changes outside the script. |
| `post` or `Tool(write=post)` | The call can change something. Use `read_when=test` if some calls only read. |
| `Tool(idempotent=post)` | The service remembers a key and returns the same answer on a retry. |
| `Tool(start=deploy, wait=result, cancel=stop)` | The service returns the same JSON job for a key. `result(job)` can run many times. `cancel` is optional. |

`idempotent` and `start` get the key before the script's arguments. Raise `ToolError(message)` to reject a call in JavaScript only when nothing happened or a job definitely failed. Raise `Pause` in a tool or `before` if nothing happened and you want to try later. In `wait`, it leaves the job open. Other exceptions stop the run with code `host` and the original exception in `__cause__`.

## Ask before a write

`approve=True` pauses for a decision. Here a person has approved one exact comment, and the host checks the request against it. **Take the record out of the database in the same step that reads it; one process per run.** Two workers with the same checkpoint could both send the next write. Keep checkpoints and state private. Never accept them from the script or model.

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

`run` starts at the top and reuses recorded answers. If `result.state` is available, `await box.resume(result.state, checkpoint=result.checkpoint, approve=ids)` continues in the middle. It needs the same engine version, tool names, order and marks. A `StateError` means no script ran.

To review writes together, use `await box.plan(script)`. Reads run. Writes use `preview` or return `null`. A `Plan` has `status == "planned"`, `writes`, `value`, `unhandled` and `checkpoint`. Pass that checkpoint and the approved ids to `run`. New writes still need approval. A plan can also return `Paused`.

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

Omit `checkpoint` only for a new run. `None` and `""` raise `ValueError`. For `different_write`, compare `error.made` and `error.tried`. For `unknown_write` or a missing record, check the service before retrying.

**To survive a crash**, pass `store=append` to each run and resume. This synchronous function must save each piece of text durably before returning. It sees each call before the tool starts. Append in order to one record per run. Read the latest text as `checkpoint` and use `box.pending(text)` for open calls. With a store, `checkpoint` and `pending` on results and errors are `None`.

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

Run one cell at a time on the same thread. For a paused cell with state, open `box.session(state=result.state)` and call `await session.resume(checkpoint=record, approve=ids)` there. Between cells, use `session.snapshot()` for the same engine version or `session.save()` for text that `box.session(saved=text)` can replay.

## Limits

`seconds=5` on `run`, `plan` and `resume` includes waiting for tools. Pass an `asyncio.Event` as `suspend` to pause or `signal` to abort and cancel open jobs. **Cancelling the asyncio task raises `CancelledError` and loses the record unless you use a `store`.** Use `signal` or `seconds` instead.

Set these defaults on `Sandbox` by name:

| Budget | Default |
| --- | --- |
| `steps`, `memory_bytes` | 100,000 steps, 16 MiB |
| `max_calls`, `pending_calls` | 32 total, 8 at once |
| `stack_slots`, `native_depth` | 8,192 slots, 400 levels |
| `source_bytes`, `manifest_bytes`, `json_bytes` | 32 KiB, 64 KiB, 64 KiB |
| `data_bytes`, `data_nodes`, `data_depth` per transfer | 8 KiB decoded, 1,024 nodes, 64 levels |
| `checkpoint_bytes` without a store | 8 MiB |

`code_from_strings` and `intl` default to `True`. `typescript`, `web_globals` and `exact_integers` default to `False`.

[Python API and examples](https://hemobyte.dev/docs/c/#run-a-script-from-python) · [Checkpoint rules](https://hemobyte.dev/docs/checkpoint/) · [Source and license](https://github.com/Mvrxel/hemobyte)
