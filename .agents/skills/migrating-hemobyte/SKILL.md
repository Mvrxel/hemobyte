---
name: migrating-hemobyte
description: Moves code from hemobyte 0.2.0 to 0.3.0, where run returns a result object, a pause is no longer an error and tools have another form. Use when upgrading hemobyte, or when code reads the return value of run as the answer, checks for the code paused, or gets a TypeError about tools or checkpoint after an update. Not for new projects.
---

# Move from hemobyte 0.2.0 to 0.3.0

Some old code keeps running and gives wrong answers. Find those places before you change the version, because neither JavaScript nor its tests need to complain.

## 1. Find every place

```sh
rg -n "hemobyte|\.(run|resume|plan|session)\(|'paused'|\"paused\"|unhandled|facts|\b(read|run):" --glob '!node_modules'
```

Read each match, also in wrappers that pass the result of `run` on. If a deployed version has waiting approvals, note where their checkpoints and states are stored.

## 2. Change the silent ones first

- `const rows = await box.run(script)` becomes `const { value: rows } = await box.run(script)`. Otherwise `rows` is a result object, `if (rows)` is always true, and `Response.json(rows)` sends the whole result.
- `catch (error) { if (error.code === 'paused') … }` never runs any more. Read `result.status === 'paused'`, and take `pending`, `checkpoint` and `state` from the result. The other error codes still throw.
- The option `unhandled` is gone. After `result.status === 'done'`, read the list `result.unhandled`.
- Cells of a session return the same results as `run`.

## 3. Change what fails loudly

- `{ read: true, run: fn }` becomes `{ read: fn }`. `{ run: fn, approve: true }` becomes `{ write: fn, approve: true }`. `{ run: fn, read: test }` becomes `{ write: fn, readWhen: test }`. A plain function is still a write.
- A `checkpoint` that is `undefined`, `null` or empty is an error. Do not add `?? ''` or a fallback to a run without it: that would repeat writes. Leave the option out only for a new run. With a `store`, read the record from the store, because errors carry none.
- `Vm`, `Ref`, `GuestError` and `StopError` come from `hemobyte/vm`. The options `module`, `extras` and an `intl` function need `Sandbox` from `hemobyte/core`.
- In Python, pass `tools=` and `library=` by name, write `Tool(read=fn)` or `Tool(write=fn)`, read `result.value`, and replace `error.facts` with `error.made`, `error.tried` and `error.hint`. `store` and `log` must not be async.

## 4. Update and check

1. Run `npm install hemobyte@^0.3.0`, or `pip install 'hemobyte>=0.3.0'`. If the code is not ready yet, limit pip to `hemobyte>=0.2,<0.3`, because `>=0.2` installs 0.3.0. npm keeps `^0.2.0` on 0.2.x.
2. Run the type checker. `value` is `unknown`, so it reports most places that you missed.
3. Run one script that finishes, one that pauses for an approval and goes on, and one that fails after a write and is corrected.
4. Continue a stored 0.2.0 run with its checkpoint and `run(script, { input, checkpoint })`. Its `state` and session snapshots do not open in 0.3.0. Text from `session.save()` does.

[The full table](https://hemobyte.dev/docs/migrate/)
