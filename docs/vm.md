# Build your own sandbox with Vm

`Vm` from `hemobyte/vm` is one JavaScript context that you evaluate code in, call functions of, and give functions to:

```js
import { Vm } from 'hemobyte/vm';

const files = new Map([['a.txt', 'Hello from the host']]), deadline = performance.now() + 5000;
const vm = new Vm({ memoryBytes: 64 * 2 ** 20, interrupt: () => performance.now() > deadline });
vm.global.set('readFile', vm.hostFunction('readFile', path => files.get(path)));   // runs while the script waits
const summary = vm.eval('(path, most) => ({ path, start: readFile(path).slice(0, most) })', 'summary.js');
console.log(summary.call(undefined, 'a.txt', 5).json());                           // { path: 'a.txt', start: 'Hello' }
vm.free();
```

[`Sandbox`](typescript.md) makes choices for you: one async function for each run, tools that answer with promises, limits, records. **`Vm` is the layer below, for a program that has its own.** It has no time limit, tools, checkpoints or repair hints.

## Options

| Option of `Vm` | |
|---|---|
| `steps`, `memoryBytes`, `stackSlots`, `nativeDepth` | As for [`Sandbox`](typescript.md#limits). Each new script or call gets all `steps`, 10¹² by default. A host function and `goOn` share the steps of the script that waits, and `goOn` adds none. The memory is for the VM as a whole |
| `interrupt` | Asked every 1,024 steps. A turn of an empty loop is one step, and some built-ins take many at once, such as `repeat` for a long text. `true` stops the script |
| `pause` | Asked like `interrupt`. While it says yes, the script pauses at the first place it can |
| `now`, `seed`, `timeZone` | The clock, the numbers of `Math.random` and the zone of `Date`, `Intl` and `Temporal`. `Date.now`, a new seed and `'UTC'` by default |
| `log` | Gets what the script prints. Without it there is neither `console` nor `print` |
| `codeFromStrings`, `typescript`, `webGlobals`, `intl` | As for `Sandbox` |

A `Vm` has a WebAssembly instance of its own, 1.2 MB of memory.

## Values and errors

**Primitive values cross as they are, and everything else stays inside behind a `Ref`**, symbols too. An object that you pass in is copied as JSON, a `Uint8Array` as bytes.

A `Ref` has `get`, `set`, `call` and `construct`. `json()` copies plain data and fails on a getter or `toJSON`, `bytes()` copies a typed array, and `outcome()` tells what became of a promise.

**Free each `Ref` that you do not keep.** Every result and every argument of your functions is a new one, and it keeps its object alive until `free()` or until the VM is gone. `using` works too.

- An exception of the script arrives as a `GuestError` with its `name`, `message`, `stack` and `value`. A `value` that is a `Ref` is yours to free.
- What your function throws, the script can catch. A `GuestError` that passes through your code is the same object again on the other side.
- When `interrupt` returns `true` or the `steps` run out, you get a `StopError`. No script can catch it, and a function of yours that does cannot keep the script around it alive.
- A host function cannot be async. It has no `this`, and it owns each `Ref` that it gets.

## Promises and jobs

Promises move only when you say so.

```js
const answer = vm.deferred();
vm.global.set('answer', answer.promise);
const result = vm.eval('answer.then(n => n + 1)');
answer.resolve(41);
while (vm.runJobs(1000)) if (stopped()) break;
result.outcome();                                               // { state: 'fulfilled', value: 42 }
```

- `deferred()` makes a promise that you settle later. `runJobs(most)` runs the queued jobs in slices, so that you can look at the clock in between. It returns whether more jobs wait, and what a job throws goes nowhere.
- `vm.unhandled()` returns unhandled rejections as `{ reason, cell }`, oldest first and at most 100. `reason` is a value like `outcome().value`. A BigInt too large for the host is reported as a `Ref` to a `RangeError`.
- `cell` is 0 outside a cell or after its number was reused. Large reasons come in smaller batches, so call until you get an empty array.
- `unhandled` runs no jobs or script. Each reason that it returns counts as handled, and a later `catch` still runs. If the call throws while preparing the batch, the whole batch stays for the next call.
- `collect()` collects garbage and returns how many bytes the values of the VM take.

## Answer later from a host function

Use this when a synchronous call of the script should wait for your answer without getting a promise.

```js
let pending;
vm.global.set('read', vm.hostFunction('read', path => {
    if (!vm.mayWait) throw new TypeError('call read directly');
    pending = readFile(path);
    return vm.wait();
}));
let value = vm.eval('read("notes.txt").length');
while (vm.waiting === 'answer') {
    value = await pending.then(
        text => vm.goOn(() => text),
        error => vm.goOn(() => { throw error; }),
    );
}
```

- **Ask `vm.mayWait` before starting work.** In a callback of `map`, for example, it is false. Returning `vm.wait()` then gives the script a `TypeError`, but the host function has already run.
- The script can catch what the answer function throws.
- `pause: () => performance.now() > until` asks for a pause, for example in a loop. When `vm.waiting` is `'pause'`, move the deadline and call `vm.goOn()` without an answer.
- Check `vm.waiting` after `eval`, `call`, `runJobs` and `goOn`. The operation that stops at a call or a pause returns `undefined`.
- `goOn` returns the result of the script or call, or the promise of `evalCell`. After `runJobs` it finishes just the interrupted job, so call `runJobs` again for the rest.
- `vm.giveUp()` stops the script like `interrupt`, without running `catch` or `finally`.
- While the script stands still you can save it and collect garbage. `eval`, `evalCell`, `get`, `set`, `call` and `construct` throw until `goOn` or `giveUp`. `Vm.load` restores `waiting` and the steps left.

**While waiting for an answer, but not during a pause, you can settle deferreds and run jobs**, so that a synchronous function can wait for a promise in its arguments.

These jobs share the steps left and cannot pause or wait again. They can change what the waiting script sees. A stop also ends the waiting script if both belong to the same cell or neither belongs to a cell.

## Save and load a Vm

Use this to go on in another process with the same version of hemobyte.

```js
const state = vm.save({ summary, waiting: answer.promise });
const { vm: next, refs } = Vm.load(state, { functions: name => ({ readFile })[name] });
next.deferred(refs.waiting).resolve(41);                        // settles a promise from before
refs.summary.call(undefined, 'a.txt', 80);
```

- `save()` gives the whole VM as bytes, and the VM goes on unchanged. Name the `Ref`s that you want back. It throws while a script runs, also in a host function.
- Your functions do not travel. `functions` gets the name and index of each function that `hostFunction` made, in the same order, and returns its `call`.
- `deferred(old)` gives new functions for a promise that `deferred` made, perhaps before the save. The first use of any of them counts.
- `Vm.load` takes the options of a new `Vm`. It throws a `StateError` for a state that is damaged, too large or from another version.
- **Load only what your own code has stored.** The bytes hold all data of the scripts, and a hash finds damage but no forgery.

To prepare a template, save after your common setup, before attaching permissions or data for any one run. Pass a `seed` on each load to start a new run instead of continuing the old one:

```js
const base = new Vm();
const start = base.eval('Object.freeze(Array.prototype); (input) => input.map(x => x * 2)');
const template = base.save({ start });
base.free();

const { vm, refs } = Vm.load(template, { seed: 42, steps: 100_000 });
try { console.log(refs.start.call(undefined, [3, 7]).json()); } finally { vm.free(); }
```

- Each load has its own heap, host functions, clock, time zone and interrupt.
- With `seed`, including zero, `Math.random` starts from that seed, `performance.now()` counts from the first script or call, and the new limits apply.
- Without `seed`, the random sequence and elapsed clock continue, and limits can only decrease.
- Neither mode rewrites values already computed by the setup, including dates, random numbers and closed-over data.
- A template must have no paused script, queued jobs, unhandled rejections, pending host tickets or running cells.
- Use the same `webGlobals`, `typescript`, `codeFromStrings` and Intl setting as at setup. A mismatch throws `StateError` with reason `limits` before `functions` runs. All saved globals, including the presence or absence of `console`, stay as they were.

A `Vm` keeps no record of calls, so [keep your own](checkpoint.md#what-tools-and-hosts-have-to-do) and settle a waiting promise with `deferred(old)` after a load.

## Several cells in one Vm

Use this when several scripts share names and may wait at the same time. A cell is a strict script with `await` and `return` whose top-level names stay.

```js
const vm = new Vm(), gate = vm.deferred();
const a = vm.evalCell('let total = 0; await start; total += 2', { bindings: { start: gate.promise } });
const b = vm.evalCell('await start; total += 40', { bindings: { start: gate.promise } });
vm.cells;                       // [1, 2]
gate.resolve();
vm.runJobs();
a.promise.outcome().value;      // 2
b.promise.outcome().value;      // 42
```

- While a cell waits, another cell can use its names but not declare them again. Only the cell and the functions that it makes see its `bindings`.
- All cells share memory and one queue of jobs. Steps are per operation.
- A halt ends only the cell whose code was running. Outside a cell it ends the work of all code without a cell, and leaves the cells alone.
- `vm.currentCell` gives the number of the cell, or 0 outside a cell. `vm.cells` lists the cells whose promises still wait.
- `vm.dropCell(a.cell)` gives up a waiting cell and leaves its promise pending. A new cell can reuse the number.
- If the script stands still, `evalCell` gives the number but `promise` is `undefined`, and the last `goOn` returns the promise.
- You cannot start a cell while a script stands still, or start or drop one inside a host function.

## Keep long strings of idle variables elsewhere

Use this when cells leave long strings that the next cells rarely read.

```js
async function trim(vm, store, keys) {
    const live = vm.reaches();
    for (const { name, length, out, global } of vm.variables()) {
        if (out || length < 16384 || live === true || live.includes(name)) continue;
        const value = vm.variable(name, global), key = crypto.randomUUID();
        await store.set(key, value);
        if (vm.takeOut(name, value, global)) keys.set((global ? 'g:' : 'l:') + name, key);
    }
}
async function start(vm, store, keys, source) {
    const live = vm.reaches(source);
    const needed = vm.variables().filter(v => v.out && (live === true || live.includes(v.name)));
    const values = await Promise.all(needed.map(v => store.get(keys.get((v.global ? 'g:' : 'l:') + v.name))));
    needed.forEach(({ name, global }, i) => vm.putBack(name, values[i], global));
    return vm.evalCell(source);
}
```

- `reaches(source)` gives the names that a cell could reach, or `true` for all. `takeOut` removes a string only if it still equals the stored value, and `putBack` restores it only if it is still out.
- **Do one thing at a time between cells**: no other cell, save or trim during either operation.
- Save a copy of the name-to-key map with each VM. **Never overwrite a text or delete it while a live or saved VM names its key.**
- The store must preserve all UTF-16 units and throw on a missing value.
- `global: true` marks a writable, configurable own data property of `globalThis`. It keeps its place as an accessor while out.
- A lexical string can have the same name as a global one. Store them separately, but restore both if `reaches` lists that name.
- The forecast can miss dynamically generated code or modules loaded later. Reading or assigning a missing string throws `ReferenceError: 'pages' is not in memory. Name it in the script, so that it is loaded before the script starts.`

## Load the modules yourself

Use this when your platform cannot read the package's files, for example in a single-file executable of Bun. `hemobyte/core` exports both APIs and reads no files:

```js
import { readFileSync } from 'node:fs';
import engine from 'hemobyte/hemobyte.wasm' with { type: 'file' };
import more from 'hemobyte/extras.wasm' with { type: 'file' };
import tables from 'hemobyte/intl.wasm' with { type: 'file' };
import { Vm } from 'hemobyte/core';

const load = file => new WebAssembly.Module(readFileSync(file));
let extras, intl;
const vm = new Vm({ module: load(engine), extras: () => extras ??= load(more), intl: () => intl ??= load(tables) });
```

- Give `Vm`, `Vm.load` and `Sandbox` the modules of the same build.
- Both loaders must return a compiled module synchronously, while the script waits. Pass `intl: false` instead of a loader to do [without Intl](typescript.md#without-intl).
- The packaged entries `hemobyte` and `hemobyte/vm` take only a boolean for `intl` and reject `module` and `extras`.
- Node opens the files at the start, but reads `extras.wasm` and `intl.wasm` only on first use. V8 keeps a copy of each compiled module once per process.
- A build that is not split needs neither loader.

**`extras.wasm` starts on first use.**

- It handles saving and loading states, type syntax, classes, decorators, generators, BigInt, typed arrays, ShadowRealm, weak references, iterator zip and parts of module loading and regular expressions.
- It also holds uncommon Unicode decompositions, the rule for Greek final sigma and most script and binary properties. Normalizing Latin accents or matching `\p{L}` needs only the engine.
- With `webGlobals: true`, using `URL`, `URLSearchParams`, `TextEncoder`, `TextDecoder` or `structuredClone` starts it. Looking up or freezing those globals does not.
- The host loads it before `names`, `check`, a run with `check: true`, and the VM operations `variables`, `variable`, `takeOut`, `putBack`, `reaches`, `holds` and `goOn`. Ordinary runs and cells need none of this code.
- `extras.wasm` works without `intl.wasm`. Restoring a state made with the full Intl image needs all three modules.

**`intl.wasm` starts when a script first calls `Intl`, `Temporal` or a locale method.** In a `Vm`, only a call loads it: `typeof Intl` or freezing all built-ins does not. [What it costs](typescript.md#languages-time-zones-and-currencies)

If loading fails while saving state, a pause can still have its checkpoint, but no `state`. A failed load before `resume` runs no tool, and one before `Vm.save` leaves the VM usable. After a failed load, a waiting VM is ready to retry `goOn`.
