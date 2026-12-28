# Embed hemobyte in C

This prototype library runs a JavaScript module inside your trusted process, and your C code pulls its messages and owns all I/O.

## Build

On Linux, run this from the workspace root:

```sh
mkdir -p build
blood build --release hemobyte-c --emit cdylib --emit-header build/hemobyte.h -o build/libhemobyte.so
```

For a faster library, replace the `blood build` line with `python3 tools/release.py --entry hemobyte-c -o build/libhemobyte.so`. That takes a few minutes, because it [trains the library first](../../docs/release.md#the-c-library-needs-a-profile-of-its-own).

To test this host:

```sh
cc -std=c11 -Ibuild examples/c_host/test.c -Lbuild -lhemobyte -pthread -Wl,-rpath,'$ORIGIN' -o build/c-test
build/c-test
python3 -m unittest discover -s examples/c_host
```

## Call one tool

Save this as `price.c` in the workspace root. The script calls the tool `price`, and the host answers `3.5`:

```c
#include <stdio.h>
#include "hemobyte.h"
#define S(x) (const uint8_t *)x, sizeof x - 1

int main(void) {
    if (blood_thread_enter()) return 1;
    uint64_t run = hb_start(
        S("export default async () => 12 * await price('bolt')"),
        S("null"), S("[\"price\"]"));   // input, tools

    uint8_t name[64], data[1024];
    hbc_Event e;
    while ((e = hb_next(run, name, sizeof name, data, sizeof data)).kind == hbc_Kind_Call)
        hb_reply(run, e.call, false, S("3.5"));

    printf("%.*s\n", (int)e.data_len, data);   // 42
    hb_release(run);
    blood_thread_leave();
}
```

Compile and run it:

```sh
cc -std=c11 -Ibuild price.c -Lbuild -lhemobyte -Wl,-rpath,'$ORIGIN' -o build/price
build/price
```

It prints `42`. `S` passes a string literal as a pointer and a length. The rpath `$ORIGIN` finds the library beside the program, so the program goes into `build/`.

## The event loop

1. `hb_start` takes UTF-8 module source, a JSON input and a JSON array of tool names. It calls the default export with the input and returns a run handle. Zero means that the host request failed and no script ran, while a guest error still gives a handle with a `Failed` message.
2. `hb_next` copies a UTF-8 name and a JSON payload into buffers that you own, with lengths in bytes and without terminators. If either buffer is too short, neither changes and the message stays queued. Pass `(NULL, 0)` for both buffers to query the sizes.
3. A `Call` has a tool name, an array of arguments and a call ID local to the session. Authorize each request in the host. Answer each ID once with `hb_reply(run, id, reject, json, len)`, in any order.
4. For a tool that failed, `hb_fail(run, id, text, len)` rejects with an `Error` that has your message, so `catch (e) { e.message }` works. It cuts the message at the last whole character within `json_bytes`.
5. `Waiting` means that nothing more can run before a reply.
6. `Done` has the result, or `null` if there is none. `Failed` has a failure code as its name and a JSON string. After `Done` or `Failed`, the next read returns `Closed`.
7. `hb_cancel` discards a waiting run and queues `Failed` with the code `cancelled`. The host still owns any work that it dispatched.
8. `hb_release` drops the run, even while it waits. Release every run, also a completed or cancelled one.

**The end of a run drops the calls that you have not read yet.** After `log(x); return 1` in a script, `hb_next` gives you `Done` and never the call. To see every call, [answer calls at once](../../docs/c-reference.md#answer-a-call-at-once).

Arguments and results are what `JSON.stringify` writes, and the input and replies are what `JSON.parse` returns. An `undefined` argument becomes `null`, and a `Date` its ISO string. No transfer calls guest code, so [a getter or a `toJSON` method raises a `TypeError`](../../docs/agents.md#data-crosses-as-json) in the script.

## Threads and trap codes

Call `blood_thread_enter()` on a thread before any `hb_*` call. Release every handle on that thread before `blood_thread_leave()`. Keep a run on the thread that created it.

Check `blood_last_trap_code()` immediately after each `hb_*` call. A refused call returns a zero value, and `blood_last_trap_msg()` gives the text of the trap. The program above leaves these checks out to stay short.

A stale or wrong-thread handle gets `Invalid` from `hb_next`, zeroed limits from `hb_effective_limits` and false from reply, cancellation and release.

A process can hold 65,535 handles of runs and prepared programs, over all threads, and a WebAssembly instance 1,023. Then every start returns zero until you release one.

## Read a failure

On `Failed`, branch on the event name. The adapter maps typed run failures to these codes:

| Name | Cause | JSON string |
| --- | --- | --- |
| `steps`, `memory`, `call_limit`, `stalled`, `cancelled` | A limit, or a cancellation | `""` |
| `script` | Every other run failure, including unsupported features and data limits | An untrusted diagnostic |

A guest can throw `"step limit exceeded"` and still gets `script`. A script can also catch the error of a full heap, and then the run goes on. Runs from a record add [their own codes](../../docs/c-reference.md#runs-from-a-record).

`event.line` and `event.column` say where the script threw, counting from one, also after an `await`. For a module map they refer to the module that threw. For a tool that failed they name its call, even if the script awaited it later.

Both are zero if no place is known, as when the result is not plain data.

To let a model repair its script, send back the message, the line, the text of that line and what `hb_failure` adds:

```c
uint8_t text[4096];
uint64_t len = hb_failure(run, text, sizeof text); /* {"kind":"TypeError","suggestions":["fs.read"]} */
```

Call it before or after you read the `Failed` event, until you release the run. It returns the length of the JSON and writes nothing if the buffer is shorter. Zero means that the run has not failed.

`kind` is the built-in class of the error, or `ToolError` for a call that you answered with `hb_fail`. It is empty for a limit and for a thrown value that is no `Error`. A program that `hb_prepare_task` refuses has neither `kind` nor `suggestions`.

`suggestions` lists what exists where the script used a name that does not. The names come from the script and your replies, so they are as untrusted as the message. The [npm package](../../docs/typescript.md#let-the-model-repair-its-script) shows all cases.

After `Done`, `hb_unhandled` gives the unhandled rejections known when the script ended, oldest first and at most 100. As with `hb_failure`, zero means there is nothing to read:

```c
len = hb_unhandled(run, text, sizeof text); /* [{"message":"Error: HTTP 404","line":2,"column":5,"kind":"ToolError","suggestions":[]}] */
```

A run drops outstanding calls once it has its value, but a cell waits for them. A place outside the entry file or the current cell goes into the message instead of `line` and `column`. Both fields are zero if the place is unknown, even for an `Error` from an older cell.

## Read the console and stop a run

Two functions in `hbc_RunContext` are optional. `write` gets each line that the script prints with `print` or with `log`, `info`, `debug`, `warn` and `error` of `console`. `warn` and `error` have `stream` 2, the others 1, and without `write` the lines are lost.

`stop` is asked at each entry and job and at least every 1,024 steps, so keep it cheap. Returning `true` ends the run with `Failed` and the code `cancelled`. That gives a time limit without a second thread:

```c
static bool stop(uint8_t *host) { return now_ms() > ((Task *)host)->deadline_ms; }
static void write(uint8_t *host, uint32_t stream, const uint8_t *text, size_t len) { append(&((Task *)host)->log, text, len); }

hbc_RunContext context = {.seed = 42, .answer = answer, .write = write, .stop = stop, .host = (uint8_t *)&task};
```

Limit what you keep, because a script can print until its steps run out. Nobody asks `stop` while a script waits for a reply, so check the deadline in your own loop too, and call `hb_cancel`. Once the script has ended and calls still wait for room, `hb_next` asks `stop` each time.

The [rules for `answer`](../../docs/c-reference.md#answer-a-call-at-once) hold for both functions.

## Choose your own budgets

The defaults suit a small task from a stranger. Start with `hb_default_profile()` and raise what your scripts need. This host lets a script make 200 calls, wait for 50 of them at once and read a list of 1 MiB:

```c
hbc_Profile p = hb_default_profile();
p.json_bytes = p.options.limits.data_bytes = 1024 * 1024;
p.options.limits.data_nodes = 100000;
p.options.limits.max_calls = 200;
p.options.limits.pending_calls = 50;
p.options.limits.steps = 10000000;
p.options.limits.memory_bytes = 64 * 1024 * 1024;
uint64_t run = hb_start_with_profile(source, len, input, input_len, tools, tools_len, &p);
```

For a module map, use `hb_start_task_with_profile` or `hb_prepare_task_with_profile` with `&p` in place of the options pointer. To supply a clock, seed or interruption token as well, use `hb_start_profile_with_context` or `hb_start_task_profile_with_context` and pass the context pointer after `&p`.

The reference has [every field with its default and highest value](../../docs/c-reference.md#choose-your-own-budgets), and the stack that scripts need.

## Continue a run from its record

A run that fails halfway may already have written something. Every run records its calls and their answers, and a later run with a corrected script goes on from there:

```c
const char tools[] = "[{\"name\":\"find\",\"read\":true},\"comment\",{\"name\":\"pay\",\"approve\":true}]";
uint64_t run = hb_start_profile_with_context(source, len, input, input_len, tools, tools_len, &profile, &context);
/* ... hb_next and hb_reply as usual, until the run has failed ... */
context.checkpoint_len = hb_checkpoint(run, buffer, sizeof buffer);
hb_release(run);
if (!context.checkpoint_len || context.checkpoint_len > sizeof buffer) return 1;  /* nothing was copied */
context.checkpoint = buffer;
run = hb_start_profile_with_context(fixed, fixed_len, input, input_len, tools, tools_len, &profile, &context);
```

The second run does not repeat a write. Every tool is a write unless its grant says `"read":true`, and `"approve":true` makes a call wait for a person.

The [checkpoint rules](../../docs/checkpoint.md) say which calls go out again and what your tools have to do. The reference has the [failure codes, keys, jobs, decisions and plans](../../docs/c-reference.md#runs-from-a-record) of these runs.

## Run a script from Python

The Python wheel includes this library: see [hemobyte for Python](../../docs/python.md).

## More

- [C API reference](../../docs/c-reference.md): module maps, prepared programs, sessions, interruption, budgets and the bare VM
- [Checkpoint rules](../../docs/checkpoint.md), shared by npm, Python and C
- [test.c](test.c), the tests of this host
- [interrupt.c](interrupt.c), a supervisor thread that interrupts runs
- [invoices.c](invoices.c), a host that runs a [module map](../../docs/c-reference.md#run-a-module-map) with SQLite
- [The stream host](../stream_host/README.md), which starts a worker process for each run
- [The npm package](../../docs/typescript.md), for Node and [Cloudflare Workers](../../docs/workers.md)
