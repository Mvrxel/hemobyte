# hemobyte

Run a short, untrusted script in a fresh sandbox, for example one that a language model wrote. The script gets an input and the tools you give it, and nothing else: no files, no network, no timers. It awaits its tools, works on their answers and returns a value. The engine is [hemobyte](../README.md), compiled to WebAssembly. It runs in Node 22 or later and in Cloudflare Workers.

```js
import { Sandbox, ScriptError, ToolError } from 'hemobyte';

const sandbox = new Sandbox();
const result = await sandbox.run(`
    const users = await search({ team: input.team });
    console.log('found', users.length);
    return users.filter(user => user.active).map(user => user.name);
`, {
    input: { team: 'east' },
    tools: { search: async ({ team }) => (await fetch(`https://example.com/users?team=${team}`)).json() },
    log: line => console.log('script:', line),
    timeoutMs: 2000,
});
```

Complete programs: [Node](examples/node.mjs) and a [Worker](examples/worker/index.js). The same import works in both.

## How a run works

**The script is the body of an async function.** It uses `return` and `await`, and sees `input` and each tool as variables. Every run starts with fresh globals. Runs of one `Sandbox` can wait at the same time and share only the memory of the WebAssembly instance.

**Values are copied as JSON** in both directions, as `JSON.stringify` and `JSON.parse` do it. `undefined` as an answer or as the whole result becomes `null`. A script that returns or passes on another value without a JSON form, such as a `BigInt`, fails. So does one with a getter or its own `toJSON`, because a copy never runs code of the script. A `BigInt` from a tool ends the run too, but there the error is yours.

**A tool can answer with a value or a promise.** The script always gets a promise. A plain value is faster.

| What happens | What `run` does |
|---|---|
| The script throws, or its source has an error | rejects with a `ScriptError` with `code` `script`, `line` and `column` |
| A tool throws a `ToolError` | goes on. The script's call rejects with an `Error` that has the same message |
| A tool throws anything else | rejects with that exception, and the script cannot catch it |
| The script reaches a limit | rejects with a `ScriptError` with `code` `steps`, `memory`, `call_limit` or `timeout` |
| The script waits for a promise that nothing will settle | rejects with a `ScriptError` with `code` `stalled` |
| `signal` is aborted | rejects with the signal's reason |

A run that ends early does not stop its tools. Pass them the same `signal` if they should stop.

## See what a script uses before it runs

```js
await sandbox.names('const user = await find(input.id); if (user.age > Math.PI) await remove(user)', { tools });
// { tools: ['find', 'remove'], globals: ['Math'] }
```

`names` reads the script without running it. `tools` has the names of your tools that the script uses, and `globals` all other names that it uses and does not declare itself, both in alphabetical order. Show them to a person who approves the script. Or look in `globals` for names that do not exist here, such as `fetch`, and ask the model for another script. `input`, `undefined`, `NaN` and `Infinity` are left out. An error in the source rejects with the same `ScriptError` as `run`.

**The list is a hint, no security check.** A script can reach a tool without writing its name, as in `eval('rem' + 'ove(1)')` or `globalThis['rem' + 'ove'](1)`, and `names` cannot know that. Check a call when it happens, in the tool.

## Limits

`new Sandbox({ steps: 5e6 })` sets limits for all its runs.

| Limit | Default | Highest |
|---|---:|---:|
| `steps` | 20,000,000 | 10¹² |
| `memoryBytes` | 32 MiB | 2 GiB |
| `maxCalls` | 1,000 | 1,000,000 |
| `pendingCalls` | 100 | 65,536 |
| `jsonBytes`, `dataBytes` | 4 MiB | 256 MiB |
| `dataNodes` | 1,000,000 | 16,777,216 |
| `dataDepth` | 64 | 64 |
| `sourceBytes` | 1 MiB | 16 MiB |
| `stackSlots` | 65,536 | 1,048,576 |
| `nativeDepth` | 64 | 100 |

`run` takes `timeoutMs`, 5,000 by default, which includes the time spent waiting.

**`timeoutMs` and `steps` end loops, but not a single long operation.** The sandbox checks the time at least every 1,024 steps, and some built-in functions do much work in one step. A hostile script that calls `normalize` on long strings ran for 19 seconds with a limit of one. If you run scripts from people you do not trust, use a low `memoryBytes`, which bounds each operation, and a process or Worker that you can end.

## Keep large IDs exact

JavaScript rounds integers above 9,007,199,254,740,991. A script that looks up the record 9007199254740993 and deletes it would delete 9007199254740992, and nobody would see an error. `exactIntegers` stops that:

```js
const sandbox = new Sandbox({ exactIntegers: true });
await sandbox.run('const { id } = await find("Ann"); await remove(id)', { tools });
// ScriptError: RangeError: unsafe integer: use a decimal string
```

It refuses every number beyond that limit, positive or negative, in the input, in what the script passes to a tool, in a tool's answer and in the result. It is off by default.

**Let large IDs travel as strings.** `response.json()` in your tool has already rounded a number before the sandbox sees it. The sandbox still refuses the rounded number, because it is as large, but it cannot tell you the right one. Strings such as `"9007199254740993"` pass unchanged.

## Run only the code that you were given

```js
const sandbox = new Sandbox({ codeFromStrings: false });
await sandbox.run('return eval(input)', { input: '1 + 1' });
// ScriptError: EvalError: code from strings is not allowed
```

Without the option a script can build more code while it runs. With it, `eval`, `Function`, the constructors of async and generator functions and `ShadowRealm.prototype.evaluate` throw an `EvalError`, however the script gets hold of them. Then the source that you logged or that somebody approved is all that runs. It protects nothing by itself: a script can still call every tool that you give it.

## In a Worker

**Set `steps`.** The clock of a deployed Worker stands still while code runs, so `timeoutMs` cannot end a loop there. It still ends a script that waits. The local runtime takes about 7 ms per million steps on our machine. Keep the limit well below the [CPU time](https://developers.cloudflare.com/workers/platform/limits/) of your plan, because Cloudflare ends the whole request there.

An isolate has 128 MB for everything. The module takes about 6 MiB, and memory that a WebAssembly instance took never goes back to the system. The sandbox therefore starts a new instance when an idle one has more than `keepBytes`, by default 64 MiB. Lower that and `memoryBytes` if you need the room yourself.

Create the `Sandbox` once, outside of `fetch`. The first run compiles the engine, and later ones take a fraction of a millisecond.

## What is missing

**`Intl` and `Temporal` are not defined.** They would make the module almost three times as large. `toLocaleString`, `localeCompare` and the other locale methods work with all their options and time zones, but only in English: `(1234.5).toLocaleString('de')` gives `1,234.5`. [More](../docs/intl-subset.md#leave-out-intl-and-temporal).

There is no `fetch`, `setTimeout`, `structuredClone`, `URL` or `Buffer`. Give the script a tool instead.

## Compared with quickjs-emscripten

**Scripts take 0.29 to 0.51 of the time, but the module is eight times as large to download and a waiting run takes 1.7 times the memory.** Each row runs a script in a fresh sandbox with four tools, a time limit and a memory limit, and reads its result. Medians in Node 26 on one machine, with quickjs-emscripten 0.32.0:

| | hemobyte | quickjs-emscripten |
|---|---:|---:|
| no call | 169 µs | 388 µs |
| one awaited call | 232 µs | 474 µs |
| 30 awaited calls in turn | 583 µs | 1,137 µs |
| 30 calls answered at once | 335 µs | 744 µs |
| 8 pages of 100 rows, grouped | 0.8 ms | 2.4 ms |
| 2,000 rows, filtered | 1.5 ms | 4.6 ms |
| 300,000 turns of a loop | 5.1 ms | 17.9 ms |
| first run of a process, with loading | 44 ms | 38 ms |
| memory of a run that waits for a tool | 148 KiB | 89 KiB |
| module, with gzip | 1.8 MB | 0.2 MB |

## Build and test

```sh
npm install
npm run build      # needs Blood, clang-19, wasm-ld-19 and Python 3
npm test           # the same cases in Node and in Cloudflare's local runtime
npm run compare    # the table above
npm pack           # a tarball to install elsewhere
```

`../tools/wasm.sh --full` builds a module with `Intl` and `Temporal` in `../build/hemobyte-full.wasm`. Pass it as `new Sandbox({ module: new WebAssembly.Module(bytes) })`.

If the WebAssembly instance itself fails, the runs that share it reject with an `Error`, and the next run gets a new instance. The tests try to cause that with deep recursion, deeply nested source and full memory. They only manage it when your own code calls `run` with almost no stack left.
